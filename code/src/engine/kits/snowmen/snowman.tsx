// ENGINE kit snowmen/snowman (2026-12-12, 15_snowmen): LIVING SNOWMEN. Real packed-snow balls (lumpy, sparkly, a bit of grit),
// coal eyes + coal-stone mouth, carrot nose, stick arms with twigs, knitted scarf, hats. They turn (head first, then the body),
// walk (small hops with squash on landing, body sways), lean, blink (the coal eyes squeeze shut), look at a point, talk (the mouth
// stones open), melt (slumped, lopsided, a puddle of ice at the base).
// kind: classic | puddle (Grandpa's: tiny, lumpy, half melted) | perfect (Mom's: big, smooth, top hat) | baker (chef hat, apron, juggles)
//       | mayor (three storeys, a crown) | twins (two heads that argue) | pike (stares).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';

export type V3 = [number, number, number];
const PI = Math.PI;
export type SnowKind = 'classic' | 'puddle' | 'perfect' | 'baker' | 'mayor' | 'twins' | 'pike';
export type SnowHat = 'none' | 'top' | 'beanie' | 'crown' | 'chef' | 'bucket';
export type SnowP = {p: V3; ry?: number; s?: number; kind?: SnowKind; t?: number; seed?: number;
  /** walked distance (m): drives the hop cycle; moving = 0..1 (how much the hop shows) */ walk?: number; moving?: number;
  /** turn (rad) added to ry; head leads: headTurn (rad) extra on the head only */ turn?: number; headTurn?: number; nod?: number;
  lean?: number; blink?: number; talk?: number; talk2?: number; melt?: number; scarf?: string | null; scarf2?: string; hat?: SnowHat; hatCol?: string;
  arms?: 'down' | 'up' | 'out' | 'juggle' | 'reach' | 'none'; reach?: number; nose?: boolean; buttons?: boolean; apron?: boolean;
  /** world point the head looks at (overrides headTurn) */ lookAt?: V3 | null; glow?: number;
  /** being built: 1 = the bottom ball only, 2 = + the middle, 3 = whole (default) */ parts?: number};

// ------------------------------------------------------------------ materials
function snowTex() { const N = 512, [c, g] = cv(N, N), img = g.createImageData(N, N), d = img.data;
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < N * N; i++) { const v = 228 + r() * 27; d[i * 4] = v; d[i * 4 + 1] = v; d[i * 4 + 2] = Math.min(255, v + 3); d[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0); g.filter = 'blur(1.4px)'; g.drawImage(c, 0, 0); g.filter = 'none';
  for (let k = 0; k < 120; k++) { g.fillStyle = `rgba(${150 + r() * 40},${150 + r() * 40},${160 + r() * 40},${0.08 + r() * 0.12})`; g.beginPath(); g.ellipse(r() * N, r() * N, 2 + r() * 14, 1 + r() * 6, r() * 3, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function bumpTex() { const N = 256, [c, g] = cv(N, N), img = g.createImageData(N, N), d = img.data; let s = 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < N * N; i++) { const v = 100 + r() * 155; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; } g.putImageData(img, 0, 0);
  g.filter = 'blur(1px)'; g.drawImage(c, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function knitTex(col: string, col2: string) { const [c, g] = cv(128, 128); g.fillStyle = col; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 8) for (let x = 0; x < 128; x += 8) { g.fillStyle = 'rgba(0,0,0,0.16)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y + 8); g.lineTo(x + 8, y); g.stroke(); g.fillRect(x + 3.5, y, 1, 8); }
  g.fillStyle = col2; for (const y of [20, 30, 92, 102]) g.fillRect(0, y, 128, 6); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
let _M: Record<string, THREE.Material> | null = null;
export function snowmanMats() {
  if (_M) return _M; const tex = snowTex(), bump = bumpTex();
  const snow = new THREE.MeshPhysicalMaterial({color: '#f6f9fd', map: tex, bumpMap: bump, bumpScale: 0.6, roughness: 0.72, sheen: 0.4, sheenColor: new THREE.Color('#dfe9ff'), sheenRoughness: 0.6, clearcoat: 0.08, clearcoatRoughness: 0.6});
  return (_M = {snow, smooth: new THREE.MeshPhysicalMaterial({color: '#fbfdff', map: tex, bumpMap: bump, bumpScale: 0.15, roughness: 0.55, sheen: 0.5, sheenColor: new THREE.Color('#e8f0ff'), clearcoat: 0.25, clearcoatRoughness: 0.4}),
    old: new THREE.MeshPhysicalMaterial({color: '#dfe3e6', map: tex, bumpMap: bump, bumpScale: 0.9, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25}),
    coal: new THREE.MeshStandardMaterial({color: '#0e0e10', roughness: 0.55, metalness: 0.1}), carrot: new THREE.MeshStandardMaterial({color: '#e8701e', roughness: 0.6}),
    stick: new THREE.MeshStandardMaterial({color: '#4a3424', roughness: 0.95}), ice: new THREE.MeshPhysicalMaterial({color: '#cfe0ee', roughness: 0.06, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.75}),
    hat: new THREE.MeshStandardMaterial({color: '#141416', roughness: 0.6}), band: new THREE.MeshStandardMaterial({color: '#8a1a1a', roughness: 0.7}),
    gold: new THREE.MeshStandardMaterial({color: '#e8b830', roughness: 0.25, metalness: 0.9, emissive: '#3a2a00', emissiveIntensity: 0.4}), gem: new THREE.MeshStandardMaterial({color: '#c81a2a', roughness: 0.1, metalness: 0.3}),
    chef: new THREE.MeshStandardMaterial({color: '#fbfbf6', roughness: 0.9}), apron: new THREE.MeshStandardMaterial({color: '#f2ece0', roughness: 0.9, side: THREE.DoubleSide}),
    bucket: new THREE.MeshStandardMaterial({color: '#8a929a', roughness: 0.4, metalness: 0.7})});
}
const _knit: Record<string, THREE.Material> = {};
const knit = (col: string, col2: string) => (_knit[col + col2] ??= new THREE.MeshStandardMaterial({map: knitTex(col, col2), roughness: 0.95}));

// ------------------------------------------------------------------ geometry
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
/** a packed-snow ball: radius 1, lumpy (amp), flattened bottom (flat, 0..1), optional slump (melt: sags + spreads at the bottom) */
function ball(seed: number, amp: number, flat = 0.15, melt = 0, seg = 44) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)), p = g.attributes.position as THREE.BufferAttribute, r = R(seed), ph = Array.from({length: 9}, () => r() * 6.283);
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = Math.sin(x * 3.1 + ph[0]) * Math.sin(y * 2.7 + ph[1]) * Math.sin(z * 3.3 + ph[2]) * 0.55 + Math.sin(x * 6.3 + ph[3]) * Math.sin(y * 5.9 + ph[4]) * Math.sin(z * 6.7 + ph[5]) * 0.3
      + Math.sin(x * 13 + ph[6]) * Math.sin(y * 11 + ph[7]) * Math.sin(z * 12 + ph[8]) * 0.15;
    let k = 1 + amp * n; if (melt > 0) { const lo = Math.max(0, -y); k *= 1 + melt * 0.35 * lo * lo; y = y * (1 - melt * 0.25) - melt * 0.06; }
    x *= k; z *= k; y *= k; if (y < -1 + flat * 2 * 0.5) y = -1 + flat + (y + 1 - flat) * 0.25; p.setXYZ(i, x, y, z); }
  g.computeVertexNormals(); return g; }
/** a stick arm: main twig along +x with two small forks, length L */
function armGeo(seed: number, L: number) {
  const r = R(seed), parts: THREE.BufferGeometry[] = [], seg = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number) => { const d = b.clone().sub(a), len = d.length(), c = new THREE.CylinderGeometry(r1, r0, len, 6);
    c.translate(0, len / 2, 0); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); c.translate(a.x, a.y, a.z); parts.push(c); };
  const a = new THREE.Vector3(0, 0, 0), m = new THREE.Vector3(L * 0.55, (r() - 0.3) * 0.08 * L, (r() - 0.5) * 0.08 * L), e = new THREE.Vector3(L, (r() - 0.2) * 0.12 * L, (r() - 0.5) * 0.1 * L);
  seg(a, m, 0.022 * L, 0.016 * L); seg(m, e, 0.016 * L, 0.008 * L);
  const f1 = m.clone().lerp(e, 0.5); seg(f1, f1.clone().add(new THREE.Vector3(0.18 * L, 0.2 * L, 0.03 * L)), 0.009 * L, 0.004 * L);
  seg(e, e.clone().add(new THREE.Vector3(0.12 * L, -0.1 * L, 0.04 * L)), 0.007 * L, 0.003 * L); seg(e, e.clone().add(new THREE.Vector3(0.1 * L, 0.12 * L, -0.03 * L)), 0.007 * L, 0.003 * L);
  const out = parts.map((q) => q.toNonIndexed()); const pos: number[] = [], nor: number[] = [];
  for (const q of out) { pos.push(...(q.attributes.position.array as Float32Array)); nor.push(...(q.attributes.normal.array as Float32Array)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g; }
function carrotGeo(len: number, bend = 0) { const g = new THREE.ConeGeometry(0.055, len, 10, 6); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), u = (y + len / 2) / len, ring = 1 + 0.08 * Math.sin(u * 40); p.setX(i, p.getX(i) * ring); p.setZ(i, p.getZ(i) * ring + bend * (1 - u) * (1 - u) * len * 0.0); p.setY(i, y); }
  g.rotateX(PI / 2); g.translate(0, 0, len / 2); if (bend) { const q = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) { const z = q.getZ(i); q.setY(i, q.getY(i) - bend * z * z); } }
  g.computeVertexNormals(); return g; }
/** proportions per kind (metres at s = 1): radii of bottom / mid / head, overlap, lump */
const KIND: Record<SnowKind, {r: [number, number, number]; amp: number; melt: number; mat: 'snow' | 'smooth' | 'old'; hat: SnowHat; arms: SnowP['arms']; buttons: boolean}> = {
  classic: {r: [0.5, 0.36, 0.26], amp: 0.035, melt: 0, mat: 'snow', hat: 'none', arms: 'out', buttons: true},
  puddle: {r: [0.36, 0.25, 0.2], amp: 0.12, melt: 0.85, mat: 'old', hat: 'none', arms: 'down', buttons: false},
  perfect: {r: [0.66, 0.48, 0.34], amp: 0.004, melt: 0, mat: 'smooth', hat: 'top', arms: 'out', buttons: true},
  baker: {r: [0.52, 0.38, 0.27], amp: 0.03, melt: 0, mat: 'snow', hat: 'chef', arms: 'juggle', buttons: false},
  mayor: {r: [0.5, 0.36, 0.26], amp: 0.03, melt: 0, mat: 'snow', hat: 'crown', arms: 'out', buttons: true},
  twins: {r: [0.56, 0.42, 0.24], amp: 0.04, melt: 0, mat: 'snow', hat: 'beanie', arms: 'out', buttons: true},
  pike: {r: [0.5, 0.35, 0.26], amp: 0.025, melt: 0, mat: 'snow', hat: 'bucket', arms: 'down', buttons: true}};
/** height of a snowman (top of the head, no hat) at scale s */
export const snowHeight = (kind: SnowKind = 'classic', s = 1) => { const k = KIND[kind], [a, b, c] = k.r, sq = 1 - k.melt * 0.3; return (2 * a * 0.86 + 2 * b * 0.86 + 2 * c * 0.9) * sq * s; };
/** world position of a snowman's eyes (for eyelines / cameras) */
export const snowEyes = (c: SnowP): V3 => { const s = c.s ?? 1, h = snowHeight(c.kind ?? 'classic', s) - KIND[c.kind ?? 'classic'].r[2] * s * 0.9; return [c.p[0], c.p[1] + h, c.p[2]]; };

type Built = {root: THREE.Group; body: THREE.Group; b0: THREE.Mesh; b1: THREE.Group; heads: {g: THREE.Group; eyes: THREE.Mesh[]; mouth: THREE.Mesh[]; base: number[]}[];
  armL: THREE.Group; armR: THREE.Group; balls: THREE.Mesh[]; tail: THREE.Group | null; h0: number; h1: number; h2: number};
function buildSnowman(kind: SnowKind, seed: number, o: {scarf: string | null; scarf2: string; hat: SnowHat; hatCol: string; nose: boolean; buttons: boolean; apron: boolean}): Built {
  const M = snowmanMats(), K = KIND[kind], [ra, rb, rc] = K.r, sq = 1 - K.melt * 0.3, mat = M[K.mat];
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const mk = (geo: THREE.BufferGeometry, m: THREE.Material, par: THREE.Object3D, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; q.receiveShadow = true; par.add(q); return q; };
  // bottom ball (sits on the ground, flattened), mid, head
  const pud = kind === 'puddle', h0 = ra * 0.86 * sq * (pud ? 0.78 : 1), b0 = mk(ball(seed, K.amp, 0.22, K.melt), mat, body, 0, h0, 0); b0.scale.set(ra * (pud ? 1.28 : 1), ra * sq * (pud ? 0.78 : 1), ra * (pud ? 1.16 : 1));
  const y1 = 2 * h0 + rb * (pud ? 0.45 : 0.7) * sq, b1 = new THREE.Group(); b1.position.set(K.melt * 0.07, y1, 0); body.add(b1);
  const mid = mk(ball(seed + 5, K.amp * 1.1, 0.1, K.melt * 0.6), mat, b1); mid.scale.set(rb, rb * sq, rb);
  if (K.melt) b1.rotation.z = -0.2;
  // buttons, scarf
  if (o.buttons) for (const [y, z] of [[0.25, 0.97], [-0.1, 1.0], [-0.45, 0.9]] as [number, number][]) { const c = mk(new THREE.SphereGeometry(0.035 * (rb / 0.36), 8, 6), M.coal, b1, 0, y * rb * sq, z * rb); c.scale.z = 0.6; }
  if (kind !== 'twins' && o.apron) { const ap = new THREE.SphereGeometry(1.02, 24, 16, -0.75, 1.5, PI * 0.42, PI * 0.5); mk(ap, M.apron, b0).scale.set(1, 1, 1); b0.children[b0.children.length - 1].rotation.y = PI / 2 - 0.05; }
  let tail: THREE.Group | null = null;
  const heads: Built['heads'] = [], neckY = rb * (pud ? 0.6 : 0.82) * sq;
  const headAt = (hx: number, tilt: number) => { const g = new THREE.Group(); g.position.set(hx, neckY + rc * 0.8, 0); g.rotation.z = tilt; b1.add(g);
    const hd = mk(ball(seed + 11 + hx * 100, K.amp * 1.2, 0.05, K.melt * 0.4), mat, g); hd.scale.set(rc, rc * (1 - K.melt * 0.12), rc);
    const eyes: THREE.Mesh[] = [], mouth: THREE.Mesh[] = [], base: number[] = [];
    for (const sx of [-1, 1]) { const e = mk(new THREE.SphereGeometry(0.042 * rc / 0.26, 10, 8), M.coal, g, sx * rc * 0.36, rc * (0.22 + (K.melt && sx > 0 ? -0.1 : 0)), rc * 0.9); e.scale.z = 0.7; eyes.push(e); }
    if (o.nose) { const n = mk(carrotGeo(rc * (kind === 'perfect' ? 0.95 : 0.78), K.melt ? 1.6 : 0), M.carrot, g, 0, rc * 0.02, rc * 0.92); n.rotation.x = K.melt ? 0.35 : 0.05; }
    for (let k = 0; k < 5; k++) { const a = (k - 2) / 2, x = a * rc * 0.42, y = -rc * 0.32 - (1 - a * a) * rc * 0.11 * (K.melt ? -0.5 : 1); const st = mk(new THREE.SphereGeometry(0.028 * rc / 0.26, 8, 6), M.coal, g, x, y, Math.sqrt(Math.max(0, 1 - (x / rc) ** 2 - (y / rc) ** 2)) * rc * 0.98);
      st.scale.z = 0.6; mouth.push(st); base.push(y); }
    // hats
    const top = rc * 0.9, hc = new THREE.MeshStandardMaterial({color: o.hatCol, roughness: 0.6});
    if (o.hat === 'top') { mk(new THREE.CylinderGeometry(rc * 0.95, rc * 0.95, 0.03, 28), M.hat, g, 0, top - 0.02, 0); mk(new THREE.CylinderGeometry(rc * 0.6, rc * 0.62, rc * 1.15, 28), M.hat, g, 0, top + rc * 0.56, 0);
      mk(new THREE.CylinderGeometry(rc * 0.625, rc * 0.63, rc * 0.18, 28), M.band, g, 0, top + rc * 0.1, 0); g.children[g.children.length - 3].rotation.z = 0.08; }
    if (o.hat === 'bucket') { const b = mk(new THREE.CylinderGeometry(rc * 0.62, rc * 0.5, rc * 0.75, 20), M.bucket, g, 0.04, top + rc * 0.25, 0); b.rotation.z = -0.12; }
    if (o.hat === 'beanie') { const b = mk(new THREE.SphereGeometry(rc * 0.82, 20, 12, 0, 2 * PI, 0, PI / 2), knit(o.hatCol, '#f2ece0'), g, 0, top - rc * 0.32, 0); b.scale.y = 1.15;
      mk(new THREE.CylinderGeometry(rc * 0.84, rc * 0.84, rc * 0.24, 20), knit('#f2ece0', o.hatCol), g, 0, top - rc * 0.3, 0); mk(new THREE.SphereGeometry(rc * 0.2, 10, 8), knit('#f2ece0', '#f2ece0'), g, 0, top + rc * 0.62, 0); }
    if (o.hat === 'chef') { mk(new THREE.CylinderGeometry(rc * 0.62, rc * 0.6, rc * 0.6, 20), M.chef, g, 0, top + rc * 0.15, 0);
      for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI; mk(new THREE.SphereGeometry(rc * 0.36, 12, 10), M.chef, g, Math.cos(a) * rc * 0.38, top + rc * 0.62, Math.sin(a) * rc * 0.38); } mk(new THREE.SphereGeometry(rc * 0.42, 12, 10), M.chef, g, 0, top + rc * 0.75, 0); }
    if (o.hat === 'crown') { mk(new THREE.CylinderGeometry(rc * 0.55, rc * 0.52, rc * 0.28, 24, 1, true), M.gold, g, 0, top + rc * 0.02, 0);
      for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI, sp = mk(new THREE.ConeGeometry(rc * 0.08, rc * 0.28, 6), M.gold, g, Math.cos(a) * rc * 0.53, top + rc * 0.28, Math.sin(a) * rc * 0.53); void sp;
        mk(new THREE.SphereGeometry(rc * 0.045, 8, 6), M.gem, g, Math.cos(a) * rc * 0.55, top + rc * 0.04, Math.sin(a) * rc * 0.55); } }
    void hc; heads.push({g, eyes, mouth, base}); };
  if (kind === 'twins') { headAt(-rb * 0.5, 0.18); headAt(rb * 0.5, -0.18); } else headAt(K.melt ? 0.06 : 0, K.melt ? 0.4 : 0);
  if (o.scarf) { const sm = knit(o.scarf, o.scarf2), ring = new THREE.TorusGeometry(rc * (kind === 'twins' ? 1.6 : 0.82), rc * 0.17, 10, 28); ring.rotateX(PI / 2); const sr = mk(ring, sm, b1, 0, neckY + rc * 0.05, 0); sr.scale.set(1, 1, 0.92);
    tail = new THREE.Group(); tail.position.set(rc * 0.45, neckY, rc * 0.66); b1.add(tail);
    const tg = new THREE.BoxGeometry(rc * 0.42, rc * 1.5, rc * 0.08, 1, 6, 1); tg.translate(0, -rc * 0.75, 0); const tp = tg.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < tp.count; i++) { const y = tp.getY(i); tp.setZ(i, tp.getZ(i) + 0.15 * y * y / rc); } tg.computeVertexNormals(); const tm = mk(tg, sm, tail); tm.rotation.z = 0.12;
    for (let k = 0; k < 6; k++) mk(new THREE.BoxGeometry(rc * 0.03, rc * 0.16, rc * 0.03), sm, tm, (k - 2.5) * rc * 0.07, -rc * 1.55, 0); }
  // arms (pivot at the mid ball's sides)
  const armL = new THREE.Group(), armR = new THREE.Group(); armL.position.set(-rb * 0.88, rb * 0.15 * sq, 0); armR.position.set(rb * 0.88, rb * 0.15 * sq, 0); b1.add(armL, armR);
  const al = mk(armGeo(seed + 21, rb * 2.3), M.stick, armR); void al; const ar = mk(armGeo(seed + 23, rb * 2.3), M.stick, armL); ar.rotation.y = PI;
  if (pud) { armL.visible = false; const fallen = mk(armGeo(seed + 23, rb * 2.1), M.stick, root, ra * 0.4, 0.03, ra * 1.45); fallen.rotation.set(0, 2.3, 0.02); armL.userData.gone = true; }
  const balls = kind === 'baker' ? [0, 1, 2].map(() => mk(ball(seed + 40, 0.05, 0, 0, 16), mat, root)) : [];
  balls.forEach((q) => q.scale.setScalar(0.09));
  // a melt puddle under the puddle snowman
  if (K.melt) { const pd = new THREE.CircleGeometry(ra * 1.9, 32), pp = pd.attributes.position as THREE.BufferAttribute, r = R(seed + 9); for (let i = 1; i < pp.count; i++) { const k = 0.8 + 0.4 * r(); pp.setX(i, pp.getX(i) * k); pp.setY(i, pp.getY(i) * (0.75 + 0.3 * r())); }
    pd.rotateX(-PI / 2); const q = new THREE.Mesh(pd, M.ice); q.position.y = 0.012; q.receiveShadow = true; root.add(q); }
  return {root, body, b0, b1, heads, armL, armR, balls, tail, h0, h1: y1, h2: neckY};
}

/** a living snowman */
export const Snowman: React.FC<{c: SnowP}> = ({c}) => {
  const kind = c.kind ?? 'classic', K = KIND[kind], seed = c.seed ?? 1, hat = c.hat ?? K.hat, scarf = c.scarf === undefined ? (kind === 'puddle' ? '#a83a2a' : null) : c.scarf;
  const B = useMemo(() => buildSnowman(kind, seed, {scarf, scarf2: c.scarf2 ?? '#f2ece0', hat, hatCol: c.hatCol ?? '#c83a32', nose: c.nose ?? true, buttons: c.buttons ?? K.buttons, apron: c.apron ?? kind === 'baker'}),
    [kind, seed, scarf, c.scarf2, hat, c.hatCol, c.nose, c.buttons, c.apron]);
  const s = c.s ?? 1, t = c.t ?? 0, ry = (c.ry ?? 0) + (c.turn ?? 0), mv = c.moving ?? 0, ph = (c.walk ?? 0) / 0.42 * PI;   // one hop per 0.42 m
  const hop = Math.abs(Math.sin(ph)), land = Math.pow(1 - hop, 6);
  B.root.position.set(c.p[0], c.p[1] + hop * 0.13 * mv * s, c.p[2]); B.root.rotation.set(0, ry, 0); B.root.scale.setScalar(s);
  // squash on landing, stretch in the air; side sway; lean (+ = forward)
  const ml = c.melt ?? 0, sqz = (1 - 0.09 * land * mv + 0.04 * hop * mv) * (1 - 0.3 * ml); B.body.scale.set((1 + 0.18 * ml) / Math.sqrt(sqz / (1 - 0.3 * ml)), sqz, (1 + 0.18 * ml) / Math.sqrt(sqz / (1 - 0.3 * ml)));
  B.body.rotation.set((c.lean ?? 0) + 0.06 * mv, 0, Math.sin(ph) * 0.07 * mv);
  B.b1.rotation.z = (K.melt ? -0.12 : 0) - Math.sin(ph) * 0.05 * mv;
  // heads: turn (lead), nod, look; blink; talk
  let ht = c.headTurn ?? 0; if (c.lookAt) { const dx = c.lookAt[0] - c.p[0], dz = c.lookAt[2] - c.p[2]; let a = Math.atan2(dx, dz) - ry; a = Math.atan2(Math.sin(a), Math.cos(a)); ht = Math.max(-1.6, Math.min(1.6, a)); }
  B.heads.forEach((h, i) => { const tw = kind === 'twins' ? (i === 0 ? 1 : -1) * (0.6 + 0.25 * Math.sin(t * 2.3 + i)) : 0; h.g.rotation.y = ht + tw; h.g.rotation.x = -(c.nod ?? 0);
    const bl = kind === 'twins' ? 0 : (c.blink ?? 0); for (const e of h.eyes) e.scale.y = Math.max(0.12, 1 - bl);
    const tk = kind === 'twins' ? (i === 0 ? (c.talk ?? 0) : (c.talk2 ?? 0)) : (c.talk ?? 0); h.mouth.forEach((m, k) => { const a = (k - 2) / 2; m.position.y = h.base[k] - tk * (1 - a * a) * 0.09 * (K.r[2] / 0.26); }); });
  // arms
  const arms = c.arms ?? K.arms, sw = Math.sin(ph) * 0.25 * mv;
  const setArm = (g: THREE.Group, side: 1 | -1, zr: number, yr: number) => { g.rotation.set(0, side * yr, side * zr); };
  if (arms === 'none') { B.armL.visible = B.armR.visible = false; } else { B.armL.visible = !B.armL.userData.gone; B.armR.visible = true;
    if (arms === 'down') { setArm(B.armR, 1, -0.75 + sw, 0.2); setArm(B.armL, -1, -0.75 - sw, 0.2); }
    else if (arms === 'up') { setArm(B.armR, 1, 0.9, 0.1); setArm(B.armL, -1, 0.9, 0.1); }
    else if (arms === 'reach') { const r = c.reach ?? 1; setArm(B.armR, 1, -0.2 + 0.25 * r, -1.2 * r); setArm(B.armL, -1, -0.2 + 0.25 * r, -1.2 * r); }
    else if (arms === 'juggle') { const j = t * 2 * PI * 1.1; setArm(B.armR, 1, 0.15 + 0.22 * Math.sin(j), -0.9); setArm(B.armL, -1, 0.15 + 0.22 * Math.sin(j + PI), -0.9); }
    else { setArm(B.armR, 1, 0.25 + sw, 0.1); setArm(B.armL, -1, 0.25 - sw, 0.1); } }
  // juggled snowballs: a 3-ball cascade in front of the mid ball
  if (B.balls.length) { const rb = K.r[1], cy = B.h1 + rb * 0.9, T = 1 / 1.1; B.balls.forEach((q, i) => { const u = ((t / T + i / 3) % 1), side = Math.floor((t / T + i / 3) * 2) % 2 ? 1 : -1, x = side * (0.5 - u) * 2 * rb * 0.9;
    q.position.set(x, cy + 4 * u * (1 - u) * rb * 2.2, rb * 1.25); }); }
  const parts = c.parts ?? 3; B.b1.visible = parts >= 2; B.heads.forEach((h) => (h.g.visible = parts >= 3)); if (parts < 3 || B.armL.userData.gone) B.armL.visible = false; if (parts < 3) B.armR.visible = false;
  if (B.tail) B.tail.rotation.set(0.05 * Math.sin(t * 1.7) + 0.25 * mv * hop, 0, 0.06 * Math.sin(t * 1.3));
  const ra = K.r[0] * s * (kind === 'puddle' ? 1.3 : 1);
  return <><primitive object={B.root} /><Blob p={[c.p[0], c.p[1], c.p[2]]} r={ra * 1.35} op={0.5 - 0.3 * hop * mv} /></>;
};
/** footprint-like drag marks a snowman leaves (it hops: round dents every 0.42 m) between a and b */
export const SnowTrail: React.FC<{a: V3; b: V3; k?: number; r?: number}> = ({a, b, k = 1, r = 0.42}) => {
  const o = useMemo(() => { const len = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.floor(len / 0.42)), g = new THREE.CircleGeometry(r, 18); g.rotateX(-PI / 2);
    const im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({color: '#b8c4d4', roughness: 0.95, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}), n), M = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; M.makeTranslation(a[0] + (b[0] - a[0]) * u, a[1] + 0.014, a[2] + (b[2] - a[2]) * u); im.setMatrixAt(i, M); }
    im.receiveShadow = true; return im; }, [a[0], a[2], b[0], b[2], r]);
  (o.material as THREE.MeshStandardMaterial).opacity = 0.55 * k; return <primitive object={o} />;
};
let _blob: THREE.Texture | null = null;
const blobTex = () => _blob ??= (() => { const [c, g] = cv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,0.75)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
/** a soft contact shadow on the snow (radius r) */
export const Blob: React.FC<{p: V3; r: number; op?: number}> = ({p, r, op = 0.45}) => { const m = useMemo(() => new THREE.MeshBasicMaterial({map: blobTex(), transparent: true, depthWrite: false, opacity: op, polygonOffset: true, polygonOffsetFactor: -4}), [op]);
  return <mesh position={[p[0], p[1] + 0.012, p[2]]} rotation-x={-PI / 2} material={m} renderOrder={2}><planeGeometry args={[r * 2, r * 2]} /></mesh>; };
/** a loose snowball (being rolled across a yard: it grows and turns). dir = heading (rad, 0 = +z), roll = distance rolled (m) */
export const SnowBall: React.FC<{p: V3; r: number; dir?: number; roll?: number; seed?: number}> = ({p, r, dir = 0, roll = 0, seed = 2}) => {
  const m = useMemo(() => { const q = new THREE.Mesh(ball(seed, 0.06, 0.12, 0, 32), snowmanMats().snow); q.castShadow = true; q.receiveShadow = true; const g = new THREE.Group(), h = new THREE.Group(); h.add(q); g.add(h); return {g, h, q}; }, [seed]);
  m.g.position.set(p[0], p[1] + r * 0.9, p[2]); m.g.rotation.set(0, dir, 0); m.q.rotation.set(roll / Math.max(0.05, r), 0, 0); m.q.scale.setScalar(r);
  return <><primitive object={m.g} /><Blob p={[p[0], p[1], p[2]]} r={r * 1.25} op={0.4} /></>;
};
/** what is left of a knocked-down snowman: a heap of broken snow, the carrot and the coal in it, the scarf on top */
export const SlushPile: React.FC<{p: V3; ry?: number; s?: number; scarf?: string; seed?: number}> = ({p, ry = 0, s = 1, scarf = '#a83a2a', seed = 4}) => {
  const g = useMemo(() => { const M = snowmanMats(), root = new THREE.Group(), r = R(seed);
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, rx = 0, ry2 = 0, rz = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.scale.set(sx, sy, sz); q.rotation.set(rx, ry2, rz); q.castShadow = q.receiveShadow = true; root.add(q); return q; };
    for (let k = 0; k < 7; k++) { const a = r() * 6.28, d = r() * 0.45, rr = 0.14 + r() * 0.2; add(ball(seed + k, 0.12, 0.3, 0.3, 20), M.old, Math.cos(a) * d, rr * 0.4, Math.sin(a) * d, rr * 1.3, rr * 0.75, rr); }
    add(carrotGeo(0.2), M.carrot, 0.32, 0.12, 0.25, 1, 1, 1, 0.3, 1.9, 0.4);
    for (let k = 0; k < 5; k++) add(new THREE.SphereGeometry(0.03, 8, 6), M.coal, -0.3 + r() * 0.6, 0.15 + r() * 0.08, -0.2 + r() * 0.5);
    const sc = new THREE.TorusGeometry(0.22, 0.05, 8, 20, 4.2); add(sc, knit(scarf, '#f2ece0'), -0.12, 0.3, 0.05, 1, 1, 1, PI / 2 - 0.3, 0, 0.5);
    add(armGeo(seed + 23, 0.5), M.stick, 0.15, 0.04, -0.45, 1, 1, 1, 0, 0.6, 0);
    return root; }, [seed, scarf]);
  g.position.set(p[0], p[1], p[2]); g.rotation.y = ry; g.scale.setScalar(s);
  return <><primitive object={g} /><Blob p={p} r={0.75 * s} op={0.35} /></>;
};
/** a snow shovel held in a character's hands (grip = top of the handle, blade = the blade's centre, both world) */
export const Shovel: React.FC<{grip: V3; blade: V3}> = ({grip, blade}) => {
  const o = useMemo(() => { const g = new THREE.Group(), h = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 8), new THREE.MeshStandardMaterial({color: '#6a4a2a', roughness: 0.7}));
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.02), new THREE.MeshStandardMaterial({color: '#2a5aa8', roughness: 0.4, metalness: 0.3})); h.castShadow = b.castShadow = true; g.add(h, b); return {g, h, b}; }, []);
  const A = new THREE.Vector3(...grip), Bv = new THREE.Vector3(...blade), d = Bv.clone().sub(A), len = d.length();
  o.h.position.copy(A).addScaledVector(d, 0.5); o.h.scale.set(1, len, 1); o.h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  o.b.position.copy(Bv); o.b.quaternion.copy(o.h.quaternion);
  return <primitive object={o.g} />;
};
/** a meltwater drip off a carrot nose (falls every per seconds) */
export const Drip: React.FC<{p: V3; t: number; per?: number; ground: number}> = ({p, t, per = 1.3, ground}) => { const u = (t % per) / per, grow = Math.min(1, u / 0.7), fall = Math.max(0, (u - 0.7) / 0.3);
  const y = p[1] - 0.5 * 9.8 * (fall * per * 0.3) ** 2; if (y < ground) return null;
  return <mesh position={[p[0], y - 0.012 * grow, p[2]]} scale={[1, 1.4, 1]}><sphereGeometry args={[0.012 * (0.4 + 0.6 * grow), 10, 8]} /><meshPhysicalMaterial color="#e8f2ff" roughness={0.02} transmission={0.7} thickness={0.02} clearcoat={1} /></mesh>; };
