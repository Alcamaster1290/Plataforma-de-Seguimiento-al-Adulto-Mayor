import type {
  AlertSeverity,
  DependencyLevel,
  FollowUpContactType,
  FollowUpFrequency,
  RiskLevel,
  TaskPriority,
  TaskStatus,
  WellbeingStatus,
} from "@/lib/domain/types";

export const riskLabels: Record<RiskLevel, string> = {
  low: "Bajo",
  medium: "Moderado",
  high: "Alto",
  critical: "Critico",
};

export const dependencyLabels: Record<DependencyLevel, string> = {
  independent: "Independiente",
  partial: "Dependencia parcial",
  dependent: "Dependencia alta",
};

export const contactTypeLabels: Record<FollowUpContactType, string> = {
  call: "Llamada",
  video: "Videollamada",
  in_person: "Presencial",
  home_visit: "Visita domiciliaria",
  caregiver_report: "Reporte de cuidador",
  patient_report: "Reporte del paciente",
};

export const followUpFrequencyLabels: Record<FollowUpFrequency, string> = {
  weekly: "Semanal",
  biweekly: "Quincenal",
  monthly: "Mensual",
};

export const taskPriorityLabels: Record<TaskPriority, string> = {
  routine: "Rutina",
  attention: "Atencion",
  urgent: "Urgente",
};

export const taskStatusLabels: Record<TaskStatus, string> = {
  pending: "Pendiente",
  completed: "Completada",
  cancelled: "Cancelada",
};

export const alertSeverityLabels: Record<AlertSeverity, string> = {
  medium: "Moderada",
  high: "Alta",
  critical: "Critica",
};

export const wellbeingLabels: Record<WellbeingStatus, string> = {
  bien: "Me siento bien",
  regular: "Me siento regular",
  mal: "Me siento mal",
};
