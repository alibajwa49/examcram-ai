"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { ReadinessScore } from "@/types";

interface ReadinessGaugeProps {
  score?: ReadinessScore;
  compact?: boolean;
}

function scoreColor(score: number): string {
  if (score >= 80) return "text-emerald-400";
  if (score >= 60) return "text-primary";
  if (score >= 40) return "text-amber-400";
  return "text-red-400";
}

function scoreLabel(score: number): string {
  if (score >= 90) return "Exam-ready";
  if (score >= 75) return "Solid";
  if (score >= 60) return "Getting there";
  if (score >= 40) return "Shaky";
  return "Cram harder";
}

export function ReadinessGauge({ score, compact = false }: ReadinessGaugeProps) {
  const [displayScore, setDisplayScore] = useState(0);
  const target = Math.round(score?.overall ?? 0);

  useEffect(() => {
    let frame: number;
    const start = performance.now();
    const duration = 1200;
    const from = 0;
    const animate = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(from + (target - from) * eased));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  if (!score) return null;

  const color = scoreColor(displayScore);
  const radius = compact ? 22 : 40;
  const stroke = compact ? 4 : 6;
  const circumference = 2 * Math.PI * radius;
  const dashoffset = circumference * (1 - displayScore / 100);
  const size = (radius + stroke) * 2;

  return (
    <div className={`flex items-center gap-3 ${compact ? "" : "flex-col sm:flex-row"}`}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={stroke}
            fill="none"
            className="text-border"
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={stroke}
            fill="none"
            className={color}
            strokeDasharray={circumference}
            strokeDashoffset={dashoffset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-black tabular-nums ${color} ${compact ? "text-sm" : "text-2xl"}`}>
            {displayScore}
          </span>
        </div>
      </div>
      {!compact && (
        <div>
          <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
            Readiness
          </p>
          <p className={`text-lg font-extrabold heading-brutal ${color}`}>
            {scoreLabel(displayScore)}
          </p>
        </div>
      )}
    </div>
  );
}
