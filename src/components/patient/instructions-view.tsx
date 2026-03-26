"use client";

import { Badge, EmptyState, LoadingPanel, Panel } from "@/components/ui/primitives";
import { useDemoData } from "@/lib/demo-state/store";
import { getPatientHomeData } from "@/lib/selectors/queries";

export function PatientInstructionsView() {
  const { state, session, hydrated } = useDemoData();
  const patientId = session.patientId ?? state.patients[0]?.id;
  const home = patientId ? getPatientHomeData(state, patientId) : undefined;

  if (!hydrated) return <LoadingPanel />;

  if (!home) {
    return (
      <EmptyState
        title="No se encontraron indicaciones"
        description="Vuelve al inicio para seleccionar un perfil demo valido."
      />
    );
  }

  return (
    <div className="space-y-6">
      <Panel className="bg-gradient-to-br from-white to-warning-soft">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-warning">
          Mis indicaciones
        </p>
        <h2 className="mt-3 font-display text-4xl text-ink">Plan simple del dia</h2>
        <p className="mt-3 text-sm leading-6 text-muted">{home.carePlanSummary}</p>
      </Panel>

      <Panel>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
          Recomendaciones
        </p>
        <div className="mt-4 space-y-3">
          <div className="rounded-[1.15rem] bg-white/80 px-4 py-3 text-sm leading-6 text-muted">
            Mantener horario de medicacion segun la lista del dia.
          </div>
          <div className="rounded-[1.15rem] bg-white/80 px-4 py-3 text-sm leading-6 text-muted">
            Avisar si aparece algun sintoma nuevo o si te sientes peor.
          </div>
          <div className="rounded-[1.15rem] bg-white/80 px-4 py-3 text-sm leading-6 text-muted">
            Conservar hidratacion y descanso segun indicaciones del medico.
          </div>
        </div>
      </Panel>

      <Panel>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
          Recordatorios importantes
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {home.alarmSignals.map((signal) => (
            <Badge key={signal} tone="warning">
              {signal}
            </Badge>
          ))}
        </div>
      </Panel>
    </div>
  );
}
