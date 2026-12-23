/** Faded honeycomb in one corner of a section (the section needs `relative isolate`). */
export function Decor({ corner = "tr" }: { corner?: "tr" | "bl" | "tl" | "br" }) {
  const at = { tr: "100% 0%", bl: "0% 100%", tl: "0% 0%", br: "100% 100%" }[corner];
  return <div aria-hidden className="pattern-hex pointer-events-none absolute inset-0 -z-10" style={{ maskImage: `radial-gradient(60% 70% at ${at}, #000, transparent)`, WebkitMaskImage: `radial-gradient(60% 70% at ${at}, #000, transparent)` }} />;
}
