// The lenses of "I Can See Everyone's Last Words", one per shot id (X = a fixed lens on a subject, R = lens and look
// both functions of the stage). Inside every shot the lens dollies in slowly. Medium shots: the camera stays back far
// enough for the head, the shoulders, the place behind, and the words floating above the head (never a face filling
// the frame). Mirror shots put the lens where Kai's reflection would see him from (behind the mirror, as far again).
import type { Cam } from "../engine/core/View";
import { aim } from "../engine/core/rig";
import { clamp, lerp } from "../blocky/motion";
import type { V3 } from "../blocky/motion";
import { facePoint, heldWorld } from "../library/characters";
import { BAKERY, BR } from "./Sets";
import { BUS_STOP } from "./Sets";
import { FALL_M, GRAN_P, humOf, KAI_FL, KIT_K, KIT_M, KNEEL, K_ST, MAN_HIT_X, MAN_LIE, MIR_K, MKT_K, MKT_M, MOM_BEHIND, MOM_FL, MZ, PAK_P, REX_W, STOP_X, TREE_MAN, truckX, walkX, wordLift, YARD_K, KZ } from "./stage";
import type { Stage } from "./stage";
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
  return [p[0], p[1] + (h.words ? 0.5 * wordLift(h.s, h.words.w ?? 1.0) : 0.1), p[2]];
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
/** the mirror's lens: Kai's position reflected in the mirror plane (x = BR.mirror[0]) */
const MIR_LENS: V3 = [BR.mirror[0] + (BR.mirror[0] - MIR_K[0]), 1.4, MIR_K[1] + 0.04];

export const LENSES: Record<string, Lens> = {
  // A, B: the words over everyone
  A01: X([K_ST[0] - 5.6, 1.7, K_ST[1] + 0.4], at([K_ST[0] + 1.2, 1.95, K_ST[1] - 0.1]), 42, 0.5),
  A02: X([K_ST[0] - 2.5, 1.0, K_ST[1] + 0.7], at([K_ST[0] + 1.0, 2.1, K_ST[1] - 0.3]), 46, 0.5),
  A03: X([0.9, 1.6, 16.9], at([0.3, 1.85, 13.0]), 46, 0.5),
  A04: R(walker("kai", -3.0, 1.35, 0.9), hw("kai"), 44),
  B01: R(sweep("B01", [-7.0, 1.7, 15.3], [-6.0, 1.7, 15.2]), at([4.0, 2.0, 14.6]), 42),
  B02: X([K_ST[0] - 0.6, 1.25, K_ST[1] + 2.5], head("kai"), 42, 0.5),
  B03: X([-2.6, 0.55, 15.1], at([6.0, 2.7, 14.6]), 50, 0.5),
  B03b: X([1.0, 1.55, 14.2], at([1.6, 1.85, 17.4]), 46, 0.5),
  B04: R(sweep("B04", [3.0, 8.2, 4.6], [2.2, 8.6, 5.4]), at([1.2, 1.4, 14.5]), 50),
  // C: school
  C01: X([YARD_K[0] + 1.5, 1.45, YARD_K[1] + 3.5], mid(hw("kai"), hw("leo"), 0.35), 48, 0.5),
  C01b: X([YARD_K[0] + 0.5, 1.4, YARD_K[1] + 3.5], mid(hw("kai"), hw("leo"), 0.7), 46, 0.5),
  C02: X([YARD_K[0] + 1.6, 1.4, YARD_K[1] + 2.3], hw("leo"), 42, 0.5),
  C03: X([REX_W[0] + 1.8, 1.45, REX_W[1] + 4.2], at([REX_W[0] + 0.5, 1.5, REX_W[1] + 0.5]), 44, 0.5),
  C04: X([REX_W[0] + 0.6, 1.3, REX_W[1] + 2.6], hw("rex"), 42, 0.5),
  // D: the bakery, Grandma
  D01: X([BAKERY[0] + 1.6, 1.6, 15.1], at([BAKERY[0] + 0.2, 2.0, 18.9]), 46, 0.5),
  D02: X([PAK_P[0] - 0.4, 1.6, PAK_P[1] - 2.9], hw("pak"), 42, 0.5),
  D03: X([GRAN_P[0] + 1.4, 1.45, 15.9], hw("gran"), 46, 0.5),
  D04: X([GRAN_P[0] + 0.5, 1.2, GRAN_P[1] - 2.6], hw("gran"), 42, 0.5),
  // E
  E01: R(sweep("E01", [-6.8, 1.75, 15.5], [-5.8, 1.75, 15.4]), at([4.0, 2.0, 14.5]), 42),
  E02: R(walker("kai", -2.7, 1.25, -0.7), head("kai"), 42),
  // F: the bedroom at night
  F01: X([-1.85, 1.75, -2.1], mid(hw("mom"), head("kai"), 0.3), 52, 0.57),
  F02: X([0.95, 1.6, -2.1], hw("mom"), 46, 0.5),
  F03: X([-1.45, 2.15, -0.45], at([-1.45, 0.8, -1.35]), 48, 0.5),
  // G: the kitchen
  G01: X([2.0, 1.55, 2.1], at([KIT_M[0], 1.55, KIT_M[1]]), 46, 0.5),
  G02: X([KIT_K[0] + 0.9, 1.2, KIT_K[1] - 2.0], head("kai"), 42, 0.5),
  G03: X([KIT_M[0] - 0.9, 1.5, KIT_M[1] + 2.6], hw("mom"), 44, 0.5),
  G04: X([KIT_K[0] + 0.7, 1.15, KIT_K[1] - 1.8], head("kai"), 40, 0.52),
  // H: everywhere she goes
  H01: X([8.4, 1.35, 13.3], at([6.0, 1.2, 10.6]), 46, 0.5),
  H02: R(walker("mom", -3.2, 1.55, -1.2), mid(hw("mom"), head("kai"), 0.4), 46),
  H03: X([MKT_M[0] + 2.8, 1.6, MKT_M[1] + 1.3], mid(hw("mom"), head("kai"), 0.4), 48, 0.5),
  H04: X([BUS_STOP[0] - 4.6, 1.55, 17.55], at([BUS_STOP[0] + 0.6, 1.6, 17.3]), 48, 0.5),
  H05: X([MOM_FL[0] - 0.9, 1.5, MOM_FL[1] - 3.9], mid(hw("mom"), head("kai"), 0.35), 46, 0.5),
  // J: the hood
  J01: X([MKT_M[0] + 2.2, 1.6, MKT_M[1] - 2.2], mid(head("kai"), head("man"), 0.4), 44, 0.5),
  J02: X([4.4, 1.3, 19.15], at([8.2, 1.75, 10.35]), 40, 0.5),
  J03: X([BUS_STOP[0] - 4.8, 1.55, 17.5], at([BUS_STOP[0] + 2.6, 1.65, 17.7]), 44, 0.5),
  J04: X([KAI_FL[0] - 0.9, 1.2, 18.45], at([TREE_MAN[0], 1.5, TREE_MAN[1]]), 40, 0.5),
  // K
  K01: X([MOM_FL[0] - 0.8, 1.5, MOM_FL[1] - 3.9], mid(hw("mom"), head("kai"), 0.4), 46, 0.5),
  K02: X([MOM_FL[0] - 1.8, 1.5, MOM_FL[1] - 2.0], hw("mom"), 44, 0.5),
  K03: X([MOM_FL[0] - 1.6, 1.65, 18.45], at([TREE_MAN[0], 1.7, TREE_MAN[1]]), 42, 0.5),
  // L: the walk home
  L01: R((_st, t) => [walkX(t) - 5.4, 1.85, 17.2], mid(head("mom"), head("kai")), 46),
  L02: R((_st, t) => [walkX(t) - 0.4, 1.55, 14.6], (_st, t) => [walkX(t) - 12, 1.4, 14.7], 46),
  L03: R((_st, t) => [walkX(t) - 2.5, 1.45, 12.6], mid(hw("mom"), head("kai"), 0.45), 46),
  L04: R((_st, t) => [walkX(t) + 4.0, 0.4, 13.0], (_st, t) => [walkX(t) + 6.5, 0.55, 14.1], 48),
  // M: he runs at them
  M01: X([STOP_X + 3.4, 1.45, KZ - 1.2], mid(hw("kai"), hw("mom"), 0.5), 46, 0.5),
  M02: X([STOP_X + 1.0, 1.6, 14.5], head("man"), 30, 0.5),
  M03: X([STOP_X + 2.0, 1.15, KZ + 0.2], head("kai"), 40, 0.52),
  M04: X([STOP_X + 2.6, 1.55, MZ + 1.0], hw("mom"), 44, 0.5),
  M05: X([STOP_X + 6.6, 2.2, 17.0], at([STOP_X + 0.6, 1.35, 14.6]), 46, 0.5),
  M06: X([STOP_X + 3.0, 1.9, MZ + 2.3], hw("mom"), 44, 0.47),
  // N: the push, the truck
  N01: X([STOP_X + 1.2, 1.75, 9.95], mid(head("man"), head("kai")), 48, 0.5),
  N02: X([STOP_X + 2.6, 1.4, 11.2], at([STOP_X + 0.4, 1.0, 15.2]), 46, 0.5),
  N03: X([FALL_M[0] + 0.2, 1.35, 14.6], mid(hw("mom"), head("kai"), 0.35), 46, 0.5),
  N04: R(at([STOP_X - 6.5, 0.5, 11.9]), (_st, t) => [truckX(t) + 2.5, 1.5, 14.0], 46),
  N05: X([MAN_HIT_X + 0.7, 1.3, 18.3], at([MAN_HIT_X, 1.55, 14.1]), 44, 0.5),
  // P: alive
  P01: X([FALL_M[0] + 0.1, 1.4, 14.8], mid(hw("mom"), head("kai"), 0.6), 46, 0.5),
  P02: X([FALL_M[0] - 1.6, 1.3, 15.9], hw("mom"), 44, 0.5),
  P02b: X([FALL_M[0] - 1.2, 1.45, 15.6], hw("mom"), 44, 0.5),
  P03: X([FALL_M[0] + 0.5, 1.35, 15.5], hw("mom"), 44, 0.5),
  // Q: the hood falls
  Q01: X([MAN_LIE[0] + 2.5, 1.6, 17.0], at([KNEEL[0] - 0.8, 0.8, 15.6]), 46, 0.5),
  Q02: X([MAN_LIE[0] + 0.7, 1.7, MAN_LIE[1] - 0.6], at([MAN_LIE[0] - 0.8, 0.55, MAN_LIE[1] + 0.35]), 46, 0.5),
  Q03: X([MAN_LIE[0] + 0.3, 1.65, MAN_LIE[1] + 0.1], head("man"), 44, 0.5),
  Q04: X([KNEEL[0] - 0.3, 1.0, 12.3], head("kai"), 42, 0.5),
  Q05: R(off(hand("man", "L"), [0.5, 0.6, -0.55]), hand("man", "L"), 40, { push: 0.03 }),
  Q05b: X([KNEEL[0] + 1.1, 1.15, KNEEL[1] - 1.3], mid(head("kai"), hand("kai", "L"), 0.4), 42, 0.5),
  Q06: R(off(mid(hand("kai", "L"), hand("man", "L")), [0.55, 0.55, -0.6]), mid(hand("kai", "L"), hand("man", "L")), 42, { push: 0.03 }),
  // R: his last words
  R01: X([MAN_LIE[0] + 0.5, 1.75, MAN_LIE[1] - 0.4], head("man"), 44, 0.5),
  R02: X([MAN_LIE[0] + 1.5, 1.65, 12.3], at([MAN_LIE[0] - 0.9, 0.95, MAN_LIE[1] + 0.6]), 46, 0.5),
  R03: X([MOM_BEHIND[0] - 1.4, 1.6, MOM_BEHIND[1] - 2.9], hw("mom"), 44, 0.5),
  R04: X([MAN_LIE[0] + 1.8, 1.7, MAN_LIE[1] - 2.6], at([MAN_LIE[0] - 0.6, 0.65, MAN_LIE[1] + 0.3]), 46, 0.5),
  R05: X([MAN_LIE[0] - 2.6, 0.7, 16.7], at([MAN_LIE[0], 3.0, MAN_LIE[1]]), 52, 0.5),
  // S: the mirror
  S01: X([-1.2, 1.5, 1.75], at([1.3, 1.2, 0.8]), 48, 0.5),
  S02: X(MIR_LENS, at([MIR_K[0], 1.2, MIR_K[1]]), 46, 0.5, { push: 0.03 }),
  S03: X(MIR_LENS, at([MIR_K[0], 1.32, MIR_K[1]]), 48, 0.5, { push: 0.02 }),
  S03b: X(MIR_LENS, at([MIR_K[0], 1.32, MIR_K[1]]), 46, 0.5, { push: 0.03 }),
  S04: X(MIR_LENS, at([MIR_K[0], 1.32, MIR_K[1]]), 44, 0.5, { push: 0.04 }),
  // T
  T01: X([0.75, 1.3, 1.1], head("kai"), 44, 0.5),
  T01b: X([0.6, 1.15, 0.3], head("kai"), 42, 0.5),
  T02: X([-1.95, 1.55, -2.1], head("kai"), 44, 0.5),
  T03: R(sweep("T03", [-3.0, 1.6, 12.4], [-3.0, 7.8, 8.6], 2), sweep("T03", [-3.0, 2.6, 19.5], [-3.0, 4.2, 19.5], 2), 52, { push: 0 }),
};
export const _keep = [KIT_K, MKT_K, MAN_HIT_X];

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
