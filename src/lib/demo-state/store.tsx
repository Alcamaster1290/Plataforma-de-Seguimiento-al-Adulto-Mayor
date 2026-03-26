"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import { DEMO_STORAGE_KEY } from "@/lib/data/reference";
import { cloneDemoSeed } from "@/lib/data/seed";
import type {
  Alert,
  AlertCategory,
  AlertSeverity,
  Assessment,
  AssessmentType,
  CareTask,
  FollowUpContactType,
  FollowUpEvent,
  MeasurementType,
  RiskLevel,
  DependencyLevel,
  TaskPriority,
  WellbeingStatus,
} from "@/lib/domain/types";
import type { DemoSession, DemoStoreState } from "@/lib/demo-state/types";
import { createId } from "@/lib/utils/id";

export interface CreateAssessmentInput {
  patientId: string;
  doctorId: string;
  assessmentDate: string;
  type: AssessmentType;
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
  nextReviewAt: string;
}

export interface CreateFollowUpInput {
  patientId: string;
  doctorId: string;
  createdByUserId: string;
  contactType: FollowUpContactType;
  changesSinceLast: string;
  newSymptoms: string;
  adherence: string;
  observations: string;
  clinicalDecision: string;
  nextReviewAt: string;
  task?: {
    caregiverId: string;
    title: string;
    description: string;
    priority: TaskPriority;
    dueDate: string;
    instructions: string;
  };
  alert?: {
    severity: AlertSeverity;
    category: AlertCategory;
    title: string;
    description: string;
  };
}

export interface ResolveTaskInput {
  taskId: string;
  completedByUserId: string;
  completionNote: string;
}

export interface ReportIncidentInput {
  patientId: string;
  caregiverId: string;
  createdByUserId: string;
  symptom: string;
  incidentDescription: string;
  comment: string;
  taskId?: string;
  markTaskCompleted: boolean;
  measurementType?: MeasurementType;
  measurementValue?: string;
  measurementUnit?: string;
  escalate: boolean;
  alertSeverity?: AlertSeverity;
}

export interface SubmitPatientStatusInput {
  patientId: string;
  patientUserId: string;
  wellbeing: WellbeingStatus;
  symptom: string;
  comment: string;
}

type DemoAction =
  | { type: "hydrate"; payload: DemoStoreState }
  | { type: "reset"; payload: DemoStoreState }
  | { type: "assessment/create"; payload: CreateAssessmentInput }
  | { type: "follow-up/create"; payload: CreateFollowUpInput }
  | { type: "task/resolve"; payload: ResolveTaskInput }
  | { type: "incident/report"; payload: ReportIncidentInput }
  | { type: "patient-status/submit"; payload: SubmitPatientStatusInput };

interface DemoDataContextValue {
  state: DemoStoreState;
  session: DemoSession;
  hydrated: boolean;
  setActor: (role: "doctor" | "caregiver" | "patient", id: string) => void;
  resetDemoState: () => void;
  createAssessment: (input: CreateAssessmentInput) => void;
  createFollowUpEvent: (input: CreateFollowUpInput) => void;
  resolveTask: (input: ResolveTaskInput) => void;
  reportIncident: (input: ReportIncidentInput) => void;
  submitPatientStatus: (input: SubmitPatientStatusInput) => void;
}

const DemoDataContext = createContext<DemoDataContextValue | null>(null);

function nowIso() {
  return new Date().toISOString();
}

function appendAuditLog(
  state: DemoStoreState,
  entityType: string,
  entityId: string,
  action: string,
  performedByUserId: string,
  summary: string,
) {
  state.auditLogs.unshift({
    id: createId("audit"),
    entityType,
    entityId,
    action,
    performedByUserId,
    occurredAt: nowIso(),
    summary,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  });
}

function updateAssignmentReview(
  state: DemoStoreState,
  patientId: string,
  nextReviewAt: string,
) {
  const assignment = state.patientAssignments.find(
    (item) => item.patientId === patientId && item.status === "active",
  );

  if (!assignment) return;

  assignment.lastReviewAt = nowIso();
  assignment.nextReviewAt = nextReviewAt;
  assignment.updatedAt = nowIso();
}

function reducer(state: DemoStoreState, action: DemoAction): DemoStoreState {
  switch (action.type) {
    case "hydrate":
    case "reset":
      return action.payload;
    case "assessment/create": {
      const nextState = structuredClone(state);
      const input = action.payload;
      const timestamp = nowIso();

      const assessment: Assessment = {
        id: createId("assessment"),
        patientId: input.patientId,
        doctorId: input.doctorId,
        type: input.type,
        assessmentDate: input.assessmentDate,
        summary: input.summary,
        antecedents: input.antecedents,
        functionalDependency: input.functionalDependency,
        fallRisk: input.fallRisk,
        cognition: input.cognition,
        affectiveState: input.affectiveState,
        socialSupport: input.socialSupport,
        nutrition: input.nutrition,
        geriatricSyndromes: input.geriatricSyndromes,
        vitalSigns: input.vitalSigns,
        followUpPlan: input.followUpPlan,
        controlFrequency: input.controlFrequency,
        riskLevel: input.riskLevel,
        dependencyLevel: input.dependencyLevel,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      nextState.assessments.unshift(assessment);

      const summary = nextState.patientClinicalSummaries.find(
        (item) => item.patientId === input.patientId,
      );

      if (summary) {
        summary.riskLevel = input.riskLevel;
        summary.dependencyLevel = input.dependencyLevel;
        summary.baselineStatus = input.summary;
        summary.functionalStatus = input.functionalDependency;
        summary.cognitiveStatus = input.cognition;
        summary.affectiveStatus = input.affectiveState;
        summary.socialStatus = input.socialSupport;
        summary.nutritionStatus = input.nutrition;
        summary.geriatricSyndromes = input.geriatricSyndromes
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);
        summary.carePlanSummary = input.followUpPlan;
        summary.updatedAt = timestamp;
      }

      updateAssignmentReview(nextState, input.patientId, input.nextReviewAt);
      appendAuditLog(
        nextState,
        "assessment",
        assessment.id,
        "created",
        nextState.doctors[0]?.userId ?? "user-doctor-mariana",
        "Se registra una nueva valoracion clinica.",
      );

      return nextState;
    }
    case "follow-up/create": {
      const nextState = structuredClone(state);
      const input = action.payload;
      const timestamp = nowIso();

      let linkedTask: CareTask | undefined;
      let linkedAlert: Alert | undefined;

      if (input.task) {
        linkedTask = {
          id: createId("task"),
          patientId: input.patientId,
          caregiverId: input.task.caregiverId,
          title: input.task.title,
          description: input.task.description,
          priority: input.task.priority,
          status: "pending",
          dueDate: input.task.dueDate,
          instructions: input.task.instructions,
          createdByUserId: input.createdByUserId,
          createdAt: timestamp,
          updatedAt: timestamp,
        };
        nextState.careTasks.unshift(linkedTask);
      }

      const event: FollowUpEvent = {
        id: createId("followup"),
        patientId: input.patientId,
        doctorId: input.doctorId,
        createdByUserId: input.createdByUserId,
        contactType: input.contactType,
        changesSinceLast: input.changesSinceLast,
        newSymptoms: input.newSymptoms,
        adherence: input.adherence,
        observations: input.observations,
        clinicalDecision: input.clinicalDecision,
        nextReviewAt: input.nextReviewAt,
        linkedTaskId: linkedTask?.id,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      if (input.alert) {
        linkedAlert = {
          id: createId("alert"),
          patientId: input.patientId,
          createdByUserId: input.createdByUserId,
          severity: input.alert.severity,
          status: "open",
          category: input.alert.category,
          title: input.alert.title,
          description: input.alert.description,
          linkedEventId: event.id,
          createdAt: timestamp,
          updatedAt: timestamp,
        };
        nextState.alerts.unshift(linkedAlert);
        event.linkedAlertId = linkedAlert.id;
      }

      nextState.followUpEvents.unshift(event);
      updateAssignmentReview(nextState, input.patientId, input.nextReviewAt);

      appendAuditLog(
        nextState,
        "follow_up_event",
        event.id,
        "created",
        input.createdByUserId,
        "Se registra un seguimiento y se actualiza la proxima revision.",
      );

      return nextState;
    }
    case "task/resolve": {
      const nextState = structuredClone(state);
      const input = action.payload;
      const task = nextState.careTasks.find((item) => item.id === input.taskId);

      if (!task) return state;

      task.status = "completed";
      task.completedAt = nowIso();
      task.completionNote = input.completionNote;
      task.updatedAt = nowIso();

      appendAuditLog(
        nextState,
        "care_task",
        task.id,
        "completed",
        input.completedByUserId,
        "Cuidador marca tarea como completada.",
      );

      return nextState;
    }
    case "incident/report": {
      const nextState = structuredClone(state);
      const input = action.payload;
      const timestamp = nowIso();

      const task = input.taskId
        ? nextState.careTasks.find((item) => item.id === input.taskId)
        : undefined;

      if (task && input.markTaskCompleted) {
        task.status = "completed";
        task.completedAt = timestamp;
        task.completionNote = input.comment || "Registro completado desde reporte rapido.";
        task.updatedAt = timestamp;
      }

      const event: FollowUpEvent = {
        id: createId("followup"),
        patientId: input.patientId,
        doctorId: nextState.doctors[0]?.id,
        createdByUserId: input.createdByUserId,
        contactType: "caregiver_report",
        changesSinceLast: input.incidentDescription,
        newSymptoms: input.symptom,
        adherence: input.markTaskCompleted ? "Tarea completada" : "Reporte de incidencia",
        observations: input.comment,
        clinicalDecision: input.escalate
          ? "Elevar a revision medica prioritaria."
          : "Mantener vigilancia y seguimiento operativo.",
        nextReviewAt: undefined,
        linkedTaskId: task?.id,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      if (input.escalate) {
        const alert: Alert = {
          id: createId("alert"),
          patientId: input.patientId,
          createdByUserId: input.createdByUserId,
          severity: input.alertSeverity ?? "high",
          status: "open",
          category: "clinical",
          title: `Incidencia reportada: ${input.symptom || "requiere revision"}`,
          description: input.incidentDescription || input.comment,
          linkedEventId: event.id,
          createdAt: timestamp,
          updatedAt: timestamp,
        };

        nextState.alerts.unshift(alert);
        event.linkedAlertId = alert.id;
      }

      nextState.followUpEvents.unshift(event);

      if (input.measurementType && input.measurementValue) {
        nextState.patientMeasurements.unshift({
          id: createId("measurement"),
          patientId: input.patientId,
          type: input.measurementType,
          label: input.measurementType.replaceAll("_", " "),
          value: input.measurementValue,
          unit: input.measurementUnit,
          sourceRole: "caregiver",
          sourceUserId: input.createdByUserId,
          measuredAt: timestamp,
          notes: input.comment,
          createdAt: timestamp,
          updatedAt: timestamp,
        });
      }

      appendAuditLog(
        nextState,
        "follow_up_event",
        event.id,
        "created",
        input.createdByUserId,
        "Cuidador registra incidencia operativa.",
      );

      return nextState;
    }
    case "patient-status/submit": {
      const nextState = structuredClone(state);
      const input = action.payload;
      const timestamp = nowIso();

      const event: FollowUpEvent = {
        id: createId("followup"),
        patientId: input.patientId,
        doctorId: nextState.doctors[0]?.id,
        createdByUserId: input.patientUserId,
        contactType: "patient_report",
        changesSinceLast: `Paciente se reporta ${input.wellbeing}.`,
        newSymptoms: input.symptom,
        adherence: "Autorreporte simple",
        observations: input.comment,
        clinicalDecision:
          input.wellbeing === "mal"
            ? "Priorizar llamada de revision."
            : "Mantener monitoreo habitual.",
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      nextState.followUpEvents.unshift(event);

      if (input.wellbeing === "mal") {
        nextState.alerts.unshift({
          id: createId("alert"),
          patientId: input.patientId,
          createdByUserId: input.patientUserId,
          severity: "high",
          status: "open",
          category: "clinical",
          title: "Paciente reporta malestar",
          description: input.symptom || input.comment || "Revisar autorreporte.",
          linkedEventId: event.id,
          createdAt: timestamp,
          updatedAt: timestamp,
        });
      }

      appendAuditLog(
        nextState,
        "follow_up_event",
        event.id,
        "created",
        input.patientUserId,
        "Paciente envia autorreporte rapido.",
      );

      return nextState;
    }
    default:
      return state;
  }
}

interface PersistedDemoPayload {
  data: DemoStoreState;
  session: DemoSession;
}

export function DemoDataProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, cloneDemoSeed);
  const [session, setSession] = useState<DemoSession>({
    doctorId: "doctor-mariana",
    caregiverId: "caregiver-elena",
    patientId: "patient-rosa",
  });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);

    if (!raw) {
      setHydrated(true);
      return;
    }

    try {
      const parsed = JSON.parse(raw) as PersistedDemoPayload;
      if (parsed.data) dispatch({ type: "hydrate", payload: parsed.data });
      if (parsed.session) setSession(parsed.session);
    } catch {
      window.localStorage.removeItem(DEMO_STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    const payload: PersistedDemoPayload = { data: state, session };
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(payload));
  }, [hydrated, session, state]);

  const setActor = useCallback(
    (role: "doctor" | "caregiver" | "patient", id: string) => {
      setSession((current) => ({ ...current, [`${role}Id`]: id }));
    },
    [],
  );

  const resetDemoState = useCallback(() => {
    dispatch({ type: "reset", payload: cloneDemoSeed() });
    setSession({
      doctorId: "doctor-mariana",
      caregiverId: "caregiver-elena",
      patientId: "patient-rosa",
    });
  }, []);

  const value = useMemo<DemoDataContextValue>(
    () => ({
      state,
      session,
      hydrated,
      setActor,
      resetDemoState,
      createAssessment: (input) =>
        dispatch({ type: "assessment/create", payload: input }),
      createFollowUpEvent: (input) =>
        dispatch({ type: "follow-up/create", payload: input }),
      resolveTask: (input) => dispatch({ type: "task/resolve", payload: input }),
      reportIncident: (input) =>
        dispatch({ type: "incident/report", payload: input }),
      submitPatientStatus: (input) =>
        dispatch({ type: "patient-status/submit", payload: input }),
    }),
    [hydrated, resetDemoState, session, setActor, state],
  );

  return (
    <DemoDataContext.Provider value={value}>{children}</DemoDataContext.Provider>
  );
}

export function useDemoData() {
  const context = useContext(DemoDataContext);

  if (!context) {
    throw new Error("useDemoData must be used within DemoDataProvider");
  }

  return context;
}
