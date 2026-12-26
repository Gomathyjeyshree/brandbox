import Image from "next/image";
import { Phone } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Magnetic } from "@/components/motion/Magnetic";
import { Reveal } from "@/components/motion/Reveal";
import { LogoMark } from "@/components/ui/Logo";
import { telHref, waHref } from "@/lib/utils";

/** Closing call to action: navy panel with the logo mark, heading and contact buttons on one aligned row. */
export function CtaBand({ eyebrow, heading, text, button, phone, whatsapp }: { eyebrow?: string; heading: string; text?: string; button: string; phone: string; whatsapp: string }) {
  return (
    <section className="py-16 md:py-24">
      <div className="wrap">
        <div className="keep-dark relative overflow-hidden rounded-[32px] bg-navy px-7 py-12 text-white md:px-14 md:py-16">
          <div data-ports className="logo-bar absolute inset-x-0 top-0 h-1.5" aria-hidden />
          <Image src="/showcase/crew-camera.jpg" alt="" fill sizes="(min-width:1240px) 1160px, 100vw" className="object-cover opacity-60" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(var(--g-041b1a))_25%,rgb(var(--g-041b1a)/.55))]" aria-hidden />
          <LogoMark className="absolute -right-16 -top-16 size-72 opacity-[0.12] [animation:spin-slow_80s_linear_infinite]" />
          <div className="relative grid items-end gap-8 lg:grid-cols-[1fr_auto]">
            <Reveal>
              {eyebrow && <p className="eyebrow !text-sun">{eyebrow}</p>}
              <h2 className="mt-4 max-w-[18ch] text-[clamp(32px,4vw,58px)] font-extrabold leading-[1.1]">{heading}</h2>
              {text && <p className="mt-4 max-w-lg text-lg text-white/90">{text}</p>}
            </Reveal>
            <Reveal delay={0.15} className="flex flex-wrap gap-3 lg:justify-end">
              <Magnetic><ButtonLink href="/contact">{button}</ButtonLink></Magnetic>
              <Magnetic><ButtonLink href={telHref(phone)} variant="ghost" arrow={false}><Phone className="size-4" aria-hidden /> Call us: {phone}</ButtonLink></Magnetic>
              <Magnetic><ButtonLink href={waHref(whatsapp, "Hi Brandbox, I'd like to plan an event.")} variant="ghost">WhatsApp</ButtonLink></Magnetic>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
