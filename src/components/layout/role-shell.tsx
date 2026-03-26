"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { buttonStyles } from "@/components/ui/primitives";
import { getRoleActorOptions } from "@/lib/selectors/queries";
import { cn } from "@/lib/utils/cn";
import { useDemoData } from "@/lib/demo-state/store";

type ShellRole = "doctor" | "caregiver" | "patient";

const navigation: Record<
  ShellRole,
  Array<{ href: string; label: string; shortLabel: string }>
> = {
  doctor: [
    { href: "/doctor/dashboard", label: "Dashboard", shortLabel: "Resumen" },
    { href: "/doctor/patients", label: "Pacientes", shortLabel: "Pacientes" },
  ],
  caregiver: [
    { href: "/caregiver/dashboard", label: "Dashboard", shortLabel: "Hoy" },
    { href: "/caregiver/tasks", label: "Tareas", shortLabel: "Tareas" },
  ],
  patient: [
    { href: "/patient/home", label: "Inicio", shortLabel: "Inicio" },
    {
      href: "/patient/instructions",
      label: "Indicaciones",
      shortLabel: "Indicaciones",
    },
    { href: "/patient/report", label: "Reporte rapido", shortLabel: "Reporte" },
  ],
};

const roleMeta: Record<
  ShellRole,
  { title: string; caption: string; tint: string; surface: string }
> = {
  doctor: {
    title: "Medico responsable",
    caption: "Vision operativa del panel, alertas y continuidad de cuidados.",
    tint: "text-accent-strong",
    surface: "bg-accent-soft",
  },
  caregiver: {
    title: "Cuidador",
    caption: "Tareas del dia, incidencias y senales que requieren seguimiento.",
    tint: "text-success",
    surface: "bg-success-soft",
  },
  patient: {
    title: "Paciente",
    caption: "Indicaciones resumidas, medicacion del dia y pedido de ayuda rapido.",
    tint: "text-warning",
    surface: "bg-warning-soft",
  },
};

function currentActorId(role: ShellRole, session: ReturnType<typeof useDemoData>["session"]) {
  if (role === "doctor") return session.doctorId;
  if (role === "caregiver") return session.caregiverId;
  return session.patientId;
}

export function RoleShell({
  role,
  children,
}: {
  role: ShellRole;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { state, session, setActor } = useDemoData();
  const actorOptions = getRoleActorOptions(state, role);
  const meta = roleMeta[role];
  const selectedActor = currentActorId(role, session) ?? actorOptions[0]?.id ?? "";

  return (
    <div className="app-shell">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] flex-col lg:flex-row">
        <aside className="border-b border-border bg-white/55 px-4 py-4 backdrop-blur lg:min-h-screen lg:w-[280px] lg:border-r lg:border-b-0 lg:px-6 lg:py-8">
          <div className="space-y-6">
            <div className="space-y-3">
              <Link
                href="/"
                className={cn(
                  buttonStyles({ tone: "secondary", size: "sm" }),
                  "min-h-0 px-4 py-2 text-xs uppercase tracking-[0.14em]",
                )}
              >
                Demo roles
              </Link>
              <div className={cn("rounded-[1.5rem] p-4", meta.surface)}>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                  {meta.title}
                </p>
                <h1 className="mt-3 font-display text-3xl leading-tight text-ink">
                  Plataforma de seguimiento
                </h1>
                <p className="mt-3 text-sm leading-6 text-muted">{meta.caption}</p>
              </div>
            </div>

            <nav className="flex gap-2 overflow-x-auto pb-1 lg:flex-col">
              {navigation[role].map((item) => {
                const active = pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex min-h-12 w-full items-center justify-between rounded-[1.3rem] px-4 py-3 text-sm font-semibold transition",
                      active
                        ? "bg-ink text-white shadow-[0_22px_34px_-22px_rgba(24,41,58,0.85)] ring-1 ring-[rgba(24,41,58,0.08)]"
                        : "bg-white/72 text-ink ring-1 ring-border hover:-translate-y-px hover:bg-white hover:ring-border-strong",
                    )}
                  >
                    <span>{item.label}</span>
                    <span
                      className={cn(
                        "h-2.5 w-2.5 rounded-full transition",
                        active ? "bg-white" : "bg-accent/50",
                      )}
                    />
                  </Link>
                );
              })}
            </nav>

            <div className="space-y-2">
              <label
                htmlFor={`actor-${role}`}
                className={cn("text-xs font-semibold uppercase tracking-[0.14em]", meta.tint)}
              >
                Perfil demo
              </label>
              <select
                id={`actor-${role}`}
                className="min-h-11 w-full rounded-2xl border border-border bg-surface px-4 text-sm text-ink outline-none focus:border-accent"
                value={selectedActor}
                onChange={(event) => setActor(role, event.target.value)}
              >
                {actorOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </aside>

        <main className="flex-1 px-4 py-5 md:px-6 lg:px-10 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
