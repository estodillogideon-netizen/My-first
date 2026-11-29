// The staging of "I Can See Everyone's Last Words": pure functions of t and the shot. Sets:
//   out      the town (mask/Town.tsx + words/Sets.tsx): the school yard round the origin (the school front at z -12, the
//            gate at x +-3.2, z 9.5), the street along x at z 14 (pavements at z ~10.2 and ~18.4), the old houses facing
//            it from the south (fronts at z 19.5), the plaza market at x ~36
//   home     the kitchen (mask Rooms HM): the counter along -z, the window at +x, the table at (0, 0.3)
//   bedroom  Kai's room / Mom's room (Sets BR): the bed along -x, the mirror on the +x wall, the door at +z
// Everyone (but Kai) has their last words floating above their head (Hum.words). The man in the hood: his words show
// only "..." until he says them.
import type { Look } from "../blocky/Blocky";
import { clamp, hash, L, lerp, ss } from "../blocky/motion";
import type { Emotion, Pose, V3 } from "../blocky/motion";
import { alive, base, blinkAt, facePoint, heldWorld, SINK } from "../library/characters";
import { HM } from "../mask/Rooms";
import { groundY } from "../mask/Town";
import { FOLK, FOLK_WORDS, GRANDMA, KAI, KAI_PJ, KIDS, LEO, MOM, MOM_WORK, OLD_KAI, OLD_KAI_DOWN, PAK, REX, SC } from "./cast";
import type { WordStyle } from "./fx";
import { BAKERY, BENCH, BR, BUS_STOP, FLOWERS, LAMPS, MARKET, PAVE } from "./Sets";
import { shot, ST, W } from "./time";

export type Words = { text: string; style?: WordStyle; op?: number; shiver?: number; w?: number };
export type Hum = {
  key: string; look: Look; pose: Pose; emotion: Emotion; s: number; seed: number; blink?: boolean; still?: boolean;
  face2?: { emotion: Emotion; k: number }; talk?: number; words?: Words; shade?: number; light?: number; held?: { side: "L" | "R"; kind: "mug" | "apple" };
};
export type Item =
  | { k: "blob"; p: V3; sx: number; sz: number; op: number }
  | { k: "glow"; p: V3; s: number; c: string; op: number }
  | { k: "lamp"; p: V3; c: string; i: number; d?: number }
  | { k: "bus"; p: V3; yaw?: number }
  | { k: "truck"; p: V3 }
  | { k: "wordSparks"; p: V3; u: number; c?: string }
  | { k: "motes"; p: V3; u: number }
  | { k: "words"; p: V3; text: string; style: WordStyle; op: number; mirror?: boolean; w?: number };
export type SetName = "out" | "home" | "bedroom";
export type Env = { night: boolean; dusk: boolean; lamp: number; mom: boolean; noMirror: boolean; flash: number; dim: number };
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
const sitFloor = (x: number, z: number, yaw: number, s: number, o: Partial<Pose> = {}): Pose => ({ ...base(x, z, yaw, s), y: 0.13 * s, legL: 1.45, legR: 1.45, armL: 0.3, armR: 0.3, outL: 0.15, outR: 0.15, ...o });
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
const KS = SC.kid, AS = SC.adult, OS = SC.old;
const LOVE: Words = { text: "I love you, Kai.", style: "gold" };
const RUN: Words = { text: "Run. He's behind you.", style: "red", shiver: 0.4 };
const DOTS: Words = { text: "...", style: "plain", w: 0.7 };
const kai = (pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}, look: Look = KAI) => hum("kai", look, KS, pose, e, 3, o);
const mom = (pose: Pose, e: Emotion | Emo, words: Words | undefined, o: Partial<Hum> = {}, look: Look = MOM) => hum("mom", look, 1.06, pose, e, 6, { words, ...o });
const man = (pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}, look: Look = OLD_KAI) => hum("man", look, AS, pose, e, 13, { words: DOTS, shade: look === OLD_KAI ? 0.72 : 0, ...o });
const leo = (pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}) => hum("leo", LEO, KS, pose, e, 4, { words: { text: "Hold my hand." }, ...o });
const rex = (pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}) => hum("rex", REX, 0.94, pose, e, 5, { words: { text: "I'm sorry." }, ...o });
const pak = (pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}) => hum("pak", PAK, AS, pose, e, 8, { words: { text: "One more cookie." }, ...o });
const gran = (pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}) => hum("gran", GRANDMA, OS, pose, e, 7, { words: { text: "There you are." }, ...o });
const folk = (i: number, pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}) => hum(`f${i}`, FOLK[i % FOLK.length], AS, pose, e, 40 + i, { words: { text: FOLK_WORDS[i % FOLK_WORDS.length] }, ...o });
const KID_WORDS = ["Wait for me!", "Five more minutes!", "Catch!", "I'm not scared.", "Look, a rainbow!"];
const kid = (i: number, pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}) => hum(`k${i}`, KIDS[i % KIDS.length], KS, pose, e, 60 + i, { words: { text: KID_WORDS[i % KID_WORDS.length] }, ...o });
/** townsfolk strolling along x in lanes (each starts at x0 at the shot's start) */
type Lane = { i: number; x0: number; z: number; dir: 1 | -1; v?: number; e?: Emotion };
const strollers = (lanes: Lane[], t: number, t0: number): Hum[] =>
  lanes.map((l) => folk(l.i, walkReal(l.x0, l.z, l.dir > 0 ? PI / 2 : -PI / 2, t, t0 - 0.4 - hash(l.i) * 0.6, l.v ?? 0.85, AS, {}, 0.9 + 0.1 * hash(l.i * 3)), l.e ?? (["smile", "flat", "happy", "curious"][l.i % 4] as Emotion)));

// ------------------------------------------------------------------ env
const ENV0: Env = { night: false, dusk: false, lamp: 1, mom: false, noMirror: false, flash: 0, dim: 0 };
type Ctx = { t: number; u: number; d: number; id: string };
type Built = { set: SetName; env?: Partial<Env>; hums?: Hum[]; items?: Item[] };
const SHOT: Record<string, (c: Ctx) => Built> = {};
const NIGHT: Partial<Env> = { night: true };
const DUSK: Partial<Env> = { dusk: true };
/** the street lamps near the action at night: real lights */
const nightLamps = (xs: number[]): Item[] => LAMPS.filter((p) => xs.some((x) => Math.abs(p[0] - x) < 9)).map((p) => ({ k: "lamp", p: [p[0], 3.7, p[2]] as V3, c: "#ffb868", i: 22, d: 16 }));

// ================================================================== key places
const K_ST: [number, number] = [1.2, 14.6]; // Kai in the street (A, B)
/** the walk home at night: they walk west along the road at z 14.5 */
const HOME_V = 0.82, T_WALK = ST("L01") - 0.75;
const STOP_X = 10.27; // where they stop (by the lamp at x 10)
const HOME_X0 = STOP_X + HOME_V * (W(15, "I") - T_WALK);
const walkX = (t: number) => HOME_X0 - HOME_V * (Math.min(t, W(15, "I")) - T_WALK);
const KZ = 14.35, MZ = 14.95; // Kai on the north side, Mom on his left (south)
/** the hooded man running at them from the east along z 14.1 */
const MAN_Z = 14.1;
const T_REACH = ST("N01") + 0.1;
const manX = (t: number) => STOP_X + 0.9 + 2.9 * Math.max(0, T_REACH - t);
/** the truck (no lights) coming from the west along the road at 18 m/s; it reaches the man at T_HIT */
const MAN_HIT_X = STOP_X + 0.7;
const tHit = () => ST("N05") + 0.62;
const truckX = (t: number) => MAN_HIT_X - 1.6 + 18 * (t - tHit());
/** after: Mom and Kai on the pavement; the man lying in the road (head to -x), Kai kneeling by his head */
const FALL_K: [number, number] = [STOP_X + 1.2, 17.95];
const FALL_M: [number, number] = [STOP_X + 1.95, 18.25];
const MAN_LIE: [number, number] = [STOP_X + 4.4, 14.0];
const KNEEL: [number, number] = [STOP_X + 3.55, 14.72];
const MOM_BEHIND: [number, number] = [STOP_X + 3.0, 15.55];
const lieMan = (o: Partial<Pose> = {}) => lieAt(MAN_LIE[0], MAN_LIE[1], PI / 2, AS, 0.17 * AS, { armL: 0.12, armR: 0.18, outL: 0.25, outR: 0.2, legL: 0.05, legR: -0.08, ...o });
/** the flower shop: Mom (apron) in front of her booth arranging buckets; Kai on the step beside her */
const MOM_FL: [number, number] = [FLOWERS[0] - 0.2, 17.55];
const KAI_FL: [number, number] = [FLOWERS[0] - 1.6, 17.45];
const TREE_MAN: [number, number] = [18.3, 9.95];
/** the bus stop and the bus (pulls in along the south lane, heading +x) */
const BUS_Z = 15.75;
const busX = (t: number) => BUS_STOP[0] + 4.2 + 12 * Math.pow(Math.max(0, 1 - (t - ST("H04")) / 1.4), 2);
const STOP_M: [number, number] = [BUS_STOP[0] + 0.5, 17.75];
const STOP_K: [number, number] = [BUS_STOP[0] + 1.3, 17.7];
/** the market: Mom at the apple stall */
const MKT_M: [number, number] = [MARKET[0] - 3.2, MARKET[2] - 1.45];
const MKT_K: [number, number] = [MARKET[0] - 4.1, MARKET[2] - 1.6];
/** school yard */
const YARD_K: [number, number] = [1.4, -3.2];
const REX_W: [number, number] = [-5.2, -11.45];
/** the kitchen: Mom at the counter, Kai at the door side */
const KIT_M: [number, number] = [0.5, -1.85];
const KIT_K: [number, number] = [-2.0, 2.05];
/** Kai's bedroom: the bed, the mirror */
const BED_K: [number, number] = [BR.bed[0], BR.bed[1] - 0.05];
const BED_M: [number, number] = [BR.bed[0] + 0.73, BR.bed[1] + 0.25];
const MIR_K: [number, number] = [BR.mirror[0] - 0.95, BR.mirror[2]];

// ================================================================== A, B: the words over everyone
const LANES_S: Lane[] = [
  { i: 0, x0: -3.0, z: 12.2, dir: 1 }, { i: 1, x0: 6.5, z: 13.0, dir: -1 }, { i: 2, x0: -1.5, z: 16.3, dir: 1 }, { i: 3, x0: 8.0, z: 17.2, dir: -1 },
  { i: 4, x0: 3.2, z: 13.2, dir: -1 }, { i: 5, x0: 4.4, z: 17.0, dir: -1 }, { i: 6, x0: -0.6, z: 18.3, dir: 1 }, { i: 9, x0: 10.5, z: 11.4, dir: -1 }, { i: 8, x0: 11.0, z: 17.6, dir: -1 },
];
const LANES_A: Lane[] = [
  { i: 0, x0: -3.6, z: 12.0, dir: 1 }, { i: 1, x0: 5.4, z: 12.9, dir: -1 }, { i: 2, x0: -1.8, z: 16.6, dir: 1 }, { i: 3, x0: 4.0, z: 17.6, dir: -1 },
  { i: 4, x0: -5.4, z: 13.3, dir: 1 }, { i: 5, x0: 7.6, z: 16.2, dir: -1 }, { i: 6, x0: -7.0, z: 15.4, dir: 1 },
];
SHOT.A01 = ({ t, u }) => ({ set: "out", hums: [kai(stand(K_ST[0], K_ST[1], -PI / 2 + 0.25, KS, { headPitch: lerp(-0.1, -0.32, u), headYaw: lerp(-0.3, 0.2, u) }), emo(t, [[0, "curious"], [ST("A01") + 1.2, "smile"]])), ...strollers(LANES_S, t, ST("A01"))] });
SHOT.A02 = ({ t, u }) => ({ set: "out", hums: [kai(stand(K_ST[0], K_ST[1], -PI / 2 + 0.2, KS, { headPitch: -0.35, headYaw: lerp(0.35, -0.2, u) }), "curious"), ...strollers(LANES_S, t, ST("A01"))] });
SHOT.A03 = ({ t }) => ({
  set: "out",
  hums: [
    folk(7, walkReal(-0.6, 13.4, PI / 2, t, ST("A03") - 1, 0.6, AS), "happy"),
    folk(8, walkReal(0.2, 12.7, PI / 2 + 0.1, t, ST("A03") - 1.2, 0.6, AS), "curious"),
    ...strollers(LANES_A.slice(2, 5), t, ST("A01")),
  ],
});
SHOT.A04 = ({ t }) => ({ set: "out", hums: [kai(walkReal(K_ST[0] + 0.3, K_ST[1], -PI / 2 + 0.1, t, ST("A04") - 0.3, 0.7, KS, { headPitch: -0.15 }), "smile"), ...strollers(LANES_A.filter((l) => Math.abs(l.z - K_ST[1]) > 1.6), t, ST("A01"))] });
SHOT.B01 = ({ t }) => ({ set: "out", hums: strollers([...LANES_S, { i: 7, x0: 2.0, z: 14.1, dir: 1 }, { i: 9, x0: 7.0, z: 15.5, dir: -1 }], t, ST("B01")) });
SHOT.B02 = ({ t }) => ({ set: "out", hums: [kai(stand(K_ST[0] - 1.2, K_ST[1], 0.0, KS, { headPitch: -0.12, headYaw: -0.2, armL: 0.08, armR: 0.08 }), emo(t, [[0, "smile"], [ST("B02") + 0.5, "sad"]])), ...strollers(LANES_A.slice(3), t, ST("B02"))] });
SHOT.B03 = ({ t }) => ({ set: "out", hums: strollers([...LANES_S, { i: 7, x0: 3.0, z: 14.4, dir: 1 }], t, ST("B03")) });
SHOT.B03b = ({ t, u }) => ({
  set: "out",
  hums: [
    kid(1, walkReal(-1.0, 16.4, PI / 2, t, ST("B03b") - 0.4, 1.0, KS, { legL: 0.7 * Math.sin(t * 9), legR: -0.7 * Math.sin(t * 9), bob: -0.06 * Math.abs(Math.sin(t * 9)) }), "joy"),
    folk(7, sitAt(1.6, 17.9, PI, AS, 0.45, { armL: 1.1, armR: 1.1, outL: -0.25, outR: -0.25, headPitch: 0.35 + 0.05 * u }), "flat"),
    ...strollers(LANES_A.slice(0, 2), t, ST("B03b")),
  ],
});
SHOT.B04 = ({ t }) => ({ set: "out", hums: [kai(walkReal(K_ST[0] + 1.0, K_ST[1], -PI / 2, t, ST("B04"), 0.6, KS), "smile", { words: undefined }), ...strollers(LANES_A, t, ST("B03")), ...strollers([{ i: 7, x0: -9, z: 12.6, dir: 1 }, { i: 8, x0: 9.5, z: 15.8, dir: -1 }], t, ST("B04"))] });

// ================================================================== C: school (Leo, Rex)
const yardKids = (t: number): Hum[] => [
  kid(0, walkReal(-3.2, -6.0, 0.6, t, ST("C01") - 1, 0.5, KS), "happy"),
  kid(2, stand(-5.4, -4.6, 0.9, KS, { armL: 0.2, armR: 1.4 + 0.25 * Math.sin(t * 6), outR: 0.3 }), "joy"),
  kid(3, stand(-4.4, -3.9, -2.2, KS, { headYaw: 0.2 }), "smile"),
  kid(4, walkReal(5.8, -8.5, -2.6, t, ST("C01") - 1, 0.6, KS), "curious"),
];
SHOT.C01 = ({ t }) => ({
  set: "out",
  hums: [
    kai(lookAt(stand(YARD_K[0], YARD_K[1], 0.9, KS, { armL: 0.08, armR: 0.1 }), KS, [YARD_K[0] + 2.0, 1.1, YARD_K[1]], 0.8), "smile"),
    leo(walkAB([YARD_K[0] + 4.6, YARD_K[1] + 0.2], [YARD_K[0] + 0.9, YARD_K[1] - 0.05], t, ST("C01") - 0.2, ST("C01") + 1.3, KS, { armR: 2.5 + 0.3 * Math.sin(t * 12), outR: 0.3 }, 1), "joy"),
    ...yardKids(t),
  ],
});
const leoHug = (t: number, u: number): Hum[] => [
  kai(stand(YARD_K[0], YARD_K[1], 0.5, KS, { armL: 0.12, armR: 0.2, headYaw: 0.35 }), emo(t, [[0, "smile"], [ST("C01b") + 0.4, "happy"]])),
  leo(stand(YARD_K[0] + 0.78, YARD_K[1] - 0.12, -0.6, KS, { armR: 1.25, outR: -0.85, armL: 0.4, headYaw: -0.25 + 0.05 * Math.sin(t * 5) }), "joy", { talk: talkAt(t, ST("C01b"), ST("C01b") + 0.8) }),
];
SHOT.C01b = ({ t, u }) => ({ set: "out", hums: [...leoHug(t, u), ...yardKids(t)] });
SHOT.C02 = ({ t, u }) => ({ set: "out", hums: [...leoHug(t, u), ...yardKids(t).slice(0, 2)] });
const rexLean = (t: number, e: Emotion | Emo) => rex(stand(REX_W[0], REX_W[1], 0.15, 0.94, { armL: 1.15, armR: 1.15, outL: -0.62, outR: -0.62, pitch: -0.06, headPitch: -0.08 + 0.04 * Math.sin(t * 1.5), headYaw: 0.25 }), e);
SHOT.C03 = ({ t }) => ({ set: "out", hums: [rexLean(t, "angry"), kid(3, stand(REX_W[0] + 1.3, REX_W[1] + 1.0, -2.4, KS, { armL: 0.25, armR: 0.25, headPitch: 0.15 }), "nervous"), kid(1, walkReal(REX_W[0] + 4.5, REX_W[1] + 2.4, -PI / 2, t, ST("C03") - 1, 0.7, KS), "flat")] });
SHOT.C04 = ({ t }) => ({ set: "out", hums: [rexLean(t, emo(t, [[0, "angry"], [ST("C04") + 0.9, "gloom"]]))] });

// ================================================================== D: the bakery, Grandma
const PAK_P: [number, number] = [BAKERY[0] + 0.1, BAKERY[2] + 0.55];
const KAI_BAK: [number, number] = [BAKERY[0] - 0.9, 17.35];
SHOT.D01 = ({ t, u }) => ({
  set: "out",
  hums: [
    pak(stand(PAK_P[0], PAK_P[1], PI, AS, { armR: lerp(0.3, 1.1, ss(0.3, 0.8, u)), outR: 0.05, armL: 0.25, headYaw: 0.2 }), "happy"),
    kai(stand(KAI_BAK[0], KAI_BAK[1], 0.25, KS, { headPitch: -0.2 }), "smile"),
    folk(2, walkReal(-12.8, 16.9, PI / 2, t, ST("D01") - 0.5, 0.8, AS), "smile"),
  ],
});
SHOT.D02 = ({ t, u }) => {
  const chew = Math.max(0, Math.sin(t * 9)) > 0.4 ? 2 : 1;
  return { set: "out", hums: [pak(stand(PAK_P[0], PAK_P[1], PI, AS, { armR: 1.85 + 0.08 * Math.sin(t * 4), outR: -0.35, armL: 0.3, headPitch: -0.05 }), emo(t, [[0, "joy"], [ST("D02") + 0.9, "happy"]]), { talk: u > 0.15 && u < 0.8 ? chew : 0 })] };
};
const GRAN_P: [number, number] = [BENCH[0] - 0.25, BENCH[2] + 0.02];
const KAI_GR: [number, number] = [BENCH[0] - 1.6, 17.15];
SHOT.D03 = ({ t, u }) => ({
  set: "out",
  hums: [
    gran(lookAt(sitAt(GRAN_P[0], GRAN_P[1], PI, OS, 0.49, { armR: 2.4 + 0.35 * Math.sin(t * 8), outR: 0.35, armL: 0.5 }), OS, [KAI_GR[0], 1.0, KAI_GR[1]], 0.8), "joy"),
    kai(walkAB([KAI_GR[0] - 1.8, KAI_GR[1] - 0.8], KAI_GR, t, ST("D03") - 0.3, ST("D03") + 1.3, KS), "smile"),
  ],
});
SHOT.D04 = ({ t }) => ({ set: "out", hums: [gran(lookAt(sitAt(GRAN_P[0], GRAN_P[1], PI, OS, 0.49, { armR: 0.9, outR: 0.2, armL: 0.5 }), OS, [KAI_GR[0], 1.0, KAI_GR[1]], 0.8), "smile", { talk: talkAt(t, ...span(6, "There", "are")) })] });

// ================================================================== E: they never change
SHOT.E01 = ({ t }) => ({ set: "out", hums: strollers([...LANES_S, { i: 7, x0: 1.0, z: 14.1, dir: 1 }, { i: 9, x0: 6.0, z: 15.5, dir: -1 }], t, ST("E01")) });
SHOT.E02 = ({ t }) => ({ set: "out", hums: [kai(walkReal(K_ST[0] + 1.5, K_ST[1] + 0.2, -PI / 2, t, ST("E02") - 0.3, 0.6, KS, { armL: 0.05, armR: 0.05, outL: -0.1, outR: -0.1, headPitch: 0.3 }), "gloom"), ...strollers(LANES_A.slice(0, 5), t, ST("E01"))] });

// ================================================================== F: every night, Mom's words
const kaiInBed = (e: Emotion | Emo, o: Partial<Pose> = {}) => kai(lieAt(BED_K[0], BED_K[1], 0, KS, 0.72, { armL: 0.2, armR: 0.2, headPitch: -0.25, ...o }), e, {}, KAI_PJ);
const momOnBed = (t: number, e: Emotion | Emo, words: Words, o: Partial<Pose> = {}) =>
  mom(lookAt(sitAt(BED_M[0], BED_M[1], PI + 0.25, 1.06, 0.5, { armR: 0.9 + 0.1 * Math.sin(t * 2), outR: 0.25, armL: 0.4, pitch: 0.1, ...o }), 1.06, [BED_K[0], 0.8, BED_K[1] - 0.5], 0.9), e, words);
SHOT.F01 = ({ t, u }) => ({ set: "bedroom", env: { night: true }, hums: [kaiInBed("smile"), momOnBed(t, "smile", { ...LOVE, op: ss(0.2, 0.7, u) })] });
SHOT.F02 = ({ t }) => {
  const m = momOnBed(t, "smile", LOVE, { armR: 0.5 });
  return { set: "bedroom", env: { night: true }, hums: [kaiInBed("smile"), { ...m, pose: lookAt(m.pose, 1.06, [0.2, 1.3, -1.6], 0.5) }] };
};
SHOT.F03 = ({ t }) => ({ set: "bedroom", env: { night: true }, hums: [kaiInBed(emo(t, [[0, "smile"], [ST("F03") + 0.7, "happy"]]), { headPitch: -0.4, headYaw: 0.5 }), momOnBed(t, "smile", LOVE, { armR: 0.4 })] });

// ================================================================== G: this morning
const MUG = { side: "R" as const, kind: "mug" as const };
SHOT.G01 = ({ t }) => ({ set: "home", hums: [mom(stand(KIT_M[0], KIT_M[1], PI, 1.06, { armR: 0.9 + 0.1 * Math.sin(t * 5), armL: 0.8, outL: -0.1, outR: -0.1 }), "smile", RUN, { held: MUG })] });
SHOT.G02 = ({ t, u }) => ({ set: "home", hums: [kai(stand(KIT_K[0], KIT_K[1], PI + 0.35, KS, { armL: 0.1, armR: 0.1 }), emo(t, [[0, "smile"], [ST("G02") + 0.35, "shock"]]), {}, { ...KAI, acc: { ...KAI.acc, backpack: ["#e84a3a", "#2a2a30"] } })] });
SHOT.G03 = ({ t, u }) => ({ set: "home", hums: [mom(stand(KIT_M[0], KIT_M[1], lerp(PI, PI - 2.45, ss(0, 0.45, u)), 1.06, { armR: 0.75, outR: -0.3, armL: 0.15 }), "smile", { ...RUN, shiver: 0.6 }, { held: MUG, talk: talkAt(t, ST("G03") + 0.4, ST("G03") + 1.1) })] });
SHOT.G04 = ({ t }) => ({ set: "home", hums: [kai(stand(KIT_K[0], KIT_K[1], PI + 0.35, KS, { armL: 0.15, armR: 0.15, pitch: -0.04 }), emo(t, [[0, "shock"], [ST("G04") + 0.8, "nervous"]]), {}, { ...KAI, acc: { ...KAI.acc, backpack: ["#e84a3a", "#2a2a30"] } })] });

// ================================================================== H: everywhere she goes
SHOT.H01 = ({ t, u }) => ({
  set: "out",
  hums: [
    kai(stand(6.2, 10.5, lerp(-PI / 2 - 0.4, PI / 2 - 0.2, ss(0.25, 0.75, u)), KS, { armL: 0.1, armR: 0.1 }), "nervous", {}, { ...KAI, acc: { ...KAI.acc, backpack: ["#e84a3a", "#2a2a30"] } }),
    kid(0, walkReal(2.0, 11.4, PI, t, ST("H01") - 1.4, 0.9, KS), "happy"),
    kid(4, walkReal(0.8, 12.4, PI - 0.1, t, ST("H01") - 1.0, 0.9, KS), "smile"),
    kid(1, walkReal(-1.2, 10.9, PI + 0.3, t, ST("H01") - 1.2, 0.9, KS), "joy"),
  ],
});
SHOT.H02 = ({ t }) => ({
  set: "out",
  hums: [
    mom(walkReal(1.0, PAVE - 0.2, -PI / 2, t, ST("H02") - 0.2, 0.9, 1.06), "smile", RUN),
    kai(walkReal(3.2, PAVE - 0.1, -PI / 2, t, ST("H02") - 0.2, 0.9, KS, { headYaw: 0.25, headPitch: -0.05 }), "nervous"),
  ],
});
SHOT.H03 = ({ t }) => ({
  set: "out",
  hums: [
    mom(stand(MKT_M[0], MKT_M[1], 0, 1.06, { armR: 1.0 + 0.08 * Math.sin(t * 3), outR: -0.1, headPitch: 0.25 }), "smile", RUN, { held: { side: "R", kind: "apple" } }),
    kai(lookAt(stand(MKT_K[0], MKT_K[1], 0.9, KS, { armL: 0.1, armR: 0.2 }), KS, [MKT_K[0] + 3, 1.3, MKT_K[1] - 2], 0.7), "nervous"),
    folk(4, stand(MARKET[0] + 2.8, MARKET[2] - 1.5, 0.2, AS, { armL: 0.6 }), "smile"),
  ],
});
SHOT.H04 = ({ t }) => ({
  set: "out",
  hums: [mom(stand(STOP_M[0], STOP_M[1], -PI / 2 - 0.4, 1.06, { armL: 0.15 }), "smile", RUN), kai(lookAt(stand(STOP_K[0], STOP_K[1], -PI / 2 - 0.3, KS), KS, [STOP_M[0], 1.6, STOP_M[1]], 0.6), "nervous")],
  items: [{ k: "bus", p: [busX(t), 0, BUS_Z], yaw: PI }],
});
const momFlowers = (t: number, e: Emotion | Emo, words: Words, o: Partial<Pose> = {}, h: Partial<Hum> = {}) =>
  mom(stand(MOM_FL[0], MOM_FL[1], PI + 0.6, 1.06, { armL: 0.75 + 0.1 * Math.sin(t * 2.3), armR: 0.85 + 0.1 * Math.sin(t * 2.7 + 1), outL: -0.12, outR: -0.12, headPitch: 0.3, ...o }), e, words, h, MOM_WORK);
const kaiStep = (e: Emotion | Emo, o: Partial<Pose> = {}) => kai(sitAt(KAI_FL[0], KAI_FL[1], PI + 0.5, KS, 0.12, { armL: 0.5, armR: 0.5, ...o }), e);
SHOT.H05 = ({ t }) => ({ set: "out", env: DUSK, hums: [momFlowers(t, "smile", RUN), kaiStep("nervous", { headYaw: 0.6 })] });

// ================================================================== J: the man in the gray hood
SHOT.J01 = ({ t, u }) => ({
  set: "out",
  hums: [
    mom(stand(MKT_M[0], MKT_M[1], 0, 1.06, { armR: 1.0, outR: -0.1, headPitch: 0.25 }), "smile", RUN, { held: { side: "R", kind: "apple" } }),
    kai(stand(MKT_K[0], MKT_K[1], lerp(0.9, -PI / 2 + 0.3, ss(0.3, 0.7, u)), KS, { armL: 0.1, armR: 0.2 }), emo(t, [[0, "nervous"], [ST("J01") + 1.4, "shock"]])),
    man(stand(MARKET[0] - 7.0, MARKET[2] - 2.3, PI / 2 + 0.2, AS, { armL: 0.05, armR: 0.05 }), "flat"),
    folk(4, stand(MARKET[0] + 2.8, MARKET[2] - 1.5, 0.2, AS, { armL: 0.6 }), "smile"),
    folk(1, walkReal(MARKET[0] + 1.5, MARKET[2] - 4.4, PI / 2, t, ST("J01"), 0.7, AS), "happy"),
  ],
});
SHOT.J02 = ({ t }) => ({
  set: "out",
  hums: [
    man(stand(8.2, 10.35, 0.05, AS, { armL: 0.04, armR: 0.04 }), "flat"),
    kai(lookAt(stand(5.4, PAVE - 0.1, PI - 0.3, KS), KS, [8.2, 1.7, 10.35], 0.9), "nervous"),
    mom(walkReal(4.6, PAVE + 0.1, -PI / 2, t, ST("J02") - 0.5, 0.25, 1.06), "smile", RUN),
  ],
});
SHOT.J03 = ({ t }) => ({
  set: "out",
  hums: [mom(stand(STOP_M[0], STOP_M[1], -PI / 2 - 0.4, 1.06, { armL: 0.15 }), "smile", RUN), kai(stand(STOP_K[0], STOP_K[1], -PI / 2 - 0.2, KS, { headYaw: -0.7 }), "nervous"), man(stand(BUS_STOP[0] + 5.2, 17.9, -PI / 2 + 0.2, AS), "flat")],
});
SHOT.J04 = ({ t, u }) => ({ set: "out", env: DUSK, hums: [momFlowers(t, "smile", RUN), kaiStep(emo(t, [[0, "nervous"], [ST("J04") + 0.6, "shock"]]), { headYaw: lerp(0.4, 0.95, ss(0, 0.6, u)), headPitch: -0.05 }), man(stand(TREE_MAN[0], TREE_MAN[1], 0.4, AS), "flat")] });

// ================================================================== K: Mom laughs
SHOT.K01 = ({ t, u }) => ({
  set: "out", env: DUSK,
  hums: [
    momFlowers(t, "curious", RUN, { headPitch: 0.05 }, {}),
    kai(stand(MOM_FL[0] - 0.85, MOM_FL[1] - 0.1, PI - 0.7, KS, { armR: 0.75, outR: -0.2, armL: lerp(0.1, 1.35, ss(0.2, 0.6, u)), outL: lerp(0.05, 1.2, ss(0.2, 0.6, u)), headYaw: -0.3 }), "nervous", { talk: talkAt(t, ST("K01"), ST("K01") + 0.7) }),
  ],
});
SHOT.K02 = ({ t }) => ({
  set: "out", env: DUSK,
  hums: [
    mom(stand(MOM_FL[0], MOM_FL[1], -PI / 2 + 0.25, 1.06, { armL: 0.3, armR: 0.95, outR: -0.35, pitch: 0.05 + 0.03 * Math.sin(t * 14) }), "joy", RUN, { talk: talkAt(t, ...span(13, "Nobody's", "silly")) }, MOM_WORK),
    kai(stand(MOM_FL[0] - 0.85, MOM_FL[1] - 0.1, PI / 2, KS, { armL: 0.3, outL: 0.2, headPitch: -0.2 }), "nervous"),
  ],
});
SHOT.K03 = ({ t }) => ({
  set: "out", env: DUSK,
  hums: [
    mom(stand(MOM_FL[0], MOM_FL[1], PI + 0.2, 1.06, { armR: 0.4, armL: 0.25 }), "smile", RUN, { talk: talkAt(t, ...span(13, "Nobody's", "silly")) }, MOM_WORK),
    kai(stand(MOM_FL[0] - 0.85, MOM_FL[1] - 0.1, PI - 0.15, KS, { armL: 0.2 }), "nervous"),
  ],
});

// ================================================================== L: the walk home
const walkingHome = (t: number, o: { kai?: Partial<Pose>; mom?: Partial<Pose> } = {}, eK: Emotion | Emo = "nervous", eM: Emotion | Emo = "smile"): Hum[] => [
  kai(walkReal(walkX(t), KZ, -PI / 2, t, T_WALK, 0, KS, { armL: 0.25, outL: 0.22, ...o.kai }), eK),
  mom(walkReal(walkX(t) + 0.05, MZ, -PI / 2, t, T_WALK + 0.2, 0, 1.06, { armR: 0.3, outR: 0.25, ...o.mom }), eM, RUN),
];
SHOT.L01 = ({ t }) => ({ set: "out", env: NIGHT, hums: walkingHome(t), items: nightLamps([walkX(t)]) });
SHOT.L02 = ({ t }) => ({ set: "out", env: NIGHT, hums: [], items: nightLamps([walkX(t) - 6]) });
SHOT.L03 = ({ t }) => ({ set: "out", env: NIGHT, hums: walkingHome(t, { kai: { headYaw: 0.5 } }), items: nightLamps([walkX(t)]) });
SHOT.L04 = ({ t }) => ({ set: "out", env: NIGHT, hums: [man(walkReal(walkX(t) + 6.5, MAN_Z, -PI / 2, t, ST("L04") - 0.4, 0, AS), "flat")], items: nightLamps([walkX(t) + 6]) });

// ================================================================== M: he's running at me
const stopped = (t: number, eK: Emotion | Emo, eM: Emotion | Emo, ok: Partial<Pose> = {}, om: Partial<Pose> = {}, mw: Words = RUN): Hum[] => [
  kai(stand(STOP_X, KZ, PI / 2, KS, { armL: 0.3, outL: 0.25, ...ok }), eK),
  mom(stand(STOP_X + 0.05, MZ, PI / 2 + 0.3, 1.06, { armR: 0.35, outR: 0.25, ...om }), eM, mw),
];
const running = (t: number, e: Emotion | Emo = "flat") => man(walkReal(manX(t), MAN_Z, -PI / 2, t, 60, 0, AS, {}, 1.25, 1), e);
SHOT.M01 = ({ t, u }) => ({ set: "out", env: NIGHT, hums: [kai(stand(STOP_X, KZ, lerp(-PI / 2, PI / 2, ss(0.05, 0.7, u)), KS, { armL: 0.3, outL: 0.25 }), emo(t, [[0, "nervous"], [ST("M01") + 0.6, "shock"]])), mom(stand(STOP_X + 0.05, MZ, -PI / 2, 1.06, { armR: 0.35, outR: 0.25 }), "smile", RUN)], items: nightLamps([STOP_X]) });
SHOT.M02 = ({ t }) => ({ set: "out", env: NIGHT, hums: [running(t)], items: nightLamps([manX(t), STOP_X]) });
SHOT.M03 = ({ t }) => ({ set: "out", env: NIGHT, hums: stopped(t, "shock", "shock"), items: nightLamps([STOP_X]) });
SHOT.M04 = ({ t }) => ({ set: "out", env: NIGHT, hums: [...stopped(t, "shock", "shock", {}, { armR: 1.4, outR: 0.4, armL: 0.9, pitch: 0.12 }, { ...RUN, shiver: 1 }).map((h) => (h.key === "mom" ? { ...h, talk: talkAt(t, ...span(16, "Run", "you")) } : h)), running(t)], items: nightLamps([STOP_X]) });
SHOT.M05 = ({ t }) => ({ set: "out", env: NIGHT, hums: [...stopped(t, "shock", "shock", {}, { armR: 1.4, outR: 0.4, armL: 0.9 }, { ...RUN, shiver: 1 }), running(t)], items: nightLamps([STOP_X]) });
SHOT.M06 = ({ t }) => ({ set: "out", env: NIGHT, hums: stopped(t, "shock", "shock", {}, { armR: 1.4, outR: 0.4, armL: 0.9 }, { ...RUN, shiver: 1.2, w: 1.15 }), items: nightLamps([STOP_X]) });

// ================================================================== N: the push, the truck
SHOT.N01 = ({ t, u }) => ({
  set: "out", env: NIGHT,
  hums: [...stopped(t, "shock", "shock", {}, { armR: 1.3, outR: 0.4 }, { ...RUN, shiver: 1 }), man(stand(STOP_X + lerp(1.9, 1.0, u), MAN_Z - 0.05, -PI / 2 - 0.15, AS, { armL: lerp(0.4, 1.45, u), armR: lerp(0.4, 1.45, u), outL: 0.1, outR: 0.1, pitch: 0.18 }), "fierce")],
  items: nightLamps([STOP_X]),
});
SHOT.N02 = ({ t, u }) => {
  const k = ss(0, 0.7, u);
  return {
    set: "out", env: NIGHT,
    hums: [
      kai(stand(lerp(STOP_X - 0.1, STOP_X + 0.5, k), lerp(KZ, KZ + 1.4, k), PI / 2, KS, { pitch: -0.5 * k, armL: 0.9 * k + 0.3, armR: 1.2 * k, legL: -0.3 * k, legR: 0.4 * k }), "shock"),
      mom(stand(lerp(STOP_X + 0.1, STOP_X + 0.8, k), lerp(MZ, MZ + 1.5, k), PI / 2 + 0.3, 1.06, { pitch: -0.45 * k, armR: 1.4, armL: 1.0 + 0.4 * k, outL: 0.3, legL: -0.25 * k, legR: 0.35 * k }), "shock", { ...RUN, shiver: 1 }),
      man(stand(STOP_X + 0.75, MAN_Z + 0.25 * k, 0.2, AS, { armL: 1.5, armR: 1.5, outL: -0.05, outR: -0.05, pitch: 0.25 + 0.1 * k }), "fierce"),
    ],
    items: nightLamps([STOP_X]),
  };
};
SHOT.N03 = ({ t, u }) => ({
  set: "out", env: NIGHT,
  hums: [
    kai(sitFloor(FALL_K[0], FALL_K[1], PI - 0.2, KS, { armL: 0.9, armR: 0.6, outL: 0.3, pitch: lerp(-0.4, -0.15, u) }), "shock"),
    mom(sitFloor(FALL_M[0], FALL_M[1], PI + 0.4, 1.06, { armR: 1.0, armL: 0.5, pitch: lerp(-0.4, -0.1, u) }), "shock", { ...RUN, shiver: 1 }),
  ],
  items: nightLamps([STOP_X]),
});
SHOT.N04 = ({ t }) => ({ set: "out", env: NIGHT, hums: [], items: [{ k: "truck", p: [truckX(t), 0, MAN_Z - 0.1] }, ...nightLamps([truckX(t), STOP_X])] });
SHOT.N05 = ({ t, u }) => {
  const th = tHit();
  const fl = t < th ? 0 : Math.max(0, 1 - (t - th) / 0.75);
  return {
    set: "out", env: { ...NIGHT, flash: fl },
    hums: t < th + 0.02 ? [man(stand(MAN_HIT_X, MAN_Z, lerp(-PI / 2 - 0.4, -PI / 2 + 0.2, ss(0, 0.5, u)), AS, { armL: 0.5, armR: 0.5, outL: 0.3, outR: 0.3 }), "flat")] : [],
    items: [{ k: "truck", p: [truckX(t), 0, MAN_Z - 0.1] }, ...nightLamps([MAN_HIT_X])],
  };
};

// ================================================================== P: Mom is alive, her words change back
const huddle = (t: number, eM: Emotion | Emo, words: Words, eK: Emotion | Emo = "sob"): Hum[] => [
  mom(sitFloor(FALL_M[0], FALL_M[1], PI + 0.55, 1.06, { armR: 1.3, outR: -0.55, armL: 1.2, outL: -0.6, pitch: 0.05 }), eM, words),
  kai(kneel(FALL_M[0] - 0.55, FALL_M[1] - 0.45, PI - 0.5, KS, 1, { armL: 0.8, outL: -0.3, armR: 0.7, outR: -0.3 }), eK),
];
SHOT.P01 = ({ t }) => ({ set: "out", env: NIGHT, hums: huddle(t, "sob", { ...RUN, shiver: 0.3 }), items: nightLamps([STOP_X]) });
SHOT.P02 = ({ t, u }) => ({ set: "out", env: NIGHT, hums: huddle(t, "sad", { ...RUN, shiver: lerp(0.3, 1.5, u), op: 1 - ss(0.75, 1, u) }) });
const momWordsP = (st: Hum[]): V3 => {
  const m = st.find((h) => h.key === "mom")!;
  const f = facePoint(m.pose, m.s);
  return [f[0], f[1] + wordLift(m.s, 1.0), f[2]];
};
SHOT.P02b = ({ t, u }) => {
  const hs = huddle(t, emo(t, [[0, "sad"], [ST("P02b") + 0.4, "sob"]]), { ...LOVE, op: ss(0.35, 0.9, u) });
  return { set: "out", env: NIGHT, hums: hs, items: [{ k: "wordSparks", p: momWordsP(hs), u: clamp(u * 1.4), c: "#ff6050" }, { k: "wordSparks", p: momWordsP(hs), u: clamp(u * 1.2 - 0.1), c: "#ffd070" }, ...nightLamps([STOP_X])] };
};
SHOT.P03 = ({ t }) => ({ set: "out", env: NIGHT, hums: huddle(t, emo(t, [[0, "sob"], [ST("P03") + 0.8, "love"]]), LOVE, "sad"), items: nightLamps([STOP_X]) });

// ================================================================== Q: his hood falls off
SHOT.Q01 = ({ t }) => ({
  set: "out", env: NIGHT,
  hums: [kai(walkAB([FALL_K[0] + 0.3, FALL_K[1] - 0.4], [KNEEL[0], KNEEL[1] + 0.35], t, ST("Q01") - 0.1, ST("Q01") + 1.0, KS, {}, 1), "shock"), man(lieMan(), "sleep", { words: undefined }), mom(sitFloor(FALL_M[0], FALL_M[1], PI + 0.2, 1.06, { armR: 0.5 }), "sob", LOVE)],
  items: nightLamps([MAN_LIE[0]]),
});
const kneelKai = (e: Emotion | Emo, o: Partial<Pose> = {}) => kai(kneel(KNEEL[0], KNEEL[1], PI + 0.25, KS, 1, { armL: 0.7, outL: -0.1, armR: 0.6, outR: -0.1, headPitch: 0.4, pitch: 0.25, ...o }), e);
SHOT.Q02 = ({ t, u }) => {
  const down = u > 0.42;
  return {
    set: "out", env: NIGHT,
    hums: [kneelKai("shock", { armR: lerp(0.6, 1.1, ss(0.1, 0.42, u)) }), man(lieMan({ headYaw: down ? 0.25 : 0.0 }), "sleep", { words: undefined, shade: down ? 0 : 0.6 }, down ? OLD_KAI_DOWN : OLD_KAI)],
    items: nightLamps([MAN_LIE[0]]),
  };
};
SHOT.Q03 = ({ t, u }) => ({ set: "out", env: NIGHT, hums: [kneelKai("shock"), man(lieMan({ headYaw: 0.3 }), emo(t, [[0, "sleep"], [ST("Q03") + 0.5, "sad"]]), { words: undefined, shade: 0 }, OLD_KAI_DOWN)], items: nightLamps([MAN_LIE[0]]) });
SHOT.Q04 = ({ t }) => ({ set: "out", env: NIGHT, hums: [kneelKai(emo(t, [[0, "shock"], [ST("Q04") + 1.2, "sob"]]), { headPitch: 0.3 }), man(lieMan({ headYaw: 0.3 }), "sad", { words: undefined, shade: 0 }, OLD_KAI_DOWN)], items: nightLamps([MAN_LIE[0]]) });
/** his left hand lifted a little off the road (the bracelet), Kai's left hand held out next to it */
SHOT.Q05 = ({ t }) => ({ set: "out", env: NIGHT, hums: [kneelKai("sob"), man(lieMan({ armL: 0.75, outL: 0.05, headYaw: 0.3 }), "sad", { words: undefined, shade: 0 }, OLD_KAI_DOWN)], items: nightLamps([MAN_LIE[0]]) });
SHOT.Q05b = ({ t, u }) => ({ set: "out", env: NIGHT, hums: [kneelKai("sob", { armL: lerp(0.7, 1.55, ss(0, 0.5, u)), outL: lerp(-0.1, -0.55, ss(0, 0.5, u)), headPitch: lerp(0.4, 0.55, u), headYaw: 0.35 }), man(lieMan({ armL: 0.75, outL: 0.05, headYaw: 0.3 }), "sad", { words: undefined, shade: 0 }, OLD_KAI_DOWN)], items: nightLamps([MAN_LIE[0]]) });
SHOT.Q06 = ({ t }) => ({ set: "out", env: NIGHT, hums: [kneelKai("sob", { armL: 1.05, outL: -0.25 }), man(lieMan({ armL: 0.75, outL: 0.05, headYaw: 0.3 }), "sad", { words: undefined, shade: 0 }, OLD_KAI_DOWN)], items: nightLamps([MAN_LIE[0]]) });

// ================================================================== R: his last words; gone like light
const ME: Words = { text: "Mom... it was me.", style: "gold" };
SHOT.R01 = ({ t, u }) => ({ set: "out", env: NIGHT, hums: [kneelKai("sob"), man(lieMan({ headYaw: 0.35 }), emo(t, [[0, "sad"], [ST("R01") + 0.6, "smile"]]), { words: { ...DOTS, op: 1 - ss(0.6, 1, u) }, shade: 0 }, OLD_KAI_DOWN)], items: nightLamps([MAN_LIE[0]]) });
const momBehind = (e: Emotion | Emo, o: Partial<Pose> = {}) => mom(lookAt(stand(MOM_BEHIND[0], MOM_BEHIND[1], PI + 0.6, 1.06, { armR: 1.75, outR: -0.75, armL: 0.4, ...o }), 1.06, [MAN_LIE[0] - 0.8, 0.2, MAN_LIE[1]], 0.9), e, LOVE);
SHOT.R02 = ({ t, u }) => ({ set: "out", env: NIGHT, hums: [kneelKai("sob"), man(lieMan({ headYaw: 0.35 }), "smile", { words: { ...ME, op: ss(0.05, 0.4, u) }, shade: 0, talk: talkAt(t, ...span(23, "Mom", "me")) }, OLD_KAI_DOWN), momBehind("shock")], items: nightLamps([MAN_LIE[0]]) });
SHOT.R03 = ({ t }) => ({ set: "out", env: NIGHT, hums: [momBehind(emo(t, [[0, "shock"], [ST("R03") + 0.4, "sob"]])), kneelKai("sob"), man(lieMan({ headYaw: 0.35 }), "smile", { words: ME, shade: 0 }, OLD_KAI_DOWN)], items: nightLamps([MAN_LIE[0]]) });
const lightK = (t: number) => ss(ST("R04") + 0.1, SE_R05(), t);
const SE_R05 = () => shot("R05").end - 0.15;
const manChest = (): V3 => [MAN_LIE[0], 0.35, MAN_LIE[1]];
SHOT.R04 = ({ t }) => ({ set: "out", env: NIGHT, hums: [kneelKai("sob", { headPitch: 0.2 }), man(lieMan({ headYaw: 0.35 }), "smile", { words: { ...ME, op: 1 - lightK(t) }, shade: 0, light: lightK(t) }, OLD_KAI_DOWN), momBehind("sob")], items: [{ k: "motes", p: manChest(), u: lightK(t) }, ...nightLamps([MAN_LIE[0]])] });
SHOT.R05 = ({ t }) => ({ set: "out", env: NIGHT, hums: lightK(t) < 0.98 ? [man(lieMan({ headYaw: 0.35 }), "smile", { words: undefined, shade: 0, light: lightK(t) }, OLD_KAI_DOWN)] : [], items: [{ k: "motes", p: manChest(), u: lightK(t) }, ...nightLamps([MAN_LIE[0]])] });

// ================================================================== S: the mirror
const kaiMirror = (t: number, e: Emotion | Emo, o: Partial<Pose> = {}) => kai(stand(MIR_K[0], MIR_K[1], PI / 2, KS, { armL: 0.08, armR: 0.08, ...o }), e, {}, KAI_PJ);
const myWords = (k: number): Item[] => {
  const p = facePoint(stand(MIR_K[0], MIR_K[1], PI / 2, KS), KS);
  return k > 0.01 ? [{ k: "words", p: [p[0], p[1] + wordLift(KS, 1.05), p[2]], text: "Mom, it was me.", style: "gold", op: k, mirror: true, w: 1.05 }] : [];
};
SHOT.S01 = ({ t }) => ({ set: "bedroom", env: { night: true }, hums: [kai(walkAB([BR.door[0] - 0.1, 1.6], MIR_K, t, ST("S01") - 0.2, ST("S01") + 1.5, KS), "sad", {}, KAI_PJ)] });
SHOT.S02 = ({ t }) => ({ set: "bedroom", env: { night: true, noMirror: true }, hums: [kaiMirror(t, "sad")] });
SHOT.S03 = ({ t, u }) => ({ set: "bedroom", env: { night: true, noMirror: true }, hums: [kaiMirror(t, emo(t, [[0, "sad"], [ST("S03") + 1.2, "shock"]]), { headPitch: lerp(0, -0.2, ss(0.4, 1, u)) })], items: myWords(ss(0.25, 0.9, u)) });
SHOT.S03b = ({ t }) => ({ set: "bedroom", env: { night: true, noMirror: true }, hums: [kaiMirror(t, "shock", { headPitch: -0.28 })], items: myWords(1) });
SHOT.S04 = ({ t }) => ({ set: "bedroom", env: { night: true, noMirror: true }, hums: [kaiMirror(t, emo(t, [[0, "shock"], [ST("S04") + 0.6, "sob"]]), { headPitch: -0.1 })], items: myWords(1) });

// ================================================================== T: who I'm going to save
SHOT.T01 = ({ t, u }) => ({ set: "bedroom", env: { night: true }, hums: [kai(sitAt(BR.bed[0] + 0.5, BR.bed[1] + 0.45, PI / 2 - 0.3, KS, 0.55, { armL: lerp(0.5, 1.35, ss(0, 0.4, u)), outL: -0.45, armR: 0.5, headPitch: 0.42, headYaw: 0.3 }), "sad", {}, KAI_PJ)] });
SHOT.T01b = ({ t, u }) => ({ set: "bedroom", env: { night: true }, hums: [kai(sitAt(BR.bed[0] + 0.5, BR.bed[1] + 0.45, PI / 2 - 0.3, KS, 0.55, { armL: 0.5, armR: lerp(1.9, 0.5, ss(0.2, 0.6, u)), outR: -0.4, headPitch: lerp(0.2, -0.05, u) }), emo(t, [[0, "sad"], [ST("T01b") + 0.6, "brave"]]), {}, KAI_PJ)] });
SHOT.T02 = ({ t }) => ({
  set: "bedroom", env: { night: true, mom: true, lamp: 0.45 },
  hums: [mom(lieAt(BED_K[0], BED_K[1], 0, 1.06, 0.74, { armL: 0.2, armR: 0.3, headYaw: 0.4 }), "sleep", undefined, { blink: false }), kai(lookAt(stand(BR.door[0] - 0.05, 1.6, PI + 0.4, KS), KS, [BED_K[0], 0.8, BED_K[1] - 0.6], 0.8), emo(t, [[0, "smile"], [ST("T02") + 0.8, "brave"]]), {}, KAI_PJ)],
});
SHOT.T03 = () => ({ set: "out", env: NIGHT, hums: [], items: nightLamps([-3]) });

// ================================================================== stageAt
/** how far above the face centre a person's words float (s = their scale, w = the bubble's width) */
export const wordLift = (s: number, w = 1.0) => 0.2 * s + 0.17 + 0.14 * w;
export const stageAt = (t: number, id: string): Stage => {
  const row = shot(id);
  const f = SHOT[id];
  if (!f) throw new Error(`no staging for ${id}`);
  const d = row.end - row.t;
  const b = f({ t, u: clamp((t - row.t) / d), d, id });
  const e: Env = { ...ENV0, ...(b.env ?? {}) };
  const hums = (b.hums ?? []).map((h0) => {
    const h = b.set === "out" ? { ...h0, pose: { ...h0.pose, y: h0.pose.y + groundY(h0.pose.x, h0.pose.z) } } : h0;
    if (h.still) return { ...h, blink: h.blink ?? false };
    const live = alive({ key: h.key, look: h.look, pose: h.pose, emotion: h.emotion, s: h.s, blinkSeed: h.seed }, t);
    return { ...h, pose: live.pose, blink: h.blink ?? (h.emotion !== "sleep" && !h.face2 && blinkAt(t, h.seed)) };
  });
  const items = [...(b.items ?? [])];
  for (const h of hums) {
    const lying = Math.abs(h.pose.pitch) > 0.6;
    if ((h.light ?? 0) > 0.3) continue;
    if (!lying && h.pose.y < (L + 0.1) * h.s + 0.3) items.push({ k: "blob", p: [h.pose.x, b.set === "out" ? groundY(h.pose.x, h.pose.z) : 0, h.pose.z], sx: 0.95 * h.s, sz: 0.7 * h.s, op: 0.5 });
  }
  return { set: b.set, env: e, hums, items, id };
};
export const humOf = (st: Stage, key: string) => st.hums.find((a) => a.key === key);
export const SHOT_IDS = () => Object.keys(SHOT);
export { facePoint, heldWorld, hash, ST, K_ST, YARD_K, REX_W, PAK_P, KAI_BAK, GRAN_P, KAI_GR, KIT_M, KIT_K, BED_K, BED_M, MIR_K, MKT_M, MKT_K, STOP_M, STOP_K, MOM_FL, KAI_FL, TREE_MAN, STOP_X, KZ, MZ, MAN_Z, manX, MAN_HIT_X, truckX, FALL_K, FALL_M, MAN_LIE, KNEEL, MOM_BEHIND, walkX, busX, BUS_Z, HM };
