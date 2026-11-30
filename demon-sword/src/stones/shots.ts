// The lenses of "The Lie Stones", one per shot id (X = a fixed lens on a subject, R = lens and look both functions of
// the stage). Inside every shot the lens dollies in slowly. Medium shots: the head, the shoulders and the place behind
// (never a face filling the frame); inserts (a stone, a hand, a pocket) are the only close shots.
import type { Cam } from "../engine/core/View";
import { aim } from "../engine/core/rig";
import { clamp, lerp } from "../blocky/motion";
import type { V3 } from "../blocky/motion";
import { facePoint, heldWorld } from "../library/characters";
import { BOY_W, DAD_CAR, DAD_W, HIDE_BOY, humOf, K_ST, LIAR_P, LIT_P, PACK_N, STEPS_X, THROW_P } from "./stage";
import type { Stage } from "./stage";
import { CAR } from "./Sets";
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
/** between a head and the words over it (frames both) */
export const hw = (key: string): Subj => (st, t) => {
  const h = humOf(st, key);
  if (!h) return [0, 1, 0];
  const p = head(key)(st, t);
  return [p[0], p[1] + (0.1), p[2]];
};
export const facingOf = (st: Stage, key: string): number | null => {
  const h = humOf(st, key);
  return h ? h.pose.yaw + h.pose.headYaw * 0.6 : null;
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
/** a point moving from a to b over the shot */
const sweep = (id: string, a: V3, b: V3, e = 1): Subj => (_st, t) => {
  const s = shot(id);
  const u = clamp((t - s.t) / Math.max(0.2, s.end - s.t));
  const k = e === 1 ? u : 1 - Math.pow(1 - u, e);
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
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
const dw = (dx: number, y: number, dz: number): V3 => [DAD_W[0] + dx, y, DAD_W[1] + dz];

export const LENSES: Record<string, Lens> = {
  // A: the rule
  A01: X([K_ST[0] - 5.6, 1.7, K_ST[1] + 0.4], at([K_ST[0] + 1.2, 1.9, K_ST[1] - 0.1]), 42, 0.5),
  A02: X([0.0, 1.6, 16.4], mid(head("liar"), head("listener")), 44, 0.5),
  A03: X([LIAR_P[0] + 0.65, 1.4, LIAR_P[1] + 1.45], at([LIAR_P[0] + 0.1, 1.1, LIAR_P[1] + 0.2]), 40, 0.5, { push: 0.03 }),
  A04: X([THROW_P[0] + 1.7, 1.55, THROW_P[1] - 2.8], head("thrower"), 46, 0.5),
  A05: X([THROW_P[0] + 0.7, 1.55, THROW_P[1] - 2.0], mid(head("thrower"), hand("thrower", "R"), 0.45), 42, 0.5),
  // B
  B01: X([1.7, 1.45, 2.3], mid(head("little"), head("lmom"), 0.4), 46, 0.5),
  B01b: X([LIT_P[0] + 0.55, 0.95, LIT_P[1] - 1.75], head("little"), 44, 0.5),
  B02: X([LIT_P[0] + 0.55, 0.72, LIT_P[1] - 0.95], at([LIT_P[0] + 0.08, 0.45, LIT_P[1] - 0.12]), 40, 0.5, { push: 0.03 }),
  B03: X([0.2, 1.5, 1.8], at([-0.6, 1.0, -3.6]), 46, 0.5),
  B04: X([-8.5, 1.7, 14.9], at([2.0, 1.7, 14.6]), 42, 0.5),
  // C: Dad
  C01: R(walker("dad", -4.4, 1.7, 1.6), head("dad"), 44),
  C02: R(walker("dad", 2.4, 2.0, 0.6), walker("dad", 0, 1.55, 0), 44),
  C03: R(walker("dad", -2.4, 1.8, 0.8), head("dad"), 42),
  // D: the garage, the steps
  D01: X([DAD_CAR[0] - 1.9, 1.6, DAD_CAR[1] - 2.7], mid(head("dad"), at([CAR[0] + 1.2, 1.0, CAR[2]]), 0.35), 46, 0.5),
  D02: X([DAD_CAR[0] - 0.6, 1.25, DAD_CAR[1] - 3.3], mid(head("dad"), at([CAR[0] + 1.7, 0.8, CAR[2]]), 0.5), 46, 0.5),
  D02b: X([DAD_CAR[0] - 2.4, 1.65, DAD_CAR[1] - 1.5], head("dad"), 44, 0.5),
  D03: X([STEPS_X - 0.6, 2.7, 19.25], head("dad"), 48, 0.5),
  D04: X([STEPS_X - 1.9, 1.85, 18.7], head("dad"), 44, 0.5),
  // E, F: the bedroom
  E01: X([-1.85, 1.75, -2.1], mid(head("dad"), head("boy"), 0.35), 50, 0.5),
  E02: X([-1.45, 2.15, -0.45], at([-1.45, 0.8, -1.35]), 48, 0.5),
  E03: X([-1.7, 1.7, -2.12], head("dad"), 46, 0.5),
  E03b: X([-1.45, 1.65, -1.95], head("dad"), 42, 0.5),
  E04: X([0.45, 1.8, 0.55], at([-0.45, 1.25, -0.25]), 42, 0.5, { push: 0.03 }),
  E05: X([-1.2, 2.05, -0.5], at([-1.45, 0.8, -1.35]), 46, 0.5),
  F01: X([-1.45, 2.1, -0.2], at([-1.45, 0.8, -1.35]), 50, 0.5),
  F02: X([-4.5, 1.3, 13.8], at([4.5, 1.2, 14.8]), 42, 0.5),
  // F: the valley
  F03: R(walker("dad", 0.7, 2.2, 3.6), head("dad"), 44),
  F04: X([3.7, 1.45, 16.9], at([0.0, 1.6, 15.0]), 46, 0.5),
  F05: X([-2.6, 2.6, 9.4], mid(head("dad"), head("boy"), 0.35), 46, 0.5),
  // G: the wall
  G01: X(dw(2.0, 6.7, 2.4), at(dw(0, 6.5, -0.15)), 46, 0.5),
  G01b: X(dw(1.5, 6.5, 2.1), at(dw(0.5, 5.6, 0.6)), 46, 0.5),
  G02: X(dw(1.1, 7.7, 0.8), at(dw(0, 7.2, -1.2)), 42, 0.5, { push: 0.03 }),
  G03: X(dw(0.9, 6.5, 2.6), head("boy"), 44, 0.5),
  G04: X(dw(6.0, 5.7, 0.5), at(dw(-2.6, 6.4, -1.55)), 46, 0.5),
  G05: X(dw(1.7, 5.4, 1.9), at(dw(-0.2, 6.9, -0.9)), 48, 0.5),
  G06: X([12, 14.5, -25], at([-2, 4.2, 4]), 46, 0.5, { push: 0.02 }),
  // H, J
  H01: X(dw(-2.2, 6.6, 3.1), mid(head("boy"), head("dad")), 46, 0.5),
  H03: R(off(mid(hand("dad", "L"), hand("dad", "R")), [0.45, 0.4, 0.6]), mid(hand("dad", "L"), hand("dad", "R")), 42, { push: 0.03 }),
  H04: X([0, 8.9, -5.6], at([0, 0.9, -19]), 50, 0.5),
  H05: X(dw(2.0, 6.75, 2.65), head("dad"), 44, 0.5),
  H06: X(dw(-2.2, 8.1, -1.0), head("dad"), 44, 0.5),
  J01: X(dw(-1.4, 6.1, 2.65), mid(head("dad"), head("boy")), 46, 0.5),
  J02: X(dw(-0.9, 6.55, 0.95), head("boy"), 44, 0.5),
  J02b: X(dw(1.8, 6.45, 2.45), head("dad"), 44, 0.5),
  J03: X(dw(2.2, 6.7, 0.05), mid(head("dad"), at(dw(0, 7.2, -1.3))), 44, 0.5),
  J04: X(dw(5.4, 6.9, 6.0), at(dw(0.2, 6.4, -0.6)), 46, 0.5),
  // K, L: the storm
  K01: X(dw(2.8, 6.1, 1.45), at(dw(-0.6, 6.6, -1.55)), 46, 0.5),
  K02: X([0.5, 2.1, 12.5], at([0, 2.4, 24]), 46, 0.5),
  K03: X([4, 8.8, -5.8], at([-2, 1.8, -19]), 48, 0.5),
  K04: X([5, 9.0, -6.1], at([0, 4.8, -9.6]), 46, 0.5),
  K05: X([6, 8.8, -6.4], at([0, 5.8, -7.6]), 46, 0.5),
  L01: X([3.0, 2.4, 13.8], at([-1, 1.7, 21]), 46, 0.5),
  L02: X([0.6, 8.1, -6.2], at([0.2, 6.6, -2.6]), 50, 0.5),
  L03: X(dw(2.6, 6.5, 1.85), at(dw(0, 6.6, -0.95)), 46, 0.5),
  L04: X(dw(-0.9, 6.6, 0.45), at(dw(-1.45, 6.2, -0.95)), 40, 0.5, { push: 0.03 }),
  L05: X(dw(1.6, 6.55, -0.35), head("dad"), 44, 0.5),
  L06: X(dw(3.8, 6.8, 1.25), at(dw(-0.4, 6.0, -0.85)), 46, 0.5),
  L07: X([6.5, 9.6, -9.6], at(dw(-0.1, 6.0, -1.55)), 48, 0.5),
  // M, N: morning
  M01: X([-14, 11.5, -15], at([6, 4.2, -6]), 46, 0.5, { push: 0.02 }),
  M02: X([0, 7.5, -3.0], at([0, 1.6, 22]), 46, 0.5),
  M03: X([1.0, 6.5, -1.4], at([0, 8.8, -6.6]), 50, 0.5),
  M04: X([-0.3, 6.5, -3.9], head("oldw"), 44, 0.5),
  N01: X([PACK_N[0] + 0.9, 6.0, PACK_N[2] + 1.0], at([PACK_N[0], 5.15, PACK_N[2]]), 42, 0.5, { push: 0.03 }),
  N01b: X(dw(1.6, 6.85, 3.0), head("dad"), 44, 0.5),
  N02: X(dw(1.0, 5.7, 3.0), head("dad"), 46, 0.5),
  N03: X(dw(2.2, 6.75, 3.9), mid(head("dad"), head("boy")), 46, 0.5),
  N04: X(dw(1.75, 6.95, 2.4), head("dad"), 44, 0.5),
  N05: R(off(hand("dad", "R"), [0.35, 0.45, 0.55]), hand("dad", "R"), 40, { push: 0.03 }),
  N06: R(sweep("N06", dw(2.6, 6.9, 3.6), dw(6.0, 11.8, 9.5), 2), sweep("N06", dw(0.5, 6.3, 1.1), dw(-0.6, 5.6, -3.0), 2), 50, { push: 0 }),
};
export const _keep = [BOY_W, HIDE_BOY, facePoint, heldWorld, lerp, clamp];

export const camFor = (id: string, t: number, st: Stage): Cam => {
  const s = shot(id);
  const L = LENSES[id];
  if (!L) throw new Error(`no lens for ${id}`);
  const tau = t - s.t;
  const k = Math.max(0.35, 1 - (L.push ?? PUSH) * tau);
  const roll0 = L.roll ?? 0;
  const roll = lerp(roll0, roll0 + (hashRoll(id) - 0.5) * 1.4, (t - s.t) / Math.max(0.2, s.end - s.t));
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
