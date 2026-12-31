"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  FileText,
  X,
  Flame,
  Youtube,
  Image as ImageIcon,
  Video,
  Music,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatFileSize } from "@/lib/utils";

export interface UploadPayload {
  file?: File;
  youtubeUrl?: string;
  burnerMode: boolean;
  university: string;
  courseCode: string;
}

interface UploadZoneProps {
  onSubmit: (payload: UploadPayload) => void;
  isProcessing: boolean;
  maxSize?: number;
}

function fileIcon(name: string) {
  const lower = name.toLowerCase();
  if (/\.(jpe?g|png|webp)$/.test(lower)) return ImageIcon;
  if (/\.(mp4|webm)$/.test(lower)) return Video;
  if (/\.(mp3|m4a|wav)$/.test(lower)) return Music;
  return FileText;
}

const acceptedExtensions = [
  "PDF",
  "DOCX",
  "PPTX",
  "TXT",
  "JPG",
  "PNG",
  "MP3",
  "MP4",
  "WAV",
  "WEBM",
];

export function UploadZone({
  onSubmit,
  isProcessing,
  maxSize = 50 * 1024 * 1024,
}: UploadZoneProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [burnerMode, setBurnerMode] = useState(false);
  const [university, setUniversity] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: unknown[]) => {
    setError(null);
    if (rejectedFiles.length > 0) {
      setError("Invalid file. Check type and size limit (50MB).");
      return;
    }
    const file = acceptedFiles[0];
    if (file) {
      setSelectedFile(file);
      setYoutubeUrl("");
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "application/vnd.openxmlformats-officedocument.presentationml.presentation": [".pptx"],
      "text/plain": [".txt"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
      "audio/mpeg": [".mp3"],
      "audio/mp4": [".m4a"],
      "audio/wav": [".wav"],
      "video/mp4": [".mp4"],
      "video/webm": [".webm"],
    },
    maxFiles: 1,
    maxSize,
    disabled: isProcessing,
  });

  const canSubmit =
    !isProcessing &&
    (selectedFile || /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)/.test(youtubeUrl));

  const handleSubmit = () => {
    if (!canSubmit) return;
    onSubmit({
      file: selectedFile || undefined,
      youtubeUrl: youtubeUrl || undefined,
      burnerMode,
      university: university.trim(),
      courseCode: courseCode.trim(),
    });
  };

  const clearFile = () => {
    setSelectedFile(null);
    setError(null);
  };

  const Icon = selectedFile ? fileIcon(selectedFile.name) : Upload;

  return (
    <div className="w-full max-w-2xl mx-auto space-y-5">
      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={`
          relative overflow-hidden rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer
          transition-all duration-300
          ${
            isDragActive
              ? "border-primary bg-primary/5 shadow-soft"
              : "border-border-strong hover:border-primary/60 surface"
          }
          ${isProcessing ? "opacity-60 pointer-events-none" : ""}
        `}
      >
        <input {...getInputProps()} />

        {!selectedFile ? (
          <div className="relative space-y-5">
            <div className="mx-auto w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Icon className="w-6 h-6 text-primary" strokeWidth={2.5} />
            </div>
            <div>
              <p className="text-xl font-bold tracking-tight">
                {isDragActive ? "Drop your file here" : "Drop a lecture or click to browse"}
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                We&apos;ll extract the text and keep source citations attached.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {acceptedExtensions.map((ext) => (
                <span
                  key={ext}
                  className="text-[10px] font-mono uppercase tracking-[0.14em] text-muted-foreground bg-secondary/60 border border-border/60 rounded-full px-2 py-0.5"
                >
                  {ext}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-muted-foreground">up to 50MB</p>
          </div>
        ) : (
          <div className="relative space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-center gap-3">
              <div className="w-12 h-12 rounded-md bg-secondary border border-border flex items-center justify-center">
                <Icon className="w-6 h-6 text-primary" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-sm truncate max-w-[300px]">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
              {!isProcessing && (
                <button
                  onClick={clearFile}
                  className="ml-2 p-1.5 hover:bg-secondary rounded-full transition-colors"
                  aria-label="Remove file"
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="flex items-center gap-3">
        <div className="h-px bg-border flex-1" />
        <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          or paste a YouTube URL
        </span>
        <div className="h-px bg-border flex-1" />
      </div>

      {/* YouTube */}
      <div className="relative">
        <Youtube className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="url"
          placeholder="https://youtube.com/watch?v=..."
          value={youtubeUrl}
          onChange={(e) => {
            setYoutubeUrl(e.target.value);
            if (e.target.value) setSelectedFile(null);
          }}
          disabled={isProcessing}
          className="w-full pl-11 pr-3 py-3 rounded-xl border border-border-strong bg-card/60 text-sm font-mono focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-50"
        />
      </div>

      {/* Optional metadata */}
      <div className="grid grid-cols-2 gap-3">
        <input
          type="text"
          placeholder="University (optional)"
          value={university}
          onChange={(e) => setUniversity(e.target.value)}
          disabled={isProcessing}
          className="px-4 py-3 rounded-xl border border-border-strong bg-card/60 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-50"
        />
        <input
          type="text"
          placeholder="Course code (optional)"
          value={courseCode}
          onChange={(e) => setCourseCode(e.target.value)}
          disabled={isProcessing}
          className="px-4 py-3 rounded-xl border border-border-strong bg-card/60 text-sm font-mono focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-50"
        />
      </div>

      {/* Burner toggle */}
      <label className="flex items-center gap-3 p-4 rounded-xl border border-border-strong bg-card/60 cursor-pointer hover:border-primary/40 transition-colors">
        <input
          type="checkbox"
          checked={burnerMode}
          onChange={(e) => setBurnerMode(e.target.checked)}
          disabled={isProcessing}
          className="w-4 h-4 accent-primary"
        />
        <Flame
          className={`w-4 h-4 ${
            burnerMode ? "text-primary" : "text-muted-foreground"
          }`}
        />
        <div className="flex-1">
          <p className="text-sm font-semibold">Burner mode</p>
          <p className="text-xs text-muted-foreground">
            Ephemeral. File never stored. Session auto-deletes after 1 hour.
          </p>
        </div>
      </label>

      {error && (
        <p className="text-sm text-destructive text-center">{error}</p>
      )}

      <Button
        size="lg"
        variant="default"
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="w-full gap-2"
      >
        {isProcessing ? (
          "Processing..."
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            Build my study pack
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </Button>
    </div>
  );
}
