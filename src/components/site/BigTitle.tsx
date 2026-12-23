import { cn } from "@/lib/utils";

/** Banner headline: "Plain run *accent run*" on its own lines, each word rising into place. CSS only, so it never waits for scripts. */
export function BigTitle({ text, className }: { text: string; className?: string }) {
  const m = text.match(/^(.*?)\*([^*]+)\*(.*)$/);
  const runs = m ? [m[1].trim(), (m[2] + m[3]).trim()] : [text];
  return (
    <h1 className={cn("text-[clamp(40px,5.1vw,76px)] font-extrabold leading-[1.04]", className)}>
      {runs.filter(Boolean).map((run, r) => (
        <span key={r} className={cn("block", r === 1 && "text-coral")}>
          {run.split(/\s+/).map((w, i) => (
            <span key={i} className="mr-[0.24em] inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-top last:mr-0">
              <span className="inline-block animate-[word-up_1s_cubic-bezier(.16,1,.3,1)_both]" style={{ animationDelay: `${0.15 + r * 0.25 + i * 0.08}s` }}>{w}</span>
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}
