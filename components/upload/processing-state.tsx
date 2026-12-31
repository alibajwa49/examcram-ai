"use client";

import { useEffect, useState } from "react";
import {
  FileText,
  Compass,
  Filter,
  Sparkles,
  Check,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface TerminalLog {
  text: string;
  tone?: "info" | "success" | "warn";
}

interface ProcessingStateProps {
  loadingMessage: string;
  stage: "uploading" | "classifying" | "processing" | "generating";
  logs?: TerminalLog[];
}

const stages = [
  {
    id: "uploading",
    title: "Reading your upload",
    sub: "Extracting clean text and pages.",
    icon: FileText,
  },
  {
    id: "classifying",
    title: "Detecting your discipline",
    sub: "Picking the right rubric for your subject.",
    icon: Compass,
  },
  {
    id: "processing",
    title: "Filtering examinable content",
    sub: "Cutting filler. Keeping what gets tested.",
    icon: Filter,
  },
  {
    id: "generating",
    title: "Crafting your study pack",
    sub: "Practice questions, terms, traps and citations.",
    icon: Sparkles,
  },
] as const;

export function ProcessingState({
  loadingMessage,
  stage,
  logs = [],
}: ProcessingStateProps) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 700);
    return () => clearInterval(t);
  }, []);

  const currentIndex = stages.findIndex((s) => s.id === stage);

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div className="relative gradient-border rounded-2xl">
        <div className="rounded-2xl surface p-7 sm:p-9">
          {/* spinner + status */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6">
            <div className="relative">
              <div className="w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-primary" strokeWidth={2.5} />
              </div>
              <Loader2 className="absolute -bottom-1.5 -right-1.5 w-5 h-5 text-primary animate-spin-slow bg-background rounded-full p-0.5" />
            </div>
            <div>
              <p className="eyebrow">Building your study pack</p>
              <p className="mt-1 text-xl font-bold tracking-tight">
                {stages[Math.max(currentIndex, 0)]?.title || "Working..."}
              </p>
              <p className="text-sm text-muted-foreground mt-1">{loadingMessage}</p>
            </div>
          </div>

          {/* steps */}
          <div className="mt-7 space-y-2.5">
            {stages.map((s, i) => {
              const Icon = s.icon;
              const status =
                i < currentIndex
                  ? "done"
                  : i === currentIndex
                  ? "active"
                  : "pending";
              return (
                <div
                  key={s.id}
                  className={cn(
                    "flex items-center gap-3 rounded-xl p-3 transition-all border",
                    status === "active" &&
                      "border-primary/40 bg-primary/5",
                    status === "done" &&
                      "border-emerald-500/30 bg-emerald-500/5",
                    status === "pending" && "border-border/60 bg-card/30 opacity-70"
                  )}
                >
                  <div
                    className={cn(
                      "w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0",
                      status === "done"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : status === "active"
                      ? "bg-primary/12 border border-primary/20 text-primary"
                        : "bg-secondary text-muted-foreground"
                    )}
                  >
                    {status === "done" ? (
                      <Check className="w-4.5 h-4.5" strokeWidth={3} />
                    ) : status === "active" ? (
                      <Icon
                        className={cn(
                          "w-4.5 h-4.5",
                          tick % 2 === 0 ? "opacity-90" : "opacity-100"
                        )}
                        strokeWidth={2.5}
                      />
                    ) : (
                      <Icon className="w-4.5 h-4.5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p
                      className={cn(
                        "text-sm font-semibold tracking-tight",
                        status === "active" && "text-foreground",
                        status === "pending" && "text-muted-foreground"
                      )}
                    >
                      {s.title}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{s.sub}</p>
                  </div>
                  {status === "active" && (
                    <div className="ml-auto h-1 w-16 bg-primary/15 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[hsl(var(--grad-1))] to-[hsl(var(--grad-3))] animate-[shimmer_1.4s_linear_infinite] [background-size:200%_100%]" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live logs (compact, optional) */}
      {logs.length > 0 && (
        <div className="rounded-xl surface-glass p-4">
          <p className="eyebrow mb-2.5">Live log</p>
          <div className="space-y-1 max-h-40 overflow-auto">
            {logs.slice(-12).map((log, i) => (
              <div
                key={i}
                className={cn(
                  "text-xs font-mono leading-relaxed",
                  log.tone === "success"
                    ? "text-emerald-300"
                    : log.tone === "warn"
                    ? "text-amber-300"
                    : "text-muted-foreground"
                )}
              >
                <span className="text-primary mr-1.5">{">"}</span>
                {log.text}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
