"use client";

import { useRedline } from "@/components/providers/redline-provider";
import { CitationChip } from "./citation-chip";
import { parseCitation } from "@/lib/discipline-theme";
import type { SourceCitation } from "@/types";

interface RedlineItemProps {
  id: string;
  text: string;
  index: number;
  accentClass?: string;
  badgeClass?: string;
  sourceCitation?: SourceCitation;
}

export function RedlineItem({
  id,
  text,
  index,
  accentClass = "bg-primary/10 text-primary",
  sourceCitation,
}: RedlineItemProps) {
  const { isRedlined, toggle } = useRedline();
  const struck = isRedlined(id);

  const parsed = parseCitation(text);
  const cleanText = parsed.clean;
  const citation: SourceCitation | undefined =
    sourceCitation ||
    (parsed.citation
      ? parsed.citation.page != null
        ? { page: parsed.citation.page, raw: parsed.citation.raw }
        : parsed.citation.timestamp
        ? { timestamp: parsed.citation.timestamp, raw: parsed.citation.raw }
        : undefined
      : undefined);

  return (
    <li
      className={`flex items-start gap-3 text-sm leading-relaxed group transition-all ${
        struck ? "opacity-40 line-through" : ""
      }`}
    >
      <button
        type="button"
        onClick={() => toggle(id)}
        className={`flex-shrink-0 w-7 h-7 rounded-sm border border-border ${accentClass} flex items-center justify-center text-xs font-bold mt-0.5 hover:border-primary transition-colors`}
        aria-label={struck ? "Un-redline" : "Redline this item"}
        title={struck ? "Click to restore" : "Click to mark as mastered"}
      >
        {index + 1}
      </button>
      <span className="flex-1 pt-0.5">
        {cleanText}
        <CitationChip citation={citation} />
      </span>
    </li>
  );
}
