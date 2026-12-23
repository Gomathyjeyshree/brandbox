"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** Sticky jump chips for the services list; the chip for the service on screen lights up. */
export function ServiceJump({ items }: { items: { slug: string; title: string; color: string }[] }) {
  const [active, setActive] = useState(items[0]?.slug);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.slug)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label="Services" className="sticky top-20 z-30 border-b border-line bg-paper/95 shadow-[0_10px_24px_-18px_rgba(11,34,56,.45)] backdrop-blur-xl">
      <ul className="wrap flex gap-2 overflow-x-auto py-3 [scrollbar-width:none]">
        {items.map((s, i) => {
          const on = s.slug === active;
          return (
            <li key={s.slug} className="shrink-0">
              <a
                href={`#${s.slug}`}
                aria-current={on ? "true" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2.5 rounded-full px-5 text-[17px] font-bold ring-1 transition-all duration-300",
                  on ? "bg-coral text-ink ring-coral shadow-soft" : "bg-card text-heading ring-line hover:ring-coral",
                )}
              >
                <span className="font-display text-[13px] opacity-70">{String(i + 1).padStart(2, "0")}</span>
                <span className="hex inline-block size-2.5" style={{ background: s.color }} />
                {s.title}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
