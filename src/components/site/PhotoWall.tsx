import { Media, isVideo } from "@/components/ui/Media";

/** Real project photos rolling past on a leaning wall, in three lanes that run against each other. Fills the right side of a banner. */
export function PhotoWall({ photos }: { photos: string[] }) {
  const stills = photos.filter((p) => !isVideo(p)).slice(0, 18);
  const lanes = [0, 1, 2].map((l) => stills.filter((_, i) => i % 3 === l)).filter((l) => l.length > 0);
  if (!lanes.length) return null;
  return (
    <>
      <div className="relative mt-12 h-[380px] overflow-hidden lg:absolute lg:inset-y-0 lg:right-0 lg:-z-10 lg:mt-0 lg:h-auto lg:w-[58%] lg:[clip-path:polygon(24%_0,100%_0,100%_100%,0_100%)]" aria-hidden>
        <div className="absolute left-1/2 top-1/2 flex h-[170%] w-[118%] -translate-x-1/2 -translate-y-1/2 rotate-[13deg] gap-4 lg:gap-5">
          {lanes.map((lane, l) => (
            <div key={l} className="min-w-0 flex-1">
              <div className="will-change-transform" style={{ animation: `roll ${lane.length * (7 + l)}s linear infinite ${l % 2 ? "reverse" : ""}` }}>
                {[...lane, ...lane].map((src, i) => (
                  <div key={i} className="pb-4 lg:pb-5">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-card ring-1 ring-white/15 lg:rounded-[22px]"><Media src={src} alt="" fill sizes="(min-width:1024px) 22vw, 38vw" className="object-cover" /></div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,var(--color-paper),transparent_22%,transparent_78%,var(--color-paper))] lg:bg-[linear-gradient(100deg,rgb(var(--sc)/.75)_12%,transparent_45%),linear-gradient(180deg,rgb(var(--sc)/.7),transparent_24%)]" />
      </div>
      {/* The slanted edge of the wall */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden h-full w-[58%] lg:block" aria-hidden><path d="M24 0L0 100" stroke="var(--glow)" strokeWidth="4" vectorEffect="non-scaling-stroke" /></svg>
    </>
  );
}
