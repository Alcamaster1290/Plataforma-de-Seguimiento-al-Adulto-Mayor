import { NextResponse } from "next/server";
import { getAnthropicClient } from "@/lib/ai/claude";
import { buildPatientContext, ASSESSMENT_SYSTEM_PROMPT, MODEL } from "@/lib/ai/prompts";
import type { PatientProfileView } from "@/lib/selectors/queries";

export async function POST(request: Request) {
  try {
    const { form, patientContext } = (await request.json()) as {
      form: Record<string, string>;
      patientContext: PatientProfileView;
    };

    const userMessage = `CONTEXTO DEL PACIENTE:
${buildPatientContext(patientContext)}

DATOS DE VALORACIÓN ACTUALES:
Dependencia funcional: ${form.functionalDependency || "(no especificado)"}
Riesgo de caídas: ${form.fallRisk || "(no especificado)"}
Cognición: ${form.cognition || "(no especificado)"}
Estado afectivo: ${form.affectiveState || "(no especificado)"}
Soporte social: ${form.socialSupport || "(no especificado)"}
Nutrición: ${form.nutrition || "(no especificado)"}
Síndromes geriátricos: ${form.geriatricSyndromes || "(no especificado)"}
Signos vitales: ${form.vitalSigns || "(no especificado)"}
Resumen clínico actual: ${form.summary || "(no especificado)"}

Genera las sugerencias JSON para riskLevel, dependencyLevel, controlFrequency y followUpPlan.`;

    const response = await getAnthropicClient().messages.create({
      model: MODEL,
      max_tokens: 512,
      system: ASSESSMENT_SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMessage }],
    });

    const text =
      response.content[0].type === "text" ? response.content[0].text : "{}";

    const parsed = JSON.parse(text);
    return NextResponse.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error desconocido";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
