import type { ReactNode } from "react";

export const LANDING_CONTACT = {
  phoneDisplay: "+51 900 000 000",
  phoneTel: "+51900000000",
  whatsappNumber: "51900000000",
  whatsappText:
    "Hola, quiero información sobre el servicio de atención domiciliaria para el adulto mayor.",
  email: "contacto@seguimientoadultomayor.pe",
  address: "Lima, Perú",
};

export function whatsappLink(
  number = LANDING_CONTACT.whatsappNumber,
  text = LANDING_CONTACT.whatsappText,
) {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/**
 * URL del demo. En el build est\u00e1tico para GitHub Pages se define
 * NEXT_PUBLIC_DEMO_URL hacia el deploy de Vercel. En desarrollo y en
 * Vercel (donde el demo vive en el mismo host) cae a la ruta interna
 * `/acceso`.
 */
export const DEMO_URL = process.env.NEXT_PUBLIC_DEMO_URL ?? "/acceso";
export const DEMO_IS_EXTERNAL = /^https?:\/\//i.test(DEMO_URL);

export type ServiceItem = {
  key: string;
  title: string;
  description: string;
};

export const SERVICES: ServiceItem[] = [
  {
    key: "valoracion",
    title: "Valoración geriátrica integral",
    description:
      "Evaluación clínica, funcional y social en el hogar para diseñar un plan de cuidado personalizado.",
  },
  {
    key: "medicacion",
    title: "Control de medicación",
    description:
      "Supervisión de dosis, horarios y reacciones, con recordatorios y registro trazable para la familia.",
  },
  {
    key: "rehabilitacion",
    title: "Rehabilitación domiciliaria",
    description:
      "Terapia física y movilización pasiva guiada por especialistas, sin salir de casa.",
  },
  {
    key: "acompanamiento",
    title: "Acompañamiento continuo",
    description:
      "Cuidadores entrenados por turnos de 8, 12 o 24 horas, con bitácora diaria compartida.",
  },
  {
    key: "confort",
    title: "Aseo y confort",
    description:
      "Higiene corporal asistida, cambio de pañal y cuidado de la piel con protocolos seguros.",
  },
  {
    key: "curaciones",
    title: "Curaciones y heridas",
    description:
      "Manejo de úlceras por presión y heridas crónicas con técnica aséptica y seguimiento fotográfico.",
  },
  {
    key: "nutricion",
    title: "Nutrición asistida",
    description:
      "Plan alimentario, apoyo en la ingesta y manejo seguro de sondas enterales cuando se requiera.",
  },
  {
    key: "terapia-ocupacional",
    title: "Terapia ocupacional",
    description:
      "Actividades significativas para preservar autonomía, memoria y vínculo afectivo.",
  },
  {
    key: "telemonitoreo",
    title: "Telemonitoreo 24/7",
    description:
      "Panel clínico con alertas tempranas, signos vitales y comunicación directa con el médico tratante.",
  },
];

export type Step = {
  number: string;
  title: string;
  description: string;
};

export const STEPS: Step[] = [
  {
    number: "01",
    title: "Valoración inicial",
    description:
      "Un equipo geriátrico visita el hogar, evalúa necesidades y propone un plan de cuidado claro.",
  },
  {
    number: "02",
    title: "Plan personalizado",
    description:
      "Definimos turnos, profesionales, metas clínicas y rutas de comunicación con la familia.",
  },
  {
    number: "03",
    title: "Seguimiento continuo",
    description:
      "Registro diario, alertas tempranas y revisión médica periódica para ajustar el plan.",
  },
];

export type Testimonial = {
  name: string;
  relation: string;
  quote: string;
  rating: number;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    name: "María Fernanda R.",
    relation: "Hija de paciente · Miraflores",
    quote:
      "Llegaron en 24 horas con una valoración muy clara. Mi madre recuperó rutinas y nosotros, tranquilidad.",
    rating: 5,
  },
  {
    name: "Jorge A.",
    relation: "Esposo · San Borja",
    quote:
      "El cuidador asignado es profesional y cercano. El panel nos mantiene informados sin necesidad de llamar.",
    rating: 5,
  },
  {
    name: "Lucía P.",
    relation: "Nieta · San Isidro",
    quote:
      "Nos acompañaron en el post-operatorio con terapia y curaciones. Respuesta rápida siempre.",
    rating: 5,
  },
];

export type Stat = {
  value: string;
  label: string;
};

export const STATS: Stat[] = [
  { value: "+3000", label: "pacientes atendidos" },
  { value: "+5", label: "años de experiencia clínica" },
  { value: "+30", label: "profesionales certificados" },
  { value: "24/7", label: "atención y respuesta" },
];

export type FaqItem = {
  question: string;
  answer: string;
};

export const FAQS: FaqItem[] = [
  {
    question: "¿Cómo inicia el servicio?",
    answer:
      "Coordinamos una valoración geriátrica inicial en el hogar. Al término, entregamos un plan de cuidado con costos y turnos propuestos.",
  },
  {
    question: "¿Qué profesionales participan?",
    answer:
      "Médicos geriatras, enfermeras, técnicos de enfermería, terapeutas físicos, ocupacionales y cuidadores entrenados, según el plan.",
  },
  {
    question: "¿Los turnos se pueden ajustar?",
    answer:
      "Sí. Trabajamos con turnos de 8, 12 y 24 horas. La rotación y continuidad se ajustan cada mes según la evolución.",
  },
  {
    question: "¿La familia recibe reportes?",
    answer:
      "Cada turno deja un reporte con mediciones, eventos y cumplimiento de medicación. La familia accede desde el panel web.",
  },
  {
    question: "¿Atienden en emergencias?",
    answer:
      "El equipo de enfermería responde por WhatsApp y teléfono todo el día. Para urgencias graves, coordinamos traslado asistido.",
  },
];

export type LinkGroup = {
  title: string;
  links: { label: string; href: string }[];
};

export const FOOTER_LINKS: LinkGroup[] = [
  {
    title: "Servicios",
    links: [
      { label: "Valoración geriátrica", href: "#servicios" },
      { label: "Control de medicación", href: "#servicios" },
      { label: "Rehabilitación", href: "#servicios" },
      { label: "Acompañamiento 24/7", href: "#servicios" },
    ],
  },
  {
    title: "Empresa",
    links: [
      { label: "Cómo funciona", href: "#como-funciona" },
      { label: "Testimonios", href: "#testimonios" },
      { label: "Preguntas frecuentes", href: "#preguntas" },
      { label: "Prueba el demo", href: DEMO_URL },
    ],
  },
];

export type NavItem = { label: string; href: string };

export const NAV_ITEMS: NavItem[] = [
  { label: "Servicios", href: "#servicios" },
  { label: "Cómo funciona", href: "#como-funciona" },
  { label: "Testimonios", href: "#testimonios" },
  { label: "Preguntas", href: "#preguntas" },
];

export type ServiceIconKey = ServiceItem["key"];

export type ServiceIconMap = Record<ServiceIconKey, ReactNode>;
