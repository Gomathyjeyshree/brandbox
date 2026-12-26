"use client";

import { startTransition, useActionState, useEffect, useId, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { submitEnquiry } from "@/lib/actions/public";
import type { ActionState } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { btnClass } from "@/components/ui/Button";

export const EVENT_TYPES = ["Corporate event", "Live event", "Brand activation", "Exhibition stall", "Branding", "Production & setup", "Digital marketing"];
const BUDGETS = ["Not decided yet", "Under ₹1 lakh", "₹1–5 lakh", "₹5–15 lakh", "₹15 lakh+"];

export const fieldClass =
  "min-h-13 w-full rounded-2xl border-[1.5px] border-line bg-paper px-4 py-3 text-base text-white outline-none transition-colors placeholder:text-mute/60 focus:border-teal focus:bg-card aria-[invalid=true]:border-red-500";

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <label className={cn("grid content-start gap-2 text-[17px] font-bold text-heading", className)}>{children}</label>;
}

/** `service` preselects "What do you need?"; anything that is not one of the usual types is added to the list. */
export function ContactForm({ title = "Tell us about your event", service = "", onSent }: { title?: string; service?: string; onSent?: () => void }) {
  const uid = useId(); // the form can be on the page and in the popup at the same time
  const [state, action, pending] = useActionState<ActionState, FormData>(submitEnquiry, undefined);
  const form = useRef<HTMLFormElement>(null);
  const e = state?.errors ?? {};

  useEffect(() => {
    if (!state?.ok) return;
    form.current?.reset();
    onSent?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per result, not per render of the parent
  }, [state]);

  const err = (k: string) => (e[k] ? <span id={`${uid}${k}-err`} className="text-[17px] font-semibold text-red-400">{e[k]}</span> : null);
  const inv = (k: string) => ({ "aria-invalid": !!e[k], "aria-describedby": e[k] ? `${uid}${k}-err` : undefined });

  return (
    <form ref={form} onSubmit={(ev) => { ev.preventDefault(); const fd = new FormData(ev.currentTarget); startTransition(() => action(fd)); }} noValidate className="grid gap-5 rounded-[28px] bg-card p-6 shadow-soft ring-1 ring-line md:p-10">
      <div className={cn(onSent && "pr-12")}>
        <h2 className="text-2xl font-extrabold text-heading">{title}</h2>
        <p className="mt-1 text-[17px] text-mute">We reply within one working day.</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Label>Name *<input name="name" required autoComplete="name" className={fieldClass} {...inv("name")} />{err("name")}</Label>
        <Label>Phone *<input name="phone" type="tel" required autoComplete="tel" className={fieldClass} {...inv("phone")} />{err("phone")}</Label>
        <Label>Email<input name="email" type="email" autoComplete="email" className={fieldClass} {...inv("email")} />{err("email")}</Label>
        <Label>
          What do you need?
          <select name="service" className={fieldClass} defaultValue={service}>
            <option value="">Choose one</option>
            {[...(service && !EVENT_TYPES.includes(service) ? [service] : []), ...EVENT_TYPES].map((s) => <option key={s}>{s}</option>)}
          </select>
        </Label>
        <Label>Event date<input name="eventDate" type="date" className={fieldClass} {...inv("eventDate")} />{err("eventDate")}</Label>
        <Label>Estimated guests<input name="guests" inputMode="numeric" placeholder="e.g. 250" className={fieldClass} {...inv("guests")} />{err("guests")}</Label>
        <Label className="sm:col-span-2">
          Budget range
          <select name="budget" className={fieldClass} defaultValue="Not decided yet">
            {BUDGETS.map((b) => <option key={b}>{b}</option>)}
          </select>
        </Label>
      </div>
      <Label>
        Tell us more *
        <textarea name="message" required rows={5} placeholder="City, venue, audience and what you want people to feel" className={cn(fieldClass, "resize-y")} {...inv("message")} />
        {err("message")}
      </Label>
      {/* Honeypot: hidden from people, tempting to bots. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <AnimatePresence mode="wait">
        {state?.message && (
          <motion.p
            key={state.message}
            role="status"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={cn("flex items-start gap-2 rounded-2xl px-4 py-3 text-[17px] font-semibold", state.ok ? "bg-teal/10 text-teal" : "bg-red-500/15 text-red-300")}
          >
            {state.ok && <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />}
            {state.message}
          </motion.p>
        )}
      </AnimatePresence>

      <button type="submit" disabled={pending} className={btnClass("coral", "min-h-13 px-7 disabled:opacity-60 sm:justify-self-start")}>
        {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
        {pending ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}
