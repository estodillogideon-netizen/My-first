// The staging of "The Game Town": pure functions of t and the shot. Sets:
//   city    Main Street along x at z 0 (sidewalks |z| 5..8.5, kerb 0.15 high), the arcade door at ARC_DOOR (south side),
//           the crossing at x 34, Maple Hill School beyond it on the north side (front z -16, door x 75, steps
//           z -11.7..-13.8, the lawn between the sidewalk and the school), buses at z -3.7
//   hall    the school hallway (Rooms HALL): along x, |z| < 2.3, lockers on both walls
//   class   the classroom (Rooms CLS): desks (DESKS), the board at z -4.5
//   home    the kitchen (run Props KIT), the breakfast bar along x at z -0.05
//   arcade  the old arcade (Rooms ARC): the machine at MACHINE (0, -8.2) facing +z
// Kids carry a health bar (only kids: grown-ups have none); numbers pop out of heads when they lose or gain health.
import type { Look } from "../blocky/Blocky";
import { clamp, hash, L, lerp, ss } from "../blocky/motion";
import type { Emotion, Pose, V3 } from "../blocky/motion";
import { alive, base, blinkAt, facePoint, heldWorld, SINK } from "../library/characters";
import type { BarMode } from "./Bars";
import { BRICK, FOLK, KIDS, MAX, MAX_HOME, MOM, SC, TEACHER, ZOE } from "./cast";
import { ARC_X, MS } from "./City";
import { DESKS } from "./Rooms";
import type { Screen } from "./Rooms";
import { shot, ST, W } from "./time";

export type Bar = { v: number; num?: number; mode?: BarMode; flash?: boolean; op?: number; s?: number };
export type HeldKind = "broccoli";
export type Hum = {
  key: string; look: Look; pose: Pose; emotion: Emotion; s: number; seed: number; blink?: boolean; still?: boolean;
  face2?: { emotion: Emotion; k: number }; talk?: number; abs?: boolean; sweat?: boolean; held?: { side: "L" | "R"; kind: HeldKind };
  /** the health bar over the head (kids); false: none */
  bar?: Bar | false;
  /** numbers popping out of the head: text and the time it pops */
  pops?: { text: string; t0: number }[];
  zzz?: boolean;
};
export type Item =
  | { k: "blob"; p: V3; sx: number; sz: number; op: number }
  | { k: "glow"; p: V3; s: number; c: string; op: number }
  | { k: "lamp"; p: V3; c: string; i: number; d?: number }
  | { k: "sparks"; p: V3; u: number; n?: number; spread?: number }
  | { k: "bike"; p: V3; yaw: number; tip: number }
  | { k: "lego"; p: V3 }
  | { k: "stream"; a: V3; b: V3; u: number; c: string; arc?: number; n?: number; seed?: number }
  | { k: "bar"; p: V3; bar: Bar }
  | { k: "pop"; p: V3; text: string; u: number; s?: number }
  | { k: "zzz"; p: V3; seed: number }
  | { k: "burst"; p: V3; u: number }
  | { k: "drips"; p: V3; t: number };
export type SetName = "city" | "hall" | "class" | "home" | "arcade";
/** combo: the big COMBO text over the frame (from t0, for 1.3 s) */
export type Env = { night: boolean; screen: Screen; combo?: { text: string; t0: number }; burst: number };
export type Stage = { set: SetName; env: Env; hums: Hum[]; items: Item[]; id: string };

const PI = Math.PI;
export const yawOf = (dx: number, dz: number) => Math.atan2(dx, dz);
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
const sitAt = (x: number, z: number, yaw: number, s: number, h: number, o: Partial<Pose> = {}): Pose => ({ ...base(x, z, yaw, s), y: h + 0.13 * s, legL: 1.3, legR: 1.3, armL: 0.45, armR: 0.45, outL: 0.1, outR: 0.1, ...o });
const lieAt = (x: number, z: number, yaw: number, s: number, y: number, o: Partial<Pose> = {}): Pose => ({ ...stand(x, z, yaw, s), y, pitch: PI / 2, armL: 2.6, armR: 2.6, ...o });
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
const walkAB = (a: [number, number], b: [number, number], t: number, t0: number, t1: number, s: number, o: Partial<Pose> = {}, run = 0): Pose => {
  const k = clamp((t - t0) / Math.max(0.05, t1 - t0));
  const yaw = yawOf(b[0] - a[0], b[1] - a[1]);
  const e = run > 0.5 ? clamp(k) : ss(0, 1, k);
  const x = lerp(a[0], b[0], e), z = lerp(a[1], b[1], e);
  const w = gait(x, z, yaw, t, t0, 0, s, {}, 0.95, run);
  const amp = Math.min(ss(0, 0.1, k), 1 - ss(0.94, 1, k));
  return { ...w, x, z, legL: w.legL * amp, legR: w.legR * amp, armL: lerp(0.06, w.armL, amp), armR: lerp(0.06, w.armR, amp), ...o };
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
/** a high five: the arm goes up, slaps at t0, comes down */
const fiveArm = (t: number, t0: number) => (t < t0 - 0.35 ? 0.3 : t < t0 ? lerp(0.3, 2.5, ss(t0 - 0.35, t0, t)) : t < t0 + 0.4 ? 2.5 : lerp(2.5, 0.3, ss(t0 + 0.4, t0 + 0.8, t)));

// ------------------------------------------------------------------ cast
const KS = SC.kid, BS = SC.brick, AS = SC.adult;
const max = (pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}, look: Look = MAX) => hum("max", look, KS, pose, e, 3, o);
const zoe = (pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}) => hum("zoe", ZOE, KS, pose, e, 5, o);
const brick = (pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}) => hum("brick", BRICK, BS, pose, e, 7, o);
const kid = (i: number, pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}) => hum(`k${i}`, KIDS[i % KIDS.length], KS * (0.96 + 0.08 * hash(i * 1.3)), pose, e, 60 + i, o);
const adult = (i: number, pose: Pose, e: Emotion | Emo, o: Partial<Hum> = {}) => hum(`a${i}`, FOLK[i % FOLK.length], AS, pose, e, 40 + i, { bar: false, ...o });
const GOLD: Bar = { v: 1, num: 300, mode: "gold", s: 1.35 };

/** walkers along x round cx (they wrap at the window's edges, off camera) */
type Lane = { z: number; dir: 1 | -1; v: number; x0: number; adult?: boolean };
const wrap = (v: number, a: number, b: number) => a + ((((v - a) % (b - a)) + (b - a)) % (b - a));
const walkers = (lanes: Lane[], t: number, cx: number, half = 16, mood: Emotion[] = ["happy", "smile", "curious", "flat"]): Hum[] =>
  lanes.map((l, i) => {
    const x = wrap(l.x0 + l.dir * l.v * t, cx - half, cx + half);
    const p = gait(x, l.z, l.dir > 0 ? PI / 2 : -PI / 2, t, -hash(i * 7.1) * 3, 0, l.adult ? AS : KS, {}, 0.9 + 0.1 * hash(i * 3.3), 0);
    return l.adult ? adult(i, p, mood[i % mood.length]) : kid(i, p, mood[i % mood.length], { talk: i % 3 === 0 ? talkAt(t, 0, 999, i) : 0 });
  });
const SW = (MS.half + MS.walk / 2); // the middle of a sidewalk (6.75)
const CITY_LANES: Lane[] = [
  { z: SW - 0.6, dir: 1, v: 1.2, x0: -6 }, { z: SW + 0.5, dir: -1, v: 1.1, x0: 3, adult: true }, { z: SW, dir: 1, v: 1.3, x0: 6 }, { z: SW + 0.8, dir: -1, v: 1.2, x0: -12 },
  { z: -SW + 0.5, dir: -1, v: 1.2, x0: 2 }, { z: -SW - 0.5, dir: 1, v: 1.1, x0: -8, adult: true }, { z: -SW, dir: -1, v: 1.3, x0: 10 }, { z: -SW + 0.9, dir: 1, v: 1.2, x0: -2 },
  { z: SW - 0.3, dir: 1, v: 1.25, x0: -14, adult: true }, { z: -SW - 0.2, dir: -1, v: 1.15, x0: 14 }, { z: SW + 0.3, dir: -1, v: 1.2, x0: 12 }, { z: -SW + 0.2, dir: 1, v: 1.3, x0: 7 },
];
/** the hallway crowd: kids walking both ways along the corridor */
const HALL_LANES: Lane[] = [
  { z: -1.0, dir: 1, v: 1.1, x0: -8 }, { z: 0.9, dir: -1, v: 1.0, x0: 4 }, { z: -0.3, dir: -1, v: 1.2, x0: 9 }, { z: 1.2, dir: 1, v: 1.1, x0: -2 },
  { z: 0.2, dir: 1, v: 1.0, x0: 6 }, { z: -1.3, dir: -1, v: 1.15, x0: -6 }, { z: 0.6, dir: 1, v: 1.2, x0: -13 }, { z: -0.7, dir: -1, v: 1.05, x0: 14 },
];
/** kids standing at the lockers (x, side), chatting */
const AT_LOCKERS: [number, 1 | -1][] = [[-9, 1], [-5.5, -1], [-3, 1], [1.5, -1], [4.5, 1], [7.5, -1], [10, 1], [12.5, -1]];
const lockerKids = (t: number, e: Emotion = "happy", o: (i: number) => Partial<Hum> = () => ({}), skip: number[] = []): Hum[] =>
  AT_LOCKERS.map(([x, s], i) => (skip.includes(i) ? null : kid(20 + i, lookAt(stand(x, s * 1.45, s > 0 ? 0 : PI, KS, { armL: 0.2, armR: 0.25 + 0.15 * Math.sin(t * 2 + i) }), KS, [x + (i % 2 ? 1 : -1), 1.3, 0], 0.6), e, { talk: talkAt(t, 0, 999, i * 3), ...o(i) }))).filter(Boolean) as Hum[];

// ------------------------------------------------------------------ env
const ENV0: Env = { night: false, screen: "title", burst: 0 };
type Ctx = { t: number; u: number; d: number; id: string };
type Built = { set: SetName; env?: Partial<Env>; hums?: Hum[]; items?: Item[] };
const SHOT: Record<string, (c: Ctx) => Built> = {};
const SE_ = (id: string) => shot(id).end;
/** the ground of the city: the kerb-high sidewalks, the school steps */
export const groundCity = (x: number, z: number): number => {
  const az = Math.abs(z);
  if (x > MS.x0 && x < MS.x1 && az >= MS.half && az <= MS.half + MS.walk) return 0.15;
  if (x > 40 && x < 110 && z <= -MS.half && z >= -MS.half - MS.walk) return 0.15;
  if (Math.abs(x - 75) < 3.4 && z <= -11.7 && z >= -13.8) return 0.15 * Math.min(4, Math.floor((-11.7 - z) / 0.5) + 1);
  return 0;
};

// ================================================================== A: the rule
SHOT.A01 = ({ t }) => ({ set: "city", hums: walkers(CITY_LANES, t, 0) });
SHOT.A02 = ({ t }) => ({ set: "city", hums: walkers(CITY_LANES, t, 0) });
const A03_P: [number, number] = [-9, SW - 0.2];
SHOT.A03 = ({ t }) => ({ set: "city", hums: [kid(30, lookAt(gait(A03_P[0] - 0.8 + 0.5 * (t - ST("A03")), A03_P[1], PI / 2, t, 0, 0, KS, {}, 0.9), KS, [A03_P[0] + 3, 1.3, A03_P[1] - 2], 0.5), "happy"), ...walkers(CITY_LANES.filter((l) => l.z < 0), t, 0)] });
SHOT.A04 = ({ t }) => ({ set: "city", hums: [kid(30, lookAt(stand(A03_P[0] + 0.2, A03_P[1], PI / 2 - 0.4, KS, { headPitch: -0.3 }), KS, [A03_P[0], 3, A03_P[1] - 1], 0.6), "joy")] });

// ================================================================== B: plus, minus; asleep; grown-ups can't see
const BIKE_Z = 3.0;
SHOT.B01 = ({ t, u }) => {
  const tHit = W(2, "Minus") - 0.25;
  const fall = ss(tHit - 0.05, tHit + 0.45, t);
  const x = lerp(-3.5, -0.6, ss(0, 0.55, u)) + 0.6 * fall;
  const bikeP: V3 = [x, 0, BIKE_Z];
  const riding: Pose = { ...stand(x, BIKE_Z, PI / 2, KS, { legL: 0.9 + 0.4 * Math.sin(t * 9), legR: 0.9 - 0.4 * Math.sin(t * 9), armL: 1.2, armR: 1.2, outL: -0.1, outR: -0.1, pitch: 0.3 }), y: (L - SINK) * KS + 0.55 };
  const fallen = lieAt(x + 0.9, BIKE_Z + 0.4, PI / 2 + 0.4, KS, 0.25, { pitch: PI / 2 - 0.2, armL: 2.3, armR: 2.6, legL: 0.3 });
  const p: Pose = fall < 1 ? { ...riding, x: lerp(riding.x, fallen.x, fall), z: lerp(riding.z, fallen.z, fall), y: lerp(riding.y, fallen.y, fall), pitch: lerp(riding.pitch, fallen.pitch, fall), armL: lerp(1.2, 2.3, fall), armR: lerp(1.2, 2.6, fall) } : fallen;
  return { set: "city", hums: [kid(31, p, emo(t, [[0, "happy"], [tHit, "shock"], [tHit + 0.7, "sob"]]), { bar: { v: t < W(2, "Minus") ? 1 : 0.9, num: t < W(2, "Minus") ? 100 : 90 }, pops: [{ text: "-10", t0: W(2, "Minus") }], abs: true }), ...walkers(CITY_LANES.slice(0, 6), t, 0)], items: [{ k: "bike", p: bikeP, yaw: PI / 2, tip: fall }] };
};
// the kitchen: Mom, Max (in his hoodie)
const KIT_MAX: [number, number] = [0.3, 1.1];
SHOT.B02 = ({ t, u }) => {
  const k = ss(0.05, 0.4, u);
  const mp = stand(KIT_MAX[0] - 0.55 + 0.2 * k, KIT_MAX[1] + 0.1, PI / 2 - 0.3, AS, { armL: lerp(0.3, 1.25, k), armR: lerp(0.3, 1.25, k), outL: lerp(0.1, -0.55, k), outR: lerp(0.1, -0.55, k), pitch: 0.2 * k, headPitch: 0.3 });
  const xp = stand(KIT_MAX[0] + 0.35, KIT_MAX[1], -PI / 2 - 0.3, KS, { armL: lerp(0.2, 1.1, k), armR: lerp(0.2, 1.1, k), outL: lerp(0.1, -0.5, k), outR: lerp(0.1, -0.5, k), headPitch: -0.3 });
  const plus = W(2, "Plus");
  return { set: "home", hums: [hum("mom", MOM, AS, mp, "love", 9, { bar: false }), max(xp, emo(t, [[0, "happy"], [plus - 0.2, "joy"]]), { bar: { v: t < plus ? 0.8 : 1, num: t < plus ? 80 : 100 }, pops: [{ text: "+20", t0: plus }] }, MAX_HOME)] };
};
const LEGO: V3 = [-0.8, 0, 1.6];
SHOT.B03 = ({ t, u }) => {
  const tStep = W(3, "Lego?");
  const k = ss(tStep - 0.1, tStep + 0.2, t);
  const x = lerp(0.6, LEGO[0] + 0.05, ss(0, 0.35, u));
  const hop = k > 0 ? Math.abs(Math.sin((t - tStep) * 9)) * (1 - ss(0.75, 1, u)) : 0;
  const p = k <= 0 ? walkAB([0.6, 1.6], [LEGO[0] + 0.05, 1.6], t, ST("B03"), tStep, KS) : stand(x, 1.6, -PI / 2 + 0.6, KS, { legR: 1.2, armL: 1.6, armR: 0.9, outL: 0.7, outR: -0.4, pitch: 0.15 });
  const minus = W(3, "Minus");
  return { set: "home", hums: [max({ ...p, y: p.y + 0.18 * hop }, emo(t, [[0, "flat"], [tStep, "shock"], [tStep + 0.5, "sob"]]), { bar: { v: t < minus ? 1 : 0.85, num: t < minus ? 100 : 85 }, pops: [{ text: "-15", t0: minus }] }, MAX_HOME)], items: [{ k: "lego", p: LEGO }] };
};
SHOT.B04 = ({ t, u }) => {
  const k = ss(0.05, 0.4, u);
  const plus = W(3, "Plus");
  const p = stand(KIT_MAX[0], 0.65, PI, KS, { armR: lerp(0.4, 2.2, k), outR: lerp(0, -0.55, k), armL: 0.25, headPitch: -0.1 * k });
  return { set: "home", hums: [max(p, emo(t, [[0, "flat"], [ST("B04") + 0.4, "gloom"], [plus, "happy"]]), { held: { side: "R", kind: "broccoli" }, talk: k > 0.8 && t < plus ? 2 : 0, bar: { v: t < plus ? 0.85 : 0.9, num: t < plus ? 85 : 90 }, pops: [{ text: "+5", t0: plus }] }, MAX_HOME)] };
};
// the classroom: a kid at desk 5 drains to zero and falls asleep
const seatAt = (i: number, o: Partial<Pose> = {}): Pose => sitAt(DESKS[i][0], DESKS[i][1] + 0.62, PI, KS, 0.48, { armL: 0.95, armR: 0.95, outL: -0.1, outR: -0.1, ...o });
const asleepAt = (i: number): Pose => sitAt(DESKS[i][0], DESKS[i][1] + 0.62, PI, KS, 0.48, { pitch: 0.95, armL: 1.5, armR: 1.5, outL: -0.35, outR: -0.35, headPitch: 0.2 });
const CLASS_E: Emotion[] = ["curious", "flat", "happy", "smile", "flat", "curious"];
const SLEEPY = 1;
SHOT.B05 = ({ t, u }) => {
  const v = lerp(0.35, 0, ss(0.1, 0.65, u));
  const hums = DESKS.map((_, i) =>
    i === SLEEPY ? kid(i, seatAt(i, { headPitch: 0.1 + 0.25 * u, pitch: 0.15 * u }), emo(t, [[0, "nervous"], [W(4, "zero,") - 0.2, "sad"]]), { bar: { v, num: Math.round(v * 100), flash: Math.sin(t * 18) > 0 } }) : kid(i, seatAt(i), CLASS_E[i % 6]),
  );
  return { set: "class", hums };
};
SHOT.B06 = ({ t, u }) => {
  const k = ss(0, 0.35, u);
  const hums = DESKS.map((_, i) => (i === SLEEPY ? kid(i, { ...seatAt(i), pitch: lerp(0.15, 0.95, k), armL: lerp(0.95, 1.5, k), armR: lerp(0.95, 1.5, k), outL: -0.35 * k, outR: -0.35 * k }, "sleep", { bar: { v: 0, num: 0 }, zzz: u > 0.35, still: true, blink: true }) : kid(i, seatAt(i), i % 3 ? "shock" : "curious")));
  return { set: "class", hums };
};
const teacherWalk = (t: number, a: [number, number], b: [number, number], t0: number, t1: number) => hum("teacher", TEACHER, AS, walkAB(a, b, t, t0, t1, AS), "smile", 12, { bar: false, talk: talkAt(t, t0, t1, 2) });
SHOT.B07 = ({ t }) => ({ set: "class", hums: [teacherWalk(t, [0.0, -3.3], [0.0, 3.6], ST("B07") - 0.3, SE_("B07") + 0.6), ...DESKS.map((_, i) => (i === SLEEPY ? kid(i, asleepAt(i), "sleep", { bar: { v: 0, num: 0 }, zzz: true, still: true, blink: true }) : kid(i, seatAt(i), CLASS_E[i % 6])))] });
SHOT.B08 = ({ t }) => ({ set: "class", hums: DESKS.map((_, i) => (i === SLEEPY ? kid(i, asleepAt(i), "sleep", { bar: { v: 0, num: 0 }, zzz: true, still: true, blink: true }) : kid(i, i === 9 || i === 10 ? lookAt(seatAt(i), KS, [DESKS[i === 9 ? 10 : 9][0], 1.9, DESKS[i === 9 ? 10 : 9][1] + 0.6], 0.9) : seatAt(i), i === 9 || i === 10 ? "sly" : CLASS_E[i % 6]))) });
// school outside
const SCHOOL_LANES = (n: number, t0: number): [[number, number], [number, number], number][] => Array.from({ length: n }, (_, i) => [[66 + (i % 6) * 3.2 + hash(i) * 1.5, -7.2 + (hash(i * 3) - 0.5) * 1.2], [73.5 + (i % 4) * 1.0, -12.6], t0 - 1.5 + hash(i * 5) * 2.5]);
const arriving = (t: number, n: number, t0: number) => SCHOOL_LANES(n, t0).map(([a, b, s], i) => kid(40 + i, walkAB(a, b, t, s, s + 5, KS), i % 2 ? "happy" : "smile", { talk: talkAt(t, 0, 999, i) }));
SHOT.B09 = ({ t }) => ({ set: "city", hums: arriving(t, 12, ST("B09")) });

// ================================================================== C, D: Max; Brick
const MAX_STEPS: [number, number] = [76.2, -12.4];
SHOT.C01 = ({ t }) => ({ set: "city", hums: [max(stand(MAX_STEPS[0], MAX_STEPS[1], 0.25, KS, { armR: 2.5 + 0.2 * Math.sin(t * 8), outR: 0.4, armL: 0.2 }), "joy", { talk: talkAt(t, ...span(6, "My", "ten.")) }), ...arriving(t, 8, ST("C01") - 2).filter((h) => h.pose.z < -11.4 || Math.abs(h.pose.x - 75.2) > 2.2)] });
SHOT.C02 = ({ t, u }) => {
  const k = ss(0.1, 0.9, u);
  const hop = Math.abs(Math.sin(t * 7)) * 0.12;
  const p = gait(MAX_STEPS[0] - 0.4, lerp(MAX_STEPS[1] + 0.2, -13.6, k), PI, t, 0, 0, KS, {}, 1.1, 0.5);
  return { set: "city", hums: [max({ ...p, y: p.y + hop }, "joy", { bar: { v: 1, num: 100 } })], items: [{ k: "sparks", p: [p.x, 2.2, p.z], u: clamp(u * 1.3), n: 14, spread: 0.4 }] };
};
/** Brick in the hallway: far end (west), walking east toward the camera */
const BRICK_X0 = -16;
const brickWalk = (t: number, x0: number, x1: number, t0: number, t1: number, o: Partial<Pose> = {}) => walkAB([x0, 0], [x1, 0], t, t0, t1, BS, { pitch: 0.08, armL: 0.25, armR: 0.25, outL: 0.25, outR: 0.25, ...o });
SHOT.C03 = ({ t }) => {
  const kids = lockerKids(t, "nervous");
  const walking = walkers(HALL_LANES.slice(0, 4), t, -4, 12, ["nervous", "curious", "flat", "nervous"]).filter((h) => h.pose.x > BRICK_X0 + 4);
  return { set: "hall", hums: [brick(brickWalk(t, BRICK_X0, BRICK_X0 + 3, ST("C03"), SE_("C03") + 1), "sly", { bar: GOLD }), ...kids, ...walking, max(stand(6, 1.0, -PI / 2 - 0.2, KS, { armL: 0.2, armR: 0.2 }), "nervous", { bar: false })] };
};
SHOT.D01 = ({ t }) => ({ set: "hall", hums: [brick(stand(-11, 0, PI / 2, BS, { armL: 1.3 + 0.08 * Math.sin(t * 14), armR: 1.3 + 0.08 * Math.sin(t * 14 + 1), outL: -0.55, outR: -0.55, headPitch: -0.05 }), "sly", { bar: GOLD }), ...lockerKids(t, "nervous", () => ({}), [0, 1])] });
SHOT.D02 = ({ t }) => ({ set: "city", hums: arriving(t, 14, ST("D02") - 1) });
SHOT.D03 = ({ t }) => ({ set: "hall", hums: [brick(lookAt(stand(-8, -1.4, PI / 2 - 0.6, BS, { armL: 0.2, armR: 1.0, outR: -0.3, pitch: -0.12, sway: 0.18 }), BS, [-5, 1.5, 1], 0.8), emo(t, [[0, "flat"], [ST("D03") + 0.6, "sly"]]), { bar: GOLD }), ...lockerKids(t, "nervous", () => ({}), [0, 1])] });
const VICT: [number, number] = [-5.4, -1.55];
SHOT.D04 = ({ t, u }) => {
  const bp = stand(-6.6, -1.2, PI / 2 + 0.3, BS, { armR: 1.4, outR: -0.2, armL: 0.3 });
  const vp = stand(VICT[0], VICT[1], -PI / 2 + 0.4, KS, { armL: 0.2, armR: 0.2, pitch: -0.08 });
  const fv = facePoint(vp, KS), fb = facePoint(bp, BS);
  return { set: "hall", hums: [brick(bp, "sly", { bar: GOLD }), kid(50, vp, "nervous", { bar: { v: lerp(0.8, 0.55, u), num: Math.round(lerp(80, 55, u)) } })], items: [{ k: "stream", a: [fv[0], fv[1] + 0.3, fv[2]], b: [fb[0], fb[1] + 0.6, fb[2]], u: ss(0, 0.4, u), c: "#ff4a4a", arc: 0.35, seed: 3 }] };
};

// ================================================================== E, F: the shove; asleep in class; Brick comes for Max
const SHOVE_V: [number, number] = [1.0, -1.25];
SHOT.E01 = ({ t, u }) => {
  const tHit = W(8, "shove") + 0.05;
  const hk = ss(tHit - 0.25, tHit, t);
  const back = ss(tHit, tHit + 0.25, t);
  const bp = stand(SHOVE_V[0] - 1.0, SHOVE_V[1] + 0.35, PI / 2 + 0.35, BS, { armL: lerp(0.4, 1.55, hk) - 0.6 * back, armR: lerp(0.4, 1.55, hk) - 0.6 * back, outL: -0.25, outR: -0.25, pitch: 0.2 * hk });
  const vp = stand(SHOVE_V[0] + 0.25 * back, SHOVE_V[1] - 0.25 * back, -PI / 2 + 0.6, KS, { pitch: -0.25 * back, armL: 0.3 + 1.0 * back, armR: 0.3 + 1.0 * back, outL: 0.5 * back, outR: 0.5 * back });
  const minus = W(8, "Minus");
  return { set: "hall", hums: [brick(bp, emo(t, [[0, "sly"], [tHit - 0.3, "angry"], [tHit + 0.4, "sly"]]), { bar: GOLD }), kid(51, vp, emo(t, [[0, "curious"], [tHit, "shock"], [tHit + 0.5, "sob"]]), { bar: { v: t < minus ? 0.9 : 0.6, num: t < minus ? 90 : 60 }, pops: [{ text: "-30", t0: minus }] }), ...lockerKids(t, "shock", () => ({}), [2, 3, 4])], items: [{ k: "sparks", p: [SHOVE_V[0] + 0.3, 1.3, SHOVE_V[1] - 0.4], u: clamp((t - tHit) * 2.5), n: 12, spread: 0.3 }] };
};
SHOT.E02 = ({ t, u }) => {
  const bp = stand(SHOVE_V[0] - 1.0, SHOVE_V[1] + 0.35, PI / 2 + 0.35, BS, { armL: 0.5, armR: 0.5, outL: 0.3, outR: 0.3, pitch: -0.1 });
  const vp = stand(SHOVE_V[0] + 0.25, SHOVE_V[1] - 0.25, -PI / 2 + 0.6, KS, { pitch: -0.2, armL: 0.5, armR: 0.5 });
  const fv = facePoint(vp, KS), fb = facePoint(bp, BS);
  return { set: "hall", hums: [brick(bp, "joy", { bar: GOLD, pops: [{ text: "+30", t0: W(8, "Plus") }] }), kid(51, vp, "sob", { bar: { v: 0.6, num: 60 } })], items: [{ k: "stream", a: [fv[0], fv[1] + 0.3, fv[2]], b: [fb[0], fb[1] + 0.6, fb[2]], u: ss(0, 0.5, u), c: "#ff4a4a", arc: 0.4, seed: 5 }] };
};
const SLEEPERS = [1, 2, 5, 6, 9, 11, 12, 14];
SHOT.E03 = ({ t }) => ({ set: "class", hums: DESKS.map((_, i) => (SLEEPERS.includes(i) ? kid(i, asleepAt(i), "sleep", { bar: { v: 0, num: 0 }, zzz: true, still: true, blink: true }) : kid(i, seatAt(i), i % 2 ? "gloom" : "nervous", { bar: { v: 0.3 + 0.2 * hash(i), num: Math.round(30 + 20 * hash(i)) } }))) });
SHOT.E04 = ({ t }) => {
  const kids = lockerKids(t, "nervous", (i) => ({ bar: { v: 0.35 + 0.3 * hash(i), num: Math.round(35 + 30 * hash(i)) } }));
  // everyone presses back against the lockers as he passes
  kids.forEach((h) => (h.pose = { ...h.pose, z: h.pose.z * 1.08, pitch: -0.1 }));
  return { set: "hall", hums: [brick(brickWalk(t, -7, -1, ST("E04"), SE_("E04")), "sly", { bar: { ...GOLD, s: 1.6 } }), ...kids] };
};
SHOT.E05 = ({ t }) => {
  const gold = t >= W(9, "gold.") - 0.25;
  return { set: "hall", hums: [brick(stand(-1.5, 0, PI / 2 + 0.2, BS, { armL: 0.3, armR: 0.3, outL: 0.25, outR: 0.25, headPitch: -0.1 }), "sly", { bar: gold ? { ...GOLD, s: 1.9 } : { v: 1, num: 250, mode: "norm", s: 1.6 } })], items: gold ? [{ k: "sparks", p: [-1.5, 3.0, 0], u: clamp((t - W(9, "gold.") + 0.25) * 1.5), n: 24, spread: 0.6 }] : [] };
};
const MAX_LOCKER: [number, number] = [4.5, 1.5];
SHOT.F01 = ({ t, u }) => ({ set: "hall", hums: [max(stand(MAX_LOCKER[0], MAX_LOCKER[1], PI + 0.5, KS, { armL: 0.2, armR: 0.3, pitch: -0.08, headPitch: -0.35 }), "nervous"), brick(walkAB([2.4, 0.2], [3.4, 0.75], t, ST("F01"), SE_("F01"), BS, { armL: 0.3, armR: 0.3, outL: 0.3, outR: 0.3 }), "angry", { bar: { ...GOLD, s: 1.6 } })] });
SHOT.F02 = ({ t, u }) => {
  const tHit = W(10, "Minus") - 0.05;
  const back = ss(tHit, tHit + 0.2, t);
  const hk = ss(tHit - 0.25, tHit, t);
  const minus = W(10, "Minus");
  return { set: "hall", hums: [max(stand(MAX_LOCKER[0] + 0.05 * back, MAX_LOCKER[1] + 0.25 * back, PI + 0.5, KS, { pitch: -0.3 * back, armL: 0.3 + 1.2 * back, armR: 0.3 + 1.2 * back, outL: 0.6 * back, outR: 0.6 * back }), emo(t, [[0, "nervous"], [tHit, "shock"]]), { bar: { v: t < minus ? 1 : 0.6, num: t < minus ? 100 : 60 }, pops: [{ text: "-40", t0: minus }] }), brick(stand(3.4, 0.75, PI / 2 - 0.6 + PI / 2, BS, { armL: lerp(0.3, 1.6, hk) - 0.7 * back, armR: lerp(0.3, 1.6, hk) - 0.7 * back, outL: -0.2, outR: -0.2, pitch: 0.2 * hk }), "angry", { bar: { ...GOLD, s: 1.6 } })], items: [{ k: "sparks", p: [MAX_LOCKER[0], 1.2, MAX_LOCKER[1] + 0.3], u: clamp((t - tHit) * 2.5), n: 14, spread: 0.3 }] };
};
const slumped = (): Pose => ({ ...sitAt(MAX_LOCKER[0], MAX_LOCKER[1] + 0.12, PI, KS, 0.0, { pitch: 0.25, armL: 0.6, armR: 0.6, outL: 0.2, outR: 0.2, headPitch: 0.35, legL: 1.2, legR: 1.2 }) });
SHOT.F03 = ({ t, u }) => {
  const k = ss(0, 0.5, u);
  const sp = slumped();
  const st = stand(MAX_LOCKER[0] + 0.05, MAX_LOCKER[1] + 0.25, PI + 0.5, KS, { pitch: -0.3, armL: 1.2, armR: 1.2, outL: 0.6, outR: 0.6 });
  const p: Pose = { ...st, y: lerp(st.y, sp.y, k), pitch: lerp(-0.3, 0.25, k), legL: lerp(0, 1.2, k), legR: lerp(0, 1.2, k), armL: lerp(1.2, 0.6, k), armR: lerp(1.2, 0.6, k), headPitch: lerp(0, 0.35, k), yaw: lerp(st.yaw, PI, k) };
  return { set: "hall", hums: [max(p, emo(t, [[0, "shock"], [ST("F03") + 0.5, "sob"]]), { bar: { v: lerp(0.6, 0.15, ss(0, 0.4, u)), num: Math.round(lerp(60, 15, ss(0, 0.4, u))), flash: Math.sin(t * 16) > 0 } }), brick(walkAB([3.4, 0.75], [-2, 0.2], t, ST("F03") + 0.3, SE_("F03") + 1.5, BS), "sly", { bar: { ...GOLD, s: 1.6 } })] };
};

// ================================================================== G: Zoe
const ZOE_P: [number, number] = [MAX_LOCKER[0] - 0.9, MAX_LOCKER[1] - 0.25];
const maxLow = (t: number, k: number, e: Emotion | Emo) => {
  const sp = slumped();
  const st = stand(MAX_LOCKER[0] + 0.1, MAX_LOCKER[1] - 0.1, -PI / 2 + 0.3, KS, { armL: 0.25, armR: 0.25 });
  return max({ ...st, y: lerp(sp.y, st.y, k), pitch: lerp(0.25, 0.04, k), legL: lerp(1.2, 0, k), legR: lerp(1.2, 0, k), armL: lerp(0.6, 0.6, k), armR: lerp(0.6, 1.0, k), yaw: lerp(PI, st.yaw, k), headPitch: lerp(0.35, -0.05, k) }, e, { bar: { v: 0.15, num: 15, flash: Math.sin(t * 16) > 0 } });
};
SHOT.G01 = ({ t, u }) => ({ set: "hall", hums: [zoe(lookAt(stand(ZOE_P[0], ZOE_P[1], PI / 2 - 0.2, KS, { armR: lerp(0.9, 1.3, u), outR: -0.1, armL: 0.3, pitch: 0.2 * (1 - u) }), KS, [MAX_LOCKER[0], 1.0, MAX_LOCKER[1]], 0.8), "brave", { talk: talkAt(t, ...span(11, "\"Every", "code,\"")) }), maxLow(t, ss(0.2, 0.9, u), "sad")] });
SHOT.G02 = ({ t }) => ({ set: "hall", hums: [zoe(lookAt(stand(ZOE_P[0], ZOE_P[1], PI / 2 - 0.4, KS, { armL: 0.3, armR: 0.45 }), KS, [MAX_LOCKER[0] + 0.1, 1.5, MAX_LOCKER[1] - 0.1], 0.8), emo(t, [[0, "brave"], [ST("G02") + 0.6, "sly"]]), { talk: talkAt(t, ST("G02") + 0.6, SE_("G02")) }), maxLow(t, 1, "curious")] });
SHOT.G03 = ({ t }) => ({ set: "hall", hums: [zoe(stand(ZOE_P[0], ZOE_P[1], PI / 2 - 0.6, KS, { armR: 1.5, outR: -0.2, armL: 0.3 }), "brave", { talk: talkAt(t, ...span(11, "\"We", "it.\"")) }), maxLow(t, 1, emo(t, [[0, "curious"], [ST("G03") + 0.5, "brave"]]))] });

// ================================================================== H: after school, the arcade
SHOT.H01 = ({ t, u }) => {
  const x = lerp(-10, -3, u);
  return { set: "city", hums: [max(gait(x, SW - 0.4, PI / 2, t, 0, 0, KS, {}, 1.2, 1), "brave", { bar: { v: 0.15, num: 15, flash: Math.sin(t * 16) > 0 } }), zoe(gait(x + 0.9, SW + 0.4, PI / 2, t, -0.3, 0, KS, {}, 1.25, 1), "brave"), ...walkers(CITY_LANES.filter((l) => l.z < 0), t, 0)] };
};
SHOT.H02 = ({ t }) => {
  return { set: "city", hums: [max(walkAB([ARC_X - 3, SW - 0.2], [ARC_X - 0.5, SW + 0.6], t, ST("H02"), SE_("H02"), KS), "curious", { bar: { v: 0.15, num: 15 } }), zoe(walkAB([ARC_X - 2.2, SW + 0.5], [ARC_X + 0.5, SW + 1.1], t, ST("H02") + 0.1, SE_("H02"), KS), "curious")] };
};
// inside the arcade: they come in at the front (z 1.2) and walk to the machine
const AM: [number, number] = [-0.42, -6.95];
const AZ: [number, number] = [0.45, -6.95];
SHOT.H03 = ({ t }) => ({ set: "arcade", env: { screen: "title" }, hums: [max(walkAB([-0.5, 1.0], [-0.5, -2.5], t, ST("H03"), SE_("H03") + 0.8, KS), "nervous", { bar: { v: 0.15, num: 15 } }), zoe(walkAB([0.5, 1.4], [0.5, -2.1], t, ST("H03") + 0.1, SE_("H03") + 0.9, KS), "curious")] });
SHOT.H04 = ({ t }) => ({ set: "arcade", env: { screen: "title" }, hums: [max(walkAB([-0.5, -3.0], [AM[0], AM[1]], t, ST("H04") - 0.3, SE_("H04") + 0.6, KS), "curious", { bar: { v: 0.15, num: 15 } }), zoe(walkAB([0.5, -2.6], [AZ[0], AZ[1]], t, ST("H04") - 0.2, SE_("H04") + 0.7, KS), "curious")] });
const atMachine = (t: number, eM: Emotion | Emo, eZ: Emotion | Emo, barM: Bar, barZ: Bar = { v: 1, num: 100 }, oM: Partial<Pose> = {}, oZ: Partial<Pose> = {}) => [
  max(stand(AM[0], AM[1], PI + 0.08, KS, { armL: 0.25, armR: 0.25, headPitch: -0.12, ...oM }), eM, { bar: barM }),
  zoe(stand(AZ[0], AZ[1], PI - 0.08, KS, { armL: 0.25, armR: 0.25, headPitch: -0.12, ...oZ }), eZ, { bar: barZ }),
];
SHOT.H05 = ({ t }) => ({ set: "arcade", env: { screen: t < W(13, "letters:") ? "title" : "mode" }, hums: atMachine(t, "shock", "shock", { v: 0.15, num: 15 }) });
SHOT.H06 = () => ({ set: "arcade", env: { screen: "mode" } });
/** facing each other for the high fives */
const faceOff = (t: number, t5: number, eM: Emotion | Emo, eZ: Emotion | Emo, barM: Bar, barZ: Bar, popsM: { text: string; t0: number }[] = []) => [
  max(stand(AM[0], AM[1] + 0.25, PI / 2, KS, { armR: fiveArm(t, t5), outR: -0.15, armL: 0.25 }), eM, { bar: barM, pops: popsM }),
  zoe(stand(AZ[0] + 0.15, AZ[1] + 0.25, -PI / 2, KS, { armL: fiveArm(t, t5), outL: -0.15, armR: 0.25 }), eZ, { bar: barZ }),
];
const FIVE1 = () => W(14, "high-fived") + 0.15;
const FIVE2 = () => W(15, "again.") + 0.05;
SHOT.J01 = ({ t }) => ({ set: "arcade", env: { screen: "mode" }, hums: faceOff(t, FIVE1(), emo(t, [[0, "curious"], [FIVE1(), "happy"]]), "joy", { v: t < W(14, "Plus") ? 0.15 : 0.25, num: t < W(14, "Plus") ? 15 : 25 }, { v: 1, num: 100 }, [{ text: "+10", t0: W(14, "Plus") }]), items: [{ k: "sparks", p: [0.05, 1.75, AM[1] + 0.25], u: clamp((t - FIVE1()) * 2), n: 16, spread: 0.3 }] });
SHOT.J02 = ({ t }) => ({ set: "arcade", env: { screen: t < W(14, "flashed.") ? "mode" : t < W(14, "flashed.") + 0.25 ? "flash" : "x2", combo: { text: "COMBO x2", t0: W(14, "\"Combo,") } }, hums: atMachine(t, "joy", "joy", { v: 0.25, num: 25 }) });
SHOT.J03 = ({ t }) => ({ set: "arcade", env: { screen: "x2" }, hums: faceOff(t, FIVE2(), "joy", "joy", { v: t < W(15, "Plus") ? 0.25 : 0.45, num: t < W(15, "Plus") ? 25 : 45 }, { v: 1, num: 100 }, [{ text: "+20", t0: W(15, "Plus") }]), items: [{ k: "sparks", p: [0.05, 1.75, AM[1] + 0.25], u: clamp((t - FIVE2()) * 2), n: 22, spread: 0.4 }] });
SHOT.J04 = ({ t, u }) => ({ set: "arcade", env: { screen: u < 0.15 ? "flash" : "x4", combo: { text: "COMBO x4", t0: W(15, "\"Combo,") } }, hums: atMachine(t, "joy", "joy", { v: lerp(0.45, 1, ss(0, 0.6, u)), num: Math.round(lerp(45, 100, ss(0, 0.6, u))), mode: u > 0.6 ? "rainbow" : "norm" }, { v: 1, num: 100, mode: u > 0.6 ? "rainbow" : "norm" }, { armL: 2.4, armR: 2.4, outL: 0.5, outR: 0.5 }, { armL: 2.4, armR: 2.4, outL: 0.5, outR: 0.5 }) });
SHOT.J05 = ({ t }) => {
  const p = stand(AM[0], AM[1], PI + 0.5, KS, { armR: 1.35, outR: -0.25, armL: 0.25, headPitch: 0.4 });
  const h = heldWorld(p, "R", KS);
  return { set: "arcade", env: { screen: "x4" }, hums: [max(p, emo(t, [[0, "shock"], [ST("J05") + 0.8, "sparkle"]]), { bar: { v: 1, num: 100, mode: "rainbow" } })], items: [{ k: "glow", p: h, s: 0.6, c: "#9af0a8", op: 0.8 }, { k: "sparks", p: h, u: 0.5 + 0.5 * Math.sin(t * 2), n: 10, spread: 0.15 }] };
};
SHOT.J06 = ({ t }) => ({ set: "arcade", env: { screen: "x4" }, hums: faceOff(t, ST("J06") - 2, "joy", "joy", { v: 1, num: 120, mode: "rainbow" }, { v: 1, num: 140, mode: "rainbow" }) });
SHOT.J07 = ({ t, u }) => {
  const hs = faceOff(t, ST("J07") + 0.4, "joy", "joy", { v: 1, num: 160, mode: "rainbow" }, { v: 1, num: 180, mode: "rainbow" });
  const hp = heldWorld(hs[0].pose, "R", KS);
  return { set: "arcade", env: { screen: "x4" }, hums: hs, items: [{ k: "glow", p: [0.05, hp[1] + 0.1, hp[2]], s: 0.4 + 1.4 * ss(0.2, 1, u), c: "#b0ffb8", op: 0.85 }, { k: "sparks", p: [0.05, hp[1] + 0.1, hp[2]], u: clamp(u * 1.2), n: 30, spread: 0.6 }] };
};

// ================================================================== K, L: the biggest combo in history
SHOT.K01 = ({ t }) => ({ set: "city", hums: [...arriving(t, 14, ST("K01") - 0.5), max(walkAB([74, -8.4], [75.2, -11.2], t, ST("K01"), SE_("K01") + 0.5, KS), "brave", { bar: { v: 1, num: 100, mode: "rainbow" } }), zoe(walkAB([75.4, -8.2], [76.4, -11.0], t, ST("K01") + 0.1, SE_("K01") + 0.6, KS), "brave", { bar: { v: 1, num: 100, mode: "rainbow" } })] });
const HM: [number, number] = [-3.5, -0.3];
const HZ: [number, number] = [-3.5, 0.6];
SHOT.K02 = ({ t }) => ({ set: "hall", hums: [max(stand(HM[0], HM[1], PI / 2 - 0.2, KS, { armL: 0.3, armR: 0.3 }), "brave", { bar: { v: 1, num: 100, mode: "rainbow" } }), zoe(stand(HZ[0], HZ[1], PI / 2 + 0.2, KS, { armL: 0.3, armR: 0.3 }), "brave", { bar: { v: 1, num: 100, mode: "rainbow" } }), ...lockerKids(t, "gloom", (i) => ({ bar: { v: 0.3 + 0.25 * hash(i), num: Math.round(30 + 25 * hash(i)) } }))] });
/** a give between two people at t5: popups on the receiver */
const give = (t: number, t5: number, ka: number, kb: number, a: [number, number], b: [number, number], kind: "five" | "hug" | "thanks", eb: Emotion = "joy") => {
  const yawA = yawOf(b[0] - a[0], b[1] - a[1]), yawB = yawOf(a[0] - b[0], a[1] - b[1]);
  const hugK = kind === "hug" ? ss(t5 - 0.4, t5, t) : 0;
  const pa = stand(a[0], a[1], yawA, KS, kind === "five" ? { armR: fiveArm(t, t5), outR: -0.15 } : kind === "hug" ? { armL: 1.2 * hugK, armR: 1.2 * hugK, outL: -0.5 * hugK, outR: -0.5 * hugK } : { armR: 0.8, outR: -0.1 });
  const pb = stand(b[0], b[1], yawB, KS, kind === "five" ? { armL: fiveArm(t, t5), outL: -0.15 } : kind === "hug" ? { armL: 1.2 * hugK, armR: 1.2 * hugK, outL: -0.5 * hugK, outR: -0.5 * hugK } : { armL: 0.8, outL: -0.1 });
  return [pa, pb];
};
SHOT.K03 = ({ t }) => {
  const t5 = W(18, "High") + 0.15;
  const [pa, pb] = give(t, t5, 0, 60, HM, [HM[0] + 1.0, HM[1] - 0.6], "five");
  return { set: "hall", env: { combo: { text: "COMBO x2", t0: W(18, "Times") } }, hums: [max(pa, "joy", { bar: { v: 1, num: 100, mode: "rainbow" } }), kid(60, pb, emo(t, [[0, "gloom"], [t5, "joy"]]), { bar: { v: t < t5 ? 0.3 : 0.9, num: t < t5 ? 30 : 90 }, pops: [{ text: "+60", t0: t5 + 0.05 }] }), ...lockerKids(t, "curious", () => ({ bar: { v: 0.4, num: 40 } }), [3, 4])] };
};
SHOT.K04 = ({ t }) => {
  const t5 = W(18, "hug.") + 0.05;
  const [pa, pb] = give(t, t5, 0, 61, HZ, [HZ[0] + 0.6, HZ[1] + 0.35], "hug");
  return { set: "hall", env: { combo: { text: "COMBO x4", t0: W(18, "Times", 2) } }, hums: [zoe(pa, "love", { bar: { v: 1, num: 100, mode: "rainbow" } }), kid(61, pb, emo(t, [[0, "sad"], [t5, "joy"]]), { bar: { v: t < t5 ? 0.2 : 1, num: t < t5 ? 20 : 120, mode: t < t5 ? "norm" : "rainbow" }, pops: [{ text: "x4", t0: W(18, "Times", 2) }] }), ...lockerKids(t, "happy", () => ({ bar: { v: 0.5, num: 50 } }), [2, 3, 4])] };
};
SHOT.K05 = ({ t }) => {
  const t5 = W(18, "thank") + 0.1;
  const a: [number, number] = [0.8, -0.8], b: [number, number] = [1.7, -0.2];
  const [pa, pb] = give(t, t5, 62, 63, a, b, "thanks");
  return { set: "hall", env: { combo: { text: "COMBO x8", t0: W(18, "Times", 3) } }, hums: [kid(62, pa, "happy", { talk: talkAt(t, W(18, "thank"), W(18, "you.", 1, true)), bar: { v: 1, num: 100, mode: "rainbow" } }), kid(63, pb, emo(t, [[0, "curious"], [t5 + 0.2, "joy"]]), { bar: { v: t < t5 + 0.2 ? 0.5 : 1, num: t < t5 + 0.2 ? 50 : 160, mode: t < t5 + 0.2 ? "norm" : "rainbow" }, pops: [{ text: "x8", t0: W(18, "Times", 3) }] }), ...lockerKids(t, "happy", () => ({ bar: { v: 0.8, num: 80 } }), [3, 4])] };
};
/** the whole hallway passing it on: pairs giving fives along the corridor, numbers popping everywhere */
const PAIRS: [[number, number], [number, number]][] = [[[-9, -0.9], [-8.2, -0.2]], [[-6, 0.8], [-5.1, 0.2]], [[-3, -1.0], [-2.2, -0.4]], [[0, 0.9], [0.9, 0.3]], [[3, -0.8], [3.8, -0.1]], [[6, 0.8], [6.9, 0.1]], [[9, -0.9], [9.8, -0.2]]];
const party = (t: number, t0: number, mode: (i: number) => Bar, pops = true): Hum[] =>
  PAIRS.flatMap(([a, b], i) => {
    const t5 = t0 + hash(i * 3.3) * 1.2;
    const [pa, pb] = give(t, t5, 70 + 2 * i, 71 + 2 * i, a, b, i % 3 === 1 ? "hug" : "five");
    return [kid(70 + 2 * i, pa, "joy", { bar: mode(2 * i) }), kid(71 + 2 * i, pb, "joy", { bar: mode(2 * i + 1), pops: pops ? [{ text: ["x16", "x32", "+50", "x64", "+80", "x128", "+100"][i], t0: t5 + 0.05 }] : [] })];
  });
SHOT.K06 = ({ t }) => ({ set: "hall", env: { combo: { text: "COMBO x128", t0: ST("K06") + 0.8 } }, hums: party(t, ST("K06") - 0.2, (i) => ({ v: 1, num: 100 + 20 * (i % 5), mode: i % 2 ? "rainbow" : "norm" })) });
SHOT.L01 = ({ t, u }) => {
  const k = ss(0.15, 0.6, u);
  return { set: "class", hums: DESKS.map((_, i) => (SLEEPERS.includes(i) ? kid(i, { ...seatAt(i), pitch: lerp(0.95, -0.1, k), armL: lerp(1.5, 2.4, k), armR: lerp(1.5, 2.4, k), outL: lerp(-0.35, 0.5, k), outR: lerp(-0.35, 0.5, k) }, u < 0.3 ? "sleep" : "joy", { bar: { v: k, num: Math.round(100 * k) }, zzz: u < 0.3, pops: [{ text: "+100", t0: ST("L01") + 0.45 + 0.04 * i }] }) : kid(i, seatAt(i, { armL: 2.2, armR: 2.2, outL: 0.4, outR: 0.4 }), "joy", { bar: { v: 1, num: 100 } }))) };
};
SHOT.L02 = ({ t }) => ({ set: "hall", hums: party(t, ST("L02") - 3, () => ({ v: 1, num: 100, mode: "norm" }), false) });
SHOT.L03 = ({ t }) => ({ set: "hall", hums: party(t, ST("L03") - 3, () => ({ v: 1, num: 200, mode: "gold" }), false) });
SHOT.L04 = ({ t }) => ({ set: "hall", hums: party(t, ST("L04") - 3, () => ({ v: 1, num: 300, mode: "rainbow" }), false).map((h) => ({ ...h, pose: { ...h.pose, armL: 2.5, armR: 2.5, outL: 0.5, outR: 0.5, y: h.pose.y + 0.08 * Math.abs(Math.sin(t * 8 + hash(h.seed) * 6)) } })) });

// ================================================================== M, N: Brick walks in; the truth; the high five
const RAINBOW = (i: number): Bar => ({ v: 1, num: 300, mode: "rainbow" });
const crowdSides = (t: number, e: Emotion | Emo = "nervous"): Hum[] =>
  [[-6, -1.5], [-6.5, 1.4], [-3.5, -1.6], [-3.2, 1.6], [-0.5, -1.6], [0, 1.5], [2.5, -1.6], [3, 1.6]].map(([x, z], i) => kid(80 + i, lookAt(stand(x, z, z > 0 ? PI + 0.4 : -0.4, KS, { armL: 0.2, armR: 0.2 }), KS, [-9, 1.6, 0], 0.7), e, { bar: RAINBOW(i) }));
const BRICK_IN: [number, number] = [-12, 0];
SHOT.M01 = ({ t }) => ({ set: "hall", hums: [brick(brickWalk(t, -20.5, -14.5, ST("M01"), SE_("M01") + 0.5), "angry", { bar: { ...GOLD, s: 1.7 } }), ...crowdSides(t, emo(t, [[0, "joy"], [ST("M01") + 0.3, "shock"]]))] });
SHOT.M02 = ({ t }) => ({ set: "hall", hums: [brick(stand(-14, 0, PI / 2, BS, { armL: 1.3 + 0.08 * Math.sin(t * 14), armR: 1.3 + 0.08 * Math.sin(t * 14 + 1), outL: -0.55, outR: -0.55 }), "angry", { bar: { ...GOLD, s: 1.7 } }), ...crowdSides(t)] });
const MAX_FACE: [number, number] = [-12.2, 0.1];
const brickStop = (t: number, e: Emotion | Emo, o: Partial<Pose> = {}, bar: Bar = { ...GOLD, s: 1.7 }) => brick(stand(-13.4, 0, PI / 2, BS, { armL: 0.3, armR: 0.3, outL: 0.3, outR: 0.3, ...o }), e, { bar });
SHOT.M03 = ({ t }) => ({ set: "hall", hums: [brickStop(t, "angry"), max(walkAB([-10.0, 0.4], MAX_FACE, t, ST("M03"), SE_("M03") - 0.2, KS), "brave", { bar: RAINBOW(0) }), ...crowdSides(t)] });
SHOT.M04 = ({ t }) => ({ set: "hall", hums: [brickStop(t, "angry"), max(stand(MAX_FACE[0], MAX_FACE[1], -PI / 2, KS, { armL: 0.3, armR: 0.3 }), "brave", { bar: RAINBOW(0) })] });
SHOT.M04b = ({ t }) => ({ set: "hall", hums: [brickStop(t, "angry"), max(stand(MAX_FACE[0], MAX_FACE[1], -PI / 2, KS), "brave", { bar: RAINBOW(0) })] });
const REVEAL: Bar = { v: 0.04, num: 4, mode: "reveal", s: 1.7 };
SHOT.M05 = ({ t, u }) => ({ set: "hall", hums: [brickStop(t, "angry", {}, u < 0.3 ? { ...GOLD, s: 1.7, op: 1 - u * 2 } : REVEAL)], items: u < 0.45 ? [{ k: "sparks", p: [-13.4, 3.0, 0], u: clamp(u * 2), n: 20, spread: 0.5 }] : [] });
SHOT.M06 = ({ t }) => ({ set: "hall", hums: [brickStop(t, emo(t, [[0, "angry"], [ST("M06") + 0.6, "sad"]]), { headPitch: 0.15 }, REVEAL)] });
SHOT.N01 = ({ t, u }) => ({ set: "hall", hums: [brickStop(t, "sad", { headPitch: 0.35, armL: 0.15, armR: 0.15, outL: 0.1, outR: 0.1 }, REVEAL), ...crowdSides(t, "curious")] });
SHOT.N02 = ({ t }) => ({ set: "hall", hums: [brickStop(t, "sad", { armL: 0.35 + 0.05 * Math.sin(t * 20), armR: 0.35 + 0.05 * Math.sin(t * 21), outL: 0.15, outR: 0.15, headPitch: 0.2 }, REVEAL)] });
const N5T = () => W(24, "high-fived") + 0.1;
SHOT.N03 = ({ t, u }) => ({ set: "hall", hums: [brickStop(t, "sad", { headPitch: 0.1 }, REVEAL), max(stand(MAX_FACE[0], MAX_FACE[1], -PI / 2, KS, { armR: lerp(0.3, 1.45, ss(0, 0.4, u)), outR: -0.1 }), emo(t, [[0, "brave"], [W(23, "\"Combo?\"") - 0.3, "smile"]]), { bar: RAINBOW(0), talk: talkAt(t, W(23, "\"Combo?\"") - 0.03, W(23, "\"Combo?\"", 1, true)) }), ...crowdSides(t, "curious")] });
SHOT.N05 = ({ t, u }) => ({ set: "hall", hums: [brickStop(t, emo(t, [[0, "sad"], [ST("N05") + 1.0, "curious"]]), { headPitch: 0.1, armR: lerp(0.35, 0.9, ss(0.6, 1, u)) }, REVEAL), max(stand(MAX_FACE[0], MAX_FACE[1], -PI / 2, KS, { armR: 1.45, outR: -0.1 }), "smile", { bar: RAINBOW(0) }), ...crowdSides(t, "nervous")] });
SHOT.N06 = ({ t }) => {
  const t5 = N5T();
  return { set: "hall", hums: [brick(stand(-13.4, 0, PI / 2, BS, { armR: fiveArm(t, t5), outR: -0.1, armL: 0.3 }), emo(t, [[0, "curious"], [t5, "shock"], [t5 + 0.4, "joy"]]), { bar: t < t5 ? REVEAL : { v: 1, num: 999, mode: "rainbow", s: 1.7 } }), max(stand(MAX_FACE[0], MAX_FACE[1], -PI / 2, KS, { armR: Math.max(1.45, fiveArm(t, t5)), outR: -0.1 }), "joy", { bar: RAINBOW(0) }), ...crowdSides(t, emo(t, [[0, "nervous"], [t5, "joy"]]))], items: [{ k: "sparks", p: [-12.45, 2.3, 0.05], u: clamp((t - t5) * 1.5), n: 40, spread: 0.6 }] };
};

// ================================================================== P, Q, R: x1000; the light; the end
SHOT.P01 = ({ t, u }) => ({ set: "hall", env: { combo: { text: "COMBO x1000", t0: W(25, "\"Combo,") }, burst: ss(0.3, 1, u) }, hums: [brick(stand(-13.4, 0, PI / 2, BS, { armL: 2.5, armR: 2.5, outL: 0.5, outR: 0.5 }), "joy", { bar: { v: 1, num: 999, mode: "rainbow", s: 1.9 } }), max(stand(MAX_FACE[0], MAX_FACE[1], -PI / 2, KS, { armL: 2.5, armR: 2.5, outL: 0.5, outR: 0.5 }), "joy", { bar: RAINBOW(0) }), ...crowdSides(t, "joy").map((h) => ({ ...h, pose: { ...h.pose, armL: 2.4, armR: 2.4, outL: 0.5, outR: 0.5 } }))], items: [{ k: "burst", p: [-12.4, 1.8, 0], u }] });
SHOT.P02 = ({ t, u }) => ({ set: "city", env: { burst: 1 - 0.5 * u }, items: [{ k: "burst", p: [75, 6, -14], u: 0.3 + 0.7 * u }], hums: [] });
const STEPS_Y = -12.6;
SHOT.Q01 = ({ t }) => ({
  set: "city",
  hums: [
    brick(stand(75, STEPS_Y - 0.2, 0.15, BS, { armL: 0.3, armR: 2.5 + 0.2 * Math.sin(t * 6), outR: 0.4 }), "joy", { bar: { v: 1, num: 999, mode: "rainbow", s: 1.9 } }),
    max(stand(73.7, STEPS_Y + 0.4, 0.4, KS, { armL: 0.25, armR: 0.25 }), "joy", { bar: RAINBOW(0) }),
    zoe(stand(76.4, STEPS_Y + 0.4, -0.3, KS, { armL: 0.25, armR: 0.25 }), "joy", { bar: RAINBOW(0) }),
    ...[0, 1, 2, 3, 4, 5].map((i) => kid(90 + i, lookAt(stand(71 + i * 1.6, -10.4 + (i % 2) * 0.6, PI + (hash(i) - 0.5) * 0.6, KS, { armL: 0.2, armR: 0.2 }), KS, [75, 2, STEPS_Y], 0.7), "joy", { bar: RAINBOW(i) })),
  ],
});
SHOT.Q02 = ({ t }) => ({ set: "city", hums: [brick(stand(75, STEPS_Y - 0.2, 0.3, BS, { armL: 0.6, armR: 0.6, outL: 0.3, outR: 0.3 }), "joy", { bar: { v: 1, num: 999, mode: "rainbow", s: 1.9 }, talk: (Math.floor(t * 10) % 2) + 1 }), max(stand(73.9, STEPS_Y + 0.2, 0.7, KS, { armR: 0.9, outR: -0.2 }), "joy", { bar: RAINBOW(0) }), zoe(stand(76.2, STEPS_Y + 0.2, -0.5, KS, { armL: 0.9, outL: -0.2 }), "joy", { bar: RAINBOW(0) })] });
SHOT.R01 = ({ t, u }) => {
  const x = lerp(ARC_X - 6, ARC_X - 1.5, u);
  return { set: "city", hums: [max(gait(x, SW + 0.3, PI / 2, t, 0, 0, KS, {}, 0.95), "happy", { bar: RAINBOW(0), talk: talkAt(t, W(27, "And"), W(27, "me?", 1, true)) }), zoe(gait(x + 0.1, SW - 0.55, PI / 2, t, -0.4, 0, KS, {}, 0.95), "happy", { bar: RAINBOW(0) })] };
};
SHOT.R02 = ({ t, u }) => {
  const t5 = ST("R02") + 0.9;
  const x = ARC_X + 2.2 + 0.8 * ss(0.6, 1, u);
  const walk = u > 0.6;
  const pm = walk ? gait(x - 0.45, SW - 0.3, PI / 2, t, 0, 0, KS, {}, 0.95) : stand(x - 0.45, SW, PI / 2 + 0.3, KS, { armR: fiveArm(t, t5), outR: -0.15 });
  const pz = walk ? gait(x + 0.1, SW + 0.35, PI / 2, t, -0.4, 0, KS, {}, 0.95) : stand(x + 0.45, SW, -PI / 2 - 0.3, KS, { armL: fiveArm(t, t5), outL: -0.15 });
  return { set: "city", hums: [max(pm, "joy", { bar: RAINBOW(0), pops: [{ text: "x2", t0: t5 + 0.05 }] }), zoe(pz, "joy", { bar: RAINBOW(0) })], items: [{ k: "sparks", p: [x, 1.45, SW], u: clamp((t - t5) * 2), n: 16, spread: 0.3 }] };
};

// ================================================================== stageAt
const KID_LOOKS = new Set<Look>([MAX, MAX_HOME, ZOE, BRICK, ...KIDS]);
export const stageAt = (t: number, id: string): Stage => {
  const row = shot(id);
  const f = SHOT[id];
  if (!f) throw new Error(`no staging for ${id}`);
  const d = row.end - row.t;
  const b = f({ t, u: clamp((t - row.t) / d), d, id });
  const e: Env = { ...ENV0, ...(b.env ?? {}) };
  const gy = (x: number, z: number) => (b.set === "city" ? groundCity(x, z) : 0);
  const hums = (b.hums ?? []).map((h0) => {
    const h = h0.abs ? h0 : { ...h0, pose: { ...h0.pose, y: h0.pose.y + gy(h0.pose.x, h0.pose.z) } };
    if (h.still) return { ...h, blink: h.blink ?? false };
    const live = alive({ key: h.key, look: h.look, pose: h.pose, emotion: h.emotion, s: h.s, blinkSeed: h.seed }, t);
    return { ...h, pose: live.pose, blink: h.blink ?? (h.emotion !== "sleep" && !h.face2 && blinkAt(t, h.seed)) };
  });
  const items: Item[] = [...(b.items ?? [])];
  for (const h of hums) {
    const lying = Math.abs(h.pose.pitch) > 1.2;
    const g0 = gy(h.pose.x, h.pose.z);
    if (!lying && h.pose.y < (L + 0.1) * h.s + g0 + 0.5) items.push({ k: "blob", p: [h.pose.x, g0 + 0.005, h.pose.z], sx: 0.95 * h.s * (h.key === "brick" ? 1.3 : 1), sz: 0.7 * h.s, op: 0.5 });
    if (h.sweat) items.push({ k: "drips", p: facePoint(h.pose, h.s), t });
    const f = facePoint({ ...h.pose, bob: 0 }, h.s);
    const top: V3 = [f[0], f[1] + 0.42 * h.s + (lying ? -0.3 : 0), f[2]];
    const bar = h.bar === undefined ? (KID_LOOKS.has(h.look) ? { v: 1, num: 100 } : false) : h.bar;
    if (bar) items.push({ k: "bar", p: [top[0], top[1] + 0.06 + 0.07 * (bar.s ?? 1), top[2]], bar });
    for (const pp of h.pops ?? []) {
      const u = (t - pp.t0) / 1.0;
      if (u > 0 && u < 1) items.push({ k: "pop", p: [top[0], top[1] + 0.35, top[2]], text: pp.text, u });
    }
    if (h.zzz) items.push({ k: "zzz", p: [top[0] + 0.15, top[1] - 0.1, top[2]], seed: h.seed });
  }
  return { set: b.set, env: e, hums, items, id };
};
export const humOf = (st: Stage, key: string) => st.hums.find((a) => a.key === key);
export const SHOT_IDS = () => Object.keys(SHOT);
export { facePoint, heldWorld, hash, ST, A03_P, KIT_MAX, LEGO, MAX_STEPS, VICT, SHOVE_V, MAX_LOCKER, ZOE_P, AM, AZ, HM, HZ, MAX_FACE, BIKE_Z, SW, STEPS_Y, BRICK_IN };
