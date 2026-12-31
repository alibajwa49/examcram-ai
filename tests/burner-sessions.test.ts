import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => {
  process.env.ANTHROPIC_API_KEY = "test-key";
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = "pk_test_configured";
  return {
    clerkId: null as string | null,
  };
});

vi.mock("@clerk/nextjs/server", () => ({
  auth: async () => ({ userId: mocks.clerkId }),
  currentUser: vi.fn(),
}));
vi.mock("@/lib/ai/pipeline", () => ({
  processContentFull: async () => ({ need_to_know: ["secret lecture"] }),
  generatePracticeQuestions: async () => [{ question_text: "secret lecture" }],
}));
vi.mock("@/lib/ai/mindmap", () => ({ generateMindMapMermaid: async () => "secret lecture" }));

vi.mock("@/lib/db/supabase", () => import("./fake-supabase"));

import { DELETE } from "@/app/api/sessions/[id]/route";
import { POST as processUpload } from "@/app/api/process/route";
import { POST as practice } from "@/app/api/practice/route";
import { POST as mindmap } from "@/app/api/mindmap/route";
import { POST as share } from "@/app/api/share/route";
import { deleteSessionOnLeave } from "@/lib/leave-session";
import { generateContentHash } from "@/lib/utils";
import { db } from "./fake-supabase";

const LECTURE = "a secret lecture";
const HASH = generateContentHash(LECTURE);

const sessionIds = () => db.tables.sessions.map((s) => s.id);

const remove = (id: string) =>
  DELETE(new NextRequest(`http://localhost/api/sessions/${id}`, { method: "DELETE" }), {
    params: Promise.resolve({ id }),
  });

const post = (body: object) =>
  new NextRequest("http://localhost/api", { method: "POST", body: JSON.stringify(body) });

beforeEach(() => {
  mocks.clerkId = "clerk_ada";
  db.tables = {
    users: [
      { id: "user-ada", clerk_id: "clerk_ada", plan: "student" },
      { id: "user-bob", clerk_id: "clerk_bob", plan: "student" },
    ],
    sessions: [
      { id: "ada-burner", user_id: "user-ada", burner_mode: true, content_hash: HASH },
      { id: "ada-normal", user_id: "user-ada", burner_mode: false, content_hash: HASH },
      { id: "bob-normal", user_id: "user-bob", burner_mode: false, content_hash: HASH },
    ],
    ai_results: [],
    practice_questions: [],
    shared_links: [],
  };
});

describe("deleting a session", () => {
  it.each(["ada-burner", "ada-normal"])("lets the owner delete %s", async (id) => {
    expect((await remove(id)).status).toBe(200);
    expect(sessionIds()).not.toContain(id);
    expect(sessionIds()).toHaveLength(2);
  });

  it("won't delete someone else's session", async () => {
    expect((await remove("bob-normal")).status).toBe(404);
    expect(sessionIds()).toContain("bob-normal");
  });

  it("won't delete anything when nobody is signed in", async () => {
    mocks.clerkId = null;
    expect((await remove("ada-burner")).status).toBe(401);
    expect(sessionIds()).toHaveLength(3);
  });

  it("leaves results that other students with the same lecture rely on", async () => {
    db.tables.ai_results.push({ content_hash: HASH, section: "exam_breakdown" });
    await remove("ada-burner");
    expect(db.tables.ai_results).toHaveLength(1);
  });

  it("asks for deletion in a way the route accepts and that outlives the page", () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response());
    vi.stubGlobal("fetch", fetchMock);
    deleteSessionOnLeave("ada-burner");
    vi.unstubAllGlobals();
    expect(fetchMock).toHaveBeenCalledWith("/api/sessions/ada-burner", {
      method: "DELETE",
      keepalive: true,
    });
  });
});

describe("AI results", () => {
  const generateAll = async (sessionId: string) => {
    const body = {
      sessionId,
      promptSet: "exam-law",
      text: LECTURE,
      pages: [{ pageNumber: 1, content: LECTURE }],
    };
    const statuses = [];
    for (const route of [processUpload, practice, mindmap]) {
      statuses.push((await route(post(body))).status);
    }
    return statuses;
  };

  it("are returned but never saved for a burner session", async () => {
    expect(await generateAll("ada-burner")).toEqual([200, 200, 200]);
    expect(db.tables.ai_results).toEqual([]);
    expect(db.tables.practice_questions).toEqual([]);
  });

  it("are not generated once the session is deleted", async () => {
    await remove("ada-burner");
    expect(await generateAll("ada-burner")).toEqual([404, 404, 404]);
    expect(db.tables.ai_results).toEqual([]);
  });

  it("are saved for a normal session", async () => {
    await generateAll("ada-normal");
    expect(db.tables.ai_results).toHaveLength(3);
    expect(db.tables.practice_questions).toHaveLength(1);
  });

  it("can't be shared from a burner session", async () => {
    expect((await share(post({ sessionId: "ada-burner" }))).status).toBe(400);
    expect(db.tables.shared_links).toEqual([]);
  });
});
