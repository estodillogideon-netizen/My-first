// ENGINE kit hollow (2026-12-06, 08_giant_town): HOLLOW PINES — a big, pretty town at NIGHT, ringed by a huge, very dark pine forest.
// World (metres, y up). ELM STREET runs along x at z = 0 (road |z| < 4, sidewalks to 6.2): the last street before the forest.
// Kai's house: south side, x = 0 (front wall z = +12, faces -z = the street + the forest). The Porters' house: across the street
// (front wall z = -12, faces +z), back fence z = -31, then a strip of meadow and the FOREST EDGE (z ~ -40 at x = 0).
// The town is a disc round TOWN.c = (0, 0, 280), radius ~320: a grid of streets (houses with lit windows, street lamps, trees),
// DOWNTOWN in the middle (towers, church, clock tower), the water tower "HOLLOW PINES". Outside the disc: pines on rising hills to ~1.2 km,
// mountains in the north, the big moon over the forest (north-west). The kit draws: <HollowTown> (static, merged per material),
// <Forest> (instanced pines; the trees near the giant can shake), <NightSky cam> (dome + stars + moon, follows the camera),
// <Mist> (ground fog billboards), <StreetGlows> (lamp halos as points) and <NearLamps> (a fixed set of point lights moved to the nearest lamps).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Bag, wbox, gableRoof, hipRoof, materials} from '../suburb/suburb';
import {cottage, signTex, type Cottage, type Label} from '../sky/sky';

type V3 = [number, number, number];
type SBox = [number, number, number, number, number, number, string];
const PI = Math.PI;
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ------------------------------------------------------------------ layout
export const TOWN = {c: [0, 0, 280] as V3, r: 320};
export const ELM = {half: 4, walk: 6.2};
/** town radius at an angle (a little wobble so the forest edge is not a perfect circle) */
export const townR = (th: number) => TOWN.r + 6 * Math.sin(7 * th) + 4 * Math.sin(13 * th + 1) + 3 * Math.sin(23 * th + 2);
/** distance OUTSIDE the town disc (negative = inside) */
export const outside = (x: number, z: number) => { const dx = x - TOWN.c[0], dz = z - TOWN.c[2]; return Math.hypot(dx, dz) - townR(Math.atan2(dz, dx)); };
/** ground height: flat town, hills rising in the forest, mountains far north */
export const hgt = (x: number, z: number) => { const d = outside(x, z); if (d <= 30) return 0; const k = Math.min(1, (d - 30) / 420);
  const north = Math.max(0, Math.min(1, (-z - 200) / 500)); return k * k * (34 + 22 * Math.sin(x * 0.009 + 1) + 14 * Math.sin(z * 0.013 + 2)) + north * north * 160 * (0.7 + 0.3 * Math.sin(x * 0.004)); };
/** houses: Kai (south of Elm, x 0) and the Porters (north of Elm, x 0) */
export const KAI_H = {x: 0, z: 17, w: 12, d: 10, front: 12, floor: 0.5, up: 3.5};
export const PORTER_H = {x: 0, z: -17, w: 11, d: 9.6, front: -12, floor: 0.5};
export const BACK_FENCE = -31;
/** the Porters' lot: the ground chunk the giant tears out with the house (and the hole it leaves). Points [x, z], counter-clockwise seen from above */
export const HOLE_C: [number, number] = [0, -16.2];
export const HOLE_OUTLINE: [number, number][] = (() => { const r = R(66), o: [number, number][] = []; for (let k = 0; k < 9; k++) r(); const N = 40;
  for (let i = 0; i < N; i++) { const a = i / N * 2 * PI, c = Math.cos(a), s = Math.sin(a), e = 0.32, k = 1 + (r() - 0.5) * 0.07;
    o.push([HOLE_C[0] + Math.sign(c) * Math.pow(Math.abs(c), e) * 8.1 * k, HOLE_C[1] + Math.sign(s) * Math.pow(Math.abs(s), e) * 7.9 * k]); }
  return o; })();
/** the giant's way out of the forest to the Porters' (and later to Kai's door) */
export const GIANT_PATH = {out: [-9.5, -78] as [number, number], edge: [-9.5, -44] as [number, number], gap: [-9.5, -30] as [number, number], street: [-4, -2] as [number, number]};
export const STREETS_EW = [60, 120, 180, 240, 300, 360, 420, 480, 540];
export const STREETS_NS = [-240, -180, -120, -60, 60, 120, 180, 240];
export const DT = {x0: -95, x1: 95, z0: 215, z1: 345};
export const WATER_TOWER: V3 = [38, 0, 46];
export const CHURCH: V3 = [-70, 0, 196];
/** Elm Street lots: [x, side] (side +1 = south, faces -z; -1 = north, faces +z). Kai = (0, +1), Porter = (0, -1) */
export type Lot = {x: number; z: number; ry: number; w: number; d: number; floors: number; wall: string; roof: string; door: string; idx: number; fence: boolean; porch: boolean};
const WALLS = ['#e9dcc0', '#b9cfe0', '#e8c2b2', '#cfe0bf', '#d6cfe8', '#f2ecdd', '#efd48a', '#c8b8a8', '#a8c8c0'];
const ROOFS = ['#3a3f4a', '#5a3a30', '#2f4a5e', '#4a3a52', '#3a4a3a', '#6a3a2e'];
const DOORS = ['#8a2a2a', '#2a4a7a', '#2e5a3e', '#c89a2a', '#4a2a5a', '#2a2a30'];
let _lots: Lot[] | null = null;
export function elmLots(): Lot[] {
  if (_lots) return _lots; const r = R(808), o: Lot[] = []; let i = 0; for (let k = 0; k < 9; k++) r();
  for (const side of [1, -1]) for (let k = -9; k <= 9; k++) { const x = k * 16; if (k === 0) continue;   // Kai's + the Porters' houses are drawn by houses.tsx
    if (side < 0 && Math.abs(x) > 64) continue; if (side > 0 && (outside(x, 22) > -6 || STREETS_NS.some((g) => Math.abs(x - g) < 10))) continue;
    const w = 9.5 + r() * 1.5, d = 8.5 + r() * 1.2, z = side * (12 + d / 2);
    o.push({x, z, ry: side > 0 ? 0 : PI, w, d, floors: r() > 0.3 ? 2 : 1, wall: WALLS[i % WALLS.length], roof: ROOFS[(i * 2 + 1) % ROOFS.length], door: DOORS[(i * 3) % DOORS.length], idx: i++, fence: r() > 0.3, porch: r() > 0.4}); }
  return (_lots = o);
}
/** houses on the town grid (cheap boxes far away, full cottages within NEAR m of Kai's house) */
export type GLot = {x: number; z: number; ry: number; w: number; floors: number; wall: string; roof: string; full: boolean; tree: boolean};
let _glots: GLot[] | null = null;
const inDT = (x: number, z: number, m = 0) => x > DT.x0 - m && x < DT.x1 + m && z > DT.z0 - m && z < DT.z1 + m;
export function gridLots(): GLot[] {
  if (_glots) return _glots; const r = R(4401), o: GLot[] = []; for (let k = 0; k < 9; k++) r();
  for (const gz of STREETS_EW) for (const sd of [-1, 1]) { const z = gz + sd * 11.5;
    for (let x = -330; x < 330; x += 12 + r() * 2.5) { const w = 8 + r() * 1.8;
      if (outside(x, z) > -14 || inDT(x, z, 10) || STREETS_NS.some((gx) => Math.abs(x - gx) < 5.5 + w / 2) || Math.abs(x) < 6 + w / 2 || Math.hypot(x - CHURCH[0], z - CHURCH[2]) < 16 ||
        Math.hypot(x - WATER_TOWER[0], z - WATER_TOWER[2]) < 9) continue;
      o.push({x, z, ry: sd < 0 ? PI : 0, w, floors: r() > 0.75 ? 3 : r() > 0.35 ? 2 : 1, wall: WALLS[Math.floor(r() * WALLS.length)], roof: ROOFS[Math.floor(r() * ROOFS.length)], full: Math.hypot(x, z) < 110, tree: r() < 0.12}); } }
  return (_glots = o);
}
/** street lamps (posts on the sidewalks): Elm + the grid near Kai */
let _lamps: V3[] | null = null;
export function lamps(): V3[] {
  if (_lamps) return _lamps; const o: V3[] = [];
  for (let x = -136; x <= 136; x += 24) for (const z of [-5.4, 5.4]) if (!(z < 0 && Math.abs(x) > 70) && Math.abs(x - 8) > 2) o.push([x + (z > 0 ? 8 : -4), 0, z]);
  for (const gz of STREETS_EW.slice(0, 5)) for (let x = -300; x <= 300; x += 30) if (outside(x, gz) < -10 && !inDT(x, gz, 4)) for (const s of [-1, 1]) o.push([x + s * 6, 0, gz + s * 5.4]);
  for (const gx of [-60, 60, 0]) for (let z = 66; z < 560; z += 30) if (outside(gx, z) < -10 && !inDT(gx, z, 4)) o.push([gx + 5.4, 0, z]);
  return (_lamps = o.filter(([x, , z]) => !(Math.abs(x) < 7 && z > 0 && z < 8)));
}
export const LAMP_Y = 4.3;
/** town trees (round, dark-ish leaves): street trees on Elm + yards */
type Tree = {p: V3; s: number; c: number};
export const TLEAF = ['#2f4a2e', '#3a5a32', '#24402a', '#46603a'];
let _ttrees: Tree[] | null = null;
export function townTrees(): Tree[] {
  if (_ttrees) return _ttrees; const r = R(919), o: Tree[] = []; for (let k = 0; k < 9; k++) r();
  for (let x = -140; x <= 140; x += 16) for (const side of [1, -1]) { if (side < 0 && Math.abs(x) > 64) continue; const xx = x + 8, z = side * 7.6; if (Math.abs(xx) < 14) continue;   // keep Kai's and the Porters' front yards open for the cameras
    if (outside(xx, z) > -8) continue; if (r() < 0.25) continue; o.push({p: [xx, 0, z], s: 1.25 + r() * 0.4, c: Math.floor(r() * TLEAF.length)}); }
  // back yards (north houses: between house and the back fence) + south yards
  for (let x = -60; x <= 60; x += 16) { if (Math.abs(x) < 20) continue; if (r() < 0.6) o.push({p: [x + (r() - 0.5) * 4, 0, -27 + r() * 2], s: 1.3 + r() * 0.5, c: Math.floor(r() * TLEAF.length)}); }
  for (let x = -128; x <= 128; x += 16) { if (Math.abs(x) < 9) continue; if (r() < 0.55) o.push({p: [x + (r() - 0.5) * 5, 0, 26 + r() * 4], s: 1.3 + r() * 0.5, c: Math.floor(r() * TLEAF.length)}); }
  return (_ttrees = o);
}

// ------------------------------------------------------------------ forest (pines + dead trees)
export type Pine = {x: number; y: number; z: number; s: number; h: number; lean: number; ry: number; dead: boolean; near: boolean};
let _pines: Pine[] | null = null;
/** the area the giant walks through: these trees are drawn by <Forest shake> as a separate, moving set */
export const SHAKE_BOX = {x0: -48, x1: 40, z0: -150, z1: -36};
const inShake = (x: number, z: number) => x > SHAKE_BOX.x0 && x < SHAKE_BOX.x1 && z > SHAKE_BOX.z0 && z < SHAKE_BOX.z1;
const clearPath = (x: number, z: number) => Math.abs(x - GIANT_PATH.out[0]) < 6.5 && z > -110 && z < -36;   // a trampled lane where the giant walks out
export function pines(): Pine[] {
  if (_pines) return _pines; const r = R(1213), o: Pine[] = []; for (let k = 0; k < 9; k++) r();
  const put = (step: number, d0: number, d1: number, near: boolean) => {
    for (let gx = -1300; gx < 1300; gx += step) for (let gz = -1300; gz < 1300; gz += step) { const x = gx + r() * step, z = gz + r() * step, d = outside(x, z);
      if (d < d0 || d >= d1 || Math.hypot(x, z - 280) > 1320) { r(); r(); r(); continue; }
      if (Math.abs(z) < 7.5 && d < 400 || clearPath(x, z)) { r(); r(); r(); continue; }   // Elm Street runs on into the woods
      const big = r(), s = 0.8 + r() * 0.5, dead = r() < (near ? 0.08 : 0.03);
      o.push({x, y: hgt(x, z), z, s, h: 15 + big * 16 + Math.min(10, d / 40), lean: (r() - 0.5) * 0.08, ry: r() * 2 * PI, dead, near}); } };
  put(4.6, 2.5, 130, true); put(10, 130, 1250, false);
  return (_pines = o);
}

// ------------------------------------------------------------------ textures
export function nightDomeTex() {
  const [c, g] = cv(4096, 2048), r = R(77);
  const grd = g.createLinearGradient(0, 0, 0, 2048); for (const [k, col] of [[0, '#02040c'], [0.25, '#060c22'], [0.42, '#0e1a3e'], [0.5, '#1d2c58'], [0.54, '#22305a'], [1, '#0a0e1c']] as [number, string][]) grd.addColorStop(k, col);
  g.fillStyle = grd; g.fillRect(0, 0, 4096, 2048);
  for (let i = 0; i < 5200; i++) { const y = r() * 1000, b = 0.2 + r() * 0.8 * (1 - y / 1100), s = r() < 0.04 ? 3.2 : r() < 0.25 ? 2 : 1.2; g.fillStyle = `rgba(${220 + r() * 35},${225 + r() * 30},255,${b})`; g.beginPath(); g.arc(r() * 4096, y, s / 2, 0, 7); g.fill(); }
  // a faint milky band
  for (let i = 0; i < 2600; i++) { const u = r(), x = u * 4096, y = 260 + Math.sin(u * PI * 2) * 180 + (r() - 0.5) * 160; g.fillStyle = `rgba(190,205,255,${0.02 + r() * 0.04})`; g.beginPath(); g.arc(x, y, 6 + r() * 18, 0, 7); g.fill(); }
  // thin night clouds near the horizon
  for (let i = 0; i < 70; i++) { const x = r() * 4096, y = 700 + r() * 300, w = 200 + r() * 500; for (let q = 0; q < 8; q++) { g.fillStyle = `rgba(70,85,130,${0.05 + r() * 0.05})`; g.beginPath(); g.ellipse(x + q * w / 8, y + (r() - 0.5) * 20, w / 5, 10 + r() * 14, 0, 0, 7); g.fill(); } }
  const t = ctex(c); t.wrapS = THREE.RepeatWrapping; return t;
}
export function moonTex() { const [c, g] = cv(512, 512), r = R(5);
  const grd = g.createRadialGradient(230, 220, 20, 256, 256, 250); grd.addColorStop(0, '#fbfcff'); grd.addColorStop(0.75, '#e4e8f2'); grd.addColorStop(1, '#c4cad8');
  g.fillStyle = grd; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
  for (let k = 0; k < 26; k++) { const a = r() * 2 * PI, d = r() * 200, x = 256 + Math.cos(a) * d, y = 256 + Math.sin(a) * d, rr = 8 + r() * 46; g.fillStyle = `rgba(150,158,180,${0.18 + r() * 0.25})`; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
  for (const [x, y, rr] of [[200, 190, 70], [300, 300, 55], [180, 320, 40]]) { g.fillStyle = 'rgba(140,150,175,0.28)'; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
  return ctex(c); }
export function glowTex() { const [c, g] = cv(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return ctex(c); }
let _glow: THREE.Texture | null = null; export const GLOW = () => (_glow ??= glowTex());
export function mistTex() { const [c, g] = cv(256, 256), r = R(17); for (let k = 0; k < 40; k++) { const x = 60 + r() * 136, y = 70 + r() * 116, rr = 30 + r() * 60, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } return ctex(c); }
/** night facade: wall colour from the material, windows in rows; some lit (emissive map), most dark */
const _nw: Record<string, [THREE.Texture, THREE.Texture]> = {};
function nightWin(tower: boolean, seed: number): [THREE.Texture, THREE.Texture] {
  const id = (tower ? 't' : 'h') + seed; if (_nw[id]) return _nw[id]; const r = R(seed * 31 + 7), N = 8;
  const [c, g] = cv(64 * N, 64 * N), [e, ge] = cv(64 * N, 64 * N); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64 * N, 64 * N); ge.fillStyle = '#000000'; ge.fillRect(0, 0, 64 * N, 64 * N);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = i * 64, y = j * 64, lit = r() < (tower ? 0.42 : 0.5), warm = r();
    const col = warm < 0.7 ? '#ffc56a' : warm < 0.9 ? '#ffe2a8' : '#9fc4ff';
    if (tower) { g.fillStyle = '#3a4a5e'; g.fillRect(x + 4, y + 10, 56, 44); if (lit) { ge.fillStyle = col; ge.fillRect(x + 4, y + 10, 56, 44); g.fillStyle = col; g.fillRect(x + 4, y + 10, 56, 44); } }
    else { g.fillStyle = '#d8d2c6'; g.fillRect(x + 16, y + 14, 32, 36); g.fillStyle = '#2a3446'; g.fillRect(x + 20, y + 18, 24, 28);
      if (lit) { g.fillStyle = col; g.fillRect(x + 20, y + 18, 24, 28); ge.fillStyle = col; ge.fillRect(x + 20, y + 18, 24, 28); ge.fillStyle = '#000'; ge.fillRect(x + 31, y + 18, 2, 28); ge.fillRect(x + 20, y + 31, 24, 2); }
      g.fillStyle = '#ffffff'; g.fillRect(x + 31, y + 18, 2, 28); g.fillRect(x + 20, y + 31, 24, 2); } }
  const a = ctex(c), b = ctex(e); for (const t of [a, b]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / (3 * N), 1 / ((tower ? 3.5 : 2.8) * N)); t.offset.set(0, tower ? 0 : -0.15 / N); }
  return (_nw[id] = [a, b]);
}
/** "HOLLOW PINES" sign / water tower lettering */
function tankTex() { const [c, g] = cv(1024, 256); g.fillStyle = '#c9cdd2'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#2a3a5a'; g.font = '400 120px "Archivo Black", "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HOLLOW PINES', 512, 132); return ctex(c); }
function clockFaceTex() { const [c, g] = cv(256, 256); g.fillStyle = '#fff2c8'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = '#2a2016'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#2a2016'; for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI; g.fillRect(128 + Math.cos(a) * 100 - 5, 128 + Math.sin(a) * 100 - 5, 10, 10); }
  g.strokeStyle = '#2a2016'; g.lineCap = 'round'; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 58, 128); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 128 - 86); g.stroke();   // 3:00
  return ctex(c); }

// ------------------------------------------------------------------ builders
function picketFence(bag: Bag, a: [number, number], b: [number, number], key = 'fence') {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz), n = Math.max(2, Math.round(L / 0.3));
  for (let k = 0; k <= n; k++) { const u = k / n; bag.add(key, wbox(0.1, 0.9, 0.05), a[0] + dx * u, 0.45, a[1] + dz * u, ry + PI / 2); }
  for (const y of [0.3, 0.68]) bag.add(key, wbox(0.04, 0.07, L), (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, ry);
}
/** wooden back fence (tall boards) */
function boardFence(bag: Bag, a: [number, number], b: [number, number]) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz), n = Math.max(2, Math.round(L / 0.16));
  for (let k = 0; k < n; k++) { const u = (k + 0.5) / n; bag.add('boards', wbox(0.15, 1.8 + (k % 3) * 0.04, 0.03), a[0] + dx * u, 0.9, a[1] + dz * u, ry + PI / 2); }
  for (let k = 0; k <= Math.ceil(L / 2.4); k++) { const u = Math.min(1, k * 2.4 / L); bag.add('post', wbox(0.1, 1.9, 0.1), a[0] + dx * u, 0.95, a[1] + dz * u, ry); }
}
/** round town tree */
export function townTree(bag: Bag, x: number, y: number, z: number, s: number, c: number, r: () => number) {
  bag.add('bark', new THREE.CylinderGeometry(0.15 * s, 0.24 * s, 2.6 * s, 8), x, y + 1.3 * s, z);
  for (const [bx, by, bz, br] of [[0, 3.4, 0, 1.35], [0.8, 2.9, 0.2, 0.95], [-0.75, 3.0, -0.15, 1.0], [0.1, 2.85, 0.8, 0.9], [-0.1, 2.9, -0.8, 0.9], [0.15, 4.1, 0.1, 0.85]])
    bag.add('tleaf' + ((c + (br < 0.95 ? 1 : 0)) % TLEAF.length), new THREE.IcosahedronGeometry(br * s * (0.9 + r() * 0.2), 1), x + bx * s, y + by * s, z + bz * s);
}
/** street lamp: green iron post, lantern head */
function lampPost(bag: Bag, x: number, z: number) {
  bag.add('iron', new THREE.CylinderGeometry(0.07, 0.11, LAMP_Y, 8), x, LAMP_Y / 2, z); bag.add('iron', new THREE.CylinderGeometry(0.2, 0.24, 0.35, 8), x, 0.17, z);
  bag.add('iron', new THREE.ConeGeometry(0.34, 0.3, 6), x, LAMP_Y + 0.55, z); bag.add('lampG', new THREE.CylinderGeometry(0.2, 0.15, 0.42, 6), x, LAMP_Y + 0.22, z);
  bag.add('iron', new THREE.CylinderGeometry(0.17, 0.17, 0.06, 6), x, LAMP_Y, z);
}
/** a porch: deck, posts, roof, steps, railing, the porch light (a glow head) */
export function porch(bag: Bag, C: {x: number; z: number; ry: number; w: number; d: number}, pw = 5, pd = 2.4, floor = 0.5, roofKey = 'roof:#3a3f4a') {
  const cs = Math.cos(C.ry), sn = Math.sin(C.ry), F = -C.d / 2, put = (key: string, g: THREE.BufferGeometry, lx: number, ly: number, lz: number, ry = 0) => bag.add(key, g, C.x + lx * cs + lz * sn, ly, C.z - lx * sn + lz * cs, C.ry + ry);
  put('deck', wbox(pw, 0.12, pd), 0, floor - 0.06, F - pd / 2); put('stone', wbox(pw, floor - 0.12, pd), 0, (floor - 0.12) / 2, F - pd / 2);
  for (let k = 0; k < 3; k++) put('deck', wbox(1.6, 0.16, 0.32), 0, floor - 0.12 - k * 0.15 - 0.02, F - pd - 0.16 - k * 0.3);
  for (const sx of [-1, 1]) { put('trim', wbox(0.18, 2.5, 0.18), sx * (pw / 2 - 0.15), floor + 1.25, F - pd + 0.15);
    put('trim', wbox(0.06, 0.06, pd - 0.3), sx * (pw / 2 - 0.15), floor + 0.85, F - pd / 2 + 0.06);
    for (let k = 1; k < 7; k++) put('trim', wbox(0.04, 0.8, 0.04), sx * (pw / 2 - 0.15), floor + 0.45, F - pd + 0.15 + k * (pd - 0.3) / 7);
    put('trim', wbox(pw / 2 - 1.2, 0.06, 0.06), sx * (pw / 4 + 0.45), floor + 0.85, F - pd + 0.15);
    for (let k = 1; k < 6; k++) put('trim', wbox(0.04, 0.8, 0.04), sx * (0.8 + k * (pw / 2 - 1.0) / 6), floor + 0.45, F - pd + 0.15); }
  put('trim', wbox(pw + 0.3, 0.22, pd + 0.2), 0, floor + 2.6, F - pd / 2); put(roofKey, hipRoof(pw, pd, 0.55, 0.25), 0, floor + 2.7, F - pd / 2);
  put('lamp', wbox(0.16, 0.26, 0.12, 0.02), 1.0, floor + 2.0, F - 0.08);
}
/** porch-light positions (world) for a house: used by <NearLamps> and the glows */
export const porchLight = (C: {x: number; z: number; ry: number; d: number}, floor = 0.5): V3 => { const cs = Math.cos(C.ry), sn = Math.sin(C.ry), lx = 1.0, lz = -C.d / 2 - 0.2; return [C.x + lx * cs + lz * sn, floor + 2.0, C.z - lx * sn + lz * cs]; };
function farHouseN(bag: Bag, x: number, y: number, z: number, ry: number, w: number, d: number, floors: number, wall: string, roof: string, seed: number) {
  const h = floors * 2.8; bag.add('nwall' + (seed % 4) + ':' + wall, wbox(w, h, d), x, y + h / 2, z, ry); bag.add('roof:' + roof, gableRoof(w, d, Math.min(2.6, d * 0.38), 0.4), x, y + h, z, ry); }
function tower(bag: Bag, x: number, y: number, z: number, ry: number, w: number, d: number, h: number, col: string, seed: number) {
  bag.add('ntower' + (seed % 3) + ':' + col, wbox(w, h, d), x, y + h / 2, z, ry); bag.add('trim', wbox(w + 0.4, 0.6, d + 0.4), x, y + h + 0.3, z, ry); bag.add('stone', wbox(w * 0.4, 1.8, d * 0.4), x, y + h + 1.5, z, ry); }

function road(bag: Bag, horiz: boolean, c: number, a0: number, a1: number, ok: (u: number) => boolean, W = 8, cross: number[] = []) {
  const put = (key: string, u0: number, u1: number, off: number, w: number, h: number, y: number) => { const L = u1 - u0, m = (u0 + u1) / 2; if (L < 0.5) return;
    if (horiz) bag.add(key, wbox(L, h, w), m, y, c + off); else bag.add(key, wbox(w, h, L), c + off, y, m); };
  let s0: number | null = null;
  for (let u = a0; u <= a1 + 2; u += 2) { const good = u <= a1 && ok(u);
    if (good && s0 === null) s0 = u; if (!good && s0 !== null) { const e = u - 2;
      put('asphalt', s0, e, 0, W, 0.05, horiz ? 0.0 : 0.005);
      for (let d = Math.ceil(s0 / 8) * 8; d < e - 3; d += 8) put('paintY', d, d + 3, 0, 0.14, 0.012, 0.031);
      const cuts = cross.filter((q) => q > s0! - 6 && q < e + 6).sort((p, q) => p - q); let w0 = s0;
      for (const q of [...cuts, e + 99]) { const w1 = Math.min(e, q - 5.5); if (w1 - w0 > 1) for (const sd of [-1, 1]) { put('concrete', w0, w1, sd * (W / 2 + 1.1), 2.2, 0.14, 0.04); put('curb', w0, w1, sd * (W / 2 + 0.06), 0.14, 0.16, 0.05); } w0 = q + 5.5; }
      s0 = null; } }
}

function build() {
  const bag = new Bag(), r = R(57), labels: Label[] = []; for (let k = 0; k < 9; k++) r();
  // ---- ground: lawn disc (town), forest floor + hills beyond
  { const sh = new THREE.Shape(); sh.absarc(TOWN.c[0], -TOWN.c[2], TOWN.r - 2, 0, 2 * PI, false); const hole = new THREE.Path(HOLE_OUTLINE.map(([x, z]) => new THREE.Vector2(x, -z))); sh.holes.push(hole);
    const g = new THREE.ShapeGeometry(sh, 160); g.rotateX(-PI / 2); const p = g.attributes.position as THREE.BufferAttribute, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * 0.5; uv[i * 2 + 1] = p.getZ(i) * 0.5; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); bag.add('lawn', g, 0, -0.02, 0); }
  { const g = new THREE.RingGeometry(TOWN.r - 20, 1500, 220, 60); g.rotateX(-PI / 2); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + TOWN.c[0], z = p.getZ(i) + TOWN.c[2]; p.setY(i, outside(x, z) < 0 ? -0.06 : hgt(x, z) - 0.05); }
    g.computeVertexNormals(); bag.add('floor', g, TOWN.c[0], 0, TOWN.c[2]); }
  // the meadow strip behind the north back fences (long grass tufts) + the trampled lane
  for (let k = 0; k < 900; k++) { const x = -70 + r() * 140, z = -38 + r() * 8; if (outside(x, z) > 2) continue; bag.add('tuft', new THREE.ConeGeometry(0.08 + r() * 0.06, 0.5 + r() * 0.5, 4), x, 0.3, z, r() * 3, (r() - 0.5) * 0.5); }
  // ---- ELM STREET (runs on into the forest both ways) + sidewalks, curbs, driveways
  road(bag, true, 0, -205, 205, () => true, 8, [...STREETS_NS.filter((x) => Math.abs(x) < 130), 0]);
  // ---- the town grid
  const halfAt = (z: number) => { let a = 0; while (a < 400 && outside(a, z) < -4) a += 2; return a; };
  for (const gz of STREETS_EW) { const h = halfAt(gz); road(bag, true, gz, -h, h, (x) => !inDT(x, gz, -2), 8, [...STREETS_NS, 0]); }
  for (const gx of [...STREETS_NS, 0]) { let z0 = gx === 0 ? 60 : 4; while (outside(gx, z0) > -4) z0 += 2; let z1 = 600; while (z1 > z0 && outside(gx, z1) > -4) z1 -= 2;
    road(bag, false, gx, z0, z1, (z) => !inDT(gx, z, -2) && !STREETS_EW.some((q) => Math.abs(z - q) < 4) && Math.abs(z) > 4, 8, [...STREETS_EW, 0]); }
  // ---- Elm lots (full cottages with porches, fences, paths, mailboxes)
  for (const L of elmLots()) { const C: Cottage = {x: L.x, z: L.z, ry: L.ry, w: L.w, d: L.d, floors: L.floors, wall: L.wall, roof: L.roof, door: L.door, idx: L.idx};
    cottage(bag, labels, C); if (L.porch) porch(bag, C, 4.6, 2.2, 0.35, 'roof:' + L.roof);
    const sd = L.ry === 0 ? 1 : -1, fz = sd * 6.9, W = 7.6;
    if (L.fence) { picketFence(bag, [L.x - W, fz], [L.x - 0.8, fz]); picketFence(bag, [L.x + 0.8, fz], [L.x + W, fz]); }
    bag.add('path', wbox(1.2, 0.06, 12 - 6.2 - (L.porch ? 2.4 : 0)), L.x, 0.03, sd * (6.2 + (12 - 6.2 - (L.porch ? 2.4 : 0)) / 2));
    bag.add('concrete', wbox(3.2, 0.06, 6), L.x + 5.6, 0.03, sd * 9.2);   // driveway
    bag.add('post', wbox(0.1, 1.1, 0.1), L.x - 1.6, 0.55, sd * 6.5); bag.add('mail', wbox(0.24, 0.26, 0.48, 0.05), L.x - 1.6, 1.2, sd * 6.5);
    if (sd < 0) boardFence(bag, [L.x - 8, BACK_FENCE], [L.x + 8, BACK_FENCE]); }
  // Kai's + the Porters' lots: fences, paths, driveways (the houses themselves are in houses.tsx)
  for (const sd of [1, -1]) { const fz = sd * 6.9; picketFence(bag, [-7.6, fz], [-0.8, fz]); picketFence(bag, [0.8, fz], [7.6, fz]);
    if (sd > 0) { bag.add('path', wbox(1.2, 0.06, 3.3), 0, 0.03, 7.85); bag.add('concrete', wbox(3.2, 0.06, 6), 5.8, 0.03, 9.2); } else bag.add('path', wbox(1.2, 0.06, 1.6), 0, 0.03, -7.0); bag.add('post', wbox(0.1, 1.1, 0.1), -1.6, 0.55, sd * 6.5); bag.add('mail', wbox(0.24, 0.26, 0.48, 0.05), -1.6, 1.2, sd * 6.5); }
  boardFence(bag, [-8, BACK_FENCE], [8, BACK_FENCE]);
  labels.push({tex: signTex('PORTER', '#f4f1ea', '#2a3a5a', 512, 128), w: 0.5, h: 0.12, p: [-1.6 + 0.13, 1.2, -6.5], ry: PI / 2});
  labels.push({tex: signTex('ELM ST', '#2e6a4a', '#ffffff', 512, 128), w: 1.0, h: 0.25, p: [8, 2.8, 5.6], ry: 0});
  bag.add('iron', new THREE.CylinderGeometry(0.05, 0.05, 3, 6), 8, 1.5, 5.5);
  // ---- grid houses (near: cottages; far: cheap lit boxes) + yard trees
  for (const L of gridLots()) { if (L.tree) { townTree(bag, L.x, 0, L.z, 1.2 + r() * 0.4, Math.floor(r() * TLEAF.length), r); continue; }
    if (L.full) cottage(bag, labels, {x: L.x, z: L.z, ry: L.ry, w: L.w, d: 8, floors: Math.min(2, L.floors), wall: L.wall, roof: L.roof, door: DOORS[Math.floor(r() * DOORS.length)], idx: 300 + Math.floor(r() * 99)});
    else farHouseN(bag, L.x, 0, L.z, L.ry, L.w, 8, L.floors, L.wall, L.roof, Math.floor(r() * 99)); }
  for (const T of townTrees()) townTree(bag, T.p[0], 0, T.p[2], T.s, T.c, r);
  for (let k = 0; k < 500; k++) { const x = -300 + r() * 600, z = 30 + r() * 560; if (outside(x, z) > -12 || inDT(x, z, 6) || STREETS_EW.some((q) => Math.abs(z - q) < 6) || STREETS_NS.some((q) => Math.abs(x - q) < 6) || Math.abs(x) < 6) continue;
    if (gridLots().some((L) => Math.abs(L.x - x) < L.w / 2 + 1.5 && Math.abs(L.z - z) < 5.5)) continue; townTree(bag, x, 0, z, 1.1 + r() * 0.6, Math.floor(r() * TLEAF.length), r); }
  // ---- street lamps
  for (const [x, , z] of lamps()) lampPost(bag, x, z);
  // ---- DOWNTOWN: towers on paved blocks (taller in the middle), a plaza with the CLOCK TOWER
  for (let bx = 0; bx < 6; bx++) for (let bz = 0; bz < 4; bz++) { const x = DT.x0 + 16 + bx * 32, z = DT.z0 + 16 + bz * 33; if (Math.abs(x) < 20 && Math.abs(z - 280) < 22) continue;
    bag.add('concrete', wbox(24, 0.12, 24), x, 0.03, z); const k = 1 - Math.min(1, Math.hypot(x / 100, (z - 280) / 70)), h = 12 + k * 46 * (0.6 + r() * 0.5);
    tower(bag, x, 0.09, z, 0, 15 + r() * 4, 15 + r() * 4, h, ['#c8ccd2', '#b8a890', '#d8d0c0', '#9aa8b8', '#c8b8a0'][Math.floor(r() * 5)], Math.floor(r() * 9)); }
  for (const x of [-79, -47, -15, 17, 49, 81]) road(bag, false, x - 16, DT.z0, DT.z1, () => true, 8, []);
  for (const z of [DT.z0 + 33, DT.z0 + 66, DT.z0 + 99]) road(bag, true, z - 0.5, DT.x0, DT.x1, () => true, 8, []);
  { const x = 0, z = 280; bag.add('concrete', wbox(40, 0.14, 40), x, 0.04, z); bag.add('brick:#7a4a3a', wbox(6, 26, 6), x, 13, z); bag.add('trim', wbox(6.6, 0.6, 6.6), x, 26.2, z);
    bag.add('roof:#2a3a4a', new THREE.ConeGeometry(4.6, 9, 4), x, 31, z, PI / 4); bag.add('brass', new THREE.CylinderGeometry(0.1, 0.1, 2, 6), x, 36.4, z);
    for (const [dx, dz, ry] of [[0, 3.05, 0], [0, -3.05, PI], [3.05, 0, PI / 2], [-3.05, 0, -PI / 2]] as [number, number, number][]) labels.push({tex: clockFaceTex(), w: 3.6, h: 3.6, p: [x + dx, 21, z + dz], ry, geo: new THREE.CircleGeometry(1.8, 32)}); }
  // ---- church (white, tall steeple) + the water tower near Elm
  { const [x, , z] = CHURCH; bag.add('siding:#f4f2ec', wbox(9, 6, 16), x, 3, z); bag.add('roof:#3a3f4a', gableRoof(16, 9, 4, 0.4), x, 6, z, PI / 2);
    bag.add('siding:#f4f2ec', wbox(3.4, 12, 3.4), x, 6, z - 9.6); bag.add('roof:#3a3f4a', new THREE.ConeGeometry(2.4, 9, 4), x, 16.5, z - 9.6, PI / 4); bag.add('brass', wbox(0.12, 1.6, 0.12), x, 21.6, z - 9.6); bag.add('brass', wbox(0.9, 0.12, 0.12), x, 21.8, z - 9.6);
    for (const dz of [-4, 0, 4]) for (const sx of [-1, 1]) bag.add('glassC', wbox(0.08, 2.6, 1.0), x + sx * 4.53, 3.4, z + dz); }
  { const [x, , z] = WATER_TOWER; for (const [dx, dz] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]]) bag.add('iron', new THREE.CylinderGeometry(0.18, 0.22, 18, 8), x + dx, 9, z + dz);
    for (const y of [6, 12]) for (const [a, b] of [[[-2.6, -2.6], [2.6, -2.6]], [[2.6, -2.6], [2.6, 2.6]], [[2.6, 2.6], [-2.6, 2.6]], [[-2.6, 2.6], [-2.6, -2.6]]] as [number, number][][]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); bag.add('iron', wbox(0.1, 0.1, L), x + (a[0] + b[0]) / 2, y, z + (a[1] + b[1]) / 2, Math.atan2(b[0] - a[0], b[1] - a[1])); }
    bag.add('tank', new THREE.CylinderGeometry(5, 5, 6.5, 32, 1, true), x, 21, z); bag.add('tank', new THREE.CylinderGeometry(5, 5, 0.2, 32), x, 17.8, z); bag.add('roof:#3a3f4a', new THREE.ConeGeometry(5.4, 2.6, 32), x, 25.5, z);
    labels.push({tex: tankTex(), w: 7.6, h: 1.9, p: [x, 21, z], ry: 0, geo: new THREE.CylinderGeometry(5.03, 5.03, 1.9, 32, 1, true, PI - 0.8, 1.6)}); }
  return {bag, labels};
}

// ------------------------------------------------------------------ materials (night)
export function hollowMats() {
  const base = materials(true), M: Record<string, THREE.Material> = {};
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...o});
  const X: Record<string, () => THREE.Material> = {
    lawn: () => { const m = base('grass').clone() as THREE.MeshStandardMaterial; m.color.set('#8aa080'); return m; },
    floor: () => std({color: '#1c2418', roughness: 1, flatShading: true}), tuft: () => std({color: '#3a4a2e', roughness: 1, flatShading: true}),
    path: () => base('concrete'), deck: () => std({color: '#7a5a40', roughness: 0.85}), boards: () => std({color: '#6a5442', roughness: 0.95}),
    iron: () => std({color: '#24302a', roughness: 0.45, metalness: 0.6}), lampG: () => std({color: '#fff1c8', emissive: '#ffd58a', emissiveIntensity: 3.4, roughness: 0.3}),
    lamp: () => std({color: '#fff1c8', emissive: '#ffd58a', emissiveIntensity: 3.0, roughness: 0.3}),
    tank: () => std({color: '#c9cdd2', roughness: 0.45, metalness: 0.45}), glassC: () => std({color: '#4a3a2a', emissive: '#ffb050', emissiveIntensity: 1.6, roughness: 0.2}),
    pbark: () => std({color: '#2a211c', roughness: 1, flatShading: true}), pdead: () => std({color: '#4a443e', roughness: 1, flatShading: true}),
  };
  TLEAF.forEach((c, i) => { X['tleaf' + i] = () => { const m = base('leaf').clone() as THREE.MeshStandardMaterial; m.color.set(c).multiplyScalar(1.5); return m; }; });
  return (key: string) => {
    if (M[key]) return M[key];
    const [k, col] = key.split(':');
    if (k === 'paint') return (M[key] = std({color: col, roughness: 0.45}));
    const nw = /^nwall(\d)$/.exec(k), nt = /^ntower(\d)$/.exec(k);
    if (nw) { const [a, e] = nightWin(false, +nw[1]); return (M[key] = std({color: col, map: a, emissiveMap: e, emissive: '#ffffff', emissiveIntensity: 1.25, roughness: 0.85})); }
    if (nt) { const [a, e] = nightWin(true, +nt[1] + 10); return (M[key] = std({color: col, map: a, emissiveMap: e, emissive: '#ffffff', emissiveIntensity: 1.3, roughness: 0.4, metalness: 0.2})); }
    return (M[key] = X[key]?.() ?? base(key));
  };
}
const NO_CAST = ['lawn', 'floor', 'asphalt', 'concrete', 'curb', 'paintY', 'paintW', 'path', 'tuft'];
export const meshesOf = (bag: Bag, labels: Label[], get: (k: string) => THREE.Material, cast = true) => { const out: THREE.Object3D[] = [];
  for (const [key, list] of bag.parts) { const g = mergeGeometries(list, false); if (!g) continue; g.computeBoundingSphere(); const m = new THREE.Mesh(g, get(key)); m.castShadow = cast && !NO_CAST.includes(key); m.receiveShadow = true; m.userData.key = key; out.push(m); }
  for (const L of labels) { const geo = L.geo ?? new THREE.PlaneGeometry(L.w, L.h);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: L.tex, roughness: 0.8, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}));
    m.position.set(...L.p); m.rotation.set(L.rx ?? 0, L.ry, 0, 'YXZ'); m.castShadow = false; m.receiveShadow = true; out.push(m); }
  return out; };

/** the whole static town (no forest, no sky) */
export const HollowTown: React.FC = () => { const out = useMemo(() => { const {bag, labels} = build(); return meshesOf(bag, labels, hollowMats()); }, []);
  return <>{out.map((o, i) => <primitive key={i} object={o} />)}</>; };

// ------------------------------------------------------------------ forest
/** pine geometry (unit: 1 = tree height): trunk + stacked ragged cones, drooping tips. lo = cheap far version */
function pineGeo(lo: boolean, dead: boolean) {
  const parts: THREE.BufferGeometry[] = [], seg = lo ? 6 : 9;
  const trunk = new THREE.CylinderGeometry(0.012, 0.03, dead ? 1 : 0.45, lo ? 5 : 7); trunk.translate(0, dead ? 0.5 : 0.225, 0); parts.push(trunk);
  if (dead) { const r = R(41); for (let k = 0; k < 9; k++) { const y = 0.35 + k * 0.07, L = 0.12 + r() * 0.16, b = new THREE.CylinderGeometry(0.002, 0.008, L, 4); b.translate(0, L / 2, 0); b.rotateZ(1.0 + r() * 0.9); b.rotateY(r() * 2 * PI); b.translate(0, y, 0); parts.push(b); } }
  else { const tiers = lo ? 3 : 6; for (let k = 0; k < tiers; k++) { const u = k / tiers, rad = (0.26 - 0.2 * u) * (lo ? 1.05 : 1), hh = (lo ? 0.42 : 0.3) - 0.08 * u, y = 0.16 + u * 0.78;
      const c = new THREE.ConeGeometry(rad, hh, seg, 1, true); const p = c.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { if (p.getY(i) < -hh / 2 + 1e-4) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, p.getY(i) - 0.035 * (0.5 + 0.5 * Math.sin(a * 5 + k))); const rr = 1 + 0.12 * Math.sin(a * 7 + k * 2); p.setX(i, p.getX(i) * rr); p.setZ(i, p.getZ(i) * rr); } }
      c.computeVertexNormals(); c.rotateY(k * 0.7); c.translate(0, y + hh / 2, 0); parts.push(c); } }
  const g = mergeGeometries(parts.map((q) => { const n = q.index ? q.toNonIndexed() : q; for (const a of Object.keys(n.attributes)) if (!['position', 'normal'].includes(a)) n.deleteAttribute(a); return n; }), false)!;
  // vertex colour: trunk part dark brown, needles dark green with lighter tips
  const p = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(p.count * 3), A = new THREE.Color(dead ? '#3e3a36' : '#16241a'), B = new THREE.Color(dead ? '#5a544c' : '#24382a'), T = new THREE.Color('#2a1f18');
  for (let i = 0; i < p.count; i++) { const rr = Math.hypot(p.getX(i), p.getZ(i)), y = p.getY(i), c = !dead && rr < 0.035 && y < 0.45 ? T : A.clone().lerp(B, Math.min(1, rr / 0.25)); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
}
const pineMat = () => new THREE.MeshStandardMaterial({vertexColors: true, roughness: 1, flatShading: true});
/** the forest. shake(x, z) -> sway amplitude (rad) for the trees in SHAKE_BOX (the giant pushing through, the booms); t = seconds (wind) */
export const Forest: React.FC<{t?: number; shake?: (x: number, z: number) => number; far?: boolean}> = ({t = 0, shake, far = true}) => {
  const o = useMemo(() => {
    const P = pines(), mat = pineMat(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), E = new THREE.Euler();
    const mk = (list: Pine[], lo: boolean, dead: boolean) => { const im = new THREE.InstancedMesh(pineGeo(lo, dead), mat, Math.max(1, list.length)); im.count = list.length;
      list.forEach((q, i) => { E.set(q.lean, q.ry, q.lean * 0.6); Q.setFromEuler(E); S.set(q.h * q.s * 0.62, q.h, q.h * q.s * 0.62); V.set(q.x, q.y - 0.3, q.z); M.compose(V, Q, S); im.setMatrixAt(i, M); });
      im.instanceMatrix.needsUpdate = true; im.castShadow = !lo; im.receiveShadow = true; im.frustumCulled = false; return im; };
    const nearStatic = P.filter((q) => q.near && !inShake(q.x, q.z)), dyn = P.filter((q) => inShake(q.x, q.z)), farL = P.filter((q) => !q.near && !inShake(q.x, q.z));
    const g = new THREE.Group(), farG = new THREE.Group();
    g.add(mk(nearStatic.filter((q) => !q.dead), false, false), mk(nearStatic.filter((q) => q.dead), false, true));
    farG.add(mk(farL.filter((q) => !q.dead), true, false), mk(farL.filter((q) => q.dead), true, true));
    const dynA = dyn.filter((q) => !q.dead), dynD = dyn.filter((q) => q.dead), imA = mk(dynA, false, false), imD = mk(dynD, false, true); g.add(imA, imD);
    return {g, farG, dyn: [[imA, dynA], [imD, dynD]] as [THREE.InstancedMesh, Pine[]][], M, Q, S, V, E};
  }, []);
  { const {M, Q, S, V, E} = o; for (const [im, list] of o.dyn) { list.forEach((q, i) => { const a = (shake ? shake(q.x, q.z) : 0), w = 0.012 * Math.sin(t * 0.9 + q.x * 0.1);
      const sx = Math.sin(t * 7.5 + q.x * 1.3 + q.z) * a + w, sz = Math.sin(t * 6.1 + q.z * 1.7) * a * 0.8;
      E.set(q.lean + sx, q.ry, q.lean * 0.6 + sz, 'ZXY'); Q.setFromEuler(E); S.set(q.h * q.s * 0.62, q.h, q.h * q.s * 0.62); V.set(q.x, q.y - 0.3, q.z); M.compose(V, Q, S); im.setMatrixAt(i, M); }); im.instanceMatrix.needsUpdate = true; } }
  return <><primitive object={o.g} />{far && <primitive object={o.farG} />}</>;
};
export function forestSolids(): SBox[] { return pines().filter((q) => q.near && outside(q.x, q.z) < 40).map((q) => [q.x - 0.5 * q.s, q.x + 0.5 * q.s, 0, q.h * 0.5, q.z - 0.5 * q.s, q.z + 0.5 * q.s, 'pine'] as SBox); }

// ------------------------------------------------------------------ sky, moon, mist, lamp glows, practical lights
export const MOON_DIR = new THREE.Vector3(-0.43, 0.23, -0.87).normalize();   // north-west, ~13 deg up: over the forest seen from Elm St
export const NightSky: React.FC<{cam: THREE.Vector3; moon?: number}> = ({cam, moon = 1}) => {
  const o = useMemo(() => { const g = new THREE.Group();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1450, 64, 32), new THREE.MeshBasicMaterial({map: nightDomeTex(), side: THREE.BackSide, fog: false, depthWrite: false})); dome.renderOrder = -10; g.add(dome);
    const mm = new THREE.Mesh(new THREE.CircleGeometry(46, 64), new THREE.MeshBasicMaterial({map: moonTex(), fog: false, depthWrite: false, transparent: true, color: new THREE.Color(1.25, 1.25, 1.3)})); mm.renderOrder = -9;
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), new THREE.MeshBasicMaterial({map: GLOW(), color: '#8ea8e8', transparent: true, opacity: 0.55, depthWrite: false, fog: false, blending: THREE.AdditiveBlending})); halo.renderOrder = -9;
    const halo2 = new THREE.Mesh(new THREE.PlaneGeometry(150, 150), new THREE.MeshBasicMaterial({map: GLOW(), color: '#dfe8ff', transparent: true, opacity: 0.6, depthWrite: false, fog: false, blending: THREE.AdditiveBlending})); halo2.renderOrder = -9;
    const mg = new THREE.Group(); mg.add(halo, halo2, mm); mm.position.z = 1; halo2.position.z = 0.5; mg.position.copy(MOON_DIR.clone().multiplyScalar(1300)); mg.lookAt(0, 0, 0); g.add(mg);
    return {g, mm, halo, halo2}; }, []);
  o.g.position.copy(cam); (o.mm.material as THREE.MeshBasicMaterial).opacity = moon; (o.halo.material as THREE.MeshBasicMaterial).opacity = 0.55 * moon; (o.halo2.material as THREE.MeshBasicMaterial).opacity = 0.6 * moon;
  return <primitive object={o.g} />;
};
/** ground mist: soft billboards (always face the camera), drifting. area = where (centre + radius); dense = 0..1 */
export const Mist: React.FC<{cam: THREE.Vector3; t: number; c?: V3; r?: number; n?: number; op?: number; col?: string; y?: number}> = ({cam, t, c = [0, 0, -60], r = 90, n = 260, op = 0.16, col = '#8496c0', y = 1.2}) => {
  const o = useMemo(() => { const rr = R(31 + n), im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: mistTex(), color: col, transparent: true, opacity: op, depthWrite: false}), n);
    const seeds = Array.from({length: n}, () => ({a: rr() * 2 * PI, d: Math.sqrt(rr()) * r, s: 8 + rr() * 14, h: rr() * 2.5, v: 0.3 + rr() * 0.6})); im.frustumCulled = false; im.renderOrder = 3; return {im, seeds}; }, [n, r, op, col]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), D = new THREE.Vector3();
  o.seeds.forEach((s, i) => { const x = c[0] + Math.cos(s.a) * s.d + ((t * s.v + i * 7) % 40) - 20, z = c[2] + Math.sin(s.a) * s.d; V.set(x, hgt(x, z) + y + s.h, z);
    D.set(cam.x - V.x, 0, cam.z - V.z); const ry = Math.atan2(D.x, D.z); Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry); S.set(s.s * 1.8, s.s * 0.55, 1); M.compose(V, Q, S); o.im.setMatrixAt(i, M); });
  o.im.instanceMatrix.needsUpdate = true; return <primitive object={o.im} />;
};
/** halos round the street lamps + porch lights (one draw call) */
export const StreetGlows: React.FC<{extra?: V3[]; k?: number}> = ({extra = [], k = 1}) => {
  const o = useMemo(() => { const pts = [...lamps().map(([x, , z]) => [x, LAMP_Y + 0.22, z] as V3), ...elmLots().filter((L) => L.porch).map((L) => porchLight(L, 0.35)), ...extra];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3));
    const m = new THREE.PointsMaterial({map: GLOW(), color: '#ffcf80', size: 3.2, sizeAttenuation: true, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending});
    return new THREE.Points(g, m); }, [extra.length]);
  (o.material as THREE.PointsMaterial).opacity = 0.85 * k; return <primitive object={o} />;
};
/** N warm point lights, moved every frame to the N lamps nearest `at` (the light count never changes, so no shader rebuilds) */
export const NearLamps: React.FC<{at: THREE.Vector3; n?: number; extra?: V3[]; i?: number}> = ({at, n = 6, extra = [], i = 22}) => {
  const all = useMemo(() => [...lamps().map(([x, , z]) => [x, LAMP_Y + 0.1, z] as V3), ...elmLots().filter((L) => L.porch).map((L) => porchLight(L, 0.35)), ...extra], [extra.length]);
  const pick = all.map((p) => [p, Math.hypot(p[0] - at.x, p[2] - at.z)] as [V3, number]).sort((a, b) => a[1] - b[1]).slice(0, n);
  return <>{Array.from({length: n}, (_, k) => { const p = pick[k]?.[0] ?? [0, -50, 0]; return <pointLight key={k} position={p} intensity={i} distance={16} decay={1.6} color="#ffc878" />; })}</>;
};
export function townSolids(): SBox[] {
  const o: SBox[] = [];
  for (const L of elmLots()) { const h = L.floors * 2.8 + 2.8; o.push([L.x - L.w / 2, L.x + L.w / 2, 0, h, L.z - L.d / 2, L.z + L.d / 2, 'elm ' + L.idx]); }
  for (const L of gridLots()) { if (L.tree) continue; const h = L.floors * 2.8 + 2.6; o.push([L.x - L.w / 2, L.x + L.w / 2, 0, h, L.z - 4, L.z + 4, 'grid']); }
  for (const T of townTrees()) o.push([T.p[0] - 0.3, T.p[0] + 0.3, 0, 2.6 * T.s, T.p[2] - 0.3, T.p[2] + 0.3, 'tree']);
  for (const [x, , z] of lamps()) o.push([x - 0.12, x + 0.12, 0, LAMP_Y + 0.6, z - 0.12, z + 0.12, 'lamp']);
  o.push([WATER_TOWER[0] - 5, WATER_TOWER[0] + 5, 17.5, 27, WATER_TOWER[2] - 5, WATER_TOWER[2] + 5, 'water tower']);
  return o;
}
