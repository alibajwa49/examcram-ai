"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

interface RedlineContextValue {
  redlined: Set<string>;
  toggle: (id: string) => void;
  isRedlined: (id: string) => boolean;
  clear: () => void;
}

const RedlineContext = createContext<RedlineContextValue | null>(null);

function buzz() {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(15);
    } catch {
      // ignore
    }
  }
}

export function RedlineProvider({
  children,
  sessionId,
}: {
  children: React.ReactNode;
  sessionId?: string | null;
}) {
  const storageKey = sessionId ? `redline:${sessionId}` : "redline:anon";
  const [redlined, setRedlined] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        setRedlined(new Set(JSON.parse(stored)));
      } else {
        setRedlined(new Set());
      }
    } catch {
      // ignore
    }
  }, [storageKey]);

  const persist = useCallback(
    (next: Set<string>) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(Array.from(next)));
      } catch {
        // ignore
      }
    },
    [storageKey]
  );

  const toggle = useCallback(
    (id: string) => {
      buzz();
      setRedlined((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const isRedlined = useCallback((id: string) => redlined.has(id), [redlined]);

  const clear = useCallback(() => {
    setRedlined(new Set());
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  }, [storageKey]);

  return (
    <RedlineContext.Provider value={{ redlined, toggle, isRedlined, clear }}>
      {children}
    </RedlineContext.Provider>
  );
}

export function useRedline() {
  const ctx = useContext(RedlineContext);
  if (!ctx) {
    return {
      redlined: new Set<string>(),
      toggle: () => {},
      isRedlined: () => false,
      clear: () => {},
    };
  }
  return ctx;
}
