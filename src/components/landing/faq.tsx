import { SectionHeader } from "@/components/ui/primitives";
import { FAQS } from "./landing-data";

export function LandingFaq() {
  return (
    <section id="preguntas" className="scroll-mt-20 bg-warm/25">
      <div className="mx-auto grid w-full max-w-[1400px] gap-12 px-4 py-16 md:grid-cols-[0.8fr_1.2fr] md:px-8 md:py-24">
        <SectionHeader
          eyebrow="Preguntas frecuentes"
          title="Lo que toda familia quiere saber antes de empezar"
          description="Si tu pregunta no está aquí, escríbenos por WhatsApp y respondemos el mismo día."
        />

        <div className="space-y-3">
          {FAQS.map((item) => (
            <details
              key={item.question}
              className="group surface-shadow rounded-2xl border border-border/80 bg-white/94 px-5 py-4 transition open:border-primary/50"
            >
              <summary className="flex cursor-pointer items-center justify-between gap-4 text-sm font-semibold text-ink">
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className="inline-flex size-8 items-center justify-center rounded-full border border-border bg-white text-primary-strong transition group-open:rotate-45 group-open:bg-primary group-open:text-white"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              </summary>
              <p className="mt-3 text-sm leading-6 text-muted">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
