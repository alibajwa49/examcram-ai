import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

vi.stubEnv("ANTHROPIC_API_KEY", "");

import { POST as classify } from "@/app/api/classify/route";
import { POST as processUpload } from "@/app/api/process/route";
import { POST as nightBefore } from "@/app/api/night-before/route";
import ResultsPage from "@/app/(dashboard)/dashboard/results/[sessionId]/page";
import { NightBeforeDisplay } from "@/components/results/night-before-output";
import { mockNightBefore } from "@/lib/mock-data";

const LABEL = "Sample only: not built from your upload";

describe("canned demo content is labelled as a sample", () => {
  it.each([
    ["classify", classify],
    ["process", processUpload],
    ["night-before", nightBefore],
  ])("the %s route flags it", async (_name, route) => {
    const res = await route(
      new NextRequest("http://localhost/api", {
        method: "POST",
        body: JSON.stringify({
          sessionId: "demo-1",
          promptSet: "exam-law",
          text: "my own lecture",
          pages: [{ pageNumber: 1, content: "my own lecture" }],
        }),
      })
    );
    expect((await res.json()).sample).toBe(true);
  });

  it("the results page says so, inside the area saved by image export", async () => {
    const page = await ResultsPage({ params: Promise.resolve({ sessionId: "demo-1" }) });
    const html = renderToStaticMarkup(page);
    expect(html.indexOf(LABEL)).toBeGreaterThan(html.indexOf('id="results-capture"'));
    expect(html).not.toContain("check points against your source");
  });

  it("Night Before says so for samples only", () => {
    const render = (isSample: boolean) =>
      renderToStaticMarkup(
        createElement(NightBeforeDisplay, { output: mockNightBefore, subjectName: "Law", isSample })
      );
    expect(render(true)).toContain(LABEL);
    expect(render(false)).not.toContain(LABEL);
  });
});
