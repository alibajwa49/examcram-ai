"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, Square, Volume2 } from "lucide-react";
import type { ExamBreakdown } from "@/types";

interface VoicePlayerProps {
  breakdown: ExamBreakdown;
}

function buildScript(b: ExamBreakdown): string {
  const parts: string[] = [];
  if (b.need_to_know?.length) {
    parts.push("What you actually need to know.");
    b.need_to_know.forEach((t, i) => parts.push(`${i + 1}. ${t}`));
  }
  if (b.how_to_answer?.length) {
    parts.push("How to approach exam questions.");
    b.how_to_answer.forEach((t, i) => parts.push(`${i + 1}. ${t}`));
  }
  if (b.traps?.length) {
    parts.push("Common traps.");
    b.traps.forEach((t) => parts.push(t));
  }
  if (b.key_terms?.length) {
    parts.push("Key terms.");
    b.key_terms.slice(0, 10).forEach((t) => parts.push(`${t.term}. ${t.definition}`));
  }
  return parts.join(". ").replace(/\[p\.?\s*\d+\]/g, "").replace(/\[\d{1,2}:\d{2}\]/g, "");
}

export function VoicePlayer({ breakdown }: VoicePlayerProps) {
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [supported, setSupported] = useState(false);
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
  }, []);

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setPlaying(false);
    setPaused(false);
  }, [supported]);

  useEffect(() => () => stop(), [stop]);

  if (!supported) return null;

  const start = () => {
    const script = buildScript(breakdown);
    if (!script) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(script);
    utter.rate = 1.0;
    utter.pitch = 1.0;
    utter.onend = () => {
      setPlaying(false);
      setPaused(false);
    };
    utterRef.current = utter;
    window.speechSynthesis.speak(utter);
    setPlaying(true);
    setPaused(false);
  };

  const togglePause = () => {
    if (paused) {
      window.speechSynthesis.resume();
      setPaused(false);
    } else {
      window.speechSynthesis.pause();
      setPaused(true);
    }
  };

  return (
    <div className="fixed top-20 right-4 md:right-6 z-30 bg-card border border-border rounded-md shadow-brutal-sm flex items-center gap-1 p-1.5">
      <Volume2 className="w-4 h-4 text-muted-foreground ml-1.5" />
      {!playing ? (
        <button
          onClick={start}
          className="p-1.5 hover:bg-secondary rounded-sm"
          aria-label="Play audio"
          title="Voice-to-Cram"
        >
          <Play className="w-4 h-4" />
        </button>
      ) : (
        <>
          <button
            onClick={togglePause}
            className="p-1.5 hover:bg-secondary rounded-sm"
            aria-label={paused ? "Resume" : "Pause"}
          >
            {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
          <button onClick={stop} className="p-1.5 hover:bg-secondary rounded-sm" aria-label="Stop">
            <Square className="w-4 h-4" />
          </button>
        </>
      )}
    </div>
  );
}
