// 15 THE SNOWMEN - the camera: drone flights in the approved fly-example style. Each FLIGHT is one continuous move
// (time-scaled Hermite through world keys); a new flight starts with a hard cut. TAKES only name the beats.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';
import {lotW, lotById, winSlots} from '../../engine/kits/snowmen/town';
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
const TS = TURN_G.spot, PS = Q.guardOf('leo').spot, MS = Q.guardOf('mia').spot, G13 = Q.guardOf('S-13').spot, GB = Q.guardOf('bakery').spot, GM = Q.guardOf('hall').spot, GT = Q.guardOf('twins').spot;
const PA = Q.puddleAfter(), WIN_M: V3 = Q.winCentre(Q.MIA, Q.MIA_WIN), WIN_L: V3 = Q.winCentre(Q.LEO, Q.LEO_WIN);
const L13 = lotById('S-13'), S13 = winSlots(L13.w)[1], L39 = lotById('S-39');
const NOSE_CAM = (dx: number, y: number, lz: number): V3 => lotW(L13, S13.lx + dx, y, -L13.d / 2 + lz);
const DOOR_CAM = (lx: number, y: number, lz: number): V3 => lotW(L39, lx, y, -L39.d / 2 + lz);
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
  // b_guard "It guards your house until spring." - low hero angle on a proud guard, a kid pats it
  fl('b_guard', [[0, add(G13, [1.9, 0.45, 2.6]), add(G13, [0, 1.3, 0]), 44, 0], [1, add(G13, [-0.9, 0.5, 2.9]), add(G13, [0, 1.35, 0]), 44, 0]]),
  // b_rule "There's only one rule:" - the drone rises over Holly Lane: the whole town, a guard in every yard
  fl('b_rule', [[0, [-8, 2.5, -1], [-30, 1, -6], 50, 0], [1, [6, 26, -24], [-26, 0, 4], 50, 0]]),
  // b_night "never go outside on the longest night of the year." - dusk: everybody hurrying in, doors shutting
  fl('b_night', [[0, [-24, 2.4, -1.5], [-12, 1.4, 9], 46, 0], [1, [-20, 2.8, -2.0], [4, 1.4, 10], 46, 0]]),
  // c_all "Everybody's snowman is different." - glide along the south yards
  fl('c_all', [[0, [-44, 1.7, -4.2], [-36, 1.1, -8.8], 46, 0], [1, [-24, 1.8, -4.4], [-15.5, 1.1, -8.8], 46, 0]]),
  // c_baker - the baker's juggler, the baker laughing in his door
  fl('c_baker', [[0, add(GB, [0.9, 1.0, -2.9]), add(GB, [0.1, 1.35, 0]), 50, 0], [1, add(GB, [0.4, 1.1, -2.4]), add(GB, [0.1, 1.4, 0]), 48, 0]]),
  // c_mayor "three stories tall, with a crown." - from its base, tilt all the way up to the crown
  fl('c_mayor', [[0, add(GM, [1.5, 1.3, 7.0]), add(GM, [0, 2.0, 0]), 55, 0], [0.5, add(GM, [1.2, 2.5, 8.5]), add(GM, [0, 6.0, 0]), 54, 0], [1, add(GM, [0.8, 3.5, 10.5]), add(GM, [0, 8.8, 0]), 52, 0]]),
  // c_twins - two heads arguing, the twins arguing beside it
  fl('c_twins', [[0, add(GT, [0.3, 1.4, -3.2]), add(GT, [0, 1.45, 0]), 50, 0], [1, add(GT, [-0.3, 1.4, -2.7]), add(GT, [0, 1.5, 0]), 48, 0]]),
  // c_pike - a kid steps on her lawn; the guard's head follows him
  fl('c_pike', [[0, [-33.4, 2.3, -2.5], [-30.0, 0.85, -8.2], 46, 0], [1, [-32.9, 2.2, -2.9], [-29.9, 0.9, -8.3], 44, 0]]),
  // d_leo "Me? I'm Leo. Ten." - Leo to camera (lip sync)
  fl('d_leo', [[0, [1.45, 1.3, 5.6], [1.5, 1.2, 7.3], 40, 0], [1, [1.45, 1.28, 5.95], [1.5, 1.2, 7.3], 40, 0]]),
  // d_ugly "And our snowman is the ugliest one in town." - pull back: the Puddle beside him
  fl('d_ugly', [[0, [1.3, 1.25, 5.6], [1.7, 1.0, 7.6], 42, 0], [1, [0.2, 1.3, 4.0], [2.3, 0.7, 8.0], 46, 0]]),
  // d_tiny "tiny, lumpy, always half melted" - a slow low orbit round the Puddle
  fl('d_tiny', [[0, add(PS, [1.4, 0.55, -1.0]), add(PS, [0, 0.4, 0]), 42, 0], [0.5, add(PS, [0.1, 0.5, -1.6]), add(PS, [0, 0.4, 0]), 42, 0], [1, add(PS, [-1.3, 0.6, -1.0]), add(PS, [0, 0.4, 0]), 42, 0]]),
  // d_grandpa "Grandpa built it the winter before he died." - warm flashback: he sets the head on
  fl('d_grandpa', [[0, add(PS, [0.5, 1.3, -3.3]), add(PS, [-0.05, 1.05, 0.2]), 46, 0], [1, add(PS, [-0.1, 1.25, -2.9]), add(PS, [-0.05, 1.05, 0.2]), 46, 0]]),
  // d_school "At school they call it the Puddle." - kids laughing at Leo
  fl('d_school', [[0, [-75.5, 1.5, 1.5], [-77.5, 1.1, 5.6], 46, 0], [1, [-76.5, 1.4, 2.2], [-77.5, 1.1, 5.6], 46, 0]]),
  // d_mom "Mom wants to knock it down." - Mom raises the shovel, Leo in the way
  fl('d_mom', [[0, add(PS, [-2.9, 1.35, -2.3]), add(PS, [0.7, 1.05, -0.45]), 50, 0], [1, add(PS, [-2.6, 1.3, -2.0]), add(PS, [0.7, 1.05, -0.45]), 48, 0]]),
  // d_said "But Grandpa always said:" - flashback, side on: Grandpa and little Leo by the Puddle
  fl('d_said', [[0, [5.6, 1.0, 6.2], [2.9, 0.9, 8.0], 44, 0], [1, [5.2, 1.0, 6.4], [2.9, 0.9, 8.0], 44, 0]]),
  // d_never "Never build them pretty. The pretty ones walk." - Grandpa close (lip sync) over little Leo
  fl('d_never', [[0, [3.6, 1.25, 7.35], [2.11, 1.5, 8.03], 34, 0], [1, [3.4, 1.3, 7.45], [2.11, 1.52, 8.03], 30, 0]]),
  // d_joke "I thought he was joking. He wasn't." - night, over Leo's shoulder: across the street Mia's guard looks up at him
  fl('d_joke', [[0, [3.9, 5.25, 15.4], add(MS, [0, 1.05, 0]), 34, 0], [1, [3.85, 5.2, 15.0], add(MS, [0, 1.1, 0]), 26, 0]]),
  // e_closer "every morning, the snowmen were a little closer to the houses." - morning, from above the south yards
  fl('e_closer', [[0, [-22, 13, 2.5], [-16, 0, -10], 48, 0], [1, [-14, 11, 1.5], [-8, 0, -10], 48, 0]]),
  // e_steps "One step. Then two." - low, side on: it hops backward toward the house
  fl('e_steps', [[0, add(G13, [2.6, 0.9, 0.6]), add(G13, [0, 0.8, -0.8]), 46, 0], [1, add(G13, [2.4, 0.85, 0.2]), add(G13, [0, 0.8, -1.2]), 46, 0]]),
  // e_prints "Footprints under the windows." - looking down at the dents in the snow
  fl('e_prints', [[0, add(G13, [1.5, 3.2, 1.8]), add(G13, [0, 0, -2.6]), 48, 0], [1, add(G13, [0.8, 3.0, 1.2]), add(G13, [-0.2, 0, -3.0]), 48, 0]]),
  // e_noses "Carrot noses pressed against the glass." - from inside the dark front room
  fl('e_noses', [[0, NOSE_CAM(0.25, 1.85, 1.25), NOSE_CAM(0, 1.55, -1.2), 50, 0], [1, NOSE_CAM(0.1, 1.8, 0.95), NOSE_CAM(0, 1.6, -1.2), 48, 0]]),
  // e_ours "And ours? Ours never moved." - behind the Puddle: across the street they are all at the windows
  fl('e_ours', [[0, add(PS, [0.7, 0.75, 1.4]), [-4, 1.1, -11], 40, 0], [1, add(PS, [0.5, 0.72, 1.1]), [-4, 1.1, -11], 40, 0]]),
  // e_melt "It just stood there, melting, facing the street." - front, close, a drip off its nose
  fl('e_melt', [[0, add(PS, [0.3, 0.55, -1.7]), add(PS, [0, 0.45, 0]), 40, 0], [1, add(PS, [0.15, 0.5, -1.2]), add(PS, [0, 0.45, 0]), 36, 0]]),
  // f_night "Last night was the longest night." - high over the town, moon, every window lit
  fl('f_night', [[0, [-70, 38, -45], [0, 0, 0], 50, 0], [1, [-45, 30, -38], [5, 0, 5], 50, 0]]),
  // f_midnight "every snowman in town turned around, all at once." - the row again (as the hook), at night
  fl('f_midnight', [[0, [-72.2, 1.6, -6.0], [-58, 1.0, -10], 46, 0], [1, [-70.5, 1.55, -6.0], [-56, 1.0, -10.2], 46, 0]]),
  // f_walk "They walked up to the doors." - above three yards: they hop up the paths
  fl('f_walk', [[0, [-15.5, 6.2, -1.8], [-39.3, 0.4, -10.6], 50, 0], [1, [-16.3, 5.9, -2.1], [-38.6, 0.4, -10.8], 50, 0]]),
  // f_doors "And the doors opened by themselves." - on the porch: the door swings in, warm, it hops in
  fl('f_doors', [[0, DOOR_CAM(1.9, 2.0, -4.6), DOOR_CAM(0, 1.3, 0), 46, 0], [1, DOOR_CAM(1.4, 1.85, -3.8), DOOR_CAM(0, 1.3, 0), 46, 0]]),
  // f_mia "Mia waved at me from her window." - over Leo's shoulder, long lens across the street
  fl('f_mia', [[0, [3.4, 5.3, 15.3], WIN_M, 22, 0], [1, [3.4, 5.28, 15.0], WIN_M, 18, 0]]),
  // f_lean "Then her snowman leaned over her bed." - outside her window, looking in
  fl('f_lean', [[0, [3.7, 5.05, -10.5], [2.1, 4.2, -15.4], 32, 0], [1, [3.55, 5.0, -10.9], [2.1, 4.15, -15.4], 30, 0]]),
  // g_yards "This morning, every yard in town has a new snowman." - cold dawn, rise along the street
  fl('g_yards', [[0, [-36, 2.2, -1], [-10, 1, -6], 48, 0], [1, [-26, 9, 0], [10, 0, -2], 48, 0]]),
  // g_scarves "They're wearing our neighbors' scarves. Our neighbors' hats." - arc round a new one
  fl('g_scarves', [[0, add(G13, [-2.7, 1.6, 2.6]), add(G13, [0, 1.45, 0]), 44, 0], [1, add(G13, [2.3, 1.6, 2.4]), add(G13, [0, 1.45, 0]), 44, 0]]),
  // g_pink "Mia's snowman has a pink scarf... and it blinked at me." - push in to its face
  fl('g_pink', [[0, add(MS, [0.9, 1.75, 2.4]), add(MS, [0, 1.55, 0]), 40, 0], [1, add(MS, [0.55, 1.7, 1.5]), add(MS, [0, 1.58, 0]), 38, 0]]),
  // g_mia "Then 'Mia' waved from her window. Slowly. With frost on her face." - from Leo's window, long lens push to her face
  fl('g_mia', [[0, [3.4, 5.3, 15.3], WIN_M, 20, 0], [1, [3.3, 5.25, 14.8], [2.96, 4.75, -13.55], 8, 0]]),
  // h_wait "The snowmen didn't guard the houses. They were waiting to move in." - along the upstairs windows: frost faces
  fl('h_wait', [[0, [-19.5, 4.05, -8.6], [-17.6, 4.75, -13], 44, 0], [1, [-9.2, 4.1, -8.9], [-7.6, 4.75, -13], 44, 0]]),
  // h_ours "And ours was just too melted to make it to the door." - high: its short trail, it stopped
  fl('h_ours', [[0, add(PS, [1.8, 3.4, -2.4]), PA, 46, 0], [1, add(PS, [1.2, 3.0, -1.8]), PA, 46, 0]]),
  // i_worst "But that's not the worst part." - Leo close (lip sync)
  fl('i_worst', [[0, [1.7, 1.3, 5.9], [1.5, 1.22, 7.3], 36, 0], [1, [1.65, 1.28, 6.15], [1.5, 1.22, 7.3], 36, 0]]),
  // i_mom "The worst part is what Mom did today." - Mom out of the front door with a shovel
  fl('i_mom', [[0, [0.9, 0.9, 6.6], [0, 1.4, 11.5], 48, 0], [1, [0.7, 0.95, 6.9], [0, 1.3, 11.0], 48, 0]]),
  // i_said "She said the Puddle was embarrassing." - Mom (lip sync) over Leo's shoulder
  fl('i_said', [[0, [0.1, 1.55, 7.5], [4.36, 1.45, 7.55], 40, 0], [1, [0.4, 1.52, 7.5], [4.36, 1.48, 7.55], 37, 0]]),
  // i_new "a new one. A big one. A perfect one." - low and wide, crane up its height
  fl('i_new', [[0, [2.0, 0.9, 4.0], [3.0, 1.3, 8.5], 52, 0], [0.55, [2.4, 1.2, 4.6], add(PS, [0, 2.4, 0]), 48, 0], [1, [2.7, 1.8, 5.4], add(PS, [0, 3.15, 0]), 44, 0]]),
  // i_looking "And it's already looking at my window." - dusk, behind its head: up at Leo's lit window
  fl('i_looking', [[0, add(PS, [0.75, 4.2, -3.5]), [2.98, 3.3, 11.6], 46, 0], [1, add(PS, [0.45, 3.95, -2.8]), [2.98, 3.35, 11.6], 44, 0]]),
  // j_ugly "So if you build a snowman this winter... make it ugly." - Leo in his window (lip sync), pull down to the snowman: it turns round
  [{t: R.j_ugly, p: [2.5, 4.8, 11.4], l: [2.66, 4.78, 13.59], fov: 36, roll: 0}, {t: R.j_ugly + 1.2, p: [2.45, 4.7, 10.9], l: [2.66, 4.75, 13.59], fov: 36, roll: 0},
   {t: 103.35, p: [1.7, 4.2, 9.9], l: add(PS, [0, 2.75, 0]), fov: 40, roll: 0}, {t: 103.75, p: [1.8, 3.1, 6.6], l: add(PS, [0, 2.7, 0]), fov: 41, roll: 0},
   {t: 104.05, p: add(PS, [-0.6, 2.5, -3.2]), l: add(PS, [0, 2.7, 0]), fov: 42, roll: 0}, {t: 107.5, p: add(PS, [0.3, 2.1, -3.4]), l: add(PS, [0, 2.75, 0]), fov: 40, roll: 0}],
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
