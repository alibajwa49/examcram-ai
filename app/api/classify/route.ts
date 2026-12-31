import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { DEMO_MODE, mockClassification } from "@/lib/mock-data";
import { userFacingResponse } from "@/lib/errors";
import { requireOwnSession, requireSessionText } from "@/lib/session-access";

const classifySchema = z.object({
  sessionId: z.string(),
  text: z.string().min(10),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, text } = classifySchema.parse(body);

    if (DEMO_MODE) {
      await new Promise((r) => setTimeout(r, 800));
      return NextResponse.json({
        success: true,
        data: mockClassification,
        sample: true,
      });
    }

    const { session } = await requireOwnSession(sessionId);
    requireSessionText(session, text);

    const { classifyContent } = await import("@/lib/ai/pipeline");
    const { updateSessionStatus } = await import("@/lib/db/queries");

    await updateSessionStatus(sessionId, "classifying");
    const classification = await classifyContent(text);
    await updateSessionStatus(sessionId, "classifying", classification.discipline, classification.category);

    return NextResponse.json({ success: true, data: classification });
  } catch (error) {
    const response = userFacingResponse(error);
    if (response) return response;
    console.error("Classification error:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: error.errors[0].message } },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: { code: "CLASSIFY_FAILED", message: "Classification failed" } },
      { status: 500 }
    );
  }
}
