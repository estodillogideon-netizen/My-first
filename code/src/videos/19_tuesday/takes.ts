// 19 TUESDAY - the camera: drone flights in the approved fly-example style. Each FLIGHT is one continuous move (time-scaled Hermite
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
/** a flight over a span of shots: keys at fractions u of [R[a], end of b] */
const fl2 = (a: string, b: string, ks: [number, V3, V3, number, number][]): Key[] => ks.map(([u, p, l, fov, roll]) => ({t: R[a] + u * (endOf(b) - R[a]), p, l, fov, roll}));
const K3 = (x: number, y: number, z: number): V3 => [3000 + x, y, z];
const S3 = (x: number, y: number, z: number): V3 => [3100 + x, y, z];   // salon   // kitchen (kits/tuesday/rooms TROOMS.kitchen)
export const FLIGHTS: Key[][] = [
  // a_town "In this town, it's been Tuesday for forty years." - in from the sea over the beach and the plaza, up to the clock tower and its day board: TUESDAY
  fl('a_town', [[0, [46, 58, 205], [4, 8, 10], 50, 0], [0.45, [24, 36, 92], [2, 12, -12], 48, 0], [1, [4, 19.5, 2], [0, 16.6, -23.4], 44, 0]]),
  // a_notice + a_button "Nobody notices. Because everyone here has an undo button." - low across the plaza to the cafe terrace;
  // the waiter trips, the coffee lands on the lady in white; she holds up her remote: undo. The camera ends close on the remote.
  fl2('a_notice', 'a_button', [[0, [-1.5, 1.9, 29.5], [-11, 1.3, 17.5], 46, 0], [0.3, [-6.0, 1.6, 24.8], [-11.6, 1.05, 18.8], 44, 0], [0.45, [-8.6, 1.55, 23.4], [-12.2, 1.0, 19.0], 46, 0],
    [0.62, [-9.9, 1.55, 22.8], [-12.4, 1.0, 18.95], 48, 0], [1, [-10.9, 1.55, 22.3], [-12.5, 1.0, 18.95], 50, 0]]),
  // b_pancake "Dad burns the pancakes? Undo." - over the island: Dad flips it, it is charcoal, smoke; undo
  fl('b_pancake', [[0, K3(1.0, 2.0, 2.0), K3(-0.6, 1.3, -1.4), 50, 0], [0.6, K3(0.55, 1.85, 1.25), K3(-0.6, 1.3, -1.4), 48, 0], [1, K3(0.35, 1.8, 1.0), K3(-0.6, 1.32, -1.45), 48, 0]]),
  // b_teeth "Grandma's teeth fall in the soup? Undo." - across the dinner table at Grandma: the teeth arc into the soup; undo: they fly back
  fl('b_teeth', [[0, K3(2.35, 1.7, 2.95), K3(1.3, 1.05, 0.55), 48, 0], [0.5, K3(2.05, 1.6, 2.55), K3(1.25, 1.05, 0.55), 47, 0], [1, K3(1.8, 1.55, 2.35), K3(1.2, 1.05, 0.5), 46, 0]]),
  // b_sneeze..b_undo3 "The mayor sneezes on the president? Undo. Undo. UNDO." - the welcome stage in front of the town hall, a slow push in on the two
  fl2('b_sneeze', 'b_undo3', [[0, [1.6, 2.3, -5.4], [0, 2.45, -13.1], 46, 0], [0.5, [0.8, 2.4, -7.1], [0.02, 2.45, -13.1], 45, 0], [1, [0.3, 2.45, -8.5], [0.05, 2.45, -13.1], 44, 0]]),
  // b_sister "My sister has undone the same haircut nine hundred times." - the salon, from the mirror
  fl('b_sister', [[0, S3(0.65, 1.5, 1.95), S3(-0.35, 1.1, -1.05), 46, 0], [1, S3(0.3, 1.45, 1.6), S3(-0.35, 1.1, -1.05), 44, 0]]),
  // b_sorry "Nobody in this town has ever said sorry. Not once." - low across the plaza: the bump, the ice cream; the ball by the fountain
  fl('b_sorry', [[0, [1.0, 1.35, 16.3], [0, 1.05, 11.4], 44, 0], [1, [0.6, 1.4, 15.5], [-0.05, 1.05, 11.2], 42, 0]]),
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
