"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { Media, isVideo } from "@/components/ui/Media";
import { HexMark } from "@/components/ui/Hex";
import { categorySlug, cn } from "@/lib/utils";
import { btnClass } from "@/components/ui/Button";

gsap.registerPlugin(ScrollTrigger);

export type StoryChapter = { id: string; slug: string; title: string; shortDescription: string; imageUrl: string; videoUrl: string | null; category: string };

const ACCENTS = ["#fec951", "#3fbfae", "#f58342", "#ef4a40", "#33a6a2"];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

/** Hexagon clip-path centred on the viewport with circumradius r (px), pointy-top like the BrandBox mark. */
function hexClip(r: number, w: number, h: number) {
  const cx = w / 2, cy = h / 2;
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${(cx + r * Math.cos(a)).toFixed(1)}px ${(cy + r * Math.sin(a)).toFixed(1)}px`;
  });
  return `polygon(${pts.join(",")})`;
}

/**
 * The BrandBox story: a pinned, scroll-driven sequence. The hexagon "box" opens to reveal each service in turn;
 * service clips play frame by frame with the scroll, titles rise word by word, and a hex wipe carries you to the next chapter.
 */
export function StoryScroll({ chapters, intro }: { chapters: StoryChapter[]; intro: string }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reduced || !section.current || !stage.current) return;
    const root = stage.current;
    const n = chapters.length;
    const layers = [...root.querySelectorAll<HTMLElement>("[data-layer]")];
    const rings = [...root.querySelectorAll<SVGSVGElement>("[data-ring]")];
    const media = layers.map((l) => l.querySelector<HTMLElement>("[data-media]"));
    const videos = layers.map((l) => l.querySelector<HTMLVideoElement>("video"));
    const texts = layers.map((l) => l.querySelector<HTMLElement>("[data-text]"));
    const words = layers.map((l) => [...l.querySelectorAll<HTMLElement>("[data-word]")]);
    const dots = [...root.querySelectorAll<HTMLElement>("[data-dot]")];
    const introEl = root.querySelector<HTMLElement>("[data-intro]")!;
    const mark = root.querySelector<HTMLElement>("[data-mark]")!;
    const bar = root.querySelector<HTMLElement>("[data-bar]")!;
    const target = videos.map(() => 0);
    const shown = videos.map(() => 0);

    // Wake videos so they can be seeked (Safari needs a play/pause before currentTime works reliably).
    const wake = () => videos.forEach((v) => v && v.play().then(() => v.pause()).catch(() => {}));
    wake();

    // Segments: [intro + open chapter 0] then [chapter i, then wipe to i+1] ...
    const SEG = 1 / (n + 0.6);
    const render = (p: number) => {
      const w = root.clientWidth, h = root.clientHeight;
      const full = Math.hypot(w, h) * 0.62;
      bar.style.transform = `scaleX(${p})`;

      // Intro: the mark spins and grows, the line of text lifts away, the box opens into chapter 1.
      const open = ease(range(p, SEG * 0.15, SEG * 0.85));
      const introOut = range(p, 0, SEG * 0.45);
      introEl.style.opacity = String(1 - introOut);
      introEl.style.transform = `translateY(${-introOut * 60}px)`;
      mark.style.transform = `translate(-50%,-50%) rotate(${p * 540}deg) scale(${0.55 + open * 5})`;
      mark.style.opacity = String(1 - range(p, SEG * 0.5, SEG * 0.9));

      let active = 0;
      layers.forEach((layer, i) => {
        const start = i === 0 ? SEG * 0.15 : SEG * (i + 0.6);
        const reveal = ease(range(p, start, start + SEG * 0.6));
        const r = 24 + reveal * full;
        layer.style.clipPath = reveal >= 1 ? "none" : hexClip(r, w, h);
        layer.style.visibility = reveal <= 0 ? "hidden" : "visible";
        if (reveal > 0) active = i;

        const ring = rings[i];
        if (ring) {
          ring.style.opacity = reveal > 0 && reveal < 1 ? String(1 - reveal * 0.6) : "0";
          ring.style.transform = `translate(-50%,-50%) scale(${(r * 2.06) / 100})`;
        }

        // Local progress across the chapter's own stretch of scroll.
        const local = range(p, start, i === n - 1 ? 1 : SEG * (i + 1.6));
        target[i] = local;
        const m = media[i];
        if (m) m.style.transform = `scale(${1.18 - reveal * 0.12 + local * 0.08})`;

        const tIn = ease(range(local, 0.12, 0.42));
        const tOut = i === n - 1 ? 0 : range(local, 0.82, 0.98);
        const t = texts[i];
        if (t) {
          t.style.opacity = String(tIn * (1 - tOut));
          t.style.transform = `translateY(${(1 - tIn) * 40 - tOut * 60}px)`;
        }
        words[i].forEach((wd, k) => {
          const wi = ease(range(local, 0.12 + k * 0.035, 0.38 + k * 0.035));
          wd.style.transform = `translateY(${(1 - wi) * 110}%) rotate(${(1 - wi) * 6}deg)`;
        });
      });
      dots.forEach((d, i) => d.toggleAttribute("data-active", i === active && p > SEG * 0.3));
    };

    // Video frames follow the scroll with a little easing so scrubbing feels like film, not a slideshow.
    const tick = () => {
      videos.forEach((v, i) => {
        if (!v || !v.duration || v.readyState < 2) return;
        shown[i] += (target[i] - shown[i]) * 0.18;
        const t = shown[i] * (v.duration - 0.05);
        if (Math.abs(v.currentTime - t) > 0.016) v.currentTime = t;
      });
    };
    gsap.ticker.add(tick);

    const st = ScrollTrigger.create({
      trigger: section.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (s) => render(s.progress),
      onRefresh: (s) => render(s.progress),
    });
    render(st.progress);
    window.addEventListener("touchstart", wake, { once: true, passive: true });
    return () => {
      st.kill();
      gsap.ticker.remove(tick);
      window.removeEventListener("touchstart", wake);
    };
  }, [reduced, chapters]);

  if (chapters.length === 0) return null;

  if (reduced) {
    return (
      <section className="bg-navy-deep py-20 text-white" aria-label="Our services">
        <div className="wrap grid gap-10">
          {chapters.map((c, i) => (
            <article key={c.id} className="grid items-center gap-6 md:grid-cols-2">
              <div className="relative aspect-video overflow-hidden rounded-3xl">
                <Media src={c.imageUrl} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
              </div>
              <div>
                <p className="font-display text-[15px] font-bold text-sun">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-4xl font-extrabold">{c.title}</h3>
                <p className="mt-3 text-white/90">{c.shortDescription}</p>
                <Link href={`/portfolio?category=${categorySlug(c.category)}`} className="mt-5 inline-flex items-center gap-2 font-semibold text-sun">View projects <ArrowRight className="size-4" aria-hidden /></Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section ref={section} aria-label="Our services" style={{ height: `${(chapters.length + 0.6) * 130 + 60}svh` }} className="relative bg-navy-deep">
      <div ref={stage} className="sticky top-0 h-svh overflow-hidden text-white">
        {/* Intro */}
        <div className="absolute inset-0 grid place-items-center">
          <div data-mark className="absolute left-1/2 top-1/2 size-40 will-change-transform md:size-56">
            <HexMark className="size-full" />
          </div>
          <div data-intro className="wrap relative mt-[46svh] text-center md:mt-[52svh]">
            <p className="eyebrow !text-sun">What we do</p>
            <p className="mx-auto mt-3 max-w-[22ch] font-display text-[clamp(26px,3.4vw,48px)] font-extrabold leading-tight tracking-tight">{intro}</p>
            <p className="mt-4 text-[15px] text-white/85">Scroll to open the box</p>
          </div>
        </div>

        {/* Chapters */}
        {chapters.map((c, i) => (
          <div key={c.id} data-layer className="invisible absolute inset-0 bg-navy-deep" style={{ zIndex: 2 + i }}>
            <div data-media className="absolute inset-0 will-change-transform">
              {c.videoUrl && isVideo(c.videoUrl) ? (
                <video src={c.videoUrl} poster={c.imageUrl} muted playsInline preload="auto" aria-hidden className="size-full object-cover" />
              ) : (
                <Media src={c.imageUrl} alt="" fill sizes="100vw" className="object-cover" />
              )}
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/45 to-navy-deep/10" />
            <div className="absolute inset-0 bg-gradient-to-r from-navy-deep/80 via-transparent to-transparent" />
            <span aria-hidden className="text-outline absolute -right-4 top-[12svh] font-display text-[clamp(110px,18vw,280px)] font-extrabold leading-none opacity-20">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div data-text className="wrap absolute inset-x-0 bottom-[14svh] will-change-transform">
              <p className="flex items-center gap-3 font-display text-[15px] font-bold uppercase tracking-[0.2em]" style={{ color: ACCENTS[i % ACCENTS.length] }}>
                <span className="hex inline-block size-3" style={{ background: ACCENTS[i % ACCENTS.length] }} />
                Chapter {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-4 max-w-[16ch] text-[clamp(40px,4.8vw,72px)] font-bold leading-[1.08] tracking-[-0.02em]">
                {c.title.split(/\s+/).map((wd, k) => (
                  <span key={k} className="mr-[0.22em] inline-block overflow-hidden pb-[0.08em] align-bottom">
                    <span data-word className="inline-block will-change-transform">{wd}</span>
                  </span>
                ))}
              </h3>
              <p className="mt-5 max-w-xl text-[clamp(18px,1.5vw,22px)] leading-relaxed text-white/90">{c.shortDescription}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={`/portfolio?category=${categorySlug(c.category)}`} className={btnClass("coral")}>
                  View projects <ArrowRight className="size-4" aria-hidden />
                </Link>
                <Link href={`/services#${c.slug}`} className={btnClass("ghost")}>
                  About this service
                </Link>
              </div>
            </div>
          </div>
        ))}

        {/* Hex edge that leads each wipe */}
        {chapters.map((c, i) => (
          <svg key={c.id} data-ring viewBox="0 0 100 100" aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 size-[100px] opacity-0" style={{ zIndex: 3 + i }}>
            <path d="M50 1 L93.3 25.5 V74.5 L50 99 L6.7 74.5 V25.5 Z" fill="none" stroke={ACCENTS[i % ACCENTS.length]} strokeWidth={0.8} />
          </svg>
        ))}

        {/* Progress rail */}
        <div className="absolute inset-x-0 top-0 z-[40] h-1 bg-white/10">
          <div data-bar className="h-full origin-left scale-x-0 bg-gradient-to-r from-sun via-aqua to-coral" />
        </div>
        <ol className="absolute right-5 top-1/2 z-[40] hidden -translate-y-1/2 gap-4 md:grid">
          {chapters.map((c) => (
            <li key={c.id} data-dot className={cn("group flex items-center justify-end gap-3 text-[13px] font-semibold text-white/85 transition-colors data-[active]:text-white")}>
              <span className="opacity-0 transition-opacity group-data-[active]:opacity-100">{c.title}</span>
              <span className="hex block size-3 bg-white/30 transition-all group-data-[active]:scale-150 group-data-[active]:bg-sun" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
