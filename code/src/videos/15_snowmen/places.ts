// 15 THE SNOWMEN: where and when things happen on Holly Lane (world metres, real seconds).
import {SHOT_REAL as R, WORDS} from './timeline';
import {hollyLots, lotById, lotW, snowmanSpot, type HLot, type V3} from '../../engine/kits/snowmen/town';
import type {SnowP, SnowKind, SnowHat} from '../../engine/kits/snowmen/snowman';
export const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
export const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
export const L3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
/** first word matching re at or after t0 (start time) */
export const wordAt = (re: RegExp, t0 = 0) => { const w = WORDS.find((q) => q[1] >= t0 - 0.05 && re.test(q[0])); return w ? w[1] : t0; };
const PI = Math.PI;
export const LEO = lotById('leo'), MIA = lotById('mia');
/** the main street lots that have a snowman (both rows of Holly Lane) */
export const MAIN = hollyLots().filter((L) => L.row === 'mn' || L.row === 'ms');
const SCARVES = ['#c83a32', '#2a5a8a', '#e8b040', '#3a7a4a', '#7a4a8a', '#e8e0d0', '#d86a3a', '#2a2a34', null, null];
const HATS: SnowHat[] = ['top', 'beanie', 'none', 'bucket', 'beanie', 'top', 'none'];
export type Guard = {L: HLot; kind: SnowKind; s: number; seed: number; spot: V3; side: 1 | -1; scarf: string | null; hat: SnowHat; hatCol: string};
export const GUARDS: Guard[] = MAIN.map((L) => { const i = L.idx, side = (L.drive > 0 ? -1 : 1) as 1 | -1;
  const kind: SnowKind = L.id === 'leo' ? 'puddle' : L.id === 'twins' ? 'twins' : L.id === 'pike' ? 'pike' : L.id === 'bakery' ? 'baker' : L.id === 'hall' ? 'mayor' : 'classic';
  const s = kind === 'mayor' ? 4.6 : kind === 'classic' ? 0.88 + rnd(i) * 0.22 : 1;
  return {L, kind, s, seed: i * 7 + 3, spot: snowmanSpot(L, kind === 'mayor' ? 0.5 : 0.68, side), side,
    scarf: kind === 'classic' ? (L.id === 'mia' ? null : SCARVES[i % SCARVES.length]) : kind === 'puddle' ? '#a83a2a' : kind === 'pike' ? '#5a3a5a' : null,
    hat: kind === 'classic' ? HATS[(i * 3) % HATS.length] : (undefined as unknown as SnowHat), hatCol: ['#c83a32', '#2a5a8a', '#3a7a4a', '#e8b040'][i % 4]}; });
export const guardOf = (id: string) => GUARDS.find((g) => g.L.id === id)!;
// ------------------------------------------------------------------ last night (the hook): turn around, hop to the door, go in
export const T_TURN = wordAt(/^turned/, R.a_turn) - 0.1, T_WALK = wordAt(/^walked/, R.a_inside - 0.6) - 0.25, T_DOORS = T_TURN + 0.6;
const HOP_V = 2.3;
/** the hop path to the front door: spot -> in front of the path -> up the porch -> through the door, 1.2 m inside */
export const doorPath = (g: Guard): V3[] => { const L = g.L, out = -L.d / 2, steps = L.porch ? 2.4 : 0.6;
  return [g.spot, [...lotW(L, 0, 0.07, out - steps - 0.9)] as V3, [...lotW(L, 0, 0.5, out - 0.35)] as V3, [...lotW(L, 0, 0.5, out + 1.3)] as V3]; };
const plen = (P: V3[]) => P.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - P[i][0], p[2] - P[i][2]), 0);
const along = (P: V3[], d: number): {p: V3; dir: number} => { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  if (d <= l || i === P.length - 1) { const u = Math.min(1, d / Math.max(1e-6, l)); return {p: L3(a, b, u), dir: Math.atan2(b[0] - a[0], b[2] - a[2])}; } d -= l; } return {p: P[0], dir: 0}; };
/** a guard's state at time t (night of the hook). stays = the Puddle (and the mayor, too big for a door) */
export function guardAt(g: Guard, t: number): SnowP & {gone: boolean; inT: number} {
  const L = g.L, faceSt = L.ry + PI, stay = g.kind === 'puddle' || g.kind === 'mayor', j = rnd(L.idx + 5) * 0.18;
  const base: SnowP = {p: g.spot, ry: faceSt, s: g.s, kind: g.kind, t, seed: g.seed, scarf: g.scarf, hat: g.hat, hatCol: g.hatCol};
  const P = doorPath(g), len = plen(P), inT = T_WALK + j + (len - 1.3) / HOP_V;
  if (stay || t < T_TURN + j) return {...base, gone: false, inT};
  // the turn: head first (0.35 s), the body follows (0.6 s)
  const tu = t - T_TURN - j, first = along(P, 0).dir, target = first - faceSt, tt = Math.atan2(Math.sin(target), Math.cos(target));
  const body = sm((tu - 0.25) / 0.6) * tt, head = sm(tu / 0.35) * tt - body;
  if (t < T_WALK + j) return {...base, turn: body, headTurn: head, gone: false, inT};
  const d = (t - T_WALK - j) * HOP_V, a = along(P, d), mv = sm((t - T_WALK - j) / 0.2);
  return {...base, p: a.p, ry: a.dir, turn: 0, headTurn: 0, walk: d, moving: mv * (d < len ? 1 : 0), gone: d > len, inT};
}
/** the front doors open by themselves (from T_DOORS), shut a beat after their snowman is in */
export const doorOpen = (L: HLot, t: number) => { const g = GUARDS.find((q) => q.L === L); if (!g || g.kind === 'puddle' || g.kind === 'mayor') return 0;
  const j = rnd(L.idx + 5) * 0.18, s = guardAt(g, t); return 1.35 * sm((t - T_DOORS - j) / 0.7) * (1 - sm((t - s.inT - 0.4) / 0.6)); };
