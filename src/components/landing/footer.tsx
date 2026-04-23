import Link from "next/link";
import { FOOTER_LINKS, LANDING_CONTACT } from "./landing-data";
import { HeartPulseIcon, PhoneIcon } from "./icons";

export function LandingFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border/70 bg-ink text-white/85">
      <div className="mx-auto grid w-full max-w-[1400px] gap-12 px-4 py-14 md:grid-cols-[1.3fr_1fr_1fr_1fr] md:px-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary text-white">
              <HeartPulseIcon className="size-5" />
            </span>
            <span className="font-display text-base leading-tight text-white">
              Plataforma Peruana
              <span className="block text-xs font-medium text-white/60">
                Seguimiento al Adulto Mayor
              </span>
            </span>
          </div>
          <p className="max-w-sm text-sm leading-6 text-white/70">
            Atención domiciliaria integral con equipo médico, enfermería y cuidadores entrenados. Plataforma clínica para la familia.
          </p>
          <a
            href={`tel:${LANDING_CONTACT.phoneTel}`}
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            <PhoneIcon className="size-4" />
            {LANDING_CONTACT.phoneDisplay}
          </a>
        </div>

        {FOOTER_LINKS.map((group) => (
          <div key={group.title} className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/60">
              {group.title}
            </p>
            <ul className="space-y-2">
              {group.links.map((link) => {
                const isExternal = /^https?:\/\//i.test(link.href);
                const className =
                  "text-sm text-white/80 transition hover:text-white";
                return (
                  <li key={link.label}>
                    {isExternal ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={className}
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link href={link.href} className={className}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/60">
            Contacto
          </p>
          <ul className="space-y-2 text-sm text-white/80">
            <li>{LANDING_CONTACT.email}</li>
            <li>{LANDING_CONTACT.address}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5">
        <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-2 px-4 text-xs text-white/60 md:flex-row md:items-center md:justify-between md:px-8">
          <span>© {year} Plataforma Peruana de Seguimiento al Adulto Mayor.</span>
          <span>Hecho en Lima, Perú · Placeholder legal · Términos y privacidad.</span>
        </div>
      </div>
    </footer>
  );
}
