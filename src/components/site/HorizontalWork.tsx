"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { ProjectCard, type CardProject } from "./ProjectCard";

gsap.registerPlugin(ScrollTrigger);

/** Featured projects pinned and scrolled sideways on desktop; a native swipe row on small screens. */
export function HorizontalWork({ projects, heading }: { projects: CardProject[]; heading: string }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const t = track.current!;
      const dist = () => Math.max(0, t.scrollWidth - window.innerWidth);
      gsap.to(t, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: { trigger: section.current, pin: true, start: "top top", end: () => "+=" + dist(), scrub: 1, invalidateOnRefresh: true },
      });
      gsap.from(t.children, { y: 80, opacity: 0, stagger: 0.08, duration: 1, ease: "power3.out", scrollTrigger: { trigger: section.current, start: "top 70%" } });
    });
    return () => mm.revert();
  }, [projects.length]);

  if (projects.length === 0) return null;

  return (
    <section ref={section} className="tint-mint relative isolate overflow-hidden py-20 md:py-28 lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:pb-6 lg:pt-24">
      <div className="wrap mb-12 lg:mb-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Selected work</p>
          <h2 className="mt-4 max-w-[16ch] text-[clamp(32px,4vw,58px)] font-extrabold leading-[1.1] text-heading">{heading}</h2>
        </div>
        <Link href="/work" className="group inline-flex items-center gap-3 font-bold text-heading">
          Explore our work
          <span className="grid size-11 place-items-center rounded-full bg-coral text-on-accent transition-transform group-hover:translate-x-1"><ArrowRight className="size-5" aria-hidden /></span>
        </Link>
      </div>
      <div className="overflow-x-auto [scrollbar-width:none] lg:overflow-visible" data-lenis-prevent-horizontal>
        <div ref={track} className="flex w-max snap-x snap-mandatory gap-6 px-[max(clamp(18px,4vw,40px),calc((100vw-1240px)/2+40px))] pb-4 lg:snap-none">
          {projects.map((p) => (
            <ProjectCard key={p.slug} p={p} aspect="aspect-[4/5]" className={`w-[78vw] shrink-0 snap-start sm:w-[46vw] lg:w-[min(30vw,460px,calc((100svh-370px)*0.8))] lg:min-w-[260px]`} sizes="(max-width: 640px) 78vw, (max-width: 1024px) 46vw, 30vw" />
          ))}
          <Link href="/work" className="grid aspect-[4/5] w-[60vw] shrink-0 snap-start place-items-center rounded-[22px] border-2 border-dashed border-white/25 text-2xl font-extrabold text-heading transition-colors hover:border-coral hover:bg-coral hover:text-on-accent sm:w-[30vw] lg:w-[min(30vw,460px,calc((100svh-370px)*0.8))] lg:min-w-[260px]">
            All projects →
          </Link>
        </div>
      </div>
    </section>
  );
}
