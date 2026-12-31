import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

// Demo mode is where stand-in text used to be most likely.
vi.stubEnv("ANTHROPIC_API_KEY", "");
vi.stubEnv("OPENAI_API_KEY", "");
vi.mock("openai", () => ({ default: class {} }));

import { POST } from "@/app/api/upload/route";

async function upload(name: string, content: string | Uint8Array, type = "") {
  const form = new FormData();
  form.append("file", new File([content as BlobPart], name, { type }));
  const res = await POST(
    new NextRequest("http://localhost/api/upload", { method: "POST", body: form })
  );
  return { status: res.status, body: await res.json() };
}

describe("POST /api/upload with files that can't be read", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it.each([
    ["a damaged PDF", "notes.pdf", "this is not a pdf at all, just words"],
    ["a damaged DOCX", "notes.docx", "this is not a docx at all, just words"],
    ["a damaged PPTX", "notes.pptx", "this is not a pptx at all, just words"],
    ["binary data named .txt", "notes.txt", new Uint8Array(200).fill(0xff)],
  ])("shows an error for %s", async (_label, name, content) => {
    const { status, body } = await upload(name, content);
    expect(status).toBe(422);
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("UNREADABLE_FILE");
    expect(body.error.message).toContain(name);
    expect(body.data).toBeUndefined();
  });

  it("shows an error when the file has no text", async () => {
    const { status, body } = await upload("empty.txt", "   ");
    expect(status).toBe(422);
    expect(body.error.code).toBe("NO_TEXT_FOUND");
    expect(body.data).toBeUndefined();
  });

  it.each([
    ["board.png", "image/png", "OCR_UNAVAILABLE"],
    ["lecture.mp3", "audio/mpeg", "TRANSCRIPTION_UNAVAILABLE"],
  ])("does not invent text for %s when reading it isn't set up", async (name, type, code) => {
    const { status, body } = await upload(name, new Uint8Array(200), type);
    expect(status).toBe(503);
    expect(body.error.code).toBe(code);
    expect(body.data).toBeUndefined();
  });

  it("returns exactly what a readable file says", async () => {
    const text = "Caf\u00e9 law: an offer needs acceptance.";
    const { status, body } = await upload("notes.txt", text);
    expect(status).toBe(200);
    expect(body.data.extractedText).toBe(text);
    expect(body.data.pages).toEqual([{ pageNumber: 1, content: text }]);
  });
});
