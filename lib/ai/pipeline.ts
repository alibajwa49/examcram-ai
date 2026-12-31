import { callClaude, callClassifier, parseJSONResponse } from "./client";
import { CLASSIFICATION_PROMPT } from "./prompts/classify";
import { STEM_EXAM_PROMPT, STEM_PRACTICE_PROMPT } from "./prompts/exam-stem";
import { LAW_EXAM_PROMPT, LAW_PRACTICE_PROMPT } from "./prompts/exam-law";
import { BUSINESS_EXAM_PROMPT, BUSINESS_PRACTICE_PROMPT } from "./prompts/exam-business";
import { HUMANITIES_EXAM_PROMPT, HUMANITIES_PRACTICE_PROMPT } from "./prompts/exam-humanities";
import { HEALTH_EXAM_PROMPT, HEALTH_PRACTICE_PROMPT } from "./prompts/exam-health";
import { CS_EXAM_PROMPT, CS_PRACTICE_PROMPT } from "./prompts/exam-cs";
import { GENERAL_EXAM_PROMPT, GENERAL_PRACTICE_PROMPT } from "./prompts/exam-general";
import { NIGHT_BEFORE_PROMPT } from "./prompts/night-before";
import { BULLSHIT_METER_PROMPT, READINESS_SCORE_PROMPT } from "./prompts/bullshit-meter";
import { getDisciplineCategory } from "@/lib/utils";
import { buildLabelledSource, removeUnknownCitations } from "@/lib/citations";
import type { ExtractedPage } from "@/lib/pdf/parser";
import type {
  ClassificationResult,
  ExamBreakdown,
  PracticeQuestion,
  NightBeforeOutput,
  Discipline,
  DisciplineCategory,
  BullshitItem,
  ReadinessScore,
} from "@/types";

const EXAM_PROMPTS: Record<string, string> = {
  "exam-stem": STEM_EXAM_PROMPT,
  "exam-law": LAW_EXAM_PROMPT,
  "exam-business": BUSINESS_EXAM_PROMPT,
  "exam-humanities": HUMANITIES_EXAM_PROMPT,
  "exam-health": HEALTH_EXAM_PROMPT,
  "exam-cs": CS_EXAM_PROMPT,
  "exam-general": GENERAL_EXAM_PROMPT,
};

const PRACTICE_PROMPTS: Record<string, string> = {
  "exam-stem": STEM_PRACTICE_PROMPT,
  "exam-law": LAW_PRACTICE_PROMPT,
  "exam-business": BUSINESS_PRACTICE_PROMPT,
  "exam-humanities": HUMANITIES_PRACTICE_PROMPT,
  "exam-health": HEALTH_PRACTICE_PROMPT,
  "exam-cs": CS_PRACTICE_PROMPT,
  "exam-general": GENERAL_PRACTICE_PROMPT,
};

export async function classifyContent(text: string): Promise<ClassificationResult> {
  const sample = text.slice(0, 3000);
  const response = await callClassifier(CLASSIFICATION_PROMPT, sample);
  const result = JSON.parse(response) as Omit<ClassificationResult, "category">;
  return {
    ...result,
    category: getDisciplineCategory(result.discipline as Discipline),
  };
}

export interface ProcessContext {
  university?: string | null;
  courseCode?: string | null;
  contentKind?: string;
  rubricWeights?: Array<{ section: string; marks: number }> | null;
}

function buildContextPreamble(ctx?: ProcessContext): string {
  if (!ctx) return "";
  const bits: string[] = [];
  if (ctx.university) bits.push(`University: ${ctx.university}`);
  if (ctx.courseCode) bits.push(`Course code: ${ctx.courseCode}`);
  if (ctx.contentKind && ctx.contentKind !== "pdf" && ctx.contentKind !== "txt") {
    bits.push(`Source type: ${ctx.contentKind}`);
  }
  if (ctx.rubricWeights && ctx.rubricWeights.length > 0) {
    const weights = ctx.rubricWeights
      .map((w) => `${w.section} = ${w.marks}`)
      .join(", ");
    bits.push(`RUBRIC WEIGHTS (weigh outputs proportionally): ${weights}`);
  }
  if (bits.length === 0) return "";
  return `INSTITUTIONAL CONTEXT:\n${bits.join("\n")}\n\nUse this context where relevant (e.g. match the examination style and conventions of this institution / course).\n\n---\n\n`;
}

export async function processContent(
  pages: ExtractedPage[],
  promptSet: string,
  ctx?: ProcessContext
): Promise<ExamBreakdown> {
  const systemPrompt = EXAM_PROMPTS[promptSet] || EXAM_PROMPTS["exam-general"];
  const source = buildLabelledSource(pages, 12000);
  const preamble = buildContextPreamble(ctx);
  const response = await callClaude(systemPrompt, preamble + source.text, {
    maxTokens: 4096,
    temperature: 0.2,
  });
  return removeUnknownCitations(
    parseJSONResponse<ExamBreakdown>(response),
    source.known
  );
}

export async function generateBullshitMeter(
  pages: ExtractedPage[],
  ctx?: ProcessContext
): Promise<{ items: BullshitItem[] }> {
  const source = buildLabelledSource(pages, 10000);
  const preamble = buildContextPreamble(ctx);
  try {
    const response = await callClaude(BULLSHIT_METER_PROMPT, preamble + source.text, {
      maxTokens: 1500,
      temperature: 0.3,
    });
    return removeUnknownCitations(
      parseJSONResponse<{ items: BullshitItem[] }>(response),
      source.known
    );
  } catch (err) {
    console.error("Bullshit meter failed:", err);
    return { items: [] };
  }
}

export async function generateReadinessScore(
  text: string,
  breakdown: ExamBreakdown
): Promise<ReadinessScore> {
  try {
    const summary = JSON.stringify({
      need_to_know_count: breakdown.need_to_know?.length || 0,
      how_to_answer_count: breakdown.how_to_answer?.length || 0,
      traps_count: breakdown.traps?.length || 0,
      key_terms_count: breakdown.key_terms?.length || 0,
    });
    const input = `LECTURE SAMPLE:\n${text.slice(0, 6000)}\n\n---\n\nBREAKDOWN SUMMARY: ${summary}`;
    const response = await callClaude(READINESS_SCORE_PROMPT, input, {
      maxTokens: 500,
      temperature: 0.2,
    });
    return parseJSONResponse<ReadinessScore>(response);
  } catch (err) {
    console.error("Readiness score failed:", err);
    return {
      overall: 55,
      sections: [
        { name: "Coverage", score: 55, total: 100 },
        { name: "Depth", score: 55, total: 100 },
        { name: "Practice readiness", score: 50, total: 100 },
        { name: "Trap awareness", score: 60, total: 100 },
      ],
    };
  }
}

export async function processContentFull(
  text: string,
  pages: ExtractedPage[],
  promptSet: string,
  ctx?: ProcessContext
): Promise<ExamBreakdown> {
  const [breakdown, bullshit] = await Promise.all([
    processContent(pages, promptSet, ctx),
    generateBullshitMeter(pages, ctx),
  ]);

  const readiness = await generateReadinessScore(text, breakdown);

  return {
    ...breakdown,
    bullshit_meter: bullshit,
    readiness_score: readiness,
  };
}

export async function generatePracticeQuestions(
  text: string,
  promptSet: string,
  count: number,
  ctx?: ProcessContext
): Promise<PracticeQuestion[]> {
  const systemPrompt = (PRACTICE_PROMPTS[promptSet] || PRACTICE_PROMPTS["exam-general"])
    .replace("{count}", String(count));
  const truncatedText = text.slice(0, 8000);
  const preamble = buildContextPreamble(ctx);
  const response = await callClaude(systemPrompt, preamble + truncatedText, {
    maxTokens: 6000,
    temperature: 0.4,
  });
  const questions = parseJSONResponse<PracticeQuestion[]>(response);
  return questions.map((q) => ({ ...q, source: "ai" as const }));
}

export async function generateNightBeforeOutput(
  combinedText: string,
  _category: DisciplineCategory,
  ctx?: ProcessContext
): Promise<NightBeforeOutput> {
  const truncatedText = combinedText.slice(0, 20000);
  const preamble = buildContextPreamble(ctx);
  const response = await callClaude(NIGHT_BEFORE_PROMPT, preamble + truncatedText, {
    maxTokens: 3000,
    temperature: 0.2,
  });
  return parseJSONResponse<NightBeforeOutput>(response);
}
