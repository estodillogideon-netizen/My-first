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
const LANE = (dx: number): V2[] => [[dx * 1.2, 120], [dx * 1.1, 160], [dx, 190], [dx * 0.75, 204], [6.5, 216], [6.5, 240]];
export const HILL_V = 4.6;
export const HILL_LINE: Walker[] = (() => { const o: Walker[] = [], v = HILL_V, drop = HILL.mouth - 3;
  const P: V2[] = [...HILL_PATH.slice(2, 6), [-1.5, 190], [-4.5, 204], [-6, 216], [-6, 240]], dc = dAtR(new Path(P), drop);
  // centre column on the path: the leader drops in at ~3.0 s, the next one at ~4.35 s, just before the jaws snap shut
  for (let k = 0; k < 7; k++) { const T = 2.75 + k * 13 / v; o.push({spec: HOMES[20 + k], move: going(P, v, 'run', dc, T)}); }
  for (const [j, dx] of [[1, 14]] as [number, number][]) { const LP = LANE(dx), dl = dAtR(new Path(LP), drop);
    for (let k = 0; k < 5; k++) { const T = (j ? 4.0 : 2.35) + k * 22 / v; o.push({spec: HOMES[27 + j * 5 + k], move: going(LP, v, 'run', dl, T)}); } }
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

// ================================================================== c_* .. i_*: the rest of the story (2026-12-10)
import {distAt, parked} from '../../engine/kits/walkhouses/gait';
import {CREEK} from '../../engine/kits/walkhouses/land';
/** a house that walks the path and arrives (stops) exactly at time T */
export const arriveBy = (path: V2[], v: number, gait: Move['gait'], T: number, legs = 4, extra: Partial<Move> = {}): Move => {
  const m0: Move = {path, tStand: -99, tGo: 0, v, gait, accel: 0.8, ...extra}, end = new Path(path).len - 0.35; let a = 0, b = 200;
  for (let k = 0; k < 40; k++) { const c = (a + b) / 2; if (distAt(m0, c, legs) < end) a = c; else b = c; }
  return {...m0, tGo: T - b}; };
/** a house standing still (legs out) from tStand */
export const standing = (x: number, z: number, ry: number, tStand = -99, dur = 1.2, gait: Move['gait'] = 'walk', extra: Partial<Move> = {}): Move =>
  ({path: [[x, z], [x + Math.sin(ry) * 0.01, z + Math.cos(ry) * 0.01]], tStand, standDur: dur, tGo: 1e9, v: 0, gait, ...extra});

// ---- our street (Main St, east end): the tiny house sits on the south side, Max's house across the street
export const TINY_X = 52, TINY_Z = -9 - TINY.d / 2;
export const TINY_FIXED: HouseSpec = {...TINY, id: 'tiny_fixed', broken: false};
export const MAX_X = 40, MAX_Z = 9 + MAXH.d / 2;
export const STREET_S = [24, 38, 66, 80, 10, -4].map((x, k) => ({x, spec: HOMES[12 + k]}));
export const STREET_N = [26, 54, 68, 82, 12, -2].map((x, k) => ({x, spec: HOMES[2 + k]}));
/** the whole street sitting (day): south row faces +z, north row faces -z */
export const streetParked = () => [...STREET_S.map((r) => ({spec: r.spec, move: parked(r.x, -9 - r.spec.d / 2, 0)})), ...STREET_N.map((r) => ({spec: r.spec, move: parked(r.x, 9 + r.spec.d / 2, PI)})),
  {spec: MAXH, move: parked(MAX_X, MAX_Z, PI)}];

// ---- c_bakery (day): the school sits on Main St (south), the bakery walks in behind the row and sits next to it
export const SCHOOL_AT = {x: -75, z: -9 - SCHOOL.d / 2};
export const BAKERY_X = -55.5, BAKERY_Z = -9 - BAKERY.d / 2;
export const T_DONUT = wordAt(/^donuts/, 17);
export const BAKERY_C: Move = {...arriveBy([[0, -34], [-47, -34], [BAKERY_X, -26], [BAKERY_X, BAKERY_Z]], 2.6, 'walk', T_DONUT - 0.6), tSit: T_DONUT - 0.4, sitDur: 1.0};
/** kids on the sidewalk in front of the school, cheering at the bakery */
export const DONUT_KIDS = Array.from({length: 7}, (_, k) => ({x: -66 + k * 1.35 + rnd(k) * 0.4, z: -5.4 - rnd(k + 9) * 1.2, ry: PI + (rnd(k + 3) - 0.5) * 0.9}));

// ---- c_millers (night): the Millers' house climbs out of the creek and shakes like a wet dog
export const MILLERS = homeSpec(33, {id: 'millers', wall: '#6a8a6a'});
export const MILL_X = -30, T_SHAKE = wordAt(/^shakes/, 19.5);
export const MILLERS_M: Move = arriveBy([[MILL_X, CREEK(MILL_X) - 14], [MILL_X, CREEK(MILL_X) - 4], [MILL_X, CREEK(MILL_X) + 3], [MILL_X, CREEK(MILL_X) + 7]], 2.6, 'walk', T_SHAKE - 0.1);

// ---- c_fire (night): the fire station runs at the front, the column walks behind it
export const FIRE_C: Move = going(line([-150, 0.6], [250, 0.6]), 3.4, 'run', 110, R.c_fire);
export const FIRE_COL = Array.from({length: 6}, (_, k) => ({spec: HOMES[k], move: going(line([-150, 0.6], [250, 0.6]), 1.8, 'walk', 92 - k * 13.5, R.c_fire)}));

// ---- c_mansion (night): the eight-legged mansion walks over the camera
export const MANSION_C: Move = going(line([-80, 0], [200, 0]), 2.4, 'walk', 80 - 17.5, R.c_mansion);

// ---- c_mail (day): the mailman cries at an empty lot (the house walked off with the mailbox)
export const MAIL_P: V3 = [9.5, 0.12, -5.9];

// ---- d_toby .. d_grandpa (day): home
export const TOBY_P: V3 = [TINY_X - 0.3, 0.12, -7.3];
export const DAD_P: V3 = [TINY_X - 3.4, 0.12, -8.6], GPA_P: V3 = [TINY_X - 1.15, 0.52, TINY_Z + TINY.d / 2 + 0.55];

// ---- d_tiny / d_alive (night): the tiny house standing in its lot
export const TINY_UP = standing(TINY_X, TINY_Z, 0, R.d_tiny - 1.5, 1.2, 'limp', {broken: 0});
// ---- d_limps (night): the column walks east; ours limps far behind
export const LIMP_COL = Array.from({length: 7}, (_, k) => ({spec: HOMES[k + 20], move: going(line([-200, 0.6], [300, 0.6]), 1.9, 'walk', 200 + 30 - k * 14, R.d_limps)}));
export const TINY_LIMP: Move = {...going(line([-200, -0.6], [300, -0.6]), 1.8, 'limp', 120, R.d_limps), broken: 0, slowK: 0.6};

// ---- d_school (day): the kids in front of the school laugh at Toby
export const SCHOOL_KIDS = Array.from({length: 6}, (_, k) => ({x: -67.5 + k * 1.5 + rnd(k + 4) * 0.3, z: -6.6 - (k % 2) * 0.9, ry: rnd(k + 7) * 0.5 - 0.25}));
export const TOBY_SCHOOL: V3 = [-63.6, 0.02, -1.8];

// ---- e_* (night, before midnight): the whole town sitting, every light on; the hill hums
export const TOWN_SIT = [
  ...Array.from({length: 11}, (_, k) => ({spec: HOMES[k], x: -66 + k * 14, z: 9 + HOMES[k].d / 2, ry: PI})),
  ...Array.from({length: 11}, (_, k) => ({spec: HOMES[k + 12], x: -60 + k * 14, z: -9 - HOMES[k + 12].d / 2, ry: 0})),
  ...Array.from({length: 9}, (_, k) => ({spec: HOMES[k + 24], x: -54 + k * 14, z: 44 - 9 - HOMES[k + 24].d / 2, ry: 0})),
];
export const humOpen = (t: number) => 0.004 + 0.006 * (0.5 + 0.5 * Math.sin(t * 2.1));
/** e_other: houses walking down Hill Rd, away from the hill */
export const AWAY = Array.from({length: 6}, (_, k) => ({spec: HOMES[k + 6], move: going(line([0.4, 150], [0.4, -100]), 1.9, 'walk', 60 + k * 15, R.e_other)}));

// ---- f_loud / f_stood / f_max (night): our street, then every house stands at once
export const T_STOOD = wordAt(/^stood/, 67);
export const T_CRACK = wordAt(/^cracked/, 65);
export const STREET_UP = () => [...STREET_S.map((r, k) => ({spec: r.spec, move: standing(r.x, -9 - r.spec.d / 2, 0, T_STOOD - 0.25 + rnd(k) * 0.12, 0.75)})),
  ...STREET_N.map((r, k) => ({spec: r.spec, move: standing(r.x, 9 + r.spec.d / 2, PI, T_STOOD - 0.25 + rnd(k + 5) * 0.12, 0.75)}))];
export const TINY_STOOD = standing(TINY_X, TINY_Z, 0, T_STOOD - 0.2, 0.9, 'limp', {broken: 0});
export const MAX_STOOD = standing(MAX_X, MAX_Z, PI, T_STOOD - 0.2, 0.75);
/** f_ran: everyone runs up Hill Rd in three lanes */
export const RUN_UP = (() => { const o: Walker[] = []; let i = 0;
  for (const dx of [0, -13, 13]) for (let k = 0; k < 6; k++) o.push({spec: HOMES[(i++ * 7) % 40], move: going([[dx * 0.4, 30], [dx, 70], [dx, 120], [dx, 200]], 4.4, 'run', 26 + k * 16 + (dx ? 8 : 0) + rnd(i) * 3, R.f_ran)});
  return o; })();
/** f_max: Max's house runs past us along Main St (west), toward Hill Rd */
export const T_PAST = wordAt(/^past/, 73.5);
export const MAX_RUN: Move = going(line([140, -1.2], [-60, -1.2]), 3.6, 'run', 140 - TINY_X, T_PAST);
export const TINY_WAIT = standing(TINY_X, TINY_Z, 0, 60, 1.0, 'limp', {broken: 0});
/** f_limp .. f_alone: ours steps out of its lot and limps west after them */
export const TINY_GO: Move = {path: [[TINY_X, TINY_Z], [TINY_X, -7.5], [TINY_X - 2.5, -3.2], [TINY_X - 7, -1.4], [TINY_X - 13, -1.2], [TINY_X - 20, -1.2], [TINY_X - 30, -1.2], [-200, -1.2]], tStand: 60, tGo: R.f_limp + 0.3, v: 2.0, gait: 'limp', accel: 0.8, broken: 0, slowK: 0.55};
export const LIMP_T = WORDS.filter((w) => /^limp[,.]/i.test(w[0])).map((w) => w[1]);

// ---- g_* (night): from the window, the whole town on the hill
export const TINY_WATCH = standing(0.4, 30, 0, 60, 1, 'limp', {broken: 0});
/** the climb: parallel lanes 15 m apart up the hill (no squeezing together), houses 24+ m apart along a lane; they stop below the rim and wait */
const CLIMB = (dx: number): V2[] => [[dx, 60], [dx, 100], [dx, 140], [dx, 170], [dx, 192]];
export const T_LIST = {mansion: wordAt(/^mansion/, 91), bakery: wordAt(/^bakery/, 92), fire: wordAt(/^station/, 93), max: wordAt(/^Max\.$/, 94), hundreds: wordAt(/^Hundreds/, 95)};
export const CLIMBERS: Walker[] = (() => { const o: Walker[] = [], T = T_LIST.mansion, taken: [number, number, number][] = [];
  const named: [HouseSpec, number, number, number][] = [[MANSION, 0, 112, 22], [BAKERY, 15, 128, 6], [FIRE, -15, 122, 6], [MAXH, 15, 100, 6]];   // spec, lane, d, keep-clear radius
  for (const [spec, dx, d, r] of named) { o.push({spec, move: {...going(CLIMB(dx), 1.6, 'walk', d, T), hold: 132}}); taken.push([dx, d, r]); }
  const lanes = [-45, -30, -15, 0, 15, 30, 45]; let k = 0;
  for (const dx of lanes) for (let d = 4; d < 128; d += 24) { const dd = d + (Math.abs(dx) % 2) * 6;
    if (taken.some(([x, q, r]) => Math.abs(x - dx) < (r > 10 ? 31 : 1) && Math.abs(q - dd) < 12 + r)) continue;
    o.push({spec: {...HOMES[k % 40], id: 'climb' + k}, move: {...going(CLIMB(dx), 1.5, 'walk', dd, T), hold: 132 - (Math.abs(dx) > 20 ? 6 : 0)}}); k++; }
  return o; })();
/** g_open .. g_crunch: the mouth opens; they walk in one by one; Max's window goes dark; CRUNCH */
export const T_OPEN = wordAt(/^opened/, 99), T_CRUNCH = wordAt(/^CRUNCH/, 109);
export const mouthOpenG = (t: number) => t < T_OPEN - 0.9 ? 0 : t < T_CRUNCH - 0.05 ? sm((t - T_OPEN + 0.9) / 1.8) : 1 - sm((t - T_CRUNCH + 0.05) / 0.13);
/** one by one: two straight parallel lanes (x = -6 / +6, 12 m apart, clear of the open lids at x +-16.7), houses alternating sides */
const INTO = (x: number): V2[] => [[x, 150], [x, 185], [x, 210], [x, 225], [x, 236]];
const LANES_IN = [-6, 6];
export const T_DARK = wordAt(/^dark/, 108);
const SLOT = 1.6, V_IN = 3.6, MAX_SLOT = 2;
export const INTO_LINE: Walker[] = (() => { const o: Walker[] = [], drop = HILL.mouth - 3;
  for (let k = -4; k < 7; k++) { if (k === MAX_SLOT) continue; const P = INTO(LANES_IN[((k % 2) + 2) % 2]), dc = dAtR(new Path(P), drop);
    o.push({spec: {...HOMES[((k + 4) * 3) % 40], id: 'into' + k}, move: going(P, V_IN, 'walk', dc, T_DARK - 0.25 + (k - MAX_SLOT) * SLOT)}); }
  return o; })();
/** Max's house is one of them; it drops in on "dark" */
export const MAX_INTO: Move = (() => { const P = INTO(LANES_IN[MAX_SLOT % 2]), dc = dAtR(new Path(P), HILL.mouth - 3); return going(P, V_IN, 'walk', dc, T_DARK - 0.25); })();

// ---- h_* (morning): the town is gone. Dirt patches, footprints up the hill, ours on three legs
export const GONE_PATCHES = [...TOWN_SIT.map((h) => ({x: h.x, z: h.z, ry: h.ry, w: h.spec.w + 0.6, d: h.spec.d + 0.4})),
  ...STREET_S.map((r) => ({x: r.x, z: -9 - r.spec.d / 2, ry: 0, w: r.spec.w + 0.6, d: r.spec.d + 0.4}))];
/** footprints: pairs of round prints up Hill Rd and the slope, in several lanes */
export const PRINTS = (() => { const o: {x: number; z: number; r: number}[] = [];
  for (const dx of [-13, -6, 0, 6, 13]) for (let z = 8; z < 214; z += 2.4) { const k = o.length, q = Math.max(0, (z - 150) / 70);
    const x = dx * (1 - q * 0.9) + (k % 2 ? 1.6 : -1.6) + Math.sin(z * 0.07 + dx) * 1.2; o.push({x, z: z + rnd(k) * 0.8, r: 0.55 + rnd(k + 1) * 0.15}); }
  return o; })();
export const TINY_MORN = standing(8, -1.2, -PI / 2, -99, 1, 'limp', {broken: 0});
export const TINY_MORN_X = 8, TINY_MORN_Z = -1.2;
// ---- i_* : Dad fixes the leg; tonight it hums again, and the house walks
export const TINY_HOME = parked(TINY_X, TINY_Z, 0);
export const T_FIXED = wordAt(/^fixed/, 125.5);
export const T_BACK = wordAt(/^back\.?$/, 128);
export const TINY_CALLED: Move = {path: [[TINY_X, TINY_Z], [TINY_X, -7.5], [TINY_X - 2.5, -3.0], [TINY_X - 7, 0.2], [TINY_X - 14, 0.6], [TINY_X - 22, 0.6], [TINY_X - 32, 0.6]], tStand: R.i_end + 0.25, standDur: 1.0,
  tGo: R.i_end + 1.4, v: 2.4, gait: 'walk', accel: 1.0};
