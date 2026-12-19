// 21 SEARCH HISTORY - the camera: drone flights. Each FLIGHT is one continuous move (Hermite through world keys);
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
const B = (x: number, y: number, z: number): V3 => [5000 + x, y, z];   // the bathroom
const DN = (x: number, y: number, z: number): V3 => [5040 + x, y, z];  // the dining room
const LR = (x: number, y: number, z: number): V3 => [5080 + x, y, z];  // Leo's room
const CL = (x: number, y: number, z: number): V3 => [5200 + x, y, z];  // the classroom
const HL = (x: number, y: number, z: number): V3 => [5160 + x, y, z];  // the school hall
const NR = (x: number, y: number, z: number): V3 => [5360 + x, y, z];  // the nurse's office
const G = (x: number, y: number, z: number): V3 => [5400 + x, y, z];   // Grandma's living room (FaceTime)
/** Leo's eyes on the phone in bed (the searches) */
const POV: [number, V3, V3, number, number][] = [[0, LR(1.55, 1.255, -0.96), LR(1.55, 1.16, -0.74), 34, 0], [1, LR(1.55, 1.25, -0.955), LR(1.55, 1.16, -0.74), 30, 0]];
/** f_wrap + f_times: one slow orbit round Leo's head at the mirror (the searches wrap all the way round) - from the front, round the back, to front-left */
const OH = B(0.05, 1.37, -0.22);
const ORBIT: [number, V3, V3, number, number][] = Array.from({length: 9}, (_, i) => { const u = i / 8, th = Math.PI - 1.85 * Math.PI * u, r = 0.86 - 0.04 * Math.sin(Math.PI * u);
  return [u, [OH[0] + r * Math.sin(th), 1.5 + 0.1 * u, OH[2] + r * Math.cos(th)] as V3, OH, 46 - 2 * u, 0] as [number, V3, V3, number, number]; });
/** h_grandma: Grandma's FaceTime camera (her phone, held a little low) */
const GRANCAM: [number, V3, V3, number, number][] = [[0, G(-0.12, 1.12, 0.9), G(-0.6, 1.02, -0.9), 42, 0], [1, G(-0.16, 1.1, 0.75), G(-0.6, 1.02, -0.9), 38, 0]];
/** a slow placeholder drone for shots not staged yet */
const idle = (n: string): Key[] => fl(n, [[0, [40, 18, 30], [0, 3, -10], 50, 0], [1, [30, 15, 26], [0, 3, -10], 48, 0]]);
const STAGED: Key[][] = [
  // a_town + a_rule "In this town, every morning, everything you searched last night shows up on your forehead." - down out of the morning
  // sky over Oak Lane (jogger, mower, waterers, kids at the bus stop) to the neighbour picking up his paper; his forehead lights up
  fl2('a_town', 'a_rule', [[0, [21, 27, 40], [8, 2, -9], 52, 0], [0.3, [12.5, 14.5, 14], [7.9, 1.2, -9.4], 50, 0], [0.55, [10.5, 5.5, 1.5], [7.8, 1.0, -9.5], 46, 0],
    [0.75, [8.6, 2.3, -5.8], [7.72, 1.55, -9.6], 42, 0], [1, [7.95, 1.82, -8.15], [7.72, 1.78, -9.6], 38, 0]]),
  // b_dad + b_dadtext "Dad saw his and started screaming. His said, how to get out of a family dinner." - the camera is the mirror: Dad screams, then in to the text
  fl2('b_dad', 'b_dadtext', [[0, B(0.15, 1.7, -1.5), B(0.05, 1.5, -0.17), 58, 0], [0.25, B(0.1, 1.72, -1.47), B(0.05, 1.58, -0.17), 50, 0], [0.6, B(0.06, 1.75, -1.42), B(0.05, 1.7, -0.17), 46, 0],
    [1, B(0.04, 1.77, -1.38), B(0.05, 1.76, -0.17), 42, 0]]),
  // b_dinner "We were at the dinner." - from behind Grandma down the table to Dad at the head; everyone turns to him
  fl('b_dinner', [[0, DN(2.7, 2.15, 1.05), DN(-1.75, 1.2, 0), 54, 0], [1, DN(1.2, 1.72, 0.45), DN(-1.75, 1.48, 0), 34, 0]]),
  // c_night "So at two A.M., half asleep, I searched" - 2 A.M.: across the dark room to Leo under the phone glow, then over him
  fl('c_night', [[0, LR(-0.9, 2.05, 1.6), LR(1.4, 0.9, -1.0), 54, 0], [0.5, LR(0.6, 1.6, 0.9), LR(1.52, 1.05, -1.1), 46, 0], [1, LR(1.45, 1.38, 0.25), LR(1.55, 1.13, -1.15), 40, 0]]),
  // c_search "how to talk to Emma without passing out" - his eyes: down at the phone screen as he types
  fl('c_search', [[0, LR(1.55, 1.25, -0.98), LR(1.55, 1.145, -0.756), 36, 0], [1, LR(1.55, 1.245, -0.975), LR(1.55, 1.145, -0.756), 30, 0]]),
  // ---- block C: class (Emma), 2 A.M. clock
  // c_emma "Emma sits right in front of me." - from the window side: Leo dreaming behind Emma, slow drift in
  fl('c_emma', [[0, CL(1.5, 1.75, -2.3), CL(0.9, 1.05, 0.4), 44, 0], [1, CL(1.35, 1.6, -1.95), CL(0.9, 1.05, 0.4), 40, 0]]),
  // c_smell "She smells like strawberries and confidence." - past Emma's shoulder to Leo sniffing the strawberries
  fl('c_smell', [[0, CL(1.6, 1.25, -0.85), CL(0.9, 1.02, 1.0), 46, 0], [1, CL(1.4, 1.18, -0.55), CL(0.9, 1.05, 1.0), 38, 0]]),
  // c_hi "She once said 'hi' to me," - over Leo's shoulder: Emma turns, waves
  fl('c_hi', [[0, CL(1.65, 1.6, 1.75), CL(0.85, 1.05, -0.3), 40, 0], [1, CL(1.55, 1.52, 1.55), CL(0.85, 1.07, -0.3), 34, 0]]),
  // c_hi2 "and I said 'you too.'" - Emma's eyes: Leo freezes, says it, face-plants
  fl('c_hi2', [[0, CL(1.2, 1.3, -0.6), CL(0.9, 1.0, 1.0), 44, 0], [1, CL(1.15, 1.28, -0.5), CL(0.9, 0.86, 1.0), 40, 0]]),
  // c_clock "I had eight hours until my forehead ruined my life." - on the clock, then round to Leo's face
  fl('c_clock', [[0, LR(0.78, 0.68, -1.0), LR(0.78, 0.6, -1.5), 34, 0], [0.3, LR(0.6, 0.95, -0.6), LR(0.82, 0.66, -1.5), 40, 0], [0.62, LR(0.4, 1.5, 0.4), LR(1.5, 1.25, -1.05), 44, 0], [1, LR(0.5, 1.5, 0.2), LR(1.52, 1.27, -1.05), 40, 0]]),
  // ---- block D
  fl('d_wash', [[0, B(0.15, 1.72, -1.5), B(0.05, 1.68, -0.17), 46, 0], [1, B(0.06, 1.76, -1.42), B(0.05, 1.72, -0.17), 40, 0]]),
  fl('d_glow', [[0, B(0.12, 1.42, -1.5), B(0.05, 1.28, -0.05), 46, 0], [1, B(0.06, 1.4, -1.42), B(0.05, 1.3, -0.05), 38, 0]]),
  // d_incog: along the sidewalk beside the INCOGNITO man; the neighbours back away
  fl('d_incog', [[0, [8.6, 1.45, 5.0], [6.0, 1.3, 6.2], 40, 0], [0.5, [10.3, 1.5, 4.4], [8.6, 1.3, 6.4], 42, 0], [1, [12.0, 1.6, 4.6], [9.0, 1.3, 7.0], 46, 0]]),
  // ---- block E (night)
  fl('e_plan', [[0, LR(1.45, 1.4, 0.4), LR(1.55, 1.25, -1.05), 46, 0], [1, LR(1.5, 1.38, 0.0), LR(1.55, 1.32, -1.0), 38, 0]]),
  fl('e_bury', [[0, LR(1.5, 1.6, 0.45), LR(1.55, 1.25, -1.1), 40, 0], [1, LR(1.5, 1.58, 0.3), LR(1.55, 1.25, -1.1), 34, 0]]),
  fl('e_allnight', [[0, LR(-1.3, 1.95, 1.45), LR(1.2, 0.9, -1.0), 54, 0], [1, LR(-0.5, 1.85, 1.75), LR(1.3, 0.95, -1.0), 52, 0]]),
  fl('e_s1', POV), fl('e_s3', POV), fl('e_s5', POV), fl('e_google', POV),
  fl('e_s2', [[0, LR(1.3, 1.62, 0.5), LR(1.55, 1.22, -1.1), 42, 0], [1, LR(1.32, 1.6, 0.4), LR(1.55, 1.22, -1.1), 38, 0]]),
  fl('e_s4', [[0, LR(1.45, 1.38, 0.0), LR(1.55, 1.18, -1.12), 36, 0], [1, LR(1.47, 1.36, -0.15), LR(1.55, 1.2, -1.12), 32, 0]]),
  fl('e_300', [[0, LR(0.7, 1.7, -0.4), LR(1.55, 0.95, -1.3), 44, 0], [1, LR(0.8, 1.6, -0.6), LR(1.55, 0.85, -1.35), 40, 0]]),
  // ---- block F: the mirror, the ring (orbit round his head), Mom
  fl('f_mirror', [[0, B(0.12, 1.45, -1.5), B(0.05, 1.22, 0.5), 52, 0], [1, B(0.05, 1.45, -1.42), B(0.05, 1.36, -0.27), 44, 0]]),
  fl2('f_wrap', 'f_times', ORBIT),
  fl('f_red', [[0, B(0.05, 1.46, -1.28), B(0.05, 1.42, -0.27), 44, 0], [1, B(0.05, 1.46, -1.25), B(0.05, 1.42, -0.27), 38, 0]]),
  fl2('f_47', 'f_47b', [[0, B(0.05, 1.46, -1.22), B(0.05, 1.43, -0.27), 33, 0], [0.6, B(0.05, 1.46, -1.2), B(0.05, 1.43, -0.27), 27, 0], [1, B(0.06, 1.47, -1.22), B(0.05, 1.42, -0.27), 29, 0]]),
  fl2('f_mom', 'f_toy', [[0, B(0.3, 1.62, -1.5), B(0.15, 1.38, 0.2), 56, 0], [0.55, B(0.25, 1.6, -1.48), B(0.2, 1.42, 0.0), 50, 0], [1, B(0.2, 1.58, -1.45), B(0.2, 1.45, -0.1), 44, 0]]),
  // ---- block G: the front door
  fl2('g_disguise', 'g_hostage', [[0, [-7.3, 1.5, -10.0], [-8.47, 1.5, -15.0], 46, 0], [0.4, [-7.9, 1.3, -10.2], [-8.4, 1.5, -14.0], 44, 0], [1, [-8.47, 1.0, -10.4], [-8.25, 1.7, -14.2], 44, 0]]),
  // ---- block H: the halls
  fl('h_halls', [[0, HL(-6.6, 1.65, 0.25), HL(2, 1.2, 0), 54, 0], [1, HL(-4.6, 1.55, 0.05), HL(2, 1.2, 0), 50, 0]]),
  fl('h_teacher', [[0, HL(-2.6, 1.68, 0.7), HL(-3.0, 1.66, -1.25), 44, 0], [1, HL(-2.8, 1.7, 0.15), HL(-3.0, 1.72, -1.25), 36, 0]]),
  fl('h_coach', [[0, HL(2.2, 1.66, -0.7), HL(2.5, 1.66, 1.2), 44, 0], [1, HL(2.35, 1.7, -0.15), HL(2.5, 1.72, 1.2), 36, 0]]),
  fl('h_principal', [[0, HL(6.0, 1.62, 0.7), HL(6.4, 1.6, -1.2), 44, 0], [1, HL(6.2, 1.65, 0.15), HL(6.4, 1.66, -1.2), 36, 0]]),
  fl('h_lunch', [[0, HL(-5.4, 1.55, -0.9), HL(-6.0, 1.25, 0.9), 46, 0], [1, HL(-5.6, 1.5, -0.4), HL(-6.0, 1.32, 0.9), 38, 0]]),
  fl('h_grandma', GRANCAM),
  fl('h_only', [[0, HL(-2.4, 1.35, 0.15), HL(-1.0, 1.3, 0.1), 40, 0], [1, HL(-2.2, 1.34, 0.12), HL(-1.0, 1.32, 0.1), 34, 0]]),
  // ---- block I-J: first period
  fl('i_class', [[0, CL(3.4, 2.3, -3.0), CL(0.6, 0.9, 0.8), 52, 0], [1, CL(2.6, 1.9, -2.0), CL(0.8, 0.95, 0.9), 46, 0]]),
  fl('i_ac', [[0, CL(1.5, 2.15, 1.7), CL(0.9, 2.95, 0.7), 44, 0], [0.5, CL(1.6, 2.0, 1.75), CL(0.9, 2.2, 0.85), 46, 0], [1, CL(1.65, 1.8, 1.8), CL(0.9, 1.3, 1.0), 46, 0]]),
  fl('i_hat', [[0, CL(1.7, 1.5, -0.45), CL(0.9, 1.45, 1.0), 48, 0], [1, CL(1.75, 1.55, -0.55), CL(0.95, 1.7, 1.3), 50, 0]]),
  fl('i_read', [[0, CL(1.5, 1.45, -0.4), CL(0.9, 1.2, 1.6), 46, 0], [1, CL(1.4, 1.42, -0.25), CL(0.9, 1.2, 1.6), 42, 0]]),
  fl('i_pledge', [[0, CL(0.6, 1.55, -1.9), CL(0.7, 1.3, 1.8), 50, 0], [1, CL(0.62, 1.52, -1.7), CL(0.72, 1.3, 1.8), 46, 0]]),
  fl('i_red', [[0, CL(0.97, 1.3, 2.05), CL(0.9, 1.12, 1.04), 40, 0], [1, CL(0.95, 1.28, 1.95), CL(0.9, 1.12, 1.04), 34, 0]]),
  fl('i_silent', [[0, CL(-2.5, 2.2, 3.4), CL(0.7, 1.0, 0.5), 50, 0], [1, CL(-2.2, 2.1, 3.2), CL(0.7, 1.0, 0.5), 48, 0]]),
  fl('j_turn', [[0, CL(1.6, 1.75, 2.4), CL(0.88, 1.05, -0.26), 38, 0], [1, CL(1.5, 1.68, 2.2), CL(0.88, 1.07, -0.26), 34, 0]]),
  fl('j_her', [[0, CL(2.2, 1.25, 0.5), CL(0.9, 1.12, -0.26), 40, 0], [1, CL(2.0, 1.22, 0.4), CL(0.9, 1.13, -0.26), 34, 0]]),
  fl2('j_same', 'j_look', [[0, CL(0.35, 1.45, -1.05), CL(0.9, 1.05, 0.88), 40, 0], [1, CL(0.5, 1.35, -0.75), CL(0.9, 1.05, 0.7), 34, 0]]),
  fl('j_faint', [[0, CL(2.9, 2.5, 2.6), CL(0.9, 0.8, 0.3), 50, 0], [1, CL(3.0, 2.6, 2.75), CL(0.9, 0.7, 0.3), 52, 0]]),
  // ---- block K: the nurse
  fl('k_nurse', [[0, NR(2.3, 1.7, 0.4), NR(-0.6, 0.7, -0.9), 50, 0], [1, NR(2.15, 1.62, 0.25), NR(-0.5, 0.72, -0.9), 46, 0]]),
  fl2('k_loading', 'k_cute', [[0, NR(0.3, 1.55, 0.7), NR(-1.0, 1.0, -1.2), 42, 0], [0.7, NR(0.18, 1.5, 0.52), NR(-1.0, 1.02, -1.2), 36, 0], [1, NR(0.15, 1.5, 0.5), NR(-1.0, 1.03, -1.2), 34, 0]]),
  fl('k_best', [[0, NR(-1.6, 1.75, 1.8), NR(1.2, 1.0, 0.0), 54, 0], [1, NR(-1.3, 1.7, 1.9), NR(1.3, 1.0, 0.4), 52, 0]]),
  fl('k_hug', [[0, NR(0.0, 1.55, 1.95), NR(1.5, 1.1, 1.1), 48, 0], [1, NR(0.2, 1.5, 2.0), NR(1.5, 1.1, 1.1), 44, 0]]),
  fl('k_update', [[0, NR(0.7, 1.45, 2.4), NR(1.1, 1.3, 1.0), 40, 0], [1, NR(0.75, 1.45, 2.3), NR(1.08, 1.33, 1.0), 32, 0]]),
  fl('k_dumb', [[0, NR(0.75, 1.45, 2.3), NR(1.08, 1.33, 1.0), 32, 0], [1, NR(0.8, 1.43, 2.15), NR(1.07, 1.36, 1.0), 28, 0]]),
];
const DONE = new Set(STAGED.flatMap((K) => ORDER.filter((n) => K[0].t <= R[n] + 1e-6 && K[K.length - 1].t > R[n] + 1e-3)));
export const FLIGHTS: Key[][] = [...STAGED, ...ORDER.filter((n) => !DONE.has(n)).map(idle)].sort((a, b) => a[0].t - b[0].t);
const herm = (a: number[], b: number[], ma: number[], mb: number[], u: number, h: number) => {
  const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return a.map((_, i) => h00 * a[i] + h10 * h * ma[i] + h01 * b[i] + h11 * h * mb[i]); };
const vec = (k: Key) => [...k.p, ...k.l, k.fov, k.roll];
/** tangents: Catmull-Rom (one-sided at the ends: the drone is already moving when the shot cuts in) */
const tan = (K: Key[], i: number) => { const a = K[Math.max(0, i - 1)], b = K[Math.min(K.length - 1, i + 1)], va = vec(a), vb = vec(b);
  return va.map((x, j) => (vb[j] - x) / Math.max(1e-3, b.t - a.t)); };
const PT_DOF = 0;   // no lens blur: the user wants everything sharp
/** PUNCH-INS (the user: "you can add jumps on camera but make it smooth"): on a big word the drone jumps 15% of the way to what it
 * looks at and zooms 10% in 0.2 s, on a smootherstep (C2: no snap, no shake). It holds to the cut; when the next shot is the same
 * flight (no cut) it eases back out in 0.4 s before that shot starts, so there is never a hidden jump. Times = the word (staging s). */
const PUNCH: [string, number][] = [['b_dad', 4.45]];
const PK = 0.15, PZ = 0.9, PIN = 0.2, POUT = 0.4;
const S5 = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
const shotEnd = (n: string) => { const i = ORDER.indexOf(n); return i + 1 < ORDER.length ? R[ORDER[i + 1]] : TOTAL / 30; };
const punchAt = (t: number) => { for (const [n, tp] of PUNCH) { const end = shotEnd(n); if (t < tp || t >= end) continue;
  const shared = end < TOTAL / 30 && !FLIGHTS.some((k) => Math.abs(k[0].t - end) < 1e-6);
  return S5((t - tp) / PIN) * (shared ? 1 - S5((t - (end - POUT)) / POUT) : 1); } return 0; };
const pathAt = (t: number) => {
  let fi = 0; while (fi + 1 < FLIGHTS.length && FLIGHTS[fi + 1][0].t <= t) fi++;
  const K = FLIGHTS[fi]; t = Math.min(Math.max(t, K[0].t), K[K.length - 1].t);
  let i = 0; while (i + 1 < K.length - 1 && K[i + 1].t <= t) i++;
  const A = K[i], B = K[i + 1], h = B.t - A.t, v = herm(vec(A), vec(B), tan(K, i), tan(K, i + 1), (t - A.t) / h, h);
  return {p: [v[0], v[1], v[2]] as V3, l: [v[3], v[4], v[5]] as V3, fov: v[6], roll: v[7], dof: PT_DOF};
};
export const CAMPATH = (t: number) => { const c = pathAt(t), e = punchAt(t); if (!e) return c;
  return {...c, p: c.p.map((x, i) => x + PK * e * (c.l[i] - x)) as V3, fov: c.fov * (1 - (1 - PZ) * e)}; };

