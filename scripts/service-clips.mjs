// Makes the short looping clips and photos of the services from real client work in public/portfolio.
// Slow camera moves over the photos, dissolving into each other, and the last one back into the first.
// Run: node scripts/service-clips.mjs <path to ffmpeg> [clip name ...]
import { spawn } from "node:child_process";
import { once } from "node:events";
import sharp from "sharp";

const [ffmpeg = "ffmpeg", ...only] = process.argv.slice(2);
const FPS = 30, HOLD = 2.6, FADE = 0.7; // seconds each photo stays, and how long two of them overlap

// A shot is one photo, or several upright ones side by side. from/to: [centre x, centre y, zoom], as parts of the photo;
// zoom 1 fills the frame.
const one = (img, from, to) => [{ img, from, to }];
const row = (...imgs) => imgs.map((img, i) => ({ img, from: [0.5, i % 2 ? 0.42 : 0.56, 1.1], to: [0.5, i % 2 ? 0.56 : 0.42, 1.1] }));
const CLIPS = {
  "work-events": [
    one("workday-unwind-stage", [0.5, 0.5, 1], [0.5, 0.52, 1.13]),
    one("soft-suave-13-years", [0.42, 0.42, 1.12], [0.58, 0.42, 1.12]),
    one("live-band-night", [0.62, 0.5, 1.16], [0.5, 0.5, 1]),
    one("leap-conference", [0.5, 0.48, 1], [0.5, 0.46, 1.14]),
    one("colgate-ballroom-2", [0.56, 0.5, 1.12], [0.44, 0.5, 1.12]),
  ],
  "work-branding": [
    one("kajaria-eternity-facade", [0.5, 0.5, 1], [0.48, 0.45, 1.14]),
    one("uni-terra-wall", [0.5, 0.44, 1.16], [0.5, 0.44, 1]),
    one("vista-heights-letters", [0.44, 0.5, 1.06], [0.56, 0.5, 1.06]),
    row("brides-of-india-standee", "visala-pylon", "yale-digital-safe"),
    one("kajaria-prima-reception", [0.58, 0.45, 1.12], [0.48, 0.45, 1]),
  ],
  "work-exhibitions": [
    one("psg-stall-front", [0.5, 0.45, 1], [0.54, 0.45, 1.13]),
    one("shruti-stall", [0.5, 0.36, 1.1], [0.5, 0.58, 1.1]),
    one("praj-stall", [0.42, 0.52, 1.12], [0.56, 0.52, 1.12]),
    one("beadco-stall", [0.5, 0.3, 1.1], [0.5, 0.3, 1]),
    one("kvb-stall", [0.5, 0.5, 1], [0.5, 0.48, 1.14]),
  ],
  "work-activation": [
    one("home-fest-walking-boards", [0.44, 0.55, 1.08], [0.56, 0.55, 1.08]),
    one("btl-mall-kiosk", [0.62, 0.5, 1], [0.66, 0.5, 1.12]),
    row("btl-value-month", "btl-qr-stand", "btl-car-display"),
    one("btl-insta-pickup", [0.5, 0.4, 1], [0.5, 0.38, 1.1]),
  ],
  "promotional-collateral": [
    row("brides-of-india-standee", "btl-value-month", "btl-whiskas"),
    one("yale-digital-safe", [0.5, 0.5, 1], [0.5, 0.42, 1.12]),
    one("home-fest-walking-boards", [0.34, 0.5, 1.35], [0.46, 0.5, 1.35]),
  ],
};

async function load(img, w, h) {
  // One and a third times the frame, so the moves stay sharp
  const { width, height } = await sharp(`public/portfolio/${img}.jpg`).metadata();
  const k = Math.max(w / width, h / height), up = Math.min(1.35, Math.max(1.1, 1 / k));
  const { data, info } = await sharp(`public/portfolio/${img}.jpg`).resize(Math.ceil(width * k * up), Math.ceil(height * k * up), { fit: "fill", kernel: "lanczos3" })
    .sharpen({ sigma: 0.8, m1: 0.4, m2: 1.4 }).modulate({ saturation: 1.05 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, W: info.width, H: info.height, up };
}

/** Draws the part of the photo seen from `cam` into the frame, between pixels where needed so slow moves do not shake. */
function draw(out, FW, x0, w, h, p, cam) {
  const step = p.up / cam[2], sw = w * step, sh = h * step;
  const left = Math.min(Math.max(cam[0] * p.W - sw / 2, 0), p.W - sw - 1), top = Math.min(Math.max(cam[1] * p.H - sh / 2, 0), p.H - sh - 1);
  const xi = new Int32Array(w), xf = new Int32Array(w);
  for (let x = 0; x < w; x++) { const s = Math.max(0, left + x * step); xi[x] = Math.floor(s) * 3; xf[x] = (s % 1) * 256; }
  for (let y = 0; y < h; y++) {
    const s = Math.max(0, top + y * step), a = Math.floor(s) * p.W * 3, b = a + p.W * 3, v = Math.floor((s % 1) * 256);
    let o = (y * FW + x0) * 3;
    for (let x = 0; x < w; x++) {
      const i = xi[x], f = xf[x];
      for (let c = 0; c < 3; c++, o++) {
        const t = p.data[a + i + c] * (256 - f) + p.data[a + i + 3 + c] * f, u = p.data[b + i + c] * (256 - f) + p.data[b + i + 3 + c] * f;
        out[o] = (t * (256 - v) + u * v) >> 16;
      }
    }
  }
}

async function clip(name, shots, w, h, crf, file) {
  const GAP = Math.round(w / 240) * 2, LEN = HOLD + FADE;
  const total = Math.round(shots.length * HOLD * FPS);
  const enc = spawn(ffmpeg, ["-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${w}x${h}`, "-r", `${FPS}`, "-i", "-", "-an", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-c:v", "libx264", "-preset", "slow", "-crf", `${crf}`, "-g", "60", "-threads", "3", "-movflags", "+faststart", file], { stdio: ["pipe", "inherit", "inherit"] });
  const photos = new Map();
  const shot = async (i, t) => {
    // Upright photos: three to a wide frame, two to a narrow one
    const parts = shots[i].slice(0, w / h > 1.5 ? 3 : 2), pw = Math.floor((w - GAP * (parts.length - 1)) / parts.length);
    if (!photos.has(i)) photos.set(i, await Promise.all(parts.map((p) => load(p.img, pw, h))));
    const out = Buffer.alloc(w * h * 3, 255), u = t / LEN;
    parts.forEach((p, n) => draw(out, w, n * (pw + GAP), n === parts.length - 1 ? w - n * (pw + GAP) - (w - parts.length * pw - GAP * (parts.length - 1)) : pw, h, photos.get(i)[n], p.from.map((a, k) => a + (p.to[k] - a) * u)));
    return out;
  };
  for (let f = 0; f < total; f++) {
    const t = f / FPS, i = Math.floor(t / HOLD), into = t - i * HOLD, prev = (i + shots.length - 1) % shots.length;
    let frame = await shot(i, into);
    if (into < FADE) {
      const before = await shot(prev, HOLD + into), e = into / FADE, m = Math.round(e * e * (3 - 2 * e) * 256);
      for (let k = 0; k < frame.length; k++) frame[k] = (before[k] * (256 - m) + frame[k] * m) >> 8;
    } else for (const k of photos.keys()) if (k !== i) photos.delete(k);
    if (!enc.stdin.write(frame)) await once(enc.stdin, "drain");
  }
  enc.stdin.end();
  const [code] = await once(enc, "close");
  if (code) throw new Error(`${name}: ffmpeg stopped with ${code}`);
}

/** The photo shown before the clip starts: its first photo on its own. */
async function still(shots, w, h, file) {
  const p = shots[0][0];
  const parts = shots[0], GAP = 16, pw = Math.floor((w - GAP * (parts.length - 1)) / parts.length), out = Buffer.alloc(w * h * 3, 255);
  for (const [n, q] of parts.entries()) draw(out, w, n * (pw + GAP), pw, h, await load(q.img, pw, h), q.from);
  await sharp(out, { raw: { width: w, height: h, channels: 3 } }).jpeg({ quality: 88, mozjpeg: true }).toFile(file);
  return p.img;
}

for (const [name, shots] of Object.entries(CLIPS)) {
  if (only.length && !only.includes(name)) continue;
  const work = name.startsWith("work-");
  await clip(name, shots, work ? 1920 : 1280, work ? 1080 : 720, 24, `public/video/${name}.mp4`);
  if (work) await clip(name, shots, 960, 720, 27, `public/video/${name}-sm.mp4`);
  await still(shots, 1920, 1080, work ? `public/showcase/${name}.jpg` : `public/video/${name}.jpg`);
  console.log(name);
}
