// 08 GIANT TOWN — where things are, and the giant's poses per shot (shared by set.tsx and takes.ts so cameras frame the real pose).
// World: Elm Street along x at z = 0. Kai's house south (front wall z = 12, door x = 0), the Porters' across (front wall z = -12),
// the forest edge ~z -42 behind the Porters'. The moon is north-west, low.
import type {GiantP} from '../../engine/chars/giant';
import {SHOT_REAL as R, WORDS} from './timeline';

export type V3 = [number, number, number];
/** LAB = look at the giant alone in the street from fixed views (one per hook shot) while designing it */
export const LAB = false;
export const gLab = (t: number): GiantP => ({p: [0, 0, -1], ry: PI / 2, t, eyes: 1, jaw: 0.25, breath: 1, head: [0, 0, 0]});
export const PI = Math.PI;
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const yawTo = (a: V3 | [number, number], b: V3 | [number, number]) => { const ax = a[0], az = a.length === 3 ? (a as V3)[2] : a[1], bx = b[0], bz = b.length === 3 ? (b as V3)[2] : b[1]; return Math.atan2(bx - ax, bz - az); };
export const deg = (r: number) => r * 180 / Math.PI;
/** word start times (s) of the words matching re */
export const wordsAt = (re: RegExp, t0 = 0, t1 = 1e9) => WORDS.filter((w) => re.test(w[0]) && w[1] >= t0 && w[1] <= t1).map((w) => w[1]);
/** a knock: 0 = pulled back, 1 = on the wood; peaks at each time in ts */
export const knockAt = (t: number, ts: number[]) => ts.reduce((m, k) => { const u = t - k; return Math.max(m, u < -0.12 ? 0 : u < 0 ? sm((u + 0.12) / 0.12) : Math.exp(-u * 9)); }, 0);

// ---------------------------------------------------------------- Kai's door
export const DOOR = {hinge: [0.55, 12.1] as [number, number], w: 0.96, knobY: 1.5, z: 12.0};
export const knobAt = (a: number): V3 => [DOOR.hinge[0] - DOOR.w * Math.cos(a), DOOR.knobY, DOOR.hinge[1] + 0.06 + DOOR.w * Math.sin(a)];
/** the knocks in the hook (on "knocks" and "door") */
export const HOOK_KNOCKS = [R.h_knock + 0.12, R.h_knock + 0.42];
export const OPEN0 = R.h_open + 0.12, OPEN1 = R.h_open + 0.75;
export const doorOpen = (t: number) => 1.55 * sm((t - OPEN0) / (OPEN1 - OPEN0));

// ---------------------------------------------------------------- giant poses (first 10 s)
/** h_eyes: deep in the trees behind the Porters', crouched; the eyes open */
export const gEyes = (t: number): GiantP => ({p: [-9.5, 0, -62], ry: 0.06, t, crouch: 0.32, lean: 0.06, head: [0.06, 0.12, 0.04], jaw: 0.06, breath: 1, eyes: sm((t - R.h_eyes - 0.04) / 0.22) * 1.2});
/** h_knock: in the street, crouched, knuckles on Kai's front door */
export const gKnock = (t: number): GiantP => { const k = knockAt(t, HOOK_KNOCKS);
  return {p: [0.9, 0, 2.6], ry: -0.04, t, crouch: 0.85, lean: 0.25, head: [0.12, -0.05, 0], jaw: 0.1, eyes: 1, breath: 1,
    armR: {p: [-0.05, 1.95, 11.05 + 0.75 * k], k: 1, palm: [0, -1, 0.2], curl: 1.25, spread: 0}}; };
/** h_open: the door opens on it — crouched on the front lawn, peering under the porch roof */
export const gOpen = (t: number): GiantP => ({p: [0.3, 0, 2.6], ry: 0.0, t, crouch: 0.95, lean: 0.8, kneel: 0.3, head: [0.05, -0.35, 0.05], jaw: 0.12 + 0.2 * sm((t - OPEN1) / 0.3), eyes: 1.25, breath: 1,
  armL: {p: [4.6, 1.2, 8.5], k: 1, palm: [0, -1, 0], curl: 0.5, spread: 0.3}, armR: {p: [-4.2, 1.1, 8.0], k: 1, palm: [0, -1, 0], curl: 0.5, spread: 0.3}});
/** h_dont: behind the dark Porter house, hands round its upper floor */
export const gGrabHook = (t: number): GiantP => { const g = sm((t - R.h_dont - 0.5) / 0.6);
  return {p: [0, 0, -24.6], ry: 0, t, crouch: 0, lean: 0.05, head: [-0.05, -0.25 + 0.1 * g, 0], jaw: 0.1 + 0.25 * g, eyes: 1.8, breath: 1,
    armL: {p: [7.6 - 1.5 * g, 6.6 - 0.6 * g, -18.6], k: 0.4 + 0.6 * g, palm: [-1, 0, 0], curl: 0.3 + 0.5 * g, spread: 0.35}, armR: {p: [-7.6 + 1.5 * g, 6.6 - 0.6 * g, -18.6], k: 0.4 + 0.6 * g, palm: [1, 0, 0], curl: 0.3 + 0.5 * g, spread: 0.35}}; };
/** h_why: walking back into the forest (away from camera), looks back over its shoulder at the end */
export const WHY_V = 2.6;
export const whyWalk = (t: number) => Math.max(0, t - R.h_why + 0.4) * WHY_V;
export const gWhy = (t: number): GiantP => { const w = whyWalk(t), back = sm((t - R.h_why - 0.75) / 0.45);
  return {p: [-9.5, 0, -38 - w], ry: PI, t, walk: w, stride: 1, lean: 0.12, head: [0.95 * back, -0.05, 0.1 * back], twist: 0.35 * back, eyes: 1.2, breath: 0.6}; };
/** where the giant is (root) per shot, for the forest shake */
export const giantRoot = (g: GiantP): [number, number] => [g.p[0], g.p[2]];

// ---------------------------------------------------------------- the Porters
/** Mr. Porter on his porch (p_porter), world */
export const PORTER_PORCH: V3 = [-0.9, 0.5, -10.9];
