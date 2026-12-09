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
export const SUBJ: Record<string, (t: number) => [V3, number]> = {
  lopez: (t) => { const p = Q.lopezAt(t); return [[p[0] + 0.2, 1.25, p[2]], 0.9]; },
  lopezTray: (t) => { const p = Q.lopezAt(t); return [[p[0] + 0.3, 1.35, p[2]], 0.45]; },
  twins: (t) => [[Q.twinsX(t), 0.75, 10.0], 0.8],
  twinsFeet: (t) => [[Q.twinsX(t) + 0.1, 0.22, 10.0], 0.5],
  momFeet: (t) => { const q = Q.momHouse(Q.momU(t, 'n_slippers')); return [[q.p[0], q.p[1] + 0.22, q.p[2]], 0.4]; },
  kim: (t) => { const q = Q.kimWalk(t); return [[q.p[0], 1.0, q.p[2] + 0.2], 0.9]; },
  kimRun: (t) => [[Q.kimRunX(t), 0.95, Q.KIM_RUN_Z], 0.8],
  dogs: (t) => [[Q.dogX(0, t) - 1.5, 0.45, 10.6], 1.4],
  never: (t) => { const p = Q.neverAt(t); return [[p[0], 1.55, p[2]], 0.4]; },
  kaiRoad: (t) => { const p = Q.kaiRoad(t); return [[p[0] + 0.6, 1.15, p[2] + 0.2], 1.0]; },
};
const DONE: Take[] = [
  // ---------------------------------------------------------------- HOOK
  {name: 'h_door', why: 'close on the green door across the street: it opens, a man in pajamas walks out asleep... then the camera pulls back and cranes up over the street: every door open, people stepping out, the factory glowing at the end', keys: [
    KK(R.h_door, [4.8, 1.4, 26.0], 3.0, -170, 2.5, 40, {push: 1.03, arc: 3}),
    KK(R.h_door + 1.45, [70, 0, 12.5], 60.2, -90.4, 17.6, 50, {move: 'dolly', via: [3.6, 1.7, 11.5], aimLag: 4, lead: 0.15, dur: 3.6, push: 1.02})]},
  KD('h_hill', 'long lens from the road: the river of sleepwalkers climbing the hill to HOLLOWAY MILL, smoke, lit windows', [240, 22, 12.5], 58.2, -90.2, -13, 32, {push: 1.06, arc: 0}),
  // ---------------------------------------------------------------- THE TOWN: the morning + the examples
  KD('h_morning', 'the next morning: the man from the green door picks up his paper, stretching; people off to work, nobody remembers', [4.5, 1.35, 24.8], 2.6, -150, 6, 40, {push: 1.04, arc: 4}),
  KF('e_baker', 'tracking Mr Lopez in his apron, a tray of fresh bread in his hands, eyes closed in the river of sleepwalkers', 'lopez', 2.8, 100, 8, 40, {push: 1.04}),
  KF('e_bread', 'close: the tray of bread and his sleeping face', 'lopezTray', 1.25, 112, 9, 36, {push: 1.06}),
  KF('e_twins', 'the twins hand in hand, in perfect step', 'twins', 2.6, 100, 4, 40, {push: 1.04}),
  KF('e_step', 'low: two pairs of slippers, step for step', 'twinsFeet', 1.6, 115, 6, 36, {push: 1.03}),
  KF('e_kim', 'Mrs Kim leaves her cane by the door and shuffles out', 'kim', 2.9, -12, 8, 40, {push: 1.05}),
  KF('e_run', 'low: Mrs Kim RUNS down the street past everyone', 'kimRun', 2.6, 100, 4, 40, {push: 1.02}),
  KD('e_mail', 'the mailman walks up to a mailbox, eyes closed, and posts a letter', [13.95, 1.15, 4.6], 3.52, 29.7, 5.7, 40, {push: 1.05, arc: 4}),
  KD('e_nobody', 'close, from above the street side: the flat envelope, TO: blank, sliding into the box', [14.22, 1.2, 4.58], 0.95, 70, 42, 34, {push: 1.05, arc: 3}),
  KF('e_dogs', 'low with the dogs, trotting along with the crowd', 'dogs', 3.2, 72, 5, 42, {push: 1.03}),
  KD('r_rule', 'the town sign: NEVER WAKE A SLEEPWALKER, the river passing in front of it', [-30, 1.65, 7.4], 3.35, -9.0, 3.7, 40, {push: 1.07, arc: 3}),
  KF('r_never', 'a sleepwalker walks into the lens', 'never', 1.45, 90, 2, 34, {push: 1.05}),
  KD('k_school', 'school: Kai slumped on his desk, the class laughing and pointing, ZOMBIE KAI on the board', [0, 1.0, 318.9], 2.43, 135.0, 15.6, 44, {push: 1.05, arc: 4}),
  KF('n_join', 'Kai in the river behind Mom, arms out, pretending', 'kaiRoad', 2.6, 96, 4, 40, {push: 1.03}),
  // ---------------------------------------------------------------- KAI'S HOUSE
  KD('h_clock', 'the red bedside clock flips 11:59 -> 12:00; Kai lies awake behind it, out of focus', [-9.4, 4.12, -6.12], 0.78, -27.5, 13.6, 34, {push: 1.07, arc: 4}),
  KD('k_me', 'straight down on Kai in bed: eyes wide open', [-8.45, 4.4, -5.6], 1.4, -8, 80, 44, {push: 1.08, arc: 6}),
  KD('k_never', 'close on his open eyes, the room dark', [-8.45, 4.45, -5.75], 0.95, -18, 55, 34, {push: 1.06, arc: -4}),
  KD('k_window', 'over his shoulder at the window: the river of sleepwalkers in the street below', [-10.3, 3.0, 4.0], 6.24, -176.6, 19.5, 46, {push: 1.04, arc: 3}),
  KD('k_mom', 'Mom on the edge of his bed, the lamp on', [-9.3, 4.95, -5.1], 1.4, 146, 34, 44, {push: 1.04, arc: 3}),
  KD('k_eyes', 'Kai closes his eyes', [-8.45, 4.45, -5.75], 1.1, 15, 52, 34, {push: 1.07, arc: 3}),
  KD('k_hear', 'the lamp off, Kai alone in the dark, eyes open again', [-8.5, 4.4, -5.6], 2.2, -40, 62, 40, {push: 1.08, arc: -3}),
  KD('n_steps', 'low at the foot of the stairs: slippers coming down in the dark', [-14.55, 3.0, -9.4], 4.51, 1.2, -25.1, 38, {push: 1.05, arc: 2}),
  KF('n_slippers', 'close and low: Mom\'s slippers stepping down the stairs, one tread at a time', 'momFeet', 1.1, 0, 12, 36, {push: 1.04}),
  KD('n_door', 'from the stairs behind Kai: Mom opens the front door onto the street full of sleepwalkers', [-13.7, 1.3, -1.0], 5.5, 171.9, 10.0, 42, {push: 1.06, arc: 2}),
  KD('z_asleep', 'Kai in bed, eyes closing, for the first time', [-8.45, 4.4, -5.65], 1.15, -8, 78, 44, {push: 0.93, arc: 4}),
  KD('z_slippers', 'from the top of the stairs: Kai\'s slippers on a step, morning light from the front door', [-14.5, 2.05, -7.85], 1.0, -175, 64, 40, {push: 1.08, arc: 3}),
  // ---------------------------------------------------------------- THE MILL
  KD('f_houses', 'sleepwalkers hammering the stud frames of new houses', [8, 1.8, -293.4], 7.0, -160, 14, 38, {push: 1.04, arc: 5}),
  KD('f_street', 'a copy of our street: Kai\'s house, cream with the green door, being painted', [15, 2.4, -307.5], 7.68, 9.8, -1.9, 38, {push: 1.06, arc: -4}),
  KD('f_school', 'a copy of Maple School', [33, 3.6, -316], 9.8, 10.3, -7.1, 40, {push: 1.06, arc: 4}),
  KD('f_kitchen', 'our kitchen, rebuilt on a platform', [32, 1.1, -284.4], 6.25, -170.3, 8.8, 40, {push: 1.06, arc: 4}),
  KD('f_machine', 'low angle: the machine, glowing', [48.5, 5.2, -302], 9.84, 141.6, -22.3, 42, {push: 1.05, arc: 5}),
  KD('f_making', 'a copy of Mr Lopez steps out of the machine', [54.6, 1.9, -300], 4.65, 69.2, 2.1, 38, {push: 1.07, arc: 4}),
  KD('f_last', 'the board over the machine: NIGHTS LEFT 1 -> 0', [44, 12.4, -319.6], 14, -4, -20, 46, {push: 1.03, arc: 2}),
  KD('f_home', 'the copies walk out through the gate toward the town', [2, 2.4, -299.4], 12.57, 115.5, 4.8, 40, {push: 1.05, arc: 3}),
  KD('f_stay', 'the real ones: rows of cots, everyone asleep', [51, 0.4, -313.4], 9.85, -13.1, 38.8, 44, {push: 1.07, arc: 6}),
  KD('c_wake', 'Kai pulls at Mom: she keeps working, eyes closed', [37.9, 1.3, -302.0], 2.94, 126.5, 6.8, 40, {push: 1.06, arc: 4}),
  KD('c_stop', 'Kai hauls on the big lever: nothing stops', [42.3, 1.4, -305.1], 2.47, -135.0, 4.0, 40, {push: 1.06, arc: -4}),
  KD('c_turn', 'from behind Kai: the eye turns away from the line... to him', [48.0, 8.6, -301.8], 11.64, -129.1, -34.1, 40, {push: 1.06, arc: 3}),
  KD('c_copy', 'the beam hits Kai', [41.2, 1.25, -306.4], 3.18, 53.1, 16.7, 38, {push: 1.07, arc: -4}),
  KD('t_dreams', 'the screen: SCANNING DREAMS', [45.3, 3.3, -306.2], 8, -162, -2, 42, {push: 1.03, arc: 2}),
  KD('t_zero', 'DREAMS FOUND: 0 (flatline, red)', [45.5, 3.4, -306.2], 7.5, 180, 0, 40, {push: 1.03, arc: 0}),
  KD('t_boom', 'the machine blows: flash, sparks, the lights die', [47.5, 4.0, -301.5], 16.08, -130.6, -4.3, 42, {push: 1.03, arc: 2}),
  KD('t_wake', 'everyone wakes up, eyes open, lost', [38.8, 1.4, -302.8], 4.32, -139.9, 2.3, 40, {push: 1.05, arc: 3}),
  {name: 'f_inside', why: 'behind Kai in the gate: the camera rises over the whole hall, the town working in its sleep', keys: [
    KK(R.f_inside, [3.4, 1.25, -300.6], 3.11, -64.9, 8.8, 40, {push: 1.0}),
    KK(R.f_inside + 0.45, [30, 1, -300], 26.48, -103.7, 13.3, 46, {move: 'dolly', lead: 0.1, dur: 1.5, aimLag: 1.6, push: 1.02})]},
  {name: 'f_line', why: 'tracking along the belt: blank grey bodies riding into the machine', keys: [
    KK(R.f_line, [40, 1.3, -300], 9.01, -105.1, 2.2, 38, {push: 1.0}),
    KK(R.f_line + 0.05, [47, 2.6, -300], 9.87, -103.8, -3.5, 38, {move: 'dolly', lead: 0.0, dur: 1.2, push: 1.0})]},
  {name: 'f_copies', why: 'a slow track past the front row of copies: the baker, the twins, Mrs Kim, the mailman, Mom... eyes open', keys: [
    KK(R.f_copies, [44.4, 1.45, -292.4], 4.44, -154.4, 1.7, 36, {push: 1.0}),
    KK(R.f_copies + 0.1, [51.8, 1.5, -292.4], 4.44, -154.4, 3.4, 36, {move: 'dolly', lead: 0.0, dur: 2.7, push: 1.0})]},

];
export const TAKES: Take[] = Object.keys(R).sort((a, b) => R[a] - R[b]).map((n) => DONE.find((d) => d.name === n) ?? T(n, 'placeholder', K(R[n], [P(0, 6, 12, 9)], 'WS', 180, 6, 40, {push: 1.03})));
export const KICKS: Kick[] = [{t: R.t_boom + 0.15, a: 3, z: 0.02}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [{t: R.t_boom + 0.15, a: 0.8}];
void KF; void Q;
