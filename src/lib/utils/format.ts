import { DEMO_NOW } from "@/lib/data/reference";

const dateFormatter = new Intl.DateTimeFormat("es-PE", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("es-PE", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDate(value?: string | null) {
  if (!value) return "Sin fecha";
  return dateFormatter.format(new Date(value));
}

export function formatDateTime(value?: string | null) {
  if (!value) return "Sin fecha";
  return dateTimeFormatter.format(new Date(value));
}

export function calculateAge(birthDate: string) {
  const birth = new Date(birthDate);
  const today = new Date(DEMO_NOW);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDelta = today.getMonth() - birth.getMonth();

  if (
    monthDelta < 0 ||
    (monthDelta === 0 && today.getDate() < birth.getDate())
  ) {
    age -= 1;
  }

  return age;
}

export function isOverdue(targetDate?: string | null) {
  if (!targetDate) return false;
  return new Date(targetDate).getTime() < new Date(DEMO_NOW).getTime();
}

export function relativeLabel(targetDate?: string | null) {
  if (!targetDate) return "Sin programacion";

  const today = new Date(DEMO_NOW);
  const target = new Date(targetDate);
  const dayMs = 24 * 60 * 60 * 1000;
  const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const startTarget = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate(),
  );
  const delta = Math.round((startTarget.getTime() - startToday.getTime()) / dayMs);

  if (delta === 0) return "Hoy";
  if (delta === 1) return "Manana";
  if (delta === -1) return "Ayer";
  if (delta < 0) return `${Math.abs(delta)} dias de retraso`;

  return `En ${delta} dias`;
}

export function formatPhone(phone: string) {
  return phone.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3");
}
