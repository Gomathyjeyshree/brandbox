"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ChevronsDown } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Magnetic } from "@/components/motion/Magnetic";
import { scrollToY } from "@/components/motion/SmoothScroll";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

/**
 * The film: a 3D scene rendered to still frames (scripts/banner-film). `wide` is for landscape screens, `tall` for phones.
 * New frames need a new folder name, because browsers keep these files for a year.
 */
const FILM = { wide: { dir: "/film/home-1/wide", n: 280 }, tall: { dir: "/film/home-1/tall", n: 210 } };
type Cut = keyof typeof FILM;
const url = (cut: Cut, i: number) => `${FILM[cut].dir}/${String(i).padStart(3, "0")}.webp`;

/** What the film shows, and when (0–1 of the whole film). `find` picks the service each scene belongs to. */
const CHAPTERS = [
  { from: 0.095, to: 0.2, name: "Build", title: "It starts on *empty ground*", line: "The floor is marked, the deck goes down and the towers rise.", tone: "#fec951", find: /event/i },
  { from: 0.205, to: 0.3, name: "Set", title: "Every light *in its place*", line: "Roof up, LED wall hung panel by panel, sound and lights tested.", tone: "#3fbfae", find: /event/i },
  { from: 0.31, to: 0.425, name: "Show", title: "Then the *show goes live*", line: "The crowd is in, the screen is on and your brand has the stage.", tone: "#a6ec3b", find: /event/i },
  { from: 0.485, to: 0.655, name: "Stall", title: "A stall that *stops people*", line: "Designed, built and handed over ready for your visitors.", tone: "#f58342", find: /exhib/i },
  { from: 0.71, to: 0.855, name: "Van", title: "Your brand *on the road*", line: "Vehicle branding that carries your message across the city.", tone: "#35b6e6", find: /vehicle/i },
  { from: 0.88, to: 1.01, name: "Walkers", title: "And *on the street*", line: "Board walkers put your brand face to face with people.", tone: "#ef4a40", find: /btl/i },
];
const INTRO_END = 0.075;

const clamp = (x: number) => Math.min(1, Math.max(0, x));

/** "We build moments *brands live in.*" → ["We build moments", "brands live in."]: always two lines. */
function twoLines(text: string) {
  const m = text.match(/^(.*?)\*([^*]+)\*(.*)$/);
  if (m) return [m[1].trim(), (m[2] + m[3]).trim()];
  const w = text.split(/\s+/);
  const h = Math.ceil(w.length / 2);
  return [w.slice(0, h).join(" "), w.slice(h).join(" ")];
}

/** Loads the frames coarse to fine and keeps only the few around the playhead decoded, so memory stays small. */
function player(cut: Cut, onFrame: () => void) {
  const { n } = FILM[cut];
  const blobs: (Blob | undefined)[] = new Array(n);
  const live = new Map<number, ImageBitmap>();
  const busy = new Set<number>();
  const keep = cut === "wide" ? 20 : 16;
  const stop = new AbortController();
  const lite = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  const queue: number[] = [];
  const seen = new Set<number>();
  for (const step of lite ? [16, 8, 4] : [16, 8, 4, 2, 1]) for (let i = 0; i < n; i += step) if (!seen.has(i)) { seen.add(i); queue.push(i); }
  let at = 0;

  const load = async () => {
    while (queue.length && !stop.signal.aborted) {
      // Rough film first; after that, whatever is nearest to where the visitor is.
      let k = 0;
      if (n - queue.length > n / 8) for (let j = 1; j < queue.length; j++) if (Math.abs(queue[j] - at) < Math.abs(queue[k] - at)) k = j;
      const [i] = queue.splice(k, 1);
      try {
        const r = await fetch(url(cut, i), { signal: stop.signal });
        if (r.ok) blobs[i] = await r.blob();
        if (Math.abs(i - at) < 20) onFrame();
      } catch {
        if (stop.signal.aborted) return;
      }
    }
  };
  for (let i = 0; i < 6; i++) void load();

  const decode = (i: number) => {
    const b = blobs[i];
    if (!b || live.has(i) || busy.has(i) || busy.size > 3) return;
    busy.add(i);
    createImageBitmap(b).then((bm) => {
      busy.delete(i);
      if (stop.signal.aborted) return bm.close();
      live.set(i, bm);
      if (live.size > keep) {
        const far = [...live.keys()].sort((a, c) => Math.abs(c - at) - Math.abs(a - at))[0];
        live.get(far)?.close();
        live.delete(far);
      }
      onFrame();
    }, () => busy.delete(i));
  };
  return {
    n,
    /** The best frames for position f: two neighbours to blend, or the closest one ready. */
    pick(f: number, dir: number) {
      at = f;
      const a = Math.floor(f), b = Math.min(n - 1, a + 1);
      for (const i of [a, b, a + 2 * dir, b + 2 * dir, a + 3 * dir, a + 4 * dir, a + 5 * dir, a - dir]) if (i >= 0 && i < n) decode(i);
      if (!blobs[a]) for (let d = 1; d < 17; d++) { if (blobs[a - d]) { decode(a - d); break; } if (blobs[a + d]) { decode(a + d); break; } }
      if (live.has(a) && live.has(b)) return { one: live.get(a)!, two: live.get(b)!, mix: f - a };
      let best = -1;
      for (const i of live.keys()) if (best < 0 || Math.abs(i - f) < Math.abs(best - f)) best = i;
      return best < 0 ? null : { one: live.get(best)!, two: null, mix: 0 };
    },
    end() {
      stop.abort();
      live.forEach((b) => b.close());
      live.clear();
    },
  };
}

type Props = {
  eyebrow: string;
  heading: string;
  description: string;
  tags: string[];
  services: { slug: string; title: string }[];
  primary: { text: string; href: string };
  secondary: { text: string; href: string };
};

/**
 * Home hero: a 3D film played by scrolling. Empty ground → stage build → lights → show → through the LED wall into an
 * exhibition stall → through its screen onto the road, where the branded van and the board walkers come in.
 */
export function FilmHero({ eyebrow, heading, description, tags, services, primary, secondary }: Props) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(-1); // -1 = headline
  const [l1, l2] = twoLines(heading);
  const href = (find: RegExp) => {
    const s = services.find((x) => find.test(x.slug) || find.test(x.title));
    return s ? `/services#${s.slug}` : "/services";
  };

  useEffect(() => {
    const el = root.current!, cv = canvas.current!;
    const q = gsap.utils.selector(el);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return; // the still poster and the headline

    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.15 })
        .from(q(".hw"), { yPercent: 118, duration: 1.1, stagger: 0.06 })
        .from(q(".after"), { opacity: 0, y: 26, duration: 0.9, stagger: 0.1 }, "-=0.7");
    }, el);

    const g = cv.getContext("2d", { alpha: false })!;
    const intro = q<HTMLElement>(".intro")[0], scrim = q<HTMLElement>(".scrim")[0], caps = q<HTMLElement>(".cap"), fills = q<HTMLElement>(".fill");
    let cut: Cut = innerWidth < innerHeight ? "tall" : "wide";
    let dirty = true, target = 0, shown = 0, last = -1, act = -1, on = true, drawn = false;
    let film = player(cut, () => (dirty = true));

    const size = () => {
      const next: Cut = innerWidth < innerHeight ? "tall" : "wide";
      if (next !== cut) { film.end(); cut = next; film = player(cut, () => (dirty = true)); }
      const d = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; g.imageSmoothingQuality = "high"; dirty = true; }
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (s) => (target = s.progress),
      onRefresh: (s) => (target = s.progress),
    });
    const io = new IntersectionObserver(([e]) => (on = e.isIntersecting));
    io.observe(el);

    const put = (b: ImageBitmap, a: number) => {
      const s = Math.max(cv.width / b.width, cv.height / b.height), w = b.width * s, h = b.height * s;
      g.globalAlpha = a;
      g.drawImage(b, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
    };
    const tick = () => {
      if (!on) return;
      const d = target - shown;
      shown = Math.abs(d) < 0.00005 ? target : shown + d * 0.16;
      if (shown === last && !dirty) return;
      const p = shown, dir = d < 0 ? -1 : 1;
      dirty = false;
      last = shown;
      // Neighbouring frames blend only while moving; at rest the film settles on one sharp frame.
      const at = p * (film.n - 1), moving = clamp(Math.abs(d) * (film.n - 1) * 2);
      const f = film.pick(Math.round(at) + (at - Math.round(at)) * moving, dir);
      if (f) {
        put(f.one, 1);
        if (f.two && f.mix > 0.02) put(f.two, f.mix);
        if (!drawn) { drawn = true; cv.style.opacity = "1"; }
      }
      // Headline out, chapters in and out.
      const o = 1 - clamp((p - INTRO_END * 0.45) / (INTRO_END * 0.55));
      intro.style.opacity = String(o);
      intro.style.transform = `translate3d(0,${(1 - o) * -70}px,0)`;
      scrim.style.opacity = String(o);
      caps.forEach((c, i) => {
        const { from, to } = CHAPTERS[i], a = clamp((p - from) / 0.022), z = to > 1 ? 0 : clamp((p - to + 0.02) / 0.02), v = a * (1 - z);
        c.style.opacity = String(v);
        c.style.transform = `translate3d(0,${(1 - a) * 46 - z * 34}px,0)`;
      });
      fills.forEach((c, i) => (c.style.transform = `scaleX(${clamp((p - CHAPTERS[i].from) / ((CHAPTERS[i + 1]?.from ?? 1) - CHAPTERS[i].from))})`));
      const now = p < CHAPTERS[0].from ? -1 : CHAPTERS.findLastIndex((c) => p >= c.from);
      if (now !== act) setActive((act = now));
    };
    gsap.ticker.add(tick);
    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      st.kill();
      io.disconnect();
      ro.disconnect();
      film.end();
    };
  }, []);

  const go = (p: number) => {
    const el = root.current!;
    scrollToY(el.offsetTop + (el.offsetHeight - innerHeight) * p);
  };

  return (
    <>
      <section ref={root} className="relative h-[620svh] bg-[#0b1f22] text-white motion-reduce:h-auto md:h-[780svh]" aria-label="Introduction">
        <div className="sticky top-0 isolate h-[100svh] min-h-[560px] overflow-hidden">
          {/* ── The film ── */}
          <picture>
            <source media="(orientation: portrait)" srcSet={url("tall", 0)} type="image/webp" />
            <img src={url("wide", 0)} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
          </picture>
          <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full opacity-0 transition-opacity duration-500 motion-reduce:hidden" />

          {/* Scrims: a full one under the headline, a light one that stays for the captions */}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgb(2_13_13/.6)_0%,transparent_34%),linear-gradient(180deg,rgb(2_13_13/.45)_0%,transparent_16%)]" aria-hidden />
          <div className="scrim pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgb(var(--sc)/.92)_0%,rgb(var(--sc)/.66)_38%,transparent_70%)] light:bg-[linear-gradient(90deg,rgb(var(--sc)/.97)_8%,rgb(var(--sc)/.86)_38%,transparent_72%)] max-md:bg-[linear-gradient(0deg,rgb(var(--sc)/.96)_40%,rgb(var(--sc)/.55)_60%,transparent_78%)] max-md:light:bg-[linear-gradient(0deg,rgb(var(--sc)/.97)_46%,rgb(var(--sc)/.6)_62%,transparent_78%)]" aria-hidden />

          {/* ── Headline ── */}
          <div className="intro absolute inset-0 z-10 flex flex-col justify-end pb-24 md:justify-center md:pb-8 md:pt-16" inert={active >= 0}>
            <div className="wrap">
              {eyebrow && <p className="after eyebrow">{eyebrow}</p>}
              <h1 className="mt-4 font-display text-[clamp(34px,5.6vw,92px)] font-bold leading-[1.08] tracking-[-0.02em]">
                {[l1, l2].map((line, li) => (
                  <span key={li} className="block whitespace-nowrap">
                    {line.split(" ").map((w, wi) => (
                      <span key={wi} className="mr-[0.22em] inline-block overflow-hidden pb-[0.08em] align-bottom last:mr-0">
                        <span className={cn("hw inline-block", li === 1 && "bg-[linear-gradient(90deg,rgb(var(--g-d3f77a)),rgb(var(--g-a6ec3b))_50%,rgb(var(--g-5fd38a)))] light:bg-[linear-gradient(90deg,rgb(var(--g-3b8a0c)),rgb(var(--g-1d8a3f))_55%,rgb(var(--g-08806c)))] bg-clip-text text-transparent")}>{w}</span>
                      </span>
                    ))}
                  </span>
                ))}
              </h1>
              <p className="after mt-5 max-w-[44ch] text-[17px] leading-relaxed text-white/90 md:mt-6 md:text-lg">{description}</p>
              <div className="after mt-7 flex flex-wrap gap-3">
                <Magnetic><ButtonLink href={primary.href}>{primary.text}</ButtonLink></Magnetic>
                <Magnetic><ButtonLink href={secondary.href} variant="ghost">{secondary.text}</ButtonLink></Magnetic>
              </div>
            </div>
          </div>

          {/* ── Chapters ── */}
          <div className="pointer-events-none absolute inset-x-0 bottom-[76px] z-10 motion-reduce:hidden md:bottom-[104px]">
            <ol className="wrap relative grid">
              {CHAPTERS.map((c, i) => {
                const [a, b] = twoLines(c.title);
                return (
                  <li key={c.name} inert={active !== i} className={cn("cap keep-dark relative col-start-1 row-start-1 w-full max-w-[470px] self-end md:max-w-[390px] overflow-hidden rounded-[24px] bg-[rgb(var(--g-0d2a28))]/85 p-5 opacity-0 ring-1 ring-white/15 md:px-7 md:py-6", active === i && "pointer-events-auto")}>
                    <span className="absolute inset-y-0 left-0 w-1.5" style={{ background: c.tone }} aria-hidden />
                    <span className="pointer-events-none absolute -right-2 -top-7 font-display text-[132px] font-extrabold leading-none text-white/[0.07]" aria-hidden>{i + 1}</span>
                    <p className="text-[13px] font-extrabold uppercase tracking-[0.2em]" style={{ color: c.tone }}>{c.name}</p>
                    <h2 className="mt-1.5 font-display text-[clamp(26px,2.5vw,38px)] font-bold leading-[1.1] text-white">
                      {a} <span style={{ color: c.tone === "#ef4a40" ? "#ff8a7d" : c.tone }}>{b}</span>
                    </h2>
                    <p className="mt-2.5 text-[16px] leading-relaxed text-white/90 md:text-[17px]">{c.line}</p>
                    <ButtonLink href={i === CHAPTERS.length - 1 ? primary.href : href(c.find)} className="mt-4 min-h-11 text-[15.5px]">{i === CHAPTERS.length - 1 ? primary.text : "See this service"}</ButtonLink>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* ── Timeline ── */}
          <nav aria-label="Film chapters" className="absolute inset-x-0 bottom-5 z-20 motion-reduce:hidden md:bottom-7">
            <div className="wrap">
              <div className="keep-dark mr-20 flex items-center gap-1.5 rounded-full bg-black/55 px-4 ring-1 ring-white/15 md:mr-24 md:w-fit md:gap-3 md:pl-6 md:pr-1.5 md:py-1">
              {CHAPTERS.map((c, i) => (
                <button key={c.name} type="button" onClick={() => go((c.from + Math.min(1, c.to)) / 2)} aria-current={active === i ? "step" : undefined} aria-label={`${c.name}: ${c.title.replaceAll("*", "")}`} className="group min-w-0 flex-1 py-3 text-left md:w-[clamp(64px,8vw,120px)] md:flex-none md:py-1.5">
                  <span className={cn("hidden text-[13.5px] font-bold text-snow transition-opacity duration-300 group-hover:opacity-100 md:block", active === i ? "opacity-100" : "opacity-75")}>{c.name}</span>
                  <span className="block h-1 overflow-hidden md:mt-1 rounded-full bg-snow/40"><span className="fill block h-full origin-left rounded-full" style={{ background: c.tone, transform: "scaleX(0)" }} /></span>
                </button>
              ))}
              <button type="button" onClick={() => scrollToY(root.current!.offsetTop + root.current!.offsetHeight)} className="hidden min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-snow/15 px-4 text-[14px] font-bold text-snow transition-colors hover:bg-snow/30 md:inline-flex">
                Skip <ChevronsDown className="size-4" aria-hidden />
              </button>
              </div>
            </div>
          </nav>

          <p className={cn("keep-dark pointer-events-none absolute right-6 top-1/2 z-10 hidden items-center gap-2 rounded-full bg-black/55 px-4 py-2 text-[14.5px] font-bold text-snow ring-1 ring-white/20 transition-opacity duration-500 motion-reduce:!hidden md:right-28 lg:flex", active >= 0 && "opacity-0")} aria-hidden>
            Scroll to build it <ArrowDown className="size-4 animate-[bob_1.6s_ease-in-out_infinite]" />
          </p>
        </div>
      </section>

      {tags.length > 0 && (
        <div className="relative overflow-hidden bg-[linear-gradient(180deg,rgb(var(--g-020e0e)),rgb(var(--g-051a18)))] py-5 light:bg-[linear-gradient(90deg,rgb(var(--g-c9f774)),rgb(var(--g-b4f04e))_50%,rgb(var(--g-8fe0b4)))] text-white" aria-label="What we do">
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
