// ENGINE kit sky (2026-12-05, 07_sky_town): SKYHAVEN, a Roblox-style town on FLOATING ISLANDS above a sea of clouds.
// World: island tops at y ~ 0..5, the cloud sea's top at y -42, bright morning sun. One big MAIN island (r ~ 46, centre 0,0,0) with a
// cobbled main street along x (z -2.5..2.5), cottages on both sides (fronts at |z| 4.5), a plaza + well at x 0, a windmill (west),
// lawns down to a wooden fence along the rim and the LOOKOUT on the south rim (+z) with the rule sign. The SCHOOL island (east,
// higher) is joined by a long ROPE BRIDGE (story draws it: it swings) and a zip rope. GRANDMA's tiny island (west), the drifting
// BAKERY island (story places it), far islands with houses + waterfalls, hot-air balloons, a sky dome that follows the camera.
// Static geometry merged per material (suburb Bag). Rules from the earlier kits: >= 5 cm between overlapping surfaces, decals use polygonOffset.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Bag, wbox, gableRoof, materials} from '../suburb/suburb';

type V3 = [number, number, number];
type SBox = [number, number, number, number, number, number, string];
const PI = Math.PI;
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ------------------------------------------------------------------ islands
export type Isle = {c: V3; r: number; depth: number; seed: number; name: string};
/** rim radius of an island at angle th (x = cos th, z = sin th) */
export const rimR = (I: Isle, th: number) => I.r * (1 + 0.09 * Math.sin(3 * th + I.seed) + 0.055 * Math.sin(5 * th + 2.1 * I.seed) + 0.03 * Math.sin(9 * th + 3.3 * I.seed));
export const rimPt = (I: Isle, th: number, inset = 0, dy = 0): V3 => { const r = rimR(I, th) - inset; return [I.c[0] + Math.cos(th) * r, I.c[1] + dy, I.c[2] + Math.sin(th) * r]; };
export const MAIN: Isle = {c: [0, 0, 0], r: 46, depth: 36, seed: 1.3, name: 'main'};
export const SCHOOL: Isle = {c: [80, 3, -27], r: 17, depth: 19, seed: 4.1, name: 'school'};
export const GRANNY: Isle = {c: [-63, 5.5, 27], r: 4.4, depth: 9, seed: 2.2, name: 'granny'};
export const BAKERY_R = 6.6;
/** the bakery island's path: it drifts +x along the main island's north rim every morning (centre at time t, seconds) */
export const bakeryAt = (t: number, t0 = 0, v = 1.6): V3 => { const th = -PI / 2 - 0.62 + (t - t0) * v / (MAIN.r + BAKERY_R + 2), p = rimPt(MAIN, th, -(BAKERY_R + 1.5)); return [p[0], 0.12 + Math.sin(t * 0.9) * 0.1, p[2]]; };
// the bridge: main east rim -> school west rim (story draws the deck so it can swing and lose planks)
const dirMS = Math.atan2(SCHOOL.c[2] - MAIN.c[2], SCHOOL.c[0] - MAIN.c[0]);
export const BRIDGE_A: V3 = rimPt(MAIN, dirMS, 0.6, 0.0);
export const BRIDGE_B: V3 = (() => { const th = dirMS + PI; return rimPt(SCHOOL, th, 0.6, 0.0); })();
export const BRIDGE_SAG = 1.6;
/** a point on the bridge deck: u 0 (main) .. 1 (school), side -1..1 across the 1.8 m deck; sway = sideways swing (m at mid span) */
export const bridgePt = (u: number, side = 0, sway = 0, lift = 0): V3 => {
  const A = BRIDGE_A, B = BRIDGE_B, dx = B[0] - A[0], dz = B[2] - A[2], L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L, s = Math.sin(u * PI);
  const y = A[1] + (B[1] - A[1]) * u - BRIDGE_SAG * s - Math.abs(sway) * 0.25 * s + lift + 0.06;
  return [A[0] + dx * u + nx * (side * 0.9 + sway * s), y, A[2] + dz * u + nz * (side * 0.9 + sway * s)];
};
export const BRIDGE_LEN = Math.hypot(BRIDGE_B[0] - BRIDGE_A[0], BRIDGE_B[2] - BRIDGE_A[2]);
export const BRIDGE_RY = Math.atan2(BRIDGE_B[0] - BRIDGE_A[0], BRIDGE_B[2] - BRIDGE_A[2]);   // yaw of someone walking main -> school
// zip rope: tower on main (north of the bridge) -> tower on the school island
export const ZIP_A: V3 = (() => { const p = rimPt(MAIN, dirMS - 0.2, 4.5); return [p[0], 7.4, p[2]]; })();
export const ZIP_B: V3 = (() => { const p = rimPt(SCHOOL, dirMS + PI + 0.35, 3.5); return [p[0], SCHOOL.c[1] + 4.2, p[2]]; })();
export const zipPt = (u: number): V3 => [ZIP_A[0] + (ZIP_B[0] - ZIP_A[0]) * u, ZIP_A[1] + (ZIP_B[1] - ZIP_A[1]) * u - 1.8 * Math.sin(u * PI), ZIP_A[2] + (ZIP_B[2] - ZIP_A[2]) * u];
// lookout on the south rim (+z): fence gap-free, the rule sign beside it
export const LOOK_TH = PI / 2 + 0.12;
export const LOOKOUT: V3 = rimPt(MAIN, LOOK_TH, 2.2);          // where people stand to look over (inside the fence)
export const LOOK_RY = Math.atan2(Math.cos(LOOK_TH), Math.sin(LOOK_TH));   // yaw of someone facing out (+r)
export const SIGN_P: V3 = rimPt(MAIN, LOOK_TH - 0.075, 2.6);
export const FENCE_IN = 1.4;                                   // fence ring inset from the rim

export type Cottage = {x: number; z: number; ry: number; w: number; d: number; floors: number; wall: string; roof: string; door: string; shop?: [string, string, string]; idx: number};
const WALLS = ['#f4e3c2', '#bfe0d8', '#f6c8b8', '#d8e6b0', '#c8d4f0', '#f8f0dc', '#f2d27a', '#e8b8d0'];
const ROOFS = ['#c8423a', '#2f6fb0', '#3a8a6a', '#7a4ab0', '#d07a2a', '#2a5a8a'];
const DOORS = ['#2f6fb0', '#c8423a', '#3a8a6a', '#f2c230', '#7a4ab0'];
const SHOPS: [string, string, string][] = [['CLOUD CAFE', '#3a8a6a', '#f4f1ea'], ['SKY MAIL', '#2f6fb0', '#f4f1ea'], ['HATS & KITES', '#c8423a', '#fff2dc'], ['TOYS', '#f2a830', '#3a2a1a'], ['ROPES', '#7a4a2a', '#f4ead8']];
let _cot: Cottage[] | null = null;
export function skyCottages(): Cottage[] {
  if (_cot) return _cot; const r = R(911), o: Cottage[] = []; let i = 0, s = 0; for (let k = 0; k < 9; k++) r();
  for (const side of [-1, 1]) for (let x = -33; x < 32;) { const w = 6.5 + Math.floor(r() * 3) * 0.8; if (Math.abs(x + w / 2) < 8.5) { x += 1.2; continue; }
    const d = 6.5, shop = side < 0 && i % 3 === 1 && s < SHOPS.length ? SHOPS[s++] : undefined;
    o.push({x: x + w / 2, z: side * (4.5 + d / 2), ry: side < 0 ? PI : 0, w, d, floors: r() > 0.45 ? 2 : 1, wall: WALLS[i % WALLS.length], roof: ROOFS[(i * 3 + 1) % ROOFS.length], door: DOORS[i % DOORS.length], shop, idx: i++});
    x += w + 1.6 + r() * 1.4; }
  // landmarks in the two gaps of the street: TOWN HALL (north, clock tower drawn in build) + CHAPEL (south, steeple)
  o.push({x: 0, z: -(4.5 + 4), ry: PI, w: 11, d: 8, floors: 2, wall: '#f6efe0', roof: '#2a5a8a', door: '#2f4a8a', shop: ['TOWN HALL', '#2f4a8a', '#f6f0e0'], idx: i++});
  o.push({x: 0, z: 4.5 + 4.5, ry: 0, w: 6.4, d: 9, floors: 1, wall: '#fbfaf6', roof: '#4a4f5a', door: '#c8423a', idx: i++});
  // back lanes: a second row of houses behind each side of the street (taller, some 3 floors), facing the street
  for (const side of [-1, 1]) for (let x = -31; x < (side < 0 ? 12 : 26);) { const w = 6.2 + Math.floor(r() * 3) * 0.8, d = 6.2, z = side * (15 + d / 2);
    o.push({x: x + w / 2, z, ry: side < 0 ? PI : 0, w, d, floors: r() > 0.7 ? 3 : r() > 0.35 ? 2 : 1, wall: WALLS[(i * 3) % WALLS.length], roof: ROOFS[(i * 5 + 2) % ROOFS.length], door: DOORS[(i + 1) % DOORS.length], idx: i++});
    x += w + 2.2 + r() * 1.6; }
  // houses out on the lawns toward the rim (kept clear: the ball path south-west, the lookout, the bridge + zip line east, the lady north)
  for (const [x, z] of [[14, 31], [25, 24], [-31, 27], [-34, -12], [-14, -31], [5, -32], [17, -28], [-28, -27], [36, 8], [-31, 14]] as [number, number][])
    o.push({x, z, ry: Math.atan2(-x, -z) + PI, w: 6.2, d: 5.8, floors: r() > 0.5 ? 2 : 1, wall: WALLS[(i * 5 + 2) % WALLS.length], roof: ROOFS[i % ROOFS.length], door: DOORS[(i + 2) % DOORS.length], idx: i++});
  return (_cot = o);
}
export const WINDMILL: V3 = [-38, 0, 4];
export const WELL: V3 = [0, 0, 0];
type Tree = {p: V3; s: number; c: number};
export const LEAF = ['#4f9a3a', '#6ab04a', '#3d8a3a', '#8ac04a', '#2f7a3a'];
let _trees: Tree[] | null = null;
export function skyTrees(): Tree[] {
  if (_trees) return _trees; const r = R(77), o: Tree[] = []; for (let k = 0; k < 9; k++) r();
  const near = (x: number, z: number, d: number) => skyCottages().some((C) => Math.hypot(C.x - x, C.z - z) < d + C.w * 0.6) || Math.hypot(x - WINDMILL[0], z - WINDMILL[2]) < 6 || Math.abs(z) < 4;
  for (let k = 0; k < 260 && o.length < 46; k++) { const th = r() * 2 * PI, rr = (0.2 + 0.8 * Math.sqrt(r())) * (rimR(MAIN, th) - 5), x = Math.cos(th) * rr, z = Math.sin(th) * rr;
    if (near(x, z, 2.5) || Math.hypot(x - LOOKOUT[0], z - LOOKOUT[2]) < 9 || Math.abs(Math.atan2(z, x) - dirMS) < 0.18 && rr > 30 || o.some((t) => Math.hypot(t.p[0] - x, t.p[2] - z) < 4)) continue;
    o.push({p: [x, 0, z], s: 0.9 + r() * 0.5, c: Math.floor(r() * LEAF.length)}); }
  // v2: three trees that wiped across the lens (w_bakery, r_sign, r_edge; found by check/fgblock_trees.ts) are left out
  const CUT: [number, number][] = [[12.3, -34.2], [-2.2, 33.2], [-13.0, 34.2]];
  return (_trees = o.filter((T) => !CUT.some(([x, z]) => Math.hypot(T.p[0] - x, T.p[2] - z) < 0.3)));
}
const FAR: Isle[] = (() => { const r = R(4242), o: Isle[] = []; for (let k = 0; k < 9; k++) r();
  for (let k = 0; k < 17; k++) { const a = k / 17 * 2 * PI + r() * 0.25, d = 125 + r() * 190, rr = 7 + r() * 20;
    const c: V3 = [Math.cos(a) * d, -16 + r() * 52, Math.sin(a) * d]; if (Math.hypot(c[0] - SCHOOL.c[0], c[2] - SCHOOL.c[2]) < 50) continue;
    o.push({c, r: rr, depth: rr * (1.1 + r() * 0.5), seed: r() * 6, name: 'far' + k}); }
  return o; })();
export const SKY_FAR = FAR;
/** the PROVINCE: far district islands packed with houses + one CAPITAL island with towers (beyond the near ring, 330-820 m out) */
export const CAPITAL: Isle = {c: [-210, 38, -540], r: 78, depth: 70, seed: 3.7, name: 'capital'};
const PROV: Isle[] = (() => { const r = R(5151), o: Isle[] = [CAPITAL]; for (let k = 0; k < 9; k++) r();
  for (let k = 0; k < 140 && o.length < 34; k++) { const a = r() * 2 * PI, d = 330 + r() * 490, rr = 18 + r() * 34;
    const c: V3 = [Math.cos(a) * d, -14 + r() * 80, Math.sin(a) * d];
    if (o.some((I) => Math.hypot(I.c[0] - c[0], I.c[2] - c[2]) < I.r + rr + 26) || FAR.some((I) => Math.hypot(I.c[0] - c[0], I.c[2] - c[2]) < I.r + rr + 20)) continue;
    o.push({c, r: rr, depth: rr * (1.0 + r() * 0.5), seed: r() * 6, name: 'prov' + k}); }
  return o; })();
export const SKY_PROV = PROV;
/** a dense little town on an island: street strips + rows of cheap houses (+ towers in the middle when towers > 0) */
function townOn(bag: Bag, I: Isle, r: () => number, towers = 0, fill = 0.8, hole = 0) {
  const [cx, cy, cz] = I.c, sp = 10, rot = I.seed;
  const c = Math.cos(rot), s = Math.sin(rot), W = (lx: number, lz: number): [number, number] => [cx + lx * c + lz * s, cz - lx * s + lz * c];
  const inside = (lx: number, lz: number, m: number) => { const [x, z] = W(lx, lz), th = Math.atan2(z - cz, x - cx); return Math.hypot(x - cx, z - cz) < rimR(I, th) * fill - m; };
  for (let lz = -I.r; lz <= I.r; lz += 2 * sp) { let a = -I.r, b = I.r; while (a < I.r && !inside(a, lz, 2)) a += 1; while (b > -I.r && !inside(b, lz, 2)) b -= 1; if (b - a < 6) continue;
    const [x, z] = W((a + b) / 2, lz); bag.add('pavers', wbox(b - a, 0.1, 3.2), x, cy + 0.02, z, rot); }
  for (let lz = -I.r; lz <= I.r; lz += sp) for (let lx = -I.r; lx <= I.r; lx += 8.5 + r() * 1.5) { const zz = lz + (Math.round(lz / sp) % 2 ? 0 : 0); if (Math.abs(((lz % (2 * sp)) + 2 * sp) % (2 * sp)) < 1) continue;
    if (!inside(lx, zz, 4.5)) continue; const [x, z] = W(lx, zz), dc = Math.hypot(x - cx, z - cz); if (dc < hole) continue; const face = (((Math.round(zz / sp) % 2) + 2) % 2) ? 0 : PI;
    if (towers && dc < I.r * 0.38) { if (r() < 0.75) towerBlock(bag, x, cy, z, rot, 7 + r() * 2, 7 + r() * 2, 14 + r() * towers * (1 - dc / (I.r * 0.38)), ['#e8eef4', '#cfd8e2', '#f4ead8', '#d8e2ea', '#bcd0e0'][Math.floor(r() * 5)]); continue; }
    if (r() < 0.12) { tree(bag, x, cy, z, 1.0 + r() * 0.4, Math.floor(r() * LEAF.length), r); continue; }
    farHouse(bag, x, cy, z, rot + face, 6.4 + r() * 1.2, 6.0, r() > 0.75 ? 3 : r() > 0.35 ? 2 : 1, WALLS[Math.floor(r() * WALLS.length)], ROOFS[Math.floor(r() * ROOFS.length)]); }
}

export function skySolids(): SBox[] {
  const o: SBox[] = [];
  for (const C of skyCottages()) { const h = C.floors * 2.8 + 2.8; o.push([C.x - C.w / 2, C.x + C.w / 2, 0, h, C.z - C.d / 2, C.z + C.d / 2, 'cottage ' + C.idx]); }
  for (const T of skyTrees()) o.push([T.p[0] - 0.3, T.p[0] + 0.3, 0, 2.4 * T.s, T.p[2] - 0.3, T.p[2] + 0.3, 'tree']);
  o.push([WINDMILL[0] - 2.6, WINDMILL[0] + 2.6, 0, 9, WINDMILL[2] - 2.6, WINDMILL[2] + 2.6, 'windmill']);
  o.push([WELL[0] - 1.3, WELL[0] + 1.3, 0, 2.6, WELL[2] - 1.3, WELL[2] + 1.3, 'well']);
  return o;
}

// ------------------------------------------------------------------ textures
function skyTex() {
  const [c, g] = cv(2048, 1024), r = R(19);
  const grd = g.createLinearGradient(0, 0, 0, 1024);
  for (const [k, col] of [[0, '#1f5cc8'], [0.22, '#3a7ee0'], [0.4, '#78aef0'], [0.47, '#b6d6f6'], [0.5, '#e4f0fa'], [0.53, '#f6f8fa'], [1, '#dfe8f2']] as [number, string][]) grd.addColorStop(k, col);
  g.fillStyle = grd; g.fillRect(0, 0, 2048, 1024);
  const sx = 1250, sy = 300, gl = g.createRadialGradient(sx, sy, 4, sx, sy, 380); gl.addColorStop(0, 'rgba(255,255,244,1)'); gl.addColorStop(0.06, 'rgba(255,250,226,0.9)'); gl.addColorStop(0.25, 'rgba(255,240,210,0.3)'); gl.addColorStop(1, 'rgba(255,240,210,0)');
  g.fillStyle = gl; g.fillRect(sx - 400, sy - 400, 800, 800);
  for (let k = 0; k < 26; k++) { const x = r() * 2048, y = 120 + r() * 340, w = 70 + r() * 200;   // high wisps
    for (let j = 0; j < 6; j++) { g.fillStyle = `rgba(255,255,255,${0.12 + r() * 0.22})`; g.beginPath(); g.ellipse(x + (r() - 0.5) * w * 1.8, y + (r() - 0.5) * w * 0.12, w * (0.5 + r() * 0.5), w * (0.04 + r() * 0.05), 0, 0, 7); g.fill(); } }
  const t = ctex(c); t.wrapS = THREE.RepeatWrapping; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t;
}
export function signTex(text: string, bg: string, ink: string, w = 1024, h = 192, font = '"Archivo Black", "Arial Black", Arial, sans-serif') {
  const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineWidth = 9; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = ink; let fs = 104; g.font = `400 ${fs}px ${font}`; while (g.measureText(text).width > w - 90) { fs -= 4; g.font = `400 ${fs}px ${font}`; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); return ctex(c);
}
/** the rule sign: weathered wood, red paint */
export function ruleSignTex() {
  const [c, g] = cv(1024, 640), r = R(8); g.fillStyle = '#c9a774'; g.fillRect(0, 0, 1024, 640);
  for (let y = 0; y < 640; y += 128) { g.fillStyle = 'rgba(90,60,30,0.35)'; g.fillRect(0, y, 1024, 4); for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(110,75,40,${0.05 + r() * 0.1})`; g.fillRect(r() * 1024, y + r() * 124, 60 + r() * 200, 2); } }
  g.fillStyle = '#b8231e'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '400 92px "Archivo Black", "Arial Black", sans-serif'; g.fillText('NEVER', 512, 150); g.fillText('LOOK OVER', 512, 300); g.fillText('THE EDGE', 512, 450);
  g.font = '400 40px "Archivo Black", "Arial Black", sans-serif'; g.fillStyle = '#3a2a1a'; g.fillText('— SKYHAVEN TOWN COUNCIL —', 512, 570);
  g.strokeStyle = '#5a3a1e'; g.lineWidth = 14; g.strokeRect(10, 10, 1004, 620); return ctex(c);
}
export function clockTex() { const [c, g] = cv(256, 256); g.fillStyle = '#2a5a8a'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#fbf7ea'; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.fill();
  g.fillStyle = '#2a2a30'; for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI; g.fillRect(128 + Math.cos(a) * 92 - 5, 128 + Math.sin(a) * 92 - 5, 10, 10); }
  g.strokeStyle = '#2a2a30'; g.lineCap = 'round'; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 50, 128 - 22); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 - 8, 128 - 80); g.stroke();
  const t = ctex(c); return t; }
/** window-grid facade (white wall, tinted by the material colour). house: 1 cell = 3 m x 2.8 m; tower: 3 m x 3.5 m glass bands */
const _win: Record<string, THREE.Texture> = {};
export function winTex(tower: boolean) { const id = tower ? 't' : 'h'; if (_win[id]) return _win[id]; const [c, g] = cv(64, 64);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 64);
  if (tower) { g.fillStyle = '#5a7a9a'; g.fillRect(4, 10, 56, 44); g.fillStyle = '#8aaac8'; g.fillRect(4, 10, 56, 12); g.fillStyle = '#ffffff'; g.fillRect(31, 10, 2, 44); }
  else { g.fillStyle = '#e8e2d8'; g.fillRect(16, 14, 32, 36); g.fillStyle = '#4a5a6e'; g.fillRect(20, 18, 24, 28); g.fillStyle = '#ffffff'; g.fillRect(31, 18, 2, 28); g.fillRect(20, 31, 24, 2); }
  const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 3, tower ? 1 / 3.5 : 1 / 2.8); t.offset.set(0, tower ? 0 : -0.15); return (_win[id] = t); }
/** cheap far house (a box with window grid + gable roof): for big background neighbourhoods. front faces local -z, turned by ry */
export function farHouse(bag: Bag, x: number, y: number, z: number, ry: number, w: number, d: number, floors: number, wall: string, roof: string) {
  const h = floors * 2.8; bag.add('fwall:' + wall, wbox(w, h, d), x, y + h / 2, z, ry); bag.add('roof:' + roof, gableRoof(w, d, Math.min(2.6, d * 0.38), 0.4), x, y + h, z, ry); }
/** cheap tower block (glass bands + roof cap + a little roof box) */
export function towerBlock(bag: Bag, x: number, y: number, z: number, ry: number, w: number, d: number, h: number, col: string) {
  bag.add('tower:' + col, wbox(w, h, d), x, y + h / 2, z, ry); bag.add('trim', wbox(w + 0.4, 0.6, d + 0.4), x, y + h + 0.3, z, ry); bag.add('stone', wbox(w * 0.4, 1.8, d * 0.4), x, y + h + 1.5, z, ry); }
export function stripeTex(a: string, b: string) { const [c, g] = cv(256, 64); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 32, 0, 32, 64); } return ctex(c); }
/** waterfall: soft vertical streaks, scrolls down */
function fallTex() {
  const [c, g] = cv(256, 512), r = R(3); g.fillStyle = 'rgba(210,235,250,0.55)'; g.fillRect(0, 0, 256, 512);
  for (let k = 0; k < 220; k++) { const x = r() * 256, y = r() * 512, h = 40 + r() * 160; g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.5})`; g.fillRect(x, y, 1.5 + r() * 3, h); g.fillRect(x, y - 512, 1.5 + r() * 3, h); }
  const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// ------------------------------------------------------------------ builders
/** island body: grass cap, grass lip, dirt band, faceted rock strata to a tip (+ boulders + hanging vines); local to I.c */
export function islandBody(bag: Bag, I: Isle, keys = {grass: 'isleGrass', lip: 'isleLip', dirt: 'isleDirt', rockA: 'rockA', rockB: 'rockB', vine: 'vine'}) {
  const N = Math.max(36, Math.round(I.r * 2.2)), r = R(Math.round(I.seed * 1000) + 7), [cx, cy, cz] = I.c;
  const ring = (y: number, k: number, jit: number) => Array.from({length: N}, (_, i) => { const th = i / N * 2 * PI, rr = rimR(I, th) * k * (1 + (r() - 0.5) * jit);
    return new THREE.Vector3(cx + Math.cos(th) * rr, cy + y + (r() - 0.5) * jit * 2, cz + Math.sin(th) * rr); });
  const band = (key: string, A: THREE.Vector3[], B: THREE.Vector3[]) => { const pos: number[] = [], uv: number[] = [];
    for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = A[i], b = A[j], c = B[j], d = B[i];
      for (const p of [a, d, c, a, c, b]) { pos.push(p.x, p.y, p.z); uv.push(Math.atan2(p.z - cz, p.x - cx) * I.r * 0.5, p.y); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); bag.add(key, g, 0, 0, 0); };
  // grass cap (fan), world UVs
  { const top = ring(0, 1, 0), pos: number[] = [], uv: number[] = [];
    for (let i = 0; i < N; i++) { const a = top[i], b = top[(i + 1) % N]; for (const p of [new THREE.Vector3(cx, cy, cz), b, a]) { pos.push(p.x, cy, p.z); uv.push(p.x * 0.5, p.z * 0.5); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); bag.add(keys.grass, g, 0, 0, 0);
    const lip = ring(-0.55, 1.012, 0.004); band(keys.lip, top.map((p) => new THREE.Vector3(p.x, cy, p.z)), lip);
    const d1 = ring(-1.7, 0.985, 0.02); band(keys.dirt, lip, d1);
    let prev = d1; const L = Math.max(5, Math.round(I.depth / 2.6));
    for (let k = 1; k <= L; k++) { const u = k / L, y = -1.7 - I.depth * Math.pow(u, 1.15), kk = Math.max(0.02, (1 - Math.pow(u, 0.75)) * (0.98 - 0.08 * u)), cur = ring(y, kk, 0.07 + 0.05 * u);
      if (k === L) cur.forEach((p) => { p.set(cx + (p.x - cx) * 0.15, cy + y - 0.8, cz + (p.z - cz) * 0.15); });
      band(k % 2 ? keys.rockA : keys.rockB, prev, cur); prev = cur; }
    // boulders stuck in the underside, vines hanging from the rim
    for (let k = 0; k < Math.round(I.r * 0.9); k++) { const th = r() * 2 * PI, u = 0.1 + r() * 0.5, y = -1.7 - I.depth * Math.pow(u, 1.15), rr = rimR(I, th) * (1 - Math.pow(u, 0.75)) * 0.98;
      bag.add(r() > 0.5 ? keys.rockA : keys.rockB, new THREE.IcosahedronGeometry(0.6 + r() * I.r * 0.05, 0), cx + Math.cos(th) * rr, cy + y, cz + Math.sin(th) * rr, r() * 3, r() * 3); }
    for (let k = 0; k < Math.round(I.r * 1.4); k++) { const th = r() * 2 * PI, rr = rimR(I, th) * 0.995, h = 1.2 + r() * (2 + I.r * 0.08);
      bag.add(keys.vine, new THREE.ConeGeometry(0.07 + r() * 0.06, h, 5), cx + Math.cos(th) * rr, cy - 0.5 - h / 2, cz + Math.sin(th) * rr, 0, PI); } }
}
/** lollipop tree */
export function tree(bag: Bag, x: number, y: number, z: number, s: number, c: number, r: () => number) {
  bag.add('bark', new THREE.CylinderGeometry(0.13 * s, 0.2 * s, 2.2 * s, 8), x, y + 1.1 * s, z);
  for (const [bx, by, bz, br] of [[0, 2.9, 0, 1.25], [0.7, 2.5, 0.2, 0.85], [-0.65, 2.55, -0.15, 0.9], [0.1, 3.55, 0.1, 0.8]]) bag.add('leaf' + ((c + (br < 0.9 ? 1 : 0)) % LEAF.length), new THREE.IcosahedronGeometry(br * s * (0.92 + r() * 0.16), 1), x + bx * s, y + by * s, z + bz * s);
}
/** a cottage (front faces local -z; ry turns it). labels collects sign planes */
export function cottage(bag: Bag, labels: Label[], C: Cottage, y0 = 0) {
  const cs = Math.cos(C.ry), sn = Math.sin(C.ry), put = (key: string, g: THREE.BufferGeometry, lx: number, ly: number, lz: number, ry = 0, rx = 0) => bag.add(key, g, C.x + lx * cs + lz * sn, y0 + ly, C.z - lx * sn + lz * cs, C.ry + ry, rx);
  const at = (lx: number, ly: number, lz: number): V3 => [C.x + lx * cs + lz * sn, y0 + ly, C.z - lx * sn + lz * cs];
  const hF = 2.8, h = C.floors * hF, F = -C.d / 2, wall = 'siding:' + C.wall;
  put(wall, wbox(C.w, h, C.d), 0, 0.35 + h / 2, 0); put('stone', wbox(C.w + 0.14, 0.4, C.d + 0.14), 0, 0.15, 0);
  put('roof:' + C.roof, gableRoof(C.w, C.d, 2.4, 0.5), 0, 0.35 + h, 0);
  put('stone', wbox(0.8, 2.0, 0.8), C.w * 0.28, 0.35 + h + 1.6, C.d * 0.22);
  for (const sx of [-1, 1]) put('trim', wbox(0.18, h, 0.18), sx * C.w / 2, 0.35 + h / 2, F - 0.02);
  if (C.shop) { const sw = C.w - 1.2;   // shop front: big window, awning, fascia sign
    put('paint:' + C.shop[1], wbox(sw + 0.2, 0.6, 0.16), 0, 0.65, F - 0.09); put('glass', wbox(sw - 1.6, 1.6, 0.06), 0.6, 1.75, F - 0.04);
    put('door:' + C.shop[1], wbox(1.0, 2.2, 0.1), -sw / 2 + 0.7, 1.45, F - 0.06); put('paint:' + C.shop[1], wbox(sw + 0.3, 0.6, 0.14), 0, 3.0, F - 0.09);
    labels.push({tex: signTex(C.shop[0], C.shop[2], C.shop[1]), w: sw - 0.3, h: 0.46, p: at(0, 3.0, F - 0.17), ry: C.ry + PI});
    labels.push({tex: stripeTex(C.shop[1], '#f6f2e8'), w: -1, h: 0, p: at(0, 2.5, F - 0.55), ry: C.ry + PI, rx: -1.0, geo: new THREE.PlaneGeometry(sw + 0.3, 1.1), rep: Math.round((sw + 0.3) / 0.6)}); }
  else { put('trim', wbox(1.25, 2.45, 0.12), 0, 1.6, F - 0.05); put('door:' + C.door, wbox(0.95, 2.1, 0.1), 0, 1.4, F - 0.1); put('brass', new THREE.SphereGeometry(0.05, 8, 6), 0.32, 1.4, F - 0.17);
    put('trim', wbox(1.6, 0.12, 0.7), 0, 2.75, F - 0.35); }   // little door canopy
  for (let f = C.shop ? 1 : 0; f < C.floors; f++) for (const wx of [-C.w * 0.3, C.w * 0.3]) { const wy = 1.85 + f * hF;
    put('trim', wbox(1.2, 1.4, 0.1), wx, wy, F - 0.04); put('glass', wbox(0.98, 1.18, 0.06), wx, wy, F - 0.08); put('trim', wbox(0.06, 1.18, 0.1), wx, wy, F - 0.1); put('trim', wbox(0.98, 0.06, 0.1), wx, wy, F - 0.1);
    for (const sx of [-1, 1]) put('shutter:' + C.door, wbox(0.34, 1.3, 0.07), wx + sx * 0.8, wy, F - 0.05);
    put('planter', wbox(1.2, 0.22, 0.28), wx, wy - 0.82, F - 0.18);   // window box + flowers
    for (let k = 0; k < 5; k++) put(['flowerR', 'flowerY', 'flowerP'][(k + C.idx) % 3], new THREE.IcosahedronGeometry(0.1, 0), wx - 0.46 + k * 0.23, wy - 0.62, F - 0.18); }
  // side windows
  for (const sx of [-1, 1]) { put('trim', wbox(0.1, 1.2, 1.1), sx * (C.w / 2 + 0.04), 1.85, 0); put('glass', wbox(0.06, 1.0, 0.88), sx * (C.w / 2 + 0.07), 1.85, 0); }
}
export type Label = {tex: THREE.Texture; w: number; h: number; p: V3; ry: number; rx?: number; geo?: THREE.BufferGeometry; rep?: number};
/** fence ring along an island rim (posts + 2 rails), skipping angular gaps */
function fenceRing(bag: Bag, I: Isle, gaps: [number, number][], inset = FENCE_IN) {
  const n = Math.round(rimR(I, 0) * 2 * PI / 2.2); let prev: V3 | null = null;
  for (let i = 0; i <= n; i++) { const th = i / n * 2 * PI - PI, gap = gaps.some(([a, b]) => th > a && th < b);
    if (gap) { prev = null; continue; } const p = rimPt(I, th, inset); bag.add('post', wbox(0.14, 1.1, 0.14), p[0], p[1] + 0.55, p[2]);
    if (prev) { const dx = p[0] - prev[0], dz = p[2] - prev[2], L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz);
      for (const y of [0.55, 0.98]) bag.add('rail', wbox(0.07, 0.09, L), (p[0] + prev[0]) / 2, p[1] + y, (p[2] + prev[2]) / 2, ry); }
    prev = p; }
}
function build() {
  const bag = new Bag(), r = R(31); for (let k = 0; k < 9; k++) r();
  const labels: Label[] = [];
  // ---- islands
  islandBody(bag, MAIN); islandBody(bag, SCHOOL); islandBody(bag, GRANNY);
  for (const I of PROV) islandBody(bag, I, {grass: 'isleGrassFar', lip: 'isleLip', dirt: 'isleDirt', rockA: 'rockA', rockB: 'rockB', vine: 'vine'});
  for (const I of FAR) islandBody(bag, I, {grass: 'isleGrassFar', lip: 'isleLip', dirt: 'isleDirt', rockA: 'rockA', rockB: 'rockB', vine: 'vine'});
  // ---- MAIN: street, plaza, well, cottages, lamps, bunting, windmill, fence, lookout + sign
  bag.add('pavers', wbox(70, 0.12, 5), 0, 0, 0);                                                      // top 0.06
  bag.add('pavers', new THREE.CylinderGeometry(8, 8, 0.14, 40), 0, 0.01, 0);                           // plaza (top 0.08)
  bag.add('stone', new THREE.CylinderGeometry(1.15, 1.25, 0.9, 20), WELL[0], 0.5, WELL[2]); bag.add('water', new THREE.CylinderGeometry(0.95, 0.95, 0.05, 20), WELL[0], 0.9, WELL[2]);
  for (const sx of [-1, 1]) bag.add('post', wbox(0.14, 1.9, 0.14), WELL[0] + sx * 1.05, 1.85, WELL[2]); bag.add('roof:#c8423a', gableRoof(2.6, 1.6, 0.8, 0.15), WELL[0], 2.75, WELL[2]);
  for (const C of skyCottages()) { cottage(bag, labels, C); if (Math.abs(C.z) < 9 && !C.shop) { const L = Math.abs(C.z) - C.d / 2 - 2.6; bag.add('pavers', wbox(1.1, 0.06, L), C.x, 0.025, Math.sign(C.z) * (2.55 + L / 2)); } }
  // back lanes in front of the second rows 
  for (const sd of [-1, 1]) { bag.add('pavers', wbox(sd < 0 ? 58 : 62, 0.1, 3.0), sd < 0 ? -3 : -1, 0.0, sd * 13); }
  // town hall clock tower (behind the ridge) + chapel steeple (over its door)
  { const tz = -9.6, y0 = 0.35 + 5.6; bag.add('siding:#f6efe0', wbox(2.8, 5.4, 2.8), 0, y0 + 2.7, tz); bag.add('trim', wbox(3.1, 0.3, 3.1), 0, y0 + 5.4, tz);
    bag.add('roof:#2a5a8a', new THREE.ConeGeometry(2.4, 3.2, 4), 0, y0 + 7.0, tz, PI / 4); bag.add('brass', new THREE.SphereGeometry(0.22, 10, 8), 0, y0 + 8.7, tz);
    labels.push({tex: clockTex(), w: 1.9, h: 1.9, p: [0, y0 + 3.6, tz + 1.43], ry: 0}); }
  { const sz = 4.5 + 1.3, y1 = 0.35 + 2.8 + 2.4; bag.add('siding:#fbfaf6', wbox(2.2, y1 + 1.6, 2.2), 0, (y1 + 1.6) / 2, sz); bag.add('trim', wbox(2.4, 0.25, 2.4), 0, y1 + 1.6, sz);
    bag.add('roof:#4a4f5a', new THREE.ConeGeometry(1.5, 4.2, 4), 0, y1 + 1.6 + 2.1, sz, PI / 4); bag.add('brass', new THREE.CylinderGeometry(0.05, 0.05, 1.1, 6), 0, y1 + 6.1, sz); bag.add('brass', wbox(0.6, 0.08, 0.08), 0, y1 + 6.3, sz);
    bag.add('trim', wbox(1.0, 1.3, 0.1), 0, y1 - 0.2, sz - 1.12); bag.add('glass', wbox(0.75, 1.05, 0.06), 0, y1 - 0.2, sz - 1.16); }
  for (let x = -30; x <= 30; x += 10) for (const z of [-3.3, 3.3]) { if (Math.abs(x) < 8) continue;   // lamps (green iron, lantern heads)
    bag.add('iron', new THREE.CylinderGeometry(0.06, 0.09, 3.0, 8), x, 1.5, z); bag.add('lamp', wbox(0.3, 0.38, 0.3, 0.02), x, 3.2, z); bag.add('iron', new THREE.ConeGeometry(0.28, 0.26, 6), x, 3.5, z); }
  // bunting across the street (triangles on a sagging line)
  for (const x0 of [-26, -14, 14, 26]) { const n = 12; for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, z = -3.3 + 6.6 * u, y = 3.0 - 0.7 * Math.sin(u * PI);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.22, 0, 0, 0.22, 0, -0.45, 0], 3)); g.computeVertexNormals();
    bag.add(['flagR', 'flagY', 'flagB', 'flagG'][k % 4], g, x0, y, z); }
    bag.add('rope', new THREE.CylinderGeometry(0.012, 0.012, 6.8, 4), x0, 2.75, 0, 0, PI / 2); }
  // windmill (cap + blades drawn by <SkyTown> so they turn)
  { const [x, , z] = WINDMILL; bag.add('stone', new THREE.CylinderGeometry(1.9, 2.5, 7.2, 12), x, 3.6, z); bag.add('roof:#2f6fb0', new THREE.ConeGeometry(2.3, 2.2, 12), x, 8.3, z);
    bag.add('door:#7a4a2a', wbox(1.0, 1.9, 0.1), x + 2.4, 1.0, z, PI / 2); bag.add('trim', wbox(0.1, 0.8, 0.7), x + 2.15, 4.4, z); }
  // fence round the rim (gap where the bridge starts)
  fenceRing(bag, MAIN, [[dirMS - 0.035, dirMS + 0.035]]);
  // bridge anchor posts on both islands
  for (const [P, I] of [[BRIDGE_A, MAIN], [BRIDGE_B, SCHOOL]] as [V3, Isle][]) { const ry = BRIDGE_RY;
    for (const s of [-1, 1]) { const x = P[0] + Math.cos(ry) * s * 1.05, z = P[2] - Math.sin(ry) * s * 1.05; bag.add('post', wbox(0.26, 2.2, 0.26), x, P[1] + 1.1, z); bag.add('post', wbox(0.34, 0.2, 0.34), x, P[1] + 2.25, z); }
    bag.add('pavers', wbox(2.4, 0.08, 3.2), P[0] - Math.sin(ry) * (I === MAIN ? 1.6 : -1.6), P[1] + 0.04, P[2] - Math.cos(ry) * (I === MAIN ? 1.6 : -1.6), ry); }
  // zip rope towers + the rope
  for (const P of [ZIP_A, ZIP_B]) { const y0 = P === ZIP_A ? 0 : SCHOOL.c[1]; for (const [dx, dz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) bag.add('post', wbox(0.16, P[1] - y0 + 0.4, 0.16), P[0] + dx, y0 + (P[1] - y0 + 0.4) / 2, P[2] + dz);
    bag.add('wood', wbox(1.6, 0.12, 1.6), P[0], P[1] - 1.6, P[2]); bag.add('wood', wbox(1.5, 0.1, 1.5), P[0], P[1] + 0.45, P[2]); }
  { const n = 30; for (let k = 0; k < n; k++) { const a = zipPt(k / n), b = zipPt((k + 1) / n), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz);
      const cyl = new THREE.CylinderGeometry(0.025, 0.025, L, 5); cyl.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize()));
      bag.add('rope', cyl, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); } }
  // lookout: a little stone platform + bench + the rule sign
  { const [x, , z] = LOOKOUT; bag.add('pavers', new THREE.CylinderGeometry(3.2, 3.2, 0.12, 28), x, 0.0, z - 1.0);
    const [sx, , sz] = SIGN_P, ry = LOOK_RY;
    for (const s of [-1, 1]) bag.add('post', wbox(0.16, 2.3, 0.16), sx + Math.cos(ry) * s * 0.95, 1.15, sz - Math.sin(ry) * s * 0.95);
    labels.push({tex: ruleSignTex(), w: 2.2, h: 1.38, p: [sx - Math.sin(ry) * 0.1, 1.6, sz - Math.cos(ry) * 0.1], ry: ry + PI});
    bag.add('wood', wbox(2.3, 1.48, 0.08), sx, 1.6, sz, ry);
    const bx = x - 3.2, bz = z - 2.6; bag.add('wood', wbox(1.8, 0.08, 0.5), bx, 0.5, bz, 0.3); for (const s of [-0.75, 0.75]) bag.add('iron', wbox(0.08, 0.5, 0.5), bx + s * Math.cos(0.3), 0.25, bz - s * Math.sin(0.3), 0.3); }
  // trees, bushes, flowers on the main island
  for (const T of skyTrees()) tree(bag, T.p[0], 0, T.p[2], T.s, T.c, r);
  for (let k = 0; k < 90; k++) { const th = r() * 2 * PI, rr = (0.25 + 0.75 * Math.sqrt(r())) * (rimR(MAIN, th) - 3), x = Math.cos(th) * rr, z = Math.sin(th) * rr;
    if (Math.abs(z) < 3.2 || Math.hypot(x, z) < 8.5 || skyCottages().some((C) => Math.abs(C.x - x) < C.w / 2 + 0.6 && Math.abs(C.z - z) < C.d / 2 + 0.6) || Math.hypot(x - WINDMILL[0], z - WINDMILL[2]) < 3.2 || Math.hypot(x - LOOKOUT[0], z - (LOOKOUT[2] - 1)) < 4) continue;
    if (k % 3) bag.add('leaf' + (k % LEAF.length), new THREE.IcosahedronGeometry(0.45 + r() * 0.35, 1), x, 0.3, z); else for (let j = 0; j < 5; j++) bag.add(['flowerR', 'flowerY', 'flowerP', 'flowerW'][(j + k) % 4], new THREE.IcosahedronGeometry(0.09, 0), x + (r() - 0.5) * 0.9, 0.12, z + (r() - 0.5) * 0.9); }
  // ---- SCHOOL island: brick school with a bell tower, flag, swings, fence
  { const [x, y, z] = SCHOOL.c;   // front faces the bridge
    const C: Cottage = {x: x + 2, z: z - 2, ry: Math.atan2(BRIDGE_B[0] - x, BRIDGE_B[2] - z) + PI, w: 12, d: 7.5, floors: 2, wall: '#e8c8a0', roof: '#c8423a', door: '#2f6fb0', idx: 99};
    cottage(bag, labels, C, y);
    const fx = C.x, fz = C.z; bag.add('brick:#a0482f', wbox(2.4, 4.0, 2.4), fx, y + 0.35 + 5.6 + 2.0, fz); bag.add('roof:#c8423a', new THREE.ConeGeometry(2.0, 2.4, 4), fx, y + 0.35 + 5.6 + 5.2, fz, PI / 4);
    bag.add('brass', new THREE.SphereGeometry(0.45, 12, 8), fx, y + 0.35 + 5.6 + 2.6, fz);
    labels.push({tex: signTex('SKY SCHOOL', '#f6f0e0', '#2f4a8a'), w: 4.6, h: 0.7, p: [C.x + Math.sin(C.ry + PI) * (C.d / 2 + 0.2), y + 3.6, C.z + Math.cos(C.ry + PI) * (C.d / 2 + 0.2)], ry: C.ry + PI});
    const px = x - 6, pz = z + 6; bag.add('iron', new THREE.CylinderGeometry(0.06, 0.06, 7, 8), px, y + 3.5, pz);
    for (const s of [-1, 1]) bag.add('iron', new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), px + 4 + s * 1.2, y + 1.2, pz - 3, 0, 0, s * 0.25); bag.add('iron', new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), px + 4, y + 2.45, pz - 3, 0, 0, PI / 2);
    fenceRing(bag, SCHOOL, [[dirMS + PI - 0.12 - 2 * PI, dirMS + PI + 0.12 - 2 * PI], [dirMS + PI - 0.12, dirMS + PI + 0.12]]);
    for (let k = 0; k < 9; k++) { const th = r() * 2 * PI, rr = (0.55 + 0.35 * r()) * rimR(SCHOOL, th); const tx = x + Math.cos(th) * rr, tz = z + Math.sin(th) * rr;
      if (Math.hypot(tx - C.x, tz - C.z) < 8.5 || Math.hypot(tx - BRIDGE_B[0], tz - BRIDGE_B[2]) < 5 || Math.hypot(tx - ZIP_B[0], tz - ZIP_B[2]) < 3) continue; tree(bag, tx, y, tz, 0.9 + r() * 0.3, k % LEAF.length, r); } }
  // ---- GRANNY's tiny island: one tiny cottage that fills it, a clothes line, a flower pot
  { const [x, y, z] = GRANNY.c; const C: Cottage = {x, z: z + 0.2, ry: Math.atan2(-x, -z) + PI, w: 3.6, d: 3.2, floors: 1, wall: '#f6c8b8', roof: '#7a4ab0', door: '#3a8a6a', idx: 7};
    cottage(bag, labels, C, y); bag.add('pot', new THREE.CylinderGeometry(0.22, 0.16, 0.32, 10), x + 1.9, y + 0.16, z - 1.4); bag.add('flowerR', new THREE.IcosahedronGeometry(0.2, 0), x + 1.9, y + 0.45, z - 1.4); }
  // ---- FAR islands: houses + trees (each gets 1-4 cottages, round trees), some waterfalls (drawn dynamic)
  for (const [k, I] of FAR.entries()) { const [x, y, z] = I.c, n = Math.max(1, Math.min(4, Math.floor(I.r / 6)));
    if (I.r < 15) for (let j = 0; j < n; j++) { const th = j / n * 2 * PI + I.seed, rr = n === 1 ? 0 : I.r * 0.42; const C: Cottage = {x: x + Math.cos(th) * rr, z: z + Math.sin(th) * rr, ry: -th + PI / 2, w: 6, d: 5.5, floors: (j + k) % 2 ? 2 : 1, wall: WALLS[(j + k * 3) % WALLS.length], roof: ROOFS[(j * 2 + k) % ROOFS.length], door: DOORS[k % DOORS.length], idx: 200 + k * 10 + j};
      cottage(bag, [], C, y); }
    for (let j = 0; j < Math.round(I.r * 0.5); j++) { const th = r() * 2 * PI, rr = (0.3 + 0.6 * r()) * rimR(I, th); tree(bag, x + Math.cos(th) * rr, y, z + Math.sin(th) * rr, 1.0 + r() * 0.5, j % LEAF.length, r); } }
  // ---- the PROVINCE: dense towns on the district islands; the capital gets towers + a palace dome
  for (const I of PROV) townOn(bag, I, r, I === CAPITAL ? 46 : I.r > 38 ? 18 : 0, 0.8, I === CAPITAL ? 20 : 0);
  { const [x, y, z] = CAPITAL.c; bag.add('stone', new THREE.CylinderGeometry(9, 10, 12, 24), x, y + 6, z); bag.add('roof:#d8a830', new THREE.SphereGeometry(8.6, 24, 12, 0, 2 * PI, 0, PI / 2), x, y + 12, z);
    for (const a of [0, 1, 2, 3]) { const tx = x + Math.cos(a * PI / 2 + 0.4) * 13, tz = z + Math.sin(a * PI / 2 + 0.4) * 13; bag.add('stone', new THREE.CylinderGeometry(2, 2.2, 22, 12), tx, y + 11, tz); bag.add('roof:#2a5a8a', new THREE.ConeGeometry(2.6, 6, 12), tx, y + 25, tz); } }
  // bigger near islands get a little neighbourhood too
  for (const I of FAR) if (I.r >= 15) townOn(bag, I, r, 0, 0.62);
  return {bag, labels};
}

// ------------------------------------------------------------------ materials
export function skyMats() {
  const base = materials(false), M: Record<string, THREE.Material> = {};
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.8, metalness: 0, ...o});
  const X: Record<string, () => THREE.Material> = {
    isleGrass: () => base('grass'), isleGrassFar: () => std({color: '#6aa84a', roughness: 1}), isleLip: () => std({color: '#5a9a3a', roughness: 1, flatShading: true, side: THREE.DoubleSide}),
    isleDirt: () => std({color: '#8a5a3a', roughness: 1, flatShading: true, side: THREE.DoubleSide}), rockA: () => std({color: '#8a7a6a', roughness: 1, flatShading: true, side: THREE.DoubleSide}), rockB: () => std({color: '#6f6458', roughness: 1, flatShading: true, side: THREE.DoubleSide}),
    vine: () => std({color: '#3f7a32', roughness: 1, flatShading: true}), pavers: () => base('brick:#b8a088'), wood: () => std({color: '#8a6038', roughness: 0.85}),
    rail: () => std({color: '#9a6a3e', roughness: 0.85}), post: () => std({color: '#6e4a2c', roughness: 0.9}), rope: () => std({color: '#c8a874', roughness: 0.95}),
    iron: () => std({color: '#2f4a3a', roughness: 0.45, metalness: 0.55}), water: () => std({color: '#3a7aa8', roughness: 0.08, metalness: 0.4}),
    flagR: () => std({color: '#e0453a', roughness: 0.7, side: THREE.DoubleSide}), flagY: () => std({color: '#f2c230', roughness: 0.7, side: THREE.DoubleSide}),
    flagB: () => std({color: '#3a7bd5', roughness: 0.7, side: THREE.DoubleSide}), flagG: () => std({color: '#4ab05a', roughness: 0.7, side: THREE.DoubleSide}),
    flowerW: () => std({color: '#f8f6f0', roughness: 0.6}),
  };
  LEAF.forEach((c, i) => { X['leaf' + i] = () => { const m = base('leaf').clone() as THREE.MeshStandardMaterial; m.color.set(c).multiplyScalar(1.2); return m; }; });
  return (key: string) => {
    if (M[key]) return M[key];
    const [k, col] = key.split(':');
    if (k === 'paint') return (M[key] = std({color: col, roughness: 0.45}));
    if (k === 'fwall') return (M[key] = std({color: col, roughness: 0.85, map: winTex(false)}));
    if (k === 'tower') return (M[key] = std({color: col, roughness: 0.35, metalness: 0.25, map: winTex(true)}));
    return (M[key] = X[key]?.() ?? base(key));
  };
}

const NO_CAST = ['pavers', 'isleGrass', 'isleGrassFar', 'flagR', 'flagY', 'flagB', 'flagG', 'rope'];
/** the whole static sky world (no clouds, no dome: <CloudSea>, <SkyDome>). t = seconds (windmill, waterfalls) */
export const SkyTown: React.FC<{t?: number; far?: boolean}> = ({t = 0, far = true}) => {
  const objs = useMemo(() => {
    const {bag, labels} = build(), get = skyMats(), out: THREE.Object3D[] = [];
    for (const [key, list] of bag.parts) { const g = mergeGeometries(list, false); if (!g) continue; g.computeBoundingSphere();
      const m = new THREE.Mesh(g, get(key)); m.castShadow = !NO_CAST.includes(key); m.receiveShadow = true; m.userData.key = key; out.push(m); }
    for (const L of labels) { const geo = L.geo ?? new THREE.PlaneGeometry(L.w, L.h); const tex = L.tex; if (L.rep) { tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(L.rep / 8, 1); }
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: tex, roughness: 0.75, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}));
      m.position.set(...L.p); m.rotation.set(L.rx ?? 0, L.ry, 0, 'YXZ'); m.castShadow = true; m.receiveShadow = true; out.push(m); }
    // windmill blades (turn with t)
    const blades = new THREE.Group(), bm = new THREE.MeshStandardMaterial({color: '#f4ead8', roughness: 0.8}), fm = new THREE.MeshStandardMaterial({color: '#7a4a2a', roughness: 0.85});
    for (let k = 0; k < 4; k++) { const arm = new THREE.Group(); arm.rotation.z = k * PI / 2; const s = new THREE.Mesh(wbox(0.16, 5.2, 0.12), fm); s.position.y = 2.6; const sail = new THREE.Mesh(wbox(1.2, 3.8, 0.04), bm); sail.position.set(0.68, 3.2, 0.06);
      s.castShadow = sail.castShadow = true; arm.add(s, sail); blades.add(arm); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.5, 12), fm); hub.rotation.x = PI / 2; blades.add(hub);
    blades.position.set(WINDMILL[0] + 2.55, 7.2, WINDMILL[2]); blades.rotation.y = PI / 2; out.push(blades);
    // waterfalls: main (west rim, from a stream), school (south), 4 far islands
    const ft = fallTex(), falls: THREE.Mesh[] = [];
    const addFall = (I: Isle, th: number, w: number, h: number) => { const p = rimPt(I, th, -0.1, -0.2), tx = ft.clone(); tx.needsUpdate = true; tx.repeat.set(w / 3, h / 12);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 1, 1), new THREE.MeshStandardMaterial({map: tx, transparent: true, opacity: 0.85, roughness: 0.3, depthWrite: false, side: THREE.DoubleSide, emissive: '#cfe6f6', emissiveIntensity: 0.25}));
      m.position.set(p[0] + Math.cos(th) * 0.5, p[1] - h / 2, p[2] + Math.sin(th) * 0.5); m.rotation.y = -th + PI / 2; m.renderOrder = 2; falls.push(m); out.push(m); };
    addFall(MAIN, PI * 0.82, 3.2, 70); addFall(SCHOOL, PI * 0.45, 1.8, 50);
    for (const I of FAR.filter((_, k) => k % 4 === 1)) addFall(I, I.seed, Math.max(1.4, I.r * 0.18), 40 + I.r * 2);
    // stream from the main island's waterfall back toward town (shallow blue strip)
    { const p = rimPt(MAIN, PI * 0.82, 0.2), q = rimPt(MAIN, PI * 0.82, 14), dx = p[0] - q[0], dz = p[2] - q[2], L = Math.hypot(dx, dz);
      const sg = new THREE.PlaneGeometry(2.4, L); sg.rotateX(-PI / 2); sg.rotateY(Math.atan2(dx, dz));
      const m = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({color: '#4a9ac8', roughness: 0.1, metalness: 0.3, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3}));
      m.position.set((p[0] + q[0]) / 2, 0.035, (p[2] + q[2]) / 2); m.receiveShadow = true; out.push(m); }
    return {out, blades, falls};
  }, []);
  objs.blades.rotation.set(0, PI / 2, t * 0.55, 'YXZ');
  for (const f of objs.falls) (f.material as THREE.MeshStandardMaterial).map!.offset.y = t * 0.9;
  return <>{objs.out.filter((o) => far || !String(o.userData.key ?? '').endsWith('Far')).map((o, i) => <primitive key={i} object={o} />)}</>;
};

/** sky dome (follows the camera so it never hits the far plane) */
export const SkyDome: React.FC<{cam: THREE.Vector3; r?: number}> = ({cam, r = 1300}) => {
  const dome = useMemo(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 24), new THREE.MeshBasicMaterial({map: skyTex(), side: THREE.BackSide, fog: false, depthWrite: false})); m.renderOrder = -10; m.rotation.y = PI * 0.25; return m; }, [r]);
  dome.position.copy(cam);
  return <primitive object={dome} />;
};

/** the cloud sea: a soft base plane + thousands of instanced puffs (top ~y). Centred near c (follows the camera in x/z, snapped to 40 m). */
export const CloudSea: React.FC<{y?: number; c?: THREE.Vector3; n?: number; t?: number; under?: boolean}> = ({y = -42, c, n = 2200, t = 0, under = false}) => {
  const obj = useMemo(() => {
    const grp = new THREE.Group(), r = R(555);
    const mat = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 1, emissive: '#dfe9f6', emissiveIntensity: under ? 0.02 : 0.07});
    const base = new THREE.Mesh(new THREE.PlaneGeometry(5000, 5000), new THREE.MeshStandardMaterial({color: under ? '#b8c4d2' : '#e6edf6', roughness: 1, emissive: '#e8f0f8', emissiveIntensity: under ? 0.04 : 0.12, side: THREE.DoubleSide}));
    base.rotation.x = -PI / 2; base.position.y = under ? 4 : -4; grp.add(base);
    // puffs in CLUSTERS (cauliflower cumulus): a dense carpet near the islands, low rolling banks further out, a few modest towers far away
    const g = new THREE.IcosahedronGeometry(1, 3), im = new THREE.InstancedMesh(g, mat, n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
    let i = 0; const sg = under ? 1 : -1;
    while (i < n) { const a = r() * 2 * PI, far = i > n * 0.72, tower = far && r() > 0.9, d = far ? 520 + r() * 700 : 15 + Math.pow(r(), 0.85) * 520, base = far ? 14 + r() * 16 : 4.5 + r() * 7, k = 4 + Math.floor(r() * 5);
      const cx = Math.cos(a) * d, cz = Math.sin(a) * d;
      for (let j = 0; j < k && i < n; j++, i++) { const ang = r() * 2 * PI, rr = j === 0 ? 0 : base * (0.7 + r() * 0.9), s = base * (j === 0 ? 1.15 : 0.55 + r() * 0.45), lift = (tower ? base * (0.4 + r() * 1.2) : base * (0.1 + r() * 0.35)) * (j === 0 ? 1.1 : 0.7);
        P.set(cx + Math.cos(ang) * rr, sg * (r() * 3) - sg * lift * 0 + (under ? -lift * 0.6 : lift * 0.45), cz + Math.sin(ang) * rr);
        S.set(s * (1.05 + r() * 0.35), s * (tower ? 0.85 : 0.6 + r() * 0.25), s * (1.0 + r() * 0.35)); Q.setFromEuler(new THREE.Euler(0, r() * PI, 0)); M.compose(P, Q, S); im.setMatrixAt(i, M); } }
    im.instanceMatrix.needsUpdate = true; im.receiveShadow = true; grp.add(im);
    return grp; }, [n, under]);
  obj.position.set(c ? Math.round(c.x / 40) * 40 + t * 0.6 : t * 0.6, y, c ? Math.round(c.z / 40) * 40 : 0);
  return <primitive object={obj} />;
};

/** hot-air balloons drifting far off (decor) */
export const Balloons: React.FC<{t: number}> = ({t}) => {
  const obj = useMemo(() => { const grp = new THREE.Group(), cols = [['#e0453a', '#f2c230'], ['#3a7bd5', '#f4f1ea'], ['#4ab05a', '#f2a830']];
    cols.forEach(([a, b], i) => { const g = new THREE.Group(), env = new THREE.SphereGeometry(4, 16, 12); env.scale(1, 1.2, 1);
      const m1 = new THREE.MeshStandardMaterial({color: a, roughness: 0.6}), m2 = new THREE.MeshStandardMaterial({color: b, roughness: 0.6});
      const e = new THREE.Mesh(env, m1); e.position.y = 6; g.add(e); const band = new THREE.Mesh(new THREE.CylinderGeometry(4.02, 3.5, 1.4, 16, 1, true), m2); band.position.y = 5.0; g.add(band);
      const bk = new THREE.Mesh(wbox(1.2, 1.0, 1.2), new THREE.MeshStandardMaterial({color: '#8a6038', roughness: 0.9})); g.add(bk);
      for (const [dx, dz] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) { const rp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 4), m2); rp.position.set(dx * 1.6, 1.8, dz * 1.6); g.add(rp); }
      g.userData.i = i; grp.add(g); });
    return grp; }, []);
  const P: V3[] = [[-110, 22, -140], [150, 30, 60], [-60, 14, 160]];
  obj.children.forEach((g, i) => { const [x, y, z] = P[i]; g.position.set(x + t * (0.8 + i * 0.3), y + Math.sin(t * 0.4 + i) * 0.8, z); });
  return <primitive object={obj} />;
};

/** the drifting bakery island (top at p.y); the hut's counter faces +z (the main island's north rim) */
export const BakeryIsland: React.FC<{p: V3; ry?: number}> = ({p, ry}) => {
  const obj = useMemo(() => {
    const bag = new Bag(), labels: Label[] = [], I: Isle = {c: [0, 0, 0], r: BAKERY_R, depth: 9, seed: 3.3, name: 'bakery'};
    islandBody(bag, I);
    const C: Cottage = {x: 0, z: -0.6, ry: PI, w: 5.2, d: 4.2, floors: 1, wall: '#f6e2c0', roof: '#d07a2a', door: '#c8423a', shop: ['BAKERY', '#c8703a', '#fff2dc'], idx: 3};
    cottage(bag, labels, C);
    bag.add('wood', wbox(3.4, 0.72, 0.55), 0.5, 0.36, 2.75); for (let k = 0; k < 5; k++) bag.add('bread', new THREE.CapsuleGeometry(0.09, 0.3, 4, 8), -0.55 + k * 0.4, 0.81, 2.75, 0, 0, PI / 2);
    bag.add('basket', new THREE.CylinderGeometry(0.35, 0.28, 0.3, 12), 2.6, 0.15, 1.5);
    for (let k = 0; k < 4; k++) bag.add('flowerY', new THREE.IcosahedronGeometry(0.12, 0), -2.4 + k * 0.25, 0.12, 2.6);
    const get = skyMats(), grp = new THREE.Group();
    const extra: Record<string, THREE.Material> = {bread: new THREE.MeshStandardMaterial({color: '#c8843a', roughness: 0.7}), basket: new THREE.MeshStandardMaterial({color: '#9a6a3a', roughness: 0.9})};
    for (const [key, list] of bag.parts) { const g = mergeGeometries(list, false); if (!g) continue; const m = new THREE.Mesh(g, extra[key] ?? get(key)); m.castShadow = !NO_CAST.includes(key); m.receiveShadow = true; grp.add(m); }
    for (const L of labels) { const geo = L.geo ?? new THREE.PlaneGeometry(L.w, L.h); const tex = L.tex; if (L.rep) { tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(L.rep / 8, 1); }
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: tex, roughness: 0.75, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2})); m.position.set(...L.p); m.rotation.set(L.rx ?? 0, L.ry, 0, 'YXZ'); grp.add(m); }
    return grp; }, []);
  obj.position.set(...p); obj.rotation.y = ry ?? Math.atan2(-p[0], -p[2]);   // the counter faces the main island
  return <primitive object={obj} />;
};

/** the rope bridge between the main and the school island. sway: m at mid span; missing: plank indices gone; kick: 0..1 per plank lift (wind) */
export const RopeBridge: React.FC<{sway?: number; t?: number; wind?: number}> = ({sway = 0, t = 0, wind = 0}) => {
  const N = Math.round(BRIDGE_LEN / 0.42);
  const obj = useMemo(() => {
    const grp = new THREE.Group(), pm = new THREE.MeshStandardMaterial({color: '#9a6a3e', roughness: 0.9}), pm2 = new THREE.MeshStandardMaterial({color: '#7e5432', roughness: 0.9}), rm = new THREE.MeshStandardMaterial({color: '#c8a874', roughness: 0.95});
    const planks: THREE.Mesh[] = []; for (let i = 0; i < N; i++) { const m = new THREE.Mesh(wbox(1.9, 0.07, 0.34), i % 3 ? pm : pm2); m.castShadow = m.receiveShadow = true; planks.push(m); grp.add(m); }
    const segs = 40, ropes: THREE.Mesh[][] = [];
    for (let k = 0; k < 4; k++) { const row: THREE.Mesh[] = []; for (let i = 0; i < segs; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 5), rm); m.castShadow = true; row.push(m); grp.add(m); } ropes.push(row); }
    const hang: THREE.Mesh[] = []; for (let i = 0; i < N; i += 3) for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 4), rm); m.userData = {i, s}; hang.push(m); grp.add(m); }
    return {grp, planks, ropes, hang}; }, [N]);
  const ry = BRIDGE_RY, up = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3();
  const flutter = (u: number) => wind * 0.08 * Math.sin(t * 9 + u * 14) * Math.sin(u * PI);
  obj.planks.forEach((m, i) => { const u = (i + 0.5) / N, p = bridgePt(u, 0, sway + flutter(u)), q = bridgePt(Math.min(1, u + 0.01), 0, sway + flutter(u));
    m.position.set(p[0], p[1], p[2]); m.rotation.set(Math.atan2(q[1] - p[1], Math.hypot(q[0] - p[0], q[2] - p[2])) * -1, ry, wind * 0.15 * Math.sin(t * 7 + i), 'YXZ'); });
  // ropes: 2 hand ropes (1.05 m above the deck), 2 deck ropes
  const rope = (k: number) => (u: number): V3 => { const side = k % 2 ? 1 : -1, lift = k < 2 ? 1.05 + 0.25 * Math.sin(u * PI) * 0 : -0.02, p = bridgePt(u, side * 1.05, sway * (k < 2 ? 1.15 : 1) + flutter(u), lift); return p; };
  obj.ropes.forEach((row, k) => { const f = rope(k); row.forEach((m, i) => { const a = f(i / row.length), b = f((i + 1) / row.length); A.set(...a); B.set(...b); D.subVectors(B, A);
    m.position.copy(A).addScaledVector(D, 0.5); m.scale.set(1, D.length(), 1); m.quaternion.setFromUnitVectors(up, D.normalize()); }); });
  obj.hang.forEach((m) => { const {i, s} = m.userData as {i: number; s: number}, u = (i + 0.5) / N; A.set(...bridgePt(u, s * 1.05, sway + flutter(u), 0)); B.set(...bridgePt(u, s * 1.05, sway * 1.15 + flutter(u), 1.05)); D.subVectors(B, A);
    m.position.copy(A).addScaledVector(D, 0.5); m.scale.set(1, D.length(), 1); m.quaternion.setFromUnitVectors(up, D.normalize()); });
  return <primitive object={obj.grp} />;
};

/** puffs of cloud streaming past a point (falling through a cloud layer). rise = metres the puffs have moved up (fall distance) */
export const CloudRush: React.FC<{c: V3; rise: number; n?: number; r?: number; h?: number; dense?: number; cam?: {x: number; y: number; z: number}}> = ({c, rise, n = 140, r = 14, h = 60, dense = 1, cam}) => {
  const obj = useMemo(() => { const rr = R(12), mat = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 1, emissive: '#eef4fa', emissiveIntensity: 0.45, transparent: true, opacity: 0.92, depthWrite: false});
    const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), mat, n); const seeds = Array.from({length: n}, () => [rr(), rr(), rr(), rr()]); im.renderOrder = 3; return {im, seeds, mat}; }, [n]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
  obj.seeds.forEach(([a, b, d, e], i) => { const ang = a * 2 * PI, rad = 2.5 + b * r, y = ((d * h + rise) % h) - h / 2, s = 1.6 + e * 4.5;
    P.set(c[0] + Math.cos(ang) * rad, c[1] + y, c[2] + Math.sin(ang) * rad);
    // keep the camera corridor clear: puffs near the camera -> subject segment shrink away smoothly (the clouds part for the lens)
    let k = 1; if (cam) { const ax = cam.x, ay = cam.y, az = cam.z, bx = c[0] - ax, by = c[1] - ay, bz = c[2] - az, L2 = bx * bx + by * by + bz * bz || 1;
      const q = Math.min(1, Math.max(0, ((P.x - ax) * bx + (P.y - ay) * by + (P.z - az) * bz) / L2)), dx = P.x - ax - bx * q, dy = P.y - ay - by * q, dz = P.z - az - bz * q;
      const clear = Math.hypot(dx, dy, dz) - s * 1.3 - 0.6; k = Math.min(1, Math.max(0.001, clear / 2.5)); k = k * k * (3 - 2 * k); }
    S.set(s * 1.3 * k, s * 0.9 * k, s * 1.2 * k); Q.identity(); M.compose(P, Q, S); obj.im.setMatrixAt(i, M); });
  obj.im.instanceMatrix.needsUpdate = true; obj.mat.opacity = 0.92 * dense;
  return <primitive object={obj.im} />;
};
