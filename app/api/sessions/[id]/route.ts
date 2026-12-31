import { NextRequest, NextResponse } from "next/server";
import { DEMO_MODE } from "@/lib/mock-data";
import { getSignedInClerkId } from "@/lib/auth";

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (DEMO_MODE) return NextResponse.json({ success: true });

    const clerkId = await getSignedInClerkId();
    if (!clerkId) {
      return NextResponse.json(
        { success: false, error: { code: "SIGN_IN_REQUIRED", message: "Sign in first." } },
        { status: 401 }
      );
    }

    const { getUserByClerkId, deleteOwnSession } = await import("@/lib/db/queries");
    const user = await getUserByClerkId(clerkId);
    const deleted = user ? await deleteOwnSession(id, user.id) : false;
    if (!deleted) {
      // Same answer for "not yours" and "doesn't exist", so IDs can't be probed.
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Session not found" } },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Session delete error:", err);
    return NextResponse.json(
      { success: false, error: { code: "DELETE_FAILED", message: "Delete failed" } },
      { status: 500 }
    );
  }
}
