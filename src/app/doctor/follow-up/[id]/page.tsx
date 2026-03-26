import { DoctorFollowUpView } from "@/components/doctor/follow-up-view";

export default async function DoctorFollowUpPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <DoctorFollowUpView patientId={id} />;
}
