import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Scale } from "lucide-react";
import type { KeyTerm, KeyCase } from "@/types";
import { CitationChip } from "./citation-chip";

interface KeyTermsSectionProps {
  terms: KeyTerm[];
  cases?: KeyCase[];
}

export function KeyTermsSection({ terms, cases }: KeyTermsSectionProps) {
  const priorityVariant = (p: string) => {
    if (p === "HIGH") return "high";
    if (p === "MEDIUM") return "medium";
    return "low";
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <span className="w-8 h-8 rounded-sm bg-emerald-500 border border-border flex items-center justify-center shadow-brutal-sm">
              <GraduationCap className="w-4 h-4 text-black" strokeWidth={2.5} />
            </span>
            Key Terms & Definitions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-border">
            {terms.map((term, i) => (
              <div key={i} className="py-3 flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm flex items-center flex-wrap">
                    {term.term}
                    <CitationChip citation={term.sourceCitation} />
                  </p>
                  <p className="text-sm text-muted-foreground mt-0.5">{term.definition}</p>
                </div>
                <Badge variant={priorityVariant(term.priority)} className="flex-shrink-0">
                  {term.priority}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {cases && cases.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <span className="w-8 h-8 rounded-sm bg-indigo-500 border border-border flex items-center justify-center shadow-brutal-sm">
                <Scale className="w-4 h-4 text-white" strokeWidth={2.5} />
              </span>
              Key Cases
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-border">
              {cases.map((c, i) => (
                <div key={i} className="py-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p className="font-serif font-bold text-sm">
                      {c.name}
                      <CitationChip citation={c.sourceCitation} />
                    </p>
                    <Badge
                      variant={
                        c.exam_relevance === "ESSENTIAL"
                          ? "high"
                          : c.exam_relevance === "IMPORTANT"
                          ? "medium"
                          : "low"
                      }
                      className="flex-shrink-0"
                    >
                      {c.exam_relevance}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{c.principle}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
