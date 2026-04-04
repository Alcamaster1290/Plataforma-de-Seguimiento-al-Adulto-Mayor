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
        title="No se encontró el panel del cuidador"
        description="Selecciona un perfil demo válido o reinicia el estado local."
      />
    );
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 rounded-[1.8rem] border border-border bg-white/84 p-5 surface-shadow lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-success">
            Rutina diaria
          </p>
          <div>
            <h2 className="font-display text-4xl text-ink">{dashboard.caregiverName}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              {dashboard.patientCount} {dashboard.patientCount === 1 ? "paciente a cargo" : "pacientes a cargo"} con tareas, medicación y señales de escalamiento.
            </p>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-3 rounded-[1.35rem] border border-border bg-surface px-4 py-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
              Estado de hoy
            </p>
            <p className="text-3xl font-semibold text-ink">{dashboard.todayTasks.length}</p>
            <p className="text-sm text-muted">tareas pendientes para registrar.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/caregiver/tasks" className="text-sm font-semibold text-accent-strong">
              Ver tareas
            </Link>
            {dashboard.alerts.length > 0 ? (
              <Badge tone="danger">{dashboard.alerts.length} alertas nuevas</Badge>
            ) : null}
          </div>
        </div>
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
              Próximas acciones
            </p>
            <div className="mt-4 space-y-3">
              {dashboard.patients.map((patient) => (
                <Link
                  key={patient.patientId}
                  href={`/caregiver/patients/${patient.patientId}`}
                  className="block rounded-[1.2rem] border border-border bg-white/70 px-4 py-4 transition hover:border-accent hover:bg-accent-soft"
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
              Medicación y recordatorios
            </p>
            {dashboard.reminders.length === 0 ? (
              <p className="mt-4 text-sm text-muted">Sin recordatorios activos.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {dashboard.reminders.map((item) => (
                  <div
                    key={`${item.patientId}-${item.medication}`}
                    className="rounded-[1.15rem] border border-border bg-white/70 px-4 py-3"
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
