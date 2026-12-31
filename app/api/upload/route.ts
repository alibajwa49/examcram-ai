import { NextRequest, NextResponse } from "next/server";
import { extractTextFromFile, type ExtractedPage } from "@/lib/pdf/parser";
import { generateContentHash } from "@/lib/utils";
import { DEMO_MODE } from "@/lib/mock-data";
import { UserFacingError } from "@/lib/errors";
import { requireUploader, saveUpload } from "@/lib/uploads";

const MAX_FILE_SIZE = 50 * 1024 * 1024;
const MIN_TEXT_LENGTH = 10;

const PDF_DOC_EXT = /\.(pdf|docx|pptx|txt)$/i;
const IMAGE_EXT = /\.(jpe?g|png|webp)$/i;
const MEDIA_EXT = /\.(mp3|mp4|m4a|wav|webm)$/i;

interface ReadUpload {
  text: string;
  pages: ExtractedPage[];
  kind: string;
}

/**
 * Get the text out of an upload, or throw. This never returns anything that
 * was not in the file: a study guide built on stand-in text would be wrong
 * without the student knowing.
 */
async function readUpload(buffer: Buffer, file: File): Promise<ReadUpload> {
  let result: ReadUpload;
  try {
    result = await extractUpload(buffer, file);
  } catch (err) {
    if (err instanceof UserFacingError) throw err;
    console.error("Could not read upload:", err);
    throw new UserFacingError(
      "UNREADABLE_FILE",
      `We couldn't read "${file.name}". It may be damaged, password-protected, or not really the type its name says. Try exporting it again.`,
      422
    );
  }
  if (result.text.trim().length < MIN_TEXT_LENGTH) {
    throw new UserFacingError(
      "NO_TEXT_FOUND",
      `We couldn't find any readable text in "${file.name}". If it's a scan, upload a clear photo of each page instead.`,
      422
    );
  }
  return result;
}

async function extractUpload(buffer: Buffer, file: File): Promise<ReadUpload> {
  if (IMAGE_EXT.test(file.name)) {
    const { extractTextFromImage } = await import("@/lib/media/ocr");
    const { text } = await extractTextFromImage(buffer, file.type);
    return { text, pages: [{ pageNumber: 1, content: text }], kind: "image" };
  }

  if (MEDIA_EXT.test(file.name)) {
    const { transcribeAudioBuffer } = await import("@/lib/media/transcribe");
    const { text, segments } = await transcribeAudioBuffer(buffer, file.name);
    const pages = segments.map((seg, i) => ({
      pageNumber: i + 1,
      content: seg.text,
      timestamp: seg.timestamp,
    }));
    return {
      text,
      pages: pages.length > 0 ? pages : [{ pageNumber: 1, content: text, timestamp: "00:00" }],
      kind: file.name.toLowerCase().endsWith(".mp4") ? "video" : "audio",
    };
  }

  return extractTextFromFile(buffer, file.name);
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const burnerMode = formData.get("burnerMode") === "true";
    const university = (formData.get("university") as string) || null;
    const courseCode = (formData.get("courseCode") as string) || null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: { code: "NO_FILE", message: "No file uploaded" } },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: { code: "FILE_TOO_LARGE", message: "File exceeds 50MB limit" } },
        { status: 400 }
      );
    }

    const isDoc = PDF_DOC_EXT.test(file.name);
    const isImage = IMAGE_EXT.test(file.name);
    const isMedia = MEDIA_EXT.test(file.name);

    if (!isDoc && !isImage && !isMedia) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_TYPE",
            message: "Unsupported file type. Upload PDF, DOCX, PPTX, TXT, image (JPG/PNG/WEBP), or audio/video (MP3/MP4/WAV).",
          },
        },
        { status: 400 }
      );
    }

    const uploader = DEMO_MODE ? null : await requireUploader();

    const buffer = Buffer.from(await file.arrayBuffer());

    const { text, pages, kind } = await readUpload(buffer, file);

    const contentHash = generateContentHash(text);

    const sessionId = uploader
      ? await saveUpload(uploader, {
          filename: file.name,
          contentHash,
          text,
          burnerMode,
          university,
          courseCode,
        })
      : `demo-${Date.now()}`;

    return NextResponse.json({
      success: true,
      data: {
        sessionId,
        filename: file.name,
        textLength: text.length,
        contentHash,
        extractedText: text,
        pages,
        kind,
        burnerMode,
        university,
        courseCode,
      },
    });
  } catch (error) {
    if (error instanceof UserFacingError) {
      return NextResponse.json(
        { success: false, error: { code: error.code, message: error.message } },
        { status: error.status }
      );
    }
    console.error("Upload error:", error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "UPLOAD_FAILED",
          message: error instanceof Error ? error.message : "Upload failed",
        },
      },
      { status: 500 }
    );
  }
}
