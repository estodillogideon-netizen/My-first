// The lenses of "The Game Town", one per shot id (X = a fixed lens on a subject, R = lens and look both functions of
// the stage). Inside every shot the lens dollies in slowly. Medium shots: head, shoulders and the place behind (never a
// face filling the frame); inserts (a lace, a plaque, a glass, a tap) are the only close shots.
import type { Cam } from "../engine/core/View";
import { aim } from "../engine/core/rig";
import { clamp, lerp } from "../blocky/motion";
import type { V3 } from "../blocky/motion";
import { facePoint, heldWorld } from "../library/characters";
import { humOf } from "./stage";
import type { Stage } from "./stage";
import { ARC_X } from "./City";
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

export const LENSES: Record<string, Lens> = {
  // A, B: the rule
  A01: X([2.6, 2.1, 4.6], at([-8, 1.2, 6.8]), 48),
  A02: X([-2.5, 1.8, 3.8], at([-6, 1.2, 6.6]), 46),
  A03: X([-6.6, 1.7, 4.2], head("k30"), 44),
  A04: X([-7.6, 1.85, 5.2], off(head("k30"), [0, 0.45, 0]), 34, 0.5, { push: 0.02 }),
  B01: X([2.4, 1.5, -1.0], head("k31"), 50),
  B02: X([2.0, 1.85, 1.9], head("mom"), 44),
  B03: X([-2.9, 1.5, 0.3], at([-0.6, 1.0, 1.6]), 46),
  B04: X([0.7, 1.65, -2.2], head("max"), 44),
  B05: X([-0.6, 1.5, -3.1], head("k1"), 42),
  B06: X([-0.2, 1.6, -3.2], head("k1"), 46),
  B07: X([3.2, 2.2, -3.6], at([0, 1.4, 0]), 54),
  B08: X([-2.6, 1.9, 0.6], at([0, 1.3, 2.12]), 48),
  B09: X([70, 2.4, -4.2], at([75, 1.5, -12.5]), 50),
  // C, D: Max; Brick
  C01: X([75.2, 1.9, -9.2], head("max"), 44),
  C02: X([79.8, 2.0, -11.2], head("max"), 46),
  C03: X([8.2, 1.7, 1.3], at([-14, 1.5, 0]), 36),
  D01: X([-8.0, 1.7, 0.6], head("brick"), 42),
  D02: X([62, 5, 6], at([76, 5, -16]), 52),
  D03: X([-5.6, 1.6, 0.6], head("brick"), 44),
  D04: X([-5.6, 1.7, 1.5], mid(head("brick"), head("k50")), 52),
  // E, F: the shove; asleep; Brick comes for Max
  E01: X([0.4, 1.8, 1.6], mid(head("brick"), head("k51")), 50),
  E02: X([0.2, 1.75, 1.6], head("brick"), 44),
  E03: X([3.6, 2.4, -3.8], at([0, 1.0, 0.8]), 54),
  E04: X([3.5, 1.7, 0.5], head("brick"), 42),
  E05: X([0.6, 2.6, 0.9], off(head("brick"), [0, 0.75, 0]), 38),
  F01: X([2.2, 1.65, -0.9], at([4.4, 1.0, 1.4]), 46),
  F02: X([3.2, 1.5, -0.8], head("max"), 44),
  F03: X([3.4, 1.2, -0.6], head("max"), 46),
  // G: Zoe
  G01: X([2.9, 1.45, -1.2], mid(head("zoe"), head("max")), 48),
  G02: X([5.6, 1.5, 0.6], head("zoe"), 42),
  G03: X([3.0, 1.45, -1.3], mid(head("zoe"), head("max")), 48),
  // H, J: the arcade
  H01: X([0, 1.6, 4.6], mid(head("max"), head("zoe")), 46),
  H02: X([3.0, 2.2, 2.0], at([ARC_X, 2.2, 8.4]), 48),
  H03: X([0.8, 1.6, -5.0], mid(head("max"), head("zoe")), 48),
  H04: X([0.3, 1.8, -1.4], at([0, 1.4, -8.2]), 44),
  H05: X([1.3, 1.5, -7.9], mid(head("max"), head("zoe")), 46),
  H06: X([0, 1.95, -5.7], at([0, 1.5, -7.77]), 40, 0.5, { push: 0.02 }),
  J01: X([0.1, 1.45, -3.2], at([0.1, 1.3, -6.7]), 44),
  J02: X([1.0, 1.6, -3.8], at([0, 1.4, -7.8]), 46),
  J03: X([-0.4, 1.5, -3.4], at([0.1, 1.3, -6.7]), 44),
  J04: X([1.3, 1.5, -7.95], mid(head("max"), head("zoe")), 48),
  J05: X([-1.2, 1.05, -7.7], head("max"), 46),
  J06: X([0.15, 1.4, -3.6], at([0.1, 1.3, -6.7]), 42),
  J07: X([0.1, 1.3, -4.6], at([0.05, 1.15, -6.45]), 40, 0.5, { push: 0.02 }),
  // K, L: the biggest combo in history
  K01: X([75.6, 2.4, -13.0], mid(head("max"), head("zoe")), 50),
  K02: X([-0.6, 1.5, 0.4], mid(head("max"), head("zoe")), 44),
  K03: X([-0.6, 1.5, 0.9], mid(head("max"), head("k60")), 50),
  K04: X([-1.0, 1.5, -0.6], mid(head("zoe"), head("k61")), 48),
  K05: X([3.4, 1.5, -1.6], mid(head("k62"), head("k63")), 48),
  K06: X([14, 2.4, 0], at([0, 1.3, 0]), 50),
  L01: X([3.6, 2.4, -3.8], at([0, 1.0, 0.8]), 54),
  L02: X([-13, 2.2, 0.8], at([0, 1.4, 0]), 48),
  L03: X([12.5, 2.0, -0.9], at([0, 1.5, 0]), 46),
  L04: X([-2, 2.6, 1.9], at([2, 1.4, 0]), 54),
  // M, N: Brick walks in; the truth; the high five
  M01: X([-8.5, 1.5, 0.4], head("brick"), 40),
  M02: X([-11.5, 1.6, 0.6], head("brick"), 42),
  M03: X([-8.2, 1.65, 0.9], head("brick"), 42),
  M04: X([-10.2, 2.4, 0.5], off(head("brick"), [0, 0.75, 0]), 34),
  M04b: X([-10.6, 1.7, -1.1], off(head("brick"), [0, 0.25, 0]), 44),
  M05: X([-10.2, 2.4, 0.5], off(head("brick"), [0, 0.75, 0]), 34),
  M06: X([-11.0, 1.6, -0.9], head("brick"), 40),
  N01: X([-9.0, 2.2, 1.2], head("brick"), 48),
  N02: X([-12.6, 1.1, 1.3], at([-13.2, 0.95, 0.2]), 40),
  N03: X([-14.6, 1.75, -1.2], head("max"), 42),
  N05: X([-10.6, 1.6, 1.2], head("brick"), 42),
  N06: X([-10.6, 1.55, 1.55], at([-12.8, 1.35, 0.05]), 50),
  // P, Q, R: x1000; the light; the end
  P01: X([-8.5, 2.2, 0.9], at([-12.4, 1.6, 0]), 54),
  P02: X([60, 4, 8], at([75, 7, -16]), 56),
  Q01: X([74.6, 2.8, -5.8], at([75, 1.6, -12.4]), 52),
  Q02: X([74.9, 2.1, -8.2], mid(head("brick"), head("max"), 0.3), 50),
  R01: X([9.5, 1.7, 1.2], mid(head("max"), head("zoe")), 46),
  R02: X([ARC_X + 2.7, 1.55, 3.4], mid(head("max"), head("zoe")), 48),
};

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
void hand; void walker; void R;
