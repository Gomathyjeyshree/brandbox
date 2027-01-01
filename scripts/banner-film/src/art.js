// Brand artwork drawn on canvases: LED wall, stall graphics, arch panels, walker boards.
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
/** The tall printed boards the walkers carry on their backs: [top colour, bottom colour, accent, big lines, small line, picture] */
export const BOARDS = [
  ["#ff2d55", "#c4003a", "#ffd60a", ["Mega", "Sale"], "This weekend only", "burst"],
  ["#8a2be2", "#4b0fa8", "#ff6ad5", ["Grand", "Opening"], "Come celebrate with us", "balloons"],
  ["#12b76a", "#04703f", "#ffe14d", ["Fresh", "& New"], "Taste it today", "fruit"],
  ["#ff8a00", "#e04a00", "#fff1b8", ["Festive", "Offers"], "Gifts for everyone", "gift"],
  ["#0a9bf5", "#0450b4", "#7dffcf", ["Your", "Dream Home"], "Visit us now", "homes"],
];
export const board = ([c1, c2, ac, lines, small, pic]) => canvas(1024, 2800, (g, w, h) => {
  const b = g.createLinearGradient(0, 0, w * 0.4, h); b.addColorStop(0, c1); b.addColorStop(1, c2); g.fillStyle = b; g.fillRect(0, 0, w, h);
  const disc = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const cx = w / 2, cy = 1780; g.save(); g.globalAlpha = 0.13; for (let k = 0; k < 20; k += 2) { const p = (Math.PI * k) / 10, q = p + Math.PI / 10; poly(g, "#fff", [cx, cy], [cx + 2600 * Math.cos(p), cy + 2600 * Math.sin(p)], [cx + 2600 * Math.cos(q), cy + 2600 * Math.sin(q)]); } g.restore(); // rays
  for (let k = 0; k < 46; k++) { const x = (k * 0.618) % 1, y = (k * 0.7549) % 1; g.save(); g.translate(x * w, 380 + y * 1900); g.rotate(k); g.fillStyle = ["#fff", ac, "#ffd60a", "#ff7ac8"][k % 4]; g.globalAlpha = 0.8; g.fillRect(-14, -7, 28, 14); g.restore(); } // confetti
  g.fillStyle = "#fff"; g.beginPath(); g.roundRect(182, 130, w - 364, 190, 95); g.fill(); txt(g, "Your Brand", cx, 262, 116, c2, 800, "center");
  lines.forEach((s, k) => { let z = 330; g.font = `800 ${z}px ${F}`; z = Math.min(z, (z * (w - 130)) / g.measureText(s).width); g.save(); g.shadowColor = "rgba(0,0,0,.3)"; g.shadowBlur = 24; g.shadowOffsetY = 12; txt(g, s, cx, 700 + k * 310, z, k ? ac : "#fff", 800, "center"); g.restore(); });
  if (pic === "burst") { g.beginPath(); for (let k = 0; k < 36; k++) { const r = k % 2 ? 330 : 420, p = (k * Math.PI) / 18; g[k ? "lineTo" : "moveTo"](cx + r * Math.cos(p), cy + r * Math.sin(p)); } g.fillStyle = ac; g.fill(); txt(g, "50%", cx, cy + 50, 300, c2, 800, "center"); txt(g, "OFF", cx, cy + 205, 150, c2, 800, "center"); }
  if (pic === "balloons") [[-230, 60, "#ffd60a"], [230, 40, "#35e0c2"], [-110, -190, "#ff6ad5"], [130, -210, "#ff9f1c"], [0, 20, "#fff"]].forEach(([x, y, c]) => { g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 6; g.beginPath(); g.moveTo(cx + x, cy + y + 150); g.quadraticCurveTo(cx + x * 0.6, cy + 330, cx, cy + 470); g.stroke(); g.fillStyle = c; g.beginPath(); g.ellipse(cx + x, cy + y, 135, 165, 0, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.45)"; g.beginPath(); g.ellipse(cx + x - 48, cy + y - 60, 24, 44, 0.5, 0, 7); g.fill(); });
  if (pic === "fruit") { disc(cx, cy, 400, ac); disc(cx, cy, 340, "#ff8a00"); disc(cx, cy, 305, "#ffe9b0"); for (let k = 0; k < 10; k++) { const p = (k * Math.PI) / 5, q = 0.25; poly(g, "#ff9d1f", [cx + 40 * Math.cos(p), cy + 40 * Math.sin(p)], [cx + 280 * Math.cos(p - q), cy + 280 * Math.sin(p - q)], [cx + 280 * Math.cos(p + q), cy + 280 * Math.sin(p + q)]); } g.fillStyle = "#0a8f4c"; g.beginPath(); g.ellipse(cx + 250, cy - 330, 170, 72, -0.6, 0, 7); g.fill(); }
  if (pic === "gift") { g.fillStyle = "#ffe14d"; g.fillRect(cx - 310, cy - 90, 620, 480); g.fillStyle = "#fff6d0"; g.fillRect(cx - 350, cy - 190, 700, 140); g.fillStyle = "#e5114d"; g.fillRect(cx - 60, cy - 190, 120, 580); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 135, cy - 270, 145, 72, s * -0.45, 0, 7); g.fill(); } disc(cx, cy - 215, 58, "#b80a3a"); }
  if (pic === "homes") [[-400, 520, "#ffffff"], [-150, 720, "#ffd60a"], [130, 600, "#7dffcf"]].forEach(([x, t, c]) => { g.fillStyle = c; g.fillRect(cx + x, cy + 400 - t, 260, t); g.fillStyle = "#0450b4"; for (let r = 0; r < Math.floor((t - 60) / 105); r++) for (let q = 0; q < 3; q++) g.fillRect(cx + x + 32 + q * 72, cy + 450 - t + r * 105, 50, 62); });
  g.fillStyle = "#fff"; g.fillRect(0, 2400, w, 400); poly(g, ac, [0, 2400], [w, 2345], [w, 2425], [0, 2425]); let z = 110; g.font = `800 ${z}px ${F}`; z = Math.min(z, (z * (w - 120)) / g.measureText(small).width); txt(g, small, cx, 2640, z, c2, 800, "center");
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
  g.restore();
}
const clamp01 = (x) => Math.min(1, Math.max(0, x));
