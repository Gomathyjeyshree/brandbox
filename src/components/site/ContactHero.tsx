import Image from "next/image";
import { ArrowDown, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Crumb } from "@/components/site/Crumb";
import { Banner, BannerLead, HeroTitle, Rise } from "@/components/site/Banner";
import { CTA_TEXT, telHref, waHref } from "@/lib/utils";

type Props = { phone: string; whatsapp: string; email: string | null; hours: string | null; offices: { name: string; address: string; map: string | null }[] };

/** Contact hero: three one-tap ways to reach the team, beside a photo with opening hours and the office addresses. */
export function ContactHero({ phone, whatsapp, email, hours, offices }: Props) {
  const actions = [
    { icon: Phone, label: "Call us", value: phone, href: telHref(phone), tone: "bg-[#fec951] text-ink" },
    { icon: MessageCircle, label: "WhatsApp", value: "Chat with the team", href: waHref(whatsapp, "Hi Brandbox, I'd like to plan an event."), tone: "bg-aqua text-ink" },
    ...(email ? [{ icon: Mail, label: "Email", value: email, href: `mailto:${email}`, tone: "bg-[#f58342] text-ink" }] : []),
  ];

  return (
    <Banner tone="coral" label="Contact">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
        <div>
          <Crumb label="Contact" />
          <p className="eyebrow mt-7">{CTA_TEXT}</p>
          <HeroTitle text="Let’s build the moment *people talk about.*" tone="coral" className="mt-4" />
          <BannerLead>Bring us the idea. We’ll bring it to life.</BannerLead>
          <Stagger className="mt-9 grid gap-3 sm:grid-cols-3">
            {actions.map((a) => (
              <StaggerItem key={a.label}>
                <a href={a.href} {...(a.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="group flex h-full flex-col gap-4 rounded-[22px] bg-card p-5 shadow-soft ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:ring-coral">
                  <span className={`hex grid size-12 place-items-center transition-transform duration-500 group-hover:rotate-[60deg] ${a.tone}`}><a.icon className="size-5" aria-hidden /></span>
                  <span className="min-w-0">
                    <span className="block text-[14px] font-extrabold uppercase tracking-[0.12em] text-mute">{a.label}</span>
                    <span className={`mt-1 block font-bold leading-snug text-heading [overflow-wrap:anywhere] ${a.value.includes("@") ? "text-[15px] tracking-tight" : "text-[17px]"}`}>{a.value.includes("@") ? <>{a.value.split("@")[0]}@<wbr />{a.value.split("@")[1].replace(/\.[^.]+$/, "")}<wbr />{a.value.match(/\.[^.]+$/)?.[0]}</> : a.value}</span>
                  </span>
                </a>
              </StaggerItem>
            ))}
          </Stagger>
          <Rise delay={0.7} y={10}>
            <a href="#brief" className="mt-7 inline-flex items-center gap-2 text-[17px] font-bold text-white underline decoration-2 underline-offset-[6px] hover:text-coral">
              Or send us your brief <ArrowDown className="size-4" aria-hidden />
            </a>
          </Rise>
        </div>

        <Rise delay={0.2} y={30} className="relative">
          <div className="keep-dark relative aspect-[4/5] overflow-hidden rounded-[30px] shadow-[0_40px_80px_-40px_rgba(0,0,0,.6)] ring-1 ring-white/15 lg:aspect-auto lg:h-[560px]">
            <Image src="/gallery/act-polycab-desk.jpg" alt="" fill priority sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/85 via-navy-deep/10 to-transparent" />
            <div className="logo-bar absolute inset-x-0 top-0 h-1.5" aria-hidden />
            <div className="absolute inset-x-4 bottom-4 grid gap-2.5 md:inset-x-5 md:bottom-5">
              {hours && (
                <p className="flex items-center gap-3 rounded-2xl bg-white/12 px-4 py-3 text-white ring-1 ring-white/20 backdrop-blur-md">
                  <Clock className="size-5 shrink-0 text-[#fec951]" aria-hidden />
                  <span><span className="block text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-white/90">Business hours</span><span className="text-[17px] font-bold">{hours}</span></span>
                </p>
              )}
              {offices.map((o) => (
                <a key={o.name} href={o.map ?? "#map"} {...(o.map ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="flex items-center gap-3 rounded-2xl bg-white/12 px-4 py-3 text-white ring-1 ring-white/20 backdrop-blur-md transition hover:bg-white/20">
                  <MapPin className="size-5 shrink-0 text-aqua" aria-hidden />
                  <span><span className="block text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-white/90">{o.name}</span><span className="text-[16px] font-bold leading-snug">{o.address}</span></span>
                </a>
              ))}
            </div>
          </div>
          <span className="hex absolute -left-4 top-10 size-10 animate-[float_7s_ease-in-out_infinite] bg-sun" aria-hidden />
          <span className="hex absolute -right-3 top-1/3 size-6 animate-[float_8s_ease-in-out_infinite] bg-navy [animation-delay:-3s]" aria-hidden />
        </Rise>
      </div>
    </Banner>
  );
}
