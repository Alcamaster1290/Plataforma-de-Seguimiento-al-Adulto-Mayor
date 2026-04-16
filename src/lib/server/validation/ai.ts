import { z } from "zod";
import {
  alertSeveritySchema,
  dependencyLevelSchema,
  idSchema,
  isoDateTimeSchema,
  requiredTextFieldSchema,
  riskLevelSchema,
} from "@/lib/server/validation/common";

const caregiverMiniViewSchema = z.object({
  id: idSchema,
  fullName: requiredTextFieldSchema("El nombre del cuidador", 160),
  phone: requiredTextFieldSchema("El telefono del cuidador", 40),
  relationship: requiredTextFieldSchema("La relacion del cuidador", 120),
  isPrimary: z.boolean(),
});

const alertSummarySchema = z.object({
  id: idSchema,
  patientId: idSchema,
  patientName: requiredTextFieldSchema("El nombre del paciente", 160),
  severity: alertSeveritySchema,
  title: requiredTextFieldSchema("El titulo de la alerta", 240),
  description: requiredTextFieldSchema("La descripcion de la alerta", 2000),
  createdAt: isoDateTimeSchema,
});

const timelineEntrySchema = z.object({
  id: idSchema,
  timestamp: isoDateTimeSchema,
  label: requiredTextFieldSchema("La etiqueta de la timeline", 120),
  title: requiredTextFieldSchema("El titulo de la timeline", 240),
  description: requiredTextFieldSchema("La descripcion de la timeline", 2000),
  tone: z.enum(["neutral", "alert", "task"]),
});

const patientMeasurementViewSchema = z.object({
  id: idSchema,
  label: requiredTextFieldSchema("La etiqueta de la medicion", 120),
  value: requiredTextFieldSchema("El valor de la medicion", 120),
  unit: z.string().trim().max(40).nullable().optional(),
  measuredAt: isoDateTimeSchema,
});

const patientMedicationViewSchema = z.object({
  id: idSchema,
  name: requiredTextFieldSchema("El nombre del medicamento", 160),
  dosage: requiredTextFieldSchema("La dosis", 120),
  schedule: requiredTextFieldSchema("El horario", 160),
  instructions: requiredTextFieldSchema("Las instrucciones", 2000),
});

export const patientProfileViewSchema = z.object({
  patientId: idSchema,
  patientName: requiredTextFieldSchema("El nombre del paciente", 160),
  nationalId: requiredTextFieldSchema("El DNI", 32),
  age: z.number().int().nonnegative(),
  birthDate: z.string().trim().min(4),
  sex: z.enum(["female", "male"]),
  district: requiredTextFieldSchema("El distrito", 120),
  address: requiredTextFieldSchema("La direccion", 240),
  livingArrangement: requiredTextFieldSchema("La convivencia", 240),
  emergencyContactName: requiredTextFieldSchema("El contacto de emergencia", 160),
  emergencyContactPhone: requiredTextFieldSchema("El telefono de emergencia", 40),
  doctorName: requiredTextFieldSchema("El nombre del medico", 160),
  doctorSpecialty: requiredTextFieldSchema("La especialidad", 160),
  primaryCaregiver: caregiverMiniViewSchema.optional(),
  caregivers: z.array(caregiverMiniViewSchema),
  responsibleSince: isoDateTimeSchema,
  lastReviewAt: isoDateTimeSchema,
  nextReviewAt: isoDateTimeSchema,
  followUpFrequencyLabel: requiredTextFieldSchema("La frecuencia de seguimiento", 120),
  riskLevel: riskLevelSchema,
  dependencyLevel: dependencyLevelSchema,
  baselineStatus: requiredTextFieldSchema("El resumen clinico", 4000),
  functionalStatus: requiredTextFieldSchema("El estado funcional", 4000),
  cognitiveStatus: requiredTextFieldSchema("El estado cognitivo", 4000),
  affectiveStatus: requiredTextFieldSchema("El estado afectivo", 4000),
  socialStatus: requiredTextFieldSchema("El estado social", 4000),
  nutritionStatus: requiredTextFieldSchema("El estado nutricional", 4000),
  carePlanSummary: requiredTextFieldSchema("El plan de cuidados", 6000),
  alarmSignals: z.array(z.string().trim().min(1)),
  conditions: z.array(z.string().trim().min(1)),
  medications: z.array(patientMedicationViewSchema),
  alerts: z.array(alertSummarySchema),
  measurements: z.array(patientMeasurementViewSchema),
  recentIncidents: z.array(timelineEntrySchema),
  timeline: z.array(timelineEntrySchema),
  nextAction: requiredTextFieldSchema("La proxima accion", 4000),
  lastAssessmentSummary: z.string().trim().max(4000).optional(),
});

export const chatRequestSchema = z.object({
  message: requiredTextFieldSchema("El mensaje", 4000),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: requiredTextFieldSchema("El contenido del historial", 4000),
      }),
    )
    .max(30),
  patientContext: patientProfileViewSchema,
});

export const assessmentAiRequestSchema = z.object({
  form: z.object({
    functionalDependency: z.string().trim().max(4000),
    fallRisk: z.string().trim().max(4000),
    cognition: z.string().trim().max(4000),
    affectiveState: z.string().trim().max(4000),
    socialSupport: z.string().trim().max(4000),
    nutrition: z.string().trim().max(4000),
    geriatricSyndromes: z.string().trim().max(4000),
    vitalSigns: z.string().trim().max(4000),
    summary: z.string().trim().max(6000),
  }),
  patientContext: patientProfileViewSchema,
});

export const followUpAiRequestSchema = z.object({
  form: z.object({
    changesSinceLast: z.string().trim().max(6000),
    newSymptoms: z.string().trim().max(6000),
    adherence: z.string().trim().max(4000),
  }),
  patientContext: patientProfileViewSchema,
});

export const reportAiRequestSchema = z.object({
  patientContext: patientProfileViewSchema,
});
