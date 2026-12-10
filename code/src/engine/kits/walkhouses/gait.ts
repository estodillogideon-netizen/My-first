// ENGINE kit walkhouses/gait (2026-12-10, 13_houses): how a house on wooden legs walks.
// A house follows a smooth PATH (Catmull-Rom through [x, z] points, arc-length table). Its distance along the path comes from a
// speed profile integrated at 1/120 s (stand up -> set off -> cruise -> slow down -> stop), so a LIMPING house really lurches:
// it slows while its broken leg carries weight. Feet are PLANTED: a foot is fixed on the ground through its whole stance, then
// swings in an arc to the next plant spot, so the legs never skate. Two-bone IK puts the knee where the leg's pole points.
// Conventions: heading ry 0 = walking +z (the house's door side is its local +z); world = (x + lx cos ry + lz sin ry, y, z - lx sin ry + lz cos ry).
export type V3 = [number, number, number];
export type V2 = [number, number];
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ------------------------------------------------------------------ path
export class Path {
  pts: V2[]; acc: number[] = []; samp: V2[] = []; len = 0;
  constructor(pts: V2[]) {
    this.pts = pts.length > 1 ? pts : [pts[0], [pts[0][0], pts[0][1] + 0.01]];
    const P = this.pts, N = 24; let prev: V2 | null = null, s = 0;
    for (let i = 0; i + 1 < P.length; i++) for (let k = 0; k < N; k++) {
      const u = k / N, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
      const q: V2 = [0, 1].map((j) => 0.5 * (2 * b[j] + (-a[j] + c[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * u * u * u)) as V2;
      if (prev) s += Math.hypot(q[0] - prev[0], q[1] - prev[1]); this.samp.push(q); this.acc.push(s); prev = q; }
    const e = P[P.length - 1]; s += prev ? Math.hypot(e[0] - prev[0], e[1] - prev[1]) : 0; this.samp.push(e); this.acc.push(s); this.len = s;
  }
  /** position + heading at distance d (clamped; past the ends the heading of the end segment is kept) */
  at(d: number): {x: number; z: number; ry: number} {
    const A = this.acc, S = this.samp; d = cl(d, 0, this.len);
    let lo = 0, hi = A.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (A[m] <= d) lo = m; else hi = m; }
    const k = A[hi] > A[lo] ? (d - A[lo]) / (A[hi] - A[lo]) : 0, x = lerp(S[lo][0], S[hi][0], k), z = lerp(S[lo][1], S[hi][1], k);
    const i0 = Math.max(0, lo - 2), i1 = Math.min(S.length - 1, hi + 2);
    return {x, z, ry: Math.atan2(S[i1][0] - S[i0][0], S[i1][1] - S[i0][1])};
  }
}

// ------------------------------------------------------------------ gaits
export type GaitName = 'walk' | 'run' | 'limp';
export type Gait = {L: number; duty: number; lift: number; bob: number; lean: number};
/** L = metres the body moves per full leg cycle; duty = share of the cycle a foot is on the ground */
export const GAITS: Record<GaitName, Gait> = {
  walk: {L: 2.4, duty: 0.66, lift: 0.75, bob: 0.1, lean: 0.0},
  run: {L: 4.6, duty: 0.42, lift: 1.25, bob: 0.32, lean: 0.07},
  limp: {L: 2.0, duty: 0.6, lift: 0.6, bob: 0.08, lean: 0.0},
};
/** phase offsets: 4 legs [front-left, front-right, back-left, back-right]; 6 / 8 legs alternate tripods / tetrapods along each side */
export const phasesFor = (n: number, gait: GaitName, seed = 0): number[] => {
  const j = (i: number) => 0.03 * Math.sin(seed * 7.1 + i * 3.3);
  if (n === 4) return (gait === 'run' ? [0, 0.5, 0.5, 0] : [0, 0.5, 0.75, 0.25]).map((p, i) => p + j(i));
  const o: number[] = []; for (let i = 0; i < n; i++) { const side = i % 2, row = Math.floor(i / 2); o.push(((row + side) % 2) * 0.5 + j(i)); } return o;
};

// ------------------------------------------------------------------ moves
/** one night's move of one house. Times in story seconds. */
export type Move = {
  path: V2[];
  tStand: number;        // starts to stand up (legs unfold from under it)
  standDur?: number;     // seconds to stand (default 1.4)
  tGo: number;           // sets off
  v: number;             // cruise speed m/s
  gait: GaitName;
  accel?: number;        // seconds to reach cruise (default 1.2)
  tSit?: number;         // sits back down (legs fold) after arriving
  sitDur?: number;
  broken?: number;       // index of a broken leg (limps on it)
  slowK?: number;        // limp: how much it stalls while the broken leg carries weight (0..1, default 0.7)
  hold?: number;         // stop at this distance instead of the path end
};
type Table = {d: Float32Array; dt: number; t0: number; tEnd: number};
const TABLES = new WeakMap<Move, Table>();
const DT = 1 / 120;
function table(m: Move, legs: number): Table {
  let T = TABLES.get(m); if (T) return T;
  const P = pathOf(m), end = Math.min(P.len, m.hold ?? P.len), g = GAITS[m.gait], ph = phasesFor(legs, m.gait), acc = m.accel ?? 1.2;
  const n = Math.ceil(240 / DT), d = new Float32Array(n); let x = 0, tEnd = Infinity;
  for (let i = 1; i < n; i++) { const t = m.tGo + i * DT; let v = m.v * sm((t - m.tGo) / acc) * cl((end - x) / 2.5 + 0.08, 0, 1);
    if (m.gait === 'limp' && m.broken != null) { const u = ((x / g.L + ph[m.broken]) % 1 + 1) % 1, st = u < g.duty ? Math.sin(Math.PI * u / g.duty) : 0; v *= 1 - (m.slowK ?? 0.7) * st; }
    x = Math.min(end, x + v * DT); d[i] = x; if (x >= end - 1e-4 && tEnd === Infinity) tEnd = t; }
  T = {d, dt: DT, t0: m.tGo, tEnd}; TABLES.set(m, T); return T;
}
const PATHS = new WeakMap<Move, Path>();
export const pathOf = (m: Move) => { let p = PATHS.get(m); if (!p) PATHS.set(m, (p = new Path(m.path))); return p; };
/** distance along the path at time t */
export const distAt = (m: Move, t: number, legs = 4) => { const T = table(m, legs); if (t <= T.t0) return 0; const i = (t - T.t0) / T.dt, a = Math.floor(i);
  if (a + 1 >= T.d.length) return T.d[T.d.length - 1]; return lerp(T.d[a], T.d[a + 1], i - a); };
export const arriveAt = (m: Move, legs = 4) => table(m, legs).tEnd;

// ------------------------------------------------------------------ legs
/** a leg: hip on the underside of the house (local x, z), rest foot spot on the ground (local x, z), segment lengths, knee pole (local dir) */
export type LegSpec = {hip: V2; foot: V2; a: number; b: number; pole: V3; r: number; broken?: boolean};
export type HouseState = {x: number; y: number; z: number; ry: number; rx: number; rz: number; stand: number; feet: V3[]; knees: V3[]; hips: V3[]; cyc: number; moving: number};
const rot = (ry: number, lx: number, lz: number): V2 => [lx * Math.cos(ry) + lz * Math.sin(ry), -lx * Math.sin(ry) + lz * Math.cos(ry)];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const nrm = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/** two-bone IK: knee position + the foot actually reached (a leg that is too short dangles toward its target) */
export function ik(H: V3, F: V3, a: number, b: number, pole: V3): {K: V3; F: V3} {
  const v = sub(F, H), dRaw = len(v), u = dRaw > 1e-5 ? mul(v, 1 / dRaw) : [0, -1, 0] as V3;
  const d = cl(dRaw, Math.abs(a - b) + 1e-3, a + b - 1e-3), x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  let n = sub(pole, mul(u, dot(pole, u))); if (len(n) < 1e-4) n = [0, 0, 1]; n = nrm(n);
  return {K: add(add(H, mul(u, x)), mul(n, h)), F: add(H, mul(u, d))};
}
export type Rig = {legs: LegSpec[]; H: number; bottom?: number};
/**
 * the whole pose of a walking house at time t.
 * H = body-bottom height when standing. Sitting (stand 0): the body rests on the ground and the legs are folded flat under it, out of sight.
 */
export function houseState(rig: Rig, m: Move, t: number, seed = 0, ground: (x: number, z: number) => number = () => 0): HouseState {
  const P = pathOf(m), legs = rig.legs.length, g = GAITS[m.gait], ph = phasesFor(legs, m.gait, seed);
  const tArr = arriveAt(m, legs), sd = m.standDur ?? 1.4;
  let stand = sm((t - m.tStand) / sd); if (m.tSit != null) stand *= 1 - sm((t - m.tSit) / (m.sitDur ?? 1.4));
  const d = distAt(m, t, legs), pose = P.at(d), gy = ground(pose.x, pose.z);
  const moving = sm(d / 0.9) * (1 - sm((t - tArr) / 0.55)), cyc = d / g.L;
  const feet: V3[] = [], knees: V3[] = [], hips: V3[] = [];
  // feet first (planted), then the body settles onto them
  const plantAt = (dd: number, lf: V2): V3 => { const q = P.at(dd), w = rot(q.ry, lf[0], lf[1]), x = q.x + w[0], z = q.z + w[1]; return [x, ground(x, z), z]; };
  const swing: number[] = [];
  rig.legs.forEach((L, i) => {
    const c = cyc + ph[i], k = Math.floor(c), u = c - k;
    const p0 = plantAt((k + g.duty / 2 - ph[i]) * g.L, L.foot), p1 = plantAt((k + 1 + g.duty / 2 - ph[i]) * g.L, L.foot);
    let f: V3, s = 0;
    if (u < g.duty) f = p0; else { const w = (u - g.duty) / (1 - g.duty), e = sm(w); s = Math.sin(Math.PI * w);
      f = [lerp(p0[0], p1[0], e), lerp(p0[1], p1[1], e) + g.lift * s * (L.broken ? 0.7 : 1), lerp(p0[2], p1[2], e)]; }
    const rest = plantAt(d, L.foot); f = [lerp(rest[0], f[0], moving), lerp(rest[1], f[1], moving), lerp(rest[2], f[2], moving)];
    feet.push(f); swing.push(s * moving);
  });
  // body height, bob, lean; a limping house dips toward its broken corner while that leg carries weight
  let dipX = 0, dipZ = 0, bob = 0;
  rig.legs.forEach((L, i) => { const sgnx = Math.sign(L.hip[0]), sgnz = Math.sign(L.hip[1]);
    if (L.broken) { const c = cyc + ph[i], u = ((c % 1) + 1) % 1, st = (u < g.duty ? Math.sin(Math.PI * u / g.duty) : 0) * moving, dip = 0.55 * st + 0.18;
      dipX += sgnz * dip * 0.09 * stand; dipZ += -sgnx * dip * 0.07 * stand; }
    bob += swing[i]; });
  bob = -g.bob * (bob / legs) * 2 + g.bob * 0.5 * moving;
  const lean = g.lean * moving, sway = 0.025 * Math.sin(Math.PI * 2 * cyc) * moving;
  const y = gy + (rig.H * (0.92 + 0.08 * moving) + bob) * stand;
  const fx = Math.sin(pose.ry) * 2.5, fz = Math.cos(pose.ry) * 2.5, slope = -Math.atan2(ground(pose.x + fx, pose.z + fz) - ground(pose.x - fx, pose.z - fz), 5) * 0.75;
  const rx = (lean + slope) * stand + dipX, rz = sway + dipZ;
  // hips follow the body (small-angle tilt), knees by IK
  const bottom = rig.bottom ?? 0;
  rig.legs.forEach((L, i) => {
    const w = rot(pose.ry, L.hip[0], L.hip[1]), hy = y + bottom - 0.12 + (-L.hip[1] * Math.sin(rx) + L.hip[0] * Math.sin(rz));
    const Hp: V3 = [pose.x + w[0], hy, pose.z + w[1]];
    // folded (sitting): foot tucked under the hip, below the ground, knee pointing inward under the house
    const tuck: V3 = [pose.x + w[0] * 0.55, gy - 0.6, pose.z + w[1] * 0.55];
    const F = stand >= 0.999 ? feet[i] : [lerp(tuck[0], feet[i][0], sm(stand * 1.15)), lerp(tuck[1], feet[i][1], sm(stand * 1.6)), lerp(tuck[2], feet[i][2], sm(stand * 1.15))] as V3;
    const pl = rot(pose.ry, L.pole[0], L.pole[2]), poleUp: V3 = [pl[0], L.pole[1], pl[1]];
    const inward: V3 = [-w[0], -0.2, -w[1]], pole = nrm([lerp(inward[0], poleUp[0], stand), lerp(inward[1], poleUp[1], stand), lerp(inward[2], poleUp[2], stand)]);
    const r = ik(Hp, F, L.a, L.b, pole); hips.push(Hp); knees.push(r.K); feet[i] = r.F;
  });
  return {x: pose.x, y, z: pose.z, ry: pose.ry, rx, rz, stand, feet, knees, hips, cyc, moving};
}
/** a parked house (never moves): sits at p facing ry */
export const parked = (x: number, z: number, ry: number): Move => ({path: [[x, z], [x + Math.sin(ry) * 0.01, z + Math.cos(ry) * 0.01]], tStand: 1e9, tGo: 1e9, v: 0, gait: 'walk'});
