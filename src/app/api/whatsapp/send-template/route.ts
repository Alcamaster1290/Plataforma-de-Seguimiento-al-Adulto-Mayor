import { NextResponse } from "next/server";
import { badRequest, handleRouteError } from "@/lib/server/errors";
import {
  assertInternalApiAuthorization,
  sendWhatsappTemplateMessage,
} from "@/lib/server/whatsapp";
import { sendWhatsappTemplateSchema } from "@/lib/server/validation/whatsapp";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertInternalApiAuthorization(request);

    let payload: unknown;

    try {
      payload = await request.json();
    } catch {
      throw badRequest("El body JSON del envio de WhatsApp es invalido.");
    }

    const input = sendWhatsappTemplateSchema.parse(payload);
    const result = await sendWhatsappTemplateMessage(input);

    return NextResponse.json({ ok: true, result });
  } catch (error) {
    return handleRouteError(error);
  }
}
