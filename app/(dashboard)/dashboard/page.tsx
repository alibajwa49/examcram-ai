import { StatsBar } from "@/components/dashboard/stats-bar";
import { UpgradeBanner } from "@/components/dashboard/upgrade-banner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Upload,
  ArrowRight,
  FileText,
  Moon,
  Layers,
  ChevronRight,
  BookOpen,
  Brain,
} from "lucide-react";
import Link from "next/link";
import { getSignedInClerkId } from "@/lib/auth";
import type { Session, Subject, Plan } from "@/types";
import { TIER_LIMITS } from "@/types";
import { DEMO_MODE } from "@/lib/mock-data";
import { getDisciplineLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function loadData(clerkId: string | null) {
  if (!clerkId || DEMO_MODE) {
    return {
      plan: "free" as Plan,
      uploadsThisWeek: 0,
      sessions: [] as Session[],
      subjects: [] as Subject[],
    };
  }
  try {
    const { getUserByClerkId, getUserSessions, getUserSubjects } = await import(
      "@/lib/db/queries"
    );
    const user = await getUserByClerkId(clerkId);
    if (!user) {
      return { plan: "free" as Plan, uploadsThisWeek: 0, sessions: [], subjects: [] };
    }
    const [sessions, subjects] = await Promise.all([
      getUserSessions(user.id),
      getUserSubjects(user.id),
    ]);
    return {
      plan: user.plan,
      uploadsThisWeek: user.uploads_this_week || 0,
      sessions,
      subjects,
    };
  } catch (err) {
    console.error("Dashboard load error:", err);
    return { plan: "free" as Plan, uploadsThisWeek: 0, sessions: [], subjects: [] };
  }
}

function timeOfDayGreeting() {
  const hour = new Date().getHours();
  if (hour < 5) return "Burning the midnight oil";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 21) return "Good evening";
  return "Late-night cram";
}

export default async function DashboardPage() {
  const userId = await getSignedInClerkId();
  const { plan, uploadsThisWeek, sessions, subjects } = await loadData(userId);
  const limits = TIER_LIMITS[plan];

  const completedSessions = sessions.filter((s) => s.status === "completed");
  const recentCompleted = completedSessions[0];
  const hasContent = sessions.length > 0;

  return (
    <div className="space-y-10 max-w-6xl mx-auto">
      <section className="relative overflow-hidden rounded-xl surface p-6 sm:p-8">
        <div className="relative flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div>
            <p className="eyebrow">{timeOfDayGreeting()}</p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight">
              Your study workspace
            </h1>
            <p className="mt-4 text-muted-foreground max-w-md leading-relaxed">
              {hasContent
                ? "Continue from a recent study pack, review flashcards, or upload the next lecture."
                : "Upload one lecture to create your first source-cited study pack."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/dashboard/upload">
                <Button className="gap-2">
                  <Upload className="w-4 h-4" />
                  Upload a lecture
                </Button>
              </Link>
              {recentCompleted && (
                <Link href={`/dashboard/results/${recentCompleted.id}`}>
                  <Button variant="outline" className="gap-2">
                    Resume study
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              )}
              <Link href="/dashboard/flashcards">
                <Button variant="outline" className="gap-2">
                  <Layers className="w-4 h-4" />
                  Flashcards
                </Button>
              </Link>
            </div>
          </div>
          <NextActionCard
            sessions={sessions}
            subjects={subjects}
            recent={recentCompleted}
          />
        </div>
      </section>

      <StatsBar
        uploadsThisWeek={uploadsThisWeek}
        uploadLimit={limits.uploadsPerWeek}
        totalSubjects={subjects.length}
        totalSessions={sessions.length}
        plan={plan}
      />

      {plan === "free" && hasContent && <UpgradeBanner />}

      {/* Subjects grid */}
      {subjects.length > 0 && (
        <section>
          <SectionHeader
            title="Your subjects"
            description="Grouped from your uploaded sessions."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.slice(0, 6).map((s) => {
              const sessionsCount = s.session_ids?.length ?? 0;
              return (
                <Link
                  key={s.id}
                  href={`/dashboard/subjects/${s.id}`}
                  className="group block"
                >
                  <Card className="hover-lift relative overflow-hidden h-full">
                    <CardContent className="p-6 space-y-5 relative">
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-md bg-secondary border border-border flex items-center justify-center">
                          <BookOpen
                            className="w-5 h-5 text-primary"
                            strokeWidth={2.5}
                          />
                        </div>
                        <Badge variant="outline">
                          {sessionsCount} {sessionsCount === 1 ? "lecture" : "lectures"}
                        </Badge>
                      </div>
                      <div>
                        <p className="font-bold text-lg tracking-tight truncate">
                          {s.name}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {getDisciplineLabel(s.discipline)}
                        </p>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">
                          Last studied{" "}
                          {s.last_studied
                            ? new Date(s.last_studied).toLocaleDateString()
                            : "—"}
                        </span>
                        <span className="text-primary inline-flex items-center gap-0.5 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                          Open
                          <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Recent sessions / Empty state */}
      {sessions.length === 0 ? (
        <Card className="overflow-hidden">
          <CardContent className="py-16 px-8 text-center space-y-6 relative">
            <div className="relative space-y-6">
              <div className="mx-auto w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Brain className="w-6 h-6 text-primary" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-2xl font-bold heading-brutal">
                  Build your first study pack
                </h3>
                <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                  Upload a lecture, reading or recording. ExamCram will structure
                  the material into a cited revision pack.
                </p>
              </div>
              <Link href="/dashboard/upload">
                <Button size="lg" className="gap-2">
                  <Upload className="w-5 h-5" />
                  Upload your first lecture
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <section>
          <SectionHeader
            title="Recent study packs"
            description="Your last 10 lectures, processed and ready."
            action={
              completedSessions.length > 0 && (
                <Link
                  href="/dashboard/upload"
                  className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1 transition-colors"
                >
                  Upload another <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              )
            }
          />
          <div className="grid gap-3">
            {sessions.slice(0, 10).map((session) => (
              <SessionRow key={session.id} session={session} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function SectionHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-4 mb-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        {description && (
          <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

function SessionRow({ session }: { session: Session }) {
  const status = session.status;
  const statusVariant: Record<string, "success" | "warning" | "destructive" | "info"> = {
    completed: "success",
    failed: "destructive",
    uploading: "info",
    classifying: "warning",
    processing: "warning",
  };

  const isReady = status === "completed";
  const href = isReady
    ? `/dashboard/results/${session.id}`
    : "/dashboard/upload";

  return (
    <Link href={href} className="block group">
      <Card className="hover-lift">
        <CardContent className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-md bg-secondary border border-border flex items-center justify-center flex-shrink-0">
              <FileText className="w-4.5 h-4.5 text-primary" strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm truncate">{session.filename}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(session.created_at).toLocaleDateString()}
                {session.course_code ? ` · ${session.course_code}` : ""}
                {session.discipline ? ` · ${getDisciplineLabel(session.discipline)}` : ""}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <Badge variant={statusVariant[status] || "outline"}>{status}</Badge>
            <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function NextActionCard({
  sessions,
  subjects,
  recent,
}: {
  sessions: Session[];
  subjects: Subject[];
  recent?: Session;
}) {
  // Pick the most useful next action.
  let title = "Upload a lecture";
  let body = "Create a structured study pack from your course material.";
  let icon = <Upload className="w-5 h-5" strokeWidth={2.5} />;
  let href = "/dashboard/upload";
  let cta = "Start uploading";

  if (recent) {
    title = "Resume your study pack";
    body = `Pick up where you left off: ${recent.filename}.`;
    icon = <ArrowRight className="w-5 h-5" strokeWidth={2.5} />;
    href = `/dashboard/results/${recent.id}`;
    cta = "Open study pack";
  }

  if (subjects.length >= 2 && recent) {
    title = "Generate a Night Before sheet";
    body = "Create a concise final review sheet from your uploaded lectures.";
    icon = <Moon className="w-5 h-5" strokeWidth={2.5} />;
    href = "/dashboard/night-before";
    cta = "Generate cheat sheet";
  }

  if (sessions.length >= 3) {
    return (
      <Link href={href} className="block w-full lg:w-80 group">
        <div className="relative overflow-hidden rounded-xl border border-border-strong">
          <div className="surface p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Moon className="w-5 h-5 text-primary" strokeWidth={2.5} />
              </div>
              <div>
                <p className="eyebrow">Next best action</p>
                <p className="text-base font-bold tracking-tight">{title}</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-primary inline-flex items-center gap-1">
                {cta} <ChevronRight className="w-4 h-4" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={href} className="block w-full lg:w-80 group">
      <Card className="hover-lift">
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              {icon}
            </div>
            <div>
              <p className="eyebrow">Next best action</p>
              <p className="text-base font-bold tracking-tight">{title}</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
          <span className="font-semibold text-primary inline-flex items-center gap-1 text-sm">
            {cta} <ChevronRight className="w-4 h-4" />
          </span>
        </CardContent>
      </Card>
    </Link>
  );
}
