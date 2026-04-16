import { NextResponse } from "next/server";
import { reportIncidentRecord } from "@/lib/server/operations";
import { badRequest, handleRouteError } from "@/lib/server/errors";
import { reportIncidentSchema } from "@/lib/server/validation/app-mutations";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    let payload: unknown;

    try {
      payload = await request.json();
    } catch {
      throw badRequest("El body JSON de incidencia es invalido.");
    }

    const input = reportIncidentSchema.parse(payload);
    const result = await reportIncidentRecord(input);

    return NextResponse.json({ ok: true, result });
  } catch (error) {
    return handleRouteError(error);
  }
}
