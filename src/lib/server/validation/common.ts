import { z } from "zod";

export const roleSchema = z.enum(["doctor", "caregiver", "patient"]);
export const riskLevelSchema = z.enum(["low", "medium", "high", "critical"]);
export const dependencyLevelSchema = z.enum(["independent", "partial", "dependent"]);
export const alertSeveritySchema = z.enum(["medium", "high", "critical"]);
export const alertCategorySchema = z.enum([
  "clinical",
  "adherence",
  "social",
  "fall_risk",
  "medication",
]);
export const taskPrioritySchema = z.enum(["routine", "attention", "urgent"]);
export const measurementTypeSchema = z.enum([
  "blood_pressure",
  "glucose",
  "weight",
  "heart_rate",
  "oxygen",
  "temperature",
]);
export const followUpContactTypeSchema = z.enum([
  "call",
  "video",
  "in_person",
  "home_visit",
  "caregiver_report",
  "patient_report",
]);
export const assessmentTypeSchema = z.enum(["initial", "reassessment"]);
export const wellbeingSchema = z.enum(["bien", "regular", "mal"]);
export const whatsappTemplateKeySchema = z.enum([
  "confirmation_attention",
  "visit_reminder",
  "post_follow_up",
]);
export const whatsappRecipientRoleSchema = z.enum(["patient", "caregiver"]);

export const idSchema = z.string().trim().min(1, "El identificador es requerido.");

export const isoDateTimeSchema = z
  .string()
  .trim()
  .min(1, "La fecha es requerida.")
  .refine((value) => !Number.isNaN(Date.parse(value)), "La fecha no es valida.");

export function textFieldSchema(label: string, max = 4000) {
  return z.string().trim().max(max, `${label} excede el maximo permitido.`);
}

export function requiredTextFieldSchema(label: string, max = 4000) {
  return textFieldSchema(label, max).min(1, `${label} es requerido.`);
}

export function optionalTextFieldSchema(label: string, max = 4000) {
  return z
    .string()
    .trim()
    .max(max, `${label} excede el maximo permitido.`)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined));
}
