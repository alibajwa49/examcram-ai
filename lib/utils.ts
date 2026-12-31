import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import CryptoJS from "crypto-js";
import { DisciplineCategory, Discipline } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateContentHash(text: string): string {
  return CryptoJS.SHA256(text).toString();
}

export function getDisciplineCategory(discipline: Discipline): DisciplineCategory {
  if (discipline === "stem_cs") return "cs";
  if (discipline.startsWith("stem_") || discipline === "engineering") return "stem";
  if (discipline === "law") return "law";
  if (discipline.startsWith("business") || discipline === "economics") return "business";
  if (discipline.startsWith("humanities") || discipline === "social_science" || discipline === "education") return "humanities";
  if (discipline === "medicine" || discipline === "nursing" || discipline === "psychology") return "health";
  return "other";
}

export function getDisciplineLabel(discipline: Discipline): string {
  const labels: Record<string, string> = {
    stem_math: "Mathematics",
    stem_physics: "Physics",
    stem_chemistry: "Chemistry",
    stem_bio: "Biology",
    stem_cs: "Computer Science",
    engineering: "Engineering",
    law: "Law",
    business_finance: "Business & Finance",
    business_marketing: "Marketing",
    economics: "Economics",
    medicine: "Medicine",
    nursing: "Nursing",
    psychology: "Psychology",
    humanities_history: "History",
    humanities_literature: "Literature",
    humanities_philosophy: "Philosophy",
    social_science: "Social Science",
    education: "Education",
    other: "General",
  };
  return labels[discipline] || "General";
}

export function getLoadingMessage(category: DisciplineCategory): string {
  const messages: Record<DisciplineCategory, string> = {
    stem: "Extracting formulas and methods that actually get tested...",
    law: "Identifying key cases and legal tests for your exam...",
    business: "Pulling out frameworks and models you'll need to apply...",
    humanities: "Finding the arguments and theorists that matter most...",
    health: "Extracting clinical criteria and diagnostic pathways...",
    cs: "Identifying algorithms and concepts most likely to appear...",
    other: "Filtering what actually matters for your exam...",
  };
  return messages[category];
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}
