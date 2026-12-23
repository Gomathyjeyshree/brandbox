"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Kind = "EVENTS" | "BRANDING" | "BTL" | "EXHIBITIONS";

const LIME = "#91CF43";
const TEAL = "#1bb5c6";
const BLUE = "#2f9ee3";

/** Hexagon points centred on (cx, cy) with radius r (pointy top). */
function hex(cx: number, cy: number, r: number) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
}

function Events() {
  const xs = [90, 170, 250, 330];
  const cols = [LIME, "#ffffff", TEAL, LIME];
  return (
    <>
      <line className="m-draw" x1="40" y1="40" x2="380" y2="40" stroke="#5b6a61" strokeWidth="3" pathLength={1} />
      {xs.map((x, i) => (
        <g key={x}>
          <rect className="m-pop" x={x - 9} y="42" width="18" height="16" rx="3" fill="#2a352f" />
          <polygon className="m-beam" points={`${x - 5},58 ${x + 5},58 ${x + 46 - i * 24},250 ${x - 34 - i * 6},250`} fill={cols[i]} opacity="0.22" style={{ mixBlendMode: "screen" }} />
          <circle className="m-lens" cx={x} cy="58" r="4" fill={cols[i]} />
        </g>
      ))}
      <rect className="m-pop" x="40" y="250" width="340" height="14" rx="3" fill="#1d2722" />
      <line x1="40" y1="250" x2="380" y2="250" stroke={LIME} strokeWidth="2" className="m-draw" pathLength={1} />
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={i} className="m-crowd" cx={52 + i * 24} cy={286 - (i % 3) * 3} r="9" fill="#0d1410" stroke="#26322b" />
      ))}
    </>
  );
}

function Branding() {
  const seg = ["#fec951", "#3fbfae", "#33a6a2", "#245d8b", "#ef4a40", "#f58342"];
  const c = { x: 210, y: 150 };
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return [c.x + 110 * Math.cos(a), c.y + 110 * Math.sin(a)];
  });
  return (
    <>
      {/* Construction guides */}
      <circle className="m-draw" cx={c.x} cy={c.y} r="128" fill="none" stroke="#33413a" strokeDasharray="4 6" pathLength={1} />
      <line className="m-draw" x1="60" y1={c.y} x2="360" y2={c.y} stroke="#33413a" pathLength={1} />
      <line className="m-draw" x1={c.x} y1="10" x2={c.x} y2="290" stroke="#33413a" pathLength={1} />
      {seg.map((col, i) => {
        const [x1, y1] = pts[i];
        const [x2, y2] = pts[(i + 1) % 6];
        return <polygon key={col} className="m-seg" points={`${c.x},${c.y} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`} fill={col} />;
      })}
      <polygon className="m-core" points={hex(c.x, c.y, 62)} fill="#fff" />
      <path className="m-draw" d={`M${c.x} ${c.y} L${c.x} ${c.y + 62} M${c.x} ${c.y} L${(c.x - 53.7).toFixed(1)} ${c.y - 31} M${c.x} ${c.y} L${(c.x + 53.7).toFixed(1)} ${c.y - 31}`} stroke="#9fb3c1" strokeWidth="4" fill="none" pathLength={1} />
      {/* Swatches */}
      {seg.map((col, i) => (
        <rect key={i} className="m-swatch" x={34 + (i % 2) * 22} y={40 + Math.floor(i / 2) * 22} width="16" height="16" rx="4" fill={col} />
      ))}
    </>
  );
}

function Btl() {
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} className="m-ring" cx="210" cy="160" r={40 + i * 34} fill="none" stroke={i % 2 ? TEAL : LIME} strokeWidth="2" opacity="0.7" />
      ))}
      {/* Kiosk / promoter stand */}
      <rect className="m-pop" x="185" y="120" width="50" height="80" rx="8" fill="#17221c" stroke={LIME} strokeWidth="2" />
      <rect className="m-pop" x="176" y="104" width="68" height="18" rx="5" fill={LIME} />
      {/* Footfall: people dots converging */}
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <circle key={i} className="m-dot" cx={(210 + Math.cos(a) * 190).toFixed(1)} cy={(160 + Math.sin(a) * 130).toFixed(1)} r="6" fill={i % 3 ? "#cfd8d1" : BLUE} data-tx={(Math.cos(a) * -110).toFixed(1)} data-ty={(Math.sin(a) * -70).toFixed(1)} />;
      })}
    </>
  );
}

function Exhibitions() {
  // Isometric booth: floor, back walls, header fascia, counter.
  return (
    <>
      <polygon className="m-floor" points="210,250 370,170 210,90 50,170" fill="#17221c" stroke="#33413a" />
      <polygon className="m-wall" points="50,170 210,90 210,10 50,90" fill="#1f2c25" stroke={TEAL} strokeWidth="1.5" />
      <polygon className="m-wall" points="210,90 370,170 370,90 210,10" fill="#24332b" stroke={TEAL} strokeWidth="1.5" />
      <polygon className="m-fascia" points="50,90 210,10 210,-8 50,72" fill={LIME} />
      <polygon className="m-counter" points="150,220 240,175 240,140 150,185" fill="#2b3a32" stroke={LIME} strokeWidth="1.5" />
      <polygon className="m-counter" points="240,175 270,190 270,155 240,140" fill="#1d2822" stroke={LIME} strokeWidth="1.5" />
      <polygon className="m-screen" points="250,95 330,135 330,85 250,45" fill={BLUE} opacity="0.85" />
      {[0, 1, 2].map((i) => (
        <circle key={i} className="m-spot" cx={90 + i * 50} cy={95 - i * 25} r="5" fill="#fff" />
      ))}
    </>
  );
}

/** Scroll-driven illustration for one service. Purely decorative. */
export function ServiceMotif({ kind, className }: { kind: string; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power2.out" }, scrollTrigger: { trigger: el, start: "top 85%", end: "top 25%", scrub: 0.8 } });
      switch (kind as Kind) {
        case "EVENTS":
          tl.from(q(".m-draw"), { strokeDasharray: 1, strokeDashoffset: 1, duration: 0.6 })
            .from(q(".m-pop"), { y: -40, opacity: 0, stagger: 0.08, duration: 0.4 }, "<0.1")
            .from(q(".m-lens"), { fill: "#232c27", stagger: 0.1, duration: 0.1 })
            .from(q(".m-beam"), { scaleY: 0, transformOrigin: "50% 0%", opacity: 0, stagger: 0.1, duration: 0.5 }, "<")
            .from(q(".m-crowd"), { y: 40, opacity: 0, stagger: 0.03, duration: 0.4 }, "<0.2");
          gsap.to(q(".m-beam"), { rotation: (i: number) => (i % 2 ? 8 : -8), transformOrigin: "50% 0%", duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
          break;
        case "BRANDING":
          tl.from(q(".m-draw"), { strokeDasharray: 1, strokeDashoffset: 1, duration: 0.5, stagger: 0.05 })
            .from(q(".m-seg"), { scale: 0, transformOrigin: "210px 150px", rotation: -60, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" })
            .from(q(".m-core"), { scale: 0, transformOrigin: "210px 150px", duration: 0.4, ease: "back.out(2)" })
            .from(q(".m-swatch"), { x: -30, opacity: 0, stagger: 0.05, duration: 0.3 }, "<");
          break;
        case "BTL":
          tl.from(q(".m-pop"), { scale: 0, transformOrigin: "210px 160px", duration: 0.4, ease: "back.out(2)" })
            .from(q(".m-ring"), { scale: 0.2, transformOrigin: "210px 160px", opacity: 0, stagger: 0.1, duration: 0.5 })
            .to(q(".m-dot"), { x: (_: number, t: Element) => Number((t as HTMLElement).dataset.tx), y: (_: number, t: Element) => Number((t as HTMLElement).dataset.ty), stagger: 0.03, duration: 0.8 }, "<");
          gsap.to(q(".m-ring"), { scale: 1.08, transformOrigin: "210px 160px", opacity: 0.25, duration: 1.4, stagger: 0.25, ease: "sine.inOut", yoyo: true, repeat: -1 });
          break;
        case "EXHIBITIONS":
          tl.from(q(".m-floor"), { scaleY: 0, transformOrigin: "50% 50%", opacity: 0, duration: 0.4 })
            .from(q(".m-wall"), { y: 80, opacity: 0, stagger: 0.12, duration: 0.5, ease: "back.out(1.3)" })
            .from(q(".m-fascia"), { y: -60, opacity: 0, duration: 0.4 })
            .from(q(".m-counter"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.4 })
            .from(q(".m-screen"), { opacity: 0, scale: 0.6, transformOrigin: "290px 90px", duration: 0.4 })
            .from(q(".m-spot"), { opacity: 0, scale: 0, transformOrigin: "50% 50%", stagger: 0.08, duration: 0.2 });
          break;
      }
    }, el);
    return () => ctx.revert();
  }, [kind]);

  return (
    <svg ref={ref} viewBox="0 -12 420 312" className={className} aria-hidden overflow="visible">
      {kind === "EVENTS" && <Events />}
      {kind === "BRANDING" && <Branding />}
      {kind === "BTL" && <Btl />}
      {kind === "EXHIBITIONS" && <Exhibitions />}
    </svg>
  );
}
