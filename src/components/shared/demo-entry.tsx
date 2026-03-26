"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { getRoleActorOptions } from "@/lib/selectors/queries";
import { useDemoData } from "@/lib/demo-state/store";
import { Button, Panel } from "@/components/ui/primitives";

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
    <Panel className="h-full">
      <div className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
          {eyebrow}
        </p>
        <div className="space-y-2">
          <h2 className="font-display text-3xl leading-tight text-ink">{title}</h2>
          <p className="text-sm leading-6 text-muted">{description}</p>
        </div>
        {children}
      </div>
    </Panel>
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
            Healthtech B2B2C · piloto comercial
          </p>
          <div className="space-y-4">
            <h1 className="max-w-4xl font-display text-5xl leading-[0.95] text-ink md:text-6xl">
              Seguimiento estructurado del adulto mayor entre hogar, cuidador y medico responsable.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted">
              Este MVP demuestra continuidad de cuidados, monitoreo domiciliario,
              tareas operativas y alertas compartidas sin depender de backend externo.
            </p>
          </div>
        </div>

        <div className="grid gap-4 rounded-[1.75rem] border border-border bg-surface p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Flujo minimo demostrable
            </p>
            <p className="mt-2 text-sm leading-6 text-muted">
              Medico revisa panel, abre ficha, registra seguimiento y crea tarea.
              Cuidador confirma tarea o incidencia. Paciente consulta indicaciones y reporta estado.
            </p>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-[1.25rem] bg-accent-soft p-4">
              <p className="text-sm font-semibold text-accent-strong">1 medico</p>
              <p className="mt-1 text-sm text-muted">Panel inicial con tope comercial de 30 pacientes.</p>
            </div>
            <div className="rounded-[1.25rem] bg-danger-soft p-4">
              <p className="text-sm font-semibold text-danger">4 alertas abiertas</p>
              <p className="mt-1 text-sm text-muted">Pacientes con riesgo alto y seguimientos vencidos.</p>
            </div>
            <div className="rounded-[1.25rem] bg-success-soft p-4">
              <p className="text-sm font-semibold text-success">8 pacientes vivos</p>
              <p className="mt-1 text-sm text-muted">Comorbilidades, medicacion activa y timeline longitudinal.</p>
            </div>
            <div className="rounded-[1.25rem] bg-warning-soft p-4">
              <p className="text-sm font-semibold text-warning">Tareas persistentes</p>
              <p className="mt-1 text-sm text-muted">El estado demo se mantiene entre refresh con localStorage.</p>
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
          description="Panel desktop con cartera de pacientes, alertas, vencimientos y acceso rapido a valoracion y seguimiento."
        >
          <div className="space-y-3">
            {doctors.map((doctor) => (
              <button
                key={doctor.id}
                type="button"
                onClick={() => {
                  setActor("doctor", doctor.id);
                  router.push("/doctor/dashboard");
                }}
                className="flex w-full items-center justify-between rounded-[1.1rem] border border-border bg-white px-4 py-3 text-left transition hover:border-accent hover:bg-accent-soft"
              >
                <span className="font-semibold text-ink">{doctor.label}</span>
                <span className="text-xs uppercase tracking-[0.14em] text-muted">
                  Entrar
                </span>
              </button>
            ))}
          </div>
        </EntryCard>

        <EntryCard
          eyebrow="Rol 2"
          title="Cuidador"
          description="Experiencia mobile-first centrada en tareas del dia, incidencias, mediciones basicas y senales de alarma."
        >
          <div className="space-y-3">
            {caregivers.slice(0, 4).map((caregiver) => (
              <button
                key={caregiver.id}
                type="button"
                onClick={() => {
                  setActor("caregiver", caregiver.id);
                  router.push("/caregiver/dashboard");
                }}
                className="flex w-full items-center justify-between rounded-[1.1rem] border border-border bg-white px-4 py-3 text-left transition hover:border-success hover:bg-success-soft"
              >
                <span className="font-semibold text-ink">{caregiver.label}</span>
                <span className="text-xs uppercase tracking-[0.14em] text-muted">
                  Entrar
                </span>
              </button>
            ))}
          </div>
        </EntryCard>

        <EntryCard
          eyebrow="Rol 3"
          title="Paciente"
          description="Interfaz mas simple del producto: proximas revisiones, indicaciones resumidas, medicacion del dia y boton de ayuda."
        >
          <div className="space-y-3">
            {patients.slice(0, 5).map((patient) => (
              <button
                key={patient.id}
                type="button"
                onClick={() => {
                  setActor("patient", patient.id);
                  router.push("/patient/home");
                }}
                className="flex w-full items-center justify-between rounded-[1.1rem] border border-border bg-white px-4 py-3 text-left transition hover:border-warning hover:bg-warning-soft"
              >
                <span className="font-semibold text-ink">{patient.label}</span>
                <span className="text-xs uppercase tracking-[0.14em] text-muted">
                  Entrar
                </span>
              </button>
            ))}
          </div>
        </EntryCard>
      </section>
    </main>
  );
}
