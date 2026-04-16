"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Button, Panel, buttonStyles } from "@/components/ui/primitives";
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
    <Panel className="h-full overflow-hidden bg-white/88">
      <div className="space-y-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
          {eyebrow}
        </p>
        <div className="space-y-2">
          <h2 className="font-display text-3xl leading-tight text-ink md:text-[2.3rem]">
            {title}
          </h2>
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
  hint,
}: {
  label: string;
  onClick: () => void;
  hint: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-h-14 w-full items-center justify-between rounded-[1.35rem] border border-border bg-white px-4 py-3 text-left shadow-[0_20px_30px_-26px_rgba(20,34,62,0.85)] transition hover:-translate-y-px hover:border-accent hover:bg-accent-soft/55"
    >
      <div className="space-y-0.5">
        <span className="block font-semibold text-ink">{label}</span>
        <span className="block text-xs text-muted">{hint}</span>
      </div>
      <span className="rounded-full border border-border bg-surface px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-ink transition group-hover:border-accent-strong group-hover:bg-white">
        Abrir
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
      <section className="grid gap-6 rounded-[2rem] border border-border bg-white/78 p-5 surface-shadow md:p-8 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-strong">
            Healthtech B2B2C / piloto comercial
          </p>
          <div className="space-y-3">
            <h1 className="max-w-4xl font-display text-4xl leading-[0.98] text-ink md:text-6xl">
              Sistema de cuidado en casa.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted">
              Médico, cuidador y paciente trabajan sobre la misma historia de seguimiento sin depender de un backend externo para la demo.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-[1.35rem] border border-border bg-surface px-4 py-4">
              <p className="text-2xl font-semibold text-ink">8</p>
              <p className="mt-1 text-sm text-muted">pacientes activos</p>
            </div>
            <div className="rounded-[1.35rem] border border-border bg-surface px-4 py-4">
              <p className="text-2xl font-semibold text-ink">4</p>
              <p className="mt-1 text-sm text-muted">alertas abiertas</p>
            </div>
            <div className="rounded-[1.35rem] border border-border bg-surface px-4 py-4">
              <p className="text-2xl font-semibold text-ink">Local</p>
              <p className="mt-1 text-sm text-muted">persistencia entre refresh</p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 rounded-[1.75rem] border border-border bg-surface p-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Demo navegable
            </p>
            <p className="text-sm leading-6 text-muted">
              El flujo completo ya enlaza priorización clínica, tarea operativa y reporte del paciente.
            </p>
          </div>

          <div className="space-y-3 rounded-[1.35rem] border border-border bg-white/84 p-4">
            <div>
              <p className="text-sm font-semibold text-ink">1 médico responsable</p>
              <p className="mt-1 text-sm text-muted">Panel base preparado para cartera longitudinal.</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">Red de cuidadores</p>
              <p className="mt-1 text-sm text-muted">Tareas, incidencias y mediciones sincronizadas.</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">Paciente con reporte rápido</p>
              <p className="mt-1 text-sm text-muted">Una sola acción principal por pantalla.</p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button className="sm:flex-1" onClick={() => router.push("/doctor/dashboard")}>
              Entrar como médico
            </Button>
            <button
              type="button"
              onClick={() => {
                void resetDemoState();
              }}
              className={buttonStyles({ tone: "secondary" })}
            >
              Reiniciar demo local
            </button>
          </div>
        </div>
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-3">
        <EntryCard
          eyebrow="Rol 1"
          title="Médico"
          description="Cartera, alertas y decisiones del día."
        >
          <div className="space-y-3">
            {doctors.map((doctor) => (
              <RoleButton
                key={doctor.id}
                label={doctor.label}
                hint="Dashboard, pacientes y seguimiento"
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
                hint="Tareas activas y registro rápido"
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
          description="Indicaciones, medicación y reporte rápido."
        >
          <div className="space-y-3">
            {patients.slice(0, 5).map((patient) => (
              <RoleButton
                key={patient.id}
                label={patient.label}
                hint="Inicio simple y ayuda inmediata"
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
