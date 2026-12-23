import { SplitText } from "@/components/motion/SplitText";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

/**
 * The one section header used across the site, so every section lines up the same way:
 * eyebrow, heading and optional text on the left; an optional action aligned to the heading's baseline on the right.
 */
export function SectionHead({ eyebrow, title, text, action, light, className }: { eyebrow?: string; title: string; text?: string; action?: React.ReactNode; light?: boolean; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-x-10 gap-y-6", className)}>
      <div className="max-w-3xl">
        {eyebrow && <p className={cn("eyebrow", light && "!text-sun")}>{eyebrow}</p>}
        <SplitText text={title} className={cn("mt-4 text-[clamp(32px,4vw,58px)] font-extrabold leading-[1.1]", light ? "text-white" : "text-heading")} accentClass="text-coral" />
        {text && (
          <Reveal delay={0.1}>
            <p className={cn("mt-5 max-w-[52ch] text-[clamp(18px,1.4vw,20px)] leading-relaxed", light ? "text-white/90" : "text-mute")}>{text}</p>
          </Reveal>
        )}
      </div>
      {action && <Reveal delay={0.15} className="shrink-0">{action}</Reveal>}
    </div>
  );
}
