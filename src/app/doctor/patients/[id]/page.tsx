import { DoctorPatientProfileView } from "@/components/doctor/patient-profile-view";

export default async function DoctorPatientProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <DoctorPatientProfileView patientId={id} />;
}
