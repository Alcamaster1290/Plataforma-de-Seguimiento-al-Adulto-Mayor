import { CaregiverPatientView } from "@/components/caregiver/patient-view";

export default async function CaregiverPatientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <CaregiverPatientView patientId={id} />;
}
