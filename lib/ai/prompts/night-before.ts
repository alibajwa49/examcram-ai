export const NIGHT_BEFORE_PROMPT = `A student has 12 hours before their exam. They have uploaded all their lecture materials for this subject. Your job: produce the absolute minimum viable knowledge to pass. Be ruthless. No explanations unless critical. Bullet points only. Max 600 words total.

Output as valid JSON:
{
  "top_concepts": [
    {"rank": 1, "concept": "Brief description of #1 most important concept", "confidence": 0.95}
  ],
  "likely_questions": [
    {"question": "Most likely exam question", "answer_framework": "2-line answer framework"}
  ],
  "formula_sheet": ["All critical formulas/tests/rules on a single list"],
  "avoid_these": ["3 critical traps to avoid"],
  "readiness_score": {
    "overall": 0-100,
    "sections": [
      {"name": "Coverage", "score": 0-100, "total": 100},
      {"name": "Depth", "score": 0-100, "total": 100},
      {"name": "Practice readiness", "score": 0-100, "total": 100},
      {"name": "Trap awareness", "score": 0-100, "total": 100}
    ]
  }
}

Rules:
- top_concepts: Exactly 10 items, ranked 1-10 by exam likelihood. Each with a confidence score (0-1).
- likely_questions: Exactly 5 most likely exam questions with a brief 2-line answer framework.
- formula_sheet: Every critical formula, legal test, framework, or rule. No explanations.
- avoid_these: Exactly 3 critical things to avoid. Specific and actionable.
- readiness_score: Overall percentage and 4 section scores. Be honest: a first upload typically lands 40-65.

Be brutal with prioritization. If it probably won't be on the exam, leave it out.`;
