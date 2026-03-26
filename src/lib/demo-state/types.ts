import type {
  Alert,
  Assessment,
  AuditLog,
  CareTask,
  CaregiverProfile,
  Condition,
  Document,
  DoctorProfile,
  FollowUpEvent,
  Medication,
  Patient,
  PatientAssignment,
  PatientCaregiver,
  PatientClinicalSummary,
  PatientCondition,
  PatientMeasurement,
  PatientMedication,
  Role,
  User,
} from "@/lib/domain/types";

export interface DemoStoreState {
  users: User[];
  roles: Role[];
  doctors: DoctorProfile[];
  caregivers: CaregiverProfile[];
  patients: Patient[];
  patientAssignments: PatientAssignment[];
  patientCaregivers: PatientCaregiver[];
  patientClinicalSummaries: PatientClinicalSummary[];
  conditions: Condition[];
  patientConditions: PatientCondition[];
  medications: Medication[];
  patientMedications: PatientMedication[];
  assessments: Assessment[];
  followUpEvents: FollowUpEvent[];
  careTasks: CareTask[];
  alerts: Alert[];
  patientMeasurements: PatientMeasurement[];
  documents: Document[];
  auditLogs: AuditLog[];
}

export interface DemoSession {
  doctorId?: string;
  caregiverId?: string;
  patientId?: string;
}
