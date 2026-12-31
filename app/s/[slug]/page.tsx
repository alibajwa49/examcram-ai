import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ResultsClient } from "@/components/results/results-client";
import { Button } from "@/components/ui/button";
import { DEMO_MODE } from "@/lib/mock-data";
import { Sparkles, ArrowRight } from "lucide-react";
import type { ExamBreakdown, PracticeQuestion } from "@/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const metadata: Metadata = {
  title: "Shared study pack \u00B7 ExamCram",
  description:
    "A source-cited study pack made with ExamCram AI. Upload your own lecture and get one in 60 seconds.",
};

export default async function SharedLinkPage({ params }: PageProps) {
  const { slug } = await params;
  if (DEMO_MODE) return notFound();

  const { getSharedLink, getSession, getCachedResult, getSessionQuestions } = await import(
    "@/lib/db/queries"
  );
  const link = await getSharedLink(slug);
  if (!link) return notFound();

  const session = await getSession(link.session_id);
  if (!session) return notFound();

  const breakdown = (await getCachedResult(
    session.content_hash,
    "exam_breakdown"
  )) as ExamBreakdown | null;
  if (!breakdown) return notFound();

  const practice = (await getSessionQuestions(session.id)) as PracticeQuestion[];

  return (
    <div className="relative min-h-screen overflow-hidden">
      <header className="sticky top-0 z-40 surface-glass border-b border-border/60">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md bg-primary/10 border border-primary/25 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary" strokeWidth={2.5} />
            </div>
            <span className="font-bold text-base tracking-tight">
              Exam<span className="text-gradient">Cram</span>
            </span>
          </Link>
          <Link href="/dashboard/upload">
            <Button size="sm" variant="gradient" className="gap-1.5">
              Build your own
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-10 max-w-5xl relative">
        <div className="mb-6">
          <p className="eyebrow">Shared via ExamCram</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight truncate">
            {session.filename}
          </h1>
        </div>

        <ResultsClient
          sessionId={session.id}
          filename={session.filename}
          breakdown={breakdown}
          practice={practice}
          scraped={[]}
        />

        {/* Footer CTA */}
        <div className="mt-12 relative rounded-2xl border border-border-strong">
          <div className="rounded-2xl surface p-8 sm:p-10 text-center space-y-4">
            <p className="eyebrow">Liked this study pack?</p>
            <h2 className="heading-display text-2xl sm:text-3xl">
              Build one from your own lecture
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Upload a PDF, slide deck, recording, or YouTube link to create a
              source-cited study pack.
            </p>
            <div>
              <Link href="/dashboard/upload">
                <Button size="lg" className="gap-2">
                  <Sparkles className="w-4 h-4" />
                  Try ExamCram free
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
