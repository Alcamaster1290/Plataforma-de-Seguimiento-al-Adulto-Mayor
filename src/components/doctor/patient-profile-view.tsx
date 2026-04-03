"use client";

import Link from "next/link";
import { useState } from "react";
import { PatientChatPanel } from "@/components/ai/PatientChatPanel";
import {
  AlertList,
  MeasurementGrid,
  MedicationList,
  TimelineList,
} from "@/components/shared/patient-widgets";
import {
  Badge,
  Button,
  EmptyState,
  LoadingPanel,
  Panel,
  buttonStyles,
} from "@/components/ui/primitives";
import { dependencyLabels, riskLabels } from "@/lib/domain/labels";
import { useDemoData } from "@/lib/demo-state/store";
import { getPatientProfileView } from "@/lib/selectors/queries";
import { formatDate, formatDateTime, formatPhone } from "@/lib/utils/format";

const sexLabels = {
  female: "Femenino",
  male: "Masculino",
};

function RecordField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[1.1rem] border border-border bg-white/78 px-4 py-3">
      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">
        {label}
      </p>
      <p className="mt-2 text-sm font-semibold leading-6 text-ink">{value}</p>
    </div>
  );
}

export function DoctorPatientProfileView({ patientId }: { patientId: string }) {
  const { state, hydrated } = useDemoData();
  const profile = getPatientProfileView(state, patientId);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState("");
  const [generatingReport, setGeneratingReport] = useState(false);

  async function generateReport() {
    if (!profile) return;
    setReportOpen(true);
    setReportText("");
    setGeneratingReport(true);
    try {
      const response = await fetch("/api/reports/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientContext: profile }),
      });
      if (!response.body) return;
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setReportText((prev) => prev + decoder.decode(value, { stream: true }));
      }
    } finally {
      setGeneratingReport(false);
    }
  }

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
        <div className="grid gap-6 xl:grid-cols-[1.04fr_0.96fr]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                tone={
                  profile.riskLevel === "critical" || profile.riskLevel === "high"
                    ? "danger"
                    : profile.riskLevel === "medium"
                      ? "warning"
                      : "success"
                }
              >
                {riskLabels[profile.riskLevel]}
              </Badge>
              <Badge tone="neutral">{dependencyLabels[profile.dependencyLevel]}</Badge>
              <Badge tone="accent">HCE resumida</Badge>
              {profile.alerts.length > 0 ? (
                <Badge tone="danger">{profile.alerts.length} alertas activas</Badge>
              ) : null}
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                Registro clinico longitudinal
              </p>
              <h2 className="font-display text-5xl leading-tight text-ink">
                {profile.patientName}
              </h2>
              <p className="max-w-3xl text-sm leading-7 text-muted">
                {profile.baselineStatus}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <RecordField label="DNI" value={profile.nationalId} />
              <RecordField label="Sexo" value={sexLabels[profile.sex]} />
              <RecordField label="Edad" value={`${profile.age} anos`} />
              <RecordField label="Nacimiento" value={formatDate(profile.birthDate)} />
              <RecordField label="Distrito" value={profile.district} />
              <RecordField label="Frecuencia" value={profile.followUpFrequencyLabel} />
              <RecordField label="Ultimo control" value={formatDateTime(profile.lastReviewAt)} />
              <RecordField label="Proxima revision" value={formatDateTime(profile.nextReviewAt)} />
            </div>

            <div className="rounded-[1.35rem] border border-border bg-white/78 p-4">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">
                Conducta actual
              </p>
              <p className="mt-3 text-base font-semibold leading-7 text-ink">
                {profile.nextAction}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href={`/doctor/assessments/${profile.patientId}`}
                  className={buttonStyles({ tone: "primary" })}
                >
                  Nueva valoracion
                </Link>
                <Link
                  href={`/doctor/follow-up/${profile.patientId}`}
                  className={buttonStyles({ tone: "secondary" })}
                >
                  Nota de evolucion
                </Link>
                <Button
                  tone="ghost"
                  size="sm"
                  onClick={generateReport}
                  disabled={generatingReport}
                >
                  {generatingReport ? "Generando..." : "Informe IA"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Panel>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Resumen HCE actual
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <RecordField label="Medico responsable" value={profile.doctorName} />
            <RecordField
              label="Especialidad"
              value={profile.doctorSpecialty}
            />
            <RecordField
              label="Responsable desde"
              value={formatDate(profile.responsibleSince)}
            />
            <RecordField label="Direccion" value={profile.address} />
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
                Problema actual
              </h3>
              <p className="mt-2 text-sm leading-6 text-ink">{profile.baselineStatus}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
                Plan vigente
              </h3>
              <p className="mt-2 text-sm leading-6 text-ink">{profile.carePlanSummary}</p>
            </div>
          </div>
        </Panel>

        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Alarmas y ultima valoracion
          </p>
          <div className="mt-4 space-y-4">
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
                  Ultima valoracion clinica
                </p>
                <p className="mt-2 text-sm leading-6 text-ink">
                  {profile.lastAssessmentSummary}
                </p>
              </div>
            ) : null}
            <div className="rounded-[1.25rem] border border-border bg-white/70 p-4 text-sm leading-6 text-muted">
              <p>
                <span className="font-semibold text-ink">Contacto de emergencia:</span>{" "}
                {profile.emergencyContactName}
              </p>
              <p className="mt-1">{formatPhone(profile.emergencyContactPhone)}</p>
            </div>
          </div>
        </Panel>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Antecedentes y valoracion multidimensional
          </p>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
                Condiciones activas
              </h3>
              <p className="mt-2 text-sm leading-6 text-ink">
                {profile.conditions.join(", ")}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
                Entorno
              </h3>
              <p className="mt-2 text-sm leading-6 text-ink">
                {profile.livingArrangement}
              </p>
            </div>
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
            <div className="md:col-span-2">
              <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
                Nutricion
              </h3>
              <p className="mt-2 text-sm leading-6 text-ink">{profile.nutritionStatus}</p>
            </div>
          </div>
        </Panel>

        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Red de apoyo
          </p>
          <div className="mt-4 space-y-3">
            {profile.primaryCaregiver ? (
              <div className="rounded-[1.1rem] border border-border bg-white/80 px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-ink">
                    {profile.primaryCaregiver.fullName}
                  </p>
                  <Badge tone="accent">Principal</Badge>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {profile.primaryCaregiver.relationship} /{" "}
                  {formatPhone(profile.primaryCaregiver.phone)}
                </p>
              </div>
            ) : null}

            {profile.caregivers
              .filter((caregiver) => !caregiver.isPrimary)
              .map((caregiver) => (
                <div
                  key={caregiver.id}
                  className="rounded-[1.1rem] border border-border bg-white/80 px-4 py-3"
                >
                  <p className="font-semibold text-ink">{caregiver.fullName}</p>
                  <p className="mt-1 text-sm text-muted">
                    {caregiver.relationship} / {formatPhone(caregiver.phone)}
                  </p>
                </div>
              ))}
          </div>
        </Panel>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.96fr_1.04fr]">
        <div className="space-y-6">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Tratamiento activo
            </p>
            <MedicationList items={profile.medications} />
          </div>
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Alertas activas
            </p>
            <AlertList items={profile.alerts} />
          </div>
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
              Evolucion reciente
            </p>
            <TimelineList
              items={profile.recentIncidents}
              emptyTitle="Sin incidencias recientes"
              emptyDescription="Sin incidencias abiertas."
            />
          </div>
        </div>
      </section>

      <section>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
          Cronologia clinica
        </p>
        <TimelineList items={profile.timeline} />
      </section>

      {reportOpen ? (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Informe clinico generado por IA
            </p>
            <Button tone="ghost" size="sm" onClick={() => setReportOpen(false)}>
              Cerrar
            </Button>
          </div>
          <Panel className="bg-gradient-to-br from-white to-accent-soft">
            <p className="whitespace-pre-wrap text-sm leading-7 text-ink">
              {reportText || (generatingReport ? "Generando informe..." : "")}
            </p>
          </Panel>
        </section>
      ) : null}

      <PatientChatPanel profile={profile} />
    </div>
  );
}
