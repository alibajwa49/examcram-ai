"use client";

import { ResultsTabs } from "./results-tabs";
import type {
  ExamBreakdown,
  PracticeQuestion,
  ScrapedQuestion,
  Plan,
} from "@/types";

interface ResultsClientProps {
  sessionId: string;
  filename: string;
  breakdown: ExamBreakdown;
  practice: PracticeQuestion[];
  scraped: ScrapedQuestion[];
  plan?: Plan;
  isSample?: boolean;
}

export function ResultsClient({
  sessionId,
  filename,
  breakdown,
  practice,
  scraped,
  plan,
  isSample,
}: ResultsClientProps) {
  return (
    <ResultsTabs
      breakdown={breakdown}
      practiceQuestions={practice}
      scrapedQuestions={scraped}
      isLoadingPractice={false}
      isLoadingScraped={false}
      onGeneratePractice={() => {}}
      sessionId={sessionId}
      filename={filename}
      plan={plan}
      isSample={isSample}
    />
  );
}
