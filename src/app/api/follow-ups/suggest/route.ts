import { NextResponse } from "next/server";
import { getAnthropicClient } from "@/lib/ai/claude";
import { buildPatientContext, FOLLOW_UP_SYSTEM_PROMPT, MODEL } from "@/lib/ai/prompts";
import type { PatientProfileView } from "@/lib/selectors/queries";

export async function POST(request: Request) {
  try {
    const { form, patientContext } = (await request.json()) as {
      form: { changesSinceLast: string; newSymptoms: string; adherence: string };
      patientContext: PatientProfileView;
    };

    const userMessage = `CONTEXTO DEL PACIENTE:
${buildPatientContext(patientContext)}

DATOS DE LA NOTA DE EVOLUCIÓN:
Cambios desde último control: ${form.changesSinceLast || "(no especificado)"}
Síntomas nuevos: ${form.newSymptoms || "(ninguno reportado)"}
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

    const parsed = JSON.parse(text);
    return NextResponse.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error desconocido";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
