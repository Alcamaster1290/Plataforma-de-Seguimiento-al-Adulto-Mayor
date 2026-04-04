"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { buttonStyles } from "@/components/ui/primitives";
import { useDemoData } from "@/lib/demo-state/store";
import { getRoleActorOptions } from "@/lib/selectors/queries";
import { cn } from "@/lib/utils/cn";

type ShellRole = "doctor" | "caregiver" | "patient";

const navigation: Record<ShellRole, Array<{ href: string; label: string }>> = {
  doctor: [
    { href: "/doctor/dashboard", label: "Dashboard" },
    { href: "/doctor/patients", label: "Pacientes" },
  ],
  caregiver: [
    { href: "/caregiver/dashboard", label: "Dashboard" },
    { href: "/caregiver/tasks", label: "Tareas" },
  ],
  patient: [
    { href: "/patient/home", label: "Inicio" },
    { href: "/patient/instructions", label: "Indicaciones" },
    { href: "/patient/report", label: "Reporte rapido" },
  ],
};

const roleMeta: Record<
  ShellRole,
  { title: string; heading: string; caption: string; tint: string; surface: string }
> = {
  doctor: {
    title: "Medico",
    heading: "Panel",
    caption: "Pacientes y alertas.",
    tint: "text-accent-strong",
    surface: "bg-accent-soft",
  },
  caregiver: {
    title: "Cuidador",
    heading: "Rutina diaria",
    caption: "Tareas e incidencias.",
    tint: "text-success",
    surface: "bg-success-soft",
  },
  patient: {
    title: "Paciente",
    heading: "Mi cuidado",
    caption: "Indicaciones y reporte.",
    tint: "text-warning",
    surface: "bg-warning-soft",
  },
};

function currentActorId(
  role: ShellRole,
  session: ReturnType<typeof useDemoData>["session"],
) {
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
        <aside className="border-b border-border bg-white/60 px-4 py-4 backdrop-blur lg:min-h-screen lg:w-[292px] lg:border-r lg:border-b-0 lg:px-6 lg:py-8">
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

              <div className={cn("rounded-xl p-4", meta.surface)}>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                  {meta.title}
                </p>
                <h1 className="mt-3 font-display text-3xl leading-tight text-ink">
                  {meta.heading}
                </h1>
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
                      "inline-flex min-h-12 w-full items-center rounded-xl px-4 py-3 text-sm font-semibold transition",
                      active
                        ? "bg-ink text-white"
                        : "bg-white/72 text-ink ring-1 ring-border hover:bg-white hover:ring-border-strong",
                    )}
                  >
                    {item.label}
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
