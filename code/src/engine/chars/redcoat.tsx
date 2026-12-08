// ENGINE char redcoat (2026-12-08, 09_red_town): HIM — the thing in the woods. 3.3 m tall and thin as a rake, hunched, a long
// blood-red coat down to the ground (tattered hem, high collar), long arms in red sleeves, grey hands with long thin fingers and black
// nails, a WHITE MASK (cracked porcelain) with a wide CARVED SMILE and deep black eye holes (two dim red points far inside), long
// black hair hanging behind the mask. Posed every frame: <RedCoat c={...} />; rcPoint(c, name) gives world points for cameras + props.
// Local frame: root on the ground between the feet, +z = forward, +x = his LEFT. Metres (s = overall scale).
import React, {useMemo} from 'react';
import * as THREE from 'three';

type V3 = [number, number, number];
const PI = Math.PI;
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** an arm target: world point for the hand (k = blend from the hanging pose), curl 0..1 fingers, wrist = bend (rad, + = palm down/forward) */
export type RArm = {p?: V3; k?: number; curl?: number; wrist?: number; pole?: V3};
export type RedCoatP = {p: V3; ry: number; t: number;
  walk?: number;     // distance walked (m): drives the leg cycle
  stride?: number;   // 0..1 how much he is walking (0 = standing)
  hunch?: number;    // 0..1 (default 0.55)
  lean?: number;     // forward lean of the whole body (rad)
  crouch?: number;   // 0..1 knees bend
  head?: [number, number, number];   // yaw, pitch (+ = look down), roll (the creepy tilt)
  twist?: number;    // chest yaw (rad)
  sniff?: number;    // 0..1: head jerks up, short sharp breaths
  breath?: number;   // 0..1 slow chest rise
  armL?: RArm; armR?: RArm;
  eyes?: number;     // the red points in the eye holes (0..1.5)
  wet?: number;      // 0..1 the coat shines (still wet)
  s?: number; hidden?: boolean;
};
export const RC = {HIP: 1.72, THIGH: 0.86, SHIN: 0.8, SPINE: 0.55, CHEST: 0.62, NECK: 0.26, UP: 0.74, FORE: 0.7, STEP: 0.95};

// ------------------------------------------------------------------ skeleton (pure Object3D: also used headless for rcPoint)
type Skel = {root: THREE.Object3D; hips: THREE.Object3D; spine: THREE.Object3D; chest: THREE.Object3D; neck: THREE.Object3D; head: THREE.Object3D;
  sh: [THREE.Object3D, THREE.Object3D]; up: [THREE.Object3D, THREE.Object3D]; fore: [THREE.Object3D, THREE.Object3D]; hand: [THREE.Object3D, THREE.Object3D];
  thigh: [THREE.Object3D, THREE.Object3D]; shin: [THREE.Object3D, THREE.Object3D]; foot: [THREE.Object3D, THREE.Object3D]; skirt: THREE.Object3D; fingers: THREE.Object3D[][]};
const O = (parent: THREE.Object3D | null, x = 0, y = 0, z = 0) => { const o = new THREE.Object3D(); o.position.set(x, y, z); parent?.add(o); return o; };
function makeSkel(): Skel {
  const root = O(null), hips = O(root, 0, RC.HIP, 0), spine = O(hips), chest = O(spine, 0, RC.SPINE, 0), neck = O(chest, 0, RC.CHEST - 0.02, 0.06), head = O(neck, 0, RC.NECK, 0);
  const sh = [O(chest, 0.27, RC.CHEST - 0.1, 0), O(chest, -0.27, RC.CHEST - 0.1, 0)] as [THREE.Object3D, THREE.Object3D];
  const up = [O(sh[0]), O(sh[1])] as [THREE.Object3D, THREE.Object3D], fore = [O(up[0], 0, -RC.UP, 0), O(up[1], 0, -RC.UP, 0)] as [THREE.Object3D, THREE.Object3D];
  const hand = [O(fore[0], 0, -RC.FORE, 0), O(fore[1], 0, -RC.FORE, 0)] as [THREE.Object3D, THREE.Object3D];
  const thigh = [O(hips, 0.12, 0, 0), O(hips, -0.12, 0, 0)] as [THREE.Object3D, THREE.Object3D], shin = [O(thigh[0], 0, -RC.THIGH, 0), O(thigh[1], 0, -RC.THIGH, 0)] as [THREE.Object3D, THREE.Object3D];
  const foot = [O(shin[0], 0, -RC.SHIN, 0), O(shin[1], 0, -RC.SHIN, 0)] as [THREE.Object3D, THREE.Object3D];
  const skirt = O(hips);
  // fingers: per hand 5 chains (4 long fingers + thumb) of 3 joints
  const fingers: THREE.Object3D[][] = [];
  for (const s of [0, 1]) for (let f = 0; f < 5; f++) { const sx = s === 0 ? 1 : -1, thumb = f === 4, x = thumb ? sx * 0.05 : sx * (-0.036 + f * 0.024), base = O(hand[s], x, thumb ? -0.06 : -0.12, thumb ? 0.03 : 0);
    if (thumb) base.rotation.set(0.5, 0, sx * 0.6); const ch = [base]; let p = base; for (let j = 1; j < 3; j++) { p = O(p, 0, thumb ? -0.06 : -0.085, 0); ch.push(p); } fingers.push(ch); }
  return {root, hips, spine, chest, neck, head, sh, up, fore, hand, thigh, shin, foot, skirt, fingers};
}
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), NY = new THREE.Vector3(0, -1, 0);
/** turn bone o (rest axis local -y) so that it points along world dir d */
function aimBone(o: THREE.Object3D, d: THREE.Vector3, k: number) {
  o.parent!.getWorldQuaternion(_q); _q.invert(); const dl = d.clone().applyQuaternion(_q).normalize();
  _q2.setFromUnitVectors(NY, dl); o.quaternion.slerp(_q2, k);
}
function poseSkel(S: Skel, c: RedCoatP) {
  const t = c.t, s = c.s ?? 1, st = c.stride ?? 0, w = c.walk ?? 0, hunch = c.hunch ?? 0.55, cr = c.crouch ?? 0, br = (c.breath ?? 1) * 0.5 * (0.5 + 0.5 * Math.sin(t * 1.3));
  const sn = c.sniff ?? 0, sniffJ = sn * (0.5 + 0.5 * Math.sin(t * 22)) * 0.06;
  S.root.position.set(...c.p); S.root.rotation.set(0, c.ry, 0); S.root.scale.setScalar(s);
  // legs: a long slow stride; knees bend on the lifted leg; crouch bends both
  const ph = (w / (2 * RC.STEP)) * 2 * PI, bob = st * 0.04 * Math.cos(ph * 2);
  const kneeC = cr * 1.1, hipY = RC.HIP - (RC.THIGH + RC.SHIN) * (1 - Math.cos(kneeC / 2)) * 0.9;
  S.hips.position.set(0, hipY + bob, 0); S.hips.rotation.set(0, 0.06 * st * Math.sin(ph), 0.03 * st * Math.sin(ph));
  for (const i of [0, 1]) { const p = ph + (i ? PI : 0), sw = Math.sin(p) * 0.42 * st, lift = Math.max(0, Math.cos(p)) * st;
    S.thigh[i].rotation.set(-sw - kneeC / 2, 0, (i ? -1 : 1) * 0.02); S.shin[i].rotation.set(lift * 0.7 + kneeC, 0, 0); S.foot[i].rotation.set(-(lift * 0.7 + kneeC) + sw * 0.6 + kneeC / 2, 0, 0); }
  // body: hunched, leaning, a slow breath; the sniff jerks the head up
  S.spine.rotation.set(0.2 * hunch + (c.lean ?? 0) + 0.05 * st, (c.twist ?? 0) * 0.4, 0);
  S.chest.rotation.set(0.32 * hunch - 0.05 * br - sn * 0.1, (c.twist ?? 0) * 0.6, 0); S.chest.scale.set(1, 1, 1 + 0.03 * br + sniffJ * 0.4);
  const hd = c.head ?? [0, 0, 0];
  S.neck.rotation.set(0.35 * hunch * 0.6 + hd[1] * 0.35 - sn * 0.35, hd[0] * 0.3, 0);
  S.head.rotation.set(hd[1] * 0.65 - 0.45 * hunch * 0.6 - sn * 0.35 - sniffJ, hd[0] * 0.7, hd[2], 'YXZ');
  // arms: hanging long and loose, swinging with the walk; then IK toward targets
  for (const i of [0, 1]) { const sx = i ? -1 : 1, sw = Math.sin(ph + (i ? 0 : PI)) * 0.3 * st, idle = 0.03 * Math.sin(t * 0.9 + i * 2);
    S.sh[i].rotation.set(0, 0, sx * 0.04); S.up[i].rotation.set(-sw - 0.12 - idle, 0, sx * 0.12); S.fore[i].rotation.set(-0.25 - 0.15 * st, 0, 0); S.hand[i].rotation.set(0.1, 0, 0); }
  S.root.updateMatrixWorld(true);
  for (const i of [0, 1]) { const A = i ? c.armR : c.armL; if (!A?.p || (A.k ?? 1) <= 0) continue; const k = A.k ?? 1, sx = i ? -1 : 1;
    const Sw = S.up[i].getWorldPosition(new THREE.Vector3()), T = new THREE.Vector3(...A.p), L1 = RC.UP * s, L2 = (RC.FORE + 0.12) * s;
    const d = T.clone().sub(Sw); let D = d.length(); D = Math.min(D, (L1 + L2) * 0.995); const dn = d.normalize();
    const pole = A.pole ? new THREE.Vector3(...A.pole) : new THREE.Vector3(sx * 0.7, -0.6, -0.5).applyQuaternion(S.chest.getWorldQuaternion(new THREE.Quaternion()));
    const pn = pole.sub(dn.clone().multiplyScalar(pole.dot(dn))).normalize(); const a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const E = Sw.clone().add(dn.clone().multiplyScalar(a)).add(pn.multiplyScalar(h));
    aimBone(S.up[i], E.clone().sub(Sw), k); S.up[i].updateMatrixWorld(true);
    const Ew = S.fore[i].getWorldPosition(new THREE.Vector3()); aimBone(S.fore[i], Sw.clone().add(dn.multiplyScalar(D)).sub(Ew), k); S.fore[i].updateMatrixWorld(true);
    S.hand[i].rotation.set(0.1 + (A.wrist ?? 0) * k, 0, 0); }
  // fingers: long, half curled; curl from the arm target
  for (let i = 0; i < 10; i++) { const side = i < 5 ? 0 : 1, A = side ? c.armR : c.armL, cu = A?.curl ?? 0.35, f = i % 5, tw = 0.06 * Math.sin(t * 2.3 + i);
    S.fingers[i].forEach((j, n) => { if (f === 4 && n === 0) return; j.rotation.x = (n === 0 ? 0.25 : 0.45) * cu * 1.4 + tw; }); }
  // the coat skirt hangs from the hips: trails a little behind when he walks
  S.skirt.rotation.set(-0.07 * st - 0.03 * st * Math.cos(ph * 2) - 0.2 * hunch * 0.3 + cr * 0.15, 0, 0.03 * st * Math.sin(ph));
  S.root.updateMatrixWorld(true);
}
const PT = makeSkel();
/** world points: 'head' (centre), 'mask' (front of the mask), 'eyes' (between the eye holes), 'chest', 'hips', 'handL', 'handR', 'top' */
export function rcPoint(c: RedCoatP, name: 'head' | 'mask' | 'eyes' | 'chest' | 'hips' | 'handL' | 'handR' | 'top'): V3 {
  poseSkel(PT, c); const v = new THREE.Vector3();
  if (name === 'head') PT.head.localToWorld(v.set(0, 0.14, 0)); else if (name === 'mask') PT.head.localToWorld(v.set(0, 0.14, 0.16)); else if (name === 'eyes') PT.head.localToWorld(v.set(0, 0.187, 0.15));
  else if (name === 'top') PT.head.localToWorld(v.set(0, 0.36, 0)); else if (name === 'chest') PT.chest.localToWorld(v.set(0, 0.3, 0.1)); else if (name === 'hips') PT.hips.getWorldPosition(v);
  else PT.hand[name === 'handL' ? 0 : 1].localToWorld(v.set(0, -0.14, 0));
  return [v.x, v.y, v.z];
}

// ------------------------------------------------------------------ the mask texture
const MW = 0.165, MH = 0.235, MD = 0.12;   // mask half-width, half-height, depth (m)
function maskTex() {
  const W = 512, H = 730, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!, r = R(77);
  const bg = g.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H / 2, W * 0.75); bg.addColorStop(0, '#f2efe6'); bg.addColorStop(0.6, '#dcd6c8'); bg.addColorStop(1, '#9a9282'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 1400; k++) { g.fillStyle = `rgba(${90 + r() * 40},${80 + r() * 30},${70 + r() * 30},${0.02 + r() * 0.05})`; g.beginPath(); g.arc(r() * W, r() * H, 1 + r() * 7, 0, 7); g.fill(); }
  const ex = [W * 0.32, W * 0.68], ey = H * 0.4;
  // carved brows: raised, thin, happy (wrong)
  g.strokeStyle = 'rgba(40,30,24,0.75)'; g.lineWidth = 5; g.lineCap = 'round';
  for (const s of [-1, 1]) { const x = s < 0 ? ex[0] : ex[1]; g.beginPath(); g.moveTo(x - s * 62, ey - 52); g.quadraticCurveTo(x, ey - 98, x + s * 66, ey - 70); g.stroke(); }
  // eye holes: tilted almonds, pitch black, soft dark rim (depth)
  for (const s of [-1, 1]) { const x = s < 0 ? ex[0] : ex[1]; g.save(); g.translate(x, ey); g.rotate(s * -0.22);
    const rim = g.createRadialGradient(0, 0, 10, 0, 0, 78); rim.addColorStop(0, 'rgba(30,20,18,0.9)'); rim.addColorStop(0.5, 'rgba(60,46,40,0.45)'); rim.addColorStop(1, 'rgba(60,46,40,0)'); g.fillStyle = rim; g.beginPath(); g.ellipse(0, 0, 78, 50, 0, 0, 7); g.fill();
    g.fillStyle = '#050304'; g.beginPath(); g.moveTo(-52, 4); g.quadraticCurveTo(0, -44, 54, -6); g.quadraticCurveTo(4, 30, -52, 4); g.fill(); g.restore(); }
  // nose: two small carved slits
  g.fillStyle = '#1a120e'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(W / 2 + s * 14, H * 0.555, 4, 13, s * 0.3, 0, 7); g.fill(); }
  // THE SMILE: a huge carved crescent, cheek to cheek, curling up under the eyes; teeth cut in thin slivers
  const mY = H * 0.66, x0 = W * 0.1, x1 = W * 0.9;
  const upper = (u: number) => mY + 52 * Math.sin(u * PI) - 70 * Math.pow(Math.abs(u - 0.5) * 2, 3.2), lower = (u: number) => mY + 100 * Math.sin(u * PI) - 76 * Math.pow(Math.abs(u - 0.5) * 2, 3.0);
  g.fillStyle = '#060304'; g.beginPath(); for (let k = 0; k <= 60; k++) { const u = k / 60; g.lineTo(x0 + (x1 - x0) * u, upper(u)); } for (let k = 60; k >= 0; k--) { const u = k / 60; g.lineTo(x0 + (x1 - x0) * u, lower(u)); } g.closePath(); g.fill();
  // teeth: narrow, uneven, pointing in from both lips
  for (let k = 1; k < 26; k++) { const u = 0.06 + k / 26 * 0.88, x = x0 + (x1 - x0) * u, a = upper(u), b = lower(u), gap = b - a; if (gap < 10) continue; const tw = 5 + r() * 3;
    g.fillStyle = `rgb(${200 + r() * 30},${192 + r() * 28},${170 + r() * 25})`; g.beginPath(); g.moveTo(x - tw, a); g.lineTo(x + tw, a); g.lineTo(x + r() * 2, a + gap * (0.42 + r() * 0.12)); g.fill();
    g.beginPath(); g.moveTo(x - tw + 6, b); g.lineTo(x + tw + 6, b); g.lineTo(x + 6 + r() * 2, b - gap * (0.38 + r() * 0.12)); g.fill(); }
  // cut lines past the corners (carved deeper into the cheeks)
  g.strokeStyle = '#140c0a'; g.lineWidth = 4; for (const s of [-1, 1]) { const x = s < 0 ? x0 : x1, y = upper(s < 0 ? 0 : 1); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - s * 6, y - 40, x + s * 10, y - 78); g.stroke(); }
  // old blood: in the cuts of the smile, dripped down from the mouth corners and the chin
  for (let k = 0; k < 90; k++) { const u = r(), x = x0 + (x1 - x0) * u, y = lower(u) + 2; g.fillStyle = `rgba(${70 + r() * 40},6,8,${0.25 + r() * 0.35})`; g.beginPath(); g.ellipse(x, y + r() * 6, 3 + r() * 6, 2 + r() * 3, 0, 0, 7); g.fill(); }
  for (const [x, len] of [[W * 0.22, 120], [W * 0.43, 70], [W * 0.61, 150], [W * 0.79, 90]] as [number, number][]) { const y = lower((x - x0) / (x1 - x0));
    const gr = g.createLinearGradient(0, y, 0, y + len); gr.addColorStop(0, 'rgba(110,8,10,0.75)'); gr.addColorStop(1, 'rgba(70,4,6,0)'); g.fillStyle = gr; g.fillRect(x - 3, y, 6, len); g.beginPath(); g.arc(x, y + len * 0.8, 5, 0, 7); g.fill(); }
  // cracks
  g.strokeStyle = 'rgba(40,32,28,0.7)'; g.lineWidth = 2;
  for (const [sx, sy, n] of [[W * 0.7, 30, 9], [W * 0.2, H * 0.22, 7], [W * 0.55, H * 0.9, 6]] as number[][]) { let x = sx, y = sy; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < n; k++) { x += (r() - 0.5) * 40; y += 14 + r() * 22; g.lineTo(x, y); } g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** front half of an ellipsoid with planar UVs (the mask) */
function maskGeo() {
  const g = new THREE.SphereGeometry(1, 40, 32, 0, PI, 0, PI); g.scale(MW, MH, MD); const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { uv.setXY(i, 0.5 + p.getX(i) / (2 * MW), 0.5 + p.getY(i) / (2 * MH)); } g.computeVertexNormals(); return g;
}

// ------------------------------------------------------------------ meshes
function coatSkirtGeo() {
  // lathe: waist (r 0.25) down to the hem (r 0.52) 1.6 m below; then tattered: hem vertices pulled down/up unevenly, a back vent
  const pts: THREE.Vector2[] = []; for (let k = 0; k <= 14; k++) { const u = k / 14; pts.push(new THREE.Vector2(0.25 + 0.27 * Math.pow(u, 1.3), -u * 1.6)); }
  const g = new THREE.LatheGeometry(pts, 48, 0.16, 2 * PI - 0.32); const p = g.attributes.position as THREE.BufferAttribute, r = R(9);
  const tear: number[] = Array.from({length: 49}, () => (r() - 0.5) * 0.12 + (r() < 0.18 ? -0.14 : 0));
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), u = -y / 1.6, a = Math.atan2(p.getX(i), p.getZ(i)), j = Math.round(((a + 2 * PI) % (2 * PI)) / (2 * PI) * 48) % 49;
    p.setZ(i, p.getZ(i) * 0.82); if (u > 0.85) p.setY(i, y + tear[j] * (u - 0.85) / 0.15); const fold = 1 + 0.035 * Math.sin(a * 9) * u; p.setX(i, p.getX(i) * fold); p.setZ(i, p.getZ(i) * fold); }
  g.computeVertexNormals(); return g;
}
function hairGeo() {
  const r = R(13), parts: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 70; k++) { const a = PI * 0.25 + r() * PI * 1.5, L = 0.35 + r() * 0.55, w = 0.012 + r() * 0.014, b = new THREE.BoxGeometry(w, L, w * 0.5);
    b.translate(0, -L / 2, 0); b.rotateX(-0.12 - r() * 0.15); b.rotateZ((r() - 0.5) * 0.18); b.rotateY(a); b.translate(Math.sin(a) * 0.14, 0.24 + r() * 0.05, Math.cos(a) * 0.14 * 0.9); parts.push(b.toNonIndexed()); }
  const cap = new THREE.SphereGeometry(1, 20, 14); cap.scale(0.155, 0.2, 0.15); cap.translate(0, 0.14, -0.01); parts.push(cap.toNonIndexed());
  for (const q of parts) for (const a of Object.keys(q.attributes)) if (a !== 'position' && a !== 'normal') q.deleteAttribute(a);
  const out = new THREE.BufferGeometry(); const pos: number[] = [], nor: number[] = []; for (const q of parts) { pos.push(...(q.attributes.position.array as Float32Array)); nor.push(...(q.attributes.normal.array as Float32Array)); }
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return out;
}
let _mats: Record<string, THREE.Material> | null = null;
function mats() {
  if (_mats) return _mats;
  return (_mats = {
    coat: new THREE.MeshPhysicalMaterial({color: '#7e0a10', roughness: 0.55, sheen: 0.8, sheenColor: new THREE.Color('#ff5a4a'), sheenRoughness: 0.5, clearcoat: 0.0, side: THREE.DoubleSide}),
    coatIn: new THREE.MeshStandardMaterial({color: '#2a0405', roughness: 0.9, side: THREE.BackSide}),
    cuff: new THREE.MeshStandardMaterial({color: '#3a0508', roughness: 0.7}),
    btn: new THREE.MeshStandardMaterial({color: '#1a1414', roughness: 0.3, metalness: 0.5}),
    skin: new THREE.MeshStandardMaterial({color: '#a8a49c', roughness: 0.6}),
    nail: new THREE.MeshStandardMaterial({color: '#0e0c0c', roughness: 0.25, metalness: 0.1}),
    pants: new THREE.MeshStandardMaterial({color: '#141214', roughness: 0.9}),
    boot: new THREE.MeshStandardMaterial({color: '#0c0a0a', roughness: 0.4}),
    hair: new THREE.MeshStandardMaterial({color: '#060506', roughness: 0.7}),
    mask: new THREE.MeshStandardMaterial({map: maskTex(), roughness: 0.38, metalness: 0.0, emissive: '#ffffff', emissiveIntensity: 0.05, side: THREE.DoubleSide}),
    eye: new THREE.MeshBasicMaterial({color: '#ff2a10', toneMapped: false}),
  });
}
const mesh = (parent: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.castShadow = true; q.receiveShadow = true; parent.add(q); return q; };
const bone = (L: number, r0: number, r1: number, seg = 10) => { const g = new THREE.CylinderGeometry(r1, r0, L, seg); g.translate(0, -L / 2, 0); return g; };   // hangs from its joint along -y

function build() {
  const S = makeSkel(), M = mats();
  // legs (mostly under the coat) + pointed boots
  for (const i of [0, 1]) { mesh(S.thigh[i], bone(RC.THIGH, 0.085, 0.065), M.pants); mesh(S.shin[i], bone(RC.SHIN, 0.06, 0.045), M.pants);
    const b = new THREE.CylinderGeometry(0.05, 0.07, 0.34, 8); b.rotateX(PI / 2); mesh(S.foot[i], b, M.boot, 0, -0.04, 0.09); mesh(S.foot[i], new THREE.ConeGeometry(0.05, 0.16, 8), M.boot, 0, -0.05, 0.32, PI / 2); }
  // coat: skirt (from the hips), body (spine + chest), collar, buttons
  mesh(S.skirt, coatSkirtGeo(), M.coat, 0, 0.12, 0); mesh(S.skirt, coatSkirtGeo(), M.coatIn, 0, 0.12, 0);
  { const g = new THREE.CylinderGeometry(0.26, 0.25, RC.SPINE + 0.14, 20); g.scale(1, 1, 0.74); g.translate(0, RC.SPINE / 2 - 0.02, 0); mesh(S.spine, g, M.coat); }
  { const g = new THREE.CylinderGeometry(0.31, 0.26, RC.CHEST, 20); g.scale(1, 1, 0.68); g.translate(0, RC.CHEST / 2, 0); mesh(S.chest, g, M.coat);
    const sh = new THREE.SphereGeometry(1, 16, 10); sh.scale(0.36, 0.11, 0.21); mesh(S.chest, sh, M.coat, 0, RC.CHEST - 0.02, 0);
    const col = new THREE.CylinderGeometry(0.17, 0.2, 0.36, 18, 1, true, PI * 0.18, PI * 1.64); mesh(S.chest, col, M.coat, 0, RC.CHEST + 0.12, 0.0, -0.12);
    for (let k = 0; k < 6; k++) mesh(k < 3 ? S.chest : S.spine, new THREE.SphereGeometry(0.022, 8, 6), M.btn, 0.06, k < 3 ? 0.12 + k * 0.17 : 0.05 + (k - 3) * 0.17, k < 3 ? 0.215 : 0.195); }
  // arms: red sleeves, dark cuffs, grey gaunt hands with long fingers and black nails
  for (const i of [0, 1]) { mesh(S.up[i], bone(RC.UP, 0.085, 0.075), M.coat); const sp = new THREE.SphereGeometry(0.095, 12, 8); mesh(S.up[i], sp, M.coat);
    mesh(S.fore[i], bone(RC.FORE - 0.06, 0.075, 0.092), M.coat); mesh(S.fore[i], bone(0.07, 0.096, 0.096), M.cuff, 0, -(RC.FORE - 0.1), 0);
    mesh(S.fore[i], bone(0.14, 0.035, 0.03), M.skin, 0, -RC.FORE + 0.06, 0);
    const palm = new THREE.BoxGeometry(0.095, 0.13, 0.035); palm.translate(0, -0.065, 0); mesh(S.hand[i], palm, M.skin); }
  S.fingers.forEach((ch) => ch.forEach((j, n) => { const thumb = ch[0].position.y > -0.08, L = thumb ? 0.06 : 0.085; mesh(j, bone(L, 0.011 - n * 0.002, 0.009 - n * 0.002, 6), M.skin);
    if (n === 2) { const nail = new THREE.ConeGeometry(0.008, 0.05, 6); nail.rotateX(PI); nail.translate(0, -L - 0.02, 0.002); mesh(j, nail, M.nail); } }));
  // neck, hair, mask, eyes
  mesh(S.neck, (() => { const g = new THREE.CylinderGeometry(0.045, 0.055, RC.NECK + 0.06, 10); g.translate(0, RC.NECK / 2, 0); return g; })(), M.skin);
  mesh(S.head, hairGeo(), M.hair);
  const mk = mesh(S.head, maskGeo(), M.mask, 0, 0.14, 0.035); mk.castShadow = true;
  const eyes: THREE.Mesh[] = []; for (const s of [-1, 1]) { const e = mesh(S.head, new THREE.SphereGeometry(0.0075, 8, 6), M.eye, s * 0.059, 0.187, 0.147); e.castShadow = false; eyes.push(e); }
  return {S, eyes};
}

/** HIM. Drawn at c.p; cast shadows. */
export const RedCoat: React.FC<{c: RedCoatP}> = ({c}) => {
  const o = useMemo(() => build(), []);
  poseSkel(o.S, c); o.S.root.visible = !c.hidden;
  const e = c.eyes ?? 1; for (const m of o.eyes) { m.visible = e > 0.02; m.scale.setScalar(0.6 + 0.4 * e); }
  const cm = mats().coat as THREE.MeshPhysicalMaterial; const wet = c.wet ?? 0; cm.clearcoat = 0.9 * wet; cm.clearcoatRoughness = 0.15; cm.roughness = 0.55 - 0.3 * wet;
  return <primitive object={o.S.root} />;
};
export {cl as rcClamp};

// ------------------------------------------------------------------ the mask on its own (lying on a table, hanging): p = centre, rot = euler
export const LooseMask: React.FC<{p: V3; rot?: V3; s?: number}> = ({p, rot = [0, 0, 0], s = 1}) => {
  const o = useMemo(() => { const g = new THREE.Group(), m = new THREE.Mesh(maskGeo(), mats().mask); m.castShadow = m.receiveShadow = true; g.add(m);
    const back = new THREE.Mesh(maskGeo(), new THREE.MeshStandardMaterial({color: '#cfc8b8', roughness: 0.6, side: THREE.BackSide})); g.add(back);
    for (const sx of [-1, 1]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.22, 4), mats().hair); st.position.set(sx * 0.15, 0.02, -0.02); st.rotation.set(0.3, 0, sx * 1.2); g.add(st); }
    return g; }, []);
  return <primitive object={o} position={p} rotation={rot} scale={s} />;
};
/** the long red coat hanging on a hook (p = the hook; the coat hangs 1.9 m down, facing +z rotated by ry); wet = drip shine */
export const HungCoat: React.FC<{p: V3; ry?: number; wet?: number}> = ({p, ry = 0, wet = 1}) => {
  const o = useMemo(() => { const g = new THREE.Group(), M = mats();
    const coat = (M.coat as THREE.MeshPhysicalMaterial).clone(); coat.clearcoat = 0.9 * wet; coat.clearcoatRoughness = 0.12; coat.roughness = 0.3;
    const sk = new THREE.Mesh(coatSkirtGeo(), coat); sk.scale.set(0.62, 0.92, 0.5); sk.position.y = -0.45; sk.castShadow = true; g.add(sk);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.22, 0.5, 16), coat); top.scale.z = 0.5; top.position.y = -0.25; top.castShadow = true; g.add(top);
    for (const sx of [-1, 1]) { const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.95, 10), coat); sl.position.set(sx * 0.2, -0.85, 0.02); sl.rotation.z = sx * 0.06; sl.castShadow = true; g.add(sl); }
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.18, 14, 1, true), coat); col.position.y = -0.04; g.add(col);
    return g; }, [wet]);
  return <primitive object={o} position={p} rotation={[0, ry, 0]} />;
};
