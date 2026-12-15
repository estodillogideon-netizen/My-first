// 17 PAPER TOWN - the camera: drone flights in the approved fly-example style. Each FLIGHT is one continuous move (time-scaled Hermite
// through world keys, eased); a new flight starts with a hard cut on the exact cut frame. No camera shake (the user).
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_START, OLD_TOTAL as TOTAL} from './timeline';
const R: Record<string, number> = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30]));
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
/** the end of a shot's flight (the next shot's start + 0.3 s overlap; the last runs to the end) */
const endOf = (n: string) => { const i = ORDER.indexOf(n); return i + 1 < ORDER.length ? R[ORDER[i + 1]] + 0.3 : TOTAL / 30; };
/** keys at fractions u of the shot: [u, p, l, fov, roll] */
const fl = (n: string, ks: [number, V3, V3, number, number][]): Key[] => ks.map(([u, p, l, fov, roll]) => ({t: R[n] + u * (endOf(n) - R[n]), p, l, fov, roll}));
export const FLIGHTS: Key[][] = [
  // a_town "In this town, everything is made of paper," - high over the beach at sunset, gliding in over the rooftops toward the clock tower
  fl('a_town', [[0, [70, 95, -260], [-10, 0, -10], 44, 0], [1, [48, 62, -205], [-25, 0, 10], 44, 0]]),
  // a_rain "and tonight, for the first time in a hundred years, it's going to rain." - low down Main Street at the glowing windows, then tilting up
  // over the roofs to the black clouds rolling over the hills
  fl('a_rain', [[0, [34, 2.4, -1.6], [-6, 3.2, 3.5], 48, 0], [0.45, [28, 3.6, -1.2], [-12, 8.2, 12.5], 50, 0], [1, [22, 6.5, -0.6], [-110, 115, 120], 54, 0]]),
  // b_houses "The houses are folded," - a slow truck along the north row at eye height: the card edges, the layered windows, the shutters
  fl('b_houses', [[0, [4.0, 4.2, -5.0], [-12.0, 3.4, 8.4], 40, 0], [1, [-1.5, 4.0, -4.8], [-17.5, 3.4, 8.4], 40, 0]]),
  // b_trees "the trees are folded," - low across the road to the pleated paper trees on the south side
  fl('b_trees', [[0, [-23.6, 2.3, 3.2], [-29.6, 2.4, -9.4], 40, 0], [1, [-26.4, 2.2, 3.0], [-31.4, 2.4, -9.4], 40, 0]]),
  // b_people "and even the people are folded," - tracking alongside three townsfolk on the north sidewalk (they walk -x)
  fl('b_people', [[0, [-2.5, 2.2, 1.2], [4.0, 1.1, 5.6], 46, 0], [1, [-3.8, 2.15, 1.3], [2.7, 1.1, 5.6], 46, 0]]),
  // b_elbow "with neat little creases at their elbows." - close on the woman's arm with the paper bag: the fold at the elbow
  fl('b_elbow', [[0, [1.1, 1.75, 1.3], [1.92, 1.45, 5.45], 30, 0], [1, [-0.45, 1.72, 1.35], [0.36, 1.45, 5.45], 30, 0]]),
];
const herm = (a: number[], b: number[], ma: number[], mb: number[], u: number, h: number) => {
  const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return a.map((_, i) => h00 * a[i] + h10 * h * ma[i] + h01 * b[i] + h11 * h * mb[i]); };
const vec = (k: Key) => [...k.p, ...k.l, k.fov, k.roll];
/** tangents: Catmull-Rom (one-sided at the ends: the drone is already moving when the shot cuts in) */
const tan = (K: Key[], i: number) => { const a = K[Math.max(0, i - 1)], b = K[Math.min(K.length - 1, i + 1)], va = vec(a), vb = vec(b);
  return va.map((x, j) => (vb[j] - x) / Math.max(1e-3, b.t - a.t)); };
/** miniature lens: a shallow focus on the look point (cInf px at 1080 x LOOK_DOF scale) so the paper town reads as a real paper model */
const PT_DOF = 0;   // no lens blur: the user wants every house, road and object sharp
export const CAMPATH = (t: number) => {
  let fi = 0; while (fi + 1 < FLIGHTS.length && FLIGHTS[fi + 1][0].t <= t) fi++;
  const K = FLIGHTS[fi]; t = Math.min(Math.max(t, K[0].t), K[K.length - 1].t);
  let i = 0; while (i + 1 < K.length - 1 && K[i + 1].t <= t) i++;
  const A = K[i], B = K[i + 1], h = B.t - A.t, v = herm(vec(A), vec(B), tan(K, i), tan(K, i + 1), (t - A.t) / h, h);
  return {p: [v[0], v[1], v[2]] as V3, l: [v[3], v[4], v[5]] as V3, fov: v[6], roll: v[7], dof: PT_DOF};
};
