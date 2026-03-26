"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Button, Panel } from "@/components/ui/primitives";
import { useDemoData } from "@/lib/demo-state/store";
import { getRoleActorOptions } from "@/lib/selectors/queries";

function EntryCard({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Panel className="h-full overflow-hidden bg-gradient-to-br from-white to-surface-strong/70">
      <div className="space-y-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
          {eyebrow}
        </p>
        <div className="space-y-3">
          <h2 className="font-display text-3xl leading-tight text-ink">{title}</h2>
          <p className="max-w-sm text-sm leading-6 text-muted">{description}</p>
        </div>
        {children}
      </div>
    </Panel>
  );
}

function RoleButton({
  label,
  onClick,
  hoverClassName,
  pillClassName,
}: {
  label: string;
  onClick: () => void;
  hoverClassName: string;
  pillClassName: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full items-center justify-between rounded-[1.2rem] border border-border bg-white px-4 py-3 text-left shadow-[0_16px_24px_-24px_rgba(24,41,58,0.7)] transition hover:-translate-y-px ${hoverClassName}`}
    >
      <span className="font-semibold text-ink">{label}</span>
      <span
        className={`rounded-full bg-ink px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-white transition ${pillClassName}`}
      >
        Entrar
      </span>
    </button>
  );
}

export function DemoEntry() {
  const router = useRouter();
  const { state, resetDemoState, setActor } = useDemoData();
  const doctors = getRoleActorOptions(state, "doctor");
  const caregivers = getRoleActorOptions(state, "caregiver");
  const patients = getRoleActorOptions(state, "patient");

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1480px] flex-col px-4 py-6 md:px-8 lg:px-12 lg:py-10">
      <section className="grid gap-6 rounded-[2rem] border border-border bg-white/65 p-6 surface-shadow md:p-8 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-strong">
            Healthtech B2B2C / piloto comercial
          </p>
          <div className="space-y-4">
            <h1 className="max-w-4xl font-display text-5xl leading-[0.95] text-ink md:text-6xl">
              Continuidad de cuidados para el adulto mayor.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted">
              Pacientes, alertas, tareas y reportes por rol.
            </p>
          </div>
        </div>

        <div className="grid gap-4 rounded-[1.75rem] border border-border bg-surface p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Demo navegable
            </p>
            <p className="mt-2 text-sm leading-6 text-muted">
              Medico prioriza. Cuidador ejecuta. Paciente reporta.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-[1.25rem] bg-accent-soft p-4">
              <p className="text-sm font-semibold text-accent-strong">1 medico</p>
              <p className="mt-1 text-sm text-muted">Panel base de hasta 30 pacientes.</p>
            </div>
            <div className="rounded-[1.25rem] bg-danger-soft p-4">
              <p className="text-sm font-semibold text-danger">4 alertas abiertas</p>
              <p className="mt-1 text-sm text-muted">Casos con accion sugerida.</p>
            </div>
            <div className="rounded-[1.25rem] bg-success-soft p-4">
              <p className="text-sm font-semibold text-success">8 pacientes activos</p>
              <p className="mt-1 text-sm text-muted">Con tareas, medicacion y trazabilidad.</p>
            </div>
            <div className="rounded-[1.25rem] bg-warning-soft p-4">
              <p className="text-sm font-semibold text-warning">Persistencia local</p>
              <p className="mt-1 text-sm text-muted">El estado se conserva entre refresh.</p>
            </div>
          </div>

          <Button tone="secondary" onClick={resetDemoState}>
            Reiniciar demo local
          </Button>
        </div>
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-3">
        <EntryCard
          eyebrow="Rol 1"
          title="Medico"
          description="Cartera, alertas y decisiones del dia."
        >
          <div className="space-y-3">
            {doctors.map((doctor) => (
              <RoleButton
                key={doctor.id}
                label={doctor.label}
                hoverClassName="hover:border-accent hover:bg-accent-soft"
                pillClassName="group-hover:bg-accent-strong"
                onClick={() => {
                  setActor("doctor", doctor.id);
                  router.push("/doctor/dashboard");
                }}
              />
            ))}
          </div>
        </EntryCard>

        <EntryCard
          eyebrow="Rol 2"
          title="Cuidador"
          description="Tareas, incidencias y mediciones."
        >
          <div className="space-y-3">
            {caregivers.slice(0, 4).map((caregiver) => (
              <RoleButton
                key={caregiver.id}
                label={caregiver.label}
                hoverClassName="hover:border-success hover:bg-success-soft"
                pillClassName="group-hover:bg-success"
                onClick={() => {
                  setActor("caregiver", caregiver.id);
                  router.push("/caregiver/dashboard");
                }}
              />
            ))}
          </div>
        </EntryCard>

        <EntryCard
          eyebrow="Rol 3"
          title="Paciente"
          description="Indicaciones, medicacion y reporte rapido."
        >
          <div className="space-y-3">
            {patients.slice(0, 5).map((patient) => (
              <RoleButton
                key={patient.id}
                label={patient.label}
                hoverClassName="hover:border-warning hover:bg-warning-soft"
                pillClassName="group-hover:bg-warning"
                onClick={() => {
                  setActor("patient", patient.id);
                  router.push("/patient/home");
                }}
              />
            ))}
          </div>
        </EntryCard>
      </section>
    </main>
  );
}
