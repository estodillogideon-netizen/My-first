// ENGINE kit autumn (2026-12-04, 06_five_rules): MAPLE HOLLOW, a Roblox-style autumn lake town.
// Lake at z < -1 (camera az 180 = from the water), lakeside path z -1..4 (gravel, iron lamps, benches, maples), main road z 4..10.5,
// brick sidewalk z 10.5..13, MAIN STREET of brick shops (fronts at z 13, facing the lake) with a TOWN SQUARE at x -14..14
// (lawn, crossing paths, fountain, benches, maples) and the TOWN HALL + CLOCK TOWER at its back (front z 38). Behind the shops,
// a row of clapboard family houses with porches + picket fences (front z 34), then wooded hills in red / orange / gold.
// A long wooden PIER at x 36 runs out to a weathered BOATHOUSE whose doorway faces the shore (the story draws the red door leaf).
// Far shore: autumn forest hills. Static geometry merged per material (suburb Bag + materials). glow = {lamp, win} 0..1 per frame.
// Rules learned on the seaside kit: no coplanar overlaps (keep >= 5 cm between surfaces that overlap), decals use polygonOffset.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Bag, wbox, gableRoof, hipRoof, materials} from '../suburb/suburb';

type V3 = [number, number, number];
type SBox = [number, number, number, number, number, number, string];
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

export type ASky = 'golden' | 'dusk' | 'night' | 'day';
export const AUT = {lake: -1.0, path: [-1, 4] as [number, number], road: [4, 10.5] as [number, number], walk: [10.5, 13] as [number, number], FR: 13,
  square: [-14, 14] as [number, number], hallZ: 38, homesZ: 34, pierX: 36, pierEnd: -42, boat: [36, 0, -45] as V3};
export const MAPLE = ['#d9531e', '#c23a1e', '#e8a317', '#b8282a', '#e07a24', '#8a3a1e', '#f0b430'];
/** lamp heads (world positions): lakeside path + main street */
export const AUT_LAMPS: V3[] = (() => { const o: V3[] = [];
  for (let x = -84; x <= 84; x += 12) o.push([x, 3.6, 0.4]);
  for (let x = -81; x <= 84; x += 15) if (Math.abs(x) > 16) o.push([x, 3.6, 10.9]);
  for (const [x, z] of [[-10, 16], [10, 16], [-10, 33], [10, 33]]) o.push([x, 3.2, z]);
  return o; })();

// ------------------------------------------------------------------ layout
export type Shop = {x: number; w: number; d: number; floors: number; brick: string; trim: string; awn: [string, string]; name: string; sign: string; ink: string; idx: number; painted: boolean};
export type Home = {x: number; w: number; d: number; wall: string; roof: string; door: string; idx: number; porch: boolean; floors: number; z: number; y: number; row: number};
const BRICKS = ['#8a3b2a', '#a0482f', '#7a4030', '#b0603e', '#6e3a2e', '#94503a'];
const PAINTED = ['#e8dcc0', '#a8b89a', '#d9c39a', '#6f7f96'];
const NAMES: [string, [string, string], string, string][] = [
  ['MAPLE DINER', ['#7a1f2b', '#f4ead8'], '#f4ead8', '#7a1f2b'], ['HOLLOW BOOKS', ['#2f5a3a', '#efe6d2'], '#efe6d2', '#2f5a3a'],
  ['PHARMACY', ['#1f3a6e', '#ffffff'], '#eef2f8', '#1f3a6e'], ['BAKERY', ['#c0703a', '#fff2dc'], '#fff2dc', '#7a4a1a'],
  ['BARBER', ['#b8282a', '#ffffff'], '#ffffff', '#b8282a'], ['HARDWARE', ['#3a5a2a', '#f2ecd8'], '#f2ecd8', '#2a4a1e'],
  ['ANTIQUES', ['#5a3a6a', '#f4ecf6'], '#f4ecf6', '#3a1f4a'], ['POST OFFICE', ['#2a4a7a', '#f4f1ea'], '#f4f1ea', '#1a2f5a'],
  ['FLOWERS', ['#d86a8a', '#fff0f4'], '#fff0f4', '#8a2a4a'], ['CINEMA', ['#1a1a1a', '#d8b04a'], '#1a1a1a', '#f0c24a'],
  ['TOYS', ['#e0a42e', '#ffffff'], '#fff6e0', '#a8401a'], ['COFFEE', ['#4a2e20', '#efe2d0'], '#efe2d0', '#4a2e20']];
const HOME_WALLS = ['#efe6d0', '#a9b79a', '#d9b45a', '#9a3a2e', '#3f4f6a', '#f4f1ea', '#c8b49a', '#7a8a6a'];
const HOME_ROOFS = ['#3a3d44', '#5a3a2e', '#2f3a4a', '#4a4a3a', '#6a3028'];
let _shops: Shop[] | null = null, _homes: Home[] | null = null;
/** height of the wooded hill behind town; zl = z - 68 (the hill starts at z 68) */
const hillY = (x: number, zl: number) => Math.max(0, zl * 0.38 + Math.sin(x * 0.03) * 4 * Math.min(1, zl / 25) + Math.sin(x * 0.09 + 1) * 1.6 * Math.min(1, zl / 25));
const CHURCH = [-48, 96] as const;
export function autShops(): Shop[] {
  if (_shops) return _shops; const r = R(777), o: Shop[] = []; let i = 0; for (let k = 0; k < 12; k++) r();
  for (const [x0, x1] of [[-96, AUT.square[0] - 1], [AUT.square[1] + 1, 96]]) for (let x = x0; x < x1 - 5;) {
    const w = 7 + Math.floor(r() * 4) * 1.0; if (x + w > x1) break; const n = NAMES[i % NAMES.length], painted = r() > 0.72;
    o.push({x: x + w / 2, w, d: 10, floors: 2 + (r() > 0.45 ? 1 : 0), brick: painted ? PAINTED[i % PAINTED.length] : BRICKS[i % BRICKS.length], trim: r() > 0.5 ? '#efe8d8' : '#d8cdb8',
      awn: n[1], name: n[0], sign: n[2], ink: n[3], idx: i++, painted}); x += w + 0.04; }
  return (_shops = o);
}
export function autHomes(): Home[] {
  if (_homes) return _homes; const r = R(4321), o: Home[] = []; let i = 0; for (let k = 0; k < 12; k++) r();
  for (let x = -98; x < 98;) { const w = 8 + Math.floor(r() * 3) * 1.2; if (Math.abs(x + w / 2) < 22) { x += 3; continue; }
    o.push({x: x + w / 2, w, d: 8, wall: HOME_WALLS[i % HOME_WALLS.length], roof: HOME_ROOFS[(i * 3) % HOME_ROOFS.length], door: ['#7a1f2b', '#1f3a6e', '#2f5a3a', '#1a1a1a', '#c0703a'][i % 5],
      idx: i++, porch: r() > 0.3, floors: r() > 0.4 ? 2 : 1, z: AUT.homesZ, y: 0, row: 0}); x += w + 2.6 + r() * 2.2; }
  // row 1: a second street of houses behind the first (front z 55, the hill starts at z 68)
  for (let x = -98; x < 98;) { const w = 7.5 + Math.floor(r() * 3) * 1.2; if (Math.abs(x + w / 2) < 18) { x += 3; continue; }
    o.push({x: x + w / 2, w, d: 8, wall: HOME_WALLS[(i * 5 + 3) % HOME_WALLS.length], roof: HOME_ROOFS[(i * 2 + 1) % HOME_ROOFS.length], door: ['#1f3a6e', '#7a1f2b', '#1a1a1a', '#2f5a3a', '#c0703a'][i % 5],
      idx: i++, porch: r() > 0.4, floors: r() > 0.5 ? 2 : 1, z: 55, y: 0, row: 1}); x += w + 3.0 + r() * 2.5; }
  // rows 2-4: houses up the wooded hill among the trees, on the slope (floor at the front ground + a stone plinth)
  for (const [zl, x0, step] of [[9, -150, 15], [22, -143, 17], [37, -156, 19]] as [number, number, number][]) for (let x = x0; x < 150; x += step + r() * 5) {
    const w = 7 + Math.floor(r() * 3), z = 68 + zl + (r() - 0.5) * 3; if (Math.hypot(x - CHURCH[0], z - CHURCH[1]) < 14 || (Math.abs(x) < 9 && zl < 15)) continue;
    o.push({x, w, d: 7, wall: HOME_WALLS[(i * 3 + 1) % HOME_WALLS.length], roof: HOME_ROOFS[i % HOME_ROOFS.length], door: ['#7a1f2b', '#2f5a3a', '#1f3a6e', '#1a1a1a'][i % 4],
      idx: i++, porch: r() > 0.55, floors: r() > 0.55 ? 2 : 1, z, y: hillY(x, z - 68), row: 2}); }
  return (_homes = o);
}
export const shopAt = (x: number) => autShops().slice().sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
export const homeAt = (x: number) => autHomes().slice().sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
export const HALL = {x: 0, w: 22, d: 11, h: 8, front: AUT.hallZ, tower: 4.4, towerH: 21};
export const FOUNTAIN: V3 = [0, 0, 24];
/** maples: world positions + colour index (shared by the static build and the falling-leaf spawner) */
export const MAPLES: {p: V3; s: number; c: number}[] = (() => { const r = R(99), o: {p: V3; s: number; c: number}[] = []; for (let k = 0; k < 12; k++) r();
  for (let x = -90; x <= 90; x += 12) o.push({p: [x + 6, 0, 2.6], s: 1.05 + r() * 0.3, c: Math.floor(r() * MAPLE.length)});      // lakeside path, between lamps
  for (const [x, z] of [[-11, 15.5], [11, 15.5], [-11.5, 22], [11.5, 22], [-11, 30], [11, 30], [-5, 34.5], [5, 34.5]]) o.push({p: [x, 0, z], s: 1.15 + r() * 0.3, c: Math.floor(r() * MAPLE.length)});
  for (const H of autHomes()) if (H.row === 0 && H.idx % 2) o.push({p: [H.x + (H.idx % 4 === 1 ? -1 : 1) * (H.w / 2 + 1.3), 0, H.z - 3.2], s: 1.1 + r() * 0.35, c: Math.floor(r() * MAPLE.length)});
  return o; })();

export function autumnSolids(): SBox[] {
  const o: SBox[] = [];
  for (const S of autShops()) o.push([S.x - S.w / 2, S.x + S.w / 2, 0, S.floors * 3.2 + 1.2, AUT.FR, AUT.FR + S.d, 'shop ' + S.idx]);
  for (const H of autHomes()) o.push([H.x - H.w / 2, H.x + H.w / 2, H.y, H.y + H.floors * 2.9 + 3.4, H.z - (H.porch ? 2 : 0), H.z + H.d, 'home ' + H.idx]);
  o.push([HALL.x - HALL.w / 2, HALL.x + HALL.w / 2, 0, HALL.h + 2.6, HALL.front, HALL.front + HALL.d, 'town hall']);
  o.push([-HALL.tower / 2, HALL.tower / 2, 0, HALL.towerH + 6, HALL.front + 2, HALL.front + 2 + HALL.tower, 'clock tower']);
  o.push([FOUNTAIN[0] - 2.6, FOUNTAIN[0] + 2.6, 0, 2.6, FOUNTAIN[2] - 2.6, FOUNTAIN[2] + 2.6, 'fountain']);
  const [bx, , bz] = AUT.boat; o.push([bx - 2.4, bx + 2.4, 0, 4.6, bz - 2.6, bz + 2.2, 'boathouse']);
  for (const [x, , z] of AUT_LAMPS) o.push([x - 0.15, x + 0.15, 0, 3.9, z - 0.15, z + 0.15, 'lamp']);
  for (const m of MAPLES) o.push([m.p[0] - 0.3, m.p[0] + 0.3, 0, 2.6 * m.s, m.p[2] - 0.3, m.p[2] + 0.3, 'maple trunk']);
  return o;
}

// ------------------------------------------------------------------ textures
function skyTex(kind: ASky) {
  const [c, g] = cv(2048, 1024), r = R(kind.length * 17 + 3);
  const S: Record<ASky, [number, string][]> = {
    golden: [[0, '#3a6ab0'], [0.4, '#86a8d8'], [0.6, '#f0c89a'], [0.72, '#ffcf86'], [0.77, '#ffe2b0'], [1, '#b08a70']],
    dusk: [[0, '#1a2250'], [0.3, '#47407a'], [0.5, '#b0607a'], [0.64, '#e8805a'], [0.73, '#ffb070'], [1, '#5a4050']],
    night: [[0, '#040814'], [0.4, '#0b1430'], [0.62, '#1a2648'], [0.76, '#2a3658'], [1, '#1e2438']],
    day: [[0, '#4a86d8'], [0.45, '#8cbce8'], [0.7, '#d0e4f4'], [0.77, '#ecf2f6'], [1, '#c4cfd8']]};
  const grd = g.createLinearGradient(0, 0, 0, 1024); for (const [k, col] of S[kind]) grd.addColorStop(k, col); g.fillStyle = grd; g.fillRect(0, 0, 2048, 1024);
  if (kind === 'night') { for (let i = 0; i < 1000; i++) { const y = r() * 700; g.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.7 * (1 - y / 720)})`; const s = r() < 0.07 ? 2.4 : 1.2; g.fillRect(r() * 2048, y, s, s); }
    const mx = 560, my = 280, gl = g.createRadialGradient(mx, my, 10, mx, my, 220); gl.addColorStop(0, 'rgba(255,236,210,0.5)'); gl.addColorStop(1, 'rgba(255,236,210,0)');
    g.fillStyle = gl; g.fillRect(mx - 230, my - 230, 460, 460); g.fillStyle = '#fff2dc'; g.beginPath(); g.arc(mx, my, 46, 0, 7); g.fill(); }
  else { const sun = kind === 'golden' ? [1100, 690, '#fff0c0'] : kind === 'dusk' ? [1150, 740, '#ffc080'] : [900, 220, '#ffffff'];
    const gl = g.createRadialGradient(+sun[0], +sun[1], 5, +sun[0], +sun[1], 420); gl.addColorStop(0, sun[2] as string); gl.addColorStop(0.14, (sun[2] as string) + 'aa'); gl.addColorStop(1, 'rgba(255,210,150,0)');
    g.fillStyle = gl; g.fillRect(+sun[0] - 440, +sun[1] - 440, 880, 880);
    const cc = kind === 'dusk' ? ['rgba(255,150,120,', 'rgba(110,80,130,'] : kind === 'golden' ? ['rgba(255,220,170,', 'rgba(230,170,140,'] : ['rgba(255,255,255,', 'rgba(220,230,245,'];
    for (let k = 0; k < 18; k++) { const x = r() * 2048, y = 240 + r() * 400, w = 90 + r() * 170;
      for (let j = 0; j < 7; j++) { g.fillStyle = cc[j % 2] + (0.3 + r() * 0.35) + ')'; g.beginPath(); g.ellipse(x + (r() - 0.5) * w * 1.6, y + (r() - 0.5) * w * 0.18, w * (0.4 + r() * 0.4), w * (0.07 + r() * 0.08), 0, 0, 7); g.fill(); } } }
  const t = ctex(c); t.wrapS = THREE.RepeatWrapping; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t;
}
function waterNormal() {
  const [c, g] = cv(512, 512), r = R(51); g.fillStyle = 'rgb(128,128,255)'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1800; i++) { const x = r() * 512, y = r() * 512, w = 20 + r() * 50, h = 1.5 + r() * 2.5, up = r() > 0.5;
    g.fillStyle = up ? 'rgba(128,150,255,0.3)' : 'rgba(128,106,255,0.3)'; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(50, 50); return t;
}
function signTex(text: string, bg: string, ink: string, w = 1024, h = 192, serif = true) {
  const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = ink; const ff = serif ? 'Georgia, "DejaVu Serif", serif' : '"Arial Black", Arial, sans-serif'; let fs = 112; g.font = `700 ${fs}px ${ff}`;
  while (g.measureText(text).width > w - 90) { fs -= 4; g.font = `700 ${fs}px ${ff}`; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); return ctex(c);
}
function stripeTex(a: string, b: string) { const [c, g] = cv(256, 64); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 32, 0, 32, 64); } return ctex(c); }
function clockTex() {
  const [c, g] = cv(512, 512); g.fillStyle = '#f6efdc'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = '#2a2420'; g.stroke();
  g.fillStyle = '#2a2420'; g.font = '700 56px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { const a = i / 12 * Math.PI * 2; g.fillText(s, 256 + Math.sin(a) * 190, 256 - Math.cos(a) * 190); });
  return ctex(c);
}
/** fallen-leaf decal sheet: a few leaves per tile, transparent */
function leafSheet() {
  const [c, g] = cv(512, 512), r = R(5); g.clearRect(0, 0, 512, 512);
  for (let k = 0; k < 70; k++) { const x = r() * 512, y = r() * 512, s = 6 + r() * 9; g.save(); g.translate(x, y); g.rotate(r() * 6.3); g.fillStyle = MAPLE[Math.floor(r() * MAPLE.length)];
    g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, rr = i % 2 ? s * 0.5 : s; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.restore(); }
  const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// ------------------------------------------------------------------ builders
function maple(bag: Bag, x: number, y: number, z: number, s: number, c: number, r: () => number) {
  bag.add('bark', new THREE.CylinderGeometry(0.14 * s, 0.24 * s, 2.8 * s, 8), x, y + 1.4 * s, z);
  for (const [bx, by, bz] of [[0.5, 2.5, 0], [-0.5, 2.6, 0.2]]) bag.add('bark', new THREE.CylinderGeometry(0.05 * s, 0.09 * s, 1.3 * s, 6), x + bx * s * 0.6, y + by * s, z + bz * s * 0.5, 0, 0, bx > 0 ? -0.6 : 0.6);
  const blobs = [[0, 3.6, 0, 1.35], [0.85, 3.1, 0.2, 1.0], [-0.8, 3.2, -0.1, 1.05], [0.15, 2.95, 0.85, 0.95], [-0.1, 3.0, -0.85, 0.95], [0.2, 4.35, 0.1, 0.9], [-0.55, 3.9, 0.5, 0.7]];
  for (const [bx, by, bz, br] of blobs) bag.add('maple' + ((c + Math.floor(r() * 2)) % MAPLE.length), new THREE.IcosahedronGeometry(br * s * (0.9 + r() * 0.2), 1), x + bx * s, y + by * s, z + bz * s);
}
function pine(bag: Bag, x: number, y: number, z: number, s: number) {
  bag.add('bark', new THREE.CylinderGeometry(0.12 * s, 0.2 * s, 1.6 * s, 6), x, y + 0.8 * s, z);
  for (let i = 0; i < 3; i++) bag.add('leafDark', new THREE.ConeGeometry((1.5 - i * 0.35) * s, 2.0 * s, 8), x, y + (1.9 + i * 1.1) * s, z);
}
function triPrism(w: number, h: number, d: number) {
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, {depth: d, bevelEnabled: false}); g.translate(0, 0, -d / 2); return g;
}
function build() {
  const bag = new Bag(), r = R(23); for (let k = 0; k < 12; k++) r();
  const labels: {tex: THREE.Texture; w: number; h: number; p: V3; ry: number; rx?: number; geo?: THREE.BufferGeometry; rep?: number}[] = [];
  // ---- ground (top heights: path 0.06, road 0.0, curb 0.14, sidewalk 0.12, square lawn 0.05, square paths 0.13, lawns 0.05)
  bag.add('gravel', wbox(200, 0.12, 5.0), 0, 0.0, 1.5);
  bag.add('asphalt', wbox(200, 0.04, 6.5), 0, -0.02, 7.25);
  for (const z of [4.1, 10.4]) bag.add('curb', wbox(200, 0.16, 0.3, 0.03), 0, 0.06, z);
  bag.add('pavers', wbox(200, 0.12, 2.6), 0, 0.06, 11.85);
  for (let x = -97; x < 100; x += 6) bag.add('paintY', wbox(3, 0.012, 0.12), x, 0.006, 7.25);
  bag.add('grass', wbox(AUT.square[1] - AUT.square[0], 0.1, 25), 0, 0.0, 25.5);   // square lawn: z 13..38
  bag.add('pavers', wbox(3.0, 0.14, 25), 0, 0.06, 25.5); bag.add('pavers', wbox(AUT.square[1] - AUT.square[0], 0.14, 3.0), 0, 0.09, FOUNTAIN[2]);   // E-W path 3 cm above the N-S one (crossing hidden by the fountain)
  for (const sx of [-1, 1]) bag.add('grass', wbox(86, 0.1, 25), sx * 57, 0.0, 25.5);   // between the shops and the homes (yards), beside the square
  bag.add('grass', wbox(200, 0.1, 30), 0, 0.0, 53);                                  // z 38..68: under the hall + homes' backs
  // ---- lake edge: low stone wall, iron railing with a gap at the pier, benches, bins
  bag.add('quay', wbox(200, 1.6, 0.8), 0, -0.72, -1.4);
  for (let x = -94; x <= 94; x += 2.4) { if (Math.abs(x - AUT.pierX) < 2.4) continue; bag.add('iron', new THREE.CylinderGeometry(0.035, 0.04, 1.0, 8), x, 0.56, -0.8); }
  for (const y of [0.62, 1.04]) for (const [a, b] of [[-95, AUT.pierX - 2.2], [AUT.pierX + 2.2, 95]] as [number, number][]) bag.add('iron', wbox(b - a, 0.05, 0.05), (a + b) / 2, y, -0.8);
  for (const x of [-56, -44, -32, -20, 18, 28, 48, 60]) { bag.add('wood', wbox(1.8, 0.08, 0.5), x, 0.5, 0.9); bag.add('wood', wbox(1.8, 0.5, 0.08), x, 0.8, 1.15, 0, -0.15);
    for (const sx of [-0.75, 0.75]) bag.add('iron', wbox(0.08, 0.5, 0.55), x + sx, 0.25, 0.95); }
  // ---- pier + boathouse (doorway faces the shore, +z; the story draws the door leaf)
  { const X = AUT.pierX, L = -AUT.pierEnd; bag.add('deck', wbox(3.4, 0.2, L + 6), X, 0.18, -L / 2 - 2.7);
    for (let z = -2; z > -L - 6; z -= 3.0) for (const sx of [-1.55, 1.55]) bag.add('piling', new THREE.CylinderGeometry(0.16, 0.19, 3.2, 10), X + sx, -1.2, z);
    for (let z = -1.4; z > -L; z -= 2.4) for (const sx of [-1.6, 1.6]) bag.add('wood', wbox(0.1, 0.95, 0.1), X + sx, 0.76, z);
    for (const sx of [-1.6, 1.6]) bag.add('wood', wbox(0.1, 0.08, L - 1), X + sx, 1.22, -L / 2);
    for (let z = -0.4; z > -L - 2.6; z -= 0.42) bag.add('plank', wbox(3.3, 0.035, 0.05), X, 0.3, z);
    for (const z of [-14, -28]) { bag.add('iron', new THREE.CylinderGeometry(0.06, 0.08, 2.8, 8), X + 1.6, 1.6, z); bag.add('lamp', wbox(0.3, 0.4, 0.3, 0.02), X + 1.6, 3.15, z); }
    const [bx, , bz] = AUT.boat, W = 4.6, D = 4.6, H = 3.2;   // boathouse: weathered grey boards, dark roof, doorway 1.2 x 2.2 in the +z wall
    bag.add('boards', wbox(W, H, 0.12), bx, 0.28 + H / 2, bz - D / 2 + 0.06); for (const sx of [-1, 1]) bag.add('boards', wbox(0.12, H, D), bx + sx * (W / 2 - 0.06), 0.28 + H / 2, bz);
    bag.add('boards', wbox((W - 1.3) / 2, H, 0.12), bx - W / 4 - 0.325, 0.28 + H / 2, bz + D / 2 - 0.06); bag.add('boards', wbox((W - 1.3) / 2, H, 0.12), bx + W / 4 + 0.325, 0.28 + H / 2, bz + D / 2 - 0.06);
    bag.add('boards', wbox(1.3, H - 2.3, 0.12), bx, 0.28 + 2.3 + (H - 2.3) / 2, bz + D / 2 - 0.06);
    bag.add('trimDark', wbox(0.12, 2.3, 0.2), bx - 0.66, 0.28 + 1.15, bz + D / 2); bag.add('trimDark', wbox(0.12, 2.3, 0.2), bx + 0.66, 0.28 + 1.15, bz + D / 2); bag.add('trimDark', wbox(1.44, 0.12, 0.2), bx, 0.28 + 2.36, bz + D / 2);
    bag.add('boardsDark', wbox(W - 0.3, 0.05, D - 0.3), bx, 0.36, bz);   // floor inside (dark)
    bag.add('roof:#3a3530', gableRoof(W, D, 1.5, 0.35), bx, 0.28 + H, bz);
    bag.add('lamp', wbox(0.22, 0.3, 0.16, 0.02), bx + 1.1, 2.9, bz + D / 2 + 0.1); }
  // ---- MAIN STREET: brick shops (fronts at z 13, facing -z)
  for (const S of autShops()) {
    const F = AUT.FR, X = S.x, hF = 3.2, h = S.floors * hF + 0.6, wallK = S.painted ? 'siding:' + S.brick : 'brick:' + S.brick;
    bag.add(wallK, wbox(S.w, h, S.d), X, h / 2, F + S.d / 2);
    bag.add('stoneTrim', wbox(S.w + 0.3, 0.45, 0.5), X, h + 0.05, F - 0.05);                       // cornice
    bag.add('stoneTrim', wbox(S.w + 0.12, 0.18, 0.32), X, h - 0.45, F - 0.02);
    for (let f = 1; f < S.floors; f++) bag.add('stoneTrim', wbox(S.w + 0.04, 0.14, 0.16), X, f * hF + 0.3, F - 0.04);   // floor band
    for (const sx of [-1, 1]) bag.add(S.painted ? 'stoneTrim' : 'brick:' + S.brick, wbox(0.35, h, 0.24), X + sx * (S.w / 2 - 0.17), h / 2, F - 0.1);   // pilasters
    // upper windows: tall, stone lintel + sill, white sash
    const nW = S.w > 8.5 ? 3 : 2;
    for (let f = 1; f < S.floors; f++) for (let k = 0; k < nW; k++) { const wx = X - S.w / 2 + (k + 0.5) * S.w / nW, wy = f * hF + 1.75;
      bag.add('trim', wbox(1.2, 1.75, 0.1), wx, wy, F - 0.04); bag.add('glass', wbox(0.98, 1.53, 0.06), wx, wy, F - 0.08);
      bag.add('trim', wbox(0.06, 1.53, 0.1), wx, wy, F - 0.1); bag.add('trim', wbox(0.98, 0.06, 0.1), wx, wy + 0.15, F - 0.1);
      bag.add('stoneTrim', wbox(1.5, 0.22, 0.2), wx, wy + 1.0, F - 0.1); bag.add('stoneTrim', wbox(1.45, 0.12, 0.3), wx, wy - 0.92, F - 0.15); }
    // storefront: dark frame, big window, recessed door, stall riser, awning, fascia sign
    const sw = S.w - 1.0, frame = 'paint:' + S.awn[0];
    bag.add(frame, wbox(sw + 0.2, 0.7, 0.18), X, 0.35, F - 0.09); bag.add(frame, wbox(sw + 0.2, 0.18, 0.18), X, 2.72, F - 0.09);
    for (const sx of [-1, 1]) bag.add(frame, wbox(0.18, 2.6, 0.18), X + sx * (sw / 2), 1.4, F - 0.09);
    bag.add('glass', wbox(sw - 1.6, 1.85, 0.06), X + 0.6, 1.62, F - 0.04);
    for (let k = 1; k < 3; k++) bag.add(frame, wbox(0.07, 1.85, 0.1), X + 0.6 - (sw - 1.6) / 2 + k * (sw - 1.6) / 3, 1.62, F - 0.08);
    bag.add('door:' + S.awn[0], wbox(1.0, 2.3, 0.1), X - sw / 2 + 0.75, 1.15, F - 0.06); bag.add('glass', wbox(0.6, 1.0, 0.05), X - sw / 2 + 0.75, 1.6, F - 0.13);
    bag.add('brass', new THREE.SphereGeometry(0.05, 8, 6), X - sw / 2 + 1.1, 1.1, F - 0.14);
    bag.add(frame, wbox(sw + 0.3, 0.75, 0.16), X, 3.12, F - 0.1);
    labels.push({tex: signTex(S.name, S.sign, S.ink), w: sw - 0.4, h: 0.55, p: [X, 3.12, F - 0.19], ry: Math.PI});
    labels.push({tex: stripeTex(S.awn[0], S.awn[1]), w: -1, h: 0, p: [X, 2.55, F - 0.62], ry: Math.PI, rx: -1.0, geo: new THREE.PlaneGeometry(sw + 0.3, 1.25), rep: Math.round((sw + 0.3) / 0.6)});
    if (S.idx % 3 === 0) { bag.add('planter', wbox(1.0, 0.45, 0.45), X + sw / 2 - 0.6, 0.35, F - 0.45); for (let k = 0; k < 4; k++) bag.add('maple' + ((S.idx + k) % MAPLE.length), new THREE.IcosahedronGeometry(0.18, 0), X + sw / 2 - 0.95 + k * 0.23, 0.7, F - 0.45); }
  }
  // ---- TOWN SQUARE: fountain, benches, lamps, low hedges
  { const [fx, , fz] = FOUNTAIN;
    bag.add('stoneTrim', new THREE.CylinderGeometry(2.6, 2.7, 0.6, 32), fx, 0.3, fz); bag.add('pool', new THREE.CylinderGeometry(2.35, 2.35, 0.05, 32), fx, 0.52, fz);
    bag.add('stoneTrim', new THREE.CylinderGeometry(0.35, 0.45, 1.6, 16), fx, 1.1, fz); bag.add('stoneTrim', new THREE.CylinderGeometry(1.1, 0.5, 0.3, 24), fx, 1.95, fz);
    bag.add('pool', new THREE.CylinderGeometry(0.95, 0.95, 0.04, 24), fx, 2.08, fz); bag.add('stoneTrim', new THREE.CylinderGeometry(0.12, 0.2, 0.7, 12), fx, 2.4, fz);
    bag.add('stoneTrim', new THREE.SphereGeometry(0.2, 12, 8), fx, 2.85, fz);
    for (const [x, z, ry] of [[-6, 20, 0], [6, 20, 0], [-6, 28, Math.PI], [6, 28, Math.PI], [-3.5, 31.5, Math.PI], [3.5, 31.5, Math.PI]] as [number, number, number][]) {
      bag.add('wood', wbox(1.8, 0.08, 0.5), x, 0.5, z, ry); bag.add('wood', wbox(1.8, 0.5, 0.08), x, 0.8, z + (ry ? -0.25 : 0.25), ry, ry ? 0.15 : -0.15);
      for (const sx of [-0.75, 0.75]) bag.add('iron', wbox(0.08, 0.5, 0.55), x + sx, 0.25, z); }
    for (const sx of [-1, 1]) for (const z0 of [14, 26]) bag.add('hedge', wbox(0.8, 0.8, 8), sx * 13.4, 0.45, z0 + 4); }
  // ---- TOWN HALL + CLOCK TOWER (front z 38, faces the square)
  { const H = HALL, F = H.front, X = H.x;
    bag.add('brick:#8a3b2a', wbox(H.w, H.h, H.d), X, H.h / 2, F + H.d / 2); bag.add('roof:#3a3d44', hipRoof(H.w, H.d, 2.6, 0.5), X, H.h + 0.1, F + H.d / 2);
    bag.add('stoneTrim', wbox(H.w + 0.4, 0.5, H.d + 0.4), X, H.h, F + H.d / 2);
    bag.add('stoneTrim', wbox(9, 0.6, 2.6), X, 5.0, F - 1.3); bag.add('stoneTrim', triPrism(9.2, 1.6, 2.7), X, 5.3, F - 1.3);
    for (const dx of [-3.8, -1.3, 1.3, 3.8]) bag.add('column', new THREE.CylinderGeometry(0.28, 0.32, 4.7, 16), X + dx, 2.5, F - 2.3);
    for (let k = 0; k < 3; k++) bag.add('stoneTrim', wbox(9.6 - k * 0.6, 0.18, 0.7), X, 0.09 + k * 0.18, F - 3.1 + k * 0.55);
    bag.add('door:#2a2420', wbox(2.0, 3.0, 0.12), X, 1.6, F - 0.05);
    for (const f of [0, 1]) for (let k = -4; k <= 4; k++) { if (Math.abs(k) < 2) continue; const wx = X + k * 2.35, wy = 1.9 + f * 3.4;
      bag.add('trim', wbox(1.4, 2.0, 0.1), wx, wy, F - 0.05); bag.add('glass', wbox(1.16, 1.76, 0.06), wx, wy, F - 0.09); bag.add('trim', wbox(0.06, 1.76, 0.1), wx, wy, F - 0.11);
      bag.add('stoneTrim', wbox(1.7, 0.22, 0.2), wx, wy + 1.12, F - 0.1); }
    labels.push({tex: signTex('MAPLE HOLLOW TOWN HALL', '#efe6d0', '#3a1f16'), w: 8, h: 0.7, p: [X, 5.0, F - 2.62], ry: Math.PI});
    const T = H.tower, tz = F + 2 + T / 2, TH = H.towerH;
    bag.add('brick:#8a3b2a', wbox(T, TH - 6, T), X, (TH - 6) / 2, tz); bag.add('stoneTrim', wbox(T + 0.4, 0.4, T + 0.4), X, TH - 6, tz);
    bag.add('trim', wbox(T - 0.2, 3.6, T - 0.2), X, TH - 4.2, tz);                                 // white clock stage
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; bag.add('trim', wbox(0.4, 3.6, 0.4), X + Math.sin(a + Math.PI / 4) * (T / 2 - 0.1) * 1.41, TH - 4.2, tz + Math.cos(a + Math.PI / 4) * (T / 2 - 0.1) * 1.41); }
    bag.add('stoneTrim', wbox(T + 0.2, 0.3, T + 0.2), X, TH - 2.3, tz);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; bag.add('column', new THREE.CylinderGeometry(0.15, 0.15, 2.0, 10), X + Math.sin(a + Math.PI / 4) * 1.35, TH - 1.2, tz + Math.cos(a + Math.PI / 4) * 1.35); }
    bag.add('trim', wbox(T - 0.6, 0.25, T - 0.6), X, TH - 0.1, tz); bag.add('roof:#2f3a4a', new THREE.ConeGeometry(2.4, 5.0, 4), X, TH + 2.5, tz, Math.PI / 4);
    bag.add('brass', new THREE.SphereGeometry(0.22, 12, 8), X, TH + 5.1, tz); bag.add('brass', new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6), X, TH + 5.7, tz);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; labels.push({tex: clockTex(), w: 2.7, h: 2.7, p: [X + Math.sin(a) * (T / 2 - 0.05), TH - 4.2, tz - Math.cos(a) * (T / 2 - 0.05)], ry: Math.PI - a}); } }
  // ---- HOMES behind main street (front z 34, facing -z): clapboard, gable roofs, porches, picket fences
  for (const H of autHomes()) {
    const F = H.z, X = H.x, Y = H.y, hF = 2.9, h = H.floors * hF, wall = 'siding:' + H.wall, hill = H.row === 2;
    const pl = hill ? Math.max(0.4, Y - hillY(X, F - 2.4 - 68) + 0.5) : 0.4;   // stone plinth down to the (lower) ground in front on the slope
    bag.add(wall, wbox(H.w, h, H.d), X, Y + h / 2 + 0.3, F + H.d / 2); bag.add('stone', wbox(H.w + 0.12, pl, H.d + 0.12), X, Y + 0.4 - pl / 2, F + H.d / 2);
    bag.add('roof:' + H.roof, gableRoof(H.w, H.d, 2.6, 0.45), X, Y + h + 0.3, F + H.d / 2);
    if (!hill) bag.add('stone', wbox(0.9, 2.2, 0.9), X + H.w * 0.3, Y + h + 2.0, F + H.d * 0.65);   // chimney (z inside the roof, clear of the ridge faces)
    for (const sx of [-1, 1]) bag.add('trim', wbox(0.2, h, 0.2), X + sx * H.w / 2, Y + h / 2 + 0.3, F - 0.02);
    for (let f = 0; f < H.floors; f++) for (const wx of [-H.w * 0.28, H.w * 0.28]) { const wy = Y + 1.75 + f * hF;
      bag.add('trim', wbox(1.3, 1.6, 0.1), X + wx, wy, F - 0.04); bag.add('glass', wbox(1.06, 1.36, 0.06), X + wx, wy, F - 0.08); bag.add('trim', wbox(0.06, 1.36, 0.1), X + wx, wy, F - 0.1);
      for (const sx of [-1, 1]) bag.add('shutter:' + H.door, wbox(0.36, 1.42, 0.08), X + wx + sx * 0.88, wy, F - 0.05); }
    bag.add('trim', wbox(1.3, 2.5, 0.12), X, Y + 1.55, F - 0.05); bag.add('door:' + H.door, wbox(0.95, 2.1, 0.1), X, Y + 1.4, F - 0.1);
    if (H.porch) { const ph = hill ? pl : 0.3; bag.add(hill ? 'stone' : 'wood', wbox(H.w * 0.7, ph, 2.0), X, Y + 0.3 - ph / 2, F - 1.0); bag.add('trim', wbox(H.w * 0.72, 0.16, 2.2), X, Y + 2.95, F - 1.05);
      for (const sx of [-0.33, -0.12, 0.12, 0.33]) bag.add('column', new THREE.CylinderGeometry(0.1, 0.1, 2.65, 10), X + sx * H.w, Y + 1.6, F - 1.9); }
    if (hill) continue;
    for (let x = X - H.w / 2 - 1.2; x <= X + H.w / 2 + 1.2; x += 0.32) { if (Math.abs(x - X) < 0.8) continue; bag.add('fence', wbox(0.1, 0.85, 0.05), x, 0.43, F - 4.6); }
    bag.add('fence', wbox(H.w + 2.4, 0.08, 0.04), X, 0.62, F - 4.57); bag.add('fence', wbox(H.w + 2.4, 0.08, 0.04), X, 0.3, F - 4.57);
    bag.add('pavers', wbox(1.2, 0.06, 4.6), X, 0.08, F - 2.3);
    if (H.idx % 2) bag.add('pumpkin', new THREE.SphereGeometry(0.28, 12, 8), X + 0.9, H.porch ? 0.5 : 0.28, F - 0.5); }
  // a lane in front of row 1 (gravel, z 48.4..50.6)
  bag.add('gravel', wbox(200, 0.12, 2.2), 0, 0.04, 49.5);   // top 0.10, 5 cm over the lawn
  // ---- maples + a few pines in town
  for (const m of MAPLES) maple(bag, m.p[0], 0, m.p[2], m.s, m.c, r);
  // ---- wooded hills behind town (autumn), far shore across the lake
  { const g = new THREE.PlaneGeometry(460, 150, 64, 22); g.rotateX(-Math.PI / 2); g.translate(0, 0, 75); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, hillY(p.getX(i), p.getZ(i))); g.computeVertexNormals(); bag.add('hill', g, 0, -0.05, 68); }
  const hillHomes = autHomes().filter((H) => H.row === 2);
  for (let k = 0; k < 300; k++) { const x = -220 + r() * 440, zl = 8 + r() * 120, y = hillY(x, zl) - 0.2, s = 1.3 + r() * 1.3;
    if (hillHomes.some((H) => Math.abs(x - H.x) < H.w / 2 + 2.2 + s && 68 + zl > H.z - 4 - s && 68 + zl < H.z + H.d + 1.5)) continue;
    if (r() > 0.82) pine(bag, x, y, 68 + zl, s * 1.2); else { bag.add('bark', new THREE.CylinderGeometry(0.18 * s, 0.26 * s, 2.4 * s, 6), x, y + 1.2 * s, 68 + zl);
      bag.add('maple' + Math.floor(r() * MAPLE.length), new THREE.IcosahedronGeometry(1.7 * s, 1), x, y + 3.3 * s, 68 + zl); } }
  // church steeple on the hill (white)
  { const cx = -48, cz = 96, cy = hillY(cx, cz - 68); bag.add('siding:#f4f1ea', wbox(7, 5, 11), cx, cy + 2.5, cz); bag.add('roof:#3a3d44', gableRoof(7, 11, 3, 0.3), cx, cy + 5, cz);
    bag.add('siding:#f4f1ea', wbox(2.6, 9, 2.6), cx, cy + 4.5, cz - 6); bag.add('roof:#3a3d44', new THREE.ConeGeometry(1.9, 6, 4), cx, cy + 12, cz - 6, Math.PI / 4); }
  // far shore + mountains across the lake (z -160 ..)
  { const g = new THREE.PlaneGeometry(700, 120, 70, 16); g.rotateX(-Math.PI / 2); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = (60 - z) / 120; p.setY(i, Math.max(0, d * 34 + Math.sin(x * 0.02) * 9 * d + Math.sin(x * 0.07 + 2) * 3 * d) - 1); }
    g.computeVertexNormals(); bag.add('hillFar', g, 0, 0, -230);
    for (let k = 0; k < 260; k++) { const x = -330 + r() * 660, z = -175 - r() * 100, d = (60 - (z + 230)) / 120, y = Math.max(0, d * 34 + Math.sin(x * 0.02) * 9 * d + Math.sin(x * 0.07 + 2) * 3 * d) - 1.3, s = 2.4 + r() * 2;
      bag.add(r() > 0.8 ? 'leafDark' : 'maple' + Math.floor(r() * MAPLE.length), new THREE.IcosahedronGeometry(1.8 * s, 0), x, y + 1.6 * s, z); }
    for (let k = 0; k < 14; k++) { const x = -200 + k * 29 + (r() - 0.5) * 10, z = -181 - r() * 4, d = (60 - (z + 230)) / 120, y = Math.max(0, d * 34 + Math.sin(x * 0.02) * 9 * d + Math.sin(x * 0.07 + 2) * 3 * d) - 1, w = 5 + r() * 2;
      if (Math.abs(x - 36) < 12) continue; const c = HOME_WALLS[k % HOME_WALLS.length];
      bag.add('siding:' + c, wbox(w, 3.4, 5), x, y + 1.4, z, 0); bag.add('roof:' + HOME_ROOFS[k % HOME_ROOFS.length], gableRoof(w, 5, 2.2, 0.35), x, y + 3.1, z);
      bag.add('glass', wbox(0.9, 0.9, 0.1), x - w * 0.25, y + 1.9, z + 2.53); bag.add('glass', wbox(0.9, 0.9, 0.1), x + w * 0.25, y + 1.9, z + 2.53); bag.add('deck', wbox(1.4, 0.15, 6), x, -0.2, z + 5.5); }
    for (const [x, z, rr, hh] of [[-160, -330, 120, 90], [40, -360, 150, 120], [220, -320, 110, 80]]) bag.add('mountain', new THREE.ConeGeometry(rr, hh, 10), x, hh / 2 - 6, z); }
  // ---- lamps (black iron, lantern head; heads glow via 'lamp')
  for (const [x, y, z] of AUT_LAMPS) { bag.add('iron', new THREE.CylinderGeometry(0.24, 0.3, 0.45, 12), x, 0.23, z); bag.add('iron', new THREE.CylinderGeometry(0.06, 0.09, y - 0.4, 10), x, (y - 0.4) / 2 + 0.2, z);
    bag.add('iron', new THREE.ConeGeometry(0.3, 0.32, 6), x, y + 0.33, z); bag.add('lamp', wbox(0.32, 0.44, 0.32, 0.02), x, y, z); bag.add('iron', wbox(0.38, 0.06, 0.38), x, y - 0.25, z); }
  return {bag, labels};
}

// ------------------------------------------------------------------ materials
function autMats(night: boolean) {
  const base = materials(night), M: Record<string, THREE.Material> = {};
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.8, metalness: 0, ...o});
  const X: Record<string, () => THREE.Material> = {
    gravel: () => std({color: '#b8a888', roughness: 1}), pavers: () => base('brick:#9a6a52'), quay: () => base('stone'), stoneTrim: () => std({color: '#e6dcc8', roughness: 0.7}),
    iron: () => std({color: '#1c1f22', roughness: 0.45, metalness: 0.6}), wood: () => std({color: '#7a5236', roughness: 0.85}), deck: () => std({color: '#6e5440', roughness: 0.9}),
    plank: () => std({color: '#54402e', roughness: 0.9}), piling: () => std({color: '#3e3226', roughness: 0.95}),
    boards: () => std({color: '#8a8478', roughness: 0.95}), boardsDark: () => std({color: '#141210', roughness: 1}), trimDark: () => std({color: '#4a443c', roughness: 0.9}),
    column: () => std({color: '#f4f1ea', roughness: 0.5}), pool: () => std({color: '#2a4a5a', roughness: 0.08, metalness: 0.5}),
    hedge: () => base('leafDark'), pumpkin: () => std({color: '#e07a1a', roughness: 0.6}),
    hill: () => std({color: '#6a6a3a', roughness: 1, flatShading: true}), hillFar: () => std({color: '#5a4a3a', roughness: 1, flatShading: true}),
    mountain: () => std({color: '#6a6e80', roughness: 1, flatShading: true}),
  };
  MAPLE.forEach((c, i) => { X['maple' + i] = () => { const m = base('leafAutumn').clone() as THREE.MeshStandardMaterial; m.color.set(c).multiplyScalar(1.15); return m; }; });
  return (key: string) => {
    if (M[key]) return M[key];
    const [k, col] = key.split(':');
    if (k === 'paint') return (M[key] = std({color: col, roughness: 0.45}));
    return (M[key] = X[key]?.() ?? base(key));
  };
}

/** the whole static autumn town. glow: lamp heads / windows 0..1; t = seconds (water drift) */
export const AutumnTown: React.FC<{sky?: ASky; glow?: {lamp?: number; win?: number}; t?: number}> = ({sky = 'golden', glow, t = 0}) => {
  const night = sky === 'night';
  const objs = useMemo(() => {
    const {bag, labels} = build(), skyT = skyTex(sky), get = autMats(night), out: THREE.Object3D[] = [], glowMats: THREE.MeshStandardMaterial[] = [];
    for (const [key, list] of bag.parts) { const g = mergeGeometries(list, false); if (!g) continue; g.computeBoundingSphere();
      let mat = get(key);
      if (key === 'lamp' || key === 'glass') { mat = (mat as THREE.MeshStandardMaterial).clone(); const sm = mat as THREE.MeshStandardMaterial;
        if (key === 'lamp') { sm.emissive.set('#ffc979'); sm.emissiveIntensity = night ? 3.0 : sky === 'dusk' ? 1.6 : 0; if (sky === 'golden' || sky === 'day') sm.color.set('#e8e0d0'); }
        if (key === 'glass' && sky === 'dusk') { sm.emissive.set('#ffb860'); sm.emissiveIntensity = 0.35; }
        sm.userData.ei0 = sm.emissiveIntensity; sm.userData.glowKey = key; glowMats.push(sm); }
      const m = new THREE.Mesh(g, mat); m.castShadow = !['asphalt', 'gravel', 'pavers', 'grass', 'paintY', 'hill', 'hillFar', 'mountain', 'plank'].includes(key); m.receiveShadow = true; out.push(m); }
    for (const L of labels) { const geo = L.geo ?? new THREE.PlaneGeometry(L.w, L.h); const tex = L.tex; if (L.rep) { tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(L.rep / 8, 1); }
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: tex, roughness: 0.75, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: night ? 0.05 : 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}));
      m.position.set(...L.p); m.rotation.set(L.rx ?? 0, L.ry, 0, 'YXZ'); m.castShadow = true; m.receiveShadow = true; out.push(m); }
    // fallen leaves on the path, sidewalk, square + lawns: transparent decal planes, lifted 2 cm + polygonOffset (no flicker)
    const ls = leafSheet(), leafM = new THREE.MeshStandardMaterial({map: ls, transparent: true, alphaTest: 0.35, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, depthWrite: false});
    for (const [w, d, x, y, z, rep] of [[200, 4.4, 0, 0.08, 1.6, [40, 1]], [200, 2.4, 0, 0.14, 11.85, [40, 0.5]], [28, 25, 0, 0.07, 25.5, [6, 5]], [200, 1.6, 0, 0.022, 4.9, [40, 0.3]], [200, 1.6, 0, 0.022, 9.6, [40, 0.3]]] as [number, number, number, number, number, [number, number]][]) {
      const tx = ls.clone(); tx.needsUpdate = true; tx.repeat.set(rep[0], rep[1]); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), leafM.clone()); (m.material as THREE.MeshStandardMaterial).map = tx;
      m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; m.renderOrder = 1; out.push(m); }
    const dome = new THREE.Mesh(new THREE.SphereGeometry(480, 48, 24), new THREE.MeshBasicMaterial({map: skyT, side: THREE.BackSide, fog: false, toneMapped: true}));
    dome.position.set(0, -30, 0); dome.rotation.y = Math.PI * 0.5; out.push(dome);
    const wn = waterNormal(), env = skyT.clone(); env.mapping = THREE.EquirectangularReflectionMapping; env.needsUpdate = true;
    const waterM = new THREE.MeshStandardMaterial({color: night ? '#08121e' : sky === 'dusk' ? '#2a3048' : sky === 'day' ? '#2f5a6f' : '#3a4a5a', roughness: 0.1, metalness: 0.75, normalMap: wn, normalScale: new THREE.Vector2(0.25, 0.25), envMap: env, envMapIntensity: night ? 0.55 : 1.05});
    const water = new THREE.Mesh(new THREE.PlaneGeometry(900, 600), waterM); water.rotation.x = -Math.PI / 2; water.position.set(0, -0.45, -298); water.receiveShadow = true; out.push(water);
    return {out, glowMats, wn};
  }, [sky]);
  for (const m of objs.glowMats) { const k = m.userData.glowKey === 'lamp' ? glow?.lamp : glow?.win; m.emissiveIntensity = m.userData.ei0 * (k ?? 1); }
  objs.wn.offset.set(t * 0.002, t * 0.003);
  return <>{objs.out.map((o, i) => <primitive key={i} object={o} />)}</>;
};

/** falling maple leaves around a centre (deterministic per t): n leaves drifting down + sideways, spinning. Instanced, cheap. */
export const FallingLeaves: React.FC<{c: V3; t: number; n?: number; r?: number; h?: number; wind?: number}> = ({c, t, n = 160, r = 9, h = 7, wind = 0.5}) => {
  const obj = useMemo(() => { const g = new THREE.PlaneGeometry(0.16, 0.16), sh = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, rr = i % 2 ? 0.045 : 0.09; i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    void g; const geo = new THREE.ShapeGeometry(sh); const mats = MAPLE.map((col) => new THREE.MeshStandardMaterial({color: col, roughness: 0.8, side: THREE.DoubleSide}));
    const grp = new THREE.Group(); const rr = R(31), seeds: number[][] = [];
    for (const [i, m] of mats.entries()) { const k = Math.ceil(n / mats.length), im = new THREE.InstancedMesh(geo, m, k); im.castShadow = false; grp.add(im);
      for (let j = 0; j < k; j++) seeds.push([i, j, rr(), rr(), rr(), rr(), rr()]); }
    return {grp, seeds}; }, [n]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);
  for (const [i, j, a, b, d, e, f] of obj.seeds) { const im = obj.grp.children[i] as THREE.InstancedMesh, fall = 0.5 + 0.4 * d, life = h / fall, ph = (t / life + a) % 1;
    const y = h * (1 - ph), sway = Math.sin(t * (1.2 + e) + f * 6) * 0.6;
    P.set(c[0] + (b - 0.5) * 2 * r + wind * ph * 3 + sway, c[1] + y, c[2] + (e - 0.5) * 2 * r + Math.cos(t * (1 + d) + a * 6) * 0.4);
    E.set(t * (2 + d * 3) + a * 6, t * (1.5 + e * 2) + b * 6, t * (1 + f) + d * 6); Q.setFromEuler(E); M.compose(P, Q, S); im.setMatrixAt(j, M); }
  for (const ch of obj.grp.children) (ch as THREE.InstancedMesh).instanceMatrix.needsUpdate = true;
  return <primitive object={obj.grp} />;
};
