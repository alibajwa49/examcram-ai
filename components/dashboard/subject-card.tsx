import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, Clock, Moon } from "lucide-react";
import Link from "next/link";
import { getDisciplineLabel } from "@/lib/utils";
import type { Subject } from "@/types";

interface SubjectCardProps {
  subject: Subject;
}

export function SubjectCard({ subject }: SubjectCardProps) {
  const sessionCount = subject.session_ids?.length || 0;
  const lastStudied = new Date(subject.last_studied);
  const daysAgo = Math.floor(
    (Date.now() - lastStudied.getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-base">{subject.name}</CardTitle>
          <Badge variant="outline">{getDisciplineLabel(subject.discipline)}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5" />
            {sessionCount} lecture{sessionCount !== 1 ? "s" : ""}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {daysAgo === 0 ? "Today" : `${daysAgo}d ago`}
          </span>
        </div>

        <div className="flex gap-2">
          <Link href={`/dashboard/subject/${subject.id}`} className="flex-1">
            <Button variant="outline" size="sm" className="w-full">
              View
            </Button>
          </Link>
          {sessionCount >= 3 && (
            <Link href={`/dashboard/night-before?subject=${subject.id}`}>
              <Button variant="gradient" size="sm" className="gap-1">
                <Moon className="w-3.5 h-3.5" />
                Night Before
              </Button>
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
