import { DoctorAssessmentView } from "@/components/doctor/assessment-view";

export default async function DoctorAssessmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <DoctorAssessmentView patientId={id} />;
}
