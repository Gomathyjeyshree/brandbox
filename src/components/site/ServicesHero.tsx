import Image from "next/image";
import { ArrowDownRight } from "lucide-react";
import { Magnetic } from "@/components/motion/Magnetic";
import { ButtonLink } from "@/components/ui/Button";
import { Crumb } from "@/components/site/Crumb";
import { Banner, BannerLead, HeroTitle, Rise } from "@/components/site/Banner";

const TONE = ["#fec951", "#3fbfae", "#f58342", "#ef4a40", "#33a6a2", "#245d8b"];
const SPAN = ["col-span-6 row-span-2 sm:col-span-3", "col-span-3", "col-span-3", "col-span-3", "col-span-3", "col-span-3"];

type S = { id: string; slug: string; title: string; imageUrl: string };

/** Services hero: the promise on the left, every service as a photo tile (a jump link) in a bento on the right. */
export function ServicesHero({ services }: { services: S[] }) {
  return (
    <Banner tone="navy" label="Services">
      <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <Crumb label="Services" />
          <p className="eyebrow mt-7">What we do</p>
          <HeroTitle text="Creative ideas. *Production discipline.*" tone="navy" className="mt-4" />
          <BannerLead>We shape, build and run every part of the experience—so your audience only sees the magic.</BannerLead>
          <Rise delay={0.5} y={18} className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic><ButtonLink href="/contact">Tell us your brief</ButtonLink></Magnetic>
            <Magnetic><ButtonLink href="/portfolio" variant="ghost">See our portfolio</ButtonLink></Magnetic>
          </Rise>
          <Rise delay={0.6} y={12} className="mt-9 flex items-center gap-3">
            <span className="flex -space-x-1.5" aria-hidden>
              {services.slice(0, 6).map((s, i) => <span key={s.id} className="hex size-5 ring-2 ring-navy" style={{ background: TONE[i % TONE.length] }} />)}
            </span>
            <span className="text-[17px] font-semibold text-white/90">{services.length} services · one team, end to end</span>
          </Rise>
        </div>

        <div className="grid auto-rows-[120px] grid-cols-6 gap-3 sm:auto-rows-[150px] md:gap-4">
          {services.slice(0, 6).map((s, i) => (
            <Rise key={s.id} delay={0.15 + i * 0.08} y={30} className={`${services.length === 4 ? "col-span-3 row-span-2" : SPAN[i]} h-full`}>
              <a href={`#${s.slug}`} className="group relative block h-full overflow-hidden rounded-[22px] shadow-soft">
                <Image src={s.imageUrl} alt="" fill sizes={i === 0 ? "(min-width:1024px) 30vw, 100vw" : "(min-width:1024px) 30vw, 50vw"} priority={i < 2} className="object-cover transition-transform duration-700 group-hover:scale-110" />
                <span className="absolute inset-0 bg-gradient-to-t from-navy-deep/85 via-navy-deep/15 to-transparent" />
                <span className="absolute inset-x-0 top-0 h-1" style={{ background: TONE[i % TONE.length] }} />
                <span className="hex absolute left-3 top-3.5 grid size-8 place-items-center text-[12.5px] font-extrabold text-ink" style={{ background: TONE[i % TONE.length] }}>0{i + 1}</span>
                <span className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2 text-white md:inset-x-4 md:bottom-4">
                  <span className={`font-display font-bold leading-tight ${i === 0 ? "text-[clamp(20px,2vw,28px)]" : "text-[clamp(14px,1.2vw,17px)]"}`}>{s.title}</span>
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/15 backdrop-blur transition-colors group-hover:bg-coral group-hover:text-ink"><ArrowDownRight className="size-4" aria-hidden /></span>
                </span>
              </a>
            </Rise>
          ))}
        </div>
      </div>
    </Banner>
  );
}
