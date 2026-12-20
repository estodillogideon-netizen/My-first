// ENGINE kit haunted/objects_v1 (KEPT: the flat-sticker faces, replaced by objects.tsx v2 on the user's "make it realistic") (2026-12-20, 22_haunted): the dead relatives of WILLOW CREEK, back as household things.
// Each thing looks its age: the year its person died sets the model (the user: "make the object old when their old").
//   TOASTER  Grandma (d. 2019): a brushed-steel 2-slot toaster, cat-eye glasses, lipstick, a lace doily under her.
//   ROOMBA   Grandpa (early 2000s): the first-generation silver robot vacuum, scuffed; googly eyes, white walrus mustache, tweed cap.
//   FRIDGE   Aunt Sue (1970s): an avocado-green rounded fridge with chrome handles, blue eyeshadow, pink curlers on top.
//   COUCH    Uncle Rick (1998): an overstuffed mauve + teal floral sofa, sleepy eyes, a soda in the cup holder.
//   REMOTE   Mr. Nibbles the hamster: a chunky black 90s TV remote with round ears, whiskers and buck teeth.
// The FACE: flat cartoon features (eyes, pupils, brows, a lip-synced mouth) laid on any surface; units = metres, face looks +z.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {std, Bx, Cy} from '../searchhistory/rooms';

export type V3 = [number, number, number];
const PI = Math.PI;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const MT = new Map<string, THREE.Material>();
const mat = (k: string, f: () => THREE.Material) => { if (!MT.has(k)) MT.set(k, f()); return MT.get(k)!; };
/** a face-paint material: no shadows of its own, pushed toward the camera so it never fights the surface under it */
const paintM = (col: string, rough = 0.55, gloss = 0) => mat(`fp:${col}:${rough}:${gloss}`, () => new THREE.MeshStandardMaterial({color: col, roughness: rough, metalness: 0,
  emissive: col, emissiveIntensity: gloss, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}));
const TX = new Map<string, THREE.Texture>();
const ctex = (k: string, f: () => HTMLCanvasElement, rx = 1, ry = 1) => { if (!TX.has(k)) { const t = new THREE.CanvasTexture(f()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); TX.set(k, t); } return TX.get(k)!; };
const GEO = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, f: () => THREE.BufferGeometry) => { if (!GEO.has(k)) { if (GEO.size > 6000) { for (const [q, g] of GEO) if (q.startsWith('mouth:')) { g.dispose(); GEO.delete(q); } } GEO.set(k, f()); } return GEO.get(k)!; };

/** a box with rounded edges (all 12), w x h x d, radius r */
export const rbox = (w: number, h: number, d: number, r: number) => geo(`rb:${w}:${h}:${d}:${r}`, () => {
  const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -y); s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, h / 2, x, h / 2);
  s.lineTo(-x, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
  const g = new THREE.ExtrudeGeometry(s, {depth: Math.max(0.001, d - 2 * r), bevelEnabled: true, bevelSize: r * 0.999, bevelThickness: r, bevelSegments: 8, curveSegments: 12});
  g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return g; });
export const RBox: React.FC<{s: V3; r: number; p?: V3; m: THREE.Material; ry?: number; rx?: number; rz?: number}> = ({s, r, p = [0, 0, 0], m, ry = 0, rx = 0, rz = 0}) =>
  <mesh geometry={rbox(s[0], s[1], s[2], r)} position={p} rotation={[rx, ry, rz]} material={m} castShadow receiveShadow />;

// ------------------------------------------------------------------ the FACE
export type FaceP = {
  t: number; talk?: number; shape?: 'o' | 'e' | 'm'; blink?: boolean; seed?: number;
  look?: [number, number];   // pupils -1..1 (x right, y up)
  brow?: number;             // -1 angry .. 0 .. 1 raised (surprise / worry)
  mood?: number;             // -1 frown .. 0 flat .. 1 big smile
  smirk?: number;            // 0..1 the right corner up, the left flat (Grandma)
  open?: number;             // eyes 0 shut .. 1 open .. 1.4 wide (shock)
  wink?: number;             // 0..1 the face's left eye (its x < 0 side as seen) shuts
  sleepy?: number;           // 0..1 heavy upper lids (Uncle Rick)
  gape?: number;             // 0..1 the mouth forced open (shock / eating)
  col?: string;              // eye white
  browCol?: string; brows?: 'thin' | 'bushy' | 'none';
  lashes?: boolean; lip?: string; shadow?: string;   // eyeshadow colour
  glasses?: string; catEye?: boolean; mustache?: string; blush?: string; wrinkles?: boolean; teeth?: 'buck' | 'row';
};
/** blink: a quick shut every few seconds (deterministic) */
export const blinkAt = (t: number, seed = 0) => { const P = 3.1 + (seed % 5) * 0.37, u = ((t + seed * 1.37) % P) / P * P; return u < 0.14 ? 1 - Math.abs(u - 0.07) / 0.07 : 0; };
/** the mouth outline (unit face: width 1), corners at +-hw, cy; opening o */
function mouthGeo(hw: number, cy: number, smL: number, smR: number, o: number, round: number) {
  const k = `mouth:${hw.toFixed(3)}:${cy.toFixed(3)}:${smL.toFixed(3)}:${smR.toFixed(3)}:${o.toFixed(3)}:${round.toFixed(2)}`;
  return geo(k, () => { const s = new THREE.Shape(), th = 0.022;
    const L: [number, number] = [-hw, cy + smL], Rt: [number, number] = [hw, cy + smR], mid = (smL + smR) / 2;
    s.moveTo(L[0], L[1]);
    s.bezierCurveTo(-hw * 0.5, cy - mid * 0.45 + o * 0.35 + th * 0.5 + round * o * 0.4, hw * 0.5, cy - mid * 0.45 + o * 0.35 + th * 0.5 + round * o * 0.4, Rt[0], Rt[1]);
    s.bezierCurveTo(hw * 0.55, cy - mid * 1.15 - o * 1.25 - th - round * o * 0.3, -hw * 0.55, cy - mid * 1.15 - o * 1.25 - th - round * o * 0.3, L[0], L[1]);
    return new THREE.ShapeGeometry(s, 14); }); }
const disc = (r: number, seg = 28) => geo(`disc:${r}:${seg}`, () => new THREE.CircleGeometry(r, seg));
const ring = (a: number, b: number, seg = 32, t0 = 0, tl = PI * 2) => geo(`ring:${a}:${b}:${seg}:${t0}:${tl}`, () => new THREE.RingGeometry(a, b, seg, 1, t0, tl));
const plane = (w: number, h: number) => geo(`pl:${w}:${h}`, () => new THREE.PlaneGeometry(w, h));
const ell = (rx: number, ry: number, seg = 24) => geo(`ell:${rx}:${ry}:${seg}`, () => { const s = new THREE.Shape(); s.absellipse(0, 0, rx, ry, 0, PI * 2, false, 0); return new THREE.ShapeGeometry(s, seg); });
const catGeo = () => geo('cat', () => { const s = new THREE.Shape(); s.moveTo(-0.17, -0.06); s.bezierCurveTo(-0.2, 0.12, -0.12, 0.17, 0.02, 0.15); s.lineTo(0.22, 0.2); s.bezierCurveTo(0.2, 0.06, 0.16, -0.12, 0.0, -0.13); s.bezierCurveTo(-0.1, -0.13, -0.16, -0.1, -0.17, -0.06);
  const h = new THREE.Path(); h.absellipse(0.01, 0.015, 0.135, 0.12, 0, PI * 2, true, 0); s.holes.push(h); return new THREE.ShapeGeometry(s, 16); });
const stacheGeo = () => geo('stache', () => { const s = new THREE.Shape(); s.moveTo(0, 0.02); s.bezierCurveTo(0.06, 0.07, 0.16, 0.06, 0.22, -0.04); s.bezierCurveTo(0.17, -0.02, 0.12, -0.06, 0.06, -0.04); s.bezierCurveTo(0.03, -0.03, 0.01, -0.02, 0, -0.01);
  s.bezierCurveTo(-0.01, -0.02, -0.03, -0.03, -0.06, -0.04); s.bezierCurveTo(-0.12, -0.06, -0.17, -0.02, -0.22, -0.04); s.bezierCurveTo(-0.16, 0.06, -0.06, 0.07, 0, 0.02); return new THREE.ShapeGeometry(s, 14); });

/** a flat cartoon face, `w` metres across, centred at the origin, looking +z */
export const Face: React.FC<{f: FaceP; w: number; p?: V3; rx?: number; ry?: number; rz?: number}> = ({f, w, p = [0, 0, 0], rx = 0, ry = 0, rz = 0}) => {
  const talk = cl(f.talk ?? 0), sh = f.shape, seed = f.seed ?? 0;
  const bl = f.blink === false ? 0 : blinkAt(f.t, seed), open = (f.open ?? 1) * (1 - bl), sleepy = f.sleepy ?? 0;
  const lx = cl(f.look?.[0] ?? 0, -1, 1), ly = cl(f.look?.[1] ?? 0, -1, 1), brow = cl(f.brow ?? 0, -1, 1), mood = cl(f.mood ?? 0, -1, 1), smirk = f.smirk ?? 0;
  const gape = cl(f.gape ?? 0), o = Math.max(sh === 'm' ? 0 : talk * 0.17, gape * 0.3), round = sh === 'o' ? 1 : 0;
  const hw = (sh === 'o' ? 0.12 : sh === 'e' ? 0.2 : 0.17) * (1 + 0.15 * Math.max(0, mood)) * (1 - 0.25 * gape * round), cy = -0.2;
  const smL = mood * 0.07, smR = mood * 0.07 + smirk * 0.07;
  const z = (k: number) => k * Math.max(0.0012, 0.006 * w) / w;   // layer k, in unit-face space
  const white = paintM(f.col ?? '#fbfaf6', 0.4, 0.06), ink = paintM('#141016', 0.35), lipM = paintM(f.lip ?? '#4a1418', 0.45), dark = paintM('#2a0a0e', 0.6), tongue = paintM('#d8506a', 0.5);
  const browM = paintM(f.browCol ?? '#2a1a10', 0.7), bushy = f.brows === 'bushy', eyeY = 0.12;
  const eyes = [-1, 1].map((sx) => { const op = sx < 0 ? open * (1 - cl(f.wink ?? 0)) : open, ex = sx * 0.21, ey = 0.12, s = Math.max(0.04, op), hl = sleepy * 0.6;
    return <group key={sx} position={[ex, ey, 0]}>
      {f.shadow && <mesh geometry={ell(0.17, 0.12)} position={[0, 0.06, z(0.2)]} material={paintM(f.shadow, 0.6)} />}
      <mesh geometry={ell(0.12, 0.14)} scale={[1, s * (1 - hl * 0.55), 1]} position={[0, -hl * 0.04, z(1)]} material={white} />
      {op > 0.15 && <><mesh geometry={disc(0.062)} scale={[1, Math.min(1, s * (1 - hl * 0.4) * 1.3), 1]} position={[lx * 0.045, ly * 0.05 * s - hl * 0.04, z(2)]} material={ink} />
        <mesh geometry={disc(0.02)} position={[lx * 0.045 + 0.022, ly * 0.05 * s + 0.024 - hl * 0.04, z(3)]} material={white} /></>}
      {/* heavy upper lid (sleepy) / the shut-eye line */}
      {hl > 0.01 && <mesh geometry={ell(0.13, 0.08)} position={[0, 0.1 - hl * 0.07, z(4)]} material={paintM(f.shadow ?? '#b89a80', 0.6)} />}
      {op <= 0.15 && <mesh geometry={ring(0.105, 0.125, 24, PI * 1.1, PI * 0.8)} position={[0, 0.06, z(4)]} material={ink} />}
      {f.lashes && op > 0.15 && [-0.7, -0.35, 0].map((a, i) => <mesh key={i} geometry={plane(0.016, 0.06)} position={[sx * (0.06 + i * 0.045), 0.13 * s + 0.02, z(4)]} rotation-z={sx * (a - 0.3)} material={ink} />)}
      {f.wrinkles && <><mesh geometry={ring(0.14, 0.152, 20, PI * 1.25, PI * 0.5)} position={[0, 0.0, z(1)]} material={paintM('#6a4a3a', 0.8)} />
        <mesh geometry={ring(0.16, 0.17, 20, sx < 0 ? PI * 0.85 : -PI * 0.05, PI * 0.2)} position={[0, 0.0, z(1)]} material={paintM('#6a4a3a', 0.8)} /></>}
    </group>; });
  const brows = f.brows === 'none' ? null : [-1, 1].map((sx) => { const tilt = -sx * brow * 0.42 + (brow > 0 ? sx * brow * 0.1 : 0);
    return <mesh key={'b' + sx} geometry={plane(0.24, bushy ? 0.075 : 0.045)} position={[sx * 0.21, eyeY + 0.2 + Math.max(0, brow) * 0.06 - Math.max(0, -brow) * 0.02 + (open > 1 ? (open - 1) * 0.1 : 0), z(5)]}
      rotation-z={tilt} material={browM} />; });
  const showT = o > 0.03 && sh !== 'm';
  return <group position={p} rotation={[rx, ry, rz]} scale={[w, w, w]}>
    {f.blush && [-1, 1].map((sx) => <mesh key={'c' + sx} geometry={ell(0.09, 0.055)} position={[sx * 0.3, -0.06, z(0.5)]} material={mat('blush:' + f.blush, () => new THREE.MeshStandardMaterial({color: f.blush, transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}))} />)}
    {eyes}{brows}
    {/* the mouth: dark inside, tongue + teeth when it opens, a lip line round it */}
    <mesh geometry={mouthGeo(hw, cy, smL, smR, o, round)} position={[0, 0, z(1)]} material={lipM} />
    <mesh geometry={mouthGeo(hw * 0.9, cy, smL * 0.9, smR * 0.9, Math.max(0, o - 0.012), round)} position={[0, -0.004, z(2)]} material={showT ? dark : lipM} />
    {showT && <mesh geometry={ell(hw * 0.5, Math.min(0.06, o * 0.4))} position={[0, cy - mood * 0.06 - o * 0.75, z(3)]} material={tongue} />}
    {showT && f.teeth !== 'buck' && <mesh geometry={plane(hw * 1.1, Math.min(0.035, o * 0.3))} position={[0, cy - (smL + smR) * 0.2 + o * 0.12 - 0.01, z(3)]} material={white} />}
    {f.teeth === 'buck' && [-1, 1].map((sx) => <mesh key={'t' + sx} geometry={plane(0.05, 0.075)} position={[sx * 0.027, cy - 0.04 - o * 0.2, z(4)]} material={white} />)}
    {f.mustache && <mesh geometry={stacheGeo()} position={[0, -0.09 + talk * 0.03, z(6)]} scale={[1.25, 1.3 + talk * 0.3, 1]} material={paintM(f.mustache, 0.85)} />}
    {f.glasses && (f.catEye ? [-1, 1].map((sx) => <mesh key={'g' + sx} geometry={catGeo()} position={[sx * 0.21, 0.12, z(7)]} scale={[sx, 1, 1]} material={paintM(f.glasses, 0.3, 0.05)} />)
      : [-1, 1].map((sx) => <mesh key={'g' + sx} geometry={ring(0.15, 0.175, 32)} position={[sx * 0.21, 0.12, z(7)]} material={paintM(f.glasses, 0.3)} />))}
    {f.glasses && <mesh geometry={plane(0.1, 0.025)} position={[0, 0.16, z(7)]} material={paintM(f.glasses, 0.3)} />}
  </group>;
};

// ------------------------------------------------------------------ textures
function brushed(base: string, seed: number) { const S = 256, [c, g] = cv(S, S), r = R(seed); g.fillStyle = base; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 500; i++) { const v = r(); g.fillStyle = v < 0.5 ? `rgba(255,255,255,${0.02 + r() * 0.04})` : `rgba(0,0,0,${0.015 + r() * 0.03})`; g.fillRect(0, r() * S, S, 1); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(60,60,60,${0.1 + r() * 0.15})`; g.lineWidth = 0.7; g.beginPath(); const x = r() * S, y = r() * S; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 40, y + (r() - 0.5) * 10); g.stroke(); }   // scratches: 7 years of toast
  return c; }
function floral() { const S = 512, [c, g] = cv(S, S), r = R(1998); g.fillStyle = '#c89aa0'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 4000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(60,20,30,0.05)'; g.fillRect(r() * S, r() * S, 2, 2); }
  for (let i = 0; i < 22; i++) { const x = r() * S, y = r() * S, k = 22 + r() * 18;
    g.fillStyle = '#2a7a78'; for (let q = 0; q < 3; q++) { g.save(); g.translate(x, y); g.rotate(r() * 7); g.beginPath(); g.ellipse(k * 1.1, 0, k * 0.7, k * 0.28, 0, 0, 7); g.fill(); g.restore(); }
    const pc = ['#8a2a4a', '#a83a5a', '#e8c0b0', '#6a1a3a'][Math.floor(r() * 4)]; g.fillStyle = pc;
    for (let q = 0; q < 6; q++) { const a = q / 6 * PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * k * 0.5, y + Math.sin(a) * k * 0.5, k * 0.45, k * 0.3, a, 0, 7); g.fill(); }
    g.fillStyle = '#f2d8a0'; g.beginPath(); g.arc(x, y, k * 0.28, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(80,50,40,0.12)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(r() * S, r() * S, 20 + r() * 40, 10 + r() * 20, r() * 3, 0, 7); g.fill(); }   // 26 years of sitting
  return c; }
function doilyTex() { const S = 256, [c, g] = cv(S, S); g.clearRect(0, 0, S, S); g.fillStyle = '#fbf8f0'; g.beginPath();
  for (let a = 0; a <= 72; a++) { const th = a / 72 * PI * 2, rr = 118 + 8 * Math.cos(th * 18); g.lineTo(S / 2 + Math.cos(th) * rr, S / 2 + Math.sin(th) * rr); } g.fill();
  g.fillStyle = '#e4dcc8'; for (let k = 0; k < 4; k++) for (let a = 0; a < 24 + k * 6; a++) { const th = a / (24 + k * 6) * PI * 2, rr = 30 + k * 24; g.beginPath(); g.arc(S / 2 + Math.cos(th) * rr, S / 2 + Math.sin(th) * rr, 4 + k, 0, 7); g.fill(); }
  return c; }
function magnetsTex() { const W = 256, H = 512, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  g.fillStyle = '#f4f0e0'; g.save(); g.translate(60, 150); g.rotate(-0.08); g.fillRect(-46, -60, 92, 120); g.fillStyle = '#c83a2a'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.fillText('1978', 0, -32);
  g.strokeStyle = '#8a8a8a'; g.lineWidth = 1; for (let y = -20; y < 56; y += 13) for (let x = -40; x < 40; x += 13) g.strokeRect(x, y, 13, 13); g.restore();
  g.save(); g.translate(180, 120); g.rotate(0.1); g.fillStyle = '#fff'; g.fillRect(-40, -50, 80, 100); g.fillStyle = '#3a6ad8'; g.font = 'bold 15px Arial'; g.textAlign = 'center'; g.fillText('DIET', 0, -20); g.fillText('STARTS', 0, 0); g.fillText('MONDAY', 0, 20); g.restore();
  const L = 'SUE', C = ['#e84a4a', '#f2c230', '#3a8ac8']; for (let i = 0; i < 3; i++) { g.fillStyle = C[i]; g.font = 'bold 54px Arial'; g.fillText(L[i], 70 + i * 46, 330 + (i % 2) * 10); }
  g.fillStyle = '#e8a0b0'; g.beginPath(); g.arc(80, 420, 22, 0, 7); g.fill(); g.fillStyle = '#3aa87a'; g.beginPath(); g.arc(190, 430, 18, 0, 7); g.fill(); return c; }

// ------------------------------------------------------------------ TOASTER (Grandma, d. 2019)
export type ToasterP = {p: V3; ry?: number; t: number; face: FaceP; pop?: number; lever?: number; burnt?: number; smoke?: number; hop?: number; squash?: number; doily?: boolean; turn?: number; toast?: boolean; steel?: string};
/** pop 0 = toast down .. 1 = up and out; burnt 0 golden .. 1 coal. hop: a little jump (m). turn: extra spin (rad). */
export const Toaster: React.FC<ToasterP> = ({p, ry = 0, t, face, pop = 0, lever = 1, burnt = 0, smoke = 0, hop = 0, squash = 0, doily = true, turn = 0, toast = true, steel = '#e4e8ec'}) => {
  const body = useMemo(() => mat('toaster:' + steel, () => new THREE.MeshStandardMaterial({map: ctex('brush' + steel, () => brushed(steel, 7)), roughness: 0.3, metalness: 0.35})), [steel]);
  const black = std('#18181a', 0.5), W = 0.3, H = 0.19, D = 0.17, sq = 1 - squash * 0.12, st = 1 + squash * 0.06;
  const bread = new THREE.Color('#e8b878').lerp(new THREE.Color('#c8803a'), cl(burnt * 2)).lerp(new THREE.Color('#1a1210'), cl(burnt * 1.4 - 0.4));
  const crust = bread.clone().multiplyScalar(0.7), py = 0.03 + pop * 0.11;
  const dm = useMemo(() => mat('doily', () => new THREE.MeshStandardMaterial({map: ctex("doily", doilyTex), transparent: true, alphaTest: 0.4, roughness: 0.9})), []);
  return <group position={p} rotation-y={ry}>
    {doily && <mesh rotation-x={-PI / 2} position={[0, 0.002, 0]} material={dm} receiveShadow><planeGeometry args={[0.42, 0.42]} /></mesh>}
    <group position={[0, hop, 0]} rotation-y={turn} scale={[st, sq, st]}>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <Cy key={i} r={0.012} h={0.012} p={[x * (W / 2 - 0.03), 0.006, z * (D / 2 - 0.03)]} m={black} />)}
      <RBox s={[W, H, D]} r={0.035} p={[0, 0.012 + H / 2, 0]} m={body} />
      {/* black end caps + the slots */}
      {[-1, 1].map((x) => <RBox key={x} s={[0.02, H * 0.96, D * 0.96]} r={0.008} p={[x * (W / 2 - 0.004), 0.012 + H / 2, 0]} m={black} />)}
      {[-0.035, 0.035].map((z) => <Bx key={z} s={[W * 0.72, 0.006, 0.026]} p={[0, 0.012 + H + 0.0005, z]} m={std('#0a0a0a', 0.8)} cast={false} />)}
      {/* lever on the left end (1 = up, 0 = pressed down), dial on the right end */}
      <Bx s={[0.02, 0.014, 0.04]} p={[-W / 2 - 0.014, 0.012 + H * (0.3 + 0.5 * lever), 0.03]} m={black} />
      <Cy r={0.016} h={0.012} p={[W / 2 + 0.006, 0.012 + H * 0.7, 0.045]} rz={PI / 2} m={black} />
      {/* toast */}
      {toast && [-0.035, 0.035].map((z, i) => <group key={i} position={[0, 0.012 + H * 0.5 + py, z]} rotation-z={(i - 0.5) * 0.04 * pop}>
        <mesh material={mat('bread:' + bread.getHexString(), () => new THREE.MeshStandardMaterial({color: bread, roughness: 0.9}))} castShadow><boxGeometry args={[0.13, 0.12, 0.016]} /></mesh>
        <mesh position={[0, 0.062, 0]} material={mat('crust:' + crust.getHexString(), () => new THREE.MeshStandardMaterial({color: crust, roughness: 0.9}))} scale={[1, 0.6, 1]}><cylinderGeometry args={[0.066, 0.066, 0.017, 16, 1, false, -PI / 2, PI]} /></mesh></group>)}
      {/* Grandma */}
      <Face f={{...face, seed: face.seed ?? 3}} w={0.17} p={[0, 0.012 + H * 0.5, D / 2 + 0.0015]} />
    </group>
    {smoke > 0 && <Smoke t={t} k={smoke} p={[0, 0.012 + H + 0.05 + hop, 0]} />}
  </group>;
};
/** smoke puffs rising from a point (grey, soft) */
export const Smoke: React.FC<{t: number; k: number; p: V3; n?: number; col?: string}> = ({t, k, p, n = 7, col = '#5a5a5e'}) => {
  return <group position={p}>{Array.from({length: n}, (_, i) => { const u = ((t * 0.7 + i / n) % 1), s = 0.03 + u * 0.09;
    return <mesh key={i} position={[Math.sin(i * 2.3 + t) * 0.03 * u + (i % 2 ? 0.03 : -0.03), u * 0.45, Math.cos(i * 1.7) * 0.02]} scale={[s, s, s]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color={col} roughness={1} transparent opacity={0.55 * k * (1 - u) * sm(u * 6)} depthWrite={false} /></mesh>; })}</group>;
};

// ------------------------------------------------------------------ ROOMBA (Grandpa, early 2000s)
export type RoombaP = {p: V3; ry?: number; t: number; talk?: number; look?: [number, number]; brow?: number; open?: number; bump?: number; tilt?: number; cap?: boolean};
/** bump 0..1: the front bumper hit (squash back), tilt: rocks when stuck (rad) */
export const Roomba: React.FC<RoombaP> = ({p, ry = 0, t, talk = 0, look = [0, 0], brow = 0, open = 1, bump = 0, tilt = 0, cap = true}) => {
  const top = std('#b8bcc0', 0.35, 0.55), dark = std('#2a2c30', 0.55), r = 0.17, bl = blinkAt(t, 5), op = open * (1 - bl);
  return <group position={p} rotation-y={ry}>
    <group rotation-x={tilt} position={[0, 0, 0]}>
      <Cy r={r} h={0.06} p={[0, 0.04, 0]} m={dark} seg={40} />
      <Cy r={r * 0.97} h={0.022} p={[0, 0.081, 0]} m={top} seg={40} />
      {/* the front bumper (a darker arc), scuffs, the button, the dust bin seam */}
      <mesh position={[0, 0.045, 0]} rotation-y={0} scale={[1, 1, 1 - bump * 0.04]}><cylinderGeometry args={[r + 0.006, r + 0.006, 0.055, 40, 1, true, -PI * 0.42, PI * 0.84]} /><meshStandardMaterial color="#3a3c40" roughness={0.6} side={THREE.DoubleSide} /></mesh>
      <Cy r={0.032} h={0.004} p={[0, 0.093, 0.02]} m={std('#5a8a3a', 0.4)} seg={20} />
      <mesh position={[0, 0.0925, -0.06]} rotation-x={-PI / 2} material={std('#8a8e92', 0.5)}><ringGeometry args={[0.07, 0.074, 30, 1, PI * 1.1, PI * 0.8]} /></mesh>
      {[[0.08, 0.05], [-0.1, -0.04], [0.04, -0.11]].map(([x, z], i) => <mesh key={i} position={[x, 0.0926, z]} rotation={[-PI / 2, 0, i]} material={paintM('#8a7a6a', 0.9)}><planeGeometry args={[0.04, 0.006]} /></mesh>)}
      {/* googly eyes on top at the front */}
      {[-1, 1].map((sx) => <group key={sx} position={[sx * 0.045, 0.092, r * 0.62]}>
        <mesh scale={[1, 0.85 * Math.max(0.12, op), 1]}><sphereGeometry args={[0.03, 16, 12, 0, PI * 2, 0, PI / 2]} /><meshStandardMaterial color="#fbfaf6" roughness={0.25} /></mesh>
        <mesh position={[look[0] * 0.01, 0.022 * Math.max(0.12, op), 0.012 + look[1] * 0.004]} rotation-x={-1.0}><circleGeometry args={[0.012, 16]} /><meshStandardMaterial color="#121214" roughness={0.3} /></mesh>
        <mesh position={[0, 0.034 + Math.max(0, brow) * 0.006, -0.004]} rotation={[-0.9, 0, -sx * brow * 0.45]}><boxGeometry args={[0.05, 0.012, 0.01]} /><meshStandardMaterial color="#f2f0ea" roughness={0.9} /></mesh></group>)}
      {/* the walrus mustache over the front edge: it flaps when he talks */}
      <group position={[0, 0.078, r + 0.004]} rotation-x={-0.25 - talk * 0.5}>
        {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 0.04, -0.012, 0.006]} rotation-z={sx * 0.35} scale={[1, 0.55, 0.5]}><sphereGeometry args={[0.045, 14, 10]} /><meshStandardMaterial color="#f2f0ea" roughness={0.95} /></mesh>)}
      </group>
      {/* the mouth under it (dark gap when he talks) */}
      {talk > 0.05 && <mesh position={[0, 0.055, r + 0.008]}><boxGeometry args={[0.05, 0.014 * talk + 0.002, 0.004]} /><meshStandardMaterial color="#2a0a0e" roughness={0.7} /></mesh>}
      {/* the tweed flat cap */}
      {cap && <group position={[0, 0.094, -0.02]}><mesh scale={[1, 0.32, 1.08]}><sphereGeometry args={[0.07, 18, 10, 0, PI * 2, 0, PI / 2]} /><meshStandardMaterial color="#6a5a44" roughness={0.95} /></mesh>
        <mesh position={[0, 0.006, 0.07]} rotation-x={-0.12} scale={[1, 0.12, 0.6]}><cylinderGeometry args={[0.06, 0.06, 0.05, 18, 1, false, -PI / 2, PI]} /><meshStandardMaterial color="#5a4a38" roughness={0.95} /></mesh></group>}
    </group>
  </group>;
};

// ------------------------------------------------------------------ FRIDGE (Aunt Sue, 1970s)
export type FridgeP = {p: V3; ry?: number; t: number; face: FaceP; door?: number; freezer?: number; lock?: number; lean?: number; curlers?: boolean};
/** door 0 shut .. 1 open (lower door, hinged on the right); freezer: the top door; lock 0..1 the chain + padlock appear */
export const Fridge: React.FC<FridgeP> = ({p, ry = 0, t, face, door = 0, freezer = 0, lock = 0, lean = 0, curlers = true}) => {
  const avo = std('#8a9238', 0.35, 0.05), chrome = std('#d8dce0', 0.15, 0.95), W = 0.8, H = 1.72, D = 0.7, dT = 0.06, splitY = 1.18;
  const mg = useMemo(() => mat('magnets', () => new THREE.MeshStandardMaterial({map: ctex('magnets', magnetsTex), transparent: true, alphaTest: 0.3, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2})), []);
  const inside = std('#f4f2e8', 0.5), lit = door > 0.02;
  const doorG = (y0: number, y1: number, a: number, kids: React.ReactNode) => <group position={[W / 2, 0, D / 2]} rotation-y={a * 1.9}>
    <group position={[-W / 2, 0, 0]}><RBox s={[W, y1 - y0 - 0.012, dT]} r={0.025} p={[0, (y0 + y1) / 2, dT / 2]} m={avo} />
      <Bx s={[0.035, (y1 - y0) * 0.55, 0.03]} p={[-W / 2 + 0.07, (y0 + y1) / 2 + (y0 > 1 ? -0.05 : 0.15), dT + 0.03]} m={chrome} />{kids}</group></group>;
  return <group position={p} rotation-y={ry}><group rotation-z={lean}>
    {/* cabinet + rounded crown */}
    <RBox s={[W, H, D]} r={0.05} p={[0, H / 2 + 0.03, 0]} m={avo} />
    <Bx s={[W * 0.9, 0.05, D * 0.9]} p={[0, 0.025, 0]} m={std('#2a2a24', 0.7)} />
    {/* the inside (seen when the door opens): shelves, leftovers, a glow */}
    {lit && <group position={[0, 0, D / 2 - 0.02]}>
      <mesh position={[0, (splitY + 0.05) / 2 + 0.02, -0.005]}><planeGeometry args={[W - 0.08, splitY - 0.08]} /><meshStandardMaterial color="#fbfaf2" emissive="#fff4d8" emissiveIntensity={0.6 * door} /></mesh>
      {[0.35, 0.65, 0.95].map((y) => <Bx key={y} s={[W - 0.1, 0.01, 0.3]} p={[0, y, -0.16]} m={std('#e8f0f4', 0.2)} cast={false} />)}
      {[[-0.2, 0.42, '#e8e0c8'], [0.1, 0.43, '#c84a2a'], [0.22, 0.72, '#f2c230'], [-0.15, 0.72, '#3a8a3a'], [0.0, 1.02, '#e86aa8']].map(([x, y, c], i) => <Cy key={i} r={0.05} h={0.12} p={[x as number, y as number, -0.18]} m={std(c as string, 0.5)} />)}
      <pointLight position={[0, 0.8, 0.2]} intensity={1.6 * door} distance={2.2} decay={1.5} color="#fff2d8" /></group>}
    {doorG(0.06, splitY, door, <mesh position={[-0.02, 0.62, dT + 0.002]} material={mg}><planeGeometry args={[0.5, 1.0]} /></mesh>)}
    {doorG(splitY, H + 0.02, freezer, <Face f={{...face, seed: face.seed ?? 7}} w={0.5} p={[-0.02, (splitY + H) / 2 + 0.01, dT + 0.002]} />)}
    {/* the chrome brand plate */}
    <Bx s={[0.16, 0.025, 0.006]} p={[0, splitY - 0.06, D / 2 + dT + 0.004]} m={chrome} cast={false} />
    {/* pink curlers on the crown */}
    {curlers && [[-0.2, -0.1], [0, -0.05], [0.2, -0.1], [-0.1, 0.12], [0.1, 0.12]].map(([x, z], i) => <Cy key={i} r={0.035} h={0.14} p={[x, H + 0.07, z]} rz={PI / 2} m={std(['#f0a0c0', '#a0c8f0', '#f0a0c0', '#f2e0a0', '#a0c8f0'][i], 0.5)} />)}
    {/* lock: a chain across both doors + a padlock */}
    {lock > 0 && <group position={[0, splitY, D / 2 + dT + 0.03]} scale={[lock, lock, lock]}>
      {Array.from({length: 9}, (_, i) => <mesh key={i} position={[-0.32 + i * 0.08, Math.sin(i / 8 * PI) * -0.06, 0]} rotation={[i % 2 ? PI / 2 : 0, 0, 0]}><torusGeometry args={[0.03, 0.008, 6, 14]} /><meshStandardMaterial color="#9aa0a8" metalness={0.9} roughness={0.3} /></mesh>)}
      <RBox s={[0.1, 0.09, 0.04]} r={0.012} p={[0, -0.14, 0.01]} m={std('#c8a040', 0.3, 0.9)} />
      <mesh position={[0, -0.08, 0.01]}><torusGeometry args={[0.03, 0.008, 6, 16, PI]} /><meshStandardMaterial color="#b8bcc0" metalness={0.9} roughness={0.3} /></mesh></group>}
  </group></group>;
};

// ------------------------------------------------------------------ COUCH (Uncle Rick, 1998)
export type CouchP = {p: V3; ry?: number; t: number; face: FaceP; chew?: number; soda?: boolean; sag?: number};
/** chew: the middle seat cushion lifts like a jaw (it eats car keys) */
export const Couch: React.FC<CouchP> = ({p, ry = 0, t, face, chew = 0, soda = true, sag = 0}) => {
  const fl = useMemo(() => mat('floral', () => new THREE.MeshStandardMaterial({map: ctex('floral', floral, 1.6, 1.6), roughness: 0.95})), []);
  const W = 2.2, D = 0.95;
  return <group position={p} rotation-y={ry}>
    {/* skirt + base */}
    <RBox s={[W, 0.34, D]} r={0.05} p={[0, 0.2, 0]} m={fl} />
    {/* rolled arms */}
    {[-1, 1].map((s) => <group key={s}><RBox s={[0.26, 0.38, D]} r={0.08} p={[s * (W / 2 - 0.13), 0.52, 0]} m={fl} />
      <mesh position={[s * (W / 2 - 0.13), 0.72, 0]} rotation-x={PI / 2} material={fl} castShadow><cylinderGeometry args={[0.15, 0.15, D, 20]} /></mesh></group>)}
    {/* back cushions (the middle one wears the face) */}
    {[-1, 0, 1].map((i) => <RBox key={i} s={[0.56, 0.52, 0.24]} r={0.1} p={[i * 0.57, 0.68 + 0.02 * Math.cos(i), -D / 2 + 0.2]} rx={-0.12} m={fl} />)}
    {/* seat cushions */}
    {[-1, 0, 1].map((i) => <group key={'s' + i} position={[i * 0.57, 0.44, 0.06]} rotation-x={i === 0 ? -chew * 0.5 : 0}>
      <RBox s={[0.56, 0.16 - (i === -1 ? sag * 0.05 : 0), 0.7]} r={0.06} p={[0, 0, 0.02]} m={fl} /></group>)}
    {chew > 0.05 && <mesh position={[0, 0.4, -0.15]}><boxGeometry args={[0.5, 0.12 * chew, 0.5]} /><meshStandardMaterial color="#2a0a0e" roughness={0.8} /></mesh>}
    <Face f={{...face, seed: face.seed ?? 11}} w={0.42} p={[0, 0.7, -D / 2 + 0.33]} rx={-0.12} />
    {/* a soda in the cup holder of the right arm */}
    {soda && <Cy r={0.033} h={0.12} p={[W / 2 - 0.13, 0.93, 0.25]} m={std('#c8202a', 0.3, 0.6)} />}
    {[-1, 1].map((s) => [-1, 1].map((z) => <Cy key={s + ':' + z} r={0.025} r2={0.018} h={0.05} p={[s * (W / 2 - 0.08), 0.025, z * (D / 2 - 0.08)]} m={std('#4a2a1a', 0.5)} />))}
  </group>;
};

// ------------------------------------------------------------------ REMOTE (Mr. Nibbles the hamster)
export type RemoteP = {p: V3; ry?: number; rx?: number; t: number; face: FaceP; wiggle?: number};
export const Remote: React.FC<RemoteP> = ({p, ry = 0, rx = 0, t, face, wiggle = 0}) => {
  const body = std('#1e1e22', 0.45), W = 0.06, L = 0.22, H = 0.024;
  const BC = ['#c83a2a', '#3a9a3a', '#e8c030', '#3a6ad8'];
  return <group position={p} rotation={[rx, ry, 0]}>
    <RBox s={[W, H, L]} r={0.01} p={[0, H / 2, 0]} m={body} />
    {/* buttons: power, colour row, number pad, the big round D-pad */}
    <Cy r={0.006} h={0.004} p={[0.018, H + 0.001, -0.02]} m={std('#c82a2a', 0.4)} seg={12} />
    {BC.map((c, i) => <Bx key={c} s={[0.009, 0.004, 0.006]} p={[-0.018 + i * 0.012, H + 0.001, -0.005]} m={std(c, 0.4)} cast={false} />)}
    {Array.from({length: 12}, (_, i) => <Bx key={i} s={[0.012, 0.004, 0.008]} p={[-0.016 + (i % 3) * 0.016, H + 0.001, 0.012 + Math.floor(i / 3) * 0.012]} m={std('#5a5a62', 0.5)} cast={false} />)}
    <Cy r={0.014} h={0.004} p={[0, H + 0.001, 0.078]} m={std('#4a4a52', 0.4)} seg={20} />
    {/* hamster: round ears at the top end, whiskers, the face on top looking up */}
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.022, H + 0.012, -L / 2 + 0.012]} rotation={[-0.3, 0, s * (0.3 + 0.12 * Math.sin(t * 9) * wiggle)]}><sphereGeometry args={[0.014, 12, 10]} /><meshStandardMaterial color="#d8a070" roughness={0.9} /></mesh>)}
    <group position={[0, H + 0.0025, -0.065]} rotation-x={-PI / 2} rotation-z={PI}>
      <Face f={{...face, teeth: 'buck', seed: face.seed ?? 13, col: '#fbfaf6'}} w={0.05} />
      {[-1, 1].map((s) => [0.15, -0.15].map((a) => <mesh key={s + ':' + a} position={[s * 0.03, -0.004, 0.001]} rotation-z={s * a + (s < 0 ? PI : 0) + Math.sin(t * 11) * 0.06 * wiggle}><planeGeometry args={[0.03, 0.0012]} /><meshStandardMaterial color="#f2f0ea" /></mesh>))}
      <mesh position={[0, -0.002, 0.001]}><circleGeometry args={[0.004, 10]} /><meshStandardMaterial color="#e86a8a" /></mesh>
    </group>
  </group>;
};
