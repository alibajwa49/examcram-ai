import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { DEMO_MODE } from "@/lib/mock-data";
import { userFacingResponse } from "@/lib/errors";
import { requireOwnSession, requireSessionText } from "@/lib/session-access";

const mindmapSchema = z.object({
  sessionId: z.string(),
  text: z.string().min(10),
});

const DEMO_MERMAID = `mindmap
  root((Exam topic))
    Core concepts
      Definitions
      Principles
    Application
      Examples
      Edge cases
    Common traps
      Misreads
      Signposts`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, text } = mindmapSchema.parse(body);

    if (DEMO_MODE) {
      return NextResponse.json({ success: true, data: { mermaid: DEMO_MERMAID } });
    }

    const { session } = await requireOwnSession(sessionId);
    requireSessionText(session, text);
    const contentHash = session.content_hash;

    const { generateMindMapMermaid } = await import("@/lib/ai/mindmap");
    const { getCachedResult, cacheResult, mayStoreResults } = await import("@/lib/db/queries");

    const cached = (await getCachedResult(contentHash, "mindmap")) as unknown;
    if (cached && typeof cached === "object" && "mermaid" in cached) {
      return NextResponse.json({ success: true, data: cached, cached: true });
    }

    const mermaid = await generateMindMapMermaid(text);
    const data = { mermaid };

    if (await mayStoreResults(sessionId)) {
      try {
        await cacheResult(contentHash, "mindmap", data as unknown as never, "claude-sonnet");
      } catch {
        // non-critical
      }
    }

    return NextResponse.json({ success: true, data, cached: false });
  } catch (error) {
    const response = userFacingResponse(error);
    if (response) return response;
    console.error("Mindmap error:", error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "MINDMAP_FAILED",
          message: error instanceof Error ? error.message : "Mind map generation failed",
        },
      },
      { status: 500 }
    );
  }
}
