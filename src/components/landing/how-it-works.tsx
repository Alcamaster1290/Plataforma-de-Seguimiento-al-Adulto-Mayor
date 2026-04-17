import { SectionHeader } from "@/components/ui/primitives";
import { STEPS } from "./landing-data";

export function LandingHowItWorks() {
  return (
    <section id="como-funciona" className="scroll-mt-20 bg-warm/30">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-16 md:px-8 md:py-24">
        <SectionHeader
          align="center"
          eyebrow="Cómo funciona"
          title="Tres pasos, un solo equipo a cargo"
          description="Desde la primera visita hasta el seguimiento continuo, todo queda documentado y disponible para la familia."
        />

        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((step) => (
            <li
              key={step.number}
              className="surface-shadow flex h-full flex-col gap-4 rounded-[1.65rem] border border-border/80 bg-white/92 p-7"
            >
              <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary text-lg font-semibold text-white">
                {step.number}
              </span>
              <h3 className="font-display text-xl font-semibold text-ink">
                {step.title}
              </h3>
              <p className="text-sm leading-6 text-muted">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
