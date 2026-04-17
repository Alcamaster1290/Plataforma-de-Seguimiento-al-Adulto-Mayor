import { NextResponse } from "next/server";
import { handleRouteError } from "@/lib/server/errors";
import {
  assertInternalApiAuthorization,
  getWhatsappTemplateStatus,
} from "@/lib/server/whatsapp";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    assertInternalApiAuthorization(request);

    const status = await getWhatsappTemplateStatus("post_follow_up");

    return NextResponse.json({
      ok: true,
      status,
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
