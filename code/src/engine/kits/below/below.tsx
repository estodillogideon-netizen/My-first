// ENGINE kit below (2026-12-05, 07_sky_town): the TOWN UNDER THE CLOUDS — sunny, green, everyone who ever "fell" lives here.
// Drawn at X0 (2 km east of the sky town, so the two worlds never share solids). Local layout (x, z relative to X0):
// a road ring round a big central PARK (lawn, cross paths, a huge oak on the round plaza, a pond with a stone rim, a white gazebo,
// a little ball field with two goals, picnic blankets), SHOPS along the north road (awnings), family houses with picket fences on the
// other three sides, a FARM to the west (crop rows, red barn, silo, fences, haystacks — the story draws the landing haystack),
// woods + hills all round. Above: the CLOUD CEILING (y 150) with a wide hole to the north, and through it the ISLANDS — birdcages
// hanging on chains (the twist; <CagedIslands>).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Bag, wbox, gableRoof, materials} from '../suburb/suburb';
import {islandBody, cottage, tree, skyMats, signTex, farHouse, towerBlock, LEAF, MAIN, SCHOOL, GRANNY, type Cottage, type Label, type Isle} from '../sky/sky';

type V3 = [number, number, number];
type SBox = [number, number, number, number, number, number, string];
const PI = Math.PI;
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
export const X0 = 2000;
export const BW = {road: {n: -34, s: 34, w: -48, e: 48, half: 3}, park: [-44, 44, -30, 30] as [number, number, number, number], ceil: 150};
export const OAK: V3 = [X0 + 0, 0, 0];
export const POND: V3 = [X0 - 22, 0, 13];
export const GAZEBO: V3 = [X0 + 25, 0, -15];
export const FIELD: V3 = [X0 + 26, 0, 12];          // ball field centre (goals at x +-9)
export const BARN: V3 = [X0 - 100, 0, -8];
export const HAY: V3 = [X0 - 74, 0, 16];            // the landing haystack (story draws it so it can squash)
export const HAYS: V3[] = [[X0 - 82, 0, 24], [X0 - 92, 0, 27], [X0 - 88, 0, 11], [X0 - 79, 0, 4]];
export const WT: [number, number] = [74, -62];   // water tower (local x, z)
export const PICNIC: V3[] = [[X0 - 10, 0, -14], [X0 - 21, 0, -6], [X0 - 4, 0, -22], [X0 - 30, 0, -16]];
/** the hole in the cloud ceiling and the islands above it (local to X0) */
export const HOLE = {x: X0 + 0, z: -70, r: 135};
export const ISLE_Y = 232;
const up = (I: Isle, dz: number): Isle => ({...I, c: [X0 + I.c[0], ISLE_Y + I.c[1], I.c[2] + dz], name: I.name + '_up'});
export const UP_MAIN = up(MAIN, -78), UP_SCHOOL = up(SCHOOL, -78), UP_GRANNY = up(GRANNY, -78);

export type BHome = Cottage & {fence: boolean};
const BWALLS = ['#fff2c8', '#c8ecf0', '#ffd0c0', '#d8f0b8', '#d8d0f8', '#fff8e8', '#ffe08a', '#f8c8e0', '#c0e0c8'];
const BROOFS = ['#3a6ac8', '#d04a3a', '#2f9a7a', '#e08a2a', '#6a4ac0', '#c83a6a'];
const BDOORS = ['#d04a3a', '#3a6ac8', '#2f9a7a', '#f2c230', '#6a4ac0'];
const BSHOPS: [string, string, string][] = [['ICE CREAM', '#e06a92', '#fff4f8'], ['GROCER', '#3a8a4a', '#f4f1ea'], ['BOOKS', '#2a4a8a', '#f4f1ea'], ['CAFE', '#7a4a2a', '#f4ead8'],
  ['FLOWERS', '#c83a6a', '#fff0f4'], ['TOYS', '#f2a830', '#3a2a1a'], ['BARBER', '#c8323a', '#ffffff'], ['POST', '#2f6fb0', '#f4f1ea']];
export const CHURCH_Z = -58;
/** the STREET GRID of the town below (local coords). east-west streets at z = +-34 + 40k, north-south at x = +-48 + 40k, the AVENUE along z = 0 */
export const GRID = {lim: 435, ew: [] as number[], ns: [] as number[]};
for (let k = 0; 34 + 40 * k < GRID.lim - 10; k++) GRID.ew.push(34 + 40 * k, -34 - 40 * k);
for (let k = 0; 48 + 40 * k < GRID.lim - 10; k++) GRID.ns.push(48 + 40 * k, -48 - 40 * k);
const inFarm = (x: number, z: number) => x < -56 && x > -215 && Math.abs(z) < 70;
const inPark = (x: number, z: number) => Math.abs(x) < 51 && Math.abs(z) < 37;
const inDT = (x: number, z: number, m = 0) => x > 180 - m && x < 300 + m && z > -96 - m && z < 96 + m;
export type Lot = {x: number; z: number; ry: number; w: number; floors: number; wall: string; roof: string; fence: boolean; full: boolean; tree: boolean};
let _lots: Lot[] | null = null;
export function streetLots(): Lot[] {
  if (_lots) return _lots; const r = R(3131), o: Lot[] = []; for (let k = 0; k < 9; k++) r();
  for (const gz of GRID.ew) for (const sd of [-1, 1]) { const z = gz + sd * 10.5;
    for (let x = -GRID.lim; x < GRID.lim; x += 11 + r() * 2) { const w = 7 + r() * 1.6;
      if (Math.hypot(x, z) > GRID.lim - 8 || Math.abs(x) < 66 && Math.abs(z) < 53 || Math.abs(z) < 14 || inFarm(x, z) || riverD(x, z) < 18 || inDT(x, z, 8) ||
        GRID.ns.some((gx) => Math.abs(x - gx) < 4.5 + w / 2 + 1) || Math.hypot(x, z - CHURCH_Z) < 13 || Math.hypot(x - WT[0], z - WT[1]) < 10) continue;
      const full = Math.hypot(x, z) < 175;
      o.push({x, z, ry: sd < 0 ? PI : 0, w, floors: r() > 0.8 ? 3 : r() > 0.4 ? 2 : 1, wall: BWALLS[Math.floor(r() * BWALLS.length)], roof: BROOFS[Math.floor(r() * BROOFS.length)], fence: r() > 0.4, full, tree: !full && r() < 0.1}); } }
  return (_lots = o);
}
let _homes: BHome[] | null = null;
export function belowHomes(): BHome[] {
  if (_homes) return _homes; const r = R(2718), o: BHome[] = []; let i = 0, s = 0; for (let k = 0; k < 9; k++) r();
  const row = (x0: number, x1: number, f: (x: number, w: number, d: number) => [number, number, number], shops: boolean, d0 = 7) => { for (let x = x0; x < x1;) { const w = 7 + Math.floor(r() * 3) * 0.9, d = d0;
    const [cx, cz, ry] = f(x + w / 2, w, d), shop = shops && s < BSHOPS.length ? BSHOPS[s++] : undefined;
    o.push({x: X0 + cx, z: cz, ry, w, d, floors: shop ? (r() > 0.4 ? 2 : 1) : r() > 0.5 ? 2 : 1, wall: BWALLS[i % BWALLS.length], roof: BROOFS[(i * 2 + 1) % BROOFS.length], door: BDOORS[i % BDOORS.length], shop, idx: i++, fence: !shop}); x += w + (shop ? 0.6 : 3 + r() * 2); } };
  row(-44, 44, (x, w, d) => [x, BW.road.n - 3 - 2.4 - d / 2, PI], true);                     // north: shops facing the park (+z)
  row(-44, 44, (x, w, d) => [x, BW.road.s + 3 + 4.0 + d / 2, 0], false);                    // south: houses facing the park (-z)
  row(-28, 28, (z, w, d) => [BW.road.e + 3 + 4.0 + d / 2, z, -PI / 2], false);              // east: facing -x
  row(-28, 28, (z, w, d) => [BW.road.w - 3 - 4.0 - d / 2, z, PI / 2], false);               // west: facing +x
  // landmark: the church (north of the shops, faces the park)
  o.push({x: X0 + 0, z: CHURCH_Z, ry: PI, w: 7, d: 12, floors: 1, wall: '#fbfaf6', roof: '#4a4f5a', door: '#c8423a', idx: i++, fence: false});
  // the houses on the street grid near the park are full cottages (close shots); the rest are drawn cheap by province()
  for (const L of streetLots()) if (L.full) o.push({x: X0 + L.x, z: L.z, ry: L.ry, w: L.w, d: 7, floors: L.floors, wall: L.wall, roof: L.roof, door: BDOORS[i % BDOORS.length], idx: i++, fence: L.fence});
  return (_homes = o);
}
type Tree = {p: V3; s: number; c: number};
let _trees: Tree[] | null = null;
export function belowTrees(): Tree[] {
  if (_trees) return _trees; const r = R(161), o: Tree[] = []; for (let k = 0; k < 9; k++) r();
  const clear = (x: number, z: number) => Math.abs(x) < 2.2 || Math.abs(z) < 2.2 || Math.hypot(x, z) < 9 || Math.hypot(x - (POND[0] - X0), z - POND[2]) < 11 || Math.hypot(x - (GAZEBO[0] - X0), z - GAZEBO[2]) < 6 ||
    (Math.abs(x - (FIELD[0] - X0)) < 13 && Math.abs(z - FIELD[2]) < 9) || PICNIC.some((p) => Math.hypot(x - (p[0] - X0), z - p[2]) < 4.5);
  for (let k = 0; k < 400 && o.length < 34; k++) { const x = -41 + r() * 82, z = -27 + r() * 54; if (clear(x, z) || o.some((t) => Math.hypot(t.p[0] - X0 - x, t.p[2] - z) < 6)) continue; o.push({p: [X0 + x, 0, z], s: 1.1 + r() * 0.6, c: Math.floor(r() * LEAF.length)}); }
  return (_trees = o);
}
export function belowSolids(): SBox[] {
  const o: SBox[] = [];
  for (const H of belowHomes()) { const h = H.floors * 2.8 + 2.8, hw = Math.abs(Math.sin(H.ry)) > 0.5 ? H.d / 2 : H.w / 2, hd = Math.abs(Math.sin(H.ry)) > 0.5 ? H.w / 2 : H.d / 2; o.push([H.x - hw, H.x + hw, 0, h, H.z - hd, H.z + hd, 'home ' + H.idx]); }
  for (const T of belowTrees()) o.push([T.p[0] - 0.35, T.p[0] + 0.35, 0, 2.6 * T.s, T.p[2] - 0.35, T.p[2] + 0.35, 'tree']);
  o.push([OAK[0] - 1.0, OAK[0] + 1.0, 0, 5, OAK[2] - 1.0, OAK[2] + 1.0, 'oak']);
  o.push([GAZEBO[0] - 3.4, GAZEBO[0] + 3.4, 0, 5.5, GAZEBO[2] - 3.4, GAZEBO[2] + 3.4, 'gazebo']);
  o.push([BARN[0] - 7, BARN[0] + 7, 0, 10, BARN[2] - 5, BARN[2] + 5, 'barn']);
  for (const h of HAYS) o.push([h[0] - 1.6, h[0] + 1.6, 0, 2.6, h[2] - 1.6, h[2] + 1.6, 'haystack']);
  return o;
}

// ------------------------------------------------------------------ textures
function skyTexBelow() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d')!;
  const grd = g.createLinearGradient(0, 0, 0, 1024); for (const [k, col] of [[0, '#3a78d0'], [0.3, '#6aa2e6'], [0.46, '#a8cdf2'], [0.5, '#dceaf6'], [1, '#c8d8b8']] as [number, string][]) grd.addColorStop(k, col);
  g.fillStyle = grd; g.fillRect(0, 0, 2048, 1024); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function checkTex(a: string, b: string) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 16, j * 16, 16, 16); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// ------------------------------------------------------------------ builders
function haystack(bag: Bag, x: number, z: number, s = 1) {
  bag.add('hay', new THREE.SphereGeometry(1.6 * s, 14, 10, 0, 2 * PI, 0, PI / 2), x, 0, z); bag.add('hay', new THREE.CylinderGeometry(1.6 * s, 1.7 * s, 0.5 * s, 14), x, 0.2 * s, z);
  bag.add('hayDark', new THREE.ConeGeometry(0.5 * s, 0.6 * s, 10), x, 1.75 * s, z);
}
function picketFence(bag: Bag, a: [number, number], b: [number, number]) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz), n = Math.max(2, Math.round(L / 0.3));
  for (let k = 0; k <= n; k++) { const u = k / n; bag.add('fence', wbox(0.1, 0.8, 0.05), a[0] + dx * u, 0.4, a[1] + dz * u, ry + PI / 2); }
  for (const y of [0.28, 0.6]) bag.add('fence', wbox(0.04, 0.07, L), (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, ry);
}
export const HILL0 = 460;
/** ground height (local x, z): flat plain inside HILL0, rolling hills beyond */
export const hgt = (x: number, z: number) => { const d = Math.hypot(x, z); if (d <= HILL0) return 0; const k = Math.min(1, (d - HILL0) / 300); return k * k * (26 + 18 * Math.sin(x * 0.011 + 1) + 12 * Math.sin(z * 0.016 + 2)); };
/** the river (west of the farm): centre x at z, and distance from it */
export const riverX = (z: number) => -300 + 26 * Math.sin(z / 90) + 12 * Math.sin(z / 37 + 1);
export const riverD = (x: number, z: number) => Math.abs(x - riverX(z));
export const DOWNTOWN = {x0: 180, x1: 300, z0: -96, z1: 96};
function province(bag: Bag, r: () => number) {
  const X = (x: number) => X0 + x, G = 40, LIM = HILL0 - 25;
  // river ribbon + banks
  { const pos: number[] = [], N = 240, W = 11; for (let i = 0; i < N; i++) { const z0 = -LIM - 60 + i / N * (2 * LIM + 120), z1 = -LIM - 60 + (i + 1) / N * (2 * LIM + 120), a0 = riverX(z0), a1 = riverX(z1);
      pos.push(a0 - W, 0, z0, a1 - W, 0, z1, a1 + W, 0, z1, a0 - W, 0, z0, a1 + W, 0, z1, a0 + W, 0, z0); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); bag.add('waterB', g, X(0), 0.04, 0);
    const b: number[] = []; for (let i = 0; i < N; i++) { const z0 = -LIM - 60 + i / N * (2 * LIM + 120), z1 = -LIM - 60 + (i + 1) / N * (2 * LIM + 120), a0 = riverX(z0), a1 = riverX(z1);
      for (const sd of [-1, 1]) { const p0 = a0 + sd * W, p1 = a1 + sd * W, q0 = a0 + sd * (W + 2.5), q1 = a1 + sd * (W + 2.5); b.push(p0, 0, z0, p1, 0, z1, q1, 0, z1, p0, 0, z0, q1, 0, z1, q0, 0, z0); } }
    const gb = new THREE.BufferGeometry(); gb.setAttribute('position', new THREE.Float32BufferAttribute(b, 3)); gb.computeVertexNormals(); bag.add('pathB', gb, X(0), 0.03, 0); }
  // ---- STREETS: asphalt, centre dashes, sidewalks (gaps at crossings), bridges over the river
  const road = (horiz: boolean, c: number, a0: number, a1: number, ok: (u: number) => boolean, W = 7, yTop = 0.025, cross: number[] = []) => {
    const put = (key: string, u0: number, u1: number, off: number, w: number, h: number, y: number) => { const L = u1 - u0, m = (u0 + u1) / 2; if (L < 0.5) return;
      if (horiz) bag.add(key, wbox(L, h, w), X(m), y, c + off); else bag.add(key, wbox(w, h, L), X(c + off), y, m); };
    let s0: number | null = null;
    for (let u = a0; u <= a1 + 2; u += 2) { const good = u <= a1 && ok(u);
      if (good && s0 === null) s0 = u; if (!good && s0 !== null) { const e = u - 2;
        put('asphalt', s0, e, 0, W, 0.05, yTop - 0.025);
        for (let d = Math.ceil(s0 / 8) * 8; d < e - 3; d += 8) put('paintW', d, d + 3, 0, 0.16, 0.012, yTop + 0.004);
        // sidewalks, broken where another street crosses
        const cuts = cross.filter((q) => q > s0! - 6 && q < e + 6).sort((p, q) => p - q); let w0 = s0;
        for (const q of [...cuts, e + 99]) { const w1 = Math.min(e, q - 5.5); if (w1 - w0 > 1) for (const sd of [-1, 1]) put('pavers', w0, w1, sd * (W / 2 + 1.1), 2.2, 0.12, 0.03); w0 = q + 5.5; }
        s0 = null; } }
  };
  const halfOf = (c: number) => Math.sqrt(Math.max(0, LIM * LIM - c * c));
  const okBase = (x: number, z: number) => Math.hypot(x, z) < LIM && !inFarm(x, z) && !inPark(x, z) && !inDT(x, z, -1);
  for (const gz of GRID.ew) { const h = halfOf(gz); road(true, gz, -h, h, (x) => okBase(x, gz) && !(Math.abs(gz) === 34 && Math.abs(x) < 51), 7, 0.025, GRID.ns); }
  for (const gx of GRID.ns) { const h = halfOf(gx); road(false, gx, -h, h, (z) => okBase(gx, z) && !(Math.abs(gx) === 48 && Math.abs(z) < 37) && Math.abs(z) > 5, 7, 0.03, [...GRID.ew, 0]); }
  // the AVENUE (z = 0) right through the city, wider, double dashes, from the river bridge in the west to downtown in the east
  road(true, 0, -LIM, LIM, (x) => Math.abs(x) > 51 && Math.hypot(x, 0) < LIM, 10, 0.035, GRID.ns);
  for (const gz of [...GRID.ew, 0]) { const x = riverX(gz); for (const sd of [-1, 1]) { bag.add('stoneB', wbox(28, 0.9, 0.35), X(x), 0.45, gz + sd * (gz === 0 ? 5.4 : 3.9)); }
    bag.add('stoneB', wbox(26, 0.6, gz === 0 ? 10.6 : 7.6), X(x), -0.28, gz); }
  // ---- houses on the lots (far ones cheap; near ones are full cottages in belowHomes)
  for (const L of streetLots()) { if (L.full) continue; if (L.tree) { tree(bag, X(L.x), 0, L.z, 1.1 + r() * 0.5, Math.floor(r() * LEAF.length), r); continue; }
    farHouse(bag, X(L.x), 0, L.z, L.ry, L.w, 7, L.floors, L.wall, L.roof); }
  // ---- DOWNTOWN: city blocks (streets every 30 m), one tower per block on a paved lot, tallest in the middle
  const cx = (DOWNTOWN.x0 + DOWNTOWN.x1) / 2, DX = [180, 210, 240, 270, 300], DZ = [-90, -60, -30, 30, 60, 90];
  for (const x of DX) road(false, x, -96, 96, (z) => Math.abs(z) > 5, 8, 0.03, [...DZ, 0]);
  for (const z of DZ) road(true, z, 176, 304, () => true, 8, 0.025, DX);
  for (let bx = 0; bx < 4; bx++) for (let bz = 0; bz < 6; bz++) { const x = 195 + bx * 30, z = [-75, -45, -15, 15, 45, 75][bz];
    bag.add('pavers', wbox(21, 0.12, 21), X(x), 0.03, z); const k = 1 - Math.min(1, Math.hypot((x - cx) / 70, z / 110)), h = 14 + k * 72 * (0.55 + r() * 0.55);
    towerBlock(bag, X(x), 0.09, z, 0, 13 + r() * 4, 13 + r() * 4, h, ['#e8eef4', '#cfd8e2', '#f4ead8', '#d8e2ea', '#bcd0e0', '#f0e0c8'][Math.floor(r() * 6)]); }
}
function build() {
  const bag = new Bag(), r = R(47), labels: Label[] = []; for (let k = 0; k < 9; k++) r();
  const X = (x: number) => X0 + x;
  // ---- ground: lawn everywhere, rolling hills beyond 170 m (displaced ring), far mountains
  bag.add('grassB', wbox(420, 0.1, 420), X(0), -0.05, 0);
  { const g = new THREE.RingGeometry(HILL0, 1600, 160, 40); g.rotateX(-PI / 2); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, hgt(x, z) - 0.3); }
    g.computeVertexNormals(); bag.add('hillB', g, X(0), 0, 0); }
  { const g = new THREE.CircleGeometry(HILL0 + 0.5, 128); g.rotateX(-PI / 2); bag.add('hillB', g, X(0), -0.05, 0); }
  // ---- roads + curbs + sidewalks (asphalt top 0.02, sidewalks top 0.09)
  const RD = BW.road;
  for (const z of [RD.n, RD.s]) { bag.add('asphalt', wbox(2 * RD.e + 6, 0.04, 6), X(0), 0.0, z); for (const s of [-1, 1]) bag.add('pavers', wbox(2 * RD.e + 12, 0.12, 2.4), X(0), 0.03, z + s * 4.2); }
  for (const x of [RD.w, RD.e]) { bag.add('asphalt', wbox(6, 0.04, RD.s - RD.n - 6), X(x), 0.0, 0); for (const s of [-1, 1]) bag.add('pavers', wbox(2.4, 0.12, RD.s - RD.n - 10.8), X(x + s * 4.2), 0.03, 0); }
  for (let x = -44; x < 46; x += 6) for (const z of [RD.n, RD.s]) bag.add('paintW', wbox(3, 0.012, 0.14), X(x), 0.026, z);
  // country road west to the farm + a lane east
  // ---- PARK: cross paths, round plaza + the OAK, pond, gazebo, ball field goals, picnic blankets, benches, lamps, flower beds
  bag.add('pathB', wbox(2.6, 0.1, 58), X(0), 0.0, 0); bag.add('pathB', wbox(86, 0.1, 2.6), X(0), 0.025, 0);
  bag.add('pathB', new THREE.CylinderGeometry(8.5, 8.5, 0.12, 48), X(0), 0.0, 0);
  bag.add('stoneB', new THREE.CylinderGeometry(3.4, 3.6, 0.5, 32), OAK[0], 0.25, OAK[2]); bag.add('soil', new THREE.CylinderGeometry(3.15, 3.15, 0.08, 32), OAK[0], 0.5, OAK[2]);
  { const [x, , z] = OAK; bag.add('barkB', new THREE.CylinderGeometry(0.75, 1.15, 5.2, 14), x, 2.6, z);   // the huge oak
    for (const [bx, by, bz, rr] of [[1.6, 4.8, 0.4, 0.32], [-1.5, 5.0, -0.3, 0.3], [0.2, 5.2, 1.6, 0.28], [-0.3, 5.0, -1.6, 0.28]]) bag.add('barkB', new THREE.CylinderGeometry(rr * 0.6, rr, 3.2, 8), x + bx, by, z + bz, 0, bz * 0.4, -bx * 0.35);
    for (const [bx, by, bz, br] of [[0, 8.6, 0, 4.6], [3.4, 7.4, 1.0, 3.2], [-3.3, 7.6, -0.8, 3.3], [0.8, 7.2, 3.4, 3.0], [-0.6, 7.3, -3.4, 3.0], [2.4, 9.6, -2.0, 2.6], [-2.2, 9.8, 2.0, 2.6], [0.3, 10.8, 0.2, 2.6]])
      bag.add('leaf' + Math.floor(r() * LEAF.length), new THREE.IcosahedronGeometry(br * (0.92 + r() * 0.16), 1), x + bx, by, z + bz); }
  { const [x, , z] = POND; const g = new THREE.CylinderGeometry(8, 8, 0.06, 40); g.scale(1.25, 1, 0.85); bag.add('waterB', g, x, 0.03, z);
    const rim = new THREE.TorusGeometry(8.05, 0.32, 8, 48); rim.rotateX(PI / 2); rim.scale(1.25, 1, 0.85); bag.add('stoneB', rim, x, 0.12, z);
    for (let k = 0; k < 7; k++) { const a = k / 7 * 2 * PI; bag.add('lily', new THREE.CylinderGeometry(0.45, 0.45, 0.03, 12), x + Math.cos(a) * 5.2 * 1.25 * (0.4 + (k % 3) * 0.2), 0.075, z + Math.sin(a) * 5.2 * 0.85 * (0.4 + (k % 3) * 0.2)); } }
  { const [x, , z] = GAZEBO; bag.add('trim', new THREE.CylinderGeometry(3.4, 3.4, 0.45, 8), x, 0.22, z);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI + PI / 8; bag.add('trim', new THREE.CylinderGeometry(0.12, 0.12, 3.0, 8), x + Math.cos(a) * 3.0, 1.95, z + Math.sin(a) * 3.0); }
    bag.add('roof:#d04a3a', new THREE.ConeGeometry(4.1, 2.2, 8), x, 4.55, z, PI / 8); bag.add('trim', new THREE.CylinderGeometry(3.6, 3.6, 0.25, 8), x, 3.45, z, PI / 8); bag.add('brass', new THREE.SphereGeometry(0.22, 10, 8), x, 5.75, z); }
  { const [x, , z] = FIELD; for (const s of [-1, 1]) { const gx = x + s * 9; for (const dz of [-1.4, 1.4]) bag.add('fence', new THREE.CylinderGeometry(0.06, 0.06, 1.3, 8), X(0) - X0 + gx, 0.65, z + dz);
      bag.add('fence', new THREE.CylinderGeometry(0.06, 0.06, 2.8, 8), gx, 1.3, z, 0, PI / 2); }
    for (const [a, b] of [[-11, 11]]) { bag.add('paintW', wbox(b - a, 0.012, 0.1), x, 0.006, z - 6.5); bag.add('paintW', wbox(b - a, 0.012, 0.1), x, 0.006, z + 6.5); } }
  const blanket = [checkTex('#d84a3a', '#fff4e8'), checkTex('#3a7bd5', '#f4f8ff'), checkTex('#f2c230', '#fffaf0'), checkTex('#4ab05a', '#f4fff0')];
  PICNIC.forEach((p, k) => { labels.push({tex: blanket[k % 4], w: 2.6, h: 2.0, p: [p[0], 0.035, p[2]], ry: k * 0.5, rx: -PI / 2}); bag.add('basket', new THREE.CylinderGeometry(0.28, 0.22, 0.32, 12), p[0] + 0.9, 0.2, p[2] + 0.5); });
  for (const [x, z, ry] of [[-6, 6.2, 0], [6, 6.2, 0], [-6, -6.2, PI], [6, -6.2, PI], [-20, 3, 0], [20, -3, PI]] as [number, number, number][]) {
    bag.add('wood', wbox(1.8, 0.08, 0.5), X(x), 0.5, z, ry); bag.add('wood', wbox(1.8, 0.5, 0.08), X(x), 0.8, z + (ry ? -0.25 : 0.25), ry, ry ? 0.15 : -0.15); for (const sx of [-0.75, 0.75]) bag.add('iron', wbox(0.08, 0.5, 0.55), X(x + sx), 0.25, z); }
  for (const [x, z] of [[-4, 9.5], [4, 9.5], [-4, -9.5], [4, -9.5], [-30, 3], [30, 3], [-30, -3], [30, -3], [-40, 26], [40, -26], [40, 26], [-40, -26]]) { bag.add('iron', new THREE.CylinderGeometry(0.06, 0.09, 3.2, 8), X(x), 1.6, z); bag.add('lamp', wbox(0.3, 0.38, 0.3, 0.02), X(x), 3.35, z); }
  for (let k = 0; k < 16; k++) { const a = k / 16 * 2 * PI; for (let j = 0; j < 3; j++) bag.add(['flowerR', 'flowerY', 'flowerP', 'flowerW'][(k + j) % 4], new THREE.IcosahedronGeometry(0.12, 0), X(Math.cos(a) * (6.8 + j * 0.3)), 0.12, Math.sin(a) * (6.8 + j * 0.3)); }
  for (const T of belowTrees()) tree(bag, T.p[0], 0, T.p[2], T.s, T.c, r);
  // ---- homes + shops (picket fences in front of the houses)
  for (const H of belowHomes()) { cottage(bag, labels, H);
    if (H.fence) { const c = Math.cos(H.ry), s = Math.sin(H.ry), F = -H.d / 2 - 3.2, W = H.w / 2 + 1.0, P = (lx: number, lz: number): [number, number] => [H.x + lx * c + lz * s, H.z - lx * s + lz * c];
      picketFence(bag, P(-W, F), P(-0.8, F)); picketFence(bag, P(0.8, F), P(W, F)); const a = P(0, -H.d / 2 - 0.2), b = P(0, F), dx = b[0] - a[0], dz = b[1] - a[1];
      bag.add('pathB', wbox(1.1, 0.06, Math.hypot(dx, dz)), (a[0] + b[0]) / 2, 0.03, (a[1] + b[1]) / 2, Math.atan2(dx, dz)); } }
  // ---- church steeple (front of the church, faces the park) + water tower
  { const x = X(0), z = CHURCH_Z + 6 - 1.3, y1 = 0.35 + 2.8 + 2.4; bag.add('siding:#fbfaf6', wbox(2.4, y1 + 2.2, 2.4), x, (y1 + 2.2) / 2, z); bag.add('trim', wbox(2.6, 0.25, 2.6), x, y1 + 2.2, z);
    bag.add('roof:#4a4f5a', new THREE.ConeGeometry(1.6, 5, 4), x, y1 + 2.2 + 2.5, z, PI / 4); bag.add('brass', new THREE.CylinderGeometry(0.05, 0.05, 1.2, 6), x, y1 + 7.3, z); bag.add('brass', wbox(0.65, 0.08, 0.08), x, y1 + 7.5, z); }
  { const x = X(WT[0]), z = WT[1]; for (const [dx, dz] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]]) bag.add('iron', new THREE.CylinderGeometry(0.16, 0.2, 14, 8), x + dx, 7, z + dz);
    bag.add('silo', new THREE.CylinderGeometry(4, 4, 5, 24), x, 16.5, z); bag.add('roof:#d04a3a', new THREE.ConeGeometry(4.3, 2.4, 24), x, 20.2, z);
    labels.push({tex: signTex('SUNNYVALE', '#ffffff', '#3a6ac8'), w: 5.2, h: 1.1, p: [x, 16.5, z + 4.05], ry: 0}); }
  // ---- FARM (west): crop rows, red barn, silo, fences, haystacks
  for (let k = 0; k < 22; k++) bag.add(k % 2 ? 'crop' : 'cropY', wbox(40, 0.35, 1.2), X(-128), 0.17, -48 + k * 1.6);
  for (let k = 0; k < 16; k++) bag.add(k % 2 ? 'crop' : 'soil', wbox(1.1, 0.3, 30), X(-138 + k * 1.5), 0.15, 34);
  { const [x, , z] = BARN; bag.add('barnRed', wbox(14, 6.5, 10), x, 3.25, z); bag.add('roof:#5a3a30', gableRoof(14, 10, 4.2, 0.5), x, 6.5, z);
    bag.add('trim', wbox(0.3, 6.5, 0.3), x - 7, 3.25, z + 5.0); bag.add('trim', wbox(0.3, 6.5, 0.3), x + 7, 3.25, z + 5.0);
    bag.add('door:#7a1f1f', wbox(4.4, 4.6, 0.12), x + 7.06, 2.3, z, PI / 2); bag.add('trim', wbox(0.12, 4.8, 0.2), x + 7.1, 2.4, z, PI / 2, 0, 0.0);
    for (const a of [0.78, -0.78]) bag.add('trim', wbox(0.15, 6.2, 0.1), x + 7.14, 2.3, z, PI / 2, 0, a);
    bag.add('silo', new THREE.CylinderGeometry(2.4, 2.4, 11, 20), x - 3, 5.5, z - 8); bag.add('roof:#3a6ac8', new THREE.SphereGeometry(2.45, 20, 10, 0, 2 * PI, 0, PI / 2), x - 3, 11, z - 8); }
  for (const h of HAYS) haystack(bag, h[0], h[2], 0.95 + r() * 0.2);
  // ---- the PROVINCE: suburbs on a road grid, the river, downtown towers, woods + hills beyond
  province(bag, r);
  for (let k = 0; k < 700; k++) { const a = r() * 2 * PI, d = HILL0 - 30 + Math.pow(r(), 0.8) * 560, x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(z) < 6 && Math.abs(x) < 210) continue;
    tree(bag, X(x), hgt(x, z) - 0.6, z, 1.4 + r() * 1.3, Math.floor(r() * LEAF.length), r); }
  for (let k = 0; k < 160; k++) { const x = -150 - r() * 60, z = -200 + r() * 400; if (Math.abs(z) < 70 || riverD(x, z) < 14) continue; tree(bag, X(x), 0, z, 1.3 + r() * 1.0, Math.floor(r() * LEAF.length), r); }
  { const C: Cottage = {x: X(-210), z: 70, ry: 0.4, w: 9, d: 7, floors: 2, wall: '#f4f1ea', roof: '#3a3d44', door: '#7a1f2b', idx: 501}; cottage(bag, [], C); bag.add('trim', wbox(2.6, 9, 2.6), X(-210), 4.5, 64); bag.add('roof:#3a3d44', new THREE.ConeGeometry(2.0, 6, 4), X(-210), 12, 64, PI / 4); }
  labels.push({tex: signTex('WELCOME!', '#fff4dc', '#2f6fb0'), w: 3.2, h: 0.7, p: [X(-62), 1.9, -3.4], ry: PI / 2});
  bag.add('post', wbox(0.14, 2.2, 0.14), X(-62), 1.1, -4.8); bag.add('post', wbox(0.14, 2.2, 0.14), X(-62), 1.1, -2.0); bag.add('wood', wbox(0.08, 0.86, 3.3), X(-62.05), 1.9, -3.4);
  return {bag, labels};
}
function belowMats() {
  const base = materials(false), sky = skyMats(), M: Record<string, THREE.Material> = {};
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.8, metalness: 0, ...o});
  const X: Record<string, () => THREE.Material> = {
    grassB: () => base('grass'), hillB: () => std({color: '#6aa850', roughness: 1, flatShading: true}), pathB: () => std({color: '#d8c8a8', roughness: 0.95}), gravelB: () => std({color: '#c8b898', roughness: 1}),
    stoneB: () => std({color: '#c8c2b8', roughness: 0.85}), soil: () => std({color: '#6a4a30', roughness: 1}), barkB: () => base('bark'), waterB: () => std({color: '#3a8ab8', roughness: 0.06, metalness: 0.45}),
    lily: () => std({color: '#4a9a3a', roughness: 0.7}), hay: () => std({color: '#e8c060', roughness: 1, flatShading: true}), hayDark: () => std({color: '#c8a040', roughness: 1, flatShading: true}),
    crop: () => std({color: '#5aa040', roughness: 1}), cropY: () => std({color: '#e0c050', roughness: 1}), barnRed: () => base('siding:#b8322a'), silo: () => std({color: '#d8dadc', roughness: 0.4, metalness: 0.4}),
    basket: () => std({color: '#a8743a', roughness: 0.9}), wood: () => std({color: '#8a6038', roughness: 0.85}), iron: () => std({color: '#2f4a3a', roughness: 0.45, metalness: 0.55}),
    post: () => std({color: '#6e4a2c', roughness: 0.9}), rail: () => std({color: '#9a6a3e', roughness: 0.85}), flowerW: () => std({color: '#f8f6f0', roughness: 0.6}),
  };
  return (key: string) => { if (M[key]) return M[key]; const [k, col] = key.split(':'); if (k === 'paint') return (M[key] = std({color: col, roughness: 0.45}));
    return (M[key] = X[key]?.() ?? (key.startsWith('leaf') || ['planter', 'flowerR', 'flowerY', 'flowerP', 'trim', 'glass', 'brass', 'stone', 'lamp', 'paintW', 'asphalt', 'pavers', 'fence', 'fwall', 'tower'].includes(k) || /^(siding|roof|door|shutter|brick)$/.test(k) ? sky(key) : base(key))); };
}
const NO_CAST = ['grassB', 'hillB', 'pathB', 'gravelB', 'asphalt', 'pavers', 'paintW', 'waterB', 'lily', 'crop', 'cropY', 'soil'];
const meshes = (bag: Bag, labels: Label[], get: (k: string) => THREE.Material) => { const out: THREE.Object3D[] = [];
  for (const [key, list] of bag.parts) { const g = mergeGeometries(list, false); if (!g) continue; g.computeBoundingSphere(); const m = new THREE.Mesh(g, get(key)); m.castShadow = !NO_CAST.includes(key); m.receiveShadow = true; out.push(m); }
  for (const L of labels) { const geo = L.geo ?? new THREE.PlaneGeometry(L.w, L.h); const tex = L.tex; if (L.rep) { tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(L.rep / 8, 1); }
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: tex, roughness: 0.8, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}));
    m.position.set(...L.p); m.rotation.set(L.rx ?? 0, L.ry, 0, 'YXZ'); if (L.rx === -PI / 2) m.rotation.set(-PI / 2, 0, L.ry, 'XYZ'); m.castShadow = false; m.receiveShadow = true; out.push(m); }
  return out; };

/** the whole static town below the clouds (no ceiling, no dome: <CloudCeiling>, <BelowDome>) */
export const BelowTown: React.FC = () => { const out = useMemo(() => { const {bag, labels} = build(); return meshes(bag, labels, belowMats()); }, []);
  return <>{out.map((o, i) => <primitive key={i} object={o} />)}</>; };
export const BelowDome: React.FC<{cam: THREE.Vector3; r?: number}> = ({cam, r = 1300}) => {
  const dome = useMemo(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 20), new THREE.MeshBasicMaterial({map: skyTexBelow(), side: THREE.BackSide, fog: false, depthWrite: false})); m.renderOrder = -10; return m; }, [r]);
  dome.position.copy(cam); return <primitive object={dome} />;
};
/** the underside of the cloud layer (y = BW.ceil) with the hole (HOLE): a soft grey-white base with a hole + hanging puff clusters thicker round the hole */
export const CloudCeiling: React.FC<{t?: number; n?: number}> = ({t = 0, n = 1500}) => {
  const grp = useMemo(() => { const g = new THREE.Group(), r = R(808), Y = BW.ceil;
    const sh = new THREE.Shape(); sh.absarc(0, 0, 2400, 0, 2 * PI, false); const hole = new THREE.Path(); hole.absarc(HOLE.x, -HOLE.z, HOLE.r * 0.92, 0, 2 * PI, true); sh.holes.push(hole);
    const base = new THREE.Mesh(new THREE.ShapeGeometry(sh, 64), new THREE.MeshBasicMaterial({color: '#e3eaf2', side: THREE.DoubleSide}));
    base.rotation.x = -PI / 2; base.position.y = Y + 5; g.add(base);
    const mat = new THREE.MeshStandardMaterial({color: '#f6f8fb', roughness: 1, emissive: '#e8eef6', emissiveIntensity: 0.62});   // 07 v2: bright cloud undersides (were grey-green)
    const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 3), mat, n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
    let i = 0; while (i < n) { const a = r() * 2 * PI, rim = r() < 0.35, d = rim ? HOLE.r * (1.03 + r() * 0.3) : HOLE.r + 20 + Math.pow(r(), 0.7) * 1100, cx = HOLE.x + Math.cos(a) * d, cz = HOLE.z + Math.sin(a) * d, base0 = rim ? 9 + r() * 10 : 12 + r() * 22, k = 4 + Math.floor(r() * 4);
      for (let j = 0; j < k && i < n; j++, i++) { const ang = r() * 2 * PI, rr = j === 0 ? 0 : base0 * (0.6 + r() * 0.9), s = base0 * (j === 0 ? 1.1 : 0.5 + r() * 0.45);
        P.set(cx + Math.cos(ang) * rr, Y - s * (0.15 + r() * 0.25), cz + Math.sin(ang) * rr); S.set(s * (1.1 + r() * 0.4), s * (0.45 + r() * 0.2), s * (1.0 + r() * 0.4)); Q.setFromEuler(new THREE.Euler(0, r() * PI, 0)); M.compose(P, Q, S); im.setMatrixAt(i, M); } }
    im.instanceMatrix.needsUpdate = true; g.add(im); return g; }, [n]);
  grp.position.x = (t - 50) * 0.4; return <primitive object={grp} />;   // 07 v2: centred on the hole when Kai drops through (t 49-50)
};
/** the islands as BIRDCAGES hanging on chains, above the hole (the twist). k 0..1 = how much of the cage shows (fade in from the haze) */
export const CagedIslands: React.FC<{t?: number; bars?: number; chains?: number}> = ({t = 0, bars = 1, chains = 1}) => {
  const out = useMemo(() => {
    const bag = new Bag(), r = R(99);
    for (const I of [UP_MAIN, UP_SCHOOL, UP_GRANNY]) { islandBody(bag, I);
      const [cx, cy, cz] = I.c, sc = I.r / 46, bars = Math.max(12, Math.round(28 * Math.sqrt(sc))), br = 0.62 * Math.max(0.45, sc);
      // a few rooftops + trees peeking over the rim (seen from below)
      for (let k = 0; k < Math.round(I.r * 0.5); k++) { const th = r() * 2 * PI, rr = (0.55 + 0.4 * r()) * I.r; tree(bag, cx + Math.cos(th) * rr, cy, cz + Math.sin(th) * rr, 1.1 + r() * 0.4, k % LEAF.length, r); }
      // cage profile (radius, height) relative to the island, scaled by its size: a tray under the tip, round belly, dome over the town
      const prof: [number, number][] = [[0.18, -1.02], [0.62, -0.86], [1.02, -0.52], [1.16, -0.12], [1.16, 0.3], [1.0, 0.66], [0.66, 0.92], [0.2, 1.05]].map(([a, b]) => [a * I.r, b * I.r * 0.88]);
      const seg = (a: THREE.Vector3, b: THREE.Vector3, rad: number) => { const d = b.clone().sub(a), L = d.length(), g = new THREE.CylinderGeometry(rad, rad, L, 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); bag.add('cage', g, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); };
      for (let k = 0; k < bars; k++) { const th = k / bars * 2 * PI; let prev: THREE.Vector3 | null = null;
        for (const [pr, py] of prof) { const p = new THREE.Vector3(cx + Math.cos(th) * pr, cy + py, cz + Math.sin(th) * pr); if (prev) seg(prev, p, br); prev = p; } }
      for (const j of [1, 3, 4, 6]) { const [pr, py] = prof[j], n = bars * 3; for (let k = 0; k < n; k++) { const a = k / n * 2 * PI, b = (k + 1) / n * 2 * PI; seg(new THREE.Vector3(cx + Math.cos(a) * pr, cy + py, cz + Math.sin(a) * pr), new THREE.Vector3(cx + Math.cos(b) * pr, cy + py, cz + Math.sin(b) * pr), br * 1.3); } }
      const topY = cy + prof[prof.length - 1][1], bot = cy + prof[0][1];
      { const g = new THREE.TorusGeometry(prof[0][0], br * 1.6, 8, 24); g.rotateX(PI / 2); bag.add('cage', g, cx, bot, cz); }
      { const g = new THREE.TorusGeometry(prof[7][0], br * 1.6, 8, 24); g.rotateX(PI / 2); bag.add('cage', g, cx, topY, cz); }
      // the hook + the chain up into the sky
      const L = 2.2 * Math.max(0.6, sc) * 1.4; let y = topY + 1.2;
      for (let k = 0; y < cy + 700; k++, y += L * 0.78) { const g = new THREE.TorusGeometry(L * 0.42, L * 0.12, 6, 12); g.scale(0.62, 1, 1); if (k % 2) g.rotateY(PI / 2); bag.add('chain', g, cx, y + L * 0.4, cz); } }
    const get = skyMats(), cageM = new THREE.MeshStandardMaterial({color: '#3a3f48', roughness: 0.4, metalness: 0.7, transparent: true}), chainM = cageM.clone();
    const two: Record<string, THREE.Material> = {}, dbl = (k: string) => (two[k] ??= (() => { const m = get(k).clone(); m.side = THREE.DoubleSide;
      // 07 v2: seen from the town below, the undersides only get green ground bounce (murky olive). Lift them with their own colour + texture.
      const sm = m as THREE.MeshStandardMaterial; if (sm.emissive && sm.color) { sm.emissive.copy(sm.color).multiplyScalar(0.42); if (sm.map) sm.emissiveMap = sm.map; sm.emissiveIntensity = 1; }
      return m; })());
    return {list: meshes(bag, [], (k) => k === 'cage' ? cageM : k === 'chain' ? chainM : dbl(k)), cageM, chainM}; }, []);
  out.cageM.opacity = bars; out.cageM.visible = bars > 0.01; out.cageM.depthWrite = bars > 0.98; out.chainM.opacity = chains; out.chainM.visible = chains > 0.01; out.chainM.depthWrite = chains > 0.98;
  void t; return <>{out.list.map((o, i) => <primitive key={i} object={o} />)}</>;
};

/** the landing haystack: squash 0..1 (Kai lands), burst = hay flying (story draws the puff) */
export const Haystack: React.FC<{p: V3; squash?: number; s?: number}> = ({p, squash = 0, s = 1.15}) => {
  const m = useMemo(() => ({a: new THREE.MeshStandardMaterial({color: '#e8c060', roughness: 1, flatShading: true}), b: new THREE.MeshStandardMaterial({color: '#c8a040', roughness: 1, flatShading: true})}), []);
  const sy = 1 - 0.35 * squash, sx = 1 + 0.18 * squash;
  return <group position={p} scale={[s * sx, s * sy, s * sx]}>
    <mesh material={m.a} castShadow receiveShadow><sphereGeometry args={[1.6, 14, 10, 0, 2 * PI, 0, PI / 2]} /></mesh>
    <mesh material={m.a} position={[0, 0.2, 0]} castShadow receiveShadow><cylinderGeometry args={[1.6, 1.7, 0.5, 14]} /></mesh>
    <mesh material={m.b} position={[0, 1.75, 0]} castShadow><coneGeometry args={[0.5, 0.6, 10]} /></mesh>
  </group>;
};
