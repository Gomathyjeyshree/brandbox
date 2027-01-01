import Image from "next/image";
import { BigTitle } from "@/components/site/BigTitle";
import { Rise } from "@/components/site/Banner";
import { ContactForm } from "@/components/site/ContactForm";

const PROMISES = [["#fec951", "Share your idea in a minute"], ["#3fbfae", "Hear from us within one working day"], ["#f58342", "Get a plan built around your budget"]];

/** Contact banner: a dark hall with the show lights on, the promise on the left and the enquiry form on the right. */
export function ContactHero() {
  return (
    <section aria-label="Send an enquiry" className="contact-page relative isolate overflow-hidden bg-[#070c04] pb-16 pt-28 md:pt-32 lg:pb-24">
      <div className="absolute inset-x-0 top-0 -z-10 h-[760px] lg:h-full" aria-hidden>
        <Image src="/gallery/ev-mufg-lights.jpg" alt="" fill priority sizes="100vw" className="object-cover object-[30%_0%]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(7_12_4/.5),rgb(7_12_4/.1)_110px,rgb(7_12_4/.82)_270px,#070c04_85%)]" />
      </div>
      <div className="wrap grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <div className="keep-dark text-white lg:sticky lg:top-32 lg:pt-20">
          <BigTitle text="Let’s build the moment *people talk about.*" className="text-[clamp(34px,9vw,60px)] lg:text-[clamp(40px,4.1vw,72px)]" />
          <Rise delay={0.6}><p className="mt-5 text-[clamp(18px,1.45vw,22px)] font-medium">Bring us the idea. We’ll bring it to life.</p></Rise>
          <Rise delay={0.75}>
            <ol className="relative mt-9 grid gap-5">
              <span className="absolute bottom-6 left-[21px] top-6 w-0.5 bg-white/30" aria-hidden />
              {PROMISES.map(([tone, text], i) => (
                <li key={text} className="relative flex items-center gap-4 text-[18px] font-bold">
                  <span className="hex grid h-[50px] w-[44px] shrink-0 place-items-center font-display text-[18px] font-extrabold text-ink" style={{ background: tone }}>{i + 1}</span>
                  {text}
                </li>
              ))}
            </ol>
          </Rise>
        </div>
        <Rise delay={0.3} className="relative">
          <span className="hex absolute -right-5 -top-7 -z-10 h-[120px] w-[104px] bg-[#fec951]" aria-hidden />
          <span className="hex absolute -bottom-8 -left-7 -z-10 h-[104px] w-[90px] bg-[#3fbfae]" aria-hidden />
          <ContactForm />
        </Rise>
      </div>
      <div className="logo-bar absolute inset-x-0 bottom-0 h-1.5" aria-hidden />
    </section>
  );
}
