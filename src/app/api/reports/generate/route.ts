import { getAnthropicClient } from "@/lib/ai/claude";
import { toAnthropicAppError } from "@/lib/ai/anthropic-errors";
import { buildPatientContext, REPORT_SYSTEM_PROMPT, MODEL } from "@/lib/ai/prompts";
import { badRequest, handleRouteError } from "@/lib/server/errors";
import { reportAiRequestSchema } from "@/lib/server/validation/ai";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    let payload: unknown;

    try {
      payload = await request.json();
    } catch {
      throw badRequest("El body JSON del informe IA es invalido.");
    }

    const { patientContext } = reportAiRequestSchema.parse(payload);
    const userMessage = `Genera el informe clinico narrativo completo para el siguiente paciente:\n\n${buildPatientContext(patientContext)}`;

    const response = await getAnthropicClient().messages.create({
      model: MODEL,
      max_tokens: 1500,
      system: REPORT_SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMessage }],
    });

    const text = response.content
      .filter((item) => item.type === "text")
      .map((item) => item.text)
      .join("\n")
      .trim();

    return Response.json({
      text,
    });
  } catch (error) {
    const anthropicError = toAnthropicAppError(error);

    if (anthropicError) {
      return handleRouteError(anthropicError);
    }

    return handleRouteError(error);
  }
}
