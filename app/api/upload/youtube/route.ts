import { NextRequest, NextResponse } from "next/server";
import { transcribeYouTubeUrl } from "@/lib/media/transcribe";
import { generateContentHash } from "@/lib/utils";
import { DEMO_MODE } from "@/lib/mock-data";
import { UserFacingError } from "@/lib/errors";
import { requireUploader, saveUpload } from "@/lib/uploads";
import type { ExtractedPage } from "@/lib/pdf/parser";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, burnerMode, university, courseCode } = body as {
      url: string;
      burnerMode?: boolean;
      university?: string;
      courseCode?: string;
    };

    if (!url || !/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)/.test(url)) {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_URL", message: "Invalid YouTube URL" } },
        { status: 400 }
      );
    }

    const uploader = DEMO_MODE ? null : await requireUploader();

    const transcript = await transcribeYouTubeUrl(url);
    const text = transcript.text;

    if (text.trim().length < 10) {
      return NextResponse.json(
        { success: false, error: { code: "EMPTY_TRANSCRIPT", message: "Could not fetch transcript" } },
        { status: 400 }
      );
    }

    const pages: ExtractedPage[] = transcript.segments.map((seg, i) => ({
      pageNumber: i + 1,
      content: seg.text,
      timestamp: seg.timestamp,
    }));

    const contentHash = generateContentHash(text);
    const filename = `youtube:${url.slice(0, 120)}`;

    const sessionId = uploader
      ? await saveUpload(uploader, {
          filename,
          contentHash,
          text,
          burnerMode: Boolean(burnerMode),
          university,
          courseCode,
        })
      : `demo-${Date.now()}`;

    return NextResponse.json({
      success: true,
      data: {
        sessionId,
        filename,
        textLength: text.length,
        contentHash,
        extractedText: text,
        pages,
        kind: "video",
        burnerMode: Boolean(burnerMode),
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
    console.error("YouTube upload error:", error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "YOUTUBE_FAILED",
          message: error instanceof Error ? error.message : "YouTube transcript failed",
        },
      },
      { status: 500 }
    );
  }
}
