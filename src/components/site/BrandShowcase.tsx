"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionHead } from "@/components/site/SectionHead";
import { cn } from "@/lib/utils";
import { Decor } from "@/components/site/Decor";

export type Touchpoint = { title: string; text: string; image: string };

const TONE = ["#fec951", "#3fbfae", "#f58342", "#ef4a40", "#33a6a2", "#245d8b"];
const STEP = 5000;

/**
 * Brand touchpoints as an interactive showcase: a numbered list on one side, a large photo stage on the other.
 * It advances on its own (paused on hover or focus, and off for reduced motion); hovering or tapping an item shows it.
 */
export function BrandShowcase({ eyebrow, heading, items }: { eyebrow?: string; heading: string; items: Touchpoint[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % items.length), STEP);
    return () => clearTimeout(t);
  }, [active, paused, items.length]);

  if (!items.length) return null;

  return (
    <section className="section-y tint-sky relative isolate overflow-hidden" aria-label={eyebrow || "Branding"}>
      <Decor corner="tl" />
      <div className="logo-bar absolute inset-x-0 top-0 h-1" aria-hidden />
      <div className="wrap">
        <SectionHead
          eyebrow={eyebrow}
          title={heading}
          action={
            <Link href="/services#branding" className="group inline-flex items-center gap-2 text-[17px] font-bold text-navy hover:text-coral">
              Explore branding
              <span className="grid size-9 place-items-center rounded-full bg-coral text-white transition-transform group-hover:rotate-45"><ArrowUpRight className="size-4" aria-hidden /></span>
            </Link>
          }
        />

        <div className="mt-12 grid gap-8 lg:mt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
          {/* Photo stage */}
          <div className="relative order-first lg:order-last">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-navy-deep shadow-[0_40px_80px_-40px_rgba(9,70,111,.6)]">
              {items.map((it, i) => (
                <div key={i} className={cn("absolute inset-0 transition-[opacity,transform] duration-[1100ms] ease-out", i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0")} aria-hidden={i !== active}>
                  {it.image && <Image src={it.image} alt="" fill loading="eager" sizes="(min-width:1024px) 58vw, 100vw" className="object-cover" />}
                </div>
              ))}
              <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/85 via-navy-deep/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white md:p-8">
                <p key={active} className="animate-[page-in_.6s_ease-out] text-[13.5px] font-extrabold uppercase tracking-[0.2em]" style={{ color: TONE[active % TONE.length] }}>
                  Touchpoint 0{active + 1}
                </p>
                <p key={`t${active}`} className="mt-2 animate-[page-in_.7s_ease-out] font-display text-[clamp(24px,2.6vw,38px)] font-bold leading-tight">{items[active].title}</p>
              </div>
            </div>
            <span className="hex absolute -right-3 -top-4 hidden size-12 animate-[float_7s_ease-in-out_infinite] bg-sun sm:block" aria-hidden />
            <span className="hex absolute -bottom-4 left-10 hidden size-8 animate-[float_8s_ease-in-out_infinite] bg-aqua [animation-delay:-3s] sm:block" aria-hidden />
          </div>

          {/* List */}
          <ol className="grid content-center gap-2">
            {items.map((it, i) => {
              const on = i === active;
              return (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    onMouseEnter={() => setActive(i)}
                    aria-pressed={on}
                    className={cn("group w-full rounded-[20px] px-5 py-4 text-left transition-colors duration-300", on ? "bg-white shadow-soft ring-1 ring-line" : "hover:bg-white/60")}
                  >
                    <span className="flex items-center gap-4">
                      <span className="hex grid size-10 shrink-0 place-items-center text-[13.5px] font-extrabold text-ink transition-transform duration-500 group-hover:rotate-[60deg]" style={{ background: on ? TONE[i % TONE.length] : "#ffffff" }}>
                        0{i + 1}
                      </span>
                      <span className={cn("font-display text-[clamp(18px,1.6vw,22px)] font-bold transition-colors", on ? "text-navy" : "text-navy/55")}>{it.title}</span>
                    </span>
                    <span className={cn("grid transition-[grid-template-rows] duration-500", on ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                      <span className="overflow-hidden">
                        <span className="block pl-14 pt-2 text-[17px] leading-relaxed text-mute">{it.text}</span>
                        <span className="ml-14 mt-3 block h-[3px] overflow-hidden rounded-full bg-line">
                          {on && <span key={active} className="block h-full origin-left rounded-full" style={{ background: TONE[i % TONE.length], animation: `grow-x ${STEP}ms linear both`, animationPlayState: paused ? "paused" : "running" }} />}
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
