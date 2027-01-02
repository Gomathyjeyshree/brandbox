import { currentYear, getSettings } from "@/lib/data/public";
import { SocialIcons } from "@/components/site/SocialIcons";
import { BackToTop } from "@/components/site/BackToTop";

/** Kept minimal on purpose: one line and the social icons. Pages and addresses live in the header and on /contact. */
export async function Footer() {
  const [s, year] = await Promise.all([getSettings(), currentYear()]);
  if (!s) return null;
  return (
    <footer className="relative isolate overflow-hidden bg-[linear-gradient(180deg,rgb(var(--g-062a26))_0%,rgb(var(--g-04191a))_45%,rgb(var(--g-020d0d))_100%)] light:bg-[linear-gradient(180deg,rgb(var(--g-e2f6ee))_0%,rgb(var(--g-f7fbf2))_45%,rgb(var(--g-dff6b9))_100%)] text-white/90">
      <div className="pattern-hex pointer-events-none absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(45%_80%_at_50%_30%,#000,transparent)]" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[300px] bg-[radial-gradient(50%_100%_at_50%_100%,rgb(var(--g-a6ec3b)/.22),transparent)]" aria-hidden />
      <div className="logo-bar h-1" aria-hidden />

      <div className="wrap flex flex-col items-center pt-10 text-center">
        <p className="max-w-[34ch] text-balance font-display text-[21px] font-bold leading-snug text-white md:text-[26px]">{s.footerText}</p>
        <SocialIcons links={s.socialLinks} />
      </div>

      <div className="wrap mt-8 flex items-center justify-between gap-5 pb-6 text-[14px] text-white/85 max-md:pr-[88px]">
        <span className="text-balance">© {year} {s.companyName}. {s.tagline}</span>
        <BackToTop />
      </div>
    </footer>
  );
}
