// 09 RED TOWN — where things are, and HIS poses per shot (shared by set.tsx and takes.ts so cameras frame the real pose).
// World: Ambervale round C = (0, 0, 72). Edge Road passes z ~ 0 in front of Kai's house (front wall z = 12, door x = 0); the forest
// starts right across the road (edge ~ z -14 at x = 0). The siren tower is in the plaza (3, 0, 70), the town hall clock faces it from z ~ 80.
import type {RedCoatP} from '../../engine/chars/redcoat';
import {CLEAR, OUT_GAP} from '../../engine/kits/redtown/town';
import {SHOT_REAL as R, WORDS} from './timeline';

export type V3 = [number, number, number];
export const PI = Math.PI;
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const yawTo = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** word start times (s) of the words matching re */
export const wordsAt = (re: RegExp, t0 = 0, t1 = 1e9) => WORDS.filter((w) => re.test(w[0]) && w[1] >= t0 && w[1] <= t1).map((w) => w[1]);
/** lip sync on the narrator's words between a and b */
export const talkAt = (t: number, a: number, b: number) => { if (t < a || t > b) return 0; const w = WORDS.find((q) => t >= q[1] && t <= q[2] + 0.02); return w ? 0.25 + 0.5 * Math.abs(Math.sin((t - w[1]) * 17)) : 0; };

// ---------------------------------------------------------------- the hook
/** h_him: standing still between the trees (a clearing 40 m in), facing the road; the head tilts slowly to one side */
export const HIM_SPOT: V3 = [CLEAR[0][0], 0, CLEAR[0][1]];
export const himHook = (t: number): RedCoatP => { const u = t - R.h_him;
  return {p: HIM_SPOT, ry: 0.35, t, hunch: 0.6, head: [-0.1, 0.05, 0.05 + 0.32 * sm((u - 0.5) / 1.2)], breath: 1, eyes: 1, armL: {curl: 0.5}, armR: {curl: 0.7}}; };
/** h_out: he steps out of the gap in the tree line onto the verge of Edge Road, the head turning toward the houses */
export const OUT_V = 1.1;
export const outWalk = (t: number) => Math.max(0, t - R.h_out + 0.6) * OUT_V;
export const himOut = (t: number): RedCoatP => { const w = outWalk(t), turn = sm((t - R.h_out - 0.5) / 0.7);
  return {p: [OUT_GAP[0] + 0.15 * w, 0, OUT_GAP[1] - 2.2 + w], ry: 0.12, t, walk: w, stride: 1, hunch: 0.65, lean: 0.05, head: [0.55 * turn, 0.05, 0.12 * turn], breath: 0.6, eyes: 1, armL: {curl: 0.45}, armR: {curl: 0.6}}; };
/** the kids' walk (h_shoes): along the sidewalk in front of the houses west of Kai's, walking +x */
export const SHOES_Z = 5.25, SHOES_X0 = -9.5, SHOES_V = 1.15;
export const shoesX = (t: number) => SHOES_X0 + (t - R.h_shoes + 0.4) * SHOES_V;
/** the crate of yellow apples on Kai's porch (h_apples) */
export const CRATE: V3 = [2.1, 0.5, 10.75];
