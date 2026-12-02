// The staging of "The Running Town": pure functions of t and the shot. Sets:
//   town     the suburb (Town3): the road along x at z 14 (sidewalks 17.5..19.5 and 8.5..10.5, kerb 0.13 high), Leo's
//            blue house at x -3 (south, front at z 24), the mayor's mansion closing the street (gate x 39, raised lawn
//            y 1.2 from x 42, porch deck y 1.5 at x 41.6..46); the basement is in the same world under the mansion
//            (floor y -1.7, the hourglass at HG), seen through the basement window
//   kitchen  Leo's kitchen (Props KIT): the breakfast bar along x at z -0.2, treadmills behind it facing -z
//   bedroom  Leo's room at night (words Sets BR) with a treadmill
// Everybody outside runs (or jogs on the spot); a person who stops loses years (a gold aura, gold sand flying off).
import type { Look } from "../blocky/Blocky";
import { clamp, hash, L, lerp, ss } from "../blocky/motion";
import type { Emotion, Pose, V3 } from "../blocky/motion";
import { alive, base, blinkAt, facePoint, heldWorld, SINK } from "../library/characters";
import { GRAN, GRAN_YOUNG, GRANDPAS, KIDS, LEO, LEO15, LEO_PJ, MAIL, MAYA, MAYA13, MAYOR, MAYOR_OLD, MOM, PJ_FOLK, RUNNERS, SC, SIS, SUIT, SUIT_OLD } from "./cast";
import { BSM, FUNNEL, HG, KIT, TAP } from "./Props";
import { BWIN, CHAIR, LEO_HOUSE_X, MAN, PLAQUE, PORCH, RD } from "./Town3";
import { shot, ST, W } from "./time";

export type HeldKind = "phone" | "lemonade" | "goblet" | "bowl";
export type Hum = {
  key: string; look: Look; pose: Pose; emotion: Emotion; s: number; seed: number; blink?: boolean; still?: boolean;
  face2?: { emotion: Emotion; k: number }; talk?: number; held?: { side: "L" | "R"; kind: HeldKind; fill?: number }; abs?: boolean; sweat?: boolean;
  /** stands on this floor height instead of the ground of the set (the basement) */
  floor?: number;
  /** pants "hus, hus, hus" (seed): the mouth opens on every breath, the head nods, a puff of breath */
  huff?: number;
};
export type Item =
  | { k: "blob"; p: V3; sx: number; sz: number; op: number }
  | { k: "glow"; p: V3; s: number; c: string; op: number }
  | { k: "lamp"; p: V3; c: string; i: number; d?: number }
  | { k: "sparks"; p: V3; u: number; n?: number; spread?: number }
  | { k: "stroller"; p: V3; yaw: number; c?: string }
  | { k: "walker"; p: V3; yaw: number; lift?: number }
  | { k: "treadmill"; p: V3; yaw: number; v?: number }
  | { k: "pillow"; p: V3; yaw: number }
  | { k: "aura"; c: V3; k2: number; h?: number }
  | { k: "stream"; a: V3; b: V3; u: number; arc?: number; n?: number; seed?: number; w?: number }
  | { k: "fireworks"; c: V3; u: number; n?: number; seed?: number; R?: number }
  | { k: "goblet"; p: V3; fill: number }
  | { k: "lace"; p: V3; yaw: number }
  | { k: "drips"; p: V3; t: number }
  | { k: "puff"; p: V3; dir: V3; u: number; op: number };
export type SetName = "town" | "kitchen" | "bedroom";
export type Env = { night: boolean; lamp: number; tip: number; shattered: boolean };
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
const lieAt = (x: number, z: number, yaw: number, s: number, y: number, o: Partial<Pose> = {}): Pose => ({ ...stand(x, z, yaw, s), y, pitch: -PI / 2, armL: 0.1, armR: 0.1, ...o });
/** a walking or running gait at x0,z0 heading yaw (v m/s along yaw; run 0..1 from a walk to a sprint) */
const gait = (x0: number, z0: number, yaw: number, t: number, t0: number, v: number, s: number, o: Partial<Pose> = {}, f = 0.95, run = 0): Pose => {
  const tau = t - t0;
  const ph = 2 * PI * f * (1 + 0.6 * run) * tau;
  const sn = Math.sin(ph);
  const d = v * Math.max(0, tau);
  const twist = 0.13 * sn;
  const amp = 0.5 + 0.38 * run;
  return {
    ...stand(x0 + Math.sin(yaw) * d, z0 + Math.cos(yaw) * d, yaw, s),
    legL: amp * sn, legR: -amp * sn, armL: -(0.42 + 0.55 * run) * sn + 0.05 + 0.45 * run, armR: (0.42 + 0.55 * run) * sn + 0.05 + 0.45 * run, outL: 0.1, outR: 0.1,
    twist, sway: 0.035 * Math.cos(ph), bob: -(0.028 + 0.045 * run) * (0.5 - 0.5 * Math.cos(2 * ph)), pitch: 0.05 + 0.2 * run, headYaw: -0.5 * twist, headPitch: 0.03 - 0.12 * run,
    ...o,
  };
};
/** running along x (dir +1/-1) through a window round cx: the runner reappears at the far side (off camera) */
const wrap = (v: number, a: number, b: number) => a + ((((v - a) % (b - a)) + (b - a)) % (b - a));
const runX = (x0: number, dir: number, v: number, t: number, cx: number, half = 22) => wrap(x0 + dir * v * t, cx - half, cx + half);
/** jog on the spot (knees up, arms pumping), facing yaw */
const jogSpot = (x: number, z: number, yaw: number, t: number, s: number, seed: number, o: Partial<Pose> = {}, k = 0.7): Pose => {
  const ph = 2 * PI * 1.6 * t + seed;
  const sn = Math.sin(ph);
  return { ...stand(x, z, yaw, s), legL: 0.55 * k * Math.max(0, sn), legR: 0.55 * k * Math.max(0, -sn), armL: 0.55 - 0.45 * k * sn, armR: 0.55 + 0.45 * k * sn, outL: 0.12, outR: 0.12, bob: 0.035 * k * Math.abs(sn), pitch: 0.06, ...o };
};
const walkAB = (a: [number, number], b: [number, number], t: number, t0: number, t1: number, s: number, o: Partial<Pose> = {}, run = 0, back = false): Pose => {
  const k = clamp((t - t0) / Math.max(0.05, t1 - t0));
  const yaw = back ? toward(b, a) : toward(a, b);
  const e = run > 0.5 ? clamp(k) : ss(0, 1, k);
  const x = lerp(a[0], b[0], e), z = lerp(a[1], b[1], e);
  const w = gait(x, z, yaw, t, t0, 0, s, {}, 0.95, run);
  return { ...w, x, z, legL: back ? -w.legL : w.legL, legR: back ? -w.legR : w.legR, ...o };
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
/** the narrator's "Hus, hus, hus" (lines 2, 13, 21, 23, 29): everyone on screen huffs exactly on those words */
let HUS: number[] | null = null;
const husTimes = () => (HUS ??= [2, 13, 21, 23, 29].flatMap((l) => [1, 2, 3].map((n) => W(l, "hus", n))));
/** one runner's breathing at t: talk (mouth), nod (head), u (0..1 into the puff of this exhale, or -1) */
export const breathOf = (t: number, seed: number): { talk: number; nod: number; u: number } => {
  for (const h of husTimes()) {
    const d = t - h + 0.03;
    if (d >= 0 && d < 0.3) return { talk: d < 0.22 ? 2 : 1, nod: 0.16 * Math.sin((Math.PI * d) / 0.3), u: d / 0.3 };
  }
  const per = 0.36 + 0.06 * hash(seed * 1.7 + 0.3);
  const ph = (((t + hash(seed * 7.3) * per) % per) + per) % per / per;
  return { talk: ph < 0.4 ? 2 : ph < 0.5 ? 1 : 0, nod: ph < 0.4 ? 0.07 * Math.sin((Math.PI * ph) / 0.4) : 0, u: ph < 0.7 ? ph / 0.7 : -1 };
};

// ------------------------------------------------------------------ cast helpers
const KS = SC.kid, TS = SC.teen, AS = SC.adult;
const leo = (pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}, look: Look = LEO, s = KS) => hum("leo", look, s, pose, e, 3, o);
const leo15 = (pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}) => hum("leo", LEO15, TS, pose, e, 3, o);
const maya = (pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}, older = false) => hum("maya", older ? MAYA13 : MAYA, older ? SC.kid13 : KS, pose, e, 5, o);
const mom = (pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}) => hum("mom", MOM, AS * 0.97, pose, e, 7, o);
const sis = (pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}) => hum("sis", SIS, SC.sis, pose, e, 9, o);
const mayor = (pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}, old = false) => hum("mayor", old ? MAYOR_OLD : MAYOR, AS, pose, e, 11, o);
const runner = (i: number, pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}) => hum(`r${i}`, RUNNERS[i % RUNNERS.length], AS * (0.96 + 0.06 * hash(i * 3)), pose, e, 40 + i, o);
const kidR = (i: number, pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}) => hum(`k${i}`, KIDS[i % KIDS.length], KS, pose, e, 60 + i, o);
const pjR = (i: number, pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}) => hum(`p${i}`, PJ_FOLK[i % PJ_FOLK.length], AS * (0.96 + 0.06 * hash(i * 5)), pose, e, 80 + i, o);
const gramps = (i: number, pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}) => hum(`g${i}`, GRANDPAS[i % GRANDPAS.length], SC.old, pose, e, 90 + i, o);
const RUN_E: Emotion[] = ["fierce", "nervous", "brave", "flat", "happy"];

/** a crowd running along the street round cx: lanes (z, dir, speed); every runner pants */
type Lane = { z: number; dir: 1 | -1; v: number; x0: number; kind?: "kid" | "pj" | "stroller" | "walker" };
const crowd = (lanes: Lane[], t: number, cx: number, night = false, half = 22): { hums: Hum[]; items: Item[] } => {
  const hums: Hum[] = [], items: Item[] = [];
  lanes.forEach((l, i) => {
    const x = runX(l.x0, l.dir, l.v, t, cx, half);
    const yaw = l.dir > 0 ? PI / 2 : -PI / 2;
    const run = l.kind === "walker" ? 0.35 : l.kind === "stroller" ? 0.6 : 1;
    const f = l.kind === "walker" ? 1.5 : 1.05 + 0.1 * hash(i * 3.3);
    const extra: Partial<Pose> = l.kind === "stroller" ? { armL: 1.15, armR: 1.15, outL: -0.12, outR: -0.12 } : l.kind === "walker" ? { armL: 0.9, armR: 0.9, outL: -0.08, outR: -0.08, pitch: 0.28 } : {};
    const p = gait(x, l.z, yaw, t, -hash(i * 7.1) * 3, 0, AS, extra, f, run);
    const e = RUN_E[i % RUN_E.length];
    const o: Partial<Hum> = { huff: i, sweat: i % 4 === 1 };
    if (l.kind === "kid") hums.push(kidR(i, { ...p, ...gait(x, l.z, yaw, t, -hash(i) * 3, 0, KS, {}, 1.2, 1) }, i % 2 ? "happy" : "brave", o));
    else if (l.kind === "walker") {
      hums.push(gramps(i, { ...p, ...gait(x, l.z, yaw, t, -hash(i) * 3, 0, SC.old, extra, 1.5, 0.35) }, "fierce", o));
      items.push({ k: "walker", p: [x + Math.sin(yaw) * 0.55, 0, l.z], yaw, lift: 0.06 * Math.max(0, Math.sin(t * 9.4 + i)) });
    } else {
      hums.push(night ? pjR(i, p, e, o) : runner(i, p, e, o));
      if (l.kind === "stroller") items.push({ k: "stroller", p: [x + Math.sin(yaw) * 0.95, 0, l.z], yaw, c: ["#2a8a8a", "#d84a6a", "#4a6ad8"][i % 3] });
    }
  });
  return { hums, items };
};
const SW_S = RD.z + RD.half + RD.walk / 2; // the south sidewalk, middle (18.5)
const SW_N = RD.z - RD.half - RD.walk / 2; // the north sidewalk (9.5)
const LANES_DAY0: Lane[] = [
  { z: SW_S - 0.4, dir: 1, v: 3.0, x0: -8 }, { z: SW_S + 0.4, dir: -1, v: 2.8, x0: 4, kind: "stroller" }, { z: 12.3, dir: 1, v: 3.4, x0: 6 },
  { z: 15.6, dir: -1, v: 3.1, x0: -2 }, { z: SW_N, dir: 1, v: 2.6, x0: 10, kind: "kid" }, { z: SW_N + 0.5, dir: -1, v: 1.3, x0: -10, kind: "walker" },
  { z: 13.2, dir: 1, v: 3.6, x0: -14 }, { z: 16.6, dir: -1, v: 3.3, x0: 14 }, { z: SW_S, dir: 1, v: 2.9, x0: 16 }, { z: SW_N - 0.4, dir: -1, v: 2.7, x0: 2, kind: "kid" },
];
const LANES_NIGHT1: Lane[] = [
  { z: 12.0, dir: 1, v: 3.2, x0: -6 }, { z: 13.0, dir: 1, v: 3.0, x0: -1 }, { z: 14.0, dir: 1, v: 3.4, x0: -9, kind: "stroller" }, { z: 15.0, dir: 1, v: 3.1, x0: 3 },
  { z: 16.0, dir: 1, v: 2.9, x0: -4 }, { z: 11.4, dir: 1, v: 1.6, x0: 1, kind: "walker" }, { z: 16.6, dir: 1, v: 3.3, x0: -12 }, { z: 12.6, dir: 1, v: 3.5, x0: 7 },
  { z: 14.6, dir: 1, v: 3.0, x0: 9 }, { z: 13.6, dir: 1, v: 3.2, x0: -15 }, { z: 15.6, dir: 1, v: 1.7, x0: -7, kind: "walker" }, { z: 12.3, dir: 1, v: 2.8, x0: -18, kind: "stroller" },
  { z: 15.3, dir: 1, v: 3.6, x0: 13 }, { z: 13.3, dir: 1, v: 3.3, x0: 15 },
];

/** lanes again, shifted along the street and a little across (more runners in the same space) */
const more = (ls: Lane[], k: number): Lane[] => ls.map((l, i) => ({ ...l, x0: l.x0 + (5.5 + 2 * hash(i + k)) * k, z: l.z + (hash(i * 3 + k) - 0.5) * 0.5, kind: l.kind === "walker" && k > 1 ? undefined : l.kind }));
/** the daytime street: twenty runners; the whole town at night: forty-two */
const LANES_DAY: Lane[] = [...LANES_DAY0, ...more(LANES_DAY0, 1)];
const LANES_NIGHT: Lane[] = [...LANES_NIGHT1, ...more(LANES_NIGHT1, 1), ...more(LANES_NIGHT1, 2)];
/** runners on the road only (behind characters on the south sidewalk) */
const ROAD = (ls: Lane[]) => ls.filter((l) => Math.abs(l.z - SW_S) > 1.2);

// ------------------------------------------------------------------ env, places
const ENV0: Env = { night: false, lamp: 1, tip: 0, shattered: false };
type Ctx = { t: number; u: number; d: number; id: string };
type Built = { set: SetName; env?: Partial<Env>; hums?: Hum[]; items?: Item[] };
const SHOT: Record<string, (c: Ctx) => Built> = {};
const NIGHT: Partial<Env> = { night: true };
const mix = (main: Hum[], c: { hums: Hum[]; items: Item[] }, items: Item[] = []) => ({ hums: [...main, ...c.hums], items: [...items, ...c.items] });
const merge = (...cs: { hums: Hum[]; items: Item[] }[]) => ({ hums: cs.flatMap((c) => c.hums), items: cs.flatMap((c) => c.items) });

/** Leo's spot on the sidewalk in front of his house (by the gap in the picket fence) */
const LEO_P: [number, number] = [LEO_HOUSE_X + 0.4, SW_S + 0.2];
const MOM_P: [number, number] = [LEO_HOUSE_X + 1.6, SW_S - 0.4];
const SIS_P: [number, number] = [LEO_HOUSE_X - 0.9, SW_S - 0.5];
const GATE_P: [number, number] = [MAN.fenceX - 1.6, MAN.z + 1.4];
/** the kids at the basement window (on the lawn in front of it) */
const WIN_LEO: [number, number] = [BWIN[0] - 1.05, BWIN[2] - 0.45];
const WIN_MAYA: [number, number] = [BWIN[0] - 1.05, BWIN[2] + 0.55];
/** the mayor in the basement, by the tap; the floor */
const MAY_B: [number, number] = [TAP[0] - 0.75, TAP[2]];
const BF = BSM.y0;
const winTarget: V3 = [BWIN[0], BWIN[1], BWIN[2]];

/** the ground of the town: the kerb-high sidewalks, the steps and the raised lawn of the mansion, the porch deck */
export const groundT = (x: number, z: number): number => {
  const dz = Math.abs(z - RD.z);
  if (x >= 41.6 && x <= 46 && dz <= 4.5) return MAN.base + 0.3;
  if (x >= 42 && x <= 66 && dz <= 16.5) return MAN.base;
  if (x >= 39.7 && x < 42 && dz <= 2.6) return MAN.base * clamp((x - 39.7) / 2.2);
  if (x < RD.x1 && dz >= RD.half && dz <= RD.half + RD.walk) return 0.13;
  return 0;
};

// ================================================================== A, B: the rule; everybody runs
SHOT.A01 = ({ t }) => {
  const c = crowd(LANES_DAY, t, 0);
  const lp = gait(lerp(-6, -1.5, clamp((t - ST("A01")) / 1.6)), 14.6, PI / 2, t, 0, 0, KS, {}, 1.2, 1);
  return { set: "town", ...merge(c, { hums: [leo(lp, "flat", { huff: 0 })], items: [] }) };
};
const SUIT_P: [number, number] = [2.2, SW_S];
SHOT.A02 = ({ t, u }) => {
  const k = ss(0.35, 0.8, u);
  const look = u < 0.6 ? SUIT : SUIT_OLD;
  const p = stand(SUIT_P[0], SUIT_P[1], -PI / 2 + 0.35, AS, { armR: 1.25, outR: -0.25, headPitch: lerp(0.35, 0.1, k), pitch: 0.12 * k });
  const h = hum("suit", look, AS, p, emo(t, [[0, "curious"], [ST("A02") + 0.55, "shock"]]), 20, { held: { side: "R", kind: "phone" } });
  const c = crowd(LANES_DAY.slice(0, 5), t, 2);
  return { set: "town", hums: [h, ...c.hums], items: [...c.items, { k: "aura", c: [SUIT_P[0], 0.13, SUIT_P[1]], k2: k, h: 2.2 }] };
};
SHOT.A03 = ({ t, u }) => {
  const p = walkAB([SUIT_P[0], SUIT_P[1]], [SUIT_P[0] - 2.4, SUIT_P[1] - 0.2], t, ST("A03") + 0.15, SE_("A03") + 0.5, AS, { pitch: 0.36, headPitch: -0.2 }, 0.6);
  const h = hum("suit", SUIT_OLD, AS, p, "shock", 20, { huff: 0 });
  const c = crowd(ROAD(LANES_DAY), t, 0);
  return { set: "town", hums: [h, ...c.hums], items: [...c.items, { k: "aura", c: [SUIT_P[0], 0.13, SUIT_P[1]], k2: 1 - ss(0, 0.4, u), h: 2.2 }] };
};
SHOT.B01 = ({ t }) => {
  const lanes: Lane[] = [{ z: SW_S - 0.45, dir: -1, v: 3.2, x0: -1.8 }, { z: SW_S + 0.3, dir: 1, v: 3.0, x0: -7.0 }, { z: SW_S - 0.05, dir: -1, v: 3.3, x0: 1.4 }, { z: SW_S + 0.55, dir: 1, v: 2.9, x0: -9.6 }, { z: SW_S - 0.3, dir: -1, v: 3.1, x0: 4.2 }];
  return { set: "town", ...crowd(lanes, t - ST("B01"), -4, false, 30) };
};
SHOT.B02 = ({ t }) => {
  const lanes: Lane[] = [{ z: SW_S - 0.5, dir: -1, v: 3.1, x0: 4 }, { z: SW_S + 0.35, dir: -1, v: 3.0, x0: 5.4 }, { z: SW_S - 0.1, dir: -1, v: 3.2, x0: 7.0 }, ...LANES_DAY.slice(2, 6)];
  const c = crowd(lanes, t - ST("B02"), 0, false, 30);
  c.hums.forEach((h) => (h.sweat = true));
  return { set: "town", ...c };
};
const MAIL_X = (t: number) => lerp(-2, 3.2, clamp((t - ST("B03")) / (SE_("B03") - ST("B03"))));
SHOT.B03 = ({ t }) => {
  const x = MAIL_X(t);
  const p = gait(x, SW_N - 0.3, PI / 2, t, 0, 0, AS, { armL: 0.75, outL: -0.1 }, 1.05, 0.85);
  const c = crowd(LANES_DAY.slice(0, 4), t, 0);
  return { set: "town", hums: [hum("mail", MAIL, AS, p, "happy", 25, { huff: 0 }), ...c.hums], items: c.items };
};
SHOT.B04 = ({ t }) => {
  const lanes: Lane[] = [0, 1, 2, 3, 4].map((i) => ({ z: SW_N - 0.6 + (i % 3) * 0.55, dir: 1 as const, v: 2.8 + 0.2 * (i % 2), x0: -6 + i * 1.3, kind: "kid" as const }));
  return { set: "town", ...merge(crowd(lanes, t - ST("B04"), 0, false, 30), crowd(LANES_DAY.slice(2, 4), t, 0)) };
};
SHOT.B05 = ({ t }) => ({ set: "town", ...merge(crowd([{ z: SW_S, dir: 1, v: 2.6, x0: -3, kind: "stroller" }], t - ST("B05"), 0, false, 30), crowd(LANES_DAY.slice(2, 5), t, 0)) });
SHOT.B06 = ({ t }) => ({ set: "town", ...merge(crowd([{ z: SW_N, dir: -1, v: 1.2, x0: 2.5, kind: "walker" }], t - ST("B06"), 0, false, 30), crowd(LANES_DAY.slice(2, 4), t, 0)) });

// ================================================================== C: breakfast on treadmills; asleep on one
const onBelt = (x: number, t: number, s: number, seed: number, o: Partial<Pose> = {}, f = 0.9): Pose => ({ ...gait(x, KIT.tmZ, PI, t, -seed, 0, s, { armL: 0.75, armR: 0.95, outL: -0.1, outR: -0.15, ...o }, f, 0.15), y: 0.165 + (L - SINK) * s });
SHOT.C01 = ({ t }) => ({
  set: "kitchen",
  hums: [
    hum("mom", MOM, AS * 0.97, onBelt(-0.75, t, AS * 0.97, 0.3, { armR: 1.1 + 0.25 * Math.max(0, Math.sin(t * 5)), armL: 0.9 }), "happy", 7, { abs: true, held: { side: "L", kind: "bowl" }, talk: talkAt(t, ST("C01") + 0.4, ST("C01") + 0.9) }),
    leo(onBelt(0.2, t, KS, 1.1, { armR: 1.0, armL: 0.95, headPitch: 0.2 }), "flat", { abs: true, held: { side: "L", kind: "bowl" } }),
    sis(onBelt(1.1, t, SC.sis, 0.7, { armL: 0.9, armR: 1.2 + 0.3 * Math.max(0, Math.sin(t * 6)) }, 1.2), "joy", { abs: true, held: { side: "L", kind: "bowl" } }),
  ],
});
const BTM: [number, number] = [-0.4, 1.2];
SHOT.C02 = ({ t }) => {
  const p = { ...gait(BTM[0], BTM[1], PI / 2, t, 0, 0, KS, { armL: 0.75, armR: 0.75, outL: -0.35, outR: -0.35, headPitch: 0.25, pitch: 0.05 }, 0.55, 0), y: 0.165 + (L - SINK) * KS };
  const hand = heldWorld(p, "R", KS);
  return { set: "bedroom", env: { night: true, lamp: 0.6 }, hums: [leo(p, "sleep", { abs: true, still: true, blink: true }, LEO_PJ)], items: [{ k: "treadmill", p: [BTM[0], 0, BTM[1]], yaw: PI / 2, v: 0.5 }, { k: "pillow", p: [hand[0] + 0.12, hand[1] + 0.05, hand[2] + 0.25], yaw: PI / 2 }] };
};

// ================================================================== D: Leo, the laziest kid in town
const lazyLeo = (x: number, t: number, o: Partial<Pose> = {}) => gait(x, SW_S - 0.3, PI / 2, t, 0, 0, KS, { pitch: 0.02, headPitch: 0.12, armL: 0.25, armR: 0.25, ...o }, 0.75, 0.2);
SHOT.D01 = ({ t, u }) => ({ set: "town", ...mix([leo(lazyLeo(lerp(-4, -3.0, u), t), emo(t, [[0, "flat"], [ST("D01") + 0.6, "sleep"], [ST("D01") + 1.2, "flat"]]), { talk: u > 0.3 && u < 0.6 ? 2 : 0 })], crowd(LANES_DAY.slice(2, 7), t, -3)) });
SHOT.D02 = ({ t, u }) => {
  const lx = lerp(-3.2, -2.6, u);
  const gx = lerp(-5.2, -1.0, u);
  const gp = gait(gx, SW_S + 0.4, PI / 2, t, 0, 0, SC.old, { armL: 0.9, armR: 0.9, outL: -0.08, outR: -0.08, pitch: 0.26 }, 1.5, 0.4);
  return { set: "town", hums: [leo(lazyLeo(lx, t), "flat"), hum("gran", GRAN, SC.old, gp, "sly", 30, { huff: 0 })], items: [{ k: "walker", p: [gx + 0.55, 0.13, SW_S + 0.4], yaw: PI / 2, lift: 0.06 * Math.max(0, Math.sin(t * 9.4)) }] };
};
SHOT.D03 = ({ t, u }) => {
  const gx = lerp(-0.6, 1.6, u);
  const gp = gait(gx, SW_S + 0.4, PI / 2, t, 0, 0, SC.old, { armL: 0.9, armR: 0.9, outL: -0.08, outR: -0.08, pitch: 0.26 }, 1.5, 0.4);
  const lp = lookAt(lazyLeo(-2.5 + 0.2 * u, t), KS, [gx, 1.2, SW_S + 0.4], 0.8);
  return { set: "town", hums: [leo(lp, emo(t, [[0, "flat"], [ST("D03") + 0.35, "gloom"]])), hum("gran", GRAN, SC.old, gp, "sly", 30, { huff: 0 })], items: [{ k: "walker", p: [gx + 0.55, 0.13, SW_S + 0.4], yaw: PI / 2, lift: 0.06 * Math.max(0, Math.sin(t * 9.4)) }] };
};

// ================================================================== E, F: five seconds tying a shoe
SHOT.E01 = ({ t, u }) => ({ set: "town", hums: [leo(jogSpot(LEO_P[0], LEO_P[1], -PI / 2 + 0.25, t, KS, 1, { headPitch: lerp(0.1, 0.45, ss(0.3, 0.8, u)) }, 0.5), emo(t, [[0, "flat"], [ST("E01") + 0.9, "curious"]]))], items: [{ k: "lace", p: [LEO_P[0], 0.13, LEO_P[1]], yaw: -PI / 2 + 0.25 }, ...crowd(LANES_DAY.slice(2, 6), t, -3).items], ...{} });
const kneelLeo = (t: number, k: number) => kneel(LEO_P[0], LEO_P[1], -PI / 2 + 0.25, KS, k, { armL: 0.75 * k + 0.1, armR: 0.75 * k + 0.1, outL: -0.1, outR: -0.1, headPitch: 0.45, pitch: 0.35 * k + 0.05 * Math.sin(t * 7) });
const AURA_LEO: V3 = [LEO_P[0], 0.13, LEO_P[1]];
SHOT.E02 = ({ t, u }) => ({ set: "town", hums: [leo(kneelLeo(t, ss(0, 0.5, u)), "flat")], items: [{ k: "lace", p: [LEO_P[0], 0.13, LEO_P[1]], yaw: -PI / 2 + 0.25 }, { k: "aura", c: AURA_LEO, k2: 0.25 * ss(0.5, 1, u), h: 1.4 }, ...crowd(LANES_DAY.slice(2, 6), t, -3).items] });
SHOT.E03 = ({ t }) => ({ set: "town", hums: [leo(kneelLeo(t, 1), "flat")], items: [{ k: "aura", c: AURA_LEO, k2: 0.5, h: 1.4 }] });
SHOT.E04 = ({ t, u }) => ({ set: "town", hums: [leo(kneelLeo(t, 1), emo(t, [[0, "flat"], [ST("E04") + 0.4, "nervous"]]))], items: [{ k: "aura", c: AURA_LEO, k2: 0.6 + 0.4 * u, h: 1.6 }, { k: "sparks", p: [LEO_P[0], 0.9, LEO_P[1]], u: clamp(u * 1.2), n: 30, spread: 0.8 }, ...crowd(LANES_DAY.slice(2, 6), t, -3).items] });
const teenStand = (t: number, o: Partial<Pose> = {}) => stand(LEO_P[0], LEO_P[1], -PI / 2 + 0.25, TS, { armL: 0.15, armR: 0.15, outL: 0.15, outR: 0.15, ...o });
SHOT.F01 = ({ t, u }) => {
  const k = ss(0, 0.45, u);
  const p = k < 1 ? { ...kneelLeo(t, 1 - k), x: LEO_P[0], z: LEO_P[1] } : teenStand(t);
  const s = lerp(KS, TS, ss(0, 0.6, u));
  return { set: "town", hums: [hum("leo", LEO15, s, k < 1 ? { ...p, y: p.y * (s / KS) } : p, emo(t, [[0, "nervous"], [ST("F01") + 0.3, "shock"]]), 3)], items: [{ k: "aura", c: AURA_LEO, k2: 1 - ss(0.2, 0.9, u), h: 2.0 }] };
};
SHOT.F02 = ({ t }) => ({ set: "town", hums: [leo15(teenStand(t, { armL: 0.5, armR: 0.5, outL: 0.95, outR: 0.95, headPitch: -0.1 }), "shock", { talk: talkAt(t, ST("F02"), ST("F02") + 0.6) })] });
SHOT.F03 = ({ t }) => ({ set: "town", hums: [leo15(teenStand(t, { armL: 0.4, armR: 0.4, headPitch: 0.05 }), emo(t, [[0, "shock"], [ST("F03") + 0.7, "sad"]]))] });
SHOT.F04 = ({ t }) => ({ set: "town", hums: [leo15(teenStand(t, { headPitch: 0.5 }), "shock")], items: crowd(LANES_DAY.slice(2, 5), t, -3).items });
SHOT.F05 = ({ t }) => ({ set: "town", ...mix([leo15(teenStand(t, { armL: 0.6, armR: 0.6, outL: 0.6, outR: 0.6 }), "sad")], crowd(LANES_DAY.slice(2, 7), t, -3)) });

// ================================================================== G: Mom and the little sister
const momJog = (t: number, o: Partial<Pose> = {}, k = 0.6) => lookAt(jogSpot(MOM_P[0], MOM_P[1], -PI / 2 - 0.7, t, AS * 0.97, 0.3, o, k), AS * 0.97, [LEO_P[0], 1.9, LEO_P[1]], 0.8);
const teenAll = (t: number) => leo15(lookAt(teenStand(t), TS, [MOM_P[0], 1.8, MOM_P[1]], 0.7), "sad");
SHOT.G01 = ({ t }) => ({ set: "town", hums: [mom(momJog(t, { armL: 1.6, armR: 1.6, outL: 0.5, outR: 0.5 }), "shock", { talk: 2 }), teenAll(t)] });
SHOT.G02 = ({ t, u }) => {
  const k = 0.7 - 0.55 * Math.sin(PI * u);
  const p = jogSpot(SIS_P[0], SIS_P[1], PI - 0.5, t, SC.sis, 2, { armL: 1.2, armR: 1.2, outL: -0.2, outR: -0.2, pitch: 0.25 * Math.sin(PI * u), sway: 0.12 * Math.sin(t * 7) }, k);
  return { set: "town", hums: [sis(p, "joy", { talk: (Math.floor(t * 12) % 2) + 1 }), teenAll(t)] };
};
SHOT.G03 = ({ t }) => ({ set: "town", ...mix([mom(momJog(t, { armR: 2.5, outR: -0.1 }, 0.5), "angry", { talk: talkAt(t, ...span(9, "Never", "said.")) }), teenAll(t)], crowd(ROAD(LANES_DAY), t, -2)) });
SHOT.G04 = ({ t }) => ({ set: "town", ...mix([mom(momJog(t, {}, 0.5), emo(t, [[0, "angry"], [ST("G04") + 0.5, "sad"]]), { talk: talkAt(t, ...span(9, "Every", "back.\"")) }), teenAll(t)], crowd(ROAD(LANES_DAY), t, -2)) });

// ================================================================== H: the mayor never runs
const LEO_LOOK: [number, number] = [26, 15.6];
SHOT.H01 = ({ t }) => ({ set: "town", ...mix([leo15(lookAt(jogSpot(LEO_LOOK[0], LEO_LOOK[1], PI / 2 - 0.1, t, TS, 1), TS, [44, 2.5, 14], 0.7), "curious")], crowd(LANES_DAY.slice(0, 6), t, 30)) });
const rock = (t: number) => 0.08 * Math.sin(t * 2.4);
const mayorChair = (t: number, o: Partial<Pose> = {}) => sitAt(CHAIR[0], CHAIR[2], -PI / 2, AS, CHAIR[1] + 0.55, { pitch: -0.12 + rock(t), armL: 0.5, armR: 0.65, outR: -0.1, ...o });
const LEM = { side: "R" as const, kind: "lemonade" as HeldKind };
SHOT.H02 = ({ t }) => ({ set: "town", ...mix([mayor(mayorChair(t), "smile", { abs: true, held: LEM })], crowd(LANES_DAY.slice(0, 4), t, 34, false, 4)) });
SHOT.H03 = ({ t }) => {
  const lanes: Lane[] = [{ z: 10.8, dir: 1, v: 3.2, x0: 33 }, { z: 11.8, dir: -1, v: 3.0, x0: 36 }, { z: 12.9, dir: 1, v: 3.4, x0: 31 }, { z: 15.2, dir: -1, v: 2.9, x0: 35 }, { z: 16.4, dir: 1, v: 1.3, x0: 34, kind: "walker" }, { z: 17.4, dir: -1, v: 2.6, x0: 32, kind: "stroller" }];
  const c = crowd(lanes, t, 34, false, 6);
  return { set: "town", hums: [mayor(mayorChair(t), "smile", { abs: true, held: LEM }), ...c.hums], items: c.items };
};
SHOT.H04 = ({ t }) => ({ set: "town", hums: [mayor(mayorChair(t), "smile", { abs: true, held: LEM })] });
SHOT.H04b = ({ t, u }) => ({ set: "town", hums: [mayor(mayorChair(t, { armR: lerp(0.65, 2.2, ss(0.1, 0.45, u)), outR: lerp(-0.1, -0.45, ss(0.1, 0.45, u)), headPitch: -0.15 * ss(0.3, 0.6, u) }), emo(t, [[0, "smile"], [ST("H04b") + 0.6, "love"]]), { abs: true, held: LEM })] });
SHOT.H05 = ({ t }) => ({ set: "town", ...mix([mayor(mayorChair(t, { armL: 2.6 + 0.25 * Math.sin(t * 9), outL: 0.4 + 0.2 * Math.sin(t * 9) }), "sly", { abs: true, held: LEM })], crowd(LANES_DAY.slice(0, 4), t, 34, false, 4)) });
SHOT.H06 = ({ t, u }) => ({ set: "town", hums: [leo15(lookAt(jogSpot(lerp(GATE_P[0] - 2, GATE_P[0], u), GATE_P[1] + 0.9, PI / 2 + 0.3, t, TS, 1, {}, 0.6), TS, PLAQUE, 0.9), "curious")] });
SHOT.H06b = ({ t }) => ({ set: "town", hums: [leo15(lookAt(jogSpot(GATE_P[0], GATE_P[1] + 0.9, PI / 2 + 0.3, t, TS, 1, {}, 0.6), TS, PLAQUE, 0.9), "curious")] });
SHOT.H07 = ({ t }) => ({ set: "town", hums: [leo15(lookAt(jogSpot(GATE_P[0], GATE_P[1] + 0.9, PI / 2 + 0.6, t, TS, 1, {}, 0.6), TS, [PLAQUE[0], 2.0, PLAQUE[2]], 0.6), emo(t, [[0, "curious"], [ST("H07") + 0.3, "shock"]]))] });

// ================================================================== J, K: that night, the basement
const pair = (t: number, x: number, z: number, e1: Emotion | Emo, e2: Emotion | Emo, yaw = PI / 2, v = 0) => [
  leo15(gait(x, z - 0.6, yaw, t, 0, v, TS, {}, 1.1, 1), e1, { huff: 0 }),
  maya(gait(x - 0.4, z + 0.6, yaw, t, -0.3, v, KS, {}, 1.2, 1), e2, { huff: 1 }),
];
const night = (b: Omit<Built, "env"> & { env?: Partial<Env> }): Built => ({ ...b, env: { ...NIGHT, ...(b.env ?? {}) } });
SHOT.J01 = ({ t, u }) => night({ set: "town", hums: pair(t, lerp(22, 27, u), 14.0, "fierce", "brave") });
SHOT.J02 = ({ t, u }) => night({ set: "town", hums: pair(t, lerp(37.6, 40.6, u), 14.2, "fierce", "nervous", PI / 2 + 0.1) });
SHOT.J03 = ({ t, u }) => night({ set: "town", hums: pair(t, lerp(34.5, 37.8, u), 13.8, "fierce", "brave") });
const bend = (t: number, x: number, z: number, s: number, seed: number, o: Partial<Pose> = {}) => lookAt(jogSpot(x, z, PI / 2, t, s, seed, { pitch: 0.5, headPitch: 0.25, ...o }, 0.45), s, winTarget, 0.6);
const atWindow = (t: number, e1: Emotion | Emo, e2: Emotion | Emo, older = false, o: Partial<Pose> = {}) => [
  leo15(bend(t, WIN_LEO[0], WIN_LEO[1], TS, 0.5, o), e1, { huff: 0 }),
  maya(bend(t, WIN_MAYA[0], WIN_MAYA[1], older ? SC.kid13 : KS, 1.7, o), e2, { huff: 1 }, older),
];
const BLAMPS: Item[] = [
  { k: "lamp", p: [HG.x - 1.2, 0.6, HG.z], c: "#ffb040", i: 14, d: 9 },
  { k: "lamp", p: [BSM.x0 + 1.5, 1.2, BSM.z0 + 3], c: "#ffc060", i: 6, d: 8 },
  { k: "lamp", p: [BSM.x0 + 1.5, 1.2, BSM.z1 - 3], c: "#ffc060", i: 6, d: 8 },
];
/** the mayor in the basement (stands on the basement floor) */
const mayB = (pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}, old = false) => mayor(pose, e, { floor: BF, ...o }, old);
const mayorTap = (t: number, o: Partial<Pose> = {}) => stand(MAY_B[0], MAY_B[1], PI / 2, AS, { armR: 0.9, outR: -0.15, armL: 0.25, headPitch: 0.3, ...o });
SHOT.J04 = ({ t }) => night({ set: "town", hums: atWindow(t, "curious", "nervous"), items: BLAMPS });
SHOT.J05 = ({ t }) => night({ set: "town", hums: [...atWindow(t, "shock", "shock"), mayB(stand(HG.x - 2.6, HG.z + 1.6, -PI / 2 + 0.4, AS, { armL: 0.2, armR: 0.2 }), "sly")], items: BLAMPS });
SHOT.J06 = ({ t }) => night({ set: "town", hums: [mayB(stand(HG.x - 2.6, HG.z + 1.6, PI / 2 + 0.5, AS, { armL: 0.2, armR: 0.2, headPitch: -0.3 }), "love")], items: BLAMPS });
SHOT.J06b = () => night({ set: "town", items: BLAMPS });
const K_WOMAN: [number, number] = [20, SW_N];
SHOT.K01 = ({ t, u }) => {
  const p = stand(K_WOMAN[0], K_WOMAN[1], PI / 2 - 0.3, AS, { armL: 0.2, armR: 0.2, pitch: 0.15 * u, headPitch: 0.2 });
  return night({ set: "town", hums: [hum("woman", PJ_FOLK[3], AS, p, emo(t, [[0, "nervous"], [ST("K01") + 0.6, "shock"]]), 33)], items: [{ k: "aura", c: [K_WOMAN[0], 0.13, K_WOMAN[1]], k2: ss(0, 0.4, u), h: 2.2 }, { k: "stream", a: [K_WOMAN[0], 1.4, K_WOMAN[1]], b: [MAN.x, 12, MAN.z], u: ss(0.15, 1, u) * 0.6, arc: 4, n: 50, seed: 2 }] });
};
SHOT.K02 = ({ u }) => night({ set: "town", items: [...BLAMPS, { k: "stream", a: [FUNNEL[0] - 0.4, FUNNEL[1] + 2.5, FUNNEL[2]], b: [HG.x, BF + HG.h * 0.78, HG.z], u: 0.4 + 0.6 * u, arc: 0, n: 36, seed: 4, w: 0.08 }] });
SHOT.K03 = ({ t, u }) => night({ set: "town", hums: [mayB(walkAB([HG.x - 4.2, HG.z + 1.2], MAY_B, t, ST("K03"), SE_("K03") - 0.1, AS, { armR: 0.6 }), "love", { held: { side: "R", kind: "goblet", fill: 0 } })], items: BLAMPS });
SHOT.K04 = ({ t, u }) => {
  const p = mayorTap(t, { armR: 1.2, outR: -0.05 });
  const g = heldWorld({ ...p, y: p.y + BF }, "R", AS);
  const tap: V3 = [HG.x - HG.r - 0.28, BF + 0.6, HG.z];
  return night({ set: "town", hums: [mayB(p, "love", { held: { side: "R", kind: "goblet", fill: ss(0.1, 0.9, u) } })], items: [...BLAMPS, { k: "stream", a: tap, b: [g[0], g[1] + 0.12, g[2]], u: 1, arc: 0, n: 12, seed: 6, w: 0.01 }] });
};
SHOT.K05 = ({ t, u }) => {
  const k = ss(0.05, 0.4, u);
  return night({ set: "town", hums: [mayB(stand(MAY_B[0], MAY_B[1], PI / 2 - 0.9, AS, { armR: lerp(0.9, 2.35, k), outR: lerp(-0.15, -0.5, k), headPitch: lerp(0.2, -0.35, k), armL: 0.25 }), emo(t, [[0, "love"], [ST("K05") + 0.5, "joy"]]), { held: { side: "R", kind: "goblet", fill: 1 - ss(0.3, 0.9, u) } })], items: [...BLAMPS, { k: "aura", c: [MAY_B[0], BF, MAY_B[1]], k2: ss(0.4, 1, u), h: 2.3 }] });
};
SHOT.K06 = ({ t }) => night({ set: "town", hums: atWindow(t, "shock", "shock"), items: BLAMPS });
SHOT.K07 = ({ t }) => night({ set: "town", hums: [mayB(stand(MAY_B[0], MAY_B[1], PI / 2 - 1.1, AS, { armR: 2.3, outR: -0.3, armL: 0.5, outL: 0.4, headPitch: -0.35 }), "joy", { held: { side: "R", kind: "goblet", fill: 0.2 }, talk: (Math.floor(t * 10) % 2) + 1 })], items: [...BLAMPS, { k: "aura", c: [MAY_B[0], BF, MAY_B[1]], k2: 0.6, h: 2.3 }] });

// ================================================================== L, M: Maya trips; the mayor sees them
const TRIP: [number, number] = [WIN_MAYA[0] - 0.9, WIN_MAYA[1] + 0.6];
SHOT.L01 = ({ t, u }) => {
  const k = ss(0.15, 0.75, u);
  const p = k < 0.98 ? { ...stand(TRIP[0], TRIP[1], -PI / 2 + 0.6, KS, { pitch: lerp(0.2, PI / 2 - 0.15, k * k), armL: lerp(0.3, 2.6, k), armR: lerp(0.3, 2.6, k), legL: -0.4 * k, legR: 0.3 * k }) } : lieAt(TRIP[0], TRIP[1], -PI / 2 + 0.6, KS, 0.2, { pitch: PI / 2 - 0.15, armL: 2.6, armR: 2.6 });
  return night({ set: "town", hums: [maya({ ...p, y: p.y * (1 - 0.6 * k * k) + 0.05 }, emo(t, [[0, "nervous"], [ST("L01") + 0.2, "shock"]])), leo15(bend(t, WIN_LEO[0], WIN_LEO[1], TS, 0.5), "shock")], items: BLAMPS });
};
const lying = (t: number) => ({ ...lieAt(TRIP[0], TRIP[1], -PI / 2 + 0.6, KS, 0.2, { pitch: PI / 2 - 0.15, armL: 2.6, armR: 2.6, headPitch: -0.6 }) });
SHOT.L02 = ({ t, u }) => night({ set: "town", hums: [maya(lying(t), "sob")], items: [...BLAMPS, { k: "aura", c: [TRIP[0], MAN.base, TRIP[1]], k2: 0.5 + 0.5 * u, h: 1.4 }, { k: "stream", a: [TRIP[0], MAN.base + 0.6, TRIP[1]], b: [BWIN[0] + 0.3, BWIN[1], BWIN[2]], u: ss(0.3, 1, u), arc: 0.6, n: 14, seed: 8 }] });
SHOT.L03 = ({ t, u }) => {
  const k = ss(0, 0.5, u);
  const p = k < 1 ? { ...stand(TRIP[0], TRIP[1], -PI / 2 + 0.6, SC.kid13, { pitch: lerp(0.9, 0.05, k), armL: lerp(1.2, 0.3, k), armR: lerp(1.2, 0.3, k), legL: lerp(0.9, 0, k), legR: lerp(-0.4, 0, k) }), y: lerp(0.55, 1, k) * (L - SINK) * SC.kid13 } : stand(TRIP[0], TRIP[1], -PI / 2 + 0.6, SC.kid13, { armL: 0.3, armR: 0.3, outL: 0.3, outR: 0.3 });
  return night({ set: "town", hums: [maya(p, emo(t, [[0, "sob"], [ST("L03") + 0.6, "shock"]]), {}, true)], items: [...BLAMPS, { k: "aura", c: [TRIP[0], MAN.base, TRIP[1]], k2: 1 - ss(0.3, 0.9, u), h: 1.8 }] });
};
const gobletAt = (p: Pose): V3 => heldWorld(p, "R", AS);
SHOT.L04 = ({ t, u }) => {
  const p = mayorTap(t, { armR: 1.35, outR: -0.25, headPitch: 0.45 });
  const g = gobletAt({ ...p, y: p.y + BF });
  return night({ set: "town", hums: [mayB(p, "love", { held: { side: "R", kind: "goblet", fill: 0.35 } })], items: [...BLAMPS, ...[0, 1, 2].map((i): Item => ({ k: "glow", p: [g[0] + 0.02 * (i - 1), g[1] + 0.25 + 1.8 * (1 - ss(0.1 + 0.18 * i, 0.45 + 0.18 * i, u)), g[2]], s: 0.14, c: "#ffd860", op: u < 0.45 + 0.18 * i ? 1 : 0 }))] });
};
const turnMayor = (t: number, k: number, o: Partial<Pose> = {}) => lookAt(stand(MAY_B[0], MAY_B[1], lerp(PI / 2, -PI / 2 + 0.55, k), AS, { armR: 1.1, outR: -0.2, armL: 0.25, ...o }), AS, [winTarget[0], winTarget[1] - BF, winTarget[2]], 0.8);
SHOT.M01 = ({ t, u }) => night({ set: "town", hums: [mayB(turnMayor(t, ss(0.1, 0.8, u)), emo(t, [[0, "love"], [ST("M01") + 0.5, "flat"]]), { held: { side: "R", kind: "goblet", fill: 0.4 } })], items: BLAMPS });
SHOT.M02 = ({ t }) => night({ set: "town", hums: [mayB(turnMayor(t, 1), emo(t, [[0, "flat"], [ST("M02") + 0.15, "sly"]]), { held: { side: "R", kind: "goblet", fill: 0.4 } })], items: BLAMPS });
SHOT.M03 = ({ t, u }) => night({ set: "town", hums: [mayB(turnMayor(t, 1, { armR: lerp(1.1, 1.9, ss(0, 0.4, u)), outR: -0.35 }), "sly", { held: { side: "R", kind: "goblet", fill: 0.4 }, talk: talkAt(t, ...span(20, "Run", "tired.\"")) })], items: BLAMPS });
SHOT.M04 = ({ t, u }) => {
  const k = ss(0.1, 0.9, u);
  return night({ set: "town", hums: [leo15(gait(lerp(WIN_LEO[0] - 0.3, WIN_LEO[0] - 2.6, k), WIN_LEO[1] - 0.3 * k, -PI / 2, t, 0, 0, TS, {}, 1.2, 1), "shock", { huff: 0 }), maya(gait(lerp(WIN_MAYA[0] - 0.6, WIN_MAYA[0] - 2.9, k), WIN_MAYA[1] + 0.4 * k, -PI / 2, t, -0.4, 0, SC.kid13, {}, 1.3, 1), "shock", { huff: 1 }, true)], items: BLAMPS });
};

// ================================================================== N: the whole town runs
SHOT.N01 = ({ t, u }) => night({ set: "town", hums: [leo15(gait(lerp(14, 7, u), 15.8, -PI / 2, t, 0, 0, TS, {}, 1.2, 1), "fierce", { huff: 0 }), maya(gait(lerp(15.2, 8.2, u), 16.9, -PI / 2, t, -0.3, 0, SC.kid13, {}, 1.25, 1), "fierce", { huff: 1 }, true)] });
/** a front door on the north side (house at x 2, front z 4, porch deck to z 6.25): Leo bangs on it */
const DOOR_N: [number, number] = [2, 4.35];
SHOT.N02 = ({ t }) => {
  const p = jogSpot(DOOR_N[0] + 0.2, DOOR_N[1] + 0.5, PI, t, TS, 0.6, { armR: 1.6 + 0.35 * Math.max(0, Math.sin(t * 16)), outR: -0.1 });
  return night({ set: "town", hums: [leo15({ ...p, y: p.y + 0.5 }, "fierce", { abs: true, talk: talkAt(t, ST("N02") + 0.3, SE_("N02")) })] });
};
SHOT.N03 = ({ t }) => night({ set: "town", hums: [maya(jogSpot(-8, 11.0, PI, t, SC.kid13, 1, { armL: 2.4, armR: 2.4, outL: -0.35, outR: -0.35 }), "fierce", { talk: talkAt(t, ...span(21, "The", "years!\"")) }, true)] });
SHOT.N04 = ({ t, u }) => {
  const hs = [0, 1, 2, 3].map((i) => {
    const hx = [2, 2.5, 13, -9][i];
    const t0 = ST("N04") + [-0.25, 0.35, -0.1, 0][i];
    const a: [number, number] = [hx, 4.3], b: [number, number] = [hx + 1.2 - (i === 1 ? 2 : 0), 9.8];
    return pjR(i, walkAB(a, b, t, t0, t0 + 1.7, AS, {}, 0.8), i % 2 ? "nervous" : "fierce", { huff: i });
  });
  return night({ set: "town", hums: hs });
};
SHOT.N05 = ({ t }) => night({ set: "town", ...crowd(LANES_NIGHT, t, 8, true, 13) });
SHOT.N06 = ({ t }) => night({ set: "town", ...crowd(LANES_NIGHT, t, 8, true, 18) });
SHOT.N07 = ({ t }) => night({ set: "town", ...crowd(LANES_NIGHT, t, 8, true, 18) });
SHOT.N08 = ({ t }) => night({ set: "town", ...crowd(LANES_NIGHT, t, 8, true, 13) });
SHOT.N09 = ({ t }) => night({ set: "town", ...crowd(LANES_NIGHT.map((l) => ({ ...l, z: 14 + (l.z - 14) * 0.55 })), t, 34, true, 9) });

// ================================================================== P: the mayor can't run; the hourglass falls
const PORCH_M: [number, number] = [PORCH.x - 0.4, MAN.z + 0.9];
SHOT.P01 = ({ t, u }) => night({ set: "town", ...mix([mayor(stand(PORCH_M[0], PORCH_M[1], -PI / 2, AS, { legL: 0.25 * Math.sin(t * 13), legR: -0.2 * Math.sin(t * 11), armL: 0.9 + 0.3 * Math.sin(t * 9), armR: 0.9 + 0.3 * Math.sin(t * 8), outL: 0.4, outR: 0.4, sway: 0.1 * Math.sin(t * 6), pitch: 0.12 }), emo(t, [[0, "shock"], [ST("P01") + 0.5, "nervous"]]), { sweat: true })], crowd(LANES_NIGHT.map((l) => ({ ...l, z: 14 + (l.z - 14) * 0.55 })), t, 34, true, 6)) });
SHOT.P02 = ({ t }) => night({ set: "town", hums: [mayor(stand(PORCH_M[0], PORCH_M[1], -PI / 2, AS, { legL: 0.12 * Math.sin(t * 23), legR: -0.12 * Math.sin(t * 21), armL: 0.6, armR: 0.6, outL: 0.5, outR: 0.5, sway: 0.08 * Math.sin(t * 9), pitch: 0.15 }), "nervous", { sweat: true })] });
SHOT.P03 = ({ t, u }) => {
  const k = ss(0.1, 0.6, u);
  const a = stand(PORCH_M[0], PORCH_M[1], -PI / 2, AS, { pitch: lerp(0.1, -0.5, k), armL: lerp(0.6, 2.4, k), armR: lerp(0.6, 2.4, k), outL: 0.5, outR: 0.5, legL: lerp(0, 0.8, k), legR: lerp(0, 0.6, k) });
  const b = sitAt(CHAIR[0], CHAIR[2], -PI / 2, AS, CHAIR[1] + 0.55, { pitch: -0.35, armL: 1.6, armR: 1.6, outL: 0.6, outR: 0.6 });
  const m = ss(0.35, 0.8, u);
  const p: Pose = { ...a, x: lerp(a.x, b.x, m), z: lerp(a.z, b.z, m), y: lerp(a.y + MAN.base + 0.3, b.y, m), pitch: lerp(a.pitch, b.pitch, m), legL: lerp(a.legL, b.legL, m), legR: lerp(a.legR, b.legR, m) };
  return night({ set: "town", hums: [mayor(p, "shock", { abs: true, sweat: true })] });
};
const pushing = (key: string, look: Look, s: number, x: number, z: number, t: number, e: Emotion | Emo, seed: number): Hum => {
  const p = stand(x, z, -PI / 2, s, { pitch: 0.4, armL: 1.5 + 0.05 * Math.sin(t * 13 + x), armR: 1.5 + 0.05 * Math.sin(t * 11 + z), outL: -0.05, outR: -0.05, legL: -0.35, legR: 0.35, headPitch: -0.3 });
  return hum(key, look, s, p, e, seed, { floor: BF, sweat: true });
};
const pushers = (t: number, dx = 0) => [
  pushing("leo", LEO15, TS, HG.x + 1.35 + dx, HG.z - 0.5, t, "fierce", 3),
  pushing("maya", MAYA13, SC.kid13, HG.x + 1.3 + dx, HG.z + 0.55, t, "fierce", 5),
  pushing("p0", PJ_FOLK[0], AS, HG.x + 1.2 + dx, HG.z - 1.4, t, "fierce", 80),
  pushing("p2", PJ_FOLK[2], AS, HG.x + 1.15 + dx, HG.z + 1.45, t, "angry", 82),
  pushing("p4", PJ_FOLK[4], AS, HG.x + 2.1 + dx, HG.z + 0.05, t, "fierce", 84),
];
SHOT.P04 = ({ t, u }) => night({ set: "town", env: { tip: 0.08 * ss(0.2, 1, u) }, hums: pushers(t, -0.08 * u), items: BLAMPS });
SHOT.P05 = ({ t, u }) => {
  const tip = ss(0, 0.55, u);
  const smash = u > 0.55;
  return night({ set: "town", env: { tip: smash ? 1 : tip, shattered: smash }, hums: pushers(t, -0.5 * ss(0, 0.5, u)).map((h) => ({ ...h, emotion: smash ? ("shock" as Emotion) : h.emotion })), items: [...BLAMPS, ...(smash ? [{ k: "sparks" as const, p: [HG.x - 1.6, BF + 0.5, HG.z] as V3, u: clamp((u - 0.55) * 2.2), n: 70, spread: 2.6 }, { k: "glow" as const, p: [HG.x - 1.6, BF + 0.8, HG.z] as V3, s: 6 * (1 - ss(0.55, 1, u)) + 1, c: "#ffc040", op: 0.8 }] : [])] });
};

// ================================================================== Q, R, S: the sand flies home at sunrise
const DAWN: Partial<Env> = { night: false, shattered: true, tip: 1 };
const ROOF: V3 = [MAN.x, MAN.base + MAN.h + 3, MAN.z];
SHOT.Q01 = ({ u }) => ({ set: "town", env: DAWN, items: [0, 1, 2, 3, 4].map((i): Item => ({ k: "stream", a: ROOF, b: [MAN.x - 10 - 8 * i, 26 + 4 * hash(i), MAN.z + (i - 2) * 7], u: clamp(u * 1.6 - i * 0.12), arc: 6, n: 40, seed: i })).concat([{ k: "fireworks", c: [MAN.x - 18, 28, MAN.z], u: clamp(u * 1.3 - 0.25), n: 4, seed: 2, R: 12 }]) });
SHOT.Q01b = ({ u }) => ({ set: "town", env: DAWN, items: [{ k: "fireworks", c: [4, 21, 31], u: 0.25 + 0.75 * u, n: 6, seed: 5, R: 12 }] });
const DAWN_LANES: Lane[] = [{ z: 12.4, dir: 1, v: 0, x0: 2 }, { z: 15.4, dir: 1, v: 0, x0: 5 }, { z: 13.6, dir: 1, v: 0, x0: 8.4 }, { z: 16.2, dir: 1, v: 0, x0: 11 }, { z: 12.0, dir: 1, v: 0, x0: 13.5 }, { z: 14.8, dir: 1, v: 0, x0: -1 }];
const dawnCrowd = (t: number) => DAWN_LANES.map((l, i) => pjR(i, lookAt(jogSpot(l.x0, l.z, PI / 2 + (hash(i) - 0.5) * 1.2, t, AS, i, {}, 0.45), AS, [l.x0, 9, l.z - 2], 0.7), i % 2 ? "joy" : "happy", { huff: i }));
SHOT.Q02 = ({ t, u }) => ({ set: "town", env: DAWN, hums: dawnCrowd(t), items: DAWN_LANES.map((l, i): Item => ({ k: "stream", a: [l.x0 + 6, 16, l.z - 3], b: [l.x0, 1.4, l.z], u: clamp(u * 1.5 - 0.1 * i), arc: 0, n: 22, seed: i + 10, w: 0.18 })) });
const R_P: [number, number] = [6, 15.2];
SHOT.R01 = ({ t, u }) => {
  const k = ss(0.3, 0.7, u);
  const s = lerp(TS, KS, k);
  return { set: "town", env: DAWN, hums: [hum("leo", u < 0.5 ? LEO15 : LEO, s, jogSpot(R_P[0], R_P[1], -PI / 2 + 0.5, t, s, 1, { armL: lerp(0.5, 2.6, ss(0.6, 0.9, u)), armR: lerp(0.5, 2.6, ss(0.6, 0.9, u)), outL: 0.3, outR: 0.3 }, 0.5), emo(t, [[0, "shock"], [ST("R01") + 0.9, "joy"]]), 3)], items: [{ k: "aura", c: [R_P[0], 0, R_P[1]], k2: 1 - ss(0.6, 1, u) * 0.6, h: 2 }] };
};
SHOT.R02 = ({ t, u }) => ({ set: "town", env: DAWN, hums: [maya(jogSpot(R_P[0] + 1.3, R_P[1] - 0.9, -PI / 2 + 0.8, t, KS, 2, { armL: 2.4, armR: 2.4, outL: 0.4, outR: 0.4 }, 0.5), "joy", { talk: (Math.floor(t * 11) % 2) + 1 })], items: [{ k: "aura", c: [R_P[0] + 1.3, 0, R_P[1] - 0.9], k2: 0.6 * (1 - u), h: 1.8 }] });
SHOT.R03 = ({ t, u }) => ({ set: "town", env: DAWN, hums: [hum("gran", u < 0.45 ? GRAN : GRAN_YOUNG, SC.old, jogSpot(R_P[0] + 3.2, R_P[1] + 1.6, -PI / 2 + 0.3, t, SC.old, 3, { armL: lerp(0.5, 2.7, ss(0.5, 0.8, u)), armR: lerp(0.5, 2.7, ss(0.5, 0.8, u)), outL: 0.35, outR: 0.35 }, 0.4), emo(t, [[0, "shock"], [ST("R03") + 0.7, "joy"]]), 30)], items: [{ k: "aura", c: [R_P[0] + 3.2, 0, R_P[1] + 1.6], k2: 1 - ss(0.5, 1, u) * 0.7, h: 2.2 }] });
SHOT.S01 = ({ t, u }) => ({ set: "town", env: DAWN, hums: [mayor(stand(PORCH_M[0], PORCH_M[1], -PI / 2, AS, { armL: 1.4, armR: 1.4, outL: 0.6, outR: 0.6, pitch: -0.1 }), "shock", { talk: 2 })], items: [{ k: "aura", c: [PORCH_M[0], MAN.base + 0.3, PORCH_M[1]], k2: 1, h: 2.6 }, ...[0, 1, 2, 3].map((i): Item => ({ k: "stream", a: [PORCH_M[0] - 6 + i * 2, 12, PORCH_M[1] - 6 + i * 4], b: [PORCH_M[0], MAN.base + 1.6, PORCH_M[1]], u: clamp(u * 1.4 - 0.1 * i), arc: 1, n: 26, seed: 20 + i }))] });
SHOT.S02 = ({ t }) => ({ set: "town", env: DAWN, hums: [mayor(stand(PORCH_M[0], PORCH_M[1], -PI / 2, SC.old, { pitch: 0.55, headPitch: -0.45, armL: 0.6, armR: 0.6, legL: 0.1, legR: -0.05, sway: 0.04 * Math.sin(t * 7) }), emo(t, [[0, "shock"], [ST("S02") + 0.7, "gloom"]]), {}, true)] });

// ================================================================== T, U: the next day
SHOT.T01 = ({ t, u }) => {
  const x = lerp(0, 0.7, u);
  const p = gait(x, SW_S - 0.2, PI / 2, t, 0, 0, SC.old, { armL: 0.95, armR: 0.95, outL: -0.08, outR: -0.08, pitch: 0.55, headPitch: -0.4 }, 0.9, 0.25);
  const c = crowd(ROAD(LANES_DAY), t, 0);
  return { set: "town", hums: [mayor(p, "nervous", { huff: 0, sweat: true }, true), ...c.hums], items: [...c.items, { k: "walker", p: [x + 0.62, 0.13, SW_S - 0.2], yaw: PI / 2, lift: 0.05 * Math.max(0, Math.sin(t * 5.6)) }] };
};
SHOT.T02 = ({ t, u }) => {
  const x = lerp(0.7, 1.1, u);
  const p = gait(x, SW_S - 0.2, PI / 2, t, 0, 0, SC.old, { armL: 0.95, armR: 0.95, outL: -0.08, outR: -0.08, pitch: 0.55, headPitch: -0.4 }, 0.9, 0.25);
  return { set: "town", hums: [mayor(p, emo(t, [[0, "nervous"], [ST("T02") + 1.0, "gloom"]]), { huff: 5, sweat: true }, true)], items: [{ k: "walker", p: [x + 0.62, 0.13, SW_S - 0.2], yaw: PI / 2, lift: 0.05 * Math.max(0, Math.sin(t * 5.6)) }] };
};
SHOT.U01 = ({ t, u }) => ({ set: "town", ...mix([leo(gait(lerp(-8, -3, u), SW_S - 0.2, PI / 2, t, 0, 0, KS, {}, 1.2, 1), "joy", { talk: talkAt(t, ...span(30, "And", "me?")) })], crowd(ROAD(LANES_DAY), t, -4)) });
SHOT.U02 = ({ t, u }) => {
  const x = lerp(-2.5, 0.8, u);
  const hop = Math.abs(Math.sin(t * 7.5));
  const p: Pose = { ...stand(x, SW_S - 0.2, PI / 2, KS, { pitch: 0.75, headPitch: 0.35, legL: 0.1, legR: 1.45, armL: 1.25, armR: 1.35, outL: -0.25, outR: 0.05 }) };
  return { set: "town", ...mix([leo({ ...p, y: p.y + 0.12 * hop - 0.12 }, emo(t, [[0, "silly"], [ST("U02") + 1.2, "joy"]]), { huff: 0 })], crowd(ROAD(LANES_DAY), t, 0)) };
};

// ================================================================== stageAt
function SE_(id: string) {
  return shot(id).end;
}
export const stageAt = (t: number, id: string): Stage => {
  const row = shot(id);
  const f = SHOT[id];
  if (!f) throw new Error(`no staging for ${id}`);
  const d = row.end - row.t;
  const b = f({ t, u: clamp((t - row.t) / d), d, id });
  const e: Env = { ...ENV0, ...(b.env ?? {}) };
  const gy = (x: number, z: number) => (b.set === "town" ? groundT(x, z) : 0);
  const hums = (b.hums ?? []).map((h0) => {
    const g = h0.floor ?? gy(h0.pose.x, h0.pose.z);
    const h = h0.abs ? h0 : { ...h0, pose: { ...h0.pose, y: h0.pose.y + g } };
    if (h.still) return { ...h, blink: h.blink ?? false };
    const live = alive({ key: h.key, look: h.look, pose: h.pose, emotion: h.emotion, s: h.s, blinkSeed: h.seed }, t);
    let pose = live.pose, talk = h.talk;
    if (h.huff !== undefined) {
      const br = breathOf(t, h.huff);
      talk = Math.max(talk ?? 0, br.talk);
      pose = { ...pose, headPitch: pose.headPitch + br.nod, pitch: pose.pitch + br.nod * 0.3 };
    }
    return { ...h, pose, talk, blink: h.blink ?? (h.emotion !== "sleep" && !h.face2 && blinkAt(t, h.seed)) };
  });
  const items: Item[] = (b.items ?? []).map((it) => {
    if ((it.k === "stroller" || it.k === "walker") && b.set === "town") return { ...it, p: [it.p[0], gy(it.p[0], it.p[2]), it.p[2]] as V3 };
    return it;
  });
  for (const h of hums) {
    const lying = Math.abs(h.pose.pitch) > 1.2;
    const g0 = h.abs ? (b.set === "town" ? gy(h.pose.x, h.pose.z) : 0) : h.floor ?? gy(h.pose.x, h.pose.z);
    if (!lying && h.pose.y < (L + 0.1) * h.s + g0 + 0.5) items.push({ k: "blob", p: [h.pose.x, g0 + 0.005, h.pose.z], sx: 0.95 * h.s, sz: 0.7 * h.s, op: 0.5 });
    if (h.sweat) items.push({ k: "drips", p: facePoint(h.pose, h.s), t });
    if (h.huff !== undefined) {
      const br = breathOf(t, h.huff);
      if (br.u >= 0 && br.u < 1) {
        const f = facePoint(h.pose, h.s);
        const yaw = h.pose.yaw + h.pose.headYaw;
        const dir: V3 = [Math.sin(yaw), -0.15, Math.cos(yaw)];
        items.push({ k: "puff", p: [f[0] + dir[0] * 0.17 * h.s, f[1] - 0.09 * h.s, f[2] + dir[2] * 0.17 * h.s], dir, u: br.u, op: e.night ? 0.5 : 0.32 });
      }
    }
  }
  return { set: b.set, env: e, hums, items, id };
};
export const humOf = (st: Stage, key: string) => st.hums.find((a) => a.key === key);
export const SHOT_IDS = () => Object.keys(SHOT);
export { facePoint, heldWorld, hash, ST, LEO_P, MOM_P, SIS_P, GATE_P, WIN_LEO, WIN_MAYA, MAY_B, TRIP, PORCH_M, R_P, SUIT_P, K_WOMAN, DOOR_N, LEO_LOOK, BTM, SW_S, SW_N, BF };
