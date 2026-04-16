import { NextResponse } from "next/server";
import { getAnthropicClient } from "@/lib/ai/claude";
import { buildPatientContext, FOLLOW_UP_SYSTEM_PROMPT, MODEL } from "@/lib/ai/prompts";
import { badRequest, handleRouteError, internalError } from "@/lib/server/errors";
import { followUpAiRequestSchema } from "@/lib/server/validation/ai";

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
      throw badRequest("El body JSON de sugerencia de seguimiento es invalido.");
    }

    const { form, patientContext } = followUpAiRequestSchema.parse(payload);

    const userMessage = `CONTEXTO DEL PACIENTE:
${buildPatientContext(patientContext)}

DATOS DE LA NOTA DE EVOLUCION:
Cambios desde ultimo control: ${form.changesSinceLast || "(no especificado)"}
Sintomas nuevos: ${form.newSymptoms || "(ninguno reportado)"}
Adherencia al tratamiento: ${form.adherence || "(no especificada)"}

Genera las sugerencias JSON para observations y clinicalDecision.`;

    const response = await getAnthropicClient().messages.create({
      model: MODEL,
      max_tokens: 512,
      system: FOLLOW_UP_SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMessage }],
    });

    const text =
      response.content[0].type === "text" ? response.content[0].text : "{}";

    return NextResponse.json(parseModelJson(text));
  } catch (error) {
    return handleRouteError(error);
  }
}
