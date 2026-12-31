"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NeedToKnowSection } from "./need-to-know";
import { HowToAnswerSection } from "./how-to-answer";
import { TrapsSection } from "./traps";
import { KeyTermsSection } from "./key-terms";
import { PracticeSection } from "./practice-section";
import { BullshitMeter } from "./bullshit-meter";
import { ReadinessGauge } from "./readiness-gauge";
import { CramBot } from "./cram-bot";
import { MindMap } from "./mind-map";
import { SampleNotice } from "./sample-notice";
import { VoicePlayer } from "./voice-player";
import { ExportToolbar } from "./export-toolbar";
import { ScrapedSection } from "@/components/scraper/scraped-panel";
import { RedlineProvider } from "@/components/providers/redline-provider";
import { SourceViewerProvider } from "@/components/providers/source-viewer-provider";
import type {
  ExamBreakdown,
  PracticeQuestion,
  ScrapedQuestion,
  Discipline,
} from "@/types";
import type { ExtractedPage } from "@/lib/pdf/parser";
import {
  BookOpen,
  Target,
  AlertTriangle,
  GraduationCap,
  Dumbbell,
  Globe,
  Network,
  Trash2,
  Sparkles,
} from "lucide-react";
import { getDisciplineLabel } from "@/lib/utils";

interface ResultsTabsProps {
  breakdown: ExamBreakdown;
  practiceQuestions: PracticeQuestion[];
  scrapedQuestions: ScrapedQuestion[];
  isLoadingPractice: boolean;
  isLoadingScraped: boolean;
  onGeneratePractice: () => void;
  sessionId?: string;
  discipline?: Discipline;
  pages?: ExtractedPage[];
  filename?: string;
  extractedText?: string;
  contentHash?: string;
  plan?: string;
  /** The breakdown is canned demo content, not made from an upload. */
  isSample?: boolean;
}

const tabs = [
  { value: "need-to-know", icon: BookOpen, label: "Know" },
  { value: "how-to-answer", icon: Target, label: "Answer" },
  { value: "traps", icon: AlertTriangle, label: "Traps" },
  { value: "key-terms", icon: GraduationCap, label: "Terms" },
  { value: "practice", icon: Dumbbell, label: "Practice" },
  { value: "bullshit", icon: Trash2, label: "Filler" },
  { value: "mindmap", icon: Network, label: "Mind map" },
  { value: "found-online", icon: Globe, label: "Online" },
];

export function ResultsTabs({
  breakdown,
  practiceQuestions,
  scrapedQuestions,
  isLoadingPractice,
  isLoadingScraped,
  onGeneratePractice,
  sessionId,
  discipline,
  pages,
  filename,
  extractedText,
  contentHash,
  plan,
  isSample = false,
}: ResultsTabsProps) {
  const bullshitItems = breakdown.bullshit_meter?.items || [];
  const readiness = breakdown.readiness_score;

  return (
    <RedlineProvider sessionId={sessionId}>
      <SourceViewerProvider pages={pages} filename={filename}>
        <div id="results-capture" className="space-y-6 animate-fade-in">
          {isSample && <SampleNotice />}

          {/* Study pack header */}
          <div className="relative gradient-border rounded-2xl">
            <div className="rounded-2xl surface p-5 sm:p-7">
              <div className="flex flex-col lg:flex-row lg:items-center gap-5">
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="hidden sm:flex w-12 h-12 rounded-md bg-primary/10 border border-primary/20 items-center justify-center flex-shrink-0">
                    <Sparkles className="w-6 h-6 text-primary" strokeWidth={2.5} />
                  </div>
                  <div className="min-w-0">
                    <p className="eyebrow">{isSample ? "Sample study pack" : "Study pack"}</p>
                    <h2 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight truncate">
                      {filename || (isSample ? "Example lecture" : "Your lecture")}
                    </h2>
                    {discipline && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {getDisciplineLabel(discipline)}
                      </p>
                    )}
                  </div>
                </div>

                {readiness && (
                  <div className="flex items-center gap-5">
                    <ReadinessGauge score={readiness} />
                    <div className="hidden md:grid grid-cols-2 gap-x-6 gap-y-1.5">
                      {readiness.sections?.slice(0, 4).map((s) => (
                        <div key={s.name} className="text-xs">
                          <span className="text-muted-foreground uppercase tracking-[0.14em] mr-2">
                            {s.name}
                          </span>
                          <span className="font-bold tabular-nums">
                            {s.score}/{s.total}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 pt-5 border-t border-border/60 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">
                  {isSample
                    ? "Sample content. The citations don't match your file."
                    : "AI can make mistakes. Use the citations to check points against your source."}
                </p>
                <ExportToolbar
                  breakdown={breakdown}
                  captureTargetId="results-capture"
                  sessionId={sessionId}
                  plan={plan}
                />
              </div>
            </div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="need-to-know" className="w-full">
            <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0 pb-1">
              <TabsList className="w-full sm:w-auto flex flex-nowrap sm:flex-wrap justify-start gap-1 h-auto">
                {tabs.map((t) => {
                  const Icon = t.icon;
                  return (
                    <TabsTrigger
                      key={t.value}
                      value={t.value}
                      className="flex items-center gap-1.5 text-xs whitespace-nowrap"
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {t.label}
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </div>

            <div className="mt-6">
              <TabsContent value="need-to-know">
                <NeedToKnowSection items={breakdown.need_to_know} />
              </TabsContent>
              <TabsContent value="how-to-answer">
                <HowToAnswerSection items={breakdown.how_to_answer} />
              </TabsContent>
              <TabsContent value="traps">
                <TrapsSection items={breakdown.traps} />
              </TabsContent>
              <TabsContent value="key-terms">
                <KeyTermsSection
                  terms={breakdown.key_terms}
                  cases={breakdown.key_cases}
                />
              </TabsContent>
              <TabsContent value="practice">
                <PracticeSection
                  questions={practiceQuestions}
                  isLoading={isLoadingPractice}
                  onGenerate={onGeneratePractice}
                />
              </TabsContent>
              <TabsContent value="bullshit">
                <BullshitMeter items={bullshitItems} />
              </TabsContent>
              <TabsContent value="mindmap">
                <MindMap sessionId={sessionId} contentHash={contentHash} text={extractedText || ""} />
              </TabsContent>
              <TabsContent value="found-online">
                <ScrapedSection
                  questions={scrapedQuestions}
                  isLoading={isLoadingScraped}
                />
              </TabsContent>
            </div>
          </Tabs>
        </div>

        <VoicePlayer breakdown={breakdown} />
        <CramBot terms={breakdown.key_terms || []} />
      </SourceViewerProvider>
    </RedlineProvider>
  );
}
