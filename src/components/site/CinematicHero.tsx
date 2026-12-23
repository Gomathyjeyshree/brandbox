"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Magnetic } from "@/components/motion/Magnetic";
import { scrollToY } from "@/components/motion/SmoothScroll";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

/** The build, in four shots. The last one ("Showtime") is the hero image set in the admin. */
const STAGES = [
  { img: "/ai/stage-1.jpg", title: "Set up the space", line: "Crew, flight cases and the stage deck roll in.", tone: "#fec951" },
  { img: "/ai/stage-2.jpg", title: "Rig the truss", line: "Towers up, top truss hoisted, LED wall hung.", tone: "#3fbfae" },
  { img: "/ai/stage-3.jpg", title: "Light it up", line: "Sound checked, every fixture focused.", tone: "#f58342" },
  { img: "/ai/stage-4.jpg", title: "Showtime", line: "Doors open. The moment is live.", tone: "#ef4a40" },
];
const D = 4.8; // seconds per shot
const HOLD = 2; // extra seconds on the final "Showtime" shot
const BEAMS = [
  { x: 12, c: "#fec951" },
  { x: 27, c: "#ffffff" },
  { x: 41, c: "#3fbfae" },
  { x: 59, c: "#f76046" },
  { x: 73, c: "#ffffff" },
  { x: 88, c: "#3fbfae" },
];
/** Deterministic dust motes (no Math.random, so server and client markup match). */
const DUST = Array.from({ length: 34 }, (_, i) => {
  const r = Math.sin(i * 91.7) * 43758.5453;
  const j = r - Math.floor(r);
  return { x: (i * 37) % 100, y: 35 + j * 65, s: 1.5 + (i % 3), dur: 9 + j * 9, delay: -j * 18 };
});
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

/** "We build moments *brands live in.*" → ["We build moments", "brands live in."]: always two lines. */
function twoLines(text: string) {
  const m = text.match(/^(.*?)\*([^*]+)\*(.*)$/);
  if (m) return [m[1].trim(), (m[2] + m[3]).trim()];
  const w = text.split(/\s+/);
  const h = Math.ceil(w.length / 2);
  return [w.slice(0, h).join(" "), w.slice(h).join(" ")];
}

type Props = {
  eyebrow: string;
  heading: string;
  description: string;
  tags: string[];
  showImage: string | null;
  primary: { text: string; href: string };
  secondary: { text: string; href: string };
};

/**
 * Home hero: a full-screen, looping film of the stage being built (set-up → truss → lights → show), made from
 * high-resolution stills with camera moves, an AR blueprint layer, a lighting flicker, moving beams and film grain.
 * The headline sits on exactly two lines.
 */
export function CinematicHero({ eyebrow, heading, description, tags, showImage, primary, secondary }: Props) {
  const root = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState(0);
  const [l1, l2] = twoLines(heading);
  const stages = STAGES.map((s, i) => (i === 3 && showImage ? { ...s, img: showImage } : s));

  useEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      // Intro: the headline rises in word by word, then the copy.
      const intro = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.2 });
      intro
        .from(q(".hw"), { yPercent: 118, duration: 1.1, stagger: 0.06 })
        .from(q(".after"), { opacity: 0, y: 26, duration: 0.9, stagger: 0.1 }, "-=0.7");

      const shots = q(".shot");
      const kb = q(".kb");
      gsap.set(shots, { opacity: 0, zIndex: 1 });
      if (reduce) {
        intro.progress(1);
        gsap.set(shots[3], { opacity: 1 });
        gsap.set(q(".bp"), { opacity: 0 });
        setPhase(3);
        return;
      }

      gsap.set(shots[0], { opacity: 1, zIndex: 2 });
      gsap.set(q(".bp-draw"), { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(q(".beam"), { opacity: 0, scaleY: 0.2 });

      const tl = gsap.timeline({ repeat: -1 });
      tl.set(q(".bp"), { opacity: 1 }, 0);
      tl.set(q(".bp-label"), { opacity: 0 }, 0);

      stages.forEach((_, i) => {
        const t = i * D;
        tl.call(() => setPhase(i), undefined, t);
        if (i > 0) {
          tl.set(shots[i], { zIndex: 2 }, t);
          tl.fromTo(shots[i], { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "power2.inOut", immediateRender: false }, t);
          tl.set(shots[i - 1], { opacity: 0, zIndex: 1 }, t + 1.25);
        }
        // Slow camera move on every shot, alternating direction.
        tl.fromTo(kb[i], { scale: 1.17, xPercent: i % 2 ? 2.2 : -2.2, yPercent: 1 }, { scale: 1.03, xPercent: i % 2 ? -2.2 : 2.2, yPercent: -1, duration: D + 1.3 + (i === 3 ? HOLD : 0), ease: "none", immediateRender: false }, t);
        tl.fromTo(q(`.fill-${i}`), { scaleX: 0 }, { scaleX: 1, duration: D + (i === 3 ? HOLD : 0), ease: "none", immediateRender: false }, t);
      });

      // 1. Set-up: the floor plan draws itself over the hall.
      tl.to(q(".bp-grid .bp-draw"), { strokeDashoffset: 0, duration: 1.8, stagger: 0.03, ease: "power2.inOut" }, 0.4);
      tl.to(q(".bp-label"), { opacity: 1, duration: 0.5, stagger: 0.2 }, 1.4);
      // 2. Rigging: the truss frame is traced on.
      tl.to(q(".bp-truss .bp-draw"), { strokeDashoffset: 0, duration: 2.2, stagger: 0.18, ease: "power2.inOut" }, D + 0.3);
      tl.to(q(".bp"), { opacity: 0, duration: 0.7 }, 2 * D - 0.2);
      // 3. Lights: power flicker, a white hit, then the beams open.
      const L = 2 * D + 0.4;
      tl.fromTo(q(".dim"), { opacity: 0.55 }, { keyframes: [{ opacity: 0.15, duration: 0.06 }, { opacity: 0.5, duration: 0.1 }, { opacity: 0.05, duration: 0.06 }, { opacity: 0.4, duration: 0.12 }, { opacity: 0, duration: 0.5 }], immediateRender: false }, L);
      tl.fromTo(q(".flash"), { opacity: 0 }, { keyframes: [{ opacity: 0.35, duration: 0.08 }, { opacity: 0, duration: 0.7 }], immediateRender: false }, L + 0.35);
      tl.to(q(".beam"), { opacity: 1, scaleY: 1, duration: 0.8, stagger: 0.08, ease: "expo.out" }, L + 0.4);
      // Loop: dim the beams and fade back to the first shot.
      const E = 4 * D + HOLD - 1.2;
      tl.to(q(".beam"), { opacity: 0, scaleY: 0.2, duration: 1 }, E);
      tl.set(kb[0], { scale: 1.17, xPercent: -2.2, yPercent: 1 }, E);
      tl.set(shots[0], { zIndex: 3 }, E);
      tl.fromTo(shots[0], { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "power2.inOut", immediateRender: false }, E);

      // Only run while on screen.
      ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top", onToggle: (s) => (s.isActive ? tl.play() : tl.pause()) });

      // Scrolling away: the camera pushes in and the copy lifts off.
      gsap.to(q(".media"), { scale: 1.12, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(q(".content"), { y: -90, opacity: 0, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "65% top", scrub: true } });
    }, el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const s = stages[phase];

  return (
    <>
      <section ref={root} className="relative isolate h-[100svh] min-h-[640px] overflow-hidden bg-navy-deep text-white" aria-label="Introduction">
        {/* ── The film ── */}
        <div className="media absolute inset-0 will-change-transform">
          {stages.map((st, i) => (
            <div key={i} className="shot absolute inset-0" style={{ opacity: i === 0 ? 1 : 0 }}>
              <div className="kb absolute inset-0 will-change-transform">
                <Image src={st.img} alt="" fill priority={i < 2} quality={80} sizes="100vw" className="object-cover" />
              </div>
            </div>
          ))}

          {/* AR blueprint: floor plan, then truss frame */}
          <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="bp absolute inset-0 z-[4] size-full [filter:drop-shadow(0_0_6px_rgba(63,191,174,.9))]" aria-hidden>
            <g className="bp-grid" stroke="#7ff0e0" strokeOpacity={0.6} fill="none" strokeWidth={1.3}>
              {Array.from({ length: 7 }, (_, i) => {
                const y = 660 + Math.pow(i / 6, 1.5) * 240;
                return <path key={`h${i}`} className="bp-draw" pathLength={1} d={`M760 ${y} H1600`} />;
              })}
              {Array.from({ length: 9 }, (_, i) => (
                <path key={`v${i}`} className="bp-draw" pathLength={1} d={`M1070 520 L${700 + i * 150} 900`} strokeOpacity={0.35} />
              ))}
              <path className="bp-draw" pathLength={1} d="M880 128 H1260 M880 118 V138 M1260 118 V138" strokeWidth={2} strokeOpacity={1} />
              <text className="bp-label" x="1070" y="108" fill="#7ff0e0" stroke="none" fontSize="17" fontWeight={700} textAnchor="middle" letterSpacing="4" style={{ fontFamily: "var(--ff-display)" }}>
                STAGE 12.0 M × 6.0 M
              </text>
            </g>
            <g className="bp-truss" stroke="#fec951" fill="none" strokeWidth={2.4}>
              <path className="bp-draw" pathLength={1} d="M880 400 V160 M912 400 V192 M1260 400 V160 M1228 400 V192" />
              <path className="bp-draw" pathLength={1} d="M880 160 H1260 M912 192 H1228" />
              <path className="bp-draw" pathLength={1} strokeWidth={1.3} d={Array.from({ length: 11 }, (_, i) => `${i ? "L" : "M"}${912 + i * 31.6} ${i % 2 ? 160 : 192}`).join(" ")} />
              <path className="bp-draw" pathLength={1} strokeWidth={1.3} d={Array.from({ length: 8 }, (_, i) => `${i ? "L" : "M"}${i % 2 ? 880 : 912} ${400 - i * 30}`).join(" ")} />
              <path className="bp-draw" pathLength={1} strokeWidth={1.3} d={Array.from({ length: 8 }, (_, i) => `${i ? "L" : "M"}${i % 2 ? 1260 : 1228} ${400 - i * 30}`).join(" ")} />
              <text className="bp-label" x="1290" y="280" fill="#fec951" stroke="none" fontSize="15" fontWeight={700} textAnchor="middle" letterSpacing="4" transform="rotate(90 1290 280)" style={{ fontFamily: "var(--ff-display)" }}>
                TRUSS 7.5 M
              </text>
            </g>
          </svg>

          {/* Lighting: beams sway from the rig */}
          {BEAMS.map((b, i) => (
            <div
              key={i}
              className="pointer-events-none absolute -top-[4%] z-[5] h-[105%] w-[16vw] origin-top mix-blend-screen"
              style={{ left: `calc(${b.x}% - 8vw)`, animation: `sway ${4.5 + i * 0.6}s ease-in-out infinite alternate`, ["--from" as string]: `${i % 2 ? 16 : -16}deg`, ["--to" as string]: `${i % 2 ? -12 : 12}deg` }}
              aria-hidden
            >
              <div className="beam size-full origin-top blur-[5px]" style={{ background: `linear-gradient(180deg, ${b.c}d0 0%, ${b.c}40 45%, transparent 85%)`, clipPath: "polygon(47% 0, 53% 0, 100% 100%, 0 100%)" }} />
            </div>
          ))}

          {/* Haze, dust motes, power flicker */}
          <div className="pointer-events-none absolute inset-0 z-[5] bg-[radial-gradient(60%_40%_at_50%_30%,rgba(255,255,255,.08),transparent_70%)]" aria-hidden />
          <div className="pointer-events-none absolute inset-0 z-[5]" aria-hidden>
            {DUST.map((d, i) => (
              <span key={i} className="absolute rounded-full bg-white/80 blur-[1px]" style={{ left: `${d.x}%`, top: `${d.y}%`, width: d.s, height: d.s, animation: `dust ${d.dur}s linear ${d.delay}s infinite` }} />
            ))}
          </div>
          <div className="dim pointer-events-none absolute inset-0 z-[6] bg-black opacity-0" aria-hidden />
          <div className="flash pointer-events-none absolute inset-0 z-[6] bg-white opacity-0 mix-blend-overlay" aria-hidden />
        </div>

        {/* Grade: brand-navy scrim for legible copy, vignette, grain */}
        <div className="pointer-events-none absolute inset-0 z-[7] bg-[linear-gradient(90deg,rgba(6,47,75,.88)_0%,rgba(6,47,75,.55)_42%,rgba(6,47,75,.05)_72%)]" aria-hidden />
        <div className="pointer-events-none absolute inset-0 z-[7] bg-[linear-gradient(0deg,rgba(6,47,75,.85)_0%,transparent_40%),radial-gradient(120%_90%_at_50%_45%,transparent_55%,rgba(3,20,33,.6)_100%)]" aria-hidden />
        <div className="pointer-events-none absolute -inset-[10%] z-[7] opacity-[0.09] mix-blend-overlay" style={{ backgroundImage: GRAIN, animation: "grain 0.9s steps(4) infinite" }} aria-hidden />

        {/* ── Copy ── */}
        <div className="content relative z-10 flex h-full flex-col justify-end pb-14 pt-28 md:pb-16">
          <div className="wrap grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div>
              {eyebrow && <p className="after eyebrow [--eyebrow:#fec951]">{eyebrow}</p>}
              <h1 className="mt-4 font-display text-[clamp(34px,6.2vw,96px)] font-bold leading-[1.08] tracking-[-0.02em]">
                {[l1, l2].map((line, li) => (
                  <span key={li} className="block whitespace-nowrap">
                    {line.split(" ").map((w, wi) => (
                      <span key={wi} className="mr-[0.22em] inline-block overflow-hidden pb-[0.08em] align-bottom last:mr-0">
                        <span className={cn("hw inline-block", li === 1 && "bg-[linear-gradient(90deg,#fec951,#f58342_55%,#f76046)] bg-clip-text text-transparent")}>{w}</span>
                      </span>
                    ))}
                  </span>
                ))}
              </h1>
              <p className="after mt-6 max-w-[46ch] text-[18px] leading-relaxed text-white/90 md:text-lg">{description}</p>
              <div className="after mt-8 flex flex-wrap gap-3">
                <Magnetic><ButtonLink href={primary.href}>{primary.text}</ButtonLink></Magnetic>
                <Magnetic><ButtonLink href={secondary.href} variant="ghost">{secondary.text}</ButtonLink></Magnetic>
              </div>
            </div>

            {/* Build rail */}
            <div className="after hidden lg:block">
              <div className="rounded-[22px] bg-white/10 p-5 ring-1 ring-white/15 backdrop-blur-md">
                <p className="flex items-center gap-2 text-[12.5px] font-extrabold uppercase tracking-[0.2em] text-white/90">
                  <span className="size-2 animate-pulse rounded-full bg-red" aria-hidden /> Live build
                </p>
                <ol className="mt-4 space-y-3.5" aria-hidden>
                  {stages.map((st, i) => (
                    <li key={i} className={cn("transition-colors duration-500", i === phase ? "text-white" : "text-white/90")}>
                      <div className="flex items-center gap-3 text-[17px] font-bold">
                        <span className="hex grid size-7 shrink-0 place-items-center text-[13.5px] font-extrabold text-ink" style={{ background: i <= phase ? st.tone : "rgba(255,255,255,.25)" }}>
                          0{i + 1}
                        </span>
                        {st.title}
                      </div>
                      <span className="ml-10 mt-2 block h-[3px] overflow-hidden rounded-full bg-white/15">
                        <span className={`fill-${i} block h-full origin-left rounded-full`} style={{ background: st.tone, transform: "scaleX(0)" }} />
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>

        {/* Phase caption (top) */}
        <div className="pointer-events-none absolute inset-x-0 top-24 z-10 md:top-28">
          <div className="wrap flex justify-end">
            <AnimatePresence mode="wait">
              <motion.div
                key={phase}
                initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
                transition={{ duration: 0.5 }}
                className="max-w-xs rounded-2xl bg-black/30 px-4 py-3 text-right ring-1 ring-white/10 backdrop-blur-md"
                role="status"
              >
                <p className="text-[12.5px] font-extrabold uppercase tracking-[0.2em]" style={{ color: s.tone }}>
                  0{phase + 1} / 0{stages.length} · {s.title}
                </p>
                <p className="mt-1 text-[17px] text-white/90">{s.line}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <button type="button" onClick={() => scrollToY(window.innerHeight)} className="absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 text-white/90 hover:text-white xl:block" aria-label="Scroll down">
          <ArrowDown className="size-5 animate-[bob_1.6s_ease-in-out_infinite]" aria-hidden />
        </button>
      </section>

      {tags.length > 0 && (
        <div className="relative overflow-hidden bg-navy py-4 text-white" aria-label="What we do">
          <div className="logo-bar absolute inset-x-0 top-0 h-1" aria-hidden />
          <ul className="marquee flex w-max items-center gap-10 whitespace-nowrap font-display text-[clamp(18px,2vw,26px)] font-bold" style={{ ["--marquee-speed" as string]: "30s" }}>
            {[...tags, ...tags, ...tags, ...tags].map((t, i) => (
              <li key={i} aria-hidden={i >= tags.length} className="flex items-center gap-10">
                {t}
                <span className="hex inline-block size-3" style={{ background: ["#fec951", "#3fbfae", "#f58342", "#ef4a40", "#33a6a2"][i % 5] }} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
