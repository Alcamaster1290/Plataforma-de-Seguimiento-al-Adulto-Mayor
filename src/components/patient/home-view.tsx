"use client";

import Link from "next/link";
import {
  EmptyState,
  LoadingPanel,
  Panel,
  buttonStyles,
} from "@/components/ui/primitives";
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
        title="No se encontró el perfil del paciente"
        description="Selecciona otro perfil demo desde la portada."
      />
    );
  }

  return (
    <div className="space-y-6">
      <Panel className="bg-white/84">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-strong">
          Inicio
        </p>
        <h2 className="mt-3 font-display text-4xl text-ink">{home.patientName}</h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          Próxima revisión {relativeLabel(home.nextReviewAt).toLowerCase()}.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Link href="/patient/report" className={`w-full sm:w-auto ${buttonStyles({ tone: "primary" })}`}>
            Enviar reporte rápido
          </Link>
          <Link
            href="/patient/instructions"
            className={`w-full sm:w-auto ${buttonStyles({ tone: "secondary" })}`}
          >
            Ver indicaciones
          </Link>
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Próxima revisión
          </p>
          <p className="mt-3 text-2xl font-semibold text-ink">
            {formatDateTime(home.nextReviewAt)}
          </p>
          <p className="mt-2 text-sm leading-6 text-muted">{home.carePlanSummary}</p>
        </Panel>

        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Pedir ayuda
          </p>
          <p className="mt-3 text-sm leading-6 text-muted">
            Llama a {home.helpContact.doctorName} al {formatPhone(home.helpContact.doctorPhone)}
            {home.helpContact.caregiverName
              ? ` o avisa a ${home.helpContact.caregiverName}.`
              : "."}
          </p>
        </Panel>
      </div>

      <Panel>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
          Medicación del día
        </p>
        <div className="mt-4 space-y-3">
          {home.medications.map((item) => (
            <div
              key={item.id}
              className="rounded-[1.2rem] border border-border bg-white/80 px-4 py-3"
            >
              <p className="font-semibold text-ink">{item.medication}</p>
              <p className="mt-1 text-sm text-muted">
                {item.dosage} / {item.schedule}
              </p>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
