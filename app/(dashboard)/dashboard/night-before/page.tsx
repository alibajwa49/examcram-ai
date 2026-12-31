"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { NightBeforeDisplay } from "@/components/results/night-before-output";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Moon, Loader2, Sparkles, AlertTriangle } from "lucide-react";
import Link from "next/link";
import type { NightBeforeOutput, Session } from "@/types";

export default function NightBeforePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto py-16 text-center">
          <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto" />
        </div>
      }
    >
      <NightBeforeInner />
    </Suspense>
  );
}

function NightBeforeInner() {
  const searchParams = useSearchParams();
  const subjectId = searchParams.get("subject");
  const [output, setOutput] = useState<NightBeforeOutput | null>(null);
  const [isSample, setIsSample] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [subjectName, setSubjectName] = useState("Your subject");

  useEffect(() => {
    (async () => {
      try {
        const params = new URLSearchParams();
        if (subjectId) params.set("subject", subjectId);
        const res = await fetch(`/api/sessions?${params.toString()}`);
        const data = await res.json();
        if (data?.success) {
          setSessions(data.data?.sessions || []);
          if (data.data?.subjectName) setSubjectName(data.data.subjectName);
        }
      } catch {
        // ignore
      }
    })();
  }, [subjectId]);

  const handleGenerate = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/night-before", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectId,
          sessionIds: sessions.map((s) => s.id),
        }),
      });
      const data = await res.json();
      if (!data.success)
        throw new Error(data.error?.message || "Night Before failed");
      setIsSample(Boolean(data.sample));
      setOutput(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  }, [subjectId, sessions]);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <p className="eyebrow">{subjectName}</p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Night Before mode
          </h1>
        </div>
      </div>

      {!output && !isLoading && (
        <div className="relative rounded-2xl border border-border-strong">
          <div className="rounded-2xl surface p-10 sm:p-14 text-center space-y-6 relative overflow-hidden">
            <div className="relative">
              <div className="mx-auto w-16 h-16 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Moon className="w-8 h-8 text-primary" strokeWidth={2.5} />
              </div>
            </div>
            <div className="relative">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Your exam survival guide
              </h2>
              <p className="text-muted-foreground mt-3 max-w-md mx-auto leading-relaxed">
                Condense every uploaded lecture for{" "}
                <span className="text-foreground font-semibold">{subjectName}</span>{" "}
                into a final review guide you can work through before the exam.
              </p>
            </div>
            <div className="relative">
              <Button
                size="lg"
                variant="default"
                onClick={handleGenerate}
                disabled={sessions.length === 0}
                className="gap-2"
              >
                <Sparkles className="w-4 h-4" />
                {sessions.length === 0
                  ? "Upload a lecture first"
                  : "Generate guide"}
              </Button>
              {sessions.length > 0 && (
                <p className="mt-3 text-xs text-muted-foreground">
                  Compressing {sessions.length}{" "}
                  {sessions.length === 1 ? "lecture" : "lectures"}.
                </p>
              )}
            </div>
            {error && (
              <div className="relative inline-flex items-center gap-2 text-sm text-destructive">
                <AlertTriangle className="w-4 h-4" />
                {error}
              </div>
            )}
          </div>
        </div>
      )}

      {isLoading && (
        <Card>
          <CardContent className="py-16 text-center space-y-5">
            <div className="mx-auto w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Loader2 className="w-7 h-7 text-primary animate-spin" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">
                Compressing the semester...
              </h2>
              <p className="text-sm text-muted-foreground mt-1.5">
                Distilling formulas, definitions and examples into a single page.
              </p>
              <p className="text-xs text-muted-foreground mt-3">
                Usually 30&ndash;45 seconds.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {output && <NightBeforeDisplay output={output} subjectName={subjectName} isSample={isSample} />}
    </div>
  );
}
