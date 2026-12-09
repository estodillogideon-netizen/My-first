// 11 THE 3 AM BUS v1 — one take per beat of the voice. The camera NEVER pushes in: wide + medium frames, slow lateral tracks and
// locked frames, the scares happen inside the frame. az 0 = camera on +z looking -z. The street runs along x; the bus drives -x at z +2.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {type V3} from './places';
import * as Q from './places';
import {busW, BUS} from '../../engine/kits/bustown/bus';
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
/** a take by CAMERA POSITION: subject point + where the camera stands (world). push 1.0 = it never moves closer */
const KC = (name: string, why: string, sub: V3, cam: V3, fov: number, o: Partial<Setup> = {}) => {
  const v = [cam[0] - sub[0], cam[1] - sub[1], cam[2] - sub[2]], dist = Math.hypot(v[0], v[1], v[2]);
  return KD(name, why, sub, dist / 1.194, Math.atan2(v[0], v[2]) * 180 / Math.PI, Math.asin(v[1] / dist) * 180 / Math.PI, fov, o);
};
/** a take riding WITH the bus at Eli's (it drives off at x_drive): bus-local subject point, camera at a bus-local point */
const KB = (name: string, why: string, sub: V3, cam: V3, fov: number, o: Partial<Setup> = {}) => {
  const S0 = busW([0, 0, 0], Q.BUS_RY, sub), C0 = busW([0, 0, 0], Q.BUS_RY, cam), v = [C0[0] - S0[0], C0[1] - S0[1], C0[2] - S0[2]], dist = Math.hypot(v[0], v[1], v[2]);
  const r = dist * 0.45 * Math.tan(fov * Math.PI / 360) / 1.194;
  SUBJ[name] = (t) => [busW(Q.eliBus(t), Q.BUS_RY, sub), r];
  return KF(name, why, name, 0, Math.atan2(v[0], v[2]) * 180 / Math.PI, Math.asin(v[1] / dist) * 180 / Math.PI, fov, {smooth: 0, track: 0, ...o});   // rides rigidly with the bus: no smoothing (a clamped window lags a fast bus)
};
const DONE: Take[] = [
  // ---------------------------------------------------------------- THE HOOK
  KD('h_road', 'low and wide down foggy Maple St at 3 AM: dead street lights, dark houses... a school bus comes out of the fog, no headlights', [6, 2.2, 1.0], 26, -100, 2, 38, {arc: 2}),
  KF('h_dark', 'the bus slides past a dead street light: headlights off, windscreen black, no sound (camera tracks alongside, never closer)', 'bus', 11, -150, 5, 40, {arc: 3}),
  KF('h_hands', 'tracking along the side: small pale hands pressing onto every fogged window, kids\' faces dim behind them', 'busWin', 4.2, 180, 2, 38, {arc: 0}),
  KD('h_slow', 'high and wide across the street: the bus brakes in front of a house', [-13, 1.6, 2.5], 13.7, -143, 18, 40, {arc: 2}),
  KD('h_curtain', 'locked: over the bus roof, an upstairs window lights up; a boy comes to the glass', [-11.6, 3.9, 8], 14.4, 180, 2.4, 38, {arc: 0}),
  KD('h_never', 'locked, low from the sidewalk ahead of the bus: the door folds open on a dim stairwell, the driver a still shape at the wheel', [-15.6, 1.5, 3.3], 5.5, -58.6, 1, 42, {arc: 0}),
  // ---------------------------------------------------------------- 200 KIDS
  KC('p_went', 'from the boy\'s porch: he walks down the path, through the gate, into the open bus', [-14.8, 1.1, 5.0], [-19.5, 2.5, 10.2], 44, {arc: 2}),
  KC('p_back', 'locked: the bus pulls away into the fog; the front door left open, one slipper on the path', [-15.0, 1.2, 9.0], [-8.6, 1.6, 4.6], 44, {arc: 0}),
  KC('p_stop', 'the Maple St bus stop: every board covered in MISSING posters, candles at its feet', [-46, 1.35, -5.8], [-40.0, 1.7, 1.6], 40, {arc: 3}),
  KC('p_wood', 'slow lateral along the poster wall: faces, faces, faces', [-46, 1.25, -6.1], [-45.0, 1.45, -2.7], 40, {arc: -4}),
  // ---------------------------------------------------------------- THE TOWN
  KC('w_nail', 'a father outside his house nailing planks across his kid\'s window', [28.3, 1.9, -11.6], [25.6, 2.0, -3.6], 40, {arc: 2}),
  KC('w_dogs', 'a dog asleep across a front door, the porch light on', [41.2, 0.8, 11.3], [42.6, 1.5, 6.6], 42, {arc: 2}),
  KC('w_clock', 'the red bedside clock: 2:59', [-4.2, 4.15, 16.9], [-4.0, 4.4, 15.75], 40, {arc: 0}),
  KC('w_lights', 'high and wide: the town switches off, window by window, the street lights die', [0, 2, 4], [-55, 16, -9], 46, {arc: 2}),
  KC('w_wait', 'a family at a dark window, peeking at the street, terrified', [-42.3, 1.95, -11.8], [-41.9, 2.0, -8.5], 40, {arc: 0}),
  // ---------------------------------------------------------------- ELI / MIA / NOAH
  KC('m_eli', 'Eli on the edge of his bed at 3 AM, awake, watching the window', [-4.45, 4.75, 15.0], [-3.35, 4.95, 13.15], 44, {arc: 2}),
  KC('m_since', 'a fresh poster on the bus-stop post: MIA R., 16', [-43.6, 1.55, -4.6], [-43.35, 1.65, -2.85], 40, {arc: 2}),
  KC('m_mia', 'a memory: Eli and Mia laughing on his porch steps', [-0.05, 0.95, 9.9], [1.3, 2.15, 6.4], 40, {arc: 3}),
  KC('m_noah', 'Noah walks out of his house toward the open bus, neighbours watching from their windows', [15.0, 1.0, 9.0], [11.6, 1.7, 3.9], 44, {arc: 0}),
  KC('m_back', 'a week later: Noah standing at the gate in the fog, Mia frozen in the doorway', [15.0, 1.4, 9.0], [13.6, 1.5, 1.6], 40, {arc: 0}),
  KC('m_same', 'Noah: same dinosaur pajamas, same smile', [15.1, 0.95, 6.0], [14.4, 1.1, 3.2], 40, {arc: 2}),
  KC('m_blink', 'Noah staring. He never blinks.', [15.1, 1.28, 6.0], [14.95, 1.28, 4.3], 38, {arc: 0}),
  KC('m_said', 'Mia on the porch, whispering: it isn\'t him', [0.2, 1.0, 9.9], [-1.6, 1.2, 7.3], 38, {arc: 2}),
  KC('m_gone', 'two nights later: Mia\'s front door swinging open, her poster on the fence', [15.0, 2.0, 9.0], [9.5, 1.6, 2.2], 42, {arc: 0}),
  // ---------------------------------------------------------------- TONIGHT
  KC('n_clock', 'the clock flips 2:59 -> 3:00', [-4.2, 4.15, 16.9], [-4.0, 4.4, 15.75], 40, {arc: 0}),
  KC('n_stop', 'over Eli\'s shoulder at his window: the bus rolls out of the fog and stops at his house', [-3.1, 1.9, 3.0], [-3.05, 5.95, 14.1], 44, {arc: 0}),
  KC('n_mia', 'Mia in the bus window, looking up at him', [-2.95, 2.1, 3.0], [-2.6, 2.75, 6.6], 38, {arc: 2}),
  KC('n_cry', 'Mia crying behind the fogged glass', [-2.95, 2.15, 3.0], [-2.75, 2.35, 5.4], 38, {arc: 0}),
  KC('n_words', 'her mouth: two words, over and over, hands on the glass', [-2.95, 2.15, 3.0], [-3.7, 2.25, 5.4], 38, {arc: -2}),
  KC('n_help', 'Eli at his window, trying to read her lips', [-3.3, 4.9, 12.6], [-3.0, 3.6, 7.1], 36, {arc: 0}),
  KC('n_behind', 'from the bus: Eli in his window... and a face rising out of the dark right behind him', [-3.2, 4.9, 12.9], [-2.2, 2.6, 4.5], 40, {arc: 0}),
  KC('s_turn', 'in the room: Eli turns round from the window', [-3.3, 4.8, 12.8], [-1.85, 5.2, 15.4], 42, {arc: 0}),
  KC('s_mom', 'Mom, right behind him in the dark, smiling', [-3.05, 4.95, 13.62], [-3.9, 5.1, 12.4], 40, {arc: 0}),
  KC('s_bed', 'Go back to bed, honey', [-3.2, 4.8, 13.2], [-5.3, 4.9, 13.45], 42, {arc: 2}),
  KC('s_blink', 'Mom\'s eyes, wide open. She doesn\'t blink.', [-3.05, 4.97, 13.62], [-4.3, 5.02, 12.95], 40, {arc: 0}),
  KC('s_run', 'Eli bursts out of his room onto the dark landing', [-0.4, 4.4, 16.1], [4.6, 5.2, 13.2], 46, {arc: 0}),
  KC('s_dad', 'Dad, halfway up the stairs in the dark, still, staring up at him', [0.93, 3.95, 19.1], [0.45, 5.05, 15.55], 40, {arc: 0}),
  KC('s_look', 'over Eli\'s shoulder at Lily\'s window: the street', [2.8, 3.0, 2.0], [3.9, 5.25, 14.3], 44, {arc: 0}),
  KC('s_street', 'every window on the street lit, someone standing in every one', [10, 4.0, 9], [-14, 5.5, -3], 50, {arc: 2}),
  KC('s_stare', 'one house: four windows, four people, all staring at him', [12.5, 3.6, -12.2], [12.5, 3.2, 2.6], 42, {arc: 2}),
  KC('s_nobody', 'a face in an upstairs window: nobody blinks', [15.57, 5.0, -12.55], [15.0, 3.6, -2.5], 30, {arc: 0}),
  KC('s_years', 'high and wide: the whole town in its windows, staring, the bus waiting below', [20, 3, 0], [-30, 20, -1], 48, {arc: 2}),
  KC('s_away', 'the bus waiting at his gate, surrounded by lit windows', [-2.5, 2.0, 2.5], [14, 1.4, -2.8], 44, {arc: 2}),
  KC('s_lily', 'Lily\'s room: Eli grabs her hand; she just looks at him, silent', [4.2, 4.4, 13.5], [2.4, 5.0, 14.9], 42, {arc: 0}),
  // ---------------------------------------------------------------- THE RULE BROKEN
  KC('r_rule', 'the hall: Eli pulls Lily down the stairs; the front door swings open', [0.3, 1.5, 14.0], [-0.9, 2.1, 20.8], 44, {arc: 0}),
  KC('r_door', 'outside: the front door bursts open, they run across the porch', [0.1, 1.3, 11.0], [2.2, 1.9, 6.9], 42, {arc: 0}),
  KC('r_street', 'through the gate, into the street, toward the bus', [-2.5, 1.0, 5.0], [7.5, 5.0, -5.0], 46, {arc: 2}),
  KC('r_doors', 'behind them every front door on Maple St opens at once, people pour out', [-30, 1.3, 10.5], [-19, 1.8, 2.2], 42, {arc: 2}),
  KC('r_crowd', 'hundreds pouring out, running at the bus', [10, 1.4, 0], [-13.5, 1.5, -2.0], 46, {arc: 0}),
  KC('r_silent', 'running faces: blank, no sound', [17, 1.3, -1], [10, 1.6, -3.4], 40, {arc: 0}),
  // ---------------------------------------------------------------- THE BUS
  KC('b_open', 'behind Eli and Lily: the folding door opens, light spills out', [-6.2, 1.6, 3.4], [-3.6, 2.1, 7.0], 42, {arc: 0}),
  KB('b_inside', 'from the step: the aisle goes on and on, packed with kids, all looking at him', [-20, 1.8, 0], [4.3, 2.55, 0.05], 46, {arc: 0}),
  KB('b_aisle', 'down the impossible aisle: two hundred missing kids, alive', [-30, 1.8, 0], [3.3, 2.75, 0.0], 34, {arc: 1}),
  KB('b_mia', 'Mia steps out of the crowd and grabs his hand', [3.35, 2.1, -0.5], [0.7, 2.3, -0.3], 44, {arc: 0}),
  KB('b_saved', 'Mia: the bus never took us. It saved us.', [2.2, 2.2, 0.0], [4.35, 2.3, -0.2], 40, {arc: 0}),
  KB('b_rule', 'Eli hears it: they made the rule.', [3.35, 2.2, -0.5], [1.2, 2.3, -0.45], 40, {arc: 0}),
  KB('d_turn', 'the driver turns round in his seat', [3.82, 2.3, 0.6], [2.0, 2.45, 0.35], 42, {arc: 0}),
  KB('d_dad', 'Dad. The real one: older, a beard, tired eyes', [3.82, 2.3, 0.6], [2.6, 2.35, 0.05], 40, {arc: 0}),
  KB('d_left', 'Eli\'s face', [3.35, 2.25, -0.5], [4.2, 2.25, 0.25], 42, {arc: 0}),
  // ---------------------------------------------------------------- OUT OF TOWN
  KC('x_drive', 'the bus pulls away down Maple St, the town pouring into the street behind it', [-6, 1.6, 2], [6, 2.6, -8.6], 44, {arc: 2}),
  KC('x_crowd', 'high behind: the bus into the fog, hundreds running after it', [-10, 1.5, 0], [30, 9, -3], 46, {arc: 0}),
  KB('x_hold', 'on the bus: Lily holding on to Eli\'s arm', [2.3, 2.0, -0.67], [3.6, 2.45, 0.35], 48, {arc: 0}),
  KB('x_look', 'Lily looks up at him', [2.3, 2.15, -0.55], [3.7, 2.35, 0.3], 42, {arc: 0}),
  KB('x_noblink', 'her eyes: wide open. She doesn\'t blink.', [2.3, 2.12, -0.42], [3.35, 2.2, 0.15], 40, {arc: 0}),
  KB('x_back', 'through the back window: the street, the crowd running after us', [-20, 1.8, 0], [-2.2, 2.35, 0.05], 40, {arc: 0}),
  KC('x_porch', 'the house: in the downstairs window, the REAL Lily screaming, banging on the glass', [3.4, 1.7, 12.4], [3.9, 1.75, 8.6], 40, {arc: 0}),
  KC('x_pulled', 'Mom\'s arms close round her and drag her back from the window into the dark; the front door shuts', [3.4, 1.8, 12.8], [4.6, 1.8, 8.4], 42, {arc: 0}),
  KC('z_fog', 'locked: the bus\'s red tail lights sink into the fog; the town stands in the street, watching', [-115, 1.4, 1.5], [-45, 4.5, -1.0], 38, {arc: 0}),
  KB('z_check', 'riding behind the bus: Lily at the back window, hands on the glass, staring at you. She doesn\'t blink.', [BUS.rear, 2.05, 0], [BUS.rear - 3.2, 2.1, 0.1], 40, {arc: 0}),
];
// no depth-of-field blur anywhere in this film: every frame sharp
for (const tk of DONE) for (const k of tk.keys) k.dof = 0;
export const TAKES: Take[] = Object.keys(R).sort((a, b) => R[a] - R[b]).map((n) => DONE.find((d) => d.name === n) ?? T(n, 'placeholder', K(R[n], [P(0, 3, 6, 6)], 'WS', 180, 6, 40, {push: 1.0})));
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
