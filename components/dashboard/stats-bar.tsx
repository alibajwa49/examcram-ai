import { Card, CardContent } from "@/components/ui/card";
import { Upload, BookOpen, Brain, Sparkles } from "lucide-react";

interface StatsBarProps {
  uploadsThisWeek: number;
  uploadLimit: number;
  totalSubjects: number;
  totalSessions: number;
  plan: string;
}

export function StatsBar({
  uploadsThisWeek,
  uploadLimit,
  totalSubjects,
  totalSessions,
  plan,
}: StatsBarProps) {
  const stats = [
    {
      label: "Uploads this week",
      value: `${uploadsThisWeek}/${uploadLimit === Infinity ? "\u221E" : uploadLimit}`,
      icon: Upload,
    },
    {
      label: "Subjects",
      value: totalSubjects,
      icon: BookOpen,
    },
    {
      label: "Lectures processed",
      value: totalSessions,
      icon: Brain,
    },
    {
      label: "Plan",
      value: plan.charAt(0).toUpperCase() + plan.slice(1),
      icon: Sparkles,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.label} className="hover-lift">
            <CardContent className="p-4 sm:p-5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-secondary border border-border flex items-center justify-center flex-shrink-0">
                <Icon className="w-5 h-5 text-primary" strokeWidth={2.5} />
              </div>
              <div className="min-w-0">
                <p className="text-xl sm:text-2xl font-bold tracking-tight tabular-nums truncate">
                  {stat.value}
                </p>
                <p className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-[0.14em] truncate">
                  {stat.label}
                </p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
