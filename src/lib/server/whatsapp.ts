import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/server/db";
import {
  AppError,
  badRequest,
  internalError,
  notFound,
  unauthorized,
  whatsappTemplateMisconfigured,
} from "@/lib/server/errors";
import {
  getServerEnv,
  requireInternalApiKey,
  requireWhatsappConfig,
  type AllowedWhatsappTemplateKey,
} from "@/lib/server/env";
import type { SendWhatsappTemplatePayload } from "@/lib/server/validation/whatsapp";
import { createId } from "@/lib/utils/id";

interface MetaProviderError {
  message?: string;
  type?: string;
  code?: string | number;
  error_data?: {
    details?: string;
  };
}

interface MetaSendResponse {
  messaging_product?: string;
  contacts?: Array<{ input?: string; wa_id?: string }>;
  messages?: Array<{ id?: string }>;
  error?: MetaProviderError;
}

interface MetaTemplateComponent {
  type?: string;
  text?: string;
  format?: string;
  buttons?: Array<{
    type?: string;
    text?: string;
    url?: string;
  }>;
}

interface MetaMessageTemplate {
  id?: string;
  name?: string;
  language?: string;
  status?: string;
  category?: string;
  components?: MetaTemplateComponent[];
}

interface MetaTemplateListResponse {
  data?: MetaMessageTemplate[];
  paging?: {
    next?: string;
  };
  error?: MetaProviderError;
}

interface TemplateAnalysis {
  placeholderCount: number;
  hasHeader: boolean;
  hasButtons: boolean;
}

interface TemplateCandidateSummary extends TemplateAnalysis {
  name: string | null;
  language: string | null;
  status: string | null;
  category: string | null;
}

interface TemplateContract {
  templateKey: AllowedWhatsappTemplateKey;
  providerTemplateName: string;
  language: string;
  requireApproved: boolean;
  allowParameters: boolean;
  requireNoHeader: boolean;
  requireNoButtons: boolean;
}

interface ResolvedRecipient {
  role: "patient" | "caregiver";
  recipientUserId: string;
  phone: string;
  patientId: string | null;
  caregiverId: string | null;
}

interface ResolvedTemplate {
  providerTemplateName: string;
  language: string;
  template: MetaMessageTemplate;
  contract: TemplateContract;
}

interface TemplateStatusResult {
  configured: {
    templateKey: AllowedWhatsappTemplateKey;
    configuredName: string;
    configuredLanguage: string;
    expectedName: string;
    expectedLanguage: string;
    phoneNumberId: string;
    businessAccountId: string;
  };
  match: TemplateCandidateSummary | null;
  contractChecks: {
    approved: boolean;
    noParametersRequired: boolean;
    noHeader: boolean;
    noButtons: boolean;
  };
  isApprovedMatch: boolean;
  candidates: TemplateCandidateSummary[];
}

const WHATSAPP_TEMPLATE_CACHE_TTL_MS = 5 * 60 * 1000;
const META_TEMPLATE_PREFLIGHT_TIMEOUT_MS = 10000;
const META_SEND_TIMEOUT_MS = 15000;

let templateInventoryCache:
  | {
      fetchedAt: number;
      businessAccountId: string;
      graphApiVersion: string;
      templates: MetaMessageTemplate[];
    }
  | null = null;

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

function countPlaceholders(value?: string) {
  return value?.match(/{{\s*\d+\s*}}/g)?.length ?? 0;
}

function analyzeTemplate(template: MetaMessageTemplate): TemplateAnalysis {
  let placeholderCount = 0;
  let hasHeader = false;
  let hasButtons = false;

  for (const component of template.components ?? []) {
    const type = component.type?.toUpperCase();

    placeholderCount += countPlaceholders(component.text);

    if (type === "HEADER") {
      hasHeader = true;
    }

    if (type === "BUTTONS") {
      hasButtons = true;
    }

    for (const button of component.buttons ?? []) {
      placeholderCount += countPlaceholders(button.text);
      placeholderCount += countPlaceholders(button.url);
    }
  }

  return {
    placeholderCount,
    hasHeader,
    hasButtons,
  };
}

function summarizeTemplate(template: MetaMessageTemplate): TemplateCandidateSummary {
  const analysis = analyzeTemplate(template);

  return {
    name: template.name ?? null,
    language: template.language ?? null,
    status: template.status ?? null,
    category: template.category ?? null,
    placeholderCount: analysis.placeholderCount,
    hasHeader: analysis.hasHeader,
    hasButtons: analysis.hasButtons,
  };
}

function buildTemplatePayload(input: {
  to: string;
  templateName: string;
  language: string;
  parameters?: string[];
}) {
  const template: {
    name: string;
    language: { code: string };
    components?: Array<{
      type: "body";
      parameters: Array<{
        type: "text";
        text: string;
      }>;
    }>;
  } = {
    name: input.templateName,
    language: { code: input.language },
  };

  if (input.parameters && input.parameters.length > 0) {
    template.components = [
      {
        type: "body",
        parameters: input.parameters.map((text) => ({
          type: "text",
          text,
        })),
      },
    ];
  }

  return {
    messaging_product: "whatsapp",
    to: input.to,
    type: "template",
    template,
  };
}

function buildMetaProviderMessage(providerError: MetaProviderError | undefined, fallback: string) {
  const base = providerError?.message?.trim() || fallback;
  const details = providerError?.error_data?.details?.trim();

  return details ? `${base} ${details}` : base;
}

function toAppError(error: unknown, fallbackMessage: string) {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof Error) {
    return internalError(error.message);
  }

  return internalError(fallbackMessage);
}

async function fetchMeta(
  url: string,
  init: RequestInit,
  timeoutMs: number,
  timeoutMessage: string,
) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw internalError(timeoutMessage);
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

function getTemplateContract(templateKey: AllowedWhatsappTemplateKey): TemplateContract {
  const env = getServerEnv();
  const configuredTemplate = env.whatsappTemplates[templateKey];

  if (templateKey === "post_follow_up") {
    return {
      templateKey,
      providerTemplateName: "post_follow_up",
      language: "es_PE",
      requireApproved: true,
      allowParameters: false,
      requireNoHeader: true,
      requireNoButtons: true,
    };
  }

  return {
    templateKey,
    providerTemplateName: configuredTemplate.providerTemplateName,
    language: configuredTemplate.language,
    requireApproved: true,
    allowParameters: true,
    requireNoHeader: false,
    requireNoButtons: false,
  };
}

function pickRelevantCandidates(
  templates: MetaMessageTemplate[],
  contract: TemplateContract,
): TemplateCandidateSummary[] {
  const relevant =
    templates.filter(
      (template) =>
        template.name === contract.providerTemplateName ||
        template.language === contract.language,
    ) || [];

  const source = relevant.length > 0 ? relevant : templates.slice(0, 10);
  const unique = new Map<string, TemplateCandidateSummary>();

  for (const template of source) {
    const summary = summarizeTemplate(template);
    const key = `${summary.name ?? ""}:${summary.language ?? ""}:${summary.status ?? ""}`;

    if (!unique.has(key)) {
      unique.set(key, summary);
    }
  }

  return Array.from(unique.values()).slice(0, 10);
}

async function fetchWhatsappTemplateInventory(options?: { forceRefresh?: boolean }) {
  const config = requireWhatsappConfig();
  const now = Date.now();

  if (
    !options?.forceRefresh &&
    templateInventoryCache &&
    templateInventoryCache.businessAccountId === config.businessAccountId &&
    templateInventoryCache.graphApiVersion === config.graphApiVersion &&
    now - templateInventoryCache.fetchedAt < WHATSAPP_TEMPLATE_CACHE_TTL_MS
  ) {
    return templateInventoryCache.templates;
  }

  let nextUrl =
    `https://graph.facebook.com/${config.graphApiVersion}/${config.businessAccountId}` +
    "/message_templates?limit=100&fields=name,language,status,category,components";
  const templates: MetaMessageTemplate[] = [];

  while (nextUrl) {
    const response = await fetchMeta(
      nextUrl,
      {
        headers: {
          Authorization: `Bearer ${config.accessToken}`,
        },
        cache: "no-store",
      },
      META_TEMPLATE_PREFLIGHT_TIMEOUT_MS,
      "Meta no respondio a tiempo al consultar el inventario de templates de WhatsApp.",
    );

    const rawResponse = await response.text();
    const body = parseJsonSafely(rawResponse) as MetaTemplateListResponse | string;

    if (!response.ok) {
      const providerError = typeof body === "string" ? undefined : body.error;
      throw internalError(
        buildMetaProviderMessage(
          providerError,
          "No fue posible consultar el inventario de templates de WhatsApp en Meta.",
        ),
      );
    }

    if (typeof body === "string") {
      throw internalError("Meta devolvio una respuesta invalida al consultar templates.");
    }

    templates.push(...(body.data ?? []));
    nextUrl = body.paging?.next ?? "";
  }

  templateInventoryCache = {
    fetchedAt: now,
    businessAccountId: config.businessAccountId,
    graphApiVersion: config.graphApiVersion,
    templates,
  };

  return templates;
}

function buildTemplateMisconfigurationError(
  contract: TemplateContract,
  templates: MetaMessageTemplate[],
  reason: string,
  details?: Record<string, unknown>,
) {
  return whatsappTemplateMisconfigured(
    `Template de WhatsApp mal configurado: se esperaba '${contract.providerTemplateName}' ` +
      `en '${contract.language}' aprobado. ${reason}`,
    {
      expected: {
        templateKey: contract.templateKey,
        providerTemplateName: contract.providerTemplateName,
        language: contract.language,
        requireApproved: contract.requireApproved,
        allowParameters: contract.allowParameters,
        requireNoHeader: contract.requireNoHeader,
        requireNoButtons: contract.requireNoButtons,
      },
      candidates: pickRelevantCandidates(templates, contract),
      ...details,
    },
  );
}

export async function resolveApprovedTemplateOrThrow(
  templateKey: AllowedWhatsappTemplateKey,
  options?: { parameters?: string[]; forceRefresh?: boolean },
): Promise<ResolvedTemplate> {
  const env = getServerEnv();
  const configured = env.whatsappTemplates[templateKey];
  const contract = getTemplateContract(templateKey);

  if (
    configured.providerTemplateName !== contract.providerTemplateName ||
    configured.language !== contract.language
  ) {
    const templates = await fetchWhatsappTemplateInventory({
      forceRefresh: options?.forceRefresh,
    });

    throw buildTemplateMisconfigurationError(
      contract,
      templates,
      `La configuracion del servidor apunta a '${configured.providerTemplateName}' en '${configured.language}'.`,
      {
        configured: {
          providerTemplateName: configured.providerTemplateName,
          language: configured.language,
        },
      },
    );
  }

  if (!contract.allowParameters && options?.parameters && options.parameters.length > 0) {
    throw badRequest(
      `El template '${contract.providerTemplateName}' no acepta parametros en este flujo del MVP.`,
    );
  }

  const templates = await fetchWhatsappTemplateInventory({
    forceRefresh: options?.forceRefresh,
  });
  const exactMatch = templates.find(
    (template) =>
      template.name === contract.providerTemplateName &&
      template.language === contract.language,
  );

  if (!exactMatch) {
    throw buildTemplateMisconfigurationError(
      contract,
      templates,
      "No existe una coincidencia exacta de nombre e idioma dentro del WABA configurado.",
      {
        configured: {
          providerTemplateName: configured.providerTemplateName,
          language: configured.language,
        },
      },
    );
  }

  const analysis = analyzeTemplate(exactMatch);

  if (contract.requireApproved && exactMatch.status !== "APPROVED") {
    throw buildTemplateMisconfigurationError(
      contract,
      templates,
      `El template existe pero su estado actual es '${exactMatch.status ?? "desconocido"}'.`,
      {
        match: summarizeTemplate(exactMatch),
      },
    );
  }

  if (!contract.allowParameters && analysis.placeholderCount > 0) {
    throw buildTemplateMisconfigurationError(
      contract,
      templates,
      `El template exige ${analysis.placeholderCount} parametro(s), pero este flujo no envia variables.`,
      {
        match: summarizeTemplate(exactMatch),
      },
    );
  }

  if (contract.requireNoHeader && analysis.hasHeader) {
    throw buildTemplateMisconfigurationError(
      contract,
      templates,
      "El template incluye un header y este flujo requiere un cuerpo simple sin header.",
      {
        match: summarizeTemplate(exactMatch),
      },
    );
  }

  if (contract.requireNoButtons && analysis.hasButtons) {
    throw buildTemplateMisconfigurationError(
      contract,
      templates,
      "El template incluye botones y este flujo requiere un mensaje sin botones.",
      {
        match: summarizeTemplate(exactMatch),
      },
    );
  }

  if (contract.allowParameters && analysis.placeholderCount > 0) {
    if (!options?.parameters || options.parameters.length === 0) {
      throw badRequest(
        `El template '${contract.providerTemplateName}' requiere ${analysis.placeholderCount} parametro(s) y el request no los envio.`,
      );
    }

    if (options.parameters.length < analysis.placeholderCount) {
      throw badRequest(
        `El template '${contract.providerTemplateName}' requiere ${analysis.placeholderCount} parametro(s) y solo se enviaron ${options.parameters.length}.`,
      );
    }
  }

  return {
    providerTemplateName: contract.providerTemplateName,
    language: contract.language,
    template: exactMatch,
    contract,
  };
}

export async function getWhatsappTemplateStatus(
  templateKey: AllowedWhatsappTemplateKey = "post_follow_up",
): Promise<TemplateStatusResult> {
  const config = requireWhatsappConfig();
  const env = getServerEnv();
  const contract = getTemplateContract(templateKey);
  const templates = await fetchWhatsappTemplateInventory();
  const exactMatch = templates.find(
    (template) =>
      template.name === contract.providerTemplateName &&
      template.language === contract.language,
  );

  const analysis = exactMatch ? analyzeTemplate(exactMatch) : null;

  return {
    configured: {
      templateKey,
      configuredName: env.whatsappTemplates[templateKey].providerTemplateName,
      configuredLanguage: env.whatsappTemplates[templateKey].language,
      expectedName: contract.providerTemplateName,
      expectedLanguage: contract.language,
      phoneNumberId: config.phoneNumberId,
      businessAccountId: config.businessAccountId,
    },
    match: exactMatch ? summarizeTemplate(exactMatch) : null,
    contractChecks: {
      approved: exactMatch?.status === "APPROVED",
      noParametersRequired: contract.allowParameters ? true : (analysis?.placeholderCount ?? 0) === 0,
      noHeader: contract.requireNoHeader ? !(analysis?.hasHeader ?? false) : true,
      noButtons: contract.requireNoButtons ? !(analysis?.hasButtons ?? false) : true,
    },
    isApprovedMatch:
      !!exactMatch &&
      exactMatch.status === "APPROVED" &&
      (contract.allowParameters || (analysis?.placeholderCount ?? 0) === 0) &&
      (!contract.requireNoHeader || !(analysis?.hasHeader ?? false)) &&
      (!contract.requireNoButtons || !(analysis?.hasButtons ?? false)),
    candidates: pickRelevantCandidates(templates, contract),
  };
}

async function createWhatsappAuditLog(input: {
  messageId: string;
  action: "sent" | "failed";
  performedByUserId: string;
  summary: string;
}) {
  await prisma.auditLog.create({
    data: {
      id: createId("audit"),
      entityType: "whatsapp_message",
      entityId: input.messageId,
      action: input.action,
      performedByUserId: input.performedByUserId,
      occurredAt: new Date(),
      summary: input.summary,
    },
  });
}

async function createFailedWhatsappMessage(input: {
  messageId: string;
  payload: SendWhatsappTemplatePayload;
  triggerSource: string;
  recipient: ResolvedRecipient;
  normalizedPhone: string;
  attemptedTemplateName: string;
  attemptedLanguage: string;
  requestPayload: ReturnType<typeof buildTemplatePayload>;
  error: AppError;
  providerStatusCode?: number;
  providerResponse?: Prisma.InputJsonValue;
  providerErrorCode?: string;
  providerErrorType?: string;
  attemptCount: number;
}) {
  const failedAt = new Date();

  await prisma.whatsappMessage.create({
    data: {
      id: input.messageId,
      templateId: null,
      templateKey: input.payload.templateKey,
      templateNameSnapshot: input.attemptedTemplateName,
      templateLanguage: input.attemptedLanguage,
      recipientRole: input.recipient.role,
      recipientUserId: input.recipient.recipientUserId,
      recipientPhoneSnapshot: input.normalizedPhone,
      patientId: input.recipient.patientId,
      caregiverId: input.recipient.caregiverId,
      requestedByUserId: input.payload.requestedByUserId ?? null,
      triggerSource: input.triggerSource,
      status: "failed",
      attemptCount: input.attemptCount,
      requestPayload: input.requestPayload,
      providerResponse: input.providerResponse,
      providerStatusCode: input.providerStatusCode ?? null,
      providerErrorCode: input.providerErrorCode ?? null,
      providerErrorType: input.providerErrorType ?? null,
      errorMessage: input.error.message,
      queuedAt: failedAt,
      failedAt,
    },
  });

  await createWhatsappAuditLog({
    messageId: input.messageId,
    action: "failed",
    performedByUserId: input.payload.requestedByUserId ?? input.recipient.recipientUserId,
    summary: input.error.message,
  });
}

export function assertInternalApiAuthorization(request: Request) {
  const expectedKey = requireInternalApiKey();
  const received = request.headers.get("authorization");

  if (!expectedKey || received !== `Bearer ${expectedKey}`) {
    throw unauthorized("Authorization interna invalida o ausente.");
  }
}

async function resolveRecipient(input: SendWhatsappTemplatePayload): Promise<ResolvedRecipient> {
  if (input.recipientRole === "patient") {
    const patient = await prisma.patient.findUnique({
      where: { id: input.recipientId },
      include: { user: true },
    });

    if (!patient) {
      throw notFound("El paciente destinatario no existe.");
    }

    return {
      role: "patient",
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
    role: "caregiver",
    recipientUserId: caregiver.userId,
    phone: caregiver.user.phone,
    patientId: input.patientId ?? null,
    caregiverId: caregiver.id,
  };
}

export async function sendWhatsappTemplateMessage(
  input: SendWhatsappTemplatePayload,
  options?: { triggerSource?: string },
) {
  const config = requireWhatsappConfig();
  const env = getServerEnv();
  const triggerSource = options?.triggerSource ?? "manual_api";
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
  const configuredTemplate = env.whatsappTemplates[input.templateKey];
  const fallbackRequestPayload = buildTemplatePayload({
    to: normalizedPhone,
    templateName: configuredTemplate.providerTemplateName,
    language: configuredTemplate.language,
    parameters: input.parameters,
  });

  let resolvedTemplate: ResolvedTemplate;

  try {
    resolvedTemplate = await resolveApprovedTemplateOrThrow(input.templateKey, {
      parameters: input.parameters,
    });
  } catch (error) {
    const appError = toAppError(
      error,
      "No fue posible validar el template de WhatsApp antes del envio.",
    );

    await createFailedWhatsappMessage({
      messageId: createId("wamessage"),
      payload: input,
      triggerSource,
      recipient,
      normalizedPhone,
      attemptedTemplateName: configuredTemplate.providerTemplateName,
      attemptedLanguage: configuredTemplate.language,
      requestPayload: fallbackRequestPayload,
      error: appError,
      attemptCount: 0,
    });

    throw appError;
  }

  const template = await prisma.whatsappTemplate.upsert({
    where: { templateKey: input.templateKey },
    update: {
      providerTemplateName: resolvedTemplate.providerTemplateName,
      language: resolvedTemplate.language,
    },
    create: {
      id: createId("whatsapp-template"),
      templateKey: input.templateKey,
      providerTemplateName: resolvedTemplate.providerTemplateName,
      language: resolvedTemplate.language,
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
      triggerSource,
      status: "queued",
      attemptCount: 1,
      requestPayload,
      queuedAt,
    },
  });

  try {
    const response = await fetchMeta(
      `https://graph.facebook.com/${config.graphApiVersion}/${config.phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestPayload),
      },
      META_SEND_TIMEOUT_MS,
      "Meta no respondio a tiempo al intentar enviar el mensaje de WhatsApp.",
    );

    const rawResponse = await response.text();
    const providerResponse = parseJsonSafely(rawResponse) as MetaSendResponse | string;
    const providerResponseJson = providerResponse as Prisma.InputJsonValue;

    if (!response.ok) {
      const providerError =
        typeof providerResponse === "string" ? undefined : providerResponse.error;
      let appError = internalError(
        buildMetaProviderMessage(
          providerError,
          "Meta no acepto el envio del mensaje de WhatsApp.",
        ),
      );

      if (providerError?.code?.toString() === "132001") {
        try {
          await resolveApprovedTemplateOrThrow(input.templateKey, {
            parameters: input.parameters,
            forceRefresh: true,
          });
        } catch (templateError) {
          appError = toAppError(templateError, appError.message);
        }
      }

      await prisma.whatsappMessage.update({
        where: { id: messageId },
        data: {
          status: "failed",
          providerResponse: providerResponseJson,
          providerStatusCode: response.status,
          providerErrorCode: providerError?.code?.toString() ?? null,
          providerErrorType: providerError?.type ?? null,
          errorMessage: appError.message,
          failedAt: new Date(),
        },
      });

      await createWhatsappAuditLog({
        messageId,
        action: "failed",
        performedByUserId: input.requestedByUserId ?? recipient.recipientUserId,
        summary: appError.message,
      });

      throw appError;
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

    await createWhatsappAuditLog({
      messageId,
      action: "sent",
      performedByUserId: input.requestedByUserId ?? recipient.recipientUserId,
      summary: "Template de WhatsApp enviado correctamente.",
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

    await createWhatsappAuditLog({
      messageId,
      action: "failed",
      performedByUserId: input.requestedByUserId ?? recipient.recipientUserId,
      summary: "El envio de WhatsApp fallo antes de completar la respuesta del proveedor.",
    });

    throw internalError("No fue posible completar el envio de WhatsApp.");
  }
}
