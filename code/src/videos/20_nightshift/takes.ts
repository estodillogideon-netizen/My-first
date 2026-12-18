// 20 NIGHT SHIFT - the camera: drone flights (the approved fly-example style). Each FLIGHT is one continuous move (Hermite through world keys);
// a new flight starts with a hard cut on the exact cut frame. No camera shake, no lens blur (the user).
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
/** a flight over a span of shots: keys at fractions u of [R[a], end of b] */
const fl2 = (a: string, b: string, ks: [number, V3, V3, number, number][]): Key[] => ks.map(([u, p, l, fov, roll]) => ({t: R[a] + u * (endOf(b) - R[a]), p, l, fov, roll}));
const TW = (x: number, y: number, z: number): V3 => [4120 + x, y, z];   // the town bedroom
const K3 = (x: number, y: number, z: number): V3 => [3000 + x, y, z];   // the kitchen
export const FLIGHTS: Key[][] = [
  // a_town "In this town, you can rent out your body while you sleep." - in over the night roofs of Calle Sol, glowing renters drifting down into the windows
  fl('a_town', [[0, [-112, 26, 2], [-150, 18, -70], 54, 0], [0.5, [-128, 16, -24], [-147, 11, -64], 50, 0], [1, [-140, 8.5, -40], [-144, 5.5, -57], 46, 0]]),
  // a_pay "Everyone does it. It pays great." - morning: he sits up, the cash on the nightstand, he fans it out
  fl('a_pay', [[0, TW(1.75, 1.85, 2.05), TW(-1.0, 0.85, -1.2), 60, 0], [1, TW(1.2, 1.65, 1.5), TW(-0.95, 0.95, -1.1), 56, 0]]),
  // a_bed + a_out "You go to bed, someone else takes your body out for the night," - down from the ceiling corner onto the bed: the renter sinks in
  fl2('a_bed', 'a_out', [[0, TW(1.6, 2.35, 1.95), TW(-0.65, 0.6, -0.9), 54, 0], [0.55, TW(1.35, 2.0, 1.75), TW(-0.7, 0.8, -0.85), 54, 0], [1, TW(1.15, 1.65, 1.55), TW(-0.75, 1.05, -0.85), 54, 0]]),
  // a_back "and you get it back in the morning." - sunlight; the renter floats up and out, he wakes and stretches
  fl('a_back', [[0, TW(1.6, 1.8, 2.0), TW(-1.0, 1.1, -0.8), 60, 0], [1, TW(1.15, 1.65, 1.5), TW(-0.95, 1.05, -0.8), 56, 0]]),
  // b_dad "Dad woke up with a mustache he didn't grow." - in to Dad's face and the handlebar
  fl('b_dad', [[0, K3(0.9, 1.75, 2.9), K3(-0.25, 1.4, 0.6), 46, 0], [0.6, K3(0.45, 1.66, 2.45), K3(-0.2, 1.45, 0.7), 44, 0], [1, K3(0.3, 1.64, 2.25), K3(-0.2, 1.47, 0.72), 42, 0]]),
  // b_mom "Mom woke up speaking French." - across the island to Mom with the baguette; Dad in profile on the right
  fl('b_mom', [[0, K3(0.25, 1.8, 2.3), K3(0.0, 1.3, -1.8), 52, 0], [1, K3(-0.05, 1.75, 1.85), K3(-0.05, 1.35, -1.8), 50, 0]]),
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
