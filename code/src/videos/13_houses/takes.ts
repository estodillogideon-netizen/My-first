// 13 THE WALKING HOUSES - the camera: drone flights in the approved fly-example style (notes/reference_study.md). Each FLIGHT is one
// continuous move (time-scaled Catmull-Rom through world keys: steady speed, fast swoops, banking on turns, low tracking past legs);
// a new flight starts with a hard cut. TAKES only name the beats (the engine needs one per shot); CAMPATH is the real camera.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';
type V3 = [number, number, number];
export const PROPS: Props = {};
const P = (x: number, y: number, z: number, r: number) => `pos:${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)},${r}`;
const SM: Partial<Setup> = {settle: [0, 0.01], ease: 'io', track: 16, smooth: 8, dof: 0};
export const SUBJ: Record<string, (t: number) => [V3, number]> = {};
export const TAKES: Take[] = Object.keys(R).sort((a, b) => R[a] - R[b]).map((n) => ({name: n, why: 'drone path', keys: [{...SM, ...K(R[n], [P(0, 3, 6, 6)], 'WS', 180, 6, 40, {push: 1.0})}]}));
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];

// ------------------------------------------------------------------ flights
type Key = {t: number; p: V3; l: V3; fov: number; roll: number};
const g = (x: number, z: number) => Q.groundY(x, z);
/** keys per flight; a flight runs from its first key's time until the next flight starts */
export const FLIGHTS: Key[][] = [
  // a_town "In this town, the houses walk." - high over the valley at midnight, the hill + moon ahead; dive to the legs on Main St
  [{t: 0.0, p: [78, 62, -78], l: [6, 8, 60], fov: 50, roll: 5},
   {t: 1.0, p: [54, 28, -44], l: [16, 4, 10], fov: 48, roll: 9},
   {t: 1.7, p: [34, 5.0, -26], l: [16, 5.5, 1], fov: 50, roll: 4},
   {t: R.a_eaten + 0.3, p: [28, 1.4, -22], l: [15, 5.5, 0], fov: 52, roll: 1}],
  // a_eaten "And last night, every single house in town got eaten." - high over the hilltop: the houses run up into the open mouth; CRUNCH
  [{t: R.a_eaten, p: [-26, 92, 168], l: [0, 52, 218], fov: 48, roll: -4},
   {t: 3.4, p: [-24, 98, 180], l: [0, 52, 225], fov: 46, roll: -6},
   {t: Q.EAT.t, p: [-22, 101, 188], l: [0, 53, 230], fov: 44, roll: -3},
   {t: R.a_mine + 0.3, p: [-22, 101.5, 189], l: [0, 53, 231], fov: 44, roll: -2}],
  // a_mine "Except mine." - low in front of our tiny house limping alone down the empty street
  [{t: R.a_mine, p: [-4.5, 1.3, -9.0], l: [7.5, 2.6, -0.4], fov: 42, roll: 2},
   {t: R.b_stand + 0.3, p: [-1.8, 1.6, -7.4], l: [6.8, 2.8, -0.4], fov: 40, roll: 0}],
  // b_stand "Every night at midnight, they stand up on long wooden legs and walk to a new spot." - the clock strikes twelve, then down
  // to the north row of Main St rising on its legs, then low in the street as they step out and turn
  [{t: R.b_stand, p: [-16, 14.4, 5], l: [-16, 13.8, -10.7], fov: 38, roll: 0},
   {t: 6.75, p: [-15.5, 13.6, 2.5], l: [-16, 13.6, -10.7], fov: 38, roll: -2},
   {t: 7.45, p: [-4, 2.4, -3.2], l: [-14, 5, 13], fov: 50, roll: 6},
   {t: 8.5, p: [-1.5, 1.3, -4.4], l: [-12, 6.0, 12], fov: 50, roll: 2},
   {t: R.b_rule + 0.3, p: [3, 1.2, -6.5], l: [-8, 5, 6], fov: 50, roll: -3}],
  // b_rule "There's only one rule: never be outside when the houses walk," - the man on the sidewalk, the legs stomping past him
  [{t: R.b_rule, p: [-12, 1.1, -21], l: [-1, 4.2, 0], fov: 58, roll: 3},
   {t: 11.4, p: [-7, 0.9, -20], l: [0, 4.4, 0], fov: 58, roll: 1},
   {t: R.b_lost + 0.3, p: [-1, 0.9, -19], l: [-2, 4.0, -1], fov: 56, roll: -3}],
  // b_lost "or you'll never find your home again." - he is alone: rise straight up over him, dirt patches where the houses sat
  [{t: R.b_lost, p: [-2.6, 2.0, -9.0], l: [-2, 1.4, -5.6], fov: 44, roll: 0},
   {t: 14.0, p: [-2.8, 10, -14], l: [-2, 0.5, -5], fov: 46, roll: 4},
   {t: R.c_bakery + 0.4, p: [-3, 26, -26], l: [-4, 0, 2], fov: 50, roll: 7}],
];
export const DEMO_END = R.c_bakery;
/** time-scaled Catmull-Rom (Hermite with tangents (P[i+1]-P[i-1])/(t[i+1]-t[i-1])): continuous speed through every key */
const herm = (a: number[], b: number[], ma: number[], mb: number[], u: number, h: number) => {
  const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return a.map((_, i) => h00 * a[i] + h10 * h * ma[i] + h01 * b[i] + h11 * h * mb[i]);
};
const vec = (k: Key) => [...k.p, ...k.l, k.fov, k.roll];
/** flight start: launch already moving (cuts land mid-move, like the references); end: keep the speed of the last segment */
const tan = (K: Key[], i: number) => { const a = K[Math.max(0, i - 1)], b = K[Math.min(K.length - 1, i + 1)], va = vec(a), vb = vec(b);
  return va.map((x, j) => (vb[j] - x) / Math.max(1e-3, b.t - a.t)); };
/** camera shake (CRUNCH): amplitude decays */
const shake = (t: number) => { const u = t - Q.EAT.t; if (u < 0 || u > 0.9) return [0, 0, 0]; const k = Math.exp(-u * 4.5) * 0.55; return [Math.sin(u * 71) * k, Math.sin(u * 53 + 1) * k * 0.8, Math.sin(u * 37 + 2) * k * 3]; };
export const CAMPATH = (t: number) => {
  let fi = 0; while (fi + 1 < FLIGHTS.length && FLIGHTS[fi + 1][0].t <= t) fi++;
  const K = FLIGHTS[fi]; t = Math.min(Math.max(t, K[0].t), K[K.length - 1].t);
  let i = 0; while (i + 1 < K.length - 1 && K[i + 1].t <= t) i++;
  const A = K[i], B = K[i + 1], h = B.t - A.t, v = herm(vec(A), vec(B), tan(K, i), tan(K, i + 1), (t - A.t) / h, h), s = shake(t);
  return {p: [v[0] + s[0], v[1] + s[1], v[2]] as V3, l: [v[3] + s[0] * 0.5, v[4] + s[1] * 0.5, v[5]] as V3, fov: v[6], roll: v[7] + s[2]};
};
