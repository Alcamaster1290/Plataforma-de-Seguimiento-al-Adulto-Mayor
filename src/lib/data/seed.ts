import { patientAssignments, patientCaregivers } from "@/lib/data/assignments";
import {
  alerts,
  auditLogs,
  careTasks,
  followUpEvents,
  patientMeasurements,
} from "@/lib/data/activity";
import {
  conditions,
  patientClinicalSummaries,
  patientConditions,
} from "@/lib/data/clinical-profiles";
import { caregivers, doctors, patients, roles, users } from "@/lib/data/people";
import { documents, medications, assessments, patientMedications } from "@/lib/data/therapy";
import type { DemoStoreState } from "@/lib/demo-state/types";

export const demoSeed: DemoStoreState = {
  users,
  roles,
  doctors,
  caregivers,
  patients,
  patientAssignments,
  patientCaregivers,
  patientClinicalSummaries,
  conditions,
  patientConditions,
  medications,
  patientMedications,
  assessments,
  followUpEvents,
  careTasks,
  alerts,
  patientMeasurements,
  documents,
  auditLogs,
};

export function cloneDemoSeed() {
  return structuredClone(demoSeed);
}
