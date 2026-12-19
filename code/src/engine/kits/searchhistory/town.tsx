// ENGINE kit searchhistory/town (2026-12-19, 21_searchhistory): PLEASANT HILLS - a sunny American suburb in June.
// OAK LANE runs along x at z = 0 (asphalt |z| < 4.0, curb, a grass verge with street trees, sidewalk 5.2..6.6). Deep front lawns (mowing
// stripes) up to the house fronts at |z| = 16: colonials with garage wings, ranches, capes, Dutch colonials, Craftsmen (kits/searchhistory/houses).
// Driveways to the garages, SUVs + minivans, mailboxes at the curb, basketball hoops, porch flags, sprinklers. Backyards (to |z| 38) with
// privacy fences, POOLS, trampolines, swing sets. Back streets at |z| = 58 with two more rows. East end: the CUL-DE-SAC (circle at x = 172).
// West end (N side, x -150): PLEASANT HILLS MIDDLE SCHOOL (front z = -26), its lawn, flagpole, the monument sign, yellow SCHOOL BUSES at the
// curb; across the road the sports field + bleachers. LEO'S HOUSE: the blue colonial N side at x = -12. A ring of summer woods, green hills.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Bag, wbox} from '../suburb/suburb';
import {meshesOf} from '../hollow/town';
import {cv} from '../suburb/matlib';
import type {Label} from '../sky/sky';
import {townMats} from '../rectangle/town';
import {sBuilding, shMats, lotW, R, signTex, type SLot, type SKind, type V3} from './houses';
export {lotW, type SLot, type V3};
const PI = Math.PI;
export const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };

// ------------------------------------------------------------------ layout
export const PH = {road: 4.0, verge: 5.2, walk: 6.6, front: 16, back: 58, backRoad: 4, x0: -205, x1: 160, pitch: 22, cul: [172, 0, 0] as V3, culR: 13,
  school: {x: -152, z: -26, w: 56, d: 16}, field: {x: -150, z: 34, w: 60, d: 40}, flag: [-136, 0, -17] as V3, leo: -12};
const SUN = ['#f4f1ea', '#f2e6c4', '#c8d4dc', '#b8c8b0', '#e8dcc8', '#d4dce4', '#f6f4ee', '#e4c8b0', '#a8b8c8', '#efe8d8'];
const SHUT = ['#1e2a3a', '#23362a', '#2a2a2e', '#5a1e1e', '#3a4a5a'], ROOFS = ['#3a3632', '#4a4440', '#2e3438', '#5a4a3e', '#3c403a'], DOORS = ['#8a1f1c', '#1f3a2a', '#1c2a44', '#b8902a', '#2a2a2e', '#6a2a4a'];
export const CARS = ['#d8d8d4', '#2a3a5a', '#8a1f1c', '#3a3a3e', '#e8e4dc', '#4a5a4a', '#b8b0a0', '#1e1e22', '#6a7a8a', '#c8a050'];
const DIM: Record<SKind, [number, number]> = {colonial: [16.6, 8], ranch: [18, 8.5], cape: [10, 8], gambrel: [10.5, 9], craft: [11, 10], school: [56, 16]};
const KINDS: SKind[] = ['colonial', 'ranch', 'colonial', 'cape', 'gambrel', 'ranch', 'colonial', 'craft'];
let _lots: SLot[] | null = null;
export function shLots(): SLot[] {
  if (_lots) return _lots; const o: SLot[] = []; let idx = 0;
  const add = (id: string, kind: SKind, x: number, z: number, ry: number, fz: number, yard: number, extra: Partial<SLot> = {}) => {
    const r = R(idx * 131 + 29); for (let q = 0; q < 3; q++) r(); const [w, d] = DIM[kind];
    o.push({id, kind, row: 'mn', idx, x, z, ry, side: 1, fz, yard, w, d, wall: SUN[Math.floor(r() * SUN.length)], roof: ROOFS[Math.floor(r() * ROOFS.length)], trim: 'paint:#f6f4ee',
      door: DOORS[Math.floor(r() * DOORS.length)], accent: SHUT[Math.floor(r() * SHUT.length)], litP: 0.0, seed: idx * 7 + 3, fence: true, drive: r() < 0.5 ? 1 : -1,
      car: r() < 0.8 ? CARS[Math.floor(r() * CARS.length)] : null, tree: r() < 0.8, pumpkins: 0, garage: r() < 0.5 ? 1 : -1, pool: r() < 0.4, hoop: r() < 0.3, flag: r() < 0.35, ...extra});
    idx++; };
  // Oak Lane: both sides, fronts at |z| = 16 (north faces +z: ry = PI)
  for (const s of [-1, 1] as const) for (let x = -100; x <= 140; x += PH.pitch) { const k = KINDS[Math.floor(rnd(x * 0.31 + s * 7) * KINDS.length)], [, d] = DIM[k], fz = s * PH.front;
    add(`${s < 0 ? 'N' : 'S'}${x}`, k, x + (rnd(x + s) - 0.5) * 1.5, fz + s * d / 2, s < 0 ? PI : 0, fz, PH.front - PH.walk); }
  // Leo's house: the blue colonial (N, x -12); next door (N, x 10) the neighbour's ranch
  const leo = o.find((L) => L.id === 'N-12')!; Object.assign(leo, {kind: 'colonial', w: 16.6, d: 8, z: -PH.front - 4, wall: '#b8cad8', accent: '#1e2a3a', door: '#8a1f1c', roof: '#3a3632', garage: 1, pool: true, hoop: true, flag: true, car: '#5a6a7a', leo: true, drive: 1});
  const nb = o.find((L) => L.id === 'N10')!; Object.assign(nb, {kind: 'ranch', w: 18, d: 8.5, z: -PH.front - 4.25, wall: '#f2e6c4', accent: '#23362a', door: '#1f3a2a', garage: 1, flag: false, car: '#d8d8d4'});
  // the cul-de-sac: five houses round the circle facing its centre
  const [cx, , cz] = PH.cul; [-70, -30, 0, 30, 70].forEach((a, i) => { const ang = a * PI / 180, k: SKind = i % 2 ? 'ranch' : 'colonial', [, d] = DIM[k], rr = PH.culR + 2.6 + 9 + d / 2;
    add(`C${i}`, k, cx + Math.cos(ang) * rr, cz + Math.sin(ang) * rr, PI / 2 - ang, 0, 11.6, {}); });   // front faces the circle's centre
  // back streets: inner rows face out to them, outer rows face in
  for (const s of [-1, 1] as const) for (const [tag, fz, face] of [['bi', s * (PH.back - PH.backRoad - 7), 1], ['bo', s * (PH.back + PH.backRoad + 7), -1]] as [string, number, number][])
    for (let x = -100; x <= 150; x += 19) { const k = KINDS[Math.floor(rnd(x * 0.7 + fz) * KINDS.length)], [, d] = DIM[k], dir = -Math.sign(fz) * face;   // face 1 = faces out (to the back street); dir = which way (z) the body lies from its front
      add(`${tag}${s}${x}`, k, x + (rnd(x * 3 + fz) - 0.5) * 2, fz + dir * d / 2, dir > 0 ? 0 : PI, fz, 6, {pool: false, hoop: false, flag: false, car: rnd(x + fz) < 0.5 ? CARS[Math.floor(rnd(x * 2 + fz) * CARS.length)] : null}); }
  const S = PH.school; add('school', 'school', S.x, S.z - S.d / 2, PI, S.z, 0, {wall: '#9a4632', car: null, tree: false, pool: false, hoop: false, flag: false});
  return (_lots = o);
}
export const lotById = (id: string) => shLots().find((L) => L.id === id)!;
export const leoLot = () => shLots().find((L) => L.leo)!;
/** front door step (world) of a lot */
export const doorOfLot = (L: SLot): V3 => { const lx = L.kind === 'colonial' ? -(L.garage) * (L.w - 10) / 2 : L.kind === 'ranch' ? -L.garage * 0.8 : 0; return lotW(L, lx, 0, -L.d / 2 - 2.0); };

// ------------------------------------------------------------------ textures
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** summer lawn with mowing stripes (stripes run along x, 1.6 m wide) */
function lawnTex() { const S = 1024, [c, g] = cv(S, S), r = R(31); for (let y = 0; y < S; y += 128) { g.fillStyle = (y / 128) % 2 ? '#4f8a34' : '#5e9a3c'; g.fillRect(0, y, S, 128); }
  for (let i = 0; i < 30000; i++) { const v = r(), x = r() * S, y = r() * S; g.fillStyle = v < 0.5 ? `rgba(${50 + r() * 40},${110 + r() * 50},${30 + r() * 25},0.55)` : v < 0.85 ? `rgba(${100 + r() * 40},${150 + r() * 40},${50 + r() * 20},0.4)` : `rgba(240,230,120,0.5)`;
    g.fillRect(x, y, 1.5, 2 + r() * 4); }
  const t = ctex(c); t.repeat.set(1 / 12.8, 1 / 12.8); return t; }
function asphaltTex() { const S = 512, [c, g] = cv(S, S), r = R(5); g.fillStyle = '#4a4c50'; g.fillRect(0, 0, S, S); for (let i = 0; i < 14000; i++) { const v = 50 + r() * 60; g.fillStyle = `rgba(${v},${v},${v + 4},0.5)`; g.fillRect(r() * S, r() * S, 2, 2); }
  for (let k = 0; k < 6; k++) { g.strokeStyle = 'rgba(20,20,22,0.35)'; g.lineWidth = 2; g.beginPath(); let x = r() * S, y = r() * S; g.moveTo(x, y); for (let q = 0; q < 8; q++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
  const t = ctex(c); t.repeat.set(1 / 6, 1 / 6); return t; }
function slabTex() { const S = 512, [c, g] = cv(S, S), r = R(8); g.fillStyle = '#c4c0b8'; g.fillRect(0, 0, S, S); for (let i = 0; i < 8000; i++) { const v = 170 + r() * 50; g.fillStyle = `rgba(${v},${v},${v - 6},0.4)`; g.fillRect(r() * S, r() * S, 2, 2); }
  g.fillStyle = 'rgba(80,80,80,0.5)'; for (let k = 0; k <= 4; k++) { g.fillRect(k * 128 - 1, 0, 2, S); } const t = ctex(c); t.repeat.set(1 / 6, 1 / 1.5); return t; }
function fieldTex() { const W = 1024, H = 700, [c, g] = cv(W, H); for (let x = 0; x < W; x += 64) { g.fillStyle = (x / 64) % 2 ? '#4e9236' : '#5aa03e'; g.fillRect(x, 0, 64, H); }
  g.strokeStyle = '#f4f4ee'; g.lineWidth = 6; g.strokeRect(40, 40, W - 80, H - 80); g.beginPath(); g.moveTo(W / 2, 40); g.lineTo(W / 2, H - 40); g.stroke(); g.beginPath(); g.arc(W / 2, H / 2, 80, 0, 7); g.stroke();
  for (const x of [40, W - 40]) { g.strokeRect(x - (x > W / 2 ? 140 : 0), H / 2 - 150, 140, 300); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function busSideTex() { const [c, g] = cv(1024, 160); g.fillStyle = '#f2b20a'; g.fillRect(0, 0, 1024, 160); g.fillStyle = '#1a1a1a'; g.font = 'bold 84px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('PLEASANT HILLS SCHOOLS', 512, 84); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// ------------------------------------------------------------------ materials
let _m: ((k: string) => THREE.Material) | null = null;
export function phMats() {
  if (_m) return _m; const H = shMats(), T = townMats(), M: Record<string, THREE.Material> = {}, std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...o});
  const HOUSE = new Set(['roomDark', 'roomLit', 'floorIn', 'curtLit', 'curtDark', 'room0', 'wglass', 'garage', 'lampS', 'slab', 'doorGlass', 'metalD']);
  const X: Record<string, () => THREE.Material> = {
    lawn: () => std({map: lawnTex(), roughness: 0.95}), asphalt: () => std({map: asphaltTex(), roughness: 0.9}), walk: () => std({map: slabTex(), roughness: 0.85}), drive: () => std({color: '#bdb9b0', roughness: 0.85}),
    curbW: () => std({color: '#d8d4cc', roughness: 0.8}), fenceW: () => std({color: '#f6f4ee', roughness: 0.6}), fenceP: () => std({color: '#a8825a', roughness: 0.9}), post: () => std({color: '#5a4a3a', roughness: 0.9}),
    pool: () => std({color: '#3ac0e0', emissive: '#2aa0d0', emissiveIntensity: 0.35, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.88}), coping: () => std({color: '#ece8e0', roughness: 0.7}),
    tramp: () => std({color: '#141416', roughness: 0.8}), trampPad: () => std({color: '#2a6ad8', roughness: 0.6}), hoopO: () => std({color: '#e8601a', roughness: 0.4, metalness: 0.4}), board: () => std({color: '#f6f6f6', roughness: 0.4}),
    busY: () => std({color: '#f2b20a', roughness: 0.45}), busK: () => std({color: '#161616', roughness: 0.5}), stopR: () => std({color: '#c8181e', roughness: 0.4}), glassC: () => std({color: '#2a3440', roughness: 0.1, metalness: 0.5}),
    field: () => std({map: fieldTex(), roughness: 0.95}), bleach: () => std({color: '#b8bcc0', roughness: 0.4, metalness: 0.6}), goal: () => std({color: '#f4f4f0', roughness: 0.5}),
    swing: () => std({color: '#3a6a3a', roughness: 0.7}), mailboxW: () => std({color: '#f4f2ec', roughness: 0.5}), flowers: () => std({color: '#e85a7a', roughness: 0.8}), flowersY: () => std({color: '#f2c23a', roughness: 0.8}),
    mulch: () => std({color: '#5a3a24', roughness: 1}), poleG: () => std({color: '#8a8e92', roughness: 0.4, metalness: 0.7}), cobra: () => std({color: '#6a6e72', roughness: 0.4, metalness: 0.6}),
    hillG: () => std({color: '#4a6a3a', roughness: 1, flatShading: true}), hillG2: () => std({color: '#3a5a30', roughness: 1, flatShading: true}), busSide: () => std({map: busSideTex(), roughness: 0.45}),
    brickSign: () => std({color: '#8a3e2e', roughness: 0.9}),
  };
  return (_m = (key: string) => (M[key] ??= X[key]?.() ?? (HOUSE.has(key) ? H(key) : (key.includes(':') ? H(key) : T(key)))));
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
function schoolBus(bag: Bag, labels: Label[], x: number, z: number, ry: number) {
  const P = fr(bag, x, z, ry), L = 11, W = 2.45; P('busY', wbox(W, 2.0, L - 1.6, 0.12), 0, 1.55, -0.8); P('busY', wbox(W, 1.0, 1.7, 0.15), 0, 1.05, L / 2 - 0.9);   // body + hood
  P('busY', wbox(W - 0.05, 0.25, L - 1.6), 0, 2.62, -0.8);
  for (let k = 0; k < 9; k++) P('glassC', wbox(W + 0.02, 0.62, 0.82), 0, 2.08, L / 2 - 2.4 - k * 1.0);
  P('glassC', wbox(W - 0.2, 0.75, 0.05), 0, 2.08, L / 2 - 1.62);
  for (const y of [1.35, 0.85]) P('busK', wbox(W + 0.03, 0.07, L - 1.6), 0, y, -0.8);
  P('busK', wbox(W + 0.06, 0.35, 0.16), 0, 0.6, L / 2 + 0.02); P('busK', wbox(W + 0.06, 0.35, 0.16), 0, 0.6, -L / 2 + 0.02);
  for (const sz of [L / 2 - 1.3, -L / 2 + 2.2]) for (const sx of [-1, 1]) { const w = cyl(0.5, 0.32, 16); w.rotateZ(PI / 2); P('tire', w, sx * (W / 2 - 0.1), 0.5, sz); }
  const st = new THREE.CylinderGeometry(0.28, 0.28, 0.03, 8); st.rotateZ(PI / 2); P('stopR', st, -W / 2 - 0.08, 1.75, L / 2 - 2.2);   // the STOP arm (folded)
  for (const sx of [-0.5, 0.5]) { P('stopR', wbox(0.18, 0.18, 0.05), sx, 2.85, L / 2 - 1.62); P('stopR', wbox(0.18, 0.18, 0.05), sx, 2.85, -L / 2); }
  const s = Math.sin(ry), c = Math.cos(ry);
  for (const sd of [-1, 1]) labels.push({tex: busSideTex(), w: 5.6, h: 0.5, p: [x + sd * (W / 2 + 0.03) * c - 0.6 * s, 2.5, z - sd * (W / 2 + 0.03) * s - 0.6 * c], ry: ry + sd * PI / 2});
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
function streetLight(bag: Bag, x: number, z: number, side: number) { bag.add('poleG', cyl(0.09, 7.5, 10, 0.07), x, 3.75, z); const a = cyl(0.05, 2.0, 6); a.rotateX(PI / 2); bag.add('poleG', a, x, 7.4, z - side * 1.0);
  bag.add('cobra', wbox(0.36, 0.16, 0.8, 0.06), x, 7.35, z - side * 2.1); bag.add('lampGlass', wbox(0.3, 0.03, 0.6), x, 7.26, z - side * 2.1); }
function tree(bag: Bag, x: number, z: number, h: number, seed: number) { const r = R(seed), s = h / 9; bag.add('bark', new THREE.CylinderGeometry(0.16 * s, 0.26 * s, 4.4 * s, 7), x, 2.2 * s, z);
  for (let k = 0; k < 3; k++) { const a = r() * 2 * PI, len = 2.0 * s, g = new THREE.CylinderGeometry(0.06 * s, 0.12 * s, len, 5); g.translate(0, len / 2, 0); g.rotateZ(0.6 + r() * 0.3); g.rotateY(a); bag.add('bark', g, x, 3.8 * s, z); } }
export type Tree = {x: number; z: number; h: number; col: number; seed: number};
let _trees: Tree[] | null = null;
export function phTrees(): Tree[] {
  if (_trees) return _trees; const o: Tree[] = [], r = R(91); let n = 0; const add = (x: number, z: number, h: number) => o.push({x, z, h, col: Math.floor(r() * 6), seed: n++ * 13 + 1});
  for (const s of [-1, 1]) for (let x = PH.x0 + 70; x < 150; x += 15 + r() * 4) { if (x < -120 && s < 0) continue; add(x + r() * 2, s * (PH.road + 0.75 + 0.15), 8 + r() * 3); }   // the verge
  for (const L of shLots()) { if (!L.tree || L.kind === 'school') continue; const out = Math.sign(L.fz) || 1;
    if (L.id.startsWith('N') || L.id.startsWith('S')) { add(L.x + (L.garage > 0 ? -1 : 1) * (L.w / 2 + 1.5), L.fz - out * (4 + r() * 4), 9 + r() * 4); if (r() < 0.6) add(L.x + (r() - 0.5) * L.w, L.fz + out * (L.d + 9 + r() * 3), 10 + r() * 4); }
    else if (r() < 0.6) add(L.x + (r() - 0.5) * L.w, L.fz + (L.z > L.fz ? 1 : -1) * (L.d + 3), 9 + r() * 4); }
  for (let i = 0; i < 640; i++) { const s = r() < 0.5 ? 1 : -1; add(-260 + r() * 520, s * (78 + r() * 90), 11 + r() * 7); }   // the woods
  for (let i = 0; i < 160; i++) { const s = r() < 0.5 ? 1 : -1; add(s < 0 ? -215 - r() * 60 : 192 + r() * 60, -76 + r() * 152, 11 + r() * 7); }
  return (_trees = o.filter((t) => !(Math.hypot(t.x - PH.cul[0], t.z - PH.cul[2]) < PH.culR + 1.5) && !(t.x < -115 && t.x > -190 && Math.abs(t.z) < 56 && Math.abs(t.z) > PH.road + 1.5)));
}

function build() {
  const bag = new Bag(), labels: Label[] = [], L = shLots(), X0 = PH.x0, X1 = PH.cul[0], LEN = X1 - X0;
  // Oak Lane: asphalt, centre line, curbs, verge, sidewalks; the cul-de-sac circle; the back streets
  bag.add('asphalt', wbox(LEN, 0.04, PH.road * 2), X0 + LEN / 2, 0.02, 0);
  for (let x = X0 + 2; x < X1 - 10; x += 7) bag.add('paintY', wbox(3.5, 0.01, 0.12), x, 0.045, 0);
  for (const s of [-1, 1]) { bag.add('curbW', wbox(LEN, 0.15, 0.2), X0 + LEN / 2, 0.075, s * (PH.road + 0.1)); bag.add('walk', wbox(LEN, 0.08, PH.walk - PH.verge), X0 + LEN / 2, 0.05, s * (PH.verge + PH.walk) / 2); }
  { const [cx, , cz] = PH.cul; bag.add('asphalt', new THREE.CylinderGeometry(PH.culR, PH.culR, 0.04, 48), cx, 0.021, cz); const ring = new THREE.TorusGeometry(PH.culR + 0.1, 0.1, 4, 64); ring.rotateX(PI / 2); bag.add('curbW', ring, cx, 0.08, cz);
    bag.add('lawn', new THREE.CylinderGeometry(4.5, 4.5, 0.12, 32), cx, 0.06, cz); bag.add('curbW', (() => { const g = new THREE.TorusGeometry(4.55, 0.1, 4, 40); g.rotateX(PI / 2); return g; })(), cx, 0.1, cz);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI; bag.add(k % 2 ? 'flowers' : 'flowersY', new THREE.IcosahedronGeometry(0.4, 1), cx + Math.cos(a) * 3.2, 0.3, cz + Math.sin(a) * 3.2); } }
  for (const s of [-1, 1]) { bag.add('asphalt', wbox(300, 0.04, PH.backRoad * 2), 15, 0.02, s * PH.back); for (const e of [-1, 1]) bag.add('curbW', wbox(300, 0.15, 0.2), 15, 0.075, s * PH.back + e * (PH.backRoad + 0.1)); }
  for (const xx of [-116, 154]) bag.add('asphalt', wbox(8, 0.042, PH.back * 2), xx, 0.021, 0);   // the two cross streets to the back streets
  // buildings
  for (const H of L) sBuilding(bag, labels, H);
  // yards
  for (const H of L) { if (H.kind === 'school') continue; const P = fr(bag, H.x, H.z, H.ry), hd = H.d / 2, main = H.id[0] === 'N' || H.id[0] === 'S', cul = H.id[0] === 'C';
    const roadLz = main ? -(PH.front - PH.walk) - hd : cul ? -hd - 11.6 : -hd - 7;   // local z of the sidewalk edge (front of the lot)
    const gx = H.kind === 'colonial' ? H.garage * (H.w / 2 - (H.w - 10) / 2) : H.kind === 'ranch' ? H.garage * (H.w / 2 - 3.2) : H.drive * (H.w / 2 + 1.8);
    const dl = Math.abs(roadLz + hd) + 0.2, dzc = (-hd + roadLz) / 2;
    // the drive runs from under the garage door to the back of the curb (never onto the road): Oak Lane lots end at |z| = road + 0.2
    const dwW = H.kind === 'colonial' ? 5.8 : H.kind === 'ranch' ? 5.4 : 3.0, dz0 = -hd + 0.1, dz1 = main ? -hd - (PH.front - PH.road - 0.2) : roadLz - 0.9;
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
    // backyard: privacy fence, pool / trampoline / swing set
    if (main) { const by = PH.front - PH.walk + 0; void by; const bz0 = hd, bz1 = hd + (38 - PH.front - H.d) + 2.5;
      for (const e of [-1, 1]) P('fenceP', wbox(0.08, 1.8, bz1 - bz0 - 0.5), e * (PH.pitch / 2 - 0.3), 0.9, (bz0 + bz1) / 2 + 0.25); P('fenceP', wbox(PH.pitch - 0.6, 1.8, 0.08), 0, 0.9, bz1);
      if (H.pool) pool(P, 0, (bz0 + bz1) / 2 + 0.6, 4.2, 7.5); else if (r() < 0.5) trampoline(bag, ...(lotW(H, 3 * (r() - 0.5), 0, (bz0 + bz1) / 2).filter((_, i) => i !== 1) as [number, number])); else swingSet(P, 0, (bz0 + bz1) / 2); } }
  // street lights, hydrants
  for (let x = X0 + 30; x < X1 - 14; x += 38) { const s = Math.round(x / 38) % 2 ? 1 : -1; streetLight(bag, x, s * (PH.verge - 0.3), s); }
  for (const [x, s] of [[-80, 1], [18, -1], [96, 1], [-140, 1]] as [number, number][]) { bag.add('hydrant', cyl(0.15, 0.7, 10, 0.18), x, 0.42, s * 4.7); bag.add('hydrant', new THREE.SphereGeometry(0.16, 10, 6), x, 0.8, s * 4.7); }
  // the school: front lawn, the bus loop, flagpole, monument sign, buses; the field + bleachers + goals across the road
  { const S = PH.school; bag.add('drive', wbox(S.w + 10, 0.05, 6), S.x, 0.03, S.z + 3.2); bag.add('walk', wbox(7, 0.06, S.z * -1 - PH.walk - 3), S.x, 0.035, (S.z + 6 - PH.walk) / 2);
    const [fx, , fz] = PH.flag; bag.add('poleG', cyl(0.12, 12, 10, 0.07), fx, 6, fz); bag.add('brass', new THREE.SphereGeometry(0.15, 10, 8), fx, 12.1, fz); bag.add('curbW', cyl(1.4, 0.3, 16), fx, 0.15, fz);
    bag.add('brickSign', wbox(5.4, 1.6, 0.6), S.x + 14, 0.8, -PH.walk - 3.5); bag.add('coping', wbox(5.6, 0.12, 0.7), S.x + 14, 1.66, -PH.walk - 3.5);
    labels.push({tex: signTex('PLEASANT HILLS  \u2022  GO HAWKS!', '#f4f0e6', '#1e2a4a', 1024, 220, 'bold 96px Georgia, serif'), w: 4.8, h: 1.03, p: [S.x + 14, 0.86, -PH.walk - 3.5 + 0.31], ry: 0});
    for (const [x, k] of [[-176, 0], [-163, 1], [-150, 2]] as [number, number][]) schoolBus(bag, labels, x, -2.0, PI / 2 + (k ? 0 : 0));
    const F = PH.field; bag.add('field', new THREE.PlaneGeometry(F.w, F.d).rotateX(-PI / 2), F.x, 0.03, F.z);
    for (const e of [-1, 1]) { const gx = F.x + e * (F.w / 2 - 3); bag.add('goal', cyl(0.06, 2.4, 8), gx, 1.2, F.z - 3.6); bag.add('goal', cyl(0.06, 2.4, 8), gx, 1.2, F.z + 3.6); const b = cyl(0.06, 7.2, 8); b.rotateX(PI / 2); bag.add('goal', b, gx, 2.4, F.z); }
    for (let k = 0; k < 5; k++) bag.add('bleach', wbox(24, 0.08, 0.6), F.x, 0.5 + k * 0.45, F.z + F.d / 2 + 1.5 + k * 0.6); for (const x of [-11, 0, 11]) bag.add('bleach', wbox(0.1, 2.6, 3.2), F.x + x, 1.3, F.z + F.d / 2 + 2.7); }
  for (const T of phTrees()) tree(bag, T.x, T.z, T.h, T.seed);
  return {bag, labels};
}

// ------------------------------------------------------------------ components
let _objs: THREE.Object3D[] | null = null;
/** the whole static suburb (no sky) */
export const PleasantHills: React.FC = () => { const o = useMemo(() => (_objs ??= (() => { const {bag, labels} = build(); return meshesOf(bag, labels, phMats()); })()), []);
  return <>{o.map((m, i) => <primitive key={i} object={m} />)}</>; };
/** lawn under everything */
export const PhGround: React.FC = () => { const m = useMemo(() => phMats()('lawn'), []); return <mesh position={[0, 0, 0]} rotation-x={-PI / 2} material={m} receiveShadow><planeGeometry args={[1600, 1600, 8, 8]} /></mesh>; };
const TCOL = ['#4e8a34', '#5a9a3a', '#3e7a2e', '#6aa040', '#467e30', '#78a848'];
function canopyTex() { const S = 256, [c, g] = cv(S, S), r = R(4); g.fillStyle = '#b8c0a8'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) { const v = 150 + r() * 105, x = r() * S, y = r() * S, s = 3 + r() * 5; g.fillStyle = `rgb(${v * 0.9},${v},${v * 0.8})`; g.beginPath(); g.ellipse(x, y, s, s * 0.6, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(20,30,10,0.5)'; g.fillRect(r() * S, r() * S, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function blobGeo() { const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.14 * Math.sin(x * 5.1 + y * 3.3) * Math.cos(z * 4.7 - y * 2.1) + 0.07 * Math.sin(x * 11 + z * 9) + 0.045 * Math.sin(x * 23 + y * 19 + z * 17); p.setXYZ(i, x * k, y * k * 0.82, z * k); }
  g.computeVertexNormals(); return g; }
let _can: THREE.InstancedMesh | null = null;
/** summer canopies (instanced): each tree = 9 lumpy leaf masses */
export const PhCanopies: React.FC = () => { const o = useMemo(() => (_can ??= (() => { const T = phTrees(), N = 9, im = new THREE.InstancedMesh(blobGeo(), new THREE.MeshStandardMaterial({map: canopyTex(), roughness: 0.95}), T.length * N);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), C = new THREE.Color(); let i = 0;
  for (const t of T) { const r = R(t.seed + 5), s = t.h / 9, cy = t.h * 0.66;
    for (let k = 0; k < N; k++) { const a = k / N * 2 * PI * 2.3 + r(), rad = k === 0 ? 0 : (1.3 + r() * 1.1) * s, y = k === 0 ? cy + 0.7 * s : cy - 0.6 * s + r() * 2.2 * s, sz = (k === 0 ? 1.9 : 1.05 + r() * 0.55) * s;
      Q.setFromEuler(new THREE.Euler(r() * 0.4, r() * 6, r() * 0.4)); M.compose(new THREE.Vector3(t.x + Math.cos(a) * rad, y, t.z + Math.sin(a) * rad), Q, new THREE.Vector3(sz, sz, sz)); im.setMatrixAt(i, M);
      C.set(TCOL[(t.col + (r() < 0.25 ? 1 : 0)) % TCOL.length]).multiplyScalar(1.15 + r() * 0.25); im.setColorAt(i, C); i++; } }
  im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; return im; })()), []); return <primitive object={o} />; };
/** far green hills */
export const PhHills: React.FC = () => { const o = useMemo(() => { const g = new THREE.Group(), m = phMats(), r = R(9);
  for (let k = 0; k < 34; k++) { const a = k / 34 * 2 * PI + r() * 0.15, d = 560 + r() * 220, h = 40 + r() * 80, c = new THREE.SphereGeometry(1, 18, 10);
    c.scale(h * (2.2 + r()), h, h * (1.6 + r() * 0.6)); const q = new THREE.Mesh(c, r() < 0.6 ? m('hillG') : m('hillG2')); q.position.set(Math.cos(a) * d, -h * 0.25, Math.sin(a) * d); q.receiveShadow = true; g.add(q); }
  return g; }, []); return <primitive object={o} />; };
