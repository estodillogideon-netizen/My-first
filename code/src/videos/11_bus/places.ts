// 11 THE 3 AM BUS — where things are + poses per shot (shared by set.tsx and takes.ts so the cameras frame the real pose).
// World: Pine Hollow (kits/bustown/town): Maple Street runs along x at z 0 (road |z| < 4). North row fronts at z +12 (Eli's house = KaiHouse at x 0),
// south row at z -12. The bus drives -x in the north lane (z +2, ry = PI): its door side (local -z) faces the north houses.
import {lots, windowSpot, doorToStreet, ST, type Lot} from '../../engine/kits/bustown/town';
import {pjPerson, type CrowdP} from '../../engine/chars/crowd';
import {BUS, WIN_X} from '../../engine/kits/bustown/bus';
import {SHOT_REAL as R, WORDS} from './timeline';

export type V3 = [number, number, number];
export const PI = Math.PI;
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const yawTo = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
export const wordsAt = (re: RegExp, t0 = 0, t1 = 1e9) => WORDS.filter((w) => re.test(w[0]) && w[1] >= t0 && w[1] <= t1).map((w) => w[1]);
export const talkAt = (t: number, a: number, b: number) => { if (t < a || t > b) return 0; const w = WORDS.find((q) => t >= q[1] && t <= q[2] + 0.02); return w ? 0.25 + 0.5 * Math.abs(Math.sin((t - w[1]) * 17)) : 0; };

// ---------------------------------------------------------------- the bus
export const BUS_Z = 2.0, BUS_RY = PI;
/** the door (local x 3.95) stands at world x = bus.x - 3.95 */
export const DOOR_DX = (BUS.door[0] + BUS.door[1]) / 2;
/** THE HOOK: the bus creeps down Maple St (4.8 m/s), brakes and stops with its door at the neighbours' gate (house x -15) */
export const HOOK_LOT: Lot = lots().find((L) => L.row === 'mn' && Math.abs(L.x + 15) < 1)!;
export const HOOK_STOP = HOOK_LOT.x + DOOR_DX;
const V0 = 4.8, T_BRAKE = 6.8, T_STOP = 8.9, BRAKE_D = V0 * (T_STOP - T_BRAKE) / 2, X0 = HOOK_STOP + V0 * T_BRAKE + BRAKE_D;
/** bus x during the hook (story seconds) */
export function hookBusX(t: number) {
  if (t <= T_BRAKE) return X0 - V0 * t;
  const u = Math.min(t, T_STOP) - T_BRAKE, D = T_STOP - T_BRAKE; return X0 - V0 * T_BRAKE - (V0 * u - V0 * u * u / (2 * D));
}
/** distance driven (wheel roll) */
export const hookRoll = (t: number) => X0 - hookBusX(t);
export const hookBus = (t: number): V3 => [hookBusX(t), 0, BUS_Z];
/** the hook door: folds open 0.4 s after "never" */
export const hookDoor = (t: number) => sm((t - (wordsAt(/^never$/i, R.h_never - 0.5, R.h_never + 1.5)[0] ?? R.h_never) - 0.15) / 1.1);
/** the hands press onto the glass one by one through "pressed against every window" */
export const hookHands = (t: number) => cl((t - R.h_hands - 0.3) / 2.2);
/** the neighbour boy steps up to his upstairs window (slot 3) as the bus stops; his mother drags him back + the light goes out on "never go outside" */
export const WIN_SLOT = 3;
export const winSpot = () => windowSpot(HOOK_LOT, WIN_SLOT);

// ================================================================ THE REST OF THE STORY
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Eli's house (KaiHouse at x 0, z 17, ry 0): local -> world */
export const kw = (p: V3): V3 => [p[0], p[1], p[2] + 17];
export const U = 3.5;
/** Eli at his bedroom window (world), facing the street (-z) */
export const ELI_WIN: V3 = [-3.3, U, 12.72];
export const MOM_BEHIND: V3 = [-3.05, U, 13.62];
/** the bedside clock */
export const CLOCK: V3 = [-4.2, 4.17, 16.95];
/** Lily's room (upstairs front-right, world): her bed */
export const LILY_BED: V3 = [4.6, U, 14.2];
/** Mia's family lives next door (Maple north, x 15) */
export const MIA_LOT: Lot = lots().find((L) => L.row === 'mn' && Math.abs(L.x - 15) < 1)!;

// ---------------------------------------------------------------- the hook bus drives off after the boy got on (p_back)
export const hookBusAfter = (t: number): V3 => { const u = Math.max(0, t - (R.p_back + 0.2)); return [HOOK_STOP - 1.4 * u * u, 0, BUS_Z]; };
/** the boy walks from his gate to the bus door + steps in (p_went) */
export function boyToBus(t: number): {p: V3; ry: number; u: number} {
  const a: V3 = [HOOK_LOT.x + 0.1, 0.05, ST.verge + 0.6], b: V3 = [HOOK_LOT.x + 0.05, 0.12, BUS_Z + 1.65], L = b[2] - a[2], u = Math.max(0, t - R.p_went) * 1.45;
  const k = Math.min(1, Math.abs(u / L)); return {p: lerp3(a, b, k), ry: PI, u}; }

// ---------------------------------------------------------------- the bus at Mia's (m_noah): door at her gate
export const MIA_BUS: V3 = [MIA_LOT.x + DOOR_DX, 0, BUS_Z];
export function noahToBus(t: number): {p: V3; ry: number; u: number} {
  const a: V3 = [MIA_LOT.x, 0.5, ST.front - 0.4], g: V3 = [MIA_LOT.x, 0.05, ST.verge + 0.4], b: V3 = [MIA_LOT.x + 0.05, 0.12, BUS_Z + 1.7];
  const u = Math.max(0, t - R.m_noah + 0.4) * 1.35, L1 = a[2] - g[2], L2 = g[2] - b[2];
  return {p: u < L1 ? lerp3(a, g, u / L1) : lerp3(g, b, Math.min(1, (u - L1) / L2)), ry: PI, u}; }

// ---------------------------------------------------------------- THE BUS AT ELI'S HOUSE (Mia's window under Eli's window)
export const MIA_WIN_I = 6;
export const ELI_BUS_X = ELI_WIN[0] + WIN_X[MIA_WIN_I] + 0.2;   // world x = p.x - local x
const T_ARR = R.n_stop + 1.75, BR = 2.2, V = 4.2;
/** bus x at Eli's: arrives (n_stop) out of the fog, waits, then drives off -x (x_drive) */
export function eliBusX(t: number) {
  if (t < T_ARR - BR) return ELI_BUS_X + V * BR / 2 + V * (T_ARR - BR - t);
  if (t < T_ARR) { const u = T_ARR - t; return ELI_BUS_X + V * u * u / (2 * BR); }
  const go = R.x_drive + 0.1; if (t < go) return ELI_BUS_X; const u = t - go; return ELI_BUS_X - (u < 4 ? 1.1 * u * u : 17.6 + 8.8 * (u - 4));
}
export const eliBus = (t: number): V3 => [eliBusX(t), 0, BUS_Z];
export const eliRoll = (t: number) => 60 - eliBusX(t);
/** the bus door at Eli's: opens on b_open, closes as it leaves */
export const eliDoor = (t: number) => sm((t - R.b_open - 0.1) / 0.7) * (1 - sm((t - R.x_drive + 0.3) / 0.6));
/** Mia in the bus window (local, door side): standing in the aisle behind the glass */
export const MIA_LOCAL: V3 = [WIN_X[MIA_WIN_I], BUS.floor, -0.62];
/** Eli + Lily run: front door -> porch -> path -> gate -> the bus door (world) */
export function eliRun(t: number, lag = 0): {p: V3; ry: number; u: number; done: boolean} {
  const P: V3[] = [kw([0.05, 0.5, -4.4]), kw([0.05, 0.5, -5.6]), kw([0.05, 0.5, -7.3]), [0.05, 0.05, ST.verge], [0.0, 0.02, ST.road + 0.3], [ELI_BUS_X - DOOR_DX + 0.1, 0.05, BUS_Z + 1.9]];
  const u = Math.max(0, t - R.r_door - 0.1 - lag) * 3.6; let rest = u;
  for (let i = 0; i + 1 < P.length; i++) { const A = P[i], B = P[i + 1], L = Math.hypot(B[0] - A[0], B[2] - A[2]);
    if (rest <= L) { const k = rest / L; return {p: lerp3(A, B, k), ry: Math.atan2(B[0] - A[0], B[2] - A[2]), u, done: false}; } rest -= L; }
  const Z = P[P.length - 1]; return {p: Z, ry: Math.atan2(P[5][0] - P[4][0], P[5][2] - P[4][2]), u, done: true};
}
/** when each Maple St door opens (r_doors: all at once), and the runners pouring out toward the bus */
export const doorsOpenT = (L: Lot) => R.r_doors + 0.35 + 0.25 * rnd(L.idx * 3);
export const doorOpen = (L: Lot, t: number) => 1.45 * sm((t - doorsOpenT(L)) / 0.45);
const MAPLE = lots().filter((L) => L.row === 'mn' || L.row === 'ms');
/** hundreds of townspeople: out of every Maple door (3 each) + from between the houses, running silently at the bus, then after it */
export function runners(t: number, xMin = -200, xMax = 200, skip: (i: number) => boolean = () => false): CrowdP[] {
  const out: CrowdP[] = [], tx = eliBusX(t);
  MAPLE.forEach((L) => { if (L.x < xMin || L.x > xMax) return; const P = doorToStreet(L);
    for (let k = 0; k < 3; k++) { const id = L.idx * 7 + k; if (skip(id)) continue; const t0 = doorsOpenT(L) + 0.35 + k * 0.45 + 0.25 * rnd(id); if (t < t0) continue;
      const v = 3.4 + 0.8 * rnd(id + 9); let u = (t - t0) * v, p: V3 = P[0], ry = L.ry + PI;
      for (let i = 0; i + 1 < P.length; i++) { const A = P[i], B = P[i + 1], Ln = Math.hypot(B[0] - A[0], B[2] - A[2]); if (u <= Ln) { p = lerp3(A, B, u / Ln); ry = Math.atan2(B[0] - A[0], B[2] - A[2]); u = -1; break; } u -= Ln; }
      if (u >= 0) { const lane = (rnd(id + 3) - 0.5) * 6.5, x0 = P[3][0], z0 = P[3][2], gx = tx + 4 + rnd(id + 5) * 6, d = gx - x0, L2 = Math.hypot(d, lane - z0), k2 = Math.min(1, u / Math.max(0.1, L2));
        p = [x0 + d * k2, 0.02, z0 + (lane - z0) * k2]; ry = Math.atan2(d, lane - z0); if (k2 >= 1) { p = [gx + (u - L2) * 0, 0.02, lane]; ry = -PI / 2; } }
      out.push(pjPerson(id, p, ry, {gait: 'walk', walk: (t - t0) * v / 0.55, eyes: 1})); } });
  return out;
}
/** the chase: everybody running down Maple St behind the leaving bus (x_drive, x_crowd) */
export function chasers(t: number, n = 260): CrowdP[] {
  const out: CrowdP[] = [], t0 = R.x_drive;
  for (let i = 0; i < n; i++) { const v = 4.6 + 1.2 * rnd(i * 3), lane = (rnd(i * 5) - 0.5) * 7.4, x0 = ELI_BUS_X + 5 + rnd(i * 7) * 38;
    const x = x0 - v * Math.max(0, t - t0); out.push(pjPerson(5000 + i, [x, 0.02, lane], -PI / 2, {gait: 'walk', walk: x0 / 0.6 - x / 0.6, eyes: 1})); }
  return out;
}
/** someone in every window of Maple St (s_street..s_away): standing, staring at Eli's house */
export function windowFolk(xMin = -200, xMax = 200): CrowdP[] {
  const out: CrowdP[] = [];
  MAPLE.forEach((L) => { if (L.x < xMin || L.x > xMax) return; for (let s = 0; s < 4; s++) { if (s >= 2 && L.idx % 3 === 0 && s === 3) continue; const w = windowSpot(L, s);
    const ry = Math.atan2(ELI_WIN[0] - w.p[0], ELI_WIN[2] - w.p[2]), dr = Math.max(-0.6, Math.min(0.6, ((ry - w.ry + 3 * PI) % (2 * PI)) - PI));
    out.push(pjPerson(L.idx * 11 + s, [w.p[0], w.p[1], w.p[2]], w.ry + dr, {gait: 'stand', eyes: 1})); } });
  return out;
}
/** scared neighbours at their lit windows, watching the bus (only lit windows read at night) */
export function peekSpots(xMin: number, xMax: number, max = 6): {L: Lot; slot: number; p: V3; ry: number}[] {
  const o: {L: Lot; slot: number; p: V3; ry: number}[] = [];
  for (const L of MAPLE) { if (L.x < xMin || L.x > xMax || L === HOOK_LOT) continue; for (let s = 0; s < 4; s++) if (L.lit[s] && o.length < max) { const w = windowSpot(L, s); o.push({L, slot: s, p: w.p, ry: w.ry}); } }
  return o;
}

/** r_rule: down the last stairs + along the hall to the front door (world) */
export function hallRun(t: number, lag = 0): {p: V3; ry: number; u: number} {
  const P: V3[] = [kw([0.93, 1.9, 1.0]), kw([0.93, 0.5, -0.9]), kw([0.3, 0.5, -2.6]), kw([0.05, 0.5, -4.4])];
  let rest = Math.max(0, t - R.r_rule + 0.05 - lag) * 3.0;
  for (let i = 0; i + 1 < P.length; i++) { const A = P[i], B = P[i + 1], L = Math.hypot(B[0] - A[0], B[2] - A[2]);
    if (rest <= L) return {p: lerp3(A, B, rest / L), ry: Math.atan2(B[0] - A[0], B[2] - A[2]), u: rest}; rest -= L; }
  return {p: P[3], ry: PI, u: 99};
}
/** s_run: out of the bedroom door, along the landing, into Lily's room (world) */
export function landingRun(t: number): {p: V3; ry: number; u: number} {
  const P: V3[] = [kw([-1.6, U, -0.9]), kw([-0.4, U, -0.9]), kw([1.0, U, -0.9]), kw([2.6, U, -2.2])];
  let rest = Math.max(0, t - R.s_run - 0.1) * 3.4, u = rest;
  for (let i = 0; i + 1 < P.length; i++) { const A = P[i], B = P[i + 1], L = Math.hypot(B[0] - A[0], B[2] - A[2]);
    if (rest <= L) return {p: lerp3(A, B, rest / L), ry: Math.atan2(B[0] - A[0], B[2] - A[2]), u}; rest -= L; }
  return {p: P[3], ry: Math.atan2(P[3][0] - P[2][0], P[3][2] - P[2][2]), u};
}
/** a step of Eli's stairs at local z (world y of the tread top) */
export const stairY = (lz: number) => 0.5 + (Math.min(15, Math.max(0, Math.floor((lz + 0.6) / 0.3))) + 1) * 0.1875 + 0.025;

/** w_nail: the south-row house across from the camera where a father boards up a window */
export const NAIL_LOT: Lot = lots().find((L) => L.row === 'ms' && Math.abs(L.x - 25.5) < 1)!;
/** w_dogs: two porches on the north row with a dog asleep across the door */
export const DOG_LOTS: Lot[] = lots().filter((L) => L.row === 'mn' && (Math.abs(L.x - 41) < 1 || Math.abs(L.x - 67) < 1));
export const dogSpot = (L: Lot): {p: V3; ry: number} => ({p: lotW0(L, 0.2, 0.5, -L.d / 2 - 0.55), ry: L.ry + PI / 2});
/** w_wait: the family at a dark window (south row) */
export const WAIT_LOT: Lot = lots().find((L) => L.row === 'ms' && Math.abs(L.x + 39.5) < 1)!;
/** Mia's poster on the bus-stop sign post, facing the street */
export const MIA_POSTER: V3 = [-43.6, 1.62, -4.63];
/** z_fog: the townspeople who stopped running, standing in the street watching the bus go (backs to the camera) */
export function watchers(): CrowdP[] { const o: CrowdP[] = []; for (let i = 0; i < 90; i++) o.push(pjPerson(6000 + i, [-8 + rnd(i * 3) * 36, 0.02, (rnd(i * 7) - 0.5) * 8], -PI / 2 + (rnd(i) - 0.5) * 0.4, {gait: 'stand', eyes: 1})); return o; }
import {lotW as lotW0} from '../../engine/kits/bustown/town';
