import { Magnetic } from "@/components/motion/Magnetic";
import { ButtonLink } from "@/components/ui/Button";
import { Crumb } from "@/components/site/Crumb";
import { BigTitle } from "@/components/site/BigTitle";
import { PhotoWall } from "@/components/site/PhotoWall";
import { Rise } from "@/components/site/Banner";
import { cn } from "@/lib/utils";

type Props = { heading: string; intro: string; stats: { value: string; label: string }[]; photos: string[] };

/** About banner: the story on the left, real client work rolling past on the right. The colour bar feeds the strands that run down the page. */
export function AboutHero({ heading, intro, stats, photos }: Props) {
  return (
    <section aria-label="About" className="relative isolate overflow-hidden bg-[linear-gradient(120deg,rgb(var(--g-020d0d))_20%,rgb(var(--g-0a3b35)))] light:bg-[radial-gradient(700px_500px_at_0%_100%,rgb(var(--g-d8f7a6)),transparent),linear-gradient(120deg,rgb(var(--g-f7fbf2))_25%,rgb(var(--g-bfeedd)))] text-white lg:min-h-[max(640px,92svh)]">
      <div className="wrap relative z-10 pt-28 md:pt-36 lg:flex lg:min-h-[max(640px,92svh)] lg:items-center lg:pb-16 lg:pt-28">
        <div className="lg:w-[48%]">
          <Crumb label="About" />
          <p className="eyebrow mt-6">About Brandbox</p>
          <BigTitle text={heading} className="mt-4 text-[clamp(26px,9.1vw,70px)] lg:text-[clamp(34px,3.8vw,62px)]" />
          <Rise delay={0.6}><p className="mt-5 max-w-[40ch] border-l-[3px] border-coral pl-5 text-[clamp(18px,1.45vw,21px)] font-medium leading-relaxed text-white/90 lg:max-w-[min(40ch,34vw)]">{intro}</p></Rise>
          {stats.length > 0 && (
            <Rise delay={0.75} className="mt-7 grid w-max grid-cols-2 gap-2.5 sm:grid-cols-4 lg:max-xl:grid-cols-2">
              {stats.map((s, i) => (
                <div key={s.label} className={cn("hex grid h-[136px] w-[118px] place-items-center", i === 0 ? "bg-coral text-on-accent" : "bg-coral/60")}>
                  <div className={cn("hex grid h-[130px] w-[113px] content-center justify-items-center px-3 text-center", i === 0 ? "bg-coral" : "keep-dark bg-[rgb(var(--g-06201b))] text-white")}>
                    <span className={cn("font-display font-extrabold leading-none", /\d/.test(s.value) ? "text-[34px]" : "whitespace-nowrap text-[19px] leading-[34px]", i > 0 && "text-coral")}>{s.value}</span>
                    <span className="mt-1 text-[13px] font-semibold leading-tight">{s.label}</span>
                  </div>
                </div>
              ))}
            </Rise>
          )}
          <Rise delay={0.9} className="mt-7 flex flex-wrap gap-3">
            <Magnetic><ButtonLink href="/contact">Work with us</ButtonLink></Magnetic>
            <Magnetic><ButtonLink href="#story" variant="ghost">Read our story</ButtonLink></Magnetic>
          </Rise>
        </div>
      </div>
      <PhotoWall photos={photos} />
      <div className="logo-bar absolute inset-x-0 bottom-0 z-10 h-1.5" aria-hidden />
    </section>
  );
}
