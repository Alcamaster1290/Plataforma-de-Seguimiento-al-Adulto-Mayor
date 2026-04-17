import { buttonStyles } from "@/components/ui/primitives";
import { cn } from "@/lib/utils/cn";
import { PhoneIcon, WhatsappIcon } from "./icons";
import { LANDING_CONTACT, whatsappLink } from "./landing-data";

export function LandingCtaFinal() {
  return (
    <section id="contacto" className="scroll-mt-20">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-16 md:px-8 md:py-20">
        <div className="surface-shadow relative overflow-hidden rounded-[2rem] border border-border/70 bg-gradient-to-br from-primary via-primary-strong to-[oklch(0.32_0.06_215)] p-8 text-white md:p-14">
          <div className="pointer-events-none absolute inset-0 opacity-25">
            <div className="absolute right-[-10%] top-[-20%] size-[420px] rounded-full bg-white blur-3xl" />
            <div className="absolute bottom-[-20%] left-[10%] size-[320px] rounded-full bg-accent-cta blur-3xl" />
          </div>

          <div className="relative grid gap-8 md:grid-cols-[1.2fr_0.8fr] md:items-center">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em]">
                Atención 24/7
              </span>
              <h2 className="text-balance font-display text-3xl font-semibold leading-tight md:text-4xl">
                ¿Necesita cuidado domiciliario hoy?
              </h2>
              <p className="max-w-xl text-base leading-7 text-white/85">
                Agende una valoración inicial sin costo. Un coordinador le contactará en menos de 24 horas para diseñar el plan de cuidado adecuado.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonStyles({ tone: "whatsapp", size: "lg", fullWidth: true }), "gap-3")}
              >
                <WhatsappIcon className="size-5" />
                Escribir por WhatsApp
              </a>
              <a
                href={`tel:${LANDING_CONTACT.phoneTel}`}
                className={cn(
                  "inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white transition hover:bg-white/20",
                )}
              >
                <PhoneIcon className="size-5" />
                Llamar {LANDING_CONTACT.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
