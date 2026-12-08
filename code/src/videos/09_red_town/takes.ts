// 09 RED TOWN v1 — one take per beat of the voice. Smooth slow cinematic moves (push / arc / crane, in-out ease); no snap pushes at the cuts.
// az 0 = camera on +z looking -z. The sunset glow is west-north-west (-x, -z); the moon north-west.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {type V3} from './places';
import * as Q from './places';
import {rcPoint} from '../../engine/chars/redcoat';
export const PROPS: Props = {};
const P = (x: number, y: number, z: number, r: number) => `pos:${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)},${r}`;
const SM: Partial<Setup> = {settle: [0, 0.01], ease: 'io', track: 16, smooth: 8};
const T = (name: string, why: string, k: ReturnType<typeof K>): Take => ({name, why, keys: [{...SM, ...k}]});
/** a take by camera DISTANCE (m) instead of frame radius (MS framing: r = d * 0.45 * tan(fov / 2)) */
const KD = (name: string, why: string, sub: V3, d: number, az: number, el: number, fov: number, o: Partial<Setup> = {}) =>
  T(name, why, K(R[name], [P(sub[0], sub[1], sub[2], +(d * 0.45 * Math.tan(fov * Math.PI / 360)).toFixed(3))], 'MS', az, el, fov, {push: 1.04, ...o}));
/** a take on a MOVING subject (a SUBJ function below), framed as if from distance d */
const KF = (name: string, why: string, fn: string, d: number, az: number, el: number, fov: number, o: Partial<Setup> = {}) =>
  T(name, why, K(R[name], ['fn:' + fn], 'MS', az, el, fov, {push: 1.04, ...o}));
const rOf = (d: number, fov: number) => +(d * 0.45 * Math.tan(fov * Math.PI / 360)).toFixed(3);
const up = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]];
/** moving subjects ('fn:name'): [point, frame radius] at real time t */
export const SUBJ: Record<string, (t: number) => [V3, number]> = {
  dog: (t) => [up(Q.dogAt(t).p, 0.4), rOf(3.2, 44)],
  kaiRun: (t) => [up(Q.kaiAfter(t).p, 0.85), rOf(3.4, 40)],
  kaiDeep: (t) => [up(Q.kaiDeep(t).p, 0.95), rOf(2.7, 38)],
  kaiTrip: (t) => { const q = Q.kaiTrip(t), a = 1.32 * q.fall, L = 0.55; return [[q.p[0] + Math.sin(q.ry) * L * Math.sin(a), q.p[1] + L * Math.cos(a), q.p[2] + Math.cos(q.ry) * L * Math.sin(a)], rOf(3.0, 42)]; },
  himTurn: (t) => [up(Q.himWoods(t, 'd_turn').p, 2.2), rOf(11.5, 32)],
  himStreet: (t) => [up(Q.himStreet(t).p, 2.1), rOf(4.6, 40)],
  kaiBack: (t) => [up(Q.kaiBack(t).p, 0.85), rOf(3.6, 40)],
};
const DONE: Take[] = [
  // ---------------------------------------------------------------- THE ENDING (the front door, then the hall)
  KD('o_door', 'over his shoulder on the porch: the door swings in, Mom in the warm hall light, out of breath', [0.2, 1.6, 12.75], 3.12, 174.2, 14.5, 36, {push: 1.12, crane: 3, arc: -4}),
  KD('o_leaves', 'CU, a little high, drifting round: dead leaves in her hair', [0.22, 2.08, 12.72], 1.25, 161.2, 22.3, 36, {push: 1.06, arc: 14}),
  KD('o_fix', 'the hall, two-shot from the stairs: Kai on the bench, Mom on the stool reaching for his knee. Let me fix that.', [-0.8, 1.3, 13.8], 1.85, 9.7, 12.2, 42, {push: 1.08, arc: -14}),
  KD('o_peel', 'CU high: her fingers peel the bandage off the cut', [-0.8, 1.1, 13.8], 1.35, 0.0, 22.0, 40, {push: 1.12, arc: 8}),
  KD('o_touch', 'ECU: her fingertip in his blood', [-0.85, 1.05, 13.8], 1.15, 22.0, 34.0, 40, {push: 1.1, arc: -8}),
  KD('o_smell', 'CU profile: she lifts the red fingertip to her nose, eyes closing', [-0.55, 1.65, 13.6], 1.5, -22.4, 9.3, 40, {push: 1.1, arc: -8}),
  KD('o_saw', 'snap CU: Kai sees', [-1.2, 1.57, 13.95], 1.6, 54.8, 4.4, 40, {push: 1.2, arc: 0}),
  KD('o_hand', 'his POV: her hand, a thorn scratch across the back of it', [-0.65, 1.46, 13.7], 0.75, -121.6, 6.7, 40, {push: 1.08, crane: -4}),
  KD('o_yellow', 'ECU: the scratch bleeds YELLOW, a drop runs', [-0.73, 1.43, 13.72], 0.5, -126.1, 8.7, 36, {push: 1.06, crane: -8}),
  KD('o_everyone', 'over Kai: Mom, soft, smiling. Everyone in this town bleeds yellow', [-0.53, 1.71, 13.6], 1.8, -40.0, 20.1, 38, {push: 1.12, arc: 4}),
  KD('o_but', 'low CU, tilted: Kai. Everyone but you.', [-1.2, 1.55, 13.95], 1.4, 52.4, -23.1, 40, {push: 1.08, roll: 5, roll1: 7}),
  KD('o_fourteen', 'Mom single, slow arc: fourteen houses, fourteen humans', [-0.53, 1.68, 13.6], 1.5, -81.0, 20, 40, {push: 1.06, arc: -10, crane: 4, roll: 2}),
  KD('o_found', 'low angle up at her: I found them all', [-0.53, 1.7, 13.6], 1.3, -20, -28, 40, {push: 1.1, arc: 6}),
  KD('o_last', 'ECU on her grin, creeping in, the light going down: I kept you for last', [-0.6, 1.7, 13.62], 1.0, -15.1, 2.5, 38, {push: 1.15, roll: 3, roll1: 6}),
  KD('o_hook', 'over Kai, past her head: on the hook, a long red coat', [1.4, 1.35, 13.31], 2.69, -70.8, 13.1, 46, {push: 1.1, arc: 0}),
  KD('o_coat', 'CU on the hem, tilting down: still wet, it drips', [1.33, 0.85, 13.3], 1.6, -112.6, 18.9, 40, {push: 1.06, crane: -14}),
  KD('o_table', 'swing round to the console: on the table', [-1.3, 1.5, 12.58], 0.89, 65.0, 14.1, 40, {push: 1.1, arc: 20}),
  KD('o_mask', 'CU: a white mask', [-1.3, 1.5, 12.58], 0.5, 87.5, 14.9, 38, {push: 1.1, arc: -6}),
  KD('o_smile', 'dolly zoom on the carved smile: Smiling.', [-1.27, 1.46, 12.58], 0.36, 90.0, 7.1, 36, {push: 1.0, fov1: 22, arc: 0}),
  // ---------------------------------------------------------------- HOOK
  KD('h_town', 'drone, high: Ambervale — a ring of yellow houses glowing in a black forest, the sunset behind the trees; slow descending arc', [0, 22, 72], 215, 56.6, 17.0, 42, {push: 1.07, arc: -6, crane: -2}),
  KD('h_sign', 'on the only road in, low: the town sign AMBERVALE / NO RED, the town lights behind it', [66.6, 2.4, 129.5], 12.8, 23.2, -3.5, 40, {push: 1.07, arc: 4}),
  KD('h_him', 'deep between the pines: a tall figure in a long red coat, white mask; the head tilts', [-30, 1.9, -40], 8.13, 21.3, 2.5, 34, {push: 1.12, arc: 0}),
  KD('h_apples', 'close: a crate of YELLOW apples on Kai\'s porch', [0.0, 0.75, 10.35], 1.34, 180, 26.8, 38, {push: 1.08, arc: 5}),
  KD('h_shoes', 'ground level on the sidewalk: kids\' feet walk by in yellow shoes', [-8.2, 0.3, 5.2], 2.09, -175.2, 1.2, 40, {push: 1.04, arc: 0}),
  KD('h_stop', 'a YELLOW stop sign on the corner, the forest wall behind it; slow arc', [39.4, 2.3, 23.9], 3.97, -37.9, -3.8, 38, {push: 1.06, arc: 7}),
  KD('h_woods', 'down Edge Road at the last light: the black forest wall towers over the road and the houses, the sunset behind it; slow push', [-10, 9, -6], 36.5, 73.4, -9.3, 44, {push: 1.08, arc: -3}),
  // v2: opens on the plaza, people running home as the sirens start, then tilts up to the horns
  {name: 'h_siren', why: 'the plaza at nine: people run home, the camera tilts up the siren tower to the horns, the beacon pulsing', keys: [
    {...SM, ...K(R.h_siren, [P(0.2, 1.5, 65.5, rOf(7.3, 46))], 'MS', -145.2, 1.4, 46, {push: 1.0, arc: 0})},
    {...SM, ...K(R.h_siren + 0.5, [P(2, 15, 72, rOf(18.03, 55))], 'MS', -153.4, -41.0, 55, {push: 1.04, arc: -3, move: 'dolly', lead: 0.12, dur: 0.95})}]},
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
  // ---------------------------------------------------------------- the woods
  KD('d_sunset', 'low behind Kai and Biscuit on the sidewalk: the black forest wall across the road, the sunset behind it; crane down + push', [-0.5, 0.9, 5.2], 4.06, 9.0, 17.4, 42, {push: 1.12, crane: -9, arc: -5}),
  KF('d_biscuit', 'ground level, chasing: Biscuit bolts across the road into the dark gap in the trees', 'dog', 3.2, 12, 6, 44, {push: 1.0, arc: 6, track: 6, roll: -3, roll1: 2}),
  KF('d_after', 'low in front: Kai runs straight at us, into the woods', 'kaiRun', 3.4, 185, 8, 40, {push: 1.0, track: 6, roll: 4, roll1: -2}),
  KF('d_deeper', 'walking backwards in front of him on the deer path, handheld: the light going, the trees closing in', 'kaiDeep', 2.7, 182, 4, 38, {push: 1.06, arc: 14, track: 8, roll: -2.5, roll1: 2.5}),
  KD('d_sirens', 'from the town side: the sirens wail, orange light pulses through the trunks, he turns to it', [-9.17, 0.95, -49.52], 3.5, 12, 10, 40, {push: 1.14, arc: -8}),
  KD('d_nine', 'CU, slow creep, tilted: his face, the orange pulse on it', [-9.17, 1.3, -49.5], 0.87, 18.6, 2.9, 34, {push: 1.12, roll: 6, roll1: 3}),
  KF('d_trip', 'on the ground beside the path: he runs, his foot hits the log, he goes down hard', 'kaiTrip', 3.0, 95, 2, 42, {push: 1.0, track: 5, arc: 6}),
  KD('d_rip', 'CU looking down at his knee: the bandage torn open', [-9.5, 0.62, -58.6], 1.76, -153.4, 28.0, 40, {push: 1.12, arc: 10}),
  KD('d_bleed', 'ECU: red blood runs down from the knee', [-9.5, 0.7, -58.65], 1.12, 173.2, -11.2, 44, {push: 1.1, crane: 6}),
  KD('d_crack', 'low in front of him: a crack in the dark, his head snaps up', [-9.46, 1.11, -58.49], 1.05, -166.0, -7.6, 36, {push: 1.08, roll: -4, roll1: 0}),
  KD('d_coat', 'over his shoulder, long lens: between the trunks, a long red coat', [-11.1, 2.3, -68.7], 9.24, 11.7, -5.7, 28, {push: 1.0, arc: 0}),
  KD('d_mask', 'MCU from below: the white mask turns toward us', [-10.93, 3.09, -68.56], 1.6, 8.3, -8, 34, {push: 1.12, roll: -5, roll1: 0}),
  KD('d_sniff', 'CU, low side: the head jerks up, it sniffs', [-11.3, 3.12, -68.3], 1.05, 35, -12, 32, {push: 1.1, arc: -6}),
  KD('d_twice', 'ECU: the carved smile, a second sniff', [-11.4, 3.12, -68.2], 0.55, 4, -4, 30, {push: 1.16}),
  KD('d_trees', 'orbiting him on the log: every trunk round him has red handprints', [-9.46, 1.0, -58.49], 3.2, 120, 6, 46, {push: 1.0, arc: 75}),
  KD('d_prints', 'crane up and away: hundreds of handprints on the trunks, Kai tiny in the middle', [-9.5, 1.6, -58.3], 4.0, 30, 8, 56, {push: 0.86, crane: 16, arc: 30}),
  KF('d_turn', 'behind Kai on the log, long lens: it turns toward town and walks, straight past him', 'himTurn', 11.5, 10, 3, 32, {push: 1.06, track: 10}),
  KF('d_street', 'low behind HIM: he walks out of the trees toward the lit houses of Kai\'s street', 'himStreet', 4.6, 180, 6, 40, {push: 1.06, track: 10, arc: -6}),
  KF('d_run', 'trucking beside him: Kai runs along the tree line, home the back way', 'kaiBack', 3.6, 15, 6, 40, {push: 1.0, track: 6, roll: 3, roll1: -3}),
  // ---------------------------------------------------------------- Kai and Mom: his bedroom at night
  KD('k_promise', 'two-shot from the window side: Kai on the edge of his bed, Mom on a low stool, her hands on his knees', [-4.05, 4.5, 15.75], 2.07, 177.8, 9.7, 40, {push: 1.05, arc: 4}),
  KD('k_woods', 'over Kai\'s shoulder: Mom, serious: "Never go into the woods."', [-3.9, 4.7, 15.97], 1.22, -148.4, 11.5, 36, {push: 1.06, arc: -3}),
  KD('k_hurt', 'ECU, slow creep: Mom\'s eyes: "never, ever get hurt"', [-3.9, 4.74, 15.97], 0.78, -147.4, 7.7, 30, {push: 1.08, arc: 0}),
  KD('k_bandage', 'CU, a little high: her hands wind the gauze round his shin, her face above', [-4.1, 4.35, 15.75], 2.05, 130.5, 18.6, 40, {push: 1.1, arc: 10}),
  KD('k_lock', 'ECU on the bedroom door: her hand turns the lock. Click.', [-0.62, 4.78, 16.6], 1.25, -176.2, 1.0, 44, {push: 1.1, arc: 0}),
];
// the rest of the story: placeholder wide on Edge Road until it is staged
export const TAKES: Take[] = Object.keys(R).sort((a, b) => R[a] - R[b]).map((n) => DONE.find((d) => d.name === n) ?? T(n, 'placeholder', K(R[n], [P(0, 6, -6, 9)], 'WS', 180, 6, 40, {push: 1.03})));
export const KICKS: Kick[] = [{t: R.o_saw + 0.05, a: 0.2, z: 0.03}, {t: Q.FALL0 + 0.3, a: 0.4, z: 0.03}, {t: Q.CRACK + 0.02, a: 0.25, z: 0.02}, ...Q.SNIFFS.slice(1).map((t) => ({t, a: 0.12, z: 0.015}))];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
