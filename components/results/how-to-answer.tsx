import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Target } from "lucide-react";
import { RedlineItem } from "./redline-item";

interface HowToAnswerSectionProps {
  items: string[];
}

export function HowToAnswerSection({ items }: HowToAnswerSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <span className="w-8 h-8 rounded-sm bg-blue-500 border border-border flex items-center justify-center shadow-brutal-sm">
            <Target className="w-4 h-4 text-white" strokeWidth={2.5} />
          </span>
          How to Approach Exam Questions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ol className="space-y-3">
          {items.map((item, i) => (
            <RedlineItem
              key={i}
              id={`how-${i}`}
              text={item}
              index={i}
              accentClass="bg-blue-950 text-blue-400"
            />
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}
