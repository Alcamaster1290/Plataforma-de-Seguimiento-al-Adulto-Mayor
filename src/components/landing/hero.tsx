import Link from "next/link";
import { buttonStyles } from "@/components/ui/primitives";
import { cn } from "@/lib/utils/cn";
import {
  ActivityIcon,
  HeartPulseIcon,
  ShieldCheckIcon,
  StethoscopeIcon,
  WhatsappIcon,
} from "./icons";
import { LANDING_CONTACT, whatsappLink } from "./landing-data";

export function LandingHero() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute right-[-10%] top-[-20%] size-[520px] rounded-full bg-primary-soft blur-3xl" />
        <div className="absolute left-[-10%] top-[30%] size-[420px] rounded-full bg-warm blur-3xl opacity-70" />
      </div>

      <div className="mx-auto grid w-full max-w-[1400px] gap-10 px-4 py-14 md:px-8 md:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-16">
        <div className="space-y-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-white/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary-strong">
            <span className="size-2 rounded-full bg-accent-cta" />
            Atención domiciliaria integral
          </span>

          <div className="space-y-5">
            <h1 className="text-balance font-display text-4xl font-semibold leading-[1.05] text-ink md:text-6xl">
              Cuidado médico para el adulto mayor, en la tranquilidad de su hogar.
            </h1>
            <p className="max-w-xl text-base leading-7 text-muted md:text-lg">
              Un equipo geriátrico que acompaña cada día: valoración, medicación, rehabilitación y seguimiento continuo, con la familia siempre informada.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonStyles({ tone: "whatsapp", size: "lg" }), "gap-3")}
            >
              <WhatsappIcon className="size-5" />
              Agendar valoración
            </a>
            <Link
              href="#servicios"
              className={cn(buttonStyles({ tone: "secondary", size: "lg" }))}
            >
              Ver servicios
            </Link>
          </div>

          <dl className="grid grid-cols-2 gap-4 pt-4 sm:grid-cols-3">
            {[
              { icon: <ShieldCheckIcon className="size-5" />, label: "Equipo certificado" },
              { icon: <ActivityIcon className="size-5" />, label: "Seguimiento 24/7" },
              { icon: <StethoscopeIcon className="size-5" />, label: "Médicos geriatras" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2.5">
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary-strong">
                  {item.icon}
                </span>
                <dt className="text-sm font-medium text-ink">{item.label}</dt>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="surface-shadow relative overflow-hidden rounded-[2rem] border border-border/70 bg-gradient-to-br from-primary-soft via-white to-warm/60 p-8 md:p-10">
            <div className="space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary-strong">
                <HeartPulseIcon className="size-4" />
                Panel clínico en vivo
              </span>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Presión arterial", value: "128/82", detail: "estable · 9:40 am" },
                  { label: "Glucemia", value: "104 mg/dL", detail: "ayunas" },
                  { label: "Saturación O₂", value: "97%", detail: "normal" },
                  { label: "Adherencia Rx", value: "100%", detail: "últimas 72 h" },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-border/70 bg-white/90 p-4"
                  >
                    <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-muted">
                      {metric.label}
                    </p>
                    <p className="mt-1.5 font-display text-xl font-semibold text-ink">
                      {metric.value}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">{metric.detail}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl border border-accent-cta/30 bg-accent-cta-soft/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-cta-strong">
                  Última nota de enfermería
                </p>
                <p className="mt-2 text-sm leading-6 text-ink">
                  Don Enrique descansó bien, toleró desayuno completo y realizó rutina de marcha asistida 10 min.
                </p>
                <p className="mt-2 text-xs text-muted">Enf. Carla M. · turno mañana</p>
              </div>
            </div>
          </div>

          <a
            href={`tel:${LANDING_CONTACT.phoneTel}`}
            className="surface-shadow absolute -bottom-5 -left-4 hidden items-center gap-3 rounded-2xl border border-border/70 bg-white px-4 py-3 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:border-primary/50 sm:inline-flex"
          >
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary text-white">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-5">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.37 1.9.72 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.35 1.85.59 2.81.72A2 2 0 0 1 22 16.92z" />
              </svg>
            </span>
            <span>
              <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                Atención 24/7
              </span>
              {LANDING_CONTACT.phoneDisplay}
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
