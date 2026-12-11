// 14 THE SNOW GLOBE - the camera: drone flights in the approved fly-example style. Each FLIGHT is one continuous move
// (time-scaled Catmull-Rom through world keys); a new flight starts with a hard cut. TAKES only name the beats.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';
import {POND} from '../../engine/kits/snowglobe/globe';
type V3 = [number, number, number];
export const PROPS: Props = {};
const P = (x: number, y: number, z: number, r: number) => `pos:${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)},${r}`;
const SM: Partial<Setup> = {settle: [0, 0.01], ease: 'io', track: 16, smooth: 8, dof: 0};
export const TAKES: Take[] = Object.keys(R).sort((a, b) => R[a] - R[b]).map((n) => ({name: n, why: 'drone path', keys: [{...SM, ...K(R[n], [P(0, 3, 6, 6)], 'WS', 180, 6, 40, {push: 1.0})}]}));
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];

type Key = {t: number; p: V3; l: V3; fov: number; roll: number};
const PX = POND.x, PZ = POND.z;
export const FLIGHTS: Key[][] = [
  // a_globe "In this town, it snows every single day." - fly in low down Main St at rooftop height, Christmas lights both sides, to the big tree
  [{t: 0.0, p: [-72, 34, 40], l: [-18, 3, 2], fov: 52, roll: 6},
   {t: 1.2, p: [-50, 14, 8], l: [0, 7, 0], fov: 50, roll: 3},
   {t: R.a_inside + 0.3, p: [-25, 7.2, 0.6], l: [0, 9, -1], fov: 52, roll: -1}],
  // a_inside "Because our whole town is inside a snow globe." - outside: right at the glass, pull all the way back: the globe on a kid's desk
  [{t: R.a_inside, p: [6, 34, 126], l: [0, 16, 0], fov: 46, roll: -2},
   {t: 3.5, p: [18, 26, 290], l: [0, 4, 0], fov: 42, roll: -1},
   {t: R.a_shook + 0.3, p: [40, 22, 620], l: [0, -8, 0], fov: 40, roll: 0}],
  // a_shook "And this morning, someone shook it..." - the giant hands come in from both sides and shake
  [{t: R.a_shook, p: [-46, 8, 700], l: [0, -4, 0], fov: 40, roll: 1},
   {t: R.a_max + 0.3, p: [-30, 14, 640], l: [0, 6, 0], fov: 40, roll: -1}],
  // a_max "while my little brother was still outside." - low on the ice, tracking backward in front of Max as he chases his red hat
  [R.a_max, 7.1, 7.75, R.b_rumble + 0.3].map((t, i) => { const m = Q.maxAt(t), h = Q.MAX_DIR, s = Math.sin(h), c = Math.cos(h), side = 2.6 - 0.5 * i, fw = 3.6 + 0.3 * i;
    return {t, p: [m.x + s * fw + c * side, 1.05 - 0.08 * i, m.z + c * fw - s * side] as V3, l: [m.x + s * 1.2, 0.75, m.z + c * 1.2] as V3, fov: 50, roll: [0, -3, -5, -6][i]}; }),
  // b_rumble "Once a year, the glass sky starts to rumble." - in the square under the tree, crane up to the glass sky
  [{t: R.b_rumble, p: [-12, 1.7, 11], l: [-2, 7, 0], fov: 54, roll: 0},
   {t: 9.8, p: [-10.2, 2.1, 9.4], l: [0, 11, -8], fov: 56, roll: 1},
   {t: R.b_rule + 0.3, p: [-8.8, 2.4, 8.4], l: [6, 20, -34], fov: 58, roll: 2}],
  // (placeholder until the rest is staged) high over the town
  [{t: R.b_rule, p: [60, 40, 60], l: [0, 0, 0], fov: 50, roll: 0}, {t: 140, p: [55, 40, 55], l: [0, 0, 0], fov: 50, roll: 0}],
];
export const DEMO_END = 1e9;
const herm = (a: number[], b: number[], ma: number[], mb: number[], u: number, h: number) => {
  const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return a.map((_, i) => h00 * a[i] + h10 * h * ma[i] + h01 * b[i] + h11 * h * mb[i]); };
const vec = (k: Key) => [...k.p, ...k.l, k.fov, k.roll];
const tan = (K: Key[], i: number) => { const a = K[Math.max(0, i - 1)], b = K[Math.min(K.length - 1, i + 1)], va = vec(a), vb = vec(b);
  return va.map((x, j) => (vb[j] - x) / Math.max(1e-3, b.t - a.t)); };
/** camera shake: the Shake (inside: a_max), the rumble (b_rumble), the grab (outside) */
const shake = (t: number): V3 => {
  if (t >= R.a_max && t < R.b_rumble) { const k = 0.06; return [Math.sin(t * 37) * k, Math.sin(t * 29 + 1) * k, Math.sin(t * 17 + 2) * 1.2]; }
  if (t >= Q.RUMBLE0 && t < R.b_rule) { const k = 0.012 + 0.03 * Q.sm((t - Q.RUMBLE0) / 1.2); return [Math.sin(t * 61) * k, Math.sin(t * 47) * k, Math.sin(t * 23) * k * 6]; }
  const u = t - Q.GRAB; if (u > 0 && u < 0.5) { const k = Math.exp(-u * 8) * 4; return [Math.sin(u * 60) * k, Math.sin(u * 47) * k, Math.sin(u * 31) * 0.3]; }
  return [0, 0, 0]; };
export const CAMPATH = (t: number) => {
  const t0 = t; let fi = 0; while (fi + 1 < FLIGHTS.length && FLIGHTS[fi + 1][0].t <= t) fi++;
  const K = FLIGHTS[fi]; t = Math.min(Math.max(t, K[0].t), K[K.length - 1].t);
  let i = 0; while (i + 1 < K.length - 1 && K[i + 1].t <= t) i++;
  const A = K[i], B = K[i + 1], h = B.t - A.t, v = herm(vec(A), vec(B), tan(K, i), tan(K, i + 1), (t - A.t) / h, h), s = shake(t0);
  return {p: [v[0] + s[0], v[1] + s[1], v[2]] as V3, l: [v[3] + s[0] * 0.5, v[4] + s[1] * 0.5, v[5]] as V3, fov: v[6], roll: v[7] + s[2]};
};
