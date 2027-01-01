"use client";

import { useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { Media, isVideo } from "@/components/ui/Media";
import { CATEGORIES, CATEGORY_COLOR, categoryLabel, cn } from "@/lib/utils";
import type { CardProject } from "./ProjectCard";

const FILTERS = [{ value: "ALL", label: "All projects", slug: "all" }, ...CATEGORIES];

/** Bento rhythm: every 7 tiles, one large feature and one wide tile; the last tile widens to close the final row. */
function span(i: number, total: number) {
  const kind = (k: number) => (k === total - 1 ? 1 : k % 7 === 0 ? 4 : k % 7 === 4 ? 2 : 1);
  if (i === total - 1 && total > 2) {
    let cells = 0;
    for (let k = 0; k < total; k++) cells += kind(k);
    return ["", "lg:col-span-3", "lg:col-span-2"][cells % 3];
  }
  return { 4: "sm:col-span-2 sm:row-span-2", 2: "lg:col-span-2", 1: "" }[kind(i)];
}

function WorkTile({ p, big }: { p: CardProject; big: boolean }) {
  const img = p.images[0];
  const color = CATEGORY_COLOR[p.category] ?? "#fec951";
  return (
    <Link href={`/portfolio/${p.slug}`} data-cursor="View" className="cube-cut group relative block size-full bg-white/20 transition-colors duration-500 hover:bg-coral focus-visible:bg-coral">
      <div className="keep-dark cube-cut absolute inset-[2px] overflow-hidden bg-navy-deep">
      {img &&
        (isVideo(img.url) ? (
          <video src={img.url} muted loop playsInline autoPlay className="absolute inset-0 size-full object-cover" aria-label={img.alt} />
        ) : (
          <Media src={img.url} alt={img.alt || p.title} fill sizes={big ? "(max-width: 640px) 100vw, 66vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"} className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-110" />
        ))}
      {/* Scrim so titles stay readable on any photo */}
      <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/55 via-35% to-transparent to-75% opacity-95 transition-opacity duration-500 group-hover:opacity-100" />
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_0%_100%,rgb(var(--g-98e028)/.35),transparent_60%)] opacity-0 transition-opacity duration-700 group-hover:opacity-100" />

      <span className="absolute left-0 top-0 inline-flex items-center gap-2.5 bg-navy-deep/90 py-2.5 pl-4 pr-7 text-[14px] font-bold text-heading [clip-path:polygon(0_0,100%_0,calc(100%-14px)_100%,0_100%)]">
        <span className="hex inline-block h-3.5 w-3" style={{ background: color }} />
        {categoryLabel(p.category)}
      </span>
      <span className="hex absolute right-4 top-8 grid h-[52px] w-[45px] place-items-center text-ink opacity-0 transition duration-500 ease-[cubic-bezier(.16,1,.3,1)] [transform:rotate(-90deg)_scale(.5)] group-hover:opacity-100 group-hover:[transform:none]" style={{ background: color }}>
        <ArrowUpRight className="size-5" aria-hidden />
      </span>

      <div className={cn("absolute inset-x-0 bottom-0 p-5 pl-9 [text-shadow:0_1px_14px_rgba(0,0,0,.55)]", big && "md:p-9 md:pl-14")}>
        {p.client && <p className="text-[14px] font-bold uppercase tracking-[0.12em]" style={{ color }}>{p.client}</p>}
        <h3 className={cn("mt-1.5 font-bold leading-snug text-white", big ? "text-[clamp(22px,2.4vw,34px)]" : "text-[20px]")}>{p.title}</h3>
        <span className="logo-bar mt-3 block h-1 w-10 rounded-full transition-[width] duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:w-28" aria-hidden />
      </div>
      </div>
    </Link>
  );
}

/** Category filters (kept in the URL, ?category=events) over an animated bento grid. */
export function PortfolioGrid({ projects }: { projects: CardProject[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const active = FILTERS.find((f) => f.slug === params.get("category"))?.value ?? "ALL";
  const shown = useMemo(() => (active === "ALL" ? projects : projects.filter((p) => p.category === active)), [active, projects]);
  const counts = useMemo(() => Object.fromEntries(FILTERS.map((f) => [f.value, f.value === "ALL" ? projects.length : projects.filter((p) => p.category === f.value).length])), [projects]);

  const pick = (slug: string) => router.replace(slug === "all" ? pathname : `${pathname}?category=${slug}`, { scroll: false });

  return (
    <>
      <div className="mb-10 flex flex-wrap items-center justify-between gap-5 rounded-[26px] bg-card p-2.5 shadow-soft ring-1 ring-line backdrop-blur">
        <div role="group" aria-label="Filter projects" className="flex max-w-full flex-wrap gap-1.5">
          {FILTERS.map((f) => {
            const on = active === f.value;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => pick(f.slug)}
                aria-pressed={on}
                className={cn("relative inline-flex min-h-12 items-center gap-2.5 rounded-full px-5 text-[16px] font-bold transition-colors", on ? "text-on-accent" : "text-heading hover:bg-card-2")}
              >
                {on && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-coral shadow-soft" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                {f.value !== "ALL" && <span className="hex relative inline-block size-2.5" style={{ background: CATEGORY_COLOR[f.value] }} />}
                <span className="relative">{f.label}</span>
                <span className={cn("relative grid min-w-7 place-items-center rounded-full px-1.5 text-[13px] font-extrabold leading-6", on ? "bg-ink/15 text-on-accent" : "bg-card-2 text-heading")}>{counts[f.value]}</span>
              </button>
            );
          })}
        </div>
        <p className="px-4 text-[15px] font-semibold text-mute" aria-live="polite">
          Showing <span className="font-extrabold text-heading">{shown.length}</span> of {projects.length}
        </p>
      </div>

      {shown.length === 0 ? (
        <p className="rounded-3xl bg-card p-12 text-center text-mute ring-1 ring-line">No projects in this category yet. Check back soon.</p>
      ) : (
        <motion.ul className="grid grid-flow-dense auto-rows-[270px] gap-5 sm:grid-cols-2 lg:auto-rows-[290px] lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {shown.map((p, i) => (
              <motion.li
                key={p.slug}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: 60, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.25 } }}
                transition={{ duration: 0.7, delay: reduce ? 0 : Math.min(i, 8) * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className={cn("min-w-0", span(i, shown.length))}
              >
                <WorkTile p={p} big={i % 7 === 0 && i < shown.length - 1} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </>
  );
}
