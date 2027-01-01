import { Media, isVideo } from "@/components/ui/Media";

const COLS = 14;

/**
 * A curved LED wall of project photos that turns slowly around the visitor: two rows on the inside of a cylinder.
 * Sizes are in .led (globals.css). CSS only.
 */
export function LedWall({ photos }: { photos: string[] }) {
  const stills = photos.filter((p) => !isVideo(p)).slice(0, COLS * 2);
  if (stills.length < 4) return null;
  return (
    <div className="led" aria-hidden>
      <div className="led-ring">
        {Array.from({ length: COLS }, (_, c) => (
          <div key={c} className="led-col" style={{ ["--a" as string]: `${(c * 360) / COLS}deg` }}>
            {[0, 1].map((r) => (
              <div key={r} className="relative min-h-0 flex-1 overflow-hidden rounded-[14px] bg-card ring-1 ring-white/20">
                <Media src={stills[(c * 2 + r) % stills.length]} alt="" fill sizes="440px" className="object-cover" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
