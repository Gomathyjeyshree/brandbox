"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Media } from "@/components/ui/Media";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

/** Image that wipes in with a clip-path as it enters, then drifts with scroll (parallax). */
export function ParallaxImage({
  src,
  alt,
  className,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority,
  from = "bottom",
  strength = 10,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  from?: "bottom" | "left" | "right";
  strength?: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = { bottom: "inset(100% 0% 0% 0%)", left: "inset(0% 100% 0% 0%)", right: "inset(0% 0% 0% 100%)" }[from];
    const ctx = gsap.context(() => {
      gsap.fromTo(box.current, { clipPath: start }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "power4.inOut", scrollTrigger: { trigger: box.current, start: "top 88%" } });
      gsap.fromTo(inner.current, { yPercent: -strength, scale: 1.25 }, { yPercent: strength, scale: 1.12, ease: "none", scrollTrigger: { trigger: box.current, start: "top bottom", end: "bottom top", scrub: true } });
    });
    return () => ctx.revert();
  }, [from, strength]);

  return (
    <div ref={box} className={cn("relative overflow-hidden", className)}>
      <div ref={inner} className="absolute inset-0 scale-110 will-change-transform">
        <Media src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    </div>
  );
}
