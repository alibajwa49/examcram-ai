import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ExportToolbar } from "@/components/results/export-toolbar";
import { mockBreakdown } from "@/lib/mock-data";

function buttons(plan?: string) {
  const html = renderToStaticMarkup(
    createElement(ExportToolbar, {
      breakdown: mockBreakdown,
      captureTargetId: "results-capture",
      sessionId: "s1",
      plan,
    })
  );
  return Array.from(html.matchAll(/<button([^>]*)>(.*?)<\/button>/g)).map(([, attrs, body]) => ({
    label: body.replace(/<[^>]+>/g, ""),
    disabled: /\sdisabled=""/.test(attrs),
  }));
}

describe("export buttons", () => {
  it("say coming soon and are switched off when locked", () => {
    expect(buttons()).toEqual([
      { label: "Image", disabled: false },
      { label: "PDF (coming soon)", disabled: true },
      { label: "Share (coming soon)", disabled: true },
    ]);
  });

  it("still work on a paid plan", () => {
    expect(buttons("student")).toEqual([
      { label: "Image", disabled: false },
      { label: "PDF", disabled: false },
      { label: "Share", disabled: false },
    ]);
  });

  it("never link to the checkout address, which only fails", () => {
    expect(readFileSync("components/results/export-toolbar.tsx", "utf8")).not.toContain("api/checkout");
  });
});
