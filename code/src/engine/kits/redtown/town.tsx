// ENGINE kit redtown (2026-12-08, 09_red_town): AMBERVALE — a small round town where red is banned, ringed on every side by a
// huge, black, half-dead pine forest. World (metres, y up). The town is a disc round C = (0, 0, 72):
//   EDGE ROAD   ring road, centre line r = 72 (|r - 72| < 4), sidewalk inside (r 64..66). It runs along x at z ~ 0 in front of Kai's house.
//   outer houses on the inside of Edge Road, facing OUT (toward the road and the forest). Kai's house = hollow's KaiHouse at (0, 17),
//               front wall z = 12, facing -z: right across the road the forest begins (edge ~ z -14 at x = 0).
//   INNER ROAD  ring r = 35, houses on both sides. PLAZA r < 15: the SIREN TOWER (horns, beacon) and the little town hall with the clock.
//   SPOKES      4 streets at th = -45, -135, 45, 135 deg (th = atan2(z - 72, x)); the one at +45 deg runs on out of town: "the only road".
//   The forest: pines + many dead trees from r ~ 86 out to ~900 m; flat for the first ~120 m (staging), then rolling hills.
//   WOODS_PATH: a narrow deer path from Kai's street into the woods (north, -z), cleared of trees, where Kai follows Biscuit.
// Draws: <RedTown> (static, merged per material), <RForest> (instanced pines), <DuskSky cam>, <RMist>, <RGlows>, <RLamps at>.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Bag, wbox, gableRoof} from '../suburb/suburb';
import {cottage, type Cottage, type Label} from '../sky/sky';
import {hollowMats, meshesOf, porch, townTree, GLOW} from '../hollow/town';

export type V3 = [number, number, number];
type SBox = [number, number, number, number, number, number, string];
const PI = Math.PI;
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ------------------------------------------------------------------ layout
export const C: V3 = [0, 0, 72];
export const EDGE = {r: 72, half: 4, walk: 6.2};
export const INNER = {r: 35, half: 4};
export const PLAZA = 15;
export const SPOKES = [-PI / 4, -3 * PI / 4, PI / 4, 3 * PI / 4];
export const EXIT_TH = PI / 4;
/** polar -> world */
export const at = (th: number, r: number, y = 0): V3 => [C[0] + Math.cos(th) * r, y, C[2] + Math.sin(th) * r];
export const thOf = (x: number, z: number) => Math.atan2(z - C[2], x - C[0]);
export const rOf = (x: number, z: number) => Math.hypot(x - C[0], z - C[2]);
/** forest edge radius at an angle (wobbly) */
export const edgeR = (th: number) => 86 + 3 * Math.sin(5 * th + 0.5) + 2 * Math.sin(11 * th + 2) + 1.5 * Math.sin(19 * th + 1);
/** distance OUTSIDE the town (negative = inside) */
export const outside = (x: number, z: number) => rOf(x, z) - edgeR(thOf(x, z));
/** ground height: flat town + flat forest floor for ~120 m, then rolling hills */
export const hgt = (x: number, z: number) => { const d = outside(x, z); if (d <= 120) return 0; const k = Math.min(1, (d - 120) / 500);
  return k * k * (40 + 24 * Math.sin(x * 0.008 + 1) + 16 * Math.sin(z * 0.011 + 2)); };
/** facing OUT (front toward the forest) at angle th: ry so that local -z points along (cos th, sin th) */
export const ryOut = (th: number) => Math.atan2(-Math.cos(th), -Math.sin(th));
export const ryIn = (th: number) => ryOut(th) + PI;
/** Kai's house (hollow KaiHouse, unchanged position) */
export const KAI_TH = -PI / 2;
/** the deer path into the woods (Kai follows Biscuit): polyline [x, z] */
export const WOODS_PATH: [number, number][] = [[-3, -6.5], [-4, -16], [-7, -28], [-6, -40], [-10, -52], [-9, -64], [-13, -76], [-12, -90], [-15, -104], [-14, -120]];
/** the gap in the tree line where HE steps out onto Edge Road (h_out) */
export const OUT_GAP: [number, number] = [-26, -15];
/** small clearings where he stands (no tree trunk through him): [x, z, radius] */
export const CLEAR: [number, number, number][] = [[-30, -40, 3.2], [-12, -70, 3.5], [-4, -96, 3.5], [79, 134, 6.5], [62, 150, 5]];   // + no pines leaning into the town-sign shot
const segD = (x: number, z: number, a: [number, number], b: [number, number]) => { const dx = b[0] - a[0], dz = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * u, z - a[1] - dz * u); };
export const pathD = (x: number, z: number) => { let m = 1e9; for (let i = 0; i + 1 < WOODS_PATH.length; i++) m = Math.min(m, segD(x, z, WOODS_PATH[i], WOODS_PATH[i + 1])); return m; };
const onRoad = (x: number, z: number, m = 0) => { const r = rOf(x, z), th = thOf(x, z);
  if (Math.abs(r - EDGE.r) < EDGE.half + 2.2 + m || Math.abs(r - INNER.r) < INNER.half + 2.2 + m) return true;
  for (const s of SPOKES) { const lim = s === EXIT_TH ? 2000 : EDGE.r + 4; if (r > PLAZA - 2 && r < lim && Math.abs(Math.sin(th - s)) * r < 4 + 2.2 + m && Math.cos(th - s) > 0) return true; }
  return false; };

// ------------------------------------------------------------------ lots
export type Lot = {x: number; z: number; ry: number; th: number; w: number; d: number; floors: number; wall: string; roof: string; door: string; idx: number; ring: 'edge' | 'innerO' | 'innerI'; porch: boolean; fence: boolean};
export const WALLS = ['#f2d36a', '#e8c25a', '#f4e6b8', '#f6e27a', '#d9a845', '#f8eec0', '#e6b84a', '#f0dc94'];
const ROOFS = ['#3a3f4a', '#4a3a30', '#2f3f34', '#2a2a30', '#5a4a3a', '#34383e'];
const DOORS = ['#5a4a2a', '#2f4a3a', '#3a3f4a', '#d8a830', '#6a5a3a', '#2a3448'];
let _lots: Lot[] | null = null;
export function lots(): Lot[] {
  if (_lots) return _lots; const r = R(909), o: Lot[] = []; let i = 0; for (let k = 0; k < 9; k++) r();
  const ring = (rc: number, step: number, out: boolean, kind: Lot['ring'], skipKai: boolean) => { const n = Math.round(2 * PI * rc / step);
    for (let k = 0; k < n; k++) { const th = -PI + (k + 0.5) / n * 2 * PI + (kind === 'innerI' ? 0.13 : 0);
      if (skipKai && Math.abs(Math.atan2(Math.sin(th - KAI_TH), Math.cos(th - KAI_TH))) < 0.18) continue;
      if (SPOKES.some((s) => Math.abs(Math.atan2(Math.sin(th - s), Math.cos(th - s))) * rc < 9.5)) continue;
      const w = 9 + r() * 1.6, d = kind === 'innerI' ? 7.5 : 8.2 + r() * 0.6, [x, , z] = at(th, rc);
      o.push({x, z, ry: out ? ryOut(th) : ryIn(th), th, w, d, floors: r() > 0.35 ? 2 : 1, wall: WALLS[(i * 3 + Math.floor(r() * 3)) % WALLS.length], roof: ROOFS[Math.floor(r() * ROOFS.length)],
        door: DOORS[Math.floor(r() * DOORS.length)], idx: i++, ring: kind, porch: kind === 'edge' && r() > 0.35, fence: r() > 0.45}); } };
  ring(56, 16.3, true, 'edge', true); ring(47, 14.5, false, 'innerO', false); ring(23.5, 13, true, 'innerI', false);
  return (_lots = o);
}
/** the house next to Kai's, west (x < 0) / east: neighbours on Edge Road */
export const lotNear = (x: number, z: number) => lots().slice().sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
/** world point on a lot's front wall: u = along the wall (m, +x local), y up, out = metres in front */
export const lotFront = (L: Lot, u: number, y: number, out = 0.02): V3 => { const cs = Math.cos(L.ry), sn = Math.sin(L.ry), lx = u, lz = -L.d / 2 - out; return [L.x + lx * cs + lz * sn, y + 0.35, L.z - lx * sn + lz * cs]; };

/** street lamps: on the inner sidewalk of Edge Road, both sides of Inner Road, along the spokes */
let _lamps: V3[] | null = null;
export function lamps(): V3[] {
  if (_lamps) return _lamps; const o: V3[] = [];
  const n1 = Math.round(2 * PI * 65 / 26); for (let k = 0; k < n1; k++) { const th = -PI + (k + 0.25) / n1 * 2 * PI; if (SPOKES.some((s) => Math.abs(Math.atan2(Math.sin(th - s), Math.cos(th - s))) * 65 < 6)) continue; o.push(at(th, 65.6)); }
  const n2 = Math.round(2 * PI * 41 / 24); for (let k = 0; k < n2; k++) { const th = -PI + (k + 0.5) / n2 * 2 * PI; if (SPOKES.some((s) => Math.abs(Math.atan2(Math.sin(th - s), Math.cos(th - s))) * 41 < 6)) continue; o.push(at(th, 40.6)); }
  for (const s of SPOKES) for (const rr of [22, 54]) o.push(at(s + 5.4 / rr, rr));
  for (let rr = 136; rr < 300; rr += 40) o.push(at(EXIT_TH + 5.4 / rr, rr));
  return (_lamps = o.filter(([x, , z]) => !(Math.abs(x) < 7 && z > 5 && z < 20)));
}
export const LAMP_Y = 4.4;
/** yellow STOP signs: at the four spoke / Edge Road corners (town side), facing out along the spoke */
export const stopSigns = (): {p: V3; ry: number}[] => SPOKES.map((s) => { const p = at(s - 6.2 / 62, 62.2); return {p, ry: ryOut(s)}; });
/** the town sign on the only road out ("AMBERVALE / NO RED / SIRENS AT 9") */
export const TOWN_SIGN = {p: at(EXIT_TH - 6.5 / 88, 88), ry: ryIn(EXIT_TH) + PI};
/** the siren tower (centre of the plaza) + the town hall clock */
export const SIREN = {p: [C[0] + 3, 0, C[2] - 2] as V3, h: 21};
export const HALL = {p: at(PI / 2, 11), ry: ryOut(PI / 2) + PI};
export const HALL_CLOCK: V3 = (() => { const [x, , z] = at(PI / 2, 11 - 4.2); return [x, 8.6, z]; })();

// ------------------------------------------------------------------ forest
/** single trees taken out for a camera line (h_him: the trunks between the lens and him) */
const CUT: [number, number][] = [[-28.50, -35.05], [-26.22, -32.22]];
export type Pine = {x: number; y: number; z: number; s: number; h: number; lean: number; ry: number; dead: boolean; near: boolean};
let _pines: Pine[] | null = null;
export function pines(): Pine[] {
  if (_pines) return _pines; const r = R(4242), o: Pine[] = []; for (let k = 0; k < 9; k++) r();
  const put = (step: number, d0: number, d1: number, near: boolean) => {
    for (let gx = -1000; gx < 1000; gx += step) for (let gz = -930; gz < 1070; gz += step) { const x = gx + r() * step, z = gz + r() * step, d = outside(x, z);
      if (d < d0 || d >= d1 || rOf(x, z) > 1000) { r(); r(); r(); r(); continue; }
      if (onRoad(x, z, 4) || pathD(x, z) < 2.6 || Math.hypot(x - OUT_GAP[0], z - OUT_GAP[1]) < 3.2 || CLEAR.some(([cx, cz, cr]) => Math.hypot(x - cx, z - cz) < cr)) { r(); r(); r(); r(); continue; }
      const big = r(), s = 0.75 + r() * 0.5, dead = r() < (near ? (d < 30 ? 0.22 : 0.16) : 0.06) && !onRoad(x, z, 10) && pathD(x, z) > 9;   // dead branches reach ~10 m: none over the roads / the path
      const hh = 16 + big * 18 + Math.min(8, d / 50); if (!dead && near && onRoad(x, z, 0.24 * hh * s * 0.62 * 1.15 - 1)) continue;   // no low boughs over the roads
      const lean = (r() - 0.5) * (dead ? 0.16 : 0.07), ry = r() * 2 * PI;
      if (CUT.some(([cx, cz]) => Math.hypot(x - cx, z - cz) < 0.3)) continue;   // removed AFTER all its random draws (the rest of the forest stays put)
      o.push({x, y: hgt(x, z), z, s, h: hh, lean, ry, dead, near}); } };
  put(3.9, 0, 170, true); put(9.5, 170, 920, false);
  return (_pines = o);
}

// ------------------------------------------------------------------ textures
function townSignTex() {
  const [c, g] = cv(1024, 640), r = R(3); g.fillStyle = '#d9b24a'; g.fillRect(0, 0, 1024, 640);
  for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? 'rgba(90,60,20,0.10)' : 'rgba(255,240,180,0.08)'; g.fillRect(0, k * 72, 1024, 70); g.fillStyle = 'rgba(40,24,8,0.45)'; g.fillRect(0, k * 72 + 69, 1024, 3); }
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${60 + r() * 40},${40 + r() * 20},10,${0.05 + r() * 0.12})`; g.fillRect(r() * 1024, r() * 640, 2 + r() * 30, 1 + r() * 2); }
  g.strokeStyle = '#1e1a14'; g.lineWidth = 14; g.strokeRect(22, 22, 980, 596);
  g.fillStyle = '#1e1a14'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const fit = (txt: string, px: number, y: number, maxW = 880) => { let f = px; g.font = `400 ${f}px "Archivo Black", "Arial Black", sans-serif`; while (g.measureText(txt).width > maxW) { f -= 4; g.font = `400 ${f}px "Archivo Black", "Arial Black", sans-serif`; } g.fillText(txt, 512, y); };
  fit('AMBERVALE', 92, 120); fit('NO RED', 230, 335); fit('SIRENS AT 9 · STAY INSIDE', 64, 530);
  for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(30,20,10,${0.1 + r() * 0.2})`; g.beginPath(); g.arc(r() * 1024, r() * 640, 1 + r() * 4, 0, 7); g.fill(); }
  return ctex(c); }
function stopTex() { const [c, g] = cv(256, 256); g.fillStyle = '#f2c41e'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#ffffff'; g.lineWidth = 0; g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '400 84px "Archivo Black", "Arial Black", sans-serif'; g.fillText('STOP', 128, 134); return ctex(c); }
function hallClockTex() { const [c, g] = cv(256, 256); g.fillStyle = '#fff2c8'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = '#2a2016'; g.lineWidth = 8; g.stroke();
  g.fillStyle = '#2a2016'; for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI; g.fillRect(128 + Math.cos(a) * 100 - 6, 128 + Math.sin(a) * 100 - 6, 12, 12); }
  g.strokeStyle = '#2a2016'; g.lineCap = 'round'; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 - 60, 128); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 128 - 90); g.stroke();   // 9:00
  return ctex(c); }
function hallSignTex() { const [c, g] = cv(1024, 160); g.fillStyle = '#2a2a30'; g.fillRect(0, 0, 1024, 160); g.fillStyle = '#f2d36a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '400 92px "Archivo Black", "Arial Black", sans-serif'; g.fillText('TOWN HALL', 512, 86); return ctex(c); }

// ------------------------------------------------------------------ builders
function picket(bag: Bag, a: [number, number], b: [number, number]) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz), n = Math.max(2, Math.round(L / 0.3));
  for (let k = 0; k <= n; k++) { const u = k / n; bag.add('fence', wbox(0.1, 0.9, 0.05), a[0] + dx * u, 0.45, a[1] + dz * u, ry + PI / 2); }
  for (const y of [0.3, 0.68]) bag.add('fence', wbox(0.04, 0.07, L), (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, ry);
}
function lampPost(bag: Bag, x: number, z: number) {
  bag.add('iron', new THREE.CylinderGeometry(0.07, 0.11, LAMP_Y, 8), x, LAMP_Y / 2, z); bag.add('iron', new THREE.CylinderGeometry(0.2, 0.24, 0.35, 8), x, 0.17, z);
  bag.add('iron', new THREE.ConeGeometry(0.34, 0.3, 6), x, LAMP_Y + 0.55, z); bag.add('lampG', new THREE.CylinderGeometry(0.2, 0.15, 0.42, 6), x, LAMP_Y + 0.22, z);
  bag.add('iron', new THREE.CylinderGeometry(0.17, 0.17, 0.06, 6), x, LAMP_Y, z);
}
/** a ring road (annulus asphalt + dashed centre line + sidewalks both sides + curbs), with gaps where the spokes cross */
function ringRoad(bag: Bag, rc: number, half: number) {
  const ann = (r0: number, r1: number, key: string, y: number, seg = 200) => { const g = new THREE.RingGeometry(r0, r1, seg, 1); g.rotateX(-PI / 2); bag.add(key, g, C[0], y, C[2]); };
  ann(rc - half, rc + half, 'asphalt', 0.02, 240);
  ann(rc - half - 2.3, rc - half - 0.1, 'concrete', 0.1, 240); ann(rc + half + 0.1, rc + half + 2.3, 'concrete', 0.1, 240);
  ann(rc - half - 0.14, rc - half, 'curb', 0.11, 240); ann(rc + half, rc + half + 0.14, 'curb', 0.11, 240);
  const n = Math.round(2 * PI * rc / 8); for (let k = 0; k < n; k++) { const th = k / n * 2 * PI; if (SPOKES.some((s) => Math.abs(Math.atan2(Math.sin(th - s), Math.cos(th - s))) * rc < 6)) continue;
    const [x, , z] = at(th, rc); bag.add('paintY', wbox(0.14, 0.012, 3), x, 0.045, z, Math.atan2(-Math.sin(th), Math.cos(th))); }
}
function spoke(bag: Bag, th: number, r0: number, r1: number) {
  const L = r1 - r0, [x, , z] = at(th, (r0 + r1) / 2), ry = Math.atan2(Math.cos(th), Math.sin(th));
  bag.add('asphalt', wbox(8, 0.04, L), x, 0.025, z, ry);
  for (const sd of [-1, 1]) { const ox = -Math.sin(th) * sd * 5.2, oz = Math.cos(th) * sd * 5.2; bag.add('concrete', wbox(2.2, 0.14, L), x + ox, 0.08, z + oz, ry); }
  for (let d = r0 + 6; d < r1 - 4; d += 8) { const [px, , pz] = at(th, d); bag.add('paintY', wbox(0.14, 0.012, 3), px, 0.05, pz, ry); }
}
function sirenTower(bag: Bag) {
  const [x, , z] = SIREN.p, H = SIREN.h, b = 1.6, t = 0.6;
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const top = new THREE.Vector3(sx * t, H, sz * t), bot = new THREE.Vector3(sx * b, 0, sz * b), d = top.clone().sub(bot), L = d.length();
    const g = new THREE.CylinderGeometry(0.09, 0.12, L, 6); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); bag.add('steel', g, x + bot.x, 0, z + bot.z); }
  for (let y = 2; y < H; y += 2.5) { const k = b + (t - b) * y / H; for (const [a, c] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]] as [number, number][][]) {
    bag.add('steel', wbox(0.07, 0.07, 2 * k), x + (a[0] + c[0]) / 2 * k, y, z + (a[1] + c[1]) / 2 * k, a[0] === c[0] ? 0 : PI / 2);
    const g = new THREE.CylinderGeometry(0.035, 0.035, Math.hypot(2 * k, 2.5), 4); const ang = Math.atan2(2 * k, 2.5); g.rotateZ(ang);
    bag.add('steel', g, x + (a[0] + c[0]) / 2 * k, y + 1.25, z + (a[1] + c[1]) / 2 * k, a[0] === c[0] ? PI / 2 : 0); } }
  bag.add('steel', wbox(2.4, 0.12, 2.4), x, H, z); for (const [dx, dz, L, ry] of [[0, -1.2, 2.4, PI / 2], [0, 1.2, 2.4, PI / 2], [-1.2, 0, 2.4, 0], [1.2, 0, 2.4, 0]] as number[][]) bag.add('steel', wbox(0.05, 0.9, L), x + dx, H + 0.45, z + dz, ry);
  bag.add('steel', new THREE.CylinderGeometry(0.12, 0.12, 2.4, 8), x, H + 1.2, z);
  // the horns: 6 flared trumpets in two rows round a drum
  bag.add('horn', new THREE.CylinderGeometry(0.42, 0.42, 0.9, 16), x, H + 2.6, z);
  for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI, y = H + 2.35 + (k % 2) * 0.5, g = new THREE.CylinderGeometry(0.62, 0.16, 1.5, 16, 1, true); g.rotateX(PI / 2); g.translate(0, 0, 1.15);
    g.rotateY(a); bag.add('horn', g, x, y, z); const g2 = new THREE.CircleGeometry(0.6, 16); g2.translate(0, 0, 1.88); g2.rotateY(a); bag.add('hornIn', g2, x, y, z); }
  bag.add('horn', new THREE.ConeGeometry(0.5, 0.5, 16), x, H + 3.3, z); bag.add('beacon', new THREE.SphereGeometry(0.22, 12, 8), x, H + 3.7, z);
  bag.add('steel', wbox(1.4, 1.8, 0.9), x + 1.0, 0.9, z + 1.6);   // control box at the foot
}
function townHall(bag: Bag, labels: Label[]) {
  const {p: [x, , z], ry} = HALL, cs = Math.cos(ry), sn = Math.sin(ry), put = (key: string, g: THREE.BufferGeometry, lx: number, ly: number, lz: number, r2 = 0) => bag.add(key, g, x + lx * cs + lz * sn, ly, z - lx * sn + lz * cs, ry + r2);
  const P = (lx: number, ly: number, lz: number): V3 => [x + lx * cs + lz * sn, ly, z - lx * sn + lz * cs];
  put('siding:#f0d27a', wbox(16, 7, 8), 0, 3.5 + 0.4, 0); put('stone', wbox(16.4, 0.5, 8.4), 0, 0.2, 0); put('roof:#34383e', gableRoof(16, 8, 2.6, 0.5), 0, 7.4, 0);
  for (let k = 0; k < 5; k++) put('stone', wbox(5 - k * 0.2, 0.18, 0.4), 0, 0.09 + k * 0.17, -4.4 - (4 - k) * 0.35);
  for (const sx of [-6, -3.4, 3.4, 6]) { put('trim', wbox(0.4, 6.6, 0.4), sx, 3.7, -4.05); }
  for (const wx of [-5, 5]) for (const wy of [2.2, 5.1]) { put('trim', wbox(1.3, 1.7, 0.1), wx, wy, -4.04); put('glass', wbox(1.1, 1.5, 0.06), wx, wy, -4.08); }
  put('door:#3a2e20', wbox(2.2, 2.8, 0.1), 0, 1.8, -4.05); put('glass', wbox(1.6, 1.1, 0.06), 0, 4.2, -4.07);
  // cupola with the clock (faces the plaza)
  put('siding:#f6e2a0', wbox(3.4, 3.2, 3.4), 0, 9.2, -1.6); put('trim', wbox(3.8, 0.3, 3.8), 0, 10.9, -1.6); put('roof:#34383e', new THREE.ConeGeometry(2.8, 3.4, 4), 0, 12.7, -1.6, PI / 4);
  put('brass', new THREE.CylinderGeometry(0.06, 0.06, 1.4, 6), 0, 14.9, -1.6);
  labels.push({tex: hallClockTex(), w: 2.6, h: 2.6, p: P(0, 9.1, -3.32), ry: ry + PI, geo: new THREE.CircleGeometry(1.3, 40)});
  labels.push({tex: hallSignTex(), w: 6, h: 0.94, p: P(0, 6.4, -4.12), ry: ry + PI});
}

function build() {
  const bag = new Bag(), r = R(57), labels: Label[] = []; for (let k = 0; k < 9; k++) r();
  // ---- ground: lawn disc (town), dark forest floor + hills beyond
  { const g = new THREE.CircleGeometry(EDGE.r + 18, 160); g.rotateX(-PI / 2); const p = g.attributes.position as THREE.BufferAttribute, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * 0.5; uv[i * 2 + 1] = p.getZ(i) * 0.5; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); bag.add('lawn', g, C[0], -0.02, C[2]); }
  { const g = new THREE.RingGeometry(EDGE.r + 10, 1300, 260, 70); g.rotateX(-PI / 2); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + C[0], z = p.getZ(i) + C[2]; p.setY(i, outside(x, z) < 0 ? -0.06 : hgt(x, z) - 0.05); }
    g.computeVertexNormals(); bag.add('floor', g, C[0], 0, C[2]); }
  // forest floor clutter near the edge: tufts, ferns, rocks, fallen logs (not on the path / gap)
  for (let k = 0; k < 2600; k++) { const th = r() * 2 * PI, rr = EDGE.r + 9 + Math.pow(r(), 1.6) * 110, [x, , z] = at(th, rr); if (onRoad(x, z, 0.5) || pathD(x, z) < 1.2) { r(); r(); continue; }
    const out = outside(x, z); if (out < -4) { r(); r(); continue; } bag.add(out < 3 ? 'tuft' : 'fern', new THREE.ConeGeometry(0.1 + r() * 0.12, 0.4 + r() * 0.6, 4), x, 0.25, z, r() * 3, (r() - 0.5) * 0.6); }
  for (let k = 0; k < 260; k++) { const th = r() * 2 * PI, rr = EDGE.r + 16 + r() * 110, [x, , z] = at(th, rr); if (onRoad(x, z, 1) || pathD(x, z) < 1.8) { r(); continue; }
    if (k % 3) bag.add('rock', new THREE.IcosahedronGeometry(0.25 + r() * 0.5, 0), x, 0.1, z, r() * 3, r());
    else { const L = 3 + r() * 5, g = new THREE.CylinderGeometry(0.18, 0.26, L, 7); g.rotateZ(PI / 2); bag.add('log', g, x, 0.2, z, r() * PI); } }
  // ---- roads
  ringRoad(bag, EDGE.r, EDGE.half); ringRoad(bag, INNER.r, INNER.half);
  for (const s of SPOKES) spoke(bag, s, PLAZA, s === EXIT_TH ? 1000 : EDGE.r - EDGE.half);
  // ---- plaza: paving, benches, planters (yellow flowers)
  { const g = new THREE.CircleGeometry(PLAZA, 64); g.rotateX(-PI / 2); bag.add('plaza', g, C[0], 0.06, C[2]);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI + 0.2, [x, , z] = at(a, 10.5); if (Math.abs(a - PI / 2) < 0.5) continue; bag.add('kwood', wbox(1.8, 0.08, 0.5), x, 0.48, z, ry2(a)); bag.add('iron', wbox(1.7, 0.42, 0.08), x, 0.24, z, ry2(a)); } }
  sirenTower(bag); townHall(bag, labels);
  // ---- houses
  for (const L of lots()) { const Cc: Cottage = {x: L.x, z: L.z, ry: L.ry, w: L.w, d: L.d, floors: L.floors, wall: L.wall, roof: L.roof, door: L.door, idx: L.idx};
    cottage(bag, labels, Cc); if (L.porch) porch(bag, Cc, 4.6, 2.2, 0.35, 'roof:' + L.roof);
    const cs = Math.cos(L.ry), sn = Math.sin(L.ry), W = (lx: number, lz: number): [number, number] => [L.x + lx * cs + lz * sn, L.z - lx * sn + lz * cs];
    const fz = -L.d / 2 - (L.ring === 'edge' ? 4.6 : 3.0);
    if (L.fence) { picket(bag, W(-L.w / 2 - 1, fz), W(-0.8, fz)); picket(bag, W(0.8, fz), W(L.w / 2 + 1, fz)); }
    { const [px, pz] = W(0, (-L.d / 2 - (L.porch ? 2.4 : 0) + fz) / 2); bag.add('path', wbox(1.2, 0.06, Math.abs(fz + L.d / 2 + (L.porch ? 2.4 : 0))), px, 0.03, pz, L.ry); }
    if (L.ring === 'edge') { const [mx, mz] = W(-1.6, fz + 0.4); bag.add('post', wbox(0.1, 1.1, 0.1), mx, 0.55, mz); bag.add('mail', wbox(0.24, 0.26, 0.48, 0.05), mx, 1.2, mz, L.ry); }
    if (r() < 0.5) { const [tx, tz] = W((r() > 0.5 ? 1 : -1) * (L.w / 2 + 2.2), L.d / 2 + 2.5); townTree(bag, tx, 0, tz, 1.1 + r() * 0.4, Math.floor(r() * 4), r); } }
  // Kai's lot (the house itself = hollow KaiHouse): fence, path, driveway, mailbox
  { const fz = 6.9; picket(bag, [-7.6, fz], [-0.8, fz]); picket(bag, [0.8, fz], [7.6, fz]); bag.add('path', wbox(1.2, 0.06, 3.3), 0, 0.03, 7.85); bag.add('concrete', wbox(3.2, 0.06, 6), 5.8, 0.03, 9.2);
    bag.add('post', wbox(0.1, 1.1, 0.1), -1.6, 0.55, 6.5); bag.add('mail', wbox(0.24, 0.26, 0.48, 0.05), -1.6, 1.2, 6.5); }
  // ---- lamps, stop signs, the town sign, hydrants
  for (const [x, , z] of lamps()) lampPost(bag, x, z);
  for (const S of stopSigns()) { const [x, , z] = S.p; bag.add('steelG', new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6), x, 1.3, z);
    labels.push({tex: stopTex(), w: 0.8, h: 0.8, p: [x + Math.sin(S.ry) * 0.06, 2.45, z + Math.cos(S.ry) * 0.06], ry: S.ry, geo: new THREE.CircleGeometry(0.4, 8, PI / 8)}); }
  { const {p: [x, , z], ry} = TOWN_SIGN, cs = Math.cos(ry), sn = Math.sin(ry);
    for (const s of [-1, 1]) bag.add('kwood', wbox(0.22, 3.6, 0.22), x + s * 1.9 * cs, 1.8, z - s * 1.9 * sn, ry);
    bag.add('kwood', wbox(4.4, 2.6, 0.12), x + 0.1 * sn, 2.4, z + 0.1 * cs, ry);
    labels.push({tex: townSignTex(), w: 4.2, h: 2.45, p: [x - 0.0 * sn, 2.4, z - 0.0 * cs], ry: ry + PI}); }
  for (const th of [-PI / 2 + 0.2, -PI / 2 - 0.45, 0.3, 2.2, -2.6, 1.2]) { const [x, , z] = at(th, 64.4); bag.add('hydrant', new THREE.CylinderGeometry(0.16, 0.18, 0.7, 10), x, 0.45, z); bag.add('hydrant', new THREE.SphereGeometry(0.17, 10, 6), x, 0.8, z); }
  return {bag, labels};
}
const ry2 = (a: number) => Math.atan2(Math.cos(a), Math.sin(a)) + PI / 2;

// ------------------------------------------------------------------ materials (night / dusk). No red anywhere.
export function redMats() {
  const base = hollowMats(), M: Record<string, THREE.Material> = {};
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...o});
  const X: Record<string, () => THREE.Material> = {
    lawn: () => { const m = (base('lawn') as THREE.MeshStandardMaterial).clone(); m.color.set('#7a8a62'); return m; },
    floor: () => std({color: '#141a12', roughness: 1, flatShading: true}), tuft: () => std({color: '#3a4228', roughness: 1, flatShading: true}), fern: () => std({color: '#1e2a1a', roughness: 1, flatShading: true}),
    rock: () => std({color: '#3a3a3c', roughness: 1, flatShading: true}), log: () => std({color: '#2a221c', roughness: 1, flatShading: true}),
    flowerR: () => std({color: '#f2a81e', roughness: 0.6}), flowerP: () => std({color: '#f6e27a', roughness: 0.6}),
    lampG: () => std({color: '#fff0c0', emissive: '#ffb347', emissiveIntensity: 3.6, roughness: 0.3}),
    lamp: () => std({color: '#fff0c0', emissive: '#ffb347', emissiveIntensity: 3.0, roughness: 0.3}),
    steel: () => std({color: '#6a6e72', roughness: 0.55, metalness: 0.6}), steelG: () => std({color: '#8a8e92', roughness: 0.4, metalness: 0.7}),
    horn: () => std({color: '#d8c04a', roughness: 0.4, metalness: 0.5}), hornIn: () => std({color: '#1a1a1a', roughness: 0.8, side: THREE.DoubleSide}),
    beacon: () => std({color: '#ffd060', emissive: '#ffb020', emissiveIntensity: 2.5, roughness: 0.3}),
    plaza: () => base('concrete'), kwood: () => std({color: '#5a4430', roughness: 0.8}), hydrant: () => std({color: '#f2c230', roughness: 0.45, metalness: 0.2}),
    fence: () => std({color: '#f4efe2', roughness: 0.7}),
    paintY: () => std({color: '#8a7640', roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}),   // worn, low-contrast centre dashes: bright 14 cm lines shimmer from the drone
  };
  return (key: string) => (M[key] ??= X[key]?.() ?? base(key));
}
export const RedTown: React.FC = () => { const out = useMemo(() => { const {bag, labels} = build(); return meshesOf(bag, labels, redMats()); }, []);
  return <>{out.map((o, i) => <primitive key={i} object={o} />)}</>; };

// ------------------------------------------------------------------ forest
/** pine / dead tree geometry (unit height). Dead trees: bare twisted trunk with long crooked branches (the scary ones) */
function pineGeo(lo: boolean, dead: boolean) {
  const parts: THREE.BufferGeometry[] = [], seg = lo ? 6 : 9;
  const trunk = new THREE.CylinderGeometry(0.01, 0.03, dead ? 1 : 0.45, lo ? 5 : 7); trunk.translate(0, dead ? 0.5 : 0.225, 0); parts.push(trunk);
  if (dead) { const r = R(41); for (let k = 0; k < (lo ? 7 : 14); k++) { const y = 0.3 + k * 0.045, L = 0.1 + r() * 0.2, b = new THREE.CylinderGeometry(0.0015, 0.007, L, 4); b.translate(0, L / 2, 0); b.rotateZ(0.9 + r() * 1.0); b.rotateY(r() * 2 * PI); b.translate(0, y, 0); parts.push(b);
      if (!lo && r() < 0.6) { const L2 = L * 0.5, b2 = new THREE.CylinderGeometry(0.001, 0.003, L2, 3); b2.translate(0, L2 / 2, 0); b2.rotateZ(-0.6 + r() * 1.2); b2.rotateY(r() * 2 * PI); b2.translate(0, y + L * 0.5, 0); parts.push(b2); } } }
  else { const tiers = lo ? 3 : 7; for (let k = 0; k < tiers; k++) { const u = k / tiers, rad = (0.24 - 0.19 * u) * (lo ? 1.05 : 1), hh = (lo ? 0.42 : 0.27) - 0.07 * u, y = 0.18 + u * 0.76;
      const c = new THREE.ConeGeometry(rad, hh, seg, 1, true); const p = c.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { if (p.getY(i) < -hh / 2 + 1e-4) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, p.getY(i) - 0.045 * (0.5 + 0.5 * Math.sin(a * 5 + k))); const rr = 1 + 0.16 * Math.sin(a * 7 + k * 2); p.setX(i, p.getX(i) * rr); p.setZ(i, p.getZ(i) * rr); } }
      c.computeVertexNormals(); c.rotateY(k * 0.7); c.translate(0, y + hh / 2, 0); parts.push(c); } }
  const g = mergeGeometries(parts.map((q) => { const n = q.index ? q.toNonIndexed() : q; for (const a of Object.keys(n.attributes)) if (!['position', 'normal'].includes(a)) n.deleteAttribute(a); return n; }), false)!;
  const p = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(p.count * 3), A = new THREE.Color(dead ? '#2e2a28' : '#101a14'), B = new THREE.Color(dead ? '#4a4440' : '#1e2e22'), T = new THREE.Color('#241a14');
  for (let i = 0; i < p.count; i++) { const rr = Math.hypot(p.getX(i), p.getZ(i)), y = p.getY(i), c = !dead && rr < 0.035 && y < 0.45 ? T : A.clone().lerp(B, Math.min(1, rr / 0.25)); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
}
/** the forest (static; a light wind sway on the near trees is not worth the cost) */
export const RForest: React.FC<{far?: boolean}> = ({far = true}) => {
  const o = useMemo(() => {
    const P = pines(), mat = new THREE.MeshStandardMaterial({vertexColors: true, roughness: 1, flatShading: true}), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), E = new THREE.Euler();
    const mk = (list: Pine[], lo: boolean, dead: boolean) => { const im = new THREE.InstancedMesh(pineGeo(lo, dead), mat, Math.max(1, list.length)); im.count = list.length;
      list.forEach((q, i) => { E.set(q.lean, q.ry, q.lean * 0.6); Q.setFromEuler(E); const w = dead ? 0.8 : 0.62; S.set(q.h * q.s * w, q.h, q.h * q.s * w); V.set(q.x, q.y - 0.3, q.z); M.compose(V, Q, S); im.setMatrixAt(i, M); });
      im.instanceMatrix.needsUpdate = true; im.castShadow = !lo; im.receiveShadow = true; im.frustumCulled = false; return im; };
    const near = P.filter((q) => q.near), farL = P.filter((q) => !q.near), g = new THREE.Group(), farG = new THREE.Group();
    g.add(mk(near.filter((q) => !q.dead), false, false), mk(near.filter((q) => q.dead), false, true));
    farG.add(mk(farL.filter((q) => !q.dead), true, false), mk(farL.filter((q) => q.dead), true, true));
    return {g, farG}; }, []);
  return <><primitive object={o.g} />{far && <primitive object={o.farG} />}</>;
};
export function forestSolids(): SBox[] { return pines().filter((q) => q.near && outside(q.x, q.z) < 130).map((q) => [q.x - 0.35 * q.s, q.x + 0.35 * q.s, 0, q.h * 0.5, q.z - 0.35 * q.s, q.z + 0.35 * q.s, 'pine'] as SBox); }

// ------------------------------------------------------------------ sky (dusk), mist, glows, lamp lights
export const SUN_DIR = new THREE.Vector3(-0.83, 0.02, -0.56).normalize();
function duskTex() {
  const [c, g] = cv(2048, 1024), r = R(12);
  const grd = g.createLinearGradient(0, 0, 0, 1024); for (const [k, col] of [[0, '#0e0c24'], [0.22, '#241c4a'], [0.38, '#4a3466'], [0.46, '#8a4a5e'], [0.5, '#c8645a'], [0.53, '#3a2630'], [1, '#141018']] as [number, string][]) grd.addColorStop(k, col);
  g.fillStyle = grd; g.fillRect(0, 0, 2048, 1024);
  // the sunset glow on one side (u ~ 0.5 = the sun's azimuth after placement)
  const sg = g.createRadialGradient(1024, 520, 10, 1024, 520, 700); sg.addColorStop(0, 'rgba(255,170,80,0.95)'); sg.addColorStop(0.25, 'rgba(255,120,70,0.5)'); sg.addColorStop(1, 'rgba(255,90,80,0)'); g.fillStyle = sg; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 40; i++) { const x = r() * 2048, y = 330 + r() * 160, w = 160 + r() * 380; for (let q = 0; q < 7; q++) { const near = 1 - Math.min(1, Math.abs(x - 1024) / 900); g.fillStyle = `rgba(${120 + 120 * near},${70 + 50 * near},${90},${0.12 + r() * 0.12})`; g.beginPath(); g.ellipse(x + q * w / 7, y + (r() - 0.5) * 16, w / 5, 6 + r() * 10, 0, 0, 7); g.fill(); } }
  for (let i = 0; i < 500; i++) { const y = r() * 300; g.fillStyle = `rgba(230,230,255,${0.2 + r() * 0.5 * (1 - y / 320)})`; g.beginPath(); g.arc(r() * 2048, y, r() < 0.1 ? 1.6 : 0.9, 0, 7); g.fill(); }
  const t = ctex(c); t.wrapS = THREE.RepeatWrapping; return t;
}
/** sunset dome: glow toward SUN_DIR (behind the forest), violet overhead. Follows the camera. */
export const DuskSky: React.FC<{cam: THREE.Vector3}> = ({cam}) => {
  const o = useMemo(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(1250, 64, 32), new THREE.MeshBasicMaterial({map: duskTex(), side: THREE.BackSide, fog: false, depthWrite: false})); m.renderOrder = -10;
    // sphere u = 0.5 is at -x... rotate so the glow (u 0.5) lands on SUN_DIR
    m.rotation.y = Math.atan2(-SUN_DIR.z, SUN_DIR.x); return m; }, []);
  o.position.copy(cam); return <primitive object={o} />;
};
function mistTex() { const [c, g] = cv(256, 256), r = R(17); for (let k = 0; k < 40; k++) { const x = 60 + r() * 136, y = 70 + r() * 116, rr = 30 + r() * 60, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } return ctex(c); }
let _mt: THREE.Texture | null = null;
/** ground mist billboards (face the camera, drift). c = centre, r = radius, ring = only between r0 and r (annulus round c) */
export const RMist: React.FC<{cam: THREE.Vector3; t: number; c?: V3; r?: number; r0?: number; n?: number; op?: number; col?: string; y?: number; s?: number}> = ({cam, t, c = C, r = 140, r0 = 0, n = 260, op = 0.14, col = '#7a88b0', y = 0.8, s = 1}) => {
  const o = useMemo(() => { const rr = R(31 + n + Math.round(r0)), im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: (_mt ??= mistTex()), color: col, transparent: true, opacity: op, depthWrite: false}), n);
    const seeds = Array.from({length: n}, () => ({a: rr() * 2 * PI, d: Math.sqrt(r0 * r0 + rr() * (r * r - r0 * r0)), s: (7 + rr() * 12) * s, h: rr() * 2.0, v: 0.2 + rr() * 0.5})); im.frustumCulled = false; im.renderOrder = 3; return {im, seeds}; }, [n, r, r0, op, col, s]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  o.seeds.forEach((q, i) => { const a = q.a + t * q.v * 0.6 / Math.max(10, q.d), x = c[0] + Math.cos(a) * q.d, z = c[2] + Math.sin(a) * q.d; V.set(x, hgt(x, z) + y + q.h, z);
    Q.setFromAxisAngle(Y, Math.atan2(cam.x - V.x, cam.z - V.z)); S.set(q.s * 1.8, q.s * 0.55, 1); M.compose(V, Q, S); o.im.setMatrixAt(i, M); });
  o.im.instanceMatrix.needsUpdate = true; return <primitive object={o.im} />;
};
/** sodium halos round the street lamps (+ extra points) */
export const RGlows: React.FC<{extra?: V3[]; k?: number}> = ({extra = [], k = 1}) => {
  const o = useMemo(() => { const pts = [...lamps().map(([x, , z]) => [x, LAMP_Y + 0.22, z] as V3), ...extra];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3));
    return new THREE.Points(g, new THREE.PointsMaterial({map: GLOW(), color: '#ffb24a', size: 3.4, sizeAttenuation: true, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending})); }, [extra.length]);
  (o.material as THREE.PointsMaterial).opacity = 0.85 * k; return <primitive object={o} />;
};
/** N sodium point lights at the N lamps nearest `at` (fixed count: no shader rebuilds) */
export const RLamps: React.FC<{at: THREE.Vector3 | V3; n?: number; i?: number; k?: number}> = ({at: a, n = 6, i = 26, k = 1}) => {
  const ax = Array.isArray(a) ? a[0] : a.x, az = Array.isArray(a) ? a[2] : a.z;
  const pick = lamps().map((p) => [p, Math.hypot(p[0] - ax, p[2] - az)] as [V3, number]).sort((p, q) => p[1] - q[1]).slice(0, n);
  return <>{Array.from({length: n}, (_, q) => { const p = pick[q]?.[0] ?? [0, -50, 0]; return <pointLight key={q} position={[p[0], LAMP_Y + 0.1, p[2]]} intensity={i * k} distance={18} decay={1.6} color="#ffb04a" />; })}</>;
};
/** the siren beacon + a pulsing glow (on = 0..1) */
export const SirenGlow: React.FC<{t: number; on: number}> = ({t, on}) => { const [x, , z] = SIREN.p, k = on * (0.55 + 0.45 * Math.max(0, Math.sin(t * 7)));
  return <><pointLight position={[x, SIREN.h + 3.7, z]} intensity={60 * k} distance={40} decay={1.4} color="#ffb020" />
    <sprite position={[x, SIREN.h + 3.7, z]} scale={[5 * (0.6 + k), 5 * (0.6 + k), 1]}><spriteMaterial map={GLOW()} color="#ffc040" transparent opacity={0.9 * k} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite></>; };

export function townSolids(): SBox[] {
  const o: SBox[] = [];
  for (const L of lots()) { const h = L.floors * 2.8 + 2.8, rr = Math.max(L.w, L.d) / 2; o.push([L.x - rr * 0.8, L.x + rr * 0.8, 0, h, L.z - rr * 0.8, L.z + rr * 0.8, 'house ' + L.idx]); }
  for (const [x, , z] of lamps()) o.push([x - 0.12, x + 0.12, 0, LAMP_Y + 0.6, z - 0.12, z + 0.12, 'lamp']);
  { const [x, , z] = SIREN.p; o.push([x - 1.7, x + 1.7, 0, SIREN.h + 4, z - 1.7, z + 1.7, 'siren tower']); }
  { const [x, , z] = HALL.p; o.push([x - 8, x + 8, 0, 12, z - 4, z + 4, 'town hall']); }
  return o;
}
