// 14 THE SNOW GLOBE: where and when things happen (world metres, real seconds).
import {SHOT_REAL as R, WORDS} from './timeline';
import {POND} from '../../engine/kits/snowglobe/globe';
import {handFrame, wristFor, fingerLocal} from '../../engine/kits/snowglobe/story';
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

// ================================================================ the rest of the story (b_rule .. j_back)
type V3 = [number, number, number];
const L3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
/** Lily's house (lot 'lily', front faces +z): her spot in the front yard, the porch step, the door */
export const YARD = {x: -41.6, z: -8.3}, PORCH = {x: -40, z: -9.9}, DOOR = {x: -40, z: -10.5};
/** the notice board in the square (front faces -x) */
export const BOARD = {p: [8.6, 0, 0] as V3, ry: Math.PI / 2};
/** Sam's giant snowman in the square (two years ago) */
export const SNOWMAN = {p: [-7.6, 0.09, -3.4] as V3, ry: 0.5, s: 3.2};
/** the schoolyard huddle (in front of the school, which faces -x) */
export const SCHOOLYARD = {x: 7.6, z: -36.5};
/** the bakery slides down Main St (toward the square) in the Shake */
export const SLID = -8;
export const slideAt = (t: number) => t < R.f_bakery ? 0 : t >= R.j_say ? 0 : SLID * sm((t - (wordAt(/^slid/, R.f_bakery) - 0.2)) / 1.3);
/** the Shake this morning (f_early .. g_kid): how far the town is tilted inside (rad, about z; + = the east end drops) */
export const SHAKE2 = wordAt(/^rumble/, R.f_early);
export function tiltNow(t: number): [number, number] {
  if (t < R.f_early || t >= R.g_finger) return [0, 0];
  const a = sm((t - SHAKE2 - 0.3) / 0.8), wob = 0.045 * a * Math.sin(t * 2 * Math.PI * 0.9), side = sm((t - wordAt(/^tilted/, R.f_ran) + 0.3) / 0.6) * 0.14 + sm((t - wordAt(/^sideways/, R.f_side) + 0.9) / 1.2) * 0.3;
  const settle = 1 - sm((t - R.g_smile) / 2.0);
  return [0.02 * a * Math.sin(t * 2 * Math.PI * 0.6 + 1) * settle, (wob + side + 0.05 * a) * settle];
}
/** f_max: Max chasing his hat again (this morning, on the pond) */
export const MAX2 = {x: POND.x - 6, z: POND.z - 5, dir: 0.75, t0: R.f_max};
export const max2At = (t: number) => { const u = Math.max(0, t - MAX2.t0), d = 2.0 * u; return {x: MAX2.x + Math.sin(MAX2.dir) * d, z: MAX2.z + Math.cos(MAX2.dir) * d, d}; };
export const hat2At = (t: number) => { const u = Math.max(0, t - MAX2.t0), d = 1.7 + 2.0 * u + 0.3 * Math.sin(u * 2.6), a = MAX2.dir + 0.3 * Math.sin(u * 1.5);
  return {x: MAX2.x + Math.sin(a) * d, z: MAX2.z + Math.cos(a) * d, spin: u * 4.5}; };
/** where Max stands from g_finger on (on the ice), and Lily at the pond's west edge */
export const MAXG = {x: POND.x + 1.5, z: POND.z + 2};
export const LILYP = {x: POND.x - 12.5, z: POND.z - 7.5};
/** f_ran: Lily runs across the field for the pond */
export const RUN0: V3 = [30, 0.06, 23.5], RUN1: V3 = [LILYP.x, 0.06, LILYP.z];
export const lilyRun = (t: number) => { const u = Math.min(1, Math.max(0, (t - R.f_ran) / (R.f_side - R.f_ran + 1.6))); return L3(RUN0, RUN1, u); };
/** i_run: Lily runs into the middle of the square */
export const SQ0: V3 = [21, 0.1, 1.5], SQL: V3 = [1.5, 0.1, 6.6];
export const lilySq = (t: number) => { const u = Math.min(1, Math.max(0, (t - R.i_run - 0.2) / 3.9)), e = u < 0.85 ? u / 0.85 * 0.93 : 0.93 + 0.07 * sm((u - 0.85) / 0.15); return L3(SQ0, SQL, e); };
/** the giant finger (inside the globe): tip (centre of the tip end), yaw (0 = pointing +z), pitch (+ = down). The hand is outside the glass. */
const TIP0: V3 = [64, 74, MAXG.z], TIP1: V3 = [MAXG.x + 6.5, 12.5, MAXG.z];
/** the turn toward Lily (tip, yaw, pitch) and the lift into the sky (tip) - tuned with the fist-clearance probe so the hand stays outside the glass */
const OX = -Math.sin(-2.2), OZ = -Math.cos(-2.2);   // from Lily back toward the hand
export const FP = {tip2: [SQL[0] + OX * 26, 24, SQL[2] + OZ * 26] as V3, yaw2: -2.2, p2: 0.3, up2: [SQL[0] + OX * 41, 69, SQL[2] + OZ * 41] as V3, pu: 0.15};   // clearance >= 8.9 m
export function fingerAt(t: number): {tip: V3; yaw: number; pitch: number; k: number} {
  const down = sm((t - (R.g_finger + 0.15)) / (R.g_toward + 1.2 - R.g_finger - 0.15)), turn = sm((t - (wordAt(/^turned/, R.i_stop) - 0.15)) / (wordAt(/^me\./, R.i_stop) + 0.4 - wordAt(/^turned/, R.i_stop)));
  const up = sm((t - (wordAt(/^opened/, R.i_up) - 0.5)) / 2.6), breathe = 0.35 * Math.sin(t * 1.1);
  let tip = L3(TIP0, TIP1, down), yaw = -Math.PI / 2 - 0.08 * (1 - down), pitch = 1.0 + (0.25 - 1.0) * down;
  if (turn > 0) { tip = L3(tip, FP.tip2, turn); yaw = yaw + (FP.yaw2 - yaw) * turn; pitch = pitch + (FP.p2 - pitch) * turn; tip = [tip[0], tip[1] + 4 * Math.sin(turn * Math.PI), tip[2]]; }
  const lift = sm((t - R.i_last - 0.6) / 3.6) * 7; tip = [tip[0], tip[1] + lift * (1 - up), tip[2]];
  if (up > 0) { tip = L3(tip, FP.up2, up * up); pitch = pitch + (FP.pu - pitch) * up; }
  tip = [tip[0], tip[1] + breathe * down, tip[2]];
  return {tip, yaw, pitch, k: down};
}
/** the tiny people on the fingertip: u along the finger (0 knuckle .. 1 tip), x across, facing (rad, world), who (index) */
export const RIDERS = [{u: 0.9, x: 0, face: 0}, {u: 0.85, x: -4.5, face: 0.45}, {u: 0.85, x: 4.5, face: -0.4}, {u: 0.79, x: -2.6, face: 0.25}, {u: 0.74, x: 2.6, face: -0.3}, {u: 0.69, x: -0.8, face: 0.6}];
/** Lily on the finger (i_last, i_up, and in j_back) */
export const LILY_U = {u: 0.955, x: 0};
/** the wave beats ("Wave, wave... wave.") after t0: three word times */
export const waves = (t0: number): number[] => { const o: number[] = []; let s = t0; for (let i = 0; i < 3; i++) { const w = wordAt(/^wave[,.…]/i, s); o.push(w); s = w + 0.2; } return o; };
/** one distinct hand wave per beat: arm up from a little before the first beat, waveT steps one full flap per beat */
export function waveOf(t: number, beats: number[]): {wave: number; waveT: number} {
  const up = sm((t - beats[0] + 0.55) / 0.35) * (1 - sm((t - beats[2] - 0.9) / 0.4)); let wt = 0;
  for (const b of beats) wt += sm((t - b + 0.1) / 0.42) * (2 * Math.PI / 9.5) * 1.0;
  return {wave: up, waveT: wt + 0.16};
}
/** runners: from the street to their front doors (they go in through the door: the wall hides them) */
export type Runner = {from: V3; door: V3; t0: number; v: number; who: number};
export function runnerAt(r: Runner, t: number): {p: V3; ry: number; d: number; gone: boolean; moving: boolean} {
  const dx = r.door[0] - r.from[0], dz = r.door[2] - r.from[2], L = Math.hypot(dx, dz) + 1.2, d = Math.max(0, Math.min(L, (t - r.t0) * r.v)), u = d / (L - 1.2);
  const p: V3 = [r.from[0] + dx / Math.hypot(dx, dz) * d, 0.06 + 0.45 * sm((u - 0.8) / 0.2), r.from[2] + dz / Math.hypot(dx, dz) * d];
  return {p, ry: Math.atan2(dx, dz), d, gone: d >= L - 0.01, moving: t > r.t0 && d < L};
}

/** the finger's hand placement this frame: wrist p (for GiantHand), and local -> world */
export function handNow(t: number) { const f = fingerAt(t), p = wristFor(f.tip, f.yaw, f.pitch, 0), w = handFrame(p, f.yaw, f.pitch, 0); return {...f, p, w}; }
/** a rider's feet (world) on top of the finger; i = RIDERS index, u/x override */
export function riderAt(i: number, t: number, u?: number, x?: number): V3 { const r = RIDERS[i]; return handNow(t).w(fingerLocal(u ?? r.u, undefined, x ?? r.x)); }
export const riderFace = (i: number, t: number) => RIDERS[i].face + fingerAt(t).yaw;
export const lilyOnFinger = (t: number): V3 => handNow(t).w(fingerLocal(LILY_U.u, undefined, LILY_U.x));
/** j_back: outside, the finger held just over the top of the glass; Lily, Sam and the others on it */
export const J_HAND = {tip: [-20, 131, -8] as V3, yaw: 0.9, pitch: 0.1};
export const jFrame = () => handFrame(wristFor(J_HAND.tip, J_HAND.yaw, J_HAND.pitch, 0), J_HAND.yaw, J_HAND.pitch, 0);
export const jRider = (i: number): V3 => jFrame()(fingerLocal(RIDERS[i].u, undefined, RIDERS[i].x));
export const jLily = (): V3 => jFrame()(fingerLocal(LILY_U.u, undefined, LILY_U.x));
