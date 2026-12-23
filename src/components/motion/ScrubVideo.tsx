"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

/** A muted clip whose playhead follows the element through the viewport, with a slight zoom and an accent hex frame. */
export function ScrubVideo({ src, poster, className }: { src: string; poster?: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // poster frame only
    let target = 0, shown = 0;
    v.play().then(() => v.pause()).catch(() => {});
    const st = ScrollTrigger.create({
      trigger: box.current,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (s) => {
        target = s.progress;
        v.style.transform = `scale(${1.15 - s.progress * 0.12})`;
      },
    });
    const tick = () => {
      if (!v.duration || v.readyState < 2) return;
      shown += (target - shown) * 0.15;
      const t = shown * (v.duration - 0.05);
      if (Math.abs(v.currentTime - t) > 0.016) v.currentTime = t;
    };
    gsap.ticker.add(tick);
    return () => {
      st.kill();
      gsap.ticker.remove(tick);
    };
  }, [src]);

  return (
    <div ref={box} className={cn("relative overflow-hidden bg-navy-deep", className)}>
      <video ref={video} src={src} poster={poster} muted playsInline preload="auto" aria-hidden className="size-full object-cover will-change-transform" />
    </div>
  );
}
