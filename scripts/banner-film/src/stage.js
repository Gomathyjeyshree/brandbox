import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { clamp, lerp, seg, outq, back, hash, path, truss, mesh, box, merge, rod, rbox } from "./util.js";
import * as art from "./art.js";
import { groundMaterial } from "./engine.js";
import { person } from "./people.js";
RectAreaLightUniformsLib.init();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const std = (c, r = 0.5, m = 0, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
export const LW = 11.2, LH = 6.3, LY = 5.15, LZ = -2.6; // LED wall size and centre
const DECK = 1.25;
function beamMat(color) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) }, k: { value: 1 }, s: { value: 0 } },
    vertexShader: "varying vec3 n,e,w;varying float y;void main(){y=1.-uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-p.xyz;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*p;}",
    fragmentShader: "varying vec3 n,e,w;varying float y;uniform vec3 c;uniform float k,s;float h(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.7)))*43758.5);}float N(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){float f=pow(abs(dot(normalize(n),normalize(e))),2.2);float a=f*pow(1.-y,1.6)*(.55+.75*N(w*.7+vec3(s*.3,-s*.12,0.)));gl_FragColor=vec4(c*a*k,1.);}" });
}
export async function stageWorld(E, maps) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 400), W = { name: "stage", scene, camera: cam, clamp: 5, bloom: 0.3 };
  const day = await E.sky("shanghai_riverside", 4, 90);
  scene.add(day.box); day.box.visible = true; const RY = 0.72; day.box.rotation.y = RY; scene.environment = day.env; scene.environmentRotation.set(0, RY, 0); const sd = E.sunDir(day).applyAxisAngle(new THREE.Vector3(0, 1, 0), RY); window.sunS = sd.toArray();
  const mix3 = (a, b, c, x, y) => a.map((v, i) => lerp(lerp(v, b[i], x), c[i], y));
  const sun = (W.sun = new THREE.DirectionalLight(0xffffff, 1)); sun.userData = { dir: [sd.x, Math.max(0.34, sd.y), sd.z], c: [0, 2, 3], soft: 0.035 }; const sky = (W.skyLight = new THREE.DirectionalLight(0xcfe0ff, 1)); sky.userData.c = [0, 2, 5];
  for (const [l, z] of [[sun, 17], [sky, 17]]) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); const c = l.shadow.camera; c.left = c.bottom = -z; c.right = c.top = z; c.near = 1; c.far = 95; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.03; scene.add(l, l.target); }
  const gm = groundMaterial(maps.concrete, { color: 0xb9bcbd, refl: 0.75, blur: 0.035, fade: [26, 44], n: 0.8, env: 0.7 });
  const ground = mesh(new THREE.PlaneGeometry(100, 100).rotateX(-Math.PI / 2), gm, { cast: false }); ground.renderOrder = -5; scene.add(ground); W.ground = [ground];

  // ── materials ──
  const alu = std(0xc9ced2, 0.32, 0.9), black = std(0x0b0c0e, 0.55, 0.2), rubber = std(0x15171a, 0.85), ply = std(0x1a1d20, 0.42, 0, { envMapIntensity: 0.8 }), skirt = std(0x07100f, 0.9);
  // floor marks: tape outline of the stage
  const tape = new THREE.MeshStandardMaterial({ color: 0xa6ec3b, roughness: 0.7, emissive: 0xa6ec3b, emissiveIntensity: 0.25 });
  const mk = []; for (let i = 0; i < 14; i++) { const x = -6.6 + i * 1.015; mk.push(box(0.6, 0.006, 0.07, x, 0.012, 4.6), box(0.6, 0.006, 0.07, x, 0.012, -4.6)); } for (let i = 0; i < 9; i++) { const z = -4.1 + i * 1.02; mk.push(box(0.07, 0.006, 0.6, 7.1, 0.012, z), box(0.07, 0.006, 0.6, -7.1, 0.012, z)); }
  [[-7.7, -4.3], [7.7, -4.3], [-7.7, 4.3], [7.7, 4.3]].forEach(([x, z]) => mk.push(box(0.9, 0.006, 0.06, x, 0.012, z), box(0.06, 0.006, 0.9, x, 0.012, z)));
  const marks = mesh(merge(mk), tape, { cast: false }); scene.add(marks);
  // ── deck ──
  const deck = []; const mg = merge([box(1.98, 0.09, 1.98, 0, -0.045, 0)]), fg = merge([...[-0.96, 0.96].flatMap((x) => [box(0.06, 0.12, 1.98, x, -0.14, 0), box(1.98, 0.12, 0.06, 0, -0.14, x)]), ...[-0.9, 0.9].flatMap((x) => [-0.9, 0.9].map((z) => rod([x, -DECK, z], [x, -0.1, z], 0.03))), rod([-0.9, -DECK + 0.1, 0.9], [0.9, -0.2, 0.9], 0.018), rod([0.9, -DECK + 0.1, -0.9], [0.9, -0.2, 0.9], 0.018)]);
  for (let x = 0; x < 7; x++) for (let z = 0; z < 4; z++) { const g = new THREE.Group(); g.add(mesh(mg, ply), mesh(fg, alu)); g.userData = { x: -6 + x * 2, z: -3 + z * 2, k: (3 - z) * 0.12 + Math.abs(x - 3) * 0.16 + hash(x * 7 + z) * 0.12 }; deck.push(g); scene.add(g); }
  const sk = mesh(new THREE.PlaneGeometry(14, DECK - 0.1), skirt, { p: [0, (DECK - 0.1) / 2, 4.02] }), edge = mesh(box(14.02, 0.05, 0.05), new THREE.MeshStandardMaterial({ color: 0x223018, emissive: 0xa6ec3b, emissiveIntensity: 0 }), { p: [0, DECK - 0.03, 4.02] }); scene.add(sk, edge);
  const steps = new THREE.Group(); for (let i = 0; i < 4; i++) steps.add(mesh(box(2.4, 0.06, 0.34), ply, { p: [0, 0.3 * (i + 1), 5.25 - i * 0.32] })); steps.add(mesh(merge([rod([-1.15, 0, 5.5], [-1.15, 1.2, 4.1], 0.03), rod([1.15, 0, 5.5], [1.15, 1.2, 4.1], 0.03)]), alu)); scene.add(steps);
  // ── towers + roof ──
  const TH = 10.2, towers = []; const secG = truss(2.04, 0.5);
  [[-7.7, -4.3], [7.7, -4.3], [-7.7, 4.3], [7.7, 4.3]].forEach(([x, z], ti) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.add(mesh(box(1.3, 0.1, 1.3, 0, 0.05, 0), black)); for (let i = 0; i < 5; i++) { const s = mesh(secG, alu); s.userData.i = i; g.add(s); } g.userData.ti = ti; towers.push(g); scene.add(g); });
  const roof = new THREE.Group(); scene.add(roof); const tx = truss(15.9, 0.55), tz = truss(9.1, 0.55); tx.rotateZ(Math.PI / 2); tz.rotateX(Math.PI / 2);
  [-4.3, 0.2, 4.3].forEach((z) => roof.add(mesh(tx, alu, { p: [7.95, 0, z] }))); [-7.7, 7.7].forEach((x) => roof.add(mesh(tz, alu, { p: [x, 0, -4.55] })));
  // canopy
  const can = mesh(new THREE.PlaneGeometry(16.6, 10, 24, 12).rotateX(-Math.PI / 2), std(0x0e1a1b, 0.8, 0, { side: THREE.DoubleSide }), { p: [0, 0.55, 0] }); { const p = can.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 0.7 * (1 - Math.pow(p.getX(i) / 8.3, 2)) + 0.03 * Math.sin(p.getX(i) * 5)); can.geometry.computeVertexNormals(); } roof.add(can);
  const banC = art.canvas(2048, 200, (g, w, h) => { g.fillStyle = "#0b1f22"; g.fillRect(0, 0, w, h); art.poly(g, art.LIME, [0, 0], [220, 0], [120, h], [0, h]); art.poly(g, "#0e8f88", [220, 0], [300, 0], [200, h], [120, h]); art.poly(g, art.LIME, [w, 0], [w - 120, 0], [w - 220, h], [w, h]); art.lock(g, w / 2, h / 2, 100, "#fff", "#19b8b2"); });
  const ban = mesh(new THREE.PlaneGeometry(9, 0.88), new THREE.MeshStandardMaterial({ map: art.tex(banC), roughness: 0.7, emissiveMap: art.tex(banC), emissive: 0xffffff, emissiveIntensity: 0 }), { p: [0, 0.05, 4.66] }); roof.add(ban);
  // ── moving heads ──
  const heads = [], hb = merge([box(0.34, 0.12, 0.26, 0, 0, 0), box(0.05, 0.3, 0.16, -0.17, -0.18, 0), box(0.05, 0.3, 0.16, 0.17, -0.18, 0)]), hh = new THREE.CylinderGeometry(0.12, 0.15, 0.34, 16); const BC = [0xa6ec3b, 0x35d6cd, 0xffffff, 0x4aa8ff, 0xfec951];
  const mkHead = (parent, x, y, z, up, i) => { const g = new THREE.Group(); g.position.set(x, y, z); if (up) g.rotation.x = Math.PI; g.add(mesh(hb, black)); const p = new THREE.Group(); p.position.y = -0.3; g.add(p); p.add(mesh(hh, black)); const lens = mesh(new THREE.CircleGeometry(0.115, 20).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0 }), { p: [0, -0.175, 0], cast: false }); p.add(lens);
    const L = up ? 17 : 13, cg = new THREE.CylinderGeometry(0.1, up ? 0.85 : 1.15, L, 28, 1, true); cg.translate(0, -L / 2 - 0.17, 0); const bm = new THREE.Mesh(cg, beamMat(BC[i % 5])); bm.frustumCulled = false; bm.renderOrder = 5; p.add(bm); parent.add(g); heads.push({ g, p, lens, bm, up, i, x }); };
  for (let i = 0; i < 9; i++) mkHead(roof, -6.4 + i * 1.6, -0.42, 4.3, false, i); for (let i = 0; i < 7; i++) mkHead(roof, -6 + i * 2, -0.42, 0.2, false, i + 3); for (let i = 0; i < 8; i++) mkHead(scene, (i < 4 ? -6.6 : 5.1) + (i % 4) * 0.5, DECK + 0.08, -1.6 + (i % 2) * 0.5, true, i);
  // ── LED wall ──
  const ledC = art.canvas(1280, 720, () => {}), ledT = art.tex(ledC); ledT.minFilter = THREE.LinearFilter; ledT.generateMipmaps = false; const NX = 14, NY = 7, pw = LW / NX, ph = LH / NY, panels = []; const ledM = new THREE.MeshBasicMaterial({ map: ledT, toneMapped: false });
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const g = new THREE.Group(), f = new THREE.PlaneGeometry(pw - 0.006, ph - 0.006), uv = f.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, (x + uv.getX(i)) / NX, (y + uv.getY(i)) / NY); const q = mesh(f, ledM, { p: [0, 0, 0.05], cast: false, recv: false }); g.add(mesh(box(pw - 0.004, ph - 0.004, 0.09), black), q); g.userData = { x: -LW / 2 + (x + 0.5) * pw, y: LY - LH / 2 + (y + 0.5) * ph, k: y / NY * 0.55 + Math.abs(x - 6.5) / 14 * 0.35 + hash(x + y * 31) * 0.1 }; panels.push(g); scene.add(g); }
  const full = mesh(new THREE.PlaneGeometry(LW, LH), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true }), { p: [0, LY, LZ + 0.062], cast: false, recv: false }); full.visible = false; full.renderOrder = 3; scene.add(full); W.portal = full;
  const wallFrame = mesh(merge([box(LW + 0.3, 0.14, 0.2, 0, LY + LH / 2 + 0.07, 0), box(LW + 0.3, 0.14, 0.2, 0, LY - LH / 2 - 0.07, 0), box(0.14, LH, 0.2, -LW / 2 - 0.07, LY, 0), box(0.14, LH, 0.2, LW / 2 + 0.07, LY, 0)]), black, { p: [0, 0, LZ] }); scene.add(wallFrame);
  const area = new THREE.RectAreaLight(0x9ff5d8, 0, LW, LH); area.position.set(0, LY, LZ + 0.1); area.lookAt(0, LY - 1, 20); scene.add(area);
  // ── PA, monitors, barrier, cases ──
  const pa = []; [-1, 1].forEach((s) => { const g = new THREE.Group(); for (let i = 0; i < 9; i++) { const c = mesh(rbox(1.15, 0.36, 0.55, 0.04), black); const a = i * i * 0.0065; c.position.set(0, -i * 0.38, 0.02 * i * i * 0.4 - i * 0.02); c.rotation.x = a * 1.2; const gr = mesh(new THREE.PlaneGeometry(1.06, 0.29), std(0x1b1f22, 0.6, 0.4), { p: [0, 0, 0.279] }); c.add(gr); g.add(c); } g.position.x = s * 9.15; g.position.z = 4.2; g.userData.s = s; pa.push(g); scene.add(g); const arm = mesh(truss(2.2, 0.35).rotateZ(-s * Math.PI / 2), alu, { p: [s * 7.7, 0, 4.3] }); roof.add(arm); });
  const subs = []; [-1, 1].forEach((s) => [0, 1, 2, 3].forEach((i) => { const c = mesh(rbox(1.1, 0.62, 0.8, 0.03), black); c.add(mesh(new THREE.PlaneGeometry(1.0, 0.52), std(0x202428, 0.5, 0.5), { p: [0, 0, 0.405] })); c.userData = { x: s * (3.2 + (i % 2) * 1.16), y: 0.32 + (i > 1 ? 0.64 : 0), i }; c.position.z = 4.75; subs.push(c); scene.add(c); }));
  const bar = []; { const l = []; l.push(rod([-1, 1.1, 0], [1, 1.1, 0], 0.025), rod([-1, 0.1, 0], [1, 0.1, 0], 0.025), rod([-1, 0, 0], [-1, 1.1, 0], 0.025), rod([1, 0, 0], [1, 1.1, 0], 0.025), box(2, 0.02, 0.9, 0, 0.02, 0.45)); for (let i = 1; i < 14; i++) l.push(rod([-1 + i / 7, 0.1, 0], [-1 + i / 7, 1.1, 0], 0.009, 5)); const g = merge(l); for (let i = 0; i < 9; i++) { const m = mesh(g, alu); m.position.set(-8.2 + i * 2.05, 0, 7.2); bar.push(m); scene.add(m); } }
  const caseG = (w, h, d) => { const g = new THREE.Group(); g.add(mesh(rbox(w, h, d, 0.02), std(0x0f1c1e, 0.5, 0.1), { p: [0, h / 2 + 0.13, 0] })); const e = []; [-1, 1].forEach((a) => [-1, 1].forEach((b) => { e.push(box(0.035, h, 0.035, (a * w) / 2, h / 2 + 0.13, (b * d) / 2), box(w, 0.035, 0.035, 0, h / 2 + 0.13 + (a * h) / 2, (b * d) / 2), box(0.035, 0.035, d, (a * w) / 2, h / 2 + 0.13 + (b * h) / 2, 0)); })); g.add(mesh(merge(e), alu)); const wh = []; [-1, 1].forEach((a) => [-1, 1].forEach((b) => wh.push(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 14).rotateZ(Math.PI / 2).translate(a * (w / 2 - 0.12), 0.06, b * (d / 2 - 0.12))))); g.add(mesh(merge(wh), rubber));
    const lc = art.canvas(512, 200, (c, W2, H2) => { c.fillStyle = "#0f1c1e"; c.fillRect(0, 0, W2, H2); art.lock(c, W2 / 2, H2 / 2, 56, "#fff", "#19b8b2"); }); g.add(mesh(new THREE.PlaneGeometry(w * 0.8, w * 0.3125), std(0xffffff, 0.6, 0, { map: art.tex(lc) }), { p: [0, h / 2 + 0.13, d / 2 + 0.008], cast: false })); return g; };
  const cases = [[4.7, 9.0, 1.3, 0.75, 0.7, -0.35], [6.2, 8.3, 1.2, 0.95, 0.7, 0.2], [5.4, 7.2, 0.9, 0.6, 0.6, 0.5], [-3.2, 7.6, 1.2, 0.7, 0.7, 0.3], [8.3, 6.0, 1.4, 1.1, 0.75, -0.6]].map(([x, z, w, h, d, r]) => { const c = caseG(w, h, d); c.position.set(x, 0, z); c.rotation.y = r; scene.add(c); return c; });
  const top = caseG(1, 0.5, 0.6); top.position.set(6.25, 1.1, 8.3); top.rotation.y = 0.35; scene.add(top); cases.push(top);
  // truss sections waiting on the ground
  const pile = []; for (let i = 0; i < 5; i++) { const m = mesh(truss(3, 0.42).rotateZ(Math.PI / 2), alu, { p: [2.2 + (i % 3) * 0.06, 0.24 + (i > 2 ? 0.44 : 0), 6.6 + (i % 3) * 0.5] }); m.rotation.y = 0.08 * (i - 2); pile.push(m); scene.add(m); }
  // ── lights ──
  const key = new THREE.SpotLight(0xfff0dc, 0, 40, 0.3, 0.6, 1.6); key.position.set(-3, 9.6, 13); key.target.position.set(0, 1.6, 1.4); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02; scene.add(key, key.target);
  const cols = [[0xa6ec3b, -6, 9.4, 3.6, -3, 0, 0], [0x2fd0ff, 6, 9.4, 3.6, 3, 0, 0], [0xfec951, 0, 9.4, -3, 0, 0, 12], [0x35d6cd, -5, 9.4, 3, -3, 0, 15], [0x7a6cff, 5, 9.4, 3, 4, 0, 15]].map(([c, x, y, z, a, b, d]) => { const l = new THREE.SpotLight(c, 0, 45, 0.62, 0.9, 1.5); l.position.set(x, y, z); l.target.position.set(a, b, d); scene.add(l, l.target); return l; });
  const work = new THREE.SpotLight(0xffd9a0, 0, 45, 0.9, 0.9, 1.4); work.position.set(9, 7, 11); work.target.position.set(0, 1, 0); scene.add(work, work.target);

  // ── people ──
  const add = async (n, a, x, z, ry, o = {}) => { const p = await person(n, a, o); p.position.set(x, o.y ?? 0, z); p.rotation.y = ry; p.userData.o = o; scene.add(p); return p; };
  const C2 = "Construction_Male_02", C4 = "Construction_Male_04";
  const crew = [await add(C2, "m_gestic_talk_neutral_01", 2.7, 8.6, -2.2), await add(C4, "m_idle_look_around_01", 1.6, 7.9, 1.2, { off: 1 }), await add(C4, "m_walk_neutral", -9, 5.6, 1.57, { walk: [1.35, 0], off: 0.4 }), await add(C2, "m_idle_look_around_01", 5.6, 5.9, 2.7, { off: 2 }), await add(C2, "m_gestic_presentation_right_01", -4.6, 6.4, 2.8, { off: 1 })];
  const host = await add("Business_Male_02", "m_gestic_presentation_right_01", 0, 1.9, 0, { y: DECK, off: 1.2 });
  const who = ["Male_Adult_10", "Female_Adult_05", "Male_Adult_06", "Female_Adult_01", "Male_Adult_12", "Female_Adult_03", "Male_Adult_08"]; const crowd = [];
  for (let i = 0; i < 56; i++) { const n = who[i % 7], f = n[0] === "F", row = Math.floor(i / 11), x = -8 + (i % 11) * 1.6 + (row % 2) * 1.0 + (hash(i) - 0.5) * 0.7, z = 8.3 + row * 1.25 + (hash(i + 50) - 0.5) * 0.5; const an = (f ? ["f_cheer_01", "f_cheer_03", "f_claphands_01"] : ["m_cheer_01", "m_cheer_03", "m_claphands_01", "m_dancing_cool"])[Math.floor(hash(i + 9) * (f ? 3 : 4))]; const p = await add(n, an, x, z, Math.PI + (hash(i + 3) - 0.5) * 0.5 - x * 0.03, { off: hash(i + 77) * 6, scale: 0.95 + hash(i + 5) * 0.1 }); p.userData.k = hash(i + 21); crowd.push(p); }
  W.van = null; W.setVan = (v) => { v.position.set(-15.5, 0, -9); v.rotation.y = 0.5; scene.add(v); W.van = v; };
  W.noReflect = [];

  // ── timeline: t 0..1 ──
  const keys = [
    { t: 0, p: [-7.5, 1.35, 17.5], l: [0.5, 1.9, 0], fov: 40, s: [0.17, 0.05] }, { t: 0.16, p: [-8.6, 1.9, 16.2], l: [0, 2.2, 0], fov: 40, s: [0.17, 0.02] }, { t: 0.34, p: [-3.5, 3.0, 18.5], l: [0, 3.9, 0], fov: 42, s: [0.12, 0.02] },
    { t: 0.52, p: [5.8, 2.6, 18.6], l: [0, 4.4, 0], fov: 43, s: [0.12, 0.0] }, { t: 0.68, p: [5.6, 4.6, 21.5], l: [0, 4.5, 0], fov: 42, s: [0.13, 0] }, { t: 0.84, p: [-1.4, 3.1, 19.8], l: [0, 4.7, 0], fov: 41, s: [0.13, 0] }, { t: 0.92, p: [-0.3, 3.9, 14.2], l: [0, 4.95, 0], fov: 40, s: [0.05, 0] }, { t: 1, p: [0, LY, LZ + 0.062 + 1], l: [0, LY, LZ], fov: 40 }];
  let lastLed = "";
  W.update = (t, q) => {
    const portrait = q.aspect < 1, sec = t * 26; // film seconds
    // time of day: day → dusk → night, mixed sample by sample
    const n1 = seg(t, 0.42, 0.57), n2 = seg(t, 0.55, 0.67);
    day.box.material.color.setRGB(...mix3([0.92, 0.92, 0.92], [0.42, 0.25, 0.24], [0.016, 0.026, 0.062], n1, n2)); scene.environmentIntensity = lerp(lerp(0.6, 0.24, n1), 0.018, n2);
    sun.color.setRGB(...mix3([1, 0.86, 0.68], [1, 0.45, 0.2], [0.2, 0.25, 0.5], n1, n2)); sun.intensity = lerp(lerp(4.4, 2.0, n1), 0.12, n2); sky.intensity = lerp(lerp(1.0, 0.5, n1), 0.1, n2); sky.color.setRGB(...mix3([0.8, 0.88, 1], [0.75, 0.62, 0.95], [0.3, 0.42, 0.95], n1, n2)); W.exposure = lerp(lerp(1.0, 1.15, n1), 1.0, n2);
    // build
    marks.visible = q.a > seg(t, 0.2, 0.26) || t < 0.2;
    deck.forEach((g) => { const a = 0.05 + g.userData.k * 0.13, p = back(t, a, a + 0.075, 0.9); g.visible = t > a; g.position.set(g.userData.x, DECK + (1 - p) * 4.2, g.userData.z + (1 - p) * 1.5); g.rotation.set((1 - p) * 0.35, 0, (1 - p) * 0.25 * (hash(g.userData.x + g.userData.z * 9) - 0.5)); });
    const sp = outq(t, 0.24, 0.3); sk.visible = edge.visible = sp > 0; sk.scale.y = Math.max(0.001, sp); sk.position.y = DECK - 0.1 - (sp * (DECK - 0.1)) / 2; steps.visible = t > 0.25; steps.position.z = (1 - outq(t, 0.25, 0.31)) * 5;
    towers.forEach((g) => { const a = 0.17 + g.userData.ti * 0.012; g.visible = t > a; g.children.forEach((c) => { if (c.userData.i == null) return; const b = a + 0.01 + c.userData.i * 0.028, p = outq(t, b, b + 0.045); c.visible = t > b; c.position.y = 0.1 + c.userData.i * 2.04 + (1 - p) * 3; c.rotation.y = (1 - p) * 1.2; }); });
    const rh = seg(t, 0.37, 0.5), ra = outq(t, 0.31, 0.37); roof.visible = t > 0.31; roof.position.y = lerp(lerp(5, 2.3, ra), TH - 0.35, rh); roof.scale.x = lerp(0.6, 1, ra);
    can.visible = t > 0.44; can.scale.z = Math.max(0.01, outq(t, 0.44, 0.51)); ban.visible = t > 0.5; ban.position.x = (1 - outq(t, 0.5, 0.55)) * -9; ban.material.emissiveIntensity = 0.9 * n2;
    pile.forEach((m, i) => (m.visible = t < 0.18 + i * 0.03)); cases.forEach((c, i) => (c.visible = q.a > seg(t, 0.6 + i * 0.008, 0.64 + i * 0.008)));
    panels.forEach((g) => { const a = 0.42 + g.userData.k * 0.12, p = back(t, a, a + 0.05, 0.7); g.visible = t > a && t < 0.985; g.position.set(g.userData.x, g.userData.y + (1 - p) * 0.6, LZ + (1 - p) * 4); g.rotation.set(0, (1 - p) * -1.3, 0); }); wallFrame.visible = t > 0.53;
    pa.forEach((g) => { const p = outq(t, 0.47, 0.56); g.visible = t > 0.47; g.position.y = lerp(3.4, TH - 1.1, p); }); subs.forEach((c) => { const a = 0.48 + c.userData.i * 0.012, p = back(t, a, a + 0.05); c.visible = t > a; c.position.x = c.userData.x + (1 - p) * Math.sign(c.userData.x) * 5; c.position.y = c.userData.y; });
    bar.forEach((m, i) => { const a = 0.54 + i * 0.006; m.visible = t > a; m.position.y = (1 - outq(t, a, a + 0.03)) * 1.5; });
    // power
    const on = t < 0.575 ? 0 : t < 0.6 ? (Math.sin(t * 2400) > -0.2 ? 0.8 : 0.1) : 1, show = seg(t, 0.64, 0.72), mode = t < 0.63 ? 0 : 2, ls = mode ? (t - 0.63) * 26 : sec;
    const k = `${mode}|${ls.toFixed(2)}`; if (on && k !== lastLed) { art.led(ledC.getContext("2d"), 1280, 720, ls, mode); ledT.needsUpdate = true; lastLed = k; } ledM.color.setScalar(on * (mode ? 1.6 : 0.7)); area.intensity = on * lerp(0.8, 4.2, n2); edge.material.emissiveIntensity = on * 3;
    heads.forEach((h) => { const st = clamp((t - 0.585 - h.i * 0.006) / 0.02), e = st * lerp(0.35, 1, n2) * (1 - seg(t, 0.91, 0.955)), a = sec * (0.55 + (h.i % 3) * 0.12) + h.i * 0.9; if (h.up) { h.p.rotation.z = Math.sin(a) * 0.35 + (h.x < 0 ? -0.15 : 0.15); h.p.rotation.x = 0.25 + Math.sin(a * 0.7) * 0.25; } else { h.p.rotation.z = Math.sin(a) * 0.55; h.p.rotation.x = -0.35 + Math.cos(a * 0.8) * 0.4; } h.g.visible = h.up ? t > 0.5 : true; h.bm.visible = e > 0; h.bm.material.uniforms.k.value = e * (h.up ? 0.34 : 0.36) * lerp(0.4, 1, n2); h.bm.material.uniforms.s.value = sec; h.lens.material.color.set(BC[h.i % 5]).multiplyScalar(e * 7); });
    key.intensity = show * 380; cols.forEach((l, i) => { l.intensity = show * (i < 2 ? 420 : 110) * (0.75 + 0.25 * Math.sin(sec * 1.6 + i * 1.7)); }); work.intensity = seg(t, 0.44, 0.54) * (1 - n2) * 260;
    // people: crew by day, crowd fades in with the night
    crew.forEach((p, i) => { p.visible = t < 0.66 && q.a > seg(t, 0.56 + i * 0.012, 0.62 + i * 0.012); if (!p.visible) return; p.pose(sec * 1.0); const w = p.userData.o.walk; if (w) { p.position.x = -9 + ((sec * w[0]) % 14); } });
    host.visible = q.b < seg(t, 0.64, 0.68) * (1 - seg(t, 0.9, 0.935)); if (host.visible) host.pose(sec); crowd.forEach((p) => { p.visible = q.b < seg(t, 0.585 + p.userData.k * 0.06, 0.63 + p.userData.k * 0.06) && t < 0.97; if (p.visible) p.pose(sec); });
    if (W.van) W.van.visible = q.a > seg(t, 0.55, 0.62);
    // camera
    const c = path(keys, t), z = portrait ? 1.34 : 1; cam.position.set(...c.p); cam.fov = c.fov;
    if (portrait) { const f = 1 - seg(t, 0.86, 1); cam.position.x *= lerp(1, 0.85, f); cam.position.z = lerp(c.p[2], c.p[2] * z + 1.5, f); cam.fov = lerp(40, 54, f); c.s = [0, 0.13 * (1 - seg(t, 0.5, 0.75))]; }
    const pu = seg(t, 0.92, 1); if (pu > 0) { const D = LH / 2 / Math.tan((40 * Math.PI) / 360), a = c.p[2]; cam.fov = lerp(cam.fov, 40, pu); cam.position.z = lerp(portrait ? cam.position.z : 14.2 - 0 * a, LZ + 0.062 + D * 0.985, seg(t, 0.92, 1)); cam.position.x = lerp(-0.3, 0, pu); cam.position.y = lerp(3.9, LY, pu); }
    cam.lookAt(...c.l); if (t >= 0.999) { cam.position.set(0, LY, cam.position.z); cam.lookAt(0, LY, LZ); }
    cam.userData.shift = c.s; cam.userData.aperture = 0.022 * (1 - pu); cam.userData.focus = Math.max(4, cam.position.distanceTo(V(0, 3, 1)));
    // the LED wall opens into the next world
    const op = seg(t, 0.945, 0.985); full.visible = op > 0 && !!full.material.map; full.material.opacity = op;
  };
  W.finalCam = { fov: 40 }; 
  return W;
}
