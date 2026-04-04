"use client";

import Link from "next/link";
import { AlertList, TaskList } from "@/components/shared/patient-widgets";
import {
  Badge,
  EmptyState,
  LoadingPanel,
  Panel,
} from "@/components/ui/primitives";
import { useDemoData } from "@/lib/demo-state/store";
import { getCaregiverDashboardData } from "@/lib/selectors/queries";
import { formatDateTime, relativeLabel } from "@/lib/utils/format";

export function CaregiverDashboardView() {
  const { state, session, hydrated } = useDemoData();
  const caregiverId = session.caregiverId ?? state.caregivers[0]?.id;
  const dashboard = caregiverId ? getCaregiverDashboardData(state, caregiverId) : undefined;

  if (!hydrated) return <LoadingPanel />;

  if (!dashboard) {
    return (
      <EmptyState
        title="No se encontro el panel del cuidador"
        description="Selecciona un perfil demo valido o reinicia el estado local."
      />
    );
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-4xl text-ink">{dashboard.caregiverName}</h2>
          <p className="mt-1 text-sm text-muted">
            {dashboard.patientCount} {dashboard.patientCount === 1 ? "paciente a cargo" : "pacientes a cargo"}
          </p>
        </div>
        {dashboard.alerts.length > 0 ? (
          <Badge tone="danger">{dashboard.alerts.length} alertas nuevas</Badge>
        ) : null}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
        <div className="space-y-6">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Tareas de hoy
            </p>
            <TaskList
              items={dashboard.todayTasks}
              actionLabel="Registrar"
              actionHref={(item) => `/caregiver/report/${item.patientId}`}
            />
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Alertas nuevas
            </p>
            <AlertList items={dashboard.alerts} />
          </div>
        </div>

        <div className="space-y-6">
          <Panel>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Proximas acciones
            </p>
            <div className="mt-4 space-y-3">
              {dashboard.patients.map((patient) => (
                <Link
                  key={patient.patientId}
                  href={`/caregiver/patients/${patient.patientId}`}
                  className="block rounded-xl border border-border bg-white/70 px-4 py-4 transition hover:border-accent hover:bg-accent-soft"
                >
                  <p className="font-semibold text-ink">{patient.patientName}</p>
                  <p className="mt-1 text-sm text-muted">
                    {relativeLabel(patient.nextReviewAt)} · {formatDateTime(patient.nextReviewAt)}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted">{patient.carePlanSummary}</p>
                </Link>
              ))}
            </div>
          </Panel>

          <Panel>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Medicacion y recordatorios
            </p>
            {dashboard.reminders.length === 0 ? (
              <p className="mt-4 text-sm text-muted">Sin recordatorios activos.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {dashboard.reminders.map((item) => (
                  <div
                    key={`${item.patientId}-${item.medication}`}
                    className="rounded-xl border border-border bg-white/70 px-4 py-3"
                  >
                    <p className="font-semibold text-ink">{item.patientName}</p>
                    <p className="mt-1 text-sm text-muted">
                      {item.medication} / {item.schedule}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </section>
    </div>
  );
}
