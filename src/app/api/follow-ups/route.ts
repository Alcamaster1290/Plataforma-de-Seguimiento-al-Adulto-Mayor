import { NextResponse } from "next/server";
import { createFollowUpRecord } from "@/lib/server/operations";
import { badRequest, handleRouteError } from "@/lib/server/errors";
import { createFollowUpSchema } from "@/lib/server/validation/app-mutations";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    let payload: unknown;

    try {
      payload = await request.json();
    } catch {
      throw badRequest("El body JSON de seguimiento es invalido.");
    }

    const input = createFollowUpSchema.parse(payload);
    const result = await createFollowUpRecord(input);

    return NextResponse.json({ ok: true, result });
  } catch (error) {
    return handleRouteError(error);
  }
}
