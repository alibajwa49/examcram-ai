import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { DEMO_MODE, mockPracticeQuestions } from "@/lib/mock-data";
import { getLimitsForPlan } from "@/lib/tiers";
import { userFacingResponse } from "@/lib/errors";
import { requireOwnSession, requireSessionText } from "@/lib/session-access";

const practiceSchema = z.object({
  sessionId: z.string(),
  promptSet: z.string(),
  text: z.string().min(10),
  count: z.number().min(1).max(15).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, promptSet, text, count } = practiceSchema.parse(body);

    if (DEMO_MODE) {
      await new Promise((r) => setTimeout(r, 1200));
      return NextResponse.json({
        success: true,
        data: mockPracticeQuestions,
        cached: false,
      });
    }

    const { user, session } = await requireOwnSession(sessionId);
    requireSessionText(session, text);
    const contentHash = session.content_hash;

    const plan = user.plan;
    const limits = getLimitsForPlan(plan);

    const requested = count ?? limits.practiceQuestions;
    const maxQuestions = Math.min(requested, limits.practiceQuestions);

    const { generatePracticeQuestions } = await import("@/lib/ai/pipeline");
    const { getCachedResult, cacheResult, mayStoreResults, storePracticeQuestions } = await import(
      "@/lib/db/queries"
    );

    const cacheKey = `practice_${maxQuestions}`;
    const cached = await getCachedResult(contentHash, cacheKey);
    if (cached) {
      return NextResponse.json({ success: true, data: cached, cached: true });
    }

    const questions = await generatePracticeQuestions(text, promptSet, maxQuestions);
    if (await mayStoreResults(sessionId)) {
      await cacheResult(contentHash, cacheKey, questions, "claude-sonnet");
      await storePracticeQuestions(sessionId, questions);
    }

    return NextResponse.json({ success: true, data: questions, cached: false, plan });
  } catch (error) {
    const response = userFacingResponse(error);
    if (response) return response;
    console.error("Practice generation error:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: error.errors[0].message } },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: { code: "PRACTICE_FAILED", message: "Practice question generation failed" },
      },
      { status: 500 }
    );
  }
}
