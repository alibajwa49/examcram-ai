"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dumbbell,
  ChevronDown,
  ChevronUp,
  Loader2,
  RefreshCcw,
  AlertTriangle,
} from "lucide-react";
import type { PracticeQuestion } from "@/types";

interface PracticeSectionProps {
  questions: PracticeQuestion[];
  isLoading: boolean;
  onGenerate: () => void;
}

function difficultyColor(d: number) {
  if (d <= 2) return "success" as const;
  if (d <= 4) return "warning" as const;
  return "high" as const;
}

function likelihoodLabel(l: string) {
  if (l === "very_likely") return { text: "Very likely", variant: "high" as const };
  if (l === "likely") return { text: "Likely", variant: "medium" as const };
  return { text: "Possible", variant: "low" as const };
}

export function PracticeSection({
  questions,
  isLoading,
  onGenerate,
}: PracticeSectionProps) {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  if (questions.length === 0 && !isLoading) {
    return (
      <Card>
        <CardContent className="py-14 text-center space-y-5">
          <div className="mx-auto w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Dumbbell className="w-6 h-6 text-primary" strokeWidth={2.5} />
          </div>
          <div>
            <h3 className="text-xl font-bold tracking-tight">Practice questions</h3>
            <p className="text-sm text-muted-foreground mt-1.5 max-w-sm mx-auto">
              Generate exam-style questions tailored to your lecture. Difficulty,
              likelihood, and worked solutions included.
            </p>
          </div>
          <Button variant="gradient" onClick={onGenerate} className="gap-2">
            <Dumbbell className="w-4 h-4" />
            Generate questions
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-14 text-center space-y-4">
          <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground">
            Crafting exam-style questions for you...
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold tracking-tight">
            Practice questions
            <span className="text-muted-foreground font-normal ml-1.5">
              ({questions.length})
            </span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Tap a card to reveal the solution.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onGenerate} className="gap-1.5">
          <RefreshCcw className="w-3.5 h-3.5" />
          Regenerate
        </Button>
      </div>

      <div className="space-y-3">
        {questions.map((q, i) => {
          const isExpanded = expandedId === i;
          const likelihood = likelihoodLabel(q.likelihood);
          return (
            <Card key={i} className="overflow-hidden">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.18em]">
                      Q{i + 1}
                    </span>
                    <Badge variant={difficultyColor(q.difficulty)}>
                      Difficulty {q.difficulty}/5
                    </Badge>
                    <Badge variant={likelihood.variant}>{likelihood.text}</Badge>
                    <Badge variant="outline">{q.type}</Badge>
                  </div>
                </div>
                <p className="text-base leading-relaxed font-semibold tracking-tight">
                  {q.question_text}
                </p>

                <button
                  onClick={() => setExpandedId(isExpanded ? null : i)}
                  className="inline-flex items-center gap-1 text-sm text-primary hover:text-primary/80 font-semibold transition-colors"
                >
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                  {isExpanded ? "Hide solution" : "Show solution"}
                </button>

                {isExpanded && (
                  <div className="mt-2 space-y-4 border-t border-border/60 pt-4 animate-fade-in">
                    <div>
                      <p className="eyebrow mb-1.5">Solution</p>
                      <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
                        {q.full_solution}
                      </p>
                    </div>
                    {q.common_errors && q.common_errors.length > 0 && (
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3">
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                          <p className="eyebrow text-amber-300">Common errors</p>
                        </div>
                        <ul className="space-y-1.5">
                          {q.common_errors.map((e, j) => (
                            <li
                              key={j}
                              className="text-sm text-foreground/80 flex items-start gap-2"
                            >
                              <span className="text-amber-400 mt-0.5">&middot;</span>
                              {e}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
