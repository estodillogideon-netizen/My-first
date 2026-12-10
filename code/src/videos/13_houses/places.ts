// 13 THE WALKING HOUSES - where everything is, and every house's move per beat. World: engine/kits/walkhouses/land (Crooked Creek).
// Main St runs along x at z 0. North-row houses (front wall z +9) face -z (ry PI); south-row houses (front wall z -9) face +z (ry 0).
// A house's door side is its local +z, so a house walks door-first. Times are story seconds (voice_v1).
import type {HouseSpec} from '../../engine/kits/walkhouses/houses';
import {Path, type Move, type V2} from '../../engine/kits/walkhouses/gait';
import {HILL, HILL_PATH, groundY} from '../../engine/kits/walkhouses/land';
import {SHOT_REAL as R, WORDS} from './timeline';
export type V3 = [number, number, number];
export const PI = Math.PI;
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const wordAt = (re: RegExp, t0 = 0, t1 = 1e9) => WORDS.find((w) => re.test(w[0]) && w[1] >= t0 && w[1] <= t1)?.[1] ?? t0;
export {R, groundY, HILL};

// ------------------------------------------------------------------ the houses
const WALLS = ['#7a9ab8', '#c8a868', '#a85a4a', '#e8dcc0', '#6a8a6a', '#b8b0c8', '#d89a6a', '#5a6a7a', '#9ab8a8', '#c8c0a0', '#8a6a8a', '#d8c8a8'];
const ROOFS = ['#2e3034', '#3a3330', '#2c3438', '#4a3430', '#26292e', '#3a4038'];
const DOORS = ['#8a2a24', '#2a4a3a', '#1e2a4a', '#6a4a2a', '#4a2a4a', '#c8a040'];
export const homeSpec = (i: number, over: Partial<HouseSpec> = {}): HouseSpec => ({id: 'home' + i, kind: 'home', seed: i + 1, w: 9.2 + rnd(i * 3) * 2, d: 8.8 + rnd(i * 5) * 1.2,
  wall: WALLS[i % WALLS.length], roof: ROOFS[Math.floor(rnd(i * 7) * ROOFS.length)], door: DOORS[Math.floor(rnd(i * 11) * DOORS.length)],
  lit: [rnd(i * 13) < 0.75, rnd(i * 17) < 0.65, rnd(i * 19) < 0.75, rnd(i * 23) < 0.65], curtain: [rnd(i * 29) < 0.6, rnd(i * 31) < 0.6, rnd(i * 37) < 0.5, rnd(i * 41) < 0.5], ...over});
export const HOMES: HouseSpec[] = Array.from({length: 40}, (_, i) => homeSpec(i));
export const TINY: HouseSpec = {id: 'tiny', kind: 'tiny', seed: 77, w: 6.2, d: 5.6, wall: '#a89a78', roof: '#4a3a32', door: '#6a3a2a', broken: true};
export const MAXH: HouseSpec = homeSpec(90, {id: 'max', wall: '#5a86b0', roof: '#2e3034', door: '#e8d8a0', gableFront: true, porch: true, lit: [true, true, true, true]});
export const BAKERY: HouseSpec = {id: 'bakery', kind: 'bakery', seed: 31, w: 10, d: 8, wall: '#9a4a36', roof: '#3a3330', door: '#2a3a2e'};
export const FIRE: HouseSpec = {id: 'fire', kind: 'fire', seed: 41, w: 12, d: 11, wall: '#9a2a22', roof: '#2a2a2e', door: '#2a2a2e'};
export const SCHOOL: HouseSpec = {id: 'school', kind: 'school', seed: 51, w: 26, d: 12, wall: '#a85a40', roof: '#3a3330', door: '#3a2a1e'};
export const MANSION: HouseSpec = {id: 'mansion', kind: 'mansion', seed: 61, w: 16, d: 13, wall: '#4a4458', roof: '#24222a', door: '#3a1a1a'};

/** a house already walking (no start-up): it is d metres along its path at time T */
export const going = (path: V2[], v: number, gait: Move['gait'] = 'walk', d = 0, T = 0): Move => ({path, tStand: -99, tGo: T - d / Math.max(0.1, v), v, gait, accel: 0.01});
/** distance along a path where it first comes within r of the summit */
const dAtR = (P: Path, r: number) => { for (let d = 0; d < P.len; d += 0.1) { const q = P.at(d); if (Math.hypot(q.x - HILL.x, q.z - HILL.z) < r) return d; } return P.len; };
/** straight line from a to b */
const line = (a: V2, b: V2): V2[] => [a, b];

// ------------------------------------------------------------------ a_town: midnight, the whole town walking (seen from high)
export type Walker = {spec: HouseSpec; move: Move};
export const TOWN_WALK: Walker[] = (() => { const o: Walker[] = []; let i = 0;
  // Main St: a column walking east (+x) down the middle of the street
  for (let k = 0; k < 9; k++) o.push({spec: HOMES[i++], move: going(line([-150, 0.6], [200, 0.6]), 1.8, 'walk', 210 - k * 15)});
  // North St: a column walking west
  for (let k = 0; k < 7; k++) o.push({spec: HOMES[i++], move: going(line([150, 44.6], [-200, 44.6]), 1.7, 'walk', 220 - k * 16)});
  // Hill Road: a few heading north out of town (toward the hill)
  for (let k = 0; k < 4; k++) o.push({spec: HOMES[i++], move: going(line([0.4, -40], [0.4, 200]), 1.9, 'walk', 150 - k * 17)});
  // South St: the bakery and the fire station
  o.push({spec: BAKERY, move: going(line([-150, -43.6], [200, -43.6]), 1.8, 'walk', 170)});
  o.push({spec: FIRE, move: going(line([-150, -43.6], [200, -43.6]), 1.8, 'walk', 150)});
  return o; })();

// ------------------------------------------------------------------ a_eaten: last night, on the hill: they walk into the mouth
/** the lanes up the last slope, converging inside the mouth (they fall in) */
const LANE = (dx: number): V2[] => [[dx * 1.2, 120], [dx * 1.1, 160], [dx, 196], [dx * 0.6, 214], [dx * 0.1, 228], [0, 238]];
export const HILL_V = 4.6;
export const HILL_LINE: Walker[] = (() => { const o: Walker[] = [], v = HILL_V, drop = HILL.mouth - 3;
  const P: V2[] = [...HILL_PATH.slice(2), [0, 222], [0, 232], [0, 240]], dc = dAtR(new Path(P), drop);
  // centre column on the path: the leader drops in at ~3.0 s, the next one at ~4.35 s, just before the jaws snap shut
  for (let k = 0; k < 7; k++) { const T = k === 0 ? 2.75 : 3.85 + (k - 1) * 17 / v; o.push({spec: HOMES[20 + k], move: going(P, v, 'run', dc, T)}); }
  for (const [j, dx] of [[1, 14]] as [number, number][]) { const LP = LANE(dx), dl = dAtR(new Path(LP), drop);
    for (let k = 0; k < 5; k++) { const T = (j ? 3.3 : 2.35) + k * 22 / v; o.push({spec: HOMES[27 + j * 5 + k], move: going(LP, v, 'run', dl, T)}); } }
  return o; })();
/** the mouth on the a_eaten beat: wide open, then CRUNCH on "eaten" */
export const EAT = {t: wordAt(/^eaten/, 4), snap: 0.13};
export const mouthOpenA = (t: number) => t < EAT.t - 0.05 ? 1 : 1 - sm((t - EAT.t + 0.05) / EAT.snap);
/** a house past the lip falls into the throat (y drops, nose tips down); returns the drop in metres */
export const dropOf = (x: number, z: number) => { const r = Math.hypot(x - HILL.x, z - HILL.z), u = Math.max(0, HILL.mouth - 3 - r); return u * u * 0.55 + u * 0.8; };

// ------------------------------------------------------------------ a_mine: our tiny house, limping alone down an empty Main St
export const TINY_A: Move = {...going(line([12, -0.4], [-200, -0.4]), 1.8, 'limp', 0, R.a_mine - 3.5), broken: 0, slowK: 0.6};

// ------------------------------------------------------------------ b_stand: midnight on Main St, the north row stands up and walks east
export const ROW_N = Array.from({length: 7}, (_, k) => ({x: -52 + k * 14, spec: HOMES[k + 2]}));
export const T_STAND = wordAt(/^stand/, 6.5), T_WALK = wordAt(/^walk$/, 8.5);
export const rowMove = (x: number, d: number, k: number): Move => {
  const zc = 9 + d / 2;   // centre of a north-row house: front wall on z +9, facing -z
  return {path: [[x, zc], [x, zc - 0.01]], tStand: T_STAND - 0.15 + 0.12 * k, standDur: 1.3, tGo: 1e9, v: 0, gait: 'walk'};
};
/** after standing: step forward into the street and turn east, all together */
export const rowWalk = (x: number, d: number, k: number): Move => {
  const zc = 9 + d / 2; return {path: [[x, zc], [x, zc - 3], [x + 2, zc - 7], [x + 8, 1.0], [x + 120, 1.0]], tStand: T_STAND - 0.15 + 0.12 * k, standDur: 1.3, tGo: T_WALK - 0.35 + 0.1 * k, v: 1.9, gait: 'walk', accel: 1.0};
};
/** the south row (across the street) stays sitting in this beat */
export const ROW_S = Array.from({length: 7}, (_, k) => ({x: -46 + k * 14, spec: HOMES[k + 12]}));

// ------------------------------------------------------------------ b_rule / b_lost: the man who was outside
export const MAN = {p: [-2, 0.12, -5.6] as V3};
/** in b_rule the north row is walking east along the middle of Main St: he stands on the south sidewalk as the legs stomp past */
export const RULE_T = wordAt(/^rule/, 10);
export const ruleWalk = (k: number): Move => going(line([-150, 0.4], [250, 0.4]), 2.2, 'walk', MAN.p[0] + 150 + 1.5 - 15 * k, RULE_T);
/** b_lost: the houses have walked off and sat down somewhere else; dirt patches where they were */
export const LOST_PATCHES = Array.from({length: 14}, (_, k) => ({x: -52 + (k % 7) * 14 + (k < 7 ? 0 : 6), z: k < 7 ? 14 : -14, w: 10, d: 9.4, ry: 0}));
export const LOST_PARKED = Array.from({length: 8}, (_, k) => ({spec: HOMES[k + 2], x: -120 + k * 17 + (k > 3 ? 120 : 0), z: 58 + (k % 2) * 12, ry: rnd(k) * 2 * PI}));
