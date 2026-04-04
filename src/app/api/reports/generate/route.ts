import { getAnthropicClient } from "@/lib/ai/claude";
import { buildPatientContext, REPORT_SYSTEM_PROMPT, MODEL } from "@/lib/ai/prompts";
import type { PatientProfileView } from "@/lib/selectors/queries";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const { patientContext } = (await request.json()) as {
      patientContext: PatientProfileView;
    };

    const userMessage = `Genera el informe clínico narrativo completo para el siguiente paciente:\n\n${buildPatientContext(patientContext)}`;

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const messageStream = getAnthropicClient().messages.stream({
            model: MODEL,
            max_tokens: 1500,
            system: REPORT_SYSTEM_PROMPT,
            messages: [{ role: "user", content: userMessage }],
          });

          messageStream.on("text", (text: string) => {
            controller.enqueue(encoder.encode(text));
          });

          await messageStream.finalMessage();
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error desconocido";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
