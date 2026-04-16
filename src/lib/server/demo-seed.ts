import type { PrismaClient } from "@prisma/client";
import { patientAssignments, patientCaregivers } from "../data/assignments";
import {
  alerts,
  auditLogs,
  careTasks,
  followUpEvents,
  patientMeasurements,
} from "../data/activity";
import {
  conditions,
  patientClinicalSummaries,
  patientConditions,
} from "../data/clinical-profiles";
import { DEMO_NOW, createdAt } from "../data/reference";
import { caregivers, doctors, patients, users } from "../data/people";
import {
  assessments,
  documents,
  medications,
  patientMedications,
} from "../data/therapy";
import { getServerEnv, type AllowedWhatsappTemplateKey } from "./env";

const truncateTables = [
  "whatsapp_messages",
  "whatsapp_templates",
  "audit_logs",
  "documents",
  "patient_measurements",
  "alerts",
  "follow_up_events",
  "care_tasks",
  "assessments",
  "patient_medications",
  "medications",
  "patient_conditions",
  "conditions",
  "patient_clinical_summaries",
  "patient_caregivers",
  "patient_assignments",
  "patients",
  "caregivers",
  "doctors",
  "users",
] as const;

function toDate(value: string) {
  return new Date(value);
}

function getWhatsappTemplateRows() {
  const env = getServerEnv();
  const now = toDate(DEMO_NOW);
  const baseCreatedAt = toDate(createdAt);

  const entries: Array<{
    id: string;
    templateKey: AllowedWhatsappTemplateKey;
    providerTemplateName: string;
    language: string;
  }> = [
    {
      id: "whatsapp-template-confirmation-attention",
      templateKey: "confirmation_attention",
      providerTemplateName:
        env.whatsappTemplates.confirmation_attention.providerTemplateName,
      language: env.whatsappTemplates.confirmation_attention.language,
    },
    {
      id: "whatsapp-template-visit-reminder",
      templateKey: "visit_reminder",
      providerTemplateName: env.whatsappTemplates.visit_reminder.providerTemplateName,
      language: env.whatsappTemplates.visit_reminder.language,
    },
    {
      id: "whatsapp-template-post-follow-up",
      templateKey: "post_follow_up",
      providerTemplateName: env.whatsappTemplates.post_follow_up.providerTemplateName,
      language: env.whatsappTemplates.post_follow_up.language,
    },
  ];

  return entries.map((item) => ({
    ...item,
    createdAt: baseCreatedAt,
    updatedAt: now,
  }));
}

async function truncateDatabase(client: PrismaClient) {
  await client.$executeRawUnsafe(
    `TRUNCATE TABLE ${truncateTables.map((table) => `"${table}"`).join(", ")} RESTART IDENTITY CASCADE;`,
  );
}

export async function seedDatabase(
  client: PrismaClient,
  options: { reset?: boolean } = {},
) {
  if (options.reset ?? true) {
    await truncateDatabase(client);
  }

  await client.user.createMany({
    data: users.map((user) => ({
      ...user,
      createdAt: toDate(user.createdAt),
      updatedAt: toDate(user.updatedAt),
    })),
  });

  await client.doctorProfile.createMany({
    data: doctors.map((doctor) => ({
      ...doctor,
      createdAt: toDate(doctor.createdAt),
      updatedAt: toDate(doctor.updatedAt),
    })),
  });

  await client.caregiverProfile.createMany({
    data: caregivers.map((caregiver) => ({
      ...caregiver,
      createdAt: toDate(caregiver.createdAt),
      updatedAt: toDate(caregiver.updatedAt),
    })),
  });

  await client.patient.createMany({
    data: patients.map((patient) => ({
      ...patient,
      birthDate: toDate(patient.birthDate),
      createdAt: toDate(patient.createdAt),
      updatedAt: toDate(patient.updatedAt),
    })),
  });

  await client.patientAssignment.createMany({
    data: patientAssignments.map((assignment) => ({
      ...assignment,
      responsibleSince: toDate(assignment.responsibleSince),
      lastReviewAt: toDate(assignment.lastReviewAt),
      nextReviewAt: toDate(assignment.nextReviewAt),
      createdAt: toDate(assignment.createdAt),
      updatedAt: toDate(assignment.updatedAt),
    })),
  });

  await client.patientCaregiver.createMany({
    data: patientCaregivers.map((link) => ({
      ...link,
      createdAt: toDate(link.createdAt),
      updatedAt: toDate(link.updatedAt),
    })),
  });

  await client.patientClinicalSummary.createMany({
    data: patientClinicalSummaries.map((summary) => ({
      ...summary,
      createdAt: toDate(summary.createdAt),
      updatedAt: toDate(summary.updatedAt),
    })),
  });

  await client.condition.createMany({
    data: conditions.map((condition) => ({
      ...condition,
      createdAt: toDate(condition.createdAt),
      updatedAt: toDate(condition.updatedAt),
    })),
  });

  await client.patientCondition.createMany({
    data: patientConditions.map((item) => ({
      ...item,
      diagnosedAt: toDate(item.diagnosedAt),
      createdAt: toDate(item.createdAt),
      updatedAt: toDate(item.updatedAt),
    })),
  });

  await client.medication.createMany({
    data: medications.map((medication) => ({
      ...medication,
      createdAt: toDate(medication.createdAt),
      updatedAt: toDate(medication.updatedAt),
    })),
  });

  await client.patientMedication.createMany({
    data: patientMedications.map((item) => ({
      ...item,
      startDate: toDate(item.startDate),
      endDate: item.endDate ? toDate(item.endDate) : null,
      createdAt: toDate(item.createdAt),
      updatedAt: toDate(item.updatedAt),
    })),
  });

  await client.assessment.createMany({
    data: assessments.map((assessment) => ({
      ...assessment,
      assessmentDate: toDate(assessment.assessmentDate),
      createdAt: toDate(assessment.createdAt),
      updatedAt: toDate(assessment.updatedAt),
    })),
  });

  await client.careTask.createMany({
    data: careTasks.map((task) => ({
      ...task,
      dueDate: toDate(task.dueDate),
      completedAt: task.completedAt ? toDate(task.completedAt) : null,
      createdAt: toDate(task.createdAt),
      updatedAt: toDate(task.updatedAt),
    })),
  });

  await client.followUpEvent.createMany({
    data: followUpEvents.map((event) => ({
        id: event.id,
        patientId: event.patientId,
        doctorId: event.doctorId ?? null,
        createdByUserId: event.createdByUserId,
        contactType: event.contactType,
        changesSinceLast: event.changesSinceLast,
        newSymptoms: event.newSymptoms,
        adherence: event.adherence,
        observations: event.observations,
        clinicalDecision: event.clinicalDecision,
        nextReviewAt: event.nextReviewAt ? toDate(event.nextReviewAt) : null,
        linkedTaskId: event.linkedTaskId ?? null,
        createdAt: toDate(event.createdAt),
        updatedAt: toDate(event.updatedAt),
      })),
  });

  await client.alert.createMany({
    data: alerts.map((alert) => ({
      ...alert,
      resolvedAt: alert.resolvedAt ? toDate(alert.resolvedAt) : null,
      linkedEventId: alert.linkedEventId ?? null,
      createdAt: toDate(alert.createdAt),
      updatedAt: toDate(alert.updatedAt),
    })),
  });

  await client.patientMeasurement.createMany({
    data: patientMeasurements.map((measurement) => ({
      ...measurement,
      unit: measurement.unit ?? null,
      notes: measurement.notes ?? null,
      measuredAt: toDate(measurement.measuredAt),
      createdAt: toDate(measurement.createdAt),
      updatedAt: toDate(measurement.updatedAt),
    })),
  });

  await client.document.createMany({
    data: documents.map((document) => ({
      ...document,
      createdAt: toDate(document.createdAt),
      updatedAt: toDate(document.updatedAt),
    })),
  });

  await client.auditLog.createMany({
    data: auditLogs.map((log) => ({
      ...log,
      occurredAt: toDate(log.occurredAt),
      createdAt: toDate(log.createdAt),
      updatedAt: toDate(log.updatedAt),
    })),
  });

  await client.whatsappTemplate.createMany({
    data: getWhatsappTemplateRows(),
  });
}
