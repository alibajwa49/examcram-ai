import { describe, it, expect } from "vitest";
import { sm2, toAnkiTsv } from "@/lib/spaced-repetition";

const base = { ease_factor: 2.5, interval_days: 0, repetitions: 0 };

describe("sm2", () => {
  it("resets to 1 day on failed recall (quality<3)", () => {
    const r = sm2({ ...base, repetitions: 3, interval_days: 10 }, 1);
    expect(r.intervalDays).toBe(1);
    expect(r.repetitions).toBe(0);
  });

  it("first successful review schedules 1 day", () => {
    const r = sm2(base, 5);
    expect(r.intervalDays).toBe(1);
    expect(r.repetitions).toBe(1);
  });

  it("second successful review schedules 6 days", () => {
    const r = sm2({ ...base, repetitions: 1, interval_days: 1 }, 5);
    expect(r.intervalDays).toBe(6);
  });

  it("keeps ease factor above 1.3 floor", () => {
    let card = { ...base };
    for (let i = 0; i < 20; i++) {
      const r = sm2(card, 0);
      card = {
        ease_factor: r.easeFactor,
        interval_days: r.intervalDays,
        repetitions: r.repetitions,
      };
    }
    expect(card.ease_factor).toBeGreaterThanOrEqual(1.3);
  });
});

describe("toAnkiTsv", () => {
  it("emits tab-separated rows with <br> newlines", () => {
    const now = new Date().toISOString();
    const tsv = toAnkiTsv([
      {
        id: "1",
        user_id: "u",
        session_id: null,
        front: "Front\nline 2",
        back: "Back",
        ease_factor: 2.5,
        interval_days: 1,
        repetitions: 0,
        next_review_at: now,
        created_at: now,
      },
    ]);
    expect(tsv).toBe("Front<br>line 2\tBack");
  });
});
