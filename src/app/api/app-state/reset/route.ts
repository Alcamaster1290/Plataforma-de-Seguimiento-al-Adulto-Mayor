import { NextResponse } from "next/server";
import { resetAppState } from "@/lib/server/app-state";
import { handleRouteError } from "@/lib/server/errors";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const data = await resetAppState();
    return NextResponse.json({ data });
  } catch (error) {
    return handleRouteError(error);
  }
}
