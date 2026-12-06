// 08 GIANT TOWN v1 — one take per beat of the voice. Smooth slow moves (push / arc / crane, in-out ease), no snap pushes at the cuts.
// az 0 = camera on +z looking -z (from Kai's side of Elm Street toward the Porters' and the forest). The moon is north-west, low.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {giantPose} from '../../engine/chars/giant';
import {kai, KH} from '../../engine/kits/hollow/houses';
import {HOOK_KNOCKS, gEyes, gWhy, PORTER_PORCH, LAB, gLab, type V3} from './places';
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
  T('h_open', 'from the hall behind Kai: the door swings open on the giant crouched in the yard, eyes under the porch roof', K(R.h_open, [P(0, 1.95, 12.0, 1.2)], 'MS', 3, -8, 70, {push: 1.08})),
  T('h_dont', 'low from the street: the dark house, the giant behind it closes its hands round the upper floor', K(R.h_dont, [P(0, 7.5, -20, 5.0)], 'WS', 8, -8, 70, {push: 1.06, arc: -4})),
  T('h_gone', 'from above: just a hole where the house was, mist, the leash on the fence', K(R.h_gone, [P(0, 1.0, -17, 8)], 'WS', 10, 28, 55, {push: 1.06, crane: -3})),
  T('h_why', 'low behind it: the giant walks back into the trees, the pines bend, it looks back over its shoulder', K(R.h_why, [Pv(whyC, 6.5, 1.5)], 'FS', 0, -4, 45, {push: 1.04})),
  // ---------------------------------------------------------------- THE PORTERS
  T('p_porter', 'our neighbour Mr. Porter on his porch, the forest behind his house: he turns to look at it', K(R.p_porter, [Pv(PORTER_PORCH, 2.6, 1.0)], 'FS', 15, 6, 36, {push: 1.06, arc: 4})),
  T('p_lock', 'inside: Mr. Porter slides the chain on the door, then backs against it', K(R.p_lock, [P(0.05, 1.7, -12.65, 0.95)], 'MS', 182, 4, 45, {push: 1.07})),
];
const LP = giantPose(gLab(1)), LV: [string, string, ReturnType<typeof K>][] = [
  ['h_town', 'lab: full body front', K(0, [P(0, 7, -1, 8)], 'FS', 90, 4, 40)], ['h_eyes', 'lab: head front', K(0, [Pv(LP.head, 1.6, 0.3)], 'CU', 90, 0, 30)],
  ['h_knock', 'lab: head 3/4', K(0, [Pv(LP.head, 1.8, 0.3)], 'CU', 130, 8, 30)], ['h_clock', 'lab: head side', K(0, [Pv(LP.head, 1.8, 0.3)], 'CU', 180, 5, 30)],
  ['h_open', 'lab: full 3/4', K(0, [P(0, 7, -1, 8)], 'FS', 125, 6, 40)], ['h_dont', 'lab: full side', K(0, [P(0, 7, -1, 8)], 'FS', 180, 4, 40)],
  ['h_gone', 'lab: low hero', K(0, [P(0, 8, -1, 7)], 'FS', 105, -18, 50)], ['h_why', 'lab: hand', K(0, [Pv(LP.wrL, 1.4)], 'MCU', 120, 10, 35)],
  ['p_porter', 'lab: back', K(0, [P(0, 7, -1, 8)], 'FS', 270, 6, 40)], ['p_lock', 'lab: head low 3/4', K(0, [Pv(LP.head, 2.2, 0)], 'CU', 60, -20, 35)]];
if (LAB) LV.forEach(([n, why, k]) => { const i = DONE.findIndex((d) => d.name === n); DONE[i] = T(n, why, {...k, at: R[n]}); });
// the rest of the story: placeholder wide on Elm Street until it is staged
export const TAKES: Take[] = Object.keys(R).sort((a, b) => R[a] - R[b]).map((n) => DONE.find((d) => d.name === n) ?? T(n, 'placeholder', K(R[n], [P(0, 6, -20, 9)], 'WS', 0, 6, 40, {push: 1.03})));
export const KICKS: Kick[] = HOOK_KNOCKS.map((t) => ({t: t + 0.01, a: 0.22, z: 0.02}));
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
