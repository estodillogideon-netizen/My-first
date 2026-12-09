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
const SLEEP_V = 0.62, SLEEP_STEP = 0.42;
export function doorPath(i: number, k: number): Pt[] {
  const d = DOORS[i], s = d.side, j = (rnd(i * 7 + k) - 0.5) * 0.35, lane = ROAD_Z + (s > 0 ? -1 : 1) * (1.2 + 2.2 * rnd(i * 3 + k * 5));
  const walkZ = s > 0 ? 6.25 : 18.75;
  const ins = i === HERO_DOOR && k === 0 ? 0.5 : 0.85;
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
export function streetStream(t: number, n: number, x0: number, x1: number, seed = 0, gap?: [number, number], gapT = t): CrowdP[] {
  const out: CrowdP[] = [], span = x1 - x0;
  for (let i = 0; i < n; i++) { const v = SLEEP_V * (0.85 + 0.3 * rnd(i + seed)), x = x0 + ((rnd(i * 3 + seed) * span + t * v) % span), z = ROAD_Z + (rnd(i * 7 + seed) - 0.5) * 6.2;
    const xg = x0 + ((rnd(i * 3 + seed) * span + gapT * v) % span); if (gap && xg > gap[0] && xg < gap[1]) continue;
    out.push(pjPerson(i + seed * 1000 + 5000, [x, 0.02, z], PI / 2 + (rnd(i * 11) - 0.5) * 0.15, {walk: (t * v) / SLEEP_STEP + rnd(i) * 7, gait: 'sleep'})); }
  return out;
}
/** the river of sleepwalkers on the road up the hill (h_hill, n_join): a stream along +x, lanes across the road */
export function roadStream(t: number, n: number, x0: number, x1: number, seed = 0): CrowdP[] {
  const out: CrowdP[] = [], span = x1 - x0;
  for (let i = 0; i < n; i++) { const v = SLEEP_V * (0.85 + 0.3 * rnd(i + seed)), x = x0 + ((rnd(i * 3 + seed) * span + t * v) % span), dz = (rnd(i * 7 + seed) - 0.5) * 7.2;
    const p = roadAt(Math.min(x, GATE_X - 1), dz); out.push(pjPerson(i + seed * 1000, [p[0], p[1] - 0.02, p[2]], PI / 2 + (rnd(i * 11) - 0.5) * 0.15, {walk: (t * v) / SLEEP_STEP + rnd(i) * 7, gait: 'sleep'})); }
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
