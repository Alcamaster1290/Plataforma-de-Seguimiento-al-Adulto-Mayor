import { NextResponse } from "next/server";
import { submitPatientStatusRecord } from "@/lib/server/operations";
import { badRequest, handleRouteError } from "@/lib/server/errors";
import { submitPatientStatusSchema } from "@/lib/server/validation/app-mutations";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    let payload: unknown;

    try {
      payload = await request.json();
    } catch {
      throw badRequest("El body JSON del autorreporte es invalido.");
    }

    const input = submitPatientStatusSchema.parse(payload);
    const result = await submitPatientStatusRecord(input);

    return NextResponse.json({ ok: true, result });
  } catch (error) {
    return handleRouteError(error);
  }
}
