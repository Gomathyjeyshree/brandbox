"use client";

import Image from "next/image";
import { Gem, HeartHandshake, Layers, Lightbulb, Sparkles, Users } from "lucide-react";
import { SectionHead } from "@/components/site/SectionHead";
import { GlowBackdrop, HexRail, useAutoStep } from "@/components/site/HexRail";
import { cn } from "@/lib/utils";

const SEG = ["#fec951", "#3fbfae", "#33a6a2", "#2f7fc0", "#ef4a40", "#f58342"]; // the logo's six segments, clockwise
const ICONS = [Sparkles, Layers, Lightbulb, HeartHandshake, Users, Gem];
const PHOTOS = ["/showcase/events-hall.jpg", "/showcase/branding-billboard.jpg", "/showcase/btl-booth.jpg", "/showcase/btl-kiosk.jpg", "/showcase/crew-camera.jpg", "/showcase/branding-lobby.jpg"];
const STEP = 4500;
const R = 47, r = 41.5;

const pt = (rad: number, i: number) => {
  const a = (Math.PI / 3) * i - Math.PI / 2;
  return [50 + rad * Math.cos(a), 50 + rad * Math.sin(a)] as const;
};
const f = (n: number) => n.toFixed(2);
/** Centre of side i, pushed out to the given distance. */
const side = (i: number, d: number) => {
  const a = ((60 * i - 60) * Math.PI) / 180;
  return [50 + d * Math.cos(a), 50 + d * Math.sin(a)] as const;
};

/**
 * Up to six values around the BrandBox hexagon: the logo itself becomes the frame of a photo stage.
 * Picking a value lights its side of the logo and swaps the photo inside; it cycles until hovered or focused.
 */
export function AboutValues({ eyebrow, heading, items }: { eyebrow?: string; heading: string; items: { title: string; text?: string }[] }) {
  const list = items.slice(0, 6);
  const { active, setActive, paused, hold } = useAutoStep(list.length, STEP);

  if (!list.length) return null;

  return (
    <section className="section-y relative isolate overflow-hidden bg-navy-deep">
      <GlowBackdrop />
      <div className="wrap">
        <SectionHead eyebrow={eyebrow} title={heading} />
        <div className="mt-12 grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16" {...hold}>
          <HexRail items={list} icons={ICONS} active={active} onPick={setActive} ms={STEP} paused={paused} compact />

          <div className="relative order-first mx-auto aspect-square w-full max-w-[600px] lg:order-last">
            {/* One glow per colour, cross-faded: cheaper to scroll than a blur */}
            {SEG.map((c, i) => <div key={c} aria-hidden className={cn("absolute -inset-[6%] transition-opacity duration-1000", i === active ? "opacity-45" : "opacity-0")} style={{ background: `radial-gradient(closest-side, ${c} 35%, transparent)` }} />)}
            <svg viewBox="0 0 100 100" className="absolute inset-0 size-full will-change-transform [animation:spin-slow_60s_linear_infinite]" aria-hidden>
              <circle cx="50" cy="50" r="49.5" fill="none" stroke="var(--glow)" strokeOpacity=".45" strokeWidth=".25" strokeDasharray="1 2" />
            </svg>
            <svg viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible" aria-hidden>
              {SEG.map((c, i) => {
                const [a, b, cc, d] = [pt(R, i), pt(R, i + 1), pt(r, i + 1), pt(r, i)];
                const on = i === active;
                return (
                  <path
                    key={i}
                    d={`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}L${f(cc[0])} ${f(cc[1])}L${f(d[0])} ${f(d[1])}Z`}
                    fill={c}
                    stroke={c}
                    strokeWidth={on ? 1.1 : 0}
                    strokeLinejoin="round"
                    style={{ opacity: on ? 1 : 0.4, transition: "opacity .6s, stroke-width .6s" }}
                  />
                );
              })}
            </svg>

            {/* Photo inside the logo */}
            <div className="keep-dark hex absolute left-1/2 top-1/2 h-[80%] w-[69.3%] -translate-x-1/2 -translate-y-1/2 bg-navy-deep">
              {list.map((_, i) => (
                <Image key={i} src={PHOTOS[i]} alt="" fill sizes="(min-width:1024px) 420px, 70vw" className={cn("object-cover transition-[opacity,scale] duration-1000 ease-out", i === active ? "scale-100 opacity-100" : "scale-110 opacity-0")} />
              ))}
              <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/85 via-35% to-transparent to-60%" />
              <div key={active} className="absolute inset-x-[16%] bottom-[15%] animate-[page-in_.6s_ease-out] text-center">
                <span className="font-display text-[clamp(20px,2.2vw,30px)] font-extrabold leading-none text-coral">{String(active + 1).padStart(2, "0")}</span>
                <span className="mt-1.5 block font-display text-[clamp(15px,1.6vw,22px)] font-bold leading-tight text-white">{list[active].title}</span>
              </div>
            </div>

            {/* A badge on each side of the logo (the list has the same controls for keyboard and screen readers) */}
            {list.map((_, i) => {
              const Icon = ICONS[i];
              const [x, y] = side(i, 38.3);
              const on = i === active;
              return (
                <button
                  key={i}
                  type="button"
                  tabIndex={-1}
                  aria-hidden
                  onClick={() => setActive(i)}
                  className={cn("hex absolute grid h-14 w-[50px] -translate-x-1/2 -translate-y-1/2 place-items-center transition duration-500 hover:scale-110 sm:h-[68px] sm:w-[60px]", on ? "scale-110 text-on-accent" : "bg-[rgb(var(--g-0d2b28))] text-white light:bg-snow")}
                  style={{ left: `${f(x)}%`, top: `${f(y)}%`, background: on ? "rgb(var(--g-a6ec3b))" : undefined }}
                >
                  <Icon className="size-6 sm:size-7" strokeWidth={1.8} />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
