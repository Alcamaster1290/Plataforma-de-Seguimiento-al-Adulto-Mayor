import { getAnthropicClient } from "@/lib/ai/claude";
import { buildPatientContext, CHAT_SYSTEM_PROMPT, MODEL } from "@/lib/ai/prompts";
import { badRequest, handleRouteError } from "@/lib/server/errors";
import { chatRequestSchema } from "@/lib/server/validation/ai";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    let payload: unknown;

    try {
      payload = await request.json();
    } catch {
      throw badRequest("El body JSON del chat IA es invalido.");
    }

    const { message, messages, patientContext } = chatRequestSchema.parse(payload);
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
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
