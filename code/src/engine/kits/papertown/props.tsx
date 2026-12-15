// ENGINE kit papertown/props (2026-12-15, 17_papertown): the story's things, all paper.
// Lantern (the Folder's), PaperBird (origami crane: hops, then unfolds into the NOTE), Note, Plane (homework airplanes), TopHat (the mayor's:
// melts into a pancake), Rip (a torn hole in a wall that the Folder mends), Workshop (the Folder's paper workshop: table, shelves of rolls,
// a desk lamp), BeachFence (the fence + sign that keeps everyone away from the water), Sign (painted card signs).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {paperMat, cardGeo, fibre, R, NOTE, HAND, PU, type V3} from './paper';
import {mergeParts, boxG} from './town';

const PI = Math.PI;
const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };

// ------------------------------------------------------------------ the Folder's lantern (held: p = the handle point)
let _lantM: THREE.MeshStandardMaterial | null = null;
export const Lantern: React.FC<{p: V3; on?: number; sway?: number}> = ({p, on = 1, sway = 0}) => {
  const g = useMemo(() => mergeParts([boxG(0.03, 0.12, 0.03, '#2c2e36', 0, -0.06, 0), boxG(0.26, 0.04, 0.26, '#2c2e36', 0, -0.14, 0), boxG(0.3, 0.04, 0.3, '#2c2e36', 0, -0.52, 0),
    boxG(0.03, 0.36, 0.03, '#2c2e36', 0.12, -0.33, 0.12), boxG(0.03, 0.36, 0.03, '#2c2e36', -0.12, -0.33, 0.12), boxG(0.03, 0.36, 0.03, '#2c2e36', 0.12, -0.33, -0.12), boxG(0.03, 0.36, 0.03, '#2c2e36', -0.12, -0.33, -0.12)], 1), []);
  _lantM ??= new THREE.MeshStandardMaterial({color: '#f6e2b8', roughness: 0.8, emissive: '#ffb050', emissiveIntensity: 2});
  _lantM.emissiveIntensity = 0.3 + 2.6 * on;
  return <group position={p} rotation={[0, 0, sway]}><mesh geometry={g} material={paperMat('lanternframe', {vc: true, color: '#ffffff'})} castShadow />
    <mesh position={[0, -0.33, 0]} material={_lantM}><boxGeometry args={[0.22, 0.34, 0.22]} /></mesh>
    {on > 0.05 && <pointLight position={[0, -0.33, 0]} intensity={6 * on} distance={9} decay={1.6} color="#ffb565" />}</group>;
};

// ------------------------------------------------------------------ origami crane (paper bird)
let _crane: THREE.BufferGeometry | null = null;
function craneGeo() {
  if (_crane) return _crane; const pos: number[] = [], add = (...v: number[][]) => { for (const q of v) pos.push(...q); };
  // body diamond (two triangles each side), neck + head, tail, two wings - folded paper facets (metres, ~0.35 m long)
  const B = [[0, 0.06, 0], [0.09, 0, 0], [0, -0.03, 0], [-0.09, 0, 0]];
  add(B[0], B[1], [0, 0.0, 0.05], B[0], [0, 0.0, 0.05], B[3], B[2], [0, 0.0, 0.05], B[1], B[2], B[3], [0, 0.0, 0.05]);
  add(B[0], [0, 0.0, -0.05], B[1], B[0], B[3], [0, 0.0, -0.05], B[2], B[1], [0, 0.0, -0.05], B[2], [0, 0.0, -0.05], B[3]);
  add([0.06, 0.0, 0.01], [0.07, 0.0, -0.01], [0.17, 0.16, 0], [0.17, 0.16, 0], [0.15, 0.17, 0], [0.2, 0.13, 0]);   // neck + head
  add([-0.06, 0.0, 0.01], [-0.07, 0.0, -0.01], [-0.18, 0.15, 0]);                                                      // tail
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return (_crane = g);
}
function wingGeo(side: number) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0.06, 0, 0, -0.06, 0, 0, 0, 0, side * 0.17, 0.06, 0, 0, 0, 0, side * 0.17, -0.06, 0, 0], 3)); g.computeVertexNormals(); return g; }
/** the crane: p = feet point, ry heading, flap 0..1, unf 0..1 = it folds open into the note (it flattens and grows into the sheet) */
export const PaperBird: React.FC<{p: V3; ry: number; flap?: number; unf?: number; t: number}> = ({p, ry, flap = 0, unf = 0, t}) => {
  const W = useMemo(() => [wingGeo(1), wingGeo(-1)], []), m = paperMat('crane', {color: '#f4efe2', side: THREE.DoubleSide, rough: 0.85});
  const u = sm(unf), wa = 0.35 + 0.6 * flap * Math.sin(t * 18);
  return <group position={p} rotation={[0, ry, 0]}>
    <group scale={[1 - 0.9 * u, 1 - 0.9 * u, 1 - 0.9 * u]} position={[0, 0.03 * (1 - u), 0]}>
      <mesh geometry={craneGeo()} material={m} castShadow />
      <mesh geometry={W[0]} material={m} rotation={[wa, 0, 0]} position={[0, 0.02, 0.01]} castShadow /><mesh geometry={W[1]} material={m} rotation={[-wa, 0, 0]} position={[0, 0.02, -0.01]} castShadow /></group>
    {u > 0.01 && <Note p={[0, 0.01, 0]} ry={0} open={u} />}</group>;
};
// ------------------------------------------------------------------ the note (a small sheet that opens in four folds)
let _noteT: THREE.Texture | null = null;
export function noteTex() {
  if (_noteT) return _noteT; const W = 768, H = 1024, [c, g] = cv(W, H), r = R(3);
  g.fillStyle = '#f5efdf'; g.fillRect(0, 0, W, H); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(150,120,80,${r() * 0.03})`; g.beginPath(); g.arc(r() * W, r() * H, 20 + r() * 80, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(120,100,70,0.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();   // fold lines
  g.fillStyle = 'rgba(22,30,86,0.95)'; g.font = `78px ${NOTE}`;
  const L = ['Ivy -', 'Folded paper drowns.', 'Flat paper dries.', '', 'Unfold the town.', '', 'Look under', 'the table.'];
  L.forEach((s, i) => g.fillText(s, 70, 150 + i * 102)); return (_noteT = ctex(c));
}
export const Note: React.FC<{p: V3; ry: number; open?: number; rx?: number; s?: number}> = ({p, ry, open = 1, rx = 0, s = 1}) => {
  const o = sm(open), m = useMemo(() => new THREE.MeshStandardMaterial({map: noteTex(), roughness: 0.85, side: THREE.DoubleSide, bumpMap: fibre().bump, bumpScale: 0.2}), []);
  // four quarters hinged on the centre folds: closed = folded in quarters, open = flat
  const W = 0.36 * s, H = 0.48 * s, q = (sx: number, sz: number) => { const a = (1 - o) * PI * 0.98;
    const geo = new THREE.PlaneGeometry(W / 2, H / 2); const uv = geo.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setXY(i, (sx > 0 ? 0.5 : 0) + uv.getX(i) * 0.5, (sz > 0 ? 0 : 0.5) + uv.getY(i) * 0.5);
    return {geo, a}; };
  const Q = useMemo(() => [q(-1, -1), q(1, -1), q(-1, 1), q(1, 1)], [s]);
  const af = (1 - o) * PI * 0.97, bf = Math.max(0, (1 - o * 1.6)) * PI * 0.97;
  return <group position={p} rotation={[rx, ry, 0]}>
    {/* left half (fixed), right half folds over the vertical fold; each half's bottom quarter folds over the horizontal fold */}
    <group><mesh geometry={Q[0].geo} material={m} position={[-W / 4, 0.002, -H / 4]} rotation={[-PI / 2, 0, 0]} castShadow />
      <group rotation={[bf, 0, 0]}><mesh geometry={Q[2].geo} material={m} position={[-W / 4, 0.002, H / 4]} rotation={[-PI / 2, 0, 0]} castShadow /></group></group>
    <group rotation={[0, 0, af]}><mesh geometry={Q[1].geo} material={m} position={[W / 4, 0.004, -H / 4]} rotation={[-PI / 2, 0, 0]} castShadow />
      <group rotation={[bf, 0, 0]}><mesh geometry={Q[3].geo} material={m} position={[W / 4, 0.004, H / 4]} rotation={[-PI / 2, 0, 0]} castShadow /></group></group></group>;
};

// ------------------------------------------------------------------ homework airplanes
let _hw: THREE.Texture | null = null;
function homeworkTex() { if (_hw) return _hw; const W = 512, H = 512, [c, g] = cv(W, H); g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(90,130,200,0.5)'; g.lineWidth = 2; for (let y = 40; y < H; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = 'rgba(210,80,80,0.6)'; g.beginPath(); g.moveTo(60, 0); g.lineTo(60, H); g.stroke();
  g.fillStyle = 'rgba(40,40,60,0.85)'; g.font = `30px ${NOTE}`; ['7 x 8 = 56', '9 x 6 = 54', 'Homework!', '12 / 4 = 3', 'Spelling: paper', 'crease, fold'].forEach((s, i) => g.fillText(s, 80, 66 + i * 60));
  g.fillStyle = 'rgba(200,40,40,0.8)'; g.font = `60px ${NOTE}`; g.fillText('B+', 380, 120); return (_hw = ctex(c)); }
let _plane: THREE.BufferGeometry | null = null;
function planeGeo() { if (_plane) return _plane;   // a dart: two wings + a keel, nose at +z (0.32 m long)
  const p = [0, 0, 0.16, 0.13, 0.02, -0.16, 0, 0, -0.16, 0, 0, 0.16, 0, 0, -0.16, -0.13, 0.02, -0.16, 0, 0, 0.16, 0, -0.05, -0.16, 0, 0, -0.16];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0.5, 1, 1, 0, 0.5, 0, 0.5, 1, 0.5, 0, 0, 0, 0.5, 1, 0.3, 0, 0.5, 0], 2)); g.computeVertexNormals(); return (_plane = g); }
export type Flight = {from: V3; to: V3; t0: number; dur: number; arc: number; roll: number};
export const Planes: React.FC<{t: number; list: Flight[]}> = ({t, list}) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({map: homeworkTex(), roughness: 0.85, side: THREE.DoubleSide}), []);
  return <>{list.map((F, i) => { const u = (t - F.t0) / F.dur; if (u < 0 || u > 1) return null; const e = u;
    const p: V3 = [F.from[0] + (F.to[0] - F.from[0]) * e, F.from[1] + (F.to[1] - F.from[1]) * e + Math.sin(e * PI) * F.arc, F.from[2] + (F.to[2] - F.from[2]) * e];
    const dy = (F.to[1] - F.from[1]) + Math.cos(e * PI) * PI * F.arc, dx = F.to[0] - F.from[0], dz = F.to[2] - F.from[2], yaw = Math.atan2(dx, dz), pitch = -Math.atan2(dy, Math.hypot(dx, dz));
    return <mesh key={i} geometry={planeGeo()} material={m} position={p} rotation={[pitch, yaw, F.roll * Math.sin(t * 3 + i)]} rotation-order="YXZ" castShadow scale={1.4} />; })}</>;
};

// ------------------------------------------------------------------ the mayor's top hat (melt 0..1 = a sad little pancake)
export const TopHat: React.FC<{p: V3; ry: number; melt?: number; tilt?: number}> = ({p, ry, melt = 0, tilt = 0}) => {
  const k = sm(melt), m = paperMat('hat', {color: '#2a2a30', rough: 0.8}), band = paperMat('hatband', {color: '#8a2a2a'});
  const h = 0.36 * (1 - 0.92 * k), r = 0.16 * (1 + 0.9 * k), br = 0.27 * (1 + 0.7 * k);
  return <group position={p} rotation={[tilt, ry, 0]}>
    <mesh position={[0, 0.012, 0]} material={m} castShadow><cylinderGeometry args={[br, br * (1 + 0.1 * k), 0.022, 32]} /></mesh>
    <mesh position={[0, 0.02 + h / 2, 0]} material={m} castShadow scale={[1 + 0.25 * k * Math.sin(p[0] * 3 + 1), 1, 1 + 0.2 * k]}><cylinderGeometry args={[r * (1 + 0.15 * k), r, h, 32]} /></mesh>
    <mesh position={[0, 0.03 + 0.05 * (1 - k), 0]} material={band}><cylinderGeometry args={[r + 0.004, r + 0.004, 0.05 * (1 - 0.7 * k), 32]} /></mesh></group>;
};

// ------------------------------------------------------------------ a rip (torn hole) in a wall card: heal 0..1 = the Folder's patch closes it
let _rip: THREE.Texture | null = null;
function ripTex() { if (_rip) return _rip; const N = 512, [c, g] = cv(N, N), r = R(19); g.clearRect(0, 0, N, N);
  const pts: [number, number][] = []; for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2, rr = N * (0.18 + r() * 0.16) * (Math.abs(Math.cos(a)) * 0.5 + 0.6); pts.push([N / 2 + Math.cos(a) * rr * 1.25, N / 2 + Math.sin(a) * rr * 0.75]); }
  // torn white fibrous rim, then the dark hole
  g.fillStyle = 'rgba(252,250,244,1)'; g.beginPath(); pts.forEach(([x, y], i) => { const k = 1.14 + r() * 0.08; const X = N / 2 + (x - N / 2) * k, Y = N / 2 + (y - N / 2) * k; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.fill();
  for (let i = 0; i < 200; i++) { const [x, y] = pts[Math.floor(r() * pts.length)], a = r() * PI * 2, L = 4 + r() * 14; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  g.fillStyle = 'rgba(28,24,30,1)'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
  return (_rip = ctex(c)); }
/** on a wall: p = centre (a hair off the wall), ry = the wall's outward yaw, s = size (m), heal 0..1 */
export const Rip: React.FC<{p: V3; ry: number; s?: number; heal?: number; patch?: string}> = ({p, ry, s = 1.2, heal = 0, patch = '#efe6d6'}) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({map: ripTex(), transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false}), []);
  const h = sm(heal), pm = paperMat('patch', {color: patch}); m.opacity = 1;
  const pg = useMemo(() => { const r = R(5), pts: [number, number][] = []; for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; pts.push([Math.cos(a) * (0.62 + r() * 0.06), Math.sin(a) * (0.42 + r() * 0.05)]); } return cardGeo(pts, 0.012, patch, '#fbf8f2'); }, [patch]);
  return <group position={p} rotation={[0, ry, 0]}><mesh material={m} scale={[s, s, 1]}><planeGeometry args={[1, 1]} /></mesh>
    {h > 0.01 && <mesh geometry={pg} material={[pm, pm]} position={[0, 0, 0.012 + 0.4 * (1 - h)]} scale={[s * (0.7 + 0.3 * h), s * (0.7 + 0.3 * h), 1]} rotation={[0, 0, 0.1 * (1 - h)]} castShadow />}</group>;
};

// ------------------------------------------------------------------ painted card signs
const SIGN_T = new Map<string, THREE.Texture>();
export function signTex(lines: string[], bg = '#f4ecd8', fg = '#2a2a3a', w = 1024, h = 512, font = NOTE, red = false) {
  const k = lines.join('|') + bg + fg + w + h + red; if (SIGN_T.has(k)) return SIGN_T.get(k)!; const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = red ? '#b83a32' : fg; g.lineWidth = 14; g.strokeRect(20, 20, w - 40, h - 40); g.fillStyle = red ? '#b83a32' : fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const sz = Math.min(150, (h - 80) / lines.length * 0.85); g.font = `bold ${sz | 0}px ${font}`; lines.forEach((s, i) => g.fillText(s, w / 2, h / 2 + (i - (lines.length - 1) / 2) * sz * 1.05));
  const t = ctex(c); SIGN_T.set(k, t); return t; }
export const Sign: React.FC<{p: V3; ry: number; lines: string[]; w?: number; h?: number; post?: number; red?: boolean}> = ({p, ry, lines, w = 1.4, h = 0.7, post = 1.1, red = false}) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({map: signTex(lines, '#f4ecd8', '#2a2a3a', 1024, Math.round(1024 * h / w), NOTE, red), roughness: 0.85}), [lines.join('|'), w, h, red]);
  const pm = paperMat('signpost', {color: '#7a5a3e'});
  return <group position={p} rotation={[0, ry, 0]}>{post > 0 && <mesh position={[0, post / 2, -0.02]} material={pm} castShadow><boxGeometry args={[0.09, post, 0.06]} /></mesh>}
    <mesh position={[0, post + h / 2, 0.02]} material={[pm, pm, pm, pm, m, pm]} castShadow><boxGeometry args={[w, h, 0.04]} /></mesh></group>;
};
/** the beach fence: white paper pickets along x from x0 to x1 at z, with the sign */
export const BeachFence: React.FC<{z: number; x0: number; x1: number}> = ({z, x0, x1}) => {
  const g = useMemo(() => { const parts = []; for (let x = x0; x <= x1; x += 0.32) parts.push(boxG(0.12, 1.1, 0.04, '#f6f1e4', x, 0.55, 0), boxG(0.085, 0.085, 0.04, '#f6f1e4', x, 1.11, 0, 0, 0, PI / 4));
    parts.push(boxG(x1 - x0, 0.1, 0.04, '#efe8d6', (x0 + x1) / 2, 0.32, -0.04), boxG(x1 - x0, 0.1, 0.04, '#efe8d6', (x0 + x1) / 2, 0.86, -0.04)); return mergeParts(parts, 1); }, [z, x0, x1]);
  return <mesh geometry={g} position={[0, 0, z]} material={paperMat('fence', {vc: true, color: '#ffffff'})} castShadow receiveShadow />;
};

// ------------------------------------------------------------------ the Folder's workshop: a paper room (local frame: floor 0, centre 0, door at +z)
export const WS = {w: 8, d: 6.5, h: 3.4};
let _ws: THREE.BufferGeometry | null = null;
/** rolls of coloured paper on shelves, a big worktable, a desk lamp, scissors, glue pots, string lines with drying sheets */
export const Workshop: React.FC<{lamp?: number}> = ({lamp = 1}) => {
  const g = useMemo(() => { if (_ws) return _ws; const r = R(21), P: ReturnType<typeof boxG>[] = [], {w, d, h} = WS;
    P.push(boxG(w, 0.06, d, '#b8946a', 0, -0.03, 0));                                   // floor (kraft card)
    for (let i = 0; i < 12; i++) P.push(boxG(w / 12 - 0.01, 0.005, d, i % 2 ? '#b08c62' : '#bc9870', -w / 2 + (i + 0.5) * w / 12, 0.002, 0));   // boards
    P.push(boxG(w, h, 0.06, '#e8dcc4', 0, h / 2, -d / 2), boxG(0.06, h, d, '#e2d4b8', -w / 2, h / 2, 0), boxG(0.06, h, d, '#e2d4b8', w / 2, h / 2, 0), boxG(w, 0.06, d, '#d8c8a8', 0, h, 0));
    // shelves on the back wall with paper rolls and stacks
    for (let s = 0; s < 3; s++) { const y = 0.8 + s * 0.8; P.push(boxG(w * 0.8, 0.05, 0.45, '#8a6a4a', 0, y, -d / 2 + 0.25));
      for (let k = 0; k < 14; k++) { const x = -w * 0.38 + k * 0.45 + r() * 0.1, col = ['#c85a4a', '#4a7aa8', '#d8a640', '#5a8a6a', '#e8dcc8', '#a86a8a', '#f4efe4'][Math.floor(r() * 7)];
        if (r() < 0.6) P.push(boxG(0.16, 0.16, 0.42, col, x, y + 0.11, -d / 2 + 0.25)); else P.push(boxG(0.34, 0.03 + r() * 0.12, 0.3, col, x, y + 0.06, -d / 2 + 0.25)); } }
    // the worktable (centre-left), the legs; scissors, glue pots, a cutting mat
    P.push(boxG(2.6, 0.08, 1.3, '#a07a52', -0.6, 0.86, 0.2)); for (const [x, z] of [[-1.8, -0.35], [0.6, -0.35], [-1.8, 0.75], [0.6, 0.75]]) P.push(boxG(0.09, 0.82, 0.09, '#8a6440', x, 0.41, z));
    P.push(boxG(1.0, 0.01, 0.7, '#3a6a5a', -0.9, 0.905, 0.15), boxG(0.12, 0.12, 0.12, '#e8e0d0', 0.2, 0.96, 0.4), boxG(0.12, 0.12, 0.12, '#e8e0d0', 0.36, 0.96, 0.3));
    P.push(boxG(0.3, 0.015, 0.05, '#a83a32', -0.2, 0.91, -0.1, 0, 0.5), boxG(0.3, 0.015, 0.05, '#a83a32', -0.2, 0.92, -0.1, 0, -0.3));
    // string lines with drying sheets
    for (let k = 0; k < 7; k++) P.push(boxG(0.4, 0.5, 0.005, ['#f4efe4', '#e8dcc8', '#f2c7b4', '#c6d6a8'][k % 4], -2.6 + k * 0.8, 2.75, 1.2, 0.05 * Math.sin(k), 0, 0.04 * Math.cos(k)));
    P.push(boxG(w, 0.01, 0.01, '#5a4a3a', 0, 3.02, 1.2));
    // a window on the left wall (rain outside), the door frame (front, open: no front wall)
    P.push(boxG(0.08, 1.3, 1.6, '#3a4658', -w / 2 + 0.04, 1.9, -0.8), boxG(0.1, 0.08, 1.8, '#f4efe4', -w / 2 + 0.06, 2.58, -0.8), boxG(0.1, 0.08, 1.8, '#f4efe4', -w / 2 + 0.06, 1.22, -0.8));
    return (_ws = mergeParts(P, 1)); }, []);
  return <group><mesh geometry={g} material={paperMat('workshop', {vc: true, color: '#ffffff'})} castShadow receiveShadow />
    {/* desk lamp on the table + its light */}
    <mesh position={[0.4, 1.25, -0.2]} material={paperMat('lampshade', {color: '#2f5a4a'})} castShadow rotation={[0.4, 0, 0]}><coneGeometry args={[0.2, 0.26, 24, 1, true]} /></mesh>
    <mesh position={[0.4, 1.06, -0.35]} material={paperMat('lampstem', {color: '#2c2e36'})}><boxGeometry args={[0.03, 0.4, 0.03]} /></mesh>
    <pointLight position={[0.4, 1.1, -0.1]} intensity={9 * lamp} distance={7} decay={1.4} color="#ffcc88" castShadow shadow-bias={-0.002} />
    <pointLight position={[0, 2.8, 1.5]} intensity={2.5 * lamp} distance={9} decay={1.4} color="#ffd6a0" /></group>;
};
