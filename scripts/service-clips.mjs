// Makes the short looping clips and photos of the services from the client photos in public/gallery (scripts/import-photos.mjs).
// Slow camera moves over the photos, dissolving into each other, and the last one back into the first.
// Run: node scripts/service-clips.mjs <path to ffmpeg> [clip name ...]
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, renameSync } from "node:fs";
import sharp from "sharp";

const [ffmpeg = "ffmpeg", ...only] = process.argv.slice(2);
const FPS = 30, HOLD = 2.6, FADE = 0.7; // seconds each photo stays, and how long two of them overlap

// A shot is one photo, or several upright ones side by side. from/to: [centre x, centre y, zoom], as parts of the photo;
// zoom 1 fills the frame.
const one = (img, from, to) => [{ img, from, to }];
const row = (...imgs) => imgs.map((img, i) => ({ img, from: [0.5, i % 2 ? 0.42 : 0.56, 1.1], to: [0.5, i % 2 ? 0.56 : 0.42, 1.1] }));
// The three plain moves, for photos whose subject sits at height y
const near = (img, y = 0.5) => one(img, [0.5, y, 1], [0.5, y, 1.13]);
const back = (img, y = 0.5) => one(img, [0.5, y, 1.13], [0.5, y, 1]);
const pan = (img, y = 0.5) => one(img, [0.44, y, 1.12], [0.56, y, 1.12]);

/**
 * `big` clips play on the service cards and rows and also get a small version; the "-film" ones open from the play button;
 * the rest belong to the brand touchpoints on the home page. Shot names for the first kind are in serviceMedia.ts.
 */
const CLIPS = {
  events: { big: true, shots: [near("ev-mufg-awards", 0.45), pan("ev-kirloskar-wide"), near("ev-snowflake-audience", 0.48), back("ev-crif-gala", 0.5), pan("ev-mufg-dance", 0.45), near("ev-baazar-festive-meet")] },
  branding: { big: true, shots: [near("br-eternity-facade", 0.45), pan("br-viveks-facade"), row("br-uni-terra", "br-kajaria-screen", "br-kajaria-studio"), back("br-crocs-facade", 0.4), near("br-malabar-bridge", 0.6)] },
  exhibitions: { big: true, shots: [near("st-3m", 0.42), pan("st-elcon"), back("st-holard", 0.48), pan("st-essrl", 0.42), near("st-campa-bison", 0.52), back("st-kvb-front", 0.52)] },
  activation: { big: true, shots: [near("act-prince-boards", 0.5), pan("act-taco-bell-van", 0.5), back("act-utt-team", 0.5), row("act-milkshake-kiosk", "act-polycab-desk", "act-indusind-promo"), near("act-madhavaram-boards", 0.55)] },

  "campaign-identity": { shots: [near("br-malabar-bridge-close", 0.4), back("br-malabar-tower-close", 0.45), row("br-malabar-arch", "br-malabar-atrium", "br-malabar-mall")] },
  "environmental-graphics": { shots: [near("br-crocs-counter-side", 0.6), row("br-crocs-checkout", "br-uni-terra", "br-kajaria-vitronite-pillar"), pan("br-kajaria-vitronite-wall"), back("ev-snowflake-build-booth", 0.55)] },
  "promotional-collateral": { shots: [row("ev-brides-standee-outdoor", "ev-brides-standee", "act-milkshake-kiosk"), near("act-tata-backdrop", 0.6), pan("act-madhavaram-boards-close", 0.6)] },
  "creative-direction": { shots: [near("about-stage-wide", 0.5), pan("ev-rigging", 0.45), back("ev-mufg-hall", 0.5), near("ev-kirloskar-purple", 0.55)] },

  "branding-film": { shots: [near("br-eternity-facade", 0.45), back("br-eternity-letters", 0.45), row("br-kajaria-screen", "br-uni-terra", "br-kajaria-studio"), pan("br-kajaria-vitronite-wall"), near("br-kajaria-vitronite-slabs"), pan("br-kajaria-vitronite-outdoor"), back("br-crocs-facade", 0.4), near("br-crocs-counter", 0.55), pan("br-viveks-facade"), near("br-viveks-building", 0.55), back("br-malabar-bridge", 0.6), row("br-malabar-arch", "br-malabar-mall", "br-malabar-atrium"), near("br-malabar-tower", 0.45), pan("ev-malabar-opening", 0.55), near("br-provident-hoarding", 0.55), pan("br-provident-wall", 0.4), back("br-site-hoardings", 0.4)] },
  "exhibitions-film": { shots: [near("st-3m", 0.42), pan("st-elcon"), pan("st-tenco"), back("st-holard", 0.48), near("st-essrl", 0.42), pan("st-hpl", 0.5), near("st-tricolite", 0.55), back("st-u-flex", 0.4), pan("st-remedies", 0.55), near("st-dr-reddys", 0.55), back("st-campa-bison", 0.52), near("st-kvb-front", 0.52), pan("st-kvb-corner", 0.55), near("st-home-fest-desk", 0.6)] },
  "activation-film": { shots: [near("act-prince-boards"), pan("act-madhavaram-boards", 0.55), near("act-taco-bell-van"), back("act-taco-bell-highway", 0.62), pan("act-taco-bell-street", 0.5), near("act-utt-team"), row("act-milkshake-kiosk", "act-polycab-desk", "act-indusind-promo"), pan("act-campa-team", 0.55), near("act-reebok-store", 0.45), back("act-timeless-homes-team", 0.5), near("act-tata-backdrop-side", 0.5)] },
};

async function load(img, w, h) {
  // One and a third times the frame, so the moves stay sharp
  const { width, height } = await sharp(`public/gallery/${img}.jpg`).metadata();
  const k = Math.max(w / width, h / height), up = Math.min(1.35, Math.max(1.1, 1 / k));
  const { data, info } = await sharp(`public/gallery/${img}.jpg`).resize(Math.ceil(width * k * up), Math.ceil(height * k * up), { fit: "fill", kernel: "lanczos3" })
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
    "-c:v", "libx264", "-preset", "slow", "-crf", `${crf}`, "-g", "60", "-threads", "2", "-movflags", "+faststart", `${file}.part.mp4`], { stdio: ["pipe", "inherit", "inherit"] });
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
  renameSync(`${file}.part.mp4`, file); // a half-made clip never reaches the site
}

/** The photo shown before the clip starts: its first photo on its own. */
async function still(shots, w, h, file) {
  const p = shots[0][0];
  const parts = shots[0], GAP = 16, pw = Math.floor((w - GAP * (parts.length - 1)) / parts.length), out = Buffer.alloc(w * h * 3, 255);
  for (const [n, q] of parts.entries()) draw(out, w, n * (pw + GAP), pw, h, await load(q.img, pw, h), q.from);
  await sharp(out, { raw: { width: w, height: h, channels: 3 } }).jpeg({ quality: 88, mozjpeg: true }).toFile(file);
  return p.img;
}

mkdirSync("public/reels", { recursive: true });
const wanted = Object.entries(CLIPS).filter(([name]) => !only.length || only.includes(name));
for (const [name, { shots }] of wanted) await still(shots, 1920, 1080, `public/reels/${name}.jpg`);
for (const [name, { shots, big }] of wanted) {
  const [w, h] = big ? [1920, 1080] : [1280, 720]; // the film window is 1100 wide
  await clip(name, shots, w, h, 25, `public/reels/${name}.mp4`);
  if (big) await clip(name, shots, 960, 720, 28, `public/reels/${name}-sm.mp4`);
  console.log(name);
}
