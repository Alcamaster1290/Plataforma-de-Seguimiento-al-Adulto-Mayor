import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/server/db";
import {
  AppError,
  badRequest,
  internalError,
  notFound,
  unauthorized,
} from "@/lib/server/errors";
import { getServerEnv, requireInternalApiKey, requireWhatsappConfig } from "@/lib/server/env";
import type { SendWhatsappTemplatePayload } from "@/lib/server/validation/whatsapp";
import { createId } from "@/lib/utils/id";

interface MetaSendResponse {
  messaging_product?: string;
  contacts?: Array<{ input?: string; wa_id?: string }>;
  messages?: Array<{ id?: string }>;
  error?: {
    message?: string;
    type?: string;
    code?: string | number;
  };
}

function parseJsonSafely(value: string) {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return value;
  }
}

function normalizeWhatsappPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");

  if (digits.length >= 10 && digits.length <= 15) {
    return digits;
  }

  if (digits.length === 9 && digits.startsWith("9")) {
    return `51${digits}`;
  }

  throw badRequest("El telefono del destinatario no puede normalizarse para WhatsApp.");
}

export function assertInternalApiAuthorization(request: Request) {
  const expectedKey = requireInternalApiKey();
  const received = request.headers.get("authorization");

  if (!expectedKey || received !== `Bearer ${expectedKey}`) {
    throw unauthorized("Authorization interna invalida o ausente.");
  }
}

async function resolveRecipient(input: SendWhatsappTemplatePayload) {
  if (input.recipientRole === "patient") {
    const patient = await prisma.patient.findUnique({
      where: { id: input.recipientId },
      include: { user: true },
    });

    if (!patient) {
      throw notFound("El paciente destinatario no existe.");
    }

    return {
      role: "patient" as const,
      recipientUserId: patient.userId,
      phone: patient.user.phone,
      patientId: patient.id,
      caregiverId: input.caregiverId ?? null,
    };
  }

  const caregiver = await prisma.caregiverProfile.findUnique({
    where: { id: input.recipientId },
    include: { user: true },
  });

  if (!caregiver) {
    throw notFound("El cuidador destinatario no existe.");
  }

  return {
    role: "caregiver" as const,
    recipientUserId: caregiver.userId,
    phone: caregiver.user.phone,
    patientId: input.patientId ?? null,
    caregiverId: caregiver.id,
  };
}

function buildTemplatePayload(input: {
  to: string;
  templateName: string;
  language: string;
  parameters?: string[];
}) {
  return {
    messaging_product: "whatsapp",
    to: input.to,
    type: "template",
    template: {
      name: input.templateName,
      language: { code: input.language },
      components:
        input.parameters && input.parameters.length > 0
          ? [
              {
                type: "body",
                parameters: input.parameters.map((text) => ({
                  type: "text",
                  text,
                })),
              },
            ]
          : undefined,
    },
  };
}

export async function sendWhatsappTemplateMessage(
  input: SendWhatsappTemplatePayload,
  options?: { triggerSource?: string },
) {
  const config = requireWhatsappConfig();
  const env = getServerEnv();
  const recipient = await resolveRecipient(input);

  if (input.requestedByUserId) {
    const requestedByUser = await prisma.user.findUnique({
      where: { id: input.requestedByUserId },
    });

    if (!requestedByUser) {
      throw notFound("El usuario solicitante del envio no existe.");
    }
  }

  if (input.patientId) {
    const patient = await prisma.patient.findUnique({ where: { id: input.patientId } });

    if (!patient) {
      throw notFound("El paciente asociado al mensaje no existe.");
    }
  }

  if (input.caregiverId) {
    const caregiver = await prisma.caregiverProfile.findUnique({
      where: { id: input.caregiverId },
    });

    if (!caregiver) {
      throw notFound("El cuidador asociado al mensaje no existe.");
    }
  }

  const normalizedPhone = normalizeWhatsappPhone(recipient.phone);
  const templateConfig = env.whatsappTemplates[input.templateKey];

  const template = await prisma.whatsappTemplate.upsert({
    where: { templateKey: input.templateKey },
    update: {
      providerTemplateName: templateConfig.providerTemplateName,
      language: templateConfig.language,
    },
    create: {
      id: createId("whatsapp-template"),
      templateKey: input.templateKey,
      providerTemplateName: templateConfig.providerTemplateName,
      language: templateConfig.language,
    },
  });

  const requestPayload = buildTemplatePayload({
    to: normalizedPhone,
    templateName: template.providerTemplateName,
    language: template.language,
    parameters: input.parameters,
  });

  const queuedAt = new Date();
  const messageId = createId("wamessage");

  await prisma.whatsappMessage.create({
    data: {
      id: messageId,
      templateId: template.id,
      templateKey: template.templateKey,
      templateNameSnapshot: template.providerTemplateName,
      templateLanguage: template.language,
      recipientRole: recipient.role,
      recipientUserId: recipient.recipientUserId,
      recipientPhoneSnapshot: normalizedPhone,
      patientId: recipient.patientId,
      caregiverId: recipient.caregiverId,
      requestedByUserId: input.requestedByUserId ?? null,
      triggerSource: options?.triggerSource ?? "manual_api",
      status: "queued",
      attemptCount: 1,
      requestPayload,
      queuedAt,
    },
  });

  try {
    const response = await fetch(
      `https://graph.facebook.com/${config.graphApiVersion}/${config.phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestPayload),
      },
    );

    const rawResponse = await response.text();
    const providerResponse = parseJsonSafely(rawResponse) as MetaSendResponse | string;
    const providerResponseJson = providerResponse as Prisma.InputJsonValue;

    if (!response.ok) {
      const providerError =
        typeof providerResponse === "string" ? undefined : providerResponse.error;

      await prisma.whatsappMessage.update({
        where: { id: messageId },
        data: {
          status: "failed",
          providerResponse: providerResponseJson,
          providerStatusCode: response.status,
          providerErrorCode: providerError?.code?.toString(),
          providerErrorType: providerError?.type,
          errorMessage: providerError?.message ?? "Meta devolvio un error de envio.",
          failedAt: new Date(),
        },
      });

      await prisma.auditLog.create({
        data: {
          id: createId("audit"),
          entityType: "whatsapp_message",
          entityId: messageId,
          action: "failed",
          performedByUserId: input.requestedByUserId ?? recipient.recipientUserId,
          occurredAt: new Date(),
          summary: "Fallo el envio del template de WhatsApp.",
        },
      });

      throw internalError(
        providerError?.message ?? "Meta no acepto el envio del mensaje de WhatsApp.",
      );
    }

    const providerMessageId =
      typeof providerResponse === "string"
        ? undefined
        : providerResponse.messages?.[0]?.id;

    await prisma.whatsappMessage.update({
      where: { id: messageId },
      data: {
        status: "sent",
        providerResponse: providerResponseJson,
        providerStatusCode: response.status,
        providerMessageId: providerMessageId ?? null,
        sentAt: new Date(),
      },
    });

    await prisma.auditLog.create({
      data: {
        id: createId("audit"),
        entityType: "whatsapp_message",
        entityId: messageId,
        action: "sent",
        performedByUserId: input.requestedByUserId ?? recipient.recipientUserId,
        occurredAt: new Date(),
        summary: "Template de WhatsApp enviado correctamente.",
      },
    });

    return {
      id: messageId,
      status: "sent" as const,
      providerMessageId,
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    await prisma.whatsappMessage.update({
      where: { id: messageId },
      data: {
        status: "failed",
        errorMessage:
          error instanceof Error ? error.message : "Error no controlado al enviar WhatsApp.",
        failedAt: new Date(),
      },
    });

    await prisma.auditLog.create({
      data: {
        id: createId("audit"),
        entityType: "whatsapp_message",
        entityId: messageId,
        action: "failed",
        performedByUserId: input.requestedByUserId ?? recipient.recipientUserId,
        occurredAt: new Date(),
        summary: "El envio de WhatsApp fallo antes de completar la respuesta del proveedor.",
      },
    });

    throw internalError("No fue posible completar el envio de WhatsApp.");
  }
}
