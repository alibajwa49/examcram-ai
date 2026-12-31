import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Moon, FileText, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ReadinessGauge } from "@/components/results/readiness-gauge";
import { DEMO_MODE } from "@/lib/mock-data";
import { getSignedInUser } from "@/lib/session-access";
import type { Session, ExamBreakdown, ReadinessScore } from "@/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ subjectId: string }>;
}

function averageReadiness(scores: (ReadinessScore | null | undefined)[]): ReadinessScore | null {
  const valid = scores.filter((s): s is ReadinessScore => Boolean(s));
  if (valid.length === 0) return null;
  const overall = Math.round(valid.reduce((acc, s) => acc + s.overall, 0) / valid.length);
  const sectionMap: Record<string, { total: number; count: number; max: number }> = {};
  for (const s of valid) {
    for (const section of s.sections) {
      if (!sectionMap[section.name]) {
        sectionMap[section.name] = { total: 0, count: 0, max: section.total };
      }
      sectionMap[section.name].total += section.score;
      sectionMap[section.name].count += 1;
    }
  }
  const sections = Object.entries(sectionMap).map(([name, v]) => ({
    name,
    score: Math.round(v.total / v.count),
    total: v.max,
  }));
  return { overall, sections };
}

export default async function SubjectDetailPage({ params }: PageProps) {
  const { subjectId } = await params;

  if (DEMO_MODE) return notFound();

  const { getSubject, getCachedResult, getSession } = await import("@/lib/db/queries");
  const [user, subject] = await Promise.all([getSignedInUser(), getSubject(subjectId)]);
  if (!user || !subject || subject.user_id !== user.id) return notFound();

  const sessionsRaw = await Promise.all((subject.session_ids || []).map((id) => getSession(id)));
  const sessions = sessionsRaw.filter((s): s is Session => s?.user_id === user.id);

  const breakdowns = await Promise.all(
    sessions.map((s) => getCachedResult(s.content_hash, "exam_breakdown"))
  );
  const readiness = averageReadiness(
    breakdowns.map((b) => (b as ExamBreakdown | null)?.readiness_score)
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
              Subject
            </p>
            <h1 className="text-2xl font-extrabold heading-brutal">{subject.name}</h1>
          </div>
        </div>
        <Link href={`/dashboard/night-before?subject=${subject.id}`}>
          <Button className="gap-2">
            <Moon className="w-4 h-4" />
            Night Before
          </Button>
        </Link>
      </div>

      {readiness ? (
        <Card>
          <CardContent className="p-4">
            <ReadinessGauge score={readiness} />
          </CardContent>
        </Card>
      ) : null}

      <div>
        <h2 className="text-sm font-mono uppercase tracking-wider text-muted-foreground mb-3">
          Lectures
        </h2>
        {sessions.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Upload className="w-10 h-10 mx-auto text-border mb-3" />
              <p className="text-sm text-muted-foreground font-mono">
                {`// No lectures uploaded for this subject yet.`}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {sessions.map((session) => (
              <Link key={session.id} href={`/dashboard/results/${session.id}`}>
                <Card className="hover:shadow-brutal transition-all">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-sm bg-primary/10 border border-primary/30 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-5 h-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm truncate">{session.filename}</p>
                        <p className="text-xs text-muted-foreground font-mono">
                          {new Date(session.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                      {session.status}
                    </span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
