import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { renderToStaticMarkup } from "react-dom/server";

const mocks = vi.hoisted(() => {
  process.env.ANTHROPIC_API_KEY = "test-key";
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = "pk_test_configured";
  return { clerkId: null as string | null, ai: vi.fn() };
});

vi.mock("@clerk/nextjs/server", () => ({
  auth: async () => ({ userId: mocks.clerkId }),
  currentUser: vi.fn(),
}));
vi.mock("@/lib/db/supabase", () => import("./fake-supabase"));
vi.mock("@/lib/ai/pipeline", () => ({
  classifyContent: mocks.ai,
  processContentFull: mocks.ai,
  generatePracticeQuestions: mocks.ai,
}));
vi.mock("@/lib/ai/mindmap", () => ({ generateMindMapMermaid: mocks.ai }));

import { POST as classify } from "@/app/api/classify/route";
import { POST as processUpload } from "@/app/api/process/route";
import { POST as practice } from "@/app/api/practice/route";
import { POST as mindmap } from "@/app/api/mindmap/route";
import { POST as share } from "@/app/api/share/route";
import { POST as saveFlashcards } from "@/app/api/flashcards/route";
import { GET as listSessions } from "@/app/api/sessions/route";
import ResultsPage from "@/app/(dashboard)/dashboard/results/[sessionId]/page";
import SubjectPage from "@/app/(dashboard)/dashboard/subjects/[subjectId]/page";
import SharedPage from "@/app/s/[slug]/page";
import { generateContentHash } from "@/lib/utils";
import { db } from "./fake-supabase";

const ADA_TEXT = "Ada's lecture on contract law";
const BOB_TEXT = "Bob's lecture on tort law";
const guide = (point: string) => ({
  need_to_know: [point],
  how_to_answer: [],
  traps: [],
  key_terms: [],
});

const post = (body: object) =>
  new NextRequest("http://localhost/api", { method: "POST", body: JSON.stringify(body) });

const adaRequest = (extra: object = {}) =>
  post({
    sessionId: "ada-session",
    promptSet: "exam-law",
    text: ADA_TEXT,
    pages: [{ pageNumber: 1, content: ADA_TEXT }],
    cards: [{ front: "Q", back: "A" }],
    ...extra,
  });

const routes = [
  ["classify", classify],
  ["process", processUpload],
  ["practice", practice],
  ["mindmap", mindmap],
  ["share", share],
  ["flashcards", saveFlashcards],
] as const;
const textRoutes = routes.slice(0, 4);

const resultsPage = (sessionId: string) =>
  ResultsPage({ params: Promise.resolve({ sessionId }) });
const subjectPage = (subjectId: string) =>
  SubjectPage({ params: Promise.resolve({ subjectId }) });
const sharedPage = (slug: string) => SharedPage({ params: Promise.resolve({ slug }) });

beforeEach(() => {
  mocks.clerkId = "clerk_ada";
  mocks.ai.mockReset().mockResolvedValue([]);
  db.tables = {
    users: [
      { id: "user-ada", clerk_id: "clerk_ada", plan: "student" },
      { id: "user-bob", clerk_id: "clerk_bob", plan: "student" },
    ],
    sessions: [
      { id: "ada-session", user_id: "user-ada", filename: "ada.pdf", burner_mode: false, content_hash: generateContentHash(ADA_TEXT) },
      { id: "bob-session", user_id: "user-bob", filename: "bob.pdf", burner_mode: false, content_hash: generateContentHash(BOB_TEXT) },
    ],
    subjects: [
      { id: "ada-subject", user_id: "user-ada", name: "Contracts", session_ids: ["ada-session", "bob-session"] },
    ],
    ai_results: [
      { content_hash: generateContentHash(ADA_TEXT), section: "exam_breakdown", output_json: guide("Ada point") },
      { content_hash: generateContentHash(BOB_TEXT), section: "exam_breakdown", output_json: guide("Bob point") },
    ],
    practice_questions: [],
    shared_links: [],
    flashcards: [],
  };
});

describe.each(routes)("POST /api/%s", (_name, route) => {
  it("works for the owner", async () => {
    expect((await route(adaRequest())).status).toBe(200);
  });

  it.each([
    ["another student", "clerk_bob", 404],
    ["someone signed out", null, 401],
  ])("refuses %s, changing nothing and spending nothing on AI", async (_who, clerkId, status) => {
    mocks.clerkId = clerkId;
    const before = structuredClone(db.tables);
    expect((await route(adaRequest())).status).toBe(status);
    expect(db.tables).toEqual(before);
    expect(mocks.ai).not.toHaveBeenCalled();
  });
});

describe("using your own session to reach someone else's lecture", () => {
  it.each(textRoutes)("%s refuses text that isn't this session's", async (_name, route) => {
    expect((await route(adaRequest({ text: BOB_TEXT }))).status).toBe(400);
    expect(mocks.ai).not.toHaveBeenCalled();
  });

  it("ignores a content hash sent by the browser", async () => {
    const res = await processUpload(
      adaRequest({ contentHash: generateContentHash(BOB_TEXT) })
    );
    const body = await res.json();
    expect(body.data.need_to_know).toEqual(["Ada point"]);
    expect(body.sample).toBeUndefined();
  });
});

describe("pages", () => {
  it("shows results to the owner only", async () => {
    const html = renderToStaticMarkup(await resultsPage("ada-session"));
    expect(html).toContain("ada.pdf");
    expect(html).not.toContain("Sample only");
    await expect(resultsPage("bob-session")).rejects.toThrow("NEXT_NOT_FOUND");
    mocks.clerkId = null;
    await expect(resultsPage("ada-session")).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("shows a subject to its owner only, without other students' lectures", async () => {
    const html = renderToStaticMarkup(await subjectPage("ada-subject"));
    expect(html).toContain("ada.pdf");
    expect(html).not.toContain("bob.pdf");
    mocks.clerkId = "clerk_bob";
    await expect(subjectPage("ada-subject")).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("doesn't reveal another student's subject name", async () => {
    mocks.clerkId = "clerk_bob";
    const res = await listSessions(
      new NextRequest("http://localhost/api/sessions?subject=ada-subject")
    );
    expect(JSON.stringify(await res.json())).not.toContain("Contracts");
  });
});

describe("public share links", () => {
  it("open for someone who is signed out", async () => {
    const { slug } = (await (await share(adaRequest())).json()).data;
    mocks.clerkId = null;
    const html = renderToStaticMarkup(await sharedPage(slug));
    expect(html).toContain("ada.pdf");
    expect(html).toContain("Ada point");
  });
});
