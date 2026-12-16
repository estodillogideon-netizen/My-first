// 19 TUESDAY: where and when things happen (world metres, real seconds). The plaza is x -22..22, z -20..25.5 (hall to the north, sea to the south +z).
import {SHOT_REAL as R, WORDS} from './timeline';
import {rnd, type V3} from '../../engine/kits/tuesday/town';
export {rnd};
export const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
const PI = Math.PI;
/** first word matching re at or after t0 (start time) */
export const wordAt = (re: RegExp, t0 = 0) => { const w = WORDS.find((q) => q[1] >= t0 - 0.05 && re.test(q[0])); return w ? w[1] : t0; };
export const T = R;

// ---- the undo presses of the first scenes (the word "Undo" + a 40 ms lead so the burst lands on the word)
export const U = {
  cafe: wordAt(/^undo/i, 5) - 0.04, pancake: wordAt(/^Undo/, 7) - 0.04, teeth: wordAt(/^Undo/, 9.3) - 0.04,
  sneeze: [wordAt(/^Undo/, 11.6), wordAt(/^Undo/, 12.3), wordAt(/^UNDO/, 13)].map((x) => x - 0.04),
};

// ---- plaza walkers: straight lines that avoid the fountain, the orange trees, the benches, the stage and the cafe terrace (wrap at the ends)
export type PW = {i: number; ax: 'x' | 'z'; c: number; a: number; b: number; v: number; o: number};
const LINES: [('x' | 'z'), number, number, number][] = [['x', -5, -19.5, 19.5], ['x', 12.5, -19.5, 19.5], ['x', 22.6, -19.5, 19.5], ['z', 7, -6.5, 23], ['z', -7, -6.5, 12.5], ['z', 16, -18.5, 23], ['z', -16, -18.5, 12]];
export const PLAZA_W: PW[] = Array.from({length: 28}, (_, i) => { const L = LINES[i % LINES.length], lane = Math.floor(i / LINES.length);   // each walker its own lane: nobody walks through anybody
  return {i, ax: L[0], c: L[1] + (lane - 1.5) * 0.62, a: L[2], b: L[3], v: 1.0 + rnd(i + 9) * 0.35, o: rnd(i * 7 + 2)}; });
/** a plaza walker: walks its line to the end, turns round on the spot (0.9 s), walks back. Never pops. */
export const pwAt = (w: PW, t: number): {p: V3; ry: number; walk: number; stride: number} => {
  const L = w.b - w.a, TW = L / w.v, TT = 0.9, P = 2 * (TW + TT), ph = ((t + w.o * P) % P + P) % P, ry0 = w.ax === 'x' ? PI / 2 : 0;
  let u: number, ry: number, stride = 1, d: number;
  if (ph < TW) { u = w.a + ph * w.v; ry = ry0; d = ph * w.v; }
  else if (ph < TW + TT) { const k = sm((ph - TW) / TT); u = w.b; ry = ry0 + PI * k; stride = 0.35; d = L + (ph - TW) * 0.5; }
  else if (ph < 2 * TW + TT) { const q = ph - TW - TT; u = w.b - q * w.v; ry = ry0 + PI; d = L + TT * 0.5 + q * w.v; }
  else { const k = sm((ph - 2 * TW - TT) / TT); u = w.a; ry = ry0 + PI + PI * k; stride = 0.35; d = 2 * L + TT * 0.5 + (ph - 2 * TW - TT) * 0.5; }
  return {p: w.ax === 'x' ? [u, 0.08, w.c] : [w.c, 0.08, u], ry, walk: d / 0.56, stride}; };

// ---- the cafe terrace (west side of the plaza, in front of the flank shops): tables with umbrellas, people sitting
export const CAFE: {p: V3; seats: [number, number][]}[] = [[-16, 15.5], [-12, 15.5], [-16, 19.5], [-12, 19.5]].map(([x, z]) => ({p: [x, 0.08, z] as V3, seats: [[x, z - 0.75], [x, z + 0.75]] as [number, number][]}));
/** a_button: the waiter spills coffee on the lady in white at the front table (her seat faces +z, toward the camera) */
export const SPILL = {table: [-12, 0.08, 19.5] as V3, lady: [-12, 0.08, 18.75] as V3, waiter0: [-16.2, 0.08, 19.35] as V3, waiter1: [-12.78, 0.08, 19.35] as V3, t0: R.a_button + 0.33};   // the trip on "everyone" (4.05 s), the coffee lands at 4.35 s
