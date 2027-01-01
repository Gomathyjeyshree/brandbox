"use client";

import { useState } from "react";
import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { cn, telHref, waHref } from "@/lib/utils";

type Office = { name: string; address: string; map: string | null; embed: string };
type Props = { phone: string; whatsapp: string; email: string | null; hours: string | null; offices: Office[] };

/** Every way to reach the team, in one place: call, WhatsApp and email beside a map that switches between the offices. */
export function ReachUs({ phone, whatsapp, email, hours, offices }: Props) {
  const [at, setAt] = useState(0);
  const ways = [
    { icon: Phone, label: "Call us", value: phone, href: telHref(phone), tone: "#fec951" },
    { icon: MessageCircle, label: "WhatsApp", value: "Chat with the team", href: waHref(whatsapp, "Hi Brandbox, I'd like to plan an event."), tone: "#3fbfae", out: true },
    ...(email ? [{ icon: Mail, label: "Email", value: email, href: `mailto:${email}`, tone: "#f58342" }] : []),
  ];
  return (
    <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <ul className="grid grid-cols-1 content-stretch gap-4">
        {ways.map((w, i) => (
          <li key={w.label} className="grid grid-cols-1">
            <a href={w.href} {...("out" in w ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={cn("cube-cut group flex min-h-[112px] items-center gap-3 px-4 py-5 transition-colors duration-500 [--cut:36px] sm:gap-5 sm:px-7", i === 0 ? "bg-coral text-on-accent hover:bg-snow hover:text-ink" : "bg-card text-heading hover:bg-coral hover:text-on-accent")}>
              <span className={cn("hex grid h-[52px] w-[45px] sm:h-[64px] sm:w-[55px] shrink-0 place-items-center transition-transform duration-700 group-hover:rotate-[60deg]", i === 0 ? "bg-ink text-snow" : "text-ink")} style={i ? { background: w.tone } : undefined}><w.icon className="size-6 transition-transform duration-700 group-hover:-rotate-[60deg]" aria-hidden /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold opacity-80">{w.label}</span>
                <span className={cn("block whitespace-nowrap font-display font-extrabold leading-tight", w.value.includes("@") ? "text-[clamp(11px,3.1vw,20px)] lg:text-[clamp(13px,1.1vw,20px)]" : "text-[clamp(20px,1.8vw,28px)]")}>{w.value}</span>
              </span>
              <ArrowUpRight className="size-6 shrink-0 transition-transform duration-500 group-hover:rotate-45 max-sm:hidden" aria-hidden />
            </a>
          </li>
        ))}
        {hours && <li className="flex items-center gap-3 px-2 py-2 text-[18px] font-bold text-heading"><Clock className="ic size-5 shrink-0" style={{ ["--tone" as string]: "#ef4a40" }} aria-hidden />{hours}</li>}
      </ul>

      <div className="flex min-h-[520px] flex-col overflow-hidden rounded-[28px] bg-card ring-1 ring-line">
        <div className="logo-bar h-1.5 shrink-0" aria-hidden />
        <iframe key={at} title={`Map: ${offices[at].address}`} src={offices[at].embed} className="min-h-[300px] w-full flex-1 border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        <ul className={cn("grid shrink-0", offices.length > 1 && "sm:grid-cols-2")}>
          {offices.map((o, i) => (
            <li key={o.name} className={cn("relative p-5 transition-colors", i === at ? "bg-coral/15" : "hover:bg-coral/5")}>
              <span className={cn("absolute inset-x-0 top-0 h-1 origin-left bg-coral transition-transform duration-500", i === at ? "scale-x-100" : "scale-x-0")} aria-hidden />
              <button type="button" onClick={() => setAt(i)} aria-pressed={i === at} className="flex w-full items-start gap-3 text-left">
                <MapPin className="ic mt-0.5 size-5 shrink-0" style={{ ["--tone" as string]: i ? "#3fbfae" : "#fec951" }} aria-hidden />
                <span><span className="block text-[18px] font-extrabold text-heading">{o.name}</span><span className="mt-1 block text-[16px] leading-snug text-mute">{o.address}</span></span>
              </button>
              {o.map && <a href={o.map} target="_blank" rel="noopener noreferrer" className="ml-8 mt-2 inline-flex min-h-8 items-center gap-1 text-[16px] font-bold text-coral hover:underline">Get directions<span className="sr-only"> to the {o.name.toLowerCase()}</span> <ArrowUpRight className="size-4" aria-hidden /></a>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
