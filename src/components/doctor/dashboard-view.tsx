"use client";

import Link from "next/link";
import { AlertList } from "@/components/shared/patient-widgets";
import {
  Badge,
  EmptyState,
  LoadingPanel,
  Panel,
  StatCard,
  buttonStyles,
} from "@/components/ui/primitives";
import { riskLabels } from "@/lib/domain/labels";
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
        title="No se encontró el panel médico"
        description="Selecciona otro perfil demo o reinicia el estado local."
      />
    );
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 rounded-[1.9rem] border border-border bg-white/84 p-5 surface-shadow lg:grid-cols-[1.25fr_0.75fr] lg:p-6">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-strong">
            Dashboard médico
          </p>
          <div>
            <h2 className="font-display text-4xl text-ink md:text-5xl">{dashboard.doctorName}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
              Prioriza pacientes que requieren atención hoy, alertas abiertas y seguimientos vencidos desde una sola vista operativa.
            </p>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-3 rounded-[1.45rem] border border-border bg-surface px-4 py-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
              Capacidad comercial inicial
            </p>
            <p className="text-3xl font-semibold text-ink">{dashboard.activePatients}</p>
            <p className="text-sm text-muted">
              pacientes activos sobre un plan base de {dashboard.panelLimit}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {dashboard.openAlerts > 0 ? (
              <Link href="#alertas">
                <Badge tone="danger" className="cursor-pointer transition hover:brightness-95">{dashboard.openAlerts} alertas abiertas</Badge>
              </Link>
            ) : null}
            {dashboard.overdueFollowUps > 0 ? (
              <Link href="#seguimientos">
                <Badge tone="warning" className="cursor-pointer transition hover:brightness-95">{dashboard.overdueFollowUps} seguimientos vencidos</Badge>
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Pacientes activos" value={dashboard.activePatients} href="/doctor/patients" />
        <StatCard
          label="Alertas abiertas"
          value={dashboard.openAlerts}
          tone="danger"
          href="#alertas"
        />
        <StatCard
          label="Seguimientos vencidos"
          value={dashboard.overdueFollowUps}
          tone="warning"
          href="#seguimientos"
        />
        <StatCard
          label="Tareas pendientes"
          value={dashboard.pendingTasks}
          tone="accent"
          href="#prioridad"
        />
      </section>

      <section id="prioridad" className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Panel>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                Prioridad de hoy
              </p>
              <h3 className="mt-2 font-display text-3xl text-ink">Pacientes priorizados</h3>
            </div>
            <Link href="/doctor/patients" className={buttonStyles({ tone: "secondary" })}>
              Ver cartera completa
            </Link>
          </div>

          <div className="space-y-4">
            {dashboard.prioritizedPatients.map((patient) => (
              <article
                key={patient.id}
                className="grid gap-4 rounded-2xl border border-border bg-white/80 p-4 md:grid-cols-[1fr_auto]"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <RiskBadge risk={patient.riskLevel} />
                    {patient.openAlertCount > 0 ? (
                      <Badge tone="danger">{patient.openAlertCount} alertas</Badge>
                    ) : null}
                  </div>

                  <div>
                    <h4 className="text-base font-semibold text-ink">{patient.fullName}</h4>
                    <p className="text-sm text-muted">
                      {patient.age} años · {patient.district} · {patient.statusLabel}
                    </p>
                  </div>

                  <p className="text-sm text-muted">
                    Próxima revisión: {relativeLabel(patient.nextReviewAt)}
                  </p>
                </div>

                <div className="flex flex-col gap-3 md:items-end">
                  <Link
                    href={`/doctor/patients/${patient.id}`}
                    className={`w-full md:w-auto ${buttonStyles({ tone: "primary" })}`}
                  >
                    Abrir ficha
                  </Link>
                  <Link
                    href={`/doctor/follow-up/${patient.id}`}
                    className={`w-full md:w-auto ${buttonStyles({ tone: "secondary" })}`}
                  >
                    Seguimiento
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </Panel>

        <div className="space-y-6">
          <div id="alertas">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Alertas recientes
            </p>
            <AlertList items={dashboard.recentAlerts} />
          </div>

          <Panel id="seguimientos">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                Próximos seguimientos
              </p>
              <Badge tone="neutral">{dashboard.upcomingReviews.length} próximos</Badge>
            </div>
            <div className="mt-4 space-y-3">
              {dashboard.upcomingReviews.map((review) => (
                <Link
                  key={review.patientId}
                  href={`/doctor/patients/${review.patientId}`}
                  className="flex items-center justify-between rounded-xl border border-border bg-white/70 px-4 py-3 transition hover:border-accent hover:bg-accent-soft"
                >
                  <div>
                    <p className="font-semibold text-ink">{review.patientName}</p>
                    <p className="text-sm text-muted">{review.frequencyLabel}</p>
                  </div>
                  <p className="text-right text-sm text-muted">
                    {formatDateTime(review.nextReviewAt)}
                  </p>
                </Link>
              ))}
            </div>
          </Panel>

          <Panel>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Cambios recientes
            </p>
            <div className="mt-4 space-y-3">
              {dashboard.recentChanges.map((change) => (
                <div
                  key={change.id}
                  className="rounded-[1.15rem] border border-border bg-white/78 px-4 py-3"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                    {change.label}
                  </p>
                  <p className="mt-2 font-semibold text-ink">{change.title}</p>
                  <p className="mt-1 text-sm leading-6 text-muted">{change.description}</p>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </section>
    </div>
  );
}
