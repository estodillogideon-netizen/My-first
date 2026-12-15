// 18 THE RECTANGLE - the camera: drone flights in the approved fly-example style. Each FLIGHT is one continuous move (time-scaled Hermite
// through world keys, eased); a new flight starts with a hard cut on the exact cut frame. No camera shake (the user).
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_START, OLD_TOTAL as TOTAL} from './timeline';
import {ROOMS} from '../../engine/kits/rectangle/rooms';
const ra = (r: keyof typeof ROOMS, x: number, y: number, z: number): V3 => [ROOMS[r][0] + x, y, ROOMS[r][2] + z];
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
  // ---- b: so we're ready
  // b_ready "So we're ready." - a quick dolly along the shop fronts: everyone on Main Street walks under an open umbrella
  fl('b_ready', [[0, [-12, 4.2, -3.3], [-2, 0.9, -5.7], 50, 0], [1, [-8.5, 4.0, -3.3], [2, 0.9, -5.7], 48, 0]]),
  // b_umbrella "Everybody carries an umbrella. Even indoors." - behind the diner counter, gliding past the customers under their umbrellas
  fl('b_umbrella', [[0, ra('diner', -4.52, 2.20, 0.01), ra('diner', 1.0, 1.45, -1.3), 52, 0], [1, ra('diner', -3.40, 1.95, 0.45), ra('diner', 2.0, 1.4, -1.25), 50, 0]]),
  // b_weather "The weatherman now says: zero percent rain, forty percent rectangle." - TV camera push from wide to the 40%
  fl('b_weather', [[0, ra('studio', 0.4, 1.8, 3.25), ra('studio', 0.6, 1.85, -3.2), 52, 0], [0.45, ra('studio', 0.8, 1.75, 2.2), ra('studio', 1.0, 1.75, -3.2), 50, 0], [1, ra('studio', 1.05, 1.7, 1.4), ra('studio', 1.15, 1.7, -3.4), 48, 0]]),
  // b_drill "Our school does rectangle drills..." - the drone looks straight down through the ceiling and turns slowly over the flat class
  fl('b_drill', [[0, ra('cls', 0.8, 8.6, 3.6), ra('cls', 0.1, 0, 0.0), 50, 0], [1, ra('cls', -1.2, 7.0, 2.6), ra('cls', -0.1, 0, -0.1), 50, 0]]),
  // b_hall "Mrs. Hall hasn't opened her curtains in four years." - creeping in from the doorway
  fl('b_hall', [[0, ra('hallroom', 1.0, 1.55, 2.2), ra('hallroom', 0.2, 1.0, -1.4), 50, 0], [1, ra('hallroom', 0.45, 1.3, 0.9), ra('hallroom', 0.2, 1.0, -1.4), 46, 0]]),
  // b_hoa "Mr. Henderson from the HOA filed a complaint against the sky." - low behind him, the rectangle over his clipboard
  fl('b_hoa', [[0, [-143.10, 0.35, -0.60], [-139.6, 3.7, -10], 56, 0], [1, [-141.30, 0.65, -3.30], [-139.7, 3.5, -10], 52, 0]]),
  // b_tarp "The mayor built a giant tarp over the whole town." - high aerial over the blue tarp
  fl('b_tarp', [[0, [-120, 58, 175], [0, 34, -30], 54, 0], [1, [-90, 54, 160], [10, 46, -60], 56, 0]]),
  // b_tarp2 "The rectangle came anyway. The mayor didn't." - behind the mayor on the hall steps, the crowd below, the tarp glowing
  fl('b_tarp2', [[0, [55.38, 3.44, 13.78], [54.8, 4.0, 0], 60, 0], [1, [55.30, 3.20, 13.30], [54.8, 5.4, 0], 58, 0]]),
  // b_kevin "Kevin tried to fight it. With a baseball bat." - low behind Kevin in the middle of the street, the rectangle above him
  fl('b_kevin', [[0, [-112.00, 0.27, 4.33], [-109.6, 4.6, -6], 60, 0], [1, [-110.90, 0.60, 1.70], [-109.7, 4.2, -6], 54, 0]]),
  // b_bat "Kevin's gone. The bat's still up there." - from the street, a push up into the sky: the bat stuck in the rectangle
  fl('b_bat', [[0, [-109, 7, 1.5], [0, 240, -420], 46, 0], [1, [-108, 9, 0.5], [25, 340, -500], 26, 0]]),
  // ---- c: it does weird stuff
  fl('c_weird', [[0, [1.3, 1.25, -6.8], [0.3, 2.0, 0.8], 46, 0], [1, [1.0, 1.35, -5.0], [0.1, 2.0, 0.8], 44, 0]]),
  fl('c_thumb', [[0, [6.25, 10.84, 4.16], [2, 250, -460], 46, 0], [1, [4.50, 12.00, 3.00], [0, 295, -520], 42, 0]]),
  fl('c_heart', [[0, [-48, 1.5, 3], [-6, 250, -470], 46, 0], [1, [-46, 2.2, 2], [-4, 300, -500], 42, 0]]),
  fl('c_first', [[0, [21.27, 10.73, 2.63], [2, 290, -520], 34, 0], [1, [19.00, 13.00, 1.50], [0, 300, -520], 28, 0]]),
  fl('c_nobody', [[0, [-10.56, 1.50, 0.07], [-10, 1.3, 5.5], 50, 0], [1, [-9.90, 1.50, 1.60], [-10, 1.3, 5.5], 48, 0]]),
  fl('c_ding', [[0, [-15, 1.75, 2.5], [-4, 0.8, 5.2], 54, 0], [1, [-12.8, 1.6, 2.8], [-3, 0.7, 5.3], 52, 0]]),
  fl('c_rule', [[0, [2, 1.7, 0.6], [2, 11.8, -16.6], 50, 0], [0.45, [1.8, 1.8, 0.4], [1.72, 9.2, -18.1], 50, 0], [1, [1.2, 1.9, 0.6], [-2.3, -1.0, -18.8], 50, 0]]),
  // ---- d: me? I'm Leo
  fl('d_leo', [[0, [-70.68, 1.15, 1.22], [-70, 1.15, 5.6], 40, 0], [1, [-70.20, 1.15, 3.40], [-70, 1.15, 5.6], 36, 0]]),
  fl('d_sign', [[0, [187, 1.5, -4.6], [175, 1.7, -7.0], 46, 0], [1, [185.4, 1.5, -5.1], [175.6, 1.9, -7.4], 44, 0]]),
  fl('d_2000', [[0, [183.66, 1.26, -5.62], [178, 2.2, -8.2], 40, 0], [1, [181.60, 1.90, -7.30], [178, 2.25, -8.2], 38, 0]]),
  fl('d_1312', [[0, [184.94, 1.22, -3.80], [178.2, 2.0, -8.0], 44, 0], [1, [182.60, 1.55, -5.30], [178.2, 2.1, -8.1], 42, 0]]),
  fl('d_grandma', [[0, ra('home', 0.76, 1.34, 0.96), ra('home', 2.45, 1.0, -1.75), 46, 0], [1, ra('home', 1.45, 1.22, -0.35), ra('home', 2.55, 1.0, -1.85), 42, 0]]),
  fl('d_us', [[0, ra('home', -0.80, 1.60, -4.95), ra('home', -0.8, 1.4, -3.0), 42, 0], [1, ra('home', -0.80, 1.45, -4.20), ra('home', -0.8, 1.42, -3.0), 38, 0]]),
  fl('d_grandpa', [[0, ra('home', 0.20, 1.40, 2.00), ra('home', 3.2, 1.1, 0.55), 48, 0], [1, ra('home', 1.40, 1.25, 1.25), ra('home', 3.2, 1.1, 0.55), 44, 0]]),
  fl('d_tv', [[0, ra('retro', 1.09, 1.36, -1.39), ra('retro', 0, 1.05, 1.5), 50, 0], [1, ra('retro', 0.60, 1.20, -0.90), ra('retro', 0, 1.05, 1.5), 46, 0]]),
  // ---- e: dinner
  fl('e_dinner', [[0, ra('home', 2.43, 2.48, 2.88), ra('home', -1.2, 0.85, 0), 48, 0], [1, ra('home', 1.20, 1.95, 2.00), ra('home', -1.3, 0.9, -0.2), 44, 0]]),
  fl('e_dad', [[0, ra('home', -0.96, 1.36, 0.74), ra('home', -1.2, 1.4, -0.72), 46, 0], [1, ra('home', -1.10, 1.36, 0.25), ra('home', -1.2, 1.42, -0.72), 44, 0]]),
  fl('e_dont', [[0, ra('home', -0.91, 1.42, -0.87), ra('home', -0.3, 1.15, 0.72), 48, 0], [1, ra('home', -0.75, 1.36, -0.40), ra('home', -0.3, 1.15, 0.72), 46, 0]]),
  fl('e_ding', [[0, ra('home', -0.81, 2.04, 1.72), ra('home', -1.2, 1.05, -0.72), 50, 0], [1, ra('home', -0.95, 1.98, 1.30), ra('home', -1.2, 1.05, -0.72), 48, 0]]),
  fl('e_empty', [[0, ra('home', 0.24, 1.66, 0.83), ra('home', -1.2, 0.88, -0.45), 44, 0], [1, ra('home', -0.95, 1.08, -0.02), ra('home', -1.22, 0.92, -0.36), 40, 0]]),
  // ---- f: I watched it
  fl('f_find', [[0, ra('bedroom', -0.05, 1.45, -1.86), ra('bedroom', 1.7, 1.15, -1.0), 46, 0], [1, ra('bedroom', 0.75, 1.25, -1.98), ra('bedroom', 1.7, 1.15, -1.0), 44, 0]]),
  fl('f_watched', [[0, ra('bedroom', -0.03, 1.44, -3.60), ra('bedroom', -0.03, 1.3, -1.8), 42, 0], [1, ra('bedroom', -0.03, 1.38, -2.85), ra('bedroom', -0.03, 1.32, -1.8), 38, 0]]),
  fl('f_laughed', [[0, [-151.16, 1.50, 1.09], [-150.6, 1.55, 5.6], 46, 0], [0.41, [-150.10, 1.50, 1.30], [-150.3, 1.52, 5.6], 45, 0]]),
  // hard cut on "It" (cried): the woman alone on the bench
  fl('f_laughed', [[0.41, [-147.21, 1.52, 1.03], [-145.3, 1.12, 5.8], 44, 0], [1, [-146.00, 1.40, 2.00], [-145.0, 1.05, 5.8], 42, 0]]),
  fl('f_most', [[0, [-40.56, 1.29, 5.65], [-43.4, 5.0, -8], 66, 0], [1, [-42.20, 1.50, 3.60], [-43.6, 5.6, -8], 60, 0]]),
  fl('f_400', [[0, ra('bedroom', -1.79, 1.56, 2.05), ra('bedroom', 1.6, 1.3, -0.2), 52, 0], [1, ra('bedroom', -0.70, 1.40, 1.35), ra('bedroom', 1.8, 1.3, -0.1), 48, 0]]),
  fl('f_sign', [[0, [184.73, 1.16, -4.02], [178, 2.2, -8.2], 42, 0], [1, [181.30, 1.90, -7.00], [178, 2.25, -8.2], 38, 0]]),
  // ---- g: the basement
  fl('g_basement', [[0, ra('basement', 2.80, 2.20, 2.30), ra('basement', 0.1, 0.6, 0.6), 50, 0], [1, ra('basement', 2.00, 1.50, 1.90), ra('basement', 0.15, 0.6, 0.6), 46, 0]]),
  fl('g_anyway', [[0, ra('basement', 2.00, 0.42, 2.31), ra('basement', 0.6, 1.5, 0.2), 56, 0], [1, ra('basement', 1.70, 0.50, 1.70), ra('basement', 0.6, 1.9, 0.1), 54, 0]]),
  fl('g_face', [[0, ra('basement', 0.68, 0.86, 1.80), ra('basement', 0.6, 0.8, 0.6), 38, 0], [1, ra('basement', 0.60, 0.86, 1.20), ra('basement', 0.6, 0.82, 0.6), 36, 0]]),
  fl('g_flicker', [[0, ra('basement', 2.05, 1.06, 2.25), ra('basement', 0.6, 0.55, 0.5), 46, 0], [1, ra('basement', 1.60, 0.95, 1.80), ra('basement', 0.6, 0.55, 0.5), 44, 0]]),
  // ---- h: someone is watching
  fl('h_grandma', [[0, ra('basement', 0.68, 1.30, 2.31), ra('basement', -0.5, 1.2, 1.0), 40, 0], [1, ra('basement', 0.30, 1.22, 1.80), ra('basement', -0.5, 1.2, 1.0), 36, 0]]),
  fl('h_never', [[0, ra('home', 1.47, 1.26, 0.15), ra('home', 2.6, 1.0, -1.9), 42, 0], [1, ra('home', 1.90, 1.15, -0.70), ra('home', 2.6, 1.0, -1.9), 40, 0]]),
  fl('h_someone', [[0, ra('basement', 0.6, 1.26, 2.2), ra('basement', -0.5, 1.15, 1.0), 42, 0], [1, ra('basement', -0.48, 1.18, 2.20), ra('basement', -0.5, 1.18, 1.0), 38, 0]]),
  fl('h_you', [[0, ra('basement', -0.50, 1.22, 2.32), ra('basement', -0.5, 1.2, 1.0), 38, 0], [1, ra('basement', -0.50, 1.22, 1.80), ra('basement', -0.5, 1.2, 1.0), 37, 0]]),
  fl('h_swipe', [[0, ra('basement', -1.0, 1.22, 2.25), ra('basement', -0.5, 1.2, 1.0), 38, 0], [1, ra('basement', -0.50, 1.22, 1.60), ra('basement', -0.5, 1.2, 1.0), 35, 0]]),
  fl('h_still', [[0, ra('basement', 0.9, 1.4, 2.2), ra('basement', -0.3, 1.0, 0.8), 50, 0], [1, ra('basement', -0.25, 1.32, 2.20), ra('basement', -0.3, 1.02, 0.8), 48, 0]]),
  // h_gone - the sign (899), then up and round to the sky: the rectangle is a phone, someone's face behind it
  fl('h_gone', [[0, [183.2, 1.3, -5.4], [178, 2.2, -8.2], 44, 0], [0.38, [184.2, 2.6, -4.6], [176, 8, -14], 46, 0], [1, [186, 6, -1], [180.4, 15.4, -17.6], 54, 0]]),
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
