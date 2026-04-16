import { NextResponse } from "next/server";
import { resolveTaskRecord } from "@/lib/server/operations";
import { badRequest, handleRouteError } from "@/lib/server/errors";
import { resolveTaskSchema } from "@/lib/server/validation/app-mutations";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    let payload: unknown;

    try {
      payload = await request.json();
    } catch {
      throw badRequest("El body JSON del cierre de tarea es invalido.");
    }

    const input = resolveTaskSchema.parse(payload);
    const result = await resolveTaskRecord(input);

    return NextResponse.json({ ok: true, result });
  } catch (error) {
    return handleRouteError(error);
  }
}
