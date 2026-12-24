import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Handshake, Star, Zap } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { LoopVideo } from "@/components/motion/LoopVideo";
import { Logo } from "@/components/ui/Logo";
import { btnClass } from "@/components/ui/Button";
import { panelClip, serviceLook } from "@/components/site/serviceMedia";
import { categorySlug, cn } from "@/lib/utils";

type Service = { id: string; slug: string; title: string; shortDescription: string; imageUrl: string; videoUrl: string | null; category: string };

/** One logo colour per panel, used for the light theme's tints. */
const TONE = ["#fec951", "#3fbfae", "#f58342", "#ef4a40", "#33a6a2", "#5b9bd5"];

const PROMISES = [
  { icon: Star, label: "Creative Concepts" },
  { icon: Zap, label: "Flawless Execution" },
  { icon: Handshake, label: "Memorable Experiences" },
];

/** "Our Services": full-height photo panels side by side, divided by lime rules, with a promise strip underneath. */
export function ServicePanels({ services, intro }: { services: Service[]; intro: string }) {
  if (!services.length) return null;
  // Four to a row on wide screens; what is left over sits centred on the row below.
  const spare = services.length % 4;
  return (
    <section aria-labelledby="our-services" className="relative isolate overflow-hidden bg-navy-deep text-white">
      {/* Lime light ribbons */}
      <svg viewBox="0 0 1440 420" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] w-full" aria-hidden>
        <defs>
          <linearGradient id="ribbon" x1="0" x2="1">
            <stop offset="0" stopColor="var(--glow)" stopOpacity=".85" />
            <stop offset="1" stopColor="var(--glow)" stopOpacity="0" />
          </linearGradient>
          <filter id="ribbon-glow" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
        </defs>
        {[false, true].map((flip) => (
          <g key={String(flip)} transform={flip ? "translate(1440 40) scale(-1 1)" : undefined} fill="none" stroke="url(#ribbon)">
            <path d="M-20 60C120 170 320 220 560 226" strokeWidth="16" opacity=".5" filter="url(#ribbon-glow)" />
            <path d="M-20 60C120 170 320 220 560 226" strokeWidth="3" />
            <path d="M-20 100C140 190 330 222 560 226" strokeWidth="1.5" opacity=".6" />
          </g>
        ))}
      </svg>

      <div className="wrap pb-12 pt-16 text-center md:pb-14 md:pt-24">
        <Reveal>
          <Logo light className="mx-auto h-12 w-auto md:h-14" />
          <div className="mt-6 flex items-center justify-center gap-6">
            <span className="hidden h-px w-24 bg-white/50 md:block lg:w-40" aria-hidden />
            <h2 id="our-services" className="text-[clamp(42px,5.4vw,78px)] font-extrabold leading-none">Our <span className="text-coral">Services</span></h2>
            <span className="hidden h-px w-24 bg-white/50 md:block lg:w-40" aria-hidden />
          </div>
          {intro && <p className="mt-5 text-[clamp(17px,1.5vw,22px)] tracking-[0.06em] text-white/90">{intro}</p>}
        </Reveal>
      </div>

      <div className={cn("flex flex-wrap justify-center border-t border-coral/60", spare === 0 && "border-b")}>
        {services.map((s, i) => {
          const { icon: Icon, link } = serviceLook(s);
          return (
            <article key={s.id} data-panel style={{ ["--tone" as string]: TONE[i % TONE.length] }} className={cn("group relative flex w-full flex-col border-b border-coral/60 bg-[linear-gradient(180deg,rgb(var(--g-041b1a)),rgb(var(--g-020d0d)))] light:bg-[linear-gradient(180deg,#fff_45%,color-mix(in_srgb,var(--tone)_34%,#fff))] sm:w-1/2 sm:border-r xl:w-1/4", spare > 0 && i === services.length - spare && "xl:border-l")}>
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image src={s.imageUrl} alt="" fill sizes="(min-width:1280px) 25vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                {s.videoUrl && <LoopVideo src={panelClip(s.videoUrl)} calm />}
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[rgb(var(--g-041b1a))] to-transparent light:from-snow" />
              </div>
              <Reveal delay={i * 0.08} className="relative -mt-14 flex flex-1 flex-col px-6 pb-10 2xl:px-8">
                <Icon className="size-16 text-coral drop-shadow-[0_2px_10px_rgba(0,0,0,.6)] light:drop-shadow-none" strokeWidth={1.5} aria-hidden />
                <h3 className="mt-4 text-[clamp(25px,2vw,31px)] font-extrabold">{s.title}</h3>
                <p className="mb-7 mt-3 text-[17px] leading-relaxed text-white/85">{s.shortDescription}</p>
                <Link href={link?.href ?? `/work?category=${categorySlug(s.category)}`} data-enquire={link?.href === "/contact" || undefined} aria-label={link ? `${link.text}: ${s.title}` : `Explore ${s.title} projects`} className={btnClass("outline", "mt-auto self-start")}>
                  {link?.text ?? "Explore Projects"} <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Reveal>
            </article>
          );
        })}
      </div>

      <div className="wrap flex flex-col items-center justify-between gap-7 pb-24 pt-9 lg:flex-row">
        <ul className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-10">
          {PROMISES.map((p) => (
            <li key={p.label} className="flex items-center gap-3 text-[17px] font-medium">
              <p.icon className="size-7 text-coral" strokeWidth={1.6} aria-hidden /> {p.label}
            </li>
          ))}
        </ul>
        <Link href="/contact" data-enquire className={btnClass("outline")}>Let’s Create Together <ArrowRight className="size-4" aria-hidden /></Link>
      </div>
    </section>
  );
}
