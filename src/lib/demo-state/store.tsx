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
  DependencyLevel,
  FollowUpContactType,
  FollowUpEvent,
  MeasurementType,
  RiskLevel,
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

type PersistenceMode = "server" | "fallback";

interface DemoDataContextValue {
  state: DemoStoreState;
  session: DemoSession;
  hydrated: boolean;
  setActor: (role: "doctor" | "caregiver" | "patient", id: string) => void;
  resetDemoState: () => Promise<void>;
  createAssessment: (input: CreateAssessmentInput) => Promise<void>;
  createFollowUpEvent: (input: CreateFollowUpInput) => Promise<void>;
  resolveTask: (input: ResolveTaskInput) => Promise<void>;
  reportIncident: (input: ReportIncidentInput) => Promise<void>;
  submitPatientStatus: (input: SubmitPatientStatusInput) => Promise<void>;
}

interface PersistedDemoPayload {
  session?: DemoSession;
  data?: DemoStoreState;
}

interface AppStateResponse {
  data: DemoStoreState;
}

const DEFAULT_SESSION: DemoSession = {
  doctorId: "doctor-mariana",
  caregiverId: "caregiver-elena",
  patientId: "patient-rosa",
};

const DemoDataContext = createContext<DemoDataContextValue | null>(null);

function nowIso() {
  return new Date().toISOString();
}

function readPersistedPayload(): PersistedDemoPayload | null {
  const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as PersistedDemoPayload;
  } catch {
    window.localStorage.removeItem(DEMO_STORAGE_KEY);
    return null;
  }
}

async function readJsonResponse<T>(response: Response) {
  const text = await response.text();

  if (!text) {
    return null as T;
  }

  return JSON.parse(text) as T;
}

async function fetchAppStateFromServer() {
  const response = await fetch("/api/app-state", {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("No fue posible cargar el estado desde PostgreSQL.");
  }

  const payload = await readJsonResponse<AppStateResponse>(response);
  return payload.data;
}

async function postServerMutation(path: string, input?: unknown) {
  const response = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: input ? JSON.stringify(input) : undefined,
  });

  if (!response.ok) {
    try {
      const payload = await readJsonResponse<{ error?: string }>(response);
      throw new Error(payload?.error ?? "La operacion no pudo completarse.");
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }

      throw new Error("La operacion no pudo completarse.");
    }
  }

  return readJsonResponse<{ ok?: boolean; data?: DemoStoreState }>(response);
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
        task.completionNote =
          input.comment || "Registro completado desde reporte rapido.";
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
        adherence: input.markTaskCompleted
          ? "Tarea completada"
          : "Reporte de incidencia",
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

export function DemoDataProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, cloneDemoSeed);
  const [session, setSession] = useState<DemoSession>(DEFAULT_SESSION);
  const [hydrated, setHydrated] = useState(false);
  const [mode, setMode] = useState<PersistenceMode>("fallback");

  const hydrateFromServer = useCallback(async () => {
    const nextState = await fetchAppStateFromServer();
    dispatch({ type: "hydrate", payload: nextState });
    setMode("server");
  }, []);

  useEffect(() => {
    let active = true;
    const persisted = readPersistedPayload();

    if (persisted?.session) {
      setSession({ ...DEFAULT_SESSION, ...persisted.session });
    }

    const fallbackState = persisted?.data;

    void (async () => {
      try {
        const nextState = await fetchAppStateFromServer();

        if (!active) return;

        dispatch({ type: "hydrate", payload: nextState });
        setMode("server");
      } catch {
        if (!active) return;

        if (fallbackState) {
          dispatch({ type: "hydrate", payload: fallbackState });
        }

        setMode("fallback");
      } finally {
        if (active) {
          setHydrated(true);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    const payload: PersistedDemoPayload =
      mode === "server"
        ? { session }
        : {
            session,
            data: state,
          };

    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(payload));
  }, [hydrated, mode, session, state]);

  const setActor = useCallback(
    (role: "doctor" | "caregiver" | "patient", id: string) => {
      setSession((current) => ({ ...current, [`${role}Id`]: id }));
    },
    [],
  );

  const runServerMutation = useCallback(
    async (path: string, input?: unknown) => {
      await postServerMutation(path, input);
      await hydrateFromServer();
    },
    [hydrateFromServer],
  );

  const resetDemoState = useCallback(async () => {
    setSession(DEFAULT_SESSION);

    if (mode === "server") {
      const payload = await postServerMutation("/api/app-state/reset");
      if (payload?.data) {
        dispatch({ type: "reset", payload: payload.data });
      } else {
        await hydrateFromServer();
      }
      return;
    }

    dispatch({ type: "reset", payload: cloneDemoSeed() });
  }, [hydrateFromServer, mode]);

  const createAssessment = useCallback(
    async (input: CreateAssessmentInput) => {
      if (mode === "server") {
        await runServerMutation("/api/assessments", input);
        return;
      }

      dispatch({ type: "assessment/create", payload: input });
    },
    [mode, runServerMutation],
  );

  const createFollowUpEvent = useCallback(
    async (input: CreateFollowUpInput) => {
      if (mode === "server") {
        await runServerMutation("/api/follow-ups", input);
        return;
      }

      dispatch({ type: "follow-up/create", payload: input });
    },
    [mode, runServerMutation],
  );

  const resolveTask = useCallback(
    async (input: ResolveTaskInput) => {
      if (mode === "server") {
        await runServerMutation("/api/tasks/resolve", input);
        return;
      }

      dispatch({ type: "task/resolve", payload: input });
    },
    [mode, runServerMutation],
  );

  const reportIncident = useCallback(
    async (input: ReportIncidentInput) => {
      if (mode === "server") {
        await runServerMutation("/api/incidents", input);
        return;
      }

      dispatch({ type: "incident/report", payload: input });
    },
    [mode, runServerMutation],
  );

  const submitPatientStatus = useCallback(
    async (input: SubmitPatientStatusInput) => {
      if (mode === "server") {
        await runServerMutation("/api/patient-status", input);
        return;
      }

      dispatch({ type: "patient-status/submit", payload: input });
    },
    [mode, runServerMutation],
  );

  const value = useMemo<DemoDataContextValue>(
    () => ({
      state,
      session,
      hydrated,
      setActor,
      resetDemoState,
      createAssessment,
      createFollowUpEvent,
      resolveTask,
      reportIncident,
      submitPatientStatus,
    }),
    [
      createAssessment,
      createFollowUpEvent,
      hydrated,
      reportIncident,
      resetDemoState,
      resolveTask,
      session,
      setActor,
      state,
      submitPatientStatus,
    ],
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
