"use client";

import { Moon, Sun } from "lucide-react";
import { switchTheme, useTheme } from "@/components/site/theme";
import { cn } from "@/lib/utils";

/** Dark / light switch. The knob follows <html data-theme> in CSS, so it is right from the first paint. */
export function ThemeToggle({ className }: { className?: string }) {
  const light = useTheme() === "light";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={light}
      aria-label="Light theme"
      title={light ? "Switch to dark theme" : "Switch to light theme"}
      onClick={(e) => switchTheme(e.currentTarget)}
      className={cn("relative flex h-12 w-[78px] shrink-0 items-center justify-between rounded-full bg-card px-3 text-white shadow-soft ring-1 ring-line transition-shadow hover:ring-coral", className)}
    >
      <span aria-hidden className="hex absolute left-1.5 top-1.5 h-9 w-[31px] bg-coral transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] light:translate-x-[35px] light:rotate-180" />
      <Moon aria-hidden className="relative size-[18px] text-on-accent light:text-white/60" />
      <Sun aria-hidden className="relative size-[18px] text-white/60 light:text-on-accent" />
    </button>
  );
}
