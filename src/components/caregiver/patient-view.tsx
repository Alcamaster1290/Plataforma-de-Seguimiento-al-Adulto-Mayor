"use client";

import Link from "next/link";
import { AlertList, MeasurementGrid, MedicationList } from "@/components/shared/patient-widgets";
import { Badge, EmptyState, LoadingPanel, Panel } from "@/components/ui/primitives";
import { useDemoData } from "@/lib/demo-state/store";
import { getPatientProfileView } from "@/lib/selectors/queries";
import { formatPhone } from "@/lib/utils/format";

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
      <Panel className="bg-gradient-to-br from-white to-success-soft">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {profile.primaryCaregiver?.isPrimary ? <Badge tone="accent">Paciente a cargo</Badge> : null}
            <Badge tone="neutral">{profile.district}</Badge>
          </div>
          <h2 className="font-display text-4xl text-ink">{profile.patientName}</h2>
          <p className="text-sm leading-6 text-muted">{profile.carePlanSummary}</p>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/caregiver/report/${patientId}`}
              className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Reportar incidencia
            </Link>
          </div>
        </div>
      </Panel>

      <section className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
        <div className="space-y-6">
          <Panel>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Resumen de indicaciones
            </p>
            <div className="mt-4 space-y-3 text-sm leading-6 text-muted">
              <p>{profile.carePlanSummary}</p>
              <p>
                <span className="font-semibold text-ink">Vive:</span>{" "}
                {profile.livingArrangement}
              </p>
              <p>
                <span className="font-semibold text-ink">Telefono de apoyo:</span>{" "}
                {profile.primaryCaregiver ? formatPhone(profile.primaryCaregiver.phone) : "Sin registrar"}
              </p>
            </div>
          </Panel>

          <Panel>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Senales de alarma
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {profile.alarmSignals.map((item) => (
                <Badge key={item} tone="warning">
                  {item}
                </Badge>
              ))}
            </div>
          </Panel>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Alertas abiertas
            </p>
            <AlertList items={profile.alerts} />
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Medicacion actual resumida
            </p>
            <MedicationList items={profile.medications} compact />
          </div>
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Ultimas mediciones
            </p>
            <MeasurementGrid items={profile.measurements} />
          </div>
          <Panel>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Contacto del medico
            </p>
            <div className="mt-4 text-sm leading-6 text-muted">
              <p className="font-semibold text-ink">{profile.doctorName}</p>
              <p>{profile.doctorSpecialty}</p>
            </div>
          </Panel>
        </div>
      </section>
    </div>
  );
}
