import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
/** progress of t between a and b, eased */
export const seg = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const outq = (t, a, b) => { const x = clamp((t - a) / (b - a)); return 1 - Math.pow(1 - x, 3); };
export const back = (t, a, b, s = 1.1) => { const x = clamp((t - a) / (b - a)) - 1; return 1 + x * x * ((s + 1) * x + s); };
export const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
/** smooth camera path: keys [{t, p:[x,y,z], l:[x,y,z], fov, s:[sx,sy]}] with Catmull-Rom interpolation */
export function path(keys, t) {
  const n = keys.length; let i = 0; while (i < n - 2 && t > keys[i + 1].t) i++;
  const k = [keys[Math.max(0, i - 1)], keys[i], keys[i + 1], keys[Math.min(n - 1, i + 2)]];
  const h = k[2].t - k[1].t, x = clamp((t - k[1].t) / h);
  const c = (g) => {
    const [a, b, d, e] = k.map(g);
    const m1 = i === 0 ? 0 : ((d - a) / (k[2].t - k[0].t)) * h, m2 = i === n - 2 ? 0 : ((e - b) / (k[3].t - k[1].t)) * h;
    const x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * b + (x3 - 2 * x2 + x) * m1 + (-2 * x3 + 3 * x2) * d + (x3 - x2) * m2;
  };
  return { p: [0, 1, 2].map((j) => c((q) => q.p[j])), l: [0, 1, 2].map((j) => c((q) => q.l[j])), fov: c((q) => q.fov ?? 40), s: [0, 1].map((j) => c((q) => (q.s ?? [0, 0])[j])) };
}
const Y = new THREE.Vector3(0, 1, 0);
export function rod(a, b, r, sides = 8) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const g = new THREE.CylinderGeometry(r, r, L, sides, 1);
  g.applyMatrix4(new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(Y, d.normalize()), new THREE.Vector3(1, 1, 1)));
  return g;
}
export function box(w, h, d, x = 0, y = 0, z = 0, ry = 0) { const g = new THREE.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y, z); return g; }
export const merge = (l) => mergeGeometries(l.map((g) => (g.index ? g.toNonIndexed() : g)), false);
/** square box truss along +Y, centred on x/z */
export function truss(len, w = 0.4, r = 0.026) {
  const h = w / 2, c = [[-h, -h], [h, -h], [h, h], [-h, h]], l = [];
  c.forEach(([x, z]) => l.push(rod([x, 0, z], [x, len, z], r)));
  const n = Math.max(1, Math.round(len / 0.5)), s = len / n;
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) {
    const a = c[k], b = c[(k + 1) % 4]; l.push(rod([a[0], i * s, a[1]], [b[0], (i + 1) * s, b[1]], r * 0.45, 5));
    l.push(rod([a[0], i * s, a[1]], [b[0], i * s, b[1]], r * 0.45, 5));
  }
  c.forEach((a, k) => { const b = c[(k + 1) % 4]; l.push(rod([a[0], len, a[1]], [b[0], len, b[1]], r * 0.6, 5)); });
  return merge(l);
}
export function mesh(g, m, o = {}) { const x = new THREE.Mesh(g, m); x.castShadow = o.cast ?? true; x.receiveShadow = o.recv ?? true; if (o.p) x.position.set(...o.p); if (o.r) x.rotation.set(...o.r); return x; }
export function rbox(w, h, d, r = 0.03) { // rounded box
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2.01, h / 2.01);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 0.012, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -d / 2 + 0.006); return g;
}
