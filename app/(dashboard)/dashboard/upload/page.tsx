"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { UploadZone, type UploadPayload } from "@/components/upload/upload-zone";
import { ProcessingState, type TerminalLog } from "@/components/upload/processing-state";
import { ResultsTabs } from "@/components/results/results-tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, RotateCcw, Sparkles, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { getLoadingMessage, getDisciplineLabel } from "@/lib/utils";
import { deleteSessionOnLeave } from "@/lib/leave-session";
import type {
  ExamBreakdown,
  PracticeQuestion,
  ScrapedQuestion,
  ClassificationResult,
  UploadResponse,
} from "@/types";

type Stage = "idle" | "uploading" | "classifying" | "processing" | "generating" | "done" | "error";

export default function UploadPage() {
  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [logs, setLogs] = useState<TerminalLog[]>([]);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [contentHash, setContentHash] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [classification, setClassification] = useState<ClassificationResult | null>(null);

  const [breakdown, setBreakdown] = useState<ExamBreakdown | null>(null);
  const [isSample, setIsSample] = useState(false);
  const [practiceQuestions, setPracticeQuestions] = useState<PracticeQuestion[]>([]);
  const [scrapedQuestions, setScrapedQuestions] = useState<ScrapedQuestion[]>([]);
  const [isLoadingPractice, setIsLoadingPractice] = useState(false);
  const [isLoadingScraped, setIsLoadingScraped] = useState(false);
  const [burnerMode, setBurnerMode] = useState(false);
  const burnerIdRef = useRef<string | null>(null);

  const deleteBurnerSession = useCallback(() => {
    if (!burnerIdRef.current) return;
    deleteSessionOnLeave(burnerIdRef.current);
    burnerIdRef.current = null;
  }, []);

  useEffect(() => {
    window.addEventListener("pagehide", deleteBurnerSession);
    return () => {
      deleteBurnerSession();
      window.removeEventListener("pagehide", deleteBurnerSession);
    };
  }, [deleteBurnerSession]);

  const appendLog = useCallback((log: TerminalLog) => {
    setLogs((prev) => [...prev, log]);
  }, []);

  const handleSubmit = useCallback(async (payload: UploadPayload) => {
    setStage("uploading");
    setError(null);
    setLogs([]);

    try {
      let uploadData: { success: boolean; data?: Pick<UploadResponse, "sessionId" | "contentHash" | "pages"> & { extractedText: string }; error?: { message: string } };

      if (payload.youtubeUrl) {
        appendLog({ text: `Fetching transcript from YouTube`, tone: "info" });
        const res = await fetch("/api/upload/youtube", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            url: payload.youtubeUrl,
            burnerMode: payload.burnerMode,
            university: payload.university,
            courseCode: payload.courseCode,
          }),
        });
        uploadData = await res.json();
      } else if (payload.file) {
        appendLog({ text: `Uploading ${payload.file.name}`, tone: "info" });
        const formData = new FormData();
        formData.append("file", payload.file);
        if (payload.burnerMode) formData.append("burnerMode", "true");
        if (payload.university) formData.append("university", payload.university);
        if (payload.courseCode) formData.append("courseCode", payload.courseCode);
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        uploadData = await res.json();
      } else {
        throw new Error("No file or URL provided");
      }

      if (!uploadData.success || !uploadData.data) {
        throw new Error(uploadData.error?.message || "Upload failed");
      }

      const { sessionId: sid, contentHash: hash, extractedText: text, pages } = uploadData.data;
      setSessionId(sid);
      setContentHash(hash);
      setExtractedText(text);
      setBurnerMode(payload.burnerMode);
      burnerIdRef.current = payload.burnerMode ? sid : null;
      appendLog({ text: `Extracted ${text.length.toLocaleString()} chars`, tone: "success" });

      setStage("classifying");
      appendLog({ text: `Detecting discipline`, tone: "info" });
      const classifyRes = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: sid, text }),
      });
      const classifyData = await classifyRes.json();
      if (!classifyData.success) throw new Error(classifyData.error?.message || "Classification failed");

      const classResult = classifyData.data as ClassificationResult;
      setClassification(classResult);
      setLoadingMessage(getLoadingMessage(classResult.category));
      appendLog(
        classifyData.sample
          ? { text: `Demo mode: preparing a sample guide`, tone: "info" }
          : { text: `Classified as ${classResult.discipline}`, tone: "success" }
      );

      setStage("processing");
      appendLog({ text: `Filtering examinable content`, tone: "info" });
      const processRes = await fetch("/api/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sid,
          contentHash: hash,
          promptSet: classResult.promptSet,
          text,
          pages,
          university: payload.university,
          courseCode: payload.courseCode,
          rubricWeights: classResult.rubricWeights || null,
        }),
      });
      const processData = await processRes.json();
      if (!processData.success) throw new Error(processData.error?.message || "Processing failed");

      setIsSample(Boolean(processData.sample));
      setBreakdown(processData.data as ExamBreakdown);
      appendLog({ text: processData.sample ? `Sample guide ready` : `Study guide ready`, tone: "success" });
      setStage("done");

      fetchScrapedQuestions(classResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStage("error");
    }
  }, [appendLog]);

  const fetchScrapedQuestions = async (classResult: ClassificationResult) => {
    setIsLoadingScraped(true);
    try {
      const res = await fetch("/api/scrape-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: classResult.keywords.slice(0, 3).join(" "),
          discipline: classResult.discipline,
          keywords: classResult.keywords,
          count: 5,
        }),
      });
      const data = await res.json();
      if (data.success) setScrapedQuestions(data.data || []);
    } catch {
      // non-critical
    } finally {
      setIsLoadingScraped(false);
    }
  };

  const handleGeneratePractice = async () => {
    if (!sessionId || !contentHash || !extractedText || !classification) return;
    setIsLoadingPractice(true);
    try {
      const res = await fetch("/api/practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          contentHash,
          promptSet: classification.promptSet,
          text: extractedText,
        }),
      });
      const data = await res.json();
      if (data.success) setPracticeQuestions(data.data || []);
    } catch {
      // non-critical
    } finally {
      setIsLoadingPractice(false);
    }
  };

  const resetUpload = () => {
    deleteBurnerSession();
    setStage("idle");
    setError(null);
    setSessionId(null);
    setContentHash(null);
    setExtractedText(null);
    setClassification(null);
    setBreakdown(null);
    setIsSample(false);
    setPracticeQuestions([]);
    setScrapedQuestions([]);
    setLogs([]);
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <p className="eyebrow">
              {stage === "done"
                ? isSample
                  ? "Sample, not your upload"
                  : "Study pack ready"
                : stage === "idle"
                ? "New upload"
                : "Building"}
              {burnerMode && stage === "done" ? " \u00B7 burner" : ""}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {stage === "done" && classification
                ? isSample
                  ? "Sample study pack"
                  : getDisciplineLabel(classification.discipline)
                : stage === "idle"
                ? "Turn this lecture into a study pack"
                : "Working on it"}
            </h1>
          </div>
        </div>
        {stage === "done" && (
          <Button
            variant="outline"
            size="sm"
            onClick={resetUpload}
            className="gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            New upload
          </Button>
        )}
      </div>

      {stage === "idle" && (
        <div className="relative">
          <div className="text-center max-w-xl mx-auto mb-8">
            <p className="text-muted-foreground leading-relaxed">
              We&apos;ll detect your discipline, strip the filler, and add citations
              so you can check the source. Then build practice questions, flashcards and a
              cheat sheet.
            </p>
          </div>
          <UploadZone onSubmit={handleSubmit} isProcessing={false} />
          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>AI can make mistakes. Check important points against your source.</span>
          </div>
        </div>
      )}

      {(stage === "uploading" ||
        stage === "classifying" ||
        stage === "processing" ||
        stage === "generating") && (
        <ProcessingState
          loadingMessage={loadingMessage || "Analyzing your lecture..."}
          stage={stage as "uploading" | "classifying" | "processing" | "generating"}
          logs={logs}
        />
      )}

      {stage === "error" && (
        <div className="max-w-md mx-auto">
          <Card className="text-center">
            <CardContent className="py-12 space-y-5">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-destructive/15 text-destructive flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-lg font-bold tracking-tight">Something went sideways</h3>
                <p className="text-sm text-muted-foreground mt-1.5">{error}</p>
              </div>
              <Button variant="outline" onClick={resetUpload}>
                Try again
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {stage === "done" && breakdown && (
        <ResultsTabs
          breakdown={breakdown}
          practiceQuestions={practiceQuestions}
          scrapedQuestions={scrapedQuestions}
          isLoadingPractice={isLoadingPractice}
          isLoadingScraped={isLoadingScraped}
          onGeneratePractice={handleGeneratePractice}
          sessionId={sessionId || undefined}
          discipline={classification?.discipline}
          extractedText={extractedText || undefined}
          contentHash={contentHash || undefined}
          isSample={isSample}
        />
      )}
    </div>
  );
}
