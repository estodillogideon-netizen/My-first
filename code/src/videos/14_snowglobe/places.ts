// 14 THE SNOW GLOBE: where and when things happen (world metres, real seconds).
import {SHOT_REAL as R, WORDS} from './timeline';
import {POND} from '../../engine/kits/snowglobe/globe';
export const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
export const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
/** first word matching re at or after t0 (start time) */
export const wordAt = (re: RegExp, t0 = 0) => { const w = WORDS.find((q) => q[1] >= t0 - 0.05 && re.test(q[0])); return w ? w[1] : t0; };
/** a_shook: the hands come in, grab, shake */
export const HANDS_IN = R.a_shook + 0.1, GRAB = R.a_shook + 0.5, SHAKE0 = R.a_shook + 0.62, SHAKE1 = R.a_max + 0.05;
/** the globe's offset + tilt while shaken (outside view) */
export function shakeOf(t: number): {dx: number; dy: number; rz: number; rx: number; k: number} {
  const k = sm((t - SHAKE0) / 0.15) * (1 - sm((t - SHAKE1 + 0.25) / 0.25)), u = t - SHAKE0, w = 2 * Math.PI * 2.6;
  return {dx: 10 * Math.sin(u * w * 0.5) * k, dy: 30 * Math.sin(u * w) * k, rz: 0.1 * Math.sin(u * w * 0.5 + 0.6) * k, rx: 0.05 * Math.sin(u * w + 1.1) * k, k};
}
/** inside the globe while it is shaken: the world tilts (rad) */
export function tiltIn(t: number, k: number): [number, number] { return [0.05 * k * Math.sin(t * 2 * Math.PI * 1.3), 0.08 * k * Math.sin(t * 2 * Math.PI * 0.65 + 0.7)]; }
/** a_max: Max on the frozen pond chasing his red hat (it slides ahead of him) */
export const MAX0 = {x: POND.x - 5, z: POND.z - 3}, MAX_DIR = 0.85;   // heading (rad, 0 = +z)
export const maxAt = (t: number) => { const u = Math.max(0, t - R.a_max), d = 2.1 * u; return {x: MAX0.x + Math.sin(MAX_DIR) * d, z: MAX0.z + Math.cos(MAX_DIR) * d, d}; };
export const hatAt = (t: number) => { const u = Math.max(0, t - R.a_max), d = 1.6 + 2.0 * u + 0.25 * Math.sin(u * 3), a = MAX_DIR + 0.25 * Math.sin(u * 1.7);
  return {x: MAX0.x + Math.sin(MAX_DIR) * d + Math.sin(a) * 0.2, z: MAX0.z + Math.cos(MAX_DIR) * d, spin: u * 5}; };
/** b_rumble: the glass sky starts to hum */
export const RUMBLE0 = wordAt(/^rumble/, R.b_rumble) - 0.9;
