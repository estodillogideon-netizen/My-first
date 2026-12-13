// ENGINE kit glasstown/town (2026-12-13, 16_glasstown): CLEARWATER - a summer seaside town built on a glass floor over the deep sea.
// MAIN STREET runs along x at z = 0: a clear glass road (|z| < 4) with painted lane lines, steel curb rails, frosted glass sidewalk
// tiles to |z| = 6.5, clear glass yards in 3 m panels (steel joints). Two facing rows of two-storey houses (bustown house()) on stone
// plinths, pastel coastal colours, flower planters, potted trees, picket fences, benches, steel lamp posts. Back streets at |z| = 44.
// Special lots: the school (N, x -52: Old Gray stops under it), Okafor's glass shop (N, 39), home (S, 13), Grandma Lu (S, -13).
// The glass itself is one huge plane drawn last among the opaque world (premultiplied: diffuse frost + full specular, the sea shows through).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Bag, wbox} from '../suburb/suburb';
import {meshesOf, GLOW} from '../hollow/town';
import {house, winSlots, lotW, busTownMats, type Lot} from '../bustown/town';
import {cv} from '../suburb/matlib';
import type {Label} from '../sky/sky';
import {patchUW, UW} from './water';
import {useThree} from '@react-three/fiber';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {X, XV} from '../../look/look';

export type V3 = [number, number, number];
const PI = Math.PI;
export const R = (s: number) => { s = Math.abs(s) || 1; return () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647); };
export const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const ctex = (c: HTMLCanvasElement, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ------------------------------------------------------------------ layout
export const GT = {road: 4.0, walk: 6.5, front: 12.5, step: 13, back: 44, backRoad: 4, x0: -150, x1: 150};
export type GLot = Lot & {id: string; kind: 'house' | 'school' | 'shop' | 'cafe'; fence: boolean; planter: boolean; tree: boolean};
const WALLS = ['#f4efe4', '#9cc6e0', '#f3b7a6', '#bfe0c8', '#f2d27a', '#e8e2d4', '#7aa8c8', '#f0c8a0', '#c8d8e8', '#e89a8a', '#a8c8b0', '#fff4e0'];
const DOORS = ['#2a5a8a', '#c84a3a', '#2e6a5a', '#f2c040', '#4a3a6a', '#1f3a4a'];
const ROOFS = ['#3a4a5a', '#8a4a3a', '#4a5a4a', '#5a5a62', '#2e3e52'];
const SPECIAL: Record<string, {id: string; kind: GLot['kind']; w?: number; d?: number; wall?: string}> = {
  'S,13': {id: 'home', kind: 'house', w: 10.2, d: 9.6, wall: '#9cc6e0'}, 'S,-13': {id: 'lu', kind: 'house', w: 9.6, d: 9.2, wall: '#f3b7a6'},
  'N,39': {id: 'shop', kind: 'shop', w: 11, d: 9.6, wall: '#e8e2d4'}, 'N,-52': {id: 'school', kind: 'school', w: 22, d: 12, wall: '#e8c48a'},
  'S,65': {id: 'cafe', kind: 'cafe', w: 11, d: 9.6, wall: '#f4efe4'}};
const SKIP = new Set(['N,-39', 'N,-65']);
let _lots: GLot[] | null = null;
export function gtLots(): GLot[] {
  if (_lots) return _lots; const o: GLot[] = []; let idx = 0;
  const ROWS: [Lot['row'], 'N' | 'S' | 'B', number, 1 | -1, number, number][] = [
    ['mn', 'N', GT.front, -1, GT.front - GT.walk, 0], ['ms', 'S', -GT.front, 1, GT.front - GT.walk, 0],
    ['bn', 'B', GT.back - GT.backRoad - 6, 1, 4.6, 6.5], ['fn', 'B', GT.back + GT.backRoad + 3.5, -1, 2.3, 0],
    ['bs', 'B', -(GT.back - GT.backRoad - 6), -1, 4.6, 6.5], ['fs', 'B', -(GT.back + GT.backRoad + 3.5), 1, 2.3, 0]];
  for (const [row, tag, fz, dir, yard, xo] of ROWS) for (let x = -143 + xo; x <= 143; x += GT.step) {
    const key = `${tag},${x}`; if (SKIP.has(key)) continue; const sp = SPECIAL[key], r = R(idx * 131 + 29); for (let q = 0; q < 5; q++) r();
    const main = tag !== 'B', w = sp?.w ?? 9.0 + r() * 2.0, d = sp?.d ?? 8.8 + r() * 1.2;
    o.push({idx: idx++, id: sp?.id ?? `${tag}${x}`, kind: sp?.kind ?? 'house', row, x, z: fz - dir * d / 2, ry: dir < 0 ? 0 : PI, side: fz > 0 ? 1 : -1, fz, yard, w, d,
      wall: sp?.wall ?? WALLS[Math.floor(r() * WALLS.length)], roof: ROOFS[Math.floor(r() * ROOFS.length)], door: DOORS[Math.floor(r() * DOORS.length)], trim: 'paint:#f8f6f0',
      gableFront: sp ? sp.kind !== 'house' : r() < 0.45, porch: sp ? sp.kind === 'house' : r() < 0.6,
      lit: [r() < 0.3, r() < 0.3, r() < 0.2, r() < 0.2], curtain: [r() < 0.7, r() < 0.7, r() < 0.6, r() < 0.6], planks: false,
      fence: main && r() < 0.55, planter: main && r() < 0.8, tree: main && r() < 0.55});
  }
  return (_lots = o);
}
export const lotById = (id: string) => gtLots().find((L) => L.id === id)!;
export {lotW, winSlots};
export const doorAt = (L: GLot, out = 0): V3 => lotW(L, 0, 0.5, -L.d / 2 - out);
/** a point in the front yard (k = 0 at the house, 1 at the sidewalk), side -1..1 across */
export const yardAt = (L: GLot, k: number, side: number): V3 => lotW(L, side * L.w * 0.35, 0, -L.d / 2 - L.yard * k);
export const LAMPS: V3[] = (() => { const o: V3[] = []; for (let x = -143; x <= 143; x += 26) for (const s of [-1, 1]) o.push([x + (s > 0 ? 6.5 : 19.5), 0, s * (GT.walk - 0.5)]); return o; })();

// ------------------------------------------------------------------ textures
function signTex(txt: string, bg: string, fg: string, w = 1024, h = 256, font = 'bold 120px Georgia, serif') {
  const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(16, 16, w - 32, h - 32);
  g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 6); return ctex(c); }
/** the summer sky (equirect): deep blue overhead, pale at the horizon, soft cumulus, a warm sun glow. glass = 1 adds the sky's own glass panes */
export function skyTex(glass = 0) {
  const W = 2048, H = 1024, [c, g] = cv(W, H), r = R(41), grd = g.createLinearGradient(0, 0, 0, H / 2);
  for (const [k, col] of [[0, '#3f7fc8'], [0.45, '#6aa4dc'], [0.85, '#b8d6ee'], [1, '#e2eef6']] as [number, string][]) grd.addColorStop(k, col);
  g.fillStyle = grd; g.fillRect(0, 0, W, H / 2); const lo = g.createLinearGradient(0, H / 2, 0, H); lo.addColorStop(0, '#d8e8f0'); lo.addColorStop(1, '#4a8aa8'); g.fillStyle = lo; g.fillRect(0, H / 2, W, H / 2);
  // cumulus: clusters of soft puffs with a lit top and a grey belly (painted at 1/4 size, scaled up = soft edges, fast)
  { const [m, mg] = cv(W / 4, H / 4);
    for (let i = 0; i < 46; i++) { const cx = r() * W / 4, cy = H / 4 * (0.2 + r() * 0.26), s = (40 + r() * 90 * (cy / (H / 4 * 0.4))) / 4;
      for (let k = 0; k < 9; k++) { const px = cx + (r() - 0.5) * s * 3, py = cy - r() * s * 0.6, rr = s * (0.4 + r() * 0.6);
        for (const wx of [px, px - W / 4, px + W / 4]) {   // v2: drawn wrapped round, so the sky has no seam where its two ends meet (it showed looking west)
          mg.fillStyle = 'rgba(176,192,212,0.55)'; mg.beginPath(); mg.ellipse(wx, py + rr * 0.25, rr * 1.2, rr * 0.55, 0, 0, 7); mg.fill();
          mg.fillStyle = 'rgba(255,255,255,0.8)'; mg.beginPath(); mg.ellipse(wx, py, rr, rr * 0.62, 0, 0, 7); mg.fill(); } } }
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, W, H); }
  if (glass > 0) { g.strokeStyle = `rgba(220,240,255,${0.16 * glass})`; g.lineWidth = 2; for (let x = 0; x < W; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H / 2); g.stroke(); }
    for (let y = 16; y < H / 2; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }
  const t = ctex(c); t.mapping = THREE.EquirectangularReflectionMapping; return t;
}
let _env: THREE.Texture | null = null; export const SKY_ENV = () => (_env ??= skyTex());

// ------------------------------------------------------------------ materials
let _m: ((k: string) => THREE.Material) | null = null;
export function gtMats() {
  if (_m) return _m;
  const base = busTownMats(), M: Record<string, THREE.Material> = {}, std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...o});
  const X: Record<string, () => THREE.Material> = {
    steel: () => std({color: '#b8c0c8', roughness: 0.32, metalness: 0.85}), steelD: () => std({color: '#5a646e', roughness: 0.4, metalness: 0.7}),
    lineW: () => std({color: '#f2f2ee', roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}),
    lineY: () => std({color: '#f2c030', roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}),
    soil: () => std({color: '#4a3424', roughness: 1}), planter: () => std({color: '#8a6a4a', roughness: 0.85}), pot: () => std({color: '#c8724a', roughness: 0.7}),
    leaf: () => std({color: '#4a8a3a', roughness: 0.8}), leaf2: () => std({color: '#6aa04a', roughness: 0.8}), bark: () => std({color: '#5a4636', roughness: 1}),
    flowerR: () => std({color: '#e84a5a', roughness: 0.6}), flowerY: () => std({color: '#f8d040', roughness: 0.6}), flowerP: () => std({color: '#d87ad8', roughness: 0.6}), flowerW: () => std({color: '#f8f4ee', roughness: 0.6}),
    fence: () => std({color: '#f6f4ee', roughness: 0.7}), bench: () => std({color: '#8a5a3a', roughness: 0.8}),
    lampHead: () => std({color: '#f4f0e0', emissive: '#ffe0a8', emissiveIntensity: 0, roughness: 0.3}),
    rock: () => std({color: '#6a6458', roughness: 1, flatShading: true}), rockG: () => std({color: '#5a7a4a', roughness: 1, flatShading: true}),
    flagR: () => std({color: '#c83a32', roughness: 0.7, side: THREE.DoubleSide}),
  };
  return (_m = (key: string) => (M[key] ??= X[key]?.() ?? base(key)));
}

// ------------------------------------------------------------------ builders
function leafyTree(bag: Bag, x: number, z: number, s: number, seed: number, potted = true) {
  const r = R(seed);
  if (potted) { bag.add('pot', new THREE.CylinderGeometry(0.62 * s, 0.48 * s, 0.8 * s, 16), x, 0.4 * s, z); bag.add('soil', new THREE.CylinderGeometry(0.56 * s, 0.56 * s, 0.05, 16), x, 0.78 * s, z); }
  const th = 2.6 * s, tr = new THREE.CylinderGeometry(0.07 * s, 0.11 * s, th, 7); tr.translate(0, th / 2, 0); bag.add('bark', tr, x, potted ? 0.75 * s : 0, z);
  for (let k = 0; k < 7; k++) { const g = new THREE.IcosahedronGeometry((0.7 + r() * 0.5) * s, 1), p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const f = 1 + (rnd(i * 3 + k + seed) - 0.5) * 0.22; p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.85, p.getZ(i) * f); } g.computeVertexNormals();
    const a = r() * 2 * PI, rr = k === 0 ? 0 : (0.5 + r() * 0.4) * s; bag.add(k % 2 ? 'leaf' : 'leaf2', g, x + Math.cos(a) * rr, (potted ? 0.75 * s : 0) + th + (r() - 0.3) * 0.7 * s, z + Math.sin(a) * rr); }
}
function planterBox(bag: Bag, x: number, z: number, ry: number, len: number, seed: number) {
  const r = R(seed), cs = Math.cos(ry), sn = Math.sin(ry);
  bag.add('planter', wbox(len, 0.55, 0.7, 0.03), x, 0.28, z, ry); bag.add('soil', wbox(len - 0.12, 0.04, 0.58), x, 0.55, z, ry);
  const keys = ['flowerR', 'flowerY', 'flowerP', 'flowerW'];
  for (let i = 0; i < len * 9; i++) { const u = (r() - 0.5) * (len - 0.25), v = (r() - 0.5) * 0.5, h = 0.12 + r() * 0.3;
    const st = new THREE.CylinderGeometry(0.012, 0.012, h, 4); st.translate(0, h / 2, 0); bag.add('leaf', st, x + u * cs + v * sn, 0.56, z - u * sn + v * cs);
    const fl = new THREE.IcosahedronGeometry(0.05 + r() * 0.04, 0); bag.add(i % 3 === 0 ? 'leaf2' : keys[Math.floor(r() * 4)], fl, x + u * cs + v * sn, 0.56 + h, z - u * sn + v * cs); }
}
function picket(bag: Bag, x0: number, x1: number, z: number, gaps: number[]) {
  const ok = (x: number) => !gaps.some((g) => Math.abs(x - g) < 0.8);
  for (let x = x0; x <= x1; x += 0.24) { if (!ok(x)) continue; bag.add('fence', wbox(0.08, 0.85, 0.03), x, 0.43, z); bag.add('fence', new THREE.ConeGeometry(0.06, 0.1, 4), x, 0.9, z, PI / 4); }
  for (const y of [0.3, 0.7]) { let s0 = x0; for (const g of [...gaps.filter((q) => q > x0 && q < x1).sort((p, q) => p - q), x1 + 0.8]) { const s1 = g - 0.8; if (s1 - s0 > 0.2) bag.add('fence', wbox(s1 - s0, 0.06, 0.03), (s0 + s1) / 2, y, z - Math.sign(z) * 0.03); s0 = g + 0.8; } }
}
function lampPost(bag: Bag, [x, , z]: V3) {
  const s = -Math.sign(z);
  bag.add('steelD', new THREE.CylinderGeometry(0.17, 0.2, 0.25, 12), x, 0.12, z); bag.add('steelD', new THREE.CylinderGeometry(0.06, 0.085, 5.2, 10), x, 2.7, z);
  bag.add('steelD', wbox(0.08, 0.08, 1.3), x, 5.2, z + s * 0.62); bag.add('steelD', wbox(0.32, 0.12, 0.6, 0.03), x, 5.15, z + s * 1.2); bag.add('lampHead', wbox(0.26, 0.03, 0.5), x, 5.08, z + s * 1.2);
}
function bench(bag: Bag, x: number, z: number, ry: number) {
  const cs = Math.cos(ry), sn = Math.sin(ry), W = (lx: number, lz: number) => [x + lx * cs + lz * sn, z - lx * sn + lz * cs];
  for (const lx of [-0.75, 0.75]) { const [px, pz] = W(lx, 0); bag.add('steelD', wbox(0.06, 0.45, 0.45), px, 0.23, pz, ry); }
  for (let k = 0; k < 3; k++) { const [px, pz] = W(0, -0.15 + k * 0.15); bag.add('bench', wbox(1.8, 0.04, 0.12), px, 0.47, pz, ry); }
  for (let k = 0; k < 2; k++) { const [px, pz] = W(0, 0.24); bag.add('bench', wbox(1.8, 0.1, 0.04), px, 0.65 + k * 0.16, pz, ry); }
}
function frontSign(labels: Label[], L: GLot, txt: string, bg: string, fg: string, y: number, w: number) {
  const p = lotW(L, 0, y, -L.d / 2 - 0.12); labels.push({tex: signTex(txt, bg, fg), w, h: w / 4, p, ry: L.ry + PI}); }

function build() {
  const bag = new Bag(), labels: Label[] = [], LOTS = gtLots(), LEN = GT.x1 - GT.x0 + 80;
  // steel curb rails + lane paint (main street and back streets)
  for (const zc of [0, GT.back, -GT.back]) { const rw = zc === 0 ? GT.road : GT.backRoad;
    for (const s of [-1, 1]) { bag.add('steel', wbox(LEN, 0.12, 0.16, 0.02), 0, 0.06, zc + s * (rw + 0.08)); bag.add('lineW', wbox(LEN, 0.006, 0.12), 0, 0.003, zc + s * (rw - 0.35)); }
    if (zc === 0) for (const s of [-1, 1]) bag.add('lineY', wbox(LEN, 0.006, 0.1), 0, 0.003, s * 0.1);
    else for (let x = GT.x0 - 40; x < GT.x1 + 40; x += 6) bag.add('lineW', wbox(3, 0.006, 0.1), x, 0.003, zc); }
  // the school crosswalk
  for (let k = -3; k <= 3; k++) bag.add('lineW', wbox(0.5, 0.006, GT.road * 2 - 0.9), -52 + k * 0.95, 0.003, 0);
  // houses + yards
  for (const H of LOTS) { house(bag, H); const hw = H.w / 2, r = R(H.idx * 17 + 3);
    if (H.row !== 'mn' && H.row !== 'ms') continue;
    const zW = H.side * (GT.walk + 0.25);
    if (H.fence) picket(bag, H.x - GT.step / 2 + 0.3, H.x + GT.step / 2 - 0.3, zW, [H.x]);
    if (H.planter && H.kind === 'house') { const a = yardAt(H, 0.45, -1), b = yardAt(H, 0.45, 1); planterBox(bag, a[0], a[2], 0, 2.2, H.idx * 3 + 1); planterBox(bag, b[0], b[2], 0, 2.2, H.idx * 3 + 2); }
    if (H.tree && H.kind === 'house') { const p = lotW(H, (r() < 0.5 ? -1 : 1) * (hw + 1.2), 0, -H.d / 2 - 1.2); leafyTree(bag, p[0], p[2], 1.0 + r() * 0.3, H.idx + 50); }
    if (H.kind === 'school') { frontSign(labels, H, 'CLEARWATER SCHOOL', '#1e4a6a', '#f4f0e0', 3.15, 7.0);
      const fp = lotW(H, hw + 2.2, 0, -H.d / 2 - 2.5); bag.add('steel', new THREE.CylinderGeometry(0.06, 0.08, 9, 8), fp[0], 4.5, fp[2]); bag.add('flagR', new THREE.PlaneGeometry(1.8, 1.1), fp[0] + 0.92, 8.3, fp[2]); }
    if (H.kind === 'shop') frontSign(labels, H, 'OKAFOR GLASS', '#1a3a4a', '#bfe8f4', 3.15, 5.2);
    if (H.kind === 'cafe') frontSign(labels, H, 'CORAL CAFE', '#c8584a', '#fff4e0', 3.15, 4.6);
  }
  for (const p of LAMPS) lampPost(bag, p);
  for (let x = -130; x <= 130; x += 34) for (const s of [-1, 1]) bench(bag, x + s * 8, s * (GT.walk - 0.6), s > 0 ? PI : 0);
  return {bag, labels};
}

/** the static town (merged per material). lamps = street lamp glow 0..1 */
export const GlassTown: React.FC<{lamps?: number; rooms?: number}> = ({lamps = 0, rooms = 0.3}) => {
  const o = useMemo(() => { const {bag, labels} = build(), mats = gtMats(); return {objs: meshesOf(bag, labels, mats), mats}; }, []);
  (o.mats('lampHead') as THREE.MeshStandardMaterial).emissiveIntensity = 2.6 * lamps;
  (o.mats('roomLit') as THREE.MeshStandardMaterial).emissiveIntensity = 0.55 * rooms; (o.mats('curtLit') as THREE.MeshStandardMaterial).emissiveIntensity = 0.35 * rooms;
  return <>{o.objs.map((m, i) => <primitive key={i} object={m} />)}</>;
};

// ------------------------------------------------------------------ the glass floor
// Real glass: a true planar mirror (the town, the people and the sky drawn again from under the glass, Fresnel weighted: faint
// looking down, strong at a low angle), every panel laid a touch out of level (the reflection jumps at each joint) and gently
// wavy (float glass), dust packed along the joints, wipe smudges and scuffs, a green cut edge beside each steel joint, and
// everything seen through it a little green (water.ts uwGlass).
const GV = `varying vec3 vGW; varying vec4 vMir; uniform mat4 mirTex;\n`;
const GVB = `{ vec4 gp = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  gp = instanceMatrix * gp;
#endif
  vGW = (modelMatrix * gp).xyz; vMir = mirTex * vec4(vGW, 1.0); }\n`;
const GF = `varying vec3 vGW; varying vec4 vMir;
uniform float gClear; uniform float gTown; uniform vec4 gHole; uniform sampler2D crTex; uniform vec4 crA; uniform vec4 crB; uniform float crHeal; uniform float crHot; uniform sampler2D mirMap; uniform float mirOn; uniform float mirK;
float gLine(float x, float per, float w) { float d = abs(fract(x / per + 0.5) - 0.5) * per, fw = fwidth(x);
  return (1.0 - smoothstep(w, w + fw, d)) * clamp(w * 3.0 / max(fw, 1e-4), 0.0, 1.0); }
float gGrid(vec2 p, vec2 per, float w) { return max(gLine(p.x, per.x, w), gLine(p.y, per.y, w)); }
float gHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(gHash(i), gHash(i + vec2(1, 0)), f.x), mix(gHash(i + vec2(0, 1)), gHash(i + vec2(1, 1)), f.x), f.y); }
// cracks: crTex a = line, g = when the crack gets there (0..1 of its growth). Zone A (Main Street) grows to crA.w; zone B (Okafor's
// repair) shows only what the torch has not reached yet (g > crHeal) with a hot orange point at the torch.
float gCr; float gHot;
void gCracks(vec2 p) { gCr = 0.0; gHot = 0.0;
  vec2 u = (p - crA.xy) / crA.z + 0.5;
  if (crA.w > 0.0 && u.x > 0.0 && u.y > 0.0 && u.x < 1.0 && u.y < 1.0) { vec4 c = texture2D(crTex, u); gCr = c.a * smoothstep(crA.w, crA.w - 0.01, c.g); }
  u = (p - crB.xy) / crB.z + 0.5;
  if (crB.w > 0.0 && u.x > 0.0 && u.y > 0.0 && u.x < 1.0 && u.y < 1.0) { vec4 c = texture2D(crTex, u); float on = c.a * smoothstep(crB.w, crB.w - 0.01, c.g);
    gCr = max(gCr, on * smoothstep(crHeal - 0.004, crHeal + 0.004, c.g)); gHot = on * exp(-abs(c.g - crHeal) * 90.0) * crHot; }
}
// the panel this point is on: id, position inside it, size
vec2 gId; vec2 gLoc; float gPer;
void gSet(vec2 q, float per) { gId = floor(q / per); gLoc = q - gId * per; gPer = per; }
// zone: x = clear haze, y = frost, z = steel joint
vec3 gZone(vec2 p) {
  if (gTown > 1.5) { gSet(p + vec2(0.6), 1.2); return vec3(0.05, 0.0, gGrid(p + vec2(0.6), vec2(1.2, 1.2), 0.012)); }
  float az = abs(p.y), town = gTown * (1.0 - smoothstep(175.0, 205.0, abs(p.x)));
  float bz = abs(az - 44.0);
  if (town > 0.5 && az < 4.0) { gSet(p + vec2(0.0, 4.0), 4.0); return vec3(0.025, 0.0, gGrid(p + vec2(0.0, 4.0), vec2(4.0, 4.0), 0.022)); }
  if (town > 0.5 && (az < 6.5 || (bz > 4.0 && bz < 5.3))) { float n = gNoise(p * 1.7) * 0.5 + gNoise(p * 6.0) * 0.25;
    gSet(p + vec2(0.0, 6.5), 1.25); return vec3(0.05, 0.3 + 0.12 * n, gGrid(p + vec2(0.0, 6.5), vec2(1.25, 1.25), 0.018)); }
  if (town > 0.5 && bz < 4.0) { gSet(p, 4.0); return vec3(0.025, 0.0, gGrid(p, vec2(4.0, 4.0), 0.022)); }
  if (town > 0.5 && az < 100.0) { gSet(p + vec2(0.5, 0.0), 3.0); return vec3(0.035, 0.0, gGrid(p + vec2(0.5, 0.0), vec2(3.0, 3.0), 0.02)); }
  gSet(p, 8.0); return vec3(0.03, 0.0, gGrid(p, vec2(8.0, 8.0), 0.03) * (1.0 - smoothstep(300.0, 600.0, length(p))));
}
`;
const GO = `
  // a room with its own glass floor (the kitchen) cuts a hole in the town glass: no doubled layer, no stray highlight
  if (gTown < 1.5 && all(greaterThan(vGW.xz, gHole.xy)) && all(lessThan(vGW.xz, gHole.zw))) discard;
  vec3 gz = gZone(vGW.xz);
  float gCos = abs(dot(normalize(normal), normalize(vViewPosition)));
  float gDist = length(vGW - cameraPosition), gNear = 1.0 - smoothstep(25.0, 90.0, gDist);
  // dust packed along the joints + wiped smudges + fine scuffs (walked glass), fading out with distance (no shimmer)
  float gEd = min(min(gLoc.x, gLoc.y), min(gPer - gLoc.x, gPer - gLoc.y));
  float gSm = smoothstep(0.5, 0.9, gNoise(vGW.xz * 0.8 + gId * 5.3)) * (0.5 + 0.5 * gNoise(vGW.xz * vec2(7.0, 1.6) + gId));
  float gSc = smoothstep(0.78, 0.95, gNoise(vGW.xz * vec2(24.0, 2.5) + gId * 9.1)) * gNear;
  float gDust = (exp(-gEd / 0.06) * 0.09 + gSm * 0.035 + gSc * 0.03) * (gTown > 1.5 ? 0.5 : 1.0);
  float gB = clamp((gz.x + gz.y + gDust) * gClear, 0.0, 1.0);
  // the mirror: each panel a touch out of level + slow float-glass waves; frost blurs it away
  vec2 gTilt = vec2(gHash(gId + 1.7), gHash(gId + 8.3)) - 0.5;
  vec2 gWav = vec2(gNoise(vGW.xz * 0.45), gNoise(vGW.zx * 0.45 + 3.1)) - 0.5;
  vec4 gMq = vMir; gMq.xy += (gTilt * ${XV('gtilt', 0.007).toFixed(4)} + gWav * ${XV('gwav', 0.006).toFixed(4)}) * gMq.w;
  vec3 gMir = texture2DProj(mirMap, gMq).rgb;
  float gFr = 0.06 + 0.94 * pow(1.0 - gCos, 5.0);
  float gRw = gFr * mirOn * mirK * (1.0 - 0.8 * clamp(gz.y * 2.5, 0.0, 1.0));
  float gF = mirOn > 0.5 ? gFr : 0.04 + 0.96 * pow(1.0 - gCos, 5.0);
  vec3 gLit = totalDiffuse / max(diffuseColor.rgb, vec3(1e-3));
  // room glass: lamp highlights off (the camera fill light, straight above the lens, made a white blob on the kitchen floor; the mirror shows the room)
  vec3 gSpec = totalSpecular * (gTown > 1.5 ? 0.0 : 1.0);
  float gEdge = (1.0 - smoothstep(0.02, 0.05, gEd)) * gNear * gClear;
  vec4 gOut = vec4(totalDiffuse * gB + gSpec + totalEmissiveRadiance + gMir * gRw * (1.0 - gB) + gEdge * gLit * vec3(0.02, 0.06, 0.045),
                   1.0 - (1.0 - gF) * (1.0 - gB) * (1.0 - gEdge * 0.3));
  vec4 gJoint = vec4(gLit * vec3(0.12, 0.13, 0.14) + gSpec * 0.5 + gMir * 0.08 * mirOn, 1.0);
  gl_FragColor = mix(gOut, gJoint, gz.z * gClear);
  // fractured glass: white hairlines that catch the light (and a little of their own, so they read in the dark), a hot torch point
  gCracks(vGW.xz);
  gl_FragColor = mix(gl_FragColor, vec4(gLit * 0.75 + vec3(0.05, 0.06, 0.07) + gMir * 0.3 * mirOn, 1.0), gCr * 0.85);
  gl_FragColor += vec4(vec3(5.0, 2.0, 0.5) * gHot, gHot);
`;
/** the crack pattern: hairline cracks wandering out from the centre, branching (a = line, g = arrival 0..1 along the growth) */
function crackTex() {
  const N = 2048, [c, g] = cv(N, N), r = R(77); g.clearRect(0, 0, N, N); g.lineCap = 'round'; g.lineJoin = 'round';
  type Tip = {x: number; y: number; a: number; d: number; w: number; life: number};
  const tips: Tip[] = []; for (let k = 0; k < 9; k++) tips.push({x: N / 2, y: N / 2, a: k / 9 * 2 * PI + r() * 0.4, d: 0, w: 2.6, life: 520 + r() * 420});
  const MAXD = 1150, segs: [number, number, number, number, number, number][] = [];
  while (tips.length) { const q = tips.pop()!; let n = 0;
    while (n++ < q.life) { const st = 5 + r() * 4, a = q.a + (r() - 0.5) * 0.5, nx = q.x + Math.cos(a) * st, ny = q.y + Math.sin(a) * st;
      if (nx < 8 || ny < 8 || nx > N - 8 || ny > N - 8) break;
      segs.push([q.x, q.y, nx, ny, q.d + st, q.w]); q.x = nx; q.y = ny; q.d += st; q.a = a * 0.85 + q.a * 0.15;
      if (r() < 0.018 && q.w > 0.9) tips.push({x: q.x, y: q.y, a: q.a + (r() < 0.5 ? 1 : -1) * (0.5 + r() * 0.7), d: q.d, w: q.w * 0.62, life: 60 + r() * 220}); } }
  for (const [x0, y0, x1, y1, d, w] of segs) { const v = Math.min(255, Math.round(d / MAXD * 255)); g.strokeStyle = `rgb(0,${v},0)`; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t; }
let _crack: THREE.Texture | null = null; export const CRACK_TEX = () => (_crack ??= crackTex());
export const GLASS_U = {gClear: {value: 1}, gTown: {value: 1}, mirMap: {value: null as THREE.Texture | null}, mirTex: {value: new THREE.Matrix4()}, mirOn: {value: 0}, mirK: {value: XV('mirk', 1)}, gHole: {value: new THREE.Vector4(1e6, 1e6, 1e6, 1e6)},
  crTex: {value: null as THREE.Texture | null}, crA: {value: new THREE.Vector4(0, 0, 1, 0)}, crB: {value: new THREE.Vector4(0, 0, 1, 0)}, crHeal: {value: 0}, crHot: {value: 0}};
const GLASS_MATS: THREE.Material[] = [];
export function glassMat(opts: {town?: boolean; room?: boolean; color?: string} = {}) {
  const m = new THREE.MeshStandardMaterial({color: opts.color ?? '#e8f4f6', roughness: opts.room ? 0.22 : 0.05, metalness: 0, envMap: SKY_ENV(), envMapIntensity: XV('genv', 0.1), transparent: true, depthWrite: false, side: THREE.DoubleSide});
  m.blending = THREE.CustomBlending; m.blendEquation = THREE.AddEquation; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor;
  m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
  const mode = opts.room ? 2 : opts.town !== false ? 1 : 0;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.gClear = GLASS_U.gClear; sh.uniforms.gTown = {value: mode};
    sh.uniforms.mirMap = GLASS_U.mirMap; sh.uniforms.mirTex = GLASS_U.mirTex; sh.uniforms.mirOn = GLASS_U.mirOn; sh.uniforms.mirK = GLASS_U.mirK; sh.uniforms.gHole = GLASS_U.gHole; GLASS_U.crTex.value ??= CRACK_TEX(); sh.uniforms.crTex = GLASS_U.crTex; sh.uniforms.crA = GLASS_U.crA; sh.uniforms.crB = GLASS_U.crB; sh.uniforms.crHeal = GLASS_U.crHeal; sh.uniforms.crHot = GLASS_U.crHot;
    sh.vertexShader = GV + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n' + GVB);
    sh.fragmentShader = GF + sh.fragmentShader.replace('#include <opaque_fragment>', GO);
  };
  m.customProgramCacheKey = () => 'glass3' + mode;
  GLASS_MATS.push(m);
  return patchUW(m);
}
/** the glass floor of the whole town (and the sea around it): it is also the mirror (drawn first among the see-through things,
 *  so the mirror picture is fresh before the kitchen glass reads it) */
export const GlassFloor: React.FC = () => { if (X('noglass')) return null; return <GlassFloorIn />; };
const GlassFloorIn: React.FC = () => {
  const size = useThree((s) => s.size);
  const o = useMemo(() => {
    const k = XV('mres', 0.5), r = new Reflector(new THREE.PlaneGeometry(2400, 2400, 1, 1), {textureWidth: Math.round(size.width * k), textureHeight: Math.round(size.height * k), clipBias: 0.003, multisample: XV('mms', 0)});
    r.rotation.x = -PI / 2; r.updateMatrixWorld();
    const tm = (r.material as THREE.ShaderMaterial).uniforms.textureMatrix.value as THREE.Matrix4, inv = new THREE.Matrix4(), cw = new THREE.Vector3();
    (r.material as THREE.Material).dispose(); r.material = glassMat();
    const rt = r.getRenderTarget(); GLASS_U.mirMap.value = rt.texture;
    const draw = r.onBeforeRender;
    r.onBeforeRender = function (renderer, scene, camera, ...rest) {
      camera.getWorldPosition(cw); GLASS_U.mirOn.value = cw.y > 0.02 && !X('nomir') ? 1 : 0;
      if (GLASS_U.mirOn.value < 0.5) return;
      UW.uwOff.value = 1; GLASS_MATS.forEach((m) => (m.visible = false));
      try { draw.call(this, renderer, scene, camera, ...rest); } finally { UW.uwOff.value = 0; GLASS_MATS.forEach((m) => (m.visible = true)); }
      GLASS_U.mirTex.value.multiplyMatrices(tm, inv.copy(r.matrixWorld).invert());
    };
    r.renderOrder = -2; r.receiveShadow = true; r.frustumCulled = false; return r; }, [size.width, size.height]);
  return <primitive object={o} />;
};

// ------------------------------------------------------------------ the world around
/** rocky islands far out on the glass sea (they go down into the water too) */
export const Islands: React.FC = () => { const o = useMemo(() => { const g = new THREE.Group(), m = gtMats(), r = R(9);
  for (let k = 0; k < 26; k++) { const a = k / 26 * 2 * PI + r() * 0.15, d = 700 + r() * 300, h = 30 + r() * 70, w = h * (1.4 + r() * 1.2), c = new THREE.IcosahedronGeometry(1, 3), p = c.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), f = 1 + (rnd(i + k * 77) - 0.5) * 0.3; p.setXYZ(i, p.getX(i) * w * f, y > 0 ? y * h * f : y * 90, p.getZ(i) * w * 0.8 * f); } c.computeVertexNormals();
    const q = new THREE.Mesh(c, m('rock')); q.position.set(Math.cos(a) * d, -2, Math.sin(a) * d); q.rotation.y = r() * 6; g.add(q);
    const cap = new THREE.Mesh(c.clone().scale(0.82, 0.5, 0.82), m('rockG')); cap.position.set(q.position.x, -2 + h * 0.62, q.position.z); cap.rotation.y = q.rotation.y; g.add(cap); }
  return g; }, []); return <primitive object={o} />; };
/** sky sphere (follows the camera) + the sun */
export const SummerSky: React.FC<{cam: THREE.Vector3; glass?: number}> = ({cam, glass = 0}) => {
  const m = useMemo(() => { const mm = new THREE.MeshBasicMaterial({map: glass > 0 ? skyTex(glass) : SKY_ENV(), side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false}); mm.userData.noUW = true; return mm; }, [glass]);
  const sm = useMemo(() => new THREE.SpriteMaterial({map: GLOW(), color: '#fff4dc', fog: false, depthWrite: false, toneMapped: false}), []);
  return <group position={[cam.x, cam.y, cam.z]}><mesh material={m} renderOrder={-10}><sphereGeometry args={[1500, 48, 24]} /></mesh><sprite position={[-700, 900, 650]} scale={[420, 420, 1]} material={sm} /></group>;
};
/** soft drifting motes in the sunlight round the camera (never closer than minD) */
function moteTex() { const [c, g] = cv(64, 64), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return ctex(c); }
let _mote: THREE.Texture | null = null; export const MOTE = () => (_mote ??= moteTex());
export const Motes: React.FC<{t: number; cam: THREE.Vector3; n?: number; box?: number; size?: number; op?: number; col?: string; y0?: number; y1?: number; minD?: number; seed?: number}> = ({t, cam, n = 500, box = 22, size = 0.05, op = 0.6, col = '#fff2d8', y0 = 0.15, y1 = 1e9, minD = 1.2, seed = 0}) => {
  const pts = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const o = new THREE.Points(g, new THREE.PointsMaterial({size, map: MOTE(), transparent: true, depthWrite: false, color: col, opacity: op, sizeAttenuation: true, alphaTest: 0.01})); o.frustumCulled = false; o.renderOrder = 2; return o; }, [n, size, op, col]);
  const a = pts.geometry.attributes.position as THREE.BufferAttribute, wrap = (v: number, c: number) => c + ((((v - c) % box) + box * 1.5) % box) - box / 2;
  for (let i = 0; i < n; i++) { const j = i + seed * 1000, ang = t * (0.15 + rnd(j + 9) * 0.2) + j, sw = 0.6;
    let X = wrap(rnd(j) * 500 + 0.25 * t + Math.sin(ang) * sw, cam.x), Z = wrap(rnd(j + 2) * 500 + Math.cos(ang * 0.8) * sw, cam.z), Y = wrap(rnd(j + 1) * 500 + Math.sin(ang * 0.6) * 0.4 + 0.05 * t, cam.y);
    const dx = X - cam.x, dy = Y - cam.y, dz = Z - cam.z, dd = Math.hypot(dx, dy, dz); if (dd < minD) { const q = minD / Math.max(0.01, dd); X = cam.x + dx * q; Y = cam.y + dy * q; Z = cam.z + dz * q; }
    a.setXYZ(i, X, Math.min(y1, Math.max(y0, Y)), Z); }
  a.needsUpdate = true; return <primitive object={pts} />;
};
/** a soft contact shadow on the glass under a person / thing */
export const Blob: React.FC<{p: V3; s?: number; op?: number}> = ({p, s = 0.9, op = 0.45}) =>
  <mesh rotation-x={-PI / 2} position={[p[0], 0.006, p[2]]} scale={[s, s * 0.8, 1]} renderOrder={1}><planeGeometry args={[1, 1]} /><meshBasicMaterial color="#0a1418" map={GLOW()} transparent opacity={op} depthWrite={false} fog={false} /></mesh>;
