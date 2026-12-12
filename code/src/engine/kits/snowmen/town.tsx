// ENGINE kit snowmen/town (2026-12-12, 15_snowmen): HOLLYRIDGE - a realistic snowed-in small town, one long residential street.
// HOLLY LANE runs along x at z = 0 (plowed slush road |z| < 4.5, curbs, shoveled sidewalks to 6.5, snow yards). Two facing rows of
// two-storey houses (bustown house(): real window openings, warm lit rooms behind them) with snow roofs, icicles, Christmas lights
// under the eaves, wreaths on the doors, snow on the sills, white picket fences with snow caps, mailboxes, driveways, parked cars
// under snow, chimney smoke, lamp posts, snowy pines and bare trees, back streets + a pine forest + far mountains behind.
// Leo's house: north row x = 0 (front wall z = +13, faces -z). Mia's house: right across, south row x = 0 (front wall z = -13, faces +z).
// Special lots: the bakery (N, x 52), the twins (N, 26), Mrs. Pike (S, -26), the town hall (S, 78), the school (N, -78).
// Front doors are hinged (<HollyDoors open={(L) => radians}>) and show a warm hall when open. Leo's + Mia's upstairs rooms are deep (3.4 m)
// so the camera can look into them (<KidRoom>).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Bag, wbox, gableRoof} from '../suburb/suburb';
import {meshesOf, GLOW} from '../hollow/town';
import {house, winSlots, lotW, type Lot} from '../bustown/town';
import {snowMats} from '../snowglobe/globe';
import {cv} from '../suburb/matlib';
import type {Label} from '../sky/sky';

export type V3 = [number, number, number];
const PI = Math.PI;
export const R = (s: number) => { s = Math.abs(s) || 1; return () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647); };
const ctex = (c: HTMLCanvasElement, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };

// ------------------------------------------------------------------ layout
export const HL = {road: 4.5, walk: 6.5, front: 13, x0: -150, x1: 150, step: 13, back: 44, backRoad: 4};
/** snow surface heights: road 0.04, sidewalk 0.12, yards 0.055 (snow slab; shoveled paths 0.07 sit just above it) */
export const YARD_Y = 0.055;
export const groundY = (x: number, z: number) => { const a = Math.abs(z); return a < HL.road ? 0.04 : a < HL.walk ? 0.12 : YARD_Y; void x; };
export type HLot = Lot & {id: string; kind: 'house' | 'bakery' | 'hall' | 'school'; fence: boolean; drive: 1 | -1; car: string | null; smoke: boolean};
const WALLS = ['#7a2e2a', '#2f4560', '#d9cfb8', '#5f7464', '#8a8f94', '#c4a45a', '#efe9dc', '#4a5560', '#9a6a4a', '#6e4a5e', '#a8b4b8', '#b0563e', '#3e5a52'];
const DOORS = ['#8a1f1c', '#1f3a2a', '#1c2a44', '#5a3a24', '#2a2a2e', '#6a2a3a'];
const CARS = ['#8a1f1c', '#2a4a6a', '#d8d8d4', '#3a3a3e', '#5a6a5a', '#b8a070'];
const SPECIAL: Record<string, {id: string; kind: HLot['kind']; w?: number; d?: number; wall?: string}> = {
  'N,0': {id: 'leo', kind: 'house', w: 10.2, d: 9.6, wall: '#2f4560'}, 'S,0': {id: 'mia', kind: 'house', w: 10.2, d: 9.6, wall: '#d9cfb8'},
  'N,26': {id: 'twins', kind: 'house', wall: '#5f7464'}, 'S,-26': {id: 'pike', kind: 'house', wall: '#6e4a5e'},
  'N,52': {id: 'bakery', kind: 'bakery', w: 12.5, d: 10, wall: '#b0563e'}, 'S,78': {id: 'hall', kind: 'hall', w: 17, d: 12, wall: '#efe9dc'},
  'N,-78': {id: 'school', kind: 'school', w: 18, d: 11, wall: '#9a6a4a'}};
const SKIP = new Set(['S,91', 'S,65', 'N,-91', 'N,-65']);   // room for the big lots
let _lots: HLot[] | null = null;
export function hollyLots(): HLot[] {
  if (_lots) return _lots; const o: HLot[] = []; let idx = 0;
  const ROWS: [Lot['row'], 'N' | 'S' | 'B', number, 1 | -1, number, number][] = [   // row, tag, front wall z, faces(-1 = -z), yard, x offset
    ['mn', 'N', HL.front, -1, HL.front - HL.walk, 0], ['ms', 'S', -HL.front, 1, HL.front - HL.walk, 0],
    ['bn', 'B', HL.back - HL.backRoad - 6, 1, 5, 6.5], ['fn', 'B', HL.back + HL.backRoad + 4.5, -1, 3.3, 0],
    ['bs', 'B', -(HL.back - HL.backRoad - 6), -1, 5, 6.5], ['fs', 'B', -(HL.back + HL.backRoad + 4.5), 1, 3.3, 0]];
  for (const [row, tag, fz, dir, yard, xo] of ROWS) for (let x = -143 + xo; x <= 143; x += HL.step) {
    const key = `${tag},${x}`; if (SKIP.has(key)) continue; const sp = SPECIAL[key], r = R(idx * 131 + 29); for (let q = 0; q < 5; q++) r();
    const main = tag !== 'B', w = sp?.w ?? 9.2 + r() * 2.0, d = sp?.d ?? 8.8 + r() * 1.2;
    o.push({idx: idx++, id: sp?.id ?? `${tag}${x}`, kind: sp?.kind ?? 'house', row, x, z: fz - dir * d / 2, ry: dir < 0 ? 0 : PI, side: fz > 0 ? 1 : -1, fz, yard, w, d,
      wall: sp?.wall ?? WALLS[Math.floor(r() * WALLS.length)], roof: '#2e3034', door: DOORS[Math.floor(r() * DOORS.length)], trim: 'paint:#f4f0e6',
      gableFront: sp ? sp.kind !== 'house' || sp.id === 'pike' : r() < 0.45, porch: sp ? sp.kind === 'house' : r() < 0.7,
      lit: [r() < 0.7, r() < 0.65, r() < 0.5, r() < 0.5], curtain: [r() < 0.7, r() < 0.7, r() < 0.6, r() < 0.6], planks: false,
      deep: sp?.id === 'leo' || sp?.id === 'mia' ? [1.5, 1.5, 3.4, 3.4] : undefined,
      fence: main ? r() < 0.75 : false, drive: r() < 0.5 ? 1 : -1, car: main && r() < 0.45 ? CARS[Math.floor(r() * CARS.length)] : null, smoke: r() < 0.55});
    const L = o[o.length - 1]; if (L.id === 'leo' || L.id === 'mia') { L.lit = [true, true, false, false]; L.curtain = [true, true, false, false]; L.smoke = true; L.fence = true; L.car = null; }
  }
  return (_lots = o);
}
export const lotById = (id: string) => hollyLots().find((L) => L.id === id)!;
export { lotW, winSlots };
/** a front door: world point on the door line (local z = -d/2), and the step in front of it */
export const doorAt = (L: HLot, out = 0): V3 => lotW(L, 0, L.porch ? 0.5 : 0.5, -L.d / 2 - out);
/** the front-yard spot where the family's snowman stands (local: left or right of the path, `yard` metres out) */
export const snowmanSpot = (L: HLot, k = 0.55, side = 1): V3 => { const p = lotW(L, side * Math.min(3.2, L.w * 0.3), YARD_Y, -L.d / 2 - L.yard * k); return [p[0], YARD_Y, p[2]]; };
/** where a person stands in an upstairs window slot (2 = left, 3 = right, from outside), looking out */
export const windowStand = (L: HLot, slot: number, inset = 0.5): {p: V3; ry: number} => { const s = winSlots(L.w)[slot], floor = slot < 2 ? 0.5 : 3.5;
  return {p: lotW(L, s.lx, floor, -L.d / 2 + 0.14 + inset), ry: L.ry + PI}; };

// ------------------------------------------------------------------ textures
function signTex(txt: string, bg: string, fg: string, w = 1024, h = 256, font = 'bold 140px Georgia, serif') {
  const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(16, 16, w - 32, h - 32);
  g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 6); return ctex(c); }
function wallpaperTex(a: string, b: string) { const [c, g] = cv(256, 256); g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b;
  for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 10, 256); for (let y = 16; y < 256; y += 64) for (let x = 0; x < 256; x += 64) { g.beginPath(); g.arc(x + 21, y, 6, 0, 7); g.fill(); }
  const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.5, 1.8); return t; }
function floorTex() { const [c, g] = cv(512, 512), r = R(5); for (let k = 0; k < 8; k++) { const v = 120 + r() * 40; g.fillStyle = `rgb(${v},${v * 0.66},${v * 0.42})`; g.fillRect(0, k * 64, 512, 64);
  g.fillStyle = 'rgba(40,20,10,0.35)'; g.fillRect(0, k * 64 + 62, 512, 2); g.fillRect(r() * 512, k * 64, 2, 64); }
  const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; }
/** the winter sky: day = soft overcast, dawn = cold pink morning, dusk = deep blue with a last orange glow, night = navy, stars, moon */
function skyTex(mode: SkyMode) {
  const W = 2048, H = 1024, [c, g] = cv(W, H), r = R(41), grd = g.createLinearGradient(0, 0, 0, H / 2);
  const C: Record<SkyMode, [number, string][]> = {
    day: [[0, '#9fb2c8'], [0.55, '#c8d4e0'], [1, '#e4e9ef']], dawn: [[0, '#6f86a8'], [0.5, '#c8a8b8'], [0.85, '#f2c8a8'], [1, '#f6dcc4']],
    dusk: [[0, '#1c2848'], [0.55, '#3c4a78'], [0.85, '#a8708a'], [1, '#e89a6a']], night: [[0, '#05070f'], [0.6, '#0e1630'], [1, '#1e2a4c']]};
  for (const [k, col] of C[mode]) grd.addColorStop(k, col); g.fillStyle = grd; g.fillRect(0, 0, W, H / 2); g.fillStyle = C[mode][C[mode].length - 1][1]; g.fillRect(0, H / 2, W, H / 2);
  if (mode === 'day' || mode === 'dawn') { g.filter = 'blur(26px)'; for (let i = 0; i < 70; i++) { const y = H * (0.05 + r() * 0.38); g.fillStyle = mode === 'day' ? `rgba(240,244,248,${0.18 + r() * 0.25})` : `rgba(250,220,210,${0.15 + r() * 0.2})`;
    g.beginPath(); g.ellipse(r() * W, y, 120 + r() * 260, 26 + r() * 40, 0, 0, 7); g.fill(); } g.filter = 'none'; }
  if (mode === 'night' || mode === 'dusk') { for (let i = 0; i < (mode === 'night' ? 1600 : 300); i++) { const y = r() * H * 0.48, a = (0.25 + r() * 0.75) * (1 - y / (H * 0.5)) * (mode === 'dusk' ? 0.5 : 1);
    g.fillStyle = `rgba(255,255,255,${a})`; const s = r() < 0.04 ? 2.4 : 1.2; g.fillRect(r() * W, y, s, s); } }
  const t = ctex(c); t.mapping = THREE.EquirectangularReflectionMapping; return t;
}
export type SkyMode = 'day' | 'dawn' | 'dusk' | 'night';

// ------------------------------------------------------------------ materials
let _m: ((k: string) => THREE.Material) | null = null;
export function hollyMats() {
  if (_m) return _m;
  const base = snowMats(), M: Record<string, THREE.Material> = {}, std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...o});
  const X: Record<string, () => THREE.Material> = {
    icicle: () => new THREE.MeshPhysicalMaterial({color: '#dfeefa', roughness: 0.08, transmission: 0.6, thickness: 0.2, transparent: true, opacity: 0.85, clearcoat: 1}),
    bulbR: () => std({color: '#ff4a3a', emissive: '#ff3a2a', emissiveIntensity: 2.2, roughness: 0.3}), bulbG: () => std({color: '#4aff6a', emissive: '#2aff4a', emissiveIntensity: 2.0, roughness: 0.3}),
    bulbB: () => std({color: '#4a8aff', emissive: '#3a6aff', emissiveIntensity: 2.4, roughness: 0.3}), bulbY: () => std({color: '#ffd84a', emissive: '#ffc82a', emissiveIntensity: 2.2, roughness: 0.3}),
    bulbW: () => std({color: '#fff4d8', emissive: '#ffe8b8', emissiveIntensity: 2.4, roughness: 0.3}), cord: () => std({color: '#1a2a1a', roughness: 0.6}),
    mailbox: () => std({color: '#2a2e34', roughness: 0.4, metalness: 0.5}), flag: () => std({color: '#c8261e', roughness: 0.5}), post: () => std({color: '#5a4636', roughness: 0.9}),
    drive: () => std({color: '#5a5e64', roughness: 0.55}), hallLit: () => std({color: '#4a3424', emissive: '#ffb468', emissiveIntensity: 1.25, roughness: 0.95}),
    signBake: () => std({color: '#ffffff'}), mtn: () => std({color: '#e8eef6', roughness: 0.95, flatShading: true}), mtnRock: () => std({color: '#6a7486', roughness: 1, flatShading: true}),
    bark: () => std({color: '#3a302a', roughness: 1, flatShading: true}), curb: () => std({color: '#9a9ca0', roughness: 0.8}), smoke: () => std({color: '#d8dce2'}),
  };
  return (_m = (key: string) => (M[key] ??= X[key]?.() ?? base(key)));
}

// ------------------------------------------------------------------ builders
/** yards kept clear of trees (story yards: the camera works there) */
export const NO_TREE = new Set(['leo', 'mia', 'S-13', 'S-39', 'S-52', 'S-65', 'S-78', 'N-13', 'twins', 'pike']);
const mound = (w: number, h: number, d: number, seed: number) => { const g = new THREE.SphereGeometry(0.5, 14, 8, 0, 2 * PI, 0, PI / 2), p = g.attributes.position as THREE.BufferAttribute, r = R(seed);
  const ph = r() * 6; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), k = 1 + 0.14 * Math.sin(x * 9 + ph) * Math.sin(z * 7 + ph); p.setXYZ(i, x * w, y * h * k, z * d); }
  g.computeVertexNormals(); return g; };
/** the plowed snow bank along the road edge (one continuous ridge, x from a to b at z; height and width wander; it dips to nothing at gaps) */
function banks(bag: Bag, a: number, b: number, z: number, gaps: number[], seed: number) {
  const r = R(seed), ph = Array.from({length: 6}, () => r() * 6.283), NX = Math.round((b - a) / 0.35), NV = 10, pos: number[] = [], idx: number[] = [];
  const H = (x: number) => { let h = 0.3 + 0.12 * Math.sin(x * 0.21 + ph[0]) + 0.1 * Math.sin(x * 0.67 + ph[1]) + 0.05 * Math.sin(x * 1.9 + ph[2]);
    for (const g of gaps) h *= Math.min(1, Math.max(0, (Math.abs(x - g) - 1.7) / 1.2)); return Math.max(0, h); };
  const Wd = (x: number) => 1.05 + 0.25 * Math.sin(x * 0.13 + ph[3]) + 0.12 * Math.sin(x * 0.9 + ph[4]);
  for (let i = 0; i <= NX; i++) { const x = a + (b - a) * i / NX, h = H(x), w = Wd(x); for (let j = 0; j <= NV; j++) { const v = j / NV * 2 - 1, k = Math.pow(Math.max(0, 1 - v * v), 0.65);
    pos.push(x, 0.03 + h * k * (1 + 0.06 * Math.sin(x * 5.3 + j * 1.7 + ph[5])), z + v * w); } }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NV; j++) { const q = i * (NV + 1) + j; idx.push(q, q + 1, q + NV + 1, q + 1, q + NV + 2, q + NV + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(pos.flatMap((_, k) => k % 3 === 0 ? [pos[k] * 0.25, pos[k + 2] * 0.25] : []), 2)); g.setIndex(idx); g.computeVertexNormals();
  // make sure the faces point up (winding)
  const nn = g.attributes.normal as THREE.BufferAttribute; let up = 0; for (let i = 0; i < nn.count; i++) up += nn.getY(i); if (up < 0) { g.setIndex(idx.map((_, k) => idx[k - (k % 3) + [0, 2, 1][k % 3]])); g.computeVertexNormals(); }
  bag.add('snow', g, 0, 0, 0);
}
/** white picket fence along x at z with snow caps, gaps at xs */
function picket(bag: Bag, x0: number, x1: number, z: number, gaps: number[]) {
  const ok = (x: number) => !gaps.some((g) => Math.abs(x - g) < 0.8);
  for (let x = x0; x <= x1; x += 0.24) { if (!ok(x)) continue; bag.add('fence', wbox(0.08, 0.9, 0.03), x, 0.55, z); bag.add('snow', wbox(0.1, 0.05, 0.06, 0.02), x, 1.02, z); }
  for (const y of [0.36, 0.78]) { let s0 = x0; for (const g of [...gaps.filter((q) => q > x0 && q < x1).sort((p, q) => p - q), x1 + 0.8]) { const s1 = g - 0.8; if (s1 - s0 > 0.2) bag.add('fence', wbox(s1 - s0, 0.07, 0.03), (s0 + s1) / 2, y, z - Math.sign(z) * 0.03); s0 = g + 0.8; } }
}
/** icicles hanging from an eave line (world a -> b) */
function icicles(bag: Bag, a: V3, b: V3, seed: number) {
  const r = R(seed), L = Math.hypot(b[0] - a[0], b[2] - a[2]); for (let s = 0.1; s < L; s += 0.16 + r() * 0.22) { const u = s / L, len = 0.12 + r() * r() * 0.7;
    const c = new THREE.ConeGeometry(0.025 + r() * 0.02, len, 5); c.rotateX(PI); bag.add('icicle', c, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - len / 2, a[2] + (b[2] - a[2]) * u); }
}
/** a string of Christmas bulbs along a line, sagging between hooks */
function bulbs(bag: Bag, a: V3, b: V3, seed: number, warm = false) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(2, Math.round(L / 0.34)), keys = warm ? ['bulbW'] : ['bulbR', 'bulbG', 'bulbB', 'bulbY'];
  for (let i = 0; i <= n; i++) { const u = i / n, sag = 0.12 * Math.abs(Math.sin(u * PI * Math.max(1, Math.round(L / 1.2)))); const g = new THREE.SphereGeometry(0.045, 8, 6); g.scale(1, 1.4, 1);
    bag.add(keys[(i + seed) % keys.length], g, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag - 0.05, a[2] + (b[2] - a[2]) * u); }
}
function mailbox(bag: Bag, x: number, z: number, ry: number) {
  bag.add('post', wbox(0.1, 1.05, 0.1), x, 0.55, z); bag.add('mailbox', wbox(0.5, 0.26, 0.24, 0.08), x, 1.15, z, ry); bag.add('snow', wbox(0.52, 0.08, 0.26, 0.04), x, 1.31, z, ry);
  bag.add('flag', wbox(0.03, 0.2, 0.05), x + Math.cos(ry) * 0.2, 1.3, z - Math.sin(ry) * 0.2, ry);
}
/** a bare winter tree (forking branches) with snow on the upper sides of the thick branches */
function bareTree(bag: Bag, x: number, z: number, s: number, seed: number) {
  const r = R(seed * 7 + 3), branch = (p: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, lvl: number) => {
    const g = new THREE.CylinderGeometry(rad * 0.62, rad, len, 6); g.translate(0, len / 2, 0); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    g.applyQuaternion(q); bag.add('bark', g, p.x, p.y, p.z);
    if (lvl >= 1 && lvl <= 2 && rad > 0.03) { const sg = new THREE.CylinderGeometry(rad * 0.5, rad * 0.75, len * 0.8, 5); sg.translate(0, len * 0.45, 0); sg.applyQuaternion(q); bag.add('snow', sg, p.x, p.y + rad * 0.55, p.z); }
    const end = p.clone().addScaledVector(dir.clone().normalize(), len); if (lvl >= 3) return; const n = lvl === 0 ? 4 : 3;
    for (let k = 0; k < n; k++) { const a = r() * 2 * PI, tilt = 0.45 + r() * 0.6, nd = new THREE.Vector3(Math.cos(a) * Math.sin(tilt), Math.cos(tilt), Math.sin(a) * Math.sin(tilt)).lerp(dir.clone().normalize(), 0.35);
      branch(end.clone().addScaledVector(dir.clone().normalize(), -len * (0.1 + r() * 0.3)), nd, len * (0.55 + r() * 0.2), rad * 0.55, lvl + 1); } };
  branch(new THREE.Vector3(x, 0.1, z), new THREE.Vector3((r() - 0.5) * 0.15, 1, (r() - 0.5) * 0.15), 3.4 * s, 0.2 * s, 0);
}
/** Victorian lamp post: iron post, arm, a glass lantern (glows) */
export const LAMPS: V3[] = (() => { const o: V3[] = []; for (let x = -136; x <= 140; x += 22) o.push([x + 11, 0, (Math.round(x / 22) % 2 ? 1 : -1) * (HL.walk - 0.45)]); return o; })();
function lamp(bag: Bag, [x, , z]: V3) {
  bag.add('iron', new THREE.CylinderGeometry(0.07, 0.1, 3.6, 10), x, 1.9, z); bag.add('iron', new THREE.CylinderGeometry(0.16, 0.2, 0.3, 10), x, 0.25, z);
  bag.add('iron', new THREE.CylinderGeometry(0.2, 0.06, 0.18, 8), x, 3.75, z); bag.add('lampGlass', new THREE.CylinderGeometry(0.16, 0.12, 0.42, 8), x, 4.05, z);
  bag.add('iron', new THREE.ConeGeometry(0.28, 0.26, 8), x, 4.38, z); bag.add('snow', new THREE.ConeGeometry(0.24, 0.12, 8), x, 4.5, z);
  for (const a of [0, PI / 2, PI, 1.5 * PI]) bag.add('iron', wbox(0.025, 0.44, 0.025), x + Math.cos(a) * 0.15, 4.05, z + Math.sin(a) * 0.15);
}
/** one shop / hall front sign as a label */
function frontSign(labels: Label[], L: HLot, txt: string, bg: string, fg: string, y: number, w: number) {
  const p = lotW(L, 0, y, -L.d / 2 - 0.12); labels.push({tex: signTex(txt, bg, fg), w, h: w / 4, p, ry: L.ry + PI}); }
function build() {
  const bag = new Bag(), labels: Label[] = [], L = hollyLots();
  // the road (slush), curbs, sidewalks, the back streets
  bag.add('slushX', wbox(HL.x1 - HL.x0 + 60, 0.04, HL.road * 2), 0, 0.02, 0);
  for (const s of [-1, 1]) { bag.add('curb', wbox(HL.x1 - HL.x0 + 60, 0.16, 0.2), 0, 0.07, s * (HL.road + 0.1)); bag.add('walk', wbox(HL.x1 - HL.x0 + 60, 0.1, HL.walk - HL.road - 0.2), 0, 0.07, s * (HL.road + 0.2 + (HL.walk - HL.road - 0.2) / 2));
    bag.add('slushX', wbox(HL.x1 - HL.x0 + 60, 0.04, HL.backRoad * 2), 0, 0.02, s * HL.back);
    for (const e of [-1, 1]) bag.add('walk', wbox(HL.x1 - HL.x0 + 60, 0.1, 1.2), 0, 0.07, s * HL.back + e * (HL.backRoad + 0.6));
    // the yard snow (a slab: top at YARD_Y) between the sidewalk and the back street, and beyond the back street
    const a0 = HL.walk, a1 = HL.back - HL.backRoad - 1.2, b0 = HL.back + HL.backRoad + 1.2; bag.add('snow', wbox(HL.x1 - HL.x0 + 60, YARD_Y, a1 - a0), 0, YARD_Y / 2, s * (a0 + a1) / 2);
    bag.add('snow', wbox(HL.x1 - HL.x0 + 60, YARD_Y, 140), 0, YARD_Y / 2, s * (b0 + 70)); }
  // houses + the per-house dressing
  for (const H of L) { house(bag, H); const hw = H.w / 2, hd = H.d / 2, top = 6.5, r = R(H.idx * 17 + 3), cs = Math.cos(H.ry), sn = Math.sin(H.ry);
    const W = (lx: number, y: number, lz: number) => lotW(H, lx, y, lz), put = (k: string, g: THREE.BufferGeometry, lx: number, y: number, lz: number, ry = 0) => { const p = W(lx, y, lz); bag.add(k, g, p[0], p[1], p[2], H.ry + ry); };
    void cs; void sn;
    // snow on the window sills, on the porch steps
    winSlots(H.w).forEach((s) => put('snow', wbox(s.ww + 0.26, 0.07, 0.2, 0.03), s.lx, s.y0 + 0.01, -hd - 0.07));
    // eaves: icicles + lights (front eave for side-gabled roofs; the two front rakes for front gables)
    if (!H.gableFront) { icicles(bag, W(-hw - 0.45, top - 0.02, -hd - 0.5), W(hw + 0.45, top - 0.02, -hd - 0.5), H.idx + 5); if (H.row === 'mn' || H.row === 'ms' || r() < 0.4) bulbs(bag, W(-hw - 0.3, top - 0.05, -hd - 0.45), W(hw + 0.3, top - 0.05, -hd - 0.45), H.idx, r() < 0.3); }
    else { if (H.row === 'mn' || H.row === 'ms' || r() < 0.4) { bulbs(bag, W(-hw - 0.4, top, -hd - 0.08), W(0, top + 3.3, -hd - 0.08), H.idx, r() < 0.3); bulbs(bag, W(0, top + 3.3, -hd - 0.08), W(hw + 0.4, top, -hd - 0.08), H.idx + 1, r() < 0.3); }
      icicles(bag, W(-hw - 0.45, top - 0.02, -hd + 0.3), W(-hw - 0.45, top - 0.02, hd - 0.3), H.idx + 9); }
    if (H.porch) { const pw = Math.min(5.4, H.w * 0.5); icicles(bag, W(-pw / 2, 2.9, -hd - 2.4), W(pw / 2, 2.9, -hd - 2.4), H.idx + 13); }
    if (H.row !== 'mn' && H.row !== 'ms') continue;
    // yard: shoveled path is drawn by house(); driveway, fence, mailbox, a tree, a parked car
    const dx = H.drive * (hw + 1.6), roadZ = H.side * HL.walk, fzz = H.fz;
    { const len = Math.abs(fzz - roadZ) + 1.2, mz = (fzz + roadZ) / 2; bag.add('drive', wbox(3.0, 0.05, len), H.x + dx, 0.05, mz); bag.add('drive', wbox(3.0, 0.05, HL.walk - HL.road), H.x + dx, 0.125, H.side * (HL.road + (HL.walk - HL.road) / 2)); }
    if (H.fence && (!NO_TREE.has(H.id) || H.id === 'mia')) picket(bag, H.x - HL.step / 2 + 0.25, H.x + HL.step / 2 - 0.25, H.side * (HL.walk + 0.25), [H.x, H.x + dx, H.x + dx + 0.9, H.x + dx - 0.9]);
    mailbox(bag, H.x + dx + H.drive * -1.9, H.side * (HL.walk - 0.35), H.ry + PI / 2);
    if (r() < 0.55 && !NO_TREE.has(H.id) && Math.abs(H.x - H.drive * (hw + 1.3)) > 9) bareTree(bag, H.x - H.drive * (hw + 1.3), H.side * (HL.walk + 1.6 + r() * 1.5), 1.1 + r() * 0.5, H.idx + 200);
    if (H.kind === 'bakery') { frontSign(labels, H, 'BAKERY', '#7a2a1c', '#f4e4c4', 3.15, 3.6); }
    if (H.kind === 'hall') { frontSign(labels, H, 'TOWN HALL', '#1e2a3a', '#e8d8a8', 3.15, 4.4); }
    if (H.kind === 'school') { frontSign(labels, H, 'HOLLYRIDGE SCHOOL', '#2a3a2a', '#f0f0e0', 3.15, 6.0); }
  }
  for (const s of [-1, 1] as const) banks(bag, HL.x0 - 20, HL.x1 + 20, s * (HL.road - 0.35), L.filter((H) => H.side === s && (H.row === 'mn' || H.row === 'ms')).map((H) => H.x + H.drive * (H.w / 2 + 1.6)), 11 + s);
  for (const p of LAMPS) lamp(bag, p);
  return {bag, labels};
}

/** the static town (merged per material). lit = warm window brightness, lamps = street lamps 0..1 */
export const Hollyridge: React.FC<{lit?: number; lamps?: number; bulbs?: number}> = ({lit = 1, lamps = 1, bulbs = 1}) => {
  const o = useMemo(() => { const {bag, labels} = build(), mats = hollyMats(); return {objs: meshesOf(bag, labels, mats), mats}; }, []);
  (o.mats('roomLit') as THREE.MeshStandardMaterial).emissiveIntensity = 0.9 * lit; (o.mats('curtLit') as THREE.MeshStandardMaterial).emissiveIntensity = 0.5 * lit;
  (o.mats('lampGlass') as THREE.MeshStandardMaterial).emissiveIntensity = 3.4 * lamps;
  for (const k of ['bulbR', 'bulbG', 'bulbB', 'bulbY', 'bulbW']) (o.mats(k) as THREE.MeshStandardMaterial).emissiveIntensity = 2.2 * bulbs;
  return <>{o.objs.map((m, i) => <primitive key={i} object={m} />)}</>;
};
/** the snow ground (big, under everything) */
export const SnowGround: React.FC = () => { const m = useMemo(() => hollyMats()('snow'), []); return <mesh position={[0, 0.01, 0]} rotation-x={-PI / 2} material={m} receiveShadow><planeGeometry args={[900, 900]} /></mesh>; };
/** the hinged front doors of Holly Lane (+ a wreath) with a warm hall behind; open(L) = radians (inward) */
export const HollyDoors: React.FC<{open?: (L: HLot) => number; hall?: (L: HLot) => number}> = ({open = () => 0, hall = () => 0}) => {
  const o = useMemo(() => { const L = hollyLots().filter((q) => q.row === 'mn' || q.row === 'ms'), m = hollyMats();
    const doors = L.map((q) => { const g = new THREE.Group(), d = new THREE.Mesh(new THREE.BoxGeometry(1.08, 2.23, 0.06), new THREE.MeshStandardMaterial({color: q.door, roughness: 0.55})); d.position.set(0.54, 1.115, 0); d.castShadow = true; g.add(d);
      const wr = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 18), m('wreath')); wr.position.set(0.54, 1.55, -0.06); g.add(wr);
      const bw = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), m('bow')); bw.position.set(0.54, 1.36, -0.1); g.add(bw);
      const kn = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), m('brass')); kn.position.set(0.95, 1.05, -0.05); g.add(kn); return g; });
    const halls = L.map(() => new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.35), m('hallLit')));
    return {L, doors, halls}; }, []);
  return <>{o.L.map((L, i) => { const p = lotW(L, -0.54, 0.5, -L.d / 2 + 0.06), h = lotW(L, 0, 0.5 + 1.17, -L.d / 2 + 1.45), a = open(L), k = hall(L);
    return <group key={i}><primitive object={o.doors[i]} position={p} rotation={[0, L.ry - a, 0]} />{(a > 0.02 || k > 0) && <primitive object={o.halls[i]} position={h} rotation={[0, L.ry + PI, 0]} />}</group>; })}</>;
};
/** parked cars in the driveways, under a snow blanket */
export const SnowCars: React.FC = () => { const o = useMemo(() => { const g = new THREE.Group(), m = hollyMats();
  for (const L of hollyLots()) { if (!L.car) continue; const x = L.x + L.drive * (L.w / 2 + 1.6), z = L.side * (L.fz - L.side * 2.4) * 1, car = new THREE.Group();
    const body = new THREE.MeshStandardMaterial({color: L.car, roughness: 0.35, metalness: 0.2}), glass = new THREE.MeshStandardMaterial({color: '#1a2430', roughness: 0.1, metalness: 0.3});
    const add = (geo: THREE.BufferGeometry, mm: THREE.Material, px: number, py: number, pz: number) => { const q = new THREE.Mesh(geo, mm); q.position.set(px, py, pz); q.castShadow = true; q.receiveShadow = true; car.add(q); };
    add(wbox(1.9, 0.85, 4.3, 0.22), body, 0, 0.72, 0); add(wbox(1.75, 0.7, 2.3, 0.2), body, 0, 1.45, 0.15); add(wbox(1.78, 0.5, 2.0), glass, 0, 1.45, 0.15);
    add(wbox(1.7, 0.16, 2.2, 0.08), m('snow'), 0, 1.86, 0.15); add(wbox(1.8, 0.12, 1.2, 0.06), m('snow'), 0, 1.2, -1.5); add(wbox(1.8, 0.1, 0.9, 0.05), m('snow'), 0, 1.2, 1.7);
    for (const sx of [-0.85, 0.85]) for (const sz of [-1.35, 1.35]) { const w = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 16); w.rotateZ(PI / 2); add(w, new THREE.MeshStandardMaterial({color: '#151517', roughness: 0.8}), sx, 0.4, sz); }
    car.position.set(x, 0.075, z); car.rotation.y = L.side > 0 ? 0 : PI; g.add(car); }
  return g; }, []); return <primitive object={o} />; };
/** snowy pines: a forest band behind the back streets + a few in the yards; far mountains */
function pineGeo(seed: number) {
  const parts: THREE.BufferGeometry[] = [], r = R(seed), trunk = new THREE.CylinderGeometry(0.014, 0.03, 0.3, 6); trunk.translate(0, 0.15, 0); parts.push(trunk);
  for (let k = 0; k < 6; k++) { const u = k / 6, rad = 0.3 - 0.22 * u, hh = 0.3 - 0.09 * u, y = 0.12 + u * 0.78, c = new THREE.ConeGeometry(rad, hh, 10, 2, true), p = c.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) if (p.getY(i) < -hh / 2 + 1e-4) { const a = Math.atan2(p.getZ(i), p.getX(i)), rr = 1 + 0.12 * Math.sin(a * 7 + k * 2 + r()); p.setX(i, p.getX(i) * rr); p.setZ(i, p.getZ(i) * rr); p.setY(i, p.getY(i) - 0.03); }
    c.rotateY(r() * 6); c.translate(0, y + hh / 2, 0); parts.push(c); }
  const g = mergeGeometries(parts.map((q) => { const n = q.index ? q.toNonIndexed() : q; for (const a of Object.keys(n.attributes)) if (!['position', 'normal'].includes(a)) n.deleteAttribute(a); return n; }), false)!;
  g.computeVertexNormals(); const p = g.attributes.position as THREE.BufferAttribute, nn = g.attributes.normal as THREE.BufferAttribute, col = new Float32Array(p.count * 3);
  const G = new THREE.Color('#1a2e22'), G2 = new THREE.Color('#28402e'), S = new THREE.Color('#eef2f8'), T = new THREE.Color('#3a2a1e');
  for (let i = 0; i < p.count; i++) { const rr = Math.hypot(p.getX(i), p.getZ(i)), y = p.getY(i), up = nn.getY(i);
    let c = rr < 0.032 && y < 0.3 ? T : G.clone().lerp(G2, Math.min(1, rr / 0.3)); if (up > 0.55 && Math.sin(i * 12.9898) * 0.5 + 0.5 < 0.82) c = S; col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
}
export const PINES: {x: number; z: number; h: number}[] = (() => { const o: {x: number; z: number; h: number}[] = [], r = R(77);
  for (const s of [-1, 1]) for (let x = -230; x < 230; x += 2.4 + r() * 2.6) for (let k = 0; k < 3; k++) o.push({x: x + r() * 2, z: s * (HL.back + HL.backRoad + 18 + k * 7 + r() * 6), h: 11 + r() * 9});
  for (const L of hollyLots()) if ((L.row === 'mn' || L.row === 'ms') && !NO_TREE.has(L.id) && R(L.idx * 3 + 1)() < 0.35) { const px = L.x + (L.drive > 0 ? -1 : 1) * (L.w / 2 + 2.0); if (Math.abs(px) > 8.5) o.push({x: px, z: L.side * (L.fz - L.side * 1.5), h: 7 + R(L.idx)() * 4}); }
  return o; })();
export const Pines: React.FC = () => { const o = useMemo(() => { const g = pineGeo(3), im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.9, flatShading: true}), PINES.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion();
  PINES.forEach((p, i) => { Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd(i) * 6); M.compose(new THREE.Vector3(p.x, 0.1, p.z), Q, new THREE.Vector3(p.h * 0.75, p.h, p.h * 0.75)); im.setMatrixAt(i, M); });
  im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; return im; }, []); return <primitive object={o} />; };
export const Mountains: React.FC = () => { const o = useMemo(() => { const g = new THREE.Group(), m = hollyMats(), r = R(9);
  for (let k = 0; k < 30; k++) { const a = k / 30 * 2 * PI + r() * 0.2, d = 640 + r() * 200, h = 45 + r() * 75, c = new THREE.ConeGeometry(h * (1.1 + r() * 0.6), h, 7, 3), p = c.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < h / 2 - 1) { p.setX(i, p.getX(i) * (1 + (r() - 0.5) * 0.25)); p.setZ(i, p.getZ(i) * (1 + (r() - 0.5) * 0.25)); } } c.computeVertexNormals();
    const q = new THREE.Mesh(c, r() < 0.5 ? m('mtn') : m('mtnRock')); q.position.set(Math.cos(a) * d, h / 2 - 8, Math.sin(a) * d); g.add(q);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(h * 0.5, h * 0.42, 7), m('mtn')); cap.position.set(q.position.x, h - 8 - h * 0.2, q.position.z); g.add(cap); }
  return g; }, []); return <primitive object={o} />; };
/** sky sphere (follows the camera) */
export const WinterSky: React.FC<{mode: SkyMode; cam: THREE.Vector3; moon?: boolean}> = ({mode, cam, moon = mode === 'night'}) => {
  const o = useMemo(() => { const m = new THREE.MeshBasicMaterial({map: skyTex(mode), side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false}); return m; }, [mode]);
  const mm = useMemo(() => new THREE.SpriteMaterial({map: GLOW(), color: '#eef2ff', fog: false, depthWrite: false, toneMapped: false}), []);
  return <group position={[cam.x, cam.y, cam.z]}><mesh material={o} renderOrder={-10}><sphereGeometry args={[1500, 48, 24]} /></mesh>
    {moon && <><mesh position={[-420, 520, -900]}><sphereGeometry args={[34, 24, 16]} /><meshBasicMaterial color="#f4f2e8" fog={false} toneMapped={false} /></mesh><sprite position={[-420, 520, -898]} scale={[260, 260, 1]} material={mm} /></>}</group>;
};
/** smoke from the chimneys (billboard puffs rising and fading). Chimney: bustown house() puts it at local (w*0.275, top + 3.45, d*0.2) */
function puffTex() { const [c, g] = cv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0.75)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return ctex(c); }
export const ChimneySmoke: React.FC<{t: number; cam: THREE.Vector3; col?: string; op?: number}> = ({t, cam, col = '#d8dde4', op = 0.5}) => {
  const o = useMemo(() => { const src = hollyLots().filter((L) => L.smoke).map((L) => lotW(L, L.w * 0.275, 6.5 + 3.6, L.d * 0.2)), N = 9, im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: puffTex(), color: col, transparent: true, opacity: op, depthWrite: false}), src.length * N);
    im.frustumCulled = false; im.renderOrder = 3; return {im, src, N}; }, [col, op]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  o.src.forEach((p, i) => { for (let k = 0; k < o.N; k++) { const u = ((t * 0.18 + k / o.N + rnd(i) ) % 1), s = 0.5 + u * 3.2;
    V.set(p[0] + u * 3.5 + Math.sin(t + k) * 0.3 * u, p[1] + u * 7, p[2] + Math.cos(t * 0.7 + k) * 0.4 * u); Q.setFromAxisAngle(Y, Math.atan2(cam.x - V.x, cam.z - V.z));
    const fade = Math.sin(u * PI) * Math.min(1, Math.hypot(cam.x - V.x, cam.y - V.y, cam.z - V.z) / 6); S.set(s * fade + 1e-4, s * fade + 1e-4, 1); M.compose(V, Q, S); o.im.setMatrixAt(i * o.N + k, M); } });
  o.im.instanceMatrix.needsUpdate = true; return <primitive object={o.im} />;
};
/** falling snow round the camera (flakes never closer than minD to the lens) */
function flakeTex() { const [c, g] = cv(64, 64), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return ctex(c); }
export const Snowfall: React.FC<{t: number; cam: THREE.Vector3; n?: number; box?: number; size?: number; op?: number; wind?: number; minD?: number}> = ({t, cam, n = 2600, box = 24, size = 0.05, op = 0.9, wind = 0.4, minD = 1.4}) => {
  const pts = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const o = new THREE.Points(g, new THREE.PointsMaterial({size, map: flakeTex(), transparent: true, depthWrite: false, color: '#ffffff', opacity: op, sizeAttenuation: true, alphaTest: 0.02})); o.frustumCulled = false; return o; }, [n, size, op]);
  const a = pts.geometry.attributes.position as THREE.BufferAttribute, wrap = (v: number, c: number) => c + ((((v - c) % box) + box * 1.5) % box) - box / 2;
  for (let i = 0; i < n; i++) { const fall = 0.7 + 0.6 * rnd(i + 3), ang = t * (0.6 + rnd(i + 9) * 0.5) + i, sw = 0.35;
    let X = wrap(rnd(i) * 500 + wind * t + Math.sin(ang) * sw, cam.x), Z = wrap(rnd(i + 2) * 500 + Math.cos(ang * 0.8) * sw, cam.z), Y = cam.y - box / 2 + ((((rnd(i + 1) * 500 - fall * t) % box) + box) % box);
    const dx = X - cam.x, dy = Y - cam.y, dz = Z - cam.z, dd = Math.hypot(dx, dy, dz); if (dd < minD) { const q = minD / Math.max(0.01, dd); X = cam.x + dx * q; Y = cam.y + dy * q; Z = cam.z + dz * q; }
    a.setXYZ(i, X, Math.max(groundY(X, Z) + 0.02, Y), Z); }
  a.needsUpdate = true; return <primitive object={pts} />;
};
/** a kid's bedroom behind an upstairs window (slot 2/3) of a deep-room lot: wallpaper, wood floor, bed, nightstand + lamp, poster, rug.
 *  The room box: local x = slot.lx +- 1.5, z from the front wall (-d/2) to -d/2 + 3.4, floor y 3.5 .. ceiling 6.3. */
export const KidRoom: React.FC<{L: HLot; slot: number; paper?: [string, string]; lamp?: number; bedSide?: 1 | -1; children?: React.ReactNode}> = ({L, slot, paper = ['#8aa0c8', '#9ab0d6'], lamp = 1, bedSide = 1, children}) => {
  const o = useMemo(() => { const g = new THREE.Group(), s = winSlots(L.w)[slot], wp = new THREE.MeshStandardMaterial({map: wallpaperTex(paper[0], paper[1]), roughness: 0.9}), fl = new THREE.MeshStandardMaterial({map: floorTex(), roughness: 0.7});
    const zf = -L.d / 2 + 0.16, D = 3.3, Wd = s.ww + 1.5, y0 = 3.52, y1 = 6.28, cx = s.lx;
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, ry = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.rotation.y = ry; q.castShadow = true; q.receiveShadow = true; g.add(q); return q; };
    add(new THREE.PlaneGeometry(Wd, y1 - y0), wp, cx, (y0 + y1) / 2, zf + D, PI); for (const sx of [-1, 1]) add(new THREE.PlaneGeometry(D, y1 - y0), wp, cx + sx * Wd / 2, (y0 + y1) / 2, zf + D / 2, -sx * PI / 2);
    const fg = new THREE.PlaneGeometry(Wd, D); fg.rotateX(-PI / 2); add(fg, fl, cx, y0, zf + D / 2); const cg = new THREE.PlaneGeometry(Wd, D); cg.rotateX(PI / 2); add(cg, new THREE.MeshStandardMaterial({color: '#e8e4dc', roughness: 1}), cx, y1, zf + D / 2);
    // bed along the side wall, head at the back
    const bx = cx + bedSide * (Wd / 2 - 0.55); add(wbox(1.0, 0.36, 2.0, 0.04), new THREE.MeshStandardMaterial({color: '#6a4a30', roughness: 0.8}), bx, y0 + 0.2, zf + D - 1.1);
    add(wbox(0.96, 0.2, 1.9, 0.08), new THREE.MeshStandardMaterial({color: paper[0] === '#e8b8c8' ? '#f0a8c0' : '#3a5a9a', roughness: 0.95}), bx, y0 + 0.47, zf + D - 1.1);
    add(wbox(0.7, 0.14, 0.4, 0.06), new THREE.MeshStandardMaterial({color: '#f4f2ec', roughness: 1}), bx, y0 + 0.6, zf + D - 0.32);
    add(wbox(1.0, 0.9, 0.08), new THREE.MeshStandardMaterial({color: '#5a3a24', roughness: 0.8}), bx, y0 + 0.65, zf + D - 0.05);
    // nightstand + lamp
    const nx = bx - bedSide * 0.85; add(wbox(0.45, 0.55, 0.4), new THREE.MeshStandardMaterial({color: '#7a5a3a', roughness: 0.8}), nx, y0 + 0.28, zf + D - 0.3);
    add(new THREE.CylinderGeometry(0.12, 0.17, 0.24, 14), new THREE.MeshStandardMaterial({color: '#fff1d0', emissive: '#ffd08a', emissiveIntensity: 1.6 * lamp}), nx, y0 + 0.82, zf + D - 0.3);
    // rug, poster
    const rg = new THREE.CircleGeometry(0.8, 24); rg.rotateX(-PI / 2); add(rg, new THREE.MeshStandardMaterial({color: '#c8584a', roughness: 1}), cx - bedSide * 0.3, y0 + 0.01, zf + 1.5);
    add(new THREE.PlaneGeometry(0.6, 0.8), new THREE.MeshStandardMaterial({color: '#e8c050', roughness: 0.9}), cx - bedSide * 0.6, y0 + 1.6, zf + D - 0.02, PI);
    return {g, lampAt: [nx, y0 + 1.0, zf + D - 0.45] as V3}; }, [L, slot, paper[0], bedSide]);
  return <group position={[L.x, 0, L.z]} rotation-y={L.ry}><primitive object={o.g} /><pointLight position={o.lampAt} intensity={6 * lamp} distance={6} decay={1.6} color="#ffcf8a" />{children}</group>;
};
