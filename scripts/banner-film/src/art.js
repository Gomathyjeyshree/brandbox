// Brand artwork drawn on canvases: logo, LED wall, stall graphics, arch panels, walker board.
import * as THREE from "three";
export const SEG = ["#fec951", "#3fbfae", "#33a6a2", "#245d8b", "#ef4a40", "#f58342"];
export const INK = "#0b1f22", LIME = "#a6ec3b", TEAL = "#009592";
const F = "PJS";
export function canvas(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); draw(g, w, h); return c; }
export function tex(c, o = {}) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; Object.assign(t, o); return t; }
const pt = (r, i) => { const a = (Math.PI / 3) * i - Math.PI / 2; return [r * Math.cos(a), r * Math.sin(a)]; };
export function mark(g, x, y, R, o = {}) { // hexagon mark, R = outer radius
  const r = (R * 29) / 47; g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot);
  SEG.forEach((c, i) => { const p = [pt(R, i), pt(R, i + 1), pt(r, i + 1), pt(r, i)]; g.beginPath(); p.forEach((q, k) => (k ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fillStyle = c; g.strokeStyle = c; g.lineWidth = R * 0.012; g.globalAlpha = o.seg ? o.seg(i) : 1; g.fill(); g.stroke(); });
  g.globalAlpha = 1;
  if (o.core !== false) { g.beginPath(); for (let i = 0; i < 6; i++) g[i ? "lineTo" : "moveTo"](...pt(r * 0.985, i)); g.closePath(); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = "#9fb3c1"; g.lineWidth = R * 0.022; [1, 3, 5].forEach((i) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(...pt(r * 0.98, i)); g.stroke(); }); }
  g.restore();
}
export function word(g, x, y, s, c1 = "#fff", c2 = "#19b8b2", align = "left") {
  g.save(); g.font = `800 ${s}px ${F}`; g.textBaseline = "middle"; const a = g.measureText("BRAND").width, b = g.measureText("BOX").width; const x0 = align === "center" ? x - (a + b) / 2 : x;
  g.fillStyle = c1; g.fillText("BRAND", x0, y); g.fillStyle = c2; g.fillText("BOX", x0 + a, y); g.restore(); return a + b;
}
export function lock(g, cx, cy, s, c1, c2) { // mark + wordmark centred
  g.font = `800 ${s}px ${F}`; const w = g.measureText("BRANDBOX").width, R = s * 0.86, gap = s * 0.42, T = R * 1.74 + gap + w; mark(g, cx - T / 2 + R * 0.87, cy, R); word(g, cx - T / 2 + R * 1.74 + gap, cy + s * 0.03, s, c1, c2);
}
export function txt(g, s, x, y, size, col = "#fff", w = 700, align = "left") { g.font = `${w} ${size}px ${F}`; g.fillStyle = col; g.textAlign = align; g.textBaseline = "alphabetic"; g.fillText(s, x, y); g.textAlign = "left"; }
export function poly(g, col, ...p) { g.fillStyle = col; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fill(); }
export function tick(g, x, y, r) { g.fillStyle = LIME; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = r * 0.28; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(x - r * 0.42, y + r * 0.02); g.lineTo(x - r * 0.1, y + r * 0.36); g.lineTo(x + r * 0.46, y - r * 0.34); g.stroke(); }
export const board = () => canvas(1024, 1640, (g, w, h) => {
  const b = g.createLinearGradient(0, 0, w, h); b.addColorStop(0, "#0c262a"); b.addColorStop(1, "#081518"); g.fillStyle = b; g.fillRect(0, 0, w, h);
  poly(g, "#0e8f88", [0, h * 0.95], [w, h * 0.72], [w, h], [0, h]); poly(g, LIME, [w * 0.05, h], [w, h * 0.79], [w, h]);
  txt(g, "Meet", 100, 330, 200, "#fff", 700); txt(g, "your next", 100, 530, 180, "#fff", 700); txt(g, "favourite", 100, 725, 200, LIME, 800); txt(g, "brand.", 100, 930, 200, LIME, 800);
  txt(g, "Try it. Love it.", 104, 1080, 84, "#e8f5f2", 600);
});
/** a printed panel in the campaign look, for the arch */
export const panel = (w0, h0, draw) => canvas(w0, h0, (g, w, h) => { const b = g.createLinearGradient(0, 0, w, h); b.addColorStop(0, "#0c2a2d"); b.addColorStop(1, "#0a1d20"); g.fillStyle = b; g.fillRect(0, 0, w, h); draw(g, w, h); });
/** LED wall: content depends on s (seconds) and mode 0 test / 2 show; say = the two lines on it */
export function led(g, w, h, s, mode, say = ["Your brand.", "Live."]) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  if (mode === 0) { ["#f4f4f4", "#fec951", "#19b8b2", LIME, "#ef4a40", "#245d8b"].forEach((c, i) => { g.fillStyle = c; g.fillRect((i * w) / 6, 0, w / 6 + 1, h); }); g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(((s * 0.6) % 1) * w, 0, w * 0.05, h); g.restore(); return; }
  const b = g.createRadialGradient(w / 2, h * 0.5, 10, w / 2, h * 0.5, w * 0.7); b.addColorStop(0, "#0e6a62"); b.addColorStop(0.5, "#083a3b"); b.addColorStop(1, "#031214"); g.fillStyle = b; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { // sweeping ribbons
    g.beginPath(); for (let x = 0; x <= w; x += 16) { const y = h * (0.62 + 0.035 * i) + Math.sin(x / (150 + i * 14) + s * 1.7 + i * 0.5) * h * (0.09 + 0.012 * i) - (x / w) * h * 0.22; g[x ? "lineTo" : "moveTo"](x, y); }
    g.strokeStyle = [LIME, "#19b8b2", "#fec951"][i % 3]; g.globalAlpha = 0.65 - i * 0.05; g.lineWidth = 5; g.stroke();
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 40; i++) { const x = ((i * 137.5) % 100) / 100, y = (((i * 61.8) % 100) / 100 + s * 0.05 * (1 + (i % 3))) % 1; g.globalAlpha = 0.5; g.fillStyle = i % 2 ? LIME : "#7ff0e0"; g.beginPath(); g.arc(x * w, (1 - y) * h, 2 + (i % 4), 0, 7); g.fill(); }
  g.globalAlpha = 1; const u = clamp01(s * 0.55), e = (a) => 1 - Math.pow(1 - clamp01((u - a) / 0.45), 3); // the lines slide up, one after another
  [[say[0], 0.44, "#fff", 0], [say[1], 0.66, LIME, 0.25]].forEach(([line, y, col, a]) => { const p = e(a); g.globalAlpha = p; txt(g, line, w / 2, h * (y + 0.12 * (1 - p)), h * 0.215, col, 800, "center"); });
  g.globalAlpha = 0.9 * e(0.5); lock(g, w / 2, h * 0.86, h * 0.045, "#fff", "#2ed6cf");
  g.restore();
}
const clamp01 = (x) => Math.min(1, Math.max(0, x));
