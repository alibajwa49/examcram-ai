import { callClaude } from "@/lib/ai/client";
import type { ScrapeResult } from "./types";

export interface FilteredQuestion {
  question: ScrapeResult;
  relevance_score: number;
  keep: boolean;
}

export async function filterScrapedQuestions(
  questions: ScrapeResult[],
  topic: string,
  discipline: string
): Promise<FilteredQuestion[]> {
  if (questions.length === 0) return [];

  const prompt = `Given these scraped exam-related content items, score each one's relevance to the topic "${topic}" in the discipline "${discipline}" on a scale of 0.0 to 1.0. Only return items scoring above 0.5.

Content items:
${questions.map((q, i) => `[${i}] ${q.text.slice(0, 200)}`).join("\n")}

Return valid JSON array:
[{"index": 0, "relevance_score": 0.8, "keep": true}]`;

  try {
    const response = await callClaude(
      "You are a relevance scorer for educational content. Return only valid JSON.",
      prompt,
      { maxTokens: 1000, temperature: 0.1 }
    );

    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return questions.map((q) => ({ question: q, relevance_score: 0.5, keep: true }));

    const scores: Array<{ index: number; relevance_score: number; keep: boolean }> = JSON.parse(jsonMatch[0]);

    return questions.map((q, i) => {
      const score = scores.find((s) => s.index === i);
      return {
        question: q,
        relevance_score: score?.relevance_score ?? 0.5,
        keep: score?.keep ?? true,
      };
    });
  } catch {
    return questions.map((q) => ({ question: q, relevance_score: 0.5, keep: true }));
  }
}
