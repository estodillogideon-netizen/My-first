// 16 THE GLASS TOWN: where and when things happen in Clearwater (world metres, real seconds).
import {SHOT_REAL as R, WORDS} from './timeline';
import {GT, type V3} from '../../engine/kits/glasstown/town';
export const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
export const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
export const L3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const PI = Math.PI;
/** first word matching re at or after t0 (start time) */
export const wordAt = (re: RegExp, t0 = 0) => { const w = WORDS.find((q) => q[1] >= t0 - 0.05 && re.test(q[0])); return w ? w[1] : t0; };

// ------------------------------------------------------------------ townsfolk on the sidewalks
export type Walker = {i: number; side: 1 | -1; dir: 1 | -1; x0: number; v: number; z: number};
export const WALKERS: Walker[] = Array.from({length: 46}, (_, i) => { const side = (i % 2 ? 1 : -1) as 1 | -1, dir = (rnd(i + 3) < 0.5 ? 1 : -1) as 1 | -1;
  return {i, side, dir, x0: -170 + rnd(i) * 340, v: 1.05 + rnd(i + 7) * 0.45, z: side * (GT.road + 0.9 + rnd(i + 11) * 1.2)}; });
export const walkerAt = (w: Walker, t: number, stop = 0): {p: V3; ry: number; walk: number} => {
  // stop: the time everybody stops (noon); they ease to a halt over 0.8 s
  const tt = stop > 0 && t > stop ? stop + Math.min(0.8, t - stop) * (1 - Math.min(0.8, t - stop) / 1.6) : t, d = tt * w.v;
  return {p: [w.x0 + w.dir * d, 0, w.z], ry: w.dir > 0 ? PI / 2 : -PI / 2, walk: d / 0.62};
};

// ------------------------------------------------------------------ Old Gray
export type GrayPose = {p: V3; ry: number; swim: number; eye: number; beat: number} | null;
/** Old Gray swims along the town (+x), centre y -23: its back 6 m under the glass, its belly clears the reefs */
export const grayAt = (n: string, t: number): GrayPose => {
  if (n === 'a_huge') { const x = -150 + 22 * (t - R.a_huge - 0.3); return {p: [x, -23, 2], ry: PI / 2, swim: 1, eye: 0, beat: 0}; }
  if (n === 'a_stop') return {p: [-160 + 0.3 * (t - R.a_stop), -23, 8], ry: PI / 2, swim: 0.06, eye: 0, beat: 0};
  return null;
};

// ------------------------------------------------------------------ the skaters (b_skate): three kids skate east on the south lane
export const SKATE = {x0: -38, v: 4.4, z: [-1.6, -2.5, -0.8] as number[], lag: [0, 1.4, 2.6] as number[]};
export const skaterAt = (k: number, t: number): V3 => [SKATE.x0 + SKATE.v * Math.max(0, t - R.b_skate) - SKATE.lag[k] * 1.6, 0, SKATE.z[k]];
