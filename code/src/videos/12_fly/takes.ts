// 12 FLY (2026-12-10): ONE continuous drone flight through the 3 AM bus hook, built from what the 6 reference shorts do
// (notes/reference_study.md): the camera never stops, shots are joined by the move itself (no cuts), fast swoops of
// 0.4-0.8 s with motion blur and a long slow settle, banking on turns, low ground-level tracking, big high views.
// Keys are world points at story times; the path is a time-scaled Catmull-Rom spline (smooth speed, no jerks).
export * from '../11_bus/takes';
import * as Q from '../11_bus/places';
import {DEMO_END} from './timeline';
type V3 = [number, number, number];
type Key = {t: number; p: V3; l: V3; fov: number; roll: number};
const bx = (t: number) => Q.hookBusX(t);          // bus centre x (it drives -x at z 2, nose at x - 6.25)
const W = Q.winSpot().p as V3;                    // the upstairs window where the boy appears
const KEYS: Key[] = [
  // "In this town" - high drone over the foggy street, the bus far away in the fog
  {t: 0.0, p: [2, 27, -16], l: [bx(0) - 4, 0, 2], fov: 50, roll: 4},
  {t: 1.2, p: [3.5, 22, -12.5], l: [bx(1.2) - 5, 0.5, 2], fov: 50, roll: 7},
  // "a school bus comes at 3 AM" - dive down in front of the bus, banking
  {t: 2.0, p: [3.2, 7.5, -4.5], l: [bx(2.0) - 6, 1.2, 2], fov: 46, roll: 12},
  {t: 2.75, p: [1.2, 0.75, 2.6], l: [bx(2.75) - 6, 1.7, 2], fov: 42, roll: 1},
  // "No lights. No sound." - backing away low in front of it, drifting to its dark windscreen
  {t: 3.6, p: [-1.8, 1.05, 3.0], l: [bx(3.6) - 6, 2.0, 2.1], fov: 40, roll: -1},
  {t: 4.35, p: [-4.6, 1.5, 3.9], l: [bx(4.35) - 5.6, 2.1, 2.4], fov: 40, roll: -3},
  // "Just hands pressed against every window" - swing round to the door side, slide along the windows (4 m off the glass)
  {t: 4.95, p: [bx(4.95) - 3.6, 2.5, 6.6], l: [bx(4.95) - 1.6, 2.15, 3.25], fov: 40, roll: -8},
  {t: 6.0, p: [bx(6.0) - 1.0, 2.55, 7.2], l: [bx(6.0) + 0.8, 2.15, 3.25], fov: 40, roll: -4},
  {t: 6.95, p: [bx(6.95) + 1.6, 2.65, 7.1], l: [bx(6.95) + 3.2, 2.15, 3.25], fov: 40, roll: -2},
  // "And there's one rule:" - lift up over the bus toward the house
  {t: 7.65, p: [bx(7.65) + 2.6, 5.4, 4.0], l: [-11.5, 2.9, 7.6], fov: 44, roll: 5},
  {t: 8.4, p: [-9.8, 5.0, 6.0], l: [-11.7, 3.7, 10.6], fov: 42, roll: 2},
  // "if it stops at your house..." - slow push toward the lit window, the boy coming to the glass
  {t: 9.75, p: [-11.1, 4.6, 8.4], l: [W[0], W[1] + 1.05, W[2]], fov: 38, roll: 0},
  // "never go outside." - swoop down to the ground at the gate: the bus door folds open
  {t: 10.05, p: [-13.6, 2.7, 6.0], l: [-14.6, 2.2, 4.2], fov: 42, roll: -6},
  {t: 10.45, p: [-17.4, 0.9, 7.5], l: [-15.4, 1.55, 3.3], fov: 42, roll: -4},
  {t: DEMO_END + 0.2, p: [-17.7, 0.85, 7.4], l: [-15.45, 1.5, 3.3], fov: 41, roll: -2},
];
/** time-scaled Catmull-Rom (Hermite with tangents (P[i+1]-P[i-1])/(t[i+1]-t[i-1])): continuous speed through every key */
const herm = (a: number[], b: number[], ma: number[], mb: number[], u: number, h: number) => {
  const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return a.map((_, i) => h00 * a[i] + h10 * h * ma[i] + h01 * b[i] + h11 * h * mb[i]);
};
const vec = (k: Key) => [...k.p, ...k.l, k.fov, k.roll];
const tan = (i: number) => { const a = KEYS[Math.max(0, i - 1)], b = KEYS[Math.min(KEYS.length - 1, i + 1)], va = vec(a), vb = vec(b);
  if (i === 0 || i === KEYS.length - 1) return va.map(() => 0);   // start + end: ease from / to rest
  return va.map((x, j) => (vb[j] - x) / (b.t - a.t)); };
export const CAMPATH = (t: number) => {
  t = Math.min(Math.max(t, 0), KEYS[KEYS.length - 1].t);
  let i = 0; while (i + 1 < KEYS.length - 1 && KEYS[i + 1].t <= t) i++;
  const A = KEYS[i], B = KEYS[i + 1], h = B.t - A.t, v = herm(vec(A), vec(B), tan(i), tan(i + 1), (t - A.t) / h, h);
  return {p: [v[0], v[1], v[2]] as V3, l: [v[3], v[4], v[5]] as V3, fov: v[6], roll: v[7]};
};
