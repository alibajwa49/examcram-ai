import OpenAI from "openai";
import { UserFacingError } from "@/lib/errors";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
  timestamp: string;
}

export interface TranscriptResult {
  text: string;
  segments: TranscriptSegment[];
  durationSeconds: number;
}

export function formatTimestamp(seconds: number): string {
  const mm = Math.floor(seconds / 60);
  const ss = Math.floor(seconds % 60);
  return `${mm.toString().padStart(2, "0")}:${ss.toString().padStart(2, "0")}`;
}

export async function transcribeAudioBuffer(
  buffer: Buffer,
  filename: string
): Promise<TranscriptResult> {
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "sk-your_key_here") {
    throw new UserFacingError(
      "TRANSCRIPTION_UNAVAILABLE",
      "Reading audio and video isn't set up yet. Upload a PDF, DOCX, PPTX or TXT file instead.",
      503
    );
  }

  const file = new File([buffer as unknown as BlobPart], filename, {
    type: guessMimeType(filename),
  });

  const response = await openai.audio.transcriptions.create({
    file,
    model: "whisper-1",
    response_format: "verbose_json",
    timestamp_granularities: ["segment"],
  });

  const data = response as unknown as {
    text: string;
    duration: number;
    segments?: { start: number; end: number; text: string }[];
  };

  const segments: TranscriptSegment[] = (data.segments || []).map((s) => ({
    start: s.start,
    end: s.end,
    text: s.text.trim(),
    timestamp: formatTimestamp(s.start),
  }));

  return {
    text: data.text,
    segments,
    durationSeconds: data.duration || 0,
  };
}

export async function transcribeYouTubeUrl(
  url: string
): Promise<TranscriptResult> {
  if (!url.match(/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)/)) {
    throw new Error("Invalid YouTube URL");
  }

  try {
    const { YoutubeTranscript } = await import("youtube-transcript");
    const items = await YoutubeTranscript.fetchTranscript(url);

    if (!items || items.length === 0) {
      throw new Error("No transcript available for this video");
    }

    const segments: TranscriptSegment[] = items.map((item) => {
      const startSec = (item.offset ?? 0) / 1000;
      const durSec = (item.duration ?? 0) / 1000;
      return {
        start: startSec,
        end: startSec + durSec,
        text: item.text,
        timestamp: formatTimestamp(startSec),
      };
    });

    const text = segments.map((s) => s.text).join(" ");
    const duration = segments.length > 0 ? segments[segments.length - 1].end : 0;

    return { text, segments, durationSeconds: duration };
  } catch (err) {
    throw new Error(
      `YouTube transcript extraction failed: ${err instanceof Error ? err.message : "Unknown"}`
    );
  }
}

function guessMimeType(filename: string): string {
  const ext = filename.toLowerCase().split(".").pop();
  switch (ext) {
    case "mp3":
      return "audio/mpeg";
    case "mp4":
      return "video/mp4";
    case "m4a":
      return "audio/mp4";
    case "wav":
      return "audio/wav";
    case "webm":
      return "audio/webm";
    default:
      return "audio/mpeg";
  }
}
