import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  Clock,
  Mail,
  MapPin,
  Megaphone,
  MessageCircle,
  Palette,
  Phone,
  Smartphone,
  Store,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { currentYear, getServices, getSettings } from "@/lib/data/public";
import { cn, telHref, waHref } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { BackToTop, FooterMark } from "@/components/site/FooterMark";

const TONE = ["#fec951", "#3fbfae", "#f58342", "#ef4a40", "#33a6a2", "#5b9bd5"];

const EXPLORE = [["/about", "About"], ["/services", "Services"], ["/portfolio", "Portfolio"], ["/contact", "Contact"]];

const HEAD = "text-[16px] font-bold leading-6 text-coral";

/** An icon for each service; anything new falls back to a sparkle. */
const SERVICE_ICON: Record<string, LucideIcon> = {
  "event-planning": CalendarDays,
  "brand-activation": Megaphone,
  exhibitions: Store,
  "digital-marketing": Smartphone,
  branding: Palette,
};

export async function Footer() {
  const [s, services, year] = await Promise.all([getSettings(), getServices(), currentYear()]);
  if (!s) return null;
  const explore = EXPLORE.filter(([h]) => s.showPortfolio || h !== "/portfolio");
  const offices = [{ name: "Head office", address: s.address, map: s.mapsUrl }, ...(s.branchAddress ? [{ name: "Branch office", address: s.branchAddress, map: s.branchMapsUrl }] : [])];
  const reach = [
    { icon: Phone, label: "Call us", text: s.phone, href: telHref(s.phone) },
    { icon: MessageCircle, label: "WhatsApp", text: "Chat with the team", href: waHref(s.whatsapp), out: true },
    ...(s.email ? [{ icon: Mail, label: "Email", text: s.email, href: `mailto:${s.email}` }] : []),
  ];
  return (
    <footer className="relative isolate overflow-hidden bg-[linear-gradient(180deg,rgb(var(--g-062a26))_0%,rgb(var(--g-04191a))_45%,rgb(var(--g-020d0d))_100%)] light:bg-[linear-gradient(180deg,rgb(var(--g-e2f6ee))_0%,rgb(var(--g-f7fbf2))_45%,rgb(var(--g-dff6b9))_100%)] text-white/90">
      <div className="pattern-hex pointer-events-none absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(70%_60%_at_85%_35%,#000,transparent)]" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[520px] bg-[radial-gradient(60%_100%_at_50%_100%,rgb(var(--g-a6ec3b)/.2),transparent)]" aria-hidden />
      <div className="logo-bar h-1.5" aria-hidden />

      {/* The three ways to reach the team */}
      <ul className="wrap grid gap-4 pt-12 md:grid-cols-2 xl:grid-cols-[1fr_1fr_1.55fr]">
        {reach.map((r, i) => (
          <li key={r.label} className={cn("min-w-0", i === 2 && "md:col-span-2 xl:col-span-1")}>
            <a href={r.href} {...("out" in r ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={cn("cube-cut group flex min-h-[88px] items-center gap-2.5 px-4 py-4 sm:min-h-[104px] sm:gap-4 sm:px-6 xl:gap-3 xl:px-5 2xl:gap-4 2xl:px-6 transition-colors duration-500 [--cut:36px]", i === 0 ? "bg-coral text-on-accent hover:bg-snow hover:text-ink" : "bg-[rgb(var(--g-0d3833))] text-white light:bg-[rgb(var(--g-c3ebdf))] hover:bg-coral hover:text-on-accent")}>
              <span className={cn("hex grid h-[52px] w-[45px] shrink-0 sm:h-[68px] sm:w-[59px] place-items-center transition-transform duration-700 group-hover:rotate-[60deg]", i === 0 ? "bg-ink text-coral" : "text-ink")} style={i ? { background: TONE[i] } : undefined}><r.icon className="size-6 transition-transform duration-700 group-hover:-rotate-[60deg]" aria-hidden /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold opacity-80">{r.label}</span>
                <span className={cn("block font-display font-extrabold whitespace-nowrap leading-tight", r.text.includes("@") ? "text-[clamp(11px,3.25vw,20px)] xl:text-[clamp(15px,1.2vw,20px)]" : "text-[clamp(17px,1.35vw,22px)]")}>{r.text}</span>
              </span>
              <ArrowUpRight className="size-6 shrink-0 max-sm:hidden transition-transform duration-500 group-hover:rotate-45" aria-hidden />
            </a>
          </li>
        ))}
      </ul>

      {/* Four columns that start on one line: brand, offices, pages, services */}
      <div className="wrap grid gap-x-10 gap-y-10 pb-10 pt-12 sm:grid-cols-2 xl:grid-cols-[1.05fr_1.1fr_auto_auto] xl:gap-x-14">
        <div>
          <Logo title={s.companyName} className="h-12" />
          <p className="mt-4 max-w-[34ch] text-[16px] leading-relaxed">{s.footerText}</p>
          {s.socialLinks.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2">
              {s.socialLinks.map((l) => (
                <li key={l.id}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold text-white ring-1 ring-coral/70 transition-colors hover:bg-coral hover:text-on-accent">
                    {l.platform} <ArrowUpRight className="size-3.5" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h2 className={HEAD}>Visit us</h2>
          <ul className="mt-4 grid gap-4 text-[16px] leading-relaxed">
            {offices.map((o, i) => (
              <li key={o.name} className="flex items-start gap-3">
                <MapPin className="ic mt-1 size-[18px] shrink-0" style={{ ["--tone" as string]: TONE[i % TONE.length] }} aria-hidden />
                <address className="max-w-[36ch] not-italic">
                  <span className="block font-bold text-white">{o.name}</span>
                  {o.map ? <a href={o.map} target="_blank" rel="noopener noreferrer" className="hover:text-coral hover:underline">{o.address}</a> : o.address}
                </address>
              </li>
            ))}
            {s.hours && <li className="flex items-start gap-3"><Clock className="ic mt-1 size-[18px] shrink-0" style={{ ["--tone" as string]: TONE[2] }} aria-hidden />{s.hours}</li>}
          </ul>
        </div>

        <nav aria-label="Footer">
          <h2 className={HEAD}>Explore</h2>
          <ul className="mt-2.5 max-sm:flex max-sm:flex-wrap max-sm:gap-x-7">
            {explore.map(([h, l], i) => (
              <li key={h}>
                <Link href={h} className="group flex min-h-11 items-center font-display text-[20px] font-extrabold leading-none text-white transition-colors hover:text-coral">
                  <span className="hex h-4 w-0 shrink-0 transition-all duration-500 group-hover:mr-2.5 group-hover:w-3.5 group-focus-visible:mr-2.5 group-focus-visible:w-3.5" style={{ background: TONE[i % TONE.length] }} aria-hidden />
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Services as cells of the logo's honeycomb, three to a row */}
        <div className="pb-6">
          <h2 className={HEAD}>Services</h2>
          {/* A grid of half cells: every second row starts half a cell in, and rows tuck into each other */}
          <ul className="mt-4 grid w-max auto-cols-[calc(var(--h)*0.5+3px)] gap-y-1 [--h:min(25vw,104px)] xl:[--h:clamp(82px,6.7vw,104px)]">
            {services.map((sv, i) => {
              const Icon = SERVICE_ICON[sv.slug] ?? Sparkles;
              const row = Math.floor(i / 3);
              return (
                <li key={sv.id} className="h-[calc(var(--h)*0.866+2px)]" style={{ gridColumn: `${(i % 3) * 2 + 1 + (row % 2)} / span 2` }}>
                  <Link href={`/services#${sv.slug}`} className="hex group grid h-[calc(var(--h)*1.1547)] w-[var(--h)] place-items-center bg-white/20 transition-[background-color,scale] duration-500 hover:scale-105 hover:bg-coral focus-visible:bg-coral">
                    <span className="hex grid h-[calc(var(--h)*1.1547-4px)] w-[calc(var(--h)-3.5px)] content-center justify-items-center gap-1.5 bg-[rgb(var(--g-082622))] light:bg-snow px-1 text-center transition-colors duration-500 group-hover:bg-coral group-hover:text-on-accent">
                      <Icon className="size-6 transition-colors duration-500 light:[filter:saturate(1.4)_brightness(.72)] group-hover:!text-on-accent" style={{ color: TONE[i % TONE.length] }} strokeWidth={1.8} aria-hidden />
                      <span className="text-[13px] font-bold leading-tight text-white transition-colors duration-500 group-hover:text-on-accent xl:text-[14px]">{sv.title}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="wrap">
        <div className="grid items-center justify-items-center gap-5 border-t border-line py-6 text-[15px] text-white/85 md:grid-cols-[1fr_auto_1fr]">
          <span className="text-center md:justify-self-start md:text-left">© {year} {s.companyName}. {s.tagline}</span>
          <FooterMark />
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
