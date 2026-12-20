// ENGINE kit rectangle/town (2026-12-15, 18_rectangle): MAPLE FALLS - a realistic small American town in late October.
// MAPLE AVENUE runs along x at z = 0 (asphalt |z| < 4.5, curbs, sidewalks to 6.5). In the middle (|x| < 30) it is MAIN STREET: ten brick
// shops on the sidewalk (the MAPLE DINER, RAY'S TV & RADIO...). Cross streets at x = +-37 and +-115. The TOWN HALL with its clock tower
// (N, x 55), the white CHURCH with its steeple (S, x -55), the PARK with the gazebo (S, x 45..75). Everywhere else: houses of five
// designs (kits/rectangle/houses: Craftsman, Queen Anne, Cape Cod, Tudor, Dutch colonial), front yards with red/orange/gold maples,
// leaves on the lawns, picket fences, mailboxes, pumpkins, parked cars, lamp posts; back streets with more houses, a water tower that
// says MAPLE FALLS, a forest of pines and autumn trees round the town, far hills; the welcome sign (population) at x = 178.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Bag, wbox} from '../suburb/suburb';
import {meshesOf, GLOW} from '../hollow/town';
import {cv} from '../suburb/matlib';
import type {Label} from '../sky/sky';
import {building, mapleMats, signTex, lotW, R, type MLot, type Kind, type V3} from './houses';
export {lotW, R, type MLot, type V3};

const PI = Math.PI;
const ctex = (c: HTMLCanvasElement, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };

// ------------------------------------------------------------------ layout
export const MF = {road: 4.5, walk: 6.5, front: 13, shopFront: 6.6, back: 52, backRoad: 4, x0: -185, x1: 185, cross: [-115, -37, 37, 115], crossW: 4, edge: 178};
export const PARK = {x0: 44, x1: 76, z0: -9, z1: -30, gazebo: [60, 0, -22] as V3};
export const WATER_TOWER: V3 = [18, 0, 92];
export const SIGN_AT: V3 = [MF.edge, 0, -8.2];
const PAL: Record<string, {walls: string[]; acc: string[]}> = {
  craft: {walls: ['#5f6e4c', '#6e4c3a', '#7a6c46', '#3e5a58', '#8c6c38', '#4c5a6a'], acc: ['#8a5a36', '#a8743a', '#6a4a30', '#7a6a4a']},
  queen: {walls: ['#5a2e3e', '#2e4a5c', '#6c7c5c', '#c49e4e', '#7a3a2e', '#4a5a3a'], acc: ['#c8883a', '#8a3a3a', '#3a6a6a', '#d8b860', '#6a2a3a']},
  cape: {walls: ['#ece8de', '#8a9cae', '#c4bcae', '#a8b8a0', '#d8d0bc', '#6a7a8a'], acc: ['#1e2a3a', '#23362a', '#5a1e1e', '#2a2a2e']},
  tudor: {walls: ['#8a4a3a', '#7a5040', '#9a5a46', '#6e4234'], acc: ['#3a2a1e']},
  gambrel: {walls: ['#8a2e24', '#d4b45a', '#e6ded0', '#5a6a7a', '#7a8a6a'], acc: ['#1e2a3a', '#2a2a2e', '#23362a', '#ece8de']},
};
const ROOFS = ['#3a3632', '#4a3a30', '#2e3438', '#5a3a2e', '#3c403a', '#2a2c30'], DOORS = ['#8a1f1c', '#1f3a2a', '#1c2a44', '#5a3a24', '#b8902a', '#2a2a2e'];
const CARS = ['#8a1f1c', '#2a4a6a', '#d8d8d4', '#3a3a3e', '#5a6a5a', '#b8a070', '#6a2a2a', '#1e2e3a'];
const DIM: Record<string, [number, number]> = {craft: [11, 10], queen: [10, 11], cape: [10, 8], tudor: [11, 10], gambrel: [10.5, 9]};
const KINDS: Kind[] = ['craft', 'queen', 'cape', 'tudor', 'gambrel', 'craft', 'cape', 'queen'];
const SHOPS: Record<string, [string, [string, string], [string, string], string]> = {   // sign, sign colours (band, inside light), awning stripes, brick
  'N,-24': ['HARDWARE', ['#2a3a2a', '#fff0d0'], ['#2e5a3a', '#ece4d0'], '#8a4a38'], 'N,-12': ['BARBER SHOP', ['#1c2a44', '#f4f0e8'], ['#b8282a', '#f4f0e8'], '#7a3e30'],
  'N,0': ['MAPLE DINER', ['#8a1f1c', '#ffe4b0'], ['#b8282a', '#f4f0e8'], '#9a5a44'], 'N,12': ['BOOKS', ['#3a2a44', '#ffd8a0'], ['#4a2a5a', '#e8dcc8'], '#6a4a3a'],
  'N,24': ['BAKERY', ['#6a3a24', '#ffe0b0'], ['#c88a3a', '#f4ecd8'], '#a8684a'],
  'S,-24': ['POST OFFICE', ['#1c2a44', '#f0f0ff'], ['#1c3a6a', '#ece8e0'], '#8a5444'], 'S,-12': ["RAY'S TV & RADIO", ['#1a1a1e', '#ffd8a8'], ['#2a2a2e', '#c8c8c8'], '#7a4a3a'],
  'S,0': ['PHARMACY', ['#1e4a3a', '#f0fff4'], ['#2a6a4a', '#f0f0e8'], '#94503e'], 'S,12': ['GROCERY', ['#5a3a1a', '#fff4d8'], ['#c84a1a', '#f4ecd8'], '#7e4634'],
  'S,24': ['FLOWERS', ['#5a2a3a', '#ffe0e8'], ['#c86a8a', '#f8eef0'], '#9a5e48'],
};
/** story lots: their design is fixed (breakfast porch = Cape Cod S-85, the midnight trash = Queen Anne S-100, Leo's house = Craftsman N-70) */
export const FORCE: Record<string, Kind> = {'S,-85': 'cape', 'S,-100': 'queen', 'N,-70': 'craft', 'N,-85': 'tudor', 'S,-70': 'gambrel', 'N,-100': 'queen', 'S,-130': 'tudor', 'N,-130': 'gambrel'};
const nearCross = (x: number, m = 9.5) => MF.cross.some((c) => Math.abs(x - c) < m);
let _lots: MLot[] | null = null;
export function mapleLots(): MLot[] {
  if (_lots) return _lots; const o: MLot[] = []; let idx = 0;
  const add = (row: MLot['row'], x: number, fz: number, side: 1 | -1, dir: 1 | -1, yard: number, kind: Kind, extra: Partial<MLot> = {}) => {
    const r = R(idx * 131 + 29); for (let q = 0; q < 4; q++) r(); const pal = PAL[kind], [w, d] = extra.w && extra.d ? [extra.w, extra.d] : DIM[kind] ?? [11, 10];
    o.push({id: `${row}${x}`, kind, row, idx, x, z: fz - dir * d / 2, ry: dir < 0 ? 0 : PI, side, fz, yard, w, d,
      wall: pal ? pal.walls[Math.floor(r() * pal.walls.length)] : '#8a4a38', roof: ROOFS[Math.floor(r() * ROOFS.length)], trim: 'paint:' + (r() < 0.8 ? '#ece4d0' : '#f6f4ee'),
      door: DOORS[Math.floor(r() * DOORS.length)], accent: pal ? pal.acc[Math.floor(r() * pal.acc.length)] : '#2a2a2a', litP: 0.35 + r() * 0.45, seed: idx * 7 + 3,
      fence: r() < 0.55, drive: r() < 0.5 ? 1 : -1, car: r() < 0.45 ? CARS[Math.floor(r() * CARS.length)] : null, tree: r() < 0.85, pumpkins: r() < 0.7 ? 1 + Math.floor(r() * 3) : 0, ...extra});
    idx++; };
  // Maple Ave / Main Street
  for (const [tag, side] of [['N', 1], ['S', -1]] as const) {
    const row = side > 0 ? 'mn' : 'ms', dir = (side > 0 ? -1 : 1) as 1 | -1, fz = side * MF.front;
    for (let x = -24; x <= 24; x += 12) { const s = SHOPS[`${tag},${x}`], r = R(x * 7 + side * 3 + 99);
      add(row, x, side * MF.shopFront, side, dir, 0, 'shop', {w: 11.8, d: 14, sign: s[0], signCol: s[1], awn: s[2], wall: s[3], accent: ['#2a3a2a', '#3a2a24', '#1c2a3a', '#4a2a2a'][Math.floor(r() * 4)], door: '#2a2a2a', trim: 'paint:#ece4d0',
        fence: false, car: null, tree: false, pumpkins: x === 0 ? 0 : (r() < 0.5 ? 2 : 0), litP: 0.6}); }
    const xs = side > 0 ? [-160, -145, -130, -100, -85, -70, -55, 72, 87, 100, 130, 145, 160] : [-160, -145, -130, -100, -85, -70, 87, 100, 130, 145, 160];
    xs.forEach((x) => add(row, x, fz, side, dir, MF.front - MF.walk, FORCE[`${tag},${x}`] ?? KINDS[Math.floor(rnd(x * 0.37 + side * 11) * KINDS.length)]));
    if (side > 0) add(row, 55, fz + 1, side, dir, MF.front + 1 - MF.walk, 'hall', {id: 'hall', w: 20, d: 14, wall: '#8a4636', roof: '#3a3c40', trim: 'paint:#f2eee4', door: '#3a2418', fence: false, car: null, tree: false, pumpkins: 0, litP: 0.5});
    else add(row, -55, fz - 1, side, dir, MF.front - MF.walk + 1, 'church', {id: 'church', w: 12, d: 17, wall: '#eeeae0', roof: '#33363c', trim: 'paint:#f6f4ee', door: '#6a2a1e', fence: false, car: null, tree: false, pumpkins: 0, litP: 1});
  }
  // back streets: two more rows each side
  const BR: [MLot['row'], number, 1 | -1, 1 | -1, number][] = [['bn', MF.back - MF.backRoad - 6, 1, 1, 5], ['fn', MF.back + MF.backRoad + 5, 1, -1, 4], ['bs', -(MF.back - MF.backRoad - 6), -1, -1, 5], ['fs', -(MF.back + MF.backRoad + 5), -1, 1, 4]];
  for (const [row, fz, side, dir, yard] of BR) for (let x = -170; x <= 170; x += 15) { if (nearCross(x, 10)) continue; const r = R(idx * 17 + 5); add(row, x + (r() - 0.5) * 2, fz, side, dir, yard, KINDS[Math.floor(r() * KINDS.length)], {fence: false}); }
  return (_lots = o);
}
export const lotById = (id: string) => mapleLots().find((L) => L.id === id)!;

// ------------------------------------------------------------------ textures
/** autumn lawn: worn dark grass, bits of soil, and fallen maple leaves (tiles every 6 m) */
function lawnTex() { const S = 1024, [c, g] = cv(S, S), r = R(21); g.fillStyle = '#4a5530'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 26000; i++) { const v = r(), x = r() * S, y = r() * S; g.fillStyle = v < 0.5 ? `rgba(${60 + r() * 40},${75 + r() * 40},${30 + r() * 20},0.6)` : v < 0.8 ? `rgba(${90 + r() * 40},${95 + r() * 30},${40 + r() * 20},0.5)` : `rgba(${70 + r() * 20},${55 + r() * 15},${35},0.45)`;
    g.fillRect(x, y, 1.5, 3 + r() * 5); }
  const LC = ['#c8441e', '#e0701e', '#e8a23a', '#b8341a', '#d8902e', '#8a5a2a', '#a8381a', '#f0b848'];
  for (let i = 0; i < 1500; i++) { const x = r() * S, y = r() * S, s = 4 + r() * 6; g.save(); g.translate(x, y); g.rotate(r() * 7); g.fillStyle = LC[Math.floor(r() * LC.length)]; g.globalAlpha = 0.65 + r() * 0.35;
    g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * 2 * PI; g.lineTo(Math.cos(a) * s, Math.sin(a) * s); g.lineTo(Math.cos(a + 0.6) * s * 0.45, Math.sin(a + 0.6) * s * 0.45); } g.fill(); g.restore(); }
  const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 6, 1 / 6); return t; }
/** canopy leaf texture (light, tinted per tree by instance colour) */
function canopyTex() { const S = 256, [c, g] = cv(S, S), r = R(4); g.fillStyle = '#b8b0a0'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) { const v = 140 + r() * 115, x = r() * S, y = r() * S, s = 3 + r() * 5; g.fillStyle = `rgb(${v},${v * (0.88 + r() * 0.1)},${v * 0.8})`; g.beginPath(); g.ellipse(x, y, s, s * 0.6, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(30,20,10,0.5)'; g.fillRect(r() * S, r() * S, 2, 2); }
  const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
type SkyMode = 'night' | 'morning' | 'day' | 'dusk';
export type {SkyMode};
function skyTex(mode: SkyMode) {
  const W = 2048, H = 1024, [c, g] = cv(W, H), r = R(41), grd = g.createLinearGradient(0, 0, 0, H / 2);
  const C: Record<SkyMode, [number, string][]> = {night: [[0, '#04060e'], [0.6, '#0c1428'], [1, '#1a2440']], morning: [[0, '#7ea0c8'], [0.55, '#b8c8dc'], [0.88, '#f0d8b8'], [1, '#f6e4c8']],
    day: [[0, '#4a7ab8'], [0.6, '#8ab0d8'], [1, '#d0dce8']], dusk: [[0, '#1a2244'], [0.55, '#3a3e6a'], [0.85, '#b06a58'], [1, '#e8925a']]};
  for (const [k, col] of C[mode]) grd.addColorStop(k, col); g.fillStyle = grd; g.fillRect(0, 0, W, H / 2); g.fillStyle = C[mode][C[mode].length - 1][1]; g.fillRect(0, H / 2, W, H / 2);
  if (mode !== 'night') { g.filter = 'blur(22px)'; for (let i = 0; i < 60; i++) { const y = H * (0.08 + r() * 0.36); g.fillStyle = mode === 'dusk' ? `rgba(200,140,140,${0.1 + r() * 0.15})` : `rgba(250,250,252,${0.2 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * W, y, 100 + r() * 240, 20 + r() * 36, 0, 0, 7); g.fill(); } g.filter = 'none'; }
  if (mode === 'night' || mode === 'dusk') for (let i = 0; i < (mode === 'night' ? 1800 : 250); i++) { const y = r() * H * 0.48, a = (0.25 + r() * 0.75) * (1 - y / (H * 0.5)) * (mode === 'dusk' ? 0.5 : 1);
    g.fillStyle = `rgba(255,255,255,${a})`; const s = r() < 0.04 ? 2.4 : 1.2; g.fillRect(r() * W, y, s, s); }
  const t = ctex(c); t.mapping = THREE.EquirectangularReflectionMapping; return t;
}
function popTex(n: number) { const [c, g] = cv(1024, 640); g.fillStyle = '#2e5a3a'; g.fillRect(0, 0, 1024, 640); g.strokeStyle = '#f2ead4'; g.lineWidth = 14; g.strokeRect(26, 26, 972, 588);
  g.fillStyle = '#f2ead4'; g.textAlign = 'center'; g.font = 'italic 64px Georgia, serif'; g.fillText('Welcome to', 512, 150); g.font = 'bold 150px Georgia, serif'; g.fillText('MAPLE FALLS', 512, 310);
  g.font = 'bold 90px Georgia, serif'; g.fillText('POP. ' + n.toLocaleString('en-US'), 512, 470); g.font = '40px Georgia, serif'; g.fillText('EST. 1887', 512, 560);
  // a maple leaf in each corner
  for (const [x, y] of [[110, 120], [914, 120]]) { g.save(); g.translate(x, y); g.fillStyle = '#d8582a'; g.beginPath(); for (let k = 0; k < 5; k++) { const a = -PI / 2 + k / 5 * 2 * PI; g.lineTo(Math.cos(a) * 42, Math.sin(a) * 42); g.lineTo(Math.cos(a + 0.63) * 18, Math.sin(a + 0.63) * 18); } g.fill(); g.restore(); }
  return ctex(c); }

// ------------------------------------------------------------------ materials
let _m: ((k: string) => THREE.Material) | null = null;
export function townMats() {
  if (_m) return _m; const base = mapleMats(), M: Record<string, THREE.Material> = {}, std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...o});
  const X: Record<string, () => THREE.Material> = {
    lawn: () => std({map: lawnTex(), roughness: 0.95}), drive: () => std({color: '#6a6c6e', roughness: 0.8}),
    headL: () => std({color: '#f4f2ea', emissive: '#fff4d8', emissiveIntensity: 0.25, roughness: 0.2}), tailL: () => std({color: '#a8141a', emissive: '#c81418', emissiveIntensity: 0.35, roughness: 0.3}), carGlass: () => std({color: '#1e2630', roughness: 0.08, metalness: 0.6}),
    lampGlass: () => std({color: '#fff1c8', emissive: '#ffd58a', emissiveIntensity: 3.2, roughness: 0.3}), iron: () => std({color: '#1e2420', roughness: 0.45, metalness: 0.6}),
    mailbox: () => std({color: '#2a2e34', roughness: 0.4, metalness: 0.5}), flag: () => std({color: '#c8261e', roughness: 0.5}),
    pumpkin: () => std({color: '#e0701a', roughness: 0.6}), stem: () => std({color: '#4a5a2a', roughness: 0.8}), hay: () => std({color: '#c8a85a', roughness: 1}),
    leafPile: () => std({color: '#b8581e', roughness: 1, flatShading: true}), leafPile2: () => std({color: '#d8902e', roughness: 1, flatShading: true}),
    hydrant: () => std({color: '#c8261e', roughness: 0.4, metalness: 0.3}), bench: () => std({color: '#3a5a3a', roughness: 0.6, metalness: 0.4}),
    gazebo: () => std({color: '#f2eee4', roughness: 0.6}), gzRoof: () => std({color: '#3a4a44', roughness: 0.7}), bulbW: () => std({color: '#fff4d8', emissive: '#ffe0a0', emissiveIntensity: 2.4, roughness: 0.3}),
    tower: () => std({color: '#b8c0c8', roughness: 0.45, metalness: 0.5}), towerLeg: () => std({color: '#8a929a', roughness: 0.5, metalness: 0.5}),
    hill: () => std({color: '#2a3020', roughness: 1, flatShading: true}), hill2: () => std({color: '#4a3a24', roughness: 1, flatShading: true}),
    bark: () => std({color: '#3a2e26', roughness: 1, flatShading: true}), signPost: () => std({color: '#5a4030', roughness: 0.9}), paintY: () => std({color: '#d8b040', roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}),
    paintW: () => std({color: '#e8e8e0', roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}),
  };
  return (_m = (key: string) => (M[key] ??= X[key]?.() ?? base(key)));
}

// ------------------------------------------------------------------ builders
/** local x of the front door per house kind, and how far out the front steps reach */
export const DOOR_LX: Partial<Record<Kind, (w: number) => number>> = {craft: (w) => -w / 2 + 2.3, queen: () => 1.3, tudor: (w) => -w / 2 + 3.0, gambrel: (w) => w / 2 - 3.55, cape: () => 0};
const STEP_OUT: Partial<Record<Kind, number>> = {craft: 3.1, queen: 2.9, tudor: 1.7, gambrel: 0.9, cape: 0.9};
function picket(bag: Bag, x0: number, x1: number, z: number, gaps: number[]) {
  const ok = (x: number) => !gaps.some((g) => Math.abs(x - g) < 0.8);
  for (let x = x0; x <= x1; x += 0.24) { if (!ok(x)) continue; bag.add('fence', wbox(0.08, 0.9, 0.03), x, 0.47, z); bag.add('fence', new THREE.ConeGeometry(0.06, 0.1, 4), x, 0.97, z, PI / 4); }
  for (const y of [0.3, 0.72]) { let s0 = x0; for (const g of [...gaps.filter((q) => q > x0 && q < x1).sort((p, q) => p - q), x1 + 0.8]) { const s1 = g - 0.8; if (s1 - s0 > 0.2) bag.add('fence', wbox(s1 - s0, 0.07, 0.03), (s0 + s1) / 2, y, z - Math.sign(z) * 0.03); s0 = g + 0.8; } }
}
function mailbox(bag: Bag, x: number, z: number, ry: number) {
  bag.add('post', wbox(0.1, 1.05, 0.1), x, 0.52, z); bag.add('mailbox', wbox(0.5, 0.26, 0.24, 0.08), x, 1.15, z, ry); bag.add('flag', wbox(0.03, 0.2, 0.05), x + Math.cos(ry) * 0.2, 1.3, z - Math.sin(ry) * 0.2, ry); }
function pumpkin(bag: Bag, x: number, y: number, z: number, s: number) { const g = new THREE.SphereGeometry(0.2 * s, 12, 8), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 - 0.06 * Math.abs(Math.cos(a * 4)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * 0.78, p.getZ(i) * k); } g.computeVertexNormals();
  bag.add('pumpkin', g, x, y + 0.16 * s, z); bag.add('stem', new THREE.CylinderGeometry(0.02 * s, 0.03 * s, 0.08 * s, 5), x, y + 0.34 * s, z); }
/** Victorian lamp post: fluted post, cross arm with two glass globes */
export const LAMPS: V3[] = (() => { const o: V3[] = []; for (let x = -176; x <= 176; x += 22) { const z = (Math.round(x / 22) % 2 ? 1 : -1) * (MF.walk - 0.5); if (!nearCross(x, 4)) o.push([x, 0, z]); } return o; })();
function lamp(bag: Bag, [x, , z]: V3) {
  bag.add('iron', new THREE.CylinderGeometry(0.07, 0.11, 3.9, 12), x, 1.95, z); bag.add('iron', new THREE.CylinderGeometry(0.18, 0.22, 0.45, 12), x, 0.22, z);
  bag.add('iron', wbox(1.1, 0.06, 0.06), x, 3.95, z); for (const s of [-1, 1]) { bag.add('iron', new THREE.CylinderGeometry(0.09, 0.06, 0.12, 10), x + s * 0.5, 4.04, z);
    bag.add('lampGlass', new THREE.SphereGeometry(0.19, 14, 10), x + s * 0.5, 4.26, z); bag.add('iron', new THREE.ConeGeometry(0.08, 0.12, 8), x + s * 0.5, 4.5, z); }
  bag.add('iron', new THREE.SphereGeometry(0.07, 8, 6), x, 4.08, z);
}
/** a parked car (sedan / wagon / pickup) facing ry */
function car(bag: Bag, x: number, z: number, ry: number, col: string, seed: number) {
  const r = R(seed), kind = r(), put = (k: string, g: THREE.BufferGeometry, lx: number, ly: number, lz: number) => { const cs = Math.cos(ry), sn = Math.sin(ry); bag.add(k, g, x + lx * cs + lz * sn, ly, z - lx * sn + lz * cs, ry); };
  const P = 'paint:' + col; put(P, wbox(1.85, 0.75, 4.5, 0.22), 0, 0.68, 0);
  if (kind < 0.7) { put(P, wbox(1.7, 0.62, 2.3, 0.18), 0, 1.33, -0.1); put('carGlass', wbox(1.72, 0.46, 2.1), 0, 1.34, -0.1); }
  else { put(P, wbox(1.7, 0.66, 1.5, 0.18), 0, 1.35, -0.55); put('carGlass', wbox(1.72, 0.5, 1.3), 0, 1.36, -0.55); put('paint:#1a1a1a', wbox(1.8, 0.1, 1.9), 0, 1.07, 1.25); }
  for (const sx of [-0.84, 0.84]) for (const sz of [-1.4, 1.4]) { const w = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 16); w.rotateZ(PI / 2); put('tire', w, sx, 0.37, sz); const h = new THREE.CylinderGeometry(0.2, 0.2, 0.27, 12); h.rotateZ(PI / 2); put('metal', h, sx, 0.37, sz); }
  for (const sx of [-0.6, 0.6]) { put('headL', wbox(0.34, 0.14, 0.04), sx, 0.78, -2.25); put('tailL', wbox(0.3, 0.12, 0.04), sx, 0.82, 2.25); }
  put('metal', wbox(1.9, 0.14, 0.12), 0, 0.42, -2.28); put('metal', wbox(1.9, 0.14, 0.12), 0, 0.42, 2.28);
}
/** octagonal park gazebo with a cupola + strings of warm bulbs to the park trees */
function gazebo(bag: Bag, [cx, , cz]: V3) {
  const r = 3.4; const deck = new THREE.CylinderGeometry(r, r, 0.7, 8); deck.rotateY(PI / 8); bag.add('gazebo', deck, cx, 0.35, cz);
  for (let k = 0; k < 3; k++) bag.add('gazebo', wbox(1.8, 0.18, 0.34), cx, 0.6 - k * 0.2 - 0.09, cz + r + 0.1 + k * 0.32 - 0.2);
  for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI + PI / 8, x = cx + Math.sin(a) * (r - 0.2), z = cz + Math.cos(a) * (r - 0.2); bag.add('gazebo', new THREE.CylinderGeometry(0.1, 0.1, 2.8, 10), x, 2.1, z);
    if (k !== 7 && k !== 0) { const b = (k + 0.5) / 8 * 2 * PI + PI / 8, L = 2 * (r - 0.2) * Math.sin(PI / 8); bag.add('gazebo', wbox(L, 0.07, 0.07), cx + Math.sin(b) * (r - 0.2) * Math.cos(PI / 8), 1.6, cz + Math.cos(b) * (r - 0.2) * Math.cos(PI / 8), b + PI / 2);
      for (let q = -3; q <= 3; q++) bag.add('gazebo', wbox(0.04, 0.85, 0.04), cx + Math.sin(b) * (r - 0.2) * Math.cos(PI / 8) + Math.cos(b) * q * L / 8, 1.15, cz + Math.cos(b) * (r - 0.2) * Math.cos(PI / 8) - Math.sin(b) * q * L / 8); } }
  const ring = new THREE.CylinderGeometry(r + 0.1, r + 0.1, 0.28, 8, 1, true); ring.rotateY(PI / 8); bag.add('gazebo', ring, cx, 3.55, cz);
  const roof = new THREE.ConeGeometry(r + 0.6, 2.4, 8); roof.rotateY(PI / 8); bag.add('gzRoof', roof, cx, 4.9, cz); bag.add('gazebo', new THREE.CylinderGeometry(0.5, 0.5, 0.7, 8), cx, 6.3, cz);
  const cap = new THREE.ConeGeometry(0.75, 0.9, 8); cap.rotateY(PI / 8); bag.add('gzRoof', cap, cx, 7.05, cz); bag.add('brass', new THREE.SphereGeometry(0.1, 8, 6), cx, 7.6, cz);
}
function bulbs(bag: Bag, a: V3, b: V3) { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(2, Math.round(L / 0.5));
  for (let i = 0; i <= n; i++) { const u = i / n, sag = 0.6 * 4 * u * (1 - u); bag.add('bulbW', new THREE.SphereGeometry(0.05, 6, 5), a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag, a[2] + (b[2] - a[2]) * u); } }
function waterTower(bag: Bag, labels: Label[], [x, , z]: V3) {
  const H = 22, r = 5.2; for (let k = 0; k < 4; k++) { const a = k / 4 * 2 * PI + PI / 4, lx = Math.sin(a) * r * 0.85, lz = Math.cos(a) * r * 0.85; const g = new THREE.CylinderGeometry(0.22, 0.3, H, 8); g.rotateX(Math.cos(a) * 0.08); g.rotateZ(-Math.sin(a) * 0.08); bag.add('towerLeg', g, x + lx * 1.15, H / 2, z + lz * 1.15); }
  for (const y of [7, 14]) for (let k = 0; k < 4; k++) { const a = (k + 0.5) / 4 * 2 * PI + PI / 4, L = r * 0.85 * 1.414 * (1.1 - y / H * 0.1); bag.add('towerLeg', wbox(L, 0.14, 0.14), x + Math.sin(a) * r * 0.85 * 0.72, y, z + Math.cos(a) * r * 0.85 * 0.72, a + PI / 2); }
  bag.add('tower', new THREE.CylinderGeometry(r, r, 7, 32), x, H + 3.5, z); bag.add('tower', new THREE.SphereGeometry(r, 32, 12, 0, 2 * PI, PI / 2, PI / 2), x, H, z);
  bag.add('tower', new THREE.ConeGeometry(r + 0.3, 2.6, 32), x, H + 8.3, z); bag.add('metal', new THREE.CylinderGeometry(0.5, 0.5, 12, 10), x, H / 2, z);
  bag.add('iron', new THREE.TorusGeometry(r + 0.5, 0.05, 4, 40), x, H + 0.3, z, 0, PI / 2);
  const g = new THREE.CylinderGeometry(r + 0.03, r + 0.03, 2.4, 32, 1, true, PI - 0.75, 1.5); labels.push({tex: signTex('MAPLE FALLS', '#b8c0c8', '#1c2a44', 1024, 256, 'bold 150px Georgia, serif'), w: 1, h: 1, p: [x, H + 3.6, z], ry: 0, geo: g});
}
/** maple + oak trees (a trunk and branches in the bag; the canopy is instanced) */
export type Tree = {x: number; z: number; h: number; col: number; seed: number};
const TREE_COL = ['#c8441e', '#e0701e', '#e8a23a', '#b8341a', '#d8902e', '#a8381a', '#c86a1a', '#7a7a2a', '#d85a28', '#f0b030'];
function trunk(bag: Bag, T: Tree) { const r = R(T.seed), s = T.h / 9; bag.add('bark', new THREE.CylinderGeometry(0.16 * s, 0.28 * s, 4.2 * s, 7), T.x, 2.1 * s, T.z);
  for (let k = 0; k < 4; k++) { const a = r() * 2 * PI, len = 2.2 * s, g = new THREE.CylinderGeometry(0.06 * s, 0.13 * s, len, 5); g.translate(0, len / 2, 0); g.rotateZ(0.7 + r() * 0.3); g.rotateY(a); bag.add('bark', g, T.x, 3.6 * s, T.z); } }
let _trees: Tree[] | null = null;
export function townTrees(): Tree[] {
  if (_trees) return _trees; const o: Tree[] = [], r = R(77); let n = 0; const add = (x: number, z: number, h: number) => o.push({x, z, h, col: Math.floor(r() * TREE_COL.length), seed: n++ * 13 + 1});
  for (const L of mapleLots()) { if (!L.tree) continue; const main = L.row === 'mn' || L.row === 'ms';
    if (main) { const tx = L.x - L.drive * (L.w / 2 + 1.8); add(tx, L.side * (MF.walk + 2.4 + r() * 1.5), 8 + r() * 4); if (r() < 0.6) add(L.x + L.drive * (L.w / 2 + 3.0) * 0.2, L.side * (L.fz + L.d + 4 + r() * 4), 9 + r() * 4); }
    else { add(L.x + (r() - 0.5) * L.w, L.fz + (L.ry === 0 ? -1 : 1) * (L.yard * 0.5), 8 + r() * 4); if (r() < 0.7) add(L.x + (r() - 0.5) * 6, L.fz + (L.ry === 0 ? 1 : -1) * (L.d + 4), 9 + r() * 5); } }
  for (let k = 0; k < 7; k++) add(PARK.x0 + 3 + r() * (PARK.x1 - PARK.x0 - 6), PARK.z1 + 1 + r() * 3, 9 + r() * 4);   // the park (behind the gazebo)
  for (const x of [PARK.x0 + 2, PARK.x1 - 2]) add(x, -12 - r() * 6, 10 + r() * 3);
  // the forest ring (autumn hardwoods mixed into the pines)
  for (let i = 0; i < 520; i++) { const sd = r() < 0.5 ? 1 : -1; add(-270 + r() * 540, sd * (80 + r() * 70), 10 + r() * 6); }
  for (let i = 0; i < 160; i++) { const sd = r() < 0.5 ? 1 : -1; add(sd * (196 + r() * 60), -78 + r() * 156, 10 + r() * 6); }
  return (_trees = o.filter((t) => (!nearCross(t.x, 5) || Math.abs(t.z) > 70) && !(Math.hypot(t.x - WATER_TOWER[0], t.z - WATER_TOWER[2]) < 10) && !(t.x > MF.edge - 14 && Math.abs(t.z) < 16)));
}
/** pines for the forest band (instanced, dark green) */
export const PINES: {x: number; z: number; h: number}[] = (() => { const o: {x: number; z: number; h: number}[] = [], r = R(78);
  for (const s of [-1, 1]) for (let x = -280; x < 280; x += 2.6 + r() * 3) for (let k = 0; k < 4; k++) o.push({x: x + r() * 2, z: s * (80 + k * 9 + r() * 8), h: 13 + r() * 9});
  for (const s of [-1, 1]) for (let z = -80; z < 80; z += 3 + r() * 3) for (let k = 0; k < 3; k++) o.push({x: s * (200 + k * 9 + r() * 8), z, h: 13 + r() * 8});
  return o.filter((p) => !(Math.abs(p.x - WATER_TOWER[0]) < 9 && Math.abs(p.z - WATER_TOWER[2]) < 9) && !(p.x > MF.edge - 12 && Math.abs(p.z) < 16)); })();
function build() {
  const bag = new Bag(), labels: Label[] = [], L = mapleLots(), X0 = MF.x0 - 40, X1 = MF.x1 + 40, LEN = X1 - X0;
  // Maple Ave: asphalt, lines, curbs, sidewalks (wider on Main Street), the back streets, the cross streets
  bag.add('asphalt', wbox(LEN, 0.04, MF.road * 2), 0, 0.02, 0);
  for (let x = X0 + 2; x < X1; x += 6) for (const dz of [-0.08, 0.08]) bag.add('paintY', wbox(3.2, 0.01, 0.1), x, 0.045, dz);
  for (const s of [-1, 1]) { bag.add('curb', wbox(LEN, 0.16, 0.2), 0, 0.08, s * (MF.road + 0.1)); bag.add('concrete', wbox(LEN, 0.1, MF.walk - MF.road - 0.2), 0, 0.07, s * (MF.road + 0.2 + (MF.walk - MF.road - 0.2) / 2));
    for (let x = -30; x <= 30; x += 6) bag.add('paintW', wbox(0.1, 0.01, 2.3), x, 0.045, s * (MF.road - 1.2));   // parking bays on Main Street
    bag.add('asphalt', wbox(LEN, 0.04, MF.backRoad * 2), 0, 0.02, s * MF.back);
    for (const e of [-1, 1]) { bag.add('curb', wbox(LEN, 0.16, 0.2), 0, 0.08, s * MF.back + e * (MF.backRoad + 0.1)); bag.add('concrete', wbox(LEN, 0.1, 1.2), 0, 0.07, s * MF.back + e * (MF.backRoad + 0.8)); } }
  bag.add('concrete', wbox(64, 0.1, 0.6), 0, 0.07, 6.8); bag.add('concrete', wbox(64, 0.1, 0.6), 0, 0.07, -6.8);   // Main Street sidewalk up to the shop fronts
  for (const c of MF.cross) { bag.add('asphalt', wbox(MF.crossW * 2, 0.042, 130), c, 0.021, 0);
    for (const s of [-1, 1]) { bag.add('concrete', wbox(1.6, 0.1, 130), c + s * (MF.crossW + 0.8), 0.072, 0); bag.add('curb', wbox(0.2, 0.16, 130), c + s * (MF.crossW + 0.1), 0.081, 0); }
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) bag.add('paintW', wbox(0.45, 0.012, 2.6), c - MF.crossW + 0.6 + k * 1.4, 0.05, s * (MF.road + 1.6)); }   // crosswalks
  // buildings
  for (const H of L) building(bag, labels, H);
  // yards: path, driveway + car, fence, mailbox, pumpkins, leaf piles
  for (const H of L) { if (H.kind === 'shop' || H.kind === 'hall' || H.kind === 'church') { if (H.pumpkins) for (let k = 0; k < H.pumpkins; k++) { const p = lotW(H, -H.w / 2 + 1.2 + k * 0.5, 0.12, -H.d / 2 - 0.5); pumpkin(bag, p[0], 0.12, p[2], 1 + k * 0.3); } continue; }
    const main = H.row === 'mn' || H.row === 'ms', o = H.ry === 0 ? -1 : 1, fzz = H.fz, roadZ = (main ? 0 : Math.sign(fzz) * MF.back) - o * (main ? MF.walk : MF.backRoad + 1.4);
    const dlx = DOOR_LX[H.kind]?.(H.w) ?? 0, doorX = H.x + (H.ry === 0 ? 1 : -1) * dlx, dx = H.drive * (H.w / 2 + 1.7), len = Math.abs(fzz - roadZ), mz = (fzz + roadZ) / 2;
    bag.add('path', wbox(1.2, 0.05, Math.max(0.1, len - 0.1)), doorX, 0.03, mz);
    bag.add('drive', wbox(3.0, 0.05, len + 6), H.x + dx, 0.03, mz - o * 3);
    if (H.car) car(bag, H.x + dx, fzz - o * 2.6, H.ry, H.car, H.idx);
    if (main && H.fence) picket(bag, H.x - 7.2, H.x + 7.2, H.side * (MF.walk + 0.3), [doorX, H.x + dx - 0.7, H.x + dx, H.x + dx + 0.7]);
    if (main) mailbox(bag, H.x + dx - H.drive * 1.9, H.side * (MF.walk + 0.5), H.ry + PI / 2);
    const r = R(H.seed * 3 + 11); for (let k = 0; k < H.pumpkins; k++) { const p = lotW(H, dlx + (k % 2 ? 1 : -1) * 1.15, 0, -H.d / 2 - (STEP_OUT[H.kind] ?? 0.8) - k * 0.25); pumpkin(bag, p[0], 0, p[2], 0.9 + r() * 0.6); }
    if (r() < 0.45) { const p = lotW(H, (r() - 0.5) * H.w * 0.8, 0, -H.d / 2 - H.yard * (0.4 + r() * 0.3)); const g = new THREE.SphereGeometry(1, 10, 6, 0, 2 * PI, 0, PI / 2); g.scale(0.9 + r() * 0.6, 0.35 + r() * 0.2, 0.7 + r() * 0.5); bag.add(r() < 0.5 ? 'leafPile' : 'leafPile2', g, p[0], 0.0, p[2], r() * 3); } }
  // street furniture
  for (const p of LAMPS) lamp(bag, p);
  for (const [x, s] of [[-30, 1], [6, 1], [18, -1], [-18, -1]] as [number, 1 | -1][]) { bag.add('bench', wbox(1.8, 0.08, 0.5), x, 0.55, s * 5.6); bag.add('bench', wbox(1.8, 0.5, 0.08), x, 0.85, s * 5.85); for (const e of [-0.8, 0.8]) bag.add('iron', wbox(0.08, 0.5, 0.5), x + e, 0.3, s * 5.65); }
  for (const [x, s] of [[-33, 1], [33, -1], [-110, -1], [120, 1], [-64, 1], [92, -1]] as [number, 1 | -1][]) { bag.add('hydrant', new THREE.CylinderGeometry(0.15, 0.18, 0.7, 10), x, 0.42, s * 4.95); bag.add('hydrant', new THREE.SphereGeometry(0.16, 10, 6), x, 0.8, s * 4.95); }
  // parked cars along Main Street
  for (const [x, s, c] of [[-27, 1, 0], [-15, 1, 1], [9, 1, 2], [21, 1, 3], [-21, -1, 4], [-3, -1, 5], [15, -1, 6], [27, -1, 7]] as [number, 1 | -1, number][]) car(bag, x, s * 3.35, s > 0 ? PI / 2 : -PI / 2, CARS[c], c + 40);
  // park: lawn paths, gazebo + bulb strings
  bag.add('path', wbox(1.6, 0.05, 13), PARK.gazebo[0], 0.03, -15.5); gazebo(bag, PARK.gazebo);
  { const g = PARK.gazebo; for (const [dx, dz] of [[-12, -6], [12, -6], [-11, 8], [11, 8]]) bulbs(bag, [g[0], 4.2, g[2]], [g[0] + dx, 3.6, g[2] + dz]); }
  waterTower(bag, labels, WATER_TOWER);
  for (const T of townTrees()) trunk(bag, T);
  return {bag, labels};
}

// ------------------------------------------------------------------ components
/** the static town (merged per material). lit = window brightness, lamps = street lamps 0..1 */
export const MapleTown: React.FC<{lit?: number; lamps?: number}> = ({lit = 1, lamps = 1}) => {
  const o = useMemo(() => { const {bag, labels} = build(), mats = townMats(); return {objs: meshesOf(bag, labels, mats), mats}; }, []);
  (o.mats('roomLit') as THREE.MeshStandardMaterial).emissiveIntensity = 0.9 * lit; (o.mats('curtLit') as THREE.MeshStandardMaterial).emissiveIntensity = 0.5 * lit;
  (o.mats('lampGlass') as THREE.MeshStandardMaterial).emissiveIntensity = 3.2 * lamps; (o.mats('lamp') as THREE.MeshStandardMaterial).emissiveIntensity = 3.0 * lamps;
  (o.mats('bulbW') as THREE.MeshStandardMaterial).emissiveIntensity = 2.4 * lamps;
  return <>{o.objs.map((m, i) => <primitive key={i} object={m} />)}</>;
};
/** the lawn under everything */
export const MapleGround: React.FC = () => { const m = useMemo(() => townMats()('lawn'), []); return <mesh position={[0, 0, 0]} rotation-x={-PI / 2} material={m} receiveShadow><planeGeometry args={[1400, 1400]} /></mesh>; };
/** instanced canopies: each tree = 7 lumpy leaf masses tinted per tree */
function blobGeo() { const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.14 * Math.sin(x * 5.1 + y * 3.3) * Math.cos(z * 4.7 - y * 2.1) + 0.07 * Math.sin(x * 11 + z * 9) + 0.045 * Math.sin(x * 23 + y * 19 + z * 17); p.setXYZ(i, x * k, y * k * 0.82, z * k); }
  g.computeVertexNormals(); return g; }
export const Canopies: React.FC = () => { const o = useMemo(() => { const T = townTrees(), N = 11, im = new THREE.InstancedMesh(blobGeo(), new THREE.MeshStandardMaterial({map: canopyTex(), roughness: 0.95}), T.length * N);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), C = new THREE.Color(); let i = 0;
  for (const t of T) { const r = R(t.seed + 5), s = t.h / 9, cx = t.x, cy = t.h * 0.66, cz = t.z;
    for (let k = 0; k < N; k++) { const a = k / N * 2 * PI * 2.3 + r(), rad = k === 0 ? 0 : (1.3 + r() * 1.1) * s, y = k === 0 ? cy + 0.7 * s : cy - 0.6 * s + r() * 2.2 * s, sz = (k === 0 ? 1.9 : 1.05 + r() * 0.55) * s;
      Q.setFromEuler(new THREE.Euler(r() * 0.4, r() * 6, r() * 0.4)); M.compose(new THREE.Vector3(cx + Math.cos(a) * rad, y, cz + Math.sin(a) * rad), Q, new THREE.Vector3(sz, sz, sz)); im.setMatrixAt(i, M);
      C.set(TREE_COL[(t.col + (r() < 0.25 ? 1 : 0)) % TREE_COL.length]).multiplyScalar(1.25 + r() * 0.3); im.setColorAt(i, C); i++; } }
  im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; return im; }, []); return <primitive object={o} />; };
function pineGeo() { const parts: THREE.BufferGeometry[] = [], r = R(3), trunk = new THREE.CylinderGeometry(0.014, 0.03, 0.3, 6); trunk.translate(0, 0.15, 0); parts.push(trunk);
  for (let k = 0; k < 6; k++) { const u = k / 6, rad = 0.3 - 0.22 * u, hh = 0.3 - 0.09 * u, y = 0.12 + u * 0.78, c = new THREE.ConeGeometry(rad, hh, 10, 2, true), p = c.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) if (p.getY(i) < -hh / 2 + 1e-4) { const a = Math.atan2(p.getZ(i), p.getX(i)), rr = 1 + 0.12 * Math.sin(a * 7 + k * 2 + r()); p.setX(i, p.getX(i) * rr); p.setZ(i, p.getZ(i) * rr); p.setY(i, p.getY(i) - 0.03); }
    c.rotateY(r() * 6); c.translate(0, y + hh / 2, 0); parts.push(c); }
  const g = mergeGeometries(parts.map((q) => { const n = q.index ? q.toNonIndexed() : q; for (const a of Object.keys(n.attributes)) if (!['position', 'normal'].includes(a)) n.deleteAttribute(a); return n; }), false)!;
  g.computeVertexNormals(); const p = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(p.count * 3), G = new THREE.Color('#1a2a1c'), G2 = new THREE.Color('#2c4430'), T = new THREE.Color('#3a2a1e');
  for (let i = 0; i < p.count; i++) { const rr = Math.hypot(p.getX(i), p.getZ(i)), c = rr < 0.032 && p.getY(i) < 0.3 ? T : G.clone().lerp(G2, Math.min(1, rr / 0.3)); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; }
export const Pines: React.FC = () => { const o = useMemo(() => { const im = new THREE.InstancedMesh(pineGeo(), new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.9, flatShading: true}), PINES.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion();
  PINES.forEach((p, i) => { Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd(i) * 6); M.compose(new THREE.Vector3(p.x, 0, p.z), Q, new THREE.Vector3(p.h * 0.75, p.h, p.h * 0.75)); im.setMatrixAt(i, M); });
  im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; return im; }, []); return <primitive object={o} />; };
/** far hills: forested, dark, with autumn patches */
export const Hills: React.FC = () => { const o = useMemo(() => { const g = new THREE.Group(), m = townMats(), r = R(9);
  for (let k = 0; k < 34; k++) { const a = k / 34 * 2 * PI + r() * 0.15, d = 520 + r() * 220, h = 50 + r() * 90, c = new THREE.ConeGeometry(h * (1.6 + r() * 0.8), h, 9, 3), p = c.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < h / 2 - 1) { p.setX(i, p.getX(i) * (1 + (r() - 0.5) * 0.3)); p.setZ(i, p.getZ(i) * (1 + (r() - 0.5) * 0.3)); p.setY(i, y + (r() - 0.5) * h * 0.06); } } c.computeVertexNormals();
    const q = new THREE.Mesh(c, r() < 0.65 ? m('hill') : m('hill2')); q.position.set(Math.cos(a) * d, h / 2 - 10, Math.sin(a) * d); q.receiveShadow = true; g.add(q); }
  return g; }, []); return <primitive object={o} />; };
/** sky sphere (follows the camera) + a small moon */
export const MapleSky: React.FC<{mode: SkyMode; cam: THREE.Vector3; moon?: boolean}> = ({mode, cam, moon = mode === 'night'}) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({map: skyTex(mode), side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false}), [mode]);
  const mm = useMemo(() => new THREE.SpriteMaterial({map: GLOW(), color: '#dfe6ff', fog: false, depthWrite: false, toneMapped: false, opacity: 0.6}), []);
  return <group position={[cam.x, cam.y, cam.z]}><mesh material={m} renderOrder={-10}><sphereGeometry args={[1500, 48, 24]} /></mesh>
    {moon && <><mesh position={[620, 420, 900]}><sphereGeometry args={[22, 24, 16]} /><meshBasicMaterial color="#ecebe2" fog={false} toneMapped={false} /></mesh><sprite position={[620, 420, 898]} scale={[160, 160, 1]} material={mm} /></>}</group>;
};
/** the welcome sign at the edge of town (population n). Faces +x (traffic coming into town) */
export const PopSign: React.FC<{n: number; p?: V3; ry?: number}> = ({n, p = SIGN_AT, ry = PI / 2}) => {
  const tex = useMemo(() => popTex(n), [n]), m = useMemo(() => townMats(), []);
  return <group position={p} rotation-y={ry}>{[-1.6, 1.6].map((x) => <mesh key={x} position={[x, 1.4, 0]} material={m('signPost')} castShadow><boxGeometry args={[0.18, 2.8, 0.18]} /></mesh>)}
    <mesh position={[0, 2.25, 0.1]} castShadow receiveShadow><boxGeometry args={[4.0, 2.5, 0.1]} /><meshStandardMaterial color="#2a3a2a" roughness={0.8} /></mesh>
    <mesh position={[0, 2.25, 0.156]}><planeGeometry args={[3.9, 2.4]} /><meshStandardMaterial map={tex} roughness={0.7} /></mesh>
    {[-1.4, -0.7, 0, 0.7, 1.4].map((x, i) => <mesh key={i} position={[x, 0.18, 0.4]} material={m('leafPile')}><sphereGeometry args={[0.35, 8, 6, 0, 2 * PI, 0, PI / 2]} /></mesh>)}</group>;
};
/** warm street-lamp light near the camera */
export const LampLights: React.FC<{cam: THREE.Vector3; k?: number; n?: number}> = ({cam, k = 1, n = 6}) => {
  const near = LAMPS.map((p) => ({p, d: Math.hypot(p[0] - cam.x, p[2] - cam.z)})).sort((a, b) => a.d - b.d).slice(0, n);
  // fade with distance so lights never pop as the near set changes
  return <>{near.map(({p, d}, i) => <pointLight key={i} position={[p[0], 4.2, p[2]]} intensity={16 * k * Math.max(0, Math.min(1, (90 - d) / 30))} distance={18} decay={1.5} color="#ffcf8a" />)}</>;
};
/** drifting autumn leaves round the camera (never closer than minD to the lens) */
function leafSprite() { const [c, g] = cv(64, 64); g.translate(32, 32); g.fillStyle = '#ffffff'; g.beginPath(); for (let k = 0; k < 5; k++) { const a = -PI / 2 + k / 5 * 2 * PI; g.lineTo(Math.cos(a) * 28, Math.sin(a) * 28); g.lineTo(Math.cos(a + 0.63) * 12, Math.sin(a + 0.63) * 12); } g.fill(); return ctex(c); }
export const FallingLeaves: React.FC<{t: number; cam: THREE.Vector3; n?: number; box?: number; size?: number; op?: number; minD?: number}> = ({t, cam, n = 220, box = 26, size = 0.12, op = 0.9, minD = 2.0}) => {
  const pts = useMemo(() => { const g = new THREE.BufferGeometry(), col = new Float32Array(n * 3), C = new THREE.Color(); for (let i = 0; i < n; i++) { C.set(TREE_COL[i % TREE_COL.length]); col.set([C.r, C.g, C.b], i * 3); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const o = new THREE.Points(g, new THREE.PointsMaterial({size, map: leafSprite(), transparent: true, depthWrite: false, vertexColors: true, opacity: op, sizeAttenuation: true, alphaTest: 0.3})); o.frustumCulled = false; return o; }, [n, size, op]);
  const a = pts.geometry.attributes.position as THREE.BufferAttribute, wrap = (v: number, c: number) => c + ((((v - c) % box) + box * 1.5) % box) - box / 2;
  for (let i = 0; i < n; i++) { const fall = 0.45 + 0.4 * rnd(i + 3), ang = t * (0.8 + rnd(i + 9) * 0.6) + i * 2.1, sw = 0.9;
    let X = wrap(rnd(i) * 500 + 0.5 * t + Math.sin(ang) * sw, cam.x), Z = wrap(rnd(i + 2) * 500 + Math.cos(ang * 0.7) * sw, cam.z), Y = cam.y - box / 2 + ((((rnd(i + 1) * 500 - fall * t) % box) + box) % box);
    const dx = X - cam.x, dy = Y - cam.y, dz = Z - cam.z, dd = Math.hypot(dx, dy, dz); if (dd < minD) { const q = minD / Math.max(0.01, dd); X = cam.x + dx * q; Y = cam.y + dy * q; Z = cam.z + dz * q; }
    a.setXYZ(i, X, Math.max(0.15, Y), Z); }
  a.needsUpdate = true; return <primitive object={pts} />;
};

// ------------------------------------------------------------------ low drifting mist
function mistTex() { const [c, g] = cv(256, 256); let s = 23; const r = () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
  for (let k = 0; k < 46; k++) { const x = 56 + r() * 144, y = 78 + r() * 100, rr = 28 + r() * 62, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,0.16)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
let _mt: THREE.Texture | null = null;
/** soft mist banks over the whole town, drifting slowly; each bank turns to face the camera (yaw only) and
 *  shrinks away when the camera comes within `near` m, so no bank ever fills the lens. */
export const TownMist: React.FC<{cam: THREE.Vector3; t: number; n?: number; op?: number; col?: string; y?: number; s?: number; near?: number}> = ({cam, t, n = 560, op = 0.16, col = '#7c8cb8', y = 0.6, s = 1, near = 7}) => {
  const o = useMemo(() => { const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: (_mt ??= mistTex()), color: col, transparent: true, opacity: op, depthWrite: false}), n);
    const seeds = Array.from({length: n}, (_, i) => ({x: -230 + rnd(i * 3 + 1) * 460, z: -150 + rnd(i * 3 + 2) * 300, s: (8 + rnd(i * 7 + 5) * 14) * s, h: rnd(i * 5 + 3) * 2.2, v: 0.25 + rnd(i * 11 + 4) * 0.45}));
    im.frustumCulled = false; im.renderOrder = 3; return {im, seeds}; }, [n, op, col, s]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  o.seeds.forEach((q, i) => { const x = -230 + ((((q.x + 230 + t * q.v) % 460) + 460) % 460); V.set(x, y + q.h + q.s * 0.2, q.z + Math.sin(t * 0.07 + i) * 1.5);
    const d = Math.hypot(V.x - cam.x, V.z - cam.z), k = Math.min(1, Math.max(0, (d - near) / near)), kk = k * k * (3 - 2 * k), edge = Math.min(1, (230 - Math.abs(x)) / 20);
    Q.setFromAxisAngle(Y, Math.atan2(cam.x - V.x, cam.z - V.z)); const e = Math.max(0.0001, kk * edge); S.set(q.s * 1.9 * e, q.s * 0.55 * e, 1); M.compose(V, Q, S); o.im.setMatrixAt(i, M); });
  o.im.instanceMatrix.needsUpdate = true; return <primitive object={o.im} />;
};
/** one car on its own (a crash, a story car): same build as the parked cars */
export const CarProp: React.FC<{x: number; z: number; ry: number; col: string; seed?: number; tip?: number}> = ({x, z, ry, col, seed = 5, tip = 0}) => {
  const o = useMemo(() => { const bag = new Bag(); car(bag, 0, 0, 0, col, seed); return meshesOf(bag, [], townMats()); }, [col, seed]);
  return <group position={[x, 0, z]} rotation={[0, ry, tip]}>{o.map((m, i) => <primitive key={i} object={m} />)}</group>;
};
