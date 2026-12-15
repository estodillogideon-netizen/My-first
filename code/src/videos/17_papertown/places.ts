// 17 PAPER TOWN: where and when things happen (world metres, real seconds). Main Street runs along x at z = 0.
import {SHOT_REAL as R, WORDS} from './timeline';
import {STREETS, type V3} from '../../engine/kits/papertown/paper';
export const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
export const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
export const L3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const PI = Math.PI;
/** first word matching re at or after t0 (start time) */
export const wordAt = (re: RegExp, t0 = 0) => { const w = WORDS.find((q) => q[1] >= t0 - 0.05 && re.test(q[0])); return w ? w[1] : t0; };

// ------------------------------------------------------------------ townsfolk on the Main Street sidewalks
export type Walker = {i: number; dir: 1 | -1; x0: number; v: number; z: number};
const SW = STREETS.main + STREETS.walk / 2;
export const WALKERS: Walker[] = Array.from({length: 130}, (_, i) => { const side = i % 2 ? 1 : -1, dir = (rnd(i + 3) < 0.5 ? 1 : -1) as 1 | -1;
  return {i, dir, x0: -236 + rnd(i) * 472, v: 1.0 + rnd(i + 7) * 0.4, z: side * (SW + (rnd(i + 11) - 0.5) * 1.3)}; });
/** walkers wrap along the street (never pop: they leave the sheet at one end, come back at the other, far from any camera) */
export const walkerAt = (w: Walker, t: number): {p: V3; ry: number; walk: number} => { const d = t * w.v, x = ((w.x0 + w.dir * d + 236) % 472 + 472) % 472 - 236;
  return {p: [x, 0, w.z], ry: w.dir > 0 ? PI / 2 : -PI / 2, walk: d / 0.6}; };
export const T = R;
