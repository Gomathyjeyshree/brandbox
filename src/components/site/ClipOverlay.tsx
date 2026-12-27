"use client";

import { useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";

/** The only BrandBox branding on client work: the small cube, slightly see-through. */
export function Watermark({ className }: { className?: string }) {
  return <LogoMark className={cn("pointer-events-none absolute size-9 opacity-80", className)} />;
}

/**
 * Names what the clip is showing right now. The clips give every shot the same time, so the shot follows from the clock.
 * Needs the video to sit under the same [data-media] element.
 */
export function ClipCaption({ shots, className }: { shots?: string[]; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shot, setShot] = useState(0);
  const count = shots?.length ?? 0;

  useEffect(() => {
    const v = ref.current?.closest("[data-media]")?.querySelector("video");
    if (!v || !count) return;
    const tick = () => { if (v.duration) setShot(Math.min(count - 1, Math.floor((v.currentTime / v.duration) * count))); };
    v.addEventListener("timeupdate", tick);
    return () => v.removeEventListener("timeupdate", tick);
  }, [count]);

  if (!shots?.length) return null;
  return (
    <span ref={ref} aria-hidden className={cn("keep-dark pointer-events-none absolute rounded-full bg-black/60 px-4 py-1.5 text-[15px] font-semibold text-snow backdrop-blur-sm", className)}>
      <span key={shot} className="block animate-[rise_.5s_cubic-bezier(.16,1,.3,1)_both]">{shots[shot]}</span>
    </span>
  );
}
