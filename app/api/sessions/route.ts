import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { DEMO_MODE } from "@/lib/mock-data";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const subjectId = request.nextUrl.searchParams.get("subject");

    if (DEMO_MODE) {
      return NextResponse.json({
        success: true,
        data: { sessions: [], subjectName: "Demo subject" },
      });
    }

    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: true, data: { sessions: [] } });
    }

    const { getUserByClerkId, getUserSessions, getSubject } = await import(
      "@/lib/db/queries"
    );
    const user = await getUserByClerkId(userId);
    if (!user) return NextResponse.json({ success: true, data: { sessions: [] } });

    const all = await getUserSessions(user.id);
    let sessions = all;
    let subjectName: string | undefined;

    if (subjectId) {
      const subject = await getSubject(subjectId);
      if (subject && subject.user_id === user.id) {
        subjectName = subject.name;
        sessions = all.filter((s) => subject.session_ids?.includes(s.id));
      }
    }

    return NextResponse.json({ success: true, data: { sessions, subjectName } });
  } catch (err) {
    console.error("Sessions GET error:", err);
    return NextResponse.json(
      { success: false, error: { code: "LOAD_FAILED", message: "Load failed" } },
      { status: 500 }
    );
  }
}
