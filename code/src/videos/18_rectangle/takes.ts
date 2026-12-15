// 18 THE RECTANGLE - the camera: drone flights in the approved fly-example style. Each FLIGHT is one continuous move (time-scaled Hermite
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
  // a_town "In this town, sometimes a glowing rectangle appears in the sky." - a slow drone glide south over the rooftops of Main Street at night;
  // as the rectangle switches on it tilts up: the town below, the screen above
  fl('a_town', [[0, [-122, 50, 72], [-12, 0, -10], 52, 0], [0.42, [-104, 47, 60], [-10, 34, -70], 56, 0], [1, [-84, 45, 48], [-6, 120, -330], 62, 0]]),
  // a_vanish "And every time it shows up... someone disappears. It comes whenever it wants." - low across the street at the man with the
  // grocery bag (south sidewalk); a slow push while he stops and looks up; after he is gone the drone cranes up to the rectangle
  fl('a_vanish', [[0, [-5.4, 1.45, 0.5], [-9.9, 1.3, -5.4], 46, 0], [0.42, [-6.1, 1.5, 0.2], [-9.2, 1.55, -5.4], 44, 0],
    [0.62, [-6.4, 1.9, 0.6], [-9.0, 2.6, -5.6], 46, 0], [1, [-6.9, 3.3, 3.2], [-8, 44, -60], 60, 0]]),
  // a_breakfast "Breakfast." - morning, Cape Cod S-85: Dad on the front step with his coffee; a gentle push from the front yard
  fl('a_breakfast', [[0, [-82.6, 1.75, -6.0], [-84.8, 1.75, -12.4], 44, 0], [1, [-83.2, 1.75, -7.0], [-84.9, 1.8, -12.4], 42, 0]]),
  // a_midnight "Midnight." - the Queen Anne S-100: a woman in her robe takes the trash to the curb; from the street, the rectangle above the roof
  fl('a_midnight', [[0, [-95.2, 1.45, -0.6], [-97.8, 3.0, -9], 52, 0], [1, [-95.9, 1.5, -1.3], [-98.0, 3.1, -9], 50, 0]]),
  // a_wedding "Once, during a wedding." - behind the guests in the park, the couple in the gazebo, the rectangle in the afternoon sky
  fl('a_wedding', [[0, [57.4, 3.25, -9.2], [60, 2.5, -22], 46, 0], [1, [58.4, 3.05, -10.9], [60, 2.6, -22], 44, 0]]),
  // DEBUG views of the town (replaced when these shots are staged)
  fl('b_ready', [[0, [-100, 2.5, -1], [-85, 4, 14], 55, 0], [1, [-100, 2.5, -1], [-85, 4, 14], 55, 0]]),
  fl('b_umbrella', [[0, [-128, 2.5, 1], [-100, 4, -14], 55, 0], [1, [-128, 2.5, 1], [-100, 4, -14], 55, 0]]),
  fl('b_weather', [[0, [-30, 3, 0], [0, 4, 8], 55, 0], [1, [-30, 3, 0], [0, 4, 8], 55, 0]]),
  fl('b_drill', [[0, [10, 30, 40], [45, 0, 0], 55, 0], [1, [10, 30, 40], [45, 0, 0], 55, 0]]),
  fl('b_hall', [[0, [-150, 60, 90], [0, 0, 0], 55, 0], [1, [-150, 60, 90], [0, 0, 0], 55, 0]]),
  fl('b_hoa', [[0, [0, 15, 60], [18, 25, 92], 55, 0], [1, [0, 15, 60], [18, 25, 92], 55, 0]]),
];
const herm = (a: number[], b: number[], ma: number[], mb: number[], u: number, h: number) => {
  const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return a.map((_, i) => h00 * a[i] + h10 * h * ma[i] + h01 * b[i] + h11 * h * mb[i]); };
const vec = (k: Key) => [...k.p, ...k.l, k.fov, k.roll];
/** tangents: Catmull-Rom (one-sided at the ends: the drone is already moving when the shot cuts in) */
const tan = (K: Key[], i: number) => { const a = K[Math.max(0, i - 1)], b = K[Math.min(K.length - 1, i + 1)], va = vec(a), vb = vec(b);
  return va.map((x, j) => (vb[j] - x) / Math.max(1e-3, b.t - a.t)); };
const PT_DOF = 0;   // no lens blur: the user wants everything sharp
export const CAMPATH = (t: number) => {
  let fi = 0; while (fi + 1 < FLIGHTS.length && FLIGHTS[fi + 1][0].t <= t) fi++;
  const K = FLIGHTS[fi]; t = Math.min(Math.max(t, K[0].t), K[K.length - 1].t);
  let i = 0; while (i + 1 < K.length - 1 && K[i + 1].t <= t) i++;
  const A = K[i], B = K[i + 1], h = B.t - A.t, v = herm(vec(A), vec(B), tan(K, i), tan(K, i + 1), (t - A.t) / h, h);
  return {p: [v[0], v[1], v[2]] as V3, l: [v[3], v[4], v[5]] as V3, fov: v[6], roll: v[7], dof: PT_DOF};
};
