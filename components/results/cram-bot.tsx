"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, X } from "lucide-react";
import type { KeyTerm } from "@/types";

interface CramBotProps {
  terms: KeyTerm[];
  intervalMs?: number;
}

export function CramBot({ terms, intervalMs = 90000 }: CramBotProps) {
  const pool = useMemo(
    () => terms.filter((t) => t.priority === "HIGH" || t.priority === "MEDIUM"),
    [terms]
  );
  const [current, setCurrent] = useState<KeyTerm | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (pool.length === 0) return;
    const tick = () => {
      const idx = Math.floor(Math.random() * pool.length);
      setCurrent(pool[idx]);
      setRevealed(false);
    };
    const first = setTimeout(tick, intervalMs);
    const interval = setInterval(tick, intervalMs);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, [pool, intervalMs]);

  if (pool.length === 0) return null;

  return (
    <AnimatePresence>
      {current && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ type: "spring", stiffness: 240, damping: 22 }}
          className="fixed bottom-20 md:bottom-6 left-6 z-40 w-[min(340px,90vw)] bg-card border-2 border-primary rounded-md shadow-brutal overflow-hidden"
        >
          <div className="flex items-center justify-between bg-primary text-primary-foreground px-3 py-2">
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4" strokeWidth={2.5} />
              <span className="text-[10px] font-mono uppercase tracking-wider font-bold">
                Cram-Bot · recall check
              </span>
            </div>
            <button
              onClick={() => setCurrent(null)}
              className="p-0.5 hover:bg-black/10 rounded-sm"
              aria-label="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="p-4 space-y-3">
            <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider">
              Define:
            </p>
            <p className="text-base font-extrabold heading-brutal">{current.term}</p>
            {revealed ? (
              <p className="text-sm text-foreground/80 leading-relaxed">{current.definition}</p>
            ) : (
              <button
                onClick={() => setRevealed(true)}
                className="text-xs font-mono text-primary underline underline-offset-2 hover:opacity-80"
              >
                reveal definition →
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
