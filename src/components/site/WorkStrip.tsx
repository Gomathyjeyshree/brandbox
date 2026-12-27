"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProjectCard, type CardProject } from "@/components/site/ProjectCard";
import { SectionHead } from "@/components/site/SectionHead";

/** Projects in a swipeable row with previous / next buttons. */
export function WorkStrip({ projects, link }: { projects: CardProject[]; link: boolean }) {
  const track = useRef<HTMLUListElement>(null);
  if (!projects.length) return null;
  const move = (d: number) => {
    const t = track.current;
    if (!t) return;
    const end = t.scrollWidth - t.clientWidth;
    const step = (t.firstElementChild as HTMLElement).offsetWidth + 20;
    // Wrap around at either end
    const to = d > 0 && t.scrollLeft >= end - 4 ? 0 : d < 0 && t.scrollLeft <= 4 ? end : t.scrollLeft + d * step;
    t.scrollTo({ left: to, behavior: "smooth" });
  };
  const arrow = "grid size-14 place-items-center rounded-full text-white ring-2 ring-coral/70 transition duration-300 hover:scale-105 hover:bg-coral hover:text-on-accent";
  return (
    <section id="work" aria-label="Portfolio" className="relative overflow-hidden bg-navy-deep pb-16 pt-8 lg:pb-20">
      <div className="wrap">
        <SectionHead eyebrow="Portfolio" title="Projects we are *proud of*" text="Explore our diverse range of projects across events, branding and more." action={<div className="flex gap-3"><button type="button" onClick={() => move(-1)} aria-label="Previous projects" className={arrow}><ChevronLeft className="size-6" aria-hidden /></button><button type="button" onClick={() => move(1)} aria-label="Next projects" className={arrow}><ChevronRight className="size-6" aria-hidden /></button></div>} />
        <ul ref={track} className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-1 pb-3 pt-1 [scrollbar-width:none]">
          {projects.map((p) => (
            <li key={p.slug} className="w-[80%] shrink-0 snap-start sm:w-[46%] lg:w-[31.8%]"><ProjectCard p={p} link={link} aspect="aspect-[16/10]" sizes="(max-width:640px) 80vw, (max-width:1024px) 46vw, 380px" /></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
