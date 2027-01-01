// Joins the rendered frames into the looping videos the site plays, plus their first frame, shown while they load:
// node scripts/banner-film/encode.mjs <folder with desk/, phone/ and social/> <path to ffmpeg>
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [src, ffmpeg = "ffmpeg"] = process.argv.slice(2);
const OUT = "public/film/home-5", FPS = 24, FADE = 0.6, SOCIAL = 5;
fs.mkdirSync(OUT, { recursive: true });
const run = (...args) => {
  const r = spawnSync(ffmpeg, ["-v", "error", "-y", ...args], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
};

for (const [from, to, size, crop] of [
  ["desk", "wide", "1600:900", ""],
  ["phone", "tall", "720:1280", "crop=ih*9/16:ih,"],
]) {
  const dir = path.join(src, from);
  if (!fs.existsSync(dir)) continue;
  const n = fs.readdirSync(dir).filter((f) => /^\d{4}\.jpg$/.test(f)).length, film = n / FPS;
  const a = film - FADE, b = a + SOCIAL - FADE; // where the phone feed fades in, and where the film starts again
  const file = path.join(OUT, `${to}.mp4`);
  // The film, the phone feed, then the film's first moment again; cutting FADE off the front makes the loop seamless.
  const graph =
    `[0:v]scale=${size},format=yuv420p,settb=AVTB,split[f][g];[g]trim=0:${FADE + 0.1},setpts=PTS-STARTPTS[again];` +
    `[1:v]${crop}scale=${size},format=yuv420p,settb=AVTB,trim=0:${SOCIAL},setpts=PTS-STARTPTS[social];` +
    `[f][social]xfade=duration=${FADE}:offset=${a}[x];[x][again]xfade=duration=${FADE}:offset=${b},trim=${FADE}:${b + FADE},setpts=PTS-STARTPTS[v]`;
  run("-framerate", `${FPS}`, "-i", path.join(dir, "%04d.jpg"), "-framerate", `${FPS}`, "-i", path.join(src, "social/%04d.jpg"), "-filter_complex", graph, "-map", "[v]", "-an",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "slow", "-crf", to === "wide" ? "24" : "25", "-g", "48", "-threads", "4", "-movflags", "+faststart", file);
  run("-i", file, "-frames:v", "1", "-q:v", "4", path.join(OUT, `${to}.jpg`));
  console.log(to, n, "frames", (film + SOCIAL - 2 * FADE).toFixed(1) + "s", (fs.statSync(file).size / 1e6).toFixed(1) + "MB");
}
