import { z } from "zod";
import {
  alertCategorySchema,
  alertSeveritySchema,
  assessmentTypeSchema,
  dependencyLevelSchema,
  followUpContactTypeSchema,
  idSchema,
  isoDateTimeSchema,
  measurementTypeSchema,
  optionalTextFieldSchema,
  requiredTextFieldSchema,
  riskLevelSchema,
  taskPrioritySchema,
  textFieldSchema,
  wellbeingSchema,
} from "@/lib/server/validation/common";

export const createAssessmentSchema = z.object({
  patientId: idSchema,
  doctorId: idSchema,
  assessmentDate: isoDateTimeSchema,
  type: assessmentTypeSchema,
  summary: requiredTextFieldSchema("El resumen clinico", 6000),
  antecedents: requiredTextFieldSchema("Los antecedentes relevantes", 6000),
  functionalDependency: requiredTextFieldSchema("La dependencia funcional", 6000),
  fallRisk: requiredTextFieldSchema("El riesgo de caidas", 4000),
  cognition: requiredTextFieldSchema("La evaluacion de cognicion", 4000),
  affectiveState: requiredTextFieldSchema("El estado afectivo", 4000),
  socialSupport: requiredTextFieldSchema("El soporte sociofamiliar", 4000),
  nutrition: requiredTextFieldSchema("La valoracion nutricional", 4000),
  geriatricSyndromes: requiredTextFieldSchema("Los sindromes geriatricos", 4000),
  vitalSigns: requiredTextFieldSchema("Los signos vitales", 4000),
  followUpPlan: requiredTextFieldSchema("El plan de seguimiento", 6000),
  controlFrequency: requiredTextFieldSchema("La frecuencia de control", 120),
  riskLevel: riskLevelSchema,
  dependencyLevel: dependencyLevelSchema,
  nextReviewAt: isoDateTimeSchema,
});

export const createFollowUpSchema = z.object({
  patientId: idSchema,
  doctorId: idSchema,
  createdByUserId: idSchema,
  contactType: followUpContactTypeSchema.refine(
    (value) => value !== "caregiver_report" && value !== "patient_report",
    "El tipo de contacto debe ser clinico.",
  ),
  changesSinceLast: requiredTextFieldSchema("Los cambios desde el ultimo control", 6000),
  newSymptoms: textFieldSchema("Los sintomas nuevos", 6000),
  adherence: requiredTextFieldSchema("La adherencia", 4000),
  observations: requiredTextFieldSchema("Las observaciones", 6000),
  clinicalDecision: requiredTextFieldSchema("La decision clinica", 6000),
  nextReviewAt: isoDateTimeSchema,
  task: z
    .object({
      caregiverId: idSchema,
      title: requiredTextFieldSchema("El titulo de la tarea", 240),
      description: requiredTextFieldSchema("La descripcion de la tarea", 2000),
      priority: taskPrioritySchema,
      dueDate: isoDateTimeSchema,
      instructions: requiredTextFieldSchema("Las instrucciones", 2000),
    })
    .optional(),
  alert: z
    .object({
      severity: alertSeveritySchema,
      category: alertCategorySchema,
      title: requiredTextFieldSchema("El titulo de la alerta", 240),
      description: requiredTextFieldSchema("La descripcion de la alerta", 2000),
    })
    .optional(),
});

export const reportIncidentSchema = z
  .object({
    patientId: idSchema,
    caregiverId: idSchema,
    createdByUserId: idSchema,
    symptom: textFieldSchema("El sintoma principal", 240),
    incidentDescription: requiredTextFieldSchema("La descripcion de la incidencia", 4000),
    comment: textFieldSchema("El comentario", 4000),
    taskId: optionalTextFieldSchema("La tarea asociada", 120),
    markTaskCompleted: z.boolean(),
    measurementType: measurementTypeSchema.optional(),
    measurementValue: optionalTextFieldSchema("El valor de medicion", 120),
    measurementUnit: optionalTextFieldSchema("La unidad de medicion", 40),
    escalate: z.boolean(),
    alertSeverity: alertSeveritySchema.optional(),
  })
  .superRefine((value, ctx) => {
    if (value.measurementValue && !value.measurementType) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["measurementType"],
        message: "El tipo de medicion es obligatorio si envias un valor.",
      });
    }
  });

export const submitPatientStatusSchema = z.object({
  patientId: idSchema,
  patientUserId: idSchema,
  wellbeing: wellbeingSchema,
  symptom: textFieldSchema("El sintoma principal", 240),
  comment: textFieldSchema("El comentario", 2000),
});

export const resolveTaskSchema = z.object({
  taskId: idSchema,
  completedByUserId: idSchema,
  completionNote: requiredTextFieldSchema("La nota de cierre", 2000),
});

export type CreateAssessmentPayload = z.infer<typeof createAssessmentSchema>;
export type CreateFollowUpPayload = z.infer<typeof createFollowUpSchema>;
export type ReportIncidentPayload = z.infer<typeof reportIncidentSchema>;
export type SubmitPatientStatusPayload = z.infer<typeof submitPatientStatusSchema>;
export type ResolveTaskPayload = z.infer<typeof resolveTaskSchema>;
