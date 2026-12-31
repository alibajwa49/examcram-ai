"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import Fuse from "fuse.js";

interface SearchableItem {
  label: string;
  section: string;
  href?: string;
}

function loadLocal(): SearchableItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem("examcram:search-index");
    if (!raw) return [];
    return JSON.parse(raw) as SearchableItem[];
  } catch {
    return [];
  }
}

export function DeepSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<SearchableItem[]>([]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    const handleCustom = () => setOpen(true);
    window.addEventListener("examcram:open-search", handleCustom as EventListener);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("examcram:open-search", handleCustom as EventListener);
    };
  }, []);

  useEffect(() => {
    if (open) setItems(loadLocal());
  }, [open]);

  const fuse = useMemo(
    () =>
      new Fuse(items, {
        keys: ["label", "section"],
        threshold: 0.35,
      }),
    [items]
  );

  const results = query.trim() ? fuse.search(query).slice(0, 20).map((r) => r.item) : items.slice(0, 20);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-24 px-4">
      <div className="w-full max-w-xl bg-card border-2 border-primary rounded-md shadow-brutal overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
          <Search className="w-4 h-4 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search everything… (Cmd+K)"
            className="flex-1 bg-transparent outline-none text-sm"
          />
          <button onClick={() => setOpen(false)} className="p-1 hover:bg-secondary rounded-sm">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="max-h-[50vh] overflow-auto">
          {results.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground font-mono">
              {`// Nothing indexed yet. Upload a lecture to populate search.`}
            </p>
          ) : (
            <ul>
              {results.map((item, i) => (
                <li key={i}>
                  <a
                    href={item.href || "#"}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between px-4 py-2.5 hover:bg-secondary text-sm border-b border-border/50"
                  >
                    <span>{item.label}</span>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                      {item.section}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
