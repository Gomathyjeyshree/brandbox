import Image from "next/image";
import { Magnetic } from "@/components/motion/Magnetic";
import { ButtonLink } from "@/components/ui/Button";
import { Crumb } from "@/components/site/Crumb";
import { Banner, HeroTitle, Rise } from "@/components/site/Banner";

type Props = { heading: string; intro: string; images: [string, string, string]; stats: { value: string; label: string }[] };

function Shot({ src, className, delay, sizes }: { src: string; className: string; delay: number; sizes: string }) {
  return (
    <Rise delay={delay} y={34} className={`absolute ${className}`}>
      <div className="relative size-full overflow-hidden rounded-[26px] shadow-[0_30px_60px_-30px_rgba(9,70,111,.55)] ring-4 ring-white">
        <Image src={src} alt="" fill sizes={sizes} priority className="object-cover" />
      </div>
    </Rise>
  );
}

/** About hero: the founding story's headline and quote, beside a layered photo collage with the key numbers. */
export function AboutHero({ heading, intro, images, stats }: Props) {
  return (
    <Banner tone="teal" label="About">
      <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-14">
        <div>
          <Crumb label="About" />
          <p className="eyebrow mt-7">About Brandbox</p>
          <HeroTitle text={heading} tone="teal" className="mt-4" />
          <Rise delay={0.45} y={18}>
            <blockquote className="relative mt-8 max-w-[46ch] rounded-[22px] bg-white p-6 pl-16 text-[clamp(18px,1.4vw,20px)] font-medium leading-relaxed text-ink shadow-soft ring-1 ring-line">
              <span className="absolute left-5 top-3 font-display text-[64px] font-bold leading-none text-sun" aria-hidden>“</span>
              {intro.replace(/^[“"]|[”"]$/g, "")}
            </blockquote>
          </Rise>
          <Rise delay={0.55} y={18} className="mt-8 flex flex-wrap gap-3">
            <Magnetic><ButtonLink href="/contact">Work with us</ButtonLink></Magnetic>
            <Magnetic><ButtonLink href="#story" variant="ghost">Read our story</ButtonLink></Magnetic>
          </Rise>
        </div>

        <div className="relative h-[420px] sm:h-[540px]">
          <Shot src={images[0]} className="left-0 top-0 h-[70%] w-[58%]" delay={0.15} sizes="(min-width:1024px) 30vw, 60vw" />
          <Shot src={images[1]} className="right-0 top-[7%] h-[46%] w-[38%]" delay={0.3} sizes="(min-width:1024px) 20vw, 40vw" />
          <Shot src={images[2]} className="bottom-0 right-[5%] h-[42%] w-[52%]" delay={0.45} sizes="(min-width:1024px) 26vw, 55vw" />
          {stats[0] && (
            <Rise delay={0.65} y={20} className="absolute bottom-[3%] left-[2%] z-10">
              <div className="rounded-[20px] bg-white px-5 py-4 shadow-soft ring-1 ring-line">
                <span className="block font-display text-[40px] font-bold leading-none text-coral">{stats[0].value}</span>
                <span className="mt-1.5 block text-[15px] font-semibold text-mute">{stats[0].label}</span>
              </div>
            </Rise>
          )}
          {stats[1] && (
            <Rise delay={0.75} y={20} className="absolute right-[48%] top-[56%] z-10 hidden sm:block">
              <div className="rounded-[20px] bg-navy px-5 py-4 text-white shadow-soft">
                <span className="block font-display text-[34px] font-bold leading-none text-sun">{stats[1].value}</span>
                <span className="mt-1.5 block text-[15px] font-semibold text-white/90">{stats[1].label}</span>
              </div>
            </Rise>
          )}
          <span className="hex absolute -left-3 top-[66%] z-10 size-7 animate-[float_7s_ease-in-out_infinite] bg-sun" aria-hidden />
          <span className="hex absolute right-[40%] top-0 z-10 size-5 animate-[float_8s_ease-in-out_infinite] bg-red [animation-delay:-2s]" aria-hidden />
          <span className="hex absolute -right-2 bottom-[40%] z-10 size-9 animate-[float_9s_ease-in-out_infinite] bg-sun [animation-delay:-4s]" aria-hidden />
        </div>
      </div>
    </Banner>
  );
}
