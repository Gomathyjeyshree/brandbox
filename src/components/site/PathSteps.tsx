"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const DOT = ["#fec951", "#3fbfae", "#f58342", "#ef4a40", "#33a6a2"];
const LOW = 72; // how far every second step drops
const HEX = 84;

/** Steps strung along one wave that draws itself on scroll; each step lights as the wave reaches it. A straight run down the left on small screens. */
export function PathSteps({ steps }: { steps: { title: string; text: string }[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const n = steps.length;

  useEffect(() => {
    const el = ref.current!;
    const mm = gsap.matchMedia(el);
    mm.add({ wide: "(min-width: 1024px)", still: "(prefers-reduced-motion: reduce)" }, (c) => {
      if (c.conditions!.still) return;
      const wide = c.conditions!.wide;
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: wide ? "top 78%" : "top 70%", end: wide ? "top 22%" : "bottom 60%", scrub: 0.6 } });
      tl.fromTo("[data-trail]", { clipPath: wide ? "inset(-20px 100% -20px 0)" : "inset(0 -20px 100% -20px)" }, { clipPath: wide ? "inset(-20px 0% -20px 0)" : "inset(0 -20px 0% -20px)", duration: n }, 0);
      el.querySelectorAll("li").forEach((li, i) => {
        tl.from(li.querySelector("[data-hex]"), { scale: 0.3, rotate: -120, opacity: 0.25, duration: 0.5, ease: "back.out(1.8)" }, i + 0.25);
        tl.from(li.querySelector("[data-card]"), { y: 50, opacity: 0, duration: 0.6, ease: "power2.out" }, i + 0.35);
      });
    });
    return () => mm.revert();
  }, [n]);

  const y = (i: number) => HEX / 2 + (i % 2 ? LOW : 0);
  const x = (i: number) => ((i + 0.5) * 1000) / n;
  let d = `M0 ${y(1)}`;
  for (let i = 0; i <= n; i++) {
    const x0 = i ? x(i - 1) : 0, x1 = i < n ? x(i) : 1000;
    const y0 = i ? y(i - 1) : y(1), y1 = y(i);
    d += `C${(x0 + x1) / 2} ${y0} ${(x0 + x1) / 2} ${y1} ${x1} ${y1}`;
  }

  return (
    <ol ref={ref} className="relative mt-14 grid gap-10 lg:grid-cols-[repeat(var(--n),minmax(0,1fr))] lg:gap-0" style={{ ["--n" as string]: n }}>
      <svg viewBox={`0 0 1000 ${HEX + LOW}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-0 hidden w-full overflow-visible lg:block" style={{ height: HEX + LOW }} fill="none" aria-hidden>
        <path d={d} stroke="var(--color-white)" strokeOpacity={0.12} strokeWidth={2} strokeDasharray="5 8" vectorEffect="non-scaling-stroke" />
        <g data-trail>
          <path d={d} stroke="var(--glow)" strokeOpacity={0.18} strokeWidth={14} vectorEffect="non-scaling-stroke" />
          <path d={d} stroke="var(--glow-hot)" strokeWidth={3} vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      <span data-trail className="absolute bottom-10 left-[36px] top-4 w-[3px] rounded bg-coral shadow-[0_0_14px_rgb(var(--g-a6ec3b)/.7)] lg:hidden" aria-hidden />
      {steps.map((s, i) => (
        <li key={i} className={`relative grid grid-cols-[76px_1fr] items-start gap-4 lg:block lg:px-3 lg:text-center ${i % 2 ? "lg:pt-[72px]" : ""}`}>
          <span data-hex className="hex grid h-[84px] w-[74px] place-items-center lg:mx-auto" style={{ background: DOT[i % DOT.length] }}>
            <span className="hex grid h-[74px] w-[65px] place-items-center bg-[rgb(var(--g-041514))] font-display text-[25px] font-extrabold" style={{ color: DOT[i % DOT.length] }}>{String(i + 1).padStart(2, "0")}</span>
          </span>
          <div data-card style={{ ["--tone" as string]: DOT[i % DOT.length] }} className="tone-card rounded-[24px] bg-card/90 p-6 ring-1 ring-line lg:mt-6 lg:p-7">
            <h3 className="text-[clamp(20px,1.7vw,24px)] font-extrabold text-heading">{s.title}</h3>
            {s.text && <p className="mt-2.5 text-[17px] leading-relaxed text-mute">{s.text}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
