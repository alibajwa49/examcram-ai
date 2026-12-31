import Anthropic from "@anthropic-ai/sdk";
import { UserFacingError } from "@/lib/errors";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface OCRResult {
  text: string;
  confidence: number;
}

const OCR_PROMPT = `You are an OCR engine for university study materials. Extract ALL readable text from this image — it may contain handwritten notes, whiteboard photos, typed slides, diagrams with labels, or equations.

Rules:
- Preserve structure: headings, bullet points, numbered lists, and equations
- For mathematical formulas, use plain-text notation (e.g. "x^2 + 2x + 1", "integral from 0 to 1 of f(x) dx")
- If handwriting is unclear, give your best guess and note it with [?]
- If the image has NO readable text or is just a decorative image, respond with exactly: NO_TEXT

Output ONLY the extracted text. No preamble, no explanation.`;

export async function extractTextFromImage(
  buffer: Buffer,
  mimeType: string
): Promise<OCRResult> {
  const normalizedMime =
    mimeType === "image/jpg" ? "image/jpeg" : mimeType || "image/jpeg";

  const validMime =
    normalizedMime === "image/jpeg" ||
    normalizedMime === "image/png" ||
    normalizedMime === "image/webp" ||
    normalizedMime === "image/gif"
      ? normalizedMime
      : "image/jpeg";

  if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === "sk-ant-your_key_here") {
    throw new UserFacingError(
      "OCR_UNAVAILABLE",
      "Reading images isn't set up yet. Upload a PDF, DOCX, PPTX or TXT file instead.",
      503
    );
  }

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: validMime,
              data: buffer.toString("base64"),
            },
          },
          {
            type: "text",
            text: OCR_PROMPT,
          },
        ],
      },
    ],
  });

  const textBlock = response.content.find((b) => b.type === "text");
  const text = textBlock && textBlock.type === "text" ? textBlock.text.trim() : "";

  if (text === "NO_TEXT" || text.length < 3) {
    return { text: "", confidence: 0 };
  }

  return { text, confidence: 0.9 };
}
