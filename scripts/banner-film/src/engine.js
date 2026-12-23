// Offline renderer: every frame is the average of many jittered samples, which gives soft shadows,
// ambient occlusion, blurred ground reflections, motion blur, depth of field and clean edges.
import * as THREE from "three";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { GroundedSkybox } from "three/addons/objects/GroundedSkybox.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
export class Engine {
  constructor(W, H) {
    this.W = W; this.H = H;
    const r = (this.r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }));
    r.setPixelRatio(1); r.setSize(W, H); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false;
    document.body.appendChild(r.domElement);
    const o = { type: THREE.HalfFloatType, depthBuffer: true };
    this.rt = new THREE.WebGLRenderTarget(W, H, o); this.refl = new THREE.WebGLRenderTarget(W >> 1, H >> 1, o); this.acc = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, depthBuffer: false });
    this.hdr = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false });
    this.addQ = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { t: { value: null }, w: { value: 1 }, cl: { value: 14 } }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: "varying vec2 v;uniform sampler2D t;uniform float w,cl;void main(){gl_FragColor=vec4(min(max(texture2D(t,v).rgb,0.),vec3(cl))*w,w);}", blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false }));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.3, 0.6, 1.0); this.bloom.renderToScreen = false;
    this.out = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { t: { value: null }, ex: { value: 1 }, vig: { value: 0.22 } }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader: `varying vec2 v;uniform sampler2D t;uniform float ex,vig;
      vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777);const mat3 b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(b*x,0.,1.);}
      void main(){vec3 c=texture2D(t,v).rgb*ex;float d=length(v-.5);c*=1.-vig*smoothstep(.35,.85,d);c=aces(c*1.15);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
      float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor=vec4(c+n/255.,1.);}` }));
    this.pm = new THREE.PMREMGenerator(r); this.skies = {};
  }
  async sky(name, height, radius) {
    if (this.skies[name]) return this.skies[name];
    const t = await new RGBELoader().loadAsync(`/assets/hdri/${name}.hdr`); t.mapping = THREE.EquirectangularReflectionMapping;
    const env = this.pm.fromEquirectangular(t).texture; t.mapping = THREE.UVMapping; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
    const box = new GroundedSkybox(t, height, radius, 96); box.position.y = height - 0.02; box.renderOrder = -10; box.frustumCulled = false; box.material.color.setScalar(1); box.visible = false;
    return (this.skies[name] = { name, env, box, t });
  }
  /** direction of the brightest spot of a sky, in the dome's own space */
  sunDir(s) { const d = s.t.image.data, w = s.t.image.width, h = s.t.image.height; let b = -1, bx = 0, by = 0; for (let y = 0; y < h / 2; y += 4) for (let x = 0; x < w; x += 4) { const i = (y * w + x) * 4, v = THREE.DataUtils.fromHalfFloat(d[i]) + THREE.DataUtils.fromHalfFloat(d[i + 1]); if (v > b) { b = v; bx = x; by = y; } } const u = bx / w, th = (by / h) * Math.PI, ph = (u - 0.5) * 2 * Math.PI; return new THREE.Vector3(Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th)); }
  dropSky(name) { const s = this.skies[name]; if (!s) return; s.t.dispose(); s.env.dispose(); s.box.geometry.dispose(); s.box.removeFromParent(); delete this.skies[name]; }
  /** one sample of a world at time t into target */
  sample(world, t, i, n, target) {
    const { r } = this, { scene, camera: cam } = world; const u = (i + 0.5) / n, h2 = rad(2, i), h3 = rad(3, i), h5 = rad(5, i), h7 = rad(7, i);
    world.update(t, { i, n, u, a: rad(11, i), b: rad(13, i), cam, aspect: target.width / target.height });
    cam.aspect = target.width / target.height; const sh = cam.userData.shift || [0, 0]; const TW = target.width, TH = target.height;
    cam.setViewOffset(TW, TH, -sh[0] * TW + h2 - 0.5, sh[1] * TH + h3 - 0.5, TW, TH); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    // depth of field: move the lens, keep the focus plane
    const ap = cam.userData.aperture || 0; if (ap) { const f = cam.userData.focus, a = 6.283 * h5, q = Math.sqrt(h7) * ap, dx = Math.cos(a) * q, dy = Math.sin(a) * q; cam.translateX(dx); cam.translateY(dy); cam.updateMatrixWorld(true); const e = cam.projectionMatrix.elements; e[8] -= (dx / f) * e[0]; e[9] -= (dy / f) * e[5]; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }
    const sky = world.skyLight; if (sky) { // ambient light from a random direction of the dome: averages to true ambient occlusion
      const a = 6.283 * h5, z = Math.sqrt(1 - 0.92 * u01(h3 + 0.37)), s = Math.sqrt(1 - z * z), c = sky.userData.c; sky.position.set(c[0] + Math.cos(a) * s * 40, c[1] + z * 40, c[2] + Math.sin(a) * s * 40); sky.target.position.set(...c); sky.target.updateMatrixWorld(); }
    const sun = world.sun; if (sun && sun.intensity > 0) { const d = sun.userData.dir, c = sun.userData.c, sp = sun.userData.soft ?? 0.02, a = 6.283 * h2, q = Math.sqrt(h7) * sp; sun.position.set(c[0] + (d[0] + Math.cos(a) * q) * 45, c[1] + (d[1] + (h3 - 0.5) * sp) * 45, c[2] + (d[2] + Math.sin(a) * q) * 45); sun.target.position.set(...c); sun.target.updateMatrixWorld(); }
    if (world.ground) { // planar reflection
      const v = (this.vc ??= new THREE.PerspectiveCamera()); v.matrixAutoUpdate = false; const M = new THREE.Matrix4().makeScale(1, -1, 1); v.matrixWorld.multiplyMatrices(M, cam.matrixWorld); v.matrixWorldInverse.copy(v.matrixWorld).invert();
      // flip x of the projection so the winding stays right, undone when sampling
      v.projectionMatrix.copy(new THREE.Matrix4().makeScale(-1, 1, 1).multiply(cam.projectionMatrix)); v.projectionMatrixInverse.copy(v.projectionMatrix).invert(); v.matrixWorldAutoUpdate = false;
      const hide = world.noReflect || []; const was = hide.map((o) => o.visible); hide.forEach((o) => (o.visible = false)); world.ground.forEach((g) => (g.visible = false));
      r.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.01)]; r.setRenderTarget(this.refl); r.clear(); r.render(scene, v); r.clippingPlanes = []; hide.forEach((o, k) => (o.visible = was[k])); world.ground.forEach((g) => (g.visible = true));
      const m = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
      world.ground.forEach((g) => { const U = g.material.userData.u; U.rT.value = this.refl.texture; U.rM.value.copy(m); U.rJ.value.set(h5 - 0.5, h7 - 0.5); });
    }
    r.setRenderTarget(target); r.setClearColor(0, 1); r.clear(); r.render(scene, cam);
  }
  frame(world, t, n, dt) {
    const { r } = this; this.clamp = world.clamp; r.setRenderTarget(this.acc); r.setClearColor(0, 0); r.clear();
    for (let i = 0; i < n; i++) { this.sample(world, t + dt * ((i + 0.5) / n - 0.5), i, n, this.rt); this.blit(this.rt.texture, 1 / n); }
    this.finish(world);
  }
  blit(tex, w) { const q = this.addQ.material.uniforms; q.cl.value = this.clamp ?? 8; q.t.value = tex; q.w.value = w; const ac = this.r.autoClear; this.r.autoClear = false; this.r.setRenderTarget(this.acc); this.addQ.render(this.r); this.r.autoClear = ac; }
  finish(world) {
    const { r } = this; const q = this.addQ.material; q.blending = THREE.NoBlending; q.uniforms.t.value = this.acc.texture; q.uniforms.w.value = 1; r.setRenderTarget(this.hdr); this.addQ.render(r); q.blending = THREE.CustomBlending;
    this.bloom.strength = world.bloom ?? 0.25; this.bloom.threshold = 1.0; this.bloom.radius = 0.55; this.bloom.render(r, null, this.hdr, 0, false);
    this.out.material.uniforms.t.value = this.hdr.texture; this.out.material.uniforms.ex.value = world.exposure ?? 1; this.out.material.uniforms.vig.value = world.vig ?? 0.22; r.setRenderTarget(null); this.out.render(r);
  }
}
const u01 = (x) => x - Math.floor(x);
export function rad(b, i) { i = i * 1 + 1; let f = 1, x = 0; while (i > 0) { f /= b; x += f * (i % b); i = Math.floor(i / b); } return x; }
/** Ground material: PBR maps, soft edge, blurred mirror reflections. */
export function groundMaterial(maps, o) {
  const m = new THREE.MeshStandardMaterial({ map: maps.diff, normalMap: maps.nor, roughnessMap: maps.rough, transparent: true, color: o.color ?? 0xffffff, normalScale: new THREE.Vector2(o.n ?? 1, o.n ?? 1), envMapIntensity: o.env ?? 0.6 });
  const u = (m.userData.u = { rT: { value: null }, rM: { value: new THREE.Matrix4() }, rJ: { value: new THREE.Vector2() }, rS: { value: o.refl ?? 0.5 }, rB: { value: o.blur ?? 0.03 }, fade: { value: new THREE.Vector2(...(o.fade ?? [30, 45])) }, ctr: { value: new THREE.Vector2(...(o.ctr ?? [0, 0])) } });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 wP;").replace("#include <project_vertex>", "#include <project_vertex>\nwP=(modelMatrix*vec4(transformed,1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 wP;uniform sampler2D rT;uniform mat4 rM;uniform vec2 rJ,fade,ctr;uniform float rS,rB;")
      .replace("#include <opaque_fragment>", `vec3 vd=normalize(cameraPosition-wP);float fr=.04+.96*pow(1.-clamp(vd.y,0.,1.),5.);float gl=1.-roughnessFactor;
      vec4 q=rM*vec4(wP,1.);vec2 ru=q.xy/q.w+(normal.xy-normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz).xy)*.05+rJ*vec2(rB,rB*2.6)*(.35+roughnessFactor);
      vec3 rc=min(texture2D(rT,clamp(ru,.002,.998)).rgb,vec3(8.));outgoingLight=mix(outgoingLight,outgoingLight*.75+rc,clamp((fr*1.6+.05)*rS*(.4+gl),0.,.92));
      diffuseColor.a*=1.-smoothstep(fade.x,fade.y,length(wP.xz-ctr));
      #include <opaque_fragment>`);
  };
  return m;
}
