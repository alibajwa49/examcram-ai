"use client";

import { useSourceViewer } from "@/components/providers/source-viewer-provider";
import type { SourceCitation } from "@/types";

interface CitationChipProps {
  citation: SourceCitation | null | undefined;
  inline?: boolean;
}

export function CitationChip({ citation, inline = true }: CitationChipProps) {
  const { openPage, openTimestamp } = useSourceViewer();
  if (!citation) return null;

  const label = citation.page != null
    ? `p.${citation.page}`
    : citation.timestamp
    ? citation.timestamp
    : citation.raw || null;

  if (!label) return null;

  const handleClick = () => {
    if (citation.page != null) openPage(citation.page);
    else if (citation.timestamp) openTimestamp(citation.timestamp);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`text-citation inline-flex items-center text-[10px] font-mono px-1.5 py-0.5 rounded-sm border border-border bg-secondary text-muted-foreground hover:border-primary hover:text-primary transition-colors ${inline ? "ml-2" : ""}`}
      aria-label={`Open source ${label}`}
    >
      [{label}]
    </button>
  );
}
