import type { DisciplineCategory } from "@/types";

export interface DisciplineTheme {
  accent: string;
  accentBg: string;
  accentText: string;
  borderClass: string;
  titleFont: "font-sans" | "font-serif" | "font-mono";
  bodyFont: "font-sans" | "font-mono";
  background: "default" | "grid";
  label: string;
  highlightClass: string;
}

const THEMES: Record<DisciplineCategory, DisciplineTheme> = {
  law: {
    accent: "#EF4444",
    accentBg: "bg-red-950",
    accentText: "text-red-400",
    borderClass: "border-accent-law",
    titleFont: "font-serif",
    bodyFont: "font-sans",
    background: "default",
    label: "LAW",
    highlightClass: "text-red-400",
  },
  stem: {
    accent: "#3B82F6",
    accentBg: "bg-blue-950",
    accentText: "text-blue-400",
    borderClass: "border-accent-stem",
    titleFont: "font-sans",
    bodyFont: "font-mono",
    background: "grid",
    label: "STEM",
    highlightClass: "text-blue-400",
  },
  cs: {
    accent: "#3B82F6",
    accentBg: "bg-blue-950",
    accentText: "text-blue-400",
    borderClass: "border-accent-cs",
    titleFont: "font-sans",
    bodyFont: "font-mono",
    background: "grid",
    label: "CS",
    highlightClass: "text-blue-400",
  },
  health: {
    accent: "#F43F5E",
    accentBg: "bg-rose-950",
    accentText: "text-rose-400",
    borderClass: "border-accent-health",
    titleFont: "font-sans",
    bodyFont: "font-sans",
    background: "default",
    label: "HEALTH",
    highlightClass: "text-rose-400",
  },
  business: {
    accent: "#6B7280",
    accentBg: "bg-zinc-800",
    accentText: "text-zinc-300",
    borderClass: "border-accent-business",
    titleFont: "font-sans",
    bodyFont: "font-mono",
    background: "default",
    label: "BUSINESS",
    highlightClass: "text-zinc-300",
  },
  humanities: {
    accent: "#F59E0B",
    accentBg: "bg-amber-950",
    accentText: "text-amber-400",
    borderClass: "border-accent-humanities",
    titleFont: "font-serif",
    bodyFont: "font-sans",
    background: "default",
    label: "HUMANITIES",
    highlightClass: "text-amber-400",
  },
  other: {
    accent: "#FACC15",
    accentBg: "bg-yellow-950",
    accentText: "text-yellow-400",
    borderClass: "border-accent-other",
    titleFont: "font-sans",
    bodyFont: "font-sans",
    background: "default",
    label: "GENERAL",
    highlightClass: "text-yellow-400",
  },
};

export function getDisciplineTheme(category?: DisciplineCategory | null): DisciplineTheme {
  if (!category) return THEMES.other;
  return THEMES[category] || THEMES.other;
}

export function parseCitation(
  text: string
): { clean: string; citation: { page?: number; timestamp?: string; raw: string } | null } {
  const pageMatch = text.match(/\s*\[p\.?\s*(\d+)\]\s*$/i);
  if (pageMatch) {
    return {
      clean: text.slice(0, pageMatch.index).trim(),
      citation: { page: parseInt(pageMatch[1], 10), raw: pageMatch[0].trim() },
    };
  }
  const tsMatch = text.match(/\s*\[(\d{1,2}:\d{2}(?::\d{2})?)\]\s*$/);
  if (tsMatch) {
    return {
      clean: text.slice(0, tsMatch.index).trim(),
      citation: { timestamp: tsMatch[1], raw: tsMatch[0].trim() },
    };
  }
  return { clean: text.trim(), citation: null };
}
