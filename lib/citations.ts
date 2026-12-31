import {
  citationLabel,
  pagesToCitationBlock,
  type ExtractedPage,
} from "@/lib/pdf/parser";

/** The pages and timestamps that the AI was actually shown. */
export interface KnownSources {
  pages: Set<number>;
  timestamps: Set<string>;
}

export interface LabelledSource {
  text: string;
  known: KnownSources;
}

/**
 * Label each page and cut the result to `maxChars`. Pages lost to the cut are
 * left out of `known`, because the AI cannot honestly cite what it never saw.
 */
export function buildLabelledSource(
  pages: ExtractedPage[],
  maxChars: number
): LabelledSource {
  const known: KnownSources = { pages: new Set(), timestamps: new Set() };
  const text = pagesToCitationBlock(pages).slice(0, maxChars);

  let start = 0;
  for (const page of pages) {
    const firstContentChar = start + citationLabel(page).length + 1;
    if (firstContentChar >= maxChars) break;
    if (page.timestamp) known.timestamps.add(page.timestamp);
    else known.pages.add(page.pageNumber);
    start += pagesToCitationBlock([page]).length + PAGE_SEPARATOR_LENGTH;
  }

  return { text, known };
}

const PAGE_SEPARATOR_LENGTH =
  pagesToCitationBlock([
    { pageNumber: 1, content: "" },
    { pageNumber: 1, content: "" },
  ]).length -
  2 * pagesToCitationBlock([{ pageNumber: 1, content: "" }]).length;

// [p.12], [p 12], [pp. 3-5], [p.3, p.9] and the unfilled placeholder [p.XX]
const PAGE_TAG = /\s*\[pp?\.?\s*(\d[^\]]*|X+)\]/gi;
// [04:23], [104:23], [1:04:23]
const TIMESTAMP_TAG = /\s*\[(\d{1,3}:\d{2}(?::\d{2})?)\]/g;

function cleanString(value: string, known: KnownSources): string {
  return value
    .replace(PAGE_TAG, (_tag, body: string) =>
      (body.match(/\d+/g) ?? [])
        .map(Number)
        .filter((page) => known.pages.has(page))
        .map((page) => ` [p.${page}]`)
        .join("")
    )
    .replace(TIMESTAMP_TAG, (tag, timestamp: string) =>
      known.timestamps.has(timestamp) ? tag : ""
    )
    .trim();
}

function cleanSourceCitation(value: unknown, known: KnownSources) {
  if (!value || typeof value !== "object") return undefined;
  const { page, timestamp } = value as { page?: unknown; timestamp?: unknown };
  if (page != null && known.pages.has(Number(page))) return { page: Number(page) };
  if (typeof timestamp === "string" && known.timestamps.has(timestamp)) {
    return { timestamp };
  }
  return undefined;
}

function clean(value: unknown, known: KnownSources): unknown {
  if (typeof value === "string") return cleanString(value, known);
  if (Array.isArray(value)) return value.map((item) => clean(item, known));
  if (value && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
      if (key === "sourceCitation") {
        const citation = cleanSourceCitation(item, known);
        if (citation) result[key] = citation;
      } else {
        result[key] = clean(item, known);
      }
    }
    return result;
  }
  return value;
}

/**
 * Remove every citation to a page or timestamp that is not in `known`.
 * The statement itself is kept; it just no longer claims a source.
 */
export function removeUnknownCitations<T>(value: T, known: KnownSources): T {
  return clean(value, known) as T;
}
