"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { X, Sparkles, Check } from "lucide-react";

interface UpgradeBannerProps {
  onUpgrade?: () => void;
}

const perks = [
  "Unlimited uploads",
  "15 practice questions",
  "Night Before mode",
  "PDF export",
  "Shareable links",
];

export function UpgradeBanner({ onUpgrade }: UpgradeBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  const handle = () => {
    if (onUpgrade) return onUpgrade();
    window.location.href = "/api/checkout?plan=student";
  };

  return (
    <div className="relative overflow-hidden rounded-2xl gradient-border">
      <div className="rounded-2xl surface p-5 sm:p-6">
        <button
          onClick={() => setDismissed(true)}
          className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-secondary/60 transition-colors"
          aria-label="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-12 h-12 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-6 h-6 text-primary" strokeWidth={2.5} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold tracking-tight">
              Unlock the full study pack experience
            </h3>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
              {perks.map((p) => (
                <li key={p} className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-primary" strokeWidth={3} />
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <Button onClick={handle} variant="gradient" className="flex-shrink-0">
            Upgrade — $8/mo
          </Button>
        </div>
      </div>
    </div>
  );
}
