"use client";

import { useEffect, useState } from "react";
import { SectionHead } from "@/components/site/SectionHead";
import { cn } from "@/lib/utils";
import { Decor } from "@/components/site/Decor";

const SEG = ["#fec951", "#3fbfae", "#33a6a2", "#245d8b", "#ef4a40", "#f58342"]; // the logo's six segments, clockwise
const R = 47, r = 29;
const pt = (rad: number, i: number) => {
  const a = (Math.PI / 3) * i - Math.PI / 2;
  return [50 + rad * Math.cos(a), 50 + rad * Math.sin(a)] as const;
};
const f = (n: number) => n.toFixed(2);

/**
 * "What the box stands for": up to six values, each one a segment of the BrandBox hexagon.
 * The active value's segment slides out and its name sits in the white core; it cycles until hovered.
 */
export function AboutValues({ eyebrow, heading, items }: { eyebrow?: string; heading: string; items: { title: string; text?: string }[] }) {
  const list = items.slice(0, 6);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || list.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % list.length), 3200);
    return () => clearTimeout(t);
  }, [active, paused, list.length]);

  if (!list.length) return null;

  return (
    <section className="section-y tint-mint relative isolate overflow-hidden">
      <Decor corner="tl" />
      <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <div>
          <SectionHead eyebrow={eyebrow} title={heading} />
          <ol className="mt-10 grid gap-2 sm:grid-cols-2">
            {list.map((it, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => { setActive(i); setPaused(true); }}
                  aria-pressed={i === active}
                  className={cn("flex w-full items-center gap-3.5 rounded-[18px] px-4 py-3.5 text-left transition-all duration-300", i === active ? "bg-white shadow-soft ring-1 ring-line" : "hover:bg-white/60")}
                >
                  <span className="hex size-6 shrink-0 transition-transform duration-500" style={{ background: SEG[i], transform: i === active ? "rotate(60deg) scale(1.15)" : undefined }} aria-hidden />
                  <span className={cn("text-[17px] font-bold leading-snug transition-colors", i === active ? "text-navy" : "text-navy/60")}>{it.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[460px]">
          <svg viewBox="-8 -8 116 116" className="absolute inset-0 size-full" aria-hidden>
            <circle cx="50" cy="50" r="56" fill="none" stroke="#dde6e8" strokeWidth="0.5" strokeDasharray="1.5 2.5" className="origin-center [animation:spin-slow_40s_linear_infinite] [transform-box:fill-box]" />
            {SEG.map((c, i) => {
              const [a, b, cc, d] = [pt(R, i), pt(R, i + 1), pt(r, i + 1), pt(r, i)];
              const mid = ((60 * i - 60) * Math.PI) / 180;
              const on = i === active && i < list.length;
              return (
                <path
                  key={i}
                  d={`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}L${f(cc[0])} ${f(cc[1])}L${f(d[0])} ${f(d[1])}Z`}
                  fill={c}
                  stroke={c}
                  strokeWidth={0.6}
                  strokeLinejoin="round"
                  onClick={() => i < list.length && setActive(i)}
                  className={cn(i < list.length && "cursor-pointer")}
                  style={{ transform: on ? `translate(${f(Math.cos(mid) * 5)}px, ${f(Math.sin(mid) * 5)}px)` : "none", opacity: on ? 1 : 0.38, transition: "transform .6s cubic-bezier(.16,1,.3,1), opacity .5s" }}
                />
              );
            })}
            <path d={Array.from({ length: 6 }, (_, i) => `${i ? "L" : "M"}${f(pt(r, i)[0])} ${f(pt(r, i)[1])}`).join("") + "Z"} fill="#fff" />
          </svg>
          <div className="absolute inset-[31%] grid place-items-center text-center" aria-live="polite">
            <div key={active} className="animate-[page-in_.5s_ease-out]">
              <span className="block text-[13.5px] font-extrabold uppercase tracking-[0.2em]" style={{ color: SEG[active] === "#fec951" ? "#c99a12" : SEG[active] }}>0{active + 1}</span>
              <span className="mt-1 block font-display text-[clamp(15px,1.7vw,21px)] font-bold leading-tight text-navy">{list[active].title}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
