import { cn } from "@/lib/utils";

// Colours sampled from the original BrandBox artwork.
const SEGMENTS = ["#fec951", "#3fbfae", "#33a6a2", "#245d8b", "#ef4a40", "#f58342"]; // clockwise from the top vertex
const NAVY = "#0a406b";
const TEAL = "#009592";

const pt = (r: number, i: number) => {
  const a = (Math.PI / 3) * i - Math.PI / 2;
  return [50 + r * Math.cos(a), 50 + r * Math.sin(a)] as const;
};
const f = (n: number) => n.toFixed(2);

/** The BrandBox hexagon cube, drawn as vector so it stays sharp at any size. */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <LogoMarkGroup />
    </svg>
  );
}

/** Full horizontal BrandBox logo (mark + wordmark), straight and vector-sharp. `light` follows the page theme; without it the wordmark is navy, for white cards. */
export function Logo({ className, light = false, title = "BrandBox" }: { className?: string; light?: boolean; title?: string }) {
  return (
    <svg viewBox="0 0 456 100" className={cn("h-10 w-auto", className)} role="img" aria-label={title}>
      <LogoMarkGroup />
      <text x="112" y="72" style={{ fontFamily: "var(--ff-body), Arial, Helvetica, sans-serif" }} fontWeight={800} fontSize="62" textLength="340" lengthAdjust="spacingAndGlyphs">
        <tspan fill={light ? "var(--color-white)" : NAVY}>BRAND</tspan>
        <tspan fill={TEAL}>BOX</tspan>
      </text>
    </svg>
  );
}

/** The mark's paths; `segClass`/`coreClass` let a page animate the six segments and the white core. */
export function LogoMarkGroup({ segClass, coreClass }: { segClass?: string; coreClass?: string } = {}) {
  const R = 47, r = 29;
  return (
    <>
      {SEGMENTS.map((c, i) => {
        const [a, b, cc, d] = [pt(R, i), pt(R, i + 1), pt(r, i + 1), pt(r, i)];
        return <path key={c} className={segClass} d={`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}L${f(cc[0])} ${f(cc[1])}L${f(d[0])} ${f(d[1])}Z`} fill={c} stroke={c} strokeWidth={0.6} strokeLinejoin="round" />;
      })}
      <g className={coreClass}>
      <path d={Array.from({ length: 6 }, (_, i) => `${i ? "L" : "M"}${f(pt(r, i)[0])} ${f(pt(r, i)[1])}`).join("") + "Z"} fill="#fff" />
      {[3, 5, 1].map((v) => {
        const [x, y] = pt(r, v);
        return <line key={v} x1="50" y1="50" x2={f(x)} y2={f(y)} stroke="#9fb3c1" strokeWidth={1.1} strokeLinecap="round" />;
      })}
      </g>
    </>
  );
}
