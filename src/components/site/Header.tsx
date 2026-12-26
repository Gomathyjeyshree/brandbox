"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Phone } from "lucide-react";
import { Magnetic } from "@/components/motion/Magnetic";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { CTA_TEXT, cn, telHref } from "@/lib/utils";
import { btnClass } from "@/components/ui/Button";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/work", label: "Portfolio" },
  { href: "/contact", label: "Contact" },
];

/** Routes whose first section is a full-colour banner. */
const BANNER_PAGES = new Set(["/", "/about", "/services", "/work", "/contact"]);

type HeaderProps = { phone: string; showPortfolio: boolean };

/**
 * Pages rebuilt on request (/work/[slug] after an admin save) have no URL yet while their shell renders,
 * so reading it must sit inside Suspense. The fallback is the same header with nothing highlighted.
 */
export function Header(props: HeaderProps) {
  return (
    <Suspense fallback={<HeaderBar {...props} pathname="" />}>
      <HeaderWithPath {...props} />
    </Suspense>
  );
}

function HeaderWithPath(props: HeaderProps) {
  return <HeaderBar {...props} pathname={usePathname()} />;
}

function HeaderBar({ phone, showPortfolio, pathname }: HeaderProps & { pathname: string }) {
  const nav = NAV.filter((n) => showPortfolio || n.href !== "/work");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // The header stays on screen on every page; it only turns solid once you scroll.
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // Close the mobile menu on navigation.
  const [path, setPath] = useState(pathname);
  if (path !== pathname) {
    setPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  // Pages that open with a full-colour banner (or the home film): the header floats transparently over it until you scroll.
  const overHero = BANNER_PAGES.has(pathname) && !scrolled && !open;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-[100] transition-[transform,background-color,box-shadow] duration-500",
          overHero ? "bg-transparent" : scrolled || open ? "bg-paper/90 shadow-[0_1px_0_var(--color-line)] backdrop-blur-xl" : "bg-paper/60 backdrop-blur-md",
        )}
      >
        <div className="wrap flex h-20 items-center justify-between gap-4">
          <Link href="/" className={cn("relative z-10 shrink-0 rounded-full transition-[background-color,padding,box-shadow] duration-500", overHero && "py-2")} aria-label="BrandBox home">
            <Logo light className={cn("w-auto transition-[height] duration-500", overHero ? "h-8 md:h-9" : "h-10 md:h-11")} />
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-0.5 rounded-full bg-card p-1.5 shadow-soft ring-1 ring-line">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    className={cn(
                      "relative inline-flex min-h-10 items-center rounded-full px-2.5 text-[15px] xl:px-4 xl:text-[17px] font-semibold transition-colors",
                      active(n.href) ? "text-on-accent" : "text-white/85 hover:text-coral",
                    )}
                  >
                    {active(n.href) && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-coral" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                    <span className="relative">{n.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <ThemeToggle />
            <Magnetic className="hidden sm:inline-flex">
              <Link href="/contact" data-enquire className={btnClass("coral", cn("min-h-11 whitespace-nowrap px-5 text-[16px] lg:px-4 lg:text-[15px] xl:px-5 xl:text-[16px]", overHero && "shadow-soft"))}>
                {CTA_TEXT}
              </Link>
            </Magnetic>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              className={cn("relative z-10 grid size-12 place-items-center rounded-full lg:hidden", open ? "bg-coral" : "bg-card shadow-soft ring-1 ring-line")}
            >
              <span className="relative block h-3 w-5">
                <span className={cn("absolute left-0 h-0.5 w-5 transition-all duration-300", open ? "top-1.5 rotate-45 bg-ink" : "top-0 bg-white")} />
                <span className={cn("absolute left-0 h-0.5 w-5 transition-all duration-300", open ? "top-1.5 -rotate-45 bg-ink" : "top-3 bg-white")} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            className="fixed inset-0 z-[90] flex flex-col bg-paper px-6 pb-10 pt-28 text-white lg:hidden"
            initial={{ clipPath: "circle(0% at calc(100% - 48px) 40px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 48px) 40px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 48px) 40px)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            data-lenis-prevent
          >
            <nav aria-label="Mobile" className="flex-1 overflow-y-auto">
              <ul className="grid gap-1">
                {nav.map((n, i) => (
                  <motion.li key={n.href} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.06, duration: 0.5 }}>
                    <Link href={n.href} className={cn("block py-2 font-display text-4xl font-extrabold tracking-tight", active(n.href) ? "text-coral" : "text-heading")}>
                      {n.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <Link href="/contact" data-enquire className={btnClass("coral", "mb-6 self-start sm:hidden")}>{CTA_TEXT}</Link>
            <motion.a href={telHref(phone)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="inline-flex items-center gap-3 text-lg font-semibold text-heading">
              <Phone className="size-5 text-teal" aria-hidden /> Call us: {phone}
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
