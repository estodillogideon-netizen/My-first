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
export type GrayPose = {p: V3; ry: number; swim: number; eye: number; beat: number; look?: V3 | null} | null;
/** where Old Gray stops (yesterday at noon): under the school, his left eye right under Main Street at EYE */
export const STOP: V3 = [-150, -26, -24], PRESS_Y = -18.8;
export const EYE: V3 = [STOP[0] + 86.4, PRESS_Y + 7.44, STOP[2] + 24];
/** the heartbeat 0..1 (slow, tired) */
export const beatAt = (t: number) => t < R.i_heart - 0.2 ? 0 : Math.pow(Math.max(0, Math.sin((t - R.i_heart + 0.05) * PI * 0.85)), 10) * sm((t - R.i_heart + 0.2) / 0.4);
/** Old Gray swims along the town (+x), centre y -23 (its back 6 m under the glass); stopped deeper; pressed up against the glass */
export const grayAt = (n: string, t: number): GrayPose => {
  const g = n[0];
  if (n === 'a_huge') { const x = -150 + 22 * (t - R.a_huge + 0.1); return {p: [x, -23, 2], ry: PI / 2, swim: 1, eye: 0, beat: 0}; }
  if (n === 'a_stop') return {p: STOP, ry: PI / 2, swim: 0.05, eye: 0, beat: 0};
  if (n === 'd_noon' || n === 'd_dark' || n === 'd_stops' || n === 'd_lu' || n === 'd_hush') return {p: [-260 + 22 * (t - R.d_noon), -23, 2], ry: PI / 2, swim: 1, eye: 0, beat: 0};
  if (g === 'e') return {p: [-40 + 3 * (t - R.e_pip), -28, -175], ry: PI / 2, swim: 0.5, eye: 0, beat: 0};
  if (n === 'f_noon' || n === 'f_stayed') { const u = sm((t - R.f_noon + 1.0) / 4.2); return {p: [STOP[0] - 70 * (1 - u), -23 - 3 * u, STOP[2]], ry: PI / 2, swim: 1 - u * 0.95, eye: 0, beat: 0}; }
  if (g === 'f' || g === 'g' || n === 'h_pip' || n === 'h_crack' || n === 'h_split') return {p: STOP, ry: PI / 2, swim: 0.05 + (n === 'h_split' ? 0.1 : 0), eye: 0, beat: 0};
  if (g === 'h' || g === 'i' || g === 'j' || g === 'k' || g === 'l') { const u = sm((t - R.h_rose - 0.15) / 2.2), eye = sm((t - R.i_eye - 0.25) / 1.1);
    return {p: [STOP[0], STOP[1] + (PRESS_Y - STOP[1]) * u, STOP[2]], ry: PI / 2, swim: 0.15 * (1 - u), eye, beat: beatAt(t), look: [EYE[0] + 2, 400, EYE[2] + 3]}; }
  return null;
};

// ------------------------------------------------------------------ the cracks on Main Street (zone A, by the school) and Okafor's repair (zone B)
export const CRACK: V3 = [-62.2, 0, -0.5], OKA_CRACK: V3 = [39.4, 0, 5.3];
/** crack growth 0..1 at time t */
export const crackAt = (t: number) => { if (t < R.f_cracks) return 0; const u = Math.min(t, R.h_stopped - 0.3);
  return 0.1 + 0.5 * sm((u - R.f_cracks) / 2.6) + 0.1 * sm((u - R.f_parents) / 8) + 0.16 * sm((u - R.h_split - 0.05) / 1.2) + 0.12 * sm((u - R.h_split) / 9); };
/** the sky crack growth (j_knock): it jumps at each knock */
export const KNOCKS = [R.l_knock + 0.15, R.l_knock + 0.5, R.l_knock + 0.76];   // v3: "Knock... knock... CRASH!" - the 3rd breaks the sky
export const knockAt = (t: number) => KNOCKS.reduce((a, k, i) => a + (t > k ? 0.22 * (1 - Math.exp(-(t - k) * 9)) * (i === 2 ? 1.5 : 1) : 0), 0);
export const flashAt = (t: number) => KNOCKS.reduce((a, k) => Math.max(a, t > k ? Math.exp(-(t - k) * 7) : 0), 0);

// ------------------------------------------------------------------ people in the story beats
/** Pip chases his ball off the north sidewalk onto the crack (h_pip .. h_crack) */
export const PIP_FROM: V3 = [-60.0, 0, 5.6], PIP_TO: V3 = [CRACK[0] + 0.25, 0, CRACK[2] - 0.1];
export const pipRun = (t: number) => { const u = sm((t - R.h_pip - 0.15) / (R.h_crack - R.h_pip + 0.05)), d = Math.hypot(PIP_TO[0] - PIP_FROM[0], PIP_TO[2] - PIP_FROM[2]);
  return {p: L3(PIP_FROM, PIP_TO, u), ry: Math.atan2(PIP_TO[0] - PIP_FROM[0], PIP_TO[2] - PIP_FROM[2]), walk: u * d / 0.42, run: u > 0.02 && u < 0.97 ? 1 : 0}; };
export const ballAt = (t: number) => { const a: V3 = [PIP_FROM[0] - 0.8, 0, PIP_FROM[2] - 1.0], b: V3 = [CRACK[0] - 0.6, 0, CRACK[2] - 0.9], u = sm((t - R.h_pip + 0.6) / (R.h_crack - R.h_pip + 0.2));
  return {p: L3(a, b, u), roll: u * Math.hypot(b[0] - a[0], b[2] - a[2]), ry: Math.atan2(b[0] - a[0], b[2] - a[2])}; };
/** the narrator: on the north sidewalk by the school, then at the crack (ear on the glass over the eye) */
export const ME_WALK: V3 = [-64.8, 0, 5.3], ME_EAR: V3 = [EYE[0] + 0.9, 0, EYE[2] + 1.0];
/** the noon crowd by the school (they stop and look down when the town goes dark) */
export const CROWD: {p: V3; ry: number; who: number}[] = [[-47.5, 5.2, -1.4], [-49.0, 5.6, -1.6], [-50.6, 5.0, 2.8], [-52.4, 5.5, -1.2], [-53.6, 4.9, 1.9], [-55.2, 5.4, -1.5], [-45.6, 5.0, 1.6], [-43.8, 5.6, -1.7]]
  .map(([x, z, ry], i) => ({p: [x, 0, z] as V3, ry, who: [3, 7, 10, 14, 17, 21, 5, 12][i]}));
/** parents pull their kids off the road (f_parents): pairs walking from the road to the north sidewalk */
export const PAIRS: {a: V3; b: V3; adult: number; kid: number}[] = [{a: [-41, 0, -1.6], b: [-42.5, 0, 5.4], adult: 1, kid: 2}, {a: [-46, 0, 0.6], b: [-46.8, 0, 5.6], adult: 6, kid: 8}, {a: [-37.5, 0, 1.2], b: [-38.8, 0, 5.3], adult: 11, kid: 9}];
/** Okafor at work (c_okafor: lying on the sidewalk, torch on a crack) and at the crack (g_*: standing over it) */
export const OKA_AT: V3 = [-58.6, 0, 2.2];

// ------------------------------------------------------------------ the skaters (b_skate): three kids skate east on the south lane
export const SKATE = {x0: -38, v: 4.4, z: [-0.3, -1.2, 0.7] as number[], lag: [0, 0.9, 1.7] as number[]};
export const skaterAt = (k: number, t: number): V3 => [SKATE.x0 + SKATE.v * Math.max(0, t - R.b_skate) - SKATE.lag[k] * 1.6, 0, SKATE.z[k]];
