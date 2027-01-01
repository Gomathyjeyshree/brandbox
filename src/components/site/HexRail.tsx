"use client";

import { useEffect, useState } from "react";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const TONE = ["#fec951", "#3fbfae", "#f58342", "#ef4a40", "#33a6a2", "#5b9bd5"];

/** Steps through `count` items on a timer. Paused while `paused` is set, and off for reduced motion. */
export function useAutoStep(count: number, ms: number) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || count < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % count), ms);
    return () => clearTimeout(t);
  }, [active, paused, count, ms]);
  const hold = {
    onMouseEnter: () => setPaused(true),
    onMouseLeave: () => setPaused(false),
    onFocus: () => setPaused(true),
    onBlur: () => setPaused(false),
  };
  return { active, setActive, paused, setPaused, hold };
}

type Props = { items: { title: string; text?: string }[]; icons: LucideIcon[]; active: number; onPick: (i: number) => void; ms: number; paused: boolean; compact?: boolean; dense?: boolean };

/** Pills strung on a glowing line of hexagon numbers (`dense` fits five of them and the text on a laptop screen). The active pill turns lime; its text sits below the list, so nothing jumps. */
export function HexRail({ items, icons, active, onPick, ms, paused, compact, dense }: Props) {
  return (
    <div>
      <ol className={cn("relative grid", dense ? "gap-2" : compact ? "gap-2.5" : "gap-3.5")}>
        <span aria-hidden className={cn("absolute w-0.5", dense ? "bottom-6 left-[34px] top-6" : "bottom-8 left-[42px] top-8", "bg-gradient-to-b from-coral/30 via-coral to-coral/30")} />
        {items.map((it, i) => {
          const on = i === active;
          const Icon = icons[i % icons.length];
          return (
            <li key={i} className="relative" style={{ ["--tone" as string]: TONE[i % TONE.length] }}>
              <button
                type="button"
                onClick={() => onPick(i)}
                aria-pressed={on}
                className={cn(
                  "group flex w-full items-center gap-4 rounded-full pl-3.5 pr-5 text-left ring-1 transition-all duration-500 sm:gap-6",
                  dense ? "min-h-[54px]" : compact ? "min-h-[66px]" : "min-h-[76px]",
                  on ? "bg-coral text-on-accent shadow-[0_0_34px_-4px_rgb(var(--g-a6ec3b)/.65)] ring-[rgb(var(--g-d6ff8a))]" : "bg-white/[0.045] text-white light:bg-snow/85 light:shadow-soft ring-white/10 hover:bg-white/10 hover:ring-coral/60",
                )}
              >
                <span className={cn("hex grid shrink-0 place-items-center transition-transform duration-500 group-hover:scale-105", dense ? "h-[44px] w-[40px]" : "h-[60px] w-[54px]", on ? "bg-ink" : "bg-gradient-to-b from-[rgb(var(--g-a9d978))] to-[rgb(var(--g-4f8f3c))]")}>
                  <span className={cn("hex grid place-items-center font-display font-extrabold", dense ? "h-[39px] w-[35px] text-[14px]" : "h-[54px] w-12 text-[17px]", on ? "bg-ink text-coral" : "keep-dark bg-[rgb(var(--g-071a19))] text-white")}>{String(i + 1).padStart(2, "0")}</span>
                </span>
                <Icon className={cn("shrink-0", !on && "ic", dense ? "size-6" : "size-7")} strokeWidth={1.8} aria-hidden />
                <span className="flex-1 text-[clamp(16px,1.35vw,19px)] font-bold leading-tight">{it.title}</span>
                <ChevronRight className={cn("size-6 shrink-0 transition-transform duration-500", on ? "translate-x-1" : "group-hover:translate-x-1")} aria-hidden />
              </button>
            </li>
          );
        })}
      </ol>

      <div className={cn("pl-3.5", dense ? "mt-4" : "mt-6")}>
        {/* Every text is stacked in one cell, so the tallest sets the height */}
        <div className="grid">
          {items.map((it, i) => (
            <p key={i} aria-hidden={i !== active} className={cn(dense ? "max-w-[48ch] text-[17px] leading-snug" : "max-w-[44ch] text-[18px] leading-relaxed", "text-mute transition-opacity duration-500 [grid-area:1/1]", i === active ? "opacity-100" : "opacity-0")}>
              {it.text}
            </p>
          ))}
        </div>
        <span className="mt-3 block h-0.5 max-w-xs overflow-hidden rounded-full bg-white/10" aria-hidden>
          <span key={active} className="block h-full origin-left bg-gradient-to-r from-coral to-teal" style={{ animation: `grow-x ${ms}ms linear both`, animationPlayState: paused ? "paused" : "running" }} />
        </span>
        {!dense && <div className="mt-5 flex gap-4" aria-hidden>
          {items.map((_, i) => <span key={i} className={cn("size-3 rounded-full transition-all duration-500", i === active ? "scale-125 bg-coral shadow-[0_0_12px_rgb(var(--g-a6ec3b)/.9)]" : "bg-white/35")} />)}
        </div>}
      </div>
    </div>
  );
}

/** Backdrop for the showcase sections: a lime arc and a honeycomb in the top corner, with a teal and lime glow below. */
export function GlowBackdrop({ flip }: { flip?: boolean }) {
  return (
    <div aria-hidden data-glow className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", flip && "-scale-x-100")}>
      <div className="pattern-hex absolute right-0 top-0 h-80 w-[46%] [mask-image:radial-gradient(80%_100%_at_80%_0%,#000,transparent)]" />
      <div className="absolute -top-[430px] right-[-160px] h-[600px] w-[900px] rounded-[50%] border-[26px] border-coral/40 [mask-image:linear-gradient(90deg,#000,rgba(0,0,0,.35)_55%,#000)]" />
      <div className="absolute -bottom-80 -left-72 size-[720px] bg-[radial-gradient(closest-side,rgb(var(--g-35c9b5)/.2),transparent)]" />
      <div className="absolute -bottom-72 -right-64 size-[680px] bg-[radial-gradient(closest-side,rgb(var(--g-a6ec3b)/.2),transparent)]" />
      <div className="absolute -bottom-24 -right-10 h-14 w-80 -rotate-45 bg-coral/60" />
    </div>
  );
}
