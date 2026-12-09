// 11 THE 3 AM BUS — where things are + poses per shot (shared by set.tsx and takes.ts so the cameras frame the real pose).
// World: Pine Hollow (kits/bustown/town): Maple Street runs along x at z 0 (road |z| < 4). North row fronts at z +12 (Eli's house = KaiHouse at x 0),
// south row at z -12. The bus drives -x in the north lane (z +2, ry = PI): its door side (local -z) faces the north houses.
import {lots, windowSpot, type Lot} from '../../engine/kits/bustown/town';
import {BUS} from '../../engine/kits/bustown/bus';
import {SHOT_REAL as R, WORDS} from './timeline';

export type V3 = [number, number, number];
export const PI = Math.PI;
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const yawTo = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
export const wordsAt = (re: RegExp, t0 = 0, t1 = 1e9) => WORDS.filter((w) => re.test(w[0]) && w[1] >= t0 && w[1] <= t1).map((w) => w[1]);
export const talkAt = (t: number, a: number, b: number) => { if (t < a || t > b) return 0; const w = WORDS.find((q) => t >= q[1] && t <= q[2] + 0.02); return w ? 0.25 + 0.5 * Math.abs(Math.sin((t - w[1]) * 17)) : 0; };

// ---------------------------------------------------------------- the bus
export const BUS_Z = 2.0, BUS_RY = PI;
/** the door (local x 3.95) stands at world x = bus.x - 3.95 */
export const DOOR_DX = (BUS.door[0] + BUS.door[1]) / 2;
/** THE HOOK: the bus creeps down Maple St (4.8 m/s), brakes and stops with its door at the neighbours' gate (house x -15) */
export const HOOK_LOT: Lot = lots().find((L) => L.side > 0 && Math.abs(L.x + 15) < 1)!;
export const HOOK_STOP = HOOK_LOT.x + DOOR_DX;
const V0 = 4.8, T_BRAKE = 6.8, T_STOP = 8.9, BRAKE_D = V0 * (T_STOP - T_BRAKE) / 2, X0 = HOOK_STOP + V0 * T_BRAKE + BRAKE_D;
/** bus x during the hook (story seconds) */
export function hookBusX(t: number) {
  if (t <= T_BRAKE) return X0 - V0 * t;
  const u = Math.min(t, T_STOP) - T_BRAKE, D = T_STOP - T_BRAKE; return X0 - V0 * T_BRAKE - (V0 * u - V0 * u * u / (2 * D));
}
/** distance driven (wheel roll) */
export const hookRoll = (t: number) => X0 - hookBusX(t);
export const hookBus = (t: number): V3 => [hookBusX(t), 0, BUS_Z];
/** the hook door: folds open 0.4 s after "never" */
export const hookDoor = (t: number) => sm((t - (wordsAt(/^never$/i, R.h_never - 0.5, R.h_never + 1.5)[0] ?? R.h_never) - 0.15) / 1.1);
/** the hands press onto the glass one by one through "pressed against every window" */
export const hookHands = (t: number) => cl((t - R.h_hands - 0.3) / 2.2);
/** the neighbour boy steps up to his upstairs window (slot 3) as the bus stops; his mother drags him back + the light goes out on "never go outside" */
export const WIN_SLOT = 3;
export const winSpot = () => windowSpot(HOOK_LOT, WIN_SLOT);
