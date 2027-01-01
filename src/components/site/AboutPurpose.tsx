"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Compass, Target } from "lucide-react";
import { LogoMark } from "@/components/ui/Logo";

gsap.registerPlugin(ScrollTrigger);

/** Mission and vision as two halves that slide in from either side once and lock together around the logo. */
export function AboutPurpose({ mission, vision }: { mission: string; vision: string }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const row = el.querySelector("[data-row]");
      const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 92%" } });
      tl.from("[data-half=l]", { xPercent: -12, opacity: 0.4, ease: "power2.out", duration: 1 }, 0)
        .from("[data-half=r]", { xPercent: 12, opacity: 0.4, ease: "power2.out", duration: 1 }, 0)
        .from("[data-lock]", { scale: 0, rotate: -180, ease: "back.out(1.6)", duration: 0.6 }, 0.6);
      gsap.fromTo("[data-half] img", { yPercent: -8, scale: 1.2 }, { yPercent: 8, scale: 1.2, ease: "none", scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: true } });
    });
    return () => mm.revert();
  }, []);

  const halves = [
    { side: "l", label: "Mission", text: mission, icon: Target, img: "/gallery/ev-mufg-awards.jpg", box: "bg-navy lg:[clip-path:polygon(0_0,100%_0,calc(100%-90px)_100%,0_100%)]", copy: "lg:pr-36", shade: "bg-[linear-gradient(100deg,rgb(var(--g-072825)/.95)_30%,rgb(var(--g-072825)/.6))] light:bg-[linear-gradient(100deg,rgb(var(--g-cdf68f)/.97)_35%,rgb(var(--g-cdf68f)/.6))]", tone: "text-coral" },
    { side: "r", label: "Vision", text: vision, icon: Compass, img: "/gallery/st-3m.jpg", box: "bg-[rgb(var(--g-0b5c50))] light:bg-[rgb(var(--g-b0e8dc))] lg:-ml-[78px] lg:[clip-path:polygon(90px_0,100%_0,100%_100%,0_100%)]", copy: "pt-16 lg:pl-40 lg:pt-14", shade: "bg-[linear-gradient(260deg,rgb(var(--g-084a41)/.97)_35%,rgb(var(--g-084a41)/.72))] light:bg-[linear-gradient(260deg,rgb(var(--g-b0e8dc)/.97)_40%,rgb(var(--g-b0e8dc)/.65))]", tone: "text-white" },
  ];

  return (
    <section ref={ref} className="section-y relative isolate overflow-hidden" aria-label="Mission and vision">
      <div data-row className="wrap relative">
        <div className="relative grid lg:grid-cols-2">
          {halves.map((h) => (
            <div key={h.side} data-half={h.side} className={`relative overflow-hidden rounded-[28px] will-change-transform ${h.side === "l" ? "mb-3 lg:mb-0" : ""} ${h.box}`}>
              <Image src={h.img} alt="" fill sizes="(min-width:1024px) 620px, 100vw" className="object-cover will-change-transform" />
              <div className={`absolute inset-0 ${h.shade}`} aria-hidden />
              <div className={`relative flex min-h-[300px] flex-col justify-center p-8 pb-14 text-white md:p-14 lg:min-h-[400px] ${h.copy}`}>
                <p className={`flex items-center gap-3 text-[17px] font-extrabold uppercase tracking-[0.14em] ${h.tone}`}><h.icon className="ic size-9" style={{ ["--tone" as string]: h.side === "l" ? "#fec951" : "#3fbfae" }} strokeWidth={1.7} aria-hidden /> {h.label}</p>
                <h2 className="mt-5 text-[clamp(25px,2.5vw,36px)] font-extrabold leading-tight">{h.text}</h2>
              </div>
            </div>
          ))}
          <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2" aria-hidden>
            <div data-lock className="hex grid h-[104px] w-[92px] place-items-center bg-coral lg:h-[150px] lg:w-[132px]">
              <span className="hex grid h-[96px] w-[85px] place-items-center bg-[rgb(var(--g-041514))] light:bg-snow lg:h-[140px] lg:w-[123px]"><LogoMark className="size-16 lg:size-24" /></span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
