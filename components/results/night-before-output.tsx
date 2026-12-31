"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Moon, Trophy, HelpCircle, FileText, AlertOctagon } from "lucide-react";
import { ReadinessGauge } from "./readiness-gauge";
import { ExportToolbar } from "./export-toolbar";
import { SampleNotice } from "./sample-notice";
import type { NightBeforeOutput, ExamBreakdown } from "@/types";

interface NightBeforeDisplayProps {
  output: NightBeforeOutput;
  subjectName: string;
  isSample?: boolean;
}

export function NightBeforeDisplay({ output, subjectName, isSample = false }: NightBeforeDisplayProps) {
  const asBreakdown: ExamBreakdown = {
    need_to_know: output.top_concepts.map((c) => `${c.rank}. ${c.concept}`),
    how_to_answer: output.likely_questions.map((q) => `${q.question} → ${q.answer_framework}`),
    traps: output.avoid_these,
    key_terms: [],
    readiness_score: output.readiness_score,
  };

  return (
    <div id="night-capture" className="space-y-6 max-w-3xl mx-auto">
      {isSample && <SampleNotice />}
      <div className="bg-card border-2 border-primary rounded-md p-6 shadow-brutal text-center space-y-3">
        <div className="w-14 h-14 rounded-sm bg-primary border border-border flex items-center justify-center mx-auto shadow-brutal-sm">
          <Moon className="w-7 h-7 text-primary-foreground" strokeWidth={2.5} />
        </div>
        <div>
          <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
            Visual lockdown · 30 min read
          </p>
          <h2 className="text-3xl font-extrabold heading-brutal mt-1">NIGHT BEFORE</h2>
          <p className="text-sm text-muted-foreground mt-1 font-mono">{subjectName}</p>
        </div>
        {output.readiness_score && (
          <div className="flex justify-center pt-2">
            <ReadinessGauge score={output.readiness_score} />
          </div>
        )}
        <div className="flex justify-center pt-2">
          <ExportToolbar breakdown={asBreakdown} captureTargetId="night-capture" />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Trophy className="w-5 h-5 text-primary" strokeWidth={2.5} />
            Top 10 Most Examinable Concepts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {output.top_concepts.map((item) => (
              <div
                key={item.rank}
                className="flex items-center gap-3 p-2.5 rounded-sm bg-background border border-border"
              >
                <span className="w-7 h-7 rounded-sm bg-primary text-primary-foreground flex items-center justify-center text-xs font-black flex-shrink-0">
                  {item.rank}
                </span>
                <span className="text-sm flex-1">{item.concept}</span>
                <Badge
                  variant={
                    item.confidence > 0.8 ? "high" : item.confidence > 0.5 ? "medium" : "low"
                  }
                >
                  {Math.round(item.confidence * 100)}%
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-blue-400" strokeWidth={2.5} />
            5 Most Likely Questions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {output.likely_questions.map((item, i) => (
              <div key={i} className="p-3 rounded-sm bg-blue-950/40 border border-blue-900">
                <p className="text-sm font-bold">{item.question}</p>
                <p className="text-xs text-blue-300 mt-2 italic">{item.answer_framework}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" strokeWidth={2.5} />
            Formula / Rule Sheet
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-background border border-border rounded-sm p-4 font-mono text-sm space-y-1">
            {output.formula_sheet.map((formula, i) => (
              <p key={i}>
                <span className="text-primary mr-2">{">"}</span>
                {formula}
              </p>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-red-400" strokeWidth={2.5} />
            Avoid These
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {output.avoid_these.map((item, i) => (
              <div
                key={i}
                className="flex items-start gap-2 p-2.5 rounded-sm bg-red-950/40 border border-red-900"
              >
                <span className="text-red-400 font-black">×</span>
                <p className="text-sm">{item}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <p className="text-center text-[10px] text-muted-foreground font-mono uppercase tracking-wider">
        examcram.ai · exam-ready in 10 minutes
      </p>
    </div>
  );
}
