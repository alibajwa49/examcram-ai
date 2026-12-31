import { describe, it, expect } from "vitest";
import { parseCitation, getDisciplineTheme } from "@/lib/discipline-theme";

describe("parseCitation", () => {
  it("extracts page numbers from [p.XX]", () => {
    const r = parseCitation("Contract formation requires offer and acceptance [p.12]");
    expect(r.citation?.page).toBe(12);
    expect(r.clean.endsWith("acceptance")).toBe(true);
  });

  it("extracts timestamps from [MM:SS]", () => {
    const r = parseCitation("This is a key insight [04:23]");
    expect(r.citation?.timestamp).toBe("04:23");
  });

  it("returns null citation when none present", () => {
    const r = parseCitation("No citation in this sentence.");
    expect(r.citation).toBeNull();
  });
});

describe("getDisciplineTheme", () => {
  it("returns law theme with serif font", () => {
    const t = getDisciplineTheme("law");
    expect(t.titleFont).toBe("font-serif");
    expect(t.label).toBe("LAW");
  });

  it("falls back to general theme", () => {
    const t = getDisciplineTheme(undefined);
    expect(t.label).toBe("GENERAL");
  });
});
