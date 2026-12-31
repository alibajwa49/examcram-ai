"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  Upload,
  LayoutDashboard,
  Moon,
  Layers,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavHeaderProps {
  /** Optional account slot rendered on the right (e.g. Clerk's UserButton). */
  accountSlot?: React.ReactNode;
}

const links = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/dashboard/upload", label: "Upload", icon: Upload },
  { href: "/dashboard/flashcards", label: "Flashcards", icon: Layers },
  { href: "/dashboard/night-before", label: "Night before", icon: Moon },
];

export function NavHeader({ accountSlot }: NavHeaderProps) {
  const pathname = usePathname();

  const openSearch = () => {
    if (typeof window === "undefined") return;
    window.dispatchEvent(new CustomEvent("examcram:open-search"));
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link href="/dashboard" className="group flex items-center gap-2.5">
          <div className="relative w-8 h-8 rounded-md bg-primary/10 border border-primary/25 flex items-center justify-center transition-colors group-hover:bg-primary/15">
            <Sparkles className="w-4 h-4 text-primary" strokeWidth={2.5} />
          </div>
          <span className="font-bold text-base tracking-tight">
            Exam<span className="text-gradient">Cram</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 rounded-md border border-border bg-card px-1.5 py-1.5">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive =
              pathname === link.href ||
              (link.href !== "/dashboard" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all",
                  isActive
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                )}
              >
                <Icon className="w-4 h-4" strokeWidth={isActive ? 2.5 : 2} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={openSearch}
            className="rounded-full hidden sm:inline-flex h-9 w-9"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </Button>
          {accountSlot ?? (
            <div className="ml-1 w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center text-xs font-bold text-foreground">
              EC
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
