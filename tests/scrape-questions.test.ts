import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({
  demo: false,
  scrapeAllSources: vi.fn(),
  callClaude: vi.fn(),
  cacheScrapeResults: vi.fn(),
}));

vi.mock("@/lib/mock-data", async (original) => ({
  ...(await original<typeof import("@/lib/mock-data")>()),
  get DEMO_MODE() {
    return mocks.demo;
  },
}));
vi.mock("@/lib/scraper/orchestrator", () => ({ scrapeAllSources: mocks.scrapeAllSources }));
vi.mock("@/lib/ai/client", () => ({ callClaude: mocks.callClaude }));
vi.mock("@/lib/db/queries", () => ({
  getCachedScrape: vi.fn().mockResolvedValue(null),
  cacheScrapeResults: mocks.cacheScrapeResults,
}));

import { POST } from "@/app/api/scrape-questions/route";

const request = () =>
  new NextRequest("http://localhost/api/scrape-questions", {
    method: "POST",
    body: JSON.stringify({ topic: "contract law", discipline: "law", keywords: ["offer"], count: 5 }),
  });

describe("POST /api/scrape-questions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.demo = false;
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.callClaude.mockResolvedValue(
      '[{"text":"Invented","source_url":"https://fake.example","source_name":"Fake"}]'
    );
  });

  it("returns none, without asking the AI, when nothing is found", async () => {
    mocks.scrapeAllSources.mockResolvedValue([]);
    const body = await (await POST(request())).json();
    expect(body).toEqual({ success: true, data: [], cached: false });
    expect(mocks.callClaude).not.toHaveBeenCalled();
    expect(mocks.cacheScrapeResults).not.toHaveBeenCalled();
  });

  it("returns none when scraping fails", async () => {
    mocks.scrapeAllSources.mockRejectedValue(new Error("offline"));
    expect((await (await POST(request())).json()).data).toEqual([]);
    expect(mocks.callClaude).not.toHaveBeenCalled();
  });

  it("returns none in demo mode", async () => {
    mocks.demo = true;
    expect((await (await POST(request())).json()).data).toEqual([]);
  });

  it("still returns questions that were really scraped", async () => {
    const real = {
      text: "Define consideration",
      source_url: "https://ocw.mit.edu/x",
      source_name: "MIT OCW",
      type: "past_exam",
      scraped_at: "2026-01-01T00:00:00.000Z",
    };
    mocks.scrapeAllSources.mockResolvedValue([real]);
    expect((await (await POST(request())).json()).data).toEqual([real]);
  });
});
