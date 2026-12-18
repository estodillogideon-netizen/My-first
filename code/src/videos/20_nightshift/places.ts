// 20 NIGHT SHIFT: where and when things happen (world metres, real seconds).
import {SHOT_REAL as R, WORDS} from './timeline';
import {rnd, lotById, lotW, svLots, type V3} from '../../engine/kits/tuesday/town';
import {nAt, TOWN_R} from '../../engine/kits/nightshift/rooms';
export {rnd};
export const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * Math.min(1, Math.max(0, u));
/** first word matching re at or after t0 (start time) */
export const wordAt = (re: RegExp, t0 = 0) => { const w = WORDS.find((q) => q[1] >= t0 - 0.05 && re.test(q[0])); return w ? w[1] : t0; };
export const T = R;

// ---- a_town: Calle Sol at night. Renter spirits float down out of the sky into the upper windows of the sleeping houses.
export const LEO_LOT = lotById('sol-n-3');
/** a point on a lot's front wall (lx across, y up, out = metres in front of the wall) */
export const front = (id: string, lx: number, y: number, out = 0.4): V3 => { const L = lotById(id); return lotW(L, lx, y, -L.d / 2 - out); };
export const SPIRITS: {id: string; lx: number; t0: number; i: number}[] = ['sol-n-1', 'sol-s-2', 'sol-n-2', 'sol-s-3', 'sol-n-3', 'sol-s-4', 'sol-n-4', 'sol-s-1', 'sol-n-5', 'sol-s-5', 'sol-n-0', 'sol-s-0', 'sol-n-6', 'sol-s-6']
  .filter((id) => svLots().some((L) => L.id === id)).map((id, i) => ({id, lx: (rnd(i * 3 + 1) - 0.5) * 3, t0: -1.4 + i * 0.22 + rnd(i) * 0.2, i}));
/** a spirit's flight: from high above the street down in a curve to its window (2.2 s), then it shrinks into the glass */
export const spiritAt = (s: typeof SPIRITS[number], t: number) => { const L = lotById(s.id), floors = L.floors, wy = floors > 1 ? 3.1 + 1.5 : 1.5;
  const w = front(s.id, s.lx, wy, 0.2), u = (t - s.t0) / 2.2, hi: V3 = [w[0] + (rnd(s.i + 5) - 0.5) * 10, 26 + rnd(s.i + 2) * 8, w[2] + 14], e = sm(u);
  const p: V3 = [lerp(hi[0], w[0], e), lerp(hi[1], w[1], 1 - (1 - e) * (1 - e)), lerp(hi[2], w[2], e)];
  return {p, k: u <= 0 ? 0 : u < 0.15 ? u / 0.15 : u < 0.9 ? 1 : Math.max(0, 1 - (u - 0.9) / 0.1), ry: Math.atan2(w[0] - hi[0], w[2] - hi[2]), dive: e}; };

// ---- the town bedroom (a_pay, a_bed, a_out, a_back): the townsman on the left of the double bed
export const BED = {lie: nAt('town', TOWN_R.bed[0] - 0.38, 0.06, -0.62), top: 0.55};
