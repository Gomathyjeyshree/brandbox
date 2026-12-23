// Turns rendered frames into the WebP files the site plays: node scripts/banner-film/encode.mjs <folder with desk/ and phone/>
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
const src = process.argv[2];
for (const [from, to] of [["desk", "wide"], ["phone", "tall"]]) {
  const a = path.join(src, from), b = path.join("public/film/home-1", to);
  if (!fs.existsSync(a)) continue;
  fs.mkdirSync(b, { recursive: true });
  const files = fs.readdirSync(a).filter((f) => f.endsWith(".jpg") && !fs.existsSync(path.join(b, f.replace(".jpg", ".webp"))));
  const work = async () => { while (files.length) { const f = files.shift(); await sharp(path.join(a, f)).webp({ quality: f === "000.jpg" ? 80 : 72, effort: 5 }).toFile(path.join(b, f.replace(".jpg", ".webp"))); } };
  await Promise.all([work(), work(), work()]);
  const all = fs.readdirSync(b); console.log(to, all.length, "frames", (all.reduce((s, f) => s + fs.statSync(path.join(b, f)).size, 0) / 1e6).toFixed(1), "MB");
}
