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
