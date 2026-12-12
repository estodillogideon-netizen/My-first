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

// ------------------------------------------------------------------ the mornings (e_*): every morning the guards were a little closer
import {winSlots, YARD_Y} from '../../engine/kits/snowmen/town';
/** the creep line of a guard: from its spot to under its nearest lower front window (0.55 m off the wall) */
export const creepEnd = (g: Guard): V3 => { const s = winSlots(g.L.w)[g.side > 0 ? 1 : 0]; return lotW(g.L, s.lx, YARD_Y, -g.L.d / 2 - (g.kind === 'mayor' ? 3 : 0.55)); };
export const creepPos = (g: Guard, k: number): V3 => L3(g.spot, creepEnd(g), k);
/** how far along its creep line every guard is at time t (0 = its spot, 1 = nose on the window) */
export function creepK(t: number): number {
  if (t < R.e_closer) return 0;
  if (t < R.e_steps) return 0.3 * sm((t - R.e_closer - 0.4) / 2.6);
  if (t < R.e_prints) { const a = wordAt(/^step/, R.e_steps), b = wordAt(/^two/, R.e_steps); return 0.3 + 0.12 * sm((t - a + 0.1) / 0.25) + 0.12 * sm((t - b + 0.1) / 0.25); }
  if (t < R.e_noses) return 0.82;
  if (t < R.e_ours) return 1;
  return 0.82;
}
/** e_*: are they facing the house yet? (from e_prints on) */
export const creepFacesHouse = (t: number) => t >= R.e_prints;
/** the day guard (a..e): at its creep point; the puddle never moves */
export function dayGuard(g: Guard, t: number): SnowP {
  const k = g.kind === 'puddle' || g.kind === 'mayor' ? 0 : creepK(t), p = creepPos(g, k), house = creepFacesHouse(t) && k > 0;
  const step = t >= R.e_steps && t < R.e_prints ? (() => { const a = wordAt(/^step/, R.e_steps), b = wordAt(/^two/, R.e_steps), u = Math.max(sm((t - a + 0.1) / 0.25) * (1 - sm((t - a - 0.2) / 0.2)), sm((t - b + 0.1) / 0.25) * (1 - sm((t - b - 0.2) / 0.2))); return u; })() : 0;
  return {p, ry: house ? Math.atan2(creepEnd(g)[0] - g.spot[0], creepEnd(g)[2] - g.spot[2]) : g.L.ry + PI, s: g.s, kind: g.kind, t, seed: g.seed, scarf: g.scarf, hat: g.hat, hatCol: g.hatCol,
    walk: step * 0.21, moving: step, lean: house && k > 0.95 ? 0.12 : 0};
}
// ------------------------------------------------------------------ the longest night (f_*): turn at "turned", hop to the doors at "walked", doors open at "opened"
export const F_TURN = wordAt(/^turned/, R.f_midnight) - 0.1, F_WALK = wordAt(/^walked/, R.f_walk) - 0.2, F_DOORS = wordAt(/^opened/, R.f_doors) - 0.35;
const NIGHT_K = 0.5;
export function nightGuard(g: Guard, t: number): SnowP & {gone: boolean; inT: number} {
  const L = g.L, faceSt = L.ry + PI, stay = g.kind === 'mayor', j = rnd(L.idx + 9) * 0.12, start = g.kind === 'puddle' ? g.spot : creepPos(g, NIGHT_K);
  const base: SnowP = {p: start, ry: faceSt, s: g.s, kind: g.kind, t, seed: g.seed, scarf: g.scarf, hat: g.hat, hatCol: g.hatCol};
  const P = [start, ...doorPath(g).slice(1)], len = plen(P), v = g.kind === 'puddle' ? 0.35 : HOP_V * 0.9;
  // they wait at the porch until the doors open, then go in
  const porch = len - 1.3 - 0.9, tPorch = F_WALK + j + porch / v, inT = Math.max(tPorch, F_DOORS + 0.25 + j) + 2.2 / v;
  if (stay || t < F_TURN + j) return {...base, gone: false, inT};
  const tu = t - F_TURN - j, first = along(P, 0).dir, target = first - faceSt, tt = Math.atan2(Math.sin(target), Math.cos(target));
  const body = sm((tu - 0.15) / 0.45) * tt, head = sm(tu / 0.25) * tt - body;
  if (t < F_WALK + j) return {...base, turn: body, headTurn: head, gone: false, inT};
  let d = (t - F_WALK - j) * v; if (g.kind === 'puddle') d = Math.min(d, 1.1);   // the Puddle: too melted - it barely gets off its spot
  else if (d > porch) d = t < F_DOORS + 0.25 + j ? porch : porch + (t - Math.max(tPorch, F_DOORS + 0.25 + j)) * v;
  const a = along(P, d), mv = g.kind === 'puddle' ? 0.25 * (1 - sm((d - 0.9) / 0.2)) : (d < len ? 1 : 0) * (t < F_DOORS + 0.25 + j && d >= porch - 1e-6 ? 0 : 1);
  return {...base, p: a.p, ry: a.dir, turn: 0, headTurn: 0, walk: d, moving: mv * sm((t - F_WALK - j) / 0.2), gone: d > len, inT};
}
export const nightDoor = (L: HLot, t: number) => { const g = GUARDS.find((q) => q.L === L); if (!g || g.kind === 'mayor' || g.kind === 'puddle') return 0;
  const j = rnd(L.idx + 9) * 0.12, s = nightGuard(g, t); return 1.35 * sm((t - F_DOORS - j) / 0.8) * (1 - sm((t - s.inT - 0.5) / 0.6)); };
// ------------------------------------------------------------------ this morning (g_*): a new snowman in every yard, in the neighbours' hats and scarves
const KNIT = ['#f2ece0', '#c83a32', '#2a5a8a', '#e8b040', '#3a7a4a', '#d86a9a', '#6a4a8a', '#2a2a2a', '#d87a3a', '#4a8aa8'];
export function newGuard(g: Guard, t: number): SnowP {
  const i = g.L.idx, mia = g.L.id === 'mia';
  return {p: g.kind === 'puddle' ? puddleAfter() : g.spot, ry: g.L.ry + PI, s: g.kind === 'mayor' ? g.s : 0.95 + rnd(i + 2) * 0.12, kind: g.kind === 'puddle' ? 'puddle' : g.kind === 'mayor' ? 'mayor' : 'classic',
    t, seed: g.seed + 50, scarf: mia ? '#f07aa8' : g.kind === 'puddle' ? '#a83a2a' : KNIT[(i * 3 + 1) % KNIT.length], scarf2: mia ? '#ffffff' : KNIT[(i * 7 + 4) % KNIT.length],
    hat: g.kind === 'puddle' || g.kind === 'mayor' ? undefined : mia ? 'none' : (['beanie', 'beanie', 'none', 'beanie', 'top'] as SnowHat[])[i % 5], hatCol: KNIT[(i * 5 + 2) % KNIT.length], arms: 'down'};
}
/** where the Puddle stopped on the longest night (1.1 m off its spot, toward the door) */
export const puddleAfter = (): V3 => { const g = guardOf('leo'), P = doorPath(g); return along(P, 1.1).p; };
export { along, plen };
// ------------------------------------------------------------------ people walking home into their front doors (b_night, i_mom ...)
export type Walk = {L: HLot; from: V3; t0: number; v: number};
export const walkPath = (w: Walk): V3[] => { const L = w.L, out = -L.d / 2, steps = L.porch ? 2.4 : 0.6;
  return [w.from, [...lotW(L, 0, 0.07, out - steps - 0.9)] as V3, [...lotW(L, 0, 0.5, out - 0.35)] as V3, [...lotW(L, 0, 0.5, out + 1.3)] as V3]; };
export function walkAt(w: Walk, t: number) { const P = walkPath(w), len = plen(P), d = Math.max(0, Math.min(len, (t - w.t0) * w.v)), a = along(P, d), arrive = w.t0 + (len - 1.3) / w.v;
  return {p: a.p, ry: a.dir, d, moving: t > w.t0 && d < len ? 1 : 0, gone: d >= len, arrive}; }
export const walkDoor = (w: Walk, t: number) => { const a = walkAt(w, 0).arrive; return 1.3 * sm((t - a + 1.0) / 0.45) * (1 - sm((t - a - 0.55) / 0.5)); };
/** Leo's and Mia's upstairs windows (they face each other across Holly Lane) */
export const LEO_WIN = 3, MIA_WIN = 2;
export const winCentre = (L: HLot, slot: number): V3 => { const s = winSlots(L.w)[slot]; return lotW(L, s.lx, (s.y0 + s.y1) / 2, -L.d / 2); };
