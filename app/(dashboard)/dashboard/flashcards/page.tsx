"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft,
  Brain,
  Download,
  Layers,
  RefreshCcw,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import type { Flashcard } from "@/types";

export default function FlashcardsPage() {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/flashcards");
      const data = await res.json();
      if (data.success) {
        setCards(data.data || []);
        setIdx(0);
        setRevealed(false);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const current = cards[idx];
  const remaining = Math.max(cards.length - idx, 0);
  const progress = cards.length > 0 ? (idx / cards.length) * 100 : 0;

  const rate = async (quality: 0 | 3 | 4 | 5) => {
    if (!current) return;
    try {
      await fetch("/api/flashcards", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cardId: current.id, quality }),
      });
    } catch {
      // ignore
    }
    setRevealed(false);
    setIdx((i) => i + 1);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <p className="eyebrow">Spaced repetition</p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Flashcards
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={load}
            aria-label="Refresh"
          >
            <RefreshCcw className="w-4 h-4" />
          </Button>
          <a href="/api/flashcards/export">
            <Button variant="outline" size="sm" className="gap-1.5">
              <Download className="w-4 h-4" />
              Anki TSV
            </Button>
          </a>
        </div>
      </div>

      {/* Progress */}
      {cards.length > 0 && current && (
        <div className="mb-6 flex items-center gap-4">
          <Progress value={progress} className="flex-1" />
          <span className="text-xs text-muted-foreground tabular-nums">
            {idx + 1} / {cards.length}
          </span>
        </div>
      )}

      {loading ? (
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-sm text-muted-foreground">Loading your queue...</p>
          </CardContent>
        </Card>
      ) : !current ? (
        <Card className="overflow-hidden">
          <CardContent className="py-16 text-center space-y-5 relative">
            <div className="relative space-y-5">
              <div className="mx-auto w-14 h-14 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center">
                <Brain
                  className="w-6 h-6 text-emerald-300"
                  strokeWidth={2.5}
                />
              </div>
              <div>
                <h2 className="text-2xl font-bold tracking-tight">All caught up!</h2>
                <p className="text-sm text-muted-foreground mt-1.5 max-w-sm mx-auto">
                  Nothing due right now. Come back tomorrow or generate more cards from
                  your study packs.
                </p>
              </div>
              <Link href="/dashboard/upload">
                <Button className="gap-2">
                  <Sparkles className="w-4 h-4" />
                  Build a new study pack
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="relative rounded-2xl border border-border-strong">
          <div className="rounded-2xl surface p-7 sm:p-10 space-y-6 text-center">
            <div className="flex items-center justify-center gap-2">
              <Layers className="w-3.5 h-3.5 text-primary" />
              <p className="eyebrow">
                {remaining} {remaining === 1 ? "card" : "cards"} due
              </p>
            </div>

            <p className="text-xl sm:text-2xl font-bold tracking-tight leading-snug">
              {current.front}
            </p>

            {revealed ? (
              <>
                <div className="h-px bg-border" />
                <p className="text-base text-foreground/90 leading-relaxed">
                  {current.back}
                </p>
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  <Button variant="outline" onClick={() => rate(0)}>
                    Again
                  </Button>
                  <Button variant="outline" onClick={() => rate(3)}>
                    Hard
                  </Button>
                  <Button variant="secondary" onClick={() => rate(4)}>
                    Good
                  </Button>
                  <Button onClick={() => rate(5)}>
                    Easy
                  </Button>
                </div>
              </>
            ) : (
              <Button
                variant="default"
                size="lg"
                onClick={() => setRevealed(true)}
                className="gap-2"
              >
                Reveal answer
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
