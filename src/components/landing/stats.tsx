import { STATS } from "./landing-data";

export function LandingStats() {
  return (
    <section className="border-y border-border/60 bg-primary-soft/50">
      <div className="mx-auto grid w-full max-w-[1400px] gap-6 px-4 py-10 sm:grid-cols-2 md:px-8 md:py-12 lg:grid-cols-4">
        {STATS.map((stat) => (
          <div key={stat.label} className="text-center lg:text-left">
            <p className="font-display text-4xl font-semibold text-primary-strong md:text-5xl">
              {stat.value}
            </p>
            <p className="mt-2 text-sm font-medium text-muted md:text-base">
              {stat.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
