import Image from "next/image";
import { SectionHead } from "@/components/site/SectionHead";
import { Reveal } from "@/components/motion/Reveal";
import type { Touchpoint } from "@/components/site/BrandShowcase";

const TONE = ["#fec951", "#3fbfae", "#f58342", "#ef4a40", "#33a6a2", "#245d8b"];
const SPAN = ["md:col-span-4 md:row-span-2", "md:col-span-2", "md:col-span-2", "md:col-span-3", "md:col-span-3", "md:col-span-2", "md:col-span-2", "md:col-span-2"];

/** Brand touchpoints as a photo bento (Services page). */
export function BrandTouchpoints({ eyebrow, heading, text, items }: { eyebrow?: string; heading: string; text?: string; items: Touchpoint[] }) {
  if (!items.length) return null;
  return (
    <section className="section-y relative isolate overflow-hidden bg-[linear-gradient(160deg,#0a3d62_0%,#062f4b_55%,#041d30_100%)]" aria-label={eyebrow || "Branding"}>
      <div className="pointer-events-none absolute -right-32 -top-32 -z-10 size-[480px] rounded-full bg-teal/25 blur-[120px]" aria-hidden />
      <div className="pointer-events-none absolute -bottom-40 -left-24 -z-10 size-[420px] rounded-full bg-coral/20 blur-[120px]" aria-hidden />
      <div className="logo-bar absolute inset-x-0 top-0 h-1" aria-hidden />
      <div className="wrap">
        <SectionHead eyebrow={eyebrow} title={heading} text={text} light />
        <div className="mt-12 grid auto-rows-[240px] gap-4 md:mt-14 md:grid-cols-6 md:auto-rows-[230px]">
          {items.map((it, i) => (
            <Reveal key={i} delay={(i % 3) * 0.08} y={30} className={`${SPAN[i % SPAN.length]} h-full`}>
              <article className="group relative h-full overflow-hidden rounded-[24px] bg-navy-deep text-white shadow-soft">
                {it.image && <Image src={it.image} alt="" fill sizes={i === 0 ? "(min-width:768px) 66vw, 100vw" : "(min-width:768px) 33vw, 100vw"} className="object-cover opacity-90 transition-transform duration-700 group-hover:scale-105" />}
                <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-navy-deep/25 to-transparent" />
                <span className="absolute inset-x-0 top-0 h-1" style={{ background: TONE[i % TONE.length] }} />
                <span className="hex absolute left-5 top-5 grid size-9 place-items-center text-[12.5px] font-extrabold text-ink transition-transform duration-500 group-hover:rotate-[60deg]" style={{ background: TONE[i % TONE.length] }}>0{i + 1}</span>
                <div className="absolute inset-x-5 bottom-5 md:inset-x-6 md:bottom-6">
                  <h3 className={`font-display font-bold leading-tight ${i === 0 ? "text-[clamp(24px,2.6vw,36px)]" : "text-[20px]"}`}>{it.title}</h3>
                  {it.text && <p className={`mt-2 max-w-[48ch] text-[17px] leading-relaxed text-white/90 ${i === 0 ? "" : "line-clamp-2"}`}>{it.text}</p>}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
