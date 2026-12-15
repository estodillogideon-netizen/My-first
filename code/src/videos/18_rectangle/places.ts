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

// ---- b_ to h_ (2026-12-15): story beats (real seconds from the words)
export const W = {
  wxQuote: wordAt(/^zero/, 15), wxEnd: wordAt(/^rectangle/, 16.8) + 0.56,
  anyway: wordAt(/^came/, 30), mayorGone: wordAt(/^didn't/, 31) - 0.12,
  swing: wordAt(/^fight/, 32.4), swing2: wordAt(/^baseball/, 33.3),
  thumb: wordAt(/^thumb/, 38.5), heart: wordAt(/^heart/, 40.5), first: wordAt(/^"?first/, 44), ding: wordAt(/^DING/, 47), ducks: wordAt(/^ducks/, 48.5),
  gmaQ: wordAt(/^"It/, 62), gmaQEnd: wordAt(/^watching/, 63.5) + 0.62,
  leoTalk: [wordAt(/^Me\?/, 53) - 0.05, wordAt(/^things/, 54.4) + 0.5] as [number, number],
  blue: wordAt(/^turned/, 72.3), dadUp: wordAt(/^looked/, 73.4), dont: [wordAt(/^"Dad/, 74) - 0.05, wordAt(/^don't/, 74.4) + 0.4] as [number, number], dadGone: wordAt(/^DING/, 74.8) - 0.05,
  laugh: wordAt(/^laughed/, 82.5), cried: wordAt(/^It/, 83.2),
  n1311: wordAt(/^one/, 90.2), n1200: wordAt(/^one/, 91.9), n900: wordAt(/^nine/, 93.1),
  anyway2: wordAt(/^came/, 97.6), ceiling: wordAt(/^ceiling/, 98.9), flicker: wordAt(/^flicker/, 101.3),
  turn: wordAt(/^someone/, 106), you: [wordAt(/^It's/, 108) - 0.05, wordAt(/^you/, 108.2) + 0.45] as [number, number],
  swipe: [wordAt(/^Please/, 109.2) - 0.05, wordAt(/^swipe/, 110) + 0.6] as [number, number], still: [wordAt(/^…You're/, 112.2) - 0.05, wordAt(/^here/, 112.5) + 0.5] as [number, number],
};
// Leo's family home is the Craftsman N-70 (faces Main Street); the edge-of-town sign faces +x (east)
export const LEO_HOUSE = lotById('mn-70');
export const HALL = lotById('hall');
