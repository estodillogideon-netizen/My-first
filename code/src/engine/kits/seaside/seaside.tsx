// ENGINE kit seaside (2026-12-03, 05_lights_out): a Roblox-style seaside town. Sea at z < -1 (the camera at az 180 looks from the
// water at the town), quay + promenade z -1..4.5 with lantern lamps, harbour road z 4.5..11, sidewalk z 11..13.5, a FRONT ROW of
// pastel houses + shops (fronts at z 13.5, facing the sea) with a town square at x -9..9, three terraces of houses climbing the
// hill behind, a wooden pier at x 30, moored fishing boats, a stone breakwater out to a red-and-white LIGHTHOUSE on a rocky point.
// Static geometry merged per material (suburb Bag + materials). glow = {lamp, win, beacon} 0..1 multipliers set every frame.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Bag, wbox, gableRoof, hipRoof, materials} from '../suburb/suburb';

type V3 = [number, number, number];
type SBox = [number, number, number, number, number, number, string];
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const shade = (hex: string, k: number) => { const c = new THREE.Color(hex); c.offsetHSL(0, 0, k); return '#' + c.getHexString(); };

export type Sky = 'night' | 'dusk' | 'day' | 'dawn';
export const SEA = {quay: -1.0, promo: [-1, 4.5] as [number, number], road: [4.5, 11] as [number, number], walk: [11, 13.5] as [number, number], FR: 13.5,
  square: [-9, 9] as [number, number], pierX: 30, pierEnd: -40, light: [-74, 0, -38] as V3, lightTop: 19.5,
  terraces: [{y: 3.2, z0: 26, front: 28.5}, {y: 6.6, z0: 42, front: 44.5}, {y: 10.0, z0: 58, front: 60.5}]};
/** promenade + road lamps (lantern heads): world positions of every head */
export const SEA_LAMPS: V3[] = (() => { const o: V3[] = [];
  for (let x = -84; x <= 84; x += 12) o.push([x, 3.72, 0.55]);
  for (let x = -78; x <= 84; x += 18) if (Math.abs(x) > 10) o.push([x, 3.72, 11.6]);
  return o; })();

// ------------------------------------------------------------------ layout
export type SeaHouse = {x: number; w: number; d: number; floors: number; base: number; front: number; wall: string; roof: string; door: string; trim: string;
  shop: null | {name: string; awn: [string, string]; sign: string; ink: string}; idx: number; row: number; gable: boolean; dormer: boolean; chimney: boolean; balcony: boolean};
const WALLS = ['#f6c4c0', '#bfe3df', '#f8e3a0', '#c8d8f4', '#f4d2e6', '#cfe8c2', '#ffd5ad', '#e9e4f6', '#a9d4ec', '#f2b8a0', '#d7ecd9', '#fbe9c6'];
const ROOFS = ['#3c5f8a', '#b4473a', '#2f6e6a', '#4a4f5c', '#8a3c52', '#5b4a7a', '#c0703a'];
const DOORS = ['#2f63a8', '#c0392b', '#2e7d52', '#e0a42e', '#6b3fa0', '#1f7a8c', '#d35480'];
export const SHOPS: Record<string, {name: string; awn: [string, string]; sign: string; ink: string}> = {
  candy: {name: 'SWEET TIDE CANDY', awn: ['#ff7eb6', '#ffffff'], sign: '#ffe0ef', ink: '#c2185b'},
  bakery: {name: 'HARBOUR BAKERY', awn: ['#e0a03a', '#fff6e0'], sign: '#fff3d6', ink: '#7a4a1a'},
  fish: {name: 'FISH & CHIPS', awn: ['#2a7fc0', '#ffffff'], sign: '#e6f2fb', ink: '#1a4f80'},
  hardware: {name: 'HARDWARE', awn: ['#3a8a4a', '#ffffff'], sign: '#e6f4e6', ink: '#1f5a2a'},
  books: {name: 'BOOKS', awn: ['#7a3c8a', '#f4e6f8'], sign: '#f4e6f8', ink: '#4a1f5a'},
  cafe: {name: 'LIGHTHOUSE CAFE', awn: ['#c0392b', '#ffffff'], sign: '#fbe9e6', ink: '#8a1f16'},
};
const SHOP_AT: Record<number, string> = {[-15]: 'candy', [15]: 'bakery', [-24]: 'cafe', [25]: 'fish', [34]: 'hardware', [-33]: 'books'};
let _houses: SeaHouse[] | null = null;
export function seaHouses(): SeaHouse[] {
  if (_houses) return _houses;
  const r = R(4242), out: SeaHouse[] = []; let idx = 0; for (let k = 0; k < 12; k++) r();   // warm the LCG up (its first draws from a small seed are ~0)
  const row = (rowI: number, base: number, front: number, x0: number, x1: number, skip: (x: number) => boolean) => {
    for (let x = x0; x < x1;) { const w = 6.2 + Math.floor(r() * 4) * 0.8; const cx = x + w / 2;
      if (skip(cx)) { x += 3; continue; }
      const shopKey = rowI === 0 ? Object.entries(SHOP_AT).find(([k]) => Math.abs(+k - cx) < w / 2)?.[1] : undefined;
      out.push({x: cx, w, d: 7.5, floors: rowI === 0 ? 2 + (r() > 0.55 ? 1 : 0) : 2 + (r() > 0.7 ? 1 : 0), base, front, wall: WALLS[(idx * 5 + rowI * 3) % WALLS.length],
        roof: ROOFS[(idx * 3 + rowI) % ROOFS.length], door: DOORS[(idx * 2 + rowI * 5) % DOORS.length], trim: r() > 0.85 ? '#f6efe0' : '#fbfaf5',
        shop: shopKey ? SHOPS[shopKey] : null, idx: idx++, row: rowI, gable: r() > 0.35, dormer: r() > 0.6, chimney: r() > 0.45, balcony: r() > 0.7});
      x += w + 0.35; }
  };
  row(0, 0, SEA.FR, -88, 48, (x) => x > SEA.square[0] - 3 && x < SEA.square[1] + 3);   // front row (school at x 58..80)
  row(1, SEA.terraces[0].y, SEA.terraces[0].front, -96, 96, () => false);
  row(2, SEA.terraces[1].y, SEA.terraces[1].front, -90, 90, () => false);
  row(3, SEA.terraces[2].y, SEA.terraces[2].front, -84, 84, () => false);
  return (_houses = out);
}
/** front-row house nearest x (story staging: Sam's house, Peterson's porch) */
export const houseAt = (x: number, row = 0) => seaHouses().filter((h) => h.row === row).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
export const SCHOOL = {x: 68, w: 22, d: 11, h: 7.2, front: SEA.FR};

/** windows: world positions of every window centre (front faces), for ducks / lit windows in stories */
export function seaWindows(rows = [0, 1, 2, 3]): {p: V3; h: SeaHouse}[] {
  const o: {p: V3; h: SeaHouse}[] = [];
  for (const H of seaHouses()) { if (!rows.includes(H.row)) continue;
    for (let f = 0; f < H.floors; f++) { if (f === 0 && H.shop) continue;
      for (const wx of winXs(H, f)) o.push({p: [H.x + wx, H.base + 1.65 + f * 2.9, H.front - 0.1], h: H}); } }
  return o;
}
const winXs = (H: SeaHouse, f: number) => f === 0 ? [-H.w * 0.28, H.w * 0.28] : (H.w > 8 ? [-H.w * 0.3, 0, H.w * 0.3] : [-H.w * 0.24, H.w * 0.24]);

export function seasideSolids(): SBox[] {
  const o: SBox[] = [];
  for (const H of seaHouses()) o.push([H.x - H.w / 2, H.x + H.w / 2, H.base, H.base + H.floors * 2.9 + 2.6, H.front, H.front + H.d, 'house ' + H.idx]);
  o.push([SCHOOL.x - SCHOOL.w / 2, SCHOOL.x + SCHOOL.w / 2, 0, SCHOOL.h + 2.5, SCHOOL.front, SCHOOL.front + SCHOOL.d, 'school']);
  for (const t of SEA.terraces) o.push([-100, 100, 0, t.y, t.z0 - 2.5, t.z0 + 14, 'terrace']);
  o.push([SEA.light[0] - 2.4, SEA.light[0] + 2.4, 0, SEA.lightTop + 2, SEA.light[2] - 2.4, SEA.light[2] + 2.4, 'lighthouse']);
  for (const [x, , z] of SEA_LAMPS) o.push([x - 0.15, x + 0.15, 0, 3.9, z - 0.15, z + 0.15, 'lamp']);
  return o;
}

// ------------------------------------------------------------------ textures
function skyTex(kind: Sky) {
  const [c, g] = cv(2048, 1024), r = R(kind.length * 31 + 7);
  const S: Record<Sky, [number, string][]> = {
    night: [[0, '#050a1c'], [0.4, '#0d1a3c'], [0.62, '#1e3058'], [0.75, '#34466e'], [1, '#2a3350']],
    dusk: [[0, '#1d2a5a'], [0.3, '#4a4a8a'], [0.52, '#c4708a'], [0.66, '#f49a62'], [0.74, '#ffd08a'], [1, '#6a5a6a']],
    dawn: [[0, '#5a7ac0'], [0.35, '#9ab0dc'], [0.58, '#f4c0b0'], [0.7, '#ffe0b0'], [0.76, '#fff0d0'], [1, '#c0b8c0']],
    day: [[0, '#4f8fe0'], [0.45, '#8ec0ee'], [0.7, '#d4e8f8'], [0.76, '#eef4f8'], [1, '#c8d6e4']]};
  const grd = g.createLinearGradient(0, 0, 0, 1024); for (const [k, col] of S[kind]) grd.addColorStop(k, col); g.fillStyle = grd; g.fillRect(0, 0, 2048, 1024);
  if (kind === 'night') { for (let i = 0; i < 900; i++) { const y = r() * 680; g.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.7 * (1 - y / 700)})`; const s = r() < 0.08 ? 2.4 : 1.2; g.fillRect(r() * 2048, y, s, s); }
    const mx = 1500, my = 300, gl = g.createRadialGradient(mx, my, 10, mx, my, 200); gl.addColorStop(0, 'rgba(220,232,255,0.5)'); gl.addColorStop(1, 'rgba(220,232,255,0)');
    g.fillStyle = gl; g.fillRect(mx - 210, my - 210, 420, 420); g.fillStyle = '#f2f4ff'; g.beginPath(); g.arc(mx, my, 40, 0, 7); g.fill();
    g.fillStyle = 'rgba(190,200,225,0.5)'; for (const [dx, dy, rr] of [[-12, -9, 9], [14, 10, 7], [6, -16, 5]]) { g.beginPath(); g.arc(mx + dx, my + dy, rr, 0, 7); g.fill(); } }
  else { const sun = kind === 'dusk' ? [1536, 700, '#ffd890'] : kind === 'dawn' ? [512, 720, '#fff2c8'] : [1300, 220, '#ffffff'];
    const gl = g.createRadialGradient(+sun[0], +sun[1], 5, +sun[0], +sun[1], 380); gl.addColorStop(0, sun[2] as string); gl.addColorStop(0.15, (sun[2] as string) + 'aa'); gl.addColorStop(1, 'rgba(255,220,160,0)');
    g.fillStyle = gl; g.fillRect(+sun[0] - 400, +sun[1] - 400, 800, 800);
    const cc = kind === 'dusk' ? ['rgba(255,170,140,', 'rgba(120,90,140,'] : kind === 'dawn' ? ['rgba(255,214,200,', 'rgba(170,170,210,'] : ['rgba(255,255,255,', 'rgba(220,230,245,'];
    for (let k = 0; k < 16; k++) { const x = r() * 2048, y = 260 + r() * 380, w = 90 + r() * 160;
      for (let j = 0; j < 7; j++) { g.fillStyle = cc[j % 2] + (0.35 + r() * 0.35) + ')'; g.beginPath(); g.ellipse(x + (r() - 0.5) * w * 1.6, y + (r() - 0.5) * w * 0.18, w * (0.4 + r() * 0.4), w * (0.08 + r() * 0.08), 0, 0, 7); g.fill(); } } }
  const t = ctex(c); t.wrapS = THREE.RepeatWrapping; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t;
}
function waterNormal() {
  const [c, g] = cv(512, 512), r = R(99); g.fillStyle = 'rgb(128,128,255)'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { const x = r() * 512, y = r() * 512, w = 14 + r() * 40, h = 2 + r() * 4, up = r() > 0.5;
    g.fillStyle = up ? 'rgba(128,170,255,0.35)' : 'rgba(128,86,255,0.35)'; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 60); return t;
}
function signTex(text: string, bg: string, ink: string, w = 1024, h = 192) {
  const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = ink; let fs = 120; g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`; while (g.measureText(text).width > w - 80) { fs -= 4; g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); return ctex(c);
}
function stripeTex(a: string, b: string) { const [c, g] = cv(256, 64); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 32, 0, 32, 64); } const t = ctex(c); return t; }

// ------------------------------------------------------------------ builders
/** boat hull: box with a pointed bow (+x) and a narrower keel */
/** triangle (base w, height h) extruded d, centred on z, base on y 0 */
function triPrism(w: number, h: number, d: number) {
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, {depth: d, bevelEnabled: false}); g.translate(0, 0, -d / 2); return g;
}
function hullGeo(L: number, W: number, H: number) {
  const g = new THREE.BoxGeometry(L, H, W, 12, 2, 4), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const u = (x / L) + 0.5, bow = Math.max(0, (u - 0.62) / 0.38);
    z *= (1 - bow * bow * 0.95) * (y < 0 ? 0.72 : 1); if (y > 0) y += bow * bow * H * 0.35; if (u < 0.04) z *= 0.92; p.setXYZ(i, x, y, z); }
  g.computeVertexNormals(); return g;
}
function build() {
  const bag = new Bag(), r = R(17); for (let k = 0; k < 12; k++) r(); const labels: {tex: THREE.Texture; w: number; h: number; p: V3; ry: number; glow?: boolean}[] = [];
  const boats: {p: V3; ry: number; col: string; cab: string; ph: number}[] = [];
  // ---- ground: promenade, road, sidewalk, the square, terraces, hills
  bag.add('pave', wbox(200, 0.12, 5.5), 0, 0.0, 1.75);
  bag.add('asphalt', wbox(200, 0.04, 6.5), 0, -0.02, 7.75);
  for (const z of [4.6, 10.9]) bag.add('curb', wbox(200, 0.16, 0.3, 0.03), 0, 0.06, z);
  bag.add('concrete', wbox(200, 0.12, 2.6), 0, 0.06, 12.2);
  for (let x = -97; x < 100; x += 6) bag.add('paintW', wbox(3, 0.012, 0.15), x, 0.006, 7.75);
  bag.add('pave', wbox(SEA.square[1] - SEA.square[0] + 6, 0.13, 13), 0, 0.025, 17.5);   // the square behind the sidewalk (v2c: top 2 cm above the grass - they were level and flickered)
  // quay wall down to the water + mooring bollards + railing with a gap at the slipway
  bag.add('quay', wbox(200, 2.6, 1.0), 0, -1.25, -1.45);
  for (let x = -94; x <= 94; x += 2.4) { if (Math.abs(x - SEA.pierX) < 2.2) continue; bag.add('rail', new THREE.CylinderGeometry(0.045, 0.05, 1.05, 8), x, 0.55, -0.75); }
  for (const y of [0.55, 1.05]) for (const [a, b] of [[-95, SEA.pierX - 2], [SEA.pierX + 2, 95]] as [number, number][]) bag.add('rail', wbox(b - a, 0.06, 0.06), (a + b) / 2, y, -0.75);
  for (let x = -60; x <= 60; x += 15) { bag.add('bollard', new THREE.CylinderGeometry(0.18, 0.22, 0.5, 12), x + 3, 0.28, -0.25); bag.add('bollard', new THREE.SphereGeometry(0.22, 12, 8), x + 3, 0.55, -0.25); }
  // benches facing the sea, flower planters, a lifebuoy stand, crates + nets near the pier
  for (const x of [-52, -40, -28, -20, 20, 40, 48]) { bag.add('wood', wbox(1.8, 0.08, 0.5), x, 0.48, 0.9); bag.add('wood', wbox(1.8, 0.5, 0.08), x, 0.78, 1.15, 0, -0.15);
    for (const sx of [-0.75, 0.75]) bag.add('iron', wbox(0.08, 0.48, 0.55), x + sx, 0.24, 0.95); }
  for (const x of [-46, -34, 34, 54]) { bag.add('planter', wbox(1.2, 0.5, 0.7), x, 0.25, 2.8); for (let k = 0; k < 7; k++) bag.add(['flowerR', 'flowerY', 'flowerP'][k % 3], new THREE.IcosahedronGeometry(0.15, 0), x - 0.45 + k * 0.15, 0.6, 2.8 + (k % 2 - 0.5) * 0.25); }
  for (const x of [-10, 10]) { bag.add('iron', wbox(0.1, 1.4, 0.1), x, 0.7, -0.4); bag.add('buoy', new THREE.TorusGeometry(0.32, 0.1, 10, 24), x, 1.2, -0.34); }
  for (let k = 0; k < 7; k++) { const x = SEA.pierX + 3 + (k % 3) * 0.8, z = 0.6 + Math.floor(k / 3) * 0.8; bag.add('crate', wbox(0.7, 0.55, 0.7, 0.03), x, 0.33 + (k > 5 ? 0.55 : 0), z, r() * 0.3); }
  bag.add('net', new THREE.SphereGeometry(0.6, 10, 6), SEA.pierX - 3.4, 0.25, 0.8);
  // ---- the pier: deck on pilings, lamp at the end
  { const X = SEA.pierX, L = -SEA.pierEnd; bag.add('deck', wbox(3.2, 0.2, L), X, 0.15, -L / 2);
    for (let z = -2; z > -L; z -= 3.2) for (const sx of [-1.45, 1.45]) bag.add('piling', new THREE.CylinderGeometry(0.16, 0.18, 3.6, 10), X + sx, -1.4, z);
    for (let z = -1.5; z > -L; z -= 2.4) for (const sx of [-1.5, 1.5]) bag.add('wood', wbox(0.1, 0.95, 0.1), X + sx, 0.72, z);
    for (const sx of [-1.5, 1.5]) bag.add('wood', wbox(0.1, 0.08, L), X + sx, 1.18, -L / 2);
    for (let z = -0.5; z > -L; z -= 0.45) bag.add('plank', wbox(3.1, 0.02, 0.06), X, 0.26, z); }
  // ---- boats moored along the quay + by the pier
  const BC = ['#d0453a', '#2a6fb0', '#f2c230', '#2e8a5a', '#f4f1ea', '#e07a2a'];
  for (const [x, z, ry] of [[-46, -4.2, 0.05], [-36, -4.6, -0.04], [-25, -4.0, 0.02], [-14, -4.4, -0.06], [-4, -4.1, 0.03], [12, -4.3, -0.02], [22, -4.5, 0.04], [36, -8, Math.PI / 2], [36, -18, Math.PI / 2 + 0.05], [24, -14, -Math.PI / 2]] as [number, number, number][])
    boats.push({p: [x, 0, z], ry, col: BC[Math.floor(r() * BC.length)], cab: r() > 0.5 ? '#f4f1ea' : '#e6dccb', ph: r() * 6});
  // ---- breakwater + rocky point + LIGHTHOUSE
  { const [lx, , lz] = SEA.light; const a = [-58, -1.5], b = [lx + 3, lz + 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[0] - a[0], b[1] - a[1]);
    bag.add('quay', wbox(4.2, 2.4, L), (a[0] + b[0]) / 2, -0.9, (a[1] + b[1]) / 2, ang);
    bag.add('pave', wbox(3.4, 0.12, L), (a[0] + b[0]) / 2, 0.36, (a[1] + b[1]) / 2, ang);
    for (let k = 0; k < 46; k++) { const t = r(), side = r() > 0.5 ? 1 : -1, x = a[0] + (b[0] - a[0]) * t + Math.cos(ang) * side * (2.4 + r()), z = a[1] + (b[1] - a[1]) * t - Math.sin(ang) * side * (2.4 + r());
      bag.add('rock', new THREE.DodecahedronGeometry(0.7 + r() * 0.8, 0), x, -0.3 + r() * 0.4, z, r() * 3, r() * 3); }
    for (let k = 0; k < 40; k++) { const a2 = r() * Math.PI * 2, d = 3 + r() * 6; bag.add('rock', new THREE.DodecahedronGeometry(1.0 + r() * 1.6, 0), lx + Math.cos(a2) * d, -0.4 + r() * 1.4, lz + Math.sin(a2) * d, r() * 3, r() * 3); }
    bag.add('rock', new THREE.CylinderGeometry(4.5, 6.2, 2.6, 14), lx, 0.1, lz);
    bag.add('quay', new THREE.CylinderGeometry(3.2, 3.4, 0.6, 24), lx, 1.5, lz);
    const H0 = 1.8, HT = 14.5, segs = 6;   // tower: tapering, 6 bands red / white
    for (let i = 0; i < segs; i++) { const y0 = H0 + i * HT / segs, r0 = 2.2 - 0.6 * i / segs, r1 = 2.2 - 0.6 * (i + 1) / segs;
      bag.add(i % 2 ? 'lhRed' : 'lhWhite', new THREE.CylinderGeometry(r1, r0, HT / segs, 28, 1), lx, y0 + HT / segs / 2, lz); }
    const yt = H0 + HT; bag.add('lhDark', new THREE.CylinderGeometry(2.3, 1.7, 0.4, 28), lx, yt + 0.2, lz);   // gallery deck
    for (let k = 0; k < 24; k++) { const a2 = k / 24 * Math.PI * 2; bag.add('iron', new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), lx + Math.cos(a2) * 2.15, yt + 0.85, lz + Math.sin(a2) * 2.15); }
    bag.add('iron', new THREE.TorusGeometry(2.15, 0.04, 6, 40), lx, yt + 1.3, lz, 0, Math.PI / 2);
    for (let k = 0; k < 8; k++) { const a2 = k / 8 * Math.PI * 2; bag.add('lhDark', wbox(0.1, 1.6, 0.1), lx + Math.cos(a2) * 1.25, yt + 1.2, lz + Math.sin(a2) * 1.25); }
    bag.add('beacon', new THREE.CylinderGeometry(1.15, 1.15, 1.5, 24, 1, true), lx, yt + 1.2, lz);   // lantern-room glass
    bag.add('lhRed', new THREE.ConeGeometry(1.6, 1.3, 24), lx, yt + 2.65, lz); bag.add('lhDark', new THREE.SphereGeometry(0.22, 12, 8), lx, yt + 3.35, lz);
    for (const y of [5, 9.5, 13]) { const a2 = 0.9; bag.add('lhDark', wbox(0.55, 0.85, 0.12), lx + Math.sin(a2) * (2.25 - 0.6 * (y - H0) / HT), y, lz + Math.cos(a2) * (2.25 - 0.6 * (y - H0) / HT), a2); }
    bag.add('lhWhite', wbox(3.2, 2.6, 3.2), lx + 3.4, 1.8 + 1.3, lz + 1.2); bag.add('roof:#b4473a', gableRoof(3.2, 3.2, 1.3, 0.25), lx + 3.4, 1.8 + 2.6, lz + 1.2); }
  // ---- front row + terraces
  const mk = (H: SeaHouse) => {
    const hF = 2.9, h = H.floors * hF, s = -1, F = H.front, X = H.x, B = H.base, ry = Math.PI;   // facing -z
    const L = (lx: number, ly: number, lz: number): [number, number, number] => [X - lx, B + ly, F - lz];   // local (front at lz 0, +lz toward the street) -> world
    const add = (key: string, g: THREE.BufferGeometry, lx: number, ly: number, lz: number, rx = 0, rz = 0) => { const [x, y, z] = L(lx, ly, lz); bag.add(key, g, x, y, z, ry, rx, rz); };
    const wall = 'siding:' + H.wall;
    add(wall, wbox(H.w, h, H.d), 0, h / 2 + 0.05, -H.d / 2);
    add('stone', wbox(H.w + 0.12, 0.45, H.d + 0.12), 0, 0.22, -H.d / 2);
    for (const sx of [-1, 1]) add('trim', wbox(0.22, h, 0.22), sx * H.w / 2, h / 2 + 0.05, -0.02);
    add('trim', wbox(H.w + 0.3, 0.22, H.d + 0.3), 0, h + 0.05, -H.d / 2);
    for (let f = 1; f < H.floors; f++) add('trim', wbox(H.w + 0.04, 0.12, 0.1), 0, f * hF + 0.05, 0.03);
    if (H.gable) { const [gx, gy, gz] = L(0, h + 0.15, -H.d / 2); bag.add('roof:' + H.roof, gableRoof(H.d, H.w, 2.9, 0.4), gx, gy, gz, Math.PI / 2);   // ridge front-to-back -> gable end faces the sea
      add(wall, triPrism(H.w, 2.9 * (1 - 0.4 / (H.w / 2 + 0.4)), 0.08), 0, h + 0.15, 0.03); }   // 2026-12-03: removed the peak 'trim' triangle — it floated above the roof as a white board
    else add('roof:' + H.roof, hipRoof(H.w, H.d, 2.2, 0.5), 0, h + 0.15, -H.d / 2);
    if (H.gable) { add('trim', wbox(0.12, 0.12, 0.1), 0, h + 2.95, 0.42); add('trim', wbox(0.9, 0.9, 0.06), 0, h + 1.1, 0.09); add('glass', wbox(0.7, 0.7, 0.06), 0, h + 1.1, 0.12); }   // v2c: frame 5 cm proud of the gable wall (front 0.07), glass 3 cm proud of the frame - no flicker at 60 m+   // attic round-ish window
    if (H.chimney) { add('brick:#9a4a3a', wbox(0.7, 2.6, 0.7), H.w * 0.3, h + 1.5, -H.d * 0.7); add('stone', wbox(0.85, 0.14, 0.85), H.w * 0.3, h + 2.85, -H.d * 0.7); }
    const win = (wx: number, wy: number, ww = 1.15, wh = 1.45, box = false) => {
      add('trim', wbox(ww + 0.26, wh + 0.26, 0.1), wx, wy, 0.05); add('glass', wbox(ww, wh, 0.06), wx, wy, 0.08);
      add('trim', wbox(0.07, wh, 0.1), wx, wy, 0.1); add('trim', wbox(ww, 0.07, 0.1), wx, wy + wh * 0.12, 0.1);
      add('trim', wbox(ww + 0.45, 0.12, 0.26), wx, wy - wh / 2 - 0.15, 0.16);
      add('shutter:' + H.door, wbox(0.38, wh + 0.08, 0.08), wx - (ww / 2 + 0.33), wy, 0.06); add('shutter:' + H.door, wbox(0.38, wh + 0.08, 0.08), wx + (ww / 2 + 0.33), wy, 0.06);
      if (box) { add('planter', wbox(ww + 0.3, 0.24, 0.3), wx, wy - wh / 2 - 0.35, 0.22); for (let k = 0; k < 6; k++) add(['flowerR', 'flowerY', 'flowerP'][(k + H.idx) % 3], new THREE.IcosahedronGeometry(0.1, 0), wx - ww / 2 + k * ww / 5, wy - wh / 2 - 0.18, 0.24); } };
    for (let f = 0; f < H.floors; f++) { if (f === 0 && H.shop) continue; for (const wx of winXs(H, f)) win(wx, 1.65 + f * hF, f === 0 ? 1.2 : 1.05, f === 0 ? 1.5 : 1.35, (H.idx + f) % 3 === 0); }
    if (!H.shop) {   // door with a transom, porch hood, steps, lamp, number
      const dx = H.w > 8 ? 0 : (H.idx % 2 ? -1 : 1) * 0; const doorX = H.floors && winXs(H, 0).length === 2 ? 0 : dx;
      add('trim', wbox(1.4, 2.6, 0.12), doorX, 1.32, 0.04); add('door:' + H.door, wbox(1.05, 2.15, 0.1), doorX, 1.18, 0.08); add('glass', wbox(1.05, 0.3, 0.06), doorX, 2.45, 0.08);
      add('brass', new THREE.SphereGeometry(0.06, 10, 8), doorX + 0.36, 1.15, 0.16);
      add('trim', wbox(1.9, 0.14, 0.9), doorX, 2.9, 0.45); for (const sx of [-0.8, 0.8]) add('trim', wbox(0.1, 0.5, 0.1), doorX + sx, 2.62, 0.82);
      add('stone', wbox(1.8, 0.16, 0.8), doorX, 0.08, 0.45); add('stone', wbox(1.6, 0.16, 0.5), doorX, 0.24, 0.3);
      add('lamp', wbox(0.16, 0.26, 0.14, 0.03), doorX + 0.92, 2.05, 0.14); add('num', wbox(0.4, 0.18, 0.04), doorX - 0.9, 2.1, 0.08);
      for (const px of [-1.1, 1.1]) { add('pot', new THREE.CylinderGeometry(0.17, 0.12, 0.3, 10), doorX + px, 0.15, 0.5); add('leafDark', new THREE.IcosahedronGeometry(0.24, 1), doorX + px, 0.45, 0.5); } }
    else {   // shopfront: big window, recessed door, stall riser, awning, fascia sign
      const sw = H.w - 0.6; add('door:' + H.door, wbox(sw, 0.6, 0.14), 0, 0.3, 0.06);
      add('trim', wbox(sw, 2.0, 0.12), 0, 1.6, 0.03); add('glass', wbox(sw - 1.8, 1.7, 0.06), 0.55, 1.6, 0.07); add('door:' + H.door, wbox(1.0, 2.3, 0.1), -sw / 2 + 0.75, 1.15, 0.06);
      add('glass', wbox(0.6, 1.0, 0.05), -sw / 2 + 0.75, 1.6, 0.1);
      for (let k = 1; k < 4; k++) add('trim', wbox(0.07, 1.7, 0.1), 0.55 - (sw - 1.8) / 2 + k * (sw - 1.8) / 4, 1.6, 0.1);
      add('door:' + H.door, wbox(sw + 0.2, 0.7, 0.16), 0, 2.95, 0.05);
      const [x, y, z] = L(0, 2.95, 0.15); labels.push({tex: signTex(H.shop.name, H.shop.sign, H.shop.ink), w: sw - 0.3, h: 0.55, p: [x, y, z], ry: Math.PI});
      const aw = new THREE.PlaneGeometry(sw + 0.3, 1.3); const [ax, ay, az] = L(0, 2.35, 0.62); labels.push({tex: stripeTex(H.shop.awn[0], H.shop.awn[1]), w: -1, h: 0, p: [ax, ay, az], ry: Math.PI, glow: false});
      (labels[labels.length - 1] as any).geo = aw; (labels[labels.length - 1] as any).rx = -0.95; (labels[labels.length - 1] as any).rep = Math.round((sw + 0.3) / 0.6); }
    if (H.balcony && H.floors > 1) { add('trim', wbox(H.w * 0.6, 0.12, 0.9), 0, hF + 0.06, 0.45); for (let k = 0; k <= 8; k++) add('trim', wbox(0.05, 0.8, 0.05), -H.w * 0.3 + k * H.w * 0.6 / 8, hF + 0.5, 0.86); add('trim', wbox(H.w * 0.6, 0.06, 0.08), 0, hF + 0.9, 0.86); }
    if (H.dormer && H.gable === false) { add(wall, wbox(1.6, 1.1, 1.2), 0, h + 0.7, -H.d * 0.3); add('roof:' + H.roof, gableRoof(1.2, 1.6, 0.6, 0.15), 0, h + 1.25, -H.d * 0.3); add('glass', wbox(0.8, 0.6, 0.06), 0, h + 0.75, -H.d * 0.3 + 0.62); }
  };
  for (const H of seaHouses()) mk(H);
  // terrace retaining walls, steps up, railings, hedges; grass on top; the hill + woods behind
  for (const t of SEA.terraces) { bag.add('quay', wbox(200, t.y, 2.2), 0, t.y / 2, t.z0 - 1.1);
    bag.add('grass', wbox(200, 0.1, 11.1), 0, t.y + 0.0, t.z0 + 7.95); /* v2c: grass starts where the paving ends (they overlapped 2 cm apart -> flicker) */ bag.add('pave', wbox(200, 0.1, 2.4), 0, t.y + 0.02, t.z0 + 1.2);
    for (let x = -96; x <= 96; x += 1.6) bag.add('rail', new THREE.CylinderGeometry(0.035, 0.035, 0.8, 6), x, t.y + 0.45, t.z0 - 0.15);
    bag.add('rail', wbox(200, 0.05, 0.05), 0, t.y + 0.85, t.z0 - 0.15);
    const n = Math.round(t.y / 0.2), rise = t.y / n, run = 0.3;   // stone stairs up to each terrace
    for (const sx of [-44, 46]) for (let k = 0; k < n; k++) bag.add('stone', wbox(2.2, (k + 1) * rise, run), sx, (k + 1) * rise / 2, t.z0 - 2.2 - (n - k - 0.5) * run); }
  bag.add('grass', wbox(200, 0.1, 20), 0, 0.02, 30.5);   // under the front row backs
  const hillY = (x: number, zl: number) => 11 + zl * 0.32 + Math.sin(x * 0.03) * 3 * Math.min(1, zl / 20) + Math.sin(x * 0.11 + 1) * 1.2 * Math.min(1, zl / 20);
  { const g = new THREE.PlaneGeometry(420, 140, 60, 20); g.rotateX(-Math.PI / 2); g.translate(0, 0, 70); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, hillY(p.getX(i), p.getZ(i))); g.computeVertexNormals();
    bag.add('hill', g, 0, 0, 72); }
  for (let k = 0; k < 160; k++) { const x = -200 + r() * 400, z = 76 + r() * 60, y = hillY(x, z - 72) - 0.3;
    const s = 1.2 + r() * 1.2; bag.add('bark', new THREE.CylinderGeometry(0.16 * s, 0.24 * s, 2.6 * s, 6), x, y + 1.3 * s, z); bag.add(r() > 0.5 ? 'leafDark' : 'leaf', new THREE.ConeGeometry(1.4 * s, 4.2 * s, 8), x, y + 3.6 * s, z); }
  for (const t of SEA.terraces) for (let x = -94; x < 96; x += 9 + r() * 6) { const s = 0.9 + r() * 0.4, lf = r() > 0.5 ? 'leaf' : 'leafDark';
    bag.add('bark', new THREE.CylinderGeometry(0.16 * s, 0.24 * s, 2.6 * s, 8), x, t.y + 1.3 * s, t.z0 + 12.5);
    for (const [bx, by, bz, br] of [[0, 3.3, 0, 1.25], [0.75, 2.85, 0.2, 0.9], [-0.7, 2.95, -0.1, 0.95], [0.2, 3.95, 0.1, 0.8]]) bag.add(lf, new THREE.IcosahedronGeometry(br * s, 2), x + bx * s, t.y + by * s, t.z0 + 12.5 + bz * s); }
  // headland beyond the lighthouse + far coast
  for (let k = 0; k < 30; k++) bag.add('rock', new THREE.DodecahedronGeometry(3 + r() * 5, 0), -120 - r() * 60, -2 + r() * 3, -30 + r() * 60, r() * 3, r() * 3);
  { const g = new THREE.ConeGeometry(60, 26, 9); bag.add('hill', g, -170, 0, 10); bag.add('hill', new THREE.ConeGeometry(70, 30, 9), 190, 0, -10); }
  // ---- school (2 storeys, brick, white columns, sign, clock-less gable, flagpole) at the east end of the front row
  { const S = SCHOOL, F = S.front, X = S.x;
    bag.add('brick:#b0543e', wbox(S.w, S.h, S.d), X, S.h / 2, F + S.d / 2); bag.add('roof:#3c4a5c', hipRoof(S.w, S.d, 2.6, 0.5), X, S.h + 0.1, F + S.d / 2);
    bag.add('trim', wbox(S.w + 0.3, 0.3, S.d + 0.3), X, S.h, F + S.d / 2);
    bag.add('trim', wbox(8, 0.5, 2.2), X, 3.6, F - 1.1); for (const dx of [-3.6, -1.2, 1.2, 3.6]) bag.add('trim', new THREE.CylinderGeometry(0.2, 0.22, 3.4, 14), X + dx, 1.8, F - 1.9);
    for (let k = 0; k < 3; k++) bag.add('stone', wbox(8.4 - k * 0.6, 0.18, 0.6), X, 0.09 + k * 0.18, F - 2.6 + k * 0.5);
    bag.add('door:#2a4a7a', wbox(2.2, 2.6, 0.12), X, 1.3, F - 0.05);
    for (const f of [0, 1]) for (let k = -4; k <= 4; k++) { if (f === 0 && Math.abs(k) < 2) continue; const wx = X + k * 2.3, wy = 1.8 + f * 3.1;
      bag.add('trim', wbox(1.5, 1.9, 0.1), wx, wy, F - 0.05); bag.add('glass', wbox(1.26, 1.66, 0.06), wx, wy, F - 0.08); bag.add('trim', wbox(0.07, 1.66, 0.1), wx, wy, F - 0.1); }
    labels.push({tex: signTex('SEASIDE SCHOOL', '#f4efe0', '#1f3a6a'), w: 6.6, h: 0.9, p: [X, 4.35, F - 2.23], ry: Math.PI});
    bag.add('iron', new THREE.CylinderGeometry(0.07, 0.09, 9, 10), X + S.w / 2 + 2, 4.5, F - 3); }
  // ---- street lamps (iron post + lantern cage; the glowing head is drawn per frame by the story's LampHeads)
  for (const [x, , z] of SEA_LAMPS) { bag.add('iron', new THREE.CylinderGeometry(0.26, 0.32, 0.5, 12), x, 0.25, z); bag.add('iron', new THREE.CylinderGeometry(0.07, 0.1, 3.3, 10), x, 1.9, z);
    bag.add('iron', new THREE.ConeGeometry(0.3, 0.32, 4), x, 4.05, z, Math.PI / 4); bag.add('lamp', wbox(0.34, 0.46, 0.34, 0.02), x, 3.72, z); bag.add('iron', wbox(0.4, 0.06, 0.4), x, 3.47, z); }
  return {bag, labels, boats};
}

// ------------------------------------------------------------------ materials (seaside extras -> suburb materials)
function seaMats(night: boolean, sky: THREE.Texture) {
  const base = materials(night), M: Record<string, THREE.Material> = {};
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.8, metalness: 0, ...o});
  void sky;
  const X: Record<string, () => THREE.Material> = {
    pave: () => base('concrete'), quay: () => base('stone'), rail: () => std({color: '#e8e6e0', roughness: 0.4, metalness: 0.3}), iron: () => std({color: '#1f2a28', roughness: 0.45, metalness: 0.6}),
    bollard: () => std({color: '#2a2e33', roughness: 0.5, metalness: 0.5}), wood: () => std({color: '#8a6040', roughness: 0.85}), deck: () => std({color: '#7a5a3e', roughness: 0.9}),
    plank: () => std({color: '#5e4430', roughness: 0.9}), piling: () => std({color: '#4a3a2c', roughness: 0.95}), crate: () => std({color: '#b08a58', roughness: 0.9}), net: () => std({color: '#3a6a5a', roughness: 1, wireframe: true}),
    buoy: () => std({color: '#e8503a', roughness: 0.5}), rock: () => std({color: '#6e6a66', roughness: 0.95, flatShading: true}),
    lhWhite: () => std({color: '#f4f2ec', roughness: 0.5}), lhRed: () => std({color: '#c0392b', roughness: 0.5}), lhDark: () => std({color: '#22272e', roughness: 0.5, metalness: 0.4}),
    beacon: () => std({color: '#fff6d8', emissive: '#ffe6a0', emissiveIntensity: night ? 2.5 : 0.2, roughness: 0.1, transparent: true, opacity: 0.85}),
    hill: () => std({color: '#4f7a46', roughness: 1, flatShading: true}), curb: () => base('curb'),
  };
  return (key: string) => M[key] ?? (M[key] = X[key]?.() ?? base(key));
}

/** the whole static seaside town. sky = sky dome + water reflection; glow: lamp heads / windows / lighthouse lantern, 0..1; t = seconds (waves, boats) */
export const Seaside: React.FC<{sky?: Sky; glow?: {lamp?: number; win?: number; beacon?: number}; t?: number}> = ({sky = 'night', glow, t = 0}) => {
  const night = sky === 'night';
  const objs = useMemo(() => {
    const {bag, labels, boats} = build(), skyT = skyTex(sky), get = seaMats(night, skyT), out: THREE.Object3D[] = [], glowMats: THREE.MeshStandardMaterial[] = [];
    for (const [key, list] of bag.parts) { const g = mergeGeometries(list, false); if (!g) continue; g.computeBoundingSphere();
      let mat = get(key);
      if (key === 'lamp' || key === 'glass' || key === 'beacon') { mat = (mat as THREE.MeshStandardMaterial).clone(); const sm = mat as THREE.MeshStandardMaterial;
        if (key === 'lamp') { sm.emissive.set('#ffd79a'); sm.emissiveIntensity = night ? 3.2 : 0; if (!night) sm.color.set('#d9dde2'); }
        sm.userData.ei0 = sm.emissiveIntensity; sm.userData.glowKey = key; glowMats.push(sm); }
      const m = new THREE.Mesh(g, mat); m.castShadow = !['asphalt', 'pave', 'concrete', 'grass', 'paintW', 'hill', 'plank'].includes(key); m.receiveShadow = true; out.push(m); }
    for (const L of labels) { const geo = (L as any).geo ?? new THREE.PlaneGeometry(L.w, L.h); const tex = L.tex; if ((L as any).rep) { tex.wrapS = THREE.RepeatWrapping; tex.repeat.set((L as any).rep / 8, 1); }
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: tex, roughness: 0.75, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: night ? 0.04 : 0}));
      m.position.set(...L.p); m.rotation.set((L as any).rx ?? 0, L.ry, 0, 'YXZ'); m.castShadow = true; m.receiveShadow = true; out.push(m); }
    const dome = new THREE.Mesh(new THREE.SphereGeometry(480, 48, 24), new THREE.MeshBasicMaterial({map: skyT, side: THREE.BackSide, fog: false, toneMapped: true}));
    dome.position.set(0, -30, 0); dome.rotation.y = Math.PI * 0.5; out.push(dome);
    const wn = waterNormal(), env = skyT.clone(); env.mapping = THREE.EquirectangularReflectionMapping; env.needsUpdate = true;
    const waterM = new THREE.MeshStandardMaterial({color: night ? '#0b1626' : sky === 'day' ? '#2f6f8f' : '#3a4a6a', roughness: 0.18, metalness: 0.65, normalMap: wn, normalScale: new THREE.Vector2(0.5, 0.5), envMap: env, envMapIntensity: night ? 0.6 : 1.0});
    const water = new THREE.Mesh(new THREE.PlaneGeometry(1200, 800), waterM); water.rotation.x = -Math.PI / 2; water.position.set(0, -0.55, -398); water.receiveShadow = true; out.push(water);
    // boats (own meshes: they bob)
    const boatObjs = boats.map((b) => { const g = new THREE.Group(); const hullM = new THREE.MeshStandardMaterial({color: b.col, roughness: 0.45}), white = new THREE.MeshStandardMaterial({color: b.cab, roughness: 0.6});
      const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
      add(hullGeo(6, 2.2, 1.1), hullM, 0, 0.0, 0); add(hullGeo(6.05, 2.25, 0.18), white, 0, 0.45, 0);
      add(new THREE.BoxGeometry(5.0, 0.08, 1.9), new THREE.MeshStandardMaterial({color: '#8a6a4a', roughness: 0.9}), -0.3, 0.5, 0);
      add(new THREE.BoxGeometry(1.8, 1.3, 1.5), white, -1.0, 1.15, 0); add(new THREE.BoxGeometry(2.0, 0.12, 1.7), hullM, -1.0, 1.85, 0);
      add(new THREE.BoxGeometry(0.05, 0.5, 1.2), new THREE.MeshStandardMaterial({color: '#203040', roughness: 0.1, metalness: 0.3}), -0.08, 1.3, 0);
      add(new THREE.CylinderGeometry(0.06, 0.07, 3.6, 8), new THREE.MeshStandardMaterial({color: '#e8e2d6'}), 0.8, 2.3, 0);
      const pos = b.p; g.position.set(pos[0], -0.25, pos[2]); g.rotation.y = b.ry; g.userData = {ph: b.ph, y0: -0.25, ry: b.ry}; return g; });
    for (const g of boatObjs) out.push(g);
    return {out, glowMats, wn, boatObjs};
  }, [sky]);
  for (const m of objs.glowMats) { const k = m.userData.glowKey === 'lamp' ? glow?.lamp : m.userData.glowKey === 'glass' ? glow?.win : glow?.beacon; m.emissiveIntensity = m.userData.ei0 * (k ?? 1); }
  objs.wn.offset.set(t * 0.004, t * 0.006);
  for (const g of objs.boatObjs) { const ph = g.userData.ph; g.position.y = g.userData.y0 + Math.sin(t * 1.3 + ph) * 0.06; g.rotation.set(Math.sin(t * 1.1 + ph) * 0.035, g.userData.ry, Math.sin(t * 0.9 + ph * 2) * 0.03, 'YXZ'); }
  return <>{objs.out.map((o, i) => <primitive key={i} object={o} />)}</>;
};

/** lighthouse beam: two soft cones from the lantern, turning (a = radians). on 0..1 */
export const LighthouseBeam: React.FC<{a: number; on: number}> = ({a, on}) => {
  // 2026-12-03: the beam fades out along its length (vertex colours, additive: black = nothing), so it reads as light, not a white slab
  const g = useMemo(() => { const grp = new THREE.Group(); const m = new THREE.MeshBasicMaterial({color: '#fff2c8', vertexColors: true, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false});
    const L = 55, geo = new THREE.ConeGeometry(3.2, L, 24, 12, true), pa = geo.attributes.position, col = new Float32Array(pa.count * 3);
    for (let i = 0; i < pa.count; i++) { const u = (L / 2 - pa.getY(i)) / L, k = Math.pow(1 - u, 2.2); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = k; }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    for (const s of [1, -1]) { const c = new THREE.Mesh(geo, m); c.rotation.z = s * Math.PI / 2; c.position.x = s * L / 2; grp.add(c); } grp.userData.m = m; return grp; }, []);
  (g.userData.m as THREE.MeshBasicMaterial).opacity = 0.22 * on; g.visible = on > 0.01;
  return <primitive object={g} position={[SEA.light[0], 1.8 + 14.5 + 1.2, SEA.light[2]]} rotation={[0, a, 0]} />;
};
