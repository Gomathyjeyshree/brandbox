import { ArrowUpRight, Building2, Globe, HeartHandshake, MonitorPlay, Sparkles, Store, Trophy, Users, Wine, type LucideIcon } from "lucide-react";
import { SectionHead } from "@/components/site/SectionHead";
import { Reveal } from "@/components/motion/Reveal";

const TONE = ["#fec951", "#3fbfae", "#f58342", "#ef4a40", "#33a6a2", "#5b9bd5"];

/** An icon chosen from the words in the name, so formats added in the admin get one too. */
const ICONS: [RegExp, LucideIcon][] = [
  [/csr|sport/i, HeartHandshake], [/award|gala|dinner/i, Wine], [/exhib|trade|stall/i, Store], [/hybrid|virtual|online/i, MonitorPlay],
  [/mice|travel|trip/i, Globe], [/social|family|wedding/i, Users], [/brand|experience/i, Sparkles], [/corporate|conference/i, Building2],
];
const iconFor = (name: string) => ICONS.find(([re]) => re.test(name))?.[1] ?? Trophy;

/** Everything the team organises, as a menu: choosing a format opens the enquiry popup with it filled in. */
export function EventFormats({ heading, core, formats }: { heading: string; core: string[]; formats: string[] }) {
  if (!core.length && !formats.length) return null;
  return (
    <section className="section-y tint-sky relative isolate overflow-hidden" aria-label="Event formats">
      <div className="wrap">
        <SectionHead eyebrow="What we organise" title={heading || "Find the right *event format.*"} text="Pick the one closest to your plan and tell us about it. We’ll shape the rest with you." />

        {core.length > 0 && (
          <Reveal className="mt-10">
            <h3 className="text-[17px] font-bold text-coral">Core capabilities</h3>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {core.map((name, i) => {
                const Icon = iconFor(name);
                return (
                  <li key={name}>
                    <a href="/contact" data-enquire={name} className="cube-cut group flex h-full min-h-[92px] items-center gap-4 bg-card px-5 py-4 text-heading transition-colors duration-500 [--cut:26px] hover:bg-coral hover:text-on-accent focus-visible:bg-coral focus-visible:text-on-accent">
                      <span className="hex grid h-[54px] w-[47px] shrink-0 place-items-center text-ink transition-transform duration-700 group-hover:rotate-[60deg]" style={{ background: TONE[i % TONE.length] }}>
                        <Icon className="size-5 transition-transform duration-700 group-hover:-rotate-[60deg]" aria-hidden />
                      </span>
                      <span className="flex-1 text-[18px] font-bold leading-snug">{name}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        )}

        {formats.length > 0 && (
          <Reveal className="mt-9" delay={0.1}>
            <h3 className="text-[17px] font-bold text-coral">Specialist event formats</h3>
            <ul className="mt-4 flex flex-wrap gap-2.5">
              {formats.map((name) => (
                <li key={name}>
                  <a href="/contact" data-enquire={name} className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-card px-5 text-[17px] font-semibold text-heading ring-1 ring-coral/50 transition-colors duration-300 hover:bg-coral hover:text-on-accent">
                    {name} <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:rotate-45" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </div>
    </section>
  );
}
