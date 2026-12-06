// ENGINE char giant (2026-12-06, 08_giant_town): THE GIANT — a 14 m forest creature. Hunched, long legs, arms that hang past its knees,
// bark-dark skin with moss strands, a ridge of spikes down the back, a deer-skull head with deep sockets and GLOWING YELLOW EYES,
// a hinged jaw full of long uneven teeth (like fence posts), antler branches, four long curved claws on each hand.
// Posed procedurally every frame: <Giant g={...} />. giantPose(g) gives the world points (head, eyes, wrists, feet) for cameras + props.
// Local frame: root on the ground between the feet, +z = forward, +x = the giant's LEFT. Sizes in metres (s = overall scale).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

type V3 = [number, number, number];
const PI = Math.PI;
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };

export type GArm = {p?: V3; k?: number; palm?: V3; curl?: number; spread?: number; local?: boolean; elbow?: V3};   // elbow = world direction the elbow points (IK pole), default outward + back
export type GiantP = {p: V3; ry: number; t: number;
  walk?: number; stride?: number;   // walk = metres walked (feet plant in the world), stride 0..1 gait on
  crouch?: number; lean?: number; twist?: number; roll?: number; kneel?: number;
  head?: [number, number, number];  // yaw, pitch (+ = down), roll relative to the chest (the head keeps looking forward by default)
  jaw?: number; eyes?: number; beam?: number; tear?: number; breath?: number; sniff?: number;
  armL?: GArm; armR?: GArm; s?: number; ground?: number};
export const G = {HIP: 6.7, THIGH: 3.4, SHIN: 3.4, ANKLE: 0.5, UP: 3.7, FORE: 3.7, TORSO: 4.1, STEP: 3.8};

// ------------------------------------------------------------------ pose (pure; used by the renderer and by cameras)
export type GPose = {P: THREE.Vector3; Rt: THREE.Quaternion; Rh: THREE.Quaternion; neck: THREE.Vector3; head: THREE.Vector3; eyes: [THREE.Vector3, THREE.Vector3];
  sh: [THREE.Vector3, THREE.Vector3]; el: [THREE.Vector3, THREE.Vector3]; wr: [THREE.Vector3, THREE.Vector3]; palm: [THREE.Vector3, THREE.Vector3];
  hip: [THREE.Vector3, THREE.Vector3]; kn: [THREE.Vector3, THREE.Vector3]; an: [THREE.Vector3, THREE.Vector3]; lift: [number, number]; plant: [number, number]};
const ik = (A: THREE.Vector3, T: THREE.Vector3, a: number, b: number, pole: THREE.Vector3) => {
  const d0 = T.clone().sub(A), d = cl(d0.length(), Math.abs(a - b) + 0.05, (a + b) * 0.999), dir = d0.normalize(), x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const pl = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize(); const E = A.clone().addScaledVector(dir, x).addScaledVector(pl, h); return {E, W: A.clone().addScaledVector(dir, d)}; };
/** everything in the giant's LOCAL frame (root at 0, facing +z), then toWorld */
export function giantLocal(g: GiantP) {
  const st = g.stride ?? 0, walk = g.walk ?? 0, cr = g.crouch ?? 0, S = G.STEP, t = g.t, kn = g.kneel ?? 0;
  // ---- feet (gait: each foot plants in the world; stance = half a cycle)
  const foot = (side: number) => { const o = side > 0 ? S : 0, c = (walk + o) / (2 * S), n = Math.floor(c), f = c - n, D = n * 2 * S - o + S / 2;
    let z: number, lift = 0, plant = 0; if (f < 0.5) { z = D - walk; plant = f; } else { const u = (f - 0.5) / 0.5; z = D + 2 * S * ease(u) - walk; lift = 1.1 * Math.sin(PI * u); plant = -1; }
    const stand = v(side * 1.15, G.ANKLE, side * 0.35 - 0.1); const gait = v(side * 1.05, G.ANKLE + lift, z); return {p: stand.lerp(gait, st), lift: lift * st, plant}; };
  const fL = foot(1), fR = foot(-1);
  const bob = -0.35 * st * (0.5 + 0.5 * Math.cos(2 * PI * walk / S)), breathe = Math.sin(t * 1.25) * 0.06;
  const P = v(0, G.HIP - 2.9 * cr - 1.6 * kn + bob + breathe * 0.3, 0.15 * st + 0.4 * cr);
  const sway = Math.sin(PI * walk / S) * st;
  const pitch = 0.36 + (g.lean ?? 0) + 0.45 * cr + 0.25 * kn, Rt = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, (g.twist ?? 0) + sway * 0.08, (g.roll ?? 0) + sway * 0.06, 'YXZ'));
  const T = (x: number, y: number, z: number) => P.clone().add(v(x, y, z).applyQuaternion(Rt));
  const neck = T(0, G.TORSO, 0.3);
  const [hy, hp, hr] = g.head ?? [0, 0, 0], sn = g.sniff ?? 0;
  const Rh = Rt.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-pitch * 0.85 + hp + 0.06 * Math.sin(t * 9) * sn, hy + 0.05 * Math.sin(t * 0.7), hr, 'YXZ')));
  const head = neck.clone().add(v(0, 0.35, 0.8).applyQuaternion(Rt.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.5, hy * 0.3, 0)))));
  const H = (x: number, y: number, z: number) => head.clone().add(v(x, y, z).applyQuaternion(Rh));
  const eyes: [THREE.Vector3, THREE.Vector3] = [H(0.31, 0.5, 0.72), H(-0.31, 0.5, 0.72)];
  // ---- arms (IK to targets; default: hanging, swinging opposite the legs)
  const sh: [THREE.Vector3, THREE.Vector3] = [T(2.05, 3.45, 0.05), T(-2.05, 3.45, 0.05)];
  const arm = (i: number, side: number, A?: GArm) => { const S0 = sh[i], hang = S0.clone().add(v(side * 0.7, -6.3 + 0.9 * cr, 1.0 + side * 0.9 * sway * -1 + 0.6 * cr)); hang.y = Math.max(hang.y, 1.2);
    let T0 = hang; if (A?.p && (A.k ?? 1) > 0) { T0 = hang.clone().lerp(A.local ? v(...A.p) : toLocal(g, A.p), A.k ?? 1); }
    const def = v(side * 0.8, -0.3, -0.7).applyQuaternion(Rt), pole = A?.elbow && (A.k ?? 1) > 0 ? def.lerp(v(...A.elbow).applyQuaternion(rootQ(g).invert()).normalize(), A.k ?? 1) : def;
    const {E, W} = ik(S0, T0, G.UP, G.FORE, pole); return {E, W}; };
  const aL = arm(0, 1, g.armL), aR = arm(1, -1, g.armR);
  const hip: [THREE.Vector3, THREE.Vector3] = [P.clone().add(v(0.95, -0.3, 0)), P.clone().add(v(-0.95, -0.3, 0))];
  const leg = (i: number, F: THREE.Vector3) => ik(hip[i], F, G.THIGH, G.SHIN, v(i ? -0.15 : 0.15, 0, 1));
  const lL = leg(0, fL.p), lR = leg(1, fR.p);
  return {P, Rt, Rh, neck, head, eyes, sh, el: [aL.E, aR.E] as [THREE.Vector3, THREE.Vector3], wr: [aL.W, aR.W] as [THREE.Vector3, THREE.Vector3],
    hip, kn: [lL.E, lR.E] as [THREE.Vector3, THREE.Vector3], an: [lL.W, lR.W] as [THREE.Vector3, THREE.Vector3], lift: [fL.lift, fR.lift] as [number, number], plant: [fL.plant, fR.plant] as [number, number]};
}
const rootQ = (g: GiantP) => new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), g.ry);
export const toLocal = (g: GiantP, p: V3) => v(p[0] - g.p[0], p[1] - (g.p[1] ?? 0), p[2] - g.p[2]).applyQuaternion(rootQ(g).invert()).divideScalar(g.s ?? 1);
export const toWorld = (g: GiantP, p: THREE.Vector3) => p.clone().multiplyScalar(g.s ?? 1).applyQuaternion(rootQ(g)).add(v(g.p[0], g.p[1] ?? 0, g.p[2]));
/** world points of the pose (for cameras, props, kicks) */
export function giantPose(g: GiantP) { const L = giantLocal(g), W = (p: THREE.Vector3): V3 => toWorld(g, p).toArray() as V3;
  return {head: W(L.head), eyes: [W(L.eyes[0]), W(L.eyes[1])] as [V3, V3], eyeMid: W(L.eyes[0].clone().add(L.eyes[1]).multiplyScalar(0.5)), chest: W(L.P.clone().add(v(0, 2.6, 0).applyQuaternion(L.Rt))),
    pelvis: W(L.P), wrL: W(L.wr[0]), wrR: W(L.wr[1]), elL: W(L.el[0]), elR: W(L.el[1]), anL: W(L.an[0]), anR: W(L.an[1]), plant: L.plant}; }

// ------------------------------------------------------------------ geometry + materials
const noise = (x: number, y: number, z: number, s: number) => Math.sin(x * 1.7 + s) * Math.sin(y * 2.1 + 2 * s) * Math.sin(z * 1.3 + 3 * s) + 0.5 * Math.sin(x * 4.1 + y * 3.3 + s) * Math.sin(z * 3.7 - y * 2.9 + 2 * s);
function lumpy(g: THREE.BufferGeometry, amp: number, f: number, seed: number, c = v()) {
  const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const q = v(p.getX(i), p.getY(i), p.getZ(i)), d = q.clone().sub(c), n = d.clone().normalize();
    const k = 1 + amp * noise(q.x * f, q.y * f, q.z * f, seed); p.setXYZ(i, c.x + d.x * k + n.x * 0, c.y + d.y * k, c.z + d.z * k); } g.computeVertexNormals(); return g; }
const flat = (gs: THREE.BufferGeometry[]) => mergeGeometries(gs.map((q) => { const n = q.index ? q.toNonIndexed() : q.clone(); for (const a of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(a)) n.deleteAttribute(a);
  if (!n.attributes.uv) n.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n.attributes.position.count * 2), 2)); return n; }), false)!;
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s: number | V3 = 1) => { const m = new THREE.Matrix4().compose(v(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), typeof s === 'number' ? v(s, s, s) : v(...s)); g.applyMatrix4(m); return g; };
/** unit-length limb (y 0..1) of radius rA at the start, rB at the end; strands = hanging moss (count) */
function limbGeo(rA: number, rB: number, seed: number, len: number, strands = 0) {
  const c = new THREE.CylinderGeometry(rB, rA, 1, 12, 8); c.translate(0, 0.5, 0);
  const p = c.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.16 * noise(Math.cos(a) * 2, y * len * 0.8, Math.sin(a) * 2, seed) + 0.06 * Math.sin(a * 5 + y * 9);
    p.setXYZ(i, x * k, y, z * k); } c.computeVertexNormals();
  const parts: THREE.BufferGeometry[] = [c]; const r = R(seed * 7 + 1);
  for (let k = 0; k < strands; k++) { const y = 0.1 + r() * 0.8, a = r() * 2 * PI, rr = rA + (rB - rA) * y, L = (0.5 + r() * 0.9) / len, cone = new THREE.ConeGeometry(0.05 + r() * 0.04, L, 4); cone.rotateX(PI); cone.translate(0, -L / 2, 0);
    parts.push(at(cone, Math.cos(a) * rr * 0.95, y, Math.sin(a) * rr * 0.95, (r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3)); }
  return flat(parts); }
function skinTex(seed: number) { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d')!, r = R(seed);
  g.fillStyle = '#5a4c42'; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 900; k++) { const x = r() * 512, y = r() * 512, L = 20 + r() * 90; g.strokeStyle = r() < 0.55 ? `rgba(10,7,6,${0.4 + r() * 0.5})` : `rgba(90,76,62,${0.25 + r() * 0.3})`; g.lineWidth = 1 + r() * 3; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + (r() - 0.5) * 20, y + L / 3, x + (r() - 0.5) * 20, y + 2 * L / 3, x + (r() - 0.5) * 12, y + L); g.stroke(); }
  for (let k = 0; k < 140; k++) { g.fillStyle = `rgba(${50 + r() * 30},${70 + r() * 30},${36 + r() * 20},${0.2 + r() * 0.35})`; g.beginPath(); g.arc(r() * 512, r() * 512, 3 + r() * 16, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.anisotropy = 8; return t; }
let _GM: ReturnType<typeof makeMats> | null = null;
function makeMats() { const tx = skinTex(5);
  const skin = new THREE.MeshStandardMaterial({color: '#8a7a6e', map: tx, bumpMap: tx, bumpScale: 2.2, roughness: 0.78, metalness: 0.05, flatShading: true});
  return {skin, moss: new THREE.MeshStandardMaterial({color: '#25331f', roughness: 1, flatShading: true}), bark: new THREE.MeshStandardMaterial({color: '#3a2e26', map: tx, bumpMap: tx, bumpScale: 3, roughness: 0.95, flatShading: true}),
    bone: new THREE.MeshStandardMaterial({color: '#9c8c66', roughness: 0.6, metalness: 0.0}), claw: new THREE.MeshStandardMaterial({color: '#2a2420', roughness: 0.25, metalness: 0.3}),
    gum: new THREE.MeshStandardMaterial({color: '#4a0e10', roughness: 0.4}), throat: new THREE.MeshBasicMaterial({color: '#0a0204'}), socket: new THREE.MeshBasicMaterial({color: '#000000'}),
    eye: new THREE.MeshBasicMaterial({color: new THREE.Color(3.0, 2.8, 1.1), toneMapped: false}), tear: new THREE.MeshStandardMaterial({color: '#cfe8ff', roughness: 0.02, metalness: 0.3, transparent: true, opacity: 0.85, emissive: '#6a8ac8', emissiveIntensity: 0.6})}; }
function glowTex() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!; const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

/** torso: hunched barrel with ribs, back spikes, shoulder fur (local: pelvis at 0, up the spine = +y) */
function torsoGeo() { const prof = [[0.95, -0.2], [1.15, 0.4], [1.0, 1.2], [1.35, 2.0], [1.75, 2.8], [1.8, 3.4], [1.35, 3.95], [0.6, 4.3], [0.2, 4.4]].map(([r, y]) => new THREE.Vector2(r, y));
  const body = new THREE.LatheGeometry(prof, 22); body.scale(1.15, 1, 0.82); const p = body.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i); p.setZ(i, z - 0.5 * Math.pow(Math.max(0, y - 1.5) / 3, 2) * (z < 0 ? 1.6 : 0.6)); } lumpy(body, 0.06, 1.3, 2, v(0, 2, 0));
  const parts: THREE.BufferGeometry[] = [body], r = R(3);
  for (let k = 0; k < 6; k++) { const y = 1.55 + k * 0.36, rr = 1.12 + k * 0.12; const tor = new THREE.TorusGeometry(rr, 0.09, 6, 18, PI * 0.9); tor.rotateX(PI / 2); tor.rotateY(PI * 0.05); parts.push(at(tor, 0, y, 0.0, 0, 0, 0, [1.12, 1, 0.8])); }
  for (let k = 0; k < 13; k++) { const y = 0.6 + k * 0.29, h = 0.35 + 0.5 * Math.sin(k / 12 * PI), c = new THREE.ConeGeometry(0.13, h, 5); parts.push(at(c, 0, y, -0.95 - 0.55 * Math.pow(Math.max(0, y - 1.5) / 3, 2) * 1.6 - 0.1, -1.1, 0, 0)); }
  return {body: flat(parts), fur: (() => { const fs: THREE.BufferGeometry[] = []; for (let k = 0; k < 170; k++) { const a = r() * 2 * PI, y = 2.6 + r() * 1.6, L = 0.7 + r() * 1.5, c = new THREE.ConeGeometry(0.06 + r() * 0.05, L, 4); c.rotateX(PI); c.translate(0, -L / 2, 0);
      const rr = 1.45 * (1 - Math.max(0, y - 3.4) * 0.7); fs.push(at(c, Math.cos(a) * rr * 1.15, y, Math.sin(a) * rr * 0.8 - 0.3, (r() - 0.5) * 0.4, 0, (r() - 0.5) * 0.4)); } return flat(fs); })()}; }
function pelvisGeo() { const s = new THREE.SphereGeometry(1, 16, 12); s.scale(1.35, 0.85, 0.95); return lumpy(s, 0.08, 1.5, 4); }
/** head: local origin = where the neck joins, +z = snout. returns skull, jaw (pivot at origin of the jaw group), teeth, antlers */
function headGeo() { const r = R(11);
  const cran = lumpy(new THREE.SphereGeometry(0.8, 20, 16), 0.07, 2.2, 7); at(cran, 0, 0.55, -0.18, 0, 0, 0, [0.86, 0.95, 1.0]);
  const brows = [1, -1].map((s) => at(lumpy(new THREE.SphereGeometry(0.33, 12, 10), 0.08, 4, 20 + s), s * 0.31, 0.74, 0.46, 0, 0, s * -0.25, [1.45, 0.55, 0.95]));
  const face = at(lumpy(new THREE.SphereGeometry(0.55, 16, 12), 0.06, 3, 8), 0, 0.28, 0.32, 0, 0, 0, [1.12, 0.82, 0.8]);
  const muz = new THREE.BoxGeometry(1, 1, 1, 4, 3, 5); { const p = muz.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) + 0.5, x = p.getX(i), y = p.getY(i); const w = 0.95 - 0.28 * z, h = 0.42 - 0.1 * z;
    p.setXYZ(i, x * w * (1 - 0.25 * Math.abs(y + 0.5) * z), y * h + 0.26 + 0.04 * z, 0.4 + z * 0.85); } }
  lumpy(muz, 0.05, 3, 9);
  const ridge = at(lumpy(new THREE.SphereGeometry(0.13, 8, 6), 0.1, 5, 30), 0, 0.5, 1.05, 0, 0, 0, [1, 0.6, 2.6]);
  const cheeks = [1, -1].map((s) => at(lumpy(new THREE.SphereGeometry(0.26, 10, 8), 0.12, 3, 10 + s), s * 0.52, 0.3, 0.45, 0, 0, 0, [0.9, 0.75, 1.3]));
  const skull = flat([cran, ...brows, face, muz, ridge, ...cheeks]);
  const sockets = flat([1, -1].map((s) => at(new THREE.SphereGeometry(0.2, 14, 10), s * 0.31, 0.52, 0.6, 0, 0, s * -0.2, [1.15, 0.78, 0.7])));
  const nost = flat([1, -1].map((s) => at(new THREE.SphereGeometry(0.06, 8, 6), s * 0.13, 0.5, 1.26, 0, 0, 0, [1, 0.6, 0.7])));
  // teeth along a U round the front of the muzzle: upper hang down, lower stand up — long, uneven, like old fence posts
  const tooth = (h: number, w: number) => { const b = new THREE.BoxGeometry(w, h, w * 1.1, 1, 3, 1); const p = b.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const y = (p.getY(i) + h / 2) / h; p.setX(i, p.getX(i) * (1 - 0.6 * y)); p.setZ(i, p.getZ(i) * (1 - 0.5 * y)); } b.translate(0, h / 2, 0); return b; };
  const uPath = (u: number, k = 1): [number, number] => { const a = (u - 0.5) * PI * 0.95; return [Math.sin(a) * 0.46 * k, 0.48 + Math.cos(a) * 0.74 * k]; };
  const up: THREE.BufferGeometry[] = [], lo: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 15; k++) { const u = k / 14, [x, z] = uPath(u), h = 0.2 + r() * 0.3 + (Math.abs(u - 0.5) > 0.22 && Math.abs(u - 0.5) < 0.3 ? 0.18 : 0); up.push(at(tooth(h, 0.085 + r() * 0.035), x, 0.07, z, PI + (r() - 0.5) * 0.25, 0, (r() - 0.5) * 0.3)); }
  for (let k = 0; k < 13; k++) { const u = 0.04 + k / 12 * 0.92, [x, z] = uPath(u, 0.9), h = 0.12 + r() * 0.2; lo.push(at(tooth(h, 0.075 + r() * 0.035), x, -0.04, z, (r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3)); }
  const jaw = new THREE.BoxGeometry(1, 1, 1, 4, 2, 5); { const p = jaw.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) + 0.5; const w = 0.92 - 0.3 * z, h = 0.28 - 0.06 * z; p.setXYZ(i, p.getX(i) * w, p.getY(i) * h - 0.17, 0.2 + z * 1.0); } }
  lumpy(jaw, 0.05, 3, 12);
  const gum = flat(Array.from({length: 14}, (_, k) => { const [x, z] = uPath((k + 0.5) / 14), [x2, z2] = uPath((k + 1.5) / 14), b = new THREE.BoxGeometry(0.06, 0.08, Math.hypot(x2 - x, z2 - z) + 0.06); return at(b, x * 0.97, 0.09, z * 0.98, 0, Math.atan2(x2 - x, z2 - z), 0); }));
  const gumL = flat(Array.from({length: 12}, (_, k) => { const [x, z] = uPath((k + 0.5) / 13, 0.92), [x2, z2] = uPath((k + 1.5) / 13, 0.92), b = new THREE.BoxGeometry(0.06, 0.07, Math.hypot(x2 - x, z2 - z) + 0.06); return at(b, x, -0.06, z, 0, Math.atan2(x2 - x, z2 - z), 0); }));
  // antlers: two twisted branches with tines
  const ant: THREE.BufferGeometry[] = []; const branch = (a: THREE.Vector3, b: THREE.Vector3, rA: number, rB: number) => { const d = b.clone().sub(a), L = d.length(), c = new THREE.CylinderGeometry(rB, rA, L, 6, 3); c.translate(0, L / 2, 0);
    c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), d.normalize())); c.translate(a.x, a.y, a.z); ant.push(lumpy(c, 0.15, 6, 13, a)); };
  for (const s of [1, -1]) { let A = v(s * 0.38, 1.15, -0.25); const pts = [v(s * 0.95, 1.9, -0.5), v(s * 1.6, 2.6, -0.4), v(s * 1.95, 3.35, -0.75), v(s * 2.4, 3.95, -0.65)];
    pts.forEach((B, i) => { branch(A, B, 0.15 - i * 0.03, 0.12 - i * 0.03); if (i > 0) { const T = B.clone().add(v(s * (0.1 + r() * 0.5), 0.6 + r() * 0.6, 0.3 + r() * 0.4)); branch(A.clone().lerp(B, 0.6), T, 0.07, 0.02); } A = B; }); }
  const strands: THREE.BufferGeometry[] = []; for (let k = 0; k < 34; k++) { const x = (r() - 0.5) * 0.9, z = 0.25 + r() * 0.8, L = 0.4 + r() * 0.9, c = new THREE.ConeGeometry(0.035, L, 4); c.rotateX(PI); c.translate(0, -L / 2, 0); strands.push(at(c, x * (1 - z * 0.3), -0.42, z, (r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3)); }
  for (let k = 0; k < 56; k++) { const a = PI * 0.25 + r() * PI * 1.5, L = 0.6 + r() * 1.4, c = new THREE.ConeGeometry(0.05, L, 4); c.rotateX(PI); c.translate(0, -L / 2, 0); strands.push(at(c, Math.cos(a) * 0.7, 0.7, -0.2 + Math.sin(a) * 0.75, (r() - 0.5) * 0.4, 0, (r() - 0.5) * 0.4)); }
  return {skull, sockets, nost, upper: flat(up), lower: flat(lo), jaw, gum, gumL, antlers: flat(ant), strands: flat(strands)}; }
/** hand (local: wrist at 0, fingers along +y, palm faces +z, +x = across the knuckles). returns palm + per finger [seg1, seg2, claw] */
function clawGeo(L: number) { const c = new THREE.ConeGeometry(0.11, L, 8, 6); c.translate(0, L / 2, 0); const p = c.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / L; p.setZ(i, p.getZ(i) + 0.35 * L * y * y); } c.computeVertexNormals(); return c; }

// ------------------------------------------------------------------ the component
const qFrom = (d: THREE.Vector3) => new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), d.clone().normalize());
export const Giant: React.FC<{g: GiantP}> = ({g}) => {
  const o = useMemo(() => {
    const M = (_GM ??= makeMats()), root = new THREE.Group(), mk = (geo: THREE.BufferGeometry, m: THREE.Material, par: THREE.Object3D = root) => { const q = new THREE.Mesh(geo, m); q.castShadow = true; q.receiveShadow = true; par.add(q); return q; };
    const tg = torsoGeo(), torso = new THREE.Group(); root.add(torso); mk(tg.body, M.skin, torso); mk(tg.fur, M.moss, torso);
    const pelvis = mk(pelvisGeo(), M.skin);
    const neck = mk(limbGeo(0.7, 0.55, 21, 1.2, 10), M.skin);
    const hg = headGeo(), head = new THREE.Group(); root.add(head);
    mk(hg.skull, M.skin, head); mk(hg.sockets, M.socket, head); mk(hg.nost, M.socket, head); mk(hg.upper, M.bone, head); mk(hg.gum, M.gum, head); mk(hg.antlers, M.bark, head); mk(hg.strands, M.moss, head);
    { const th = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.3, 0.9), M.throat); th.position.set(0, 0.02, 0.62); head.add(th); }
    const jaw = new THREE.Group(); jaw.position.set(0, 0.05, 0.2); head.add(jaw); for (const [geo, m] of [[hg.jaw, M.skin], [hg.lower, M.bone], [hg.gumL, M.gum]] as [THREE.BufferGeometry, THREE.Material][]) { const q = mk(geo, m, jaw); q.position.z = -0.2; }
    const eyes = [1, -1].map((s) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), M.eye); e.position.set(s * 0.31, 0.5, 0.7); head.add(e); return e; });
    const gt = glowTex(), glowM = new THREE.SpriteMaterial({map: gt, color: '#fff0b0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}), glowM2 = glowM.clone(); glowM2.color.set('#d8a020');
    const glows = [1, -1].flatMap((s) => { const a = new THREE.Sprite(glowM), b = new THREE.Sprite(glowM2); a.position.set(s * 0.31, 0.5, 0.8); b.position.set(s * 0.31, 0.5, 0.84); head.add(a, b); return [a, b]; });
    const beamM = new THREE.MeshBasicMaterial({color: '#ffd24a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false});
    const beams = [1, -1].map((s) => { const c = new THREE.Mesh(new THREE.ConeGeometry(2.6, 26, 24, 1, true), beamM); c.geometry.translate(0, -13, 0); c.rotation.x = -PI / 2; c.position.set(s * 0.31, 0.5, 0.8); head.add(c); return c; });
    const eyeL = new THREE.PointLight('#e8d890', 0, 3, 2); eyeL.position.set(0, 0.45, 1.5); head.add(eyeL);
    const spot = new THREE.SpotLight('#ffd060', 0, 40, 0.32, 0.6, 1.2), spotT = new THREE.Object3D(); spot.position.set(0, 0.35, 0.8); spotT.position.set(0, -6, 18); head.add(spot, spotT); spot.target = spotT;
    const tears = [1, -1].flatMap((s) => [0, 1, 2].map((k) => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), M.tear); d.scale.set(1, 1.6, 1); d.userData = {s, k}; head.add(d); return d; }));
    const breathM = new THREE.SpriteMaterial({map: gt, color: '#c8d4e8', transparent: true, opacity: 0, depthWrite: false}); const puffs = Array.from({length: 6}, () => { const p = new THREE.Sprite(breathM.clone()); head.add(p); return p; });
    // limbs: upper arm, forearm (x2), thigh, shin (x2): unit-length geometry, scaled to the bone length every frame
    const segs = {up: [0, 1].map((i) => mk(limbGeo(0.62, 0.45, 30 + i, G.UP, 26), M.skin)), fore: [0, 1].map((i) => mk(limbGeo(0.47, 0.33, 40 + i, G.FORE, 14), M.skin)),
      thigh: [0, 1].map((i) => mk(limbGeo(0.85, 0.55, 50 + i, G.THIGH, 16), M.skin)), shin: [0, 1].map((i) => mk(limbGeo(0.55, 0.32, 60 + i, G.SHIN, 6), M.skin))};
    const joints = [0, 1, 2, 3, 4, 5].map((i) => mk(lumpy(new THREE.SphereGeometry(i < 2 ? 0.52 : i < 4 ? 0.48 : 0.62, 12, 10), 0.08, 2, 70 + i), M.skin));   // elbows, wrists, knees
    const shoulders = [0, 1].map((i) => mk(lumpy(new THREE.SphereGeometry(0.85, 14, 10), 0.1, 2, 80 + i), M.skin));
    // hands
    const hands = [0, 1].map((i) => { const h = new THREE.Group(); root.add(h); const side = i === 0 ? 1 : -1;
      const palm = lumpy(new THREE.SphereGeometry(0.5, 14, 10), 0.1, 2.5, 90 + i); palm.scale(1.0, 1.05, 0.42); palm.translate(0, 0.5, 0); mk(palm, M.skin, h);
      const fingers = [0, 1, 2, 3].map((f) => { const base = new THREE.Group(); base.position.set((f - 1.5) * 0.24, 0.98, 0); base.rotation.z = (f - 1.5) * -0.08; h.add(base);
        const s1 = mk(limbGeo(0.13, 0.11, 100 + f + i * 4, 0.8), M.skin, base); s1.scale.y = 0.85 + (f === 1 || f === 2 ? 0.15 : 0);
        const j2 = new THREE.Group(); j2.position.y = s1.scale.y; base.add(j2); const s2 = mk(limbGeo(0.11, 0.1, 110 + f + i * 4, 0.7), M.skin, j2); s2.scale.y = 0.7;
        const j3 = new THREE.Group(); j3.position.y = 0.7; j2.add(j3); mk(clawGeo(1.05), M.claw, j3); return {base, j2, j3}; });
      const thumb = new THREE.Group(); thumb.position.set(side * 0.5, 0.35, 0.15); thumb.rotation.set(0.5, 0, side * 0.9); h.add(thumb); mk(limbGeo(0.14, 0.11, 120 + i, 0.6), M.skin, thumb).scale.y = 0.65;
      const tj = new THREE.Group(); tj.position.y = 0.65; thumb.add(tj); mk(clawGeo(0.8), M.claw, tj);
      return {h, fingers, thumb}; });
    // feet: 3 long toes + a back spur, claws
    const feet = [0, 1].map((i) => { const f = new THREE.Group(); root.add(f); const sole = new THREE.BoxGeometry(1.0, 0.45, 1.5, 3, 2, 3); lumpy(sole, 0.12, 2, 130 + i); sole.translate(0, -0.25, 0.45); mk(sole, M.skin, f);
      for (let k = 0; k < 3; k++) { const t = new THREE.Group(); t.position.set((k - 1) * 0.32, -0.32, 1.1); t.rotation.set(PI / 2 - 0.15, (k - 1) * -0.25, 0); f.add(t); mk(limbGeo(0.16, 0.12, 140 + k, 0.7), M.skin, t).scale.y = 0.7; const c = new THREE.Group(); c.position.y = 0.68; c.rotation.x = 0.4; t.add(c); mk(clawGeo(0.7), M.claw, c); }
      const sp = new THREE.Group(); sp.position.set(0, -0.3, -0.35); sp.rotation.x = -PI / 2 - 0.4; f.add(sp); mk(clawGeo(0.5), M.claw, sp); return f; });
    return {root, torso, pelvis, neck, head, jaw, eyes, glows, glowM, glowM2, beams, beamM, eyeL, spot, tears, puffs, segs, joints, shoulders, hands, feet, M};
  }, []);
  const L = giantLocal(g), s = g.s ?? 1, eyes = g.eyes ?? 1, t = g.t;
  o.root.position.set(g.p[0], (g.p[1] ?? 0) + (g.ground ?? 0), g.p[2]); o.root.rotation.set(0, g.ry, 0); o.root.scale.setScalar(s);
  o.torso.position.copy(L.P); o.torso.quaternion.copy(L.Rt); o.torso.scale.set(1 + 0.015 * Math.sin(t * 1.25), 1, 1 + 0.03 * Math.sin(t * 1.25));
  o.pelvis.position.copy(L.P).add(v(0, -0.1, 0)); o.pelvis.quaternion.copy(L.Rt);
  const seg = (m: THREE.Object3D, A: THREE.Vector3, B: THREE.Vector3) => { const d = B.clone().sub(A); m.position.copy(A); m.quaternion.copy(qFrom(d)); m.scale.set(1, d.length(), 1); };
  seg(o.neck, L.neck.clone().add(v(0, -0.6, -0.2).applyQuaternion(L.Rt)), L.head.clone().add(v(0, 0.2, -0.1).applyQuaternion(L.Rh)));
  o.head.position.copy(L.head); o.head.quaternion.copy(L.Rh); o.jaw.rotation.x = 0.08 + 0.75 * (g.jaw ?? 0);
  o.eyes.forEach((e) => (e.scale.setScalar(0.4 + 0.6 * Math.min(1, eyes)))); (o.eyes[0].material as THREE.MeshBasicMaterial).color.setRGB(3.0 * eyes + 0.05, 2.8 * eyes + 0.04, 1.1 * eyes);
  o.glows.forEach((q, i) => q.scale.setScalar((i % 2 ? 0.75 : 0.3) * eyes)); o.glowM.opacity = 0.9 * Math.min(1, eyes); o.glowM2.opacity = 0.22 * Math.min(1, eyes);
  o.beamM.opacity = 0.16 * (g.beam ?? 0); o.beams.forEach((b) => (b.visible = (g.beam ?? 0) > 0.01)); o.eyeL.intensity = 1.2 * eyes; o.spot.intensity = 900 * (g.beam ?? 0);
  // arms + legs
  for (let i = 0; i < 2; i++) { seg(o.segs.up[i], L.sh[i], L.el[i]); seg(o.segs.fore[i], L.el[i], L.wr[i]); seg(o.segs.thigh[i], L.hip[i], L.kn[i]); seg(o.segs.shin[i], L.kn[i], L.an[i]);
    o.joints[i].position.copy(L.el[i]); o.joints[2 + i].position.copy(L.wr[i]); o.joints[4 + i].position.copy(L.kn[i]); o.shoulders[i].position.copy(L.sh[i]);
    // hand frame: fingers along the forearm, palm facing `palm` (default: inward + a little forward)
    const A = i === 0 ? g.armL : g.armR, side = i === 0 ? 1 : -1, Y = L.wr[i].clone().sub(L.el[i]).normalize();
    const want = A?.palm ? v(...A.palm).applyQuaternion(rootQ(g).invert()) : v(-side, 0, 0.6).applyQuaternion(L.Rt); const Z = want.sub(Y.clone().multiplyScalar(want.dot(Y))).normalize(), X = Y.clone().cross(Z);
    const H = o.hands[i]; H.h.position.copy(L.wr[i]); H.h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
    const curl = A?.curl ?? (0.35 + 0.08 * Math.sin(t * 1.1 + i)), spread = A?.spread ?? 0.1;
    H.fingers.forEach((f, k) => { f.base.rotation.set(curl * 0.9, 0, (k - 1.5) * -(0.08 + spread)); f.j2.rotation.x = curl * 1.1; f.j3.rotation.x = 0.2 + curl * 0.5; });
    // feet: flat on the ground, toes forward (a little up while swinging)
    const F = o.feet[i]; F.position.copy(L.an[i]); F.rotation.set(-0.25 * L.lift[i], 0, 0); }
  // tears: three drops per eye sliding down the cheek, then falling
  const tr = g.tear ?? 0; o.tears.forEach((d) => { const {s: sd, k} = d.userData as {s: number; k: number}, u = ((t * 0.6 + k / 3) % 1); d.visible = tr > 0.02;
    d.position.set(sd * (0.33 + 0.08 * u), 0.4 - u * 0.9 - (u > 0.6 ? (u - 0.6) * 3 : 0), 0.78 - u * 0.1); d.scale.set(tr, 1.6 * tr, tr); });
  const br = g.breath ?? 0; o.puffs.forEach((p, k) => { const u = ((t * 0.45 + k / 6) % 1); p.position.set(0, -0.15 - u * 0.4, 1.8 + u * 2.4); p.scale.setScalar(0.4 + u * 2.2); (p.material as THREE.SpriteMaterial).opacity = br * 0.08 * Math.sin(PI * u); });
  return <primitive object={o.root} />;
};
/** times (s) in [t0, t1] when a foot of a walking giant touches down: walkAt(t) = metres walked */
export function giantSteps(walkAt: (t: number) => number, t0: number, t1: number, dt = 1 / 60): number[] {
  const o: number[] = []; let prev = walkAt(t0); for (let t = t0 + dt; t <= t1; t += dt) { const w = walkAt(t); if (Math.floor(w / G.STEP) !== Math.floor(prev / G.STEP)) o.push(t); prev = w; } return o;
}

/** one giant hand on its own (Kai's hands turning into the giant's in 08 t_grow): wrist at p, fingers along local +y, palm facing local +z.
 *  rot = Euler (rad, 'YXZ'), s = scale (1 = the giant's own hand, ~1.1 m long), curl 0 open .. 1.3 fist */
export const GiantHand: React.FC<{p: V3; rot?: V3; s?: number; curl?: number; spread?: number; side?: number}> = ({p, rot = [0, 0, 0], s = 1, curl = 0.3, spread = 0.15, side = 1}) => {
  const o = useMemo(() => { const M = (_GM ??= makeMats()), h = new THREE.Group(), mk = (geo: THREE.BufferGeometry, m: THREE.Material, par: THREE.Object3D) => { const q = new THREE.Mesh(geo, m); q.castShadow = true; q.receiveShadow = true; par.add(q); return q; };
    const palm = lumpy(new THREE.SphereGeometry(0.5, 14, 10), 0.1, 2.5, 97); palm.scale(1.0, 1.05, 0.42); palm.translate(0, 0.5, 0); mk(palm, M.skin, h);
    const wrist = limbGeo(0.34, 0.4, 98, 0.6); wrist.translate(0, -0.55, 0); mk(wrist, M.skin, h);
    const fingers = [0, 1, 2, 3].map((f) => { const base = new THREE.Group(); base.position.set((f - 1.5) * 0.24, 0.98, 0); h.add(base);
      const s1 = mk(limbGeo(0.13, 0.11, 200 + f, 0.8), M.skin, base); s1.scale.y = 0.85 + (f === 1 || f === 2 ? 0.15 : 0);
      const j2 = new THREE.Group(); j2.position.y = s1.scale.y; base.add(j2); mk(limbGeo(0.11, 0.1, 210 + f, 0.7), M.skin, j2).scale.y = 0.7;
      const j3 = new THREE.Group(); j3.position.y = 0.7; j2.add(j3); mk(clawGeo(1.05), M.claw, j3); return {base, j2, j3}; });
    const thumb = new THREE.Group(); thumb.position.set(side * 0.5, 0.35, 0.15); thumb.rotation.set(0.5, 0, side * 0.9); h.add(thumb); mk(limbGeo(0.14, 0.11, 220, 0.6), M.skin, thumb).scale.y = 0.65;
    const tj = new THREE.Group(); tj.position.y = 0.65; thumb.add(tj); mk(clawGeo(0.8), M.claw, tj);
    return {h, fingers}; }, [side]);
  o.fingers.forEach((f, k) => { f.base.rotation.set(curl * 0.9, 0, (k - 1.5) * -(0.08 + spread)); f.j2.rotation.x = curl * 1.1; f.j3.rotation.x = 0.2 + curl * 0.5; });
  return <group position={p} rotation={[rot[0], rot[1], rot[2], 'YXZ']} scale={s}><primitive object={o.h} /></group>;
};
