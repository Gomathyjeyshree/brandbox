"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Magnetic } from "@/components/motion/Magnetic";
import { cn } from "@/lib/utils";

/**
 * The film: a 3D scene rendered to video (scripts/banner-film). `wide` is for landscape screens, `tall` for phones.
 * A new film needs a new folder name, because browsers keep these files for a year.
 */
const DIR = "/film/home-5";

/** What the film shows, and from which second. Each chapter carries the name of the service it shows. */
const CHAPTERS = [
  { from: 0, name: "Event Planning", line: "We design extraordinary experiences and create unforgettable moments.", tone: "rgb(var(--accent-text))", find: /event/i },
  { from: 15.4, name: "Exhibitions", line: "Stalls designed and built to stop people and start conversations.", tone: "#f58342", find: /exhib/i },
  { from: 23.9, name: "Branding", line: "Creating powerful brand identities that leave lasting impressions.", tone: "#35b6e6", find: /^(?!.*(vehicle|digital)).*brand(?!.*activ)/i },
  { from: 28.4, name: "Brand Activation", line: "Transforming Brand Ideas into Real Experiences.", tone: "#fec951", find: /activation/i },
  { from: 34.5, name: "Digital Marketing", line: "Posts, reels and campaigns that keep the buzz going online.", tone: "#ff8a7d", find: /digital/i },
];

/** "Moments We Create. *Brands They Remember.*" → ["Moments We Create.", "Brands They Remember."]: always two lines. */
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
  services: { slug: string; title: string }[];
  primary: { text: string; href: string };
  secondary: { text: string; href: string };
};

/**
 * Home hero: a 3D film that plays by itself, one chapter per service. Empty ground → stage build → show → exhibition stall →
 * branded arch → board walkers → social feed. The headline stays; the bar at the bottom names the service on screen and jumps to it.
 */
export function FilmHero({ eyebrow, heading, description, tags, services, primary, secondary }: Props) {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false); // the visitor pressed pause
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [l1, l2] = twoLines(heading);
  const chapters = CHAPTERS.map((c) => {
    const s = services.find((x) => c.find.test(x.title)) ?? services.find((x) => c.find.test(x.slug));
    return { ...c, name: s?.title ?? c.name, href: s ? `/services#${s.slug}` : "/services" };
  });

  useEffect(() => {
    const el = root.current!, v = video.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) stopped.current = true; // the still; Play still works
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) stopped.current = true;
    const upright = matchMedia("(orientation: portrait)");
    let seen = true, raf = 0, act = -1;
    const fills = [...el.querySelectorAll<HTMLElement>("[data-fill]")];

    const play = () => { if (seen && !stopped.current && !document.hidden) v.play().catch(() => {}); };
    const source = () => {
      const at = v.currentTime;
      v.src = `${DIR}/${upright.matches ? "tall" : "wide"}.mp4`;
      if (at || stopped.current) v.currentTime = at || 9.5; // when it does not play by itself, show the stage at full light
      play();
    };
    const tick = () => {
      const t = v.currentTime, end = v.duration || CHAPTERS[CHAPTERS.length - 1].from + 5;
      const now = CHAPTERS.findLastIndex((c) => t >= c.from);
      fills.forEach((f, i) => {
        const a = CHAPTERS[i].from, b = CHAPTERS[i + 1]?.from ?? end;
        f.style.transform = `scaleX(${i === now ? Math.min(1, (t - a) / (b - a)) : 0})`;
      });
      if (now !== act) setActive((act = now));
      raf = v.paused ? 0 : requestAnimationFrame(tick);
    };
    const onPlay = () => { setPlaying(true); v.style.opacity = "1"; if (!raf) raf = requestAnimationFrame(tick); };
    const onPause = () => setPlaying(false);
    const onSeeked = () => { v.style.opacity = "1"; if (!raf) raf = requestAnimationFrame(tick); };
    v.addEventListener("playing", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("seeked", onSeeked);
    document.addEventListener("visibilitychange", play);
    upright.addEventListener("change", source);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) play(); else v.pause(); }, { threshold: 0.1 });
    source();
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      v.removeEventListener("playing", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("seeked", onSeeked);
      document.removeEventListener("visibilitychange", play);
      upright.removeEventListener("change", source);
    };
  }, []);

  const toggle = () => {
    const v = video.current!;
    stopped.current = !v.paused;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };
  const go = (i: number) => {
    video.current!.currentTime = CHAPTERS[i].from + 0.05;
  };

  return (
    <>
      <section ref={root} className="relative isolate flex h-[100svh] min-h-[600px] flex-col overflow-hidden bg-[#0b1f22] text-white" aria-label="Introduction">
        {/* ── The film, over its first frame ── */}
        <picture>
          <source media="(orientation: portrait)" srcSet={`${DIR}/tall.jpg`} />
          <img src={`${DIR}/wide.jpg`} alt="" fetchPriority="high" className="absolute inset-0 -z-10 size-full object-cover" />
        </picture>
        <video ref={video} muted loop playsInline preload="auto" aria-hidden tabIndex={-1} className="absolute inset-0 -z-10 size-full object-cover opacity-0 transition-opacity duration-700" />

        {/* Scrims: enough for the words, clear over the film */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgb(2_13_13/.72)_0%,transparent_30%),linear-gradient(180deg,rgb(2_13_13/.74)_0%,rgb(2_13_13/.5)_9%,transparent_20%)] light:bg-[linear-gradient(0deg,rgb(2_13_13/.6)_0%,transparent_30%)] max-md:light:bg-[linear-gradient(180deg,rgb(var(--sc)/.7)_0%,rgb(var(--sc)/.5)_9%,transparent_18%)]" aria-hidden />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(var(--sc)/.9)_0%,rgb(var(--sc)/.62)_30%,transparent_58%)] light:bg-[linear-gradient(90deg,rgb(var(--sc)/.72)_0%,rgb(var(--sc)/.6)_32%,transparent_60%)] max-md:bg-[linear-gradient(0deg,rgb(var(--sc)/.95)_38%,rgb(var(--sc)/.5)_58%,transparent_74%)] max-md:light:bg-[linear-gradient(0deg,rgb(var(--sc)/.84)_40%,rgb(var(--sc)/.45)_60%,transparent_74%)]" aria-hidden />

        {/* ── Headline ── */}
        <div className="wrap flex w-full flex-1 flex-col justify-end pb-6 pt-24 md:justify-center md:pb-0">
          {eyebrow && <p className="film-glow eyebrow animate-[rise_.9s_.1s_cubic-bezier(.16,1,.3,1)_both]">{eyebrow}</p>}
          <h1 className="film-glow mt-4 font-display text-[clamp(22px,7.4vw,44px)] md:text-[clamp(33px,4.7vw,78px)] font-bold leading-[1.08] tracking-[-0.02em]">
            {[l1, l2].map((line, li) => (
              <span key={li} className="block whitespace-nowrap">
                {line.split(" ").map((w, wi) => (
                  <span key={wi} className="mr-[0.22em] inline-block overflow-hidden pb-[0.08em] align-bottom last:mr-0">
                    <span style={{ animationDelay: `${0.15 + li * 0.2 + wi * 0.06}s` }} className={cn("inline-block animate-[word-up_1s_cubic-bezier(.16,1,.3,1)_both]", li === 1 && "bg-[linear-gradient(90deg,rgb(var(--g-d3f77a)),rgb(var(--g-a6ec3b))_50%,rgb(var(--g-5fd38a)))] light:bg-[linear-gradient(90deg,rgb(var(--g-3b8a0c)),rgb(var(--g-1d8a3f))_55%,rgb(var(--g-08806c)))] bg-clip-text text-transparent")}>{w}</span>
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <p className="film-glow mt-4 max-w-[40ch] animate-[rise_.9s_.6s_cubic-bezier(.16,1,.3,1)_both] text-[17px] leading-relaxed text-white/90 light:font-medium light:text-white md:mt-6 md:text-lg">{description}</p>
          <div className="mt-6 flex animate-[rise_.9s_.72s_cubic-bezier(.16,1,.3,1)_both] flex-wrap gap-3 md:mt-7">
            <Magnetic><ButtonLink href={primary.href}>{primary.text}</ButtonLink></Magnetic>
            <Magnetic><ButtonLink href={secondary.href} variant="ghost">{secondary.text}</ButtonLink></Magnetic>
          </div>
        </div>

        {/* ── The service on screen, and the timeline ── */}
        <div className="wrap w-full pb-5 md:pb-7">
          <div className="keep-dark mr-[72px] flex items-stretch gap-3 rounded-[22px] bg-black/60 p-2.5 text-snow ring-1 ring-white/15 backdrop-blur-sm md:mr-24 md:gap-4 md:p-3 xl:mr-20">
            <button type="button" onClick={toggle} aria-label={playing ? "Pause the film" : "Play the film"} className="grid w-12 shrink-0 place-items-center rounded-[14px] bg-snow/15 transition-colors hover:bg-coral hover:text-on-accent">
              {playing ? <Pause className="size-5 fill-current" aria-hidden /> : <Play className="size-5 fill-current" aria-hidden />}
            </button>

            <div className="min-w-0 flex-1">
              {/* The service on screen: name, what is happening, and the way to it */}
              <div className="grid">
                {chapters.map((c, i) => (
                  <div key={c.from} inert={i !== active} className={cn("flex min-w-0 items-center gap-x-4 transition-opacity duration-500 [grid-area:1/1] lg:px-1", i === active ? "opacity-100" : "opacity-0")}>
                    <p className="min-w-0 flex-1 truncate text-[15px] text-snow/90 max-lg:font-bold">
                      <span className="block truncate font-extrabold lg:hidden" style={{ color: c.tone }}>{c.name}</span>
                      <span className="max-lg:hidden">{c.line}</span>
                    </p>
                    <Link href={c.href} className="inline-flex shrink-0 items-center gap-1.5 text-[14.5px] font-bold hover:underline" style={{ color: c.tone }}>
                      <span className="max-sm:hidden">See this service</span><span className="sr-only">: {c.name}</span> <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </div>
                ))}
              </div>
              <ol className="mt-1.5 flex gap-1.5 md:gap-3">
                {chapters.map((c, i) => (
                  <li key={c.from} className="min-w-0 flex-1">
                    <button type="button" onClick={() => go(i)} aria-current={active === i ? "step" : undefined} aria-label={`Show ${c.name}`} className="group block w-full py-2 text-left lg:py-1">
                      <span className={cn("hidden truncate text-[15px] font-bold transition-colors lg:block", active === i ? "" : "text-snow/75 group-hover:text-snow")} style={active === i ? { color: c.tone } : undefined}>{c.name}</span>
                      <span className="block h-1 overflow-hidden rounded-full bg-snow/35 lg:mt-1"><span data-fill className="block h-full origin-left rounded-full" style={{ background: c.tone, transform: "scaleX(0)" }} /></span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {tags.length > 0 && (
        <div className="relative overflow-hidden bg-[linear-gradient(180deg,rgb(var(--g-020e0e)),rgb(var(--g-051a18)))] py-5 light:bg-[linear-gradient(90deg,rgb(var(--g-c9f774)),rgb(var(--g-b4f04e))_50%,rgb(var(--g-8fe0b4)))] text-white" aria-label="What we do">
          <ul className="marquee flex w-max items-center gap-10 whitespace-nowrap font-display text-[clamp(18px,2vw,26px)] font-bold" style={{ ["--marquee-speed" as string]: `${tags.length * 7}s` }}>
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
