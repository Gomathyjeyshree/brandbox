"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * A silent looping clip laid over a photo. It loads and plays only while on screen, and fades in once it is really playing,
 * so the photo stays as the fallback (slow connections, blocked autoplay, reduced motion).
 * `calm` holds the frame while the page is scrolling: for groups of clips, which would otherwise make scrolling stutter.
 */
export function LoopVideo({ src, className, calm }: { src: string; className?: string; calm?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const sync = () => {
      if (visible) v.play().catch(() => {});
      else v.pause();
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!timer || !visible) sync();
    }, { threshold: 0.2 });
    const onScroll = () => {
      clearTimeout(timer);
      if (!v.paused) v.pause();
      timer = setTimeout(() => {
        timer = undefined;
        sync();
      }, 160);
    };
    io.observe(v);
    if (calm) window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [src, calm]);

  return <video ref={ref} src={src} muted loop playsInline preload="none" aria-hidden onPlaying={() => setPlaying(true)} className={cn("absolute inset-0 size-full object-cover transition-opacity duration-700", playing ? "opacity-100" : "opacity-0", className)} />;
}
