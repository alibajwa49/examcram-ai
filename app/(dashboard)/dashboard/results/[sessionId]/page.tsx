import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ResultsClient } from "@/components/results/results-client";
import {
  DEMO_MODE,
  mockBreakdown,
  mockPracticeQuestions,
} from "@/lib/mock-data";
import { getOwnSession } from "@/lib/session-access";
import type {
  ExamBreakdown,
  PracticeQuestion,
  ScrapedQuestion,
  Plan,
} from "@/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ sessionId: string }>;
}

export default async function SessionResultsPage({ params }: PageProps) {
  const { sessionId } = await params;

  if (DEMO_MODE) {
    return (
      <SessionResultsView
        sessionId={sessionId}
        filename="Demo Session"
        breakdown={mockBreakdown as ExamBreakdown}
        practice={mockPracticeQuestions as PracticeQuestion[]}
        scraped={[]}
        plan="free"
        isSample
      />
    );
  }

  const own = await getOwnSession(sessionId);
  if (!own) return notFound();
  const { user, session } = own;

  const { getCachedResult, getSessionQuestions } = await import("@/lib/db/queries");

  const cached = (await getCachedResult(
    session.content_hash,
    "exam_breakdown"
  )) as ExamBreakdown | null;

  if (!cached) {
    return (
      <div className="max-w-md mx-auto py-12">
        <Card>
          <CardContent className="py-12 text-center space-y-5">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-300 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                Processing incomplete
              </h1>
              <p className="text-muted-foreground text-sm mt-1.5">
                We couldn&apos;t find a cached breakdown for this session.
                Try uploading again.
              </p>
            </div>
            <Link href="/dashboard">
              <Button variant="outline">Back to dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const practice = (await getSessionQuestions(sessionId)) as PracticeQuestion[];

  return (
    <SessionResultsView
      sessionId={sessionId}
      filename={session.filename}
      breakdown={cached}
      practice={practice}
      scraped={[]}
      plan={user.plan}
    />
  );
}

function SessionResultsView({
  sessionId,
  filename,
  breakdown,
  practice,
  scraped,
  plan,
  isSample,
}: {
  sessionId: string;
  filename: string;
  breakdown: ExamBreakdown;
  practice: PracticeQuestion[];
  scraped: ScrapedQuestion[];
  plan: Plan;
  isSample?: boolean;
}) {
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
            <p className="eyebrow">{isSample ? "Sample study pack" : "Study pack"}</p>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight truncate max-w-[60vw]">
              {filename}
            </h1>
          </div>
        </div>
      </div>
      <ResultsClient
        sessionId={sessionId}
        filename={filename}
        breakdown={breakdown}
        practice={practice}
        scraped={scraped}
        plan={plan}
        isSample={isSample}
      />
    </div>
  );
}
