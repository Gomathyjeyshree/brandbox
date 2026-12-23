import { cn } from "@/lib/utils";

/** Decorative hexagon outline inspired by the BrandBox mark. */
export function HexOutline({ className, stroke = "currentColor", width = 1.5 }: { className?: string; stroke?: string; width?: number }) {
  return (
    <svg viewBox="0 0 100 100" className={cn("pointer-events-none", className)} aria-hidden fill="none">
      <path d="M50 3 L91 26.5 V73.5 L50 97 L9 73.5 V26.5 Z" stroke={stroke} strokeWidth={width} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** The six-colour BrandBox hexagon mark. */
export function HexMark({ className }: { className?: string }) {
  const c = ["#f28a44", "#f7c14e", "#5fc5b0", "#13a2a0", "#1d5f93", "#e8484a"];
  const d = ["M50 7 L13 28", "M50 7 L87 28", "M87 28 L87 72", "M87 72 L50 93", "M50 93 L13 72", "M13 72 L13 28"];
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      {d.map((p, i) => (
        <path key={p} d={p} stroke={c[i]} strokeWidth={12} strokeLinecap="round" fill="none" />
      ))}
    </svg>
  );
}
