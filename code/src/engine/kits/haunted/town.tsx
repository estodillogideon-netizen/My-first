// ENGINE kit haunted/town (2026-12-20, 22_haunted): WILLOW CREEK - an American suburb in late November (Thanksgiving week).
// Built on the Pleasant Hills street system (kits/searchhistory/town) with a new look: autumn maples (orange, red, gold, a few bare),
// lawns gone olive and covered in fallen leaves, leaf piles, pumpkins + hay bales on the porches, inflatable turkeys, covered pools,
// black lantern street lamps, deep autumn house colours. JUNIPER LANE runs along x at z = 0. No school. LEO'S HOUSE: the mustard
// colonial N side at x = -12; next door (N, x 10) Mr. Peterson's ranch (his 1985 wood-panel wagon is staged by the video).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Bag, wbox} from '../suburb/suburb';
import {meshesOf} from '../hollow/town';
import {cv} from '../suburb/matlib';
import type {Label} from '../sky/sky';
import {townMats} from '../rectangle/town';
import {sBuilding, shMats, lotW, R, signTex, type SLot, type SKind, type V3} from '../searchhistory/houses';
export {lotW, type SLot, type V3};
const PI = Math.PI;
export const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };

// ------------------------------------------------------------------ layout
export const WC = {road: 4.0, verge: 5.2, walk: 6.6, front: 16, back: 58, backRoad: 4, x0: -54, x1: 160, pitch: 22, cul: [172, 0, 0] as V3, culR: 13,
  leo: -12,
  /** MAIN STREET (kits/haunted/mainstreet): along z at x = -60, half-width 6 (lane + parking), 4.5 m brick sidewalks; Juniper Lane tees into it */
  ms: {x: -60, road: 6, walk: 4.5, z0: -62, z1: 62}};
const SUN = ['#c8a050', '#8a3a2a', '#e8dcc8', '#5a6a7a', '#d8c8a8', '#7a5a3a', '#f4f1ea', '#a8b8a0', '#c87a4a', '#3e4e3e', '#b8a890', '#6a3a3a'];
const SHUT = ['#1e2a1e', '#2a2a2e', '#4a1e1a', '#3a2a1a', '#2a3a4a'], ROOFS = ['#3a2e28', '#2e2a28', '#4a3a30', '#3a3a3e', '#5a4030'], DOORS = ['#6a1e1a', '#2a3a2a', '#1c2a44', '#c88a2a', '#3a2418', '#5a2a3a'];
export const CARS = ['#d8d8d4', '#2a3a5a', '#8a1f1c', '#3a3a3e', '#e8e4dc', '#4a5a4a', '#b8b0a0', '#1e1e22', '#6a7a8a', '#c8a050'];
const DIM: Record<SKind, [number, number]> = {colonial: [16.6, 8], ranch: [18, 8.5], cape: [10, 8], gambrel: [10.5, 9], craft: [11, 10], school: [56, 16]};
const KINDS: SKind[] = ['colonial', 'ranch', 'colonial', 'cape', 'gambrel', 'ranch', 'colonial', 'craft'];
let _wlots: SLot[] | null = null;
export function wcLots(): SLot[] {
  if (_wlots) return _wlots; const o: SLot[] = []; let idx = 0;
  const add = (id: string, kind: SKind, x: number, z: number, ry: number, fz: number, yard: number, extra: Partial<SLot> = {}) => {
    const r = R(idx * 131 + 29); for (let q = 0; q < 3; q++) r(); const [w, d] = DIM[kind];
    o.push({id, kind, row: 'mn', idx, x, z, ry, side: 1, fz, yard, w, d, wall: SUN[Math.floor(r() * SUN.length)], roof: ROOFS[Math.floor(r() * ROOFS.length)], trim: 'paint:#f6f4ee',
      door: DOORS[Math.floor(r() * DOORS.length)], accent: SHUT[Math.floor(r() * SHUT.length)], litP: 0.0, seed: idx * 7 + 3, fence: true, drive: r() < 0.5 ? 1 : -1,
      car: r() < 0.8 ? CARS[Math.floor(r() * CARS.length)] : null, tree: r() < 0.8, pumpkins: 0, garage: r() < 0.5 ? 1 : -1, pool: r() < 0.4, hoop: r() < 0.3, flag: r() < 0.35, ...extra});
    idx++; };
  // Oak Lane: both sides, fronts at |z| = 16 (north faces +z: ry = PI)
  for (const s of [-1, 1] as const) for (let x = -34 + WC.pitch; x <= 140; x += WC.pitch) { const k = KINDS[Math.floor(rnd(x * 0.31 + s * 7) * KINDS.length)], [, d] = DIM[k], fz = s * WC.front;
    add(`${s < 0 ? 'N' : 'S'}${x}`, k, x + (rnd(x + s) - 0.5) * 1.5, fz + s * d / 2, s < 0 ? PI : 0, fz, WC.front - WC.walk); }
  // Leo's house: the blue colonial (N, x -12); next door (N, x 10) the neighbour's ranch
  const leo = o.find((L) => L.id === 'N-12')!; Object.assign(leo, {kind: 'colonial', w: 16.6, d: 8, z: -WC.front - 4, wall: '#d8b45a', accent: '#2a3a2a', door: '#6a1e1a', roof: '#3a2e28', garage: 1, pool: true, hoop: true, flag: true, car: '#6a2a2a', leo: true, drive: 1});
  const nb = o.find((L) => L.id === 'N10')!; Object.assign(nb, {kind: 'ranch', w: 18, d: 8.5, z: -WC.front - 4.25, wall: '#a8b8a0', accent: '#3a2a1a', door: '#3a2418', garage: 1, flag: false, car: null});
  // the cul-de-sac: five houses round the circle facing its centre
  const [cx, , cz] = WC.cul; [-70, -30, 0, 30, 70].forEach((a, i) => { const ang = a * PI / 180, k: SKind = i % 2 ? 'ranch' : 'colonial', [, d] = DIM[k], rr = WC.culR + 2.6 + 9 + d / 2;
    add(`C${i}`, k, cx + Math.cos(ang) * rr, cz + Math.sin(ang) * rr, PI / 2 - ang, 0, 11.6, {}); });   // front faces the circle's centre
  // back streets: inner rows face out to them, outer rows face in
  for (const s of [-1, 1] as const) for (const [tag, fz, face] of [['bi', s * (WC.back - WC.backRoad - 7), 1], ['bo', s * (WC.back + WC.backRoad + 7), -1]] as [string, number, number][])
    for (let x = -24; x <= 150; x += 19) { const k = KINDS[Math.floor(rnd(x * 0.7 + fz) * KINDS.length)], [, d] = DIM[k], dir = -Math.sign(fz) * face;   // face 1 = faces out (to the back street); dir = which way (z) the body lies from its front
      add(`${tag}${s}${x}`, k, x + (rnd(x * 3 + fz) - 0.5) * 2, fz + dir * d / 2, dir > 0 ? 0 : PI, fz, 6, {pool: false, hoop: false, flag: false, car: rnd(x + fz) < 0.5 ? CARS[Math.floor(rnd(x * 2 + fz) * CARS.length)] : null}); }
  return (_wlots = o);
}
export const lotById = (id: string) => wcLots().find((L) => L.id === id)!;
export const leoLot = () => wcLots().find((L) => L.leo)!;
/** front door step (world) of a lot */
export const doorOfLot = (L: SLot): V3 => { const lx = L.kind === 'colonial' ? -(L.garage) * (L.w - 10) / 2 : L.kind === 'ranch' ? -L.garage * 0.8 : 0; return lotW(L, lx, 0, -L.d / 2 - 2.0); };

// ------------------------------------------------------------------ textures
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** summer lawn with mowing stripes (stripes run along x, 1.6 m wide) */
function lawnTex() { const S = 1024, [c, g] = cv(S, S), r = R(31); g.fillStyle = '#7a7c3c'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 40; k++) { const x = r() * S, y = r() * S, rr = 60 + r() * 120; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, r() < 0.5 ? 'rgba(160,130,60,0.35)' : 'rgba(70,90,40,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  for (let i = 0; i < 26000; i++) { const v = r(), x = r() * S, y = r() * S; g.fillStyle = v < 0.5 ? `rgba(${90 + r() * 40},${100 + r() * 30},${40 + r() * 20},0.5)` : `rgba(${140 + r() * 40},${130 + r() * 30},${60 + r() * 20},0.35)`; g.fillRect(x, y, 1.5, 2 + r() * 4); }
  const LC = ['#d8641e', '#e8a020', '#b8321e', '#c8801a', '#8a4a1e', '#d8b030', '#a8521a'];
  for (let i = 0; i < 1500; i++) { const x = r() * S, y = r() * S, s2 = 7 + r() * 8; g.fillStyle = LC[Math.floor(r() * LC.length)]; g.globalAlpha = 0.6 + r() * 0.4; g.beginPath(); g.ellipse(x, y, s2, s2 * 0.55, r() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1; const t = ctex(c); t.repeat.set(1 / 9, 1 / 9); return t; }
function asphaltTex() { const S = 512, [c, g] = cv(S, S), r = R(5); g.fillStyle = '#4a4c50'; g.fillRect(0, 0, S, S); for (let i = 0; i < 14000; i++) { const v = 50 + r() * 60; g.fillStyle = `rgba(${v},${v},${v + 4},0.5)`; g.fillRect(r() * S, r() * S, 2, 2); }
  for (let k = 0; k < 6; k++) { g.strokeStyle = 'rgba(20,20,22,0.35)'; g.lineWidth = 2; g.beginPath(); let x = r() * S, y = r() * S; g.moveTo(x, y); for (let q = 0; q < 8; q++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
  const t = ctex(c); t.repeat.set(1 / 6, 1 / 6); return t; }
function slabTex() { const S = 512, [c, g] = cv(S, S), r = R(8); g.fillStyle = '#c4c0b8'; g.fillRect(0, 0, S, S); for (let i = 0; i < 8000; i++) { const v = 170 + r() * 50; g.fillStyle = `rgba(${v},${v},${v - 6},0.4)`; g.fillRect(r() * S, r() * S, 2, 2); }
  g.fillStyle = 'rgba(80,80,80,0.5)'; for (let k = 0; k <= 4; k++) { g.fillRect(k * 128 - 1, 0, 2, S); } const t = ctex(c); t.repeat.set(1 / 6, 1 / 1.5); return t; }

// ------------------------------------------------------------------ materials
let _wm: ((k: string) => THREE.Material) | null = null;
export function wcMats() {
  if (_wm) return _wm; const H = shMats(), T = townMats(), M: Record<string, THREE.Material> = {}, std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...o});
  const HOUSE = new Set(['roomDark', 'roomLit', 'floorIn', 'curtLit', 'curtDark', 'room0', 'wglass', 'garage', 'lampS', 'slab', 'doorGlass', 'metalD']);
  const X: Record<string, () => THREE.Material> = {
    lawn: () => std({map: lawnTex(), roughness: 0.95}), asphalt: () => std({map: asphaltTex(), roughness: 0.9}), walk: () => std({map: slabTex(), roughness: 0.85}), drive: () => std({color: '#bdb9b0', roughness: 0.85}),
    curbW: () => std({color: '#d8d4cc', roughness: 0.8}), fenceW: () => std({color: '#f6f4ee', roughness: 0.6}), fenceP: () => std({color: '#a8825a', roughness: 0.9}), post: () => std({color: '#5a4a3a', roughness: 0.9}),
    pool: () => std({color: '#2e4a3a', roughness: 0.9}),   // November: covered coping: () => std({color: '#ece8e0', roughness: 0.7}),
    tramp: () => std({color: '#141416', roughness: 0.8}), trampPad: () => std({color: '#2a6ad8', roughness: 0.6}), hoopO: () => std({color: '#e8601a', roughness: 0.4, metalness: 0.4}), board: () => std({color: '#f6f6f6', roughness: 0.4}),
    busY: () => std({color: '#f2b20a', roughness: 0.45}), busK: () => std({color: '#161616', roughness: 0.5}), stopR: () => std({color: '#c8181e', roughness: 0.4}), glassC: () => std({color: '#2a3440', roughness: 0.1, metalness: 0.5}),
    bleach: () => std({color: '#b8bcc0', roughness: 0.4, metalness: 0.6}),
    swing: () => std({color: '#3a6a3a', roughness: 0.7}), mailboxW: () => std({color: '#f4f2ec', roughness: 0.5}), flowers: () => std({color: '#e85a7a', roughness: 0.8}), flowersY: () => std({color: '#f2c23a', roughness: 0.8}),
    mulch: () => std({color: '#5a3a24', roughness: 1}), poleG: () => std({color: '#8a8e92', roughness: 0.4, metalness: 0.7}), cobra: () => std({color: '#6a6e72', roughness: 0.4, metalness: 0.6}),
    hillG: () => std({color: '#7a6a3a', roughness: 1, flatShading: true}), hillG2: () => std({color: '#6a5a32', roughness: 1, flatShading: true}),
    lantK: () => std({color: '#1a1a1c', roughness: 0.5, metalness: 0.5}), lantG: () => std({color: '#ffe0a0', emissive: '#ffc870', emissiveIntensity: 0.6, roughness: 0.3}),
    leafO: () => std({color: '#d8641e', roughness: 0.95}), leafR: () => std({color: '#b8321e', roughness: 0.95}), leafY: () => std({color: '#e0a020', roughness: 0.95}),
    pumpkin: () => std({color: '#e8761a', roughness: 0.6}), stem: () => std({color: '#4a5a22', roughness: 0.8}), hay: () => std({color: '#d8b860', roughness: 1}),
    turkeyB: () => std({color: '#7a4a24', roughness: 0.55}), turkeyF: () => std({color: '#e8a030', roughness: 0.55}), turkeyR: () => std({color: '#c8281e', roughness: 0.5}), turkeyW: () => std({color: '#f4f0e8', roughness: 0.5}), turkeyK: () => std({color: '#141414', roughness: 0.4}),
    brickSign: () => std({color: '#8a3e2e', roughness: 0.9}),
    // car lamps (they were missing: the fallback drew them magenta)
    headL: () => std({color: '#f4f2ea', emissive: '#fff4d8', emissiveIntensity: 0.25, roughness: 0.2}), tailL: () => std({color: '#a8141a', emissive: '#c81418', emissiveIntensity: 0.35, roughness: 0.3}),
  };
  return (_wm = (key: string) => (M[key] ??= X[key]?.() ?? (HOUSE.has(key) ? H(key) : (key.includes(':') ? H(key) : T(key)))));
}

// ------------------------------------------------------------------ props in the bag
type Put = (k: string, g: THREE.BufferGeometry, lx: number, ly: number, lz: number, ry?: number) => void;
const fr = (bag: Bag, x: number, z: number, ry: number): Put => { const cs = Math.cos(ry), sn = Math.sin(ry); return (k, g, lx, ly, lz, r2 = 0) => bag.add(k, g, x + lx * cs + lz * sn, ly, z - lx * sn + lz * cs, ry + r2); };
const cyl = (r: number, h: number, s = 12, r2?: number) => new THREE.CylinderGeometry(r2 ?? r, r, h, s);
/** sedan / SUV / minivan, nose toward +z local, ry turns it */
export function vehicle(bag: Bag, x: number, z: number, ry: number, col: string, kind: 'sedan' | 'suv' | 'van') {
  const P = fr(bag, x, z, ry), pc = 'paint:' + col, L = kind === 'van' ? 5.1 : kind === 'suv' ? 4.8 : 4.6, Hb = kind === 'sedan' ? 0.75 : 0.95, W = kind === 'sedan' ? 1.82 : 1.95;
  P(pc, wbox(W, Hb, L, 0.22), 0, 0.42 + Hb / 2, 0);
  const cl = kind === 'van' ? L - 1.2 : kind === 'suv' ? L - 1.5 : 2.4, cz = kind === 'sedan' ? -0.15 : -0.35, ch = kind === 'sedan' ? 0.6 : 0.78;
  P(pc, wbox(W - 0.12, ch, cl, 0.16), 0, 0.42 + Hb + ch / 2 - 0.04, cz); P('glassC', wbox(W - 0.1, ch * 0.72, cl - 0.2), 0, 0.42 + Hb + ch * 0.5 - 0.02, cz);
  P('glassC', wbox(W - 0.3, ch * 0.7, 0.05), 0, 0.42 + Hb + ch * 0.46, cz + cl / 2 + 0.02);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = cyl(0.36, 0.26, 16); w.rotateZ(PI / 2); P('tire', w, sx * (W / 2 - 0.08), 0.37, sz * (L / 2 - 0.85)); const h = cyl(0.2, 0.27, 12); h.rotateZ(PI / 2); P('metal', h, sx * (W / 2 - 0.08), 0.37, sz * (L / 2 - 0.85)); }
  for (const sx of [-1, 1]) { P('headL', wbox(0.36, 0.14, 0.04), sx * 0.62, 0.82, L / 2); P('tailL', wbox(0.3, 0.16, 0.04), sx * 0.66, 0.9, -L / 2); }
  P('metal', wbox(W + 0.04, 0.16, 0.12), 0, 0.46, L / 2 + 0.03); P('metal', wbox(W + 0.04, 0.16, 0.12), 0, 0.46, -L / 2 - 0.03);
  if (kind !== 'sedan') for (const sx of [-1, 1]) P('busK', wbox(0.05, 0.05, cl - 0.3), sx * (W / 2 - 0.2), 0.42 + Hb + ch + 0.01, cz);
}
function hoop(P: Put, lx: number, lz: number) { P('poleG', cyl(0.06, 3.3, 10), lx, 1.65, lz); P('poleG', wbox(0.06, 0.06, 0.7), lx, 3.2, lz + 0.35); P('board', wbox(1.4, 0.95, 0.05), lx, 3.3, lz + 0.72);
  P('hoopO', wbox(0.5, 0.35, 0.02), lx, 3.15, lz + 0.75); const r = new THREE.TorusGeometry(0.23, 0.02, 6, 20); r.rotateX(PI / 2); P('hoopO', r, lx, 3.02, lz + 1.0); }
function trampoline(bag: Bag, x: number, z: number) { const t = cyl(1.8, 0.04, 28); bag.add('tramp', t, x, 0.9, z); const pad = new THREE.TorusGeometry(1.9, 0.12, 6, 32); pad.rotateX(PI / 2); bag.add('trampPad', pad, x, 0.92, z);
  for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI; bag.add('poleG', cyl(0.03, 0.9, 6), x + Math.cos(a) * 1.85, 0.45, z + Math.sin(a) * 1.85); bag.add('tramp', cyl(0.02, 1.6, 4), x + Math.cos(a) * 1.95, 1.7, z + Math.sin(a) * 1.95); }
  const net = new THREE.TorusGeometry(1.95, 0.025, 4, 40); net.rotateX(PI / 2); bag.add('tramp', net, x, 2.5, z); }
function pool(P: Put, lx: number, lz: number, w: number, d: number) { P('coping', wbox(w + 0.8, 0.12, d + 0.8), lx, 0.04, lz); P('pool', wbox(w, 0.04, d), lx, 0.11, lz);
  P('coping', wbox(1.6, 0.1, 0.5), lx, 0.2, lz - d / 2 + 0.6); P('board', wbox(0.5, 0.06, 2.0), lx + w / 2 - 0.6, 0.45, lz + d / 2 - 0.2); P('poleG', wbox(0.1, 0.4, 0.3), lx + w / 2 - 0.6, 0.22, lz + d / 2 + 0.3); }
function swingSet(P: Put, lx: number, lz: number) { for (const s of [-1, 1]) for (const e of [-1, 1]) { const g = cyl(0.06, 2.6, 6); g.rotateX(e * 0.3); P('swing', g, lx + s * 1.6, 1.25, lz + e * 0.38); }
  P('swing', wbox(3.4, 0.1, 0.1), lx, 2.45, lz); for (const sx of [-0.7, 0.7]) { for (const e of [-0.2, 0.2]) P('post', wbox(0.02, 1.9, 0.02), lx + sx + e, 1.5, lz); P('trampPad', wbox(0.55, 0.05, 0.22), lx + sx, 0.55, lz); } }
function mailbox(P: Put, lx: number, lz: number, col: string) { P('post', wbox(0.1, 1.05, 0.1), lx, 0.52, lz); const g = cyl(0.13, 0.48, 12); g.rotateX(PI / 2); P(col, g, lx, 1.12, lz); P(col, wbox(0.26, 0.13, 0.48), lx, 1.05, lz); P('stopR', wbox(0.03, 0.2, 0.06), lx + 0.15, 1.24, lz - 0.1); }
function porchFlag(P: Put, lx: number, ly: number, lz: number) { const g = cyl(0.02, 1.7, 6); g.rotateX(-0.75); P('poleG', g, lx, ly + 0.6, lz - 0.55); const f = new THREE.PlaneGeometry(1.0, 0.56); f.rotateX(-0.75); f.rotateY(PI / 2); P('flagUS', f, lx, ly + 0.8, lz - 0.9); }
function streetLight(bag: Bag, x: number, z: number, _side: number) { bag.add('lantK', cyl(0.08, 3.6, 10, 0.06), x, 1.8, z); bag.add('lantK', cyl(0.18, 0.3, 10), x, 0.15, z);
  bag.add('lantK', wbox(0.42, 0.06, 0.42), x, 3.62, z); bag.add('lantG', wbox(0.34, 0.5, 0.34), x, 3.9, z); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bag.add('lantK', wbox(0.04, 0.52, 0.04), x + dx * 0.17, 3.9, z + dz * 0.17);
  bag.add('lantK', new THREE.ConeGeometry(0.32, 0.26, 4).rotateY(PI / 4), x, 4.28, z); }
/** autumn yard dressing: a leaf pile (lumpy mound of leaves) */
function leafPile(P: Put, lx: number, lz: number, s: number, seed: number) { const r = R(seed); for (let k = 0; k < 7; k++) { const g = new THREE.IcosahedronGeometry(0.45 * s * (0.6 + r() * 0.5), 1); g.scale(1, 0.45, 1);
  P(['leafO', 'leafR', 'leafY'][k % 3], g, lx + (r() - 0.5) * s, 0.12 * s, lz + (r() - 0.5) * s); } }
function pumpkin(P: Put, lx: number, ly: number, lz: number, s: number) { const g = new THREE.SphereGeometry(0.22 * s, 12, 8); g.scale(1, 0.78, 1); P('pumpkin', g, lx, ly + 0.17 * s, lz); P('stem', cyl(0.025 * s, 0.09 * s, 5), lx, ly + 0.36 * s, lz); }
function hayBale(P: Put, lx: number, lz: number) { P('hay', wbox(1.0, 0.45, 0.5, 0.06), lx, 0.23, lz); }
/** a big inflatable turkey on the lawn (2.2 m) */
function turkey(P: Put, lx: number, lz: number) { const b = new THREE.SphereGeometry(0.75, 16, 12); b.scale(1, 1.1, 0.9); P('turkeyB', b, lx, 0.9, lz);
  for (let k = 0; k < 7; k++) { const a = -1.2 + k * 0.4, f = new THREE.SphereGeometry(0.42, 10, 8); f.scale(0.55, 1, 0.18); P(k % 2 ? 'turkeyF' : 'turkeyR', f, lx + Math.sin(a) * 0.7, 1.3 + Math.cos(a) * 0.7, lz + 0.35); }
  P('turkeyB', new THREE.SphereGeometry(0.34, 12, 10), lx, 1.95, lz - 0.35); for (const sx of [-1, 1]) { P('turkeyW', new THREE.SphereGeometry(0.09, 8, 6), lx + sx * 0.12, 2.02, lz - 0.62); P('turkeyK', new THREE.SphereGeometry(0.045, 6, 4), lx + sx * 0.12, 2.02, lz - 0.7); }
  P('turkeyF', new THREE.ConeGeometry(0.07, 0.18, 6).rotateX(-PI / 2), lx, 1.92, lz - 0.72); P('turkeyR', new THREE.SphereGeometry(0.06, 6, 4).scale(1, 2, 1), lx + 0.05, 1.78, lz - 0.66); }
function tree(bag: Bag, x: number, z: number, h: number, seed: number) { const r = R(seed), s = h / 9; bag.add('bark', new THREE.CylinderGeometry(0.16 * s, 0.26 * s, 4.4 * s, 7), x, 2.2 * s, z);
  for (let k = 0; k < 3; k++) { const a = r() * 2 * PI, len = 2.0 * s, g = new THREE.CylinderGeometry(0.06 * s, 0.12 * s, len, 5); g.translate(0, len / 2, 0); g.rotateZ(0.6 + r() * 0.3); g.rotateY(a); bag.add('bark', g, x, 3.8 * s, z); } }
export type Tree = {x: number; z: number; h: number; col: number; seed: number};
let _wtrees: Tree[] | null = null;
export function wcTrees(): Tree[] {
  if (_wtrees) return _wtrees; const o: Tree[] = [], r = R(91); let n = 0; const add = (x: number, z: number, h: number) => o.push({x, z, h, col: Math.floor(r() * 6), seed: n++ * 13 + 1});
  for (const s of [-1, 1]) for (let x = -135; x < 150; x += 15 + r() * 4) { const xx = x + r() * 2, hh = 8 + r() * 3; if (xx > -44) add(xx, s * (WC.road + 0.75 + 0.15), hh); }   // the verge
  for (const L of wcLots()) { if (!L.tree || L.kind === 'school') continue; const out = Math.sign(L.fz) || 1;
    if (L.id.startsWith('N') || L.id.startsWith('S')) { add(L.x + (L.garage > 0 ? -1 : 1) * (L.w / 2 + 1.5), L.fz - out * (4 + r() * 4), 9 + r() * 4); if (r() < 0.6) add(L.x + (r() - 0.5) * L.w, L.fz + out * (L.d + 9 + r() * 3), 10 + r() * 4); }
    else if (r() < 0.6) add(L.x + (r() - 0.5) * L.w, L.fz + (L.z > L.fz ? 1 : -1) * (L.d + 3), 9 + r() * 4); }
  for (let i = 0; i < 640; i++) { const s = r() < 0.5 ? 1 : -1; add(-260 + r() * 520, s * (78 + r() * 90), 11 + r() * 7); }   // the woods
  for (let i = 0; i < 160; i++) { const s = r() < 0.5 ? 1 : -1; add(s < 0 ? -215 - r() * 60 : 192 + r() * 60, -76 + r() * 152, 11 + r() * 7); }
  // Maple Falls downtown (Main Street, x = -60): woods west of it; a few street maples along its sidewalks
  for (let i = 0; i < 260; i++) { const x = -275 + r() * 160, z = -78 + r() * 156; if (x > -125 && Math.abs(z + 22) < 9) continue; add(x, z, 10 + r() * 7); }
  for (let i = 0; i < 40; i++) { const x = -118 + r() * 28, z = (r() < 0.5 ? -1 : 1) * (40 + r() * 38); add(x, z, 7.4 + r() * 1.5); }
  for (const s of [-1, 1]) for (let z = -38; z <= 40; z += 19) { if (s > 0 && Math.abs(z) < 12) continue; add(WC.ms.x + s * (WC.ms.road + 2.6), z + 6, 6.5 + r() * 1.2); }
  const lane = (t: Tree) => Math.abs(t.z) < 5.5 && ((t.x > -17 && t.x < -15.5) || (t.x > -15.5 && t.x < -14));   // the drone's way in to Leo's house (a_town)
  const tower = (t: Tree) => Math.hypot(t.x + 84, t.z + 104) < 10;
  const tvShop = (t: Tree) => t.x > -70 && t.x < -67 && t.z > -18 && t.z < -8;   // the maple in front of TV & RADIO (j_friday)   // the water tower's clearing (mainstreet MS_TOWER)
  const downtown = (t: Tree) => t.x > -120 && t.x < -26 && Math.abs(t.z) < 95 && !(Math.abs(t.x - (WC.ms.x + (t.x > WC.ms.x ? 1 : -1) * (WC.ms.road + 2.6))) < 0.1);
  return (_wtrees = o.filter((t) => !(Math.hypot(t.x - WC.cul[0], t.z - WC.cul[2]) < WC.culR + 1.5) && !(downtown(t) && t.h > 9) && !tower(t) && !lane(t) && !tvShop(t)));
}

function build() {
  const bag = new Bag(), labels: Label[] = [], L = wcLots(), X0 = WC.x0, X1 = WC.cul[0], LEN = X1 - X0;
  // Oak Lane: asphalt, centre line, curbs, verge, sidewalks; the cul-de-sac circle; the back streets
  bag.add('asphalt', wbox(LEN, 0.04, WC.road * 2), X0 + LEN / 2, 0.02, 0);
  for (let x = X0 + 2; x < X1 - 10; x += 7) bag.add('paintY', wbox(3.5, 0.01, 0.12), x, 0.045, 0);
  { const a = X0 + WC.ms.walk, L2 = X1 - a; for (const s of [-1, 1]) { bag.add('curbW', wbox(L2, 0.15, 0.2), a + L2 / 2, 0.075, s * (WC.road + 0.1)); bag.add('walk', wbox(L2, 0.08, WC.walk - WC.verge), a + L2 / 2, 0.05, s * (WC.verge + WC.walk) / 2); } }
  { const [cx, , cz] = WC.cul; bag.add('asphalt', new THREE.CylinderGeometry(WC.culR, WC.culR, 0.04, 48), cx, 0.021, cz); const ring = new THREE.TorusGeometry(WC.culR + 0.1, 0.1, 4, 64); ring.rotateX(PI / 2); bag.add('curbW', ring, cx, 0.08, cz);
    bag.add('lawn', new THREE.CylinderGeometry(4.5, 4.5, 0.12, 32), cx, 0.06, cz); bag.add('curbW', (() => { const g = new THREE.TorusGeometry(4.55, 0.1, 4, 40); g.rotateX(PI / 2); return g; })(), cx, 0.1, cz);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI; bag.add(k % 2 ? 'flowers' : 'flowersY', new THREE.IcosahedronGeometry(0.4, 1), cx + Math.cos(a) * 3.2, 0.3, cz + Math.sin(a) * 3.2); } }
  { const a = WC.ms.x + WC.ms.road, b = 165, L2 = b - a; for (const s of [-1, 1]) { bag.add('asphalt', wbox(L2, 0.04, WC.backRoad * 2), a + L2 / 2, 0.02, s * WC.back); for (const e of [-1, 1]) bag.add('curbW', wbox(L2 - 4.5, 0.15, 0.2), a + 4.5 + (L2 - 4.5) / 2, 0.075, s * WC.back + e * (WC.backRoad + 0.1)); } }
  for (const xx of [154]) bag.add('asphalt', wbox(8, 0.042, WC.back * 2), xx, 0.021, 0);   // the two cross streets to the back streets
  // buildings
  for (const H of L) sBuilding(bag, labels, H);
  // yards
  for (const H of L) { if (H.kind === 'school') continue; const P = fr(bag, H.x, H.z, H.ry), hd = H.d / 2, main = H.id[0] === 'N' || H.id[0] === 'S', cul = H.id[0] === 'C';
    const roadLz = main ? -(WC.front - WC.walk) - hd : cul ? -hd - 11.6 : -hd - 7;   // local z of the sidewalk edge (front of the lot)
    const gx = H.kind === 'colonial' ? H.garage * (H.w / 2 - (H.w - 10) / 2) : H.kind === 'ranch' ? H.garage * (H.w / 2 - 3.2) : H.drive * (H.w / 2 + 1.8);
    const dl = Math.abs(roadLz + hd) + 0.2, dzc = (-hd + roadLz) / 2;
    // the drive runs from under the garage door to the back of the curb (never onto the road): Oak Lane lots end at |z| = road + 0.2
    const dwW = H.kind === 'colonial' ? 5.8 : H.kind === 'ranch' ? 5.4 : 3.0, dz0 = -hd + 0.1, dz1 = main ? -hd - (WC.front - WC.road - 0.2) : roadLz - 0.9;
    P('drive', wbox(dwW, 0.05, dz0 - dz1), gx, 0.03, (dz0 + dz1) / 2);
    const dx = H.kind === 'colonial' ? -H.garage * (H.w - 10) / 2 : H.kind === 'ranch' ? -H.garage * 0.8 : 0;
    P('walk', wbox(1.3, 0.05, dl - 1.5), dx, 0.035, dzc - 0.75 + (H.kind === 'colonial' ? -0.85 : 0));
    if (H.car) vehicle(bag, ...(lotW(H, gx + (H.kind === 'colonial' ? -1.4 : 0), 0, -hd - 3.6).filter((_, i) => i !== 1) as [number, number]), H.ry + PI, H.car, (['suv', 'van', 'sedan'] as const)[H.idx % 3]);
    if (main) { mailbox(P, gx - (H.garage || H.drive) * 3.6, roadLz + 0.4, H.idx % 3 ? 'mailboxW' : 'mailbox'); }
    if (H.hoop && (H.kind === 'colonial' || H.kind === 'ranch')) hoop(P, gx + (H.garage || 1) * 2.6, -hd - 1.4);
    if (H.flag && (H.kind === 'colonial')) porchFlag(P, dx - 1.5, 3.2, -hd - 1.65);
    // mulch beds + flowers along the front
    P('mulch', wbox(Math.min(8, H.w * 0.45), 0.05, 1.1), dx - (H.kind === 'colonial' ? 0 : 1), 0.03, -hd - 0.7);
    const r = R(H.seed * 5 + 1); for (let k = 0; k < 5; k++) P(r() < 0.5 ? 'flowers' : 'flowersY', new THREE.IcosahedronGeometry(0.16, 1), dx - 3 + k * 1.4 + r() * 0.3, 0.16, -hd - 0.35 - r() * 0.5);
    // autumn: pumpkins on the front step, a leaf pile, sometimes a hay bale or an inflatable turkey
    const ar = R(H.seed * 11 + 5); pumpkin(P, dx + 0.95, 0.5, -hd - 2.0, 1.0); pumpkin(P, dx + 1.25, 0.25, -hd - 2.45, 0.8); pumpkin(P, dx - 0.95, 0.5, -hd - 2.0, 0.9);
    leafPile(P, gx + (H.garage || 1) * -(4 + ar() * 3), -hd - 5 - ar() * 4, 1.6 + ar(), H.seed); if (ar() < 0.45) hayBale(P, dx - 1.6, -hd - 2.3);
    if (main && ar() < 0.3 && !H.leo && H.id !== 'S10' && H.id !== 'S32') turkey(P, dx - 4.5, -hd - 6.5);   // (S10 / S32: the garage sale + the yard sale stand there)
    // backyard: privacy fence, pool / trampoline / swing set
    if (main) { const by = WC.front - WC.walk + 0; void by; const bz0 = hd, bz1 = hd + (38 - WC.front - H.d) + 2.5;
      for (const e of [-1, 1]) P('fenceP', wbox(0.08, 1.8, bz1 - bz0 - 0.5), e * (WC.pitch / 2 - 0.3), 0.9, (bz0 + bz1) / 2 + 0.25); P('fenceP', wbox(WC.pitch - 0.6, 1.8, 0.08), 0, 0.9, bz1);
      if (H.pool) pool(P, 0, (bz0 + bz1) / 2 + 0.6, 4.2, 7.5); else if (r() < 0.5) trampoline(bag, ...(lotW(H, 3 * (r() - 0.5), 0, (bz0 + bz1) / 2).filter((_, i) => i !== 1) as [number, number])); else swingSet(P, 0, (bz0 + bz1) / 2); } }
  // street lights, hydrants
  for (let x = X0 + 30; x < X1 - 14; x += 38) { const s = Math.round(x / 38) % 2 ? 1 : -1; streetLight(bag, x, s * (WC.verge - 0.3), s); }
  for (const [x, s] of [[-30, 1], [18, -1], [96, 1]] as [number, number][]) { bag.add('hydrant', cyl(0.15, 0.7, 10, 0.18), x, 0.42, s * 4.7); bag.add('hydrant', new THREE.SphereGeometry(0.16, 10, 6), x, 0.8, s * 4.7); }
  for (const T of wcTrees()) tree(bag, T.x, T.z, T.h, T.seed);
  return {bag, labels};
}

// ------------------------------------------------------------------ components
let _wobjs: THREE.Object3D[] | null = null;
/** the whole static suburb (no sky) */
export const WillowCreek: React.FC = () => { const o = useMemo(() => (_wobjs ??= (() => { const {bag, labels} = build(); return meshesOf(bag, labels, wcMats()); })()), []);
  return <>{o.map((m, i) => <primitive key={i} object={m} />)}</>; };
/** lawn under everything */
export const WcGround: React.FC = () => { const m = useMemo(() => wcMats()('lawn'), []); return <mesh position={[0, 0, 0]} rotation-x={-PI / 2} material={m} receiveShadow><planeGeometry args={[1600, 1600, 8, 8]} /></mesh>; };
const TCOL = ['#d8641e', '#e8a020', '#b8321e', '#c8801a', '#a8521a', '#d8b030', '#7a7a2a'];
function canopyTex() { const S = 256, [c, g] = cv(S, S), r = R(4); g.fillStyle = '#b8c0a8'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) { const v = 150 + r() * 105, x = r() * S, y = r() * S, s = 3 + r() * 5; g.fillStyle = `rgb(${v * 0.9},${v},${v * 0.8})`; g.beginPath(); g.ellipse(x, y, s, s * 0.6, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(20,30,10,0.5)'; g.fillRect(r() * S, r() * S, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function blobGeo() { const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.14 * Math.sin(x * 5.1 + y * 3.3) * Math.cos(z * 4.7 - y * 2.1) + 0.07 * Math.sin(x * 11 + z * 9) + 0.045 * Math.sin(x * 23 + y * 19 + z * 17); p.setXYZ(i, x * k, y * k * 0.82, z * k); }
  g.computeVertexNormals(); return g; }
let _wcan: THREE.InstancedMesh | null = null;
/** summer canopies (instanced): each tree = 9 lumpy leaf masses */
export const WcCanopies: React.FC = () => { const o = useMemo(() => (_wcan ??= (() => { const T = wcTrees(), N = 9, im = new THREE.InstancedMesh(blobGeo(), new THREE.MeshStandardMaterial({map: canopyTex(), roughness: 0.95}), T.length * N);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), C = new THREE.Color(); let i = 0;
  for (const t of T) { const r = R(t.seed + 5), s = t.h / 9 * (t.seed % 8 === 3 ? 0.0001 : 1), cy = t.h * 0.66;   // every 8th tree is bare
    for (let k = 0; k < N; k++) { const a = k / N * 2 * PI * 2.3 + r(), rad = k === 0 ? 0 : (1.3 + r() * 1.1) * s, y = k === 0 ? cy + 0.7 * s : cy - 0.6 * s + r() * 2.2 * s, sz = (k === 0 ? 1.9 : 1.05 + r() * 0.55) * s;
      Q.setFromEuler(new THREE.Euler(r() * 0.4, r() * 6, r() * 0.4)); M.compose(new THREE.Vector3(t.x + Math.cos(a) * rad, y, t.z + Math.sin(a) * rad), Q, new THREE.Vector3(sz, sz, sz)); im.setMatrixAt(i, M);
      C.set(TCOL[(t.col + (r() < 0.25 ? 1 : 0)) % TCOL.length]).multiplyScalar(1.05 + r() * 0.2); im.setColorAt(i, C); i++; } }
  im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; return im; })()), []); return <primitive object={o} />; };
/** far green hills */
export const WcHills: React.FC = () => { const o = useMemo(() => { const g = new THREE.Group(), m = wcMats(), r = R(9);
  for (let k = 0; k < 34; k++) { const a = k / 34 * 2 * PI + r() * 0.15, d = 560 + r() * 220, h = 40 + r() * 80, c = new THREE.SphereGeometry(1, 18, 10);
    c.scale(h * (2.2 + r()), h, h * (1.6 + r() * 0.6)); const q = new THREE.Mesh(c, r() < 0.6 ? m('hillG') : m('hillG2')); q.position.set(Math.cos(a) * d, -h * 0.25, Math.sin(a) * d); q.receiveShadow = true; g.add(q); }
  return g; }, []); return <primitive object={o} />; };
