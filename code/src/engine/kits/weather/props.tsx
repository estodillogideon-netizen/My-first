// ENGINE kit weather/props (2026-12-23, 23_weather): the things the weather does + the people's stuff. All deterministic in t (no random per frame).
//  Fall        - instanced objects raining into a disc (McFlurries, hot dogs, snowballs): each item falls, tumbles, lands, bounces once, rests.
//  Volcano     - a craggy cone with glowing lava streams, crater glow, a lava fountain, a smoke plume; grow 0..1 pushes it up out of the ground.
//  Tornado     - a spinning funnel (layered, textured), debris orbiting, a dust skirt.
//  WendyFace   - a giant cumulus with a face (eyes, lashes, brows, blush, mouth) - mood love / happy / angry, talk opens the mouth.
//  BoltWord    - lightning strokes that write a word in the sky (draw-on).
//  props       - McFlurry, HotDog, Pitchfork, LeafBlower, Roomba, FannyPack, KaboomCape, KaboomMask, JetSki, StanleyCup, IceBlock, Sign boards...
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {std, glowM, mat, Bx, Cy, Sp} from '../searchhistory/rooms';
import {softTex, hash} from './fx';
type V3 = [number, number, number];
const PI = Math.PI;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const TX = new Map<string, THREE.Texture>();
export const wtex = (k: string, f: () => HTMLCanvasElement) => { if (!TX.has(k)) TX.set(k, ctex(f())); return TX.get(k)!; };

// ------------------------------------------------------------------ falling things
type Part = {geo: THREE.BufferGeometry; mat: THREE.Material};
/** the parts of one McFlurry (cup + swirl + cookie bits + spoon), 1 unit = 1 m, origin at the cup bottom */
const flurryParts = (): Part[] => { const cup = new THREE.CylinderGeometry(0.05, 0.04, 0.11, 14, 1, true); cup.translate(0, 0.055, 0);
  const base = new THREE.CircleGeometry(0.04, 14); base.rotateX(PI / 2);
  const swirl = new THREE.ConeGeometry(0.052, 0.075, 14); swirl.translate(0, 0.142, 0);
  const lump = new THREE.SphereGeometry(0.05, 14, 8); lump.scale(1, 0.45, 1); lump.translate(0, 0.112, 0);
  const spoon = new THREE.BoxGeometry(0.012, 0.15, 0.006); spoon.rotateZ(0.25); spoon.translate(0.02, 0.15, 0.01);
  const bits = new THREE.BufferGeometry(); { const ps: THREE.BufferGeometry[] = []; for (let k = 0; k < 7; k++) { const b = new THREE.BoxGeometry(0.012, 0.008, 0.012); const a = k * 2.4, r = 0.02 + (k % 3) * 0.012; b.translate(Math.cos(a) * r, 0.118 + (k % 2) * 0.02, Math.sin(a) * r); ps.push(b); }
    const pos: number[] = [], nor: number[] = [], idx: number[] = []; let o = 0; for (const b of ps) { const g = b.toNonIndexed(); pos.push(...(g.attributes.position.array as Float32Array)); nor.push(...(g.attributes.normal.array as Float32Array)); for (let i = 0; i < g.attributes.position.count; i++) idx.push(o + i); o += g.attributes.position.count; }
    bits.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bits.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); }
  return [{geo: cup, mat: mat('mcfCup', () => new THREE.MeshStandardMaterial({map: wtex('mcfCup', cupTex), roughness: 0.55, side: THREE.DoubleSide}))}, {geo: base, mat: std('#f4f4f0', 0.6)},
    {geo: swirl, mat: std('#fbf7ee', 0.45)}, {geo: lump, mat: std('#fbf7ee', 0.45)}, {geo: bits, mat: std('#3a2618', 0.8)}, {geo: spoon, mat: std('#f2f2f4', 0.3)}]; };
function cupTex() { const [c, g] = cv(256, 128); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#2a6ae8'; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(k * 56, 128); g.bezierCurveTo(k * 56 + 20, 70, k * 56 + 40, 60, k * 56 + 34, 0); g.lineTo(k * 56 + 48, 0); g.bezierCurveTo(k * 56 + 54, 60, k * 56 + 34, 80, k * 56 + 22, 128); g.fill(); }
  g.fillStyle = '#e83a2a'; g.fillRect(0, 108, 256, 20); return c; }
/** a hot dog: bun + sausage + mustard (origin at the centre, long axis x) */
const dogParts = (): Part[] => { const bun = new THREE.CapsuleGeometry(0.032, 0.13, 6, 12); bun.rotateZ(PI / 2); bun.scale(1, 0.8, 1.25);
  const saus = new THREE.CapsuleGeometry(0.019, 0.17, 6, 10); saus.rotateZ(PI / 2); saus.translate(0, 0.018, 0);
  const must = new THREE.BufferGeometry(); { const pts: THREE.Vector3[] = []; for (let k = 0; k <= 14; k++) pts.push(new THREE.Vector3(-0.085 + k * 0.0121, 0.039, (k % 2 ? 1 : -1) * 0.008)); const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.004, 5); must.copy(tube); }
  return [{geo: bun, mat: std('#d8a45c', 0.75)}, {geo: saus, mat: std('#a8442a', 0.45)}, {geo: must, mat: std('#f2c818', 0.4)}]; };
const snowParts = (): Part[] => { const s = new THREE.IcosahedronGeometry(0.11, 2); return [{geo: s, mat: std('#f6f9ff', 0.85)}]; };
const KIND: Record<string, () => Part[]> = {flurry: flurryParts, dog: dogParts, snowball: snowParts};
const PARTS: Record<string, Part[]> = {};
export type FallP = {t: number; t0: number; kind: 'flurry' | 'dog' | 'snowball'; c: V3; r: number; n?: number; dur?: number; h?: number; v?: number; s?: number; ground?: (x: number, z: number) => number; rect?: [number, number, number, number]; seed?: number};
/** n items rain into a disc (centre c, radius r) over dur seconds from t0; each falls from h at speed v, tumbling; lands, bounces once and rests.
 *  Items appear high above frame (never pop in view) and never leave once landed. */
export const Fall: React.FC<FallP> = ({t, t0, kind, c, r, n = 300, dur = 2, h = 26, v = 13, s = 1, ground, rect, seed = 0}) => {
  const ims = useMemo(() => (PARTS[kind] ??= KIND[kind]()).map((p) => { const im = new THREE.InstancedMesh(p.geo, p.mat, n); im.frustumCulled = false; im.castShadow = true; return im; }), [kind, n]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(s, s, s), Z = new THREE.Vector3(0, 0, 0);
  for (let j = 0; j < n; j++) { const i = j + seed * 1000, a = hash(i * 3 + 1) * 2 * PI, d = Math.sqrt(hash(i * 3 + 2)) * r, x = rect ? rect[0] + hash(i * 3 + 1) * (rect[1] - rect[0]) : c[0] + Math.cos(a) * d, z = rect ? rect[2] + hash(i * 3 + 2) * (rect[3] - rect[2]) : c[2] + Math.sin(a) * d, gy = (ground ? ground(x, z) : c[1]);
    const birth = t0 + hash(i * 7 + 5) * dur, u = t - birth, vv = v * (0.85 + 0.3 * hash(i + 11)), fallT = (h - gy) / vv;
    let y: number, rx: number, ry: number, rz: number; const spin = 4 + hash(i + 13) * 6;
    if (u < 0) { M.compose(P.set(x, -50, z), Q.identity(), Z); ims.forEach((im) => im.setMatrixAt(j, M)); continue; }
    if (u < fallT) { y = h - vv * u; rx = u * spin; ry = hash(i + 17) * 6.28 + u * 2; rz = u * spin * 0.7; }
    else { const b = u - fallT, bounce = Math.max(0, Math.sin(Math.min(b / 0.32, 1) * PI)) * 0.18 * s, rest = kind === 'flurry' ? (hash(i + 19) < 0.55 ? 0 : PI / 2) : PI / 2 * (kind === 'dog' ? 0 : 1);
      y = gy + bounce + (kind === 'dog' ? 0.035 * s : kind === 'snowball' ? 0.09 * s : (rest ? 0.05 * s : 0)); const k = sm(b / 0.32);
      rx = THREE.MathUtils.lerp(fallT * spin, (kind === 'flurry' ? rest : 0) + Math.round(fallT * spin / (2 * PI)) * 2 * PI, k); ry = hash(i + 17) * 6.28 + fallT * 2; rz = THREE.MathUtils.lerp(fallT * spin * 0.7, Math.round(fallT * spin * 0.7 / (2 * PI)) * 2 * PI, k); }
    E.set(rx, ry, rz); Q.setFromEuler(E); M.compose(P.set(x, y, z), Q, S); ims.forEach((im) => im.setMatrixAt(j, M)); }
  ims.forEach((im) => { im.instanceMatrix.needsUpdate = true; });
  return <>{ims.map((im, i) => <primitive key={i} object={im} />)}</>;
};
/** a single prop McFlurry / hot dog (for hands and close-ups) */
export const McFlurry: React.FC<{p: V3; rot?: V3; s?: number}> = ({p, rot = [0, 0, 0], s = 1}) => { const parts = (PARTS.flurry ??= flurryParts());
  return <group position={p} rotation={rot} scale={s}>{parts.map((q, i) => <mesh key={i} geometry={q.geo} material={q.mat} castShadow />)}</group>; };
export const HotDog: React.FC<{p: V3; rot?: V3; s?: number}> = ({p, rot = [0, 0, 0], s = 1}) => { const parts = (PARTS.dog ??= dogParts());
  return <group position={p} rotation={rot} scale={s}>{parts.map((q, i) => <mesh key={i} geometry={q.geo} material={q.mat} castShadow />)}</group>; };

// ------------------------------------------------------------------ volcano
function rockTex() { const S = 512, [c, g] = cv(S, S); g.fillStyle = '#3a2e2a'; g.fillRect(0, 0, S, S); let s = 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 2200; k++) { const v = 30 + r() * 50; g.fillStyle = `rgb(${v + 8},${v},${v - 4})`; g.fillRect(r() * S, r() * S, 2 + r() * 8, 2 + r() * 6); }
  return c; }
function lavaTex() { const S = 512, [c, g] = cv(S, S); g.fillStyle = '#000000'; g.fillRect(0, 0, S, S); let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 9; k++) { let x = (k + 0.5) / 9 * S + (r() - 0.5) * 30, w = 10 + r() * 16; g.strokeStyle = '#ff6a10'; g.lineCap = 'round'; for (let y = 0; y < S; y += 8) { const nx = x + (r() - 0.5) * 14; g.lineWidth = w * (0.4 + 0.6 * (1 - y / S)); g.beginPath(); g.moveTo(x, y); g.lineTo(nx, y + 8); g.stroke(); x = nx; } }
  g.globalCompositeOperation = 'lighter'; g.filter = 'blur(6px)'; g.drawImage(c, 0, 0); g.filter = 'none'; return c; }
/** a volcano at p: base radius r, height h; grow 0..1 rises it out of the ground; erupt 0..1 = fountain + plume strength */
export const Volcano: React.FC<{p: V3; r: number; h: number; t: number; grow?: number; erupt?: number; seed?: number}> = ({p, r, h, t, grow = 1, erupt = 1, seed = 1}) => {
  const geo = useMemo(() => { const pts: THREE.Vector2[] = []; for (let k = 0; k <= 24; k++) { const u = k / 24, y = u * h, rr = r * (1 - u) ** 1.35 * (1 - 0.18 * u) + r * 0.16 * u; pts.push(new THREE.Vector2(Math.max(0.01, rr), y)); }
    pts.push(new THREE.Vector2(r * 0.12, h * 0.93)); pts.push(new THREE.Vector2(0.01, h * 0.9));
    const g = new THREE.LatheGeometry(pts, 56); const P = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), n = 1 + 0.09 * Math.sin(a * 5 + seed) + 0.06 * Math.sin(a * 11 + y * 0.8) + 0.04 * Math.sin(a * 23 - y * 1.7);
      P.setXYZ(i, x * n, y, z * n); } g.computeVertexNormals(); return g; }, [r, h, seed]);
  const rock = useMemo(() => { const t1 = wtex('vrock', rockTex).clone(), t2 = wtex('vlava', lavaTex).clone(); t1.needsUpdate = t2.needsUpdate = true; t1.wrapS = t1.wrapT = t2.wrapS = THREE.RepeatWrapping; t1.repeat.set(4, 2);
    return new THREE.MeshStandardMaterial({map: t1, roughness: 0.95, emissive: '#ff5a10', emissiveMap: t2, emissiveIntensity: 2.2}); }, []);
  const fount = useMemo(() => { const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), glowM('#ff7a1a', 3.5), 160); im.frustumCulled = false; return im; }, []);
  const smoke = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(90 * 3), 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({size: r * 1.1, map: softTex(), color: '#4a4448', transparent: true, opacity: 0.55, depthWrite: false, sizeAttenuation: true})); pts.frustumCulled = false; return pts; }, [r]);
  const gy = (grow - 1) * h, top = gy + h * 0.9, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();
  for (let i = 0; i < 160; i++) { const life = 1.6 + hash(i) * 0.8, ph = ((t / life + hash(i + 3)) % 1), a = hash(i + 5) * 2 * PI, sp = h * (0.15 + 0.25 * hash(i + 7)), up = h * (0.9 + 0.8 * hash(i + 9)) * erupt;
    const tt = ph * life, x = Math.cos(a) * sp * tt, z = Math.sin(a) * sp * tt, y = top + up * tt - 0.5 * 9.8 * 1.6 * tt * tt, s = r * 0.035 * (0.6 + hash(i + 11)) * erupt * sm(ph / 0.05) * (y > gy ? 1 : 0);
    M.compose(P.set(p[0] + x, p[1] + Math.max(gy, y), p[2] + z), Q, S.set(s, s, s)); fount.setMatrixAt(i, M); }
  fount.instanceMatrix.needsUpdate = true;
  const sp = smoke.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < 90; i++) { const ph = ((t / 6 + hash(i + 21)) % 1); sp.setXYZ(i, p[0] + (hash(i + 23) - 0.5) * r * 0.6 * (1 + ph * 3) + ph * r * 0.8, p[1] + top + ph * h * 2.6 * erupt, p[2] + (hash(i + 25) - 0.5) * r * 0.6 * (1 + ph * 3)); }
  sp.needsUpdate = true; (smoke.material as THREE.PointsMaterial).opacity = 0.55 * erupt;
  return <group><mesh geometry={geo} material={rock} position={[p[0], p[1] + gy, p[2]]} castShadow receiveShadow />
    <mesh position={[p[0], p[1] + top + 0.05, p[2]]} rotation-x={-PI / 2} material={glowM('#ffb040', 4)}><circleGeometry args={[r * 0.12, 24]} /></mesh>
    {erupt > 0.01 && <primitive object={fount} />}{erupt > 0.01 && <primitive object={smoke} />}
    <pointLight position={[p[0], p[1] + top + h * 0.3, p[2]]} intensity={h * 60 * (0.4 + 0.6 * erupt) * grow} distance={h * 6} decay={1.5} color="#ff7a2a" /></group>;
};

// ------------------------------------------------------------------ tornado
function funnelTex() { const W = 512, H = 512, [c, g] = cv(W, H); g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, W, H); let s = 5; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 420; k++) { const y = r() * H, x = r() * W, w = 40 + r() * 160, a = 0.08 + r() * 0.22; g.fillStyle = `rgba(${150 + r() * 40},${150 + r() * 40},${150 + r() * 40},${a})`; g.beginPath(); g.ellipse(x, y, w, 4 + r() * 8, -0.15, 0, 7); g.fill(); g.beginPath(); g.ellipse(x - W, y, w, 6, -0.15, 0, 7); g.fill(); }
  return c; }
/** a tornado standing at p (h tall). k 0..1 = how formed it is (it drops from the cloud) */
export const Tornado: React.FC<{p: V3; h: number; t: number; k?: number; lean?: number}> = ({p, h, t, k = 1, lean = 0.15}) => {
  const layers = useMemo(() => [0, 1, 2].map((L) => { const pts: THREE.Vector2[] = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push(new THREE.Vector2(h * (0.03 + 0.3 * u ** 2.2) * (1 + L * 0.12), u * h)); }
    const g = new THREE.LatheGeometry(pts, 40); const tx = wtex('funnel', funnelTex).clone(); tx.needsUpdate = true; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(2 + L, 3);
    return {g, m: new THREE.MeshStandardMaterial({map: tx, alphaMap: tx, transparent: true, opacity: 0.85 - L * 0.2, color: L ? '#a4a8b0' : '#8e9298', roughness: 1, side: THREE.DoubleSide, depthWrite: false})}; }), [h]);
  const deb = useMemo(() => { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.4, 0.7), std('#5a4a3a', 0.9), 120); im.frustumCulled = false; return im; }, []);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
  for (let i = 0; i < 120; i++) { const u = hash(i + 1), y = u * h * 0.8 * k, rr = h * (0.05 + 0.3 * u ** 2.2) * 1.3, a = hash(i + 3) * 6.28 + t * (3.5 - u * 2), s = 0.3 + hash(i + 5) * 1.2;
    E.set(t * 3 + i, t * 2 + i, 0); Q.setFromEuler(E); M.compose(P.set(p[0] + Math.cos(a) * rr + lean * y, p[1] + y, p[2] + Math.sin(a) * rr), Q, S.set(s, s, s)); deb.setMatrixAt(i, M); }
  deb.instanceMatrix.needsUpdate = true;
  layers.forEach((L, i) => { (L.m.map as THREE.Texture).offset.set(t * (0.6 + i * 0.25), -t * 0.3); });
  return <group><group position={[p[0], p[1] + h * (1 - k), p[2]]} rotation-z={-lean * 0.8} scale={[1, Math.max(0.01, k), 1]}>
    {layers.map((L, i) => <mesh key={i} geometry={L.g} material={L.m} rotation-y={t * (2 + i)} renderOrder={2} />)}</group>
    {k > 0.3 && <primitive object={deb} />}
    <mesh position={[p[0], p[1] + 1.5, p[2]]} rotation-x={-PI / 2} renderOrder={3}><ringGeometry args={[h * 0.04, h * 0.16 * k, 32]} /><meshBasicMaterial color="#9a8a78" transparent opacity={0.35 * k} depthWrite={false} map={softTex()} /></mesh></group>;
};

// ------------------------------------------------------------------ Wendy (the weather) - a cloud face
export type Mood = 'love' | 'happy' | 'angry' | 'shy';
/** a giant cumulus face at p facing yaw ry, size s (m). talk 0..1 opens the mouth. dark 0..1 = storm colour */
export const WendyFace: React.FC<{p: V3; ry: number; s: number; t: number; mood?: Mood; talk?: number; dark?: number; blink?: boolean; look?: [number, number]}> = ({p, ry, s, t, mood = 'happy', talk = 0, dark = 0, blink = true, look = [0, 0]}) => {
  const puffs = useMemo(() => Array.from({length: 46}, (_, i) => { const a = hash(i + 1) * 2 * PI, rr = Math.sqrt(hash(i + 2)); return {x: Math.cos(a) * rr * 0.62, y: Math.sin(a) * rr * 0.42 + 0.04, z: -hash(i + 3) * 0.25, r: 0.14 + 0.16 * hash(i + 4) * (1.2 - rr * 0.6)}; }), []);
  const col = new THREE.Color('#fbfcff').lerp(new THREE.Color('#4a4e5a'), dark), cm = useMemo(() => new THREE.MeshStandardMaterial({color: '#fbfcff', roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.12}), []);
  cm.color.copy(col); cm.emissive.copy(col); cm.emissiveIntensity = 0.12 * (1 - dark);
  const bl = blink ? (((t * 0.6 + 0.3) % 3.1) < 0.12 ? 0.1 : 1) : 1, ang = mood === 'angry';
  const eye = (sx: number) => <group position={[sx * 0.17, 0.1, 0.24]}>
    <mesh scale={[0.085, 0.11 * bl, 0.04]} material={std('#ffffff', 0.4)}><sphereGeometry args={[1, 20, 14]} /></mesh>
    {mood === 'love' && bl > 0.5 ? <mesh position={[look[0] * 0.02, look[1] * 0.02 - 0.005, 0.04]} rotation-z={PI / 4} material={glowM('#ff3a6a', 1.2)}><boxGeometry args={[0.07, 0.07, 0.01]} /></mesh>
      : <mesh position={[look[0] * 0.025, look[1] * 0.025 - 0.01, 0.038]} scale={[0.045, 0.06 * bl, 0.01]} material={std('#1a1a24', 0.3)}><sphereGeometry args={[1, 16, 10]} /></mesh>}
    {mood === 'love' && bl > 0.5 && [-1, 1].map((q) => <mesh key={q} position={[look[0] * 0.02 + q * 0.018, look[1] * 0.02 + 0.02, 0.046]} rotation-z={PI / 4} material={glowM('#ff3a6a', 1.2)}><cylinderGeometry args={[0.026, 0.026, 0.01, 14]} /></mesh>)}
    <mesh position={[0.02 * sx, 0.02, 0.05]} material={std('#ffffff', 0.2)}><sphereGeometry args={[0.012, 8, 6]} /></mesh>
    {[0, 1, 2].map((k) => <mesh key={k} position={[sx * (0.03 + k * 0.03), 0.1 * bl + 0.01, 0.03]} rotation-z={sx * (0.4 + k * 0.35)} material={std('#1a1a24', 0.5)}><boxGeometry args={[0.008, 0.05, 0.008]} /></mesh>)}
    <mesh position={[0, 0.16 + (ang ? -0.03 : 0), 0.03]} rotation-z={sx * (ang ? 0.45 : -0.12)} material={std(dark > 0.5 ? '#1a1a24' : '#8a8fa0', 0.6)}><boxGeometry args={[0.13, 0.022, 0.02]} /></mesh></group>;
  const mo = cl(talk), mouthW = ang ? 0.16 : 0.12, mouthH = 0.02 + 0.13 * mo;
  return <group position={p} rotation-y={ry} scale={s}>
    {puffs.map((q, i) => <mesh key={i} material={cm} position={[q.x + Math.sin(t * 0.4 + i) * 0.006, q.y + Math.cos(t * 0.35 + i) * 0.006, q.z]} scale={[1, 0.85, 0.8]}><sphereGeometry args={[q.r, 18, 12]} /></mesh>)}
    {eye(-1)}{eye(1)}
    {(mood === 'love' || mood === 'shy' || mood === 'happy') && [-1, 1].map((sx) => <sprite key={sx} position={[sx * 0.29, -0.03, 0.27]} scale={[0.16, 0.09, 1]}><spriteMaterial map={softTex()} color="#ff7aa0" transparent opacity={mood === 'happy' ? 0.35 : 0.7} depthWrite={false} /></sprite>)}
    <group position={[0, -0.12, 0.27]}>
      {mo < 0.08 && !ang ? <mesh rotation-z={PI} material={std('#2a1a24', 0.5)}><torusGeometry args={[0.06, 0.012, 8, 20, PI]} /></mesh>
        : <><mesh scale={[mouthW, mouthH, 0.03]} material={std('#3a1420', 0.6)}><sphereGeometry args={[1, 20, 12]} /></mesh>
          <mesh position={[0, -mouthH * 0.45, 0.012]} scale={[mouthW * 0.6, mouthH * 0.35, 0.02]} material={std('#e8607a', 0.5)}><sphereGeometry args={[1, 16, 8]} /></mesh></>}</group></group>;
};

// ------------------------------------------------------------------ a word written by lightning
const GLYPH: Record<string, [number, number][][]> = {Y: [[[0, 1], [0.5, 0.5], [1, 1]], [[0.5, 0.5], [0.5, 0]]], E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, 0.5], [0.75, 0.5]]], S: [[[1, 0.95], [0.1, 1], [0, 0.6], [0.95, 0.45], [1, 0.08], [0, 0]]]};
/** lightning strokes writing word at p (letter height s), draw 0..1 progress, k brightness */
export const BoltWord: React.FC<{word: string; p: V3; ry?: number; s: number; draw: number; k?: number; seed?: number}> = ({word, p, ry = 0, s, draw, k = 1, seed = 3}) => {
  const segs = useMemo(() => { const out: {a: THREE.Vector3; b: THREE.Vector3; u: number}[] = []; let total = 0; const all: [THREE.Vector3, THREE.Vector3][] = [];
    [...word].forEach((ch, li) => (GLYPH[ch] ?? []).forEach((st) => { for (let i = 0; i + 1 < st.length; i++) { const A = new THREE.Vector3(li * 1.35 + st[i][0] * 0.95 - word.length * 0.67, st[i][1], 0), B = new THREE.Vector3(li * 1.35 + st[i + 1][0] * 0.95 - word.length * 0.67, st[i + 1][1], 0);
      const n = 6; let prev = A.clone(); for (let j = 1; j <= n; j++) { const q = A.clone().lerp(B, j / n); if (j < n) q.add(new THREE.Vector3((hash(seed + li * 50 + i * 9 + j) - 0.5) * 0.1, (hash(seed + li * 70 + i * 7 + j) - 0.5) * 0.1, 0)); all.push([prev, q]); prev = q; } } }));
    all.forEach(([a, b]) => { total += a.distanceTo(b); out.push({a, b, u: total}); }); out.forEach((o) => { o.u /= total; }); return out; }, [word, seed]);
  const core = useMemo(() => new THREE.MeshBasicMaterial({color: '#ffffff', toneMapped: false}), []), glow = useMemo(() => new THREE.MeshBasicMaterial({color: '#a8ccff', toneMapped: false, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending}), []);
  glow.opacity = 0.4 * cl(k);
  return <group position={p} rotation-y={ry} scale={s}>{segs.filter((q) => q.u <= draw + 1e-4).map((q, i) => { const L = q.a.distanceTo(q.b), mid = q.a.clone().add(q.b).multiplyScalar(0.5), Q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.b.clone().sub(q.a).normalize());
    return <group key={i} position={mid} quaternion={Q}><mesh material={core}><cylinderGeometry args={[0.018, 0.018, L, 5]} /></mesh><mesh material={glow}><cylinderGeometry args={[0.07, 0.07, L, 6]} /></mesh></group>; })}</group>;
};

// ------------------------------------------------------------------ hand props + costume pieces
/** a pitchfork, origin at the hand grip (shaft along +y) */
export const Pitchfork: React.FC<{p: V3; rot?: V3}> = ({p, rot = [0, 0, 0]}) => { const wood = std('#8a5a30', 0.7), steel = std('#9aa0a8', 0.35, 0.8);
  return <group position={p} rotation={rot}><Cy r={0.018} h={1.6} p={[0, 0.3, 0]} m={wood} /><Bx s={[0.3, 0.03, 0.03]} p={[0, 1.1, 0]} m={steel} />{[-0.13, -0.045, 0.045, 0.13].map((x) => <Cy key={x} r={0.008} h={0.32} p={[x, 1.27, 0]} m={steel} />)}</group>; };
/** a leaf blower (orange body + long tube), origin at the handle; blow 0..1 shows the air (leaves) */
export const LeafBlower: React.FC<{p: V3; ry?: number; t: number; blow?: number}> = ({p, ry = 0, t, blow = 1}) => { const o = std('#f07a1a', 0.45), blk = std('#1e1e22', 0.5);
  return <group position={p} rotation-y={ry}><Bx s={[0.22, 0.2, 0.3]} p={[0.12, -0.05, -0.05]} m={o} /><Cy r={0.04} r2={0.05} h={0.75} p={[0, -0.12, 0.42]} rx={PI / 2 - 0.25} m={blk} /><Bx s={[0.05, 0.12, 0.12]} p={[0, 0.06, 0]} m={blk} />
    {blow > 0 && Array.from({length: 14}, (_, i) => { const ph = ((t * 2.2 + hash(i)) % 1); return <mesh key={i} position={[(hash(i + 3) - 0.5) * 0.3 * ph, -0.25 - ph * 0.2 + Math.sin(t * 9 + i) * 0.05, 0.8 + ph * 2.2]} rotation={[t * 5 + i, t * 3, i]} material={std(['#c8822a', '#a8a02a', '#d8582a'][i % 3], 0.8)} scale={blow}><boxGeometry args={[0.07, 0.004, 0.05]} /></mesh>; })}</group>; };
/** a robot vacuum (held up or on the floor); spin = brush angle */
export const Roomba: React.FC<{p: V3; rot?: V3; spin?: number; t?: number}> = ({p, rot = [0, 0, 0], spin = 0, t = 0}) => <group position={p} rotation={rot}>
  <Cy r={0.17} h={0.07} p={[0, 0, 0]} m={std('#2a2c30', 0.35, 0.3)} seg={32} /><Cy r={0.12} h={0.075} p={[0, 0.002, 0]} m={std('#4a4e56', 0.3, 0.5)} seg={32} />
  <mesh position={[0, 0.04, 0.06]} material={glowM(Math.sin(t * 4) > 0 ? '#3aff6a' : '#1a8a3a', 1.5)}><sphereGeometry args={[0.012, 8, 6]} /></mesh>
  <group position={[0.11, -0.035, 0.1]} rotation-y={spin}>{[0, 1, 2].map((k) => <mesh key={k} rotation-y={k * 2.1} position={[0.03, 0, 0]} material={std('#1a1a1a', 0.8)}><boxGeometry args={[0.07, 0.004, 0.006]} /></mesh>)}</group></group>;
/** a fanny pack worn at the hips: at = belt front centre (world), ry = body yaw */
export const FannyPack: React.FC<{at: V3; ry: number; s?: number; col?: string}> = ({at, ry, s = 1, col = '#1a1a1e'}) => { const m = std(col, 0.55), z = std('#c8c8cc', 0.3, 0.8);
  return <group position={at} rotation-y={ry} scale={s}><mesh position={[0, 0, 0.05]} scale={[0.17, 0.08, 0.06]} material={m} castShadow><sphereGeometry args={[1, 18, 12]} /></mesh>
    <Bx s={[0.3, 0.008, 0.01]} p={[0, 0.03, 0.105]} m={z} /><Bx s={[0.46, 0.04, 0.3]} p={[0, 0.01, -0.08]} m={m} /><Bx s={[0.06, 0.05, 0.02]} p={[0, 0.0, 0.108]} m={z} /></group>; };
/** Dr. Kaboom's cape, hung from the shoulders (at = between the shoulders, behind the neck), billowing with t */
export const KaboomCape: React.FC<{at: V3; ry: number; t: number; wind?: number; len?: number; w?: number; col?: string; lining?: string}> = ({at, ry, t, wind = 1, len = 1.25, w = 0.85, col = '#141418', lining = '#7a1a2a'}) => {
  const g = useMemo(() => new THREE.PlaneGeometry(w, len, 10, 14), [len, w]), m = useMemo(() => new THREE.MeshStandardMaterial({color: col, roughness: 0.7, side: THREE.DoubleSide}), [col]), lin = useMemo(() => new THREE.MeshStandardMaterial({color: lining, roughness: 0.6, side: THREE.BackSide}), [lining]);
  const P = g.attributes.position as THREE.BufferAttribute, base = useMemo(() => Float32Array.from(P.array as Float32Array), [g]);
  for (let i = 0; i < P.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], u = (len / 2 - y) / len; P.setXYZ(i, x * (1 + u * 0.35), y - len / 2, -u * (0.15 + 0.35 * wind) - Math.sin(t * 5 + x * 3 + u * 4) * 0.08 * u * wind - x * x * 0.2); }
  P.needsUpdate = true; g.computeVertexNormals();
  return <group position={at} rotation-y={ry}><mesh geometry={g} material={m} castShadow /><mesh geometry={g} material={lin} /><Bx s={[w * 0.6, 0.06, 0.08]} p={[0, 0, 0.02]} m={m} /></group>; };
/** the mask: a black domino band round the eyes. at = face front centre (eyes), ry/nod = head yaw/pitch; off 0..1 flies it away */
export const KaboomMask: React.FC<{at: V3; ry: number; nod?: number; s?: number}> = ({at, ry, nod = 0, s = 1}) => { const m = std('#0e0e12', 0.35);
  return <group position={at} rotation={[nod, ry, 0, 'YXZ']} scale={s}><Bx s={[0.44, 0.13, 0.03]} p={[0, 0, 0]} m={m} />{[-1, 1].map((q) => <mesh key={q} position={[q * 0.1, 0.005, 0.017]} material={std('#f4f4f4', 0.3)}><circleGeometry args={[0.035, 16]} /></mesh>)}
    {[-1, 1].map((q) => <Bx key={'t' + q} s={[0.03, 0.13, 0.16]} p={[q * 0.225, 0, -0.08]} m={m} />)}</group>; };
/** a jet ski (hull + seat + handlebars), origin at the waterline centre, nose +z */
export const JetSki: React.FC<{p: V3; ry?: number; rx?: number; rz?: number}> = ({p, ry = 0, rx = 0, rz = 0}) => { const hull = std('#f4f4f0', 0.25, 0.1), acc = std('#e8402a', 0.3), blk = std('#1a1a1e', 0.5);
  return <group position={p} rotation={[rx, ry, rz, 'YXZ']}><mesh scale={[0.55, 0.32, 1.5]} position={[0, 0.12, 0]} material={hull} castShadow><sphereGeometry args={[1, 24, 14, 0, 2 * PI, 0, PI / 2 + 0.3]} /></mesh>
    <Bx s={[0.95, 0.14, 1.6]} p={[0, 0.3, -0.3]} m={acc} /><Bx s={[0.34, 0.18, 0.9]} p={[0, 0.45, -0.35]} m={blk} /><Bx s={[0.5, 0.25, 0.35]} p={[0, 0.48, 0.45]} m={acc} /><Cy r={0.02} h={0.75} p={[0, 0.66, 0.55]} rz={PI / 2} m={blk} /></group>; };
/** the tumbler that survives everything (pastel steel, handle, straw); glow 0..1 = the heavenly light */
export const StanleyCup: React.FC<{p: V3; s?: number; glow?: number; t?: number}> = ({p, s = 1, glow = 0, t = 0}) => { const b = std('#9ad8c8', 0.25, 0.6);
  return <group position={p} scale={s}><Cy r={0.045} r2={0.05} h={0.26} p={[0, 0.13, 0]} m={b} seg={24} /><Cy r={0.052} h={0.03} p={[0, 0.275, 0]} m={std('#e8f0ee', 0.3)} seg={24} />
    <Cy r={0.006} h={0.12} p={[0.015, 0.33, 0]} rz={0.15} m={std('#f4f4f4', 0.3)} /><mesh position={[-0.07, 0.15, 0]} rotation-y={PI / 2} material={b}><torusGeometry args={[0.05, 0.012, 8, 16, PI]} /></mesh>
    {glow > 0 && <><sprite position={[0, 0.16, 0]} scale={[0.9 * glow, 0.9 * glow, 1]}><spriteMaterial map={softTex()} color="#fff4c0" transparent opacity={0.7 * glow} depthWrite={false} /></sprite>
      <mesh position={[0, 2.2, 0]} material={mat('heaven', () => new THREE.MeshBasicMaterial({color: '#fff6d0', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending}))} scale={[1, 1, 1]}>
        <cylinderGeometry args={[0.12, 0.5 * (0.8 + 0.2 * Math.sin(t * 2)), 4.2, 24, 1, true]} /></mesh></>}</group>; };
/** a block of clear ice around someone (centre c, size s), frost 0..1 */
export const IceBlock: React.FC<{c: V3; s: V3; frost?: number; ry?: number}> = ({c, s, frost = 1, ry = 0}) => { const m = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#cfefff', roughness: 0.12, transmission: 0.55, thickness: 0.6, transparent: true, opacity: 0.55, clearcoat: 1, depthWrite: false}), []);
  m.opacity = 0.35 + 0.3 * frost;
  return <group position={c} rotation-y={ry}><mesh material={m} renderOrder={4}><boxGeometry args={s} /></mesh>{Array.from({length: 10}, (_, i) => <mesh key={i} position={[(hash(i) - 0.5) * s[0], -s[1] / 2 + hash(i + 3) * 0.2, s[2] / 2 + 0.01]} rotation-x={PI} material={m}><coneGeometry args={[0.02, 0.1 + 0.1 * hash(i + 5), 5]} /></mesh>)}
    {Array.from({length: 8}, (_, i) => <mesh key={'i' + i} position={[(hash(i + 20) - 0.5) * s[0] * 0.9, s[1] / 2 - 0.05, s[2] / 2 + 0.03]} rotation-x={PI} material={m}><coneGeometry args={[0.025, 0.14 + 0.12 * hash(i + 21), 5]} /></mesh>)}</group>; };
/** a board / sign with text (canvas): lines centered; bg/fg colours; w x h metres; optional post */
export const Board: React.FC<{p: V3; ry?: number; w: number; h: number; lines: string[]; bg?: string; fg?: string; post?: number; font?: string; border?: string; emissive?: number}> = ({p, ry = 0, w, h, lines, bg = '#f4f0e4', fg = '#1a1a1a', post = 0, font = 'bold', border, emissive = 0}) => {
  const key = 'board:' + lines.join('|') + bg + fg + w + h + (border ?? '');
  const m = useMemo(() => mat(key + emissive, () => { const W = 512, H = Math.round(512 * h / w), [c, g] = cv(W, H); g.fillStyle = bg; g.fillRect(0, 0, W, H); if (border) { g.strokeStyle = border; g.lineWidth = W * 0.03; g.strokeRect(W * 0.03, W * 0.03, W - W * 0.06, H - W * 0.06); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = H / (lines.length + 0.6); g.font = `${font} ${fs}px Arial`; const mw = Math.max(...lines.map((l) => g.measureText(l).width)); if (mw > W * 0.88) fs *= W * 0.88 / mw; g.font = `${font} ${fs}px Arial`;
    lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * fs * 1.05)); const tx = ctex(c);
    return new THREE.MeshStandardMaterial({map: tx, roughness: 0.7, emissive: emissive ? '#ffffff' : '#000000', emissiveMap: emissive ? tx : null, emissiveIntensity: emissive}); }), [key, emissive]);
  return <group position={p} rotation-y={ry}><mesh position={[0, post, 0]} material={m}><planeGeometry args={[w, h]} /></mesh><Bx s={[w + 0.04, h + 0.04, 0.03]} p={[0, post, -0.02]} m={std('#2a2a2e', 0.5)} />
    {post > 0 && <Cy r={0.03} h={post} p={[0, post / 2, -0.03]} m={std('#8a8a90', 0.4, 0.6)} />}</group>; };
/** a TV / phone screen picture of Dr. Kaboom on air (canvas) */
export function kaboomScreen() { const W = 512, H = 320, [c, g] = cv(W, H); const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3a0a4a'); gr.addColorStop(1, '#0a0a1a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#141418'; g.beginPath(); g.moveTo(W * 0.25, H); g.lineTo(W * 0.38, H * 0.48); g.lineTo(W * 0.62, H * 0.48); g.lineTo(W * 0.75, H); g.fill();
  g.fillStyle = '#f4f4f2'; g.fillRect(W * 0.42, H * 0.5, W * 0.16, H * 0.5); g.fillStyle = '#f0c8a8'; g.fillRect(W * 0.41, H * 0.2, W * 0.18, H * 0.3); g.fillStyle = '#f2d27a'; g.fillRect(W * 0.4, H * 0.14, W * 0.2, H * 0.09); g.fillRect(W * 0.4, H * 0.14, W * 0.035, H * 0.25); g.fillRect(W * 0.565, H * 0.14, W * 0.035, H * 0.25);
  g.fillStyle = '#0e0e12'; g.fillRect(W * 0.405, H * 0.28, W * 0.19, H * 0.07); g.fillStyle = '#fff'; g.beginPath(); g.arc(W * 0.46, H * 0.315, 5, 0, 7); g.arc(W * 0.54, H * 0.315, 5, 0, 7); g.fill();
  g.fillStyle = '#c8100a'; g.fillRect(0, H - 54, W, 54); g.fillStyle = '#fff'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DR. KABOOM LIVE', W / 2, H - 27);
  g.fillStyle = '#c8100a'; g.fillRect(14, 14, 90, 34); g.fillStyle = '#fff'; g.font = 'bold 24px Arial'; g.fillText('LIVE', 59, 31); return c; }
export const kaboomScreenMat = () => mat('kbscreen', () => { const t = wtex('kbscreen', kaboomScreen); return new THREE.MeshStandardMaterial({map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.9, roughness: 0.3}); });
/** a flat-screen TV (w wide) showing Dr. Kaboom */
export const FlatTV: React.FC<{p: V3; ry?: number; w?: number}> = ({p, ry = 0, w = 1.2}) => <group position={p} rotation-y={ry}><Bx s={[w + 0.05, w * 0.6 + 0.05, 0.05]} p={[0, 0, -0.03]} m={std('#141416', 0.4, 0.3)} />
  <mesh material={kaboomScreenMat()}><planeGeometry args={[w, w * 0.6]} /></mesh></group>;
/** a smartphone held in a hand, screen showing Dr. Kaboom; at = phone centre, rot */
export const KPhone: React.FC<{p: V3; rot?: V3; s?: number}> = ({p, rot = [0, 0, 0], s = 1}) => <group position={p} rotation={rot} scale={s}><Bx s={[0.075, 0.15, 0.009]} p={[0, 0, 0]} m={std('#1a1a1e', 0.3, 0.4)} />
  <mesh position={[0, 0, 0.0055]} material={kaboomScreenMat()}><planeGeometry args={[0.066, 0.138]} /></mesh></group>;
/** a bingo card (5x5, B I N G O) - flat, origin at the centre */
export const BingoCard: React.FC<{p: V3; rot?: V3; s?: number}> = ({p, rot = [0, 0, 0], s = 1}) => { const m = useMemo(() => mat('bingo', () => { const [c, g] = cv(256, 300); g.fillStyle = '#fff8e8'; g.fillRect(0, 0, 256, 300); g.fillStyle = '#2a5ad8'; g.fillRect(0, 0, 256, 50);
    g.fillStyle = '#fff'; g.font = 'bold 38px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; 'BINGO'.split('').forEach((ch, i) => g.fillText(ch, 26 + i * 51, 26)); g.strokeStyle = '#2a5ad8'; g.lineWidth = 2;
    g.font = 'bold 26px Arial'; for (let r = 0; r < 5; r++) for (let q = 0; q < 5; q++) { g.strokeRect(q * 51 + 1, 52 + r * 49, 51, 49); g.fillStyle = '#1a1a1a'; g.fillText(r === 2 && q === 2 ? '★' : String(q * 15 + 1 + ((r * 7 + q * 3) % 15)), 26 + q * 51, 77 + r * 49);
      if ((r * 5 + q) % 4 === 1) { g.fillStyle = 'rgba(232,40,140,0.6)'; g.beginPath(); g.arc(26 + q * 51, 77 + r * 49, 18, 0, 7); g.fill(); } } return new THREE.MeshStandardMaterial({map: ctex(c), roughness: 0.8, side: THREE.DoubleSide}); }), []);
  return <mesh position={p} rotation={rot} scale={s} material={m}><planeGeometry args={[0.2, 0.235]} /></mesh>; };
/** a moose (simple, friendly), origin at the hooves, facing +z */
export const Moose: React.FC<{p: V3; ry?: number; t?: number}> = ({p, ry = 0, t = 0}) => { const fur = std('#5a3a22', 0.9), dk = std('#3a2414', 0.9), ant = std('#d8c8a0', 0.7);
  return <group position={p} rotation-y={ry}><mesh position={[0, 1.55, 0]} scale={[0.55, 0.6, 1.2]} material={fur} castShadow><sphereGeometry args={[1, 18, 12]} /></mesh>
    {[[-0.3, 0.7], [0.3, 0.7], [-0.3, -0.75], [0.3, -0.75]].map(([x, z], i) => <Cy key={i} r={0.08} r2={0.06} h={1.3} p={[x, 0.65, z]} m={dk} />)}
    <group position={[0, 1.95, 1.05]} rotation-x={0.3 + Math.sin(t * 0.8) * 0.05}><mesh position={[0, 0, 0.3]} scale={[0.26, 0.3, 0.55]} material={fur} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>
      {[-1, 1].map((s) => <group key={s} position={[s * 0.2, 0.25, 0.05]} rotation-z={s * 0.5}><Bx s={[0.6, 0.05, 0.35]} p={[s * 0.3, 0.05, 0]} m={ant} />{[0, 1, 2, 3].map((k) => <Bx key={k} s={[0.05, 0.22, 0.05]} p={[s * (0.12 + k * 0.15), 0.18, 0.1 - k * 0.05]} m={ant} />)}</group>)}
      {[-1, 1].map((s) => <mesh key={'e' + s} position={[s * 0.15, 0.08, 0.55]} material={std('#0a0a0a', 0.3)}><sphereGeometry args={[0.035, 8, 6]} /></mesh>)}</group></group>; };
export {Sp};
