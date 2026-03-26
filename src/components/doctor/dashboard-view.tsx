"use client";

import Link from "next/link";
import { AlertList, TimelineList } from "@/components/shared/patient-widgets";
import { Badge, EmptyState, LoadingPanel, Panel, StatCard } from "@/components/ui/primitives";
import { dependencyLabels, riskLabels } from "@/lib/domain/labels";
import { useDemoData } from "@/lib/demo-state/store";
import { getDoctorDashboardData } from "@/lib/selectors/queries";
import { formatDateTime, relativeLabel } from "@/lib/utils/format";

function RiskBadge({ risk }: { risk: keyof typeof riskLabels }) {
  const tone =
    risk === "critical" || risk === "high"
      ? "danger"
      : risk === "medium"
        ? "warning"
        : "success";

  return <Badge tone={tone}>{riskLabels[risk]}</Badge>;
}

export function DoctorDashboardView() {
  const { state, session, hydrated } = useDemoData();
  const doctorId = session.doctorId ?? state.doctors[0]?.id;
  const dashboard = doctorId ? getDoctorDashboardData(state, doctorId) : undefined;

  if (!hydrated) {
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        <LoadingPanel />
        <LoadingPanel />
      </div>
    );
  }

  if (!dashboard) {
    return (
      <EmptyState
        title="No se encontro el panel medico"
        description="Selecciona otro perfil demo o reinicia el estado local."
      />
    );
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Panel className="overflow-hidden bg-gradient-to-br from-white to-accent-soft">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-strong">
                Dashboard medico
              </p>
              <h2 className="mt-3 font-display text-4xl leading-tight text-ink">
                {dashboard.doctorName}
              </h2>
            </div>
            <p className="max-w-2xl text-sm leading-7 text-muted">
              Vista operativa para priorizar pacientes que requieren atencion hoy,
              alertas abiertas, seguimientos vencidos y cambios recientes del panel.
            </p>
          </div>
        </Panel>

        <Panel className="bg-white/80">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Capacidad comercial inicial
            </p>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-display text-5xl text-ink">
                  {dashboard.activePatients}
                </p>
                <p className="mt-2 text-sm text-muted">
                  pacientes activos sobre un plan base de {dashboard.panelLimit}
                </p>
              </div>
              <Badge tone="accent">Preparado para escalar</Badge>
            </div>
          </div>
        </Panel>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Pacientes activos"
          value={dashboard.activePatients}
          detail="Cartera longitudinal del medico"
          tone="accent"
        />
        <StatCard
          label="Alertas abiertas"
          value={dashboard.openAlerts}
          detail="Pacientes con accion clinica sugerida"
          tone="danger"
        />
        <StatCard
          label="Seguimientos vencidos"
          value={dashboard.overdueFollowUps}
          detail="Requieren contacto o reprogramacion"
          tone="warning"
        />
        <StatCard
          label="Tareas pendientes"
          value={dashboard.pendingTasks}
          detail="Pendientes en red de cuidadores"
          tone="success"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Panel>
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                Pacientes priorizados
              </p>
              <h3 className="mt-2 font-display text-3xl text-ink">
                Que requiere atencion hoy
              </h3>
            </div>
            <Link
              href="/doctor/patients"
              className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-ink transition hover:border-accent hover:bg-accent-soft"
            >
              Ver cartera completa
            </Link>
          </div>

          <div className="space-y-4">
            {dashboard.prioritizedPatients.map((patient) => (
              <article
                key={patient.id}
                className="grid gap-4 rounded-[1.5rem] border border-border bg-white/80 p-4 md:grid-cols-[1fr_auto]"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <RiskBadge risk={patient.riskLevel} />
                    <Badge tone="neutral">
                      {dependencyLabels[patient.dependencyLevel]}
                    </Badge>
                    {patient.openAlertCount > 0 ? (
                      <Badge tone="danger">{patient.openAlertCount} alertas</Badge>
                    ) : null}
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-ink">
                      {patient.fullName}
                    </h4>
                    <p className="text-sm text-muted">
                      {patient.age} anos · {patient.district} · {patient.statusLabel}
                    </p>
                  </div>
                  <div className="text-sm leading-6 text-muted">
                    <p>Cuidadores: {patient.caregiverNames.join(", ")}</p>
                    <p>
                      Ultima atencion: {formatDateTime(patient.lastReviewAt)} · Proxima:{" "}
                      {relativeLabel(patient.nextReviewAt)}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col justify-between gap-3 md:items-end">
                  <Link
                    href={`/doctor/patients/${patient.id}`}
                    className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
                  >
                    Abrir ficha
                  </Link>
                  <Link
                    href={`/doctor/follow-up/${patient.id}`}
                    className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-ink transition hover:border-accent hover:bg-accent-soft"
                  >
                    Registrar seguimiento
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </Panel>

        <div className="space-y-6">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Alertas recientes
            </p>
            <AlertList items={dashboard.recentAlerts} />
          </div>

          <Panel>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Proximos seguimientos
            </p>
            <div className="mt-4 space-y-3">
              {dashboard.upcomingReviews.map((review) => (
                <Link
                  key={review.patientId}
                  href={`/doctor/patients/${review.patientId}`}
                  className="flex items-center justify-between rounded-[1.2rem] border border-border bg-white/70 px-4 py-3 transition hover:border-accent hover:bg-accent-soft"
                >
                  <div>
                    <p className="font-semibold text-ink">{review.patientName}</p>
                    <p className="text-sm text-muted">{review.frequencyLabel}</p>
                  </div>
                  <div className="text-right text-sm text-muted">
                    <p>{formatDateTime(review.nextReviewAt)}</p>
                    <p>{relativeLabel(review.nextReviewAt)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </Panel>
        </div>
      </section>

      <section>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
          Que cambio recientemente
        </p>
        <TimelineList items={dashboard.recentChanges} />
      </section>
    </div>
  );
}
