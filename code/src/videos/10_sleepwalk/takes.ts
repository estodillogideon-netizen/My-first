// 10 SLEEPWALK TOWN v1 — one take per beat of the voice. Smooth slow cinematic moves (push / arc / crane, in-out ease), long crane
// moves on the big moments (every door opening, the factory floor), no snap pushes at the cuts.
// az 0 = camera on +z looking -z. The street runs along x; the factory hill is at +x.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {type V3} from './places';
import * as Q from './places';
export const PROPS: Props = {};
const P = (x: number, y: number, z: number, r: number) => `pos:${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)},${r}`;
const SM: Partial<Setup> = {settle: [0, 0.01], ease: 'io', track: 16, smooth: 8};
const T = (name: string, why: string, k: ReturnType<typeof K>): Take => ({name, why, keys: [{...SM, ...k}]});
const rOf = (d: number, fov: number) => +(d * 0.45 * Math.tan(fov * Math.PI / 360)).toFixed(3);
/** a take by camera DISTANCE (m) instead of frame radius */
const KD = (name: string, why: string, sub: V3, d: number, az: number, el: number, fov: number, o: Partial<Setup> = {}) =>
  T(name, why, K(R[name], [P(sub[0], sub[1], sub[2], rOf(d, fov))], 'MS', az, el, fov, {push: 1.04, ...o}));
/** a key by distance, for multi-key takes */
const KK = (at: number, sub: V3, d: number, az: number, el: number, fov: number, o: Partial<Setup> = {}): Setup => ({...SM, ...K(at, [P(sub[0], sub[1], sub[2], rOf(d, fov))], 'MS', az, el, fov, {push: 1.0, ...o})});
const KF = (name: string, why: string, fn: string, d: number, az: number, el: number, fov: number, o: Partial<Setup> = {}) =>
  T(name, why, K(R[name], ['fn:' + fn], 'MS', az, el, fov, {push: 1.04, ...o}));
/** moving subjects ('fn:name'): [point, frame radius] at real time t */
export const SUBJ: Record<string, (t: number) => [V3, number]> = {};
const DONE: Take[] = [
  // ---------------------------------------------------------------- HOOK
  {name: 'h_door', why: 'close on the green door across the street: it opens, a man in pajamas walks out asleep... then the camera pulls back and cranes up over the street: every door open, people stepping out, the factory glowing at the end', keys: [
    KK(R.h_door, [4.8, 1.4, 26.0], 3.0, -170, 2.5, 40, {push: 1.03, arc: 3}),
    KK(R.h_door + 1.45, [70, 0, 12.5], 60.2, -90.4, 17.6, 50, {move: 'dolly', via: [3.6, 1.7, 11.5], aimLag: 4, lead: 0.15, dur: 3.6, push: 1.02})]},
  KD('h_hill', 'long lens from the road: the river of sleepwalkers climbing the hill to HOLLOWAY MILL, smoke, lit windows', [240, 22, 12.5], 58.2, -90.2, -16.9, 32, {push: 1.06, arc: 0}),
  // ---------------------------------------------------------------- KAI'S HOUSE
  KD('h_clock', 'the red bedside clock flips 11:59 -> 12:00; Kai lies awake behind it, out of focus', [-9.4, 4.12, -6.12], 0.78, -27.5, 13.6, 34, {push: 1.07, arc: 4}),
  KD('k_me', 'straight down on Kai in bed: eyes wide open', [-8.45, 4.35, -5.2], 1.85, -8, 80, 44, {push: 1.08, arc: 6}),
  KD('k_never', 'close on his open eyes, the room dark', [-8.45, 4.45, -5.75], 0.95, -18, 55, 34, {push: 1.06, arc: -4}),
  KD('k_window', 'over his shoulder at the window: the river of sleepwalkers in the street below', [-10.3, 3.0, 4.0], 6.24, -176.6, 19.5, 46, {push: 1.04, arc: 3}),
  KD('k_mom', 'Mom on the edge of his bed, the lamp on', [-9.15, 4.6, -5.0], 2.43, -75, 15.6, 46, {push: 1.04, arc: 4}),
  KD('k_eyes', 'Kai closes his eyes', [-8.45, 4.45, -5.75], 0.85, 15, 48, 34, {push: 1.07, arc: 3}),
  KD('k_hear', 'the lamp off, Kai alone in the dark, eyes open again', [-8.5, 4.4, -5.4], 2.6, -40, 42, 40, {push: 1.08, arc: -3}),
  KD('n_steps', 'low at the foot of the stairs: slippers coming down in the dark', [-14.55, 3.0, -9.4], 4.51, 1.2, -25.1, 38, {push: 1.05, arc: 2}),
  KD('n_slippers', 'Kai peeks out of his door: Mom going down the stairs, eyes closed', [-14.55, 2.2, -7.7], 4.45, 29.8, 33.2, 44, {push: 1.05, arc: 3}),
  KD('n_door', 'from the stairs behind Kai: Mom opens the front door onto the street full of sleepwalkers', [-13.7, 1.3, -1.0], 5.5, 171.9, 10.0, 42, {push: 1.06, arc: 2}),
  KD('z_asleep', 'Kai in bed, eyes closing, for the first time', [-8.45, 4.45, -5.75], 1.0, -22, 52, 36, {push: 1.12, arc: 5}),
  KD('z_slippers', 'from the top of the stairs: Kai\'s slippers on a step, morning light from the front door', [-14.5, 1.9, -7.85], 2.2, -178.8, 47.0, 36, {push: 1.14, arc: 3}),
];
export const TAKES: Take[] = Object.keys(R).sort((a, b) => R[a] - R[b]).map((n) => DONE.find((d) => d.name === n) ?? T(n, 'placeholder', K(R[n], [P(0, 6, 12, 9)], 'WS', 180, 6, 40, {push: 1.03})));
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
void KF; void Q;
