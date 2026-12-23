"use client";

import { startTransition, useActionState, useMemo, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Clock, Loader2, MapPin, Ticket } from "lucide-react";
import { bookEvent } from "@/lib/actions/public";
import type { ActionState } from "@/lib/validation";
import { fieldClass } from "./ContactForm";
import { cn } from "@/lib/utils";
import { btnClass } from "@/components/ui/Button";
import { SectionHead } from "@/components/site/SectionHead";
import { scrollToY } from "@/components/motion/SmoothScroll";

type Ev = { id: string; title: string; category: string; date: string; timeLabel: string | null; venue: string; description: string; imageUrl: string | null; featured: boolean };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const noop = () => () => {};
const todayIso = () => new Date().toISOString().slice(0, 10);
const fmtLong = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const ym = (d: string) => d.slice(0, 7);
const CAT_TINT: Record<string, string> = { corporate: "bg-navy text-white ring-1 ring-white/30", "brand activation": "bg-coral text-on-accent", "live & entertainment": "bg-sun text-ink" };
const tint = (c: string) => CAT_TINT[c.toLowerCase()] ?? "bg-teal text-white";

export function EventsCalendar({ events }: { events: Ev[] }) {
  // "Today" is null on the server and during hydration, then the client's date: both renders match.
  const today = useSyncExternalStore(noop, todayIso, () => null);
  const upcoming = useMemo(() => (today ? events.filter((e) => e.date >= today) : events), [events, today]);
  const past = useMemo(() => (today ? events.filter((e) => e.date < today).reverse() : []), [events, today]);

  const months = useMemo(() => [...new Set(events.map((e) => ym(e.date)))].sort(), [events]);
  const initialMonth = ym((upcoming.find((e) => e.featured) ?? upcoming[0] ?? events[events.length - 1]).date);
  const [chosenMonth, setMonth] = useState<string | null>(null);
  const month = chosenMonth ?? initialMonth;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = events.find((e) => e.id === selectedId) ?? upcoming.find((e) => e.featured) ?? upcoming[0] ?? null;

  const [y, m] = month.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const byDay = new Map<number, Ev[]>();
  for (const e of events) if (ym(e.date) === month) byDay.set(Number(e.date.slice(8)), [...(byDay.get(Number(e.date.slice(8))) ?? []), e]);
  const idx = months.indexOf(month);
  const go = (d: number) => {
    const all = months.length ? months : [month];
    const i = Math.min(all.length - 1, Math.max(0, (idx < 0 ? 0 : idx) + d));
    setMonth(all[i]);
  };

  const pick = (e: Ev) => {
    setSelectedId(e.id);
    setMonth(ym(e.date));
    const top = document.getElementById("calendar");
    if (top) scrollToY(top.getBoundingClientRect().top + window.scrollY - 40);
  };

  return (
    <>
    <section id="calendar" className="section-y relative isolate scroll-mt-10 overflow-hidden" aria-label="Events calendar">
      <div className="wrap">
      <SectionHead eyebrow="Pick a date" title="Find your *next event.*" />
      <div className="mt-12 grid items-stretch gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Calendar */}
        <div className="relative overflow-hidden rounded-[28px] bg-card p-5 pt-10 shadow-soft ring-1 ring-line md:p-7 md:pt-11">
          {/* Binding rings, like a desk calendar */}
          <div className="absolute inset-x-0 top-0 flex h-5 items-center justify-evenly bg-coral" aria-hidden>{Array.from({ length: 9 }, (_, i) => <span key={i} className="hex h-3 w-2.5 bg-ink" />)}</div>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-extrabold text-heading">{MONTHS[m - 1]} {y}</h2>
            <div className="flex gap-2">
              <button type="button" onClick={() => go(-1)} disabled={idx <= 0} aria-label="Previous month with events" className="grid size-10 place-items-center rounded-full ring-1 ring-line transition hover:ring-coral disabled:opacity-30"><ChevronLeft className="size-5" /></button>
              <button type="button" onClick={() => go(1)} disabled={idx === months.length - 1} aria-label="Next month with events" className="grid size-10 place-items-center rounded-full ring-1 ring-line transition hover:ring-coral disabled:opacity-30"><ChevronRight className="size-5" /></button>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-7 gap-1.5 text-center">
            {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i} className="pb-2 text-[13px] font-extrabold text-mute">{d}</span>)}
            {Array.from({ length: first }, (_, i) => <span key={`b${i}`} />)}
            {Array.from({ length: days }, (_, i) => {
              const d = i + 1;
              const evs = byDay.get(d);
              const on = evs?.some((e) => e.id === selected?.id);
              return evs ? (
                <button key={d} type="button" onClick={() => setSelectedId(evs[0].id)} aria-label={`${d} ${MONTHS[m - 1]}: ${evs.map((e) => e.title).join(", ")}`} aria-pressed={on}
                  className={cn("hex relative mx-auto grid aspect-[0.866] h-full max-h-[58px] place-items-center text-[17px] font-extrabold transition duration-300 hover:scale-110", on ? "scale-110 bg-coral text-on-accent" : "bg-teal/45 text-heading hover:bg-coral hover:text-on-accent")}>
                  {d}
                  <span className={cn("absolute bottom-1.5 size-1 rounded-full", on ? "bg-ink" : "bg-coral")} />
                </button>
              ) : (
                <span key={d} className="grid aspect-square place-items-center rounded-xl text-[15px] text-mute/70">{d}</span>
              );
            })}
          </div>
          <p className="mt-5 flex items-center gap-2 text-[15px] text-mute"><span className="hex h-3.5 w-3 bg-coral" aria-hidden /> Highlighted dates have a scheduled event</p>
        </div>

        {/* Selected event */}
        <AnimatePresence mode="wait">
          {selected && (
            <motion.article key={selected.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }} className="relative flex flex-col overflow-hidden rounded-[28px] bg-navy text-white shadow-soft">
              <div className="logo-bar h-1.5 shrink-0" aria-hidden />
              {selected.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={selected.imageUrl} alt="" className="aspect-[21/9] w-full object-cover" />
              )}
              {/* Ticket perforation */}
              <div className="relative h-0 border-t-2 border-dashed border-white/35" aria-hidden><span className="absolute -left-4 -top-4 size-8 rounded-full bg-[var(--notch)]" /><span className="absolute -right-4 -top-4 size-8 rounded-full bg-[var(--notch)]" /></div>
              <div className="p-6 md:p-9">
                <span className={cn("inline-flex rounded-full px-3 py-1 text-[13px] font-extrabold", tint(selected.category))}>{selected.category}</span>
                <h2 className="mt-4 text-[clamp(28px,3vw,42px)] font-extrabold leading-tight">{selected.title}</h2>
                <ul className="mt-5 grid gap-2 text-[17px] text-white/90 sm:grid-cols-2">
                  <li className="flex items-center gap-2"><CalendarDays className="size-4 text-sun" aria-hidden />{fmtLong(selected.date)}</li>
                  {selected.timeLabel && <li className="flex items-center gap-2"><Clock className="size-4 text-sun" aria-hidden />{selected.timeLabel}</li>}
                  <li className="flex items-center gap-2 sm:col-span-2"><MapPin className="size-4 text-sun" aria-hidden />{selected.venue}</li>
                </ul>
                {selected.description && <p className="mt-5 max-w-2xl leading-relaxed text-white/90">{selected.description}</p>}
                {today && selected.date < today ? (
                  <p className="mt-7 inline-flex rounded-full bg-white/10 px-4 py-2 text-[15px] font-bold">This event has taken place</p>
                ) : (
                  <BookForm key={selected.id} ev={selected} />
                )}
              </div>
            </motion.article>
          )}
        </AnimatePresence>
      </div>

      {upcoming.length > 1 && <EventList title="All upcoming events" items={upcoming} onPick={pick} />}
      </div>
    </section>

    {past.length > 0 && (
      <section className="section-y relative isolate overflow-hidden" aria-label="Recently completed">
        <div className="wrap"><SectionHead eyebrow="Recently completed" title="Lights down. *Memories made.*" /></div>
        <ul className="mt-12 flex snap-x gap-5 overflow-x-auto overflow-y-hidden px-[max(clamp(18px,4vw,40px),calc((100vw-1240px)/2+40px))] pb-6 [scrollbar-color:rgb(var(--g-a6ec3b))_transparent] [scrollbar-width:thin]">
          {past.map((e, i) => {
            const d = new Date(e.date + "T00:00:00Z");
            return (
              <li key={e.id} className="w-[270px] shrink-0 snap-center sm:w-[320px]">
                <motion.button type="button" onClick={() => pick(e)} initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: Math.min(i, 4) * 0.08, ease: [0.16, 1, 0.3, 1] }} className="cube-cut group relative block aspect-[4/5] w-full bg-white/20 text-left transition-colors duration-500 hover:bg-coral focus-visible:bg-coral">
                  <span className="keep-dark cube-cut absolute inset-[2px] block overflow-hidden bg-card">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {e.imageUrl && <img src={e.imageUrl} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-1000 group-hover:scale-110" />}
                    <span className="absolute inset-0 bg-[linear-gradient(0deg,rgb(var(--g-020d0d))_8%,rgb(var(--g-020d0d)/.55)_45%,transparent_75%)]" />
                    <span className="hex absolute left-4 top-4 grid h-[82px] w-[71px] content-center justify-items-center bg-coral leading-none text-on-accent">
                      <span className="font-display text-[26px] font-extrabold">{d.getUTCDate()}</span>
                      <span className="mt-1 text-[13px] font-extrabold uppercase">{MONTHS[d.getUTCMonth()].slice(0, 3)}</span>
                    </span>
                    <span className="absolute inset-x-0 bottom-0 block p-6 pl-9">
                      <span className="block text-[14px] font-bold text-coral">{e.category}</span>
                      <span className="mt-1.5 block font-display text-[23px] font-extrabold leading-tight text-white">{e.title}</span>
                      <span className="mt-2 flex items-start gap-2 text-[15px] text-white/85"><MapPin className="mt-1 size-4 shrink-0 text-coral" aria-hidden />{e.venue}</span>
                    </span>
                  </span>
                </motion.button>
              </li>
            );
          })}
        </ul>
      </section>
    )}
    </>
  );
}

function EventList({ title, items, onPick }: { title: string; items: Ev[]; onPick: (e: Ev) => void }) {
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-extrabold text-heading">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-5 text-mute">Nothing scheduled right now. New dates are added regularly.</p>
      ) : (
        <ul className="mt-5 grid gap-3 lg:grid-cols-2">
          {items.map((e) => {
            const d = new Date(e.date + "T00:00:00Z");
            return (
              <li key={e.id}>
                <button type="button" onClick={() => onPick(e)} className={cn("group flex w-full items-center gap-4 rounded-[20px] bg-card p-4 text-left shadow-soft ring-1 ring-line transition hover:ring-coral")}>
                  <span className="grid w-16 shrink-0 place-items-center rounded-2xl bg-paper py-2 text-center leading-none ring-1 ring-line">
                    <span className="text-2xl font-extrabold text-heading">{d.getUTCDate()}</span>
                    <span className="mt-1 text-[12.5px] font-extrabold uppercase tracking-wider text-coral">{MONTHS[d.getUTCMonth()].slice(0, 3)}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-extrabold uppercase tracking-[0.1em] text-teal">{e.category}</span>
                    <span className="mt-0.5 block text-[18px] font-extrabold text-heading group-hover:text-coral">{e.title}</span>
                    <span className="mt-0.5 block truncate text-[15px] text-mute">{e.venue}</span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-mute transition group-hover:translate-x-1 group-hover:text-coral" aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function BookForm({ ev }: { ev: Ev }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<ActionState, FormData>(bookEvent, undefined);
  const e = state?.errors ?? {};
  if (state?.ok)
    return (
      <p role="status" className="mt-7 flex items-start gap-2 rounded-2xl bg-white/10 px-4 py-3 font-semibold">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-sun" aria-hidden />
        {state.message}
      </p>
    );
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className={btnClass("coral", "mt-7")}>
        <Ticket className="size-4" aria-hidden /> Book this event
      </button>
    );
  return (
    <form onSubmit={(ev2) => { ev2.preventDefault(); const fd = new FormData(ev2.currentTarget); startTransition(() => action(fd)); }} noValidate className="mt-7 grid gap-3 rounded-2xl bg-card p-4 text-white sm:grid-cols-2 md:p-5">
      <input type="hidden" name="eventId" value={ev.id} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="grid gap-1.5 text-[15px] font-bold text-heading">Name *<input name="name" required autoComplete="name" className={fieldClass} aria-invalid={!!e.name} />{e.name && <span className="text-[15px] text-red-400">{e.name}</span>}</label>
      <label className="grid gap-1.5 text-[15px] font-bold text-heading">Phone *<input name="phone" type="tel" required autoComplete="tel" className={fieldClass} aria-invalid={!!e.phone} />{e.phone && <span className="text-[15px] text-red-400">{e.phone}</span>}</label>
      <label className="grid gap-1.5 text-[15px] font-bold text-heading">Email<input name="email" type="email" autoComplete="email" className={fieldClass} aria-invalid={!!e.email} />{e.email && <span className="text-[15px] text-red-400">{e.email}</span>}</label>
      <label className="grid gap-1.5 text-[15px] font-bold text-heading">Guests<input name="guests" inputMode="numeric" placeholder="e.g. 2" className={fieldClass} /></label>
      {state?.message && !state.ok && <p className="text-[15px] font-semibold text-red-400 sm:col-span-2">{state.message}</p>}
      <button type="submit" disabled={pending} className={btnClass("coral", "disabled:opacity-60 sm:col-span-2 sm:justify-self-start")}>
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Ticket className="size-4" aria-hidden />}
        {pending ? "Sending…" : `Request a place at ${ev.title}`}
      </button>
    </form>
  );
}
