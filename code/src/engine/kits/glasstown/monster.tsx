// THE GLASS TOWN - the thing above the sky (v1, 2026-12-13). The sky over Clearwater is a glass dome; something huge lives on the
// other side. Seen from the town (straight up, ~1 km away): a dark head as wide as a neighbourhood, four pale eyes with slit pupils,
// a jaw of long teeth, spines; one arm and a clawed hand that knocks on the glass, and on the last knock breaks through.
// Everything is built in a frame at the knock point O on the dome: n = outward (away from the town), rt / up = screen right / up for a
// camera looking up along n. Shapes are dark silhouettes against the bright sky, with a cold rim and a haze that thins as it comes closer.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {GLOW, mistTex} from '../hollow/town';
type V3 = [number, number, number];

const SKIN_V = `varying vec3 vN; varying vec3 vV; varying vec3 vW;
void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`;
const SKIN_F = `varying vec3 vN; varying vec3 vV; varying vec3 vW; uniform vec3 kCol; uniform float kHaze; uniform float kRim; uniform float kFlash; uniform float kOp;
float h3(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main() {
  vec3 N = normalize(vN); float c = abs(dot(N, normalize(vV)));
  float mot = 0.55 + 0.9 * n3(vW * 0.035) * n3(vW * 0.11 + 7.0);              // mottled, scarred hide
  vec3 col = kCol * mot + vec3(0.16, 0.22, 0.30) * pow(1.0 - c, 5.0) * kRim;   // cold sky rim
  col += vec3(0.9, 0.95, 1.0) * kFlash * 0.25 * (0.4 + 0.6 * c);                // lit by a knock flash
  gl_FragColor = vec4(mix(col, vec3(0.56, 0.72, 0.88), kHaze), kOp);
}`;
const EYE_F = `varying vec3 vN; varying vec3 vV; varying vec3 vW; uniform vec3 eC; uniform vec3 eL; uniform float eOpen; uniform float eHaze; uniform vec3 eRt; uniform float eA;
void main() {
  vec3 N = normalize(vN); float c = max(0.0, dot(N, normalize(vV)));
  vec3 d = normalize(vW - eC) - (-eL);                                          // offset from where the eye looks
  float px = dot(d, eRt), slit = smoothstep(0.10, 0.04, abs(px)) * smoothstep(0.75, 0.35, length(d));
  vec3 col = mix(vec3(1.0, 0.78, 0.30), vec3(1.0, 0.95, 0.75), pow(c, 6.0)) * (1.6 + 1.6 * pow(c, 3.0));
  col = mix(col, vec3(0.02, 0.01, 0.0), slit);
  col = mix(vec3(0.03, 0.035, 0.045), col, eOpen);                              // shut: dark lid
  gl_FragColor = vec4(mix(col, vec3(0.56, 0.72, 0.88), eHaze * 0.5), eA);
}`;
const skinMat = (col: string) => new THREE.ShaderMaterial({vertexShader: SKIN_V, fragmentShader: SKIN_F, fog: false,
  uniforms: {kCol: {value: new THREE.Color(col)}, kHaze: {value: 0.3}, kRim: {value: 1}, kFlash: {value: 0}, kOp: {value: 1}}});

/** world frame at the knock point: O on the dome, n outward, rt/up = screen axes of a camera looking up along n */
export const skyFrame = (c: V3, r: number, dir: V3) => {
  const n = new THREE.Vector3(...dir).normalize(), O = n.clone().multiplyScalar(r).add(new THREE.Vector3(...c));
  const rt = new THREE.Vector3(0, 1, 0).cross(n.clone().negate()).normalize(), up = n.clone().negate().cross(rt).normalize();
  return {O, n, rt, up, at: (x: number, y: number, z: number) => O.clone().addScaledVector(rt, x).addScaledVector(up, y).addScaledVector(n, z)};
};
type Frame = ReturnType<typeof skyFrame>;
const PI = Math.PI;
/** horns + spines round the top of the head: [angle (0 = right, 1 = left, as a share of the half circle), length, thickness] */
const HORNS: [number, number, number][] = [[0.04, 420, 34], [0.17, 150, 13], [0.28, 240, 18], [0.4, 110, 11], [0.5, 170, 13], [0.61, 120, 11], [0.72, 250, 18], [0.84, 140, 13], [0.96, 440, 34]];
const smooth = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

/** the knocking hand's distance from the glass (+ = outside) at time t; knocks = impact times, brk = the knock that breaks through */
export const handZ = (t: number, knocks: number[], brk: number, sc = 0) => {
  if (t >= brk) { const u = t - brk; return 6 - 95 * smooth(u / 0.35) - 70 * smooth((u - 0.35) / 3.2); }
  let z = 120 - 50 * smooth((t - (knocks[0] - 1.6)) / 1.2);                       // comes down out of the haze
  z = Math.min(z, 120 - 112 * sc);                                                // v3: pressed flat on the glass, scraping
  for (const k of [...knocks, brk]) { const dt = t - k;
    if (dt > -0.16 && dt < 0) z = Math.min(z, 6 + (70 - 6) * Math.pow(-dt / 0.16, 2));   // the swing in (fast)
    else if (dt >= 0 && dt < 0.45) z = Math.min(z, 6 + 64 * smooth(dt / 0.45)); }        // and back
  return z;
};

/** glass shards falling out of the hole (world), spawned at brk */
const SHARDS = Array.from({length: 70}, (_, i) => { const r = (k: number) => { const x = Math.sin((i + 1) * 91.7 + k * 17.3) * 43758.5453; return x - Math.floor(x); };
  return {a: r(1) * 2 * PI, d: Math.sqrt(r(2)), s: 10 + 38 * r(3) * r(3) + 6, v: 120 + 170 * r(4), lat: 30 + 70 * r(5), spin: new THREE.Vector3(r(6) - 0.5, r(7) - 0.5, r(8) - 0.5).multiplyScalar(5), delay: r(9) * 0.25, tw: r(10)}; });

export const SkyThing: React.FC<{c: V3; r: number; dir: V3; t: number; knocks: number[]; brk: number; op?: number; flash?: number; hole?: number; wake?: number; scrape?: [number, number]; fogIn?: number; emerge?: [number, number]}> = ({c, r, dir, t, knocks, brk, op = 1, flash = 0, hole = 60, wake: wk, scrape, fogIn = -1e9, emerge = [-1e9, -1e9 + 1]}) => {
  const F: Frame = useMemo(() => skyFrame(c, r, dir), [c[0], c[1], c[2], r, dir[0], dir[1], dir[2]]);
  const o = useMemo(() => {
    const g = new THREE.Group(), skin = skinMat('#040507'), bone = skinMat('#a89c7e'), mouth = skinMat('#000000');
    bone.uniforms.kRim.value = 0.2; mouth.uniforms.kRim.value = 0;
    const eyeMat = () => new THREE.ShaderMaterial({vertexShader: SKIN_V, fragmentShader: EYE_F, fog: false,
      uniforms: {eC: {value: new THREE.Vector3()}, eL: {value: F.n.clone()}, eOpen: {value: 0}, eHaze: {value: 0.3}, eRt: {value: F.rt.clone()}, eA: {value: 1}}});
    const mk = (geo: THREE.BufferGeometry, m: THREE.Material) => { const q = new THREE.Mesh(geo, m); q.frustumCulled = false; q.renderOrder = -8; g.add(q); return q; };
    const place = (q: THREE.Object3D, p: THREE.Vector3, along?: THREE.Vector3) => { q.position.copy(p);
      if (along) q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), along.clone().normalize()); else q.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(F.rt, F.up, F.n.clone().negate())); };
    // ---- the head (face toward the town = -n), centred up-left of the knock point, far behind the glass
    const head = mk(new THREE.SphereGeometry(1, 48, 32), skin), headS = new THREE.Vector3(190, 215, 140);
    const brow = [-1, 1].map(() => mk(new THREE.SphereGeometry(1, 32, 16), skin));
    const jaw = mk(new THREE.SphereGeometry(1, 40, 24), skin), mouthIn = mk(new THREE.SphereGeometry(1, 32, 16), mouth);
    const eyes = [[-60, 40, 32], [60, 40, 32], [-108, 94, 19], [108, 94, 19], [-140, 142, 11], [140, 142, 11]].map(([x, y, s]) => { const m = eyeMat(); return {q: mk(new THREE.SphereGeometry(1, 32, 24), m), m, x, y, s}; });
    const glows = eyes.map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: GLOW(), color: '#ffb850', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, toneMapped: false}));
      s.material.userData.noUW = true; s.renderOrder = -7; g.add(s); return s; });
    const teeth = Array.from({length: 30}, (_, i) => mk(new THREE.ConeGeometry(1, 1, 10), bone));
    const spines = HORNS.map(() => mk(new THREE.ConeGeometry(1, 1, 12), skin));
    // ---- the arm + hand (palm, 4 fingers + a thumb, 2 segments each, claws)
    const arm = [0, 1].map(() => mk(new THREE.CylinderGeometry(0.8, 1, 1, 24), skin)), elbow = mk(new THREE.SphereGeometry(1, 24, 16), skin);
    const palm = mk(new THREE.SphereGeometry(1, 32, 24), skin);
    const fingers = Array.from({length: 5}, () => ({a: mk(new THREE.CylinderGeometry(1, 1, 1, 14), skin), j: mk(new THREE.SphereGeometry(1, 16, 12), skin), b: mk(new THREE.CylinderGeometry(1, 1, 1, 14), skin),
      j2: mk(new THREE.SphereGeometry(1, 16, 12), skin), c: mk(new THREE.CylinderGeometry(0.7, 1, 1, 14), skin),
      k: mk(new THREE.SphereGeometry(1, 16, 12), skin), cl: mk(new THREE.ConeGeometry(1, 1, 10), bone)}));
    // ---- its shadow: black haze around it that darkens the sky as it comes
    const shades = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: GLOW(), color: '#000000', transparent: true, depthWrite: false, fog: false, opacity: 0}));
      s.renderOrder = -9; s.material.userData.noUW = true; g.add(s); return s; });
    // ---- v3b (user: "make a fog entrance"): grey storm fog between the glass and the thing; it rolls in, the eyes glow through, the body comes out of it
    const fg = new THREE.Group(), mt = mistTex(), fog = Array.from({length: 22}, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: mt, color: i % 3 ? '#727c8a' : '#59626f', transparent: true, depthWrite: false, fog: false, opacity: 0, rotation: i * 1.3}));
      s.renderOrder = -7.5; s.material.userData.noUW = true; fg.add(s); return s; });
    // ---- the shards
    const shardGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.5, -0.4, 0), new THREE.Vector3(0.6, -0.3, 0), new THREE.Vector3(-0.1, 0.7, 0)]); shardGeo.computeVertexNormals();
    const shardMat = new THREE.MeshBasicMaterial({color: '#dcefff', transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false, fog: false, blending: THREE.AdditiveBlending});
    shardMat.userData.noUW = true;
    const shards = SHARDS.map(() => { const q = new THREE.Mesh(shardGeo, shardMat); q.frustumCulled = false; q.renderOrder = -7; g.add(q); return q; });
    return {g, skin, bone, mouth, head, headS, brow, jaw, mouthIn, eyes, glows, teeth, spines, arm, elbow, palm, fingers, shards, shades, fog, fg, place};
  }, [F]);

  // ---------------- pose at time t
  const {at, n, rt, up} = F, broke = t >= brk, ub = broke ? t - brk : 0;
  const sc = scrape ? smooth((t - scrape[0]) / 0.8) * (1 - smooth((t - scrape[1]) / 0.6)) : 0, hz = handZ(t, knocks, brk, sc), near = smooth(ub / 2.5);
  const flat = (v: THREE.Vector3) => broke ? v : v.addScaledVector(n, Math.max(0, 4 - v.clone().sub(F.O).dot(n)));   // before the break nothing goes through the glass
  const em = smooth((t - emerge[0]) / (emerge[1] - emerge[0])), haze = 0.05 - 0.05 * near + 0.35 * (1 - em), alpha = Math.pow(em, 1.6), wake = smooth((t - (wk ?? knocks[0] - 1.2)) / 1.0);   // the eyes open before the first knock
  // behind the glass it draws before the glass (the joints + cracks lie over it); once through the hole it draws after (over the dark hole)
  for (const m of [o.skin, o.bone, o.mouth, ...o.eyes.map((e) => e.m)]) m.transparent = broke || alpha < 0.999;
  for (const m of [o.skin, o.bone, o.mouth]) m.uniforms.kOp.value = alpha; for (const e of o.eyes) e.m.uniforms.eA.value = Math.min(1, alpha * 2.5);
  for (const m of [o.skin, o.bone, o.mouth]) { m.uniforms.kHaze.value = haze; m.uniforms.kFlash.value = flash; }
  o.mouth.uniforms.kHaze.value = haze * 0.6;
  // head: drifts closer after the break, leans in to look through the hole
  const hc = at(-190 + 40 * near, 150 - 30 * near, 330 - 110 * near + 6 * Math.sin(t * 0.7)), hs = o.headS;
  o.place(o.head, hc); o.head.scale.copy(hs);
  o.brow.forEach((b, i) => { const s = i ? 1 : -1; o.place(b, hc.clone().addScaledVector(rt, s * 72).addScaledVector(up, 64).addScaledVector(n, -108)); b.rotateZ(s * 0.42); b.scale.set(105, 26, 42); });
  const jawOpen = 0.35 + 0.65 * smooth((ub - 0.2) / 1.2) + 0.06 * Math.sin(t * 1.3);
  const jc = hc.clone().addScaledVector(up, -120 - 35 * jawOpen).addScaledVector(n, -40); o.place(o.jaw, jc); o.jaw.scale.set(150, 85, 105);
  const mc = hc.clone().addScaledVector(up, -95 - 10 * jawOpen).addScaledVector(n, -112); o.place(o.mouthIn, mc); o.mouthIn.scale.set(118, 20 + 46 * jawOpen, 22);
  o.teeth.forEach((q, i) => { const top = i < 15, k = (i % 15) / 14 - 0.5, x = k * 210, y = top ? -95 + 18 + 10 * jawOpen : -95 - 18 - 56 * jawOpen,
    p = hc.clone().addScaledVector(rt, x).addScaledVector(up, y + (top ? 1 : -1) * 4 * (1 - 4 * k * k)).addScaledVector(n, -125 + 40 * k * k);
    const len = (30 + 34 * (1 - Math.abs(k) * 1.6)) * (i % 3 === 1 ? 1.5 : i % 4 === 2 ? 0.7 : 1); o.place(q, p, up.clone().multiplyScalar(top ? -1 : 1).addScaledVector(n, -0.25)); q.scale.set(6, len, 6); });
  o.eyes.forEach((e, i) => { const p = hc.clone().addScaledVector(rt, e.x).addScaledVector(up, e.y).addScaledVector(n, -118 + Math.abs(e.x) * 0.25);
    const look = new THREE.Vector3(0, 0, 0).sub(p).normalize();   // they look down at the town
    o.place(e.q, p); e.q.scale.setScalar(e.s); e.m.uniforms.eC.value.copy(p); e.m.uniforms.eL.value.copy(look.negate()); e.m.uniforms.eHaze.value = Math.min(haze, 0.1);
    const blink = 1 - Math.pow(Math.max(0, Math.sin((t + i * 0.37) * 0.9)), 60) * (1 - near);
    e.m.uniforms.eOpen.value = wake * blink;
    const gl = o.glows[i]; gl.position.copy(p).addScaledVector(n, -e.s * 0.6); gl.scale.setScalar(e.s * (4.0 + 0.8 * near)); gl.material.opacity = (0.7 - 0.3 * near) * wake * blink * op; });
  const dark = (0.45 + 0.4 * smooth((t - (knocks[0] - 1.5)) / 3.0)) * op * em;
  const fogA = smooth((t - fogIn) / 1.2) * (1 - smooth((t - emerge[0] - 0.5) / 1.7)) * op;   // rolls in, then clears as it arrives
  o.fog.forEach((s, i) => { const k = Math.sin(i * 12.9898) * 43758.5453, u = k - Math.floor(k), x = -520 + 940 * ((i * 0.618) % 1) + 25 * Math.sin(t * 0.25 + i), y = -330 + 720 * u + 12 * Math.cos(t * 0.2 + i * 2);
    s.position.copy(at(x, y, 120 + 140 * ((i * 0.37) % 1))); s.scale.setScalar(520 + 380 * ((i * 0.53) % 1)); s.material.opacity = Math.min(1, fogA * (1.0 + 0.5 * u)); s.visible = fogA > 0.001; });
  o.g.visible = alpha > 0.002;   // hidden until the fog is thick
  o.shades.forEach((s, i) => { s.position.copy(hc).addScaledVector(n, 260).addScaledVector(rt, [0, 180, -160][i]).addScaledVector(up, [0, -220, 150][i]); s.scale.setScalar([1700, 1100, 1000][i]); s.material.opacity = dark * [0.85, 0.6, 0.6][i]; });
  o.spines.forEach((q, i) => { const [af, len, th] = HORNS[i], a = PI * (0.03 + 0.94 * af), d0 = rt.clone().multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a));
    const d = d0.clone().addScaledVector(n, 0.5).normalize(), p = hc.clone().addScaledVector(rt, Math.cos(a) * hs.x * 0.8).addScaledVector(up, Math.sin(a) * hs.y * 0.8).addScaledVector(n, 25);
    o.place(q, p.addScaledVector(d, len * 0.45), d); q.scale.set(th, len, th); });
  // hand: palm centre a little right of the knock point; fist while knocking, then open claws reaching down through the hole
  const open = Math.max(smooth((ub - 0.1) / 0.6), 0.8 * sc), P = at(8 + 45 * sc * Math.sin(t * 2.6), -10 + 22 * sc * Math.cos(t * 1.9), hz + 86);
  o.place(o.palm, P); o.palm.scale.set(62, 70, 32);
  const shoulder = at(260, 300, 420), elb = at(200 + 20 * near, 40, 230 + 40 * (hz / 120));
  const seg = (q: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, rA: number) => { const d = b.clone().sub(a), L = d.length(); o.place(q, a.clone().addScaledVector(d, 0.5), d); q.scale.set(rA, L, rA); };
  seg(o.arm[0], shoulder, elb, 42); seg(o.arm[1], elb, P.clone().addScaledVector(n, 30), 32); o.place(o.elbow, elb); o.elbow.scale.setScalar(44);
  const reach = Math.atan2(-310, -252);   // screen direction of the reach: from the shoulder (up right) down through the hole
  o.fingers.forEach((fg, i) => { const thumb = i === 4, ang = reach + (thumb ? 1.35 : -0.62 + 0.42 * i) + 0.06 * open * Math.sin(t * 2.3 + i * 1.9);
    const rad = rt.clone().multiplyScalar(Math.cos(ang)).addScaledVector(up, Math.sin(ang)), base = P.clone().addScaledVector(rad, 44).addScaledVector(n, -12);
    const L = thumb ? [60, 50, 40] : [105, 90, 72], th = thumb ? 13 : 10.5;
    const dir = (r0: number, n0: number, r1: number, n1: number) => rad.clone().multiplyScalar(r0 + (r1 - r0) * open).addScaledVector(n, n0 + (n1 - n0) * open).normalize();
    const d1 = dir(0.35, -0.9, 0.9, -0.4), d2 = dir(-0.7, 0.3, 0.55, -0.85), d3 = dir(-0.3, 0.95, 0.12, -1.0);
    const j1 = flat(base.clone().addScaledVector(d1, L[0])), j2 = flat(j1.clone().addScaledVector(d2, L[1])), tip = flat(j2.clone().addScaledVector(d3, L[2]));
    const dc = broke ? d3 : d3.clone().addScaledVector(n, Math.max(0, -d3.dot(n)) * 0.92).normalize();
    seg(fg.a, base, j1, th); o.place(fg.j, j1); fg.j.scale.setScalar(th * 1.2); seg(fg.b, j1, j2, th * 0.85); o.place(fg.j2, j2); fg.j2.scale.setScalar(th * 1.0);
    seg(fg.c, j2, tip, th * 0.7); o.place(fg.k, base); fg.k.scale.setScalar(th * 1.35);
    o.place(fg.cl, tip.clone().addScaledVector(dc, 28), dc); fg.cl.scale.set(th * 0.6, 58 + 14 * open, th * 0.6); });
  // shards: out of the hole, toward the town, spinning
  o.shards.forEach((q, i) => { const s = SHARDS[i], u = ub - s.delay; q.visible = broke && u > 0;
    if (!q.visible) return;
    const rad = rt.clone().multiplyScalar(Math.cos(s.a)).addScaledVector(up, Math.sin(s.a)), p0 = F.O.clone().addScaledVector(rad, s.d * hole * 2.6);
    const p = p0.addScaledVector(n, -s.v * u).addScaledVector(rad, s.lat * u).add(new THREE.Vector3(0, -4.9 * 9 * u * u, 0));
    q.position.copy(p); q.rotation.set(s.spin.x * u + s.a, s.spin.y * u, s.spin.z * u + i); q.scale.setScalar(s.s);
    (q.material as THREE.MeshBasicMaterial).opacity = 0.6 * op; });
  return <><primitive object={o.g} /><primitive object={o.fg} /></>;
};
