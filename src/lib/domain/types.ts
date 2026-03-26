export type Role = "doctor" | "caregiver" | "patient";

export type RiskLevel = "low" | "medium" | "high" | "critical";
export type DependencyLevel = "independent" | "partial" | "dependent";
export type AssignmentStatus = "active" | "paused" | "discharged";
export type FollowUpFrequency = "weekly" | "biweekly" | "monthly";
export type FollowUpContactType =
  | "call"
  | "video"
  | "in_person"
  | "home_visit"
  | "caregiver_report"
  | "patient_report";
export type TaskStatus = "pending" | "completed" | "cancelled";
export type TaskPriority = "routine" | "attention" | "urgent";
export type AlertSeverity = "medium" | "high" | "critical";
export type AlertStatus = "open" | "resolved";
export type AlertCategory =
  | "clinical"
  | "adherence"
  | "social"
  | "fall_risk"
  | "medication";
export type MeasurementType =
  | "blood_pressure"
  | "glucose"
  | "weight"
  | "heart_rate"
  | "oxygen"
  | "temperature";
export type AssessmentType = "initial" | "reassessment";
export type WellbeingStatus = "bien" | "regular" | "mal";

export interface TimestampedEntity {
  id: string;
  organizationId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface User extends TimestampedEntity {
  role: Role;
  fullName: string;
  email: string;
  phone: string;
}

export interface DoctorProfile extends TimestampedEntity {
  userId: string;
  licenseNumber: string;
  specialty: string;
  panelLimit: number;
}

export interface CaregiverProfile extends TimestampedEntity {
  userId: string;
  district: string;
  summary: string;
}

export interface Patient extends TimestampedEntity {
  userId: string;
  nationalId: string;
  birthDate: string;
  sex: "female" | "male";
  district: string;
  address: string;
  livingArrangement: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
}

export interface PatientAssignment extends TimestampedEntity {
  doctorId: string;
  patientId: string;
  status: AssignmentStatus;
  responsibleSince: string;
  lastReviewAt: string;
  nextReviewAt: string;
  followUpFrequency: FollowUpFrequency;
  commercialPrimaryCaregiverIncluded: boolean;
}

export interface PatientCaregiver extends TimestampedEntity {
  patientId: string;
  caregiverId: string;
  isPrimary: boolean;
  relationship: string;
  notes: string;
}

export interface PatientClinicalSummary extends TimestampedEntity {
  patientId: string;
  riskLevel: RiskLevel;
  dependencyLevel: DependencyLevel;
  baselineStatus: string;
  functionalStatus: string;
  cognitiveStatus: string;
  affectiveStatus: string;
  socialStatus: string;
  nutritionStatus: string;
  geriatricSyndromes: string[];
  carePlanSummary: string;
  alarmSignals: string[];
  preferredContactWindow: string;
}

export interface Condition extends TimestampedEntity {
  name: string;
  category: string;
}

export interface PatientCondition extends TimestampedEntity {
  patientId: string;
  conditionId: string;
  status: "active" | "resolved";
  diagnosedAt: string;
  notes: string;
}

export interface Medication extends TimestampedEntity {
  name: string;
  presentation: string;
}

export interface PatientMedication extends TimestampedEntity {
  patientId: string;
  medicationId: string;
  dosage: string;
  schedule: string;
  purpose: string;
  instructions: string;
  status: "active" | "paused" | "completed";
  startDate: string;
  endDate?: string | null;
}

export interface Assessment extends TimestampedEntity {
  patientId: string;
  doctorId: string;
  type: AssessmentType;
  assessmentDate: string;
  summary: string;
  antecedents: string;
  functionalDependency: string;
  fallRisk: string;
  cognition: string;
  affectiveState: string;
  socialSupport: string;
  nutrition: string;
  geriatricSyndromes: string;
  vitalSigns: string;
  followUpPlan: string;
  controlFrequency: string;
  riskLevel: RiskLevel;
  dependencyLevel: DependencyLevel;
}

export interface FollowUpEvent extends TimestampedEntity {
  patientId: string;
  doctorId?: string | null;
  createdByUserId: string;
  contactType: FollowUpContactType;
  changesSinceLast: string;
  newSymptoms: string;
  adherence: string;
  observations: string;
  clinicalDecision: string;
  nextReviewAt?: string | null;
  linkedTaskId?: string | null;
  linkedAlertId?: string | null;
}

export interface CareTask extends TimestampedEntity {
  patientId: string;
  caregiverId: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  instructions: string;
  createdByUserId: string;
  completedAt?: string | null;
  completionNote?: string | null;
}

export interface Alert extends TimestampedEntity {
  patientId: string;
  createdByUserId: string;
  severity: AlertSeverity;
  status: AlertStatus;
  category: AlertCategory;
  title: string;
  description: string;
  resolvedAt?: string | null;
  linkedEventId?: string | null;
}

export interface PatientMeasurement extends TimestampedEntity {
  patientId: string;
  type: MeasurementType;
  label: string;
  value: string;
  unit?: string | null;
  sourceRole: Role;
  sourceUserId: string;
  measuredAt: string;
  notes?: string | null;
}

export interface Document extends TimestampedEntity {
  patientId: string;
  title: string;
  documentType: "assessment_summary" | "care_plan" | "instruction_sheet";
  status: "available" | "draft";
}

export interface AuditLog extends TimestampedEntity {
  entityType: string;
  entityId: string;
  action: string;
  performedByUserId: string;
  occurredAt: string;
  summary: string;
}
