import { NextResponse } from "next/server";
import { createAssessmentRecord } from "@/lib/server/operations";
import { badRequest, handleRouteError } from "@/lib/server/errors";
import { createAssessmentSchema } from "@/lib/server/validation/app-mutations";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    let payload: unknown;

    try {
      payload = await request.json();
    } catch {
      throw badRequest("El body JSON de valoracion es invalido.");
    }

    const input = createAssessmentSchema.parse(payload);
    const result = await createAssessmentRecord(input);

    return NextResponse.json({ ok: true, result });
  } catch (error) {
    return handleRouteError(error);
  }
}
