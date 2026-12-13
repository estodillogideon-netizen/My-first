// 16 THE GLASS TOWN - the camera: drone flights in the approved fly-example style. Each FLIGHT is one continuous move
// (time-scaled Hermite through world keys); a new flight starts with a hard cut. TAKES only name the beats.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {kAt} from '../../engine/kits/glasstown/home';
import {SKATE} from './places';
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
export const FLIGHTS: Key[][] = [
  // a_town "In this town, the ground is made of glass." - high over Main Street, gliding in and down: the sea shows through the street
  fl('a_town', [[0, [-74, 46, -12], [8, -14, 1], 50, 0], [1, [-46, 28, -8], [22, -16, 0.5], 48, 0]]),
  // a_huge "And something huge swims under it." - low over the glass road, looking down: Old Gray's back slides in under the street
  fl('a_huge', [[0, [-36, 15, -3], [4, -12, 1], 50, 0], [1, [-29, 12.5, -2.5], [11, -13, 1], 50, 0]]),
  // a_stop "Yesterday... it stopped swimming." - the dark town, high over the school: the huge shape lies still under it
  fl('a_stop', [[0, [-92, 34, -38], [-56, -10, 8], 44, 0], [1, [-80, 24, -30], [-54, -12, 8], 42, 0]]),
  // b_see "Everything here is see-through." - along the south sidewalk, tilting down through the glass
  fl('b_see', [[0, [18, 3.4, -9.5], [32, -2, -3], 46, 0], [1, [30, 2.4, -8.6], [44, -6, -2.6], 48, 0]]),
  // b_cereal "You can watch fish swim under your cereal." - Pip at the kitchen table, tilt down past the bowl to the glass floor
  fl('b_cereal', [[0, kAt(0.75, 1.45, 1.75), kAt(-0.05, 0.95, -0.45), 44, 0], [0.35, kAt(0.8, 1.6, 1.8), kAt(0.0, 0.7, -0.35), 44, 0], [1, kAt(1.0, 2.0, 1.85), kAt(1.15, -1.5, 0.8), 50, 0]]),
  // b_skate "Kids skate to school over jellyfish the size of cars." - trucking with the skaters, low over the road
  fl('b_skate', [[0, [SKATE.x0 - 4.0, 2.4, -5.7], [SKATE.x0 - 0.6, -1.4, -1.6], 54, 0], [1, [SKATE.x0 + SKATE.v * (endOf('b_skate') - R.b_skate) - 4.0, 2.6, -5.7], [SKATE.x0 + SKATE.v * (endOf('b_skate') - R.b_skate) - 0.6, -1.6, -1.6], 54, 0]]),
];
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
