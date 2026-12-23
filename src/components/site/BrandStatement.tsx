"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Decor } from "@/components/site/Decor";

gsap.registerPlugin(ScrollTrigger);

const HEX = ["#fec951", "#3fbfae", "#f58342", "#ef4a40", "#33a6a2", "#245d8b"];

/** A large brand statement whose words light up, one after another, as it scrolls through the screen. */
export function BrandStatement({ eyebrow, text }: { eyebrow?: string; text: string }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(el.querySelectorAll(".sw"), { opacity: 0.14 }, { opacity: 1, stagger: 0.12, ease: "none", scrollTrigger: { trigger: el, start: "top 72%", end: "bottom 50%", scrub: true } });
      gsap.fromTo(el.querySelectorAll(".sh"), { scale: 0, rotate: -90 }, { scale: 1, rotate: 0, stagger: 0.15, ease: "back.out(2)", scrollTrigger: { trigger: el, start: "top 70%", end: "bottom 55%", scrub: true } });
    }, el);
    return () => ctx.revert();
  }, []);

  const words = text.split(/\s+/).filter(Boolean);
  // Logo-colour hexagons sit between a few of the words.
  const marks = new Set([Math.floor(words.length * 0.25), Math.floor(words.length * 0.6)]);

  return (
    <section ref={ref} className="section-y tint-sun relative isolate overflow-hidden" aria-label={eyebrow || "Our brand"}>
      <Decor corner="br" />
      <div className="wrap relative">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <p className="mt-6 max-w-[30ch] font-display text-[clamp(28px,3.9vw,58px)] font-semibold leading-[1.16] tracking-[-0.02em] text-navy">
          {words.map((w, i) => (
            <span key={i}>
              <span className="sw">{w}</span>
              {marks.has(i) && <span className="sh hex mx-[0.22em] inline-block size-[0.62em] align-[0.02em]" style={{ background: HEX[i % HEX.length] }} aria-hidden />}{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
