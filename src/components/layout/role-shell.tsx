"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useState } from "react";
import { buttonStyles, Select } from "@/components/ui/primitives";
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
    { href: "/patient/report", label: "Reporte rápido" },
  ],
};

const roleMeta: Record<
  ShellRole,
  { title: string; heading: string; caption: string; tint: string; surface: string }
> = {
  doctor: {
    title: "Médico",
    heading: "Panel",
    caption: "Pacientes y alertas.",
    tint: "text-primary-strong",
    surface: "bg-primary-soft",
  },
  caregiver: {
    title: "Cuidador",
    heading: "Rutina diaria",
    caption: "Tareas e incidencias.",
    tint: "text-primary-strong",
    surface: "bg-warm/50",
  },
  patient: {
    title: "Paciente",
    heading: "Mi cuidado",
    caption: "Indicaciones y reporte.",
    tint: "text-primary-strong",
    surface: "bg-accent-cta-soft/60",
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

function navLinkClass(active: boolean, mobileBottom = false) {
  if (mobileBottom) {
    return cn(
      "inline-flex min-h-12 flex-1 items-center justify-center rounded-2xl px-3 py-3 text-center text-sm font-semibold transition",
      active
        ? "bg-primary-strong text-white shadow-[0_18px_30px_-24px_rgba(8,145,178,0.85)]"
        : "text-muted hover:bg-white/90 hover:text-ink",
    );
  }

  return cn(
    "inline-flex min-h-12 w-full items-center rounded-2xl px-4 py-3 text-sm font-semibold transition",
    active
      ? "bg-primary-strong text-white shadow-[0_18px_30px_-24px_rgba(8,145,178,0.85)]"
      : "bg-white/74 text-ink ring-1 ring-border hover:bg-white hover:ring-border-strong",
  );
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
  const useBottomNav = role !== "doctor";
  const [headerExpanded, setHeaderExpanded] = useState(true);

  return (
    <div className="app-shell">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] flex-col lg:flex-row">
        <aside className="hidden border-r border-border bg-white/72 px-6 py-8 backdrop-blur lg:block lg:min-h-screen lg:w-[292px]">
          <div className="space-y-6">
            <div className="space-y-3">
              <Link
                href="/"
                className={cn(
                  buttonStyles({ tone: "secondary", size: "sm" }),
                  "min-h-0 justify-start px-4 py-2 text-xs uppercase tracking-[0.14em]",
                )}
              >
                Inicio público
              </Link>

              <div className={cn("rounded-[1.6rem] p-5", meta.surface)}>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                  {meta.title}
                </p>
                <h1 className="mt-3 font-display text-3xl leading-tight text-ink">
                  {meta.heading}
                </h1>
                <p className="mt-2 text-sm leading-6 text-muted">{meta.caption}</p>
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
                    className={navLinkClass(active)}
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
              <Select
                id={`actor-${role}`}
                value={selectedActor}
                onChange={(event) => setActor(role, event.target.value)}
              >
                {actorOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </aside>

        <div className="flex min-h-screen flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b border-border bg-white/78 backdrop-blur lg:hidden">
            <div className="px-4 py-3 md:px-6">
              {/* Top bar — always visible */}
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setHeaderExpanded((v) => !v)}
                  aria-expanded={headerExpanded}
                  className="flex min-w-0 items-center gap-2"
                >
                  <p className={cn("text-xs font-semibold uppercase tracking-[0.16em]", meta.tint)}>
                    {meta.title}
                  </p>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 16 16"
                    fill="currentColor"
                    className={cn(
                      "size-4 shrink-0 text-muted transition-transform duration-200",
                      headerExpanded ? "rotate-180" : "",
                    )}
                  >
                    <path
                      fillRule="evenodd"
                      d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
                <Link
                  href="/"
                  className={cn(
                    buttonStyles({ tone: "secondary", size: "sm" }),
                    "min-h-0 shrink-0 px-3 py-2 text-xs uppercase tracking-[0.14em]",
                  )}
                >
                  Inicio
                </Link>
              </div>

              {/* Expandable section */}
              {headerExpanded && (
                <div className="mt-3 space-y-3">
                  <div>
                    <h1 className="font-display text-3xl leading-tight text-ink">{meta.heading}</h1>
                    <p className="mt-1 text-sm text-muted">{meta.caption}</p>
                  </div>
                  <div className={cn("rounded-[1.35rem] p-3", meta.surface)}>
                    <label
                      htmlFor={`mobile-actor-${role}`}
                      className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-muted"
                    >
                      Perfil demo
                    </label>
                    <Select
                      id={`mobile-actor-${role}`}
                      value={selectedActor}
                      onChange={(event) => setActor(role, event.target.value)}
                    >
                      {actorOptions.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>
              )}

              {/* Doctor nav — always visible */}
              {role === "doctor" ? (
                <nav className="mt-3 flex gap-2 overflow-x-auto pb-1">
                  {navigation[role].map((item) => {
                    const active = pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(navLinkClass(active), "w-auto shrink-0 px-4")}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>
              ) : null}
            </div>
          </header>

          <main
            className={cn(
              "flex-1 px-4 py-5 md:px-6 lg:px-10 lg:py-8",
              useBottomNav ? "pb-28 lg:pb-8" : "",
            )}
          >
            {children}
          </main>
        </div>
      </div>

      {useBottomNav ? (
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-[520px] items-center gap-2">
            {navigation[role].map((item) => {
              const active = pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={navLinkClass(active, true)}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      ) : null}
    </div>
  );
}
