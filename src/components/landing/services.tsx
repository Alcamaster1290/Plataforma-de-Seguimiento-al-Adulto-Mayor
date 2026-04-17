import { SectionHeader, ServiceCard } from "@/components/ui/primitives";
import {
  ActivityIcon,
  BandageIcon,
  HandshakeIcon,
  HouseIcon,
  MonitorIcon,
  PillIcon,
  StethoscopeIcon,
  UtensilsIcon,
  ShieldCheckIcon,
} from "./icons";
import { SERVICES } from "./landing-data";
import type { ReactNode } from "react";

const ICONS: Record<string, ReactNode> = {
  valoracion: <StethoscopeIcon className="size-7" />,
  medicacion: <PillIcon className="size-7" />,
  rehabilitacion: <ActivityIcon className="size-7" />,
  acompanamiento: <HandshakeIcon className="size-7" />,
  confort: <HouseIcon className="size-7" />,
  curaciones: <BandageIcon className="size-7" />,
  nutricion: <UtensilsIcon className="size-7" />,
  "terapia-ocupacional": <ShieldCheckIcon className="size-7" />,
  telemonitoreo: <MonitorIcon className="size-7" />,
};

export function LandingServices() {
  return (
    <section id="servicios" className="scroll-mt-20">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-16 md:px-8 md:py-24">
        <SectionHeader
          align="center"
          eyebrow="Servicios"
          title="Cuidado domiciliario integral, con continuidad clínica"
          description="Cubrimos cada dimensión del cuidado del adulto mayor, articulados por un médico responsable y un equipo estable."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => (
            <ServiceCard
              key={service.key}
              icon={ICONS[service.key]}
              title={service.title}
              description={service.description}
              href="#contacto"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
