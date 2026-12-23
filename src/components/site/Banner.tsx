import { cn } from "@/lib/utils";

/** Full-colour banner palettes in logo colours, deep enough that white text stays crisp. */
export const TONES = {
  navy: { bg: "bg-[linear-gradient(135deg,rgb(var(--g-0a3b35))_0%,rgb(var(--g-052321))_45%,rgb(var(--g-020d0d))_100%)] light:bg-[linear-gradient(135deg,rgb(var(--g-c9f0df))_0%,rgb(var(--g-eefaf4))_50%,rgb(var(--g-f7fbf2))_100%)]", accent: "text-sun", primary: "coral" as const },
  teal: { bg: "bg-[linear-gradient(135deg,rgb(var(--g-0b4a40))_0%,rgb(var(--g-052b27))_50%,rgb(var(--g-020f0f))_100%)] light:bg-[linear-gradient(135deg,rgb(var(--g-b9ebe0))_0%,rgb(var(--g-e8f8f4))_50%,rgb(var(--g-f7fbf2))_100%)]", accent: "text-sun", primary: "coral" as const },
  coral: { bg: "bg-[linear-gradient(135deg,rgb(var(--g-24481a))_0%,rgb(var(--g-0b2a1d))_50%,rgb(var(--g-020f0f))_100%)] light:bg-[linear-gradient(135deg,rgb(var(--g-c8f584))_0%,rgb(var(--g-ebfad1))_45%,rgb(var(--g-d3f2e8))_100%)]", accent: "text-sun", primary: "coral" as const },
};
export type Tone = keyof typeof TONES;

const FLOAT = [
  { c: "#fec951", s: 14, x: "6%", y: "22%", d: "0s" },
  { c: "#3fbfae", s: 10, x: "44%", y: "14%", d: "-2.5s" },
  { c: "#f58342", s: 12, x: "52%", y: "80%", d: "-4s" },
];

function hex(cx: number, cy: number, r: number) {
  return Array.from({ length: 6 }, (_, k) => {
    const a = (Math.PI / 3) * k - Math.PI / 2;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
}

/** Shell for every inner-page banner: full-bleed colour, hexagon rings, a slow light sweep,
 *  floating logo hexes, the page name as an outline watermark and the logo-colour strip. */
export function Banner({ tone, children, className, label }: { tone: Tone; children: React.ReactNode; className?: string; label?: string }) {
  const t = TONES[tone];
  return (
    <section aria-label={label} className={cn("relative isolate overflow-hidden pb-16 pt-32 text-white md:pb-24 md:pt-40", t.bg, className)}>
      {/* Concentric hexagon rings, slowly turning */}
      <svg viewBox="0 0 600 600" className="pointer-events-none absolute -right-40 -top-24 -z-10 h-[140%] animate-[spin-slow_120s_linear_infinite] opacity-[0.14]" aria-hidden>
        {[260, 200, 140, 80].map((r, i) => (
          <polygon key={r} points={hex(300, 300, r)} fill="none" stroke="var(--color-white)" strokeWidth={i === 0 ? 2 : 1.2} strokeDasharray={i === 1 ? "6 10" : undefined} />
        ))}
      </svg>
      {/* Dot field fading to the right */}
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-[0.16] [background-image:radial-gradient(var(--color-white)_1px,transparent_1.4px)] [background-size:22px_22px] [mask-image:linear-gradient(90deg,#000,transparent_60%)]" aria-hidden />
      {/* Glows and a soft scrim behind the copy so white text reads clearly */}
      <div className="pointer-events-none absolute -bottom-40 -left-32 -z-10 size-[520px] rounded-full bg-white/10 blur-3xl light:bg-snow/60" aria-hidden />
      <div className="pointer-events-none absolute -right-20 top-0 -z-10 size-[420px] rounded-full bg-sun/20 blur-[110px]" aria-hidden />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(0,0,0,.16),transparent_65%)] light:hidden" aria-hidden />
      {/* A slow diagonal light sweep, like a stage wash crossing the banner */}
      <div className="pointer-events-none absolute inset-y-0 -left-1/3 -z-10 w-1/3 animate-[sheen_9s_ease-in-out_infinite] bg-[linear-gradient(100deg,transparent,rgb(255_255_255/var(--sheen)),transparent)] blur-xl" aria-hidden />
      {FLOAT.map((h, i) => (
        <span key={i} aria-hidden className="hex pointer-events-none absolute -z-10 hidden animate-[float_7s_ease-in-out_infinite] md:block" style={{ background: h.c, width: h.s, height: h.s * 1.12, left: h.x, top: h.y, animationDelay: h.d, opacity: 0.85 }} />
      ))}
      {label && (
        <span aria-hidden className="text-outline pointer-events-none absolute -bottom-[0.2em] right-[-0.02em] -z-10 select-none whitespace-nowrap font-display text-[clamp(90px,12vw,190px)] font-extrabold leading-none tracking-[-0.02em] text-white opacity-[0.09] light:opacity-[0.05]">
          {label}
        </span>
      )}
      <div className="logo-bar absolute inset-x-0 bottom-0 h-1.5" aria-hidden />
      {children}
    </section>
  );
}

/** Banner heading on exactly two lines: the plain run, then the *accent* run (or the words split in half). */
export function HeroTitle({ text, tone, className }: { text: string; tone: Tone; className?: string }) {
  const m = text.match(/^(.*?)\*([^*]+)\*(.*)$/);
  let lines: [string, string];
  if (m) lines = [m[1].trim(), (m[2] + m[3]).trim()];
  else {
    const w = text.split(/\s+/);
    const h = Math.ceil(w.length / 2);
    lines = [w.slice(0, h).join(" "), w.slice(h).join(" ")];
  }
  return (
    <h1 className={cn("font-display text-[clamp(32px,3.5vw,50px)] font-bold leading-[1.1] tracking-[-0.02em] [text-shadow:0_2px_24px_rgba(0,0,0,.14)]", className)}>
      <span className="block animate-[rise_.9s_.12s_cubic-bezier(.16,1,.3,1)_both] lg:whitespace-nowrap">{lines[0]}</span>
      <span className={cn("block animate-[rise_.9s_.26s_cubic-bezier(.16,1,.3,1)_both] lg:whitespace-nowrap", TONES[tone].accent)}>{lines[1]}</span>
    </h1>
  );
}

/** Lead paragraph under a banner title. */
export function BannerLead({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("mt-6 max-w-[46ch] animate-[rise_.9s_.4s_cubic-bezier(.16,1,.3,1)_both] text-[clamp(17px,1.35vw,19px)] font-medium leading-relaxed text-white", className)}>{children}</p>;
}

/** CSS-only entrance for banner content: visible without JavaScript, so a banner is never empty while the page loads. */
export function Rise({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number; y?: number }) {
  return <div className={cn("animate-[rise_.9s_cubic-bezier(.16,1,.3,1)_both]", className)} style={{ animationDelay: `${delay}s` }}>{children}</div>;
}
