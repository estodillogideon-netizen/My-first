// ENGINE kit weather/town (2026-12-22, 23_weather): SUNNY SHORES - a bright summer lake town (THE WEATHER MAN).
// MAIN STREET runs along x at z = 0 (asphalt |z| < 4.5, sidewalks to 6.5) and ends in the east at the BEACH and the LAKE (shore x = 150,
// a long wooden pier at z = 0): the wave rolls in from the lake and down Main Street, Gerald rises out of the lake behind the pier.
// Downtown (|x| < 36): twelve brick shops (BURGER BARN, BARBER SHOP, DINER, YOGA STUDIO, D.M.V., ARCADE / PHARMACY, BAKERY, HARDWARE,
// ICE CREAM, SURF SHOP, BOOKS). East of downtown: the CHANNEL 4 news station (N, x 78, red-and-white broadcast mast, roof dishes),
// the WAREHOUSE CLUB (S, x 84, a big box with a parking lot), the TACO SHACK (S, x 128), the lakeside PARK with a white gazebo (N, x 124).
// West: the SUPERMART with its parking lot (S, x -80), houses of five designs (kits/rectangle/houses) in summer colours, porches,
// picket fences, flower beds, flags. North behind the back street: the high-school STADIUM (field, bleachers, light towers, scoreboard).
// The SUNNY SHORES water tower, green hardwoods + pines round the town, far hills; the lake runs east to far wooded shores.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Bag, wbox} from '../suburb/suburb';
import {meshesOf, GLOW} from '../hollow/town';
import {cv} from '../suburb/matlib';
import type {Label} from '../sky/sky';
import {building, mapleMats, signTex, lotW, R, type MLot, type Kind, type V3} from '../rectangle/houses';
export {lotW, R, type MLot, type V3};

const PI = Math.PI;
const ctex = (c: HTMLCanvasElement, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };

// ------------------------------------------------------------------ layout
export const SS = {road: 4.5, walk: 6.5, front: 13, shopFront: 6.6, back: 52, backRoad: 4, x0: -200, shore: 150, cross: [-115, -42, 42], crossW: 4};
/** Channel 4 (N side): the building's front face at z = ST.z0, centre x */
export const ST = {x: 78, z0: 16, w: 30, d: 20, h: 9, mast: [90, 0, 44] as V3, mastH: 64};
/** the warehouse club (S side): box x0..x1, front z, back z; parking between the sidewalk and the front */
export const WH = {x0: 60, x1: 108, zf: -34, zb: -66, h: 11};
/** the supermart (S side, west) */
export const SM = {x0: -104, x1: -58, zf: -32, zb: -60, h: 9};
export const TACO: V3 = [128, 0, -16];
export const PARK = {x0: 108, x1: 146, z0: 9, z1: 40, gazebo: [127, 0, 26] as V3};
export const STADIUM = {c: [-4, 0, 96] as V3, w: 50, l: 100};
export const WATER_TOWER: V3 = [-150, 0, 70];
export const PIER = {x0: 152, x1: 214, w: 4};
export const LAKE_Y = -0.35;
/** Grandma's porch house (N side, a Craftsman with a deep porch) */
export const GRAN_LOT = 'mn-72';
const PAL: Record<string, {walls: string[]; acc: string[]}> = {
  craft: {walls: ['#7fa0b8', '#c8b078', '#8fae8a', '#d89a7a', '#a8c0c8', '#e8d8a8'], acc: ['#ffffff', '#2a4a6a', '#8a3a2a']},
  queen: {walls: ['#e8a8b0', '#a8d0d8', '#f0d890', '#b8d8a8', '#c8b0d8', '#f4c8a0'], acc: ['#ffffff', '#d85a6a', '#3a7a8a']},
  cape: {walls: ['#f4f2ea', '#a8c4dc', '#f2e6c8', '#c8dcc0', '#e8d4d4', '#9ab8c8'], acc: ['#1e3a5a', '#2a5a3a', '#8a1f1c']},
  tudor: {walls: ['#f0e8d8', '#e8dcc4'], acc: ['#4a3a2a']},
  gambrel: {walls: ['#c8463a', '#e8d06a', '#f4f0e8', '#7a9ab8', '#9ab88a'], acc: ['#ffffff', '#1e2a3a']},
};
const ROOFS = ['#4a4a52', '#5a4a40', '#3e4a52', '#6a4a3a', '#4c5448', '#3a3c42'], DOORS = ['#c8261e', '#1f5a3a', '#1c3a6a', '#e8b02a', '#2a8aa8', '#ffffff'];
export const CARS = ['#c8261e', '#2a6ab8', '#f4f4f0', '#3a3a3e', '#e8c040', '#5aa8c8', '#8a8a92', '#1e2e3a', '#e86a2a', '#4a8a4a'];
const DIM: Record<string, [number, number]> = {craft: [11, 10], queen: [10, 11], cape: [10, 8], tudor: [11, 10], gambrel: [10.5, 9]};
const KINDS: Kind[] = ['craft', 'queen', 'cape', 'gambrel', 'craft', 'cape', 'queen', 'tudor'];
type ShopDef = [string, [string, string], [string, string], string];
const SHOPS: Record<string, ShopDef> = {   // sign, sign colours (band, inside light), awning stripes, brick
  'N,-30': ['BURGER BARN', ['#c8261e', '#fff0c8'], ['#c8261e', '#f8e858'], '#a8584a'], 'N,-18': ['BARBER SHOP', ['#1c2a44', '#f4f0e8'], ['#c8282a', '#f4f0e8'], '#8a4a3a'],
  'N,-6': ['SUNNY DINER', ['#2a8aa8', '#ffe8c0'], ['#2a8aa8', '#f4f0e8'], '#b86a4a'], 'N,6': ['YOGA STUDIO', ['#6a4a8a', '#fff0f4'], ['#a87ac8', '#f8f0f8'], '#c88a6a'],
  'N,18': ['ARCADE', ['#1a1a2e', '#c8e8ff'], ['#e83a8a', '#2a2a3e'], '#7a4a3a'], 'N,30': ['D.M.V.', ['#3a4a5a', '#f0f4ff'], ['#5a6a7a', '#e8e8e8'], '#9a7a64'],
  'S,-30': ['PHARMACY', ['#1e6a4a', '#f0fff4'], ['#2a8a5a', '#f0f0e8'], '#a8604a'], 'S,-18': ['BAKERY', ['#8a4a2a', '#ffe8c0'], ['#e8a03a', '#fff4e0'], '#b8785a'],
  'S,-6': ['HARDWARE', ['#2a3a2a', '#fff0d0'], ['#2e6a3a', '#ece4d0'], '#8a4a38'], 'S,6': ['ICE CREAM', ['#e86a9a', '#fff0f4'], ['#f8a8c8', '#ffffff'], '#c87a6a'],
  'S,18': ['SURF SHOP', ['#2a7ab8', '#e8f8ff'], ['#2ab8c8', '#f8e858'], '#a86a4a'], 'S,30': ['BOOKS', ['#4a2a5a', '#ffd8a0'], ['#5a3a7a', '#e8dcc8'], '#7a4a3a'],
};
/** the shop lot (sidewalk front centre) by its sign */
export const shopAt = (sign: string): V3 => { const k = Object.keys(SHOPS).find((q) => SHOPS[q][0] === sign)!; const [side, x] = k.split(','); return [+x, 0, (side === 'N' ? 1 : -1) * SS.shopFront]; };
const nearCross = (x: number, m = 9.5) => SS.cross.some((c) => Math.abs(x - c) < m);
let _lots: MLot[] | null = null;
export function sunnyLots(): MLot[] {
  if (_lots) return _lots; const o: MLot[] = []; let idx = 0;
  const add = (row: MLot['row'], x: number, fz: number, side: 1 | -1, dir: 1 | -1, yard: number, kind: Kind, extra: Partial<MLot> = {}) => {
    const r = R(idx * 131 + 77); for (let q = 0; q < 4; q++) r(); const pal = PAL[kind], [w, d] = extra.w && extra.d ? [extra.w, extra.d] : DIM[kind] ?? [11, 10];
    o.push({id: `${row}${x}`, kind, row, idx, x, z: fz - dir * d / 2, ry: dir < 0 ? 0 : PI, side, fz, yard, w, d,
      wall: pal ? pal.walls[Math.floor(r() * pal.walls.length)] : '#8a4a38', roof: ROOFS[Math.floor(r() * ROOFS.length)], trim: 'paint:#f8f6f0',
      door: DOORS[Math.floor(r() * DOORS.length)], accent: pal ? pal.acc[Math.floor(r() * pal.acc.length)] : '#2a2a2a', litP: 0.15 + r() * 0.2, seed: idx * 7 + 3,
      fence: r() < 0.6, drive: r() < 0.5 ? 1 : -1, car: r() < 0.5 ? CARS[Math.floor(r() * CARS.length)] : null, tree: r() < 0.85, pumpkins: 0, ...extra});
    idx++; };
  for (const [tag, side] of [['N', 1], ['S', -1]] as const) {
    const row = side > 0 ? 'mn' : 'ms', dir = (side > 0 ? -1 : 1) as 1 | -1, fz = side * SS.front;
    for (let x = -30; x <= 30; x += 12) { const s = SHOPS[`${tag},${x}`], r = R(x * 7 + side * 3 + 99);
      add(row, x, side * SS.shopFront, side, dir, 0, 'shop', {w: 11.8, d: 14, sign: s[0], signCol: s[1], awn: s[2], wall: s[3], accent: ['#f4f2ea', '#2a3a2a', '#1c2a3a', '#4a2a2a'][Math.floor(r() * 4)], door: '#2a2a2a', trim: 'paint:#f4f0e4',
        fence: false, car: null, tree: false, litP: 0.7}); }
    // houses: west of downtown on both sides (the supermart takes S -104..-58)
    const xs = side > 0 ? [-190, -175, -160, -100, -86, -72, -58] : [-190, -175, -160, -130];
    xs.forEach((x) => add(row, x, fz, side, dir, SS.front - SS.walk, x === -72 && side > 0 ? 'craft' : KINDS[Math.floor(rnd(x * 0.37 + side * 11) * KINDS.length)], x === -72 && side > 0 ? {fence: true, car: null, wall: '#a8c8d8', door: '#e8b02a'} : {}));
  }
  // back streets: one row each side of each back street (skip the stadium, the station, the big boxes, the park)
  const BR: [MLot['row'], number, 1 | -1, 1 | -1, number][] = [['bn', SS.back - SS.backRoad - 6, 1, 1, 5], ['fn', SS.back + SS.backRoad + 5, 1, -1, 4], ['bs', -(SS.back + SS.backRoad + 5), -1, 1, 4], ['fs', -(SS.back + SS.backRoad + 5) - 26, -1, -1, 4]];
  for (const [row, fz, side, dir, yard] of BR) for (let x = -196; x <= 140; x += 15) {
    if (nearCross(x, 10)) continue;
    if (row === 'fn' && x > -40 && x < 34) continue;   // the stadium
    if (row === 'bn' && x > 56 && x < 104) continue;   // behind Channel 4 (the mast)
    if ((row === 'bs' || row === 'fs') && ((x > 50 && x < 116) || (x > -112 && x < -50))) continue;   // behind the big boxes
    if (row === 'bn' && x > 104) continue;
    const r = R(idx * 17 + 5); add(row, x + (r() - 0.5) * 2, fz, side, dir, yard, KINDS[Math.floor(r() * KINDS.length)], {fence: false}); }
  return (_lots = o);
}
export const lotById = (id: string) => sunnyLots().find((L) => L.id === id)!;
/** lots built on their own (not merged into the town), so they can dance in the earthquakes: the downtown shops + the Main Street houses */
export const QUAKE = new Set<string>(['mn-30', 'mn-18', 'mn-6', 'mn6', 'mn18', 'mn30', 'ms-30', 'ms-18', 'ms-6', 'ms6', 'ms18', 'ms30', 'mn-100', 'mn-86', 'mn-72', 'mn-58', 'ms-130', 'mn-160', 'ms-160']);
export const granLot = () => lotById(GRAN_LOT);

// ------------------------------------------------------------------ textures
/** summer lawn: lush mown grass with stripes, clover, tiny daisies (tiles every 6 m) */
function lawnTex() { const S = 1024, [c, g] = cv(S, S), r = R(21); g.fillStyle = '#4e7a2e'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 30000; i++) { const v = r(), x = r() * S, y = r() * S; g.fillStyle = v < 0.5 ? `rgba(${60 + r() * 30},${110 + r() * 40},${30 + r() * 20},0.55)` : v < 0.85 ? `rgba(${90 + r() * 40},${140 + r() * 30},${40 + r() * 20},0.5)` : `rgba(${40},${80 + r() * 20},${25},0.5)`;
    g.fillRect(x, y, 1.5, 3 + r() * 5); }
  for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.7 ? 'rgba(255,255,250,0.85)' : 'rgba(250,220,60,0.85)'; g.beginPath(); g.arc(r() * S, r() * S, 1.6 + r() * 1.2, 0, 7); g.fill(); }
  const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 6, 1 / 6); return t; }
function canopyTex() { const S = 256, [c, g] = cv(S, S), r = R(4); g.fillStyle = '#b8b8a8'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) { const v = 140 + r() * 115, x = r() * S, y = r() * S, s = 3 + r() * 5; g.fillStyle = `rgb(${v * 0.92},${v},${v * 0.8})`; g.beginPath(); g.ellipse(x, y, s, s * 0.6, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(20,30,10,0.5)'; g.fillRect(r() * S, r() * S, 2, 2); }
  const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function sandTex() { const S = 512, [c, g] = cv(S, S), r = R(31); g.fillStyle = '#e8d4a8'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 24000; i++) { const v = r(); g.fillStyle = v < 0.5 ? 'rgba(255,250,235,0.35)' : v < 0.9 ? 'rgba(180,150,100,0.25)' : 'rgba(120,100,80,0.4)'; g.fillRect(r() * S, r() * S, 1.5, 1.5); }
  for (let k = 0; k < 18; k++) { g.strokeStyle = 'rgba(190,160,110,0.18)'; g.lineWidth = 3; g.beginPath(); const y = r() * S; g.moveTo(0, y); for (let x = 0; x < S; x += 16) g.lineTo(x, y + Math.sin(x * 0.05 + k) * 6); g.stroke(); }
  const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 8, 1 / 8); return t; }
function turfTex() { const S = 1024, [c, g] = cv(S, S); for (let k = 0; k < 20; k++) { g.fillStyle = k % 2 ? '#3e8a32' : '#46963a'; g.fillRect(0, k * S / 20, S, S / 20); }
  g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.strokeRect(30, 30, S - 60, S - 60); for (let k = 1; k < 10; k++) { const y = 30 + k * (S - 60) / 10; g.beginPath(); g.moveTo(30, y); g.lineTo(S - 30, y); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.font = 'bold 40px Arial'; g.textAlign = 'center';
  for (let k = 1; k < 10; k++) { const y = 30 + k * (S - 60) / 10, n = 10 * (k <= 5 ? k : 10 - k); g.save(); g.translate(110, y); g.rotate(PI / 2); g.fillText(String(n), 0, 14); g.restore(); g.save(); g.translate(S - 110, y); g.rotate(-PI / 2); g.fillText(String(n), 0, 14); g.restore(); }
  g.fillStyle = '#c8261e'; g.fillRect(30, 30, S - 60, 60); g.fillRect(30, S - 90, S - 60, 60); g.fillStyle = '#ffffff'; g.font = 'bold 44px Arial'; g.fillText('SHARKS', S / 2, 76); g.fillText('SHARKS', S / 2, S - 44);
  return ctex(c); }
function skyTex(mode: SkyMode) {
  const W = mode === 'day' ? 4096 : 2048, H = W / 2, [c, g] = cv(W, H), r = R(41), grd = g.createLinearGradient(0, 0, 0, H / 2);
  const C: Record<SkyMode, [number, string][]> = {day: [[0, '#2a6ac8'], [0.55, '#6aa8e8'], [1, '#cfe4f4']], storm: [[0, '#3c4450'], [0.6, '#5c6676'], [1, '#848c9a']],
    dusk: [[0, '#1a2a5a'], [0.5, '#4a4a8a'], [0.8, '#e88a6a'], [1, '#f8c08a']], snow: [[0, '#8a96a8'], [0.6, '#b8c0cc'], [1, '#dce2ea']], night: [[0, '#050814'], [0.6, '#0e1630'], [1, '#22304e']]};
  for (const [k, col] of C[mode]) grd.addColorStop(k, col); g.fillStyle = grd; g.fillRect(0, 0, W, H / 2); g.fillStyle = C[mode][C[mode].length - 1][1]; g.fillRect(0, H / 2, W, H / 2);
  if (mode === 'day') for (let i = 0; i < 34; i++) {   // 2026-12-23: real cumulus (no blur filter: the old blurred blobs read as soft white smudges up close)
    const cx = r() * W, base = H * (0.2 + r() * 0.24), wd = (60 + r() * 150) * (W / 2048) * (1 - (base / H - 0.2) * 1.4), n = 14 + Math.floor(r() * 16);
    const P: [number, number, number][] = []; for (let k = 0; k < n; k++) { const u = (r() - 0.5) * 2, rr = wd * (0.22 + 0.3 * (1 - Math.abs(u)) * (0.6 + r() * 0.6)); P.push([cx + u * wd, base - rr * (0.35 + r() * 0.5), rr]); }
    P.sort((a, b) => a[1] - b[1]);
    // 2026-12-23: drawn three times (x - W, x, x + W) so a cloud on the left/right edge wraps across the seam instead of being cut straight
    for (const off of [-W, 0, W]) { if (cx + off + wd * 2 < 0 || cx + off - wd * 2 > W) continue;
      g.save(); g.beginPath(); g.rect(cx + off - wd * 2, 0, wd * 4, base + wd * 0.04); g.clip();   // flat base
      for (const [x, y, rr] of P) { const gr = g.createRadialGradient(x + off - rr * 0.25, y - rr * 0.45, rr * 0.05, x + off, y, rr);
        gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, '#f4f6fa'); gr.addColorStop(0.85, '#dfe6f0'); gr.addColorStop(1, 'rgba(214,224,238,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x + off, y, rr, 0, 7); g.fill(); }
      const sh = g.createLinearGradient(0, base - wd * 0.35, 0, base); sh.addColorStop(0, 'rgba(150,165,190,0)'); sh.addColorStop(1, 'rgba(150,165,190,0.45)');
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = sh; g.fillRect(cx + off - wd * 2, base - wd * 0.35, wd * 4, wd * 0.4); g.globalCompositeOperation = 'source-over'; g.restore(); } }
  if (mode === 'storm' || mode === 'snow') { g.filter = 'blur(26px)'; for (let i = 0; i < 90; i++) { const y = H * (0.04 + r() * 0.44); g.fillStyle = mode === 'storm' ? `rgba(46,52,62,${0.28 + r() * 0.36})` : `rgba(240,244,250,${0.25 + r() * 0.3})`;
    const ex = r() * W, rx = 120 + r() * 260, ry = 30 + r() * 50; for (const off of [-W, 0, W]) { g.beginPath(); g.ellipse(ex + off, y, rx, ry, 0, 0, 7); g.fill(); } } g.filter = 'none'; }
  if (mode === 'dusk' || mode === 'night') for (let i = 0; i < (mode === 'night' ? 1600 : 300); i++) { const y = r() * H * 0.45; g.fillStyle = `rgba(255,255,255,${(0.2 + r() * 0.7) * (1 - y / (H * 0.5)) * (mode === 'dusk' ? 0.4 : 1)})`; g.fillRect(r() * W, y, 1.3, 1.3); }
  const t = ctex(c); t.mapping = THREE.EquirectangularReflectionMapping; return t;
}
export type SkyMode = 'day' | 'storm' | 'dusk' | 'snow' | 'night';
/** a ripple normal map (tiling) for the lake */
function rippleNormal() { const S = 256, [c, g] = cv(S, S), img = g.createImageData(S, S), h = (x: number, y: number) => { let v = 0; for (let k = 1; k <= 4; k++) v += Math.sin((x * (k * 2 + 1) + y * (k * 3 - 2)) * 2 * PI / S + k * 1.7) / k + Math.sin((x * (k + 2) - y * (k * 2 + 1)) * 2 * PI / S + k) / k; return v; };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const dx = h(x + 1, y) - h(x - 1, y), dy = h(x, y + 1) - h(x, y - 1), n = new THREE.Vector3(-dx * 0.35, -dy * 0.35, 1).normalize(), i = (y * S + x) * 4;
    img.data[i] = (n.x * 0.5 + 0.5) * 255; img.data[i + 1] = (n.y * 0.5 + 0.5) * 255; img.data[i + 2] = (n.z * 0.5 + 0.5) * 255; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0); const t = ctex(c, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
let _rip: THREE.Texture | null = null;
export const ripple = () => (_rip ??= rippleNormal());
function stationSign(txt: string, sub: string) { const [c, g] = cv(1024, 512); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#1a3a8a'); gr.addColorStop(1, '#0e2258'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(250, 256, 190, 0, 7); g.fill(); g.fillStyle = '#c8261e'; g.font = 'bold 300px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('4', 250, 270);
  g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.font = 'bold 120px Arial'; g.fillText(txt, 470, 210); g.font = 'bold 64px Arial'; g.fillStyle = '#f8d040'; g.fillText(sub, 474, 340); return ctex(c); }
function bigSign(txt: string, bg: string, fg: string, accent: string) { const [c, g] = cv(2048, 320); g.fillStyle = bg; g.fillRect(0, 0, 2048, 320); g.fillStyle = accent; g.fillRect(0, 250, 2048, 70);
  g.fillStyle = fg; g.font = 'bold 200px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 1024, 130); return ctex(c); }
function scoreTex() { const [c, g] = cv(1024, 512); g.fillStyle = '#141418'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#c8261e'; g.fillRect(0, 0, 1024, 90); g.fillStyle = '#fff'; g.font = 'bold 64px Arial'; g.textAlign = 'center'; g.fillText('SUNNY SHORES SHARKS', 512, 66);
  g.font = 'bold 60px Arial'; g.fillStyle = '#e8e8e8'; g.fillText('HOME', 260, 170); g.fillText('GUEST', 764, 170); g.fillStyle = '#ffb020'; g.font = 'bold 150px monospace'; g.fillText('21', 260, 320); g.fillText('17', 764, 320);
  g.font = 'bold 54px Arial'; g.fillStyle = '#e8e8e8'; g.fillText('QTR 4   02:10', 512, 450); return ctex(c); }
function towerTex() { const [c, g] = cv(1024, 256); g.fillStyle = '#e8eef4'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#2a6ab8'; g.font = 'bold 120px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SUNNY SHORES', 512, 120);
  g.fillStyle = '#f8c020'; for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI; g.beginPath(); g.moveTo(80, 128); g.lineTo(80 + Math.cos(a) * 60, 128 + Math.sin(a) * 60); g.lineTo(80 + Math.cos(a + 0.2) * 60, 128 + Math.sin(a + 0.2) * 60); g.fill(); } return ctex(c); }

// ------------------------------------------------------------------ materials
let _m: ((k: string) => THREE.Material) | null = null;
export function sunnyMats() {
  if (_m) return _m; const base = mapleMats(), M: Record<string, THREE.Material> = {}, std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...o});
  const X: Record<string, () => THREE.Material> = {
    lawn: () => std({map: lawnTex(), roughness: 0.95}), drive: () => std({color: '#8a8c8e', roughness: 0.8}), sand: () => std({map: sandTex(), roughness: 1}),
    turf: () => std({map: turfTex(), roughness: 0.9}), track: () => std({color: '#b84a34', roughness: 0.9}), bleach: () => std({color: '#c8ccd2', roughness: 0.35, metalness: 0.6}),
    headL: () => std({color: '#f4f2ea', emissive: '#fff4d8', emissiveIntensity: 0.25, roughness: 0.2}), tailL: () => std({color: '#a8141a', emissive: '#c81418', emissiveIntensity: 0.35, roughness: 0.3}), carGlass: () => std({color: '#1e2630', roughness: 0.08, metalness: 0.6}),
    lampGlass: () => std({color: '#fff6e0', emissive: '#ffe0a8', emissiveIntensity: 0.4, roughness: 0.3}), iron: () => std({color: '#1e2420', roughness: 0.45, metalness: 0.6}),
    mailbox: () => std({color: '#2a2e34', roughness: 0.4, metalness: 0.5}), flag: () => std({color: '#c8261e', roughness: 0.5}),
    hydrant: () => std({color: '#e8c020', roughness: 0.4, metalness: 0.3}), bench: () => std({color: '#2a6a8a', roughness: 0.6, metalness: 0.4}),
    gazebo: () => std({color: '#f6f4ee', roughness: 0.6}), gzRoof: () => std({color: '#3a6a8a', roughness: 0.7}), bulbW: () => std({color: '#fff4d8', emissive: '#ffe0a0', emissiveIntensity: 0.6, roughness: 0.3}),
    tower: () => std({color: '#e8eef4', roughness: 0.4, metalness: 0.4}), towerLeg: () => std({color: '#a8b4c0', roughness: 0.5, metalness: 0.5}),
    hill: () => std({color: '#3a5a2e', roughness: 1, flatShading: true}), hill2: () => std({color: '#2e4a2a', roughness: 1, flatShading: true}),
    bark: () => std({color: '#4a3a2e', roughness: 1, flatShading: true}), signPost: () => std({color: '#5a4030', roughness: 0.9}),
    paintY: () => std({color: '#e8c040', roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}),
    paintW: () => std({color: '#f0f0ea', roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}),
    flowerR: () => std({color: '#e83a4a', roughness: 0.7}), flowerY: () => std({color: '#f8d040', roughness: 0.7}), flowerP: () => std({color: '#e87ac8', roughness: 0.7}), flowerW: () => std({color: '#f8f8f4', roughness: 0.7}),
    hedge: () => std({color: '#3a6a2a', roughness: 0.95, flatShading: true}), plank: () => std({color: '#9a7a5a', roughness: 0.9}), pile: () => std({color: '#6a5a4a', roughness: 0.95}),
    stationWall: () => std({color: '#eef0f2', roughness: 0.5}), stationGlass: () => std({color: '#2a4a6a', roughness: 0.05, metalness: 0.7}), mastR: () => std({color: '#d8261e', roughness: 0.5, metalness: 0.3}),
    mastW: () => std({color: '#f4f4f4', roughness: 0.5, metalness: 0.3}), dish: () => std({color: '#f0f2f4', roughness: 0.35, metalness: 0.2, side: THREE.DoubleSide}), beacon: () => std({color: '#ff3020', emissive: '#ff2010', emissiveIntensity: 2, roughness: 0.3}),
    boxWall: () => std({color: '#d8d4cc', roughness: 0.8}), boxWall2: () => std({color: '#2a5a9a', roughness: 0.7}), lot: () => std({color: '#4a4c50', roughness: 0.85}), buoy: () => std({color: '#f04a2a', roughness: 0.5}),
    boatW: () => std({color: '#f8f8f4', roughness: 0.35}), boatB: () => std({color: '#2a5a9a', roughness: 0.4}), umb1: () => std({color: '#e83a4a', roughness: 0.6, side: THREE.DoubleSide}), umb2: () => std({color: '#2ab8c8', roughness: 0.6, side: THREE.DoubleSide}),
    umb3: () => std({color: '#f8d040', roughness: 0.6, side: THREE.DoubleSide}), towel: () => std({color: '#f8a8c8', roughness: 0.9}), tacoWall: () => std({color: '#f8b030', roughness: 0.7}), tacoRoof: () => std({color: '#8a3aa8', roughness: 0.6}),
  };
  return (_m = (key: string) => (M[key] ??= X[key]?.() ?? base(key)));
}

// ------------------------------------------------------------------ small builders
function picket(bag: Bag, x0: number, x1: number, z: number, gaps: number[]) {
  const ok = (x: number) => !gaps.some((g) => Math.abs(x - g) < 0.8);
  for (let x = x0; x <= x1; x += 0.24) { if (!ok(x)) continue; bag.add('fence', wbox(0.08, 0.9, 0.03), x, 0.47, z); bag.add('fence', new THREE.ConeGeometry(0.06, 0.1, 4), x, 0.97, z, PI / 4); }
  for (const y of [0.3, 0.72]) { let s0 = x0; for (const g of [...gaps.filter((q) => q > x0 && q < x1).sort((p, q) => p - q), x1 + 0.8]) { const s1 = g - 0.8; if (s1 - s0 > 0.2) bag.add('fence', wbox(s1 - s0, 0.07, 0.03), (s0 + s1) / 2, y, z - Math.sign(z) * 0.03); s0 = g + 0.8; } }
}
function mailbox(bag: Bag, x: number, z: number, ry: number) {
  bag.add('post', wbox(0.1, 1.05, 0.1), x, 0.52, z); bag.add('mailbox', wbox(0.5, 0.26, 0.24, 0.08), x, 1.15, z, ry); bag.add('flag', wbox(0.03, 0.2, 0.05), x + Math.cos(ry) * 0.2, 1.3, z - Math.sin(ry) * 0.2, ry); }
/** a flower bed along a house front: low hedge + coloured blooms */
function flowers(bag: Bag, a: V3, b: V3, seed: number) { const r = R(seed), L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(2, Math.round(L / 0.35)), K = ['flowerR', 'flowerY', 'flowerP', 'flowerW'];
  for (let i = 0; i <= n; i++) { const u = i / n, x = a[0] + (b[0] - a[0]) * u, z = a[2] + (b[2] - a[2]) * u; bag.add('hedge', new THREE.SphereGeometry(0.3 + r() * 0.1, 7, 5), x, 0.22, z);
    if (r() < 0.8) bag.add(K[Math.floor(r() * 4)], new THREE.SphereGeometry(0.09 + r() * 0.05, 6, 4), x + (r() - 0.5) * 0.3, 0.48 + r() * 0.08, z + (r() - 0.5) * 0.3); } }
export const LAMPS: V3[] = (() => { const o: V3[] = []; for (let x = -196; x <= 146; x += 22) { const z = (Math.round(x / 22) % 2 ? 1 : -1) * (SS.walk - 0.5); if (!nearCross(x, 4)) o.push([x, 0, z]); } return o; })();
function lamp(bag: Bag, [x, , z]: V3) {
  bag.add('iron', new THREE.CylinderGeometry(0.07, 0.11, 3.9, 12), x, 1.95, z); bag.add('iron', new THREE.CylinderGeometry(0.18, 0.22, 0.45, 12), x, 0.22, z);
  bag.add('iron', wbox(1.1, 0.06, 0.06), x, 3.95, z); for (const s of [-1, 1]) { bag.add('iron', new THREE.CylinderGeometry(0.09, 0.06, 0.12, 10), x + s * 0.5, 4.04, z);
    bag.add('lampGlass', new THREE.SphereGeometry(0.19, 14, 10), x + s * 0.5, 4.26, z); bag.add('iron', new THREE.ConeGeometry(0.08, 0.12, 8), x + s * 0.5, 4.5, z); }
  // a hanging flower basket under the arm + a summer banner
  bag.add('hedge', new THREE.SphereGeometry(0.32, 8, 6), x, 3.45, z); bag.add('flowerP', new THREE.SphereGeometry(0.14, 6, 4), x + 0.2, 3.5, z + 0.15); bag.add('flowerR', new THREE.SphereGeometry(0.12, 6, 4), x - 0.18, 3.45, z - 0.12);
}
/** a parked car (sedan / wagon / pickup) facing ry */
export function car(bag: Bag, x: number, z: number, ry: number, col: string, seed: number) {
  const r = R(seed), kind = r(), put = (k: string, g: THREE.BufferGeometry, lx: number, ly: number, lz: number) => { const cs = Math.cos(ry), sn = Math.sin(ry); bag.add(k, g, x + lx * cs + lz * sn, ly, z - lx * sn + lz * cs, ry); };
  const P = 'paint:' + col; put(P, wbox(1.85, 0.75, 4.5, 0.22), 0, 0.68, 0);
  if (kind < 0.7) { put(P, wbox(1.7, 0.62, 2.3, 0.18), 0, 1.33, -0.1); put('carGlass', wbox(1.72, 0.46, 2.1), 0, 1.34, -0.1); }
  else { put(P, wbox(1.7, 0.66, 1.5, 0.18), 0, 1.35, -0.55); put('carGlass', wbox(1.72, 0.5, 1.3), 0, 1.36, -0.55); put('paint:#1a1a1a', wbox(1.8, 0.1, 1.9), 0, 1.07, 1.25); }
  for (const sx of [-0.84, 0.84]) for (const sz of [-1.4, 1.4]) { const w = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 16); w.rotateZ(PI / 2); put('tire', w, sx, 0.37, sz); const h = new THREE.CylinderGeometry(0.2, 0.2, 0.27, 12); h.rotateZ(PI / 2); put('metal', h, sx, 0.37, sz); }
  for (const sx of [-0.6, 0.6]) { put('headL', wbox(0.34, 0.14, 0.04), sx, 0.78, -2.25); put('tailL', wbox(0.3, 0.12, 0.04), sx, 0.82, 2.25); }
  put('metal', wbox(1.9, 0.14, 0.12), 0, 0.42, -2.28); put('metal', wbox(1.9, 0.14, 0.12), 0, 0.42, 2.28);
}
function gazebo(bag: Bag, [cx, , cz]: V3) {
  const r = 3.6; const deck = new THREE.CylinderGeometry(r, r, 0.7, 8); deck.rotateY(PI / 8); bag.add('gazebo', deck, cx, 0.35, cz);
  for (let k = 0; k < 3; k++) bag.add('gazebo', wbox(1.8, 0.18, 0.34), cx, 0.6 - k * 0.2 - 0.09, cz - r - 0.1 - k * 0.32 + 0.2);
  for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI + PI / 8, x = cx + Math.sin(a) * (r - 0.2), z = cz + Math.cos(a) * (r - 0.2); bag.add('gazebo', new THREE.CylinderGeometry(0.1, 0.1, 2.8, 10), x, 2.1, z);
    if (k !== 3 && k !== 4) { const b = (k + 0.5) / 8 * 2 * PI + PI / 8, L = 2 * (r - 0.2) * Math.sin(PI / 8); bag.add('gazebo', wbox(L, 0.07, 0.07), cx + Math.sin(b) * (r - 0.2) * Math.cos(PI / 8), 1.6, cz + Math.cos(b) * (r - 0.2) * Math.cos(PI / 8), b + PI / 2);
      for (let q = -3; q <= 3; q++) bag.add('gazebo', wbox(0.04, 0.85, 0.04), cx + Math.sin(b) * (r - 0.2) * Math.cos(PI / 8) + Math.cos(b) * q * L / 8, 1.15, cz + Math.cos(b) * (r - 0.2) * Math.cos(PI / 8) - Math.sin(b) * q * L / 8); } }
  const ring = new THREE.CylinderGeometry(r + 0.1, r + 0.1, 0.28, 8, 1, true); ring.rotateY(PI / 8); bag.add('gazebo', ring, cx, 3.55, cz);
  const roof = new THREE.ConeGeometry(r + 0.6, 2.4, 8); roof.rotateY(PI / 8); bag.add('gzRoof', roof, cx, 4.9, cz); bag.add('gazebo', new THREE.CylinderGeometry(0.5, 0.5, 0.7, 8), cx, 6.3, cz);
  const cap = new THREE.ConeGeometry(0.75, 0.9, 8); cap.rotateY(PI / 8); bag.add('gzRoof', cap, cx, 7.05, cz); bag.add('brass', new THREE.SphereGeometry(0.1, 8, 6), cx, 7.6, cz);
}
function waterTower(bag: Bag, labels: Label[], [x, , z]: V3) {
  const H = 26, r = 6; for (let k = 0; k < 4; k++) { const a = k / 4 * 2 * PI + PI / 4, lx = Math.sin(a) * r * 0.85, lz = Math.cos(a) * r * 0.85; const g = new THREE.CylinderGeometry(0.24, 0.32, H, 8); g.rotateX(Math.cos(a) * 0.08); g.rotateZ(-Math.sin(a) * 0.08); bag.add('towerLeg', g, x + lx * 1.15, H / 2, z + lz * 1.15); }
  for (const y of [8, 16]) for (let k = 0; k < 4; k++) { const a = (k + 0.5) / 4 * 2 * PI + PI / 4, L = r * 0.85 * 1.414 * (1.1 - y / H * 0.1); bag.add('towerLeg', wbox(L, 0.14, 0.14), x + Math.sin(a) * r * 0.85 * 0.72, y, z + Math.cos(a) * r * 0.85 * 0.72, a + PI / 2); }
  const s = new THREE.SphereGeometry(r * 1.05, 32, 20); s.scale(1, 0.72, 1); bag.add('tower', s, x, H + 4, z); bag.add('metal', new THREE.CylinderGeometry(0.5, 0.5, 12, 10), x, H / 2, z);
  bag.add('iron', new THREE.TorusGeometry(r + 0.3, 0.05, 4, 40), x, H + 0.6, z, 0, PI / 2);
  const g = new THREE.CylinderGeometry(r * 1.06, r * 1.06, 2.4, 32, 1, true, -0.75, 1.5); labels.push({tex: towerTex(), w: 1, h: 1, p: [x, H + 4.2, z], ry: 0, geo: g});
}
/** maple + oak trees (a trunk in the bag; the canopy is instanced) */
export type Tree = {x: number; z: number; h: number; col: number; seed: number};
const TREE_COL = ['#3a6a2a', '#4a7a2e', '#2e5a26', '#5a8a34', '#46762c', '#386428', '#6a9a3a', '#2a5222'];
function trunk(bag: Bag, T: Tree) { const r = R(T.seed), s = T.h / 9; bag.add('bark', new THREE.CylinderGeometry(0.16 * s, 0.28 * s, 4.2 * s, 7), T.x, 2.1 * s, T.z);
  for (let k = 0; k < 4; k++) { const a = r() * 2 * PI, len = 2.2 * s, g = new THREE.CylinderGeometry(0.06 * s, 0.13 * s, len, 5); g.translate(0, len / 2, 0); g.rotateZ(0.7 + r() * 0.3); g.rotateY(a); bag.add('bark', g, T.x, 3.6 * s, T.z); } }
const clear = (x: number, z: number) => !(x > SS.shore - 6) && !(x > WH.x0 - 6 && x < WH.x1 + 6 && z < -6 && z > WH.zb - 4) && !(x > SM.x0 - 6 && x < SM.x1 + 6 && z < -6 && z > SM.zb - 4)
  && !(Math.abs(x - STADIUM.c[0]) < STADIUM.w / 2 + 16 && Math.abs(z - STADIUM.c[2]) < STADIUM.l / 2 + 6) && !(x > ST.x - ST.w / 2 - 4 && x < ST.mast[0] + 10 && z > 8 && z < 56)
  && !(Math.hypot(x - WATER_TOWER[0], z - WATER_TOWER[2]) < 10) && !(Math.hypot(x - TACO[0], z - TACO[2]) < 12) && !(Math.hypot(x - PARK.gazebo[0], z - PARK.gazebo[2]) < 8);
let _trees: Tree[] | null = null;
export function sunnyTrees(): Tree[] {
  if (_trees) return _trees; const o: Tree[] = [], r = R(77); let n = 0; const add = (x: number, z: number, h: number) => o.push({x, z, h, col: Math.floor(r() * TREE_COL.length), seed: n++ * 13 + 1});
  for (const L of sunnyLots()) { if (!L.tree || L.kind === 'shop') continue; const main = L.row === 'mn' || L.row === 'ms';
    if (main) { add(L.x - L.drive * (L.w / 2 + 1.8), L.side * (SS.walk + 2.4 + r() * 1.5), 8 + r() * 4); if (r() < 0.6) add(L.x + (r() - 0.5) * 6, L.side * (L.fz + L.d + 4 + r() * 4), 9 + r() * 4); }
    else { add(L.x + (r() - 0.5) * L.w, L.fz + (L.ry === 0 ? -1 : 1) * (L.yard * 0.5), 8 + r() * 4); if (r() < 0.7) add(L.x + (r() - 0.5) * 6, L.fz + (L.ry === 0 ? 1 : -1) * (L.d + 4), 9 + r() * 5); } }
  // street trees downtown (between the parking bays), the park
  for (let x = -33; x <= 33; x += 12) for (const s of [-1, 1]) add(x + 6, s * 5.7, 7 + r() * 2);
  for (let k = 0; k < 9; k++) add(PARK.x0 + 3 + r() * (PARK.x1 - PARK.x0 - 10), PARK.z0 + 14 + r() * 14, 9 + r() * 4);
  // woods round the town (north, south, west)
  for (let i = 0; i < 560; i++) { const sd = r() < 0.5 ? 1 : -1; add(-300 + r() * 450, sd * (100 + r() * 90), 10 + r() * 6); }
  for (let i = 0; i < 180; i++) add(-215 - r() * 80, -100 + r() * 200, 10 + r() * 6);
  return (_trees = o.filter((t) => clear(t.x, t.z) && (!nearCross(t.x, 5) || Math.abs(t.z) > 70)));
}
export const PINES: {x: number; z: number; h: number}[] = (() => { const o: {x: number; z: number; h: number}[] = [], r = R(78);
  for (const s of [-1, 1]) for (let x = -320; x < 140; x += 3 + r() * 3) for (let k = 0; k < 3; k++) o.push({x: x + r() * 2, z: s * (110 + k * 12 + r() * 30), h: 14 + r() * 9});
  for (let z = -110; z < 110; z += 3 + r() * 3) for (let k = 0; k < 3; k++) o.push({x: -230 - k * 10 - r() * 8, z, h: 14 + r() * 8});
  // the far shore across the lake
  for (let z = -500; z < 500; z += 4 + r() * 4) for (let k = 0; k < 4; k++) o.push({x: 640 + k * 14 + r() * 20, z, h: 16 + r() * 12});
  return o.filter((p) => clear(p.x, p.z) || p.x > 600); })();

// ------------------------------------------------------------------ big buildings
type Put = (k: string, g: THREE.BufferGeometry, x: number, y: number, z: number, ry?: number) => void;
/** CHANNEL 4: a two-storey white + glass broadcast building, a blue fin with the logo, roof dishes, the red-and-white lattice mast */
function station(bag: Bag, labels: Label[]) {
  const {x, z0, w, d, h} = ST, zc = z0 + d / 2, put: Put = (k, g, px, py, pz, ry = 0) => bag.add(k, g, px, py, pz, ry);
  put('stationWall', wbox(w, h, d), x, h / 2, zc); put('stationGlass', wbox(w - 6, h - 3.2, 0.1), x + 1, h / 2 + 0.6, z0 - 0.06);
  for (let k = 0; k < 7; k++) put('stationWall', wbox(0.25, h - 3.2, 0.3), x - w / 2 + 3 + 1 + k * (w - 6) / 6, h / 2 + 0.6, z0 - 0.1);
  put('stationWall', wbox(w - 6, 0.3, 0.3), x + 1, h / 2, z0 - 0.1);
  put('paint:#1a3a8a', wbox(5.2, h + 3, d * 0.6), x - w / 2 + 2.6, (h + 3) / 2, z0 + d * 0.3);   // the blue fin
  labels.push({tex: stationSign('CHANNEL', 'NEWS'), w: 4.8, h: 2.4, p: [x - w / 2 + 2.6, h - 0.4, z0 - 0.04], ry: PI});
  labels.push({tex: stationSign('CHANNEL', 'NEWS'), w: 10, h: 5, p: [x + 4, h + 1.2, z0 + 1.0], ry: PI});
  put('stationWall', wbox(10.4, 5.6, 0.3), x + 4, h + 1.2, z0 + 1.18); put('iron', wbox(0.2, 2.5, 0.2), x + 0, h + 0.8, z0 + 1.6); put('iron', wbox(0.2, 2.5, 0.2), x + 8, h + 0.8, z0 + 1.6);
  // entrance canopy + steps
  put('stationWall', wbox(7, 0.3, 3.2), x + 1, 3.6, z0 - 1.5); for (const s of [-1, 1]) put('iron', new THREE.CylinderGeometry(0.1, 0.1, 3.5, 10), x + 1 + s * 3.2, 1.8, z0 - 2.9);
  put('concrete', wbox(8, 0.15, 6), x + 1, 0.08, z0 - 3);
  // roof: parapet, roof hatch + stair hut (the proposal), AC units, two dishes
  put('tar', wbox(w - 0.4, 0.1, d - 0.4), x, h + 0.02, zc); for (const s of [-1, 1]) { put('stationWall', wbox(w, 0.9, 0.25), x, h + 0.45, zc + s * (d / 2 - 0.12)); put('stationWall', wbox(0.25, 0.9, d), x + s * (w / 2 - 0.12), h + 0.45, zc); }
  put('stationWall', wbox(3.4, 2.8, 3.4), x + 10, h + 1.4, zc + 5); put('door:#3a4a5a', wbox(1.0, 2.1, 0.08), x + 10, h + 1.05, zc + 3.28);
  for (const [ax, az] of [[-6, 6], [-2, 6], [2, 7]]) put('metal', wbox(2, 1.2, 1.6), x + ax, h + 0.6, zc + az);
  for (const [dx, dz, s, ry] of [[-8, 3, 2.4, 0.6], [6, -3, 1.6, -0.4]] as const) { const g = new THREE.SphereGeometry(s, 24, 10, 0, 2 * PI, 0, 0.7); g.rotateX(-1.0); g.rotateY(ry + PI); put('dish', g, x + dx, h + s * 0.7 + 0.6, zc + dz); put('iron', new THREE.CylinderGeometry(0.12, 0.16, s * 0.7, 8), x + dx, h + s * 0.35 + 0.2, zc + dz); }
  // a news van out front + parking
  put('lot', wbox(26, 0.05, 9), x + 2, 0.025, z0 - 7.5 - 2);
  for (let k = 0; k < 5; k++) put('paintW', wbox(0.1, 0.01, 4.8), x - 10 + k * 5, 0.06, z0 - 9);
  // the mast: a tapering three-legged lattice, red/white bands, a beacon on top, guy wires
  const [mx, , mz] = ST.mast, H = ST.mastH; for (let b = 0; b < 8; b++) { const y0 = b * H / 8, y1 = (b + 1) * H / 8, k = b % 2 ? 'mastW' : 'mastR', r0 = 1.6 - b * 0.15, r1 = 1.6 - (b + 1) * 0.15;
    for (let l = 0; l < 3; l++) { const a = l / 3 * 2 * PI, ax = Math.sin(a), az = Math.cos(a), g = new THREE.CylinderGeometry(0.07, 0.08, H / 8 + 0.05, 5); const p0 = new THREE.Vector3(mx + ax * r0, y0, mz + az * r0), p1 = new THREE.Vector3(mx + ax * r1, y1, mz + az * r1);
      const m = new THREE.Mesh(g); m.position.copy(p0.clone().add(p1).multiplyScalar(0.5)); m.lookAt(p1); m.rotateX(PI / 2); m.updateMatrix(); g.applyMatrix4(m.matrix); put(k, g, 0, 0, 0);
      // the zig-zag braces
      const a2 = (l + 1) / 3 * 2 * PI, q0 = p0, q1 = new THREE.Vector3(mx + Math.sin(a2) * r1, y1, mz + Math.cos(a2) * r1), L = q0.distanceTo(q1), gb = new THREE.CylinderGeometry(0.035, 0.035, L, 4), mb = new THREE.Mesh(gb);
      mb.position.copy(q0.clone().add(q1).multiplyScalar(0.5)); mb.lookAt(q1); mb.rotateX(PI / 2); mb.updateMatrix(); gb.applyMatrix4(mb.matrix); put(k, gb, 0, 0, 0); } }
  put('mastR', new THREE.CylinderGeometry(0.12, 0.2, 6, 8), mx, H + 3, mz); put('beacon', new THREE.SphereGeometry(0.35, 10, 8), mx, H + 6.2, mz); put('beacon', new THREE.SphereGeometry(0.25, 8, 6), mx, H * 0.5, mz + 1.2);
}
/** a big-box store: tilt-up walls, a coloured band with the sign, entrance vestibule, carts corral, the parking lot with lines + lamp masts */
function bigBox(bag: Bag, labels: Label[], B: {x0: number; x1: number; zf: number; zb: number; h: number}, sign: string, col: [string, string, string], part: 'all' | 'lot' | 'box' = 'all') {
  const x = (B.x0 + B.x1) / 2, w = B.x1 - B.x0, d = B.zf - B.zb, zc = (B.zf + B.zb) / 2, put: Put = (k, g, px, py, pz, ry = 0) => bag.add(k, g, px, py, pz, ry);
  if (part !== 'lot') {
  put('boxWall', wbox(w, B.h, d), x, B.h / 2, zc); put('paint:' + col[0], wbox(w + 0.2, 2.6, 0.3), x, B.h - 1.6, B.zf + 0.1);
  labels.push({tex: bigSign(sign, col[0], col[1], col[2]), w: w * 0.62, h: w * 0.62 * 320 / 2048, p: [x, B.h - 1.6, B.zf + 0.27], ry: 0});
  put('paint:' + col[0], wbox(12, B.h + 1.6, 3), x, (B.h + 1.6) / 2, B.zf + 1.4); put('stationGlass', wbox(9, 3.2, 0.1), x, 1.7, B.zf + 2.95);
  labels.push({tex: bigSign(sign.split(' ')[0], col[0], col[1], col[2]), w: 10, h: 10 * 320 / 2048, p: [x, B.h - 0.5, B.zf + 2.96], ry: 0});
  for (let k = 0; k < 6; k++) put('boxWall2', wbox(0.4, B.h, 0.4), B.x0 + 4 + k * (w - 8) / 5, B.h / 2, B.zf + 0.2);
  put('tar', wbox(w - 0.4, 0.1, d - 0.4), x, B.h + 0.02, zc); for (let k = 0; k < 4; k++) put('metal', wbox(3, 1.4, 2.4), B.x0 + 8 + k * (w - 16) / 3, B.h + 0.7, zc - 3);
  }
  if (part === 'box') return;
  // the lot
  const lz0 = -SS.walk - 0.2, lz1 = B.zf - 0.2; put('lot', wbox(w + 16, 0.05, lz0 - lz1), x, 0.03, (lz0 + lz1) / 2);
  for (const zr of [lz1 + 6, lz0 - 8]) for (let xx = B.x0 - 6; xx <= B.x1 + 6; xx += 3) put('paintW', wbox(0.1, 0.01, 4.6), xx, 0.065, zr);
  for (const [lx, lz] of [[B.x0 + 4, (lz0 + lz1) / 2], [B.x1 - 4, (lz0 + lz1) / 2], [x, (lz0 + lz1) / 2]]) { put('iron', new THREE.CylinderGeometry(0.15, 0.2, 9, 8), lx, 4.5, lz); put('iron', wbox(3, 0.25, 0.5), lx, 9, lz); put('lampGlass', wbox(0.8, 0.08, 0.4), lx - 1.2, 8.85, lz); put('lampGlass', wbox(0.8, 0.08, 0.4), lx + 1.2, 8.85, lz); }
  // a few parked cars
  const r = R(Math.round(x)); for (let k = 0; k < 14; k++) { if (r() < 0.35) continue; const xx = B.x0 - 4 + k * 3 * (w + 8) / 42 * 1.0 + 1.5, zr = k % 2 ? lz1 + 6 : lz0 - 8; car(bag, xx, zr + (r() - 0.5) * 0.3, 0, CARS[Math.floor(r() * CARS.length)], k + Math.round(x)); }
}
/** the TACO SHACK: a little drive-thru with a purple roof and a bell-ish sign */
function tacoShack(bag: Bag, labels: Label[]) {
  const [x, , z] = TACO; bag.add('tacoWall', wbox(9, 3.6, 7), x, 1.8, z); bag.add('tacoRoof', wbox(10.4, 0.6, 8.4), x, 3.9, z); bag.add('tacoRoof', wbox(3, 4.5, 3), x - 2.5, 4.3, z + 2);
  bag.add('stationGlass', wbox(6, 1.8, 0.1), x + 0.5, 1.9, z + 3.52); bag.add('lot', wbox(16, 0.05, 14), x, 0.03, z + 1);
  labels.push({tex: signTex('TACO SHACK', '#8a3aa8', '#f8d040'), w: 6, h: 1.1, p: [x + 0.8, 4.9, z + 3.6], ry: 0});
  bag.add('iron', new THREE.CylinderGeometry(0.15, 0.15, 7, 8), x + 6, 3.5, z + 6); bag.add('tacoRoof', wbox(3.2, 2, 0.4), x + 6, 7.4, z + 6);
  labels.push({tex: signTex('TACOS', '#8a3aa8', '#ffffff', 512, 300, 'bold 150px Arial'), w: 3, h: 1.8, p: [x + 6, 7.4, z + 6.22], ry: 0});
}
/** the high-school stadium: turf field + track, home + away bleachers, four light towers, a scoreboard */
function stadium(bag: Bag, labels: Label[]) {
  const [cx, , cz] = STADIUM.c, {w, l} = STADIUM; bag.add('track', wbox(w + 16, 0.06, l + 20), cx, 0.03, cz);
  // (2026-12-23) the turf: mowing bands every 10 yards, white yard lines, sidelines, end zones
  for (let k = 0; k < 10; k++) bag.add(k % 2 ? 'paint:#3a8e3c' : 'paint:#44a046', wbox(w, 0.012, l / 10), cx, 0.066, cz - l / 2 + (k + 0.5) * l / 10);
  for (const s of [-1, 1]) bag.add('paint:#c8261e', wbox(w, 0.013, 9), cx, 0.067, cz + s * (l / 2 + 4.5));
  for (let k = 0; k <= 10; k++) bag.add('paintW', wbox(w, 0.01, 0.16), cx, 0.078, cz - l / 2 + k * l / 10);
  for (const s of [-1, 1]) bag.add('paintW', wbox(0.2, 0.01, l + 18), cx + s * w / 2, 0.078, cz);
  bag.add('fence', wbox(w + 18, 1.1, 0.06), cx, 0.55, cz - l / 2 - 10.5); bag.add('fence', wbox(w + 18, 1.1, 0.06), cx, 0.55, cz + l / 2 + 10.5);
  for (const s of [-1, 1]) { for (let k = 0; k < 10; k++) bag.add(k % 2 ? 'bleach' : 'paint:#2a3a6a', wbox(1.0, 0.5, l * 0.7), cx + s * (w / 2 + 9 + k * 0.9), 0.25 + k * 0.5, cz);
    bag.add('iron', wbox(0.1, 1.2, l * 0.7), cx + s * (w / 2 + 18.6), 5.6, cz); bag.add('paint:#2a3a6a', wbox(4, 3.5, 8), cx + s * (w / 2 + 21), 6.5, cz); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = cx + sx * (w / 2 + 22), z = cz + sz * (l / 2 - 4); bag.add('iron', new THREE.CylinderGeometry(0.3, 0.45, 26, 8), x, 13, z);
    bag.add('iron', wbox(5, 3, 0.4), x, 26.5, z); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) bag.add('lampGlass', new THREE.CircleGeometry(0.42, 12), x - 1.8 + j * 1.2, 25.5 + i * 1, z - sz * 0.25, sz > 0 ? PI : 0); }
  for (const s of [-1, 1]) { const z = cz + s * (l / 2 + 5); bag.add('paint:#f0c830', new THREE.CylinderGeometry(0.08, 0.08, 3, 8), cx, 1.5, z); bag.add('paint:#f0c830', wbox(5.6, 0.14, 0.14), cx, 3, z); for (const e of [-1, 1]) bag.add('paint:#f0c830', new THREE.CylinderGeometry(0.07, 0.07, 6, 8), cx + e * 2.8, 6, z); }
  bag.add('iron', wbox(0.5, 10, 0.5), cx - 5, 5, cz + l / 2 + 14); bag.add('iron', wbox(0.5, 10, 0.5), cx + 5, 5, cz + l / 2 + 14); bag.add('paint:#141418', wbox(13, 6.5, 0.6), cx, 11.5, cz + l / 2 + 14);
  labels.push({tex: scoreTex(), w: 12, h: 6, p: [cx, 11.5, cz + l / 2 + 13.66], ry: PI});
}
/** the beach (sand from the end of Main Street to the water), the boardwalk end, umbrellas + towels, the long pier with lamps, a lifeguard tower */
function beach(bag: Bag) {
  const s = SS.shore; bag.add('sand', wbox(40, 0.1, 360), s + 14, 0.0, 0); bag.add('plank', wbox(3, 0.25, 360), s - 1.5, 0.12, 0);
  const r = R(3); for (let k = 0; k < 14; k++) { const x = s + 6 + r() * 16, z = (r() < 0.5 ? 1 : -1) * (8 + r() * 60), U = ['umb1', 'umb2', 'umb3'][k % 3];
    bag.add('iron', new THREE.CylinderGeometry(0.04, 0.04, 2.4, 6), x, 1.2, z); const c = new THREE.ConeGeometry(1.4, 0.6, 10, 1, true); bag.add(U, c, x, 2.5, z); bag.add('towel', wbox(0.9, 0.03, 1.8), x + 1.2, 0.07, z + 0.4, r()); }
  // the pier
  const {x0, x1, w} = PIER; bag.add('plank', wbox(x1 - x0, 0.25, w), (x0 + x1) / 2, 1.2, 0); for (let x = x0; x <= x1; x += 4) for (const e of [-1, 1]) bag.add('pile', new THREE.CylinderGeometry(0.16, 0.18, 4.5, 8), x, -1.0, e * (w / 2 - 0.2));
  for (let x = x0; x <= x1; x += 2) for (const e of [-1, 1]) bag.add('plank', wbox(0.1, 0.9, 0.1), x, 1.75, e * (w / 2 - 0.05)); for (const e of [-1, 1]) bag.add('plank', wbox(x1 - x0, 0.08, 0.12), (x0 + x1) / 2, 2.2, e * (w / 2 - 0.05));
  for (let x = x0 + 8; x <= x1; x += 16) { bag.add('iron', new THREE.CylinderGeometry(0.06, 0.08, 3, 8), x, 2.8, w / 2 - 0.1); bag.add('lampGlass', new THREE.SphereGeometry(0.2, 10, 8), x, 4.4, w / 2 - 0.1); }
  bag.add('plank', wbox(14, 0.25, 12), x1 + 6, 1.2, 0); bag.add('paint:#f4f0e8', wbox(5, 3, 4), x1 + 8, 2.8, 2.5); bag.add('paint:#2ab8c8', wbox(5.6, 0.4, 4.6), x1 + 8, 4.5, 2.5);
  // lifeguard tower
  const lx = s + 18, lz = -26; for (const [a, b] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) bag.add('paint:#f4f0e8', wbox(0.15, 2.6, 0.15), lx + a, 1.3, lz + b);
  bag.add('paint:#e83a2a', wbox(2.2, 1.6, 2.2), lx, 3.4, lz); bag.add('paint:#f4f0e8', wbox(2.6, 0.2, 2.6), lx, 4.3, lz);
  // boats moored off the pier, buoys
  for (const [bx, bz, ry] of [[236, 18, 0.3], [250, -22, -0.6], [190, -34, 1.2], [280, 40, 2]] as const) { const hull = new THREE.SphereGeometry(1, 16, 8, 0, 2 * PI, PI / 2, PI / 2); hull.scale(1.4, 0.9, 4); bag.add('boatW', hull, bx, 0.3, bz, ry);
    bag.add('boatB', wbox(2.4, 0.14, 7), bx, 0.32, bz, ry); bag.add('boatW', wbox(1.6, 0.9, 1.8), bx + Math.sin(ry) * -0.8, 0.8, bz + Math.cos(ry) * -0.8, ry); }
  for (let k = 0; k < 10; k++) bag.add('buoy', new THREE.SphereGeometry(0.35, 10, 8), 230 + k * 8, 0.0, -60 + (k % 2) * 4);
}

// ------------------------------------------------------------------ build
function build() {
  const bag = new Bag(), labels: Label[] = [], L = sunnyLots(), X0 = SS.x0 - 40, X1 = SS.shore - 1, LEN = X1 - X0, XC = (X0 + X1) / 2;
  bag.add('asphalt', wbox(LEN, 0.04, SS.road * 2), XC, 0.02, 0);
  for (let x = X0 + 2; x < X1 - 3; x += 6) for (const dz of [-0.08, 0.08]) bag.add('paintY', wbox(3.2, 0.01, 0.1), x, 0.045, dz);
  for (const s of [-1, 1]) { bag.add('curb', wbox(LEN, 0.16, 0.2), XC, 0.08, s * (SS.road + 0.1)); bag.add('concrete', wbox(LEN, 0.1, SS.walk - SS.road - 0.2), XC, 0.07, s * (SS.road + 0.2 + (SS.walk - SS.road - 0.2) / 2));
    for (let x = -36; x <= 36; x += 6) bag.add('paintW', wbox(0.1, 0.01, 2.3), x, 0.045, s * (SS.road - 1.2));
    bag.add('asphalt', wbox(LEN, 0.04, SS.backRoad * 2), XC, 0.02, s * SS.back);
    for (const e of [-1, 1]) { bag.add('curb', wbox(LEN, 0.16, 0.2), XC, 0.08, s * SS.back + e * (SS.backRoad + 0.1)); bag.add('concrete', wbox(LEN, 0.1, 1.2), XC, 0.07, s * SS.back + e * (SS.backRoad + 0.8)); } }
  bag.add('concrete', wbox(76, 0.1, 0.6), 0, 0.07, 6.8); bag.add('concrete', wbox(76, 0.1, 0.6), 0, 0.07, -6.8);
  for (const c of SS.cross) { bag.add('asphalt', wbox(SS.crossW * 2, 0.042, 130), c, 0.021, 0);
    for (const s of [-1, 1]) { bag.add('concrete', wbox(1.6, 0.1, 130), c + s * (SS.crossW + 0.8), 0.072, 0); bag.add('curb', wbox(0.2, 0.16, 130), c + s * (SS.crossW + 0.1), 0.081, 0); }
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) bag.add('paintW', wbox(0.45, 0.012, 2.6), c - SS.crossW + 0.6 + k * 1.4, 0.05, s * (SS.road + 1.6)); }
  for (const H of L) if (!QUAKE.has(H.id)) building(bag, labels, H);
  for (const H of L) { if (H.kind === 'shop') continue;
    const main = H.row === 'mn' || H.row === 'ms', o = H.ry === 0 ? -1 : 1, fzz = H.fz, roadZ = (main ? 0 : Math.sign(fzz) * SS.back) - o * (main ? SS.walk : SS.backRoad + 1.4);
    const dlx = ({craft: (w: number) => -w / 2 + 2.3, queen: () => 1.3, tudor: (w: number) => -w / 2 + 3.0, gambrel: (w: number) => w / 2 - 3.55, cape: () => 0} as Partial<Record<Kind, (w: number) => number>>)[H.kind]?.(H.w) ?? 0;
    const doorX = H.x + (H.ry === 0 ? 1 : -1) * dlx, dx = H.drive * (H.w / 2 + 1.7), len = Math.abs(fzz - roadZ), mz = (fzz + roadZ) / 2;
    bag.add('path', wbox(1.2, 0.05, Math.max(0.1, len - 0.1)), doorX, 0.03, mz); bag.add('drive', wbox(3.0, 0.05, len + 6), H.x + dx, 0.03, mz - o * 3);
    if (H.car) car(bag, H.x + dx, fzz - o * 2.6, H.ry, H.car, H.idx);
    if (main && H.fence) picket(bag, H.x - 7.2, H.x + 7.2, H.side * (SS.walk + 0.3), [doorX, H.x + dx - 0.7, H.x + dx, H.x + dx + 0.7]);
    if (main) mailbox(bag, H.x + dx - H.drive * 1.9, H.side * (SS.walk + 0.5), H.ry + PI / 2);
    const a = lotW(H, -H.w / 2 + 0.6, 0, -H.d / 2 - 0.55), b = lotW(H, H.w / 2 - 0.6, 0, -H.d / 2 - 0.55);
    if (H.kind !== 'craft' && H.kind !== 'queen') flowers(bag, a, b, H.seed);
    if (rnd(H.idx * 3.1) < 0.4) { const p = lotW(H, H.w / 2 - 1, 0, -H.d / 2 - 1.2); bag.add('iron', new THREE.CylinderGeometry(0.03, 0.03, 2.6, 6), p[0], 2.5, p[2]); bag.add('flag', wbox(0.03, 0.55, 0.9), p[0], 3.4, p[2] + 0.45 * (H.ry === 0 ? 1 : -1) * 0, H.ry + PI / 2); } }
  for (const p of LAMPS) lamp(bag, p);
  for (const [x, s] of [[-24, 1], [12, 1], [24, -1], [-12, -1]] as [number, 1 | -1][]) { bag.add('bench', wbox(1.8, 0.08, 0.5), x, 0.55, s * 5.6); bag.add('bench', wbox(1.8, 0.5, 0.08), x, 0.85, s * 5.85); for (const e of [-0.8, 0.8]) bag.add('iron', wbox(0.08, 0.5, 0.5), x + e, 0.3, s * 5.65); }
  for (const [x, s] of [[-39, 1], [39, -1], [-110, -1], [120, 1], [-64, 1]] as [number, 1 | -1][]) { bag.add('hydrant', new THREE.CylinderGeometry(0.15, 0.18, 0.7, 10), x, 0.42, s * 4.95); bag.add('hydrant', new THREE.SphereGeometry(0.16, 10, 6), x, 0.8, s * 4.95); }
  for (const [x, s, c] of [[-33, 1, 0], [-21, 1, 1], [3, 1, 2], [27, 1, 3], [-27, -1, 4], [-9, -1, 5], [15, -1, 6], [33, -1, 7]] as [number, 1 | -1, number][]) car(bag, x, s * 3.35, s > 0 ? PI / 2 : -PI / 2, CARS[c], c + 40);
  bag.add('path', wbox(1.6, 0.05, 14), PARK.gazebo[0], 0.03, 15.5); gazebo(bag, PARK.gazebo);
  station(bag, labels); bigBox(bag, labels, WH, 'WAREHOUSE CLUB', ['#c8261e', '#ffffff', '#1a3a8a'], 'lot'); bigBox(bag, labels, SM, 'SUPERMART', ['#1a5ab8', '#f8d040', '#f8d040']);
  // (2026-12-23) the WAREHOUSE CLUB building and the TACO SHACK are their own pieces (WarehouseBox / TacoShackProp): Gerald eats one and steps on the other stadium(bag, labels); beach(bag); waterTower(bag, labels, WATER_TOWER);
  for (const T of sunnyTrees()) trunk(bag, T);
  return {bag, labels};
}

// ------------------------------------------------------------------ components
let _objs: THREE.Object3D[] | null = null;
/** the static town (merged per material) */
export const SunnyTown: React.FC = () => { const o = useMemo(() => (_objs ??= (() => { const {bag, labels} = build(); return meshesOf(bag, labels, sunnyMats()); })()), []);
  return <>{o.map((m, i) => <primitive key={i} object={m} />)}</>; };
/** the lawn under everything (stops at the beach) */
export const SunnyGround: React.FC = () => { const m = useMemo(() => sunnyMats()('lawn'), []);
  return <mesh position={[(SS.shore - 1 - 900) / 2, 0, 0]} rotation-x={-PI / 2} material={m} receiveShadow><planeGeometry args={[SS.shore - 1 + 900, 1800]} /></mesh>; };
/** the lake: from the beach to the far shore; ripples scroll with t. level = water height (a flood raises it) */
export const Lake: React.FC<{t: number; level?: number; col?: string}> = ({t, level = LAKE_Y, col = '#2a7aa0'}) => {
  const m = useMemo(() => { const n = ripple().clone(); n.needsUpdate = true; n.repeat.set(60, 60); return new THREE.MeshPhysicalMaterial({color: col, roughness: 0.06, metalness: 0.05, normalMap: n, normalScale: new THREE.Vector2(0.5, 0.5), clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.94}); }, [col]);
  (m.normalMap as THREE.Texture).offset.set(t * 0.004, t * 0.0025);
  return <mesh position={[SS.shore + 28 + 600, level, 0]} rotation-x={-PI / 2} material={m} receiveShadow><planeGeometry args={[1200, 2400]} /></mesh>;
};
function blobGeo() { const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.14 * Math.sin(x * 5.1 + y * 3.3) * Math.cos(z * 4.7 - y * 2.1) + 0.07 * Math.sin(x * 11 + z * 9) + 0.045 * Math.sin(x * 23 + y * 19 + z * 17); p.setXYZ(i, x * k, y * k * 0.82, z * k); }
  g.computeVertexNormals(); return g; }
let _can: THREE.InstancedMesh | null = null;
export const SunnyCanopies: React.FC = () => { const o = useMemo(() => (_can ??= (() => { const T = sunnyTrees(), N = 11, im = new THREE.InstancedMesh(blobGeo(), new THREE.MeshStandardMaterial({map: canopyTex(), roughness: 0.95}), T.length * N);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), C = new THREE.Color(); let i = 0;
  for (const t of T) { const r = R(t.seed + 5), s = t.h / 9, cx = t.x, cy = t.h * 0.66, cz = t.z;
    for (let k = 0; k < N; k++) { const a = k / N * 2 * PI * 2.3 + r(), rad = k === 0 ? 0 : (1.3 + r() * 1.1) * s, y = k === 0 ? cy + 0.7 * s : cy - 0.6 * s + r() * 2.2 * s, sz = (k === 0 ? 1.9 : 1.05 + r() * 0.55) * s;
      Q.setFromEuler(new THREE.Euler(r() * 0.4, r() * 6, r() * 0.4)); M.compose(new THREE.Vector3(cx + Math.cos(a) * rad, y, cz + Math.sin(a) * rad), Q, new THREE.Vector3(sz, sz, sz)); im.setMatrixAt(i, M);
      C.set(TREE_COL[(t.col + (r() < 0.25 ? 1 : 0)) % TREE_COL.length]).multiplyScalar(1.2 + r() * 0.3); im.setColorAt(i, C); i++; } }
  im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; return im; })()), []); return <primitive object={o} />; };
function pineGeo() { const parts: THREE.BufferGeometry[] = [], r = R(3), tr = new THREE.CylinderGeometry(0.014, 0.03, 0.3, 6); tr.translate(0, 0.15, 0); parts.push(tr);
  for (let k = 0; k < 6; k++) { const u = k / 6, rad = 0.3 - 0.22 * u, hh = 0.3 - 0.09 * u, y = 0.12 + u * 0.78, c = new THREE.ConeGeometry(rad, hh, 10, 2, true), p = c.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) if (p.getY(i) < -hh / 2 + 1e-4) { const a = Math.atan2(p.getZ(i), p.getX(i)), rr = 1 + 0.12 * Math.sin(a * 7 + k * 2 + r()); p.setX(i, p.getX(i) * rr); p.setZ(i, p.getZ(i) * rr); p.setY(i, p.getY(i) - 0.03); }
    c.rotateY(r() * 6); c.translate(0, y + hh / 2, 0); parts.push(c); }
  const g = mergeGeometries(parts.map((q) => { const n = q.index ? q.toNonIndexed() : q; for (const a of Object.keys(n.attributes)) if (!['position', 'normal'].includes(a)) n.deleteAttribute(a); return n; }), false)!;
  g.computeVertexNormals(); const p = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(p.count * 3), G = new THREE.Color('#1e3a22'), G2 = new THREE.Color('#34583a'), T = new THREE.Color('#3a2a1e');
  for (let i = 0; i < p.count; i++) { const rr = Math.hypot(p.getX(i), p.getZ(i)), c = rr < 0.032 && p.getY(i) < 0.3 ? T : G.clone().lerp(G2, Math.min(1, rr / 0.3)); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; }
let _pin: THREE.InstancedMesh | null = null;
export const SunnyPines: React.FC = () => { const o = useMemo(() => (_pin ??= (() => { const im = new THREE.InstancedMesh(pineGeo(), new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.9, flatShading: true}), PINES.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion();
  PINES.forEach((p, i) => { Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd(i) * 6); M.compose(new THREE.Vector3(p.x, p.x > 600 ? LAKE_Y : 0, p.z), Q, new THREE.Vector3(p.h * 0.75, p.h, p.h * 0.75)); im.setMatrixAt(i, M); });
  im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; return im; })()), []); return <primitive object={o} />; };
/** far hills round the town + across the lake */
export const SunnyHills: React.FC = () => { const o = useMemo(() => { const g = new THREE.Group(), m = sunnyMats(), r = R(9);
  for (let k = 0; k < 36; k++) { const a = k / 36 * 2 * PI + r() * 0.15, d = 700 + r() * 250, h = 60 + r() * 110, c = new THREE.ConeGeometry(h * (1.6 + r() * 0.8), h, 9, 3), p = c.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < h / 2 - 1) { p.setX(i, p.getX(i) * (1 + (r() - 0.5) * 0.3)); p.setZ(i, p.getZ(i) * (1 + (r() - 0.5) * 0.3)); p.setY(i, y + (r() - 0.5) * h * 0.06); } } c.computeVertexNormals();
    const q = new THREE.Mesh(c, r() < 0.6 ? m('hill') : m('hill2')); q.position.set(Math.cos(a) * d, h / 2 - 10, Math.sin(a) * d); q.receiveShadow = true; g.add(q); }
  return g; }, []); return <primitive object={o} />; };
/** sky sphere (follows the camera) */
const SKYM: Partial<Record<SkyMode, THREE.MeshBasicMaterial>> = {};
export const SunnySky: React.FC<{mode?: SkyMode; cam: THREE.Vector3; tint?: string}> = ({mode = 'day', cam, tint}) => {
  const m = (SKYM[mode] ??= new THREE.MeshBasicMaterial({map: skyTex(mode), side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false}));
  m.color.set(tint ?? '#ffffff');
  return <group position={[cam.x, cam.y, cam.z]}><mesh material={m} renderOrder={-10}><sphereGeometry args={[1500, 48, 24]} /></mesh></group>;
};
/** one car on its own (a story car) */
export const CarProp: React.FC<{x: number; y?: number; z: number; ry: number; col: string; seed?: number; tip?: number; roll?: number}> = ({x, y = 0, z, ry, col, seed = 5, tip = 0, roll = 0}) => {
  const o = useMemo(() => { const bag = new Bag(); car(bag, 0, 0, 0, col, seed); return meshesOf(bag, [], sunnyMats()); }, [col, seed]);
  return <group position={[x, y, z]} rotation={[roll, ry, tip]}>{o.map((m, i) => <primitive key={i} object={m} />)}</group>;
};
/** the WAREHOUSE CLUB building (without its lot) - its own piece so it can be picked up and eaten. pivot = the box's base centre;
 *  at = where that base centre goes, rot = [rx, ry, rz], s = uniform scale. Default: standing where it was built. */
export const WH_C: V3 = [(WH.x0 + WH.x1) / 2, 0, (WH.zf + WH.zb) / 2];
let _whObjs: THREE.Object3D[] | null = null;
export const WarehouseBox: React.FC<{at?: V3; rot?: V3; s?: number}> = ({at = WH_C, rot = [0, 0, 0], s = 1}) => {
  const o = useMemo(() => (_whObjs ??= (() => { const bag = new Bag(), labels: Label[] = []; bigBox(bag, labels, WH, 'WAREHOUSE CLUB', ['#c8261e', '#ffffff', '#1a3a8a'], 'box'); const ms = meshesOf(bag, labels, sunnyMats());
    ms.forEach((m) => m.position.sub(new THREE.Vector3(...WH_C))); return ms; })()), []);
  return s <= 0.001 ? null : <group position={at} rotation={rot} scale={s}>{o.map((m, i) => <primitive key={i} object={m} />)}</group>; };
/** the TACO SHACK on its own; squash 0..1 flattens it (a giant foot) */
let _tacoObjs: THREE.Object3D[] | null = null;
export const TacoShackProp: React.FC<{squash?: number}> = ({squash = 0}) => {
  const o = useMemo(() => (_tacoObjs ??= (() => { const bag = new Bag(), labels: Label[] = []; tacoShack(bag, labels); const ms = meshesOf(bag, labels, sunnyMats()); ms.forEach((m) => m.position.sub(new THREE.Vector3(TACO[0], 0, TACO[2]))); return ms; })()), []);
  const k = Math.min(1, Math.max(0, squash));
  return <group position={[TACO[0], 0, TACO[2]]} scale={[1 + 0.35 * k, Math.max(0.06, 1 - 0.94 * k), 1 + 0.3 * k]}>{o.map((m, i) => <primitive key={i} object={m} />)}</group>; };
/** the QUAKE lots, each its own group about its footprint centre. shake(id) -> [dx, dy, rz, rx] (metres / radians); squash = vertical bounce scale */
const LOTO: Record<string, THREE.Object3D[]> = {};
export const QuakeLots: React.FC<{shake?: (id: string) => [number, number, number, number]}> = ({shake}) => <>{[...QUAKE].map((id) => {
  const L = lotById(id); if (!L) return null; const o = (LOTO[id] ??= (() => { const bag = new Bag(), labels: Label[] = []; building(bag, labels, {...L, x: 0, z: 0, ry: 0}); return meshesOf(bag, labels, sunnyMats()); })());
  const [dx, dy, rz, rx] = shake ? shake(id) : [0, 0, 0, 0];
  return <group key={id} position={[L.x + dx, dy, L.z]} rotation={[0, L.ry, 0]}><group rotation={[rx, 0, rz]}>{o.map((m, i) => <primitive key={i} object={m} />)}</group></group>; })}</>;
export {GLOW};
