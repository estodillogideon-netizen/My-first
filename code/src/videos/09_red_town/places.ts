// 09 RED TOWN — where things are, and HIS poses per shot (shared by set.tsx and takes.ts so cameras frame the real pose).
// World: Ambervale round C = (0, 0, 72). Edge Road passes z ~ 0 in front of Kai's house (front wall z = 12, door x = 0); the forest
// starts right across the road (edge ~ z -14 at x = 0). The siren tower is in the plaza (3, 0, 70), the town hall clock faces it from z ~ 80.
import type {RedCoatP} from '../../engine/chars/redcoat';
import {CLEAR, OUT_GAP} from '../../engine/kits/redtown/town';
import {SHOT_REAL as R, WORDS} from './timeline';

export type V3 = [number, number, number];
export const PI = Math.PI;
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const yawTo = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** word start times (s) of the words matching re */
export const wordsAt = (re: RegExp, t0 = 0, t1 = 1e9) => WORDS.filter((w) => re.test(w[0]) && w[1] >= t0 && w[1] <= t1).map((w) => w[1]);
/** lip sync on the narrator's words between a and b */
export const talkAt = (t: number, a: number, b: number) => { if (t < a || t > b) return 0; const w = WORDS.find((q) => t >= q[1] && t <= q[2] + 0.02); return w ? 0.25 + 0.5 * Math.abs(Math.sin((t - w[1]) * 17)) : 0; };

// ---------------------------------------------------------------- the hook
/** h_him: standing still between the trees (a clearing 40 m in), facing the road; the head tilts slowly to one side */
export const HIM_SPOT: V3 = [CLEAR[0][0], 0, CLEAR[0][1]];
export const himHook = (t: number): RedCoatP => { const u = t - R.h_him;
  return {p: HIM_SPOT, ry: 0.35, t, hunch: 0.6, head: [-0.1, 0.05, 0.05 + 0.32 * sm((u - 0.5) / 1.2)], breath: 1, eyes: 1, armL: {curl: 0.5}, armR: {curl: 0.7}}; };
/** h_out: he steps out of the gap in the tree line onto the verge of Edge Road, the head turning toward the houses */
export const OUT_V = 1.1;
export const outWalk = (t: number) => Math.max(0, t - R.h_out + 0.6) * OUT_V;
export const himOut = (t: number): RedCoatP => { const w = outWalk(t), turn = sm((t - R.h_out - 0.5) / 0.7);
  return {p: [OUT_GAP[0] + 0.15 * w, 0, OUT_GAP[1] - 2.2 + w], ry: 0.12, t, walk: w, stride: 1, hunch: 0.65, lean: 0.05, head: [0.55 * turn, 0.05, 0.12 * turn], breath: 0.6, eyes: 1, armL: {curl: 0.45}, armR: {curl: 0.6}}; };
/** the kids' walk (h_shoes): along the sidewalk in front of the houses west of Kai's, walking +x */
export const SHOES_Z = 5.25, SHOES_X0 = -9.0, SHOES_V = 0.7;
export const shoesX = (t: number) => SHOES_X0 + (t - R.h_shoes + 0.4) * SHOES_V;
/** the crate of yellow apples on Kai's porch (h_apples) */
export const CRATE: V3 = [0.0, 0.5, 10.35];

// ---------------------------------------------------------------- the monster (12.4 - 24.6): under the lamp, the mark on the Hales' wall (Kai's west neighbours)
import {lots, lotFront, at as polar} from '../../engine/kits/redtown/town';
export const MARK_LOT = lots().find((L) => L.idx === 3)!;
export const MARK_U = -1.75, MARK_Y = 1.95;   // on the front wall: left of the door, at his hand height
export const MARK_P = lotFront(MARK_LOT, MARK_U, MARK_Y, 0.03);
export const MARK_RY = MARK_LOT.ry + PI;      // the decal faces out of the wall
/** under the street lamp in front of their house, facing the road (his back to the houses) */
export const LAMP_TH = -1.84, UNDER: V3 = polar(LAMP_TH, 66.6);
export const himLamp = (t: number, n: string): RedCoatP => { const u = t - R.m_coat;
  return {p: UNDER, ry: Math.atan2(Math.cos(LAMP_TH), Math.sin(LAMP_TH)), t, hunch: 0.62, breath: 1, eyes: 1,
    head: [0.08 * Math.sin(u * 0.7), n === 'm_coat' ? 0.15 : 0.05, n === 'm_smile' ? 0.28 * sm((t - R.m_smile) / 1.2) : 0.12], armL: {curl: 0.6}, armR: {curl: 0.7 + 0.2 * Math.sin(u * 3)}}; };
/** m_choose: he walks up the lawn to their front wall (arrives at m_mark) */
const ST0 = lotFront(MARK_LOT, MARK_U + 0.25, 0, 1.2), STAND: V3 = [ST0[0], 0, ST0[2]];
const inward: V3 = [Math.sin(MARK_LOT.ry), 0, Math.cos(MARK_LOT.ry)];   // toward the wall (local +z of the house)
export const CHOOSE_D = 2.0;
export const himChoose = (t: number): RedCoatP => { const k = sm((t - R.m_choose) / (R.m_mark - R.m_choose + 0.15)), d = CHOOSE_D * (1 - k);
  return {p: [STAND[0] - inward[0] * d, 0, STAND[2] - inward[2] * d], ry: MARK_LOT.ry, t, walk: CHOOSE_D * k, stride: 1 - sm((k - 0.85) / 0.15), hunch: 0.65, breath: 0.8, eyes: 1,
    head: [-0.15, 0.1, 0.1], armL: {curl: 0.5}, armR: {curl: 0.6}}; };
/** m_mark / m_print: the long right hand goes flat on the wall, presses, then peels away (palm toward the wall) */
export const PRESS0 = R.m_mark + 0.3, LIFT = R.m_print + 0.35;
export const himMark = (t: number): RedCoatP => { const reach = sm((t - R.m_mark + 0.05) / 0.4) * (1 - sm((t - LIFT) / 0.45)), press = sm((t - PRESS0) / 0.25) * (1 - sm((t - LIFT) / 0.15));
  const wallP = lotFront(MARK_LOT, MARK_U, MARK_Y - 0.05, 0.1 - 0.05 * press + 0.25 * sm((t - LIFT) / 0.45));
  return {p: STAND, ry: MARK_LOT.ry, t, hunch: 0.75, lean: 0.05 + 0.06 * press, breath: 0.8, eyes: 1, head: [0.25, 0.25, 0.2 + 0.1 * press],
    armR: {p: wallP, k: reach, curl: 0.1 + 0.15 * (1 - press), wrist: -1.2 * reach, pole: [-0.8, -0.4, -0.3]}, armL: {curl: 0.6}}; };
/** the print shows from PRESS0 + 0.1 */
export const printOp = (t: number) => sm((t - PRESS0 - 0.1) / 0.2);
/** the 14 marked houses (m_fourteen): Edge Road lots near Kai's, both ways (+ the Hales') */
export const MARKED = lots().filter((L) => L.ring === 'edge').sort((a, b) => Math.abs(a.th + PI / 2) - Math.abs(b.th + PI / 2)).slice(0, 15).filter((L) => L.idx !== 4).slice(0, 14);
export const markOf = (L: ReturnType<typeof lots>[number]): V3 => lotFront(L, MARK_U, MARK_Y, 0.03);

// ---------------------------------------------------------------- Kai and Mom (24.6 - 33.0): his bedroom upstairs, every night
// Kai sits on the edge of his bed (faces +x), Mom on a low stool in front of his left knee, winding the gauze. The bedroom door (x -0.4) is locked.
import type {RobloxP} from '../../engine/chars/roblox';
import {robloxPoint, sitHeight} from '../../engine/chars/roblox';
import {KAI, MOM} from './cast';
export const BED_SEAT = 3.5 + 0.55, STOOL_H = 0.33;
export const KAI_BED: V3 = [-4.5, BED_SEAT - sitHeight(KAI), 15.55];
export const STOOL: V3 = [-3.75, 3.5, 16.1];
const kaiBed0: RobloxP = {who: KAI, p: KAI_BED, ry: PI / 2, sit: 1, sitFix: true};
export const KNEE_L = robloxPoint(kaiBed0, 'kneeL'), KNEE_R = robloxPoint(kaiBed0, 'kneeR');
/** the middle of the gauze on his RIGHT shin (just under the knee): Mom sits on that side, so both faces turn to the window-side cameras */
export const GAUZE: V3 = [KNEE_R[0] + 0.02, KNEE_R[1] - 0.09, KNEE_R[2]];
export const MOM_RY = yawTo(STOOL, GAUZE);
/** Mom's quote (she says it, the narrator's words): "Never go into the woods. And never, ever get hurt." */
export const QUOTE0 = R.k_woods - 0.5, QUOTE1 = R.k_bandage;
export const kaiBed = (t: number, n: string): RobloxP => ({...kaiBed0, t, blink: true, idle: 0.6, expr: n === 'k_hurt' ? 'worried' : n === 'k_promise' ? 'neutral' : 'sad',
  look: n === 'k_lock' ? -0.9 : 0.25, nod: n === 'k_bandage' ? 0.35 : 0.12});
export const momStool = (t: number, n: string): RobloxP => { const wind = n === 'k_bandage' ? t - R.k_bandage : 0, a = wind * 4.2;
  const hands = n === 'k_bandage' ? {l: [GAUZE[0] + 0.07 * Math.cos(a), GAUZE[1] + 0.04 * Math.sin(a), GAUZE[2] - 0.07] as V3, r: [GAUZE[0] + 0.07 * Math.cos(a + 2.4), GAUZE[1] + 0.03 * Math.sin(a + 2.4), GAUZE[2] + 0.08] as V3, k: 1, space: 'world' as const}
    : {l: [KNEE_L[0] + 0.05, KNEE_L[1] + 0.05, KNEE_L[2]] as V3, r: [KNEE_R[0] + 0.05, KNEE_R[1] + 0.05, KNEE_R[2] + 0.02] as V3, k: 1, space: 'world' as const};
  return {who: MOM, p: STOOL, ry: MOM_RY, sit: 1, sitFix: true, t, blink: true, idle: 0.6, lean: n === 'k_bandage' ? 0.45 : 0.25, nod: n === 'k_bandage' ? 0.4 : -0.1,
    expr: n === 'k_bandage' ? 'neutral' : 'angry', talk: talkAt(t, QUOTE0, QUOTE1), hands}; };
export const MOM_HEAD = robloxPoint(momStool(R.k_woods + 0.5, 'k_woods'), 'head');
export const KAI_HEAD = robloxPoint(kaiBed(R.k_promise, 'k_promise'), 'head');
/** k_lock: the bedroom door (doorway at x = -0.4, z 15.6 .. 16.6); the thumb-turn on the inside, Mom's hand turns it */
export const LOCK: V3 = [-0.5, 3.5 + 1.15, 16.45];
export const lockTurn = (t: number) => sm((t - R.k_lock - 0.15) / 0.3);
export const momLock = (t: number): RobloxP => { const k = sm((t - R.k_lock + 0.3) / 0.35);
  return {who: MOM, p: [-0.9, 3.5, 16.85], ry: PI / 2 + 0.25, t, idle: 0.4, expr: 'neutral', look: 0.5,
    hands: {l: {at: [LOCK[0] - 0.06, LOCK[1], LOCK[2] + 0.02], palm: [1, 0, 0], fingers: [0, 1, 0]}, kl: k, space: 'world'}}; };

// ---------------------------------------------------------------- the woods (33.0 - 60.4): Biscuit runs in at sunset, Kai follows the deer path, trips at T,
// HIM in the clearing 13 m on, the handprints on every trunk round T. Distances along the path = s (m) from its mouth at Edge Road.
import * as THREE from 'three';
import {WOODS_PATH, pines} from '../../engine/kits/redtown/town';
import {KAI_RIP} from './cast';
const SEGS = WOODS_PATH.slice(1).map((b, i) => { const a = WOODS_PATH[i]; return {a, b, L: Math.hypot(b[0] - a[0], b[1] - a[1])}; });
/** a point on the deer path at s metres in: [x, z, heading ry] (s < 0 = back toward the road along the first segment) */
export const pathAt = (s: number): [number, number, number] => { let k = 0; while (k < SEGS.length - 1 && s > SEGS[k].L) { s -= SEGS[k].L; k++; }
  const {a, b, L} = SEGS[k], u = s / L; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[0] - a[0], b[1] - a[1])]; };
/** the run in from the sidewalk: sidewalk -> across the road -> the path mouth, then the path (d = metres from the sidewalk) */
const RUN0: [number, number][] = [[-0.6, 4.9], [-2.0, -1.5], [WOODS_PATH[0][0], WOODS_PATH[0][1]]], RUN_L = [Math.hypot(-1.4, -6.4), Math.hypot(WOODS_PATH[0][0] + 2.0, WOODS_PATH[0][1] + 1.5)];
export const runAt = (d: number): V3 & {ry?: number} => { if (d < RUN_L[0]) { const u = d / RUN_L[0]; return [RUN0[0][0] + (RUN0[1][0] - RUN0[0][0]) * u, d < 0.6 ? 0.1 : 0.03, RUN0[0][1] + (RUN0[1][1] - RUN0[0][1]) * u]; }
  d -= RUN_L[0]; if (d < RUN_L[1]) { const u = d / RUN_L[1]; return [RUN0[1][0] + (RUN0[2][0] - RUN0[1][0]) * u, 0.03, RUN0[1][1] + (RUN0[2][1] - RUN0[1][1]) * u]; }
  const [x, z] = pathAt(d - RUN_L[1]); return [x, 0.03, z]; };
const runRy = (d: number) => { const a = runAt(d), b = runAt(d + 0.3); return Math.atan2(b[0] - a[0], b[2] - a[2]); };
/** d_sunset: Kai and Biscuit on the sidewalk in front of the house, the forest across the road */
export const KAI_SW: V3 = [-0.9, 0.1, 5.4], DOG_SW: V3 = [-0.1, 0.1, 5.1];
export const kaiSunset = (t: number): RobloxP => ({who: KAI, p: KAI_SW, ry: PI - 0.15, t, blink: true, expr: 'smile', look: 0.25 * Math.sin((t - R.d_sunset) * 0.9)});
export const DOG_V = 9.0, DOG_T0 = R.d_biscuit + 0.12;
export const dogD = (t: number) => Math.max(0, t - DOG_T0) * DOG_V * sm((t - DOG_T0 + 0.2) / 0.4);
export const dogAt = (t: number): {p: V3; ry: number; walk: number; look: number} => { const d = dogD(t);
  if (t < DOG_T0) return {p: DOG_SW, ry: PI + 0.1, walk: 0, look: t > R.d_biscuit - 0.6 ? -0.5 * sm((t - R.d_biscuit + 0.6) / 0.3) : 0.3 * Math.sin(t * 2)};
  const p = runAt(d + 0.55); return {p: [p[0] + 0.7, p[1], p[2]], ry: runRy(d + 0.55), walk: d / 0.32, look: 0}; };
export const KAI_V = 4.6, KAI_T0 = R.d_after - 0.25;
export const kaiAfter = (t: number): RobloxP => { const d = Math.max(0, t - KAI_T0) * KAI_V; const p = runAt(d);
  return {who: KAI, p, ry: runRy(d), t, walk: d / 0.62, stepLen: 0.62, stride: 1.6, run: 1, expr: 'scared', blink: true}; };
/** d_deeper: walking the path, the light going */
export const DEEP_S0 = 30, DEEP_V = 1.15;
export const kaiDeep = (t: number): RobloxP => { const s = DEEP_S0 + Math.max(0, t - R.d_deeper + 0.3) * DEEP_V, [x, z, ry] = pathAt(s);
  return {who: KAI, p: [x, 0.03, z], ry, t, walk: (s - DEEP_S0) / 0.5, stepLen: 0.5, stride: 1, expr: 'worried', blink: true, look: 0.55 * Math.sin((t - R.d_deeper) * 1.7), lean: 0.06}; };
/** d_sirens / d_nine: he stops and looks back toward town */
export const STOP_S = 44;
export const kaiStop = (t: number, n: string): RobloxP => { const [x, z, ry] = pathAt(STOP_S), k = sm((t - R.d_sirens - 0.25) / 0.5);
  return {who: KAI, p: [x, 0.03, z], ry: ry + 2.1 * k, t, look: 0.85 * k, expr: n === 'd_nine' ? 'scared' : 'worried', blink: true, idle: 1}; };
/** the trip: he runs (s 49 -> T), the toe catches the fallen log at T, he goes down */
export const T_S = 52.6; export const TP = (() => { const [x, z, ry] = pathAt(T_S); return {x, z, ry}; })();
export const TRIP_V = 4.2, FALL0 = wordsAt(/tripped/i, 41.5, 43)[0] + 0.1;
export const tripS = (t: number) => Math.min(T_S, T_S - TRIP_V * (FALL0 - t));
export const kaiTrip = (t: number): {c: RobloxP; fall: number; p: V3; ry: number} => { const s = tripS(t), [x, z, ry] = pathAt(s), fall = sm((t - FALL0) / 0.32);
  const fwd = 0.45 * fall; return {c: {who: KAI, p: [0, 0, 0], ry: 0, t, walk: s / 0.6, stepLen: 0.6, stride: 1.6 * (1 - fall), run: 1 - fall, expr: 'scared', blink: false,
    hands: fall > 0 ? {l: [-0.25, 0.75, 0.55], r: [0.25, 0.75, 0.55], k: fall, space: 'local'} : undefined}, fall, p: [x + Math.sin(ry) * fwd, 0.03, z + Math.cos(ry) * fwd], ry}; };
/** the fallen log he trips on (across the path at T), and sits on after (top ~0.36 m) */
export const LOG = {p: [TP.x + Math.sin(TP.ry) * 0.55, 0.19, TP.z + Math.cos(TP.ry) * 0.55] as V3, ry: TP.ry + PI / 2, L: 3.2, r: 0.19};
/** sitting on the log, facing on along the path (toward the clearing) */
export const KAI_LOG: V3 = [LOG.p[0] - Math.sin(TP.ry) * 0.02, 0.37 - sitHeight(KAI_RIP), LOG.p[2] - Math.cos(TP.ry) * 0.02];
export const kaiLog = (t: number, n: string): RobloxP => { const up = n === 'd_crack' ? sm((t - R.d_crack - 0.35) / 0.25) : 0, scan = n === 'd_trees' || n === 'd_prints' ? 1.1 * Math.sin((t - R.d_trees) * 1.6) : 0;
  return {who: KAI_RIP, p: KAI_LOG, ry: TP.ry, sit: 1, sitFix: true, t, blink: false, idle: 0.8, expr: ['d_rip', 'd_bleed'].includes(n) ? 'sad' : 'scared',
    nod: n === 'd_rip' || n === 'd_bleed' ? 0.55 : n === 'd_crack' ? 0.5 * (1 - up) : -0.05, look: scan + (n === 'd_crack' ? 0.0 : 0),
    hands: n === 'd_rip' || n === 'd_bleed' ? {l: [-0.12, 0.42, 0.42], r: [0.14, 0.42, 0.42], k: 0.8, space: 'local'} : n === 'd_crack' || n.startsWith('d_') && !['d_trees', 'd_prints'].includes(n) ? {l: [-0.22, 0.37, 0.05], r: [0.22, 0.37, 0.05], k: 0.9, space: 'local'} : undefined}; };
export const KNEE_RIP = robloxPoint({who: KAI_RIP, p: KAI_LOG, ry: TP.ry, sit: 1, sitFix: true}, 'kneeL');
export const KAI_LOG_HEAD = robloxPoint({who: KAI_RIP, p: KAI_LOG, ry: TP.ry, sit: 1, sitFix: true}, 'head');
/** HIM in the clearing on the path (13 m on). He stands side-on, sniffing the air; his body turns to Kai; sniffs twice; turns to town and walks */
export const HIM_W: V3 = [CLEAR[1][0] + 0.4, 0, CLEAR[1][1] + 1.2];
export const TO_KAI = yawTo(HIM_W, [TP.x, 0, TP.z]);
const BY_KAI: V3 = [TP.x + 2.3 * Math.cos(TP.ry), 0, TP.z - 2.3 * Math.sin(TP.ry)];   // he passes Kai 2.3 m to the side
export const WALK0 = R.d_turn + 0.9;
export const SNIFFS = [...wordsAt(/sniffed/i, 50, 51), ...wordsAt(/once/i, 50.8, 51.6), ...wordsAt(/twice/i, 51.5, 52.3)];
export const CRACK = wordsAt(/cracked/i, 44.5, 46)[0];
export const himWoods = (t: number, n: string): RedCoatP => { const turnIn = sm((t - R.d_mask - 0.2) / 1.5), side = 1.25 * (1 - turnIn);
  const sn = SNIFFS.reduce((m, a) => Math.max(m, t >= a - 0.08 ? Math.exp(-(t - a) * 3.2) * sm((t - a + 0.08) / 0.08) : 0), 0);
  const away = sm((t - R.d_turn - 0.1) / 0.8), w = Math.max(0, t - WALK0) * 1.05, toward = yawTo(HIM_W, BY_KAI), L = Math.hypot(BY_KAI[0] - HIM_W[0], BY_KAI[2] - HIM_W[2]);
  const p: V3 = [HIM_W[0] + (BY_KAI[0] - HIM_W[0]) * Math.min(1, w / L), 0, HIM_W[2] + (BY_KAI[2] - HIM_W[2]) * Math.min(1, w / L)];
  const ry = t >= R.d_turn ? TO_KAI + (toward - TO_KAI) * away + 0.5 * Math.sin(PI * away) : TO_KAI + side;
  return {p, ry, t, walk: w, stride: t > WALK0 ? 1 : 0, hunch: 0.68, lean: 0.05 + 0.1 * sn, breath: 1, eyes: 1, sniff: sn,
    head: [n === 'd_coat' ? 0.15 * Math.sin(t * 0.7) : n === 'd_mask' ? -0.5 * (1 - turnIn) : 0, n === 'd_sniff' || n === 'd_twice' ? -0.32 : 0.05, n === 'd_mask' ? 0.25 * turnIn : n === 'd_twice' ? 0.3 : 0.1], armL: {curl: 0.55}, armR: {curl: 0.7}}; };
/** d_street: further on, he comes out of the trees toward Kai's street (the porch lights across Edge Road) */
export const himStreet = (t: number): RedCoatP => { const w = Math.max(0, t - R.d_street + 0.8) * 1.05, [x, z, ry] = pathAt(9.5 - w);
  return {p: [x, 0, z], ry: ry + PI, t, walk: w, stride: 1, hunch: 0.65, lean: 0.06, breath: 0.8, eyes: 1, head: [0.25, 0.05, 0.1], armL: {curl: 0.5}, armR: {curl: 0.6}}; };
/** d_run: Kai runs home the back way: just inside the tree line, parallel to Edge Road, toward his house (+x) */
export const BACK_Z = -10.6, BACK_V = 5.2, BACK_X0 = -22;
export const kaiBack = (t: number): RobloxP => { const d = Math.max(0, t - R.d_run + 0.5) * BACK_V; return {who: KAI_RIP, p: [BACK_X0 + d, 0.03, BACK_Z + 0.25 * Math.sin(d * 0.3)], ry: PI / 2 + 0.06 * Math.sin(d * 0.3), t, walk: d / 0.62, stepLen: 0.62, stride: 1.6, run: 1, expr: 'scared', blink: true}; };

// ---------------------------------------------------------------- the handprints round T: every trunk within 15 m, 2-4 prints each, facing roughly toward T
export type PrintSpot = {p: V3; ry: number; rz: number; s: number};
export const PRINTS: PrintSpot[] = (() => { const out: PrintSpot[] = [], E = new THREE.Euler(), Q4 = new THREE.Quaternion(), A = new THREE.Vector3(); let seed = 77;
  const rnd = () => ((seed = (seed * 16807 + 11) % 2147483647) / 2147483647);
  for (const q of pines()) { const dx = TP.x - q.x, dz = TP.z - q.z, D = Math.hypot(dx, dz); if (!q.near || D > 19 || D < 0.8) continue;
    const n = 3 + Math.floor(rnd() * 4), face = Math.atan2(dx, dz), W = q.dead ? 0.8 : 0.62, trunkH = q.dead ? 1 : 0.45;
    E.set(q.lean, q.ry, q.lean * 0.6); Q4.setFromEuler(E);
    for (let k = 0; k < n; k++) { const y = 0.9 + rnd() * 2.3, u = y / q.h, rad = (0.03 - 0.02 * Math.min(1, u / trunkH)) * q.h * q.s * W + 0.012, a = face + (rnd() - 0.5) * 2.2;
      A.set(0, y + 0.3, 0).applyQuaternion(Q4); out.push({p: [q.x + A.x + Math.sin(a) * rad, q.y - 0.3 + A.y, q.z + A.z + Math.cos(a) * rad], ry: a, rz: (rnd() - 0.5) * 0.9, s: 0.36 + rnd() * 0.16}); } }
  return out; })();

// ---------------------------------------------------------------- the ending (60.4 - end): Kai's front door, then the HALL. Kai on a bench against the
// left wall (beside the console, which holds the mask), Mom on the stool facing him; the coat hooks on the right wall behind her (the free 4th hook holds HIS coat).
export const FL = 0.5;
export const DOOR0 = R.o_door + 0.35;
export const doorAng = (t: number) => -1.5 * sm((t - DOOR0) / 0.75);
const pant = (t: number, k = 1) => k * (0.32 + 0.22 * Math.sin(t * 8.5));
export const kaiPorch = (t: number): RobloxP => ({who: KAI_RIP, p: [-0.15, FL, 10.95], ry: 0.08, t, blink: true, idle: 1, expr: 'scared', talk: pant(t, 0.7), nod: -0.05 + 0.04 * Math.sin(t * 8.5)});
export const momDoor = (t: number): RobloxP => { const k = sm((t - DOOR0 + 0.1) / 0.6);
  return {who: MOM, p: [0.22, FL, 13.15 - 0.35 * k], ry: PI, t, blink: true, idle: 1, expr: 'neutral', talk: pant(t), lean: 0.12 + 0.05 * Math.sin(t * 8.5), nod: 0.05 * Math.sin(t * 8.5 + 1)}; };
export const BENCH: V3 = [-1.22, FL, 13.95];
export const STOOL2: V3 = [-0.4, FL, 13.52];
export const KAI_HALL: V3 = [-1.2, FL + 0.33 - sitHeight(KAI_RIP), 13.95];
const kaiHall0: RobloxP = {who: KAI_RIP, p: KAI_HALL, ry: PI / 2, sit: 1, sitFix: true};
export const KNEE_H = robloxPoint(kaiHall0, 'kneeL');
export const BLOOD_H: V3 = [KNEE_H[0] + 0.07, KNEE_H[1] + 0.08, KNEE_H[2]];   // the cut, on the front of the left knee (toward Mom)
const MOMQ = [[62.9, 65.0], [72.4, 75.3], [75.5, 80.75]];
const momTalk = (t: number) => MOMQ.reduce((a, [x, y]) => Math.max(a, talkAt(t, x, y)), 0);
export const kaiHall = (t: number, n: string): RobloxP => ({...kaiHall0, t, blink: true, idle: 0.7,
  expr: ['o_fix', 'o_peel', 'o_touch', 'o_smell', 'o_but', 'o_fourteen', 'o_found'].includes(n) ? 'worried' : 'scared',
  nod: n === 'o_peel' || n === 'o_touch' ? 0.35 : 0.05, look: n === 'o_table' || n === 'o_mask' ? -1.2 : n === 'o_hook' || n === 'o_coat' ? 0.25 : 0});
export const HAND_UP0 = R.o_hand + 0.1;
export const momHall = (t: number, n: string): RobloxP => {
  const base: RobloxP = {who: MOM, p: STOOL2, ry: yawTo(STOOL2, BLOOD_H), sit: 1, sitFix: true, t, blink: n !== 'o_smell', idle: 0.7, lean: 0.2, nod: 0.05, talk: momTalk(t), expr: 'smile'};
  const head = robloxPoint({...base, t: 0}, 'head');
  if (n === 'o_peel') { const k = sm((t - R.o_peel - 0.2) / 0.9);
    return {...base, lean: 0.34, nod: 0.45, expr: 'neutral', hands: {r: [BLOOD_H[0] + 0.05 + 0.3 * k, BLOOD_H[1] + 0.02 + 0.18 * k, BLOOD_H[2] - 0.04], l: [KNEE_H[0] + 0.04, KNEE_H[1] - 0.12, KNEE_H[2] + 0.08], k: 1, space: 'world'}}; }
  if (n === 'o_touch') { const k = sm((t - R.o_touch - 0.05) / 0.45);
    return {...base, lean: 0.36, nod: 0.45, expr: 'neutral', hands: {r: [BLOOD_H[0] + 0.02 + 0.2 * (1 - k), BLOOD_H[1] - 0.1 + 0.22 * (1 - k), BLOOD_H[2]], k: 1, space: 'world'}}; }
  if (n === 'o_smell') { const k = sm((t - R.o_smell + 0.05) / 0.5);
    const a: V3 = [BLOOD_H[0] + 0.04, BLOOD_H[1], BLOOD_H[2]], b: V3 = [head[0] - 0.2, head[1] - 0.12, head[2] - 0.02];
    return {...base, lean: 0.25 - 0.1 * k, nod: -0.1 * k, expr: k > 0.6 ? 'sleep' : 'neutral', hands: {r: [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)], k: 1, space: 'world'}}; }
  if (n === 'o_hand' || n === 'o_yellow' || n === 'o_saw') { const k = n === 'o_saw' ? 0 : sm((t - HAND_UP0) / 0.6);
    return {...base, expr: 'neutral', hands: {l: [lerp(STOOL2[0] - 0.12, STOOL2[0] - 0.34, k), lerp(FL + 0.62, FL + 0.98, k), lerp(STOOL2[2] + 0.18, STOOL2[2] + 0.12, k)], kl: 1, space: 'world'}}; }
  if (n === 'o_last' || n === 'o_hook' || n === 'o_coat' || n === 'o_table' || n === 'o_mask' || n === 'o_smile') return {...base, expr: 'grin', lean: 0.3, nod: -0.05};
  if (n === 'o_fix') return {...base, expr: 'smile', lean: 0.25 + 0.1 * sm((t - R.o_fix - 1) / 1)};
  return base; };
/** the coat on the 4th hook (right wall x 1.5, z 13.31), the mask on the console (left wall, x -1.3, top y FL + 0.875) */
export const HOOK4: V3 = [1.4, FL + 1.66, 13.31];
export const MASK_T: V3 = [-1.3, FL + 0.875 + 0.13, 12.58];

// ---------------------------------------------------------------- townspeople (v2, 2026-12-08: "why is there no other people?")
import {TOWN} from './cast';
import {EXIT_TH} from '../../engine/kits/redtown/town';
import type {RExpr} from '../../engine/chars/roblox';
type Walker = {who: string; a: V3; dir: number; t0: number; v: number; run?: boolean; expr?: RExpr; look?: number; lean?: number; d1?: number};
/** someone walking (or running) along heading dir (ry) at v m/s, passing a at t0 (also before t0); stops d1 m past a */
const walkerAt = (w: Walker, t: number): RobloxP => { const d = Math.min((t - w.t0) * w.v, w.d1 ?? 1e9), step = w.run ? 0.62 : 0.5, moving = w.d1 === undefined || d < w.d1;
  return {who: w.who, p: [w.a[0] + Math.sin(w.dir) * d, w.a[1], w.a[2] + Math.cos(w.dir) * d], ry: w.dir, t, walk: d / step, stepLen: step, stride: moving ? (w.run ? 1.6 : 1) : 0, run: w.run ? 1 : 0,
    expr: w.expr ?? 'neutral', blink: true, look: w.look ?? 0, lean: w.lean ?? 0}; };
/** a point on the road out: r from the town centre along EXIT_TH, off = metres sideways (+ = toward +th) */
const roadP = (r: number, off: number, y = 0.1): V3 => [Math.cos(EXIT_TH) * r - Math.sin(EXIT_TH) * off, y, 72 + Math.sin(EXIT_TH) * r + Math.cos(EXIT_TH) * off];
const INTO_TOWN = Math.atan2(-Math.cos(EXIT_TH), -Math.sin(EXIT_TH)); void INTO_TOWN; void roadP;
/** a point at angle th, radius r round the town centre; SIGN_DIR = along Edge Road's outer sidewalk toward the road in */
const polarP = (th: number, r: number, y = 0.1): V3 => [Math.cos(th) * r, y, 72 + Math.sin(th) * r];
const SIGN_DIR = Math.atan2(-Math.sin(0.606), Math.cos(0.606)); void SIGN_DIR; void polarP;
/** the camera's right (screen +u) on the ground for a camera at c looking at s */
const rightOf = (c: [number, number], s: [number, number]) => { const fx = s[0] - c[0], fz = s[1] - c[1], n = Math.hypot(fx, fz); return Math.atan2(-fz / n, fx / n); };
const STOP_R = rightOf([37.28, 26.91], [39.4, 23.9]);
const SIREN_R = rightOf([-4.6, 58.6], [0.2, 65.5]);
/** a person standing, looking at p (the handprint), with a little life */
const stander = (who: string, p: V3, at: V3, t: number, o: Partial<RobloxP> = {}): RobloxP => ({who, p, ry: yawTo(p, at), t, blink: true, expr: 'worried', idle: 1, ...o});
const WALKERS: Record<string, Walker[]> = {
  // on the sidewalk of the road in, beyond the sign, walking into town
  // (h_sign: walkers tried 2026-12-08 v2, too small under the board to read; the sign stays alone)
  // a grown-up walks the other way behind the kids (feet only)
  h_shoes: [{who: TOWN[0], a: [-7.1, 0.1, 6.05], dir: -PI / 2, t0: R.h_shoes - 0.4, v: 1.35}],
  // two people cross Edge Road behind the stop sign, heading home
  h_stop: [{who: TOWN[6], a: [37.28 + 0.576 * 10 - Math.sin(STOP_R) * 3.2, 0.03, 26.91 - 0.818 * 10 - Math.cos(STOP_R) * 3.2], dir: STOP_R, t0: R.h_stop - 0.3, v: 1.45, look: 0.3},
    {who: TOWN[4], a: [37.28 + 0.576 * 12.5 + Math.sin(STOP_R) * 3.8, 0.03, 26.91 - 0.818 * 12.5 + Math.cos(STOP_R) * 3.8], dir: STOP_R + PI, t0: R.h_stop - 0.3, v: 1.6}],
  // the sirens: everyone in the plaza runs home
  h_siren: [{who: TOWN[0], a: [-0.19, 0.03, 64.06], dir: SIREN_R + 0.15, t0: R.h_siren + 0.25, v: 3.6, run: true, expr: 'scared'},
    {who: TOWN[1], a: [-0.08, 0.03, 66.42], dir: SIREN_R + 0.45, t0: R.h_siren + 0.25, v: 3.1, run: true, expr: 'scared', look: 0.5},
    {who: TOWN[5], a: [0.35, 0.03, 67.4], dir: SIREN_R + 0.45, t0: R.h_siren + 0.25, v: 3.1, run: true, expr: 'scared'},
    {who: TOWN[2], a: [-2.06, 0.03, 64.14], dir: SIREN_R + PI - 0.4, t0: R.h_siren + 0.25, v: 1.9, expr: 'worried', lean: 0.12},
    {who: TOWN[7], a: [2.84, 0.03, 66.22], dir: SIREN_R + PI + 0.5, t0: R.h_siren + 0.25, v: 3.8, run: true, expr: 'scared'}],
};
/** the townspeople in a shot at time t */
export const townAt = (t: number, n: string): RobloxP[] => {
  const w = WALKERS[n]; if (w) return w.map((q) => walkerAt(q, t));
  if (n === 'm_morning') return [   // the neighbours on the lawn, staring at the print
    stander(TOWN[1], [-18.40, 0.03, 12.46], MARK_P, t, {hands: {r: [-0.04, 1.42, 0.2], k: 0.9}, nod: -0.05, look: -0.1}),
    stander(TOWN[2], [-17.66, 0.03, 13.3], MARK_P, t, {look: 0.25}),
    stander(TOWN[5], [-19.41, 0.03, 12.45], MARK_P, t, {expr: 'scared', nod: -0.12})];
  if (n === 'm_fourteen') { const m = markOf(MARK_LOT), L2 = lotFront(MARK_LOT, 1.2, 0, 3.0), L3 = lotFront(MARK_LOT, 2.0, 0, 3.6);
    return [stander(TOWN[0], [-16.05, 0.1, 7.28], m, t), stander(TOWN[6], [-16.75, 0.1, 7.7], m, t + 1, {look: -0.35}),
      stander(TOWN[3], [-18.44, 0.1, 8.35], m, t + 2), stander(TOWN[4], [-19.37, 0.1, 8.25], m, t + 3, {look: 0.4}), stander(TOWN[7], [-21.4, 0.1, 9.5], m, t + 4),
      stander(TOWN[2], [L2[0], 0.03, L2[2]], m, t + 5), stander(TOWN[5], [L3[0], 0.03, L3[2]], m, t + 6, {expr: 'scared'})]; }
  return [];
};
