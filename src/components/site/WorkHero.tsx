import { ButtonLink } from "@/components/ui/Button";
import { BigTitle } from "@/components/site/BigTitle";
import { PhotoWall } from "@/components/site/PhotoWall";
import { Rise } from "@/components/site/Banner";
import { Crumb } from "@/components/site/Crumb";
import { CATEGORIES, CATEGORY_COLOR, cn } from "@/lib/utils";

type Props = { title: string; lead: string; photos: string[]; stats: { value: number; label: string }[] };

/** Portfolio banner: the real project photos roll past on a leaning wall, in three lanes that run against each other. */
export function WorkHero({ title, lead, photos, stats }: Props) {
  return (
    <section aria-label="Portfolio" className="relative isolate overflow-hidden bg-[linear-gradient(120deg,rgb(var(--g-020d0d))_20%,rgb(var(--g-0a3b35)))] light:bg-[radial-gradient(700px_500px_at_0%_100%,rgb(var(--g-d8f7a6)),transparent),linear-gradient(120deg,rgb(var(--g-f7fbf2))_25%,rgb(var(--g-bfeedd)))] text-white lg:min-h-[max(700px,100svh)]">
      <div className="wrap relative z-10 pt-28 md:pt-36 lg:flex lg:min-h-[max(700px,100svh)] lg:items-center lg:pb-20 lg:pt-28">
        <div className="lg:w-[46%]">
          <Crumb label="Portfolio" />
          <p className="eyebrow mt-8">Selected work</p>
          <BigTitle text={title} className="mt-4 lg:text-[clamp(38px,4.2vw,64px)]" />
          <Rise delay={0.6}><p className="mt-7 max-w-[40ch] border-l-[3px] border-coral pl-5 text-[clamp(18px,1.45vw,21px)] font-medium leading-relaxed text-white/90">{lead}</p></Rise>
          {stats[0]?.value > 0 && (
            <Rise delay={0.75} className="mt-8 flex gap-2.5">
              {stats.map((s, i) => (
                <div key={s.label} className={cn("hex grid h-[128px] w-[111px] place-items-center", i === 0 ? "bg-coral text-on-accent" : "bg-coral/60")}>
                  <div className={cn("hex grid h-[122px] w-[106px] content-center justify-items-center", i === 0 ? "bg-coral" : "keep-dark bg-[rgb(var(--g-06201b))] text-white")}>
                    <span className={cn("font-display text-[36px] font-extrabold leading-none", i > 0 && "text-coral")}>{s.value}</span>
                    <span className="mt-1 text-[14px] font-semibold">{s.label}</span>
                  </div>
                </div>
              ))}
            </Rise>
          )}
          <Rise delay={0.9} className="mt-8"><ButtonLink href="#projects">See the projects</ButtonLink></Rise>
        </div>
      </div>

      <PhotoWall photos={photos} />

      {/* One colour per category; the page's lines start here */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex h-1.5" aria-hidden>{CATEGORIES.map((c) => <span key={c.value} className="flex-1" style={{ background: CATEGORY_COLOR[c.value] }} />)}</div>
    </section>
  );
}
