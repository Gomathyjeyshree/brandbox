import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  Clock,
  Handshake,
  Images,
  Info,
  Mail,
  MapPin,
  Megaphone,
  MessageCircle,
  MessageSquareText,
  Music,
  Palette,
  Phone,
  Presentation,
  Sparkles,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { currentYear, getServices, getSettings } from "@/lib/data/public";
import { telHref, waHref } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";

const TONE = ["#fec951", "#3fbfae", "#f58342", "#ef4a40", "#33a6a2", "#5b9bd5"];

const EXPLORE: [string, string, LucideIcon][] = [
  ["/about", "About", Info],
  ["/services", "Services", Sparkles],
  ["/work", "Work", Images],
  ["/events", "Events", CalendarDays],
  ["/clients", "Clientele", Handshake],
  ["/contact", "Contact", MessageSquareText],
];

/** An icon for each service; anything new falls back to a sparkle. */
const SERVICE_ICON: Record<string, LucideIcon> = {
  "corporate-events": Presentation,
  "live-entertainment": Music,
  "brand-activation": Megaphone,
  "production-setup": Wrench,
  branding: Palette,
};

function NavLink({ href, label, icon: Icon, i }: { href: string; label: string; icon: LucideIcon; i: number }) {
  return (
    <Link href={href} className="group flex items-center gap-3 transition-colors hover:text-white">
      <span className="hex grid size-10 shrink-0 place-items-center bg-white/8 transition-[transform,background-color] duration-500 group-hover:rotate-[60deg]" style={{ color: TONE[i % TONE.length] }}>
        <Icon className="size-[18px] transition-transform duration-500 group-hover:-rotate-[60deg]" aria-hidden />
      </span>
      <span className="transition-transform duration-300 group-hover:translate-x-1">{label}</span>
    </Link>
  );
}

function hexPoints(cx: number, cy: number, r: number) {
  return Array.from({ length: 6 }, (_, k) => {
    const a = (Math.PI / 3) * k - Math.PI / 2;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
}

export async function Footer() {
  const [s, services, year] = await Promise.all([getSettings(), getServices(), currentYear()]);
  if (!s) return null;
  return (
    <footer className="relative isolate overflow-hidden bg-[linear-gradient(160deg,#0a3d62_0%,#062f4b_45%,#041d30_100%)] text-white/90">
      {/* Creative backdrop: logo-colour glows, a honeycomb of outline hexagons and a dot field */}
      <div className="pointer-events-none absolute -left-32 -top-40 -z-10 size-[520px] rounded-full bg-teal/30 blur-[120px]" aria-hidden />
      <div className="pointer-events-none absolute -bottom-48 right-[10%] -z-10 size-[480px] rounded-full bg-coral/25 blur-[120px]" aria-hidden />
      <div className="pointer-events-none absolute right-[-6%] top-[18%] -z-10 size-[300px] rounded-full bg-sun/15 blur-[100px]" aria-hidden />
      <svg viewBox="0 0 520 600" className="pointer-events-none absolute -right-24 top-0 -z-10 h-full opacity-[0.09]" aria-hidden>
        {[
          [130, 100], [260, 100], [390, 100], [195, 212], [325, 212], [455, 212], [130, 324], [260, 324], [390, 324], [195, 436], [325, 436], [455, 436], [260, 548], [390, 548],
        ].map(([x, y], i) => (
          <polygon key={i} points={hexPoints(x, y, 72)} fill="none" stroke="#fff" strokeWidth={1.3} />
        ))}
      </svg>
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-[0.12] [background-image:radial-gradient(rgba(255,255,255,.9)_1px,transparent_1.4px)] [background-size:24px_24px] [mask-image:linear-gradient(180deg,transparent,#000_40%,transparent)]" aria-hidden />
      <div className="logo-bar h-1.5" aria-hidden />

      <div className="wrap grid gap-12 pb-14 pt-20 md:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1.1fr_1.5fr]">
        <div>
          <Logo light title={s.companyName} className="h-12 w-auto" />
          <p className="mt-6 max-w-sm text-[18px] leading-relaxed">{s.footerText}</p>
          {s.socialLinks.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {s.socialLinks.map((l) => (
                <li key={l.id}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white/10 px-5 text-[17px] font-semibold text-white transition-colors hover:bg-sun hover:text-ink">
                    {l.platform} <ArrowUpRight className="size-3.5" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h2 className="mb-6 text-base font-extrabold uppercase tracking-[0.14em] text-sun">Explore</h2>
          <ul className="grid gap-3 text-[18px]">
            {EXPLORE.map(([h, l, Icon], i) => (
              <li key={h}><NavLink href={h} label={l} icon={Icon} i={i} /></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-6 text-base font-extrabold uppercase tracking-[0.14em] text-sun">Services</h2>
          <ul className="grid gap-3 text-[18px]">
            {services.map((sv, i) => (
              <li key={sv.id}><NavLink href={`/services#${sv.slug}`} label={sv.title} icon={SERVICE_ICON[sv.slug] ?? Sparkles} i={i + 1} /></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-6 text-base font-extrabold uppercase tracking-[0.14em] text-sun">Contact</h2>
          <ul className="grid gap-3.5 text-[18px]">
            {[
              { icon: Phone, body: <a href={telHref(s.phone)} className="font-semibold text-white hover:text-sun">{s.phone}</a> },
              { icon: MessageCircle, body: <a href={waHref(s.whatsapp)} target="_blank" rel="noopener noreferrer" className="hover:text-white">Chat on WhatsApp</a> },
              ...(s.email ? [{ icon: Mail, body: <a href={`mailto:${s.email}`} className="hover:text-white [overflow-wrap:anywhere]">{s.email}</a> }] : []),
              ...(s.hours ? [{ icon: Clock, body: <span>{s.hours}</span> }] : []),
              { icon: MapPin, body: <address className="not-italic">{s.address}</address> },
            ].map((c, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="hex grid size-10 shrink-0 place-items-center bg-white/8" style={{ color: TONE[(i + 2) % TONE.length] }}><c.icon className="size-[18px]" aria-hidden /></span>
                <span className="pt-1.5">{c.body}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="wrap flex flex-wrap items-center justify-between gap-4 py-7 text-[17px] text-white/85">
          <span>© {year} {s.companyName}. {s.tagline}</span>
          <span className="flex items-center gap-2">
            {["Events", "Branding", "Activations", "Production"].map((t, i) => (
              <span key={t} className="flex items-center gap-2">
                {i > 0 && <span className="hex inline-block size-1.5" style={{ background: TONE[i % TONE.length] }} aria-hidden />}
                {t}
              </span>
            ))}
          </span>
        </div>
      </div>
    </footer>
  );
}
