import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { currentYear, getSettings } from "@/lib/data/public";
import { Logo } from "@/components/ui/Logo";
import { SocialIcons } from "@/components/site/SocialIcons";

const LINKS = [["/about", "About"], ["/services", "Services"], ["/portfolio", "Portfolio"], ["/contact", "Contact"]];

/** A short, centred footer: logo, one line about the company, social icons, pages, addresses and copyright. */
export async function Footer() {
  const [s, year] = await Promise.all([getSettings(), currentYear()]);
  if (!s) return null;
  const links = LINKS.filter(([h]) => s.showPortfolio || h !== "/portfolio");
  const offices = [{ name: "Head office", address: s.address, map: s.mapsUrl }, ...(s.branchAddress ? [{ name: "Branch office", address: s.branchAddress, map: s.branchMapsUrl }] : [])];
  return (
    <footer className="relative isolate overflow-hidden bg-[#0e110a] text-white/90 light:bg-[linear-gradient(180deg,rgb(var(--g-f7fbf2)),rgb(var(--g-dff6b9)))]">
      <div className="logo-bar h-1.5" aria-hidden />
      {/* The logo's navy lettering needs a light ground: a stage light from above, like the bright end of the header */}
      <div className="footer-light pointer-events-none absolute inset-x-0 top-1.5 -z-10 h-[260px] light:hidden" aria-hidden />

      <div className="wrap flex flex-col items-center pb-8 pt-11 text-center">
        <Link href="/" aria-label={`${s.companyName}: home`}><Logo title={s.companyName} className="h-14 md:h-16" /></Link>
        <p className="mt-24 max-w-[46ch] text-[clamp(17px,1.35vw,20px)] leading-relaxed light:mt-7">{s.footerText}</p>
        <SocialIcons links={s.socialLinks} />

        <nav aria-label="Footer" className="mt-9">
          <ul className="flex flex-wrap justify-center gap-x-9 gap-y-1">
            {links.map(([h, l]) => (
              <li key={h}>
                <Link href={h} className="group inline-flex min-h-11 items-center gap-1.5 text-[18px] font-bold text-white transition-colors hover:text-coral">
                  {l} <ArrowUpRight className="size-[18px] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <ul className="foot-contact mt-7 grid gap-2 text-[15px] leading-relaxed text-white/80">
          {offices.map((o) => (
            <li key={o.name}>
              <address className="not-italic">
                <span className="font-bold text-white">{o.name}:</span> {o.map ? <a href={o.map} target="_blank" rel="noopener noreferrer" className="hover:text-coral hover:underline">{o.address}</a> : o.address}
              </address>
            </li>
          ))}
        </ul>

        <p className="mt-8 w-full border-t border-line px-14 pt-6 text-[15px] text-white/75">{s.companyName} © {year}. All rights reserved.</p>
      </div>
    </footer>
  );
}
