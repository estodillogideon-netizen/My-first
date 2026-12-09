// 11 THE 3 AM BUS v1 — one take per beat of the voice. The camera NEVER pushes in: wide + medium frames, slow lateral tracks and
// locked frames, the scares happen inside the frame. az 0 = camera on +z looking -z. The street runs along x; the bus drives -x at z +2.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {type V3} from './places';
import * as Q from './places';
export const PROPS: Props = {};
const P = (x: number, y: number, z: number, r: number) => `pos:${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)},${r}`;
const SM: Partial<Setup> = {settle: [0, 0.01], ease: 'io', track: 16, smooth: 8};
const T = (name: string, why: string, k: ReturnType<typeof K>): Take => ({name, why, keys: [{...SM, ...k}]});
const rOf = (d: number, fov: number) => +(d * 0.45 * Math.tan(fov * Math.PI / 360)).toFixed(3);
/** a take by camera DISTANCE (m) instead of frame radius; push 1.0 = no push-in */
const KD = (name: string, why: string, sub: V3, d: number, az: number, el: number, fov: number, o: Partial<Setup> = {}) =>
  T(name, why, K(R[name], [P(sub[0], sub[1], sub[2], rOf(d, fov))], 'MS', az, el, fov, {push: 1.0, ...o}));
const KF = (name: string, why: string, fn: string, d: number, az: number, el: number, fov: number, o: Partial<Setup> = {}) =>
  T(name, why, K(R[name], ['fn:' + fn], 'MS', az, el, fov, {push: 1.0, ...o}));
/** moving subjects ('fn:name'): [point, frame radius] at real time t */
export const SUBJ: Record<string, (t: number) => [V3, number]> = {
  bus: (t) => { const p = Q.hookBus(t); return [[p[0] - 1.0, 1.7, p[2]], 1.5]; },
  busWin: (t) => { const p = Q.hookBus(t); return [[p[0] + 0.2, 2.6, p[2]], 0.95]; },
};
const DONE: Take[] = [
  // ---------------------------------------------------------------- THE HOOK
  KD('h_road', 'low and wide down foggy Maple St at 3 AM: dead street lights, dark houses... a school bus comes out of the fog, no headlights', [6, 2.2, 1.0], 26, -100, 2, 38, {arc: 2}),
  KF('h_dark', 'the bus slides past a dead street light: headlights off, windscreen black, no sound (camera tracks alongside, never closer)', 'bus', 11, -150, 5, 40, {arc: 3}),
  KF('h_hands', 'tracking along the side: small pale hands pressing onto every fogged window, kids\' faces dim behind them', 'busWin', 4.2, 180, 2, 38, {arc: 0}),
  KD('h_slow', 'high and wide across the street: the bus brakes in front of a house', [-13, 1.6, 2.5], 13.7, -143, 18, 40, {arc: 2}),
  KD('h_curtain', 'locked: over the bus roof, an upstairs window lights up; a boy comes to the glass', [-11.6, 3.9, 8], 14.4, 180, 2.4, 38, {arc: 0}),
  KD('h_never', 'locked, low from the sidewalk ahead of the bus: the door folds open on a dim stairwell, the driver a still shape at the wheel', [-15.6, 1.5, 3.3], 5.5, -58.6, 1, 42, {arc: 0}),
];
export const TAKES: Take[] = Object.keys(R).sort((a, b) => R[a] - R[b]).map((n) => DONE.find((d) => d.name === n) ?? T(n, 'placeholder', K(R[n], [P(0, 3, 6, 6)], 'WS', 180, 6, 40, {push: 1.0})));
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
