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
  KD('m_choose', 'behind him from the road: he walks up the lawn to the Hales\' lit front wall', [-18.95, 2.1, 12.9], 4.95, -158.9, 3.0, 40, {push: 1.06, arc: 2}),
  KD('m_mark', 'from his right: the long grey hand goes flat on the yellow wall, the mask tilts', [-18.75, 2.5, 14.2], 3.3, -121.5, 4.5, 38, {push: 1.05, arc: -3}),
  KD('m_print', 'CU on the wall from his right: the hand peels away: a red handprint', [-18.66, 2.3, 14.67], 0.96, -126.9, 5.2, 35, {push: 1.06, arc: 3}),
  KD('m_blood', 'ECU: the blood runs down the yellow paint', [-18.66, 2.12, 14.67], 0.6, 173.4, 6.0, 30, {push: 1.08, crane: -4}),
  KD('m_morning', 'the morning: the Hales\' house, the handprint, curtains shut, mist, silence', [-18.3, 2.2, 14.5], 6.01, -165.8, 1.7, 40, {push: 1.07, arc: 0}),
  KD('m_fourteen', 'from the forest verge across Edge Road: the row of yellow houses, a red handprint by every door', [-22, 2.3, 16.5], 18.79, 154.2, 0.8, 55, {push: 1.08, arc: 3}),
  // ---------------------------------------------------------------- Kai and Mom: his bedroom at night
  KD('k_promise', 'two-shot from the window side: Kai on the edge of his bed, Mom on a low stool, her hands on his knees', [-4.05, 4.5, 15.75], 2.07, 177.8, 9.7, 40, {push: 1.05, arc: 4}),
  KD('k_woods', 'over Kai\'s shoulder: Mom, serious: "Never go into the woods."', [-3.9, 4.7, 15.97], 1.22, -148.4, 11.5, 36, {push: 1.06, arc: -3}),
  KD('k_hurt', 'ECU, slow creep: Mom\'s eyes: "never, ever get hurt"', [-3.9, 4.74, 15.97], 0.78, -147.4, 7.7, 30, {push: 1.08, arc: 0}),
  KD('k_bandage', 'CU, a little high: her hands wind the gauze round his shin, her face above', [-4.15, 4.2, 15.6], 1.24, 172.5, 22.8, 38, {push: 1.05, arc: 3}),
  KD('k_lock', 'ECU on the bedroom door: her hand turns the lock. Click.', [-0.5, 4.65, 16.45], 1.17, -141.7, 26.4, 34, {push: 1.07, arc: 0}),
];
// the rest of the story: placeholder wide on Edge Road until it is staged
export const TAKES: Take[] = Object.keys(R).sort((a, b) => R[a] - R[b]).map((n) => DONE.find((d) => d.name === n) ?? T(n, 'placeholder', K(R[n], [P(0, 6, -6, 9)], 'WS', 180, 6, 40, {push: 1.03})));
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
