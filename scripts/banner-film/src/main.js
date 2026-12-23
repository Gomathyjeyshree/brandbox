import * as THREE from "three";
import { Engine } from "./engine.js";
const P = new URLSearchParams(location.search), W = +(P.get("w") || 1600), H = +(P.get("h") || 900);
await Promise.all(["800", "700", "600"].map((w) => document.fonts.load(`${w} 40px PJS`, "BRANDBOX")));
const E = new Engine(W, H), tl = new THREE.TextureLoader(); const g = E.r.getContext(), x = g.getExtension("WEBGL_debug_renderer_info"); window.gpu = x && g.getParameter(x.UNMASKED_RENDERER_WEBGL);
const T = async (n, rep, srgb) => { const t = await tl.loadAsync(`/assets/tex/${n}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 16; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const maps = async (n, rep) => ({ diff: await T(n + "_diff", rep, true), nor: await T(n + "_nor_gl", rep), rough: await T(n + "_rough", rep) });
const M = { concrete: await maps("brushed_concrete", 24), asphalt: await maps("asphalt_02", 1), floor: await maps("concrete_floor_worn_001", 6) };
const cache = (window.W = {}); window.THREE = THREE; window.E = E; const make = { stage: async () => (await import("./stage.js")).stageWorld(E, M), stall: async () => (await import("./stall.js")).stallWorld(E, M), street: async () => (await import("./street.js")).streetWorld(E, M) };
const world = (n) => (cache[n] ??= (async () => { const w = await make[n](); if (n !== "stall") { const { loadVan } = await import("./van.js"); const v = await loadVan(); w.setVan?.(v); } return w; })());
/** render frame of world n at local time t with s samples, post as out/<set>/<file> */
window.shot = async (n, t, s, file, dt = { stage: 0.002, stall: 0.002, street: 0.0008 }[n]) => {
  const w = await world(n), nx = { stage: "stall", stall: "street" }[n];
  if (nx && t > 0.94) { // what the screen shows: the first frame of the next world
    const v = await world(nx); if (!w.next) { const A = new THREE.WebGLRenderTarget(Math.round(H * 16 / 9), H, { type: THREE.HalfFloatType, depthBuffer: false }); const e2 = E.acc, r2 = E.rt, f2 = E.refl; const TW = A.width; E.acc = new THREE.WebGLRenderTarget(TW, H, { type: THREE.FloatType, depthBuffer: false }); E.rt = new THREE.WebGLRenderTarget(TW, H, { type: THREE.HalfFloatType }); E.refl = new THREE.WebGLRenderTarget(TW >> 1, H >> 1, { type: THREE.HalfFloatType });
      E.r.setRenderTarget(E.acc); E.r.setClearColor(0, 0); E.r.clear(); const N = 24; E.clamp = v.clamp; for (let i = 0; i < N; i++) { v.forceAspect = W / H; E.sample(v, 0, i, N, E.rt); E.blit(E.rt.texture, 1 / N); } v.forceAspect = 0; w.next = E.acc.texture; w.nextEx = v.exposure ?? 1; E.acc = e2; E.rt = r2; E.refl = f2; w.portal.material.map = w.next; w.portal.material.needsUpdate = true; }
    w.portal.material.color.setScalar(w.nextEx / (w.exposure ?? 1)); }
  const t0 = performance.now(); E.frame(w, t, s, dt); const b = await new Promise((r) => E.r.domElement.toBlob(r, "image/jpeg", 0.95)); await fetch(`/out/${file}`, { method: "POST", body: b }); return Math.round(performance.now() - t0) + "ms tris " + E.r.info.render.triangles;
};
window.ready = true;
