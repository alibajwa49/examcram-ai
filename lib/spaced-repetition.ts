import type { Flashcard } from "@/types";

export interface SM2Result {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: string;
}

export function sm2(
  card: Pick<Flashcard, "ease_factor" | "interval_days" | "repetitions">,
  quality: 0 | 1 | 2 | 3 | 4 | 5
): SM2Result {
  let { ease_factor: ef, interval_days: interval, repetitions } = card;

  if (quality < 3) {
    repetitions = 0;
    interval = 1;
  } else {
    if (repetitions === 0) interval = 1;
    else if (repetitions === 1) interval = 6;
    else interval = Math.round(interval * ef);
    repetitions += 1;
  }

  ef = ef + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (ef < 1.3) ef = 1.3;

  const next = new Date();
  next.setDate(next.getDate() + interval);

  return {
    easeFactor: ef,
    intervalDays: interval,
    repetitions,
    nextReviewAt: next.toISOString(),
  };
}

export function toAnkiTsv(cards: Flashcard[]): string {
  const rows = cards.map((c) => {
    const front = c.front.replace(/\t/g, "  ").replace(/\n/g, "<br>");
    const back = c.back.replace(/\t/g, "  ").replace(/\n/g, "<br>");
    return `${front}\t${back}`;
  });
  return rows.join("\n");
}
