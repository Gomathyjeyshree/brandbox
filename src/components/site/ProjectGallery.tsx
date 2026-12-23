"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { Media } from "@/components/ui/Media";
import { cn } from "@/lib/utils";

type Item = { id: string; url: string; alt: string; kind: "IMAGE" | "VIDEO"; width: number | null; height: number | null };

/** Project media in a varied grid; any item opens a keyboard-friendly lightbox with swipe and arrows. */
export function ProjectGallery({ items, title }: { items: Item[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length)), [items.length]);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const touch = useRef(0);

  useEffect(() => {
    if (open === null) return;
    closeBtn.current?.focus();
    document.documentElement.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      document.documentElement.style.overflow = "";
    };
  }, [open, close, step]);

  const cur = open === null ? null : items[open];

  return (
    <>
      <ul className="grid grid-cols-1 gap-5 md:grid-cols-6">
        {items.map((it, i) => (
          <motion.li
            key={it.id}
            className={cn(items.length === 1 ? "md:col-span-6" : i % 3 === 0 ? "md:col-span-6" : "md:col-span-3")}
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            <button type="button" onClick={() => setOpen(i)} className="group relative block w-full overflow-hidden rounded-[22px] bg-card-2" aria-label={`Open ${it.alt || title} full screen`}>
              {it.kind === "VIDEO" ? (
                <div className="relative aspect-video">
                  <video src={it.url} muted playsInline preload="metadata" className="absolute inset-0 size-full object-cover" />
                  <span className="hex absolute left-1/2 top-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center bg-coral text-on-accent transition-transform group-hover:scale-110">
                    <Play className="ml-1 size-7" aria-hidden />
                  </span>
                </div>
              ) : (
                <div className={cn("relative", i % 3 === 0 || items.length === 1 ? "aspect-[16/9]" : "aspect-[4/3]")}>
                  <Media src={it.url} alt={it.alt || title} fill sizes={i % 3 === 0 ? "100vw" : "(max-width: 768px) 100vw, 50vw"} className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-105" />
                </div>
              )}
            </button>
          </motion.li>
        ))}
      </ul>

      <AnimatePresence>
        {cur && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${title}: media ${open! + 1} of ${items.length}`}
            className="keep-dark fixed inset-0 z-[160] grid place-items-center bg-navy-deep/95 p-4 backdrop-blur md:p-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => e.target === e.currentTarget && close()}
            onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              const dx = e.changedTouches[0].clientX - touch.current;
              if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
            }}
            data-lenis-prevent
          >
            <motion.figure key={cur.id} className="relative grid max-h-full w-full max-w-6xl justify-items-center gap-4" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
              {cur.kind === "VIDEO" ? (
                <video src={cur.url} controls autoPlay playsInline className="max-h-[78vh] w-full rounded-2xl bg-black" />
              ) : (
                <div className="relative h-[78vh] w-full">
                  <Media src={cur.url} alt={cur.alt || title} fill sizes="100vw" className="object-contain" />
                </div>
              )}
              <figcaption className="text-center text-white">
                {cur.alt || title} <span className="text-white/85">· {open! + 1} / {items.length}</span>
              </figcaption>
            </motion.figure>
            <button ref={closeBtn} type="button" onClick={close} className="absolute right-4 top-4 grid size-12 place-items-center rounded-full bg-snow text-ink hover:bg-sun" aria-label="Close">
              <X className="size-5" aria-hidden />
            </button>
            {items.length > 1 && (
              <>
                <button type="button" onClick={() => step(-1)} className="absolute left-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-coral hover:text-on-accent" aria-label="Previous">
                  <ChevronLeft className="size-6" aria-hidden />
                </button>
                <button type="button" onClick={() => step(1)} className="absolute right-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-coral hover:text-on-accent" aria-label="Next">
                  <ChevronRight className="size-6" aria-hidden />
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
