// 14 THE SNOW GLOBE - the camera: drone flights in the approved fly-example style. Each FLIGHT is one continuous move
// (time-scaled Catmull-Rom through world keys); a new flight starts with a hard cut. TAKES only name the beats.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';
import {POND} from '../../engine/kits/snowglobe/globe';
import {fingerLocal} from '../../engine/kits/snowglobe/story';
type V3 = [number, number, number];
export const PROPS: Props = {};
const P = (x: number, y: number, z: number, r: number) => `pos:${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)},${r}`;
const SM: Partial<Setup> = {settle: [0, 0.01], ease: 'io', track: 16, smooth: 8, dof: 0};
export const TAKES: Take[] = Object.keys(R).sort((a, b) => R[a] - R[b]).map((n) => ({name: n, why: 'drone path', keys: [{...SM, ...K(R[n], [P(0, 3, 6, 6)], 'WS', 180, 6, 40, {push: 1.0})}]}));
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];

type Key = {t: number; p: V3; l: V3; fov: number; roll: number};
const ORDER = Object.keys(R).sort((a, b) => R[a] - R[b]);
/** the end of a shot's flight (the next shot's start + 0.3 s overlap) */
const endOf = (n: string) => { const i = ORDER.indexOf(n); return i + 1 < ORDER.length ? R[ORDER[i + 1]] + 0.3 : R[n] + 4.5; };
/** keys at fractions u of the shot: [u, p, l, fov, roll] */
const fl = (n: string, ks: [number, V3, V3, number, number][]): Key[] => ks.map(([u, p, l, fov, roll]) => ({t: R[n] + u * (endOf(n) - R[n]), p, l, fov, roll}));
/** keys relative to Sam (the first rider) on the giant finger: p, l are offsets from him (world axes) */
const onFinger = (n: string, ks: ([number, V3, V3, number] | [number, V3, V3, number, number])[]): Key[] => ks.map(([u, p, l, fov]) => { const t = R[n] + u * (endOf(n) - R[n]), s = Q.riderAt(0, t);
  return {t, p: [s[0] + p[0], s[1] + p[1], s[2] + p[2]] as V3, l: [s[0] + l[0], s[1] + l[1], s[2] + l[2]] as V3, fov, roll: 0}; });
/** i_last: Lily's eyes on the rising finger, looking down at Max under the bakery door */
const lilyPov = (): Key[] => [0, 0.35, 0.7, 1].map((u) => { const t = R.i_last + u * (endOf('i_last') - R.i_last), e = Q.handNow(t).w(fingerLocal(1.05, 14.5, 0));
  return {t, p: [e[0], e[1], e[2]] as V3, l: [19.4 + 0.3 * u, 0.9, -9.6] as V3, fov: 17 - 2 * u, roll: 0}; });
const PX = POND.x, PZ = POND.z;
export const FLIGHTS: Key[][] = [
  // a_globe "In this town, it snows every single day." - fly in low down Main St at rooftop height, Christmas lights both sides, to the big tree
  [{t: 0.0, p: [-72, 34, 40], l: [-18, 3, 2], fov: 52, roll: 6},
   {t: 1.2, p: [-50, 14, 8], l: [0, 7, 0], fov: 50, roll: 3},
   {t: R.a_inside + 0.3, p: [-25, 7.2, 0.6], l: [0, 9, -1], fov: 52, roll: -1}],
  // a_inside "Because our whole town is inside a snow globe." - outside: right at the glass, pull all the way back: the globe on a kid's desk
  [{t: R.a_inside, p: [6, 34, 126], l: [0, 16, 0], fov: 46, roll: -2},
   {t: 3.5, p: [18, 26, 290], l: [0, 4, 0], fov: 42, roll: -1},
   {t: R.a_shook + 0.3, p: [40, 22, 620], l: [0, -8, 0], fov: 40, roll: 0}],
  // a_shook "And this morning, someone shook it..." - the giant hands come in from both sides and shake
  [{t: R.a_shook, p: [-46, 8, 700], l: [0, -4, 0], fov: 40, roll: 1},
   {t: R.a_max + 0.3, p: [-30, 14, 640], l: [0, 6, 0], fov: 40, roll: -1}],
  // a_max "while my little brother was still outside." - low on the ice, tracking backward in front of Max as he chases his red hat
  [R.a_max, 7.1, 7.75, R.b_rumble + 0.3].map((t, i) => { const m = Q.maxAt(t), h = Q.MAX_DIR, s = Math.sin(h), c = Math.cos(h), side = 2.6 - 0.5 * i, fw = 3.6 + 0.3 * i;
    return {t, p: [m.x + s * fw + c * side, 1.05 - 0.08 * i, m.z + c * fw - s * side] as V3, l: [m.x + s * 1.2, 0.75, m.z + c * 1.2] as V3, fov: 50, roll: [0, -3, -5, -6][i]}; }),
  // b_rumble "Once a year, the glass sky starts to rumble." - in the square under the tree, crane up to the glass sky
  [{t: R.b_rumble, p: [-12, 1.7, 11], l: [-2, 7, 0], fov: 54, roll: 0},
   {t: 9.8, p: [-10.2, 2.1, 9.4], l: [0, 11, -8], fov: 56, roll: 1},
   {t: R.b_rule + 0.3, p: [-8.8, 2.4, 8.4], l: [6, 20, -34], fov: 58, roll: 2}],
  // ---------------------------------------------------------------- b: the rule
  // b_rule "...only one rule: get inside." - low in Main St (west): everybody runs for their front doors
  fl('b_rule', [[0, [-21, 2.4, 6.2], [-38, 1.2, -9.5], 50, 1], [0.55, [-23.5, 2.2, 5.8], [-40, 1.2, -9.5], 50, 0], [1, [-26, 2.0, 5.5], [-42, 1.2, -9.5], 50, -1]]),
  // b_picked "...gets picked up." - a man alone in Church St; the snow falls up round him and he floats up
  fl('b_picked', [[0, [4.6, 0.75, 36.4], [0.8, 1.7, 44], 46, 0], [0.55, [4.3, 0.65, 36.9], [0.8, 2.6, 44], 46, -1], [1, [4.0, 0.55, 37.5], [0.8, 5.2, 44], 46, -2]]),
  // b_nobody "And nobody has ever come back down." - the town board: MISSING posters; push in on Sam's
  fl('b_nobody', [[0, [2.9, 1.9, 2.4], [8.6, 2.4, 0.3], 48, 0], [0.6, [5.4, 2.3, 0.3], [8.6, 2.6, -0.9], 46, 0], [1, [6.9, 2.6, -1.1], [8.6, 2.67, -1.44], 44, 0]]),
  // ---------------------------------------------------------------- c: everybody's Shake rule
  // c_shake - rooftop drone down Main St (east) to the bakery
  fl('c_shake', [[0, [3.5, 7.5, 7.5], [25, 2.0, -6], 52, -4], [0.6, [9.5, 4.6, 3.2], [26, 2.4, -8.5], 50, -2], [1, [13.2, 3.2, 1.0], [27, 2.6, -10], 48, 0]]),
  // c_baker - the baker ties his bakery down (front-left stake)
  fl('c_baker', [[0, [20.6, 1.2, -6.5], [17.9, 0.95, -9.2], 44, 0], [1, [20.1, 1.05, -7.0], [17.9, 1.0, -9.3], 42, 1]]),
  // c_gnomes - Mrs. Pike glues her gnomes: low along the rows
  fl('c_gnomes', [[0, [-7.25, 0.5, 23.2], [-8.3, 0.45, 27.5], 46, 0], [1, [-7.25, 0.75, 26.0], [-8.2, 0.8, 29.4], 46, 0]]),
  // c_mayor - the mayor asleep under his desk (the office set)
  fl('c_mayor', [[0, [-0.3, 0.44, 1.15], [-0.6, 0.3, -1.2], 50, 0], [1, [-0.55, 0.38, 0.05], [-0.72, 0.3, -1.2], 50, 0]]),
  // c_kids - the schoolyard huddle (orbit)
  fl('c_kids', [[0, [4.4, 1.35, -33.8], [7.6, 1.0, -36.5], 44, 0], [0.5, [3.5, 1.3, -37.1], [7.6, 1.05, -36.5], 44, 0], [1, [4.8, 1.2, -39.6], [7.6, 1.5, -36.5], 44, 0]]),
  // c_looks "the sky looks back." - straight up at the glass: the giant's face in the haze
  fl('c_looks', [[0, [6.0, 1.0, -35.6], [2.5, 60, -120], 46, 0], [1, [5.8, 1.1, -37.0], [0, 300, -330], 40, 0]]),
  // ---------------------------------------------------------------- d: Lily and Sam
  fl('d_lily', [[0, [-41.2, 1.35, -4.1], [-41.6, 1.15, -8.3], 42, 0], [1, [-41.4, 1.3, -5.5], [-41.6, 1.18, -8.3], 42, 0]]),
  fl('d_sam', [[0, [-2.0, 0.7, 2.6], [-6.5, 3.0, -3.0], 48, 0], [1, [-2.6, 0.55, 1.8], [-6.2, 4.6, -3.2], 48, -1]]),
  fl('d_snowman', [[0, [-9.6, 1.0, 4.2], [-8.6, 2.2, -2.8], 50, 0], [0.5, [-9.3, 3.0, 4.4], [-8.6, 3.2, -2.9], 50, 0], [1, [-8.9, 5.4, 4.6], [-8.4, 4.4, -3.0], 50, 0]]),
  // night: the porch
  fl('d_sign', [[0, [-42.9, 1.45, -7.1], [-40.0, 1.35, -8.9], 44, 0], [1, [-42.5, 1.4, -7.5], [-40.0, 1.38, -8.9], 44, 0]]),
  fl('d_wave', [[0, [-42.1, 1.35, -9.85], [-39.9, 1.5, -8.95], 42, 0], [1, [-41.9, 1.38, -9.8], [-39.9, 1.55, -8.95], 40, 0]]),
  fl('d_okay', [[0, [-39.75, 1.3, -8.1], [-41.2, 1.2, -8.75], 40, 0], [1, [-39.9, 1.28, -8.2], [-41.2, 1.2, -8.75], 38, 0]]),
  // ---------------------------------------------------------------- e: waving every night
  fl('e_night', [[0, [-42.3, 0.9, -10.0], [-40.5, 6, 6], 50, 0], [1, [-42.0, 0.8, -9.6], [-40.2, 9, 10], 50, 0]]),
  fl('e_mom', [[0, [-38.0, 1.3, -6.0], [-40.3, 1.5, -9.6], 44, 0], [1, [-38.3, 1.3, -6.4], [-40.3, 1.55, -9.7], 44, 0]]),
  fl('e_kids', [[0, [3.5, 1.3, -30.0], [8.0, 1.0, -37.0], 46, 0], [1, [3.7, 1.25, -30.4], [8.0, 1.05, -37.0], 46, 0]]),
  fl('e_nobody', [[0, [-41.0, 2.5, -2.5], [-41.6, 1.0, -8.3], 46, 0], [1, [-30, 26, 20], [-41.6, 0.5, -8.3], 50, 0]]),
  // ---------------------------------------------------------------- f: this morning's Shake
  fl('f_early', [[0, [-56, 7.5, 2.5], [-20, 2.0, 0], 52, 0], [0.55, [-41, 5.0, 1.8], [-10, 4.0, -1], 52, 0], [1, [-28, 3.6, 1.0], [0, 9, -2], 52, 0]]),
  fl('f_bakery', [[0, [8.0, 2.3, 2.5], [25, 2.5, -12], 52, 0], [1, [8.6, 2.2, 1.8], [20, 2.6, -12], 52, 0]]),
  fl('f_gnomes', [[0, [-2.0, 1.0, 22.5], [-8.5, 1.5, 27.5], 52, 0], [1, [-2.5, 1.1, 23.5], [-9.0, 4.2, 28.5], 52, 0]]),
  fl('f_doors', [[0, [8.0, 2.1, -27.5], [-12, 1.3, -42], 50, 0], [1, [7.2, 2.0, -25.5], [-12, 1.3, -40], 50, 0]]),
  // f_max: low on the ice, side-tracking Max as he chases his hat
  [R.f_max, R.f_max + 1.4, R.f_max + 2.8, R.f_ran + 0.3].map((t, i) => { const m = Q.max2At(t), d = Q.MAX2.dir, s = Math.sin(d), c = Math.cos(d), side = 6.2 - 0.4 * i;
    return {t, p: [m.x + c * side + s * 0.2, 1.2, m.z - s * side + c * 0.2] as V3, l: [m.x + s * 1.0, 0.6, m.z + c * 1.0] as V3, fov: 50, roll: 0}; }),
  // f_ran: ahead of Lily, tracking back, as she runs for the pond
  [R.f_ran, R.f_ran + 1.0, R.f_side + 0.3].map((t) => { const a = Q.lilyRun(t), d = [Q.RUN1[0] - Q.RUN0[0], Q.RUN1[2] - Q.RUN0[2]], n = Math.hypot(d[0], d[1]), dx = d[0] / n, dz = d[1] / n;
    return {t, p: [a[0] + dx * 3.4 + dz * 0.9, 1.05, a[2] + dz * 3.4 - dx * 0.9] as V3, l: [a[0] - dx * 0.5, 0.95, a[2] - dz * 0.5] as V3, fov: 50, roll: 0}; }),
  fl('f_side', [[0, [-36, 22, 36], [6, 0, -2], 50, 0], [1, [-32, 20, 32], [6, 1, -2], 50, 0]]),
  fl('f_up', [[0, [Q.LILYP.x + 1.45, 0.8, Q.LILYP.z + 0.95], [Q.LILYP.x, 0.9, Q.LILYP.z], 44, 0], [0.7, [Q.LILYP.x + 1.4, 0.75, Q.LILYP.z + 0.85], [Q.LILYP.x, 0.95, Q.LILYP.z], 42, 0],
    [1, [Q.LILYP.x + 1.35, 0.72, Q.LILYP.z + 0.8], [Q.LILYP.x - 0.6, 3.0, Q.LILYP.z - 1.2], 42, 0]]),
  // ---------------------------------------------------------------- g: the face and the finger
  fl('g_face', [[0, [Q.LILYP.x + 0.35, 1.0, Q.LILYP.z + 1.8], [-4, 70, -110], 54, 0], [0.4, [Q.LILYP.x + 0.3, 1.05, Q.LILYP.z + 2.0], [0, 290, -330], 54, 0], [1, [Q.LILYP.x + 0.2, 1.1, Q.LILYP.z + 2.4], [0, 300, -330], 48, 0]]),
  fl('g_kid', [[0, [-95, 75, 350], [0, 60, -120], 44, 0], [0.5, [-70, 62, 450], [0, 66, -140], 42, 0], [1, [-40, 50, 560], [0, 70, -160], 40, 0]]),
  fl('g_smile', [[0, [8, 70, -20], [0, 300, -330], 54, 0], [1, [6, 76, -30], [0, 300, -330], 48, 0]]),
  fl('g_finger', [[0, [40, 2.5, 26], [64, 40, 46], 54, 0], [0.5, [40.3, 2.6, 26.3], [62, 30, 46], 54, 0], [1, [40.6, 2.7, 26.6], [58, 20, 46], 54, 0]]),
  fl('g_toward', [[0, [33, 1.5, 49.2], [52, 6.2, 46], 55, 0], [1, [34, 1.5, 49.0], [52, 6.6, 46], 53, 0]]),
  // g_tip / g_sam / h_gone / h_play: up on the finger with the tiny people (keys from the finger itself)
  onFinger('g_tip', [[0, [-7.5, 3.6, -4.2], [2.5, 0.8, 0], 44], [0.5, [-8.0, 3.2, -2.0], [2.5, 0.8, 0], 44], [1, [-8.2, 2.9, 0.6], [2.5, 0.8, 0], 44]]),
  onFinger('g_sam', [[0, [-3.3, 1.3, -0.9], [0, 1.3, 0], 42], [1, [-2.8, 1.32, -0.7], [0, 1.35, 0], 40]]),
  fl('g_name', [[0, [Q.LILYP.x + 1.5, 1.6, Q.LILYP.z + 1.1], [Q.LILYP.x, 1.15, Q.LILYP.z], 40, 0], [1, [Q.LILYP.x + 1.4, 1.58, Q.LILYP.z + 1.0], [Q.LILYP.x, 1.17, Q.LILYP.z], 38, 0]]),
  // ---------------------------------------------------------------- h: the truth
  onFinger('h_gone', [[0, [-4.8, 2.3, 4.2], [2.5, 0.9, 0], 46], [1, [-4.2, 2.1, 4.6], [2.5, 0.9, 0], 46]]),
  onFinger('h_play', [[0, [-7.5, 4.8, -5.5], [3, 0.8, 0], 48], [1, [-7.0, 4.2, -6.2], [3, 0.8, 0], 48]]),
  fl('h_adults', [[0, [-2.2, 1.0, 3.0], [-2.1, 0.45, 0.5], 50, 0], [0.5, [-0.3, 0.9, 2.6], [-0.4, 0.35, -1.0], 50, 0], [1, [1.9, 0.9, 2.9], [2.3, 0.45, 0.5], 50, 0]]),
  // ---------------------------------------------------------------- i: Lily takes Max's place
  [R.i_run, R.i_run + 1.5, R.i_run + 3.0, R.i_wave + 0.3].map((t, i) => { const a = Q.lilySq(t), dx = Q.SQL[0] - Q.SQ0[0], dz = Q.SQL[2] - Q.SQ0[2], n = Math.hypot(dx, dz), ux = dx / n, uz = dz / n, f = 3.6 - 0.3 * i;
    return {t, p: [a[0] + ux * f - uz * 0.9, 1.05, a[2] + uz * f + ux * 0.9] as V3, l: [a[0], 0.95, a[2]] as V3, fov: 50, roll: 0}; }),
  fl('i_wave', [[0, [Q.SQL[0] - 2.1, 1.0, Q.SQL[2] - 1.7], [40, 17, 37], 50, 0], [1, [Q.SQL[0] - 1.9, 0.95, Q.SQL[2] - 1.5], [38, 16, 36], 48, 0]]),
  fl('i_stop', [[0, [-12, 4.5, 12], [30, 16, 34], 52, 0], [0.55, [-12.3, 4.7, 11.6], [24, 20, 26], 52, 0], [1, [-12.6, 4.9, 11.2], [12, 16, 15], 52, 0]]),
  lilyPov(),
  fl('i_up', [[0, [-1, 1.5, -13], [21, 34, 21], 50, 0], [0.5, [-1.4, 1.45, -13.4], [26, 50, 25], 50, 0], [1, [-1.8, 1.4, -13.8], [33, 76, 30], 50, 0]]),
  // ---------------------------------------------------------------- j: the ending
  fl('j_say', [[0, [3.0, 1.8, 2.6], [8.6, 2.4, 0.2], 48, 0], [0.6, [5.6, 2.3, 0.4], [8.6, 2.6, -0.5], 46, 0], [1, [7.0, 2.6, -0.5], [8.6, 2.67, -0.73], 44, 0]]),
  fl('j_max', [[0, [26, 20, 34], [0.6, 2, 8.6], 48, 0], [0.4, [13, 7, 22], [0.6, 1.5, 8.6], 48, 0], [0.72, [4.2, 1.6, 13.4], [0.6, 1.4, 8.6], 48, 0], [1, [1.5, 0.6, 11.0], [-0.6, 10, -14], 52, 0]]),
  (() => { const L = Q.jLily(); return fl('j_back', [[0, [L[0] + 6.5, L[1] + 2.2, L[2] + 6.0], [L[0] - 0.8, L[1] + 0.9, L[2] - 0.6], 46, 0], [0.18, [L[0] + 8.5, L[1] + 3.0, L[2] + 8.5], [L[0] - 1, L[1] + 0.5, L[2] - 1], 46, 0],
    [0.32, [L[0] + 18, L[1] + 8, L[2] + 24], [L[0] - 0.5, L[1], L[2] - 2], 46, 0], [0.46, [L[0] + 32, L[1] + 20, L[2] + 75], [-17, 125, -18], 45, 0],
    [0.62, [40, 170, 170], [-15, 120, -30], 44, 0], [1, [170, 150, 640], [0, 80, -150], 42, 0]]); })(),
];
export const DEMO_END = 1e9;
const herm = (a: number[], b: number[], ma: number[], mb: number[], u: number, h: number) => {
  const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return a.map((_, i) => h00 * a[i] + h10 * h * ma[i] + h01 * b[i] + h11 * h * mb[i]); };
const vec = (k: Key) => [...k.p, ...k.l, k.fov, k.roll];
const tan = (K: Key[], i: number) => { const a = K[Math.max(0, i - 1)], b = K[Math.min(K.length - 1, i + 1)], va = vec(a), vb = vec(b);
  return va.map((x, j) => (vb[j] - x) / Math.max(1e-3, b.t - a.t)); };
/** camera shake: the Shake (inside: a_max), the rumble (b_rumble), the grab (outside) */
const shake = (t: number): V3 => {
  if (t >= R.a_max && t < R.b_rumble) { const k = 0.06; return [Math.sin(t * 37) * k, Math.sin(t * 29 + 1) * k, Math.sin(t * 17 + 2) * 1.2]; }
  if (t >= Q.SHAKE2 - 0.2 && t < R.g_kid) { const k = (0.012 + 0.05 * Q.sm((t - Q.SHAKE2 - 0.4) / 0.8)) * (1 - 0.7 * Q.sm((t - R.g_face) / 1.5)); return [Math.sin(t * 41) * k, Math.sin(t * 33 + 1) * k, Math.sin(t * 19 + 2) * k * 14]; }
  if (t >= R.b_rule && t < R.b_picked) { const k = 0.03 * (1 - Q.sm((t - R.b_rule) / 3.0)); return [Math.sin(t * 61) * k, Math.sin(t * 47) * k, Math.sin(t * 23) * k * 6]; }
  if (t >= Q.RUMBLE0 && t < R.b_rule) { const k = 0.012 + 0.03 * Q.sm((t - Q.RUMBLE0) / 1.2); return [Math.sin(t * 61) * k, Math.sin(t * 47) * k, Math.sin(t * 23) * k * 6]; }
  const u = t - Q.GRAB; if (u > 0 && u < 0.5) { const k = Math.exp(-u * 8) * 4; return [Math.sin(u * 60) * k, Math.sin(u * 47) * k, Math.sin(u * 31) * 0.3]; }
  return [0, 0, 0]; };
export const CAMPATH = (t: number) => {
  const t0 = t; let fi = 0; while (fi + 1 < FLIGHTS.length && FLIGHTS[fi + 1][0].t <= t) fi++;
  const K = FLIGHTS[fi]; t = Math.min(Math.max(t, K[0].t), K[K.length - 1].t);
  let i = 0; while (i + 1 < K.length - 1 && K[i + 1].t <= t) i++;
  const A = K[i], B = K[i + 1], h = B.t - A.t, v = herm(vec(A), vec(B), tan(K, i), tan(K, i + 1), (t - A.t) / h, h), s = shake(t0);
  return {p: [v[0] + s[0], v[1] + s[1], v[2]] as V3, l: [v[3] + s[0] * 0.5, v[4] + s[1] * 0.5, v[5]] as V3, fov: v[6], roll: v[7] + s[2]};
};
