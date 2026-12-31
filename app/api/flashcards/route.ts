import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { sm2 } from "@/lib/spaced-repetition";
import { DEMO_MODE } from "@/lib/mock-data";
import { userFacingResponse } from "@/lib/errors";
import { requireOwnSession } from "@/lib/session-access";

const createSchema = z.object({
  sessionId: z.string(),
  cards: z.array(z.object({ front: z.string(), back: z.string() })),
});

const reviewSchema = z.object({
  cardId: z.string(),
  quality: z.number().int().min(0).max(5),
});

export async function GET() {
  try {
    if (DEMO_MODE) return NextResponse.json({ success: true, data: [] });
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: true, data: [] });

    const { getUserByClerkId, getDueFlashcards } = await import("@/lib/db/queries");
    const user = await getUserByClerkId(userId);
    if (!user) return NextResponse.json({ success: true, data: [] });

    const due = await getDueFlashcards(user.id);
    return NextResponse.json({ success: true, data: due });
  } catch (err) {
    console.error("Flashcards GET error:", err);
    return NextResponse.json(
      { success: false, error: { code: "LOAD_FAILED", message: "Load failed" } },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, cards } = createSchema.parse(body);
    if (DEMO_MODE) return NextResponse.json({ success: true, data: { created: cards.length } });

    const { user } = await requireOwnSession(sessionId);
    const { createFlashcards } = await import("@/lib/db/queries");
    await createFlashcards(user.id, sessionId, cards);
    return NextResponse.json({ success: true, data: { created: cards.length } });
  } catch (err) {
    const response = userFacingResponse(err);
    if (response) return response;
    console.error("Flashcards create error:", err);
    return NextResponse.json(
      { success: false, error: { code: "CREATE_FAILED", message: "Create failed" } },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { cardId, quality } = reviewSchema.parse(body);
    if (DEMO_MODE) return NextResponse.json({ success: true });

    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { success: false, error: { code: "AUTH_REQUIRED", message: "Login required" } },
        { status: 401 }
      );
    }

    const { getUserByClerkId, getFlashcardById, updateFlashcardReview } = await import(
      "@/lib/db/queries"
    );
    const [user, card] = await Promise.all([getUserByClerkId(userId), getFlashcardById(cardId)]);
    // Same answer for "not yours" and "doesn't exist", so IDs can't be probed.
    if (!user || !card || card.user_id !== user.id) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Card not found" } },
        { status: 404 }
      );
    }
    const result = sm2(card, quality as 0 | 1 | 2 | 3 | 4 | 5);
    await updateFlashcardReview(cardId, result);
    return NextResponse.json({ success: true, data: result });
  } catch (err) {
    console.error("Flashcards review error:", err);
    return NextResponse.json(
      { success: false, error: { code: "REVIEW_FAILED", message: "Review failed" } },
      { status: 500 }
    );
  }
}
