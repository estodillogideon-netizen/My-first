// 20 NIGHT SHIFT: where and when things happen (world metres, real seconds).
import {SHOT_REAL as R, WORDS} from './timeline';
import {rnd, type V3} from '../../engine/kits/nightshift/town';
import {nAt, TOWN_R} from '../../engine/kits/nightshift/rooms';
export {rnd};
export const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * Math.min(1, Math.max(0, u));
/** first word matching re at or after t0 (start time) */
export const wordAt = (re: RegExp, t0 = 0) => { const w = WORDS.find((q) => q[1] >= t0 - 0.05 && re.test(q[0])); return w ? w[1] : t0; };
export const T = R;

// ---- a_town: SLUMBERG at night. Renter spirits float down out of the sky along the canal into lit upper windows.
import {slWindows, leoWindow} from '../../engine/kits/nightshift/town';
const PICK = (() => { const W = slWindows().filter((w) => w.lit && w.floor >= 1 && w.p[0] > -95 && w.p[0] < 25 && Math.abs(w.p[2]) < 13);
  const o: typeof W = []; for (let i = 0; i < 16; i++) { const w = W[Math.floor(rnd(i * 7 + 3) * W.length)]; if (!o.includes(w)) o.push(w); } return o; })();
export const LEO_WIN = leoWindow();
/** the last one goes into Leo's attic window, right as the shot ends */
export const SPIRITS: {w: V3; t0: number; i: number}[] = [...PICK.map((w, i) => ({w: w.p, t0: -1.2 + i * 0.17 + rnd(i) * 0.15, i})), {w: LEO_WIN.p, t0: 0.45, i: 99}];
/** a spirit's flight: from high over the canal down in a curve to its window (2.2 s), then it shrinks into the glass */
export const spiritAt = (s: typeof SPIRITS[number], t: number) => { const w = s.w, u = (t - s.t0) / 2.2, side = Math.sign(w[2]);
  const hi: V3 = [w[0] + (rnd(s.i + 5) - 0.5) * 12, 22 + rnd(s.i + 2) * 10, -side * (2 + rnd(s.i + 9) * 6)], e = sm(u);
  const p: V3 = [lerp(hi[0], w[0], e), lerp(hi[1], w[1], 1 - (1 - e) * (1 - e)), lerp(hi[2], w[2] - side * 0.6, e)];
  return {p, k: u <= 0 ? 0 : u < 0.15 ? u / 0.15 : u < 0.88 ? 1 : Math.max(0, 1 - (u - 0.88) / 0.12), ry: Math.atan2(w[0] - hi[0], w[2] - hi[2]), dive: e}; };

// ---- the town bedroom (a_pay, a_bed, a_out, a_back): the townsman on the left of the double bed
export const BED = {lie: nAt('town', TOWN_R.bed[0] - 0.38, 0.06, -0.62), top: 0.55};
