// Discipline types
export type Discipline =
  | "stem_math" | "stem_physics" | "stem_chemistry" | "stem_bio" | "stem_cs"
  | "engineering" | "law" | "business_finance" | "business_marketing"
  | "economics" | "medicine" | "nursing" | "psychology"
  | "humanities_history" | "humanities_literature" | "humanities_philosophy"
  | "social_science" | "education" | "other";

export type DisciplineCategory = "stem" | "law" | "business" | "humanities" | "health" | "cs" | "other";

export type Plan = "free" | "student" | "pro";

export type ExamPriority = "HIGH" | "MEDIUM" | "LOW";

export type QuestionDifficulty = 1 | 2 | 3 | 4 | 5;

export type ExamLikelihood = "very_likely" | "likely" | "possible";

export type QuestionSource = "ai" | "scraped";

export type SessionStatus = "uploading" | "classifying" | "processing" | "completed" | "failed";

// Source citation (page or timestamp)
export interface SourceCitation {
  page?: number;
  timestamp?: string;
  raw?: string;
}

// Classification result from /api/classify
export interface ClassificationResult {
  discipline: Discipline;
  confidence: number;
  keywords: string[];
  promptSet: string;
  category: DisciplineCategory;
  isRubric?: boolean;
  rubricWeights?: Array<{ section: string; marks: number }> | null;
}

// Key term with priority
export interface KeyTerm {
  term: string;
  definition: string;
  priority: ExamPriority;
  sourceCitation?: SourceCitation;
}

// Key case (for law)
export interface KeyCase {
  name: string;
  principle: string;
  exam_relevance: "ESSENTIAL" | "IMPORTANT" | "SUPPLEMENTARY";
  sourceCitation?: SourceCitation;
}

// Bullshit Meter item (Section 6 — filler content)
export interface BullshitItem {
  content: string;
  rationale: string;
  sourceCitation?: SourceCitation;
}

// Readiness score
export interface ReadinessScore {
  overall: number;
  sections: { name: string; score: number; total: number }[];
}

// AI processing result sections
export interface ExamBreakdown {
  need_to_know: string[];
  how_to_answer: string[];
  traps: string[];
  key_terms: KeyTerm[];
  key_cases?: KeyCase[];
  bullshit_meter?: { items: BullshitItem[] };
  readiness_score?: ReadinessScore;
}

// Practice question
export interface PracticeQuestion {
  id?: string;
  session_id?: string;
  question_text: string;
  type: string;
  difficulty: QuestionDifficulty;
  full_solution: string;
  reasoning: string;
  common_errors: string[];
  likelihood: ExamLikelihood;
  source: QuestionSource;
  source_url?: string;
  source_name?: string;
}

// Scraped question from web
export interface ScrapedQuestion {
  text: string;
  source_url: string;
  source_name: string;
  type: string;
  scraped_at: string;
  relevance_score?: number;
}

// Night Before mode output
export interface NightBeforeOutput {
  top_concepts: Array<{ rank: number; concept: string; confidence: number }>;
  likely_questions: Array<{ question: string; answer_framework: string }>;
  formula_sheet: string[];
  avoid_these: string[];
  readiness_score?: ReadinessScore;
}

// User from database
export interface User {
  id: string;
  clerk_id: string;
  email: string;
  plan: Plan;
  uploads_this_week: number;
  created_at: string;
}

// Upload session
export interface Session {
  id: string;
  user_id: string;
  filename: string;
  discipline: Discipline | null;
  discipline_category: DisciplineCategory | null;
  status: SessionStatus;
  content_hash: string;
  extracted_text?: string;
  university?: string | null;
  course_code?: string | null;
  burner_mode?: boolean;
  created_at: string;
}

// Subject grouping
export interface Subject {
  id: string;
  user_id: string;
  name: string;
  discipline: Discipline;
  session_ids: string[];
  last_studied: string;
}

// AI result cached entry
export interface AIResult {
  content_hash: string;
  section: string;
  output_json: ExamBreakdown | PracticeQuestion[] | NightBeforeOutput;
  model_used: string;
  created_at: string;
}

// API response wrapper
export interface APIResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

// Upload request
export interface UploadResponse {
  sessionId: string;
  filename: string;
  textLength: number;
  contentHash: string;
  pages?: { pageNumber: number; content: string; timestamp?: string }[];
  kind?: string;
  burnerMode?: boolean;
  university?: string | null;
  courseCode?: string | null;
  extractedText?: string;
}

// Process request
export interface ProcessRequest {
  sessionId: string;
  contentHash: string;
  discipline: Discipline;
  category: DisciplineCategory;
  text: string;
}

// Flashcard (spaced repetition)
export interface Flashcard {
  id: string;
  user_id: string;
  session_id?: string | null;
  front: string;
  back: string;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  next_review_at: string;
  created_at: string;
}

// Shared link
export interface SharedLink {
  slug: string;
  session_id: string;
  created_by: string;
  created_at?: string;
  expires_at?: string | null;
}

// Scrape request
export interface ScrapeRequest {
  topic: string;
  discipline: string;
  keywords: string[];
  count: number;
}

// Tier limits
export interface TierLimits {
  uploadsPerWeek: number;
  practiceQuestions: number;
  nightBeforeMode: boolean;
  scraper: boolean;
  history: boolean;
  pdfExport: boolean;
  mindMap: boolean;
  shareableLinks: boolean;
  ankiExport: boolean;
}

export const TIER_LIMITS: Record<Plan, TierLimits> = {
  free: {
    uploadsPerWeek: 3,
    practiceQuestions: 5,
    nightBeforeMode: false,
    scraper: false,
    history: false,
    pdfExport: false,
    mindMap: true,
    shareableLinks: false,
    ankiExport: false,
  },
  student: {
    uploadsPerWeek: Infinity,
    practiceQuestions: 15,
    nightBeforeMode: true,
    scraper: true,
    history: true,
    pdfExport: true,
    mindMap: true,
    shareableLinks: true,
    ankiExport: true,
  },
  pro: {
    uploadsPerWeek: Infinity,
    practiceQuestions: 15,
    nightBeforeMode: true,
    scraper: true,
    history: true,
    pdfExport: true,
    mindMap: true,
    shareableLinks: true,
    ankiExport: true,
  },
};
