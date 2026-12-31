import { beforeEach, describe, expect, it, vi } from "vitest";
import { jsPDF } from "jspdf";
import { extractTextFromPDF } from "@/lib/pdf/parser";
import { buildLabelledSource, removeUnknownCitations } from "@/lib/citations";

const callClaude = vi.hoisted(() => vi.fn());
vi.mock("@/lib/ai/client", async () => ({
  callClaude,
  callClassifier: vi.fn(),
  parseJSONResponse: JSON.parse,
}));

const pages = [
  { pageNumber: 1, content: "Offer and acceptance" },
  { pageNumber: 2, content: "Consideration" },
];
const known = { pages: new Set([1, 2]), timestamps: new Set(["04:23"]) };

describe("real PDF page numbers", () => {
  it("keeps text on its own page, even when page lengths differ or a page is blank", async () => {
    const doc = new jsPDF();
    doc.text("Alpha", 10, 10);
    doc.addPage();
    doc.addPage();
    for (let i = 0; i < 30; i++) doc.text(`Bravo line ${i} with plenty of words`, 10, 10 + i * 8);
    const result = await extractTextFromPDF(Buffer.from(doc.output("arraybuffer")));

    expect(result.pages.map((p) => p.pageNumber)).toEqual([1, 3]);
    expect(result.pages[0].content).toBe("Alpha");
    expect(result.pages[1].content).toContain("Bravo line 0");
    expect(result.pages[1].content).toContain("Bravo line 29");
  });
});

describe("removeUnknownCitations", () => {
  it.each([
    ["Real page [p.2]", "Real page [p.2]"],
    ["Invented page [p.99]", "Invented page"],
    ["Mixed [p.1, p.99]", "Mixed [p.1]"],
    ["Range [pp. 1-2]", "Range [p.1] [p.2]"],
    ["Placeholder [p.XX]", "Placeholder"],
    ["Real time [04:23]", "Real time [04:23]"],
    ["Invented time [59:59]", "Invented time"],
    ["Array access a[1] stays", "Array access a[1] stays"],
  ])("%s", (input, expected) => {
    expect(removeUnknownCitations(input, known)).toBe(expected);
  });

  it("checks sourceCitation objects too", () => {
    const terms = [
      { term: "Offer", sourceCitation: { page: 1 } },
      { term: "Estoppel", sourceCitation: { page: 40 } },
    ];
    expect(removeUnknownCitations(terms, known)).toEqual([
      { term: "Offer", sourceCitation: { page: 1 } },
      { term: "Estoppel" },
    ]);
  });
});

describe("buildLabelledSource", () => {
  it("does not count pages that were cut off before reaching the AI", () => {
    const long = [
      { pageNumber: 1, content: "a".repeat(50) },
      { pageNumber: 2, content: "b".repeat(50) },
      { pageNumber: 3, content: "c".repeat(50) },
    ];
    const source = buildLabelledSource(long, 100);
    expect(source.text).toHaveLength(100);
    expect(source.text).toContain("[p.2]\nb");
    expect(Array.from(source.known.pages)).toEqual([1, 2]);
  });

  it("labels audio and video by timestamp", () => {
    const source = buildLabelledSource(
      [{ pageNumber: 1, content: "Hello", timestamp: "00:15" }],
      1000
    );
    expect(source.text).toBe("[00:15]\nHello");
    expect(source.known.pages.size).toBe(0);
  });
});

describe("study guide generation", () => {
  beforeEach(() => callClaude.mockReset());

  it("sends labelled pages to the AI and strips invented pages from its answer", async () => {
    callClaude
      .mockResolvedValueOnce(
        JSON.stringify({
          need_to_know: ["Offer [p.1]", "Made up [p.77]"],
          how_to_answer: [],
          traps: [],
          key_terms: [],
        })
      )
      .mockResolvedValueOnce(
        JSON.stringify({ items: [{ content: "Fluff", rationale: "x", sourceCitation: { page: 50 } }] })
      )
      .mockResolvedValueOnce(JSON.stringify({ overall: 50, sections: [] }));

    const { processContentFull } = await import("@/lib/ai/pipeline");
    const result = await processContentFull("plain text", pages, "exam-law");

    for (const call of callClaude.mock.calls.slice(0, 2)) {
      expect(call[1]).toContain("[p.1]\nOffer and acceptance");
      expect(call[1]).toContain("[p.2]\nConsideration");
    }
    expect(result.need_to_know).toEqual(["Offer [p.1]", "Made up"]);
    expect(result.bullshit_meter?.items[0]).toEqual({ content: "Fluff", rationale: "x" });
  });
});
