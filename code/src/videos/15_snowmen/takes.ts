// 15 THE SNOWMEN - the camera: drone flights in the approved fly-example style. Each FLIGHT is one continuous move
// (time-scaled Hermite through world keys); a new flight starts with a hard cut. TAKES only name the beats.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';
import {lotW} from '../../engine/kits/snowmen/town';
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
const endOf = (n: string) => { const i = ORDER.indexOf(n); return i + 1 < ORDER.length ? R[ORDER[i + 1]] + 0.3 : R[n] + 5.5; };
/** keys at fractions u of the shot: [u, p, l, fov, roll] */
const fl = (n: string, ks: [number, V3, V3, number, number][]): Key[] => ks.map(([u, p, l, fov, roll]) => ({t: R[n] + u * (endOf(n) - R[n]), p, l, fov, roll}));
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** a_turn: the guard of lot N,-13 (north row: faces -z, the street) */
export const TURN_G = Q.GUARDS.find((g) => g.L.row === 'mn' && g.L.x === -13)!;
const TS = TURN_G.spot, PS = Q.guardOf('leo').spot;
export const FLIGHTS: Key[][] = [
  // a_town "In this town, every house has a snowman guard." - blue hour, fly low down Holly Lane: a snowman in every yard, facing the street
  fl('a_town', [[0, [-99, 11, -1.0], [-60, 0.6, -7.2], 50, 3], [0.55, [-81, 4.2, -4.6], [-59, 0.9, -8.6], 48, 1], [1, [-72.2, 1.6, -6.0], [-58, 1.0, -9.2], 46, 0]]),
  // a_turn "And last night, every snowman in town turned around..." - night, face to face with one guard; it turns its back on us
  fl('a_turn', [[0, add(TS, [2.2, 0.85, -3.3]), add(TS, [-0.2, 1.4, 0]), 50, 0], [0.62, add(TS, [1.8, 0.85, -2.75]), add(TS, [-0.2, 1.45, 0]), 48, 0],
    [1, add(TS, [1.9, 1.5, -3.4]), add(TS, [-1.6, 1.5, 2.6]), 50, 0]]),
  // a_inside "and walked inside." - up over the road: the guards hop up the paths, every door open and warm
  fl('a_inside', [[0, [-8.0, 2.4, 4.4], [-12.0, 1.0, 11.5], 52, 0], [1, [-8.8, 2.15, 5.5], [-12.6, 1.1, 12.2], 50, 0]]),
  // a_puddle "Except mine." - low on the sidewalk: the Puddle alone in front of Leo's house, the street empty behind us
  fl('a_puddle', [[0, add(PS, [0.9, 0.62, -2.4]), add(PS, [-1.5, 0.78, 3.0]), 48, 0], [1, add(PS, [0.7, 0.56, -1.85]), add(PS, [-1.4, 0.74, 3.0]), 46, 0]]),
  // b_build "Every winter, on the first snow, each family builds one in the front yard." - day, slow glide along the south yards
  fl('b_build', [[0, [-47.2, 1.45, -5.6], [-60, 0.75, -8.6], 44, 0], [1, [-49.6, 1.75, -5.4], [-63, 0.85, -8.9], 44, 0]]),
  [{t: R.b_guard, p: [0, 8, 0], l: [0, 0, 10], fov: 50, roll: 0}, {t: R.b_guard + 200, p: [0, 8, 0], l: [0, 0, 10], fov: 50, roll: 0}],
];
void lotW;
export const DEMO_END = 1e9;
const herm = (a: number[], b: number[], ma: number[], mb: number[], u: number, h: number) => {
  const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return a.map((_, i) => h00 * a[i] + h10 * h * ma[i] + h01 * b[i] + h11 * h * mb[i]); };
const vec = (k: Key) => [...k.p, ...k.l, k.fov, k.roll];
const tan = (K: Key[], i: number) => { const a = K[Math.max(0, i - 1)], b = K[Math.min(K.length - 1, i + 1)], va = vec(a), vb = vec(b);
  return va.map((x, j) => (vb[j] - x) / Math.max(1e-3, b.t - a.t)); };
export const CAMPATH = (t: number) => {
  let fi = 0; while (fi + 1 < FLIGHTS.length && FLIGHTS[fi + 1][0].t <= t) fi++;
  const K = FLIGHTS[fi]; t = Math.min(Math.max(t, K[0].t), K[K.length - 1].t);
  let i = 0; while (i + 1 < K.length - 1 && K[i + 1].t <= t) i++;
  const A = K[i], B = K[i + 1], h = B.t - A.t, v = herm(vec(A), vec(B), tan(K, i), tan(K, i + 1), (t - A.t) / h, h);
  return {p: [v[0], v[1], v[2]] as V3, l: [v[3], v[4], v[5]] as V3, fov: v[6], roll: v[7]};
};
