"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAccent, useTheme } from "@/components/site/theme";

gsap.registerPlugin(ScrollTrigger);

type Point = { x: number; y: number };
type Strand = { pts: Point[]; glow: [number, string][] };
type Thread = { w: number; h: number; strands: Strand[]; nodes: Point[] };
type Variant = "line" | "strands";

/** Line widths and colours, widest first, which together read as a glow. */
const LINE = [[18, "a6ec3b", 0.09], [8, "a6ec3b", 0.2], [2.5, "c8ff6b", 1]] as const;
const LINE_ON_LIGHT = [[18, "7fc71c", 0.16], [8, "7fc71c", 0.34], [3, "69ad0c", 1]] as const;
/** The page line in the accent the visitor has chosen (see accents.css); a canvas needs the colours worked out. */
const lineGlow = (light: boolean): Strand["glow"] => {
  const css = getComputedStyle(document.documentElement);
  return (light ? LINE_ON_LIGHT : LINE).map(([w, shade, a]) => [w, `rgb(${css.getPropertyValue(`--g-${shade}`)} / ${a})`]);
};
// Shades read by name above, listed so scripts/accent-shades.mjs finds them: --g-a6ec3b --g-c8ff6b --g-7fc71c --g-69ad0c

/** The logo's six colours in the order of `logo-bar` (the blue is lifted so it shows on the dark background). */
const LOGO = ["#fec951", "#3fbfae", "#33a6a2", "#4a97d6", "#ef4a40", "#f58342"];

/**
 * The route down the page: it runs in the side margins and crosses over in the gap between sections.
 * "strands" is one line per colour (the logo's six by default): they pour out of the banner's colour bar, travel together,
 * and fan out again into the colour bar on the closing call to action.
 */
function buildThread(root: HTMLElement, variant: Variant, colors: string[]): Thread {
  const w = root.clientWidth;
  // offsetTop ignores the scroll transforms below. A pinned section counts as its (taller) pin spacer.
  const tops = [...root.children].filter((c): c is HTMLElement => c instanceof HTMLElement && !c.hasAttribute("data-layer")).map((c) => c.offsetTop);
  const mid = w / 2;
  const g = w < 768 ? 56 : 88;
  // Side margin beside the content (.wrap and --wrap-pad in globals.css); the line runs inside it
  const gutter = Math.min(104, w * 0.06) + Math.max(0, (w - 1600) / 2);
  const edge = w > 1240 ? gutter * 0.42 : w < 768 || variant === "line" ? 9 : 20;
  const side = (i: number) => (i % 2 ? edge : w - edge);
  const nodes: Point[] = [];
  /** S-bend from one x to another, level in the middle */
  const bend = (x0: number, y0: number, x1: number, y1: number, level: number) => {
    const pts: Point[] = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48, u = 1 - t;
      pts.push({ x: x0 * (u * u * u + 3 * u * u * t) + x1 * (3 * u * t * t + t * t * t), y: y0 * u * u * u + 3 * level * u * t + y1 * t * t * t });
    }
    return pts;
  };
  const cross: Point[] = [];
  const last = tops.length - 1;
  for (let i = 1; i < last; i++) {
    cross.push(...bend(side(i - 1), tops[i] - g, side(i), tops[i] + g, tops[i]));
    nodes.push({ x: mid, y: tops[i] });
  }
  const end = tops[last];
  if (variant === "line") {
    nodes.push({ x: (side(last - 1) + mid) / 2, y: end + 3 });
    const pts = [...bend(mid, 0, side(0), g * 1.3, g * 0.5), ...cross, ...bend(side(last - 1), end - g, mid, end + g + 24, end)];
    return { w, h: root.offsetHeight, strands: [{ pts, glow: [] }], nodes };
  }

  const gap = w < 768 ? 2.4 : 6;
  const bar = root.querySelector("[data-ports]");
  const box = bar?.getBoundingClientRect() ?? { left: 0, width: w };
  const pad = bar ? parseFloat(getComputedStyle(bar.closest("section")!).paddingTop) : g;
  const n = colors.length;
  const strands = colors.map((color, k) => {
    const o = (k - (n - 1) / 2) * gap;
    // Keep the strands side by side through the bends by pushing each one out along the normal.
    const body = cross.map((p, i) => {
      const a = cross[Math.max(0, i - 1)], b = cross[Math.min(cross.length - 1, i + 1)];
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      return { x: p.x + (o * (b.y - a.y)) / len, y: p.y - (o * (b.x - a.x)) / len };
    });
    const pts = [
      ...bend((w * (k + 0.5)) / n, 0, side(0) + o, g * 1.6, g * 0.55 + (side(0) > mid ? -o : o) * 1.4),
      ...body,
      ...bend(side(last - 1) + o, end - g, box.left - root.getBoundingClientRect().left + (box.width * (k + 0.5)) / n, end + pad, end + (side(last - 1) > mid ? o : -o) * 1.4),
    ];
    for (let i = 1; i < pts.length; i++) pts[i].y = Math.max(pts[i].y, pts[i - 1].y);
    return { pts, glow: [[7, color + "30"], [2.2, color]] as Strand["glow"] };
  });
  return { w, h: root.offsetHeight, strands, nodes };
}

/**
 * Joins the sections of a page into one continuous run: a single background, light that draws itself
 * from the hero to the closing call to action as you scroll, and sections that glide in and dissolve into the next.
 */
export function PageFlow({ children, variant = "line", colors = LOGO }: { children: React.ReactNode; variant?: Variant; colors?: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const light = useTheme() === "light";
  const accent = useAccent();
  const palette = colors.join(",");
  const canvas = useRef<HTMLCanvasElement>(null);
  const [thread, setThread] = useState<Thread | null>(null);

  // Section hand-offs
  useEffect(() => {
    const el = root.current!;
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      el.querySelectorAll<HTMLElement>(":scope > section").forEach((s, i, all) => {
        if (i > 0) gsap.fromTo(s, { y: 90 }, { y: 0, ease: "none", scrollTrigger: { trigger: s, start: "top bottom", end: "top 45%", scrub: true } });
        if (i < all.length - 1) gsap.fromTo(s, { opacity: 1 }, { opacity: 0.15, ease: "none", immediateRender: false, scrollTrigger: { trigger: s, start: "bottom 38%", end: "bottom top", scrub: true } });
      });
    });
    // The service panels rise one after another where they share a single row
    mm.add("(prefers-reduced-motion: no-preference) and (min-width: 1280px)", () => {
      const panels = el.querySelectorAll("[data-panel]");
      if (panels.length) {
        gsap.fromTo(panels, { clipPath: "inset(100% 0% 0% 0%)", y: 120 }, { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 1.3, stagger: 0.12, ease: "expo.out", clearProps: "clipPath,transform", scrollTrigger: { trigger: panels[0].parentElement, start: "top 82%", once: true } });
      }
    });
    return () => mm.revert();
  }, []);

  // Redraw the line whenever the page changes size (images, fonts, the pinned row, rotation)
  useEffect(() => {
    const el = root.current!;
    const ro = new ResizeObserver(() => setThread(buildThread(el, variant, palette.split(","))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [variant, palette]);

  // Only the part of the line on screen is painted, on a canvas the size of the window, so scrolling stays light.
  useEffect(() => {
    const el = root.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d");
    if (!thread || !ctx) return;
    const dots = [...el.querySelectorAll("[data-node]")];
    const head = el.querySelector<HTMLElement>("[data-head]")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { w, strands } = thread;
    const line = lineGlow(light);
    const end = strands[0].pts[strands[0].pts.length - 1].y;
    const size = () => {
      const r = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(w * r);
      cv.height = Math.round(innerHeight * r);
      ctx.setTransform(r, 0, 0, r, 0, 0);
      ctx.lineJoin = "round";
    };
    /** First point at or below a depth. The line only ever runs downwards. */
    const at = (pts: Point[], y: number) => {
      let a = 0, b = pts.length - 1;
      while (a < b) {
        const m = (a + b) >> 1;
        if (pts[m].y < y) a = m + 1;
        else b = m;
      }
      return a;
    };
    let seenTop = NaN, seenTip = NaN, tip = NaN;
    const draw = () => {
      const top = el.getBoundingClientRect().top;
      const vh = innerHeight;
      const goal = still ? end : Math.min(end, Math.max(0, vh * 0.62 - top));
      tip = Number.isNaN(tip) || Math.abs(goal - tip) < 0.3 ? goal : tip + (goal - tip) * (1 - Math.exp(-gsap.ticker.deltaRatio(60) * 0.11));
      if (top === seenTop && tip === seenTip) return;
      seenTop = top;
      seenTip = tip;
      // The canvas sticks to the window while the page scrolls past, so shift the drawing by how far it has stuck.
      const off = Math.min(Math.max(0, -top), Math.max(0, thread.h - vh));
      ctx.clearRect(0, 0, w, vh);
      if (top > vh || top + thread.h < 0) return;
      let x = 0;
      strands.forEach(({ pts, glow }, s) => {
        // Each strand trails the one before by a little, and they all arrive together.
        const y = tip - Math.min(s * 16, end - tip, tip);
        const from = Math.max(0, at(pts, off - 20) - 1);
        const to = at(pts, off + vh + 20);
        const n = at(pts, y);
        const prev = pts[Math.max(0, n - 1)], next = pts[n];
        const k = next.y > prev.y ? (y - prev.y) / (next.y - prev.y) : 1;
        const tx = prev.x + (next.x - prev.x) * k;
        x += tx / strands.length;
        const trace = (last: number, tail?: number) => {
          ctx.beginPath();
          ctx.moveTo(pts[from].x, pts[from].y - off);
          for (let i = from + 1; i <= last; i++) ctx.lineTo(pts[i].x, pts[i].y - off);
          if (tail !== undefined) ctx.lineTo(tail, y - off);
        };
        trace(to);
        ctx.strokeStyle = light ? "rgba(11,42,36,.07)" : strands.length > 1 ? "rgba(255,255,255,.035)" : "rgba(255,255,255,.08)";
        ctx.lineWidth = 2;
        ctx.stroke();
        if (n <= from) return;
        trace(Math.min(to, n - 1), n <= to ? tx : undefined);
        for (const [width, color] of strands.length === 1 ? line : glow) {
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.stroke();
        }
        if (strands.length > 1 && y > 2 && y < end - 2) {
          ctx.beginPath();
          ctx.arc(tx, y - off, w < 768 ? 2.5 : 4, 0, 7);
          ctx.fillStyle = light ? "#0b2230" : "#fff";
          ctx.fill();
        }
      });
      head.style.transform = `translate3d(${x}px,${tip}px,0)`;
      head.style.opacity = !still && tip > 4 && tip < end - 4 ? "1" : "0";
      dots.forEach((d, i) => d.toggleAttribute("data-on", tip >= thread.nodes[i].y - 4));
    };
    const onResize = () => {
      size();
      seenTop = NaN;
    };
    size();
    draw();
    gsap.ticker.add(draw);
    window.addEventListener("resize", onResize);
    return () => {
      gsap.ticker.remove(draw);
      window.removeEventListener("resize", onResize);
    };
  }, [thread, light, accent]);

  return (
    <div ref={root} className="flow relative isolate overflow-x-clip">
      <div data-layer aria-hidden className="pattern-hex pointer-events-none absolute inset-0 -z-20 opacity-45" />
      <div data-layer aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-clip">
        <canvas ref={canvas} className="sticky top-0 block h-screen w-full" />
        {thread?.nodes.map((n, i) => (
          <svg key={i} data-node viewBox="-20 -20 40 40" className="absolute size-10 -translate-x-1/2 -translate-y-1/2" style={{ left: n.x, top: n.y }}>
            <path d="M0-17 15-8.500V8.500L0 17-15 8.500V-8.500Z" />
            <path d="M0-7 6-3.500V3.500L0 7-6 3.500V-3.500Z" />
          </svg>
        ))}
        {/* The light at the tip of the line; it also warms the section it is passing */}
        <div data-head className="absolute left-0 top-0 opacity-0 will-change-transform">
          <span className="absolute -left-[420px] -top-[420px] size-[840px] bg-[radial-gradient(closest-side,rgb(var(--g-a6ec3b)/.17),rgb(var(--g-35c9b5)/.06)_55%,transparent)]" />
          {variant === "line" && <span className="absolute -left-2 -top-2 size-4 rounded-full bg-[rgb(var(--g-eaffc4))] light:bg-coral shadow-[0_0_22px_7px_rgb(var(--g-a6ec3b)/.85)]" />}
        </div>
      </div>
      {children}
    </div>
  );
}
