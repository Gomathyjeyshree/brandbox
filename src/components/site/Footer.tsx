import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  Clock,
  MapPin,
  Megaphone,
  Palette,
  Smartphone,
  Store,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { currentYear, getServices, getSettings } from "@/lib/data/public";
import { Logo } from "@/components/ui/Logo";
import { SocialIcons } from "@/components/site/SocialIcons";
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

/** Four columns from tablets up; on phones a short, centred footer: logo, text, social icons, pages, addresses, copyright. */
export async function Footer() {
  const [s, services, year] = await Promise.all([getSettings(), getServices(), currentYear()]);
  if (!s) return null;
  const explore = EXPLORE.filter(([h]) => s.showPortfolio || h !== "/portfolio");
  const offices = [{ name: "Head office", address: s.address, map: s.mapsUrl }, ...(s.branchAddress ? [{ name: "Branch office", address: s.branchAddress, map: s.branchMapsUrl }] : [])];
  return (
    <footer className="relative isolate overflow-hidden bg-[linear-gradient(180deg,rgb(var(--g-062a26))_0%,rgb(var(--g-04191a))_45%,rgb(var(--g-020d0d))_100%)] light:bg-[linear-gradient(180deg,rgb(var(--g-e2f6ee))_0%,rgb(var(--g-f7fbf2))_45%,rgb(var(--g-dff6b9))_100%)] text-white/90">
      <div className="pattern-hex pointer-events-none absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(70%_60%_at_85%_35%,#000,transparent)]" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[520px] bg-[radial-gradient(60%_100%_at_50%_100%,rgb(var(--g-a6ec3b)/.2),transparent)]" aria-hidden />
      <div className="logo-bar h-1.5" aria-hidden />
      {/* The logo's navy lettering needs a light ground: a green stage light behind it, as at the start of the header */}
      <div className="footer-light pointer-events-none absolute inset-x-0 top-1.5 -z-10 h-[300px] light:hidden" aria-hidden />

      {/* Phones */}
      <div className="wrap flex flex-col items-center pb-7 pt-10 text-center md:hidden">
        <Logo title={s.companyName} className="h-13" />
        <p className="mt-14 max-w-[34ch] text-[17px] leading-relaxed light:mt-6">{s.footerText}</p>
        <SocialIcons links={s.socialLinks} />
        <nav aria-label="Footer" className="mt-7">
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-1">
            {explore.map(([h, l]) => (
              <li key={h} className={h === "/contact" ? "foot-contact" : undefined}>
                <Link href={h} className="inline-flex min-h-11 items-center gap-1.5 text-[18px] font-bold text-white hover:text-coral">{l} <ArrowUpRight className="size-[18px] text-coral" aria-hidden /></Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="foot-contact mt-6 grid gap-2.5 text-[15px] leading-relaxed">
          {offices.map((o) => (
            <li key={o.name}>
              <address className="not-italic"><span className="font-bold text-white">{o.name}:</span> {o.map ? <a href={o.map} target="_blank" rel="noopener noreferrer">{o.address}</a> : o.address}</address>
            </li>
          ))}
        </ul>
        <p className="mt-7 w-full border-t border-line px-16 pt-5 text-[15px] text-white/80">{s.companyName} © {year}. All rights reserved.</p>
      </div>

      {/* Four columns that start on one line: brand, offices, pages, services */}
      <div className="foot-cols wrap hidden md:grid gap-x-10 gap-y-10 pb-10 pt-12 md:grid-cols-2 xl:grid-cols-[1.05fr_1.1fr_auto_auto] xl:gap-x-14">
        <div>
          <Logo title={s.companyName} className="h-12" />
          <p className="mt-4 max-w-[34ch] text-[16px] leading-relaxed">{s.footerText}</p>
          <SocialIcons links={s.socialLinks} />
        </div>

        <div className="foot-contact">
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
              <li key={h} className={h === "/contact" ? "foot-contact" : undefined}>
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

      <div className="wrap max-md:hidden">
        <div className="grid items-center justify-items-center gap-5 border-t border-line py-6 text-[15px] text-white/85 md:grid-cols-[1fr_auto_1fr]">
          <span className="text-center md:justify-self-start md:text-left">© {year} {s.companyName}. {s.tagline}</span>
          <FooterMark />
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
