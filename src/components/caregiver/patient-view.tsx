"use client";

import Link from "next/link";
import {
  AlertList,
  MeasurementGrid,
  MedicationList,
} from "@/components/shared/patient-widgets";
import {
  Badge,
  EmptyState,
  LoadingPanel,
  Panel,
  buttonStyles,
} from "@/components/ui/primitives";
import { useDemoData } from "@/lib/demo-state/store";
import { getPatientProfileView } from "@/lib/selectors/queries";

export function CaregiverPatientView({ patientId }: { patientId: string }) {
  const { state, hydrated } = useDemoData();
  const profile = getPatientProfileView(state, patientId);

  if (!hydrated) return <LoadingPanel />;

  if (!profile) {
    return (
      <EmptyState
        title="No se encontro el paciente"
        description="Revisa el perfil seleccionado o vuelve al dashboard del cuidador."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-4xl text-ink">{profile.patientName}</h2>
          <p className="mt-2 text-sm leading-6 text-muted">{profile.carePlanSummary}</p>
        </div>
        <Link
          href={`/caregiver/report/${patientId}`}
          className={`w-full sm:w-auto ${buttonStyles({ tone: "primary" })}`}
        >
          Registrar
        </Link>
      </div>

      <section className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
        <div className="space-y-6">
          <Panel>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Indicaciones
            </p>
            <div className="mt-4 space-y-3 text-sm leading-6 text-muted">
              <p>
                <span className="font-semibold text-ink">Entorno:</span>{" "}
                {profile.livingArrangement}
              </p>
            </div>
          </Panel>

          <Panel>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Alarmas y alertas
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {profile.alarmSignals.map((item) => (
                <Badge key={item} tone="warning">
                  {item}
                </Badge>
              ))}
            </div>
            {profile.alerts.length > 0 ? (
              <div className="mt-4">
                <AlertList items={profile.alerts} showPatientName={false} />
              </div>
            ) : null}
          </Panel>

          <Panel>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Médico responsable
            </p>
            <div className="mt-3 text-sm leading-6 text-muted">
              <p className="font-semibold text-ink">{profile.doctorName}</p>
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Medicación
            </p>
            <MedicationList items={profile.medications} compact />
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Mediciones
            </p>
            <MeasurementGrid items={profile.measurements} />
          </div>
        </div>
      </section>
    </div>
  );
}
