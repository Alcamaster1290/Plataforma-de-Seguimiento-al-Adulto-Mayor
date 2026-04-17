import { SectionHeader } from "@/components/ui/primitives";
import { StarIcon } from "./icons";
import { TESTIMONIALS } from "./landing-data";

function Rating({ value }: { value: number }) {
  return (
    <div
      aria-label={`Calificación ${value} de 5`}
      className="flex items-center gap-0.5 text-[oklch(0.82_0.16_85)]"
    >
      {Array.from({ length: 5 }).map((_, idx) => (
        <StarIcon key={idx} className={idx < value ? "size-4" : "size-4 opacity-30"} />
      ))}
    </div>
  );
}

function Avatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <span
      aria-hidden="true"
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-strong text-sm font-semibold text-white"
    >
      {initials}
    </span>
  );
}

export function LandingTestimonials() {
  return (
    <section id="testimonios" className="scroll-mt-20">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-16 md:px-8 md:py-24">
        <SectionHeader
          align="center"
          eyebrow="Testimonios"
          title="Familias que ya confían en el seguimiento"
          description="Historias reales de familias peruanas que eligieron cuidado domiciliario con acompañamiento clínico."
        />

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((testimonial) => (
            <figure
              key={testimonial.name}
              className="surface-shadow flex h-full flex-col gap-4 rounded-[1.65rem] border border-border/80 bg-white/92 p-6"
            >
              <Rating value={testimonial.rating} />
              <blockquote className="text-sm leading-6 text-ink">
                “{testimonial.quote}”
              </blockquote>
              <figcaption className="mt-auto flex items-center gap-3 pt-2">
                <Avatar name={testimonial.name} />
                <span>
                  <span className="block text-sm font-semibold text-ink">
                    {testimonial.name}
                  </span>
                  <span className="block text-xs text-muted">{testimonial.relation}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
