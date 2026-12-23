import Image from "next/image";
import { Crumb } from "@/components/site/Crumb";
import { Banner, BannerLead, HeroTitle, type Tone, Rise } from "@/components/site/Banner";

const HEXES = [
  { c: "#fec951", s: 30, x: "-5%", y: "10%", d: "0s" },
  { c: "#ffffff", s: 18, x: "93%", y: "-6%", d: "-2s" },
  { c: "#3fbfae", s: 22, x: "96%", y: "76%", d: "-4s" },
  { c: "#f58342", s: 16, x: "48%", y: "-7%", d: "-3s" },
];

/** Inner-page banner (Work, Events, Clientele): a full-colour field, a two-line title, a lead and a framed photo. */
export function PageHead({ crumb, eyebrow, title, lead, image, tone = "navy", children }: { crumb: string; eyebrow?: string; title: string; lead?: string; image?: string; tone?: Tone; children?: React.ReactNode }) {
  return (
    <Banner tone={tone} label={crumb}>
      <div className={`wrap grid items-center gap-10 ${image ? "lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-16" : ""}`}>
        <div>
          <Crumb label={crumb} />
          {eyebrow && <p className="eyebrow mt-7">{eyebrow}</p>}
          <HeroTitle text={title} tone={tone} className="mt-4" />
          {lead && <BannerLead>{lead}</BannerLead>}
          {children}
        </div>
        {image && (
          <Rise delay={0.2} y={24} className="relative hidden lg:block">
            {HEXES.map((h, i) => (
              <span key={i} aria-hidden className="hex absolute z-10 animate-[float_7s_ease-in-out_infinite]" style={{ background: h.c, width: h.s, height: h.s * 1.12, left: h.x, top: h.y, animationDelay: h.d }} />
            ))}
            <div className="relative aspect-[16/10] rotate-[1.5deg] overflow-hidden rounded-[24px] shadow-[0_30px_60px_-28px_rgba(0,0,0,.55)] ring-4 ring-white/90">
              <Image src={image} alt="" fill sizes="440px" className="object-cover" priority />
            </div>
          </Rise>
        )}
      </div>
    </Banner>
  );
}
