import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  Target,
  AlertTriangle,
  GraduationCap,
  Moon,
  ArrowRight,
  Check,
  Eye,
  Lock,
  Layers,
  FileText,
  SearchCheck,
  PanelTop,
  Brain,
} from "lucide-react";

const features = [
  {
    icon: BookOpen,
    title: "Need to know",
    description:
      "Strips the fluff. Points carry [p.XX] tags so you can check them against your upload.",
  },
  {
    icon: Target,
    title: "How to answer",
    description:
      "Discipline-specific strategies: IRAC for law, step-by-step for STEM, scaffolds for humanities.",
  },
  {
    icon: AlertTriangle,
    title: "Common traps",
    description: "Know the mistakes before you make them. Mark-losing errors, surfaced.",
  },
  {
    icon: GraduationCap,
    title: "Key terms & cases",
    description:
      "Auto-extracted glossary with HIGH/MEDIUM/LOW priority flags. Know what to memorise first.",
  },
  {
    icon: GraduationCap,
    title: "Practice questions",
    description:
      "AI-generated exam-style questions, plus related material found on MIT OCW, Reddit and StudyLib.",
  },
  {
    icon: Moon,
    title: "Night Before mode",
    description:
      "One-click subject consolidation. Your entire semester into a single cram sheet.",
  },
  {
    icon: Layers,
    title: "Smart flashcards",
    description:
      "Spaced repetition built in. Export to Anki in one click. Memorise without burning out.",
  },
  {
    icon: Eye,
    title: "Easy to check",
    description:
      "Citations point to pages in your upload. Any that name a page that doesn't exist are removed.",
  },
  {
    icon: Lock,
    title: "Burner mode",
    description:
      "Ephemeral processing. File never stored. Session auto-deletes after 1 hour.",
  },
];

const disciplines = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Computer Science",
  "Engineering",
  "Law",
  "Finance",
  "Accounting",
  "Marketing",
  "Economics",
  "Medicine",
  "Nursing",
  "Psychology",
  "History",
  "Literature",
  "Philosophy",
  "Sociology",
  "Political Science",
  "Education",
];

const pricing = [
  {
    name: "Free",
    price: "$0",
    period: "/forever",
    features: [
      "3 uploads/week",
      "Full breakdown + citations",
      "5 practice questions",
      "Mind maps",
      "Burner mode",
    ],
    cta: "Start free",
    popular: false,
  },
  {
    name: "Student",
    price: "$8",
    period: "/month",
    altPrice: "$59/semester",
    features: [
      "Unlimited uploads",
      "15 practice questions",
      "Night Before mode",
      "Exam material found online",
      "Subject dashboard & history",
      "PDF/PNG export",
      "Voice-to-Cram",
      "Anki export",
    ],
    cta: "Start trial",
    popular: true,
  },
  {
    name: "Pro",
    price: "$18",
    period: "/month",
    altPrice: "$99/semester",
    features: [
      "Everything in Student",
      "Shareable output links",
      "Bulk upload (10 PDFs)",
      "Priority processing queue",
      "No watermark on exports",
    ],
    cta: "Go Pro",
    popular: false,
  },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <header className="fixed top-0 left-0 right-0 z-50 surface-glass border-b border-border/60">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md bg-primary/12 border border-primary/25 flex items-center justify-center">
              <Brain className="w-4 h-4 text-primary" strokeWidth={2.5} />
            </div>
            <span className="font-bold text-base tracking-tight">
              Exam<span className="text-primary">Cram</span>
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-2">
              Features
            </a>
            <a href="#how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-2">
              How it works
            </a>
            <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-2">
              Pricing
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link href="/dashboard/upload">
              <Button size="sm" className="gap-1.5">
                Start
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="relative pt-36 pb-20 px-4">
        <div className="absolute inset-0 hero-grid opacity-35 pointer-events-none" />
        <div className="container mx-auto max-w-6xl relative">
          <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-12 items-center">
            <div>
              <div className="inline-flex items-center rounded-md border border-border bg-card px-3 py-1 text-xs text-muted-foreground mb-6">
                Source-cited study packs for university exams
              </div>
              <h1 className="heading-display text-5xl sm:text-6xl md:text-7xl">
                Study from the material you were actually given.
          </h1>

              <p className="mt-7 text-lg sm:text-xl text-muted-foreground max-w-2xl leading-relaxed">
                Upload lectures, slides, readings, recordings or a YouTube link.
                ExamCram turns them into a clean study pack with citations,
                answer scaffolds, practice questions, flashcards and a final-night
                summary.
              </p>

              <div className="mt-9 flex flex-col sm:flex-row items-start gap-3">
                <Link href="/dashboard/upload">
                  <Button size="xl" className="gap-2 w-full sm:w-auto">
                    Upload a lecture
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
                <Link href="#how-it-works">
                  <Button size="xl" variant="outline" className="w-full sm:w-auto">
                    See what it creates
                  </Button>
                </Link>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                Free for 3 uploads a week. No credit card required.
              </p>
            </div>
            <HeroPreview />
          </div>
        </div>
      </section>

      {/* Disciplines marquee */}
      <section className="py-8 overflow-hidden border-y border-border/50 bg-background/50">
        <div className="flex animate-[scroll_45s_linear_infinite] gap-10 w-max">
          {[...disciplines, ...disciplines].map((d, i) => (
            <span
              key={i}
              className="text-xs sm:text-sm text-muted-foreground whitespace-nowrap font-mono uppercase tracking-[0.18em]"
            >
              {d}
            </span>
          ))}
        </div>
      </section>

      <section className="py-24 px-4 relative" id="features">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <Badge variant="outline" className="mb-4">
              What the study pack contains
            </Badge>
            <h2 className="heading-display text-4xl sm:text-5xl">
              A structured pack, not another wall of notes.
            </h2>
            <p className="mt-4 text-muted-foreground text-lg leading-relaxed">
              Each section is designed to answer one exam-prep question: what
              matters, how to answer it, where mistakes happen, and what to practise.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={feature.title}
                  className="group hover-lift overflow-hidden"
                >
                  <CardContent className="p-6 space-y-4">
                    <div className="w-10 h-10 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" strokeWidth={2.25} />
                    </div>
                    <h3 className="font-bold text-lg tracking-tight">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-24 px-4 border-t border-border/60" id="how-it-works">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <Badge variant="outline" className="mb-4">
              How it works
            </Badge>
            <h2 className="heading-display text-4xl sm:text-5xl">
              From upload to revision plan.
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                step: "01",
                icon: FileText,
                title: "Upload anything",
                desc: "PDF, DOCX, PPTX, image, audio, video, or a YouTube link. Drop it in.",
              },
              {
                step: "02",
                icon: SearchCheck,
                title: "Extract and classify",
                desc: "The app detects the subject area, pulls out examinable material and keeps citations attached.",
              },
              {
                step: "03",
                icon: PanelTop,
                title: "Study from one place",
                desc: "Review the pack, generate practice, export flashcards or create a final-night summary.",
              },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative group rounded-lg surface p-6 space-y-4 hover-lift overflow-hidden"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="flex items-center justify-between relative">
                    <div className="w-10 h-10 rounded-md bg-secondary border border-border flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" strokeWidth={2.25} />
                    </div>
                    <span className="font-mono text-sm text-muted-foreground tracking-wider">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold tracking-tight">{item.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-24 px-4 border-t border-border/60" id="pricing">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <Badge variant="outline" className="mb-4">
              Pricing
            </Badge>
            <h2 className="heading-display text-4xl sm:text-5xl">
              Start free. Upgrade when it becomes part of your routine.
            </h2>
            <p className="mt-4 text-muted-foreground text-lg">
              Keep the free plan for occasional uploads, or unlock unlimited
              revision tools during semester.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {pricing.map((tier) => (
              <div
                key={tier.name}
                className={
                  tier.popular
                    ? "relative gradient-border rounded-lg"
                    : "relative"
                }
              >
                <Card
                  className={
                    tier.popular
                      ? "relative overflow-hidden border-transparent bg-card"
                      : "relative overflow-hidden hover-lift"
                  }
                >
                  {tier.popular && (
                    <div className="absolute top-0 left-0 right-0 bg-secondary text-foreground text-[10px] font-semibold uppercase tracking-[0.2em] text-center py-1.5">
                      For regular study
                    </div>
                  )}
                  <CardContent className={`p-7 space-y-6 ${tier.popular ? "pt-12" : ""}`}>
                    <div>
                      <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                        {tier.name}
                      </h3>
                      <div className="mt-3 flex items-baseline gap-1">
                        <span className="text-5xl font-bold tracking-tight">
                          {tier.price}
                        </span>
                        <span className="text-muted-foreground text-sm">{tier.period}</span>
                      </div>
                      {tier.altPrice && (
                        <p className="text-xs text-muted-foreground mt-2">
                          or {tier.altPrice}
                        </p>
                      )}
                    </div>
                    <ul className="space-y-2.5">
                      {tier.features.map((f) => (
                        <li
                          key={f}
                          className="flex items-start gap-2.5 text-sm leading-relaxed"
                        >
                          <span className="mt-0.5 inline-flex w-4 h-4 rounded-sm bg-primary/12 items-center justify-center flex-shrink-0">
                            <Check
                              className="w-2.5 h-2.5 text-primary"
                              strokeWidth={3}
                            />
                          </span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <Link href="/dashboard/upload" className="block">
                      <Button
                        variant={tier.popular ? "default" : "outline"}
                        className="w-full"
                      >
                        {tier.cta}
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="relative overflow-hidden rounded-xl surface p-10 sm:p-14 text-center border border-border-strong">
            <div className="relative space-y-6">
              <h2 className="heading-display text-4xl sm:text-5xl">
                Make a study pack from your next lecture.
              </h2>
              <p className="text-muted-foreground text-lg max-w-xl mx-auto">
                Start with one upload. If it helps, keep building a subject
                library throughout the semester.
              </p>
              <div className="pt-2">
                <Link href="/dashboard/upload">
                  <Button size="xl" className="gap-2">
                    Start free
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/60 py-10 px-4">
        <div className="container mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-primary/12 border border-primary/20 flex items-center justify-center">
              <Brain className="w-3.5 h-3.5 text-primary" strokeWidth={2.5} />
            </div>
            <span className="font-bold text-sm">ExamCram</span>
          </div>
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} ExamCram AI. Built for students.
          </p>
          <div className="flex gap-6 text-xs text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">
              Privacy
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              Terms
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function HeroPreview() {
  return (
    <div className="rounded-xl surface-strong shadow-soft-lg overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border/60 bg-card-elevated/50">
        <div>
          <p className="eyebrow">Preview</p>
          <p className="text-sm font-semibold mt-1">Microeconomics - Week 9</p>
        </div>
        <span className="text-xs text-muted-foreground">Readiness 82%</span>
      </div>

      <div className="grid sm:grid-cols-[0.9fr_1.1fr]">
        <div className="p-6 sm:p-8 border-b sm:border-b-0 sm:border-r border-border/60">
          <p className="eyebrow">Study focus</p>
          <h3 className="mt-2 text-2xl font-bold tracking-tight">
            Market Failure & Externalities
          </h3>

          <div className="mt-6 space-y-3">
            {[
              { label: "Concepts", v: 92 },
              { label: "Practice", v: 76 },
              { label: "Flashcards", v: 68 },
            ].map((m) => (
              <div key={m.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{m.label}</span>
                  <span className="tabular-nums font-semibold">{m.v}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${m.v}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="inline-flex items-center gap-1 rounded-md border border-border bg-card p-1 mb-6">
            {["Know", "Answer", "Traps", "Practice"].map((t, i) => (
              <span
                key={t}
                className={
                  "rounded-sm px-3 py-1 text-xs font-semibold " +
                  (i === 0 ? "bg-secondary text-foreground" : "text-muted-foreground")
                }
              >
                {t}
              </span>
            ))}
          </div>
          <div className="space-y-3">
            {[
              {
                k: "Negative externalities",
                v: "Marginal social cost is greater than marginal private cost. The standard correction is a Pigouvian tax.",
                cite: "[p.12]",
              },
              {
                k: "Coase theorem",
                v: "If property rights are clear and transaction costs are low, parties can bargain to an efficient outcome.",
                cite: "[p.18]",
              },
              {
                k: "Pigouvian tax",
                v: "Set the tax equal to the marginal external cost at the efficient output level.",
                cite: "[p.21]",
              },
            ].map((row) => (
              <div
                key={row.k}
                className="rounded-md border border-border/70 p-3 hover:border-border-strong transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold">{row.k}</p>
                  <span className="text-citation">{row.cite}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  {row.v}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
            </div>
  );
}
