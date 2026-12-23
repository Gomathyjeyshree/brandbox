"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Gift, Leaf, Megaphone, Play, Wand2 } from "lucide-react";
import { SectionHead } from "@/components/site/SectionHead";
import { FilmDialog, type FilmHandle } from "@/components/site/FilmDialog";
import { GlowBackdrop, HexRail, useAutoStep } from "@/components/site/HexRail";
import { cn } from "@/lib/utils";

export type Touchpoint = { title: string; text: string; image: string };

const ICONS = [CalendarDays, Megaphone, Leaf, Gift, Wand2];
const STEP = 5000;

/**
 * Brand touchpoints: hexagon-numbered pills on one side, a glowing photo stage on the other, with the branding film behind the play button.
 * It advances on its own (paused on hover or focus, and off for reduced motion).
 */
export function BrandShowcase({ eyebrow, heading, items }: { eyebrow?: string; heading: string; items: Touchpoint[] }) {
  const { active, setActive, paused, setPaused, hold } = useAutoStep(items.length, STEP);
  const film = useRef<FilmHandle>(null);

  if (!items.length) return null;

  const play = () => {
    setPaused(true);
    film.current?.open("/video/branding-film.mp4", "Branding showcase video");
  };

  return (
    <section className="section-y relative isolate overflow-hidden bg-navy-deep" aria-label={eyebrow || "Branding"}>
      <GlowBackdrop />
      <div className="wrap">
        <SectionHead
          eyebrow={eyebrow}
          title={heading}
          action={
            <Link href="/services" className="group inline-flex items-center gap-4 text-[18px] font-semibold text-white hover:text-coral">
              Explore our services
              <span className="grid size-14 place-items-center rounded-full text-coral ring-2 ring-coral transition duration-500 group-hover:rotate-45 group-hover:bg-coral group-hover:text-on-accent"><ArrowUpRight className="size-6" aria-hidden /></span>
            </Link>
          }
        />

        <div className="mt-12 grid items-start gap-10 lg:mt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14" {...hold}>
          <HexRail items={items} icons={ICONS} active={active} onPick={setActive} ms={STEP} paused={paused} />

          <div className="keep-dark relative order-first aspect-[4/3] overflow-hidden rounded-[28px] bg-navy-deep shadow-[0_0_60px_-8px_rgb(var(--g-a6ec3b)/.55)] ring-2 ring-coral lg:order-last lg:aspect-auto lg:h-full lg:min-h-[480px]">
            {items.map((it, i) => (
              <div key={i} className={cn("absolute inset-0 transition-[opacity,transform] duration-[1100ms] ease-out", i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0")}>
                {it.image && <Image src={it.image} alt="" fill sizes="(min-width:1024px) 58vw, 100vw" className="object-cover" />}
              </div>
            ))}
            <button type="button" onClick={play} className="group absolute inset-0 grid place-items-center" aria-label="Watch the branding showcase video">
              <span className="grid size-24 place-items-center rounded-full bg-black/45 text-white ring-8 ring-white/15 backdrop-blur-sm transition duration-500 group-hover:scale-110 group-hover:bg-coral group-hover:text-on-accent">
                <Play className="ml-1 size-10 fill-current" aria-hidden />
              </span>
              <span className="absolute bottom-5 right-5 inline-flex min-h-12 items-center gap-2.5 rounded-full bg-navy-deep/85 px-5 text-[16px] font-semibold text-white ring-2 ring-coral">
                <Play className="size-4 fill-coral text-coral" aria-hidden /> Watch Showcase
              </span>
            </button>
          </div>
        </div>
      </div>

      <FilmDialog ref={film} onClose={() => setPaused(false)} />
    </section>
  );
}
