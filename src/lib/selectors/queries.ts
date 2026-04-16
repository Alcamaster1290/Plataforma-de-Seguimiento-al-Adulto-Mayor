import { DEMO_NOW } from "@/lib/data/reference";
import {
  contactTypeLabels,
  dependencyLabels,
  followUpFrequencyLabels,
  riskLabels,
} from "@/lib/domain/labels";
import type {
  AlertSeverity,
  DependencyLevel,
  RiskLevel,
  Role,
  TaskPriority,
} from "@/lib/domain/types";
import type { DemoStoreState } from "@/lib/demo-state/types";
import { calculateAge, formatDateTime, relativeLabel } from "@/lib/utils/format";

const demoNowMs = new Date(DEMO_NOW).getTime();
const dayMs = 24 * 60 * 60 * 1000;

function sortByDateDesc<T>(items: T[], selector: (item: T) => string) {
  return [...items].sort(
    (a, b) =>
      new Date(selector(b)).getTime() - new Date(selector(a)).getTime(),
  );
}

function severityWeight(value: AlertSeverity) {
  return { critical: 3, high: 2, medium: 1 }[value];
}

function priorityWeight(value: TaskPriority) {
  return { urgent: 3, attention: 2, routine: 1 }[value];
}

export interface CaregiverMiniView {
  id: string;
  fullName: string;
  phone: string;
  relationship: string;
  isPrimary: boolean;
}

export interface AlertSummary {
  id: string;
  patientId: string;
  patientName: string;
  severity: AlertSeverity;
  title: string;
  description: string;
  createdAt: string;
}

export interface TaskSummary {
  id: string;
  patientId: string;
  patientName: string;
  caregiverId: string;
  caregiverName: string;
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string;
  status: string;
}

export interface TimelineEntry {
  id: string;
  timestamp: string;
  label: string;
  title: string;
  description: string;
  tone: "neutral" | "alert" | "task";
}

export interface PatientListFilters {
  search: string;
  risk: RiskLevel | "all";
  dependency: DependencyLevel | "all";
  district: string | "all";
  caregiverId: string | "all";
  status: "all" | "alert" | "overdue" | "stable";
  lastAttention: "all" | "7d" | "30d";
}

export interface PatientListItem {
  id: string;
  fullName: string;
  phone: string;
  age: number;
  district: string;
  riskLevel: RiskLevel;
  dependencyLevel: DependencyLevel;
  caregiverNames: string[];
  caregiverIds: string[];
  lastReviewAt: string;
  nextReviewAt: string;
  openAlertCount: number;
  statusLabel: string;
}

export interface PatientProfileView {
  patientId: string;
  patientName: string;
  nationalId: string;
  age: number;
  birthDate: string;
  sex: "female" | "male";
  district: string;
  address: string;
  livingArrangement: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  doctorName: string;
  doctorSpecialty: string;
  primaryCaregiver?: CaregiverMiniView;
  caregivers: CaregiverMiniView[];
  responsibleSince: string;
  lastReviewAt: string;
  nextReviewAt: string;
  followUpFrequencyLabel: string;
  riskLevel: RiskLevel;
  dependencyLevel: DependencyLevel;
  baselineStatus: string;
  functionalStatus: string;
  cognitiveStatus: string;
  affectiveStatus: string;
  socialStatus: string;
  nutritionStatus: string;
  carePlanSummary: string;
  alarmSignals: string[];
  conditions: string[];
  medications: Array<{
    id: string;
    name: string;
    dosage: string;
    schedule: string;
    instructions: string;
  }>;
  alerts: AlertSummary[];
  measurements: Array<{
    id: string;
    label: string;
    value: string;
    unit?: string | null;
    measuredAt: string;
  }>;
  recentIncidents: TimelineEntry[];
  timeline: TimelineEntry[];
  nextAction: string;
  lastAssessmentSummary?: string;
}

export interface DoctorDashboardData {
  doctorName: string;
  panelLimit: number;
  activePatients: number;
  openAlerts: number;
  overdueFollowUps: number;
  pendingTasks: number;
  prioritizedPatients: PatientListItem[];
  recentAlerts: AlertSummary[];
  upcomingReviews: Array<{
    patientId: string;
    patientName: string;
    nextReviewAt: string;
    frequencyLabel: string;
  }>;
  recentChanges: TimelineEntry[];
}

export interface CaregiverDashboardData {
  caregiverName: string;
  patientCount: number;
  todayTasks: TaskSummary[];
  alerts: AlertSummary[];
  patients: Array<{
    patientId: string;
    patientName: string;
    nextReviewAt: string;
    carePlanSummary: string;
    warningSignals: string[];
  }>;
  reminders: Array<{
    patientId: string;
    patientName: string;
    medication: string;
    schedule: string;
  }>;
}

export interface PatientHomeData {
  patientId: string;
  patientName: string;
  nextReviewAt: string;
  carePlanSummary: string;
  alarmSignals: string[];
  medications: Array<{
    id: string;
    medication: string;
    dosage: string;
    schedule: string;
  }>;
  helpContact: {
    doctorName: string;
    doctorPhone: string;
    caregiverName?: string;
  };
}

export function getUserById(state: DemoStoreState, userId: string) {
  return state.users.find((item) => item.id === userId);
}

export function getDoctorProfiles(state: DemoStoreState) {
  return state.doctors.map((doctor) => ({
    ...doctor,
    user: getUserById(state, doctor.userId)!,
  }));
}

export function getCaregiverProfiles(state: DemoStoreState) {
  return state.caregivers.map((caregiver) => ({
    ...caregiver,
    user: getUserById(state, caregiver.userId)!,
  }));
}

export function getPatientProfiles(state: DemoStoreState) {
  return state.patients.map((patient) => ({
    ...patient,
    user: getUserById(state, patient.userId)!,
  }));
}

export function getPatientUser(state: DemoStoreState, patientId: string) {
  const patient = state.patients.find((item) => item.id === patientId);
  return patient ? getUserById(state, patient.userId) : undefined;
}

export function getPrimaryCaregiver(
  state: DemoStoreState,
  patientId: string,
): CaregiverMiniView | undefined {
  const link = state.patientCaregivers.find(
    (item) => item.patientId === patientId && item.isPrimary,
  );

  if (!link) return undefined;

  const caregiver = state.caregivers.find((item) => item.id === link.caregiverId);
  const user = caregiver ? getUserById(state, caregiver.userId) : undefined;

  if (!caregiver || !user) return undefined;

  return {
    id: caregiver.id,
    fullName: user.fullName,
    phone: user.phone,
    relationship: link.relationship,
    isPrimary: link.isPrimary,
  };
}

export function getCaregiversForPatient(state: DemoStoreState, patientId: string) {
  return state.patientCaregivers
    .filter((item) => item.patientId === patientId)
    .map((link) => {
      const caregiver = state.caregivers.find(
        (item) => item.id === link.caregiverId,
      )!;
      const user = getUserById(state, caregiver.userId)!;

      return {
        id: caregiver.id,
        fullName: user.fullName,
        phone: user.phone,
        relationship: link.relationship,
        isPrimary: link.isPrimary,
      };
    })
    .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
}

export function getOpenAlertsForPatient(state: DemoStoreState, patientId: string) {
  const patientName = getPatientUser(state, patientId)?.fullName ?? "Paciente";

  return sortByDateDesc(
    state.alerts.filter(
      (item) => item.patientId === patientId && item.status === "open",
    ),
    (item) => item.createdAt,
  ).map((alert) => ({
    id: alert.id,
    patientId,
    patientName,
    severity: alert.severity,
    title: alert.title,
    description: alert.description,
    createdAt: alert.createdAt,
  }));
}

export function getConditionsForPatient(state: DemoStoreState, patientId: string) {
  return state.patientConditions
    .filter((item) => item.patientId === patientId && item.status === "active")
    .map((item) => {
      const condition = state.conditions.find(
        (conditionItem) => conditionItem.id === item.conditionId,
      );
      return condition?.name ?? item.conditionId;
    });
}

export function getActiveMedicationsForPatient(
  state: DemoStoreState,
  patientId: string,
) {
  return state.patientMedications
    .filter((item) => item.patientId === patientId && item.status === "active")
    .map((item) => {
      const medication = state.medications.find(
        (medicationItem) => medicationItem.id === item.medicationId,
      );

      return {
        id: item.id,
        name: medication?.name ?? item.medicationId,
        dosage: item.dosage,
        schedule: item.schedule,
        instructions: item.instructions,
      };
    });
}

export function getLatestMeasurementsForPatient(
  state: DemoStoreState,
  patientId: string,
) {
  const seen = new Set<string>();

  return sortByDateDesc(
    state.patientMeasurements.filter((item) => item.patientId === patientId),
    (item) => item.measuredAt,
  )
    .filter((measurement) => {
      if (seen.has(measurement.type)) return false;
      seen.add(measurement.type);
      return true;
    })
    .map((measurement) => ({
      id: measurement.id,
      label: measurement.label,
      value: measurement.value,
      unit: measurement.unit,
      measuredAt: measurement.measuredAt,
    }));
}

export function getTimelineForPatient(
  state: DemoStoreState,
  patientId: string,
): TimelineEntry[] {
  const followups = state.followUpEvents
    .filter((item) => item.patientId === patientId)
    .map((item) => ({
      id: item.id,
      timestamp: item.createdAt,
      label: contactTypeLabels[item.contactType],
      title: item.newSymptoms || item.clinicalDecision,
      description: item.observations || item.changesSinceLast,
      tone: item.linkedAlertId ? ("alert" as const) : ("neutral" as const),
    }));

  const assessments = state.assessments
    .filter((item) => item.patientId === patientId)
    .map((item) => ({
      id: item.id,
      timestamp: item.assessmentDate,
      label: item.type === "initial" ? "Valoración inicial" : "Revaloración",
      title: item.summary,
      description: item.followUpPlan,
      tone: "neutral" as const,
    }));

  const alerts = state.alerts
    .filter((item) => item.patientId === patientId)
    .map((item) => ({
      id: item.id,
      timestamp: item.createdAt,
      label: "Alerta",
      title: item.title,
      description: item.description,
      tone: "alert" as const,
    }));

  const tasks = state.careTasks
    .filter((item) => item.patientId === patientId)
    .map((item) => ({
      id: item.id,
      timestamp: item.completedAt ?? item.createdAt,
      label: item.status === "completed" ? "Tarea completada" : "Tarea activa",
      title: item.title,
      description: item.completionNote ?? item.instructions,
      tone: "task" as const,
    }));

  return sortByDateDesc(
    [...followups, ...assessments, ...alerts, ...tasks],
    (item) => item.timestamp,
  ).slice(0, 12);
}

function getPatientListItem(state: DemoStoreState, patientId: string): PatientListItem {
  const patient = state.patients.find((item) => item.id === patientId)!;
  const user = getUserById(state, patient.userId)!;
  const assignment = state.patientAssignments.find(
    (item) => item.patientId === patientId && item.status === "active",
  )!;
  const summary = state.patientClinicalSummaries.find(
    (item) => item.patientId === patientId,
  )!;
  const caregivers = getCaregiversForPatient(state, patientId);
  const openAlerts = getOpenAlertsForPatient(state, patientId);
  const overdue = new Date(assignment.nextReviewAt).getTime() < demoNowMs;

  return {
    id: patient.id,
    fullName: user.fullName,
    phone: user.phone,
    age: calculateAge(patient.birthDate),
    district: patient.district,
    riskLevel: summary.riskLevel,
    dependencyLevel: summary.dependencyLevel,
    caregiverNames: caregivers.map((item) => item.fullName),
    caregiverIds: caregivers.map((item) => item.id),
    lastReviewAt: assignment.lastReviewAt,
    nextReviewAt: assignment.nextReviewAt,
    openAlertCount: openAlerts.length,
    statusLabel: overdue
      ? "Seguimiento vencido"
      : openAlerts.length > 0
        ? "Con alerta"
        : "Estable",
  };
}

function normalizePhoneSearch(value: string) {
  return value.replace(/\D/g, "");
}

function matchesFilters(item: PatientListItem, filters?: Partial<PatientListFilters>) {
  if (!filters) return true;

  const search = filters.search?.trim().toLowerCase();
  const normalizedSearchPhone = normalizePhoneSearch(filters.search ?? "");
  const normalizedItemPhone = normalizePhoneSearch(item.phone);
  const normalizedItemPhoneWithCountry =
    normalizedItemPhone.length === 9 ? `51${normalizedItemPhone}` : normalizedItemPhone;

  if (
    search &&
    !(
      item.fullName.toLowerCase().includes(search) ||
      item.district.toLowerCase().includes(search) ||
      item.caregiverNames.join(" ").toLowerCase().includes(search) ||
      (normalizedSearchPhone.length > 0 &&
        (normalizedItemPhone.includes(normalizedSearchPhone) ||
          normalizedItemPhoneWithCountry.includes(normalizedSearchPhone)))
    )
  ) {
    return false;
  }

  if (filters.risk && filters.risk !== "all" && item.riskLevel !== filters.risk) {
    return false;
  }

  if (
    filters.dependency &&
    filters.dependency !== "all" &&
    item.dependencyLevel !== filters.dependency
  ) {
    return false;
  }

  if (filters.district && filters.district !== "all" && item.district !== filters.district) {
    return false;
  }

  if (
    filters.caregiverId &&
    filters.caregiverId !== "all" &&
    !item.caregiverIds.includes(filters.caregiverId)
  ) {
    return false;
  }

  if (filters.status === "alert" && item.openAlertCount === 0) return false;
  if (
    filters.status === "overdue" &&
    new Date(item.nextReviewAt).getTime() >= demoNowMs
  ) {
    return false;
  }
  if (
    filters.status === "stable" &&
    (item.openAlertCount > 0 || new Date(item.nextReviewAt).getTime() < demoNowMs)
  ) {
    return false;
  }

  if (filters.lastAttention === "7d") {
    const diff = demoNowMs - new Date(item.lastReviewAt).getTime();
    if (diff > 7 * dayMs) return false;
  }

  if (filters.lastAttention === "30d") {
    const diff = demoNowMs - new Date(item.lastReviewAt).getTime();
    if (diff > 30 * dayMs) return false;
  }

  return true;
}

export function getDoctorPatientList(
  state: DemoStoreState,
  doctorId: string,
  filters?: Partial<PatientListFilters>,
) {
  return state.patientAssignments
    .filter((item) => item.doctorId === doctorId && item.status === "active")
    .map((item) => getPatientListItem(state, item.patientId))
    .filter((item) => matchesFilters(item, filters))
    .sort((a, b) => {
      const alertDiff = b.openAlertCount - a.openAlertCount;
      if (alertDiff !== 0) return alertDiff;

      const overdueDiff =
        new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime();
      if (overdueDiff !== 0) return overdueDiff;

      return a.fullName.localeCompare(b.fullName);
    });
}

export function getPatientProfileView(
  state: DemoStoreState,
  patientId: string,
): PatientProfileView | undefined {
  const patient = state.patients.find((item) => item.id === patientId);
  const summary = state.patientClinicalSummaries.find(
    (item) => item.patientId === patientId,
  );
  const assignment = state.patientAssignments.find(
    (item) => item.patientId === patientId && item.status === "active",
  );

  if (!patient || !summary || !assignment) return undefined;

  const patientUser = getUserById(state, patient.userId)!;
  const doctor = state.doctors.find((item) => item.id === assignment.doctorId)!;
  const doctorUser = getUserById(state, doctor.userId)!;
  const caregivers = getCaregiversForPatient(state, patientId);
  const alerts = getOpenAlertsForPatient(state, patientId);
  const timeline = getTimelineForPatient(state, patientId);
  const lastAssessment = sortByDateDesc(
    state.assessments.filter((item) => item.patientId === patientId),
    (item) => item.assessmentDate,
  )[0];

  return {
    patientId,
    patientName: patientUser.fullName,
    nationalId: patient.nationalId,
    age: calculateAge(patient.birthDate),
    birthDate: patient.birthDate,
    sex: patient.sex,
    district: patient.district,
    address: patient.address,
    livingArrangement: patient.livingArrangement,
    emergencyContactName: patient.emergencyContactName,
    emergencyContactPhone: patient.emergencyContactPhone,
    doctorName: doctorUser.fullName,
    doctorSpecialty: doctor.specialty,
    primaryCaregiver: caregivers.find((item) => item.isPrimary),
    caregivers,
    responsibleSince: assignment.responsibleSince,
    lastReviewAt: assignment.lastReviewAt,
    nextReviewAt: assignment.nextReviewAt,
    followUpFrequencyLabel: followUpFrequencyLabels[assignment.followUpFrequency],
    riskLevel: summary.riskLevel,
    dependencyLevel: summary.dependencyLevel,
    baselineStatus: summary.baselineStatus,
    functionalStatus: summary.functionalStatus,
    cognitiveStatus: summary.cognitiveStatus,
    affectiveStatus: summary.affectiveStatus,
    socialStatus: summary.socialStatus,
    nutritionStatus: summary.nutritionStatus,
    carePlanSummary: summary.carePlanSummary,
    alarmSignals: summary.alarmSignals,
    conditions: getConditionsForPatient(state, patientId),
    medications: getActiveMedicationsForPatient(state, patientId),
    alerts,
    measurements: getLatestMeasurementsForPatient(state, patientId),
    recentIncidents: timeline.filter((item) => item.tone === "alert").slice(0, 4),
    timeline,
    nextAction:
      new Date(assignment.nextReviewAt).getTime() < demoNowMs
        ? `Seguimiento vencido: ${formatDateTime(assignment.nextReviewAt)}`
        : `Próxima revisión ${relativeLabel(assignment.nextReviewAt).toLowerCase()}: ${formatDateTime(assignment.nextReviewAt)}`,
    lastAssessmentSummary: lastAssessment?.summary,
  };
}

export function getDoctorDashboardData(
  state: DemoStoreState,
  doctorId: string,
): DoctorDashboardData | undefined {
  const doctor = state.doctors.find((item) => item.id === doctorId);
  if (!doctor) return undefined;

  const doctorUser = getUserById(state, doctor.userId)!;
  const patientList = getDoctorPatientList(state, doctorId);
  const activePatientIds = new Set(patientList.map((item) => item.id));
  const openAlerts = state.alerts.filter(
    (item) => item.status === "open" && activePatientIds.has(item.patientId),
  );
  const overdueCount = patientList.filter(
    (item) => new Date(item.nextReviewAt).getTime() < demoNowMs,
  ).length;
  const pendingTasks = state.careTasks.filter(
    (item) =>
      item.status === "pending" &&
      activePatientIds.has(item.patientId),
  ).length;

  const recentAlerts = sortByDateDesc(openAlerts, (item) => item.createdAt)
    .slice(0, 4)
    .map((alert) => ({
      id: alert.id,
      patientId: alert.patientId,
      patientName: getPatientUser(state, alert.patientId)?.fullName ?? "Paciente",
      severity: alert.severity,
      title: alert.title,
      description: alert.description,
      createdAt: alert.createdAt,
    }));

  const recentChanges = patientList
    .flatMap((patient) => getTimelineForPatient(state, patient.id).slice(0, 2))
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 6);

  const upcomingReviews = sortByDateDesc(
    state.patientAssignments.filter(
      (item) => item.doctorId === doctorId && item.status === "active",
    ),
    (item) => item.nextReviewAt,
  )
    .reverse()
    .slice(0, 5)
    .map((assignment) => ({
      patientId: assignment.patientId,
      patientName:
        getPatientUser(state, assignment.patientId)?.fullName ?? "Paciente",
      nextReviewAt: assignment.nextReviewAt,
      frequencyLabel: followUpFrequencyLabels[assignment.followUpFrequency],
    }));

  const prioritizedPatients = [...patientList].sort((a, b) => {
    const alertDelta = b.openAlertCount - a.openAlertCount;
    if (alertDelta !== 0) return alertDelta;

    const riskDelta =
      severityWeight(
        a.riskLevel === "critical"
          ? "critical"
          : a.riskLevel === "high"
            ? "high"
            : "medium",
      ) -
      severityWeight(
        b.riskLevel === "critical"
          ? "critical"
          : b.riskLevel === "high"
            ? "high"
            : "medium",
      );
    if (riskDelta !== 0) return -riskDelta;

    return new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime();
  });

  return {
    doctorName: doctorUser.fullName,
    panelLimit: doctor.panelLimit,
    activePatients: patientList.length,
    openAlerts: openAlerts.length,
    overdueFollowUps: overdueCount,
    pendingTasks,
    prioritizedPatients: prioritizedPatients.slice(0, 6),
    recentAlerts,
    upcomingReviews,
    recentChanges,
  };
}

export function getTasksForCaregiver(state: DemoStoreState, caregiverId: string) {
  return sortByDateDesc(
    state.careTasks.filter((item) => item.caregiverId === caregiverId),
    (item) => item.dueDate,
  )
    .map((task) => ({
      id: task.id,
      patientId: task.patientId,
      patientName: getPatientUser(state, task.patientId)?.fullName ?? "Paciente",
      caregiverId,
      caregiverName:
        getUserById(
          state,
          state.caregivers.find((item) => item.id === caregiverId)?.userId ?? "",
        )?.fullName ?? "Cuidador",
      title: task.title,
      description: task.description,
      priority: task.priority,
      dueDate: task.dueDate,
      status: task.status,
    }))
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === "pending" ? -1 : 1;
      const priorityDiff = priorityWeight(b.priority) - priorityWeight(a.priority);
      if (priorityDiff !== 0) return priorityDiff;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });
}

export function getCaregiverDashboardData(
  state: DemoStoreState,
  caregiverId: string,
): CaregiverDashboardData | undefined {
  const caregiver = state.caregivers.find((item) => item.id === caregiverId);
  if (!caregiver) return undefined;

  const caregiverUser = getUserById(state, caregiver.userId)!;
  const patientIds = state.patientCaregivers
    .filter((item) => item.caregiverId === caregiverId)
    .map((item) => item.patientId);

  const alerts = sortByDateDesc(
    state.alerts.filter(
      (item) => item.status === "open" && patientIds.includes(item.patientId),
    ),
    (item) => item.createdAt,
  ).map((alert) => ({
    id: alert.id,
    patientId: alert.patientId,
    patientName: getPatientUser(state, alert.patientId)?.fullName ?? "Paciente",
    severity: alert.severity,
    title: alert.title,
    description: alert.description,
    createdAt: alert.createdAt,
  }));

  const todayTasks = getTasksForCaregiver(state, caregiverId).filter(
    (item) => item.status === "pending",
  );

  const patients = patientIds.map((patientId) => {
    const summary = state.patientClinicalSummaries.find(
      (item) => item.patientId === patientId,
    )!;
    const assignment = state.patientAssignments.find(
      (item) => item.patientId === patientId && item.status === "active",
    )!;

    return {
      patientId,
      patientName: getPatientUser(state, patientId)?.fullName ?? "Paciente",
      nextReviewAt: assignment.nextReviewAt,
      carePlanSummary: summary.carePlanSummary,
      warningSignals: summary.alarmSignals,
    };
  });

  const reminders = patientIds.flatMap((patientId) =>
    getActiveMedicationsForPatient(state, patientId).slice(0, 2).map((medication) => ({
      patientId,
      patientName: getPatientUser(state, patientId)?.fullName ?? "Paciente",
      medication: medication.name,
      schedule: medication.schedule,
    })),
  );

  return {
    caregiverName: caregiverUser.fullName,
    patientCount: patientIds.length,
    todayTasks,
    alerts: alerts.slice(0, 4),
    patients,
    reminders: reminders.slice(0, 5),
  };
}

export function getPatientHomeData(
  state: DemoStoreState,
  patientId: string,
): PatientHomeData | undefined {
  const patient = state.patients.find((item) => item.id === patientId);
  const summary = state.patientClinicalSummaries.find(
    (item) => item.patientId === patientId,
  );
  const assignment = state.patientAssignments.find(
    (item) => item.patientId === patientId && item.status === "active",
  );

  if (!patient || !summary || !assignment) return undefined;

  const doctor = state.doctors.find((item) => item.id === assignment.doctorId)!;
  const doctorUser = getUserById(state, doctor.userId)!;
  const primaryCaregiver = getPrimaryCaregiver(state, patientId);
  const patientUser = getPatientUser(state, patientId)!;

  return {
    patientId,
    patientName: patientUser.fullName,
    nextReviewAt: assignment.nextReviewAt,
    carePlanSummary: summary.carePlanSummary,
    alarmSignals: summary.alarmSignals,
    medications: getActiveMedicationsForPatient(state, patientId).map((item) => ({
      id: item.id,
      medication: item.name,
      dosage: item.dosage,
      schedule: item.schedule,
    })),
    helpContact: {
      doctorName: doctorUser.fullName,
      doctorPhone: doctorUser.phone,
      caregiverName: primaryCaregiver?.fullName,
    },
  };
}

export function getRoleActorOptions(state: DemoStoreState, role: Role) {
  if (role === "doctor") {
    return state.doctors.map((doctor) => ({
      id: doctor.id,
      label: getUserById(state, doctor.userId)?.fullName ?? doctor.id,
    }));
  }

  if (role === "caregiver") {
    return state.caregivers.map((caregiver) => ({
      id: caregiver.id,
      label: getUserById(state, caregiver.userId)?.fullName ?? caregiver.id,
    }));
  }

  return state.patients.map((patient) => ({
    id: patient.id,
    label: getUserById(state, patient.userId)?.fullName ?? patient.id,
  }));
}

export function getFilterOptions(state: DemoStoreState) {
  return {
    districts: [...new Set(state.patients.map((item) => item.district))].sort(),
    caregivers: getCaregiverProfiles(state).map((item) => ({
      id: item.id,
      label: item.user.fullName,
    })),
    risks: Object.entries(riskLabels).map(([value, label]) => ({ value, label })),
    dependencies: Object.entries(dependencyLabels).map(([value, label]) => ({
      value,
      label,
    })),
  };
}
