import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { DEMO_MODE, mockBreakdown } from "@/lib/mock-data";
import { userFacingResponse } from "@/lib/errors";
import { requireOwnSession, requireSessionText } from "@/lib/session-access";

const processSchema = z.object({
  sessionId: z.string(),
  promptSet: z.string(),
  text: z.string().min(10),
  pages: z
    .array(
      z.object({
        pageNumber: z.number().int().positive(),
        content: z.string(),
        timestamp: z.string().optional(),
      })
    )
    .min(1),
  university: z.string().optional().nullable(),
  courseCode: z.string().optional().nullable(),
  contentKind: z.string().optional(),
  rubricWeights: z
    .array(z.object({ section: z.string(), marks: z.number() }))
    .optional()
    .nullable(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      sessionId,
      promptSet,
      text,
      pages,
      university,
      courseCode,
      contentKind,
      rubricWeights,
    } = processSchema.parse(body);

    if (DEMO_MODE) {
      await new Promise((r) => setTimeout(r, 1500));
      return NextResponse.json({
        success: true,
        data: mockBreakdown,
        sample: true,
        cached: false,
      });
    }

    const { session } = await requireOwnSession(sessionId);
    requireSessionText(session, text);
    const contentHash = session.content_hash;

    const { processContentFull } = await import("@/lib/ai/pipeline");
    const { getCachedResult, cacheResult, mayStoreResults, updateSessionStatus } = await import(
      "@/lib/db/queries"
    );

    await updateSessionStatus(sessionId, "processing");

    const cached = await getCachedResult(contentHash, "exam_breakdown");
    if (cached) {
      await updateSessionStatus(sessionId, "completed");
      return NextResponse.json({ success: true, data: cached, cached: true });
    }

    const breakdown = await processContentFull(text, pages, promptSet, {
      university: university || undefined,
      courseCode: courseCode || undefined,
      contentKind,
      rubricWeights: rubricWeights || undefined,
    });
    if (await mayStoreResults(sessionId)) {
      await cacheResult(contentHash, "exam_breakdown", breakdown, "claude-sonnet");
    }
    await updateSessionStatus(sessionId, "completed");

    return NextResponse.json({ success: true, data: breakdown, cached: false });
  } catch (error) {
    const response = userFacingResponse(error);
    if (response) return response;
    console.error("Process error:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: error.errors[0].message } },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: { code: "PROCESS_FAILED", message: "Processing failed" } },
      { status: 500 }
    );
  }
}
