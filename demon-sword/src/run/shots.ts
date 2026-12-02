// The lenses of "The Running Town", one per shot id (X = a fixed lens on a subject, R = lens and look both functions of
// the stage). Inside every shot the lens dollies in slowly. Medium shots: head, shoulders and the place behind (never a
// face filling the frame); inserts (a lace, a plaque, a glass, a tap) are the only close shots.
import type { Cam } from "../engine/core/View";
import { aim } from "../engine/core/rig";
import { clamp, lerp } from "../blocky/motion";
import type { V3 } from "../blocky/motion";
import { facePoint, heldWorld } from "../library/characters";
import { BF, humOf, LEO_P, PORCH_M, TRIP } from "./stage";
import type { Stage } from "./stage";
import { HG } from "./Props";
import { BWIN, PLAQUE } from "./Town3";
import { shot } from "./time";

export const PUSH = 0.045;
type Subj = (st: Stage, t: number) => V3;
type Lens =
  | { kind: "X"; pos: V3; subj: Subj; fov: number; face: number; push?: number; roll?: number }
  | { kind: "R"; lens: Subj; look: Subj; fov: number; push?: number; roll?: number };

export const head = (key: string, dy = 0): Subj => (st) => {
  const h = humOf(st, key);
  if (!h) return [0, 1, 0];
  const f = facePoint({ ...h.pose, bob: 0, headPitch: 0 }, h.s);
  return [f[0], f[1] + dy, f[2]];
};
const mid = (a: Subj, b: Subj, u = 0.5): Subj => (st, t) => {
  const p = a(st, t), q = b(st, t);
  return [lerp(p[0], q[0], u), lerp(p[1], q[1], u), lerp(p[2], q[2], u)];
};
const at = (p: V3): Subj => () => p;
const off = (s: Subj, o: V3): Subj => (st, t) => {
  const p = s(st, t);
  return [p[0] + o[0], p[1] + o[1], p[2] + o[2]];
};
const hand = (key: string, side: "L" | "R"): Subj => (st) => {
  const h = humOf(st, key);
  if (!h) return [0, 1, 0];
  return heldWorld(h.pose, side, h.s);
};
const walker = (key: string, dx: number, y: number, dz: number): Subj => (st) => {
  const h = humOf(st, key);
  if (!h) return [0, 1, 0];
  return [h.pose.x + dx, y, h.pose.z + dz];
};
const X = (pos: V3, subj: Subj, fov = 44, face = 0.5, o: { push?: number; roll?: number } = {}): Lens => ({ kind: "X", pos, subj, fov, face, ...o });
const R = (lens: Subj, look: Subj, fov = 44, o: { push?: number; roll?: number } = {}): Lens => ({ kind: "R", lens, look, fov, ...o });
const lp = (dx: number, y: number, dz: number): V3 => [LEO_P[0] + dx, y, LEO_P[1] + dz];
const B = (y: number) => BF + y;

export const LENSES: Record<string, Lens> = {
  // A, B: the rule; everybody runs
  A01: X([3.2, 2.6, 14.4], head("leo"), 46),
  A02: X([-0.6, 2.3, 15.6], head("suit"), 44),
  A03: X([-1.6, 2.1, 16.0], head("suit"), 46),
  B01: X([0.0, 0.45, 17.25], at([-8, 0.6, 18.5]), 50),
  B02: X([-3.0, 2.0, 16.6], at([1.5, 1.6, 18.4]), 44),
  B03: X([3.5, 2.1, 12.4], head("mail"), 46),
  B04: X([4.0, 1.7, 12.6], at([0, 1.0, 9.5]), 46),
  B05: X([3.0, 1.8, 15.8], head("r0"), 46),
  B06: X([-1.8, 1.7, 12.0], head("g0"), 46),
  // C: breakfast on treadmills; asleep on one
  C01: X([0.15, 1.62, -2.9], at([0.15, 1.5, 1.35]), 50),
  C02: X([2.1, 1.85, 0.4], head("leo"), 50),
  // D: the laziest kid
  D01: X([-0.8, 1.6, 16.2], head("leo"), 44),
  D02: X([0.8, 1.8, 15.7], mid(head("leo"), head("gran")), 46),
  D03: X([-0.2, 1.55, 16.2], head("leo"), 44),
  // E, F: five seconds tying a shoe
  E01: X(lp(-2.4, 1.6, -2.3), head("leo"), 46),
  E02: X(lp(-2.0, 1.25, -2.0), head("leo"), 46),
  E03: X(lp(-1.8, 1.1, -1.5), at(lp(-0.35, 0.4, -0.05)), 44, 0.5, { push: 0.03 }),
  E04: X(lp(-2.6, 1.4, -2.4), at(lp(0, 0.8, 0)), 48),
  F01: X(lp(-2.9, 1.8, -2.8), at(lp(0, 1.4, 0)), 48),
  F02: X(lp(-2.1, 2.0, -2.1), head("leo"), 44),
  F03: X(lp(-1.7, 2.05, -1.8), head("leo"), 40),
  F04: X(lp(-1.9, 0.55, -1.6), at(lp(0, 0.5, 0)), 46),
  F05: X(lp(-3.8, 1.7, -3.2), at(lp(0, 1.1, 0)), 46),
  // G: Mom and the sister
  G01: X(lp(-1.0, 1.95, -3.3), mid(head("mom"), head("leo"), 0.15), 48),
  G02: X([-4.6, 1.2, 16.0], head("sis"), 44),
  G03: X([-4.7, 2.8, 19.4], head("mom"), 44),
  G04: X([-4.3, 2.75, 19.5], head("mom"), 42),
  // H: the mayor never runs
  H01: X([23.0, 2.5, 15.9], at([44, 4, 14]), 40),
  H02: X([39.4, 2.7, 14.2], head("mayor"), 40),
  H03: X([31, 2.2, 15.5], at([42, 2.2, 14.8]), 44),
  H04: X([40.6, 2.8, 13.0], head("mayor"), 42),
  H04b: X([41.6, 2.7, 14.0], head("mayor"), 40),
  H05: X([40.2, 2.6, 15.6], head("mayor"), 44),
  H06: X([35.2, 2.2, 15.4], mid(head("leo"), at(PLAQUE), 0.6), 44),
  H06b: X([33.6, 2.35, PLAQUE[2]], at(PLAQUE), 44, 0.5, { push: 0.02 }),
  H07: X([37.6, 2.0, 13.4], head("leo"), 44),
  // J, K: night, the basement
  J01: X([31.5, 2.1, 15.4], mid(head("leo"), head("maya")), 44),
  J02: X([44, 2.8, 12.2], mid(head("leo"), head("maya")), 44),
  J03: R(walker("maya", 2.6, 1.7, -1.8), head("maya"), 44),
  J04: X([43.6, 2.5, 22.4], at([45.3, 2.0, 19.4]), 46),
  J05: X([45.55, 1.75, 19.45], at([HG.x, B(1.6), HG.z]), 50, 0.5, { push: 0.03 }),
  J06: X([47.5, B(1.9), 13.0], at([HG.x, B(1.6), HG.z]), 50),
  J06b: X([50.0, B(1.6), 15.6], at([HG.x, B(1.55), HG.z]), 36, 0.5, { push: 0.03 }),
  K01: X([17.2, 1.9, 12.0], head("woman"), 50),
  K02: X([49.2, B(1.4), 13.6], at([HG.x, B(2.6), HG.z]), 50),
  K03: X([47.6, B(2.1), 13.8], head("mayor"), 46),
  K04: X([51.4, B(1.5), 14.6], hand("mayor", "R"), 38, 0.5, { push: 0.03 }),
  K05: X([51.2, B(1.9), 19.2], head("mayor"), 44),
  K06: X([44.0, 2.3, 22.2], mid(head("leo"), head("maya")), 44),
  K07: X([51.0, B(1.9), 19.3], head("mayor"), 44),
  // L, M: Maya trips; the mayor sees them
  L01: X([TRIP[0] - 2.6, 2.4, TRIP[1] - 2.2], at([TRIP[0], 1.6, TRIP[1]]), 48),
  L02: X([TRIP[0] - 1.8, 2.5, TRIP[1] - 1.6], at([TRIP[0], 1.45, TRIP[1]]), 44),
  L03: X([TRIP[0] - 2.2, 2.4, TRIP[1] + 1.45], head("maya"), 46),
  L04: X([51.1, B(1.6), 15.0], hand("mayor", "R"), 42, 0.5, { push: 0.02 }),
  M01: X([48.2, B(2.05), 18.4], head("mayor"), 44),
  M02: X([48.8, B(2.0), 17.9], head("mayor"), 40),
  M03: X([46.9, B(2.7), 19.0], head("mayor"), 44),
  M04: X([39.6, 2.1, 18.6], mid(head("leo"), head("maya")), 46),
  // N: the whole town runs
  N01: X([3.5, 2.0, 15.0], mid(head("leo"), head("maya")), 46),
  N02: X([4.6, 2.2, 5.6], head("leo"), 46),
  N03: X([-8.8, 1.6, 8.7], head("maya"), 46),
  N04: X([4.8, 2.2, 12.8], at([2.6, 1.4, 7.4]), 50),
  N05: X([22, 6.5, 14.2], at([6, 1.0, 14]), 50),
  N06: R(walker("p2", 4.0, 1.9, 2.5), head("p2"), 46),
  N07: R(walker("g5", 3.6, 1.8, -2.4), head("g5"), 46),
  N08: X([16, 0.45, 13.8], at([10, 0.5, 14]), 52),
  N09: X([45.2, 3.4, 12.0], at([38, 1.2, 14]), 50),
  // P: the mayor can't run; the hourglass falls
  P01: X([39.4, 2.8, 13.4], head("mayor"), 44),
  P02: X([41.0, 1.8, 15.6], at([PORCH_M[0], 2.1, PORCH_M[1]]), 44),
  P03: X([39.8, 2.7, 13.6], at([43.8, 2.6, 15.1]), 46),
  P04: X([52.0, B(2.1), 11.4], at([HG.x + 1.0, B(1.4), HG.z]), 52),
  P05: X([49.0, B(2.3), 12.2], at([HG.x - 1.0, B(1.1), HG.z]), 54),
  // Q, R, S: sunrise
  Q01: X([21, 2.4, 13.6], at([40, 12, 14]), 56),
  Q01b: X([0, 3.5, 12], at([3, 14, 22]), 62),
  Q02: X([-4, 4.0, 13.0], at([8, 1.2, 14]), 52),
  R01: X([3.6, 1.8, 16.6], head("leo"), 46),
  R02: X([5.0, 1.7, 15.9], head("maya"), 46),
  R03: X([6.4, 1.8, 17.8], head("gran"), 44),
  S01: X([39.2, 3.0, 13.0], head("mayor"), 48),
  S02: X([40.0, 2.6, 14.0], head("mayor"), 44),
  // T, U: the next day
  T01: X([4.2, 1.9, 15.8], head("mayor"), 46),
  T02: X([3.0, 2.0, 16.6], head("mayor"), 40),
  U01: X([0.5, 1.6, 16.4], head("leo"), 46),
  U02: X([2.8, 1.5, 15.8], off(head("leo"), [0, -0.3, 0]), 48),
};
void BWIN;

export const camFor = (id: string, t: number, st: Stage): Cam => {
  const s = shot(id);
  const L = LENSES[id];
  if (!L) throw new Error(`no lens for ${id}`);
  const tau = t - s.t;
  const k = Math.max(0.35, 1 - (L.push ?? PUSH) * tau);
  const roll0 = L.roll ?? 0;
  const roll = lerp(roll0, roll0 + (hashRoll(id) - 0.5) * 1.4, clamp((t - s.t) / Math.max(0.2, s.end - s.t)));
  if (L.kind === "X") {
    const subj = L.subj(st, t);
    const pos: V3 = [subj[0] + (L.pos[0] - subj[0]) * k, subj[1] + (L.pos[1] - subj[1]) * k, subj[2] + (L.pos[2] - subj[2]) * k];
    return { ...aim(pos, subj, L.fov, L.face), roll };
  }
  const look = L.look(st, t);
  const p0 = L.lens(st, t);
  const pos: V3 = [look[0] + (p0[0] - look[0]) * k, look[1] + (p0[1] - look[1]) * k, look[2] + (p0[2] - look[2]) * k];
  return { pos, look, fov: L.fov, roll };
};
const hashRoll = (id: string) => {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997;
  return h / 997;
};
