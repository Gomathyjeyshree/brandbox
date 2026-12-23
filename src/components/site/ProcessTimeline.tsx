"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const DOT = ["#fec951", "#3fbfae", "#f58342", "#ef4a40", "#33a6a2", "#245d8b"];

/** Numbered step cards on one row, joined by a line that draws itself as you scroll. Stacks on small screens. */
export function ProcessSteps({ steps, images, className }: { steps: { title: string; text: string }[]; images?: string[]; className?: string }) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const line = el.querySelector("[data-line]");
      if (line) gsap.fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 60%", scrub: true } });
      gsap.from(el.querySelectorAll("li"), { y: 40, opacity: 0, stagger: 0.12, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <ol ref={ref} className={cn("relative grid gap-5 sm:grid-cols-2", steps.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3", className)}>
      {!images && <span data-line className="logo-bar absolute left-6 right-6 top-[30px] hidden h-0.5 origin-left lg:block" aria-hidden />}
      {steps.map((s, i) => (
        <li key={i} style={{ ["--tone" as string]: DOT[i % DOT.length] }} className="tone-card group relative flex flex-col rounded-[24px] bg-card p-6 shadow-soft ring-1 ring-line md:p-7">
          {images?.[i] && (
            <div className="relative -mx-2 -mt-2 mb-5 aspect-[16/10] overflow-hidden rounded-[18px] md:-mx-3 md:-mt-3">
              <Image src={images[i]} alt="" fill sizes="(min-width:1024px) 280px, (min-width:640px) 45vw, 90vw" className="object-cover transition duration-700 group-hover:scale-105" />
            </div>
          )}
          <span className="hex relative z-10 grid size-12 place-items-center text-[15px] font-extrabold text-ink" style={{ background: DOT[i % DOT.length] }}>
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3 className="mt-6 text-xl font-extrabold text-heading">{s.title}</h3>
          {s.text && <p className="mt-2 text-[17px] leading-relaxed text-mute">{s.text}</p>}
        </li>
      ))}
    </ol>
  );
}

/** Kept for existing imports. */
export const ProcessTimeline = ProcessSteps;
