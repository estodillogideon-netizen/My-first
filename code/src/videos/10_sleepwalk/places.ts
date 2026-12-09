// 10 SLEEPWALK TOWN — where things are + everybody's poses per shot (shared by set.tsx and takes.ts so cameras frame the real pose).
// World: the suburb street (engine kits/suburb, night) runs along x, road z 8.3..16.7; near row (side +1) fronts at z -1.05, far row at z 26.05.
// The street ends at x ~200 and the road climbs the hill to HOLLOWAY MILL (kits/sleepwalk/hill: gate at x 247, y 22).
import type {RobloxP} from '../../engine/chars/roblox';
import {pjPerson, type CrowdP} from '../../engine/chars/crowd';
import {DOORS, roadAt, GATE_X, hillY, ROAD_Z} from '../../engine/kits/sleepwalk/hill';
import {SHOT_REAL as R, WORDS} from './timeline';
import {KAI, MOM, LOPEZ, TWIN_A, TWIN_B, KIM, MAIL, PJ} from './cast';

export type V3 = [number, number, number];
export const PI = Math.PI;
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
export const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const yawTo = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
export const wordsAt = (re: RegExp, t0 = 0, t1 = 1e9) => WORDS.filter((w) => re.test(w[0]) && w[1] >= t0 && w[1] <= t1).map((w) => w[1]);
/** lip sync on the voice between a and b */
export const talkAt = (t: number, a: number, b: number) => { if (t < a || t > b) return 0; const w = WORDS.find((q) => t >= q[1] && t <= q[2] + 0.02); return w ? 0.25 + 0.5 * Math.abs(Math.sin((t - w[1]) * 17)) : 0; };
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------- the street + doors
export const KAI_DOOR = DOORS.findIndex((d) => d.idx === 3);      // Kai's house: near row, two floors, x -13.6
export const HERO_DOOR = DOORS.findIndex((d) => d.idx === 13);    // across the street: the first door that opens (h_door)
/** when each door opens (story seconds): the hero door first, then a wave out along the street */
/** the doors the crane sees open (a wave rolling down the street) */
const isWave = (i: number) => DOORS[i].x > -30 && DOORS[i].x < 95;
const isNear = (i: number) => Math.abs(DOORS[i].x - DOORS[HERO_DOOR].x) < 16 && i !== HERO_DOOR;
/** the hero door opens first; its neighbours open with it (the crane reveals every door opening at once); the rest of the street opened earlier */
export const doorOpenT = (i: number) => i === HERO_DOOR ? R.h_door + 0.05 : isNear(i) ? R.h_door + 0.35 + 0.05 * Math.abs(DOORS[i].x - DOORS[HERO_DOOR].x) + 0.5 * rnd(i)
  : isWave(i) ? R.h_door + 0.4 + 0.02 * Math.abs(DOORS[i].x - DOORS[HERO_DOOR].x) + 0.7 * rnd(i)
  : R.h_door - 16 + 0.03 * Math.abs(DOORS[i].x - DOORS[HERO_DOOR].x) + 2.0 * rnd(i);
export const doorOpen = (i: number, t: number) => sm((t - doorOpenT(i)) / (i === HERO_DOOR ? 0.65 : 0.9));
/** the walk out of a door: inside the hall -> porch step -> path -> gate -> sidewalk -> into the road, then up the street (+x) */
type Pt = [number, number, number];
export const SLEEP_V = 0.62, SLEEP_STEP = 0.42;
export function doorPath(i: number, k: number): Pt[] {
  const d = DOORS[i], s = d.side, j = (rnd(i * 7 + k) - 0.5) * 0.35, lane = ROAD_Z + (s > 0 ? -1 : 1) * (1.2 + 2.2 * rnd(i * 3 + k * 5));
  const walkZ = s > 0 ? 6.25 : 18.75;
  const ins = i === HERO_DOOR && k === 0 ? -0.36 : 0.85;   // the hero waits INSIDE the deep door frame (between the lit hall and the leaf)
  return [[d.x + j, 0.3, d.face - s * ins], [d.x + j, 0.3, d.face + s * 0.9], [d.x + j * 0.5, 0.12, d.porch + s * 0.4], [d.x, 0.12, d.gate], [d.x + 0.8, 0.12, walkZ],
    [d.x + 4.5, 0.02, lane], [d.x + 400, 0.02, lane]];
}
/** a point at distance u along a polyline + its heading */
export function along(P: Pt[], u: number): {p: V3; ry: number} {
  let rest = Math.max(0, u);
  for (let a = 0; a + 1 < P.length; a++) { const A = P[a], B = P[a + 1], L = Math.hypot(B[0] - A[0], B[2] - A[2]);
    if (rest <= L || a + 2 === P.length) { const k = L > 0 ? Math.min(1, rest / L) : 0; return {p: [lerp(A[0], B[0], k), lerp(A[1], B[1], k), lerp(A[2], B[2], k)], ry: Math.atan2(B[0] - A[0], B[2] - A[2])}; }
    rest -= L; }
  const Z = P[P.length - 1]; return {p: [Z[0], Z[1], Z[2]], ry: 0};
}
/** how many come out of each door (1-4) and when the k-th one steps out */
export const nOut = (i: number) => i === KAI_DOOR ? 0 : i === HERO_DOOR ? 1 : 3 + Math.floor(rnd(i * 13) * 3.6);
export const outT = (i: number, k: number) => doorOpenT(i) + (i === HERO_DOOR && k === 0 ? 0.62 : isNear(i) || isWave(i) ? 0.55 + k * 1.3 + 0.4 * rnd(i * 5 + k) : 0.5 + k * 2.1 + 0.8 * rnd(i * 5 + k));
/** the street crowd at story time t (instanced). skipHero: leave out the ones drawn as full characters */
export function streetCrowd(t: number, xMin = -130, xMax = 170, skip: (i: number, k: number) => boolean = () => false): CrowdP[] {
  const out: CrowdP[] = [];
  DOORS.forEach((d, i) => { if (d.x < xMin || d.x > xMax) return; for (let k = 0; k < nOut(i); k++) { if (skip(i, k)) continue; const t0 = outT(i, k); if (t < t0) continue;
    const u = (t - t0) * SLEEP_V * (0.85 + 0.3 * rnd(i + k * 31)), q = along(doorPath(i, k), u);
    out.push(pjPerson(i * 5 + k, q.p, q.ry, {walk: u / SLEEP_STEP, gait: 'sleep'})); } });
  return out;
}
/** a person who stepped out of a door, as a full Roblox character (hero doors near the lens) */
export function doorWalker(i: number, k: number, t: number, who: string, o: Partial<RobloxP> = {}): RobloxP {
  const t0 = outT(i, k), u = Math.max(0, (t - t0) * SLEEP_V), q = along(doorPath(i, k), u - 0.0);
  return {who, p: q.p, ry: q.ry, t, walk: u / SLEEP_STEP, stepLen: SLEEP_STEP, stride: 0.55, sleepwalk: 1, expr: 'sleep', ...o};
}
/** doors whose people are drawn as full characters in h_door (near the camera's crane path) */
export const NEAR_DOORS = DOORS.map((d, i) => i).filter(isNear);
/** the river down the main street: people already on the road walking +x (flat street, lanes z 9.4..15.6) */
/** a crowd lattice (v2): lanes across, evenly spaced slots along, ONE speed, so no two people ever share a body (random placement +
 * per-person speeds made walkers overlap and pass through each other). Returns the base x offset (0..span) and the lane offset. */
function lattice(i: number, n: number, span: number, lanes: number, laneW: number, seed: number): {xb: number; dz: number} {
  const L = i % lanes, slot = Math.floor(i / lanes), per = Math.ceil(n / lanes), sp = span / per;
  return {xb: (slot + (L % 2 ? 0.5 : 0) + 0.3 * (rnd(i * 3 + seed) - 0.5)) * sp, dz: (L - (lanes - 1) / 2) * laneW + 0.24 * (rnd(i * 7 + seed) - 0.5)};
}
export function streetStream(t: number, n: number, x0: number, x1: number, seed = 0, gap?: [number, number], gapT = t): CrowdP[] {
  const out: CrowdP[] = [], span = x1 - x0, v = SLEEP_V;
  for (let i = 0; i < n; i++) { const q = lattice(i, n, span, 5, 1.3, seed), x = x0 + ((q.xb + t * v) % span), z = ROAD_Z + q.dz;
    const xg = x0 + ((q.xb + gapT * v) % span); if (gap && xg > gap[0] && xg < gap[1]) continue;
    out.push(pjPerson(i + seed * 1000 + 5000, [x, 0.02, z], PI / 2 + (rnd(i * 11) - 0.5) * 0.12, {walk: (t * v) / SLEEP_STEP + rnd(i) * 7, gait: 'sleep'})); }
  return out;
}
/** the river of sleepwalkers on the road up the hill (h_hill, n_join): a stream along +x, lanes across the road */
export function roadStream(t: number, n: number, x0: number, x1: number, seed = 0): CrowdP[] {
  const out: CrowdP[] = [], span = x1 - x0, v = SLEEP_V;
  for (let i = 0; i < n; i++) { const q = lattice(i, n, span, 7, 1.0, seed), x = x0 + ((q.xb + t * v) % span);
    const p = roadAt(Math.min(x, GATE_X - 1), q.dz); out.push(pjPerson(i + seed * 1000, [p[0], p[1] - 0.02, p[2]], PI / 2 + (rnd(i * 11) - 0.5) * 0.12, {walk: (t * v) / SLEEP_STEP + rnd(i) * 7, gait: 'sleep'})); }
  return out;
}
void hillY; void KAI; void MOM; void LOPEZ; void TWIN_A; void TWIN_B; void KIM; void MAIL; void PJ;

// ---------------------------------------------------------------- Kai's house (kits/sleepwalk/home: KaiHouse local points -> world with kw)
import {kw, kry} from '../../engine/kits/sleepwalk/home';
import {KH} from '../../engine/kits/hollow/houses';
export {kw, kry};
/** Kai lying in bed (local: bed along z, pillow at z -0.25): feet point + world heading of the body (head toward -z world) */
export const BED_FEET = kw([-5.15, KH.U + 0.78, -1.6]);
export const BED_HEAD = kw([-5.15, KH.U + 0.85, -0.3]);
/** the stairs: tread surface height at local z (16 treads, 0.3 deep, 0.1875 rise, bottom at z -0.75) */
export const stairY = (z: number) => cl(KH.F + 0.1875 * ((z + 0.45) / 0.3 + 1) + 0.025, KH.F, KH.U);
/** Mom's sleepwalk through the house (local points): her room -> the top of the stairs -> down -> the hall -> out the front door -> the street */
const MOM_PATH_L: V3[] = [[3.2, KH.U, 3.9], [0.95, KH.U, 4.35], [0.95, KH.U, 4.05], [0.95, KH.F, -0.75], [0.25, KH.F, -2.6], [0.0, KH.F, -5.2], [0.0, KH.F, -7.2], [0.0, 0.0, -8.0], [0.6, 0.0, -10.8], [2.2, 0.0, -14.0]];
/** where Mom is in the house at path distance u (world point + world heading); y follows the treads on the stairs */
export function momHouse(u: number): {p: V3; ry: number} {
  const q = along(MOM_PATH_L.map((p) => [p[0], p[1], p[2]] as Pt), u), L = q.p;
  const y = L[2] < 4.1 && L[2] > -0.8 && Math.abs(L[0] - 0.95) < 0.3 ? stairY(L[2]) : L[1];
  return {p: kw([L[0], y, L[2]]), ry: kry(q.ry)};
}
/** path distance of Mom per shot (cut-to-cut continuity is cheated: she is further along in each new shot) */
export const MOM_V = 0.5;
export const momU = (t: number, shot: string) => ({n_steps: 3.0, n_slippers: 4.6, n_door: 11.0}[shot] ?? 0) + MOM_V * (t - (R[shot] ?? t));

// ---------------------------------------------------------------- inside the mill (kits/sleepwalk/mill; local coords -> world with mw)
import {mw, MILL} from '../../engine/kits/sleepwalk/mill';
export {mw, MILL};
type W = {p: V3; ry: number; gait: 'work' | 'stand' | 'sleep'; id: number};
/** the night shift: everyone at a job (local mill coords). Static places; ids are stable */
export const WORKERS: W[] = (() => { const o: W[] = []; let id = 9000; const A = (p: V3, ry: number, gait: W['gait'] = 'work') => o.push({p, ry, gait, id: id++});
  for (const x of [11.4, 13.8, 16.2, 18.4]) A([x, 0, -7.0], PI);                     // painting Kai's house copy + neighbours
  for (const x of [4.6, 6.8, 21.4, 25.2]) A([x, 0, -7.0], PI);
  for (const x of [5.6, 8.0, 10.4, 15.4, 18.0, 20.6]) A([x, 0, 6.9], 0);                 // hammering the stud frames
  for (const [x, y] of [[7.0, 1.63], [9.6, 1.63], [17.0, 1.63], [20.0, 3.43], [6.2, 3.43]]) A([x, y, 6.35], 0);   // up on the scaffolds (ON the planks, z 5.95..7.15)
  for (const x of [30.6, 32.4, 35.4]) A([x, 0, -15.0], PI);                             // the school
  for (const x of [30.4, 32.6, 34.0]) A([x, 0.2, 13.1], 0);                             // the kitchen
  for (let x = 28.5; x < 43; x += 2.4) { A([x, 0, -1.55], 0); A([x + 1.2, 0, 1.55], PI); }   // along the belt
  for (let k = 0; k < 14; k++) A([3 + k * 1.7, 0, (k % 2 ? 2.2 : -2.2) + (rnd(k) - 0.5) * 0.6], PI / 2 + (rnd(k * 3) - 0.5) * 2.5, 'stand');   // on the street copy
  return o; })();
/** a slow stream of sleepwalkers carrying things through the aisles (local) */
export function millWalkers(t: number, n = 40): CrowdP[] {
  const out: CrowdP[] = [];
  for (let i = 0; i < n; i++) { const v = SLEEP_V, dir = i % 2 ? 1 : -1, span = 54, per = Math.ceil(n / 6), u = ((Math.floor(i / 6) + 0.3 * rnd(i * 5 + 2)) * span / per + t * v) % span;
    const x = dir > 0 ? 4 + u : 58 - u, z = [-5.6, -3.8, 3.8, 4.9, -12.8, 12.4][i % 6] + (rnd(i * 9) - 0.5) * 0.2;   // lanes apart, one speed: nobody walks through anybody
    if (x > 26 && x < 46 && Math.abs(z) < 3) continue;                       // the belt + its workers
    if (x > 38 && z > 2) continue;                                            // the rows of copies (and the f_copies lens)
    if (x > 27.5 && z > 10) continue;                                         // the kitchen platform
    if (x > 39 && z < -10) continue;                                          // the cots
    out.push(pjPerson(i + 7000, mw([x, 0, z]), dir > 0 ? PI / 2 : -PI / 2, {walk: (t * v) / SLEEP_STEP + rnd(i) * 7, gait: 'sleep'})); }
  return out;
}
export const workerCrowd = (skip: (w: W) => boolean = () => false): CrowdP[] => WORKERS.filter((w) => !skip(w)).map((w) => pjPerson(w.id, mw(w.p), w.ry, {gait: w.gait}));
/** a worker drawn as a full character (near the lens): hammering / painting arms */
export const workerRoblox = (w: W, t: number): RobloxP => ({who: PJ[w.id % 8], p: mw(w.p), ry: w.ry, t, expr: 'sleep', sleepwalk: w.gait === 'stand' ? 1 : 0,
  arms: w.gait === 'work' ? {flex: 1.1 + 0.45 * Math.max(0, Math.sin(t * 5 + w.id)), abd: 0.15, elbow: 0.7 + 0.3 * Math.sin(t * 5 + w.id), k: 1} : undefined, nod: 0.25});
/** blank grey bodies riding the belt into the machine (lying, head first) */
export function beltBodies(t: number): CrowdP[] {
  const {x0, x1, y} = MILL.belt, out: CrowdP[] = [], gap = 2.6, v = 0.45;
  for (let k = 0; k < 9; k++) { const x = x0 + 0.6 + ((k * gap + t * v) % (x1 - x0 - 0.6)); if (x > x1 - 0.9) continue;
    out.push({p: mw([x, y + 0.06, 0]), ry: -PI / 2, gait: 'lie', s: 1, top: '#9aa0a8', pants: '#8a9098', skin: '#b8bcc2', hair: '#9aa0a8', eyes: 0, id: 8000 + k}); }
  return out;
}
/** the copies: rows standing in the bay (+z side, facing -z), eyes open */
export const COPY_ROWS = 6, COPY_COLS = 18;
export const copySpot = (r: number, c: number): V3 => [40.4 + c * 1.2 + (r % 2) * 0.6, 0, 7.6 + r * 1.6];
export function copyCrowd(skipFront = true): CrowdP[] {
  const out: CrowdP[] = [];
  for (let r = 0; r < COPY_ROWS; r++) for (let c = 0; c < COPY_COLS; c++) { if (skipFront && r === 0 && c >= 3 && c < 11) continue;
    out.push(pjPerson(6000 + r * 40 + c, mw(copySpot(r, c)), PI, {gait: 'stand', eyes: 1})); }
  return out;
}
/** the front row of copies, drawn as full characters: the baker, the twins, Mrs Kim, the mailman, Mom, two neighbours */
export const COPY_FRONT = [LOPEZ, TWIN_A, TWIN_B, KIM, MAIL, MOM, PJ[2], PJ[5]];
export const copyFront = (t: number): RobloxP[] => COPY_FRONT.map((who, k) => ({who, p: mw(copySpot(0, 3 + k)), ry: PI, t, expr: 'neutral' as const}));
/** the real people asleep on the cots (-z side) */
export function sleepers(): CrowdP[] {
  const out: CrowdP[] = []; let i = 0;
  for (let x = 40; x < 63; x += 2.4) for (const z of [-17.2, -14.6, -12.0, -9.4]) out.push(pjPerson(5000 + i++, mw([x, 0.32, z + 0.1]), 0, {gait: 'lie'}));
  return out;
}
/** the copies walking out of the gate (f_home): a line from the bay to the gate (local x decreasing) */
export function copiesLeaving(t: number, n = 70): CrowdP[] {
  const out: CrowdP[] = [], v = 0.75, span = 46;
  for (let i = 0; i < n; i++) { const u = (i * 0.66 + t * v) % span, x = 47 - u, z = (i % 3 - 1) * 0.75 + (x < 8 ? 0 : 3.6 * Math.min(1, (x - 8) / 12));
    out.push(pjPerson(4000 + i, mw([x, 0, z]), -PI / 2, {walk: t * v / 0.5 + i, gait: 'walk', eyes: 1})); }
  return out;
}
/** Kai and Mom in the mill */
export const KAI_GATE: V3 = [2.2, 0, -0.6];
export const MOM_LINE: V3 = [38.2, 0, -1.6];
export const KAI_LINE: V3 = [37.2, 0, -2.3];
export const KAI_SCAN: V3 = [41.2, 0, -6.4];

// ---------------------------------------------------------------- the town at midnight: the examples (street lanes near the curb, walking +x)
/** Mr Lopez with his tray (e_baker, e_bread: one continuous walk) */
export const lopezAt = (t: number): V3 => [-24 + SLEEP_V * (t - R.e_baker), 0.02, 9.95];
/** the twins hand in hand (e_twins, e_step) */
export const twinsX = (t: number) => -40 + 0.55 * (t - R.e_twins);
export const TWIN_Z: [number, number] = [9.55, 10.45];   // 0.9 m apart: shoulders clear, the inner hands just meet
/** Mrs Kim: out of her door without the cane (e_kim), then running down the street (e_run) */
export const KIM_DOOR = DOORS.findIndex((d) => d.idx === 4);
export const kimWalk = (t: number) => { const u = 1.21 + Math.max(0, (t - R.e_kim - 0.1) * 0.42); return {...along(doorPath(KIM_DOOR, 9), u), u}; };
export const kimRunX = (t: number) => -17.2 + 2.7 * (t - R.e_run);
export const KIM_RUN_Z = 8.95;
/** the mailman on the near sidewalk: walks, stops at the mailbox of house #5 and posts a letter (e_mail, e_nobody) */
export const MAIL_DOOR = DOORS.findIndex((d) => d.idx === 5);
export const MAILBOX: V3 = [DOORS[MAIL_DOOR].x + 1.05, 1.15, 3.95 + 0.3];
export const mailX = (t: number) => { const t0 = R.e_mail, stop = MAILBOX[0] - 0.45, x0 = stop - SLEEP_V * 1.1; const ta = t0 + 1.1;
  return t < ta ? x0 + SLEEP_V * (t - t0) : t < ta + 1.6 + (R.e_dogs - R.e_mail) ? stop : stop; };
export const MAIL_Z = 5.15;
/** the dogs trotting with the crowd (e_dogs) */
export const DOGS: {x0: number; z: number; fur: string; s: number}[] = [{x0: -6, z: 9.8, fur: '#c8894a', s: 1.1}, {x0: -8.5, z: 10.9, fur: '#2a2420', s: 0.9}, {x0: -4.2, z: 11.7, fur: '#e8e0d0', s: 0.75},
  {x0: -10.4, z: 9.6, fur: '#8a6a4a', s: 1.25}, {x0: -2.6, z: 10.4, fur: '#b8a080', s: 0.85}];
export const dogX = (k: number, t: number) => DOGS[k].x0 + 0.66 * (t - R.e_dogs);
/** the town-rule sign on the near sidewalk */
export const SIGN: V3 = [-30, 0, 7.35];
/** a sleepwalker walking toward the lens (r_never) */
export const neverAt = (t: number): V3 => [-36 + SLEEP_V * (t - R.r_never), 0.02, 11.6];
/** Mom on the road + Kai a step behind, faking it (n_join) */
export const momRoad = (t: number): V3 => [-9 + SLEEP_V * (t - R.n_join), 0.02, 10.4];
export const kaiRoad = (t: number): V3 => [-10.5 + SLEEP_V * (t - R.n_join), 0.02, 10.0];
/** the morning (h_morning): the man from the green door picks up his paper, yawning; people going to work */
export function morningFolk(t: number): CrowdP[] {
  const out: CrowdP[] = [];
  for (let i = 0; i < 26; i++) { const dir = i % 2 ? 1 : -1, z = dir > 0 ? 5.2 + rnd(i) * 1.6 : 19.2 + rnd(i) * 1.6, v = 1.1 + 0.3 * rnd(i * 3), x = (dir > 0 ? -60 : 60) + dir * (((rnd(i * 7) * 120) + t * v) % 120);
    out.push(pjPerson(3000 + i, [x, 0.12, z], dir > 0 ? PI / 2 : -PI / 2, {walk: t * v / 0.5 + i, gait: 'walk', eyes: 1, top: ['#3a5a8a', '#8a3a3a', '#4a6a4a', '#e8e0d0', '#2a2a30', '#c89030'][i % 6], pants: ['#2a3040', '#4a4a52', '#6a5a4a'][i % 3]})); }
  return out;
}
