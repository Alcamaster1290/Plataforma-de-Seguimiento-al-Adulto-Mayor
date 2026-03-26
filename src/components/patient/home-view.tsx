"use client";

import Link from "next/link";
import { Badge, EmptyState, LoadingPanel, Panel } from "@/components/ui/primitives";
import { useDemoData } from "@/lib/demo-state/store";
import { getPatientHomeData } from "@/lib/selectors/queries";
import { formatDateTime, formatPhone, relativeLabel } from "@/lib/utils/format";

export function PatientHomeView() {
  const { state, session, hydrated } = useDemoData();
  const patientId = session.patientId ?? state.patients[0]?.id;
  const home = patientId ? getPatientHomeData(state, patientId) : undefined;

  if (!hydrated) return <LoadingPanel />;

  if (!home) {
    return (
      <EmptyState
        title="No se encontro el perfil del paciente"
        description="Selecciona otro perfil demo desde la portada."
      />
    );
  }

  return (
    <div className="space-y-6">
      <Panel className="bg-gradient-to-br from-white to-warning-soft">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-warning">
            Inicio del paciente
          </p>
          <h2 className="font-display text-4xl text-ink">{home.patientName}</h2>
          <p className="text-sm leading-6 text-muted">
            Tu proxima revision es {relativeLabel(home.nextReviewAt).toLowerCase()}.
          </p>
        </div>
      </Panel>

      <Panel>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
          Proxima revision
        </p>
        <p className="mt-3 text-2xl font-semibold text-ink">
          {formatDateTime(home.nextReviewAt)}
        </p>
        <p className="mt-2 text-sm text-muted">{home.carePlanSummary}</p>
      </Panel>

      <Panel>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
          Medicacion del dia
        </p>
        <div className="mt-4 space-y-3">
          {home.medications.map((item) => (
            <div
              key={item.id}
              className="rounded-[1.15rem] border border-border bg-white/80 px-4 py-3"
            >
              <p className="font-semibold text-ink">{item.medication}</p>
              <p className="mt-1 text-sm text-muted">
                {item.dosage} · {item.schedule}
              </p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
          Indicaciones resumidas
        </p>
        <p className="mt-4 text-sm leading-6 text-muted">{home.carePlanSummary}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {home.alarmSignals.map((signal) => (
            <Badge key={signal} tone="warning">
              {signal}
            </Badge>
          ))}
        </div>
      </Panel>

      <Panel className="bg-danger-soft">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-danger">
          Necesito ayuda
        </p>
        <p className="mt-3 text-sm leading-6 text-muted">
          Contacta a {home.helpContact.doctorName} al {formatPhone(home.helpContact.doctorPhone)}
          {home.helpContact.caregiverName ? ` o avisa a ${home.helpContact.caregiverName}.` : "."}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/patient/report"
            className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Enviar reporte rapido
          </Link>
          <Link
            href="/patient/instructions"
            className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-ink transition hover:bg-white"
          >
            Ver mis indicaciones
          </Link>
        </div>
      </Panel>
    </div>
  );
}
