import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { DEMO_MODE, mockNightBefore } from "@/lib/mock-data";
import { getUserPlan, getLimitsForPlan } from "@/lib/tiers";

const legacy = z.object({
  texts: z.array(z.string()),
  category: z.string(),
  subjectName: z.string().optional(),
});

const modern = z.object({
  subjectId: z.string().nullable().optional(),
  sessionIds: z.array(z.string()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (DEMO_MODE) {
      await new Promise((r) => setTimeout(r, 2000));
      return NextResponse.json({ success: true, data: mockNightBefore, sample: true, cached: false });
    }

    const { userId } = await auth();
    const plan = await getUserPlan(userId);
    const limits = getLimitsForPlan(plan);
    if (!limits.nightBeforeMode) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UPGRADE_REQUIRED",
            message: "Night Before Mode is available on Student and Pro",
          },
        },
        { status: 403 }
      );
    }

    const { generateNightBeforeOutput } = await import("@/lib/ai/pipeline");
    const { getCachedResult, cacheResult, getSession, getUserByClerkId } = await import("@/lib/db/queries");
    const { generateContentHash } = await import("@/lib/utils");
    type DisciplineCategory = import("@/types").DisciplineCategory;

    let combinedText: string;
    let category: DisciplineCategory = "other";

    const m = modern.safeParse(body);
    if (m.success && m.data.sessionIds?.length) {
      const sessions = await Promise.all(m.data.sessionIds.map((id) => getSession(id)));
      // Session IDs come from the browser, so only use this user's own lectures.
      const user = userId ? await getUserByClerkId(userId) : null;
      const validSessions = sessions.filter(
        (s): s is NonNullable<typeof s> =>
          Boolean(user && s && s.user_id === user.id && s.extracted_text)
      );
      if (validSessions.length === 0) {
        return NextResponse.json(
          { success: false, error: { code: "NO_SESSIONS", message: "No sessions with text" } },
          { status: 400 }
        );
      }
      combinedText = validSessions
        .map((s) => s.extracted_text)
        .join("\n\n---LECTURE BREAK---\n\n");
      const firstCategory = validSessions[0].discipline_category;
      if (firstCategory) category = firstCategory as DisciplineCategory;
    } else {
      const { texts, category: cat } = legacy.parse(body);
      combinedText = texts.join("\n\n---LECTURE BREAK---\n\n");
      category = cat as DisciplineCategory;
    }

    const contentHash = generateContentHash(combinedText + "-nightbefore");
    const cached = await getCachedResult(contentHash, "night_before");
    if (cached) {
      return NextResponse.json({ success: true, data: cached, cached: true });
    }

    const output = await generateNightBeforeOutput(combinedText, category);
    await cacheResult(contentHash, "night_before", output, "claude-sonnet");

    return NextResponse.json({ success: true, data: output, cached: false });
  } catch (error) {
    console.error("Night Before error:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: error.errors[0].message },
        },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: { code: "NIGHT_BEFORE_FAILED", message: "Night Before mode failed" },
      },
      { status: 500 }
    );
  }
}
