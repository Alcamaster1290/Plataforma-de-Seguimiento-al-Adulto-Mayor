"use client";

import Link from "next/link";
import { AlertList, TimelineList } from "@/components/shared/patient-widgets";
import {
  Badge,
  EmptyState,
  LoadingPanel,
  Panel,
  StatCard,
  buttonStyles,
} from "@/components/ui/primitives";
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
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-4xl text-ink">{dashboard.doctorName}</h2>
          <p className="mt-1 text-sm text-muted">
            {dashboard.activePatients} pacientes activos
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {dashboard.openAlerts > 0 ? (
            <Badge tone="danger">{dashboard.openAlerts} alertas abiertas</Badge>
          ) : null}
          {dashboard.overdueFollowUps > 0 ? (
            <Badge tone="warning">{dashboard.overdueFollowUps} seguimientos vencidos</Badge>
          ) : null}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <StatCard
          label="Alertas abiertas"
          value={dashboard.openAlerts}
          tone="danger"
        />
        <StatCard
          label="Seguimientos vencidos"
          value={dashboard.overdueFollowUps}
          tone="warning"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Panel>
          <div className="mb-5 flex items-center justify-between gap-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Prioridad de hoy
            </p>
            <Link href="/doctor/patients" className={buttonStyles({ tone: "secondary" })}>
              Ver cartera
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
                      {patient.age} anos · {patient.district} · {patient.statusLabel}
                    </p>
                  </div>

                  <p className="text-sm text-muted">
                    Proxima revision: {relativeLabel(patient.nextReviewAt)}
                  </p>
                </div>

                <div className="flex flex-col justify-between gap-3 md:items-end">
                  <Link
                    href={`/doctor/patients/${patient.id}`}
                    className={buttonStyles({ tone: "primary" })}
                  >
                    Abrir ficha
                  </Link>
                  <Link
                    href={`/doctor/follow-up/${patient.id}`}
                    className={buttonStyles({ tone: "secondary" })}
                  >
                    Seguimiento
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
        </div>
      </section>
    </div>
  );
}
