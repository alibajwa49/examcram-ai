import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => {
  process.env.ANTHROPIC_API_KEY = "test-key";
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = "pk_test_configured";
  return { clerkId: null as string | null };
});

vi.mock("@clerk/nextjs/server", () => ({
  auth: async () => ({ userId: mocks.clerkId }),
  currentUser: vi.fn(),
}));
vi.mock("@/lib/db/supabase", () => import("./fake-supabase"));

import { PATCH } from "@/app/api/flashcards/route";
import { db } from "./fake-supabase";

const review = (cardId: string) =>
  PATCH(
    new NextRequest("http://localhost/api/flashcards", {
      method: "PATCH",
      body: JSON.stringify({ cardId, quality: 5 }),
    })
  );

describe("reviewing a flashcard", () => {
  beforeEach(() => {
    db.tables = {
      users: [
        { id: "user-ada", clerk_id: "clerk_ada" },
        { id: "user-bob", clerk_id: "clerk_bob" },
      ],
      flashcards: [
        { id: "ada-card", user_id: "user-ada", ease_factor: 2.5, interval_days: 0, repetitions: 0 },
      ],
    };
  });

  it("updates the owner's card", async () => {
    mocks.clerkId = "clerk_ada";
    expect((await review("ada-card")).status).toBe(200);
    expect(db.tables.flashcards[0].repetitions).toBe(1);
  });

  it.each([
    ["another student", "clerk_bob", 404],
    ["someone with no account row", "clerk_new", 404],
    ["someone signed out", null, 401],
  ])("refuses %s and leaves the card unchanged", async (_who, clerkId, status) => {
    mocks.clerkId = clerkId;
    const before = structuredClone(db.tables);
    expect((await review("ada-card")).status).toBe(status);
    expect(db.tables).toEqual(before);
  });

  it("says not found for a card that doesn't exist", async () => {
    mocks.clerkId = "clerk_ada";
    expect((await review("missing")).status).toBe(404);
  });
});
