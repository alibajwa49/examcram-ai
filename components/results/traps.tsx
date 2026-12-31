"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";
import { parseCitation } from "@/lib/discipline-theme";
import { CitationChip } from "./citation-chip";
import { useRedline } from "@/components/providers/redline-provider";

interface TrapsSectionProps {
  items: string[];
}

export function TrapsSection({ items }: TrapsSectionProps) {
  const { isRedlined, toggle } = useRedline();
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <span className="w-8 h-8 rounded-sm bg-amber-500 border border-border flex items-center justify-center shadow-brutal-sm">
            <AlertTriangle className="w-4 h-4 text-black" strokeWidth={2.5} />
          </span>
          Common Exam Traps
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {items.map((item, i) => {
            const id = `trap-${i}`;
            const struck = isRedlined(id);
            const parsed = parseCitation(item);
            const citation = parsed.citation
              ? parsed.citation.page != null
                ? { page: parsed.citation.page, raw: parsed.citation.raw }
                : parsed.citation.timestamp
                ? { timestamp: parsed.citation.timestamp, raw: parsed.citation.raw }
                : null
              : null;
            return (
              <button
                key={i}
                type="button"
                onClick={() => toggle(id)}
                className={`w-full text-left flex items-start gap-3 p-3 rounded-sm bg-amber-950/40 border border-amber-900 hover:border-amber-500 transition-all ${
                  struck ? "opacity-40 line-through" : ""
                }`}
              >
                <span className="flex-shrink-0 text-amber-400 font-black text-lg font-mono leading-none">!</span>
                <p className="text-sm leading-relaxed text-amber-50 flex-1">
                  {parsed.clean}
                  <CitationChip citation={citation} />
                </p>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
