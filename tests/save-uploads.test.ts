import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => {
  process.env.ANTHROPIC_API_KEY = "test-key";
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = "pk_test_configured";
  return {
    clerkId: null as string | null,
    users: [] as Record<string, unknown>[],
    sessions: [] as Record<string, unknown>[],
    insertError: null as { message: string } | null,
    generateNightBeforeOutput: vi.fn().mockResolvedValue({}),
  };
});

vi.mock("@clerk/nextjs/server", () => ({
  auth: async () => ({ userId: mocks.clerkId }),
  currentUser: async () => ({ primaryEmailAddress: { emailAddress: "student@example.test" } }),
}));

// A tiny in-memory stand-in for Supabase, so the real query code is tested.
vi.mock("@/lib/db/supabase", () => ({
  supabaseAdmin: {
    from(table: string) {
      const rows =
        table === "users" ? mocks.users : table === "sessions" ? mocks.sessions : [];
      const filters: [string, unknown][] = [];
      let inserted: Record<string, unknown> | null = null;
      const query = {
        select: () => query,
        eq: (column: string, value: unknown) => (filters.push([column, value]), query),
        insert: (row: Record<string, unknown>) => {
          inserted = { id: `${table}-${rows.length + 1}`, ...row };
          return query;
        },
        upsert: async () => ({ error: null }),
        single: async () => {
          if (inserted) {
            if (mocks.insertError) return { data: null, error: mocks.insertError };
            rows.push(inserted);
            return { data: inserted, error: null };
          }
          const row = rows.find((r) => filters.every(([c, v]) => r[c] === v));
          return row ? { data: row, error: null } : { data: null, error: { message: "none" } };
        },
      };
      return query;
    },
  },
}));

vi.mock("@/lib/media/transcribe", () => ({
  transcribeYouTubeUrl: async () => ({
    text: "A lecture about contract law",
    segments: [{ text: "A lecture about contract law", timestamp: "00:00" }],
  }),
}));
vi.mock("@/lib/ai/pipeline", () => ({
  generateNightBeforeOutput: mocks.generateNightBeforeOutput,
}));

import { POST as uploadFile } from "@/app/api/upload/route";
import { POST as uploadYouTube } from "@/app/api/upload/youtube/route";
import { POST as nightBefore } from "@/app/api/night-before/route";

const LECTURE = "An offer needs acceptance to form a contract.";

function fileUpload(burner = false) {
  const form = new FormData();
  form.append("file", new File([LECTURE], "law.txt"));
  if (burner) form.append("burnerMode", "true");
  return uploadFile(
    new NextRequest("http://localhost/api/upload", { method: "POST", body: form })
  );
}

function youTubeUpload(burnerMode = false) {
  return uploadYouTube(
    new NextRequest("http://localhost/api/upload/youtube", {
      method: "POST",
      body: JSON.stringify({ url: "https://youtu.be/abc", burnerMode }),
    })
  );
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  mocks.clerkId = "clerk_ada";
  mocks.users.length = 0;
  mocks.users.push({ id: "user-ada", clerk_id: "clerk_ada", plan: "student" });
  mocks.sessions.length = 0;
  mocks.insertError = null;
  mocks.generateNightBeforeOutput.mockClear();
});

describe("saving uploads", () => {
  it("saves a file and its text to the signed-in user", async () => {
    const res = await fileUpload();
    expect(res.status).toBe(200);
    expect(mocks.sessions).toHaveLength(1);
    expect(mocks.sessions[0]).toMatchObject({
      user_id: "user-ada",
      filename: "law.txt",
      extracted_text: LECTURE,
      burner_mode: false,
    });
    expect((await res.json()).data.sessionId).toBe(mocks.sessions[0].id);
  });

  it("saves a YouTube transcript to the signed-in user", async () => {
    await youTubeUpload();
    expect(mocks.sessions[0]).toMatchObject({
      user_id: "user-ada",
      extracted_text: "A lecture about contract law",
    });
  });

  it.each([
    ["file", fileUpload],
    ["YouTube", youTubeUpload],
  ])("never stores the text of a %s upload in burner mode", async (_label, upload) => {
    expect((await upload(true)).status).toBe(200);
    expect(mocks.sessions[0]).toMatchObject({ user_id: "user-ada", burner_mode: true });
    expect(mocks.sessions[0].extracted_text).toBeNull();
    expect(JSON.stringify(mocks.sessions)).not.toContain("contract");
  });

  it.each([
    ["file", fileUpload],
    ["YouTube", youTubeUpload],
  ])("refuses a %s upload when nobody is signed in", async (_label, upload) => {
    mocks.clerkId = null;
    const res = await upload();
    expect(res.status).toBe(401);
    expect(mocks.sessions).toHaveLength(0);
  });

  it("creates the user's row if Clerk's webhook hasn't yet", async () => {
    mocks.users.length = 0;
    await fileUpload();
    expect(mocks.users[0]).toMatchObject({
      clerk_id: "clerk_ada",
      email: "student@example.test",
    });
    expect(mocks.sessions[0].user_id).toBe(mocks.users[0].id);
  });

  it("says so when saving fails", async () => {
    mocks.insertError = { message: "database is down" };
    const res = await fileUpload();
    expect(res.status).toBe(500);
    expect((await res.json()).error.code).toBe("SAVE_FAILED");
  });
});

describe("Night Before mode uses saved text", () => {
  const ask = (sessionIds: string[]) =>
    nightBefore(
      new NextRequest("http://localhost/api/night-before", {
        method: "POST",
        body: JSON.stringify({ sessionIds }),
      })
    );

  it("reads your own lectures but not another student's", async () => {
    mocks.sessions.push(
      { id: "mine", user_id: "user-ada", extracted_text: "My lecture" },
      { id: "theirs", user_id: "user-bob", extracted_text: "Bob's lecture" }
    );
    expect((await ask(["mine", "theirs"])).status).toBe(200);
    expect(mocks.generateNightBeforeOutput.mock.calls[0][0]).toBe("My lecture");
    expect((await ask(["theirs"])).status).toBe(400);
  });
});
