"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import { CalendarDays, MapPin } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { BigTitle } from "@/components/site/BigTitle";
import { Rise } from "@/components/site/Banner";
import { Crumb } from "@/components/site/Crumb";
import { cn } from "@/lib/utils";

type Ev = { id: string; title: string; category: string; date: string; venue: string; imageUrl: string | null };

const tick = (cb: () => void) => {
  const t = setInterval(cb, 1000);
  return () => clearInterval(t);
};
const second = () => Math.floor(Date.now() / 1000);
/** Midnight in India at the start of the event day (events are stored by date). */
const startOf = (date: string) => Date.parse(`${date}T00:00:00+05:30`) / 1000;
const long = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const BEAMS = [{ x: 8, a: -14, b: 10 }, { x: 30, a: 12, b: -10 }, { x: 56, a: -10, b: 14 }, { x: 84, a: 14, b: -8 }];

/** Events banner: a BrandBox event pass for the next event swings from the top of the stage, beside a countdown to the day. */
export function EventsHero({ title, lead, events }: { title: string; lead: string; events: Ev[] }) {
  // Null on the server and while hydrating, so both renders match; then the visitor's clock.
  const now = useSyncExternalStore(tick, second, () => null);
  const next = now === null ? undefined : events.filter((e) => startOf(e.date) + 86400 > now).sort((a, b) => a.date.localeCompare(b.date))[0];
  const left = next && now !== null ? Math.max(0, startOf(next.date) - now) : 0;
  const parts = [[Math.floor(left / 86400), "Days"], [Math.floor(left / 3600) % 24, "Hours"], [Math.floor(left / 60) % 60, "Mins"], [left % 60, "Secs"]] as const;

  return (
    <section aria-label="Events" className="relative isolate overflow-hidden bg-navy-deep text-white lg:min-h-[max(720px,100svh)]">
      <Image src="/showcase/events-show.jpg" alt="" fill preload sizes="100vw" className="-z-20 object-cover" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(var(--sc)/.95)_25%,rgb(var(--sc)/.6)),linear-gradient(0deg,var(--color-paper),transparent_35%)] light:bg-[linear-gradient(90deg,rgb(var(--sc)/.97)_40%,rgb(var(--sc)/.35)),linear-gradient(0deg,var(--color-paper),transparent_35%)]" aria-hidden />
        <div className="absolute inset-0 -z-10 hidden bg-[rgb(var(--sc)/.62)] light:max-md:block" aria-hidden />
      {BEAMS.map((b, i) => (
        <span key={i} aria-hidden className="pointer-events-none absolute -top-10 -z-10 h-[115%] w-[24vw] origin-top bg-[linear-gradient(180deg,rgb(var(--g-c8ff6b)/.38),transparent_80%)] light:bg-[linear-gradient(180deg,rgb(var(--g-a6ec3b)/.6),transparent_80%)] will-change-transform [clip-path:polygon(48%_0,52%_0,100%_100%,0_100%)]" style={{ left: `calc(${b.x}% - 12vw)`, animation: `sway ${6 + i}s ease-in-out infinite alternate`, ["--from" as string]: `${b.a}deg`, ["--to" as string]: `${b.b}deg` }} />
      ))}

      <div className="wrap grid gap-6 pt-28 md:pt-36 lg:min-h-[max(720px,100svh)] lg:grid-cols-[minmax(0,1fr)_400px] lg:items-center lg:gap-14 lg:pb-16 lg:pt-28">
        <div>
          <Crumb label="Events" />
          <p className="eyebrow mt-8">Events calendar</p>
          <BigTitle text={title} className="mt-4" />
          <Rise delay={0.6}><p className="mt-7 max-w-[44ch] border-l-[3px] border-coral pl-5 text-[clamp(18px,1.45vw,21px)] font-medium leading-relaxed text-white/90">{lead}</p></Rise>
          {/* Holds its height before the clock is known, so nothing jumps */}
          <div className="mt-8 min-h-[104px] sm:min-h-[128px]">
            {next && (left > 0 ? (
              <div className="flex gap-2 sm:gap-3" role="timer" aria-label={`${parts[0][0]} days until ${next.title}`}>
                {parts.map(([v, l], i) => (
                  <div key={l} aria-hidden className="hex grid h-[96px] w-[83px] place-items-center bg-coral sm:h-[124px] sm:w-[107px]">
                    <div className={cn("hex grid h-[91px] w-[79px] content-center justify-items-center sm:h-[118px] sm:w-[102px]", i === 0 ? "bg-coral text-on-accent" : "keep-dark bg-[rgb(var(--g-06201b))] text-white")}>
                      <span className="font-display text-[28px] font-extrabold leading-none tabular-nums sm:text-[38px]">{String(v).padStart(2, "0")}</span>
                      <span className="mt-1 text-[13px] font-semibold sm:text-[15px]">{l}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="inline-flex rounded-full bg-coral px-6 py-3 text-[19px] font-extrabold text-on-accent">Happening today</p>)}
          </div>
          <div className="mt-7"><ButtonLink href="#calendar">Open the calendar</ButtonLink></div>
        </div>

        {/* The pass: strap, clip and card swing together from above the banner */}
        <div className="relative h-[600px] lg:h-full lg:min-h-[660px]">
          <div className="absolute left-1/2 top-2 w-[300px] -translate-x-1/2 lg:top-[-220px] lg:w-[340px]">
            <div className="origin-top animate-[pass-drop_1.5s_cubic-bezier(.2,1.1,.3,1)_.2s_both]">
              <div className="origin-top will-change-transform" style={{ animation: "sway 3.8s ease-in-out infinite alternate", ["--from" as string]: "-2.6deg", ["--to" as string]: "2.6deg" }}>
                <div className="relative mx-auto h-[84px] w-[34px] overflow-hidden bg-coral [mask-image:linear-gradient(transparent,#000_70%)] lg:h-[290px] lg:[mask-image:none]" aria-hidden>
                  <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-display text-[15px] font-extrabold tracking-[0.2em] text-on-accent [writing-mode:vertical-rl]">BRANDBOX ⬢ BRANDBOX ⬢ BRANDBOX</span>
                </div>
                <div className="relative z-10 mx-auto -mt-1 h-9 w-12 rounded-b-xl rounded-t-md bg-[linear-gradient(180deg,#f2f6f4,#8b9a96)]" aria-hidden />
                <div className="keep-dark relative -mt-3 overflow-hidden rounded-[30px] text-white bg-[rgb(var(--g-06201b))] shadow-[0_40px_80px_-20px_rgba(0,0,0,.8),0_0_60px_-10px_rgb(var(--g-a6ec3b)/.5)] ring-2 ring-coral">
                  <div className="flex flex-col items-center bg-snow px-6 pb-4 pt-6">
                    <span className="mb-4 h-2.5 w-16 rounded-full bg-[rgb(var(--g-06201b))]" aria-hidden />
                    <Logo className="h-9 w-auto" />
                  </div>
                  <div className="logo-bar h-1.5" aria-hidden />
                  <div className="relative aspect-[4/3]">
                    <Image src={next?.imageUrl || "/showcase/events-gala.jpg"} alt="" fill sizes="340px" className="object-cover" />
                    <span className="absolute bottom-3 left-3 rounded-full bg-coral px-3.5 py-1 text-[14px] font-extrabold text-on-accent">{next ? "Next event" : "Event pass"}</span>
                  </div>
                  <div className="min-h-[168px] p-6">
                    <p className="font-display text-[23px] font-extrabold leading-tight">{next ? next.title : "Your event, built live."}</p>
                    {next ? (
                      <ul className="mt-3 grid gap-1.5 text-[16px] text-white/85">
                        <li className="flex items-center gap-2.5"><CalendarDays className="size-4 shrink-0 text-coral" aria-hidden />{long(next.date)}</li>
                        <li className="flex items-center gap-2.5"><MapPin className="size-4 shrink-0 text-coral" aria-hidden />{next.venue}</li>
                      </ul>
                    ) : <p className="mt-3 text-[16px] text-white/85">Plan it with the Brandbox team.</p>}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="logo-bar absolute inset-x-0 bottom-0 z-10 h-1.5" aria-hidden />
    </section>
  );
}
