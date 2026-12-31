"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Upload,
  LayoutDashboard,
  Moon,
  Layers,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/dashboard/upload", label: "Upload", icon: Upload },
  { href: "/dashboard/flashcards", label: "Cards", icon: Layers },
  { href: "/dashboard/night-before", label: "Night", icon: Moon },
];

export function Thumbbar() {
  const pathname = usePathname();
  const openSearch = () => {
    if (typeof window === "undefined") return;
    window.dispatchEvent(new CustomEvent("examcram:open-search"));
  };

  return (
    <div className="md:hidden fixed bottom-3 left-3 right-3 z-40 pointer-events-none">
      <nav className="pointer-events-auto rounded-full surface-glass shadow-soft-lg px-2 py-2">
        <div className="grid grid-cols-5">
          {links.map((link) => {
            const Icon = link.icon;
            const active =
              pathname === link.href ||
              (link.href !== "/dashboard" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 mx-0.5 rounded-full py-1.5 text-[10px] font-medium tracking-wide transition-colors",
                  active
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.5 : 2} />
                <span>{link.label}</span>
              </Link>
            );
          })}
          <button
            onClick={openSearch}
            className="flex flex-col items-center justify-center gap-0.5 mx-0.5 rounded-full py-1.5 text-[10px] font-medium tracking-wide text-muted-foreground hover:text-foreground transition-colors"
          >
            <Search className="w-5 h-5" />
            <span>Search</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
