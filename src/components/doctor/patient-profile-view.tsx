"use client";

import Link from "next/link";
import { useState } from "react";
import { PatientChatPanel } from "@/components/ai/PatientChatPanel";
import {
  DOCTOR_FOLLOW_UP_CONTACT_LABEL,
  DOCTOR_FOLLOW_UP_CONTACT_PHONE,
} from "@/lib/config/contacts";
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

type ProfileTab = "hce" | "valoracion" | "apoyo" | "medicacion" | "historial";

const tabs: Array<{ id: ProfileTab; label: string }> = [
  { id: "hce", label: "HCE" },
  { id: "valoracion", label: "Valoración" },
  { id: "apoyo", label: "Red de apoyo" },
  { id: "medicacion", label: "Medicación" },
  { id: "historial", label: "Historial" },
];

const sexLabels = { female: "Femenino", male: "Masculino" };

export function DoctorPatientProfileView({ patientId }: { patientId: string }) {
  const { state, session, hydrated } = useDemoData();
  const profile = getPatientProfileView(state, patientId);
  const [activeTab, setActiveTab] = useState<ProfileTab>("hce");
  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState("");
  const [generatingReport, setGeneratingReport] = useState(false);
  const [sendingWhatsapp, setSendingWhatsapp] = useState(false);
  const [whatsappStatus, setWhatsappStatus] = useState<string | null>(null);
  const [whatsappError, setWhatsappError] = useState<string | null>(null);
  const doctorId = session.doctorId ?? state.doctors[0]?.id;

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
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        const msg = data?.error ?? `Error ${response.status}`;
        setReportText(`No fue posible generar el informe: ${msg}`);
        return;
      }

      const data = await response.json().catch(() => ({}));
      setReportText(data?.text ?? "No se recibio contenido para el informe.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error desconocido";
      setReportText(`No fue posible generar el informe: ${msg}`);
    } finally {
      setGeneratingReport(false);
    }
  }

  async function sendFollowUpWhatsapp() {
    if (!profile || !doctorId || sendingWhatsapp) return;

    setSendingWhatsapp(true);
    setWhatsappStatus(null);
    setWhatsappError(null);

    try {
      const response = await fetch(
        `/api/doctor/patients/${profile.patientId}/notify-follow-up`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ doctorId }),
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data?.error ?? "No fue posible enviar el seguimiento por WhatsApp.",
        );
      }

      setWhatsappStatus(
        `Seguimiento enviado a ${profile.patientName}. Contacto medico visible: ${DOCTOR_FOLLOW_UP_CONTACT_PHONE}.`,
      );
    } catch (error) {
      setWhatsappError(
        error instanceof Error
          ? error.message
          : "No fue posible enviar el seguimiento por WhatsApp.",
      );
    } finally {
      setSendingWhatsapp(false);
    }
  }

  if (!hydrated) return <LoadingPanel />;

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
      {/* Header */}
      <Panel className="bg-white/84">
        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-3">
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
              {profile.alerts.length > 0 ? (
                <Badge tone="danger">{profile.alerts.length} alertas activas</Badge>
              ) : null}
            </div>
            <h2 className="font-display text-4xl leading-tight text-ink md:text-5xl">
              {profile.patientName}
            </h2>
            <p className="text-sm leading-6 text-muted">{profile.baselineStatus}</p>
          </div>

          <div className="space-y-4">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">DNI</dt>
                <dd className="mt-1 font-semibold text-ink">{profile.nationalId}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Sexo</dt>
                <dd className="mt-1 font-semibold text-ink">{sexLabels[profile.sex]}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Edad</dt>
                <dd className="mt-1 font-semibold text-ink">{profile.age} años</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Nacimiento</dt>
                <dd className="mt-1 font-semibold text-ink">{formatDate(profile.birthDate)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Distrito</dt>
                <dd className="mt-1 font-semibold text-ink">{profile.district}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Frecuencia</dt>
                <dd className="mt-1 font-semibold text-ink">{profile.followUpFrequencyLabel}</dd>
              </div>
            </dl>

            <div className="rounded-[1.35rem] border border-border bg-white/80 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                Próxima acción
              </p>
              <p className="mt-2 text-sm font-semibold leading-6 text-ink">
                {profile.nextAction}
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  href={`/doctor/assessments/${profile.patientId}`}
                  className={`w-full sm:w-auto ${buttonStyles({ tone: "primary" })}`}
                >
                  Nueva valoración
                </Link>
                <Link
                  href={`/doctor/follow-up/${profile.patientId}`}
                  className={`w-full sm:w-auto ${buttonStyles({ tone: "secondary" })}`}
                >
                  Nota de evolución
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

      {/* Tab navigation */}
      <nav className="flex gap-1 overflow-x-auto rounded-[1.15rem] border border-border bg-surface p-1 thin-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-11 rounded-xl px-4 text-sm font-semibold transition whitespace-nowrap ${
              activeTab === tab.id
                ? "bg-primary-strong text-white"
                : "text-muted hover:bg-white/80 hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Tab: HCE */}
      {activeTab === "hce" ? (
        <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <Panel>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Resumen HCE
            </p>
            <dl className="mt-5 grid gap-4 md:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Médico responsable</dt>
                <dd className="mt-1 text-sm text-ink">{profile.doctorName}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Responsable desde</dt>
                <dd className="mt-1 text-sm text-ink">{formatDate(profile.responsibleSince)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Dirección</dt>
                <dd className="mt-1 text-sm text-ink">{profile.address}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Último control</dt>
                <dd className="mt-1 text-sm text-ink">{formatDateTime(profile.lastReviewAt)}</dd>
              </div>
            </dl>
            <div className="mt-5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Plan vigente</h3>
              <p className="mt-2 text-sm leading-6 text-ink">{profile.carePlanSummary}</p>
            </div>
          </Panel>

          <Panel>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Alarmas
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {profile.alarmSignals.map((signal) => (
                <Badge key={signal} tone="warning">
                  {signal}
                </Badge>
              ))}
            </div>

            {profile.lastAssessmentSummary ? (
              <div className="mt-5 rounded-xl bg-accent-soft p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-strong">
                  Última valoración
                </p>
                <p className="mt-2 text-sm leading-6 text-ink">
                  {profile.lastAssessmentSummary}
                </p>
              </div>
            ) : null}

            <div className="mt-4 rounded-xl border border-border bg-white/70 p-4 text-sm leading-6 text-muted">
              <p>
                <span className="font-semibold text-ink">Contacto de emergencia:</span>{" "}
                {profile.emergencyContactName}
              </p>
              <p className="mt-1">{formatPhone(profile.emergencyContactPhone)}</p>
            </div>

            <div className="mt-4 rounded-xl border border-border bg-surface p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                {DOCTOR_FOLLOW_UP_CONTACT_LABEL}
              </p>
              <p className="mt-2 text-sm font-semibold text-ink">
                {DOCTOR_FOLLOW_UP_CONTACT_PHONE}
              </p>
              <p className="mt-2 text-sm leading-6 text-muted">
                Envia un aviso de seguimiento al paciente desde la ficha medica, sin exponer secretos en el cliente.
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  tone="secondary"
                  onClick={sendFollowUpWhatsapp}
                  disabled={sendingWhatsapp || !doctorId}
                  className="w-full sm:w-auto"
                >
                  {sendingWhatsapp
                    ? "Enviando WhatsApp..."
                    : "Enviar seguimiento por WhatsApp"}
                </Button>
                {whatsappStatus ? (
                  <p className="text-sm text-success">{whatsappStatus}</p>
                ) : null}
                {whatsappError ? (
                  <p className="text-sm text-danger">{whatsappError}</p>
                ) : null}
              </div>
            </div>
          </Panel>
        </section>
      ) : null}

      {/* Tab: Valoracion */}
      {activeTab === "valoracion" ? (
        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Valoración multidimensional
          </p>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Condiciones activas</h3>
              <p className="mt-2 text-sm leading-6 text-ink">{profile.conditions.join(", ")}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Entorno</h3>
              <p className="mt-2 text-sm leading-6 text-ink">{profile.livingArrangement}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Dependencia</h3>
              <p className="mt-2 text-sm leading-6 text-ink">{dependencyLabels[profile.dependencyLevel]}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Funcionalidad</h3>
              <p className="mt-2 text-sm leading-6 text-ink">{profile.functionalStatus}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Cognición</h3>
              <p className="mt-2 text-sm leading-6 text-ink">{profile.cognitiveStatus}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Estado afectivo</h3>
              <p className="mt-2 text-sm leading-6 text-ink">{profile.affectiveStatus}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Soporte social</h3>
              <p className="mt-2 text-sm leading-6 text-ink">{profile.socialStatus}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Nutrición</h3>
              <p className="mt-2 text-sm leading-6 text-ink">{profile.nutritionStatus}</p>
            </div>
          </div>
        </Panel>
      ) : null}

      {/* Tab: Red de apoyo */}
      {activeTab === "apoyo" ? (
        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Red de apoyo
          </p>
          <div className="mt-4 space-y-3">
            {profile.primaryCaregiver ? (
              <div className="rounded-xl border border-border bg-white/80 px-4 py-3">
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
              .filter((c) => !c.isPrimary)
              .map((caregiver) => (
                <div
                  key={caregiver.id}
                  className="rounded-xl border border-border bg-white/80 px-4 py-3"
                >
                  <p className="font-semibold text-ink">{caregiver.fullName}</p>
                  <p className="mt-1 text-sm text-muted">
                    {caregiver.relationship} / {formatPhone(caregiver.phone)}
                  </p>
                </div>
              ))}
          </div>
        </Panel>
      ) : null}

      {/* Tab: Medicacion */}
      {activeTab === "medicacion" ? (
        <div className="space-y-6">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Tratamiento activo
            </p>
            <MedicationList items={profile.medications} />
          </div>
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Últimas mediciones
            </p>
            <MeasurementGrid items={profile.measurements} />
          </div>
        </div>
      ) : null}

      {/* Tab: Historial */}
      {activeTab === "historial" ? (
        <div className="space-y-6">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Alertas activas
            </p>
            <AlertList items={profile.alerts} showPatientName={false} />
          </div>
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Cronología clínica
            </p>
            <TimelineList items={profile.timeline} />
          </div>
        </div>
      ) : null}

      {/* Informe IA (condicional) */}
      {reportOpen ? (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Informe generado por IA
            </p>
            <Button tone="ghost" size="sm" onClick={() => setReportOpen(false)}>
              Cerrar
            </Button>
          </div>
          <Panel>
            <p className="whitespace-pre-wrap text-sm leading-7 text-ink">
              {reportText || (generatingReport ? "Generando informe..." : "")}
            </p>
          </Panel>
        </section>
      ) : null}

      {/* Chat flotante */}
      <PatientChatPanel profile={profile} />
    </div>
  );
}
