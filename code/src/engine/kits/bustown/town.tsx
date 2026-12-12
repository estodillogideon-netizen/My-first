// ENGINE kit bustown/town (2026-12-09, 11_bus): PINE HOLLOW — a foggy, realistic small town at 3 AM.
// MAPLE STREET runs along x at z = 0 (road |z| < 4, curbs, sidewalks to 6.2, a grass verge with power poles to 7.6, picket fences, yards).
// Houses: two storeys, muted paint, porches, REAL window openings with a shallow lit/dark room behind each one, so a person can stand
// in any window (the "someone in every window" shot). North row: front wall z = +12, faces -z (Eli's house = hollow KaiHouse at x = 0).
// South row: front wall z = -12, faces +z. Power poles + sagging wires + mostly dead cobra-head street lights, bare trees, a dark tree
// line behind the yards, the Maple Street BUS STOP covered in missing-kid posters, a playground, kids' bikes left on lawns.
// <PineHollow rooms={0..1} lit={0..1} /> is static (merged per material); rooms / lit only change material intensities per frame.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Bag, wbox, gableRoof} from '../suburb/suburb';
import {hollowMats, meshesOf, porch, GLOW} from '../hollow/town';
import {KH} from '../hollow/houses';
import type {Label} from '../sky/sky';

export type V3 = [number, number, number];
type SBox = [number, number, number, number, number, number, string];
const PI = Math.PI;
const R = (s: number) => { s = Math.abs(s) || 1; return () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647); };
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ------------------------------------------------------------------ layout
export const ST = {road: 4, walk: 6.2, verge: 7.6, front: 12, x0: -190, x1: 190};
/** Eli's house (hollow KaiHouse, native position): x 0, centre z 17, front wall z 12 */
export const ELI = {x: 0, z: 17};
export const elw = (p: V3): V3 => [ELI.x + p[0], p[1], ELI.z + p[2]];
/** the bus stop on the south sidewalk */
export const STOP = {x: -46, z: -5.5};
/** the playground lot (south row) */
export const PLAY = {x: 60, z: -20};
/** row: 'mn' / 'ms' = Maple St north / south; 'bn' 'fn' = the back street north (Birch St, z +45): near + far side; 'bs' 'fs' = south (Oak St, z -45).
 *  fz = front wall z, yard = metres from the front wall to the fence / sidewalk */
export type Lot = {idx: number; row: 'mn' | 'ms' | 'bn' | 'fn' | 'bs' | 'fs'; x: number; z: number; ry: number; side: 1 | -1; fz: number; yard: number; w: number; d: number; wall: string; roof: string; door: string; trim: string; gableFront: boolean; porch: boolean; lit: boolean[]; curtain: boolean[];
  /** 2026-12-12 (15_snowmen): planks = false: no nailed-shut windows; deep[i] = depth of the room behind window i (default 1.5) */ planks?: boolean; deep?: number[]};
const WALLS = ['#6b7a86', '#8a8a70', '#7a5a52', '#a89f8a', '#5d6b5a', '#8f949a', '#c8bfa8', '#4f5a66', '#9a8670', '#6e6a78'];
const ROOFS = ['#2e3034', '#3a3330', '#2c3438', '#34302c', '#26292e'];
const DOORS = ['#5a2a24', '#2a3a34', '#1e2a3a', '#4a3a2a', '#3a2a3a', '#6a5a3a'];
/** the back streets (Birch St north, Oak St south): centre |z|, half width */
export const BACK = {z: 45, road: 4};
/** window slots of a house (local; front wall z = -d/2): lower left/right, upper left/right */
export const winSlots = (w: number) => [{lx: -w * 0.29, y0: 1.4, y1: 2.8, ww: 1.5}, {lx: w * 0.29, y0: 1.4, y1: 2.8, ww: 1.5}, {lx: -w * 0.29, y0: 4.25, y1: 5.65, ww: 1.4}, {lx: w * 0.29, y0: 4.25, y1: 5.65, ww: 1.4}];
let _lots: Lot[] | null = null;
const STEP = 13;
export function lots(): Lot[] {
  if (_lots) return _lots; const o: Lot[] = []; let idx = 0;
  // [row, x positions, front wall z, faces (-1 = -z, +1 = +z), yard]
  const xs = (a: number) => { const q: number[] = []; for (let x = a; x < 186; x += STEP) q.push(x); return q; };
  const maple = [...Array.from({length: 13}, (_, k) => -15 - STEP * k).reverse(), ...Array.from({length: 13}, (_, k) => 15 + STEP * k)].filter((x) => x > -186 && x < 186);
  const ROWS: [Lot['row'], number[], number, 1 | -1, number][] = [
    ['mn', maple, ST.front, -1, ST.front - ST.verge], ['ms', xs(-182.5).filter((x) => Math.abs(x - PLAY.x) > 12), -ST.front, 1, ST.front - ST.verge],
    ['bn', xs(-178), BACK.z - BACK.road - 6, 1, 5], ['fn', xs(-184), BACK.z + BACK.road + 4.5, -1, 3.3],
    ['bs', xs(-180), -(BACK.z - BACK.road - 6), -1, 5], ['fs', xs(-176), -(BACK.z + BACK.road + 4.5), 1, 3.3]];
  for (const [row, X, fz, dir, yard] of ROWS) for (const x of X) {
    const r = R(idx * 97 + 13); for (let q = 0; q < 4; q++) r();
    const w = 9.4 + r() * 2.2, d = 9 + r() * 1.2, back = row === 'bn' || row === 'fn' || row === 'bs' || row === 'fs';
    o.push({idx: idx++, row, x, z: fz - dir * d / 2, ry: dir < 0 ? 0 : PI, side: fz > 0 ? 1 : -1, fz, yard, w, d, wall: WALLS[Math.floor(r() * WALLS.length)], roof: ROOFS[Math.floor(r() * ROOFS.length)],
      door: DOORS[Math.floor(r() * DOORS.length)], trim: r() < 0.7 ? 'trim' : 'paint:#d8d2c2', gableFront: r() < 0.45, porch: r() < (back ? 0.5 : 0.8),
      lit: [r() < (back ? 0.1 : 0.25), r() < (back ? 0.08 : 0.2), r() < (back ? 0.12 : 0.3), r() < (back ? 0.12 : 0.3)], curtain: [r() < 0.6, r() < 0.6, r() < 0.5, r() < 0.5]});
  }
  return (_lots = o);
}
/** local (house) -> world */
export const lotW = (L: {x: number; z: number; ry: number}, lx: number, y: number, lz: number): V3 => { const cs = Math.cos(L.ry), sn = Math.sin(L.ry); return [L.x + lx * cs + lz * sn, y, L.z - lx * sn + lz * cs]; };
/** where a person stands in a window (world), facing the street; slot 0..3 */
export const windowSpot = (L: Lot, slot: number): {p: V3; ry: number} => { const s = winSlots(L.w)[slot], floor = slot < 2 ? 0.5 : 3.5;
  return {p: lotW(L, s.lx, floor, -L.d / 2 + 0.55), ry: L.ry + PI}; };
/** the front-door step of a lot (world) and the heading out to the street */
export const doorSpot = (L: Lot): {p: V3; ry: number} => ({p: lotW(L, 0, 0.5, -L.d / 2 - 0.3), ry: L.ry + PI});
export const POLES_X = (() => { const o: number[] = []; for (let x = -176; x < 190; x += 32) o.push(x); return o; })();
export const POLE_Z = -6.9;
/** 2026-12-10 (12_fly): verge trees (by x) a story leaves out for a clear camera line; the other trees keep their exact places */
export const SKIP_VERGE: number[] = [];
/** street lights on the poles (arm toward the road). Only LIVE ones glow (the rest are dead) */
export const LIGHT_LIVE = [-16, 16, 80];
export const lightHead = (x: number): V3 => [x, 7.05, POLE_Z + 2.2];

// ------------------------------------------------------------------ textures
export function posterTex(i: number, name?: string, age?: number) {
  const r = R(i * 53 + 7), [c, g] = cv(240, 320), paper = ['#f2eee2', '#ece6d2', '#f4f0e8', '#e8e0c8'][i % 4];
  g.fillStyle = paper; g.fillRect(0, 0, 240, 320);
  g.fillStyle = '#b8201c'; g.font = '900 46px "Archivo Black", "Arial Black", sans-serif'; g.textAlign = 'center'; g.fillText('MISSING', 120, 52);
  // photo: a kid's head + shoulders, black and white
  g.fillStyle = '#9a9a96'; g.fillRect(40, 66, 160, 150); const sk = 120 + Math.floor(r() * 90); g.fillStyle = `rgb(${sk},${sk},${sk - 6})`;
  g.fillRect(84, 96, 72, 72); g.fillStyle = `rgb(${40 + r() * 50},${40 + r() * 40},${40 + r() * 40})`; g.fillRect(80, 88, 80, 20 + r() * 14);
  g.fillStyle = '#1e1e1e'; g.fillRect(102, 124, 8, 10); g.fillRect(130, 124, 8, 10); g.fillRect(108, 148, 24, 4);
  g.fillStyle = `rgb(${70 + r() * 90},${70 + r() * 90},${70 + r() * 90})`; g.fillRect(62, 172, 116, 44);
  const NAMES = ['EMMA', 'LIAM', 'NOAH', 'AVA', 'MASON', 'ZOE', 'ETHAN', 'LILY', 'JACK', 'MILA', 'OWEN', 'RUBY', 'LEO', 'NORA', 'SAM', 'IVY', 'MAX', 'CHLOE', 'ALEX', 'MAYA'];
  g.fillStyle = '#1e1e1e'; g.font = '800 26px Arial, sans-serif'; g.fillText(name ?? (NAMES[i % NAMES.length] + ' ' + String.fromCharCode(65 + Math.floor(r() * 26)) + '.'), 120, 246);
  g.font = '600 18px Arial, sans-serif'; { const ag = 7 + Math.floor(r() * 9); g.fillText('AGE ' + (age ?? ag) + '  ·  LAST SEEN 3:00 AM', 120, 272); }
  g.font = '500 15px Arial, sans-serif'; g.fillText('PLEASE CALL 555-01' + (10 + i % 89), 120, 298);
  // age: yellowed, creased, water stains
  for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(120,90,40,${0.04 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * 240, r() * 320, 20 + r() * 60, 14 + r() * 40, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 160 + (r() - 0.5) * 30); g.lineTo(240, 160 + (r() - 0.5) * 30); g.stroke();
  return ctex(c);
}
let _posters: THREE.Texture[] | null = null;
export const POSTERS = () => (_posters ??= Array.from({length: 24}, (_, i) => posterTex(i)));
function signTex2(txt: string) { const [c, g] = cv(512, 128); g.fillStyle = '#1f5a3a'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#e8e8e0'; g.lineWidth = 6; g.strokeRect(6, 6, 500, 116);
  g.fillStyle = '#f2f2ea'; g.font = '700 72px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 68); return ctex(c); }

// ------------------------------------------------------------------ builders
/** a wall panel in the local x/y plane at local z, with rectangular holes: w = width (centred on lx0), holes [x0, x1, y0, y1] */
function holeWall(put: (k: string, g: THREE.BufferGeometry, lx: number, ly: number, lz: number) => void, key: string, x0: number, x1: number, y0: number, y1: number, z: number, t: number, holes: [number, number, number, number][]) {
  const ys = [...new Set([y0, y1, ...holes.flatMap((h) => [h[2], h[3]])].filter((y) => y >= y0 && y <= y1))].sort((a, b) => a - b);
  for (let i = 0; i + 1 < ys.length; i++) { const a = ys[i], b = ys[i + 1], cut = holes.filter((h) => h[2] <= a + 1e-6 && h[3] >= b - 1e-6).map((h) => [h[0], h[1]] as [number, number]).sort((p, q) => p[0] - q[0]);
    let x = x0; for (const [c0, c1] of [...cut, [x1, x1] as [number, number]]) { if (c0 - x > 0.01) put(key, wbox(c0 - x, b - a, t), (x + c0) / 2, (a + b) / 2, z); x = Math.max(x, c1); } }
}
/** one street house: shell with real window openings + a shallow room box behind each window */
export function house(bag: Bag, L: Lot) {
  const {w, d} = L, hw = w / 2, hd = d / 2, F = 0.5, C1 = 3.3, U = 3.5, top = 6.5, t = 0.14;
  const cs = Math.cos(L.ry), sn = Math.sin(L.ry);
  const put = (k: string, g: THREE.BufferGeometry, lx: number, ly: number, lz: number, ry = 0) => bag.add(k, g, L.x + lx * cs + lz * sn, ly, L.z - lx * sn + lz * cs, L.ry + ry);
  const SID = 'siding:' + L.wall, slots = winSlots(w), door: [number, number, number, number] = [-0.55, 0.55, F, 2.75];
  const holes: [number, number, number, number][] = [door, ...slots.map((s) => [s.lx - s.ww / 2, s.lx + s.ww / 2, s.y0, s.y1] as [number, number, number, number])];
  put('stone', wbox(w + 0.2, F, d + 0.2), 0, F / 2, 0);
  holeWall(put, SID, -hw, hw, F, top, -hd + t / 2, t, holes);
  put(SID, wbox(w, top - F, t), 0, (top + F) / 2, hd - t / 2); put(SID, wbox(t, top - F, d), -hw + t / 2, (top + F) / 2, 0); put(SID, wbox(t, top - F, d), hw - t / 2, (top + F) / 2, 0);
  // inside: a dark interior behind the door, floors
  put('room0', wbox(w - 0.4, 0.04, d - 0.4), 0, F + 0.02, 0); put('room0', wbox(w - 0.4, 0.2, d - 0.4), 0, C1 + 0.1, 0); put('room0', wbox(1.4, 2.4, 0.06), 0, F + 1.2, -hd + 1.6);
  // a room box behind every window (back + sides + floor + ceiling), lit or dark; curtains; frames, sills, mullions
  slots.forEach((s, i) => { const fl = i < 2 ? F : U, ce = i < 2 ? C1 : top - 0.2, key = L.lit[i] ? 'roomLit' : 'roomDark', bw = s.ww + 1.6, dz = L.deep?.[i] ?? 1.5, zb = -hd + t + dz;
    put(key, wbox(bw, ce - fl, 0.05), s.lx, (fl + ce) / 2, zb); for (const sx of [-1, 1]) put(key, wbox(0.05, ce - fl, dz), s.lx + sx * bw / 2, (fl + ce) / 2, -hd + t + dz / 2);
    put('floorIn', wbox(bw, 0.04, dz), s.lx, fl + 0.02, -hd + t + dz / 2); put(key, wbox(bw, 0.04, dz), s.lx, ce, -hd + t + dz / 2);
    if (L.curtain[i]) for (const sx of [-1, 1]) put(L.lit[i] ? 'curtLit' : 'curtDark', wbox(0.45, s.y1 - s.y0 + 0.4, 0.04), s.lx + sx * (s.ww / 2 - 0.12), (s.y0 + s.y1) / 2, -hd + t + 0.12);
    put('wglass', wbox(s.ww, s.y1 - s.y0, 0.02), s.lx, (s.y0 + s.y1) / 2, -hd + t / 2);
    put(L.trim, wbox(s.ww + 0.24, 0.12, 0.12), s.lx, s.y1 + 0.06, -hd - 0.03); put(L.trim, wbox(s.ww + 0.3, 0.08, 0.2), s.lx, s.y0 - 0.04, -hd - 0.06);
    for (const sx of [-1, 1]) put(L.trim, wbox(0.1, s.y1 - s.y0, 0.1), s.lx + sx * (s.ww / 2 + 0.05), (s.y0 + s.y1) / 2, -hd - 0.02);
    put(L.trim, wbox(0.05, s.y1 - s.y0, 0.04), s.lx, (s.y0 + s.y1) / 2, -hd + 0.01); put(L.trim, wbox(s.ww, 0.05, 0.04), s.lx, (s.y0 + s.y1) / 2 + 0.12, -hd + 0.01);
    put('shutter:' + (L.wall === '#4f5a66' ? '#2a2a2e' : '#2e3a36'), wbox(0.42, s.y1 - s.y0 + 0.1, 0.05), s.lx - s.ww / 2 - 0.36, (s.y0 + s.y1) / 2, -hd - 0.05);
    put('shutter:' + (L.wall === '#4f5a66' ? '#2a2a2e' : '#2e3a36'), wbox(0.42, s.y1 - s.y0 + 0.1, 0.05), s.lx + s.ww / 2 + 0.36, (s.y0 + s.y1) / 2, -hd - 0.05); });
  // parents nailed their kids' windows shut: rough planks across some upstairs windows (Maple St)
  if (L.planks !== false && (L.row === 'mn' || L.row === 'ms') && !(L.row === 'mn' && Math.abs(L.x + 15) < 1)) { const rb = R(L.idx * 5 + 2); for (const i of [2, 3]) if (rb() < 0.5) { const sl = slots[i];
    for (let k = 0; k < 3; k++) put('plank', wbox(sl.ww + 0.35, 0.16, 0.035), sl.lx, sl.y0 + 0.25 + k * (sl.y1 - sl.y0 - 0.4) / 2 + (rb() - 0.5) * 0.08, -hd - 0.09, 0); } }
  // the door + frame (Maple St doors are drawn by <TownDoors> so they can open)
  if (L.row !== 'mn' && L.row !== 'ms') put('door:' + L.door, wbox(1.08, 2.23, 0.06), 0, F + 1.12, -hd + 0.06); 
  for (const sx of [-1, 1]) put(L.trim, wbox(0.14, 2.35, 0.12), sx * 0.62, F + 1.15, -hd - 0.03); put(L.trim, wbox(1.5, 0.18, 0.14), 0, 2.85, -hd - 0.04);
  // corner boards, frieze, roof
  for (const [x, z] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) put(L.trim, wbox(0.2, top - F, 0.2), x, (top + F) / 2, z);
  put(L.trim, wbox(w + 0.2, 0.22, 0.1), 0, top - 0.1, -hd - 0.04); put(L.trim, wbox(w + 0.2, 0.16, 0.08), 0, U - 0.12, -hd - 0.04);
  if (L.gableFront) { put('roof:' + L.roof, gableRoof(d, w, 3.4, 0.45), 0, top, 0, PI / 2);
    const tri = new THREE.Shape([new THREE.Vector2(-hw, 0), new THREE.Vector2(hw, 0), new THREE.Vector2(0, 3.3)]), tg = new THREE.ExtrudeGeometry(tri, {depth: t, bevelEnabled: false}); tg.translate(0, 0, -t / 2);
    put(SID, tg, 0, top, -hd + t / 2 - 0.02); put(SID, tg.clone(), 0, top, hd - t / 2 + 0.02); put('wglassD', wbox(0.7, 0.9, 0.04), 0, top + 1.2, -hd - 0.03); put(L.trim, wbox(0.9, 1.1, 0.05), 0, top + 1.2, -hd - 0.01); }
    // 2026-12-10: the siding gables sat exactly on gableRoof's own end triangles (z-fighting stripes in close-ups): pushed 2 cm out
  else put('roof:' + L.roof, gableRoof(w, d, 3.0, 0.5), 0, top, 0);
  put('brick:#6a3a30', wbox(0.9, 3.6, 0.9), hw * 0.55, top + 1.6, hd * 0.4); put('stone', wbox(1.05, 0.18, 1.05), hw * 0.55, top + 3.45, hd * 0.4);
  if (L.porch) porch(bag, {x: L.x, z: L.z, ry: L.ry, w, d}, Math.min(5.4, w * 0.5), 2.3, F, 'roof:' + L.roof);
  else for (let k = 0; k < 3; k++) put('stone', wbox(1.6, 0.16, 0.32), 0, F - 0.1 - k * 0.15, -hd - 0.16 - k * 0.3);
  // front path to the fence gate
  const pathLen = L.yard - (L.porch ? 2.3 + 0.9 : 0.9); if (pathLen > 0.2) put('path', wbox(1.2, 0.06, pathLen), 0, 0.04, -hd - (L.porch ? 3.2 : 1.0) - pathLen / 2);
}
function picket(bag: Bag, x0: number, x1: number, z: number, gaps: number[]) {
  for (let x = x0; x < x1; x += 0.3) { if (gaps.some((gx) => Math.abs(x - gx) < 0.75)) continue; bag.add('fence', wbox(0.1, 0.95, 0.05), x, 0.5, z); bag.add('fence', new THREE.ConeGeometry(0.075, 0.13, 4), x, 1.04, z, PI / 4); }
  for (const y of [0.32, 0.76]) { let a = x0; for (const gx of [...gaps.filter((g) => g > x0 && g < x1).sort((p, q) => p - q), x1 + 0.75]) { const b = gx - 0.75; if (b - a > 0.1) bag.add('fence', wbox(b - a, 0.07, 0.05), (a + b) / 2, y, z - Math.sign(z) * 0.05); a = gx + 0.75; } }
}
/** a bare dead tree: trunk + 3 levels of forking branches (deterministic per seed) */
function deadTree(bag: Bag, x: number, z: number, s: number, seed: number) {
  const r = R(seed * 7 + 3), branch = (p: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, lvl: number) => {
    const g = new THREE.CylinderGeometry(rad * 0.6, rad, len, 6); g.translate(0, len / 2, 0); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    g.applyQuaternion(q); bag.add('treeBark', g, p.x, p.y, p.z); const end = p.clone().addScaledVector(dir.clone().normalize(), len);
    if (lvl >= 3) return; const n = lvl === 0 ? 4 : 3;
    for (let k = 0; k < n; k++) { const a = r() * 2 * PI, tilt = 0.45 + r() * 0.6, nd = new THREE.Vector3(Math.cos(a) * Math.sin(tilt), Math.cos(tilt), Math.sin(a) * Math.sin(tilt)).lerp(dir.clone().normalize(), 0.35);
      branch(end.clone().addScaledVector(dir.clone().normalize(), -len * (0.1 + r() * 0.3)), nd, len * (0.55 + r() * 0.2), rad * 0.55, lvl + 1); } };
  branch(new THREE.Vector3(x, 0, z), new THREE.Vector3((r() - 0.5) * 0.15, 1, (r() - 0.5) * 0.15), 3.6 * s, 0.22 * s, 0);
}
/** a kid's bike lying on its side on a lawn */
function bike(bag: Bag, x: number, z: number, ry: number, col: string) {
  const cs = Math.cos(ry), sn = Math.sin(ry), W = (lx: number, lz: number) => new THREE.Vector3(x + lx * cs + lz * sn, 0.06, z - lx * sn + lz * cs);
  for (const lx of [-0.45, 0.45]) { const t = new THREE.TorusGeometry(0.28, 0.035, 6, 18); t.rotateX(PI / 2); const p = W(lx, 0); bag.add('tire', t, p.x, 0.04, p.z); }
  const tube = (a: [number, number], b: [number, number]) => { const A = W(...a), B = W(...b), L = A.distanceTo(B), g = new THREE.CylinderGeometry(0.022, 0.022, L, 5); g.translate(0, L / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize())); bag.add('paint:' + col, g, A.x, A.y, A.z); };
  tube([-0.45, 0], [0, 0.3]); tube([0, 0.3], [0.45, 0]); tube([-0.45, 0], [0.05, -0.05]); tube([0.05, -0.05], [0, 0.3]); tube([0.45, 0], [0.35, 0.35]); tube([0.25, 0.35], [0.45, 0.35]);
}
/** power pole + crossarm + insulators + a cobra-head street light */
function pole(bag: Bag, x: number) {
  bag.add('pole', new THREE.CylinderGeometry(0.13, 0.17, 9.2, 8), x, 4.6, POLE_Z);
  bag.add('wood', wbox(0.12, 0.12, 2.4), x, 8.3, POLE_Z); bag.add('wood', wbox(0.1, 0.1, 1.2), x, 8.0, POLE_Z + 0.4, 0, 0.6);
  for (const dz of [-1.05, 0, 1.05]) bag.add('insul', new THREE.CylinderGeometry(0.05, 0.06, 0.18, 8), x, 8.45, POLE_Z + dz);
  bag.add('metal', new THREE.CylinderGeometry(0.045, 0.045, 2.3, 6), x, 7.1, POLE_Z + 1.1, 0, PI / 2 - 0.06);
  bag.add('metal', wbox(0.36, 0.14, 0.7, 0.05), x, 7.0, POLE_Z + 2.2); bag.add(LIGHT_LIVE.some((l) => Math.abs(l - x) < 1) ? 'lampLive' : 'lampDead', wbox(0.3, 0.05, 0.56), x, 6.92, POLE_Z + 2.2);
  bag.add('metal', new THREE.CylinderGeometry(0.18, 0.18, 0.5, 10), x, 6.4, POLE_Z - 0.2);   // transformer can
}
/** sagging wire from a to b (world), as thin segments */
function wire(bag: Bag, a: V3, b: V3, sag: number) {
  const N = 12; let p = new THREE.Vector3(...a);
  for (let k = 1; k <= N; k++) { const u = k / N, q = new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u);
    const L = p.distanceTo(q), g = new THREE.CylinderGeometry(0.012, 0.012, L, 4); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize()));
    bag.add('wire', g, p.x, p.y, p.z); p = q; }
}
/** the bus-stop shelter: posts, roof, back + side boards: posters are labels */
function busStop(bag: Bag, labels: Label[]) {
  const {x, z} = STOP, W = 3.6, D = 1.4, H = 2.5;
  for (const [dx, dz] of [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]]) bag.add('metal', wbox(0.08, H, 0.08), x + dx, H / 2, z + dz);
  bag.add('wood', wbox(W + 0.3, 0.1, D + 0.4), x, H + 0.05, z); bag.add('roof:#2a2c30', wbox(W + 0.4, 0.06, D + 0.5), x, H + 0.13, z);
  bag.add('wood', wbox(W, 2.0, 0.06), x, 1.15, z - D / 2); for (const sx of [-1, 1]) bag.add('wood', wbox(0.06, 2.0, D), x + sx * W / 2, 1.15, z);
  bag.add('wood', wbox(W - 0.4, 0.06, 0.4), x, 0.48, z - D / 2 + 0.25); for (const sx of [-1, 1]) bag.add('metal', wbox(0.05, 0.46, 0.3), x + sx * (W / 2 - 0.4), 0.24, z - D / 2 + 0.25);
  // the sign post: MAPLE ST + a bus-stop plate
  bag.add('metal', new THREE.CylinderGeometry(0.04, 0.04, 3.0, 8), x + W / 2 + 0.6, 1.5, z + D / 2 + 0.1);
  labels.push({tex: signTex2('MAPLE ST'), w: 1.1, h: 0.27, p: [x + W / 2 + 0.6, 2.85, z + D / 2 + 0.13], ry: 0});
  // posters: covering the back board (both faces), the sides, the posts: so many you can't see the wood
  const r = R(91), T = POSTERS(); let n = 0; const P = (px: number, py: number, pz: number, ry: number, s = 1) => { const tex = T[n++ % T.length]; labels.push({tex, w: 0.3 * s, h: 0.4 * s, p: [px, py, pz], ry, rx: 0}); };
  for (let row = 0; row < 6; row++) for (let col = 0; col < 13; col++) P(x - W / 2 + 0.16 + col * 0.275 + (r() - 0.5) * 0.06, 0.38 + row * 0.33 + (r() - 0.5) * 0.06, z - D / 2 + 0.035 + (row + col) % 3 * 0.002, 0, 0.95 + r() * 0.15);
  for (let row = 0; row < 6; row++) for (let col = 0; col < 13; col++) P(x - W / 2 + 0.16 + col * 0.275 + (r() - 0.5) * 0.06, 0.38 + row * 0.33 + (r() - 0.5) * 0.06, z - D / 2 - 0.035 - (row + col) % 3 * 0.002, PI, 0.95 + r() * 0.15);
  for (const sx of [-1, 1]) for (let row = 0; row < 6; row++) for (let col = 0; col < 5; col++) P(x + sx * (W / 2 + 0.035 + (row + col) % 3 * 0.002), 0.38 + row * 0.33 + (r() - 0.5) * 0.05, z - D / 2 + 0.16 + col * 0.28, sx * PI / 2, 0.95 + r() * 0.12);
  for (const sx of [-1, 1]) for (let row = 0; row < 6; row++) for (let col = 0; col < 5; col++) P(x + sx * (W / 2 - 0.035 - (row + col) % 3 * 0.002), 0.38 + row * 0.33 + (r() - 0.5) * 0.05, z - D / 2 + 0.16 + col * 0.28, -sx * PI / 2, 0.95 + r() * 0.12);
  for (const [dx, dz] of [[-W / 2, D / 2], [W / 2, D / 2]]) for (let k = 0; k < 6; k++) P(x + dx, 0.5 + k * 0.33, z + dz + 0.045, 0, 0.6);
}
/** swing frame + slide + sandbox (the swings themselves move: <Swings>) */
function playground(bag: Bag) {
  const {x, z} = PLAY;
  bag.add('lawn', wbox(14, 0.04, 16), x, 0.02, z + 2); bag.add('sand', wbox(6.5, 0.06, 3.4), x - 2, 0.04, z);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bag.add('metal', new THREE.CylinderGeometry(0.05, 0.05, 2.9, 8), x - 2 + sx * 3.1, 1.38, z + sz * 0.75, 0, sz * 0.26);
  bag.add('metal', new THREE.CylinderGeometry(0.06, 0.06, 6.4, 8), x - 2, 2.78, z, 0, 0, PI / 2);
  // slide
  bag.add('metal', new THREE.CylinderGeometry(0.04, 0.04, 2.0, 6), x + 3.2, 1.0, z - 0.4); bag.add('metal', new THREE.CylinderGeometry(0.04, 0.04, 2.0, 6), x + 3.8, 1.0, z - 0.4);
  bag.add('paint:#a8402a', wbox(0.6, 0.05, 3.0), x + 3.5, 1.0, z + 1.0, 0, 0.62);
  picket(bag, x - 7, x + 7, -ST.verge, [x]);
}
/** all the static town */
function build() {
  const bag = new Bag(), labels: Label[] = [];
  // ground: road, curbs, sidewalks, verges, yards
  bag.add('asphalt', wbox(ST.x1 - ST.x0, 0.04, ST.road * 2), 0, 0.0, 0);
  for (const s of [-1, 1]) { bag.add('curb', wbox(ST.x1 - ST.x0, 0.16, 0.2), 0, 0.06, s * (ST.road + 0.1)); bag.add('concrete', wbox(ST.x1 - ST.x0, 0.1, ST.walk - ST.road - 0.2), 0, 0.07, s * (ST.road + 0.2 + (ST.walk - ST.road - 0.2) / 2));
    const b0 = BACK.z - BACK.road - 1.2, b1 = BACK.z + BACK.road + 1.2;
    bag.add('lawn', wbox(ST.x1 - ST.x0, 0.06, b0 - ST.walk), 0, 0.03, s * (ST.walk + (b0 - ST.walk) / 2)); bag.add('lawn', wbox(ST.x1 - ST.x0, 0.06, 100 - b1), 0, 0.03, s * (b1 + (100 - b1) / 2));
    // the back street: asphalt, curbs, sidewalks
    bag.add('asphalt', wbox(ST.x1 - ST.x0, 0.04, BACK.road * 2), 0, 0.0, s * BACK.z);
    for (const e of [-1, 1]) { bag.add('curb', wbox(ST.x1 - ST.x0, 0.16, 0.2), 0, 0.06, s * BACK.z + e * (BACK.road + 0.1)); bag.add('concrete', wbox(ST.x1 - ST.x0, 0.1, 1.0), 0, 0.07, s * BACK.z + e * (BACK.road + 0.7)); } }
  for (let x = ST.x0 + 1; x < ST.x1; x += 4.5) for (const dz of [-0.07, 0.07]) bag.add('paintYd', wbox(2.6, 0.012, 0.09), x, 0.026, dz);   // faded double yellow, dashed by wear
  for (const s of [-1, 1]) for (let x = ST.x0 + 3; x < ST.x1; x += 9) bag.add('paintWd', wbox(5, 0.012, 0.11), x, 0.026, s * 3.55);
  // houses + fences + bikes
  const L = lots(); for (const H of L) house(bag, H);
  for (const s of [-1, 1] as const) { const gates = L.filter((H) => H.row === (s > 0 ? 'mn' : 'ms')).map((H) => H.x); if (s > 0) gates.push(ELI.x); picket(bag, ST.x0, ST.x1, s * ST.verge, gates); }
  for (const [x, z, ry, c] of [[-28, -9.5, 0.4, '#c83a3a'], [32, 9.2, -0.8, '#3a7bd5'], [-91, 9.6, 2.1, '#e8a030'], [94, -9.4, 1.2, '#4aa870'], [-136, -9.8, 0.3, '#9a4ab8'], [138, 9.5, 2.5, '#e05a8a']] as [number, number, number, string][]) bike(bag, x, z, ry, c);
  // poles, wires (3 lines on the crossarm), street lights
  for (const x of POLES_X) pole(bag, x);
  for (let i = 0; i + 1 < POLES_X.length; i++) for (const dz of [-1.05, 0, 1.05]) wire(bag, [POLES_X[i], 8.52, POLE_Z + dz], [POLES_X[i + 1], 8.52, POLE_Z + dz], 0.55);
  // dead trees: verges + yards
  const r = R(5); for (let x = ST.x0 + 6; x < ST.x1; x += 11 + r() * 9) { const s = r() < 0.5 ? 1 : -1; if (Math.abs(x - STOP.x) < 4 || POLES_X.some((p) => Math.abs(p - x) < 3)) continue; if (SKIP_VERGE.some((p) => Math.abs(p - x) < 1)) { r(); r(); continue; } deadTree(bag, x, s * (6.95 + r() * 0.3), 1.1 + r() * 0.5, Math.round(x)); }
  for (const H of L) if (H.yard > 3 && R(H.idx * 3 + 1)() < 0.55) deadTree(bag, H.x + (H.w / 2 + 1.2) * (H.idx % 2 ? 1 : -1), H.fz + (H.ry === 0 ? -2.2 : 2.2), 1.3 + R(H.idx)() * 0.5, H.idx + 400);
  busStop(bag, labels); playground(bag);
  // the street name on poles at the stop
  return {bag, labels};
}
export function busTownMats() {
  const base = hollowMats(), M: Record<string, THREE.Material> = {}, std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...o});
  const X: Record<string, () => THREE.Material> = {
    roomLit: () => std({color: '#3a2c20', emissive: '#ffb468', emissiveIntensity: 0.55, roughness: 0.95}), roomDark: () => std({color: '#0c0d10', emissive: '#ffb468', emissiveIntensity: 0, roughness: 1}), plank: () => std({color: '#5a4a38', roughness: 0.95}),
    room0: () => std({color: '#0a0a0c', roughness: 1}), floorIn: () => std({color: '#2a1e16', roughness: 0.9}),
    curtLit: () => std({color: '#b89a6a', emissive: '#ffb468', emissiveIntensity: 0.35, roughness: 1}), curtDark: () => std({color: '#3a3430', roughness: 1}),
    wglass: () => new THREE.MeshPhysicalMaterial({color: '#7a8aa0', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false, envMapIntensity: 0.6}),
    wglassD: () => std({color: '#141820', roughness: 0.1, metalness: 0.3}),
    treeBark: () => std({color: '#2b2724', roughness: 1, flatShading: true}), wood: () => std({color: '#4a3a2c', roughness: 0.95}),
    insul: () => std({color: '#4a6a5a', roughness: 0.3, metalness: 0.1}), sand: () => std({color: '#8a7e66', roughness: 1}),
    lampDead: () => std({color: '#3a3c40', roughness: 0.3, metalness: 0.2}), lampLive: () => std({color: '#fff1c8', emissive: '#ffd08a', emissiveIntensity: 3.0, roughness: 0.3}),
    tire: () => std({color: '#1a1a1a', roughness: 0.8}),
    paintYd: () => std({color: '#a89040', roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}),
    paintWd: () => std({color: '#a8a8a0', roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}),
  };
  return (key: string) => (M[key] ??= X[key]?.() ?? base(key));
}
/** the static town. rooms = lit-window brightness 0..1 (2:59: the town turns its lights off), lamps = live street lights 0..1 */
export const PineHollow: React.FC<{rooms?: number; lamps?: number; allLit?: number; doors?: (L: Lot) => number}> = ({rooms = 1, lamps = 1, allLit = 0, doors = () => 0}) => {
  const o = useMemo(() => { const {bag, labels} = build(), mats = busTownMats(); return {objs: meshesOf(bag, labels, mats), mats}; }, []);
  (o.mats('roomDark') as THREE.MeshStandardMaterial).emissiveIntensity = 0.32 * allLit; (o.mats('roomDark') as THREE.MeshStandardMaterial).color.set(allLit > 0 ? '#2a2018' : '#0c0d10');
  (o.mats('roomLit') as THREE.MeshStandardMaterial).emissiveIntensity = 0.55 * rooms; (o.mats('curtLit') as THREE.MeshStandardMaterial).emissiveIntensity = 0.35 * rooms;
  (o.mats('lampLive') as THREE.MeshStandardMaterial).emissiveIntensity = 3.0 * lamps;
  return <>{o.objs.map((m, i) => <primitive key={i} object={m} />)}<TownDoors open={doors} /></>;
};
/** the empty swings, swaying (t seconds, k = amplitude) */
export const Swings: React.FC<{t: number; k?: number}> = ({t, k = 1}) => {
  const o = useMemo(() => { const g = new THREE.Group(), chain = new THREE.MeshStandardMaterial({color: '#5a5e64', roughness: 0.4, metalness: 0.7}), seat = new THREE.MeshStandardMaterial({color: '#1e1e22', roughness: 0.7});
    const sw = [-2.2, 0, 2.2].map((dx) => { const p = new THREE.Group(); p.position.set(PLAY.x - 2 + dx, 2.75, PLAY.z);
      for (const sx of [-0.22, 0.22]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 2.2, 4), chain); c.position.set(sx, -1.1, 0); p.add(c); }
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.2), seat); s.position.y = -2.2; s.castShadow = true; p.add(s); g.add(p); return p; });
    return {g, sw}; }, []);
  o.sw.forEach((p, i) => { p.rotation.x = k * (0.22 + 0.08 * i) * Math.sin(t * (1.6 + 0.13 * i) + i * 1.7); });
  return <primitive object={o.g} />;
};
/** a dark tree line (instanced cones) behind both rows of yards */
export const TreeLine: React.FC = () => {
  const o = useMemo(() => { const r = R(77), pts: [number, number, number][] = [];
    for (const s of [-1, 1]) for (let x = ST.x0 - 40; x < ST.x1 + 40; x += 2.2 + r() * 2) pts.push([x, s * (72 + r() * 16), 10 + r() * 10]);
    const geo = mergeGeometries([(() => { const c = new THREE.ConeGeometry(0.28, 0.75, 7); c.translate(0, 0.62, 0); return c; })(), (() => { const c = new THREE.CylinderGeometry(0.03, 0.04, 0.3, 5); c.translate(0, 0.15, 0); return c; })()].map((q) => q.toNonIndexed()), false)!;
    const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({color: '#141a16', roughness: 1, flatShading: true}), pts.length), M = new THREE.Matrix4();
    pts.forEach(([x, z, h], i) => { M.makeScale(h * 0.9, h, h * 0.9); M.setPosition(x, 0, z); im.setMatrixAt(i, M); }); im.frustumCulled = false; return im; }, []);
  return <primitive object={o} />;
};
/** soft fog banks hugging the street (billboards facing the camera). c = centre x, len = how far along x */
function fogTex() { const [c, g] = cv(256, 128), r = R(23); for (let k = 0; k < 40; k++) { const x = 30 + r() * 196, y = 40 + r() * 50, rr = 20 + r() * 40, gr = g.createRadialGradient(x, y, 0, x, y, rr);
  gr.addColorStop(0, 'rgba(255,255,255,0.16)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); } return ctex(c); }
export const StreetFog: React.FC<{cam: THREE.Vector3; t: number; cx?: number; len?: number; n?: number; op?: number; col?: string; zr?: number}> = ({cam, t, cx = 0, len = 160, n = 160, op = 0.22, col = '#8a96a8', zr = 30}) => {
  const o = useMemo(() => { const r = R(40 + n), im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: fogTex(), color: col, transparent: true, opacity: op, depthWrite: false}), n);
    const s = Array.from({length: n}, () => ({x: (r() - 0.5) * 2, z: (r() - 0.5) * 2, w: 10 + r() * 14, h: r() * 1.6, v: 0.2 + r() * 0.4})); im.frustumCulled = false; im.renderOrder = 4; return {im, s}; }, [n, op, col]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  o.s.forEach((q, i) => { V.set(cx + q.x * len / 2 + ((t * q.v + i * 3) % 12) - 6, 0.6 + q.h, q.z * zr); const ry = Math.atan2(cam.x - V.x, cam.z - V.z); Q.setFromAxisAngle(Y, ry);
    const dd = Math.hypot(cam.x - V.x, cam.z - V.z), fade = Math.min(1, Math.max(0, (dd - 3) / 6)); S.set(q.w * fade + 1e-4, q.w * 0.32 * fade + 1e-4, 1); M.compose(V, Q, S); o.im.setMatrixAt(i, M); });
  o.im.instanceMatrix.needsUpdate = true; return <primitive object={o.im} />;
};
/** halo sprites on the live street lights + porch lights that are on */
export const TownGlows: React.FC<{k?: number; extra?: V3[]}> = ({k = 1, extra = []}) => {
  const o = useMemo(() => { const pts = [...LIGHT_LIVE.map((x) => lightHead(x)), ...extra]; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3));
    return new THREE.Points(g, new THREE.PointsMaterial({map: GLOW(), color: '#ffcf8a', size: 3.4, sizeAttenuation: true, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending})); }, [extra.length]);
  (o.material as THREE.PointsMaterial).opacity = 0.8 * k; return <primitive object={o} />;
};
/** the live street lights as real lights (3 of them) */
export const TownLights: React.FC<{k?: number}> = ({k = 1}) => <>{LIGHT_LIVE.map((x) => <pointLight key={x} position={[x, 6.7, POLE_Z + 2.2]} intensity={26 * k} distance={18} decay={1.5} color="#ffc98a" />)}</>;
export function busTownSolids(): SBox[] {
  const o: SBox[] = [];
  for (const L of lots()) { const [a, , c] = lotW(L, -L.w / 2, 0, -L.d / 2), [b, , d] = lotW(L, L.w / 2, 0, L.d / 2); o.push([Math.min(a, b), Math.max(a, b), 0, 9.5, Math.min(c, d), Math.max(c, d), 'house ' + L.idx]); }
  for (const x of POLES_X) o.push([x - 0.2, x + 0.2, 0, 9, POLE_Z - 0.2, POLE_Z + 0.2, 'pole']);
  o.push([STOP.x - 1.9, STOP.x + 1.9, 0, 2.6, STOP.z - 0.8, STOP.z + 0.8, 'bus stop']);
  void KH; return o;
}

/** the Maple St front doors (hinged, open inward by open(L) radians) */
export const TownDoors: React.FC<{open: (L: Lot) => number}> = ({open}) => {
  const o = useMemo(() => { const L = lots().filter((q) => q.row === 'mn' || q.row === 'ms'), geo = new THREE.BoxGeometry(1.08, 2.23, 0.06); geo.translate(0.54, 1.115, 0);
    const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({roughness: 0.6}), L.length); L.forEach((q, i) => im.setColorAt(i, new THREE.Color(q.door))); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; return {im, L}; }, []);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1), Y = new THREE.Vector3(0, 1, 0);
  o.L.forEach((L, i) => { const p = lotW(L, -0.54, 0.5, -L.d / 2 + 0.06); Q.setFromAxisAngle(Y, L.ry - open(L)); M.compose(new THREE.Vector3(...p), Q, S); o.im.setMatrixAt(i, M); });
  o.im.instanceMatrix.needsUpdate = true; return <primitive object={o.im} />;
};
/** one named MISSING poster (a label you place yourself) */
export const Poster: React.FC<{p: V3; ry?: number; name: string; age: number; seed?: number; s?: number}> = ({p, ry = 0, name, age, seed = 3, s = 1}) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({map: posterTex(seed, name, age), roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4}), [name, age, seed]);
  return <mesh position={p} rotation-y={ry} material={m}><planeGeometry args={[0.3 * s, 0.4 * s]} /></mesh>;
};
/** the path out of a Maple St front door to the street: door -> step -> gate -> the road (world points) */
export function doorToStreet(L: Lot): V3[] { const dir = L.ry === 0 ? -1 : 1, g = L.side * ST.verge, kerb = L.side * (ST.road - 0.8);
  return [lotW(L, 0, 0.5, -L.d / 2 + 0.3), lotW(L, 0, 0.4, -L.d / 2 - 0.9), [L.x, 0.05, g + dir * 0.3], [L.x + 0.3, 0.02, kerb]]; }
