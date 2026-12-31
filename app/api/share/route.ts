import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { DEMO_MODE } from "@/lib/mock-data";
import { getLimitsForPlan } from "@/lib/tiers";
import { userFacingResponse } from "@/lib/errors";
import { requireOwnSession } from "@/lib/session-access";

const schema = z.object({ sessionId: z.string() });

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId } = schema.parse(body);
    const own = DEMO_MODE ? null : await requireOwnSession(sessionId);

    const limits = getLimitsForPlan(own?.user.plan);
    if (!limits.shareableLinks) {
      return NextResponse.json(
        { success: false, error: { code: "UPGRADE_REQUIRED", message: "Shareable links are Student/Pro only" } },
        { status: 403 }
      );
    }

    if (!own) {
      return NextResponse.json({
        success: true,
        data: {
          slug: sessionId.slice(0, 8),
          url: `${request.nextUrl.origin}/s/${sessionId.slice(0, 8)}`,
        },
      });
    }

    const { createSharedLink } = await import("@/lib/db/queries");
    if (own.session.burner_mode) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_SHAREABLE", message: "Burner sessions can't be shared, because nothing is saved" } },
        { status: 400 }
      );
    }

    const slug = Math.random().toString(36).slice(2, 10);
    await createSharedLink({
      slug,
      session_id: sessionId,
      created_by: own.user.clerk_id,
    });

    return NextResponse.json({
      success: true,
      data: {
        slug,
        url: `${request.nextUrl.origin}/s/${slug}`,
      },
    });
  } catch (err) {
    const response = userFacingResponse(err);
    if (response) return response;
    console.error("Share error:", err);
    return NextResponse.json(
      { success: false, error: { code: "SHARE_FAILED", message: "Share failed" } },
      { status: 500 }
    );
  }
}
