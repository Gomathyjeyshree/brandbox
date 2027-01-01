"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Check, Play } from "lucide-react";
import { LoopVideo } from "@/components/motion/LoopVideo";
import { btnClass } from "@/components/ui/Button";
import { FilmDialog, type FilmHandle } from "@/components/site/FilmDialog";
import { ClipCaption, Watermark } from "@/components/site/ClipOverlay";
import { clipShots, serviceLook } from "@/components/site/serviceMedia";
import { categorySlug, cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

export type StoryService = { id: string; slug: string; title: string; description: string; points: string[]; imageUrl: string; videoUrl: string | null; category: string };

/** One logo colour per row: its icon, and a wash behind it in the light theme. */
const TONE = ["#fec951", "#3fbfae", "#f58342", "#ef4a40", "#33a6a2", "#5b9bd5"];

/** Text column padding that lines up with the site's `wrap` while the photos run off the edge of the screen. */
const EDGE = "calc(max(0px,(100cqw - 1600px)/2) + var(--wrap-pad))";

function Accent({ text }: { text: string }) {
  const [plain, accent = ""] = text.split("*");
  return <><span className="block">{plain}</span><span className="block text-coral">{accent}</span></>;
}

/** Services page: a stage hero, then one row per service with a slanted film frame. Everything moves with the scroll. */
export function ServicesStory({ services, portfolio }: { services: StoryService[]; portfolio: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const film = useRef<FilmHandle>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(el);
      // Hero: the stage drifts and zooms while the copy lifts away
      const hero = { trigger: q("[data-hero]")[0], start: "top top", end: "bottom top", scrub: true };
      gsap.to(q("[data-hero-photo]"), { yPercent: 14, scale: 1.12, ease: "none", scrollTrigger: hero });
      gsap.to(q("[data-hero-copy]"), { y: -90, opacity: 0, ease: "none", scrollTrigger: { ...hero, end: "80% top" } });
      // The lime ribbon is uncovered as the rows scroll by
      gsap.fromTo(q("[data-ribbon]"), { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", ease: "none", scrollTrigger: { trigger: q("[data-rows]")[0], start: "top 75%", end: "bottom 70%", scrub: 1 } });

      q<HTMLElement>("[data-row]").forEach((row) => {
        const s = gsap.utils.selector(row);
        const dir = row.dataset.row === "left" ? -1 : 1;
        gsap.from(s("[data-frame]"), { x: dir * 220, opacity: 0, ease: "power2.out", scrollTrigger: { trigger: row, start: "top 95%", end: "top 35%", scrub: 1 } });
        gsap.fromTo(s("[data-photo]"), { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: true } });
        gsap.fromTo(s("[data-slash]"), { y: 130 }, { y: -130, ease: "none", scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: 1.2 } });
        const tl = gsap.timeline({ defaults: { ease: "power3.out" }, scrollTrigger: { trigger: row, start: "top 68%" } });
        tl.from(s("[data-dash]"), { scaleX: 0, duration: 0.6 })
          .from(s("[data-rise]"), { y: 44, opacity: 0, duration: 0.85, stagger: 0.09 }, 0.05)
          .from(s("[data-label]"), { x: -50, opacity: 0, duration: 0.8 }, 0.25)
          .from(s("[data-point]"), { x: -26, opacity: 0, duration: 0.55, stagger: 0.09 }, 0.4)
          .from(s("[data-tick]"), { scale: 0, rotate: -120, duration: 0.55, stagger: 0.09, ease: "back.out(2.4)" }, 0.45);
      });
    });
    return () => mm.revert();
  }, [services.length]);

  return (
    <div ref={root} className="relative overflow-x-clip bg-navy-deep text-white [container-type:inline-size]">
      {/* Hero */}
      <section data-hero aria-label="Services" className="relative isolate flex min-h-[max(620px,88svh)] items-center overflow-hidden">
        <div data-hero-photo className="absolute inset-0 -z-10">
          <Image src="/gallery/ev-mufg-dance.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
        </div>
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,var(--color-navy-deep)_8%,rgb(var(--sc)/.72)_42%,rgb(var(--sc)/.1)_75%),linear-gradient(0deg,var(--color-navy-deep)_0%,transparent_32%),linear-gradient(180deg,rgb(var(--sc)/.7),transparent_20%)] light:bg-[linear-gradient(90deg,rgb(var(--sc)/.97)_12%,rgb(var(--sc)/.82)_42%,transparent_76%),linear-gradient(0deg,var(--color-navy-deep)_0%,transparent_32%)]" aria-hidden />
        <div className="absolute inset-0 -z-10 hidden bg-[rgb(var(--sc)/.62)] light:max-md:block" aria-hidden />
        <svg viewBox="0 0 700 300" className="pointer-events-none absolute -bottom-6 -left-10 -z-10 w-[min(720px,90vw)]" fill="none" aria-hidden>
          <path d="M-10 60C60 220 260 300 690 120" stroke="var(--glow)" strokeWidth="20" opacity=".22" />
          <path d="M-10 60C60 220 260 300 690 120" stroke="var(--glow)" strokeWidth="2" opacity=".8" />
        </svg>

        <div data-hero-copy className="wrap pb-24 pt-32">
          <p className="flex animate-[rise_.9s_.05s_cubic-bezier(.16,1,.3,1)_both] items-center gap-4">
            <span className="rounded-full px-5 py-1.5 text-[16px] font-semibold ring-1 ring-coral">Our Services</span>
            <span className="h-0.5 w-20 origin-left animate-[grow-x_1s_.5s_both] bg-coral" aria-hidden />
          </p>
          <h1 className="mt-6 text-[clamp(40px,5.6vw,84px)] font-extrabold leading-[1.04]">
            <span className="block animate-[rise_.9s_.15s_cubic-bezier(.16,1,.3,1)_both]">Creative Solutions</span>
            <span className="block animate-[rise_.9s_.28s_cubic-bezier(.16,1,.3,1)_both] text-coral">for Every Occasion</span>
          </h1>
          <p className="mt-6 max-w-[40ch] animate-[rise_.9s_.4s_cubic-bezier(.16,1,.3,1)_both] text-[clamp(18px,1.6vw,23px)] leading-relaxed text-white/90">From grand events to powerful brand experiences, we bring your vision to life.</p>
          <button type="button" onClick={() => film.current?.open("/reels/events-film.mp4", "Brandbox events film")} className="group mt-9 flex animate-[rise_.9s_.52s_cubic-bezier(.16,1,.3,1)_both] items-center gap-4 text-[18px] font-bold">
            <span className="relative grid size-16 place-items-center rounded-full text-coral ring-2 ring-coral transition-colors duration-500 group-hover:bg-coral group-hover:text-on-accent">
              <span className="absolute inset-0 animate-ping rounded-full ring-1 ring-coral [animation-duration:2.4s]" aria-hidden />
              <Play className="ml-0.5 size-6 fill-current" aria-hidden />
            </span>
            Watch Our Work
          </button>
        </div>

        <a href={`#${services[0]?.slug ?? "work"}`} className="absolute bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[15px] font-semibold">
          <span className="flex h-10 w-6 justify-center rounded-full pt-2 ring-2 ring-white/80" aria-hidden><span className="h-2 w-1 animate-[bob_1.6s_ease-in-out_infinite] rounded-full bg-coral" /></span>
          Scroll Down
        </a>
      </section>

      {/* One row per service */}
      <div data-rows className="relative isolate py-10 lg:py-16">
        <svg data-ribbon viewBox="0 0 1440 2400" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 -z-10 hidden size-full lg:block" fill="none" stroke="var(--glow)" aria-hidden>
          {["M1480 60C1250 420 380 480 180 860S1180 1240 1260 1580 420 1950 -40 2380", "M1480 110C1290 450 420 520 220 880S1220 1270 1300 1600 460 1990 -40 2420"].map((d, i) => (
            <g key={d} opacity={i ? 0.35 : 1}>
              {!i && <path d={d} strokeWidth="22" opacity=".08" />}
              <path d={d} strokeWidth="2" opacity=".42" />
            </g>
          ))}
        </svg>

        {services.map((s, i) => {
          const left = i % 2 === 1; // the photo's side
          const { icon: Icon, line, tagline, film: clip, link } = serviceLook(s);
          const [first, ...rest] = s.title.split(" ");
          return (
            <section
              key={s.id}
              id={s.slug}
              data-row={left ? "left" : "right"}
              aria-labelledby={`${s.slug}-title`}
              style={{ ["--tone" as string]: TONE[i % TONE.length], ["--at" as string]: left ? "12%" : "88%" }}
              className={cn("tone-wash relative grid items-center outline-none gap-10 py-12 lg:min-h-[560px] lg:py-10", i === 0 ? "lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)]" : left ? "lg:grid-cols-[minmax(0,56fr)_minmax(0,44fr)]" : "lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)]")}
            >
              {/* Slanted frame, running off the edge of the screen */}
              <div data-frame data-media className={cn("keep-dark relative h-[clamp(240px,58vw,480px)] [--sk:7deg] lg:[--sk:15deg]", left ? "lg:order-1" : "lg:order-2")}>
                <div className={cn("group absolute inset-y-0 overflow-hidden rounded-[34px] bg-navy-deep shadow-[0_0_54px_-10px_rgb(var(--g-a6ec3b)/.55)] ring-2 ring-coral/80 transition-shadow duration-700 hover:shadow-[0_0_80px_-6px_rgb(var(--g-a6ec3b)/.8)]", left ? "-left-[14%] right-[7%] lg:right-[9%]" : "-right-[14%] left-[7%] lg:left-[9%]")} style={{ transform: "skewX(calc(var(--sk) * -1))" }}>
                  <div className="absolute inset-y-0 -inset-x-[16%]" style={{ transform: "skewX(var(--sk))" }}>
                    <div data-photo className="absolute inset-x-0 -inset-y-[9%]">
                      <div className="absolute inset-0 transition-transform duration-[1400ms] ease-out group-hover:scale-[1.06]">
                        <Image src={s.imageUrl} alt="" fill sizes="(min-width:1024px) 62vw, 120vw" className="object-cover" />
                        {s.videoUrl && <LoopVideo src={s.videoUrl} />}
                      </div>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/60 via-transparent to-transparent" />
                  </div>
                </div>
                {clip && (
                  <button type="button" onClick={() => film.current?.open(clip, `${s.title} film`)} aria-label={`Watch the ${s.title} film`} className="absolute left-1/2 top-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white ring-8 ring-white/15 backdrop-blur-sm transition duration-500 hover:scale-110 hover:bg-coral hover:text-on-accent lg:size-24">
                    <Play className="ml-1 size-8 fill-current lg:size-9" aria-hidden />
                  </button>
                )}
                <ClipCaption shots={clipShots(s.videoUrl)} className={cn("top-4 lg:top-6", left ? "left-3 lg:left-8" : "left-[19%] lg:left-[calc(9%+92px)]")} />
                <Watermark className={cn("top-4 lg:top-6 lg:size-12", left ? "right-[10%] lg:right-[11%]" : "right-4 lg:right-8")} />
                {/* Glass label */}
                <div data-label className={cn("pointer-events-none absolute bottom-4 flex max-w-[86%] items-center gap-4 rounded-l-[22px] rounded-r-full bg-[rgb(var(--g-071f22))]/85 py-2.5 pl-3 pr-9 backdrop-blur-md lg:bottom-6 lg:gap-5 lg:py-3.5 lg:pr-14", left ? "left-3 lg:left-8" : "left-[10%] lg:left-[12%]")}>
                  <span className="hex grid h-[58px] w-[52px] shrink-0 place-items-center bg-coral lg:h-[74px] lg:w-[66px]"><span className="hex grid h-[52px] w-[46px] place-items-center bg-[rgb(var(--g-0a2a2c))] lg:h-[67px] lg:w-[59px]"><Icon className="ic size-6 lg:size-8" strokeWidth={1.7} aria-hidden /></span></span>
                  <span className="h-10 w-px bg-white/60 lg:h-12" aria-hidden />
                  <span className="min-w-0">
                    <span className="block font-display text-[clamp(18px,1.9vw,29px)] font-extrabold leading-tight">{first} <span className="text-coral">{rest.join(" ")}</span></span>
                    {tagline && <span className="block text-[clamp(14px,1.15vw,18px)] text-white/80">{tagline}</span>}
                  </span>
                </div>
              </div>

              {/* Copy */}
              <div className={cn("relative flex gap-10", left ? "lg:order-2" : "lg:order-1")} style={{ paddingInlineStart: left ? "clamp(18px,4vw,40px)" : EDGE, paddingInlineEnd: left ? EDGE : "clamp(18px,2vw,30px)" }}>
                {i === 0 && services.length > 1 && (
                  <nav data-rise aria-label="Services" className="hidden w-[230px] shrink-0 self-center overflow-hidden rounded-[30px] bg-card/90 shadow-soft ring-1 ring-white/15 backdrop-blur xl:block">
                    {services.map((n, k) => {
                      const NIcon = serviceLook(n).icon;
                      return (
                        <a key={n.id} href={`#${n.slug}`} style={{ ["--tone" as string]: TONE[k % TONE.length] }} className={cn("group/nav flex min-h-[76px] items-center gap-4 px-6 text-[17px] font-semibold transition-all duration-500", k === 0 ? "bg-coral text-on-accent shadow-[0_0_30px_rgb(var(--g-a6ec3b)/.5)]" : "border-t border-white/8 hover:bg-coral hover:pl-8 hover:text-on-accent")}>
                          <NIcon className={cn("size-7 shrink-0", k > 0 && "ic group-hover/nav:!text-on-accent")} strokeWidth={1.7} aria-hidden /> {n.title}
                        </a>
                      );
                    })}
                  </nav>
                )}
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-3 text-[18px] font-bold text-coral"><span data-dash className="h-0.5 w-10 origin-left bg-coral" aria-hidden /><Icon className="ic size-5" aria-hidden /> {s.title}</p>
                  <h2 id={`${s.slug}-title`} data-rise className="mt-4 text-[clamp(34px,3.7vw,58px)] font-extrabold leading-[1.06]"><Accent text={line ?? s.title} /></h2>
                  <p data-rise className="mt-5 max-w-[42ch] text-[clamp(17px,1.3vw,20px)] leading-relaxed text-white/85">{s.description}</p>
                  <ul className="mt-6 grid gap-3">
                    {s.points.map((p) => (
                      <li key={p} data-point className="flex items-center gap-3.5 text-[18px] font-medium">
                        <span data-tick className="grid size-6 shrink-0 place-items-center rounded-full bg-coral text-on-accent"><Check className="size-4" strokeWidth={3} aria-hidden /></span>{p}
                      </li>
                    ))}
                  </ul>
                  <div data-rise className="mt-8">{link || !portfolio ? (
                    <Link href="/contact" data-enquire={s.title} className={btnClass("outline")}>{link?.text ?? "Enquire Now"} <ArrowRight className="size-4" aria-hidden /></Link>
                  ) : (
                    <Link href={`/portfolio?category=${categorySlug(s.category)}`} className={btnClass("outline")}>Explore {s.title} <ArrowRight className="size-4" aria-hidden /></Link>
                  )}</div>
                </div>
              </div>

              {/* Lime slash that drifts at its own speed */}
              <span data-slash aria-hidden className={cn("pointer-events-none absolute -z-10 hidden h-52 w-9 rounded-full bg-gradient-to-b from-coral to-coral/10 lg:block", left ? "right-[5%] top-[8%]" : "bottom-[2%] left-[2%]")} style={{ rotate: "30deg" }} />
            </section>
          );
        })}
      </div>
      <FilmDialog ref={film} />
    </div>
  );
}
