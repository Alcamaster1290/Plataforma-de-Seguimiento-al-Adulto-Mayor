import { z } from "zod";
import {
  idSchema,
  optionalTextFieldSchema,
  whatsappRecipientRoleSchema,
  whatsappTemplateKeySchema,
} from "@/lib/server/validation/common";

export const sendWhatsappTemplateSchema = z
  .object({
    templateKey: whatsappTemplateKeySchema,
    recipientRole: whatsappRecipientRoleSchema,
    recipientId: idSchema,
    patientId: optionalTextFieldSchema("El paciente asociado", 120),
    caregiverId: optionalTextFieldSchema("El cuidador asociado", 120),
    parameters: z.array(z.string().trim().min(1).max(240)).max(10).optional(),
    requestedByUserId: optionalTextFieldSchema("El usuario solicitante", 120),
  })
  .superRefine((value, ctx) => {
    if (value.recipientRole === "patient" && value.patientId && value.patientId !== value.recipientId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["patientId"],
        message: "patientId debe coincidir con recipientId cuando el destinatario es paciente.",
      });
    }

    if (
      value.recipientRole === "caregiver" &&
      value.caregiverId &&
      value.caregiverId !== value.recipientId
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["caregiverId"],
        message: "caregiverId debe coincidir con recipientId cuando el destinatario es cuidador.",
      });
    }
  });

export type SendWhatsappTemplatePayload = z.infer<typeof sendWhatsappTemplateSchema>;
