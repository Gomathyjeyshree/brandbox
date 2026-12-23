import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { mesh } from "./util.js";
import * as art from "./art.js";
let P; export const loadVan = async () => { P ??= new GLTFLoader().loadAsync("/assets/van/van.glb"); return build((await P).scene); };
const K = 0.0252;
/** branded box van: faces +z, wheels on y=0, metres. userData.drive(z) turns the wheels. */
function build(src) {
  const root = new THREE.Group(), wheels = {}; src.updateMatrixWorld(true);
  const M = new THREE.Matrix4().makeScale(K, K, K).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2));
  src.traverse((o) => {
    if (!o.isMesh) return; const g = o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(M, o.matrixWorld)); const m = o.material.clone(); m.envMapIntensity = 1;
    if (o.name.startsWith("BODY")) { m.color.set(0xf1f4f2); m.metalness = 0; m.roughness = 0.32; m.normalScale?.set(0.15, 0.15); m.onBeforeCompile = (s) => { // white cab with a lime and teal sweep
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 lp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nlp=position;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 lp;").replace("#include <color_fragment>", "#include <color_fragment>\nif(lp.z>1.2&&lp.y<2.75){float d=lp.y-(1.42-(lp.z-1.2)*.62);if(d<0.)diffuseColor.rgb=vec3(.36,.78,.05);else if(d<.12)diffuseColor.rgb=vec3(.0,.3,.29);}else if(lp.y>2.755){diffuseColor.rgb=vec3(.85);}else diffuseColor.rgb=vec3(.012,.045,.052);"); }; }
    if (/^GLASS/.test(o.name)) { m.color.set(0x0c1618); m.opacity = 0.86; m.roughness = 0.04; m.metalness = 0.55; m.envMapIntensity = 2.2; }
    if (/PLASTIC/.test(o.name)) { m.metalness = 0; m.color.set(0x101214); m.roughness = 0.6; }
    if (/LIGHTS_LIGHT_/.test(o.name)) { m.emissive = new THREE.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = 0.35; m.metalness = 0.2; }
    if (/TIRE/.test(o.name)) { m.metalness = 0; m.color.setScalar(0.75); m.roughness = 0.9; }
    if (/RIM/.test(o.name)) { m.metalness = 0.75; m.roughness = 0.35; }
    const w = o.name.match(/^wheel_0?0?(\d)/); if (w) { const k = w[1]; g.computeBoundingBox(); const p = (wheels[k] ??= new THREE.Group()); if (/TIRE/.test(o.name)) { const c = g.boundingBox.getCenter(new THREE.Vector3()); p.position.set(0, c.y, c.z); } p.add(mesh(g, m)); return; }
    root.add(mesh(g, m));
  });
  Object.values(wheels).forEach((p) => { p.children.forEach((c) => c.geometry.translate(0, -p.position.y, -p.position.z)); root.add(p); });
  const gloss = { roughness: 0.28, metalness: 0, envMapIntensity: 0.9 }; const W = 171.5 * K, H = 70 * K, zc = -39.7 * K, yc = 73 * K;
  const side = (s) => { const c = art.wrap(s > 0); const q = mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: art.tex(c), ...gloss }), { p: [s * 47.05 * K, yc, zc], r: [0, (s * Math.PI) / 2, 0], cast: false }); root.add(q); };
  side(1); side(-1);
  root.add(mesh(new THREE.PlaneGeometry(88 * K, 25.8 * K), new THREE.MeshStandardMaterial({ map: art.tex(art.wrapFront()), ...gloss }), { p: [0, 95.5 * K, 46.9 * K], cast: false }));
  root.add(mesh(new THREE.PlaneGeometry(86 * K, 68 * K), new THREE.MeshStandardMaterial({ map: art.tex(art.wrapBack()), ...gloss }), { p: [0, 73 * K, -127.6 * K], r: [0, Math.PI, 0], cast: false }));
  const pc = art.canvas(512, 120, (g, w, h) => { g.fillStyle = "#f4c20d"; g.fillRect(0, 0, w, h); g.strokeStyle = "#111"; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10); art.txt(g, "BRANDBOX", w / 2, h * 0.7, 72, "#111", 800, "center"); });
  root.add(mesh(new THREE.PlaneGeometry(0.52, 0.122), new THREE.MeshStandardMaterial({ map: art.tex(pc), roughness: 0.5 }), { p: [0, 0.42, 123.6 * K] }));
  root.userData.drive = (z) => Object.values(wheels).forEach((p) => (p.rotation.x = z / 0.369)); root.userData.K = K; return root;
}
