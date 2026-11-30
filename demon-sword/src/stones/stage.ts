// The staging of "The Lie Stones": pure functions of t and the shot. Sets:
//   out      the town (mask/Town.tsx + stones/Sets.tsx): the school yard round the origin, the street along x at z 14,
//            the garage (x 15) and the front steps (x -3) on the south pavement
//   home     the kitchen (mask Rooms HM)
//   bedroom  the boy's room (words Sets BR)
//   valley   the river valley (stones/Sets.tsx): the houses (z > 20), the creek and bridge (z 15), the hill, the ridge
//            (z -6..-2, y 5), the wall (z -6.6), the river (z -20)
import type { Look } from "../blocky/Blocky";
import { clamp, hash, L, lerp, ss } from "../blocky/motion";
import type { Emotion, Pose, V3 } from "../blocky/motion";
import { alive, base, blinkAt, facePoint, heldWorld, SINK } from "../library/characters";
import { groundY } from "../mask/Town";
import { BR } from "../words/Sets";
import { BOY, BOY_NIGHT, BOY_PJ, DAD, DAD_WORK, FOLK, HIS_MOM, KIDS, LIAR, LITTLE, OLD_WOMAN, SC, THROWER } from "./cast";
import { BRIDGE, CAR, RIVER, STEPS, TREE_HIDE, valleyY, WALL } from "./Sets";
import { shot, ST, W } from "./time";

export type HeldKind = "brush" | "stone";
export type Hum = {
  key: string; look: Look; pose: Pose; emotion: Emotion; s: number; seed: number; blink?: boolean; still?: boolean;
  face2?: { emotion: Emotion; k: number }; talk?: number; held?: { side: "L" | "R"; kind: HeldKind }; pack?: number; abs?: boolean; sweat?: boolean;
};
export type Item =
  | { k: "blob"; p: V3; sx: number; sz: number; op: number }
  | { k: "glow"; p: V3; s: number; c: string; op: number }
  | { k: "lamp"; p: V3; c: string; i: number; d?: number }
  | { k: "stone"; p: V3; s: number; seed: number; rot?: V3 }
  | { k: "sparks"; p: V3; u: number; n?: number; spread?: number }
  | { k: "pouch"; p: V3 }
  | { k: "pack"; p: V3; yaw: number }
  | { k: "blood"; p: V3 }
  | { k: "car"; p: V3; lift: number }
  | { k: "drips"; p: V3; t: number };
export type SetName = "out" | "home" | "bedroom" | "valley";
export type Env = { night: boolean; lamp: number; rain: number; level: number; amp: number; foam: number; spray: number; shake: number; crack: number; jets: number; flash: number; wet: boolean };
export type Stage = { set: SetName; env: Env; hums: Hum[]; items: Item[]; id: string };

const PI = Math.PI;
export const yawOf = (dx: number, dz: number) => Math.atan2(dx, dz);
const toward = (a: [number, number], b: [number, number]) => yawOf(b[0] - a[0], b[1] - a[1]);
type Emo = { emotion: Emotion; face2?: { emotion: Emotion; k: number } };
const hum = (key: string, look: Look, s: number, pose: Pose, e: Emotion | Emo, seed: number, o: Partial<Hum> = {}): Hum => ({ key, look, s, pose, emotion: typeof e === "string" ? e : e.emotion, seed, ...(typeof e === "string" ? {} : { face2: e.face2 }), ...o });
const stand = (x: number, z: number, yaw: number, s: number, o: Partial<Pose> = {}): Pose => base(x, z, yaw, s, o, SINK);
const lookAt = (p: Pose, s: number, q: V3, k = 1): Pose => {
  const f = facePoint(p, s);
  let d = yawOf(q[0] - f[0], q[2] - f[2]) - p.yaw;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  const pitch = -Math.atan2(q[1] - f[1], Math.hypot(q[0] - f[0], q[2] - f[2]));
  return { ...p, headYaw: lerp(p.headYaw, clamp(d, -1.1, 1.1), k), headPitch: lerp(p.headPitch, clamp(pitch * 0.8, -0.55, 0.5), k) };
};
const kneel = (x: number, z: number, yaw: number, s: number, u = 1, o: Partial<Pose> = {}): Pose => {
  const a = 0.95 * u;
  return { ...base(x, z, yaw, s, {}, SINK), y: (L * Math.cos(a) + 0.02 - SINK) * s, legL: a, legR: -a, pitch: 0.1 * u, ...o };
};
const sitAt = (x: number, z: number, yaw: number, s: number, h: number, o: Partial<Pose> = {}): Pose => ({ ...base(x, z, yaw, s), y: h + 0.13 * s, legL: 1.3, legR: 1.3, armL: 0.45, armR: 0.45, outL: 0.1, outR: 0.1, ...o });
export const sitFloor = (x: number, z: number, yaw: number, s: number, o: Partial<Pose> = {}): Pose => ({ ...base(x, z, yaw, s), y: 0.13 * s, legL: 1.45, legR: 1.45, armL: 0.3, armR: 0.3, outL: 0.15, outR: 0.15, ...o });
const lieAt = (x: number, z: number, yaw: number, s: number, y: number, o: Partial<Pose> = {}): Pose => ({ ...stand(x, z, yaw, s), y, pitch: -PI / 2, armL: 0.1, armR: 0.1, ...o });
const walkReal = (x0: number, z0: number, yaw: number, t: number, t0: number, v: number, s: number, o: Partial<Pose> = {}, f = 0.95, run = 0): Pose => {
  const tau = Math.max(0, t - t0);
  const ph = 2 * PI * f * (1 + 0.6 * run) * tau;
  const sn = Math.sin(ph);
  const d = v * tau;
  const twist = 0.13 * sn;
  const amp = 0.5 + 0.35 * run;
  return {
    ...stand(x0 + Math.sin(yaw) * d, z0 + Math.cos(yaw) * d, yaw, s),
    legL: amp * sn, legR: -amp * sn, armL: -(0.42 + 0.5 * run) * sn + 0.05 + 0.4 * run, armR: (0.42 + 0.5 * run) * sn + 0.05 + 0.4 * run, outL: 0.08, outR: 0.08,
    twist, sway: 0.035 * Math.cos(ph), bob: -(0.028 + 0.03 * run) * (0.5 - 0.5 * Math.cos(2 * ph)), pitch: 0.05 + 0.22 * run, headYaw: -0.6 * twist, headPitch: 0.03 - 0.15 * run,
    ...o,
  };
};
const walkAB = (a: [number, number], b: [number, number], t: number, t0: number, t1: number, s: number, o: Partial<Pose> = {}, run = 0): Pose => {
  const k = clamp((t - t0) / Math.max(0.05, t1 - t0));
  const yaw = toward(a, b);
  const e = run > 0.5 ? ss(0, 0.2, k) * 0.1 + clamp((k - 0.08) / 0.92) * 0.9 : ss(0, 1, k);
  const x = lerp(a[0], b[0], e), z = lerp(a[1], b[1], e);
  const amp = Math.min(ss(0, 0.12, k), 1 - ss(0.92, 1, k));
  const w = walkReal(x, z, yaw, t, t0, 0, s, {}, 0.95, run);
  return { ...w, x, z, legL: w.legL * amp, legR: w.legR * amp, armL: lerp(0.06, w.armL, amp), armR: lerp(0.06, w.armR, amp), twist: (w.twist ?? 0) * amp, bob: (w.bob ?? 0) * amp, headYaw: w.headYaw * amp, pitch: lerp(0.02, w.pitch, amp), ...o };
};
const emo = (t: number, steps: [number, Emotion][], dur = 0.3): Emo => {
  let cur = steps[0][1];
  for (let i = 1; i < steps.length; i++) {
    const [t0, e] = steps[i];
    if (t < t0) break;
    if (t < t0 + dur) return { emotion: cur, face2: { emotion: e, k: ss(t0, t0 + dur, t) } };
    cur = e;
  }
  return { emotion: cur };
};
const talkAt = (t: number, a: number, b: number, seed = 0): number => {
  if (t < a || t > b) return 0;
  const k = Math.floor((t - a) * 11 + seed);
  return [1, 2, 1, 0, 2, 2, 1, 0, 1, 2][k % 10];
};
const span = (turn: number, first: string, last: string, n1 = 1, n2 = 1): [number, number] => [W(turn, first, n1) - 0.03, W(turn, last, n2, true)];
// ------------------------------------------------------------------ cast helpers
const KS = SC.kid, AS = SC.adult, DS = SC.dad;
const boy = (pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}, look: Look = BOY) => hum("boy", look, KS, pose, e, 3, o);
const dad = (pose: Pose, e: Emotion | Emo, pack = 1, o: Partial<Hum> = {}, look: Look = DAD) => hum("dad", look, DS, pose, e, 8, { pack, ...o });
const folk = (i: number, pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}) => hum(`f${i}`, FOLK[i % FOLK.length], AS, pose, e, 40 + i, o);
const kid = (i: number, pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}) => hum(`k${i}`, KIDS[i % KIDS.length], KS, pose, e, 60 + i, o);
/** Dad's heavy walk under the backpack: bent forward, short slow steps, hands on the straps */
const heavyWalk = (x0: number, z0: number, yaw: number, t: number, t0: number, v: number, o: Partial<Pose> = {}): Pose =>
  walkReal(x0, z0, yaw, t, t0, v, DS, { pitch: 0.3, armL: 0.55, armR: 0.55, outL: -0.25, outR: -0.25, headPitch: -0.22, ...o }, 0.62);
const STROLL_E: Emotion[] = ["smile", "flat", "happy", "curious"];
type Lane = { i: number; x0: number; z: number; dir: 1 | -1; v?: number; bent?: boolean };
const strollers = (lanes: Lane[], t: number, t0: number): Hum[] =>
  lanes.map((l) => folk(l.i, walkReal(l.x0, l.z, l.dir > 0 ? PI / 2 : -PI / 2, t, t0 - 0.4 - hash(l.i) * 0.6, (l.v ?? 0.85) * (l.bent ? 0.7 : 1), AS, l.bent ? { pitch: 0.2, headPitch: -0.12 } : {}, l.bent ? 0.75 : 0.9 + 0.1 * hash(l.i * 3)), l.bent ? "nervous" : STROLL_E[l.i % 4]));
const LANES_S: Lane[] = [
  { i: 0, x0: -3.0, z: 12.2, dir: 1 }, { i: 1, x0: 6.5, z: 13.0, dir: -1, bent: true }, { i: 2, x0: -1.5, z: 16.3, dir: 1 }, { i: 3, x0: 8.0, z: 17.2, dir: -1 },
  { i: 4, x0: 3.2, z: 13.2, dir: -1, bent: true }, { i: 5, x0: 4.4, z: 17.0, dir: -1 }, { i: 6, x0: -0.6, z: 18.3, dir: 1 }, { i: 7, x0: 10.5, z: 11.4, dir: -1, bent: true },
];

// ------------------------------------------------------------------ env
const ENV0: Env = { night: false, lamp: 1, rain: 0, level: 0.35, amp: 0.05, foam: 0.25, spray: 0, shake: 0, crack: 0, jets: 0, flash: 0, wet: false };
type Ctx = { t: number; u: number; d: number; id: string };
type Built = { set: SetName; env?: Partial<Env>; hums?: Hum[]; items?: Item[] };
const SHOT: Record<string, (c: Ctx) => Built> = {};
const NIGHT: Partial<Env> = { night: true };

// ================================================================== key places
const K_ST: [number, number] = [1.2, 14.6];
const LIAR_P: [number, number] = [-0.6, 13.3];
const TALK_P: [number, number] = [0.45, 13.25];
const THROW_P: [number, number] = [2.4, 15.6];
const LIT_P: [number, number] = [-1.9, 1.5];
const LMOM_P: [number, number] = [-1.3, -1.25];
const DAD_CAR: [number, number] = [CAR[0] + 2.55, CAR[2]];
const DAD_W: [number, number] = [0.6, -5.05]; // Dad at the wall (town side), the ridge top
const BOY_W: [number, number] = [1.3, -3.6];
const HIDE_BOY: [number, number] = [TREE_HIDE[0] + 0.45, TREE_HIDE[2] + 0.75];
const PUSH_Z = WALL.z + WALL.thick / 2 + 0.42;
/** where people stand on top of the wall at dawn */
const WALL_TOP = (x: number) => Math.min(valleyY(x, WALL.z - 0.6), valleyY(x, WALL.z + 0.6)) - 0.15 + 0.22 + 5 * 0.42 + 0.22;
const onWall = (x: number, yaw: number, s: number, o: Partial<Pose> = {}): Pose => ({ ...stand(x, WALL.z, yaw, s, o), y: WALL_TOP(x) + (L - SINK) * s });

// ================================================================== A: the rule
SHOT.A01 = ({ t, u }) => ({ set: "out", hums: [boy(stand(K_ST[0], K_ST[1], -PI / 2 + 0.25, KS, { headYaw: lerp(-0.3, 0.3, u) }), "curious"), ...strollers(LANES_S, t, ST("A01"))] });
const liarTalk = (t: number, u: number, held: boolean, e: Emotion | Emo = "sly") => [
  hum("liar", LIAR, AS, stand(LIAR_P[0], LIAR_P[1], PI / 2 + 0.1, AS, { armR: held ? 0.9 : 0.4 + 0.25 * Math.sin(t * 5), outR: -0.15, armL: 0.15 }), e, 20, { talk: held ? 0 : 1 + Math.round(Math.abs(Math.sin(t * 11))) }),
  hum("listener", THROWER, AS, lookAt(stand(TALK_P[0], TALK_P[1], -PI / 2 - 0.1, AS, { armL: 0.2, armR: 0.2 }), AS, [LIAR_P[0], 1.9, LIAR_P[1]], 0.9), "curious", 21),
];
const liarHand = (st: Hum[]): V3 => {
  const h = st.find((x) => x.key === "liar")!;
  return heldWorld(h.pose, "R", h.s);
};
SHOT.A02 = ({ t, u }) => {
  const hs = liarTalk(t, u, u > 0.45, emo(t, [[0, "sly"], [ST("A02") + 0.6, "shock"]]));
  const hp = liarHand(hs);
  const k = ss(0.45, 0.6, u);
  return { set: "out", hums: hs, items: u > 0.45 ? [{ k: "stone", p: [hp[0], hp[1] + 0.06, hp[2]], s: 0.075 * (0.4 + 0.6 * k), seed: 1 }, { k: "sparks", p: hp, u: clamp((u - 0.45) * 2), n: 18, spread: 0.3 }] : [] };
};
SHOT.A03 = ({ t, u }) => {
  const hs = liarTalk(t, u, true, "nervous");
  const hp = liarHand(hs);
  const h = hs[0];
  const pocket: V3 = facePoint(h.pose, h.s);
  const pk: V3 = [pocket[0] + 0.12, pocket[1] - 0.95, pocket[2] + 0.16];
  const k = ss(0.15, 0.75, u);
  return { set: "out", hums: hs, items: [{ k: "stone", p: [lerp(hp[0], pk[0], k), lerp(hp[1] + 0.06, pk[1], k) + 0.15 * Math.sin(Math.PI * k), lerp(hp[2], pk[2], k)], s: 0.075, seed: 1 }] };
};
const throwerPose = (t: number, u: number, arm: number) => stand(THROW_P[0], THROW_P[1], PI, AS, { armR: arm, outR: 0.15, armL: 0.25, twist: 0.25 * Math.sin(Math.PI * u) });
SHOT.A04 = ({ t, u }) => {
  const arm = u < 0.35 ? lerp(0.5, 2.7, ss(0, 0.35, u)) : lerp(2.7, 0.7, ss(0.35, 0.5, u));
  const h = hum("thrower", THROWER, AS, throwerPose(t, u, arm), emo(t, [[0, "angry"], [ST("A04") + 1.2, "curious"]]), 22);
  const hp = heldWorld(h.pose, "R", h.s);
  const fly = clamp((u - 0.45) / 0.45);
  const items: Item[] = u < 0.45 ? [{ k: "stone", p: [hp[0], hp[1] + 0.05, hp[2]], s: 0.08, seed: 2 }] : fly < 1 ? [{ k: "stone", p: [THROW_P[0] + 0.2, 1.9 + 3.5 * fly - 4 * fly * fly, THROW_P[1] - 9 * fly], s: 0.08, seed: 2, rot: [t * 9, t * 7, 0] }] : [];
  return { set: "out", hums: [h, ...strollers(LANES_S.slice(0, 3), t, ST("A04"))], items };
};
SHOT.A05 = ({ t, u }) => {
  const h = hum("thrower", THROWER, AS, stand(THROW_P[0], THROW_P[1], PI + 0.3, AS, { armR: 1.05, outR: -0.2, armL: 0.3, headPitch: 0.3 }), emo(t, [[0, "curious"], [ST("A05") + 0.3, "shock"]]), 22);
  const hp = heldWorld(h.pose, "R", h.s);
  return { set: "out", hums: [h], items: [{ k: "stone", p: [hp[0], hp[1] + 0.06, hp[2]], s: 0.08 * ss(0, 0.15, u), seed: 2 }, { k: "sparks", p: hp, u: clamp(u * 1.6), n: 16, spread: 0.3 }] };
};

// ================================================================== B: little lies, kids, grown-ups
const littleBoy = (t: number, e: Emotion | Emo, o: Partial<Hum> = {}) => hum("little", LITTLE, SC.little, lookAt(stand(LIT_P[0], LIT_P[1], PI - 0.3, SC.little, { armR: 0.9, outR: -0.1, armL: 0.15 }), SC.little, [LMOM_P[0], 1.6, LMOM_P[1]], 0.9), e, 23, { held: { side: "R", kind: "brush" }, ...o });
const littleMom = (t: number, e: Emotion | Emo) => hum("lmom", HIS_MOM, 1.04, lookAt(stand(LMOM_P[0], LMOM_P[1], -0.25, 1.04, { armL: 0.7, armR: 0.7, outL: -0.5, outR: -0.5 }), 1.04, [LIT_P[0], 0.8, LIT_P[1]], 0.9), e, 24);
SHOT.B01 = ({ t }) => ({ set: "home", hums: [littleBoy(t, "happy", { talk: talkAt(t, ...span(2, "I", "teeth")) }), littleMom(t, "sly")] });
SHOT.B01b = ({ t }) => ({ set: "home", hums: [littleBoy(t, "joy", { talk: talkAt(t, ...span(2, "I", "teeth")) }), littleMom(t, "sly")] });
SHOT.B02 = ({ t, u }) => {
  const h = littleBoy(t, emo(t, [[0, "joy"], [ST("B02") + 0.35, "shock"]]));
  const f = facePoint(h.pose, h.s);
  const p: V3 = [f[0] + 0.1, f[1] - 0.52, f[2] - 0.08];
  return { set: "home", hums: [h, littleMom(t, "sly")], items: [{ k: "stone", p: [p[0], p[1] + 0.12 * (1 - ss(0.1, 0.45, u)), p[2]], s: 0.035, seed: 4 }, { k: "sparks", p, u: clamp(u * 1.5), n: 12, spread: 0.18 }] };
};
const yardKids = (t: number): Hum[] => [
  kid(0, walkReal(-3.2, -4.0, 0.6, t, ST("B03") - 1, 0.5, KS), "happy"),
  kid(2, stand(-1.4, -3.0, 0.5, KS, { armL: 0.2, armR: 0.9, outR: -0.2 }), "smile"),
  kid(3, stand(-0.5, -3.6, -0.8, KS, { headYaw: 0.2 }), "curious"),
  kid(4, walkReal(2.8, -5.5, -2.6, t, ST("B03") - 1, 0.6, KS), "flat"),
  kid(1, stand(1.2, -2.8, -0.3, KS, { armL: 0.6, outL: -0.3 }), "nervous"),
];
const pouches = (hs: Hum[]): Item[] => hs.map((h) => {
  const f = facePoint(h.pose, h.s);
  const sd = h.pose.yaw + PI / 2;
  return { k: "pouch" as const, p: [f[0] + Math.sin(sd) * 0.2, f[1] - 0.68, f[2] + Math.cos(sd) * 0.2] as V3 };
});
SHOT.B03 = ({ t }) => {
  const hs = yardKids(t);
  return { set: "out", hums: hs, items: pouches(hs) };
};
SHOT.B04 = ({ t }) => ({ set: "out", hums: strollers([{ i: 1, x0: 3.0, z: 13.4, dir: -1, bent: true }, { i: 4, x0: 5.2, z: 14.4, dir: -1, bent: true }, { i: 7, x0: -2.5, z: 15.4, dir: 1, bent: true }, { i: 2, x0: -4.0, z: 16.6, dir: 1 }], t, ST("B04")) });

// ================================================================== C: Dad's backpack
const DAD_X0 = 6.0, DAD_Z = 14.8;
SHOT.C01 = ({ t }) => ({ set: "out", hums: [dad(heavyWalk(DAD_X0, DAD_Z, -PI / 2, t, ST("C01") - 0.5, 0.5), "nervous", 1, { sweat: true }), ...strollers([LANES_S[0], LANES_S[1], LANES_S[3]], t, ST("C01"))] });
SHOT.C02 = ({ t }) => ({ set: "out", hums: [dad(heavyWalk(DAD_X0, DAD_Z, -PI / 2, t, ST("C01") - 0.5, 0.5), "nervous", 1, { sweat: true })] });
SHOT.C03 = ({ t }) => ({ set: "out", hums: [dad(heavyWalk(DAD_X0, DAD_Z, -PI / 2, t, ST("C01") - 0.5, 0.5, { headPitch: -0.12 }), emo(t, [[0, "nervous"], [ST("C03") + 0.6, "fierce"]]), 1, { sweat: true })] });

// ================================================================== D: the garage, the steps
const carLift = (t: number) => 0.2 * ss(ST("D02") + 0.2, ST("D02") + 1.4, t);
const dadLift = (t: number, e: Emotion | Emo) => {
  const k = carLift(t) / 0.2;
  return dad(stand(DAD_CAR[0], DAD_CAR[1], -PI / 2, DS, { armL: lerp(0.65, 1.15, k), armR: lerp(0.65, 1.15, k), outL: -0.12, outR: -0.12, pitch: lerp(0.25, 0.05, k), headPitch: -0.12 }), e, 0, { sweat: k > 0.5 }, DAD_WORK);
};
SHOT.D01 = ({ t, u }) => ({ set: "out", hums: [dad(stand(DAD_CAR[0] + 0.4, DAD_CAR[1] + 0.5, -PI / 2 - 0.4, DS, { armL: 0.9 + 0.08 * Math.sin(t * 5), armR: 0.9 + 0.08 * Math.sin(t * 5 + 1), outL: -0.45, outR: -0.45 }), "smile", 0, {}, DAD_WORK)], items: [{ k: "car", p: CAR, lift: 0 }] });
SHOT.D02 = ({ t }) => ({ set: "out", hums: [dadLift(t, emo(t, [[0, "fierce"], [ST("D02") + 1.6, "happy"]]))], items: [{ k: "car", p: CAR, lift: carLift(t) }] });
SHOT.D02b = ({ t }) => ({ set: "out", hums: [dadLift(t, "happy")], items: [{ k: "car", p: CAR, lift: carLift(t) }] });
const stepY = (k: number) => STEPS.h * Math.min(STEPS.n + 1, k) / (STEPS.n + 1);
const climbing = (t: number, k: number, e: Emotion | Emo, o: Partial<Pose> = {}) => {
  const zStep = (STEPS.z1 - STEPS.z0 - 0.6) / STEPS.n;
  const z = STEPS.z0 - 0.35 + zStep * k;
  const p = { ...stand(STEPS.x + 0.15, z, 0, DS, { pitch: 0.36, armR: 0.85, outR: 0.38, armL: 0.5, outL: -0.25, legL: 0.45 * Math.max(0, Math.sin(k * PI)), legR: -0.2, headPitch: -0.25, ...o }) };
  return dad({ ...p, y: p.y + stepY(k) }, e, 1, { sweat: true, abs: true });
};
SHOT.D03 = ({ t, u }) => ({ set: "out", hums: [climbing(t, lerp(0, 0.8, ss(0.2, 1, u)), "nervous")] });
SHOT.D04 = ({ t, u }) => ({ set: "out", hums: [climbing(t, lerp(0.9, 1.7, ss(0, 1, u)) + 0.04 * Math.sin(t * 22), emo(t, [[0, "fierce"], [ST("D04") + 0.8, "nervous"]]), { armR: 0.95 + 0.04 * Math.sin(t * 30) })] });

// ================================================================== E, F: every night; following him
const BED_K: [number, number] = [BR.bed[0], BR.bed[1] - 0.05];
const BED_D: [number, number] = [BR.bed[0] + 0.78, BR.bed[1] + 0.25];
const boyInBed = (e: Emotion | Emo, o: Partial<Pose> = {}) => boy(lieAt(BED_K[0], BED_K[1], 0, KS, 0.72, { armL: 0.2, armR: 0.2, headPitch: -0.25, ...o }), e, {}, BOY_PJ);
const dadOnBed = (t: number, e: Emotion | Emo, o: Partial<Pose> = {}, h: Partial<Hum> = {}) =>
  dad(lookAt(sitAt(BED_D[0], BED_D[1], PI + 0.3, DS, 0.5, { armR: 0.55, outR: -0.2, armL: 0.5, pitch: 0.22, ...o }), DS, [BED_K[0], 0.8, BED_K[1] - 0.5], 0.8), e, 1, h);
SHOT.E01 = ({ t }) => ({ set: "bedroom", env: NIGHT, hums: [boyInBed("smile"), dadOnBed(t, "smile")] });
SHOT.E02 = ({ t }) => ({ set: "bedroom", env: NIGHT, hums: [boyInBed("curious", { headYaw: 0.5 }), dadOnBed(t, "smile")].map((h) => (h.key === "boy" ? { ...h, talk: talkAt(t, ...span(6, "Dad,", "okay?")) } : h)) });
SHOT.E03 = ({ t }) => ({ set: "bedroom", env: NIGHT, hums: [boyInBed("curious"), dadOnBed(t, "smile", {}, { talk: talkAt(t, ...span(6, "Everything's", "buddy.")) })] });
SHOT.E03b = ({ t }) => ({ set: "bedroom", env: NIGHT, hums: [boyInBed("curious"), dadOnBed(t, emo(t, [[0, "smile"], [ST("E03b") + 0.9, "sad"]]), {}, { talk: talkAt(t, ...span(6, "Everything's", "buddy.")) })] });
const packTop = (hs: Hum[]): V3 => {
  const h = hs.find((x) => x.key === "dad")!;
  const f = facePoint(h.pose, h.s);
  return [f[0] - Math.sin(h.pose.yaw) * 0.42, f[1] - 0.15, f[2] - Math.cos(h.pose.yaw) * 0.42];
};
SHOT.E04 = ({ t, u }) => {
  const hs = [boyInBed("sad"), dadOnBed(t, "sad")];
  const p = packTop(hs);
  return { set: "bedroom", env: NIGHT, hums: hs, items: [{ k: "stone", p: [p[0], p[1] + 0.6 * (1 - ss(0.1, 0.5, u)), p[2]], s: 0.09, seed: 5 }, { k: "sparks", p, u: clamp(u * 1.5 - 0.3), n: 10, spread: 0.2 }] };
};
SHOT.E05 = ({ t }) => ({ set: "bedroom", env: NIGHT, hums: [boyInBed(emo(t, [[0, "sad"], [ST("E05") + 0.8, "nervous"]]), { headYaw: 0.4 }), dadOnBed(t, "sad")] });
SHOT.F01 = ({ t, u }) => ({ set: "bedroom", env: { ...NIGHT, lamp: 0.25 }, hums: [boyInBed("nervous", { headYaw: lerp(0.2, 0.75, ss(0.2, 0.8, u)), headPitch: -0.1 })] });
SHOT.F02 = ({ t }) => ({
  set: "out", env: NIGHT,
  hums: [dad(heavyWalk(1.5, 14.6, -PI / 2, t, ST("F02") - 0.4, 0.55), "flat"), boy(walkReal(7.2, 15.1, -PI / 2, t, ST("F02") - 0.4, 0.55, KS, { pitch: 0.28, headPitch: -0.2, armL: 0.5, armR: 0.5 }, 0.8), "nervous", {}, BOY_NIGHT)],
  items: [{ k: "lamp", p: [-2, 3.7, 10.45], c: "#ffb868", i: 18, d: 14 }, { k: "lamp", p: [10, 3.7, 17.45], c: "#ffb868", i: 18, d: 14 }],
});

// ================================================================== F: the valley at night
SHOT.F03 = ({ t }) => ({ set: "valley", env: NIGHT, hums: [dad(heavyWalk(0.2, 21.0, PI, t, ST("F03") - 0.3, 0.6), "flat")] });
SHOT.F04 = ({ t }) => ({ set: "valley", env: NIGHT, hums: [dad(heavyWalk(0.0, BRIDGE.z1 - 1.0, PI, t, ST("F04") - 0.6, 0.6), "flat")] });
SHOT.F05 = ({ t }) => ({ set: "valley", env: NIGHT, hums: [dad(heavyWalk(0.6, 6.5, PI, t, ST("F05") - 0.5, 0.55, { pitch: 0.42 }), "fierce", 1, { sweat: true }), boy(stand(HIDE_BOY[0] + 0.4, HIDE_BOY[1] + 2.4, PI + 0.4, KS, { pitch: 0.15 }), "nervous", {}, BOY_NIGHT)] });

// ================================================================== G: the wall
const dadAtWall = (t: number, e: Emotion | Emo, o: Partial<Pose> = {}, pack = 0, h: Partial<Hum> = {}) => dad(stand(DAD_W[0], DAD_W[1], PI, DS, { armL: 0.3, armR: 0.3, ...o }), e, pack, h);
const stonesOnGrass = (): Item[] => Array.from({ length: 9 }, (_, i) => ({ k: "stone" as const, p: [DAD_W[0] + 0.7 + (hash(i * 2.3) - 0.5) * 1.1, valleyY(DAD_W[0] + 0.7, DAD_W[1] + 0.6) + 0.07, DAD_W[1] + 0.6 + (hash(i * 4.1) - 0.5) * 0.9] as V3, s: 0.1 + 0.06 * hash(i), seed: i + 10, rot: [0, i * 1.3, 0] as V3 }));
const PACK_G: V3 = [DAD_W[0] + 0.75, 0, DAD_W[1] + 0.85];
SHOT.G01 = ({ t, u }) => {
  const k = ss(0.15, 0.7, u);
  return { set: "valley", env: NIGHT, hums: [dadAtWall(t, "nervous", { pitch: 0.2 + 0.3 * Math.sin(Math.PI * k), armL: lerp(0.5, 1.2, k), armR: lerp(0.5, 1.2, k), outL: -0.3, outR: -0.3 }, k < 0.6 ? 1 : 0)], items: k >= 0.6 ? [{ k: "pack", p: PACK_G, yaw: 0.3 }] : [] };
};
SHOT.G01b = ({ t, u }) => {
  const items: Item[] = [{ k: "pack", p: PACK_G, yaw: 0.3 }];
  stonesOnGrass().forEach((it, i) => {
    const k = clamp(u * 2 - i * 0.08);
    if (k > 0 && it.k === "stone") items.push({ ...it, p: [lerp(PACK_G[0], it.p[0], k), it.p[1] + 0.25 * Math.sin(Math.PI * k), lerp(PACK_G[2], it.p[2], k)] });
  });
  return { set: "valley", env: NIGHT, hums: [dad(stand(DAD_W[0] + 0.2, DAD_W[1] + 0.3, PI - 0.5, DS, { pitch: 0.45, armL: 1.0, armR: 1.0, outL: -0.2, outR: -0.2 }), "nervous", 0)], items: items.map((it) => (it.k === "pack" ? { ...it, p: [it.p[0], valleyY(it.p[0], it.p[2]), it.p[2]] as V3 } : it)) };
};
const groundPack = (): Item => ({ k: "pack", p: [PACK_G[0], valleyY(PACK_G[0], PACK_G[2]), PACK_G[2]], yaw: 0.3 });
SHOT.G02 = ({ t, u }) => ({ set: "valley", env: NIGHT, hums: [dadAtWall(t, "fierce", { armL: lerp(1.6, 2.1, ss(0, 0.6, u)), armR: lerp(1.6, 2.1, ss(0, 0.6, u)), outL: -0.15, outR: -0.15, headPitch: 0.3 }, 0, { held: { side: "R", kind: "stone" } })], items: [groundPack(), ...stonesOnGrass()] });
SHOT.G03 = ({ t, u }) => ({ set: "valley", env: NIGHT, hums: [boy(stand(HIDE_BOY[0], HIDE_BOY[1], PI + 0.5, KS, { headYaw: lerp(0.1, -0.35, ss(0.2, 0.8, u)), pitch: 0.06, armL: 0.6, outL: 0.3 }), emo(t, [[0, "nervous"], [ST("G03") + 0.6, "shock"]]), {}, BOY_NIGHT), dadAtWall(t, "fierce", { armL: 1.9, armR: 1.9 }, 0, { held: { side: "R", kind: "stone" } })], items: [groundPack(), ...stonesOnGrass()] });
SHOT.G04 = ({ t }) => ({ set: "valley", env: NIGHT, hums: [dadAtWall(t, "fierce", { armL: 0.4, armR: 1.6 })], items: [groundPack(), ...stonesOnGrass()] });
SHOT.G05 = ({ t }) => ({ set: "valley", env: NIGHT, hums: [dadAtWall(t, "nervous", { armL: 0.2, armR: 0.3, headPitch: 0.35 })], items: [groundPack(), ...stonesOnGrass()] });
SHOT.G06 = ({ t }) => ({ set: "valley", env: NIGHT, hums: [dadAtWall(t, "nervous"), boy(stand(HIDE_BOY[0], HIDE_BOY[1], PI + 0.5, KS), "shock", {}, BOY_NIGHT)], items: [groundPack(), ...stonesOnGrass()] });

// ================================================================== H, J: Dad tells him
const BLOOD = (hs: Hum[]): Item[] => {
  const h = hs.find((x) => x.key === "dad")!;
  return (["L", "R"] as const).map((sd) => ({ k: "blood" as const, p: heldWorld(h.pose, sd, h.s) }));
};
SHOT.H01 = ({ t, u }) => ({
  set: "valley", env: NIGHT,
  hums: [boy(walkAB(HIDE_BOY, BOY_W, t, ST("H01") + 0.2, ST("H01") + 1.8, KS), "nervous", { talk: talkAt(t, ST("H01"), ST("H01") + 0.4) }, BOY_NIGHT), dad(stand(DAD_W[0], DAD_W[1], lerp(PI, PI - 2.6, ss(0.3, 0.75, u)), DS, { armL: 0.5, armR: 0.5 }), emo(t, [[0, "fierce"], [ST("H01") + 0.6, "shock"]]), 0)],
  items: [groundPack(), ...stonesOnGrass()],
});
const dadFacing = (t: number, e: Emotion | Emo, o: Partial<Pose> = {}, h: Partial<Hum> = {}) => dad(lookAt(stand(DAD_W[0], DAD_W[1], PI - 2.6, DS, { armL: 0.35, armR: 0.35, ...o }), DS, [BOY_W[0], 1.0, BOY_W[1]], 0.9), e, 0, h);
const boyFacing = (e: Emotion | Emo, o: Partial<Pose> = {}) => boy(lookAt(stand(BOY_W[0], BOY_W[1], PI + 0.5, KS, o), KS, [DAD_W[0], 2.0 + valleyY(DAD_W[0], DAD_W[1]), DAD_W[1]], 0.9), e, {}, BOY_NIGHT);
SHOT.H03 = ({ t }) => {
  const d = dadFacing(t, "sad", { armL: 1.15, armR: 1.15, outL: -0.35, outR: -0.35, headPitch: 0.4 });
  return { set: "valley", env: NIGHT, hums: [d, boyFacing("shock")], items: [groundPack(), ...BLOOD([d]).map((b) => ({ ...b, p: [b.p[0], b.p[1] + valleyY(DAD_W[0], DAD_W[1]), b.p[2]] as V3 }))] };
};
SHOT.H04 = () => ({ set: "valley", env: { ...NIGHT, level: 0.9, amp: 0.16, foam: 0.45 }, hums: [] });
SHOT.H05 = ({ t }) => ({ set: "valley", env: NIGHT, hums: [dadFacing(t, "sad", {}, { talk: talkAt(t, ...span(13, "The", "nothing.", 2, 1)) }), boyFacing("curious")], items: [groundPack()] });
SHOT.H06 = ({ t }) => ({ set: "valley", env: NIGHT, hums: [dad(stand(DAD_W[0], DAD_W[1], PI + 0.6, DS, { armL: 0.3, armR: 0.3, headPitch: 0.15 }), "sad", 0, { talk: talkAt(t, ...span(13, "Everyone", "nothing.", 1, 2)) }), boyFacing("sad")], items: [groundPack()] });
const kneelDad = (t: number, e: Emotion | Emo, h: Partial<Hum> = {}) => dad(kneel(DAD_W[0] + 0.25, DAD_W[1] + 0.55, PI - 2.6, DS, 1, { armL: 1.35, armR: 1.35, outL: -0.32, outR: -0.32, headPitch: -0.1 }), e, 0, h);
SHOT.J01 = ({ t }) => ({ set: "valley", env: NIGHT, hums: [kneelDad(t, "sad", { talk: talkAt(t, ...span(14, "But", "you.")) }), boyFacing("sad", { headPitch: 0.1 })], items: [groundPack()] });
SHOT.J02 = ({ t }) => ({ set: "valley", env: NIGHT, hums: [boyFacing(emo(t, [[0, "sad"], [ST("J02") + 0.8, "sob"]]), { headPitch: 0.1 }), kneelDad(t, "sad", { talk: talkAt(t, ...span(14, "So", "fine.")) })], items: [groundPack()] });
SHOT.J02b = ({ t }) => ({ set: "valley", env: NIGHT, hums: [kneelDad(t, emo(t, [[0, "sad"], [ST("J02b") + 0.5, "sob"]]), { talk: talkAt(t, ...span(14, "everything", "fine.")) }), boyFacing("sob")], items: [groundPack()] });
SHOT.J03 = ({ t, u }) => ({ set: "valley", env: NIGHT, hums: [dadAtWall(t, "sad", { armL: lerp(1.2, 2.0, ss(0, 0.6, u)), armR: lerp(1.2, 2.0, ss(0, 0.6, u)), headPitch: 0.3 }, 0, { held: { side: "R", kind: "stone" }, talk: talkAt(t, ...span(15, "Every", "wall.")) }), boyFacing("sad")], items: [groundPack()] });
SHOT.J04 = ({ t }) => ({ set: "valley", env: NIGHT, hums: [dadAtWall(t, "sad", { armL: 0.4, armR: 0.4 }), boy(stand(DAD_W[0] + 0.75, DAD_W[1] + 0.35, PI - 0.3, KS, { armR: 0.5, outR: -0.25 }), "sad", {}, BOY_NIGHT)], items: [groundPack()] });

// ================================================================== K, L: the storm
const STORM: Partial<Env> = { night: true, rain: 1, wet: true };
const flashAt = (t: number, times: number[]) => times.reduce((a, t0) => Math.max(a, t >= t0 && t < t0 + 0.35 ? (1 - (t - t0) / 0.35) * (0.6 + 0.4 * Math.sin((t - t0) * 60)) : 0), 0);
const levelAt = (t: number) => lerp(0.9, 5.7, ss(ST("K03"), ST("L03") + 0.4, t));
const stormEnv = (t: number, o: Partial<Env> = {}): Partial<Env> => ({ ...STORM, level: levelAt(t), amp: lerp(0.25, 0.55, ss(ST("K03"), ST("K05"), t)), foam: 0.75, spray: ss(ST("K04") - 0.5, ST("K04") + 0.6, t), ...o });
SHOT.K01 = ({ t }) => ({ set: "valley", env: { ...STORM, level: 0.9, amp: 0.2, foam: 0.5, flash: flashAt(t, [ST("K01") + 0.9]) }, hums: [] });
SHOT.K02 = ({ t }) => ({ set: "valley", env: { ...STORM, level: 0.9, amp: 0.25, flash: flashAt(t, [ST("K02") + 0.5]) }, hums: [] });
SHOT.K03 = ({ t }) => ({ set: "valley", env: { ...stormEnv(t), level: 1.8, amp: 0.45, foam: 0.85, spray: 0 }, hums: [] });
SHOT.K04 = ({ t }) => ({ set: "valley", env: { ...stormEnv(t), level: 4.2, spray: 1, flash: flashAt(t, [ST("K04") + 0.4]) }, hums: [] });
SHOT.K05 = ({ t }) => ({ set: "valley", env: { ...stormEnv(t), level: 5.4, spray: 1.1 }, hums: [] });
const townsfolkOut = (t: number): Hum[] => [0, 1, 2, 3, 4, 5].map((i) => folk(i, walkAB([-8 + i * 3.2, 24.5], [-6 + i * 2.2, 18.2 + hash(i) * 1.2], t, ST("L01") - 0.2 + i * 0.12, ST("L01") + 2.4, AS, {}, 1), i % 2 ? "shock" : "nervous"));
SHOT.L01 = ({ t }) => ({ set: "valley", env: { ...stormEnv(t), spray: 0.6, flash: flashAt(t, [ST("L01") + 1.0]) }, hums: townsfolkOut(t) });
const ridgeCrowd = (t: number, e: Emotion = "shock"): Hum[] => [0, 1, 2, 3, 4, 5, 6].map((i) => folk(i, lookAt(stand(-3.6 + i * 1.25 + (i > 2 ? 1.3 : 0), -2.6 - 0.9 * hash(i * 3), PI + (hash(i) - 0.5) * 0.4, AS, { armL: 0.2, armR: 0.2 }), AS, [0, 7, WALL.z], 0.8), i % 3 ? e : "sob"));
SHOT.L02 = ({ t }) => ({ set: "valley", env: { ...stormEnv(t), spray: 0.8 }, hums: ridgeCrowd(t) });
const pushing = (x: number, s: number, key: "dad" | "boy" | number, t: number, e: Emotion | Emo): Hum => {
  const p = stand(x, PUSH_Z + (s < 1 ? -0.08 : 0), PI, s, { pitch: 0.38, armL: 1.5 + 0.05 * Math.sin(t * 13 + x), armR: 1.5 + 0.05 * Math.sin(t * 11 + x), outL: -0.05, outR: -0.05, legL: -0.35, legR: 0.35, headPitch: -0.3 });
  if (key === "dad") return dad(p, e, 0, { sweat: true });
  if (key === "boy") return boy(p, e, {}, BOY_NIGHT);
  return folk(key, p, e);
};
SHOT.L03 = ({ t }) => ({ set: "valley", env: { ...stormEnv(t), shake: 1, jets: 0.6, crack: 0.3 }, hums: [pushing(DAD_W[0], DS, "dad", t, "fierce")] });
SHOT.L04 = ({ t, u }) => ({ set: "valley", env: { ...stormEnv(t), shake: 1, jets: 1, crack: lerp(0.3, 1, u), flash: flashAt(t, [ST("L04") + 0.15]) }, hums: [pushing(DAD_W[0], DS, "dad", t, "fierce")] });
SHOT.L05 = ({ t }) => ({ set: "valley", env: { ...stormEnv(t), shake: 1, jets: 1, crack: 1 }, hums: [pushing(DAD_W[0], DS, "dad", t, emo(t, [[0, "fierce"], [ST("L05") + 0.8, "angry"]]))] });
SHOT.L06 = ({ t }) => ({ set: "valley", env: { ...stormEnv(t), shake: 1, jets: 1, crack: 1 }, hums: [pushing(DAD_W[0], DS, "dad", t, "fierce"), pushing(DAD_W[0] + 0.95, KS, "boy", t, "fierce"), pushing(DAD_W[0] - 1.05, AS, 2, t, "fierce"), pushing(DAD_W[0] + 2.0, AS, 5, t, "fierce"), pushing(DAD_W[0] - 2.1, AS, 3, t, "fierce")] });
SHOT.L07 = ({ t, u }) => ({ set: "valley", env: { ...stormEnv(t), spray: 1.6, shake: 1 - ss(0.4, 1, u), jets: 1 - ss(0.3, 0.9, u), crack: 1, flash: flashAt(t, [ST("L07") + 0.12]) }, hums: [pushing(DAD_W[0], DS, "dad", t, emo(t, [[0, "fierce"], [ST("L07") + 0.5, "shock"]])), pushing(DAD_W[0] + 0.95, KS, "boy", t, "fierce"), pushing(DAD_W[0] - 1.05, AS, 2, t, "fierce")] });

// ================================================================== M, N: morning
const DAWN: Partial<Env> = { night: false, rain: 0, wet: true, level: 0.55, amp: 0.06, foam: 0.2, crack: 1 };
SHOT.M01 = () => ({ set: "valley", env: DAWN, hums: [] });
SHOT.M02 = () => ({ set: "valley", env: DAWN, hums: [] });
SHOT.M03 = ({ t }) => ({
  set: "valley", env: DAWN,
  hums: [
    folk(1, onWall(-3.0, 0.3, AS, { armL: 1.3, armR: 1.3, outL: -0.5, outR: -0.5 }), "sob"),
    folk(2, onWall(-2.35, -0.2, AS, { armL: 1.3, armR: 1.3, outL: -0.5, outR: -0.5 }), "sob"),
    folk(4, onWall(-0.6, 0.1, AS, { armL: 0.3, armR: 0.3, headPitch: -0.2 }), "joy"),
    folk(6, onWall(1.2, -0.3, AS, { armL: 2.5, armR: 2.5, outL: 0.3, outR: 0.3 }), "joy"),
    folk(5, onWall(3.0, 0.4, AS, {}), "sob"),
  ].map((h) => ({ ...h, abs: true })),
});
SHOT.M04 = ({ t }) => ({ set: "valley", env: DAWN, hums: [hum("oldw", OLD_WOMAN, 1.0, lookAt(stand(-2.2, PUSH_Z + 0.1, PI, 1.0, { armR: 1.35, outR: -0.1, armL: 0.25, pitch: 0.06 }), 1.0, [-2.2, 5.8, WALL.z], 0.9), "sob", 25)] });
const PACK_N: V3 = [DAD_W[0] + 0.9, 0, DAD_W[1] + 1.2];
SHOT.N01 = () => ({ set: "valley", env: DAWN, hums: [], items: [{ k: "pack", p: [PACK_N[0], valleyY(PACK_N[0], PACK_N[2]), PACK_N[2]], yaw: 0.6 }] });
SHOT.N01b = ({ t }) => ({ set: "valley", env: DAWN, hums: [dad(stand(DAD_W[0], DAD_W[1] + 0.5, 0.3, DS, { armL: 0.15 + 0.4 * Math.max(0, Math.sin(t * 3)), armR: 0.15 + 0.4 * Math.max(0, Math.sin(t * 3 + 1)), outL: 0.2, outR: 0.2, twist: 0.15 * Math.sin(t * 3) }), "curious", 0)], items: [{ k: "pack", p: [PACK_N[0], valleyY(PACK_N[0], PACK_N[2]), PACK_N[2]], yaw: 0.6 }] });
SHOT.N02 = ({ t, u }) => ({ set: "valley", env: DAWN, hums: [dad(stand(DAD_W[0], DAD_W[1] + 0.5, 0.25, DS, { pitch: lerp(0.1, -0.06, ss(0, 0.6, u)), armL: lerp(0.3, 0.12, u), armR: lerp(0.3, 0.12, u), headPitch: lerp(0.1, -0.2, ss(0, 0.6, u)) }), emo(t, [[0, "curious"], [ST("N02") + 0.6, "happy"]]), 0)] });
const dadToBoy = (t: number, e: Emotion | Emo, h: Partial<Hum> = {}) => dad(lookAt(stand(DAD_W[0], DAD_W[1] + 0.5, 0.65, DS, { armL: 0.2, armR: 0.2 }), DS, [DAD_W[0] + 1.0, 1.0 + valleyY(DAD_W[0], DAD_W[1]), DAD_W[1] + 1.4], 0.9), e, 0, h);
const boyToDad = (e: Emotion | Emo) => boy(lookAt(stand(DAD_W[0] + 0.95, DAD_W[1] + 1.4, PI + 0.6, KS), KS, [DAD_W[0], 2.1 + valleyY(DAD_W[0], DAD_W[1]), DAD_W[1] + 0.5], 0.9), e, {}, BOY);
SHOT.N03 = ({ t }) => ({ set: "valley", env: DAWN, hums: [dadToBoy(t, "smile"), boyToDad("curious")] });
SHOT.N04 = ({ t }) => ({ set: "valley", env: DAWN, hums: [dadToBoy(t, "happy", { talk: talkAt(t, ...span(24, "Everything's", "buddy.")) }), boyToDad("curious")] });
SHOT.N05 = ({ t, u }) => ({ set: "valley", env: DAWN, hums: [dad(lookAt(stand(DAD_W[0], DAD_W[1] + 0.5, 0.65, DS, { armR: 0.95, outR: -0.35, armL: 0.2 }), DS, [DAD_W[0] + 0.5, 1.2 + valleyY(DAD_W[0], DAD_W[1]), DAD_W[1] + 1.0], 0.9), "smile", 0), boyToDad("happy")] });
SHOT.N06 = ({ t, u }) => ({
  set: "valley", env: DAWN,
  hums: [
    dad(stand(DAD_W[0] + 0.3, DAD_W[1] + 0.9, 0.7, DS, { armL: 1.25, armR: 1.25, outL: -0.55, outR: -0.55 }), "happy", 0),
    boy(stand(DAD_W[0] + 0.72, DAD_W[1] + 1.3, PI + 0.7, KS, { armL: 1.35, armR: 1.35, outL: -0.55, outR: -0.55 }), "joy", {}, BOY),
  ],
});

// ================================================================== stageAt
/** the ground under a valley point (the bridge deck where it spans the creek) */
export const groundV = (x: number, z: number) => (Math.abs(x - BRIDGE.x) < BRIDGE.w / 2 + 0.05 && z > BRIDGE.z0 && z < BRIDGE.z1 ? BRIDGE.y + 0.06 : valleyY(x, z));
export const stageAt = (t: number, id: string): Stage => {
  const row = shot(id);
  const f = SHOT[id];
  if (!f) throw new Error(`no staging for ${id}`);
  const d = row.end - row.t;
  const b = f({ t, u: clamp((t - row.t) / d), d, id });
  const e: Env = { ...ENV0, ...(b.env ?? {}) };
  const gy = (x: number, z: number) => (b.set === "out" ? groundY(x, z) : b.set === "valley" ? groundV(x, z) : 0);
  const hums = (b.hums ?? []).map((h0) => {
    const h = h0.abs ? h0 : { ...h0, pose: { ...h0.pose, y: h0.pose.y + gy(h0.pose.x, h0.pose.z) } };
    if (h.still) return { ...h, blink: h.blink ?? false };
    const live = alive({ key: h.key, look: h.look, pose: h.pose, emotion: h.emotion, s: h.s, blinkSeed: h.seed }, t);
    return { ...h, pose: live.pose, blink: h.blink ?? (h.emotion !== "sleep" && !h.face2 && blinkAt(t, h.seed)) };
  });
  const items = [...(b.items ?? [])];
  for (const h of hums) {
    const lying = Math.abs(h.pose.pitch) > 0.6;
    const g0 = gy(h.pose.x, h.pose.z);
    if (!lying && !h.abs && h.pose.y < (L + 0.1) * h.s + g0 + 0.3) items.push({ k: "blob", p: [h.pose.x, g0, h.pose.z], sx: 0.95 * h.s * (h.key === "dad" ? 1.25 : 1), sz: 0.7 * h.s, op: 0.5 });
    if (h.sweat) items.push({ k: "drips", p: facePoint(h.pose, h.s), t });
  }
  return { set: b.set, env: e, hums, items, id };
};
export const humOf = (st: Stage, key: string) => st.hums.find((a) => a.key === key);
export const SHOT_IDS = () => Object.keys(SHOT);
export const STEPS_X = -3;
export { facePoint, heldWorld, hash, ST, K_ST, LIAR_P, TALK_P, THROW_P, LIT_P, LMOM_P, DAD_CAR, DAD_W, BOY_W, HIDE_BOY, PUSH_Z, WALL_TOP, BED_K, BED_D, DAD_X0, DAD_Z, PACK_G, PACK_N, RIVER };
