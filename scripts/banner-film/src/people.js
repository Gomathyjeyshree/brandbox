import * as THREE from "three";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
const PX = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const mgr = new THREE.LoadingManager(); mgr.setURLModifier((u) => (/\.(tga|jpg|png|bmp|psd)$/i.test(u) && !u.startsWith("/assets") ? PX : u));
const fbx = new FBXLoader(mgr), tl = new THREE.TextureLoader(); const A = {}, C = {};
const T = async (u, srgb) => { const t = await tl.loadAsync(u); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export async function anim(n) { return (C[n] ??= (async () => { const f = await fbx.loadAsync(`/assets/anim/${n}.fbx`); return f.animations[0]; })()); }
export async function avatar(n, tint = {}, tweak) {
  return (A[n + (tweak ? "*" : "")] ??= (async () => {
    const list = (await (await fetch(`/ls/assets/av/${n}`)).json()).filter((x) => /\.(jpg|png)$/.test(x)); const f = await fbx.loadAsync(`/assets/av/${n}/m.fbx`); const M = {}; const bad = []; f.traverse((o) => { if (o.isLight) bad.push(o); }); bad.forEach((o) => o.removeFromParent());
    for (const x of list) if (/_color/.test(x)) { const k = x.match(/_(\w+?)_color/)[1]; let map = await T(`/assets/av/${n}/${x}`, true); if (tweak) map = tweak(k, map) || map; const nx = list.find((y) => y.includes(`_${k}_normal`));
      M[k] = new THREE.MeshStandardMaterial({ map, roughness: k === "head" ? 0.62 : 0.78, envMapIntensity: 0.7, color: tint[k] ?? 0xffffff, normalMap: nx ? await T(`/assets/av/${n}/${nx}`) : null, ...(k === "opacity" ? { alphaTest: 0.35, side: THREE.DoubleSide } : {}) }); }
    f.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; const pick = (m) => { const k = Object.keys(M).find((k) => m.name.toLowerCase().includes(k)); return M[k] || M.body; }; o.material = Array.isArray(o.material) ? o.material.map(pick) : pick(o.material); } });
    return f;
  })());
}
/** a person with one motion; pose(seconds) */
export async function person(n, a, o = {}) {
  const src = await avatar(n, o.tint, o.tweak), clip = await anim(a); const m = clone(src); m.scale.setScalar((o.scale ?? 1) * 0.01); const g = new THREE.Group(); g.add(m);
  const mix = new THREE.AnimationMixer(m); mix.clipAction(clip).play(); g.userData = { mix, clip, m, off: o.off ?? 0, rate: o.rate ?? 1 };
  g.pose = (s) => { const d = clip.duration; mix.setTime((((s * g.userData.rate + g.userData.off) % d) + d) % d); }; g.pose(0); return g;
}
