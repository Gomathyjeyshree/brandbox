"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Gift, Leaf, Megaphone, Play, Wand2 } from "lucide-react";
import { LoopVideo } from "@/components/motion/LoopVideo";
import { SplitText } from "@/components/motion/SplitText";
import { FilmDialog, type FilmHandle } from "@/components/site/FilmDialog";
import { GlowBackdrop, HexRail, useAutoStep } from "@/components/site/HexRail";
import { cn } from "@/lib/utils";

export type Touchpoint = { title: string; text: string; image: string; video?: string };

const ICONS = [CalendarDays, Megaphone, Leaf, Gift, Wand2];
const STEP = 7000;

/**
 * Brand touchpoints: hexagon-numbered pills on one side, a glowing stage on the other that plays the clip belonging to
 * the open pill (the play button opens the same clip large). Sized so the whole section fits on a laptop screen.
 * It advances on its own (paused on hover or focus, and off for reduced motion).
 */
export function BrandShowcase({ eyebrow, heading, items }: { eyebrow?: string; heading: string; items: Touchpoint[] }) {
  const { active, setActive, paused, setPaused, hold } = useAutoStep(items.length, STEP);
  const film = useRef<FilmHandle>(null);

  if (!items.length) return null;

  const now = items[active];
  const play = () => {
    if (!now.video) return;
    setPaused(true);
    film.current?.open(now.video, `${now.title} video`);
  };

  return (
    <section className="section-y relative isolate overflow-hidden bg-navy-deep lg:!py-9" aria-label={eyebrow || "Branding"}>
      <GlowBackdrop />
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <SplitText text={heading} className="mt-2 text-[clamp(30px,3.1vw,46px)] font-extrabold leading-[1.1] text-heading" accentClass="text-coral" />
          </div>
          <Link href="/services" className="group inline-flex items-center gap-3 text-[17px] font-semibold text-white hover:text-coral">
            Explore our services
            <span className="grid size-11 place-items-center rounded-full text-coral ring-2 ring-coral transition duration-500 group-hover:rotate-45 group-hover:bg-coral group-hover:text-on-accent"><ArrowUpRight className="size-5" aria-hidden /></span>
          </Link>
        </div>

        <div className="mt-8 grid items-start gap-8 lg:mt-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12" {...hold}>
          <HexRail items={items} icons={ICONS} active={active} onPick={setActive} ms={STEP} paused={paused} dense />

          <div className="keep-dark relative order-first aspect-video overflow-hidden rounded-[28px] bg-navy-deep shadow-[0_0_60px_-8px_rgb(var(--g-a6ec3b)/.55)] ring-2 ring-coral lg:order-last lg:aspect-auto lg:h-full lg:min-h-[400px]">
            {items.map((it, i) => (
              <div key={i} className={cn("absolute inset-0 transition-[opacity,transform] duration-[1100ms] ease-out", i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0")}>
                {it.image && <Image src={it.image} alt="" fill sizes="(min-width:1024px) 58vw, 100vw" className="object-cover" />}
                {i === active && it.video && <LoopVideo src={it.video} />}
              </div>
            ))}
            {now.video && (
              <button type="button" onClick={play} className="group absolute inset-0" aria-label={`Watch the ${now.title} video`}>
                <span className="absolute bottom-4 right-4 inline-flex min-h-12 items-center gap-2.5 rounded-full bg-navy-deep/85 px-5 text-[16px] font-semibold text-white ring-2 ring-coral transition-colors duration-300 group-hover:bg-coral group-hover:text-on-accent">
                  <Play className="size-4 fill-current" aria-hidden /> Watch full screen
                </span>
                <span className="absolute bottom-4 left-4 rounded-full bg-navy-deep/85 px-4 py-2 text-[15px] font-bold text-coral max-sm:hidden">{now.title}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <FilmDialog ref={film} onClose={() => setPaused(false)} />
    </section>
  );
}
