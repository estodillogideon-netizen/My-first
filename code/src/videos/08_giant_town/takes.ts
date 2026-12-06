// 08 GIANT TOWN v1 — one take per beat of the voice. Smooth slow moves (push / arc / crane, in-out ease), no snap pushes at the cuts.
// az 0 = camera on +z looking -z (from Kai's side of Elm Street toward the Porters' and the forest). The moon is north-west, low.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {giantPose} from '../../engine/chars/giant';
import {kai, KH} from '../../engine/kits/hollow/houses';
import {HOOK_KNOCKS, gEyes, gWhy, PORTER_PORCH, LAB, gLab, type V3} from './places';
import * as Q from './places';
import {hgt} from '../../engine/kits/hollow/town';
export const PROPS: Props = {};
const P = (x: number, y: number, z: number, r: number) => `pos:${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)},${r}`;
const Pv = (p: V3, r: number, dy = 0) => P(p[0], p[1] + dy, p[2], r);
const SM: Partial<Setup> = {settle: [0, 0.01], ease: 'io', track: 16, smooth: 8};
const T = (name: string, why: string, k: ReturnType<typeof K>): Take => ({name, why, keys: [{...SM, ...k}]});
const eyes = giantPose(gEyes(R.h_eyes + 0.3)).eyeMid, whyC = giantPose(gWhy(R.h_why + 0.7)).chest;
const DONE: Take[] = [
  // ---------------------------------------------------------------- HOOK
  T('h_town', 'EWS: Hollow Pines at night from above the rooftops — warm windows, street lamps, Elm Street, the black forest, the moon', K(R.h_town, [P(-25, 14, -75, 46)], 'WS', 22, 3, 40, {push: 1.07, crane: -4})),
  T('h_eyes', 'deep between the pines: two yellow eyes open', K(R.h_eyes, [Pv(eyes, 2.4)], 'CU', 6, -3, 24, {push: 1.08})),
  T('h_knock', 'Kai\'s front door from the side: a huge clawed fist knocks, the door jumps', K(R.h_knock, [P(0.3, 3.0, 10.2, 2.7)], 'MS', 100, 3, 42, {push: 1.05, arc: -4})),
  T('h_clock', 'the bedside clock flips to 3:00, Kai asleep behind it', K(R.h_clock, [Pv(kai(KH.clock), 0.32, -0.02)], 'CU', 200, 6, 40, {push: 1.06})),
  T('h_open', 'from the hall behind Kai: the door swings open on the giant crouched in the yard, eyes under the porch roof', K(R.h_open, [P(0, 1.95, 12.0, 1.2)], 'MS', -4, -8, 70, {push: 1.08, arc: 0})),
  T('h_dont', 'low from the street: the dark house, the giant behind it closes its hands round the upper floor', K(R.h_dont, [P(0, 7.5, -20, 5.0)], 'WS', 8, -8, 70, {push: 1.06, arc: -4})),
  T('h_gone', 'from above: just a hole where the house was, mist, the leash on the fence', K(R.h_gone, [P(0, 1.0, -17, 8)], 'WS', 10, 28, 55, {push: 1.06, crane: -3})),
  T('h_why', 'low behind it: the giant walks back into the trees, the pines bend, it looks back over its shoulder', K(R.h_why, [Pv(whyC, 6.5, 1.5)], 'FS', 0, -4, 45, {push: 1.04})),
  // ---------------------------------------------------------------- THE PORTERS
  T('p_porter', 'our neighbour Mr. Porter on his porch, the forest behind his house: he turns to look at it', K(R.p_porter, [Pv(PORTER_PORCH, 2.6, 1.0)], 'FS', 15, 6, 36, {push: 1.06, arc: 4})),
  T('p_lock', 'inside: Mr. Porter slides the chain on the door, then backs against it', K(R.p_lock, [P(0.05, 1.7, -12.65, 0.95)], 'MS', 182, 4, 45, {push: 1.07})),
];
// ---------------------------------------------------------------- THE REST (2026-12-06). KD = a take by camera DISTANCE (m) instead of frame radius (MS framing: r = d * 0.45 * tan(fov / 2))
const KD = (name: string, why: string, sub: V3, d: number, az: number, el: number, fov: number, o: Record<string, number> = {}) =>
  T(name, why, K(R[name], [P(sub[0], sub[1], sub[2], +(d * 0.45 * Math.tan(fov * Math.PI / 360)).toFixed(3))], 'MS', az, el, fov, {push: 1.04, ...o}));
const fy = (x: number, z: number) => hgt(x, z);
const H = (p: V3, dy: number): V3 => [p[0], p[1] + dy, p[2]];
const L0 = 6.4, held = (p: V3): V3 => { const w = Q.pHeld(1e9, p); return [w[0], w[1], w[2]]; };
DONE.push(
  KD('k_window', 'outside, low: Kai at his bedroom window, looking across the street', H(Q.KAI_WIN, 1.45), 6.5, 188, -10, 32, {push: 1.06}),
  KD('f_boom1', 'down the gap between the houses into the forest: the trees jump', [-9.5, 8, -50], 46.963, 2.0, 2.31, 50, {push: 1.02, arc: 0}),
  KD('f_boom2', 'the Porters\' house: windows rattle, the porch light shakes', [0, 4.2, -12.2], 14, 15, 4, 45, {push: 1.03}),
  KD('f_boom3', 'Kai flinches at the window', H(Q.KAI_WIN, 1.4), 4.5, 172, -6, 35),
  KD('f_shake', 'over the Porters\' roof: the forest shaking, something huge moving in it', [-9.5, 13, -82], 67, 0, 20, 40, {push: 1.03, arc: 3}),
  KD('g_out', 'low in the meadow: the giant pushes out of the trees toward us', [-9.5, 7.5, -41], 14.887, 14.02, -18.12, 50, {push: 1.02, arc: 0}),
  KD('g_walk', 'from Kai\'s window: it walks through the gap beside the Porters\' house', [-9.5, 9, -24], 30.443, 9.76, -4.8, 40, {push: 1.005, arc: 0}),
  KD('g_stop', 'from the street, low: it stops on their lawn and turns to the door', [-4.5, 7.5, -8.5], 20, 30, -12, 50, {push: 1.03}),
  KD('g_knock', 'their front door: the huge knuckles knock three times', [0, 2.2, -11.7], 9, 40, 4, 45, {push: 1.04}),
  KD('p_lights', 'from the street: the Porters\' lights go off, the giant at their door', [0, 4.5, -13], 22, 25, 4, 45, {push: 1.03}),
  KD('p_hide', 'inside, dark: the Porters hiding behind the sofa', [2.7, 1.2, -18.7], 4.7, 0, 23, 50, {push: 1.05}),
  KD('g_wait', 'low: the giant waits at the door, head tilted, listening', [-1.7, 6.4, -10.4], 14, 35, -14, 45, {push: 1.04}),
  KD('g_grab', 'from Kai\'s yard: it takes the whole house in its hands', [0, 6.5, -13], 24, 18, -5, 50, {push: 1.03}),
  KD('g_pull', 'low: it pulls the house out of the ground, dirt pouring off', [0, 8, -13], 18, 30, -8, 55, {push: 1.02, crane: 3}),
  KD('k_gasp', 'Kai at the window: hands over his mouth', H(Q.KAI_WIN, 1.4), 3.3, 175, -5, 35, {push: 1.08}),
  KD('p_mr', 'Mr. Porter at the upstairs window, banging on the glass', held([-2.6, 5.25, 4.05]), 4.0, 170, -18, 32, {push: 1.05}),
  KD('p_mrs', 'Mrs. Porter at the window below', held([-2.65, 2.1, 4.05]), 7, 178, -15, 32, {push: 1.05}),
  KD('p_kids', 'their three kids', held([2.85, 2.25, 4.1]), 7.5, 185, -12, 34, {push: 1.05}),
  KD('p_dog', 'the dog at the side window', held([4.95, 1.85, -0.2]), 3.6, -90, -6, 35, {push: 1.05}),
  KD('m_hole', 'the morning: Kai at the edge of a huge hole', [0.5, 1.2, -11], 14, 15, 14, 45, {push: 1.04}),
  KD('m_top', 'from above: just a hole', [0, 0, -15.5], 24, 10, 32, 40, {push: 1.04}),
  KD('m_leash', 'the dog\'s leash on the fence; Kai\'s hand', [2.6, 0.75, -6.75], 2.4, 160, 12, 40, {push: 1.05}),
  KD('n_house', 'last night: our house, dark', [0, 4.0, 15], 30, 190, 1, 40, {push: 1.05}),
  T('n_clock', 'in bed, eyes open: the clock turns 3:00', K(R.n_clock, [Pv(kai(KH.clock), 0.32, -0.02)], 'CU', 200, 6, 40, {push: 1.06})),
  KD('n_knock', 'the front door from the hall: knock, knock, knock', [0, 1.6, 12.1], 3.5, 8, -6, 45, {push: 1.04}),
  KD('n_our', 'up the stairs: Kai at the top, frozen', [0.95, 4.95, 21.0], 6.308, 180.01, -30.54, 45, {push: 1.03, arc: 0}),
  KD('n_mom', 'Mom runs in and grabs Kai', [-0.4, 1.5, 13.9], 3.6, -12, 6, 50, {push: 1.03}),
  KD('n_dont', 'Mom: "Don\'t open it, Kai. Not..."', [-0.15, 2.15, 13.35], 2.0, -15, -4, 40, {push: 1.04}),
  KD('n_please', 'Mom: "...this one. PLEASE."', [-0.15, 2.15, 13.35], 1.2, -45, -6, 40, {push: 1.06}),
  KD('n_bulge', 'KNOCK: the door jumps in its frame', [0, 1.7, 12.1], 4.2, 12, 2, 50, {push: 1.04}),
  KD('n_shake', 'the whole house shakes', [0, 1.8, 13.5], 4.5, -10, 12, 60, {push: 1.02}),
  KD('n_think', 'Kai, looking at the door: if I don\'t open it...', [-0.1, 1.9, 14.15], 1.3, 160, 5, 40, {push: 1.05}),
  KD('n_knob', 'his hand on the knob', [-0.42, 1.45, 12.1], 0.868, -35.64, -8.69, 40, {push: 1.04, arc: 0}),
  KD('n_open', 'from behind Kai: the door opens on its legs', [0, 2.2, 12.0], 3.8, 3, -15, 70, {push: 1.06}),
  KD('r_tall', 'from down the street: it is taller than the house', [0.4, 6.5, 8.0], 20.5, 136, -8, 55, {push: 1.03}),
  KD('r_eyes', 'up from the doorway: eyes like headlights', [0.28, 2.78, 8.14], 3.737, -4.96, -18.73, 40, {push: 1.03, arc: 0}),
  KD('r_teeth', 'low on the porch: teeth like fence posts, the jaw opening', [0.3, 2.3, 8.7], 2.48, 50, -2, 45, {push: 1.05}),
  KD('r_claw', 'from the hall: its claw comes through the door', [0.2, 1.9, 11.6], 3.8, 3, 4.5, 50, {push: 1.04}),
  KD('r_me', 'past the claws: Kai', [-0.1, 1.9, 12.85], 1.19, 155.8, -22, 60, {push: 1.04}),
  KD('r_stop', 'side: the claw stops an inch from his face', [-0.02, 1.75, 12.58], 1.2, -88, 0, 70, {push: 1.02, arc: 0}),
  KD('r_sniff', 'over Kai\'s shoulder: its nose at the door, sniffing', [0.3, 2.3, 9.9], 4.4, -3.9, -2.6, 40, {push: 1.04}),
  KD('r_cry', 'its eye: a tear', [0.25, 2.35, 8.14], 2.5, 0, 8, 40, {push: 1.04, arc: 0}),
  KD('b_claw', 'down over Kai\'s shoulder: in its palm, a tiny bracelet', [0.45, 1.6, 7.7], 1.789, -4.34, 5.24, 30, {push: 1.04, arc: 0}),
  KD('b_mine', 'Kai holds up his wrist: the same bracelet', [0.4, 1.6, 9.75], 1.12, -133, 7, 45, {push: 1.04, arc: 0}),
  KD('t_knees', 'through the door: Mom falls to her knees', [0.15, 1.4, 12.45], 2.34, -131.5, 2.5, 45, {push: 1.04}),
  KD('t_found', 'Mom, crying: "We found you in the forest"', [0.14, 1.45, 12.44], 1.165, -173.83, 3.71, 40, {push: 1.04, arc: 0}),
  KD('t_flash', 'twelve years ago: two young people in the forest at night, a lantern', [-9.5, fy(-9.5, -96) + 1.6, -96.5], 7, 5, 5, 50, {push: 1.04}),
  KD('t_car', 'the baby giant sitting by their car: bigger than the car', [-9.5, fy(-9.5, -99.5) + 1.6, -99.5], 13, 20, 4, 50, {push: 1.03}),
  KD('t_small', 'Mom reaches out, a light, the baby giant shrinks', [-11, fy(-11, -100.5) + 1.4, -100.5], 6, 40, 6, 45, {push: 1.04}),
  KD('t_keep', 'Mom holds the baby, Dad beside her: so we could keep you', [-9.0, fy(-9.0, -98.8) + 1.3, -98.8], 2.4, -115, 4, 40, {push: 1.05}),
  KD('t_never', 'from the street: the giant crying at the door, Kai small in the light', [0.3, 3, 9], 18, 150, 5, 45, {push: 1.03}),
  KD('t_inside', 'inside another house: its eye at the window', [3.3, 2.0, -12.3], 4.228, 177.71, 2.22, 45, {push: 1.02, arc: 0}),
  KD('t_baby', 'low: its face, looking at the bracelet', [0.4, 2.7, 6.9], 3.644, 70.57, 1.59, 45, {push: 1.03, arc: 0}),
  KD('t_me', 'Kai: for me', [0.35, 1.9, 10.0], 0.77, 169, -4, 55, {push: 1.05}),
  KD('t_hand', 'from the hall: the giant holds out its hand', [0.45, 1.4, 9.2], 3.2, -70, 8, 50, {push: 1.03}),
  KD('t_scream', 'Mom screams his name', [0.15, 1.6, 12.45], 1.4, 200, 4, 40, {push: 1.06}),
  KD('t_grow', 'his hands, growing: claws', [0.35, 1.7, 9.8], 1.12, -130, 9, 50, {push: 1.05, arc: 0}),
  KD('e_walk', 'behind Mom: the giant walks away with a bigger Kai, hand in hand', [-5, 2.5, -6], 14.879, 12.21, 1.16, 50, {push: 1.01, arc: 0}),
  KD('e_town', 'high over Hollow Pines at 3 AM', [-9.5, 12, -70], 120, -10, 14, 45, {push: 0.95}),
  KD('e_eyes', 'deep in the trees: two pairs of yellow eyes open', [-9.3, 8.7, -59.3], 30.8, 6, -3, 26, {push: 1.05}),
  KD('e_knock', 'behind two giants: knocking on a stranger\'s door', [-16, 3.5, -11.85], 22.5, 0, 8, 45, {push: 1.04}),
);
void L0;
const LP = giantPose(gLab(1)), LV: [string, string, ReturnType<typeof K>][] = [
  ['h_town', 'lab: full body front', K(0, [P(0, 7, -1, 8)], 'FS', 90, 4, 40)], ['h_eyes', 'lab: head front', K(0, [Pv(LP.head, 1.6, 0.3)], 'CU', 90, 0, 30)],
  ['h_knock', 'lab: head 3/4', K(0, [Pv(LP.head, 1.8, 0.3)], 'CU', 130, 8, 30)], ['h_clock', 'lab: head side', K(0, [Pv(LP.head, 1.8, 0.3)], 'CU', 180, 5, 30)],
  ['h_open', 'lab: full 3/4', K(0, [P(0, 7, -1, 8)], 'FS', 125, 6, 40)], ['h_dont', 'lab: full side', K(0, [P(0, 7, -1, 8)], 'FS', 180, 4, 40)],
  ['h_gone', 'lab: low hero', K(0, [P(0, 8, -1, 7)], 'FS', 105, -18, 50)], ['h_why', 'lab: hand', K(0, [Pv(LP.wrL, 1.4)], 'MCU', 120, 10, 35)],
  ['p_porter', 'lab: back', K(0, [P(0, 7, -1, 8)], 'FS', 270, 6, 40)], ['p_lock', 'lab: head low 3/4', K(0, [Pv(LP.head, 2.2, 0)], 'CU', 60, -20, 35)]];
if (LAB) LV.forEach(([n, why, k]) => { const i = DONE.findIndex((d) => d.name === n); DONE[i] = T(n, why, {...k, at: R[n]}); });
// the rest of the story: placeholder wide on Elm Street until it is staged
export const TAKES: Take[] = Object.keys(R).sort((a, b) => R[a] - R[b]).map((n) => DONE.find((d) => d.name === n) ?? T(n, 'placeholder', K(R[n], [P(0, 6, -20, 9)], 'WS', 0, 6, 40, {push: 1.03})));
export const KICKS: Kick[] = [...HOOK_KNOCKS.map((t) => ({t: t + 0.01, a: 0.22, z: 0.02})), ...Q.BOOMS.map((t) => ({t: t + 0.01, a: 0.45, z: 0.03})),
  ...Q.P_KNOCKS.map((t) => ({t: t + 0.01, a: 0.15, z: 0.01})), {t: R.g_pull + 0.15, a: 0.35, z: 0.02}, ...Q.KNOCKS2.map((t) => ({t: t + 0.01, a: 0.25, z: 0.02})),
  {t: Q.BIG_KNOCK + 0.01, a: 0.7, z: 0.05}, {t: R.n_shake + 0.1, a: 0.3, z: 0.02}, ...Q.E_KNOCKS.map((t) => ({t: t + 0.01, a: 0.2, z: 0.015}))];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [{t: R.t_flash, a: 0.6}, {t: Q.SHRINK, a: 0.7}, {t: R.t_never, a: 0.35}];
