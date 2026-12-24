import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "coral" | "navy" | "outline" | "white" | "ghost";

/** Each variant: its resting look, then the colour that sweeps in from the left on hover. */
const styles: Record<Variant, string> = {
  coral: "bg-coral text-on-accent hover:text-ink focus-visible:text-ink shadow-glow before:bg-snow",
  navy: "bg-navy text-white before:bg-coral hover:text-on-accent hover:shadow-glow",
  outline: "bg-transparent text-white ring-2 ring-inset ring-coral before:bg-coral hover:text-on-accent",
  // On navy / photo backgrounds
  white: "bg-snow text-ink before:bg-sun hover:text-ink",
  ghost: "bg-[var(--ghost,rgb(255_255_255/.1))] text-white ring-1 ring-inset ring-white/45 backdrop-blur before:bg-snow hover:text-ink hover:ring-white",
};

export function btnClass(variant: Variant = "coral", className?: string) {
  return cn(
    // Shape and type
    "group relative isolate inline-flex min-h-12 items-center justify-center gap-2.5 overflow-hidden rounded-full px-6 text-[17px] font-bold",
    "transition-[color,box-shadow,transform] duration-500 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97]",
    // Colour fill sweeping in from the left
    "before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:rounded-full before:transition-transform before:duration-500 before:ease-[cubic-bezier(.16,1,.3,1)] hover:before:scale-x-100",
    // A light glint crossing the button
    "after:pointer-events-none after:absolute after:-z-10 after:inset-y-0 after:-left-1/3 after:w-1/4 after:-skew-x-12 after:bg-snow/35 after:opacity-0 after:transition-[transform,opacity] after:duration-700 hover:after:translate-x-[520%] hover:after:opacity-100",
    "focus-visible:before:scale-x-100",
    styles[variant],
    className,
  );
}

/** Arrow that flies out to the top-right while a second one slides in from the bottom-left. */
export function BtnArrow() {
  return (
    <span className="relative grid size-7 place-items-center overflow-hidden rounded-full bg-current/15 transition-transform duration-500 group-hover:rotate-[-8deg]">
      <ArrowUpRight className="size-4 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-6 group-hover:translate-x-6" aria-hidden />
      <ArrowUpRight className="absolute size-4 -translate-x-6 translate-y-6 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-0 group-hover:translate-y-0" aria-hidden />
    </span>
  );
}

/** Buttons to /contact open the enquiry popup (see ProjectDialog). */
export function ButtonLink({ href, children, variant = "coral", className, arrow = true, ...rest }: { href: string; children: ReactNode; variant?: Variant; className?: string; arrow?: boolean } & Omit<ComponentProps<typeof Link>, "href">) {
  const external = /^(https?:|tel:|mailto:)/.test(href);
  const inner = (
    <>
      <span className="relative inline-flex items-center gap-2">{children}</span>
      {arrow && <BtnArrow />}
    </>
  );
  return external ? (
    <a href={href} className={btnClass(variant, className)} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {inner}
    </a>
  ) : (
    <Link href={href} data-enquire={href === "/contact" || undefined} className={btnClass(variant, className)} {...rest}>
      {inner}
    </Link>
  );
}
