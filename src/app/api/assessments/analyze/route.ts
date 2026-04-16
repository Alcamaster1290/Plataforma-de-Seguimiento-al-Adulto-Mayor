import { NextResponse } from "next/server";
import { getAnthropicClient } from "@/lib/ai/claude";
import { buildPatientContext, ASSESSMENT_SYSTEM_PROMPT, MODEL } from "@/lib/ai/prompts";
import { badRequest, handleRouteError, internalError } from "@/lib/server/errors";
import { assessmentAiRequestSchema } from "@/lib/server/validation/ai";

function parseModelJson(text: string) {
  const normalized = text.replace(/^```json\s*|\s*```$/g, "").trim();

  try {
    return JSON.parse(normalized || "{}") as unknown;
  } catch {
    throw internalError("La respuesta del modelo no devolvio un JSON valido.");
  }
}

export async function POST(request: Request) {
  try {
    let payload: unknown;

    try {
      payload = await request.json();
    } catch {
      throw badRequest("El body JSON de sugerencia de valoracion es invalido.");
    }

    const { form, patientContext } = assessmentAiRequestSchema.parse(payload);

    const userMessage = `CONTEXTO DEL PACIENTE:
${buildPatientContext(patientContext)}

DATOS DE VALORACION ACTUALES:
Dependencia funcional: ${form.functionalDependency || "(no especificado)"}
Riesgo de caidas: ${form.fallRisk || "(no especificado)"}
Cognicion: ${form.cognition || "(no especificado)"}
Estado afectivo: ${form.affectiveState || "(no especificado)"}
Soporte social: ${form.socialSupport || "(no especificado)"}
Nutricion: ${form.nutrition || "(no especificado)"}
Sindromes geriatricos: ${form.geriatricSyndromes || "(no especificado)"}
Signos vitales: ${form.vitalSigns || "(no especificado)"}
Resumen clinico actual: ${form.summary || "(no especificado)"}

Genera las sugerencias JSON para riskLevel, dependencyLevel, controlFrequency y followUpPlan.`;

    const response = await getAnthropicClient().messages.create({
      model: MODEL,
      max_tokens: 512,
      system: ASSESSMENT_SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMessage }],
    });

    const text =
      response.content[0].type === "text" ? response.content[0].text : "{}";

    return NextResponse.json(parseModelJson(text));
  } catch (error) {
    return handleRouteError(error);
  }
}
