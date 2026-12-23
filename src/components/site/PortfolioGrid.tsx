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

/** Bento rhythm: every 7 tiles, one large feature and one wide tile; the grid fills the gaps densely. */
function span(i: number) {
  if (i % 7 === 0) return "sm:col-span-2 sm:row-span-2";
  if (i % 7 === 4) return "lg:col-span-2";
  return "";
}

function WorkTile({ p, big }: { p: CardProject; big: boolean }) {
  const img = p.images[0];
  const color = CATEGORY_COLOR[p.category] ?? "#fec951";
  return (
    <Link href={`/work/${p.slug}`} data-cursor="View" className="group relative block size-full overflow-hidden rounded-[26px] bg-navy-deep shadow-soft ring-1 ring-black/5">
      {img &&
        (isVideo(img.url) ? (
          <video src={img.url} muted loop playsInline autoPlay className="absolute inset-0 size-full object-cover" aria-label={img.alt} />
        ) : (
          <Media src={img.url} alt={img.alt || p.title} fill sizes={big ? "(max-width: 640px) 100vw, 66vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"} className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-110" />
        ))}
      {/* Scrim so titles stay readable on any photo */}
      <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/30 to-transparent opacity-90 transition-opacity duration-500 group-hover:opacity-100" />
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_0%_100%,rgba(247,96,70,.35),transparent_60%)] opacity-0 transition-opacity duration-700 group-hover:opacity-100" />

      <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-1.5 text-[14px] font-bold text-navy shadow-soft backdrop-blur">
        <span className="hex inline-block size-2.5" style={{ background: color }} />
        {categoryLabel(p.category)}
      </span>
      <span className="absolute right-4 top-4 grid size-12 place-items-center overflow-hidden rounded-full bg-coral text-white shadow-glow transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] [transform:scale(.6)] opacity-0 group-hover:opacity-100 group-hover:[transform:scale(1)]">
        <ArrowUpRight className="size-5 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
      </span>

      <div className={cn("absolute inset-x-0 bottom-0 p-5 [text-shadow:0_1px_14px_rgba(0,0,0,.55)]", big && "md:p-8")}>
        {p.client && <p className="text-[14px] font-bold uppercase tracking-[0.12em]" style={{ color }}>{p.client}</p>}
        <h3 className={cn("mt-1.5 font-bold leading-snug text-white", big ? "text-[clamp(22px,2.4vw,34px)]" : "text-[20px]")}>{p.title}</h3>
        <span className="logo-bar mt-3 block h-1 w-10 rounded-full transition-[width] duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:w-28" aria-hidden />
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
      <div className="mb-10 flex flex-wrap items-center justify-between gap-5 rounded-[26px] bg-white/80 p-2.5 shadow-soft ring-1 ring-line backdrop-blur">
        <div role="group" aria-label="Filter projects" className="flex max-w-full flex-wrap gap-1.5">
          {FILTERS.map((f) => {
            const on = active === f.value;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => pick(f.slug)}
                aria-pressed={on}
                className={cn("relative inline-flex min-h-12 items-center gap-2.5 rounded-full px-5 text-[16px] font-bold transition-colors", on ? "text-white" : "text-navy hover:bg-card-2")}
              >
                {on && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-navy shadow-soft" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                {f.value !== "ALL" && <span className="hex relative inline-block size-2.5" style={{ background: CATEGORY_COLOR[f.value] }} />}
                <span className="relative">{f.label}</span>
                <span className={cn("relative grid min-w-7 place-items-center rounded-full px-1.5 text-[13px] font-extrabold leading-6", on ? "bg-white/20 text-white" : "bg-card-2 text-navy")}>{counts[f.value]}</span>
              </button>
            );
          })}
        </div>
        <p className="px-4 text-[15px] font-semibold text-mute" aria-live="polite">
          Showing <span className="font-extrabold text-navy">{shown.length}</span> of {projects.length}
        </p>
      </div>

      {shown.length === 0 ? (
        <p className="rounded-3xl bg-white p-12 text-center text-mute ring-1 ring-line">No projects in this category yet. Check back soon.</p>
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
                className={cn("min-w-0", span(i))}
              >
                <WorkTile p={p} big={i % 7 === 0} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </>
  );
}
