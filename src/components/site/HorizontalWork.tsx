"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { ArrowRight, Pause, Play } from "lucide-react";
import { ProjectCard, type CardProject } from "./ProjectCard";

const SPEED = 46; // pixels a second

/** Featured projects as a strip that moves by itself. It waits while hovered or focused, and can be dragged or swiped. */
export function HorizontalWork({ projects, heading, link }: { projects: CardProject[]; heading: string; link: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(null); // the visitor's own play / pause
  const stopped = choice ?? !!reduce;
  const off = useRef(false);
  useEffect(() => { off.current = stopped; }, [stopped]);
  // Enough copies to fill a wide screen while one set scrolls away
  const copies = projects.length ? Math.max(2, Math.ceil(12 / projects.length) + 1) : 0;

  useEffect(() => {
    const el = box.current, t = track.current;
    if (!el || !t) return;
    let x = 0, last = 0, raf = 0, seen = false, hover = false, focus = false;
    let drag: { id: number; from: number; x: number; moved: boolean } | null = null;
    const set = () => t.scrollWidth / copies; // width of one set
    const paint = () => { const w = set(); x = ((x % w) - w) % w; t.style.transform = `translate3d(${x}px,0,0)`; };
    const tick = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      if (!off.current && !hover && !focus && !drag) { x -= (SPEED * dt) / 1000; paint(); }
      raf = seen ? requestAnimationFrame(tick) : 0;
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    });
    io.observe(el);

    const enter = (e: PointerEvent) => { if (e.pointerType === "mouse") hover = true; };
    const leave = () => { hover = false; };
    const down = (e: PointerEvent) => { if (e.button === 0) drag = { id: e.pointerId, from: e.clientX, x, moved: false }; };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = e.clientX - drag.from;
      if (!drag.moved && Math.abs(d) < 7) return;
      if (!drag.moved) { drag.moved = true; el.setPointerCapture(drag.id); }
      x = drag.x + d;
      paint();
    };
    const up = () => {
      if (drag?.moved) el.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); }, { capture: true, once: true });
      drag = null;
    };
    const noGhost = (e: DragEvent) => e.preventDefault();
    const focusIn = (e: FocusEvent) => {
      const card = (e.target as HTMLElement).closest("li");
      if (!card || !(e.target as HTMLElement).matches(":focus-visible")) return;
      focus = true;
      el.scrollLeft = 0;
      x = Math.min(0, innerWidth * 0.1 - card.offsetLeft);
      t.style.transform = `translate3d(${x}px,0,0)`;
    };
    const focusOut = () => { focus = false; };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("dragstart", noGhost);
    el.addEventListener("focusin", focusIn);
    el.addEventListener("focusout", focusOut);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("dragstart", noGhost);
      el.removeEventListener("focusin", focusIn);
      el.removeEventListener("focusout", focusOut);
    };
  }, [copies]);

  if (projects.length === 0) return null;

  return (
    <section className="section-y tint-mint relative isolate overflow-hidden" aria-label="Our portfolio">
      <div className="wrap mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Our portfolio</p>
          <h2 className="mt-4 max-w-[16ch] text-[clamp(32px,4vw,58px)] font-extrabold leading-[1.1] text-heading">{heading}</h2>
        </div>
        <div className="flex items-center gap-5">
          <button type="button" onClick={() => setChoice(!stopped)} aria-label={stopped ? "Play the moving photos" : "Pause the moving photos"} className="grid size-11 place-items-center rounded-full text-heading ring-2 ring-coral/70 transition-colors hover:bg-coral hover:text-on-accent">
            {stopped ? <Play className="ml-0.5 size-4 fill-current" aria-hidden /> : <Pause className="size-4 fill-current" aria-hidden />}
          </button>
          <Link href={link ? "/portfolio" : "/services"} className="group inline-flex items-center gap-3 font-bold text-heading">
            {link ? "View our portfolio" : "Explore our services"}
            <span className="grid size-11 place-items-center rounded-full bg-coral text-on-accent transition-transform group-hover:translate-x-1"><ArrowRight className="size-5" aria-hidden /></span>
          </Link>
        </div>
      </div>
      <div ref={box} className="cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing">
        <ul ref={track} className="flex w-max will-change-transform">
          {Array.from({ length: copies }, (_, c) =>
            projects.map((p) => (
              <li key={`${c}-${p.slug}`} aria-hidden={c > 0 || undefined} className="w-[70vw] shrink-0 pr-5 sm:w-[42vw] lg:w-[min(27vw,400px)]">
                <ProjectCard p={p} link={link} tabIndex={c > 0 ? -1 : undefined} sizes="(max-width: 640px) 70vw, (max-width: 1024px) 42vw, 400px" />
              </li>
            )),
          )}
        </ul>
      </div>
    </section>
  );
}
