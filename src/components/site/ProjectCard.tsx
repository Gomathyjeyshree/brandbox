import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Media, isVideo } from "@/components/ui/Media";
import { categoryLabel, cn } from "@/lib/utils";

export type CardProject = {
  slug: string;
  title: string;
  category: string;
  client: string | null;
  images: { url: string; alt: string; width: number | null; height: number | null }[];
};

/** Project thumbnail with zoom, colour wash and a sliding caption on hover. Without `link` (portfolio switched off) it is just the photo. */
export function ProjectCard({ p, className, sizes = "(max-width: 768px) 90vw, 33vw", aspect = "aspect-[4/5]", dark, tabIndex, link = true }: { p: CardProject; tabIndex?: number; className?: string; sizes?: string; aspect?: string; dark?: boolean; link?: boolean }) {
  const img = p.images[0];
  const card = (
    <>
      <div className={cn("keep-dark relative overflow-hidden rounded-[22px] bg-card-2 shadow-soft ring-1 ring-line", aspect)}>
        {img &&
          (isVideo(img.url) ? (
            <video src={img.url} muted loop playsInline autoPlay className="absolute inset-0 size-full object-cover" aria-label={img.alt} />
          ) : (
            <Media src={img.url} alt={img.alt || p.title} fill sizes={sizes} className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-110" />
          ))}
        <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/80 via-navy-deep/0 to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-100" />
        <span className="absolute left-4 top-4 rounded-full bg-navy-deep/85 px-3 py-1 text-[13px] font-extrabold text-heading backdrop-blur">{categoryLabel(p.category)}</span>
        {link && <span className="absolute right-4 top-4 grid size-11 -rotate-45 place-items-center rounded-full bg-coral text-on-accent opacity-0 transition-all duration-500 group-hover:rotate-0 group-hover:opacity-100">
          <ArrowUpRight className="size-5" aria-hidden />
        </span>}
        <div className="absolute inset-x-4 bottom-4 translate-y-3 text-white opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          {p.client && <p className="text-[15px] text-white/90">{p.client}</p>}
        </div>
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-3">
        <h3 className={cn("text-lg font-extrabold leading-snug transition-colors", dark ? "text-white group-hover:text-sun" : "text-heading group-hover:text-coral")}>{p.title}</h3>
      </div>
    </>
  );
  return link ? <Link href={`/portfolio/${p.slug}`} tabIndex={tabIndex} className={cn("group block", className)} data-cursor="View">{card}</Link> : <div className={cn("group", className)}>{card}</div>;
}
