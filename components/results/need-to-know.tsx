import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle } from "lucide-react";
import { RedlineItem } from "./redline-item";

interface NeedToKnowSectionProps {
  items: string[];
}

export function NeedToKnowSection({ items }: NeedToKnowSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
            <CheckCircle className="w-4.5 h-4.5 text-primary" strokeWidth={2.5} />
          </span>
          What you actually need to know
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {items.map((item, i) => (
            <RedlineItem
              key={i}
              id={`need-${i}`}
              text={item}
              index={i}
              accentClass="bg-primary/15 text-primary"
            />
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
