"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { scrollToY } from "@/components/motion/SmoothScroll";

const PHOTO = "/_next/image?url=%2Fgallery%2Fev-mufg-dance.jpg&w=1920&q=70";

/** The BRANDBOX name, centred and kept small: an outline that fills with a live-event photo when it comes into view. */
export function FooterMark() {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false); // the photo is only fetched once the footer is near
  const [on, setOn] = useState(false);

  useEffect(() => {
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) setSeen(true); }, { rootMargin: "1200px 0px" });
    const io = new IntersectionObserver(([e]) => setOn(e.intersectionRatio > 0.45), { threshold: [0, 0.45, 0.6] });
    near.observe(ref.current!);
    io.observe(ref.current!);
    return () => { near.disconnect(); io.disconnect(); };
  }, []);

  const word = { x: 720, y: 218, textAnchor: "middle", textLength: 1400, lengthAdjust: "spacingAndGlyphs", fontSize: 272, fontWeight: 800, style: { fontFamily: "var(--ff-display), Arial, sans-serif" } } as const;
  return (
    <div ref={ref} aria-hidden className="pointer-events-none w-[min(300px,60vw)] select-none">
      <svg viewBox="0 0 1440 236" className="block h-auto w-full overflow-hidden">
        <defs><clipPath id="footer-word"><text {...word}>BRANDBOX</text></clipPath></defs>
        <text {...word} fill="rgba(255,255,255,.03)" stroke="var(--glow)" strokeOpacity={0.55} strokeWidth={1.6}>BRANDBOX</text>
        <g clipPath="url(#footer-word)">
          <g className="transition-[clip-path] duration-[1700ms] ease-[cubic-bezier(.16,1,.3,1)]" style={{ clipPath: on ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)" }}>
            <rect width="1440" height="236" fill="rgb(var(--g-a6ec3b))" />
            {seen && <image href={PHOTO} x="0" y="-300" width="1440" height="820" preserveAspectRatio="xMidYMid slice" />}
            <rect width="1440" height="236" fill="rgb(var(--g-a6ec3b))" opacity=".6" />
          </g>
        </g>
      </svg>
    </div>
  );
}

/** Hexagon button that glides back to the top of the page. */
export function BackToTop() {
  return (
    <button type="button" onClick={() => scrollToY(0)} aria-label="Back to top" className="hex group grid h-[52px] w-[45px] shrink-0 place-items-center bg-coral text-on-accent transition-transform duration-500 hover:-translate-y-1.5 md:justify-self-end md:max-[1539px]:mr-[84px]">
      <ArrowUp className="size-6 transition-transform duration-500 group-hover:-translate-y-1" aria-hidden />
    </button>
  );
}
