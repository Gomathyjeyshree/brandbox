import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Media } from "@/components/ui/Media";
import { serviceLook } from "@/components/site/serviceMedia";
import { CATEGORY_COLOR } from "@/lib/utils";

type Cat = { value: string; label: string; slug: string; count: number; cover?: string };

/** Leaning category panels side by side; the one under the pointer (or focus) opens up. Stacked on small screens. */
export function CategoryPanels({ cats }: { cats: Cat[] }) {
  return (
    <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:flex lg:h-[480px] lg:gap-0 lg:px-8">
      {cats.map((c) => {
        const Icon = serviceLook({ slug: "", category: c.value }).icon;
        return (
          <li key={c.value} className="group relative h-[230px] min-w-0 transition-[flex-grow] duration-700 ease-[cubic-bezier(.16,1,.3,1)] lg:h-full lg:flex-[1_1_0%] lg:hover:grow-[2.3] lg:focus-within:grow-[2.3]">
            <Link href={`/portfolio?category=${c.slug}#projects`} className="keep-dark absolute inset-0 overflow-hidden rounded-[22px] border-2 border-white/15 transition-colors duration-500 hover:border-coral lg:inset-x-2 lg:-skew-x-[8deg]">
              {c.cover && <span className="absolute inset-0 lg:-inset-x-14 lg:skew-x-[8deg]"><Media src={c.cover} alt="" fill sizes="(min-width:1024px) 45vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-1000 group-hover:scale-105" /></span>}
              <span className="absolute inset-0 bg-[linear-gradient(0deg,rgb(var(--g-020d0d)/.95),rgb(var(--g-020d0d)/.25)_60%,rgb(var(--g-020d0d)/.1))]" />
              <span className="absolute inset-x-0 bottom-0 h-1.5" style={{ background: CATEGORY_COLOR[c.value] }} />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-6 lg:skew-x-[8deg] lg:pb-8 lg:pl-9">
                <span className="min-w-0">
                  <span className="hex grid h-[58px] w-[51px] place-items-center text-ink" style={{ background: CATEGORY_COLOR[c.value] }}><Icon className="size-6" aria-hidden /></span>
                  <span className="mt-4 block whitespace-nowrap font-display text-[clamp(23px,1.9vw,29px)] font-extrabold leading-tight text-white">{c.label}</span>
                  <span className="block text-[17px] font-semibold text-white/85">{c.count} {c.count === 1 ? "project" : "projects"}</span>
                </span>
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-coral text-on-accent transition duration-500 group-hover:rotate-45 lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100"><ArrowUpRight className="size-5" aria-hidden /></span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
