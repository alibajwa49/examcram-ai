"use client";

import { createContext, useContext, useState, useCallback } from "react";
import { X } from "lucide-react";
import type { ExtractedPage } from "@/lib/pdf/parser";

interface SourceViewerContextValue {
  openPage: (page: number) => void;
  openTimestamp: (ts: string) => void;
  close: () => void;
}

const SourceViewerContext = createContext<SourceViewerContextValue | null>(null);

export function SourceViewerProvider({
  children,
  pages,
  filename,
}: {
  children: React.ReactNode;
  pages?: ExtractedPage[];
  filename?: string;
}) {
  const [open, setOpen] = useState(false);
  const [activePage, setActivePage] = useState<number | null>(null);
  const [activeTimestamp, setActiveTimestamp] = useState<string | null>(null);

  const openPage = useCallback((p: number) => {
    setActivePage(p);
    setActiveTimestamp(null);
    setOpen(true);
  }, []);

  const openTimestamp = useCallback((ts: string) => {
    setActivePage(null);
    setActiveTimestamp(ts);
    setOpen(true);
  }, []);

  const close = useCallback(() => setOpen(false), []);

  const page = activePage != null && pages ? pages.find((p) => p.pageNumber === activePage) : null;

  return (
    <SourceViewerContext.Provider value={{ openPage, openTimestamp, close }}>
      {children}
      {open && (
        <div className="fixed bottom-20 md:bottom-6 right-6 z-50 w-[min(440px,90vw)] max-h-[60vh] bg-card border-2 border-primary rounded-md shadow-brutal overflow-hidden flex flex-col animate-slide-up">
          <div className="flex items-center justify-between border-b border-border p-3 bg-background">
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Source</span>
              <span className="text-sm font-bold truncate">
                {activePage != null ? `Page ${activePage}` : activeTimestamp}
                {filename ? ` · ${filename}` : ""}
              </span>
            </div>
            <button
              onClick={close}
              className="p-1 hover:bg-secondary rounded-sm"
              aria-label="Close source viewer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="overflow-auto p-4 text-sm font-mono text-foreground/90 whitespace-pre-wrap leading-relaxed">
            {page ? (
              page.content
            ) : activeTimestamp ? (
              <span className="text-muted-foreground">
                This upload was video/audio. Jump to {activeTimestamp} in the original source.
              </span>
            ) : (
              <span className="text-muted-foreground">No source preview available.</span>
            )}
          </div>
        </div>
      )}
    </SourceViewerContext.Provider>
  );
}

export function useSourceViewer() {
  const ctx = useContext(SourceViewerContext);
  if (!ctx) {
    return {
      openPage: () => {},
      openTimestamp: () => {},
      close: () => {},
    };
  }
  return ctx;
}
