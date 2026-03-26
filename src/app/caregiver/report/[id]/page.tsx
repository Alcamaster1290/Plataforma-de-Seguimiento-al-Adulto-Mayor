import { CaregiverReportView } from "@/components/caregiver/report-view";

export default async function CaregiverReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <CaregiverReportView patientId={id} />;
}
