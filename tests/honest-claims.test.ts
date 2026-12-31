import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(name) ? [path] : [];
  });
}

describe("claims the app can't keep", () => {
  // Joined onto one line, because JSX text can wrap in the middle of a phrase.
  const files = ["app", "components"]
    .flatMap(sourceFiles)
    .map((path) => ({ path, text: readFileSync(path, "utf8").replace(/\s+/g, " ") }));

  it.each([
    /no hallucinations|hallucination-(free|resistant|proof)/i,
    /every (output|bullet|point|fact)\b/i,
    /source-verified/i,
    /real past (exam )?questions/i,
  ])("%s appears nowhere", (claim) => {
    expect(files.filter(({ text }) => claim.test(text)).map(({ path }) => path)).toEqual([]);
  });
});

describe("demo data", () => {
  it("contains no source links, because none would be real", () => {
    expect(readFileSync("lib/mock-data.ts", "utf8")).not.toMatch(/https?:\/\//);
  });

  it("still renders the demo results page", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    const { default: ResultsPage } = await import(
      "@/app/(dashboard)/dashboard/results/[sessionId]/page"
    );
    const page = await ResultsPage({ params: Promise.resolve({ sessionId: "demo-1" }) });
    expect(renderToStaticMarkup(page)).toContain("Demo Session");
  });
});
