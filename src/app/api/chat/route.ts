import { getAnthropicClient } from "@/lib/ai/claude";
import { buildPatientContext, CHAT_SYSTEM_PROMPT, MODEL } from "@/lib/ai/prompts";
import type { PatientProfileView } from "@/lib/selectors/queries";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const { message, messages, patientContext } = (await request.json()) as {
      message: string;
      messages: Array<{ role: "user" | "assistant"; content: string }>;
      patientContext: PatientProfileView;
    };

    const systemPrompt = `${CHAT_SYSTEM_PROMPT}\n\nCONTEXTO DEL PACIENTE:\n${buildPatientContext(patientContext)}`;

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const messageStream = getAnthropicClient().messages.stream({
            model: MODEL,
            max_tokens: 1024,
            system: systemPrompt,
            messages: [...messages, { role: "user", content: message }],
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
