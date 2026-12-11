// ENGINE kit snowglobe/globe (2026-12-11, 14_snowglobe): WINTERBROOK - a cozy, realistic snowy town INSIDE A SNOW GLOBE.
// The glass sphere (R 95 m, centre y 25) sits on a wooden base on a kid's desk. Inside: a snow ground disc (drifts banked up against the
// glass), MAIN ST along x and CHURCH ST along z (plowed slush, snow banks, shoveled sidewalks), a round TOWN SQUARE at the centre
// with a big Christmas tree, lamp posts and benches. Two-storey houses (bustown house(): real window openings, warm lit rooms)
// with snow roofs, Christmas lights under the eaves, wreaths, white fences, snowmen. The bakery (it slides), the town hall
// (clock tower), the school, Mrs. Pike's gnome lawn, the frozen pond, snowy pines. Outside the glass: the giant kid's room
// (desk, a warm blurred bedroom backdrop), the kid's giant hands.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Bag, wbox} from '../suburb/suburb';
import {meshesOf} from '../hollow/town';
import {house, busTownMats, winSlots, lotW, type Lot} from '../bustown/town';
import {cv} from '../suburb/matlib';
import type {Label} from '../sky/sky';

export type V3 = [number, number, number];
const PI = Math.PI;
export const R = (s: number) => { s = Math.abs(s) || 1; return () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647); };
const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
const ctex = (c: HTMLCanvasElement, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ------------------------------------------------------------------ layout
export const GLOBE = {c: [0, 25, 0] as V3, R: 95};
/** the ground radius where the snow meets the glass at y = 0 */
export const RIM = Math.sqrt(GLOBE.R ** 2 - GLOBE.c[1] ** 2);
export const ST = {road: 4.5, walk: 6.5, front: 10.5, sq: 12, ring: 18.5, end: 88};
export const POND = {x: 44, z: 44, r: 11};
/** the snow ground height (town area flat; drifts out at the rim follow the glass) */
export function groundY(x: number, z: number) {
  const r = Math.hypot(x, z); if (r < 72 || Math.hypot(x - POND.x, z - POND.z) < POND.r + 3) return 0.06;
  // the glass bottom at this radius (below 0 inside the rim): the snow banks up the inside of the glass near the rim
  const glass = r < GLOBE.R ? GLOBE.c[1] - Math.sqrt(GLOBE.R ** 2 - r * r) : 40, roll = 0.5 * Math.sin(x * 0.21 + z * 0.13) * Math.sin(z * 0.17 - x * 0.07);
  // houses near the rim stand on flattened snow (the drift fades out within 4 m of a house + its yard)
  let near = 1e9; for (const L of snowLots()) { const ax = Math.abs(Math.sin(L.ry)) > 0.5, hw = (ax ? L.d : L.w) / 2 + 2, hd = (ax ? L.w : L.d) / 2 + 2;
    near = Math.min(near, Math.hypot(Math.max(Math.abs(x - L.x) - hw, 0), Math.max(Math.abs(z - L.z) - hd, 0))); }
  const drift = 0.06 + sm((r - 72) / 16) * (1.6 + roll) * sm(near / 4);
  return Math.max(drift, glass + 0.3);
}
/** one street lot: arm = direction of the street from the square (+x, -x, +z, -z), side = which side of it, u = distance along it */
export type SLot = Lot & {id: string; arm: 'px' | 'nx' | 'pz' | 'nz'; u: number; s: 1 | -1; kind: 'house' | 'bakery' | 'hall' | 'school' | 'church'};
const WALLS = ['#9a3a32', '#2f4a6a', '#c9a24a', '#3e6a5a', '#e8dcc4', '#7a4a6a', '#5a7a8a', '#c86a3a', '#f0ece0', '#4a5a7a', '#a8b8a0', '#d8a8a0'];
const DOORS = ['#8a2a24', '#2a4a34', '#1e2a4a', '#6a3a2a', '#3a2a4a', '#2a2a2a'];
/** lot centre + facing for arm/side/u, with frontage w and depth d */
function place(arm: SLot['arm'], s: 1 | -1, u: number, d: number) {
  const off = s * (ST.front + d / 2), sx = arm === 'px' ? 1 : arm === 'nx' ? -1 : 0, sz = arm === 'pz' ? 1 : arm === 'nz' ? -1 : 0;
  if (sx) return {x: sx * u, z: off, ry: s > 0 ? 0 : PI};
  return {x: off, z: sz * u, ry: s > 0 ? PI / 2 : -PI / 2};
}
const SPECIAL: Record<string, {kind: SLot['kind']; w: number; d: number; id: string}> = {
  'px,-1,27': {kind: 'bakery', w: 12, d: 10, id: 'bakery'}, 'nx,1,30': {kind: 'hall', w: 15, d: 12, id: 'hall'},
  'nz,1,32': {kind: 'school', w: 18, d: 11, id: 'school'}, 'pz,1,30': {kind: 'church', w: 11, d: 14, id: 'church'}};
const NAMED: Record<string, string> = {'pz,-1,27': 'pike', 'nx,-1,40': 'lily', 'px,1,40': 'mom2'};
let _lots: SLot[] | null = null;
export function snowLots(): SLot[] {
  if (_lots) return _lots; const o: SLot[] = []; let idx = 0;
  for (const arm of ['px', 'nx', 'pz', 'nz'] as const) for (const s of [1, -1] as const) {
    const us = arm === 'nx' && s === 1 ? [30, 46, 59, 72] : arm === 'nz' && s === 1 ? [32, 49, 62, 74] : arm === 'pz' && s === 1 ? [30, 45, 58, 71] : [27, 40, 53, 66];
    for (const u of us) { const key = `${arm},${s},${u}`, sp = SPECIAL[key], r = R(idx * 131 + 7); for (let q = 0; q < 4; q++) r();
      const w = sp?.w ?? 9.4 + r() * 2.0, d = sp?.d ?? 9 + r() * 1.0, P = place(arm, s, u, d);
      if (Math.hypot(P.x, P.z) + Math.max(w, d) / 2 > 80) continue;
      o.push({idx: idx++, id: sp?.id ?? NAMED[key] ?? `h${idx}`, arm, u, s, kind: sp?.kind ?? 'house', row: 'bn', x: P.x, z: P.z, ry: P.ry, side: s, fz: 0, yard: ST.front - ST.walk, w, d,
        wall: WALLS[Math.floor(r() * WALLS.length)], roof: '#2e3034', door: DOORS[Math.floor(r() * DOORS.length)], trim: 'paint:#f4f0e6', gableFront: r() < 0.5, porch: r() < 0.7,
        lit: [r() < 0.75, r() < 0.7, r() < 0.55, r() < 0.55], curtain: [r() < 0.7, r() < 0.7, r() < 0.6, r() < 0.6]}); }
  }
  // 2026-12-11 (the user: "put many houses"): more rows behind each street, stepped back like a hillside village and offset half a lot
  // so they show between the front houses. A lot is kept only if its footprint (+ porch, + yard, + 1.5 m) is free and inside r 80.
  const box = (L: {x: number; z: number; ry: number; w: number; d: number}, pad: number, front: number) => { const ax = Math.abs(Math.sin(L.ry)) > 0.5;
    const hw = (ax ? L.d : L.w) / 2 + pad, hd = (ax ? L.w : L.d) / 2 + pad, fx = ax ? -Math.sin(L.ry) : 0, fz = ax ? 0 : -Math.cos(L.ry);   // front direction (local -z)
    return [L.x - hw + Math.min(0, fx) * front, L.x + hw + Math.max(0, fx) * front, L.z - hd + Math.min(0, fz) * front, L.z + hd + Math.max(0, fz) * front]; };
  const hit = (a: number[], b: number[]) => a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3];
  const taken = o.map((L) => box(L, 0.6, L.kind === 'house' ? 3.2 : 2.5));
  for (const [front, us, rows] of [[25.5, [27, 39, 51, 63, 75], 2], [39.5, [24, 36, 48, 60, 72], 3], [53.5, [27, 39, 51, 63], 4], [67, [24, 36], 5]] as [number, number[], number][])
    for (const arm of ['px', 'nx'] as const) for (const s of [1, -1] as const) for (const u of us) {   // rows parallel to Main St fill the quadrants
      const r = R(idx * 131 + 7 + rows * 1000); for (let q = 0; q < 4; q++) r();
      const w = 9.0 + r() * 1.4, d = 8.6 + r() * 0.8, P = place(arm, s, u, d), off = s * (front + d / 2), sx = arm === 'px' ? 1 : arm === 'nx' ? -1 : 0, sz = 0;
      const x = sx ? sx * u : off, z = sx ? off : sz * u, L = {x, z, ry: P.ry, w, d}, bx = box(L, 1.0, 3.0);
      if (Math.max(...[[bx[0], bx[2]], [bx[1], bx[2]], [bx[0], bx[3]], [bx[1], bx[3]]].map(([a, b]) => Math.hypot(a, b))) > 85.5) continue;
      if (Math.hypot(Math.max(Math.abs(x - POND.x) - w / 2 - 3, 0), Math.max(Math.abs(z - POND.z) - w / 2 - 3, 0)) < POND.r + 2) continue;
      if (taken.some((t) => hit(t, bx))) continue;
      taken.push(box(L, 0.6, 3.2));
      o.push({idx: idx++, id: `r${rows}_${idx}`, arm, u, s, kind: 'house', row: 'bn', x, z, ry: P.ry, side: s, fz: 0, yard: 3.6, w, d,
        wall: WALLS[Math.floor(r() * WALLS.length)], roof: '#2e3034', door: DOORS[Math.floor(r() * DOORS.length)], trim: 'paint:#f4f0e6', gableFront: r() < 0.5, porch: r() < 0.5,
        lit: [r() < 0.7, r() < 0.65, r() < 0.5, r() < 0.5], curtain: [r() < 0.7, r() < 0.7, r() < 0.6, r() < 0.6]}); }
  return (_lots = o);
}
export const lotById = (id: string) => snowLots().find((L) => L.id === id)!;

// ------------------------------------------------------------------ textures
function noiseTex(n: number, seed: number, lo: number, hi: number, blobs = 2400) {
  const [c, g] = cv(n, n), r = R(seed); g.fillStyle = `rgb(${lo},${lo},${lo})`; g.fillRect(0, 0, n, n);
  for (let i = 0; i < blobs; i++) { const v = lo + r() * (hi - lo); g.fillStyle = `rgba(${v},${v},${v},0.35)`; g.beginPath(); g.arc(r() * n, r() * n, 1 + r() * n / 40, 0, 7); g.fill(); }
  const t = ctex(c, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
/** plowed slush road tile: wet dark asphalt, two packed-snow wheel tracks per lane, snowy edges. along = x (u) */
function slushTex(alongX: boolean) {
  const W = 1024, H = 512, [c, g] = cv(alongX ? W : H, alongX ? H : W), r = R(alongX ? 3 : 4);
  const line = (v: number, w: number, col: string, a: number) => { for (let i = 0; i < 260; i++) { const u = r() * W, vv = v + (r() - 0.5) * w; g.fillStyle = col.replace('A', (a * (0.3 + r() * 0.7)).toFixed(3));
    const x = alongX ? u : vv, y = alongX ? vv : u; g.beginPath(); g.ellipse(x, y, alongX ? 20 + r() * 60 : 2 + r() * w * 0.2, alongX ? 2 + r() * w * 0.2 : 20 + r() * 60, 0, 0, 7); g.fill(); } };
  g.fillStyle = '#4a4e54'; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 3000; i++) { const v = 60 + r() * 40; g.fillStyle = `rgba(${v},${v + 3},${v + 8},0.25)`; g.fillRect(r() * c.width, r() * c.height, 2 + r() * 6, 2 + r() * 6); }
  // H spans 9 m (|z| < 4.5): tracks at +-1.2, +-3.0 m; slush between, snow at the edges, the centre line under a dusting
  const m = (z: number) => (z + 4.5) / 9 * H;
  for (const z of [-3.4, -1.6, 1.6, 3.4]) line(m(z), 28, 'rgba(120,126,134,A)', 0.6);
  for (const z of [-2.5, 2.5, 0]) line(m(z), 40, 'rgba(200,206,214,A)', z === 0 ? 0.5 : 0.35);
  for (const z of [-4.3, 4.3]) line(m(z), 34, 'rgba(236,240,246,A)', 0.9);
  const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function woodTex() { const [c, g] = cv(1024, 1024), r = R(11); g.fillStyle = '#6a3e24'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 900; i++) { const y = r() * 1024, a = 0.05 + r() * 0.12; g.strokeStyle = r() < 0.5 ? `rgba(40,20,10,${a})` : `rgba(150,95,55,${a})`; g.lineWidth = 1 + r() * 4; g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 6); g.stroke(); }
  for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(20,10,4,0.5)'; g.fillRect(0, k * 170 + 166, 1024, 3); }
  const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function textTex(txt: string, bg: string, fg: string, w = 1024, h = 256, font = 'bold 150px Georgia, serif') {
  const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 6); return ctex(c); }
function clockTex() { const [c, g] = cv(512, 512); g.fillStyle = '#f4eedc'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.strokeStyle = '#2a2a2a'; g.lineWidth = 14; g.stroke();
  g.fillStyle = '#2a2a2a'; for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI; g.save(); g.translate(256 + Math.sin(a) * 205, 256 - Math.cos(a) * 205); g.rotate(a); g.fillRect(-6, -22, 12, 44); g.restore(); }
  g.lineCap = 'round'; g.lineWidth = 16; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + 110 * Math.sin(1.2), 256 - 110 * Math.cos(1.2)); g.stroke();
  g.lineWidth = 10; g.beginPath(); g.moveTo(256, 256); g.lineTo(256, 70); g.stroke(); return ctex(c); }
/** the giant kid's bedroom, out of focus: warm wall, a bright snowy window, a shelf, fairy-light bokeh (equirect, on a far sphere) */
function roomTex() {
  const W = 4096, H = 2048, [c, g] = cv(W, H), r = R(17);
  const grd = g.createLinearGradient(0, 0, 0, H); for (const [k, col] of [[0, '#2a2026'], [0.35, '#5a4032'], [0.5, '#7a5a42'], [0.56, '#3a2a22'], [1, '#1a120e']] as [number, string][]) grd.addColorStop(k, col);
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  g.filter = 'blur(40px)';
  // the window (behind the globe from the front camera: u ~ 0.75), cold daylight + falling snow outside
  const wx = W * 0.71, wy = H * 0.2, ww = W * 0.12, wh = H * 0.26; g.fillStyle = '#dfe8f4'; g.fillRect(wx, wy, ww, wh); g.fillStyle = '#b8c8dc'; g.fillRect(wx, wy + wh * 0.8, ww, wh * 0.2);
  g.fillStyle = '#4a3428'; g.fillRect(wx + ww / 2 - 18, wy, 36, wh); g.fillRect(wx, wy + wh / 2 - 18, ww, 36); g.fillRect(wx - 40, wy - 40, ww + 80, 50); g.fillRect(wx - 40, wy + wh, ww + 80, 60);
  // curtains
  g.fillStyle = '#7a2a2a'; g.fillRect(wx - 180, wy - 60, 170, wh + 200); g.fillRect(wx + ww + 10, wy - 60, 170, wh + 200);
  // a shelf with books, a poster, a bed (dark blue) at the left
  g.fillStyle = '#3a2a20'; g.fillRect(W * 0.08, H * 0.36, W * 0.2, 30); const bc = ['#a83a2a', '#2a5a8a', '#e8b040', '#3a7a4a', '#8a4a9a'];
  for (let i = 0; i < 18; i++) { g.fillStyle = bc[i % 5]; g.fillRect(W * 0.08 + i * 46, H * 0.36 - 90 - r() * 30, 38, 100); }
  g.fillStyle = '#c8a050'; g.fillRect(W * 0.38, H * 0.18, W * 0.06, H * 0.15); g.fillStyle = '#2a4a7a'; g.fillRect(W * 0.40, H * 0.2, W * 0.03, H * 0.1);
  g.fillStyle = '#26324a'; g.fillRect(W * 0.0, H * 0.48, W * 0.16, H * 0.14);
  g.filter = 'blur(10px)';
  // fairy lights: a sagging string of warm bokeh discs across the wall
  for (let k = 0; k < 3; k++) for (let i = 0; i < 70; i++) { const u = i / 70, x = u * W, y = H * (0.12 + k * 0.05) + Math.sin(u * PI * 9) * 40 + Math.abs(Math.sin(u * PI * 3)) * 60;
    const rr = 18 + r() * 22, cl = r() < 0.75 ? [255, 200, 120] : [255, 150, 90]; const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, `rgba(${cl[0]},${cl[1]},${cl[2]},0.95)`); gr.addColorStop(0.7, `rgba(${cl[0]},${cl[1]},${cl[2]},0.55)`); gr.addColorStop(1, `rgba(${cl[0]},${cl[1]},${cl[2]},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
  // a desk lamp glow, left
  { const x = W * 0.3, y = H * 0.44, gr = g.createRadialGradient(x, y, 0, x, y, 300); gr.addColorStop(0, 'rgba(255,214,150,0.9)'); gr.addColorStop(1, 'rgba(255,190,120,0)'); g.fillStyle = gr; g.fillRect(x - 300, y - 300, 600, 600); }
  g.filter = 'none';
  const t = ctex(c); return t;
}

// ------------------------------------------------------------------ materials
let _mats: ((k: string) => THREE.Material) | null = null;
export function snowMats() {
  if (_mats) return _mats;
  const base = busTownMats(), M: Record<string, THREE.Material> = {}, std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...o});
  const bump = noiseTex(512, 5, 150, 255), sx = slushTex(true), sz = slushTex(false);
  const roadX = sx.clone(); roadX.repeat.set(1 / 10, 1 / 9); roadX.offset.set(0, 0.5); const roadZ = sz.clone(); roadZ.repeat.set(1 / 9, 1 / 10); roadZ.offset.set(0.5, 0);
  bump.repeat.set(0.25, 0.25);
  const snow = (col = '#f3f6fb', rough = 0.78) => std({color: col, roughness: rough, bumpMap: bump, bumpScale: 0.6});
  const X: Record<string, () => THREE.Material> = {
    snow: () => snow(), snowRoof: () => snow('#eef2f8', 0.8), snowDirty: () => snow('#c8ccd2', 0.9), ice: () => new THREE.MeshPhysicalMaterial({color: '#a8c4d8', roughness: 0.12, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1}),
    slushX: () => std({map: roadX, roughness: 0.45, metalness: 0.05}), slushZ: () => std({map: roadZ, roughness: 0.45, metalness: 0.05}), slushR: () => std({color: '#8a8e96', roughness: 0.55, bumpMap: bump, bumpScale: 0.3}),
    walk: () => std({color: '#a8acb2', roughness: 0.7, bumpMap: bump, bumpScale: 0.3}), cobble: () => std({color: '#9a948c', roughness: 0.8, bumpMap: bump, bumpScale: 0.8}),
    fence: () => std({color: '#f2efe8', roughness: 0.6}), iron: () => std({color: '#1e2622', roughness: 0.45, metalness: 0.6}), brass: () => std({color: '#c8a050', roughness: 0.3, metalness: 0.9}),
    lampGlass: () => std({color: '#fff1c8', emissive: '#ffcf80', emissiveIntensity: 3.4, roughness: 0.3}), shopLit: () => std({color: '#3a2a1c', emissive: '#ffbe70', emissiveIntensity: 1.1, roughness: 0.9}),
    awnR: () => std({color: '#b82a2a', roughness: 0.8}), awnW: () => std({color: '#f2ece0', roughness: 0.8}), rope: () => std({color: '#b89a6a', roughness: 1}), stake: () => std({color: '#5a4030', roughness: 0.9}),
    coal: () => std({color: '#1a1a1c', roughness: 0.6}), carrot: () => std({color: '#e8701a', roughness: 0.7}), wreath: () => std({color: '#1e4a2a', roughness: 0.9}), bow: () => std({color: '#c82a2a', roughness: 0.6}),
    gold: () => std({color: '#e8c050', emissive: '#ffcf60', emissiveIntensity: 1.6, roughness: 0.3, metalness: 0.8}), bench: () => std({color: '#6a4a30', roughness: 0.9}),
    stoneW: () => std({color: '#b8b0a0', roughness: 0.9, bumpMap: bump, bumpScale: 0.5}), steeple: () => std({color: '#f2efe8', roughness: 0.7}),
    roomLit: () => std({color: '#3a2c20', emissive: '#ffb468', emissiveIntensity: 0.9, roughness: 0.95}), curtLit: () => std({color: '#c8a46a', emissive: '#ffb468', emissiveIntensity: 0.5, roughness: 1}),
    gnomeR: () => std({color: '#c82a2a', roughness: 0.5}), gnomeB: () => std({color: '#2a5aa8', roughness: 0.5}), gnomeW: () => std({color: '#f2f0ea', roughness: 0.7}), gnomeS: () => std({color: '#f0c0a0', roughness: 0.6}),
  };
  return (_mats = (key: string) => { if (M[key]) return M[key];
    if (key.startsWith('roof:')) return (M[key] = X.snowRoof());
    if (key === 'lawn') return (M[key] = X.snow());
    if (key === 'path') return (M[key] = X.walk());
    return (M[key] = X[key]?.() ?? base(key)); });
}

// ------------------------------------------------------------------ builders
const mound = (w: number, h: number, d: number, seed: number) => { const g = new THREE.SphereGeometry(0.5, 14, 8, 0, 2 * PI, 0, PI / 2), p = g.attributes.position as THREE.BufferAttribute, r = R(seed);
  const ph = r() * 6; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), k = 1 + 0.12 * Math.sin(x * 9 + ph) * Math.sin(z * 7 + ph); p.setXYZ(i, x * w, y * h * k, z * d); }
  g.computeVertexNormals(); return g; };
/** snow banks along a straight road edge from a to b (2D), broken at gaps (distances along) */
function banks(bag: Bag, ax: number, az: number, bx: number, bz: number, gaps: number[], seed: number) {
  const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, ry = Math.atan2(dx, dz), r = R(seed);
  for (let s = 0; s < L; s += 1.6 + r() * 0.8) { if (gaps.some((q) => Math.abs(q - s) < 1.4)) continue; const len = 1.8 + r() * 1.6;
    bag.add('snow', mound(0.9 + r() * 0.3, 0.45 + r() * 0.35, len, seed + s * 7), ax + dx * s, 0.02, az + dz * s, ry); }
}
function fence(bag: Bag, ax: number, az: number, bx: number, bz: number, gaps: number[]) {
  const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, ry = Math.atan2(dz, dx) * -1;
  for (let s = 0; s <= L; s += 0.22) { if (gaps.some((q) => Math.abs(q - s) < 0.75)) continue; const x = ax + dx * s, z = az + dz * s;
    bag.add('fence', wbox(0.08, 0.85, 0.03), x, 0.45, z, ry); bag.add('snow', wbox(0.1, 0.05, 0.06, 0.02), x, 0.9, z, ry); }
  for (const y of [0.3, 0.7]) { let s0 = 0; for (const q of [...gaps.map((q) => q - 0.75).filter((q) => q > 0 && q < L), L]) { const s1 = q; if (s1 - s0 > 0.2) { const m = (s0 + s1) / 2; bag.add('fence', wbox(s1 - s0, 0.07, 0.03), ax + dx * m, y, az + dz * m, ry); } s0 = q + 1.5; } }
}
export function snowmanGeo(bag: Bag, x: number, z: number, ry: number, s: number, key = 'snow') {
  const put = (k: string, g: THREE.BufferGeometry, lx: number, ly: number, lz: number) => { const c = Math.cos(ry), n = Math.sin(ry); bag.add(k, g, x + lx * c + lz * n, ly, z - lx * n + lz * c, ry); };
  put(key, new THREE.SphereGeometry(0.55 * s, 18, 12), 0, 0.45 * s, 0); put(key, new THREE.SphereGeometry(0.4 * s, 16, 12), 0, 1.15 * s, 0); put(key, new THREE.SphereGeometry(0.28 * s, 14, 10), 0, 1.68 * s, 0);
  put('coal', new THREE.SphereGeometry(0.035 * s, 8, 6), -0.09 * s, 1.75 * s, 0.25 * s); put('coal', new THREE.SphereGeometry(0.035 * s, 8, 6), 0.09 * s, 1.75 * s, 0.25 * s);
  for (let k = 0; k < 3; k++) put('coal', new THREE.SphereGeometry(0.04 * s, 8, 6), 0, (1.05 + k * 0.13) * s, 0.39 * s);
  const nose = new THREE.ConeGeometry(0.04 * s, 0.28 * s, 8); nose.rotateX(PI / 2); put('carrot', nose, 0, 1.66 * s, 0.38 * s);
  put('bow', new THREE.TorusGeometry(0.26 * s, 0.06 * s, 8, 20).rotateX(PI / 2), 0, 1.42 * s, 0);
  put('coal', new THREE.CylinderGeometry(0.2 * s, 0.2 * s, 0.3 * s, 14), 0, 2.02 * s, 0); put('coal', new THREE.CylinderGeometry(0.3 * s, 0.3 * s, 0.03 * s, 16), 0, 1.88 * s, 0);
  for (const sx of [-1, 1]) { const a = new THREE.CylinderGeometry(0.02 * s, 0.025 * s, 0.7 * s, 5); a.rotateZ(sx * 1.0); put('stake', a, sx * 0.62 * s, 1.3 * s, 0); }
}
export function gnomeGeo(bag: Bag, x: number, z: number, ry: number, s = 1) {
  const put = (k: string, g: THREE.BufferGeometry, ly: number, lz = 0) => bag.add(k, g, x + Math.sin(ry) * lz, ly * s, z + Math.cos(ry) * lz, ry);
  put('gnomeB', new THREE.CylinderGeometry(0.1 * s, 0.13 * s, 0.22 * s, 10), 0.11); put('gnomeS', new THREE.SphereGeometry(0.075 * s, 10, 8), 0.28, 0.01);
  put('gnomeW', new THREE.ConeGeometry(0.075 * s, 0.14 * s, 10).rotateX(PI), 0.22, 0.05 * s); put('gnomeR', new THREE.ConeGeometry(0.085 * s, 0.24 * s, 10), 0.43);
}
/** a snowy pine (unit height): tiers of ragged cones, vertex colour dark green with snow on the upper faces */
function pineGeo(seed: number) {
  const parts: THREE.BufferGeometry[] = [], r = R(seed);
  const trunk = new THREE.CylinderGeometry(0.014, 0.03, 0.3, 6); trunk.translate(0, 0.15, 0); parts.push(trunk);
  for (let k = 0; k < 6; k++) { const u = k / 6, rad = 0.3 - 0.22 * u, hh = 0.3 - 0.09 * u, y = 0.12 + u * 0.78, c = new THREE.ConeGeometry(rad, hh, 10, 2, true), p = c.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) if (p.getY(i) < -hh / 2 + 1e-4) { const a = Math.atan2(p.getZ(i), p.getX(i)), rr = 1 + 0.12 * Math.sin(a * 7 + k * 2 + r()); p.setX(i, p.getX(i) * rr); p.setZ(i, p.getZ(i) * rr); p.setY(i, p.getY(i) - 0.03 * (0.5 + 0.5 * Math.sin(a * 5 + k))); }
    c.rotateY(r() * 6); c.translate(0, y + hh / 2, 0); parts.push(c); }
  const g = mergeGeometries(parts.map((q) => { const n = q.index ? q.toNonIndexed() : q; for (const a of Object.keys(n.attributes)) if (!['position', 'normal'].includes(a)) n.deleteAttribute(a); return n; }), false)!;
  g.computeVertexNormals();
  const p = g.attributes.position as THREE.BufferAttribute, nn = g.attributes.normal as THREE.BufferAttribute, col = new Float32Array(p.count * 3);
  const G = new THREE.Color('#1a2e22'), G2 = new THREE.Color('#28402e'), S = new THREE.Color('#eef2f8'), T = new THREE.Color('#3a2a1e');
  for (let i = 0; i < p.count; i++) { const rr = Math.hypot(p.getX(i), p.getZ(i)), y = p.getY(i), up = nn.getY(i);
    let c = rr < 0.032 && y < 0.3 ? T : G.clone().lerp(G2, Math.min(1, rr / 0.3)); if (up > 0.55 && Math.sin(i * 12.9898) * 0.5 + 0.5 < 0.82) c = S; col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
}
export type Pine = {x: number; z: number; h: number; s: number; ry: number};
let _pines: Pine[] | null = null;
export function snowPines(): Pine[] {
  if (_pines) return _pines; const o: Pine[] = [], r = R(77);
  const free = (x: number, z: number, pad: number) => {
    const rr = Math.hypot(x, z); if (rr > 86 || rr < ST.ring + 4) return false;
    if (Math.abs(x) < ST.walk + 1.5 || Math.abs(z) < ST.walk + 1.5) return false;   // streets
    if (Math.hypot(x - POND.x, z - POND.z) < POND.r + 3) return false;
    for (const L of snowLots()) { const dx = x - L.x, dz = z - L.z, c = Math.cos(L.ry), s = Math.sin(L.ry), lx = dx * c - dz * s, lz = dx * s + dz * c;
      if (Math.abs(lx) < L.w / 2 + pad && lz > -L.d / 2 - (ST.front - ST.walk) - 0.5 && lz < L.d / 2 + pad) return false; }
    return true; };
  // 2026-12-11 (more houses): fewer, shorter pines, so the rooftops read from the drone and from outside the glass
  for (let i = 0; i < 2600 && o.length < 190; i++) { const a = r() * 2 * PI, d = Math.sqrt(r()) * 86, x = Math.cos(a) * d, z = Math.sin(a) * d, edge = d > 76;
    if (!edge && r() < 0.7) continue; if (!free(x, z, 1.5)) continue; if (o.some((q) => Math.hypot(q.x - x, q.z - z) < (edge ? 3.4 : 4.2))) continue;
    o.push({x, z, h: (edge ? 6.5 : 5.5) + r() * (edge ? 5.5 : 4.5), s: 0.85 + r() * 0.3, ry: r() * 6}); }
  return (_pines = o);
}
/** a civic building: brick/stone box, rows of lit windows, flat roof with snow + parapet, a sign over the door */
function civic(bag: Bag, labels: Label[], L: SLot, h: number, wall: string, sign: string) {
  const {w, d} = L, hw = w / 2, hd = d / 2, c = Math.cos(L.ry), sn = Math.sin(L.ry);
  const put = (k: string, g: THREE.BufferGeometry, lx: number, ly: number, lz: number, ry = 0) => bag.add(k, g, L.x + lx * c + lz * sn, ly, L.z - lx * sn + lz * c, L.ry + ry);
  put(wall, wbox(w, h, d), 0, h / 2, 0); put('stone', wbox(w + 0.3, 0.6, d + 0.3), 0, 0.3, 0);
  put('stoneW', wbox(w + 0.4, 0.5, d + 0.4), 0, h + 0.25, 0); put('snowRoof', wbox(w + 0.3, 0.35, d + 0.3, 0.12), 0, h + 0.6, 0);
  const floors = Math.floor(h / 3.4), n = Math.max(2, Math.round(w / 2.6));
  for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) { const lx = -hw + (i + 0.5) * w / n; if (f === 0 && Math.abs(lx) < 1.4) continue; const y = 1.1 + f * 3.4 + 0.9;
    put((i * 7 + f * 3) % 5 === 2 ? 'roomDark' : 'shopLit', wbox(1.1, 1.7, 0.06), lx, y, -hd - 0.02); put('trim', wbox(1.35, 0.14, 0.18), lx, y - 0.92, -hd - 0.08);
    put('snow', wbox(1.35, 0.08, 0.2, 0.03), lx, y - 0.82, -hd - 0.1); put('trim', wbox(1.35, 0.12, 0.08), lx, y + 0.9, -hd - 0.05); }
  put('door:#3a2a1e', wbox(1.8, 2.5, 0.08), 0, 1.85, -hd - 0.03); put('trim', wbox(2.3, 0.25, 0.2), 0, 3.25, -hd - 0.08);
  for (let k = 0; k < 3; k++) put('stone', wbox(3.2, 0.2, 0.4), 0, 0.5 - k * 0.17, -hd - 0.2 - k * 0.38);
  labels.push({tex: textTex(sign, '#1e3a2a', '#f0e6c8'), w: Math.min(w * 0.6, 6), h: Math.min(w * 0.6, 6) / 4, p: lotW(L, 0, 3.75, -hd - 0.12), ry: L.ry + PI});
  return put;
}
function hall(bag: Bag, labels: Label[], L: SLot) {
  const put = civic(bag, labels, L, 7.2, 'brick:#8a3a2e', 'TOWN HALL'), hd = L.d / 2;
  for (const sx of [-1, 1]) for (const q of [0.9, 2.3]) put('stoneW', new THREE.CylinderGeometry(0.3, 0.34, 6.6, 14), sx * q, 3.9, -hd - 1.4);
  put('stoneW', wbox(6.4, 0.6, 2.4), 0, 7.4, -hd - 1.2); put('snowRoof', wbox(6.6, 0.3, 2.6, 0.1), 0, 7.85, -hd - 1.2);
  // clock tower
  put('brick:#8a3a2e', wbox(3.6, 5, 3.6), 0, 9.6, 0); put('stoneW', wbox(4.0, 0.4, 4.0), 0, 12.2, 0);
  const sp = new THREE.ConeGeometry(2.9, 4.4, 4); sp.rotateY(PI / 4); put('snowRoof', sp, 0, 14.6, 0); put('brass', new THREE.SphereGeometry(0.22, 10, 8), 0, 16.9, 0);
  labels.push({tex: clockTex(), w: 2.6, h: 2.6, p: lotW(L, 0, 10.2, -1.84), ry: L.ry + PI, geo: new THREE.CircleGeometry(1.3, 40)});
}
function school(bag: Bag, labels: Label[], L: SLot) {
  const put = civic(bag, labels, L, 7.0, 'brick:#a04a32', 'SCHOOL');
  put('fence', wbox(1.8, 1.6, 1.8), 0, 8.6, 0); put('snowRoof', new THREE.ConeGeometry(1.6, 1.4, 4).rotateY(PI / 4), 0, 10.1, 0); put('brass', new THREE.CylinderGeometry(0.35, 0.5, 0.6, 12, 1, true), 0, 8.5, 0);
}
function church(bag: Bag, labels: Label[], L: SLot) {
  const {w, d} = L, c = Math.cos(L.ry), sn = Math.sin(L.ry), hd = d / 2;
  const put = (k: string, g: THREE.BufferGeometry, lx: number, ly: number, lz: number, ry = 0) => bag.add(k, g, L.x + lx * c + lz * sn, ly, L.z - lx * sn + lz * c, L.ry + ry);
  put('steeple', wbox(w, 6, d), 0, 3, 0); put('stone', wbox(w + 0.3, 0.5, d + 0.3), 0, 0.25, 0);
  const roof = new THREE.CylinderGeometry(0.01, w * 0.62, d + 0.6, 4, 1); roof.rotateY(PI / 4); roof.scale(1, 1, 0.62); roof.rotateX(PI / 2);
  put('snowRoof', roof, 0, 6 + w * 0.3, 0);
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) put('shopLit', wbox(0.06, 2.4, 1.0), sx * (w / 2 + 0.01), 3.2, -hd + 2 + k * 3.2);
  put('steeple', wbox(3.4, 9, 3.4), 0, 4.5, -hd + 1.2); put('stoneW', wbox(3.6, 0.3, 3.6), 0, 9.1, -hd + 1.2);
  put('steeple', wbox(2.2, 2.6, 2.2), 0, 10.5, -hd + 1.2); put('snowRoof', new THREE.ConeGeometry(1.75, 6, 4).rotateY(PI / 4), 0, 14.8, -hd + 1.2);
  put('brass', wbox(0.12, 1.2, 0.12), 0, 18.3, -hd + 1.2); put('brass', wbox(0.7, 0.12, 0.12), 0, 18.4, -hd + 1.2);
  put('door:#6a2a20', wbox(1.6, 2.8, 0.08), 0, 1.9, -hd - 0.5); put('shopLit', new THREE.CircleGeometry(0.7, 24), 0, 6.8, -hd - 0.48, PI);
  void labels;
}
/** a house with winter dressing: Christmas lights under the front eave, a wreath, snow ledges on the sills */
export type Bulb = {p: V3; c: string};
function dressHouse(bag: Bag, L: SLot, bulbs: Bulb[]) {
  const sl = winSlots(L.w), hd = L.d / 2, r = R(L.idx * 17 + 3), pal = ['#ff4a3a', '#3aff6a', '#4a8aff', '#ffd040', '#ff8ad0'];
  const put = (k: string, g: THREE.BufferGeometry, lx: number, ly: number, lz: number) => { const p = lotW(L, lx, ly, lz); bag.add(k, g, p[0], p[1], p[2], L.ry); };
  for (const s of sl) put('snow', wbox(s.ww + 0.32, 0.09, 0.24, 0.03), s.lx, s.y0 + 0.02, -hd - 0.08);
  // the back wall: windows too (lit or dark panes, trim, a snowy sill) - the yards and the pond see the backs
  sl.forEach((s, i) => { const ww = s.ww * 0.85, lit = r() < 0.6; put(lit ? 'shopLit' : 'wglassD', wbox(ww, s.y1 - s.y0, 0.04), s.lx, (s.y0 + s.y1) / 2, hd + 0.02);
    put(L.trim, wbox(ww + 0.24, 0.12, 0.12), s.lx, s.y1 + 0.06, hd + 0.04); put(L.trim, wbox(ww + 0.3, 0.08, 0.2), s.lx, s.y0 - 0.04, hd + 0.08); put('snow', wbox(ww + 0.32, 0.09, 0.24, 0.03), s.lx, s.y0 + 0.02, hd + 0.1);
    put(L.trim, wbox(0.06, s.y1 - s.y0, 0.06), s.lx, (s.y0 + s.y1) / 2, hd + 0.04); void i; });
  put('door:' + L.door, wbox(1.0, 2.2, 0.06), L.w * 0.08, 1.6, hd + 0.03); put('stone', wbox(1.6, 0.4, 1.0), L.w * 0.08, 0.2, hd + 0.5);
  put('wreath', new THREE.TorusGeometry(0.3, 0.09, 8, 18), 0, 2.2, -hd - 0.1); put('bow', wbox(0.18, 0.12, 0.06), 0, 1.93, -hd - 0.16);
  const warm = r() < 0.45; for (let x = -L.w / 2; x <= L.w / 2; x += 0.42) bulbs.push({p: lotW(L, x, 6.42 - 0.07 * Math.abs(Math.sin(x * 3.7)), -hd - 0.42), c: warm ? '#ffc870' : pal[Math.floor(r() * 5)]});
  if (L.porch) for (let x = -2.4; x <= 2.4; x += 0.4) bulbs.push({p: lotW(L, x, 3.05, -hd - 2.45), c: warm ? '#ffc870' : pal[Math.floor(r() * 5)]});
}
export function bakeryGeo(): {bag: Bag; labels: Label[]} {
  // local frame: centre on the floor, front (shop windows) at z = -5, faces -z
  const bag = new Bag(), labels: Label[] = [], w = 12, d = 10, h = 5.2, hw = w / 2, hd = d / 2;
  bag.add('brick:#b05a3a', wbox(w, h, d), 0, h / 2, 0); bag.add('stone', wbox(w + 0.3, 0.45, d + 0.3), 0, 0.22, 0);
  bag.add('trim', wbox(w + 0.5, 0.5, d + 0.5), 0, h + 0.25, 0); bag.add('snowRoof', wbox(w + 0.4, 0.4, d + 0.4, 0.15), 0, h + 0.7, 0);
  for (const sx of [-1, 1]) { bag.add('shopLit', wbox(3.6, 2.2, 0.06), sx * 3.3, 1.9, -hd - 0.02); bag.add('trim', wbox(3.9, 0.16, 0.3), sx * 3.3, 0.72, -hd - 0.12); bag.add('snow', wbox(3.9, 0.1, 0.32, 0.04), sx * 3.3, 0.84, -hd - 0.13);
    for (const q of [-1.8, 0, 1.8]) bag.add('trim', wbox(0.12, 2.3, 0.1), sx * 3.3 + q, 1.9, -hd - 0.06); }
  bag.add('door:#2a4a34', wbox(1.4, 2.5, 0.08), 0, 1.7, -hd - 0.03); bag.add('trim', wbox(1.8, 0.2, 0.16), 0, 3.05, -hd - 0.06);
  // striped awning
  for (let k = 0; k < 12; k++) { const g = wbox(1.0, 0.05, 1.7); g.rotateX(-0.42); bag.add(k % 2 ? 'awnW' : 'awnR', g, -hw + 0.5 + k, 3.6, -hd - 0.78); }
  bag.add('snow', wbox(w, 0.12, 1.4, 0.05), 0, 3.95, -hd - 0.7, 0, -0.42);
  labels.push({tex: textTex('BAKERY', '#f2e6cc', '#8a2a1e'), w: 6, h: 1.4, p: [0, 4.55, -hd - 0.27], ry: PI});
  // the baker's ropes: from the corners down to stakes in the snow
  const rope = (a: V3, b: V3) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = new THREE.CylinderGeometry(0.035, 0.035, L, 5); g.translate(0, L / 2, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()); g.applyQuaternion(q); bag.add('rope', g, a[0], a[1], a[2]); };
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const top: V3 = [sx * (hw + 0.2), h + 0.3, sz * (hd + 0.2)], st: V3 = [sx * (hw + 2.6), 0.25, sz * (hd + 1.4)];
    rope(st, top); bag.add('stake', wbox(0.12, 0.6, 0.12), st[0], 0.2, st[2]); }
  // the chimney + a bench out front
  bag.add('brick:#7a3a2a', wbox(1, 1.8, 1), hw - 1.5, h + 1.4, 2); bag.add('snow', wbox(1.1, 0.2, 1.1, 0.05), hw - 1.5, h + 2.35, 2);
  return {bag, labels};
}
/** Mrs. Pike's 24 (minus the path) garden gnomes: where they stand (skip 'gnomes' in SnowTown to draw them yourself) */
export function pikeGnomes(): {x: number; z: number; ry: number; i: number}[] { const L = lotById('pike'), o: {x: number; z: number; ry: number; i: number}[] = [];
  for (let i = 0; i < 24; i++) { const lx = -L.w / 2 + 0.6 + (i % 8) * (L.w - 1.2) / 7, lz = -L.d / 2 - 1.0 - Math.floor(i / 8) * 0.9 - (i % 2) * 0.3; if (Math.abs(lx) < 0.9) continue;
    const p = lotW(L, lx, 0, lz); o.push({x: p[0], z: p[2], ry: L.ry + PI + Math.sin(i) * 0.4, i}); } return o; }
function build(skip: string[]) {
  const bag = new Bag(), labels: Label[] = [], bulbs: Bulb[] = [], E = ST.end;
  // roads (two arms each side of the square), sidewalks, curbs; the ring road round the square
  for (const s of [-1, 1]) { const len = E - ST.ring + 2, mid = s * (ST.ring - 1 + len / 2);
    bag.add('slushX', wbox(len, 0.04, ST.road * 2), mid, 0.02, 0); bag.add('slushZ', wbox(ST.road * 2, 0.04, len), 0, 0.02, mid);
    for (const e of [-1, 1]) { bag.add('walk', wbox(len, 0.12, ST.walk - ST.road), mid, 0.06, e * (ST.road + ST.walk) / 2); bag.add('walk', wbox(ST.walk - ST.road, 0.12, len), e * (ST.road + ST.walk) / 2, 0.06, mid);
      bag.add('curb', wbox(len, 0.16, 0.18), mid, 0.08, e * ST.road); bag.add('curb', wbox(0.18, 0.16, len), e * ST.road, 0.08, mid);
      banks(bag, s * ST.ring, e * (ST.road + 0.35), s * E, e * (ST.road + 0.35), [], 11 + s * 3 + e); banks(bag, e * (ST.road + 0.35), s * ST.ring, e * (ST.road + 0.35), s * E, [], 21 + s * 3 + e); } }
  { const ring = new THREE.RingGeometry(ST.sq + 1.8, ST.ring, 72, 1); ring.rotateX(-PI / 2); bag.add('slushR', ring, 0, 0.03, 0);
    const walk = new THREE.RingGeometry(ST.sq, ST.sq + 1.8, 72, 1); walk.rotateX(-PI / 2); bag.add('walk', walk, 0, 0.08, 0);
    const plaza = new THREE.CircleGeometry(ST.sq, 72); plaza.rotateX(-PI / 2); bag.add('cobble', plaza, 0, 0.09, 0); }
  // the square: benches, lamp posts, snow piles round the tree
  for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI + PI / 8, x = Math.cos(a), z = Math.sin(a);
    lamp(bag, x * (ST.sq + 0.9), z * (ST.sq + 0.9));
    if (k % 2 === 0) { const bx = Math.cos(a + 0.39) * 9.5, bz = Math.sin(a + 0.39) * 9.5, ry = -(a + 0.39) - PI / 2;
      bag.add('bench', wbox(2.0, 0.08, 0.5), bx, 0.5, bz, ry); bag.add('bench', wbox(2.0, 0.5, 0.06), bx + Math.cos(a + 0.39) * 0.25, 0.8, bz + Math.sin(a + 0.39) * 0.25, ry);
      bag.add('snow', wbox(1.9, 0.07, 0.45, 0.03), bx, 0.57, bz, ry); for (const q of [-0.85, 0.85]) bag.add('iron', wbox(0.06, 0.5, 0.5), bx + Math.cos(ry) * q, 0.25, bz - Math.sin(ry) * q, ry); } }
  for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI; bag.add('snow', mound(1.2, 0.5, 1.6, k + 50), Math.cos(a) * 4.2, 0.08, Math.sin(a) * 4.2, -a); }
  // lamp posts along the streets
  for (const s of [-1, 1]) for (let u = 24; u < E - 6; u += 13) for (const e of [-1, 1]) { lamp(bag, s * (u + 6.5), e * (ST.road + 0.6)); lamp(bag, e * (ST.road + 0.6), s * (u + 6.5)); }
  // the lots
  for (const L of snowLots()) { if (skip.includes(L.id)) continue;
    if (L.kind === 'house') { house(bag, L); dressHouse(bag, L, bulbs); }
    else if (L.kind === 'hall') hall(bag, labels, L); else if (L.kind === 'school') school(bag, labels, L); else if (L.kind === 'church') church(bag, labels, L);
    else if (L.kind === 'bakery') { /* drawn by <Bakery> (it slides) */ }
    // white picket fence along the front yard (gate at the path), snow in the yard corners
    const f0 = lotW(L, -L.w / 2 - 1.2, 0, -L.d / 2 - (ST.front - ST.walk) + 0.4), f1 = lotW(L, L.w / 2 + 1.2, 0, -L.d / 2 - (ST.front - ST.walk) + 0.4);
    if (L.kind === 'house') fence(bag, f0[0], f0[2], f1[0], f1[2], [L.w / 2 + 1.2]);
    const r = R(L.idx * 13 + 1); if (L.kind === 'house' && r() < 0.4 && L.id !== 'pike') { const p = lotW(L, (r() < 0.5 ? -1 : 1) * L.w * 0.3, 0, -L.d / 2 - 1.9); snowmanGeo(bag, p[0], p[2], L.ry + PI + (r() - 0.5), 0.75 + r() * 0.2); } }
  // Mrs. Pike's garden gnomes (glued to the lawn)
  if (!skip.includes('gnomes')) for (const g of pikeGnomes()) gnomeGeo(bag, g.x, g.z, g.ry, 1.4);
  // the frozen pond: ice, snow rim, a little dock
  { const ice = new THREE.CircleGeometry(POND.r, 64); ice.rotateX(-PI / 2); bag.add('ice', ice, POND.x, 0.05, POND.z);
    for (let k = 0; k < 26; k++) { const a = k / 26 * 2 * PI; bag.add('snow', mound(1.6, 0.4 + 0.2 * Math.sin(k * 3), 2.4, 90 + k), POND.x + Math.cos(a) * (POND.r + 0.4), 0.02, POND.z + Math.sin(a) * (POND.r + 0.4), -a); }
    bag.add('bench', wbox(1.6, 0.12, 3.2), POND.x - POND.r - 0.2, 0.3, POND.z - 2, 0); bag.add('snow', wbox(1.6, 0.06, 3.2, 0.02), POND.x - POND.r - 0.2, 0.38, POND.z - 2, 0); }
  return {bag, labels, bulbs};
}
function lamp(bag: Bag, x: number, z: number) {
  bag.add('iron', new THREE.CylinderGeometry(0.07, 0.11, 3.6, 10), x, 1.8, z); bag.add('iron', new THREE.CylinderGeometry(0.17, 0.2, 0.3, 10), x, 0.15, z);
  bag.add('iron', wbox(0.42, 0.06, 0.42), x, 3.62, z); bag.add('lampGlass', wbox(0.3, 0.42, 0.3), x, 3.88, z); bag.add('iron', new THREE.ConeGeometry(0.3, 0.26, 4).rotateY(PI / 4), x, 4.22, z);
  bag.add('snow', new THREE.ConeGeometry(0.26, 0.12, 4).rotateY(PI / 4), x, 4.36, z); bag.add('wreath', new THREE.TorusGeometry(0.2, 0.06, 6, 14), x, 2.7, z + 0.1);
}

// ------------------------------------------------------------------ components
const bulbGeo = new THREE.SphereGeometry(0.06, 8, 6);
const Bulbs: React.FC<{list: Bulb[]; k?: number}> = ({list, k = 1}) => { const im = useMemo(() => { const m = new THREE.MeshBasicMaterial({color: '#ffffff', toneMapped: false}), o = new THREE.InstancedMesh(bulbGeo, m, list.length), M = new THREE.Matrix4(), C = new THREE.Color();
  list.forEach((b, i) => { M.makeTranslation(...b.p); o.setMatrixAt(i, M); o.setColorAt(i, C.set(b.c).multiplyScalar(2.6)); }); o.frustumCulled = false; return o; }, [list]);
  (im.material as THREE.MeshBasicMaterial).color.setScalar(k); return <primitive object={im} />; };
/** the whole static town inside the globe (skip = lot ids drawn elsewhere; the bakery is always separate) */
export const SnowTown: React.FC<{skip?: string[]; lights?: number; cut?: [number, number, number, number]}> = ({skip = [], lights = 1, cut}) => {
  const key = skip.join(','); const o = useMemo(() => { const {bag, labels, bulbs} = build(skip); return {meshes: meshesOf(bag, labels, snowMats()), bulbs}; }, [key]);   // eslint-disable-line
  return <>{o.meshes.map((m, i) => <primitive key={i} object={m} />)}<Bulbs list={o.bulbs} k={lights} /><SnowGround /><Pines cut={cut} /><XmasTree /></>;
};
export const SnowGround: React.FC = () => { const m = useMemo(() => {
  const n = 200, g = new THREE.CircleGeometry(GLOBE.R - 1.2, n, 0, 2 * PI), p = g.attributes.position as THREE.BufferAttribute;
  // re-grid: rings of vertices (CircleGeometry is a fan) -> use a RingGeometry stack instead
  void p; const parts: THREE.BufferGeometry[] = []; const radii = [0, 20, 40, 56, 66, 72, 76, 80, 83, 86, 88, 90, 91.5, 92.5, 93.3, 93.8];
  for (let i = 0; i + 1 < radii.length; i++) { const rg = new THREE.RingGeometry(Math.max(0.01, radii[i]), radii[i + 1], n, 2); rg.rotateX(-PI / 2); const q = rg.attributes.position as THREE.BufferAttribute;
    for (let j = 0; j < q.count; j++) q.setY(j, groundY(q.getX(j), q.getZ(j)) - 0.04); rg.computeVertexNormals(); parts.push(rg); }
  const geo = mergeGeometries(parts, false)!; const mesh = new THREE.Mesh(geo, snowMats()('snow')); mesh.receiveShadow = true; return mesh; }, []);
  return <primitive object={m} />; };
/** cut = [x0, x1, z0, z1]: leave out the pines in that box (the giant finger comes in there) */
export const Pines: React.FC<{cut?: [number, number, number, number]}> = ({cut}) => { const g = useMemo(() => { const P = snowPines().filter((q) => !cut || q.x < cut[0] || q.x > cut[1] || q.z < cut[2] || q.z > cut[3]), mat = new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.9, flatShading: true}), grp = new THREE.Group(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3();
  for (let v = 0; v < 3; v++) { const list = P.filter((_, i) => i % 3 === v), im = new THREE.InstancedMesh(pineGeo(31 + v * 7), mat, list.length);
    list.forEach((q, i) => { Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), q.ry); S.set(q.h * q.s * 0.6, q.h, q.h * q.s * 0.6); V.set(q.x, groundY(q.x, q.z) - 0.2, q.z); M.compose(V, Q, S); im.setMatrixAt(i, M); });
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; grp.add(im); }
  return grp; }, [cut?.join(',')]); return <primitive object={g} />; };
/** the big Christmas tree in the square: snowy pine, coloured lights, ornaments, a gold star */
export const XmasTree: React.FC<{h?: number}> = ({h = 14}) => { const g = useMemo(() => {
  const grp = new THREE.Group(), tree = new THREE.Mesh(pineGeo(5), new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.9, flatShading: true})); tree.scale.set(h * 0.62, h, h * 0.62); tree.castShadow = tree.receiveShadow = true; grp.add(tree);
  const r = R(9), pal = ['#ff3a2a', '#ffd040', '#3a8aff', '#ff8a30', '#ffffff', '#40ff80'], n = 260, im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({color: '#ffffff', toneMapped: false}), n), M = new THREE.Matrix4(), C = new THREE.Color();
  for (let i = 0; i < n; i++) { const u = i / n, y = 0.14 + u * 0.82, rad = (0.31 - 0.23 * ((y - 0.12) / 0.78)) * 0.62 * h * 0.92, a = u * 2 * PI * 11 + r() * 0.3; M.makeTranslation(Math.cos(a) * rad, y * h - 0.25, Math.sin(a) * rad); im.setMatrixAt(i, M); im.setColorAt(i, C.set(pal[i % 6]).multiplyScalar(3)); }
  im.frustumCulled = false; grp.add(im);
  const orn = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.2, metalness: 0.7}), 80);
  for (let i = 0; i < 80; i++) { const y = 0.16 + r() * 0.7, rad = (0.31 - 0.23 * ((y - 0.12) / 0.78)) * 0.62 * h * 0.88, a = r() * 2 * PI; M.makeTranslation(Math.cos(a) * rad, y * h - 0.4, Math.sin(a) * rad); orn.setMatrixAt(i, M); orn.setColorAt(i, C.set(['#c82a2a', '#e8b030', '#2a5ac8', '#f0f0f0'][i % 4])); }
  grp.add(orn);
  const sh = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI, rr = k % 2 ? 0.32 : 0.8; const x = Math.sin(a) * rr, y = Math.cos(a) * rr; if (k) sh.lineTo(x, y); else sh.moveTo(x, y); }
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, {depth: 0.18, bevelEnabled: false}), snowMats()('gold')); star.position.set(0, h + 0.4, -0.09); grp.add(star);
  return grp; }, [h]); return <primitive object={g} />; };
/** the bakery as one movable piece (group at its lot; slide = metres down Main St, tilt = rad) */
export const Bakery: React.FC<{slide?: number; tilt?: number; spin?: number}> = ({slide = 0, tilt = 0, spin = 0}) => { const L = lotById('bakery');
  const meshes = useMemo(() => { const {bag, labels} = bakeryGeo(); return meshesOf(bag, labels, snowMats()); }, []);
  return <group position={[L.x + slide, 0, L.z]} rotation={[0, L.ry + spin, tilt]}>{meshes.map((m, i) => <primitive key={i} object={m} />)}</group>; };

// ------------------------------------------------------------------ the glass, the base, the room, the giant's hands
const GLASS_V = `varying vec3 vN; varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
const GLASS_F = `uniform vec3 uWin; uniform vec3 uWinU; uniform vec3 uWinV; uniform float uK; uniform float uWinK; uniform vec3 uTint; varying vec3 vN; varying vec3 vW;
void main(){ vec3 V = normalize(cameraPosition - vW); vec3 N = normalize(vN); float c = dot(N, V); N *= sign(c); c = abs(c); float fr = pow(1.0 - c, 3.0);
  vec3 Rr = reflect(-V, N); float d = dot(Rr, uWin), x = dot(Rr, uWinU) / max(d, 0.05), y = dot(Rr, uWinV) / max(d, 0.05);
  float win = step(0.0, d) * (1.0 - smoothstep(0.30, 0.36, abs(x))) * (1.0 - smoothstep(0.40, 0.46, abs(y))) * smoothstep(0.012, 0.03, abs(x)) * smoothstep(0.012, 0.03, abs(y));
  float sp = pow(max(dot(Rr, normalize(uWin + uWinV * 0.6)), 0.0), 300.0) * 4.0;
  float a = uK * (0.02 + 0.5 * fr) + uWinK * (win * 0.55 + sp);
  vec3 col = mix(uTint, vec3(1.0), clamp(fr * 1.4, 0.0, 1.0)) + uWinK * (win * vec3(1.1, 1.15, 1.25) + sp);
  gl_FragColor = vec4(col, clamp(a, 0.0, 0.95));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
/** the glass sphere. win = how strongly the giant's window reflects in it (outside shots); k = rim strength */
export const Glass: React.FC<{win?: number; k?: number; p?: V3; tint?: string}> = ({win = 1, k = 1, p = [0, 0, 0], tint = '#cfe0f0'}) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({vertexShader: GLASS_V, fragmentShader: GLASS_F, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: true,
    uniforms: {uWin: {value: new THREE.Vector3(0.35, 0.45, -0.82).normalize()}, uWinU: {value: new THREE.Vector3(0.92, 0, 0.39).normalize()}, uWinV: {value: new THREE.Vector3(-0.2, 0.9, -0.4).normalize()},
      uK: {value: 1}, uWinK: {value: 1}, uTint: {value: new THREE.Color(tint)}}}), [tint]);
  mat.uniforms.uK.value = k; mat.uniforms.uWinK.value = win;
  { const W = mat.uniforms.uWin.value as THREE.Vector3, U = new THREE.Vector3(0, 1, 0).cross(W).normalize(), Vv = W.clone().cross(U).normalize(); (mat.uniforms.uWinU.value as THREE.Vector3).copy(U); (mat.uniforms.uWinV.value as THREE.Vector3).copy(Vv); }
  return <mesh position={[GLOBE.c[0] + p[0], GLOBE.c[1] + p[1], GLOBE.c[2] + p[2]]} renderOrder={5} material={mat}><sphereGeometry args={[GLOBE.R, 128, 96]} /></mesh>;
};
/** the wooden base (seen from outside): hides the lower sphere; a gold band and a little brass plate */
export const BASE = {y0: -78, y1: -1.5};
export const GlobeBase: React.FC = () => { const g = useMemo(() => {
  const pts = [[0, BASE.y0], [112, BASE.y0], [113, BASE.y0 + 3], [108, BASE.y0 + 12], [104, -30], [101, -20], [97, -9], [94.5, -4], [93.2, BASE.y1], [0, BASE.y1]].map(([r, y]) => new THREE.Vector2(r, y));
  const wood = woodTex(); wood.repeat.set(6, 1);
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 160), new THREE.MeshStandardMaterial({map: wood, color: '#8a5a3a', roughness: 0.35, metalness: 0.05})); m.castShadow = m.receiveShadow = true;
  const band = new THREE.Mesh(new THREE.TorusGeometry(100.5, 1.6, 12, 160), snowMats()('brass')); band.rotation.x = PI / 2; band.position.y = -24;
  const grp = new THREE.Group(); grp.add(m, band);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(40, 10), new THREE.MeshStandardMaterial({map: textTex('WINTERBROOK', '#c8a050', '#3a2a14', 1024, 256, 'bold 130px Georgia, serif'), roughness: 0.3, metalness: 0.7}));
  plate.position.set(0, -50, 108); plate.rotation.x = -0.12; grp.add(plate);
  return grp; }, []); return <primitive object={g} />; };
/** the giant kid's desk + the blurred bedroom around it (outside shots only) */
export const Room: React.FC = () => { const g = useMemo(() => {
  const grp = new THREE.Group(), wood = woodTex(); wood.repeat.set(8, 8);
  const desk = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.MeshStandardMaterial({map: wood, color: '#a87a5a', roughness: 0.5})); desk.rotation.x = -PI / 2; desk.position.y = BASE.y0; desk.receiveShadow = true; grp.add(desk);
  // a soft contact shadow under the base
  const [c, gg] = cv(256, 256), gr = gg.createRadialGradient(128, 128, 40, 128, 128, 128); gr.addColorStop(0, 'rgba(0,0,0,0.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, 256, 256);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(330, 330), new THREE.MeshBasicMaterial({map: ctex(c), transparent: true, depthWrite: false})); sh.rotation.x = -PI / 2; sh.position.y = BASE.y0 + 0.5; grp.add(sh);
  const back = new THREE.Mesh(new THREE.SphereGeometry(5200, 64, 32), new THREE.MeshBasicMaterial({map: roomTex(), side: THREE.BackSide, fog: false, toneMapped: true})); back.rotation.y = PI * 0.25; grp.add(back);
  return grp; }, []); return <primitive object={g} />; };
/** one giant hand + sweater sleeve (the kid). p = wrist (world); yaw/pitch = where the fingers point; side = +1 the hand on +x, -1 on -x
 *  (palm turned toward the globe). grip 0..1 curls the fingers; point = index finger straight out (others curled). Sizes in metres. */
export const GiantHand: React.FC<{p: V3; yaw: number; pitch: number; side: 1 | -1; grip?: number; point?: number; sleeve?: string; skin?: string; s?: number; roll?: number}> =
  ({p, yaw, pitch, side, grip = 0.5, point = 0, sleeve = '#2a4a8a', skin = '#ecc4a4', s = 1, roll}) => {
  const M = useMemo(() => { const sk = new THREE.MeshStandardMaterial({color: skin, roughness: 0.55}), nail = new THREE.MeshStandardMaterial({color: '#f4d8cc', roughness: 0.35});
    const sl = new THREE.MeshStandardMaterial({color: sleeve, roughness: 0.95, bumpMap: noiseTex(256, 3, 120, 255, 900), bumpScale: 3});
    const cuff = new THREE.MeshStandardMaterial({color: new THREE.Color(sleeve).multiplyScalar(0.8), roughness: 1, bumpMap: noiseTex(256, 4, 100, 255, 1400), bumpScale: 5});
    const geo = {palm: new RoundedBoxGeometry(92, 40, 86, 4, 16), seg: new RoundedBoxGeometry(21, 23, 40, 3, 9), tip: new RoundedBoxGeometry(19, 21, 34, 3, 9), nail: new RoundedBoxGeometry(14, 3, 12, 2, 1.4),
      thumb: new RoundedBoxGeometry(25, 25, 46, 3, 10), cuff: new THREE.CylinderGeometry(60, 60, 46, 32), sleeve: new THREE.CylinderGeometry(70, 64, 1500, 32)};
    return {sk, nail, sl, cuff, geo}; }, [sleeve, skin]);
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, pos: V3, rot: V3 = [0, 0, 0], key?: string) => <mesh key={key} geometry={g} material={m} position={pos} rotation={rot} castShadow receiveShadow />;
  // local: +z = fingers, palm faces -y; the roll turns the palm toward the globe (-x for the hand on +x)
  const fingers = [-33, -11, 11, 33].map((x, i) => { const pt = point > 0.5 && i === (side > 0 ? 1 : 2), c = pt ? 0.05 : 0.35 + 0.9 * grip, L = [40, 44, 41, 33][i] / 40;
    return <group key={i} position={[x * -side, 0, 40]} rotation={[c, 0, 0]}><group scale={[1, 1, L]}>{mesh(M.geo.seg, M.sk, [0, 0, 20])}</group>
      <group position={[0, 0, 40 * L]} rotation={[c * 0.9, 0, 0]}>{mesh(M.geo.tip, M.sk, [0, 0, 16])}{mesh(M.geo.nail, M.nail, [0, 11, 26])}</group></group>; });
  return <group position={p} rotation={[pitch, yaw, roll ?? -side * PI / 2, 'YXZ']} scale={s}>
    {mesh(M.geo.palm, M.sk, [0, 0, 0])}{fingers}
    <group position={[side * -44, -6, -14]} rotation={[0.5 + 0.4 * grip, side * -0.55, 0]}>{mesh(M.geo.thumb, M.sk, [0, 0, 22])}</group>
    {mesh(M.geo.cuff, M.cuff, [0, 0, -58], [PI / 2, 0, 0])}{mesh(M.geo.sleeve, M.sl, [0, 0, -820], [PI / 2, 0, 0])}
  </group>;
};
/** the glass sky seen from INSIDE: a soft pale dome just inside the glass - haze, the giant's room as warm out-of-focus blobs, a window
 *  highlight and faint curved reflections. k = visibility; hum = the rumble shimmer */
function skyTex(win = true) {
  const W = 2048, H = 1024, [c, g] = cv(W, H), r = R(23);
  const grd = g.createLinearGradient(0, 0, 0, H); for (const [k, col] of [[0, '#b9c6d8'], [0.3, '#cdd7e4'], [0.5, '#e2e8f0'], [1, '#e2e8f0']] as [number, string][]) grd.addColorStop(k, col);
  g.fillStyle = grd; g.fillRect(0, 0, W, H); g.filter = 'blur(28px)';
  for (let i = 0; i < 26; i++) { const x = r() * W, y = H * (0.04 + r() * 0.36), rr = 30 + r() * 90; g.fillStyle = r() < 0.6 ? `rgba(255,196,130,${0.18 + r() * 0.16})` : `rgba(120,92,84,${0.14 + r() * 0.12})`; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
  if (win) { g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(W * 0.62, H * 0.1, W * 0.08, H * 0.18); g.fillStyle = 'rgba(90,70,60,0.35)'; g.fillRect(W * 0.655, H * 0.1, W * 0.008, H * 0.18); g.fillRect(W * 0.62, H * 0.185, W * 0.08, H * 0.01); }
  g.filter = 'blur(6px)'; g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 10;
  for (let i = 0; i < 5; i++) { g.beginPath(); const y0 = H * (0.08 + i * 0.07); g.moveTo(0, y0); for (let x = 0; x <= W; x += 32) g.lineTo(x, y0 + Math.sin(x / W * PI * 2 + i) * H * 0.05); g.stroke(); }
  g.filter = 'none'; const t = ctex(c); t.wrapS = THREE.RepeatWrapping; return t;
}
export const GlassSky: React.FC<{k?: number; hum?: number; t?: number; tint?: string; open?: number}> = ({k = 1, hum = 0, t = 0, tint = '#ffffff', open = 0}) => {
  const night = tint !== '#ffffff';
  const m = useMemo(() => new THREE.MeshBasicMaterial({map: skyTex(!night), side: THREE.BackSide, fog: false, transparent: true, depthWrite: false}), [night]);
  const fl = 1 + hum * 0.08 * Math.sin(t * 2 * PI * 9) * Math.sin(t * 2 * PI * 1.3); m.color.set(tint).multiplyScalar(fl); m.opacity = k; if (m.map) m.map.offset.x = hum * 0.004 * Math.sin(t * 2 * PI * 7);
  // the ending: the glass sky opens at the top - a widening disc of warm light (the giant's room lamp pouring in)
  const cap = useMemo(() => new THREE.MeshBasicMaterial({color: '#fff4dc', side: THREE.BackSide, fog: false, transparent: true, depthWrite: false, toneMapped: false}), []);
  const glow = useMemo(() => { const [c, g] = cv(256, 256), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,246,220,1)'); gr.addColorStop(0.55, 'rgba(255,236,200,0.75)'); gr.addColorStop(1, 'rgba(255,230,190,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return new THREE.MeshBasicMaterial({map: ctex(c), fog: false, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending}); }, []);
  cap.opacity = sm(open * 3) * 0.95; cap.color.setRGB(1.6, 1.5, 1.3); glow.opacity = sm(open * 2) * 0.9; const th = 0.04 + 0.5 * sm(open);
  return <><mesh position={GLOBE.c} material={m} renderOrder={-1}><sphereGeometry args={[GLOBE.R - 0.6, 96, 64]} /></mesh>
    {open > 0 && <><mesh position={GLOBE.c} material={cap} renderOrder={-1}><sphereGeometry args={[GLOBE.R - 0.8, 64, 16, 0, 2 * PI, 0, th]} /></mesh>
      <mesh position={[GLOBE.c[0], GLOBE.c[1] + (GLOBE.R - 3) * Math.cos(th * 0.6), GLOBE.c[2]]} rotation={[PI / 2, 0, 0]} material={glow} renderOrder={0}><planeGeometry args={[GLOBE.R * 2.6 * Math.sin(th) + 30, GLOBE.R * 2.6 * Math.sin(th) + 30]} /></mesh></>}</>;
};

// ------------------------------------------------------------------ snowfall
let _flake: THREE.Texture | null = null;
const flakeTex = () => { if (_flake) return _flake; const [c, g] = cv(64, 64), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (_flake = ctex(c)); };
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
/** snow round the camera (inside the town). swirl 0..1 = the Shake: flakes whirl and rise; up = 0..1 the snow falls UP (the ending) */
export const SnowFall: React.FC<{t: number; cam: THREE.Vector3; swirl?: number; up?: number; n?: number; box?: number; size?: number; op?: number; seed?: number; minD?: number}> =
  ({t, cam, swirl = 0, up = 0, n = 2600, box = 22, size = 0.05, op = 0.95, seed = 0, minD = size * 30}) => {
  const pts = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const m = new THREE.PointsMaterial({size, map: flakeTex(), transparent: true, depthWrite: false, color: '#ffffff', opacity: op, sizeAttenuation: true, alphaTest: 0.02}); const o = new THREE.Points(g, m); o.frustumCulled = false; return o; }, [n, size, op]);
  const a = pts.geometry.attributes.position as THREE.BufferAttribute, wrap = (v: number, c: number) => c + ((((v - c) % box) + box * 1.5) % box) - box / 2;
  for (let i = 0; i < n; i++) { const k = i + seed * 7919, fall = (0.7 + 0.6 * rnd(k + 3)) * (1 - 2 * up) - swirl * (1.5 + 3 * rnd(k + 8)), drift = 0.3 + 0.5 * rnd(k + 5);
    const ang = t * (0.6 + swirl * 2.5) * (0.5 + rnd(k + 9)) + k, sw = 0.35 + swirl * (2.5 + 3 * rnd(k + 4));
    const x = wrap(rnd(k) * 500 + drift * t + Math.sin(ang) * sw + swirl * 6 * t, cam.x), z = wrap(rnd(k + 2) * 500 + Math.cos(ang * 0.8) * sw, cam.z);
    let X = x, Y = cam.y - box / 2 + ((((rnd(k + 1) * 500 - fall * t) % box) + box) % box), Z = z;
    // never right at the lens (2026-12-11 glitch scan: a flake passing the lens was a one-frame white blob): keep them >= minD away
    const dx = X - cam.x, dy = Y - cam.y, dz = Z - cam.z, dd = Math.hypot(dx, dy, dz); if (dd < minD) { const q = minD / Math.max(0.01, dd); X = cam.x + dx * q; Y = cam.y + dy * q; Z = cam.z + dz * q; }
    a.setXYZ(i, X, Math.max(groundY(X, Z) + 0.02, Y), Z); }
  a.needsUpdate = true; return <primitive object={pts} />;
};
/** snow inside the globe seen from outside (big flakes, confined to the sphere); swirl = shaken */
export const GlobeSnow: React.FC<{t: number; swirl?: number; p?: V3; n?: number}> = ({t, swirl = 0, p = [0, 0, 0], n = 1800}) => {
  const pts = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const m = new THREE.PointsMaterial({size: 1.4, map: flakeTex(), transparent: true, depthWrite: false, color: '#ffffff', opacity: 0.9, sizeAttenuation: true}); const o = new THREE.Points(g, m); o.frustumCulled = false; return o; }, [n]);
  const a = pts.geometry.attributes.position as THREE.BufferAttribute, Rr = GLOBE.R - 3;
  for (let i = 0; i < n; i++) { const th = rnd(i) * 2 * PI + t * (0.05 + swirl * (0.8 + rnd(i + 3))), rr = Math.sqrt(rnd(i + 1)) * Rr, h = GLOBE.c[1] + Rr - ((rnd(i + 2) * 2 * Rr + (1 - swirl) * t * 6 - swirl * t * 30 * rnd(i + 5)) % (2 * Rr) + 2 * Rr) % (2 * Rr);
    let x = Math.cos(th) * rr, z = Math.sin(th) * rr, y = h; const d = Math.hypot(x, y - GLOBE.c[1], z); if (d > Rr) { const k = Rr / d; x *= k; z *= k; y = GLOBE.c[1] + (y - GLOBE.c[1]) * k; }
    if (y < groundY(x, z) + 0.3) y = groundY(x, z) + 0.3 + rnd(i + 7) * 2;
    a.setXYZ(i, x + p[0], y + p[1], z + p[2]); }
  a.needsUpdate = true; return <primitive object={pts} />;
};
