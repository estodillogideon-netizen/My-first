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
    KK(R.h_door + 2.35, [70, 0, 12.5], 60.2, -90.4, 17.6, 50, {move: 'dolly', lead: 0.15, dur: 2.85, push: 1.02})]},
  KD('h_hill', 'long lens from the road: the river of sleepwalkers climbing the hill to HOLLOWAY MILL, smoke, lit windows', [240, 22, 12.5], 58.2, -90.2, -16.9, 32, {push: 1.06, arc: 0}),
];
export const TAKES: Take[] = Object.keys(R).sort((a, b) => R[a] - R[b]).map((n) => DONE.find((d) => d.name === n) ?? T(n, 'placeholder', K(R[n], [P(0, 6, 12, 9)], 'WS', 180, 6, 40, {push: 1.03})));
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
void KF; void Q;
