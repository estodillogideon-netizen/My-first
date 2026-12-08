// 09 RED TOWN v1 — one take per beat of the voice. Smooth slow cinematic moves (push / arc / crane, in-out ease); no snap pushes at the cuts.
// az 0 = camera on +z looking -z. The sunset glow is west-north-west (-x, -z); the moon north-west.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {type V3} from './places';
export const PROPS: Props = {};
const P = (x: number, y: number, z: number, r: number) => `pos:${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)},${r}`;
const SM: Partial<Setup> = {settle: [0, 0.01], ease: 'io', track: 16, smooth: 8};
const T = (name: string, why: string, k: ReturnType<typeof K>): Take => ({name, why, keys: [{...SM, ...k}]});
/** a take by camera DISTANCE (m) instead of frame radius (MS framing: r = d * 0.45 * tan(fov / 2)) */
const KD = (name: string, why: string, sub: V3, d: number, az: number, el: number, fov: number, o: Record<string, number> = {}) =>
  T(name, why, K(R[name], [P(sub[0], sub[1], sub[2], +(d * 0.45 * Math.tan(fov * Math.PI / 360)).toFixed(3))], 'MS', az, el, fov, {push: 1.04, ...o}));
const DONE: Take[] = [
  // ---------------------------------------------------------------- HOOK
  KD('h_town', 'drone, high: Ambervale — a ring of yellow houses glowing in a black forest, the sunset behind the trees; slow descending arc', [0, 22, 72], 215, 56.6, 17.0, 42, {push: 1.07, arc: -6, crane: -2}),
  KD('h_sign', 'on the only road in, low: the town sign AMBERVALE / NO RED, the town lights behind it', [66.6, 2.4, 129.5], 12.8, 23.2, -3.5, 40, {push: 1.07, arc: 4}),
  KD('h_him', 'deep between the pines: a tall figure in a long red coat, white mask; the head tilts', [-30, 1.9, -40], 8.13, 21.3, 2.5, 34, {push: 1.12, arc: 0}),
  KD('h_apples', 'close: a crate of YELLOW apples on Kai\'s porch', [0.0, 0.75, 10.35], 1.34, 180, 26.8, 38, {push: 1.08, arc: 5}),
  KD('h_shoes', 'ground level on the sidewalk: kids\' feet walk by in yellow shoes', [-8.2, 0.3, 5.2], 2.09, -175.2, 1.2, 40, {push: 1.04, arc: 0}),
  KD('h_stop', 'a YELLOW stop sign on the corner, the forest wall behind it; slow arc', [39.4, 2.3, 23.9], 3.97, -37.9, -3.8, 38, {push: 1.06, arc: 7}),
  KD('h_woods', 'down Edge Road at the last light: the black forest wall towers over the road and the houses, the sunset behind it; slow push', [-10, 9, -6], 36.5, 73.4, -9.3, 44, {push: 1.08, arc: -3}),
  KD('h_siren', 'low in the plaza, looking up: the siren tower horns, the beacon starts to pulse, the town hall clock at 9:00', [2, 15, 72], 18.03, -153.4, -41.0, 55, {push: 1.05, arc: -4}),
  KD('h_out', 'low at the road: he steps out of the trees, very tall, and turns his mask toward the houses', [-25.6, 2.2, -12.6], 5.22, 29.2, -17.4, 42, {push: 1.06, arc: -2}),
  // ---------------------------------------------------------------- HIM: under the lamp, the mark on the Hales' wall
  KD('m_coat', 'low under the sodium lamp: his long red coat, the camera rises up it', [-17.78, 1.9, 7.55], 2.95, 164.3, -25.3, 40, {push: 1.04, crane: 14, arc: 3}),
  KD('m_mask', 'MCU, a little low: the white mask under the lamp', [-17.87, 3.13, 7.19], 1.17, -165.7, -6.4, 32, {push: 1.06, arc: -3}),
  KD('m_smile', 'ECU, slow creep: the carved smile, the head tilts', [-17.87, 3.08, 7.19], 0.54, -163.0, -1.9, 30, {push: 1.12, arc: 0}),
  KD('m_choose', 'behind him from the road: he walks up the lawn to the Hales\' lit front wall', [-18.6, 2.5, 13.5], 5.72, 163.2, -0.9, 40, {push: 1.06, arc: 2}),
  KD('m_mark', 'side on: the long grey hand goes flat on the yellow wall, the mask tilts', [-18.5, 2.8, 14.3], 2.53, 130.8, 0.0, 38, {push: 1.05, arc: -3}),
  KD('m_print', 'CU on the wall: the hand peels away: a red handprint', [-18.66, 2.3, 14.67], 0.96, 165.3, 4.1, 35, {push: 1.06, arc: 3}),
  KD('m_blood', 'ECU: the blood runs down the yellow paint', [-18.66, 2.05, 14.67], 0.46, 173.4, 7.6, 30, {push: 1.1, crane: -5}),
  KD('m_morning', 'the morning: the Hales\' house, the handprint, curtains shut, mist, silence', [-17, 3.5, 16], 10.12, 154.5, -2.5, 40, {push: 1.07, arc: 0}),
  KD('m_fourteen', 'low down Edge Road: house after house with a red handprint by the door', [-30, 2.5, 24], 37.76, 118.9, 0.9, 36, {push: 1.04, arc: 6}),
];
// the rest of the story: placeholder wide on Edge Road until it is staged
export const TAKES: Take[] = Object.keys(R).sort((a, b) => R[a] - R[b]).map((n) => DONE.find((d) => d.name === n) ?? T(n, 'placeholder', K(R[n], [P(0, 6, -6, 9)], 'WS', 180, 6, 40, {push: 1.03})));
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
