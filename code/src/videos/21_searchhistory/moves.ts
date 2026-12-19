// 21 SEARCH HISTORY: the dance moves (whole-body FK on top of a standing RobloxP). Each returns the parts of a RobloxP to spread over a base pose.
// Leo (boy): hip joint ~0.61 m over the floor; the body is ~0.24 m thick (lying: hips 0.12 m up).
import type {RobloxP} from '../../engine/chars/roblox';
const PI = Math.PI;
export const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
export const HIP = 0.61, LIE = -(HIP - 0.12);
type M = Partial<RobloxP>;

/** the worm (prone, head toward +z local), u = seconds into it; travels forward ~0.55 m per wave. Returns the pose + how far it went */
export const worm = (u: number, k = 1, rate = 2.6): M & {dz: number} => {
  const ph = u * rate * 2 * PI, s = Math.sin(ph), lift = Math.max(0, s), kick = Math.max(0, Math.sin(ph - 1.7));
  const dz = u * rate * 0.55 + 0.08 * Math.sin(ph);
  return {dz, body: {rx: PI / 2 * k - 0.32 * lift * k, y: LIE * k + 0.16 * lift * k, z: dz * k}, lean: 0,
    legs: {l: [-0.55 * kick, 0.05, 1.2 * kick], r: [-0.55 * kick, 0.05, 1.2 * kick], k},
    arms: {flex: mix(0.2, 1.35, k), abd: 0.42, elbow: 1.5 - 1.0 * lift, k}, nod: -0.5 * k};
};
/** backflip: u 0..1 over `dur` seconds. crouch -> spring -> one full turn backward in a tuck -> land in a crouch. dz = travel (+ = backward) */
export const backflip = (u: number, h = 1.1, back = 0.7): M => {
  const c0 = sm(u / 0.18) * (1 - sm((u - 0.2) / 0.06)), air = Math.min(1, Math.max(0, (u - 0.22) / 0.6)), ea = sm(air), land = sm((u - 0.82) / 0.08) * (1 - sm((u - 0.9) / 0.1));
  const inAir = u > 0.22 && u < 0.82, tuck = inAir ? Math.sin(air * PI) : 0, y = inAir ? 4 * h * air * (1 - air) : 0;
  return {body: {rx: -2 * PI * ea, y: y - 0.22 * c0 - 0.2 * land, z: -back * ea}, lean: 0.25 * (c0 + land),
    legs: {l: [0.7 * (c0 + land) + 1.5 * tuck, 0.1, 1.3 * (c0 + land) + 2.0 * tuck], r: [0.7 * (c0 + land) + 1.5 * tuck, 0.1, 1.3 * (c0 + land) + 2.0 * tuck], k: 1},
    arms: {flex: u < 0.22 ? -0.6 * c0 : 2.8 * (1 - tuck * 0.4) * (1 - sm((u - 0.82) / 0.18)) + 0.4 * land, abd: 0.3, elbow: 0.3 + 0.8 * tuck, k: 1}};
};
/** the splits (forward/back), k = 0..1 down into it */
export const splits = (k: number, wob = 0): M => ({body: {y: -(HIP - 0.14) * k, rx: 0.05 * wob}, legs: {l: [PI / 2 * k, 0.05, 0], r: [-PI / 2 * k, 0.05, 0], k: 1},
  arms: {flex: 0.2, abd: mix(0.3, 1.45, k), elbow: 0.15, k: 1}, lean: -0.05 * k});
/** toprock: stepping in place, arms working, the body bouncing. t seconds, bpm */
export const toprock = (t: number, bpm = 120, k = 1): M => { const b = t * bpm / 60 * PI, s = Math.sin(b), c = Math.cos(b);
  return {body: {y: -0.06 * Math.abs(c) * k, ry: 0.25 * s * k}, legs: {l: [0.5 * Math.max(0, s), -0.1 + 0.25 * Math.max(0, -s), 0.7 * Math.max(0, s)], r: [0.5 * Math.max(0, -s), -0.1 + 0.25 * Math.max(0, s), 0.7 * Math.max(0, -s)], k},
    arms: {flex: 0.9 + 0.5 * c, abd: 0.5 + 0.3 * s, elbow: 1.3, k}, lean: 0.12 * k, look: -0.2 * s * k}; };
/** a freeze: one hand on the floor, body tipped, legs up (k = 0..1 into it) */
export const freeze = (k: number): M => ({body: {rz: -1.15 * k, y: -0.5 * k, py: 0.5}, legs: {l: [0.9 * k, 0.5 * k, 1.4 * k], r: [-0.2 * k, 0.4 * k, 0.3], k: 1},
  arms: {flex: 0.3, abd: mix(0.3, 1.6, k), elbow: 0.2, k: 1}, tilt: 0.5 * k});
/** fall over sideways (toward the character's right, -x local): u 0..1 */
export const topple = (u: number): M => { const e = u < 1 ? (u * u) : 1, b = u > 1 ? 0 : 0; void b;
  return {body: {rz: PI / 2 * e, py: 0, y: 0.17 * sm(e)}, arms: {flex: 0.6 * e, abd: 1.4 * e, elbow: 0.3, k: 1}, legs: {l: [0.1 * e, 0.2 * e, 0.2 * e], r: [0, 0, 0.1], k: 1}}; };
/** sit on the floor (legs out front) -> lie on the back: u 0..1 (0 = sitting, 1 = flat). `sit` 0..1 first drops to the floor */
export const lieDown = (sit: number, u: number): M => ({body: {rx: -PI / 2 * u, y: LIE * sit}, legs: {l: [PI / 2 * sit * (1 - u), 0.06, 0.1 * (1 - u)], r: [PI / 2 * sit * (1 - u), 0.06, 0.1 * (1 - u)], k: 1}});
/** a big full-body stretch (k 0..1) */
export const stretch = (k: number, t = 0): M => ({arms: {flex: 2.95, abd: 0.35 + 0.1 * Math.sin(t * 3), elbow: 0.15, k}, lean: -0.18 * k, nod: -0.3 * k, body: {y: 0.04 * k}});
/** a limp step cycle (one leg stiff): walk value for the gait + a hip dip */
export const limp = (t: number): M => ({body: {y: -0.05 * Math.max(0, Math.sin(t * 6)), rz: 0.08 * Math.sin(t * 6)}, lean: 0.25});
export {mix};
