import { NextResponse } from "next/server";
import { getAppState } from "@/lib/server/app-state";
import { handleRouteError } from "@/lib/server/errors";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getAppState();
    return NextResponse.json({ data });
  } catch (error) {
    return handleRouteError(error);
  }
}
