"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Magnetic } from "@/components/motion/Magnetic";
import { ButtonLink } from "@/components/ui/Button";
import { LogoMark } from "@/components/ui/Logo";
import { Crumb } from "@/components/site/Crumb";
import { BigTitle } from "@/components/site/BigTitle";
import { Rise } from "@/components/site/Banner";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

type Props = { heading: string; intro: string; stats: { value: string; label: string }[] };
type Cell = { x: number; y: number; img?: string; stat?: number; logo?: boolean; line?: string; eager?: boolean };

/** The wall, as honeycomb coordinates: x counts half cells across, y counts rows. */
const CELLS: Cell[] = [
  { x: 3, y: 0, line: "#3fbfae" },
  { x: 5, y: 0, img: "shruti-stall" },
  { x: 7, y: 0, img: "vista-heights-letters" },
  { x: 2, y: 1, img: "btl-insta-pickup", eager: true },
  { x: 4, y: 1, img: "workday-unwind-stage", eager: true },
  { x: 6, y: 1, stat: 0 },
  { x: 8, y: 1, img: "uni-terra-wall" },
  { x: 1, y: 2, line: "rgb(var(--g-a6ec3b))" },
  { x: 3, y: 2, img: "live-band-night", eager: true },
  { x: 5, y: 2, logo: true },
  { x: 7, y: 2, img: "psg-stall-front", eager: true },
  { x: 4, y: 3, img: "brides-of-india-arch", eager: true },
  { x: 6, y: 3, img: "kajaria-eternity-facade", eager: true },
  { x: 8, y: 3, stat: 1 },
  { x: 3, y: 4, img: "leap-conference" },
  { x: 5, y: 4, img: "home-fest-walking-boards" },
  { x: 7, y: 4, img: "novascape-banquet" },
];

/**
 * About hero: a compact honeycomb of real client work that flies together around the logo, leans with the pointer
 * and drifts apart again as you scroll on. The colour bar at the bottom feeds the strands that run down the page.
 */
export function AboutHero({ heading, intro, stats }: Props) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const cells = gsap.utils.toArray<HTMLElement>("[data-cell]", el);
      const from = CELLS.map((c, i) => ({ dx: (c.x - 5) * 1, dy: c.y - 2, turn: i % 2 ? 50 : -50 }));
      // Fly in from outside, nearest the logo first
      gsap.from(cells, {
        x: (i) => from[i].dx * 130, y: (i) => from[i].dy * 190, rotate: (i) => from[i].turn, scale: 0.2, opacity: 0,
        duration: 1.5, ease: "expo.out", delay: (i) => 0.25 + Math.hypot(from[i].dx / 2, from[i].dy) * 0.13,
      });
      // Scrolling on opens the wall up
      gsap.utils.toArray<HTMLElement>("[data-drift]", el).forEach((d, i) => {
        gsap.to(d, { x: from[i].dx * 26, y: from[i].dy * 46 - 60, rotate: from[i].turn / 6, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.5 } });
      });
      gsap.to("[data-copy]", { y: -70, opacity: 0, ease: "none", scrollTrigger: { trigger: el, start: "35% top", end: "bottom 15%", scrub: true } });
    });
    mm.add("(prefers-reduced-motion: no-preference) and (hover: hover)", () => {
      const rx = gsap.quickTo("[data-wall]", "rotationY", { duration: 1.1, ease: "power3" });
      const ry = gsap.quickTo("[data-wall]", "rotationX", { duration: 1.1, ease: "power3" });
      const move = (e: PointerEvent) => {
        rx((e.clientX / innerWidth - 0.5) * 11);
        ry((0.5 - e.clientY / innerHeight) * 9);
      };
      el.addEventListener("pointermove", move);
      return () => el.removeEventListener("pointermove", move);
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} aria-label="About" className="relative isolate overflow-hidden bg-[radial-gradient(900px_700px_at_74%_48%,rgb(var(--g-0c4a3e)),transparent_70%),linear-gradient(180deg,rgb(var(--g-020d0d)),rgb(var(--g-051a18)))] light:bg-[radial-gradient(900px_700px_at_74%_48%,rgb(var(--g-c5f283)),transparent_70%),linear-gradient(180deg,rgb(var(--g-f7fbf2)),rgb(var(--g-dcf4ea)))] text-white lg:min-h-[max(600px,86svh)]">
      <div className="pattern-hex pointer-events-none absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(90deg,#000,transparent_60%)]" aria-hidden />

      <div className="wrap relative z-10 pt-28 md:pt-36 lg:flex lg:min-h-[max(600px,86svh)] lg:items-center lg:pb-16 lg:pt-28">
        <div data-copy className="lg:w-[50%]">
          <Crumb label="About" />
          <p className="eyebrow mt-6">About Brandbox</p>
          <BigTitle text={heading} className="mt-4 text-[clamp(26px,9.1vw,70px)] lg:text-[clamp(36px,4.1vw,66px)]" />
          <Rise delay={0.7}>
            <p className="mt-5 max-w-[40ch] lg:max-w-[min(44ch,38vw)] border-l-[3px] border-coral pl-5 text-[clamp(18px,1.45vw,21px)] font-medium leading-relaxed text-white/90">{intro}</p>
          </Rise>
          <Rise delay={0.85} className="mt-7 flex flex-wrap gap-3">
            <Magnetic><ButtonLink href="/contact">Work with us</ButtonLink></Magnetic>
            <Magnetic><ButtonLink href="#story" variant="ghost">Read our story</ButtonLink></Magnetic>
          </Rise>
        </div>
      </div>

      {/* The wall. --c is the width of one cell; everything else follows from it. */}
      <div className="relative mt-10 h-[calc(var(--c)*4.75)] [--c:clamp(76px,18.5vw,140px)] [perspective:1300px] lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:h-auto lg:w-[50%] lg:[--c:clamp(88px,min(8.8vw,calc((max(600px,86svh)-116px)/4.75)),146px)]">
        <div data-wall className="absolute left-[calc(50%-var(--c)*2.62)] top-0 h-[calc(var(--c)*4.75)] w-[calc(var(--c)*5.2)] [transform-style:preserve-3d] lg:left-auto lg:right-[calc(max(0px,(100vw-1600px)/2)+var(--wrap-pad))] lg:top-[calc(50%+34px)] lg:mt-[calc(var(--c)*-2.36)]">
          <div className="absolute left-[calc(var(--c)*2.6)] top-[calc(var(--c)*2.36)] size-[calc(var(--c)*3)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(var(--g-a6ec3b)/.4),transparent)]" aria-hidden />
          {CELLS.map((c, i) => {
            const stat = c.stat === undefined ? undefined : stats[c.stat];
            const bare = !c.img && !c.logo && !stat;
            return (
              <div key={i} data-drift className={cn("absolute will-change-transform", c.x === 1 && "hidden xl:block")} style={{ left: `calc(var(--c) * ${((c.x - 1) * 0.52).toFixed(3)})`, top: `calc(var(--c) * ${(c.y * 0.9).toFixed(3)})`, width: "var(--c)", height: "calc(var(--c) * 1.1547)" }}>
                <div data-cell className="size-full">
                  <div className={cn("hex group relative size-full transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] hover:scale-[1.07]", c.logo || stat?.value === stats[0]?.value ? "bg-coral" : "bg-white/20 hover:bg-coral")} style={bare ? { background: c.line ?? "#3fbfae", opacity: 0.55 } : undefined}>
                    <div className={cn("hex absolute inset-[2px] grid place-items-center overflow-hidden", c.logo ? "inset-[5px] bg-[rgb(var(--g-041514))]" : stat ? (c.stat === 0 ? "bg-coral text-on-accent" : "keep-dark bg-[rgb(var(--g-0b3a34))] text-white") : bare ? "bg-[rgb(var(--g-062320))] light:bg-snow/65" : "bg-[rgb(var(--g-062320))]")}>
                      {c.img && <Image src={`/portfolio/${c.img}.jpg`} alt="" fill preload={c.eager} sizes="(min-width:1024px) 11vw, 19vw" className="object-cover transition-transform duration-1000 group-hover:scale-110" />}
                      {c.logo && <LogoMark className="size-[58%]" />}
                      {stat && (
                        <div className="px-[12%] text-center">
                          <span className={cn("block font-display text-[calc(var(--c)*0.27)] font-extrabold leading-none", c.stat !== 0 && "text-coral")}>{stat.value}</span>
                          <span className="mt-[4%] block text-[clamp(11px,calc(var(--c)*0.082),18px)] font-semibold leading-tight">{stat.label}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="logo-bar absolute inset-x-0 bottom-0 z-10 h-1.5" aria-hidden />
    </section>
  );
}
