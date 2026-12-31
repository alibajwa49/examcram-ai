import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { toAnkiTsv } from "@/lib/spaced-repetition";
import { getLimitsForPlan, getUserPlan } from "@/lib/tiers";
import { DEMO_MODE } from "@/lib/mock-data";

export async function GET() {
  try {
    if (DEMO_MODE) {
      return new NextResponse("front\tback\nExample term\tExample definition", {
        headers: {
          "Content-Type": "text/tab-separated-values",
          "Content-Disposition": 'attachment; filename="examcram.tsv"',
        },
      });
    }

    const { userId } = await auth();
    const plan = await getUserPlan(userId);
    const limits = getLimitsForPlan(plan);
    if (!limits.ankiExport) {
      return NextResponse.json(
        { success: false, error: { code: "UPGRADE_REQUIRED", message: "Anki export is Student/Pro only" } },
        { status: 403 }
      );
    }
    if (!userId) {
      return NextResponse.json(
        { success: false, error: { code: "AUTH_REQUIRED", message: "Login required" } },
        { status: 401 }
      );
    }

    const { getUserByClerkId, getUserFlashcards } = await import("@/lib/db/queries");
    const user = await getUserByClerkId(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: "USER_NOT_FOUND", message: "User not found" } },
        { status: 404 }
      );
    }
    const cards = await getUserFlashcards(user.id);
    const tsv = toAnkiTsv(cards);

    return new NextResponse(tsv, {
      headers: {
        "Content-Type": "text/tab-separated-values",
        "Content-Disposition": 'attachment; filename="examcram-anki.tsv"',
      },
    });
  } catch (err) {
    console.error("Anki export failed:", err);
    return NextResponse.json(
      { success: false, error: { code: "EXPORT_FAILED", message: "Export failed" } },
      { status: 500 }
    );
  }
}
