import { Prisma } from "@prisma/client";
import type {
  CreateAssessmentPayload,
  CreateFollowUpPayload,
  ReportIncidentPayload,
  ResolveTaskPayload,
  SubmitPatientStatusPayload,
} from "@/lib/server/validation/app-mutations";
import { prisma } from "@/lib/server/db";
import { conflict, notFound } from "@/lib/server/errors";
import { createId } from "@/lib/utils/id";

function toDate(value: string) {
  return new Date(value);
}

function splitCommaSeparated(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function measurementLabel(type: ReportIncidentPayload["measurementType"]) {
  const labels = {
    blood_pressure: "Presion arterial",
    glucose: "Glucosa",
    weight: "Peso",
    heart_rate: "Frecuencia cardiaca",
    oxygen: "Saturacion O2",
    temperature: "Temperatura",
  } as const;

  return type ? labels[type] : undefined;
}

async function createAuditLog(
  tx: Prisma.TransactionClient,
  input: {
    entityType: string;
    entityId: string;
    action: string;
    performedByUserId: string;
    summary: string;
    occurredAt?: Date;
  },
) {
  return tx.auditLog.create({
    data: {
      id: createId("audit"),
      entityType: input.entityType,
      entityId: input.entityId,
      action: input.action,
      performedByUserId: input.performedByUserId,
      summary: input.summary,
      occurredAt: input.occurredAt ?? new Date(),
    },
  });
}

async function getActiveAssignment(
  tx: Prisma.TransactionClient,
  patientId: string,
) {
  return tx.patientAssignment.findFirst({
    where: { patientId, status: "active" },
    orderBy: { responsibleSince: "desc" },
  });
}

export async function createAssessmentRecord(input: CreateAssessmentPayload) {
  return prisma.$transaction(async (tx) => {
    const [patient, doctor] = await Promise.all([
      tx.patient.findUnique({ where: { id: input.patientId } }),
      tx.doctorProfile.findUnique({ where: { id: input.doctorId } }),
    ]);

    if (!patient) {
      throw notFound("El paciente no existe.");
    }

    if (!doctor) {
      throw notFound("El medico responsable no existe.");
    }

    const assessmentId = createId("assessment");
    const assessmentDate = toDate(input.assessmentDate);
    const nextReviewAt = toDate(input.nextReviewAt);

    await tx.assessment.create({
      data: {
        id: assessmentId,
        patientId: input.patientId,
        doctorId: input.doctorId,
        type: input.type,
        assessmentDate,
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
      },
    });

    const existingSummary = await tx.patientClinicalSummary.findUnique({
      where: { patientId: input.patientId },
    });

    await tx.patientClinicalSummary.upsert({
      where: { patientId: input.patientId },
      update: {
        riskLevel: input.riskLevel,
        dependencyLevel: input.dependencyLevel,
        baselineStatus: input.summary,
        functionalStatus: input.functionalDependency,
        cognitiveStatus: input.cognition,
        affectiveStatus: input.affectiveState,
        socialStatus: input.socialSupport,
        nutritionStatus: input.nutrition,
        geriatricSyndromes: splitCommaSeparated(input.geriatricSyndromes),
        carePlanSummary: input.followUpPlan,
        preferredContactWindow:
          existingSummary?.preferredContactWindow ?? "09:00 - 11:00",
        alarmSignals: existingSummary?.alarmSignals ?? splitCommaSeparated(input.fallRisk),
      },
      create: {
        id: createId("summary"),
        patientId: input.patientId,
        riskLevel: input.riskLevel,
        dependencyLevel: input.dependencyLevel,
        baselineStatus: input.summary,
        functionalStatus: input.functionalDependency,
        cognitiveStatus: input.cognition,
        affectiveStatus: input.affectiveState,
        socialStatus: input.socialSupport,
        nutritionStatus: input.nutrition,
        geriatricSyndromes: splitCommaSeparated(input.geriatricSyndromes),
        carePlanSummary: input.followUpPlan,
        alarmSignals: splitCommaSeparated(input.fallRisk),
        preferredContactWindow: "09:00 - 11:00",
      },
    });

    const activeAssignment = await getActiveAssignment(tx, input.patientId);

    if (activeAssignment) {
      await tx.patientAssignment.update({
        where: { id: activeAssignment.id },
        data: {
          lastReviewAt: assessmentDate,
          nextReviewAt,
        },
      });
    }

    await createAuditLog(tx, {
      entityType: "assessment",
      entityId: assessmentId,
      action: "created",
      performedByUserId: doctor.userId,
      summary: "Se registra una nueva valoracion clinica.",
      occurredAt: assessmentDate,
    });

    return { assessmentId };
  });
}

export async function createFollowUpRecord(input: CreateFollowUpPayload) {
  return prisma.$transaction(async (tx) => {
    const [patient, doctor, createdByUser] = await Promise.all([
      tx.patient.findUnique({ where: { id: input.patientId } }),
      tx.doctorProfile.findUnique({ where: { id: input.doctorId } }),
      tx.user.findUnique({ where: { id: input.createdByUserId } }),
    ]);

    if (!patient) {
      throw notFound("El paciente no existe.");
    }

    if (!doctor) {
      throw notFound("El medico responsable no existe.");
    }

    if (!createdByUser) {
      throw notFound("El usuario creador del seguimiento no existe.");
    }

    if (doctor.userId !== input.createdByUserId) {
      throw conflict("El usuario creador no corresponde al medico seleccionado.");
    }

    let linkedTaskId: string | null = null;

    if (input.task) {
      const caregiver = await tx.caregiverProfile.findUnique({
        where: { id: input.task.caregiverId },
      });

      if (!caregiver) {
        throw notFound("El cuidador asignado no existe.");
      }

      linkedTaskId = createId("task");
      await tx.careTask.create({
        data: {
          id: linkedTaskId,
          patientId: input.patientId,
          caregiverId: input.task.caregiverId,
          title: input.task.title,
          description: input.task.description,
          priority: input.task.priority,
          status: "pending",
          dueDate: toDate(input.task.dueDate),
          instructions: input.task.instructions,
          createdByUserId: input.createdByUserId,
        },
      });
    }

    const followUpId = createId("followup");
    await tx.followUpEvent.create({
      data: {
        id: followUpId,
        patientId: input.patientId,
        doctorId: input.doctorId,
        createdByUserId: input.createdByUserId,
        contactType: input.contactType,
        changesSinceLast: input.changesSinceLast,
        newSymptoms: input.newSymptoms,
        adherence: input.adherence,
        observations: input.observations,
        clinicalDecision: input.clinicalDecision,
        nextReviewAt: toDate(input.nextReviewAt),
        linkedTaskId,
      },
    });

    if (input.alert) {
      await tx.alert.create({
        data: {
          id: createId("alert"),
          patientId: input.patientId,
          createdByUserId: input.createdByUserId,
          severity: input.alert.severity,
          status: "open",
          category: input.alert.category,
          title: input.alert.title,
          description: input.alert.description,
          linkedEventId: followUpId,
        },
      });
    }

    const activeAssignment = await getActiveAssignment(tx, input.patientId);

    if (activeAssignment) {
      await tx.patientAssignment.update({
        where: { id: activeAssignment.id },
        data: {
          lastReviewAt: new Date(),
          nextReviewAt: toDate(input.nextReviewAt),
        },
      });
    }

    await createAuditLog(tx, {
      entityType: "follow_up_event",
      entityId: followUpId,
      action: "created",
      performedByUserId: input.createdByUserId,
      summary: "Se registra un seguimiento clinico con actualizacion de proxima revision.",
    });

    return { followUpId };
  });
}

export async function reportIncidentRecord(input: ReportIncidentPayload) {
  return prisma.$transaction(async (tx) => {
    const [patient, caregiver, createdByUser] = await Promise.all([
      tx.patient.findUnique({ where: { id: input.patientId } }),
      tx.caregiverProfile.findUnique({ where: { id: input.caregiverId } }),
      tx.user.findUnique({ where: { id: input.createdByUserId } }),
    ]);

    if (!patient) {
      throw notFound("El paciente no existe.");
    }

    if (!caregiver) {
      throw notFound("El cuidador no existe.");
    }

    if (!createdByUser) {
      throw notFound("El usuario que reporta la incidencia no existe.");
    }

    if (caregiver.userId !== input.createdByUserId) {
      throw conflict("El usuario que reporta no corresponde al cuidador seleccionado.");
    }

    let linkedTaskId: string | null = null;

    if (input.taskId) {
      const task = await tx.careTask.findUnique({ where: { id: input.taskId } });

      if (!task) {
        throw notFound("La tarea asociada no existe.");
      }

      if (task.patientId !== input.patientId || task.caregiverId !== input.caregiverId) {
        throw conflict("La tarea no corresponde al paciente o cuidador seleccionados.");
      }

      linkedTaskId = task.id;

      if (input.markTaskCompleted) {
        await tx.careTask.update({
          where: { id: task.id },
          data: {
            status: "completed",
            completedAt: new Date(),
            completionNote:
              input.comment || "Registro completado desde reporte operativo rapido.",
          },
        });
      }
    }

    const activeAssignment = await getActiveAssignment(tx, input.patientId);
    const followUpId = createId("followup");

    await tx.followUpEvent.create({
      data: {
        id: followUpId,
        patientId: input.patientId,
        doctorId: activeAssignment?.doctorId ?? null,
        createdByUserId: input.createdByUserId,
        contactType: "caregiver_report",
        changesSinceLast: input.incidentDescription,
        newSymptoms: input.symptom,
        adherence: input.markTaskCompleted ? "Tarea completada" : "Reporte de incidencia",
        observations: input.comment,
        clinicalDecision: input.escalate
          ? "Elevar a revision medica prioritaria."
          : "Mantener vigilancia y seguimiento operativo.",
        linkedTaskId,
      },
    });

    if (input.measurementType && input.measurementValue) {
      await tx.patientMeasurement.create({
        data: {
          id: createId("measurement"),
          patientId: input.patientId,
          type: input.measurementType,
          label: measurementLabel(input.measurementType) ?? "Medicion",
          value: input.measurementValue,
          unit: input.measurementUnit ?? null,
          sourceRole: "caregiver",
          sourceUserId: input.createdByUserId,
          measuredAt: new Date(),
          notes: input.comment || null,
        },
      });
    }

    if (input.escalate) {
      await tx.alert.create({
        data: {
          id: createId("alert"),
          patientId: input.patientId,
          createdByUserId: input.createdByUserId,
          severity: input.alertSeverity ?? "high",
          status: "open",
          category: "clinical",
          title: `Incidencia reportada: ${input.symptom || "requiere revision"}`,
          description: input.incidentDescription || input.comment,
          linkedEventId: followUpId,
        },
      });
    }

    await createAuditLog(tx, {
      entityType: "follow_up_event",
      entityId: followUpId,
      action: "created",
      performedByUserId: input.createdByUserId,
      summary: "Cuidador registra incidencia operativa.",
    });

    return { followUpId };
  });
}

export async function submitPatientStatusRecord(input: SubmitPatientStatusPayload) {
  return prisma.$transaction(async (tx) => {
    const patient = await tx.patient.findUnique({ where: { id: input.patientId } });

    if (!patient) {
      throw notFound("El paciente no existe.");
    }

    if (patient.userId !== input.patientUserId) {
      throw conflict("El usuario remitente no corresponde al paciente.");
    }

    const followUpId = createId("followup");
    const activeAssignment = await getActiveAssignment(tx, input.patientId);

    await tx.followUpEvent.create({
      data: {
        id: followUpId,
        patientId: input.patientId,
        doctorId: activeAssignment?.doctorId ?? null,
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
      },
    });

    if (input.wellbeing === "mal") {
      await tx.alert.create({
        data: {
          id: createId("alert"),
          patientId: input.patientId,
          createdByUserId: input.patientUserId,
          severity: "high",
          status: "open",
          category: "clinical",
          title: "Paciente reporta malestar",
          description: input.symptom || input.comment || "Revisar autorreporte.",
          linkedEventId: followUpId,
        },
      });
    }

    await createAuditLog(tx, {
      entityType: "follow_up_event",
      entityId: followUpId,
      action: "created",
      performedByUserId: input.patientUserId,
      summary: "Paciente envia autorreporte rapido.",
    });

    return { followUpId };
  });
}

export async function resolveTaskRecord(input: ResolveTaskPayload) {
  return prisma.$transaction(async (tx) => {
    const [task, user] = await Promise.all([
      tx.careTask.findUnique({ where: { id: input.taskId } }),
      tx.user.findUnique({ where: { id: input.completedByUserId } }),
    ]);

    if (!task) {
      throw notFound("La tarea no existe.");
    }

    if (!user) {
      throw notFound("El usuario que intenta cerrar la tarea no existe.");
    }

    if (task.status === "completed") {
      throw conflict("La tarea ya fue cerrada anteriormente.");
    }

    await tx.careTask.update({
      where: { id: input.taskId },
      data: {
        status: "completed",
        completedAt: new Date(),
        completionNote: input.completionNote,
      },
    });

    await createAuditLog(tx, {
      entityType: "care_task",
      entityId: input.taskId,
      action: "completed",
      performedByUserId: input.completedByUserId,
      summary: "Se marca la tarea como completada.",
    });

    return { taskId: input.taskId };
  });
}
