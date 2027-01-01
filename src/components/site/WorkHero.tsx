import { ButtonLink } from "@/components/ui/Button";
import { BigTitle } from "@/components/site/BigTitle";
import { LedWall } from "@/components/site/LedWall";
import { Rise } from "@/components/site/Banner";
import { Crumb } from "@/components/site/Crumb";
import { CATEGORIES, CATEGORY_COLOR } from "@/lib/utils";

type Props = { title: string; lead: string; photos: string[]; stats: { value: number; label: string }[] };

const TONE = ["#fec951", "#3fbfae", "#f58342"];

/** Portfolio banner: the headline over a curved LED wall of real project photos that turns slowly, like the screen at a show. */
export function WorkHero({ title, lead, photos, stats }: Props) {
  return (
    <section aria-label="Portfolio" className="relative isolate flex min-h-[max(640px,100svh)] flex-col overflow-hidden bg-[radial-gradient(70%_60%_at_50%_62%,rgb(var(--g-0a3b35)),transparent),linear-gradient(180deg,rgb(var(--g-020d0d)),rgb(var(--g-041514)))] light:bg-[radial-gradient(70%_60%_at_50%_62%,rgb(var(--g-d8f7a6)),transparent),linear-gradient(180deg,rgb(var(--g-f7fbf2)),rgb(var(--g-e2f6ee)))] text-white">
      <div className="wrap relative z-10 flex flex-col items-center pt-24 text-center md:pt-28">
        <Crumb label="Portfolio" />
        <BigTitle text={title} className="mt-5 text-[clamp(32px,9vw,60px)] lg:text-[clamp(40px,4.2vw,76px)] lg:[&>span+span]:ml-[0.24em] lg:[&>span]:inline-block" />
        <Rise delay={0.5}><p className="mt-3 max-w-[90ch] text-[clamp(17px,1.3vw,20px)] font-medium leading-relaxed text-white/90">{lead}</p></Rise>
      </div>

      <div className="relative mt-4 min-h-[300px] flex-1"><LedWall photos={photos} /></div>

      <Rise delay={0.8} className="wrap relative z-10 flex flex-wrap items-center justify-center gap-x-9 gap-y-4 pb-9 pt-3 lg:justify-between">
        {stats[0]?.value > 0 && (
          <ul className="flex flex-wrap justify-center gap-x-7 gap-y-2 md:gap-x-10">
            {stats.map((s, i) => (
              <li key={s.label} className="flex items-center gap-2.5">
                <span className="hex h-5 w-[17px]" style={{ background: TONE[i % TONE.length] }} aria-hidden />
                <span className="font-display text-[clamp(26px,2.4vw,38px)] font-extrabold leading-none">{s.value}</span>
                <span className="text-[16px] font-semibold text-white/85">{s.label}</span>
              </li>
            ))}
          </ul>
        )}
        <span className="lg:mr-16 min-[1800px]:mr-0"><ButtonLink href="#projects">See the projects</ButtonLink></span>
      </Rise>

      {/* One colour per category; the page's lines start here */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex h-1.5" aria-hidden>{CATEGORIES.map((c) => <span key={c.value} className="flex-1" style={{ background: CATEGORY_COLOR[c.value] }} />)}</div>
    </section>
  );
}
