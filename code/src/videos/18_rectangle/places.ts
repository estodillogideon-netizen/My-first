// 18 THE RECTANGLE: where and when things happen (world metres, real seconds). Maple Ave runs along x at z = 0; the rectangle is in the south sky.
import {SHOT_REAL as R, WORDS} from './timeline';
import {MF, PARK, lotById, rnd, type V3} from '../../engine/kits/rectangle/town';
export const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
export {rnd};
const PI = Math.PI;
/** first word matching re at or after t0 (start time) */
export const wordAt = (re: RegExp, t0 = 0) => { const w = WORDS.find((q) => q[1] >= t0 - 0.05 && re.test(q[0])); return w ? w[1] : t0; };

// ---- the hook: the rectangle switches on over "glowing rectangle"
export const RECT_ON = wordAt(/^glowing/) + 0.05;
export const rectK = (t: number) => sm((t - RECT_ON) / 0.3);

// ---- a_vanish: the man with the grocery bag on the south sidewalk (walks +x, stops, looks up, gone on "disappears")
export const WALK = {x0: -10.6, z: -5.35, v: 1.15, stop: R.a_vanish + 1.25, look: wordAt(/^up/, 4) - 0.1, gone: wordAt(/^disappears/) - 0.12};
export const walkerX = (t: number) => { const u = t - R.a_vanish, T = WALK.stop - R.a_vanish; return u < T ? WALK.x0 + WALK.v * (u - u * u / (2 * T) * 0) - 0 : WALK.x0 + WALK.v * T; };
/** smooth walk: full speed, then a 0.6 s ease to a stop */
export const walkerAt = (t: number) => { const u = Math.max(0, t - R.a_vanish), T = WALK.stop - R.a_vanish, D = 0.6, v = WALK.v;
  const d = u < T - D ? v * u : u < T ? v * (T - D) + v * ((u - (T - D)) - (u - (T - D)) ** 2 / (2 * D)) : v * (T - D) + v * D / 2;
  return {x: WALK.x0 + d, walk: d / 0.56, stride: u < T - D ? 1 : u < T ? 1 - (u - (T - D)) / D : 0}; };
export const vanishU = (t: number, t0: number, dur = 0.8) => (t - t0) / dur;

// ---- a_breakfast (Cape Cod S-85: Dad on the front step with his coffee) / a_midnight (Queen Anne S-100: trash to the curb)
export const BFAST = lotById('ms-85'), MIDN = lotById('ms-100');
export const BF_GONE = R.a_breakfast + 0.05, MN_GONE = R.a_midnight + 0.12, WED_GONE = wordAt(/^wedding/) - 0.15;
// ---- a_wedding: the gazebo in the park
export const GZ = PARK.gazebo, DECK = 0.7;
export const GROOM_P: V3 = [GZ[0] - 0.95, DECK, GZ[2] - 0.2], BRIDE_P: V3 = [GZ[0] + 0.95, DECK, GZ[2] - 0.2], OFF_P: V3 = [GZ[0], DECK, GZ[2] - 1.7];
export const CHAIRS: {p: V3; i: number}[] = (() => { const o: {p: V3; i: number}[] = []; let i = 0; for (const z of [-15.4, -14.0, -12.6]) for (const x of [-5.4, -4.2, -3.0, -1.8, 1.8, 3.0, 4.2, 5.4]) o.push({p: [GZ[0] + x, 0, z], i: i++}); return o; })();

// ---- townsfolk on the Main Street sidewalks (wrap far from camera)
export type Walker = {i: number; dir: 1 | -1; x0: number; v: number; z: number};
export const WALKERS: Walker[] = Array.from({length: 60}, (_, i) => { const side = i % 2 ? 1 : -1, dir = (rnd(i + 3) < 0.5 ? 1 : -1) as 1 | -1;
  return {i, dir, x0: -170 + rnd(i) * 340, v: 1.0 + rnd(i + 7) * 0.35, z: side * (MF.road + 1.2 + rnd(i + 11) * 0.8)}; });
export const folkAt = (w: Walker, t: number): {p: V3; ry: number; walk: number} => { const d = t * w.v, x = ((w.x0 + w.dir * d + 170) % 340 + 340) % 340 - 170;
  return {p: [x, 0.12, w.z], ry: w.dir > 0 ? PI / 2 : -PI / 2, walk: d / 0.56}; };
export const T = R;
