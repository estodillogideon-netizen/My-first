// 23 THE WEATHER MAN: small maths shared by the beats.
export type V3 = [number, number, number];
export const PI = Math.PI;
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
/** rises over a, holds, falls over b (starting at t0) */
export const bell = (t: number, t0: number, a: number, b: number, hold = 0) => sm((t - t0) / a) * (1 - sm((t - t0 - a - hold) / b));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * cl(u);
export const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
export const hash = (i: number) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
/** yaw (rad) from p to q */
export const yawTo = (p: V3, q: V3) => Math.atan2(q[0] - p[0], q[2] - p[2]);
/** head yaw relative to the body, clamped */
export const lookAt = (p: V3, ry: number, q: V3, lim = 1.2) => { let a = Math.atan2(q[0] - p[0], q[2] - p[2]) - ry; while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return Math.max(-lim, Math.min(lim, a)); };
