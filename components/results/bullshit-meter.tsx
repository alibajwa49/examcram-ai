"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2 } from "lucide-react";
import { CitationChip } from "./citation-chip";
import type { BullshitItem } from "@/types";

interface BullshitMeterProps {
  items: BullshitItem[];
}

export function BullshitMeter({ items }: BullshitMeterProps) {
  if (!items || items.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <span className="w-8 h-8 rounded-sm bg-zinc-700 border border-border flex items-center justify-center shadow-brutal-sm">
              <Trash2 className="w-4 h-4 text-white" strokeWidth={2.5} />
            </span>
            Bullshit Meter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground font-mono">
            {`// No obvious filler detected. Professor kept it tight.`}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <span className="w-8 h-8 rounded-sm bg-zinc-700 border border-border flex items-center justify-center shadow-brutal-sm">
            <Trash2 className="w-4 h-4 text-white" strokeWidth={2.5} />
          </span>
          Bullshit Meter
        </CardTitle>
        <p className="text-xs text-muted-foreground font-mono mt-2">
          {`// Content unlikely to appear on the exam. Skip if short on time.`}
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {items.map((item, i) => (
            <div
              key={i}
              className="p-3 rounded-sm bg-zinc-900/60 border border-zinc-800 opacity-80 hover:opacity-100 transition-opacity"
            >
              <p className="text-sm line-through text-zinc-500">
                {item.content}
                <CitationChip citation={item.sourceCitation} />
              </p>
              <p className="text-xs text-zinc-400 mt-2 font-mono">
                <span className="text-primary">why:</span> {item.rationale}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
