import type { PatientProfileView } from "@/lib/selectors/queries";

export const MODEL = "claude-sonnet-4-6";

export function buildPatientContext(profile: PatientProfileView): string {
  const meds = profile.medications
    .map((m) => `${m.name} ${m.dosage} (${m.schedule})`)
    .join(", ");
  const measurements = profile.measurements
    .map((m) => `${m.label}: ${m.value}${m.unit ? ` ${m.unit}` : ""}`)
    .join(", ");
  const alerts = profile.alerts
    .map((a) => `[${a.severity}] ${a.title}: ${a.description}`)
    .join("\n");

  return `PACIENTE: ${profile.patientName}, ${profile.age} años, ${profile.sex === "female" ? "Femenino" : "Masculino"}
DNI: ${profile.nationalId} | Distrito: ${profile.district}
Condiciones activas: ${profile.conditions.join(", ") || "Ninguna"}
Riesgo: ${profile.riskLevel} | Dependencia: ${profile.dependencyLevel}
Estado funcional: ${profile.functionalStatus}
Cognición: ${profile.cognitiveStatus}
Estado afectivo: ${profile.affectiveStatus}
Soporte social: ${profile.socialStatus}
Nutrición: ${profile.nutritionStatus}
Medicación activa: ${meds || "Ninguna"}
Últimas mediciones: ${measurements || "No disponibles"}
Plan vigente: ${profile.carePlanSummary}
Señales de alarma: ${profile.alarmSignals.join(", ") || "Ninguna"}
Estado basal: ${profile.baselineStatus}
Última valoración: ${profile.lastAssessmentSummary ?? "No disponible"}
Alertas activas: ${alerts || "Ninguna"}`.trim();
}

export const CHAT_SYSTEM_PROMPT = `Eres un asistente clínico especializado en geriatría integrado en una plataforma peruana de seguimiento longitudinal del adulto mayor. Apoyas a médicos geriatras en la toma de decisiones clínicas. Respondes siempre en español clínico formal. Eres conciso, preciso y basas tus respuestas en el contexto del paciente. No emites diagnósticos definitivos: apoyas con análisis, alertas y sugerencias basadas en el contexto clínico. El médico siempre toma la decisión final.`;

export const ASSESSMENT_SYSTEM_PROMPT = `Eres un asistente clínico geriátrico especializado. Analiza los datos de valoración del paciente y devuelve ÚNICAMENTE un JSON válido con las siguientes claves exactas:
{
  "riskLevel": "low" | "medium" | "high" | "critical",
  "dependencyLevel": "independent" | "partial" | "dependent",
  "controlFrequency": string,
  "followUpPlan": string
}
No incluyas texto fuera del JSON. Usa lenguaje clínico en español. El campo followUpPlan debe ser un párrafo de máximo 150 palabras.`;

export const FOLLOW_UP_SYSTEM_PROMPT = `Eres un asistente clínico geriátrico especializado. Con base en la nota de evolución, devuelve ÚNICAMENTE un JSON válido con:
{
  "observations": string,
  "clinicalDecision": string
}
No incluyas texto fuera del JSON. Usa lenguaje clínico formal en español. Cada campo debe tener máximo 120 palabras.`;

export const REPORT_SYSTEM_PROMPT = `Eres un asistente clínico geriátrico especializado. Genera un informe clínico narrativo completo para la historia clínica electrónica del paciente adulto mayor. El informe debe estar en español clínico formal, estructurado en secciones claras, y no exceder 600 palabras. Incluye: estado actual, antecedentes relevantes, valoración multidimensional (funcional, cognitiva, afectiva, social, nutricional), medicación activa, red de apoyo, alertas vigentes y recomendaciones de seguimiento.`;
