import { supabaseAdmin } from "./supabase";
import type {
  User,
  Session,
  SessionStatus,
  Plan,
  ExamBreakdown,
  PracticeQuestion,
  NightBeforeOutput,
  Subject,
  Discipline,
  DisciplineCategory,
} from "@/types";

// ---- Users ----

export async function getUserByClerkId(clerkId: string): Promise<User | null> {
  const { data, error } = await supabaseAdmin
    .from("users")
    .select("*")
    .eq("clerk_id", clerkId)
    .single();
  if (error) return null;
  return data;
}

export async function createUser(clerkId: string, email: string): Promise<User> {
  const { data, error } = await supabaseAdmin
    .from("users")
    .insert({ clerk_id: clerkId, email, plan: "free", uploads_this_week: 0 })
    .select()
    .single();
  if (error) throw new Error(`Failed to create user: ${error.message}`);
  return data;
}

export async function updateUserPlan(userId: string, plan: Plan): Promise<void> {
  const { error } = await supabaseAdmin
    .from("users")
    .update({ plan })
    .eq("id", userId);
  if (error) throw new Error(`Failed to update plan: ${error.message}`);
}

export async function incrementUploadCount(userId: string): Promise<number> {
  const { data, error } = await supabaseAdmin.rpc("increment_upload_count", {
    user_id_input: userId,
  });
  if (error) throw new Error(`Failed to increment upload count: ${error.message}`);
  return data;
}

export async function resetWeeklyUploads(): Promise<void> {
  const { error } = await supabaseAdmin
    .from("users")
    .update({ uploads_this_week: 0 })
    .neq("plan", "free");
  if (error) throw new Error(`Failed to reset uploads: ${error.message}`);
}

// ---- Sessions ----

export interface CreateSessionOptions {
  university?: string | null;
  courseCode?: string | null;
  burnerMode?: boolean;
  /** Ignored in burner mode, which must never store the lecture text. */
  extractedText?: string;
}

export async function createSession(
  userId: string,
  filename: string,
  contentHash: string,
  options: CreateSessionOptions = {}
): Promise<Session> {
  // Postgres text columns reject NUL characters, which some PDFs contain.
  const extractedText = options.burnerMode
    ? null
    : options.extractedText?.replace(/\u0000/g, "") || null;

  const { data, error } = await supabaseAdmin
    .from("sessions")
    .insert({
      user_id: userId,
      filename,
      content_hash: contentHash,
      status: "uploading" as SessionStatus,
      university: options.university || null,
      course_code: options.courseCode || null,
      burner_mode: options.burnerMode || false,
      extracted_text: extractedText,
    })
    .select()
    .single();
  if (error) throw new Error(`Failed to create session: ${error.message}`);
  return data;
}

export async function updateSessionStatus(
  sessionId: string,
  status: SessionStatus,
  discipline?: Discipline,
  disciplineCategory?: DisciplineCategory
): Promise<void> {
  const update: Record<string, unknown> = { status };
  if (discipline) update.discipline = discipline;
  if (disciplineCategory) update.discipline_category = disciplineCategory;
  const { error } = await supabaseAdmin
    .from("sessions")
    .update(update)
    .eq("id", sessionId);
  if (error) throw new Error(`Failed to update session: ${error.message}`);
}

export async function getSession(sessionId: string): Promise<Session | null> {
  const { data, error } = await supabaseAdmin
    .from("sessions")
    .select("*")
    .eq("id", sessionId)
    .single();
  if (error) return null;
  return data;
}

export async function getUserSessions(userId: string): Promise<Session[]> {
  const { data, error } = await supabaseAdmin
    .from("sessions")
    .select("*")
    .eq("user_id", userId)
    .eq("burner_mode", false)
    .order("created_at", { ascending: false });
  if (error) return [];
  return data || [];
}

/** Delete a session only if `userId` owns it. Returns whether one was deleted. */
export async function deleteOwnSession(
  sessionId: string,
  userId: string
): Promise<boolean> {
  const { data, error } = await supabaseAdmin
    .from("sessions")
    .delete()
    .eq("id", sessionId)
    .eq("user_id", userId)
    .select("id");
  if (error) throw new Error(`Failed to delete session: ${error.message}`);
  return (data?.length ?? 0) > 0;
}

/**
 * Whether AI output for this session may be saved. Never for burner sessions:
 * ai_results is shared by everyone who uploads the same lecture, so it can't be
 * cleaned up per session. A missing session counts as burner, to be safe.
 */
export async function mayStoreResults(sessionId: string): Promise<boolean> {
  const session = await getSession(sessionId);
  return Boolean(session && !session.burner_mode);
}

// ---- AI Results ----

export async function getCachedResult(
  contentHash: string,
  section: string
): Promise<ExamBreakdown | PracticeQuestion[] | NightBeforeOutput | null> {
  const { data, error } = await supabaseAdmin
    .from("ai_results")
    .select("output_json")
    .eq("content_hash", contentHash)
    .eq("section", section)
    .single();
  if (error) return null;
  return data?.output_json;
}

export async function cacheResult(
  contentHash: string,
  section: string,
  outputJson: unknown,
  modelUsed: string
): Promise<void> {
  const { error } = await supabaseAdmin.from("ai_results").upsert(
    {
      content_hash: contentHash,
      section,
      output_json: outputJson,
      model_used: modelUsed,
    },
    { onConflict: "content_hash,section" }
  );
  if (error) throw new Error(`Failed to cache result: ${error.message}`);
}

// ---- Practice Questions ----

export async function storePracticeQuestions(
  sessionId: string,
  questions: PracticeQuestion[]
): Promise<void> {
  const rows = questions.map((q) => ({
    session_id: sessionId,
    question: q.question_text,
    solution: q.full_solution,
    difficulty: q.difficulty,
    source: q.source,
    source_url: q.source_url || null,
    likelihood: q.likelihood,
    type: q.type,
  }));
  const { error } = await supabaseAdmin
    .from("practice_questions")
    .insert(rows);
  if (error) throw new Error(`Failed to store questions: ${error.message}`);
}

export async function getSessionQuestions(
  sessionId: string
): Promise<PracticeQuestion[]> {
  const { data, error } = await supabaseAdmin
    .from("practice_questions")
    .select("*")
    .eq("session_id", sessionId)
    .order("difficulty", { ascending: true });
  if (error) return [];
  return (data || []).map((row) => ({
    id: row.id,
    session_id: row.session_id,
    question_text: row.question,
    type: row.type,
    difficulty: row.difficulty,
    full_solution: row.solution,
    reasoning: "",
    common_errors: [],
    likelihood: row.likelihood,
    source: row.source,
    source_url: row.source_url,
  }));
}

// ---- Scrape Cache ----

export async function getCachedScrape(
  topicHash: string
): Promise<unknown | null> {
  const { data, error } = await supabaseAdmin
    .from("scrape_cache")
    .select("results_json")
    .eq("topic_hash", topicHash)
    .gt("expires_at", new Date().toISOString())
    .single();
  if (error) return null;
  return data?.results_json;
}

export async function cacheScrapeResults(
  topicHash: string,
  discipline: string,
  resultsJson: unknown
): Promise<void> {
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const { error } = await supabaseAdmin.from("scrape_cache").upsert(
    {
      topic_hash: topicHash,
      discipline,
      results_json: resultsJson,
      scraped_at: new Date().toISOString(),
      expires_at: expiresAt,
    },
    { onConflict: "topic_hash" }
  );
  if (error) throw new Error(`Failed to cache scrape: ${error.message}`);
}

// ---- Subjects ----

export async function getUserSubjects(userId: string): Promise<Subject[]> {
  const { data, error } = await supabaseAdmin
    .from("subjects")
    .select("*")
    .eq("user_id", userId)
    .order("last_studied", { ascending: false });
  if (error) return [];
  return data || [];
}

export async function getSubject(subjectId: string): Promise<Subject | null> {
  const { data, error } = await supabaseAdmin
    .from("subjects")
    .select("*")
    .eq("id", subjectId)
    .single();
  if (error) return null;
  return data;
}

export async function upsertSubject(
  userId: string,
  name: string,
  discipline: Discipline,
  sessionId: string
): Promise<Subject> {
  const existing = await supabaseAdmin
    .from("subjects")
    .select("*")
    .eq("user_id", userId)
    .eq("name", name)
    .single();

  if (existing.data) {
    const sessionIds = [...(existing.data.session_ids || []), sessionId];
    const { data, error } = await supabaseAdmin
      .from("subjects")
      .update({
        session_ids: sessionIds,
        last_studied: new Date().toISOString(),
      })
      .eq("id", existing.data.id)
      .select()
      .single();
    if (error) throw new Error(`Failed to update subject: ${error.message}`);
    return data;
  }

  const { data, error } = await supabaseAdmin
    .from("subjects")
    .insert({
      user_id: userId,
      name,
      discipline,
      session_ids: [sessionId],
      last_studied: new Date().toISOString(),
    })
    .select()
    .single();
  if (error) throw new Error(`Failed to create subject: ${error.message}`);
  return data;
}

// ---- Redline state ----

export async function getRedlineState(
  sessionId: string,
  userId: string
): Promise<string[] | null> {
  const { data, error } = await supabaseAdmin
    .from("redline_state")
    .select("redlined_ids")
    .eq("session_id", sessionId)
    .eq("user_id", userId)
    .single();
  if (error) return null;
  return data?.redlined_ids || [];
}

export async function setRedlineState(
  sessionId: string,
  userId: string,
  redlinedIds: string[]
): Promise<void> {
  const { error } = await supabaseAdmin.from("redline_state").upsert(
    {
      session_id: sessionId,
      user_id: userId,
      redlined_ids: redlinedIds,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "session_id,user_id" }
  );
  if (error) throw new Error(`Failed to save redline: ${error.message}`);
}

// ---- Flashcards (spaced repetition) ----

export interface Flashcard {
  id: string;
  user_id: string;
  session_id: string | null;
  front: string;
  back: string;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  next_review_at: string;
  last_reviewed_at: string | null;
  created_at: string;
}

export async function getDueFlashcards(
  userId: string,
  limit: number = 20
): Promise<Flashcard[]> {
  const { data, error } = await supabaseAdmin
    .from("flashcards")
    .select("*")
    .eq("user_id", userId)
    .lte("next_review_at", new Date().toISOString())
    .order("next_review_at", { ascending: true })
    .limit(limit);
  if (error) return [];
  return data || [];
}

export async function getFlashcardById(cardId: string): Promise<Flashcard | null> {
  const { data, error } = await supabaseAdmin
    .from("flashcards")
    .select("*")
    .eq("id", cardId)
    .single();
  if (error) return null;
  return data;
}

export async function getUserFlashcards(userId: string): Promise<Flashcard[]> {
  const { data, error } = await supabaseAdmin
    .from("flashcards")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) return [];
  return data || [];
}

export async function createFlashcards(
  userId: string,
  sessionId: string,
  cards: { front: string; back: string }[]
): Promise<void> {
  if (cards.length === 0) return;
  const rows = cards.map((c) => ({
    user_id: userId,
    session_id: sessionId,
    front: c.front,
    back: c.back,
    ease_factor: 2.5,
    interval_days: 0,
    repetitions: 0,
    next_review_at: new Date().toISOString(),
  }));
  const { error } = await supabaseAdmin.from("flashcards").insert(rows);
  if (error) throw new Error(`Failed to create flashcards: ${error.message}`);
}

export async function updateFlashcardReview(
  cardId: string,
  result: {
    easeFactor: number;
    intervalDays: number;
    repetitions: number;
    nextReviewAt: string;
  }
): Promise<void> {
  const { error } = await supabaseAdmin
    .from("flashcards")
    .update({
      ease_factor: result.easeFactor,
      interval_days: result.intervalDays,
      repetitions: result.repetitions,
      next_review_at: result.nextReviewAt,
      last_reviewed_at: new Date().toISOString(),
    })
    .eq("id", cardId);
  if (error) throw new Error(`Failed to update flashcard: ${error.message}`);
}

// ---- Shared links ----

export interface SharedLink {
  slug: string;
  session_id: string;
  created_by: string;
  expires_at: string | null;
  created_at: string;
}

export async function createSharedLink(opts: {
  slug: string;
  session_id: string;
  created_by: string;
  expires_at?: string | null;
}): Promise<SharedLink> {
  const { data, error } = await supabaseAdmin
    .from("shared_links")
    .insert({
      slug: opts.slug,
      session_id: opts.session_id,
      created_by: opts.created_by,
      expires_at: opts.expires_at || null,
    })
    .select()
    .single();
  if (error) throw new Error(`Failed to create shared link: ${error.message}`);
  return data;
}

export async function getSharedLink(slug: string): Promise<SharedLink | null> {
  const { data, error } = await supabaseAdmin
    .from("shared_links")
    .select("*")
    .eq("slug", slug)
    .single();
  if (error) return null;
  if (data.expires_at && new Date(data.expires_at) < new Date()) return null;
  return data;
}
