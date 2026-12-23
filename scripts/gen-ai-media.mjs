/**
 * Generates the site's AI imagery with Pollinations (free models) into public/ai/,
 * including the hero "stage build" frame sequence (each frame edited from the previous one so the venue stays the same).
 * Needs POLLINATIONS_KEY in .env. Re-running skips files that already exist; pass --force to redo, or names to redo some:
 *   node scripts/gen-ai-media.mjs [--force] [name ...]
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "public", "ai");
const env = Object.fromEntries(
  fs.readFileSync(path.join(ROOT, ".env"), "utf8").split(/\r?\n/).filter((l) => /^\w+=/.test(l)).map((l) => {
    const i = l.indexOf("=");
    return [l.slice(0, i), l.slice(i + 1).trim().replace(/^"|"$/g, "")];
  }),
);
const KEY = env.POLLINATIONS_KEY;
if (!KEY) {
  console.error("POLLINATIONS_KEY is missing from .env");
  process.exit(1);
}
const API = "https://gen.pollinations.ai";
const GEN_MODEL = process.env.GEN_MODEL || "black-forest-labs/flux.1.1-pro";
const EDIT_MODEL = process.env.EDIT_MODEL || "black-forest-labs/flux.1-kontext-pro";
const args = process.argv.slice(2);
const force = args.includes("--force");
const only = args.filter((a) => !a.startsWith("--"));
fs.mkdirSync(OUT, { recursive: true });

const PHOTO = "professional event photography, photorealistic, natural skin tones, sharp focus, high detail, 35mm lens, no text, no logos, no watermark";

const STILLS = {
  "svc-corporate": "a corporate conference in a grand Indian hotel ballroom, wide stage with a large LED backdrop in teal and navy, a speaker at a lit podium, audience seated at round tables, elegant lighting",
  "svc-live": "a live music concert at night in India, band performing on a big truss stage, moving-head beams in yellow, teal and coral, haze, crowd silhouettes with raised hands",
  "svc-activation": "a brand activation in a busy Indian shopping mall, smiling promoters offering product samples at a colourful pop-up kiosk, shoppers engaging, bright atrium",
  "svc-production": "event production crew rigging aluminium truss and an LED video wall inside an exhibition hall, technicians on ladders, lighting console in the foreground, work lights",
  "svc-branding": "a modern retail showroom facade at dusk with large illuminated 3D signage, backlit glass panels and environmental graphics in yellow, teal and coral",
  "about-team": "a young Indian creative events team collaborating around a table with stage design sketches, mood boards and a laptop, warm modern studio, candid",
  "about-moment": "an audience at an awards night giving a standing ovation, warm stage lights, confetti in the air, shallow depth of field",
};

// The stage being built, step by step, in one hall from one camera position.
const BUILD = [
  ["build-1", null, "wide shot of an empty modern indoor event hall in India, bare polished concrete floor, high black ceiling with work lights on, crew members wheeling black flight cases and unloading equipment, blueprint plans on a table in the foreground, early morning"],
  ["build-2", "build-1", "Keep the same hall and exact camera angle. Crew members are now assembling a wide black stage deck platform in the centre of the hall with tools, some stage panels already in place, flight cases open around them."],
  ["build-3", "build-2", "Keep the same hall, camera and stage deck. Add tall silver aluminium truss towers at both sides of the stage and a top truss being hoisted on chain motors, crew on ladders tightening bolts with wrenches."],
  ["build-4", "build-3", "Keep the same hall, camera, stage and truss. Mount a large LED video wall made of panels at the back of the stage, hang line-array speakers from the truss and fix moving-head lights along the top truss. Lights still off, work lights only."],
  ["build-5", "build-4", "Keep the same hall, camera, stage, truss, LED wall and speakers. The house lights go dark and the show lighting turns on: bright moving-head beams in teal, warm yellow, coral and blue cut through light haze, the LED wall glows with abstract colourful hexagon visuals."],
  ["build-6", "build-5", "Keep the same stage, lighting and LED wall exactly. The hall is now full of a cheering audience seen from behind in silhouette, hands raised, confetti falling, concert atmosphere."],
];

async function getImage(prompt, w, h, seed) {
  const url = `${API}/image/${encodeURIComponent(`${prompt}, ${PHOTO}`)}?model=${encodeURIComponent(GEN_MODEL)}&width=${w}&height=${h}&seed=${seed}&nologo=true`;
  return fetchBytes(url, { headers: { Authorization: `Bearer ${KEY}` } });
}

async function editImage(srcFile, prompt, seed) {
  const b64 = fs.readFileSync(srcFile).toString("base64");
  const res = await fetchJson(`${API}/v1/images/edits`, {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: EDIT_MODEL, prompt: `${prompt} Photorealistic, same lens and composition, no text, no logos.`, image: `data:image/jpeg;base64,${b64}`, seed, response_format: "url" }),
  });
  const item = res.data?.[0];
  if (item?.b64_json) return Buffer.from(item.b64_json, "base64");
  if (item?.url) return fetchBytes(item.url, {});
  throw new Error("edit returned no image: " + JSON.stringify(res).slice(0, 300));
}

async function fetchBytes(url, init, tries = 4) {
  for (let i = 1; ; i++) {
    const r = await fetch(url, { ...init, signal: AbortSignal.timeout(300_000) }).catch((e) => ({ ok: false, status: 0, text: async () => String(e) }));
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    const msg = (await r.text()).slice(0, 300);
    if (i >= tries || [400, 401, 402, 403].includes(r.status)) throw new Error(`HTTP ${r.status}: ${msg}`);
    await new Promise((s) => setTimeout(s, 8000 * i));
  }
}
async function fetchJson(url, init, tries = 4) {
  return JSON.parse((await fetchBytes(url, init, tries)).toString("utf8"));
}

const want = (n) => (only.length ? only.includes(n) : true) && (force || only.includes(n) || !fs.existsSync(path.join(OUT, n + ".jpg")));
const save = (n, buf) => {
  fs.writeFileSync(path.join(OUT, n + ".jpg"), buf);
  console.log("✓", n, Math.round(buf.length / 1024), "KB");
};

let failed = 0;
for (const [n, p] of Object.entries(STILLS)) {
  if (!want(n)) continue;
  try {
    save(n, await getImage(p, 1600, 1200, 11));
  } catch (e) {
    failed++;
    console.error("✗", n, e.message);
  }
}
for (const [n, from, p] of BUILD) {
  if (!want(n)) continue;
  try {
    save(n, from ? await editImage(path.join(OUT, from + ".jpg"), p, 7) : await getImage(p, 1920, 1088, 7));
  } catch (e) {
    failed++;
    console.error("✗", n, e.message);
    break; // later frames depend on this one
  }
}
if (fs.existsSync(path.join(OUT, "build-6.jpg"))) fs.copyFileSync(path.join(OUT, "build-6.jpg"), path.join(OUT, "hero-show.jpg"));
process.exit(failed ? 1 : 0);
