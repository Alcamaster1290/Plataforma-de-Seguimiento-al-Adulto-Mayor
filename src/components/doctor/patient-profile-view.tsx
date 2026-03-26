"use client";

import Link from "next/link";
import { AlertList, MeasurementGrid, MedicationList, TimelineList } from "@/components/shared/patient-widgets";
import { Badge, EmptyState, LoadingPanel, Panel } from "@/components/ui/primitives";
import { dependencyLabels, riskLabels } from "@/lib/domain/labels";
import { useDemoData } from "@/lib/demo-state/store";
import { getPatientProfileView } from "@/lib/selectors/queries";
import { formatPhone } from "@/lib/utils/format";

export function DoctorPatientProfileView({ patientId }: { patientId: string }) {
  const { state, hydrated } = useDemoData();
  const profile = getPatientProfileView(state, patientId);

  if (!hydrated) {
    return <LoadingPanel />;
  }

  if (!profile) {
    return (
      <EmptyState
        title="Paciente no encontrado"
        description="El perfil solicitado no existe en la demo o fue reiniciado."
      />
    );
  }

  return (
    <div className="space-y-6">
      <Panel className="bg-gradient-to-br from-white to-accent-soft">
        <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={profile.riskLevel === "critical" || profile.riskLevel === "high" ? "danger" : profile.riskLevel === "medium" ? "warning" : "success"}>
                {riskLabels[profile.riskLevel]}
              </Badge>
              <Badge tone="neutral">{dependencyLabels[profile.dependencyLevel]}</Badge>
              {profile.alerts.length > 0 ? <Badge tone="danger">{profile.alerts.length} alertas activas</Badge> : null}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                Perfil longitudinal del paciente
              </p>
              <h2 className="mt-3 font-display text-5xl leading-tight text-ink">
                {profile.patientName}
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted">
                {profile.age} anos · {profile.district} · {profile.address}
              </p>
            </div>
            <p className="max-w-3xl text-sm leading-7 text-muted">
              {profile.baselineStatus}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
            <Panel className="bg-white/70">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                Proxima accion
              </p>
              <p className="mt-3 text-base font-semibold text-ink">{profile.nextAction}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href={`/doctor/assessments/${profile.patientId}`}
                  className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  Valorar
                </Link>
                <Link
                  href={`/doctor/follow-up/${profile.patientId}`}
                  className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-ink transition hover:border-accent hover:bg-white"
                >
                  Seguimiento
                </Link>
              </div>
            </Panel>
            <Panel className="bg-white/70">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                Red operativa
              </p>
              <div className="mt-3 space-y-3 text-sm text-muted">
                <div>
                  <p className="font-semibold text-ink">{profile.doctorName}</p>
                  <p>{profile.doctorSpecialty}</p>
                </div>
                {profile.primaryCaregiver ? (
                  <div>
                    <p className="font-semibold text-ink">
                      {profile.primaryCaregiver.fullName}
                    </p>
                    <p>
                      {profile.primaryCaregiver.relationship} ·{" "}
                      {formatPhone(profile.primaryCaregiver.phone)}
                    </p>
                  </div>
                ) : null}
              </div>
            </Panel>
          </div>
        </div>
      </Panel>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Resumen clinico vigente
          </p>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
                Funcionalidad
              </h3>
              <p className="mt-2 text-sm leading-6 text-ink">{profile.functionalStatus}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
                Cognicion
              </h3>
              <p className="mt-2 text-sm leading-6 text-ink">{profile.cognitiveStatus}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
                Estado afectivo
              </h3>
              <p className="mt-2 text-sm leading-6 text-ink">{profile.affectiveStatus}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
                Soporte social
              </h3>
              <p className="mt-2 text-sm leading-6 text-ink">{profile.socialStatus}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
                Nutricion
              </h3>
              <p className="mt-2 text-sm leading-6 text-ink">{profile.nutritionStatus}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
                Condiciones
              </h3>
              <p className="mt-2 text-sm leading-6 text-ink">
                {profile.conditions.join(", ")}
              </p>
            </div>
          </div>
        </Panel>

        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Plan de cuidado y alarmas
          </p>
          <div className="mt-4 space-y-4">
            <p className="text-sm leading-6 text-ink">{profile.carePlanSummary}</p>
            <div className="flex flex-wrap gap-2">
              {profile.alarmSignals.map((signal) => (
                <Badge key={signal} tone="warning">
                  {signal}
                </Badge>
              ))}
            </div>
            {profile.lastAssessmentSummary ? (
              <div className="rounded-[1.25rem] bg-accent-soft p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-strong">
                  Ultima valoracion
                </p>
                <p className="mt-2 text-sm leading-6 text-ink">
                  {profile.lastAssessmentSummary}
                </p>
              </div>
            ) : null}
          </div>
        </Panel>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
        <div className="space-y-6">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Medicacion activa
            </p>
            <MedicationList items={profile.medications} />
          </div>
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Alertas activas
            </p>
            <AlertList items={profile.alerts} />
          </div>
          <Panel>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Cuidadores asociados
            </p>
            <div className="mt-4 space-y-3">
              {profile.caregivers.map((caregiver) => (
                <div
                  key={caregiver.id}
                  className="rounded-[1.1rem] border border-border bg-white/80 px-4 py-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-ink">{caregiver.fullName}</p>
                    {caregiver.isPrimary ? <Badge tone="accent">Principal</Badge> : null}
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {caregiver.relationship} · {formatPhone(caregiver.phone)}
                  </p>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Ultimas mediciones
            </p>
            <MeasurementGrid items={profile.measurements} />
          </div>
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Incidencias recientes
            </p>
            <TimelineList
              items={profile.recentIncidents}
              emptyTitle="Sin incidencias recientes"
              emptyDescription="El paciente no tiene incidencias abiertas registradas."
            />
          </div>
        </div>
      </section>

      <section>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
          Timeline resumido
        </p>
        <TimelineList items={profile.timeline} />
      </section>
    </div>
  );
}
