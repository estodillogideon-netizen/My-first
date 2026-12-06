// 08 GIANT TOWN — where things are, and the giant's poses per shot (shared by set.tsx and takes.ts so cameras frame the real pose).
// World: Elm Street along x at z = 0. Kai's house south (front wall z = 12, door x = 0), the Porters' across (front wall z = -12),
// the forest edge ~z -42 behind the Porters'. The moon is north-west, low.
import type {GiantP, GArm} from '../../engine/chars/giant';
import {porterW} from '../../engine/kits/hollow/houses';
import {hgt} from '../../engine/kits/hollow/town';
import {SHOT_REAL as R, WORDS} from './timeline';

export type V3 = [number, number, number];
/** LAB = look at the giant alone in the street from fixed views (one per hook shot) while designing it */
export const LAB = false;
export const gLab = (t: number): GiantP => ({p: [0, 0, -1], ry: PI / 2, t, eyes: 1, jaw: 0.25, breath: 1, head: [0, 0, 0]});
export const PI = Math.PI;
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const yawTo = (a: V3 | [number, number], b: V3 | [number, number]) => { const ax = a[0], az = a.length === 3 ? (a as V3)[2] : a[1], bx = b[0], bz = b.length === 3 ? (b as V3)[2] : b[1]; return Math.atan2(bx - ax, bz - az); };
export const deg = (r: number) => r * 180 / Math.PI;
/** word start times (s) of the words matching re */
export const wordsAt = (re: RegExp, t0 = 0, t1 = 1e9) => WORDS.filter((w) => re.test(w[0]) && w[1] >= t0 && w[1] <= t1).map((w) => w[1]);
/** a knock: 0 = pulled back, 1 = on the wood; peaks at each time in ts */
export const knockAt = (t: number, ts: number[]) => ts.reduce((m, k) => { const u = t - k; return Math.max(m, u < -0.12 ? 0 : u < 0 ? sm((u + 0.12) / 0.12) : Math.exp(-u * 9)); }, 0);

// ---------------------------------------------------------------- Kai's door
export const DOOR = {hinge: [0.55, 12.1] as [number, number], w: 0.96, knobY: 1.5, z: 12.0};
export const knobAt = (a: number): V3 => [DOOR.hinge[0] - DOOR.w * Math.cos(a), DOOR.knobY, DOOR.hinge[1] + 0.06 + DOOR.w * Math.sin(a)];
/** the knocks in the hook (on "knocks" and "door") */
export const HOOK_KNOCKS = [R.h_knock + 0.12, R.h_knock + 0.42];
export const OPEN0 = R.h_open + 0.12, OPEN1 = R.h_open + 0.75;
export const doorOpen = (t: number) => 1.55 * sm((t - OPEN0) / (OPEN1 - OPEN0));

// ---------------------------------------------------------------- giant poses (first 10 s)
/** h_eyes: deep in the trees behind the Porters', crouched; the eyes open */
export const gEyes = (t: number): GiantP => ({p: [-9.5, 0, -62], ry: 0.06, t, crouch: 0.32, lean: 0.06, head: [0.06, 0.12, 0.04], jaw: 0.06, breath: 1, eyes: sm((t - R.h_eyes - 0.04) / 0.22) * 1.2});
/** h_knock: in the street, crouched, knuckles on Kai's front door */
export const gKnock = (t: number): GiantP => { const k = knockAt(t, HOOK_KNOCKS);
  return {p: [0.9, 0, 2.6], ry: -0.04, t, crouch: 0.85, lean: 0.25, head: [0.12, -0.05, 0], jaw: 0.1, eyes: 1, breath: 1,
    armR: {p: [-0.05, 1.95, 11.05 + 0.75 * k], k: 1, palm: [0, -1, 0.2], curl: 1.25, spread: 0}}; };
/** h_open: the door opens on it — crouched on the front lawn, peering under the porch roof */
export const gOpen = (t: number): GiantP => ({p: [0.3, 0, 2.6], ry: 0.0, t, crouch: 0.95, lean: 0.8, kneel: 0.3, head: [0.05, -0.35, 0.05], jaw: 0.12 + 0.2 * sm((t - OPEN1) / 0.3), eyes: 1.25, breath: 1,
  armL: {p: [4.6, 1.2, 8.5], k: 1, palm: [0, -1, 0], curl: 0.5, spread: 0.3}, armR: {p: [-4.2, 1.1, 8.0], k: 1, palm: [0, -1, 0], curl: 0.5, spread: 0.3}});
/** h_dont: behind the dark Porter house, hands round its upper floor */
export const gGrabHook = (t: number): GiantP => { const g = sm((t - R.h_dont - 0.5) / 0.6);
  return {p: [0, 0, -24.6], ry: 0, t, crouch: 0, lean: 0.05, head: [-0.05, -0.25 + 0.1 * g, 0], jaw: 0.1 + 0.25 * g, eyes: 1.8, breath: 1,
    armL: {p: [7.6 - 1.5 * g, 6.6 - 0.6 * g, -18.6], k: 0.4 + 0.6 * g, palm: [-1, 0, 0], curl: 0.3 + 0.5 * g, spread: 0.35}, armR: {p: [-7.6 + 1.5 * g, 6.6 - 0.6 * g, -18.6], k: 0.4 + 0.6 * g, palm: [1, 0, 0], curl: 0.3 + 0.5 * g, spread: 0.35}}; };
/** h_why: walking back into the forest (away from camera), looks back over its shoulder at the end */
export const WHY_V = 2.6;
export const whyWalk = (t: number) => Math.max(0, t - R.h_why + 0.4) * WHY_V;
export const gWhy = (t: number): GiantP => { const w = whyWalk(t), back = sm((t - R.h_why - 0.75) / 0.45);
  return {p: [-9.5, 0, -38 - w], ry: PI, t, walk: w, stride: 1, lean: 0.12, head: [0.95 * back, -0.05, 0.1 * back], twist: 0.35 * back, eyes: 1.2, breath: 0.6}; };
/** where the giant is (root) per shot, for the forest shake */
export const giantRoot = (g: GiantP): [number, number] => [g.p[0], g.p[2]];

// ---------------------------------------------------------------- the Porters
/** Mr. Porter on his porch (p_porter), world */
export const PORTER_PORCH: V3 = [-0.9, 0.5, -10.9];

// ================================================================ THE REST OF THE STORY (2026-12-06)
/** lip sync on the narrator's words between a and b (Mom's lines) */
export const talkAt = (t: number, a: number, b: number) => { if (t < a || t > b) return 0; const w = WORDS.find((q) => t >= q[1] && t <= q[2] + 0.02); return w ? 0.25 + 0.5 * Math.abs(Math.sin((t - w[1]) * 17)) : 0; };
export const decayAt = (t: number, ts: number[], k = 7) => ts.reduce((m, a) => Math.max(m, t >= a ? Math.exp(-(t - a) * k) : 0), 0);

// ---------------------------------------------------------------- Kai at his bedroom window (upstairs front-left; looks across Elm at the Porters')
export const KAI_WIN: V3 = [-3.75, 3.5, 12.62];
export const BOOMS = wordsAt(/boom/i, 12, 14.5);
export const boomAt = (t: number) => decayAt(t, BOOMS, 5);

// ---------------------------------------------------------------- the giant comes out of the forest (cheated per shot, cut on movement)
const V_OUT = 4.3;
/** f_shake: still deep in the trees, walking toward town (mostly hidden, the treetops shake) */
export const gDeep = (t: number): GiantP => { const w = (t - R.f_shake + 3) * V_OUT; return {p: [-9.5, hgt(-9.5, -96 + w * 0.3), -96 + w * 0.3], ry: 0, t, walk: w * 0.3, stride: 0.6, lean: 0.1, eyes: 1.1, breath: 1, head: [0.05, 0.1, 0]}; };
/** g_out: pushes out of the tree line toward the camera */
export const gOut = (t: number): GiantP => { const w = Math.max(0, t - R.g_out + 0.3) * V_OUT; return {p: [-9.5, 0, -47 + w], ry: 0, t, walk: w, stride: 1, lean: 0.18, eyes: 1.2, breath: 1, head: [0, 0.05, 0]}; };
/** g_walk: through the gap beside the Porters' house (seen from Kai's window) */
export const gWalk = (t: number): GiantP => { const w = Math.max(0, t - R.g_walk + 0.6) * V_OUT; return {p: [-9.5, 0, -30 + w], ry: 0, t, walk: w, stride: 1, lean: 0.15, eyes: 1.2, breath: 1, head: [0.35, 0.05, 0]}; };
/** g_stop: walks onto the Porters' front lawn, slows, stops and turns to the door */
export const STOP_A: V3 = [-9.5, 0, -14.5], STOP_B: V3 = [-5.0, 0, -7.0], P_DOOR: V3 = [0, 1.9, -12.1];
const STOP_LEN = Math.hypot(STOP_B[0] - STOP_A[0], STOP_B[2] - STOP_A[2]), STOP_RY = yawTo(STOP_A, STOP_B), KNOCK_RY = yawTo(STOP_B, P_DOOR);
export const gStop = (t: number): GiantP => { const u = t - R.g_stop, k = Math.min(1, (u + 0.3) / 0.95), d = STOP_LEN * (1 - (1 - k) * (1 - k)), turn = sm((u - 0.65) / 0.45);
  return {p: [lerp(STOP_A[0], STOP_B[0], d / STOP_LEN), 0, lerp(STOP_A[2], STOP_B[2], d / STOP_LEN)], ry: lerp(STOP_RY, KNOCK_RY, turn), t, walk: d, stride: 1 - sm((u - 0.5) / 0.3), lean: 0.15 + 0.1 * turn, crouch: 0.3 * turn, eyes: 1.2, breath: 1, head: [0, 0.15 + 0.15 * turn, 0]}; };
/** g_knock: crouched at the Porters' porch, knocks three times */
export const P_KNOCKS = wordsAt(/knock/i, 18.6, 19.95);
const pKnockArm = (k: number, g = 1): GArm => ({p: [P_DOOR[0] - 0.1, P_DOOR[1], P_DOOR[2] + 0.12 + 0.75 * (1 - k)], k: g, palm: [0, 0, 1], curl: 1.25, spread: 0});
export const gKnockP = (t: number): GiantP => ({p: STOP_B, ry: KNOCK_RY, t, crouch: 0.7, lean: 0.3, eyes: 1.2, breath: 1, head: [0, 0.2, 0], jaw: 0.08, armR: pKnockArm(knockAt(t, P_KNOCKS), sm((t - R.g_knock + 0.2) / 0.25))});
/** p_lights / g_wait: waits at the door, head tilted, listening */
export const gWaitP = (t: number): GiantP => { const u = t - R.p_lights; return {p: STOP_B, ry: KNOCK_RY, t, crouch: 0.7, lean: 0.3, eyes: 1.2, breath: 1, head: [0.15 * sm(u / 1.5), 0.25, 0.28 * sm((u - 0.4) / 1.2)], jaw: 0.1,
  armR: {p: [P_DOOR[0] - 0.4, 2.6, P_DOOR[2] + 1.6], k: 1 - sm((u - 0.2) / 0.6), palm: [0, 0, 1], curl: 1.0}}; };
/** g_grab / g_pull / the family shots: from the front lawn it takes the house by its sides and pulls it out of the ground */
export const GRAB_P: V3 = [0, 0, -8.0];
export const liftAt = (t: number) => 6.4 * sm((t - R.g_pull - 0.1) / 0.95);
export const holdSway = (t: number) => (t > R.g_pull + 1.0 ? Math.sin((t - R.g_pull) * 1.6) : 0);
export const gGrab = (t: number): GiantP => { const g = sm((t - R.g_grab - 0.15) / 0.8), L = liftAt(t), up = sm((t - R.g_pull) / 1.0), sw = holdSway(t);
  const arm = (s: number): GArm => ({p: [s * (7.4 - 1.3 * g), 6.0 + L - 0.5 * g + 0.15 * sw, -12.9], k: 0.35 + 0.65 * sm((t - R.g_grab) / 0.5), palm: [-s, 0, 0], curl: 0.25 + 0.6 * g, spread: 0.35});
  return {p: GRAB_P, ry: PI, t, crouch: 0.45 - 0.3 * up, lean: 0.55 - 0.2 * up, eyes: 1.25, breath: 1, jaw: 0.1 + 0.35 * g * (1 - 0.5 * up), head: [0, 0.25 - 0.3 * up, 0], armL: arm(1), armR: arm(-1)}; };
/** the house's world point for a point in its local frame, while held up (no tilt) */
export const pHeld = (t: number, p: V3): V3 => { const q = porterW(p); return [q[0], q[1] + liftAt(t), q[2]]; };
/** where the family stands inside (house-local; the back wall is local +z = world -z, facing the forest) */
export const FAM = {mr: [-2.75, 3.5, 4.05] as V3, mrs: [-2.65, 0.5, 4.05] as V3, kids: [[2.3, 0.9, 4.1], [2.85, 0.9, 4.1], [3.35, 0.75, 4.15]] as V3[], dog: [4.85, 1.42, -0.2] as V3};

// ---------------------------------------------------------------- the Porters hiding (lights off), behind their sofa — house-local
export const HIDE = {mr: [-3.6, 0.5, 1.55] as V3, mrs: [-2.6, 0.5, 1.6] as V3, kids: [[-3.1, 0.5, 1.95], [-2.15, 0.5, 2.0], [-1.7, 0.5, 1.6]] as V3[], dog: [-4.3, 0.5, 1.6] as V3};

// ---------------------------------------------------------------- inside Kai's house, last night
export const KNOCKS2 = wordsAt(/knock/i, 35.8, 37.15), BIG_KNOCK = wordsAt(/knock/i, 41.6, 42.4)[0] ?? R.n_bulge + 0.05;
export const KAI_HALL: V3 = [-0.1, 0.5, 13.45], MOM_HALL: V3 = [0.35, 0.5, 14.5];
export const KAI_TOP: V3 = [0.95, 3.5, 21.0];

// ---------------------------------------------------------------- the giant at Kai's door
export const gTall = (t: number): GiantP => ({p: [0.6, 0, 3.6], ry: 0, t, crouch: 0.05, lean: -0.05, eyes: 1.3, breath: 1, jaw: 0.1, head: [0, 0.55, 0]});
export const gDoor = (t: number, o: Partial<GiantP> = {}): GiantP => ({p: [0.3, 0, 2.4], ry: 0, t, crouch: 0.95, lean: 0.8, kneel: 0.3, eyes: 1.25, breath: 1, jaw: 0.12, head: [0, -0.35, 0], ...o});
/** the claw through the door: wrist from outside to just outside the door frame (the claws reach in) */
export const CLAW_STOP = R.r_stop + 0.12;
export const clawIn = (t: number) => sm((t - R.r_claw - 0.1) / (CLAW_STOP - R.r_claw - 0.1));
export const gClaw = (t: number): GiantP => { const k = clawIn(t), tremble = t > CLAW_STOP ? 0.012 * Math.sin(t * 37) : 0;
  return gDoor(t, {p: [0.3, 0, 1.2], lean: 0.9, head: [0, -0.3, 0], armR: {p: [0.95 + tremble, 2.9, lerp(7.0, 9.6, k)], k: 1, palm: [0, -1, 0], curl: 0.1, spread: 0.2, elbow: [0, 0.2, -1]}}); };
export const gSniff = (t: number): GiantP => gDoor(t, {p: [0.3, 0, 3.0], sniff: 0.5 + 0.5 * Math.sin(t * 13), jaw: 0.05});
export const gCry = (t: number): GiantP => gDoor(t, {head: [0, -0.32, 0.14], eyes: 0.95, tear: t > R.t_never ? 0.8 : sm((t - R.r_cry - 0.6) / 0.6), jaw: 0.18});
/** the open hand, palm up, at the door (b_claw, b_mine, t_hand) */
export const HAND_W: V3 = [0.6, 1.3, 6.4];   // fingertips (~3 m on) stop at z ~9.4, in front of Kai (z 10)
export const gPalm = (t: number, open = 1): GiantP => gDoor(t, {p: [0.3, 0, 1.0], lean: 0.55, head: [0, -0.32, 0.1], eyes: 0.95, tear: 0.6, jaw: 0.12,
  armR: {p: HAND_W, k: 1, palm: [0, 1, 0], curl: 1.1 - 1.05 * open, spread: 0.12 + 0.18 * open, elbow: [0.5, -0.3, -1]}});
/** Kai on the porch (the bracelet and after), Mom in the doorway */
export const KAI_PORCH: V3 = [0.35, 0.5, 10.0], MOM_DOOR: V3 = [0.15, 0.5, 12.45];

// ---------------------------------------------------------------- twelve years ago: the forest lane
export const FB = {base: [-9.5, 0, -100] as V3};
export const fbY = (x: number, z: number) => hgt(x, z);
export const BABY_P: V3 = [-12.2, 0, -101.5];
export const gBaby = (t: number, s = 0.45): GiantP => { const y = fbY(BABY_P[0], BABY_P[2]), k = s / 0.27;
  return {p: [BABY_P[0], y, BABY_P[2]], ry: 1.1, t, s, crouch: 1, kneel: 1, lean: 0.2, eyes: 1.2, breath: 0.5, head: [-0.25, -0.1, 0.25], jaw: 0.05,
    armL: {p: [BABY_P[0] + 0.55 * k, y + 0.35 * k, BABY_P[2] + 0.5 * k], k: 1, curl: 0.8}, armR: {p: [BABY_P[0] + 0.75 * k, y + 0.4 * k, BABY_P[2] - 0.15 * k], k: 1, curl: 0.8}}; };
export const SHRINK = R.t_small + 0.55;

// ---------------------------------------------------------------- the end
export const E_WALK0 = R.e_walk - 0.3;
export const gLeave = (t: number): GiantP => { const w = Math.max(0, t - E_WALK0) * 2.0; return {p: [-6.4, 0, 1.0 - w], ry: PI, t, walk: w, stride: 1, lean: 0.12, eyes: 1, breath: 0.6, head: [-0.3, 0.1, 0],
  armR: {p: [-4.0, 3.4, 1.0 - w - 0.4], k: 1, palm: [1, 0, 0], curl: 0.7}}; };
export const E_EYES: [V3, V3] = [[-11.5, 0, -64], [-7.4, 0, -62]];
export const gEnd = (t: number, i: number): GiantP => ({p: [E_EYES[i][0], hgt(E_EYES[i][0], E_EYES[i][2]), E_EYES[i][2]], ry: 0.05, t, s: i ? 0.78 : 1, crouch: 0.3, lean: 0.06, breath: 1, head: [i ? -0.08 : 0.06, 0.12, 0.04], jaw: 0.06,
  eyes: sm((t - R.e_eyes - 0.1 - 0.35 * i) / 0.22) * 1.2});
export const E_DOOR: V3 = [-16, 1.9, -11.85];
export const E_KNOCKS = [R.e_knock + 0.3, R.e_knock + 0.62, R.e_knock + 1.25, R.e_knock + 1.55, R.e_knock + 2.15, R.e_knock + 2.45];
export const gKnockE = (t: number, i: number): GiantP => { const p: V3 = i ? [-12.6, 0, -4.4] : [-19.6, 0, -3.6], k = knockAt(t, E_KNOCKS.filter((_, j) => j % 2 === i));
  const arm: GArm = {p: [E_DOOR[0] + (i ? 0.35 : -0.35), E_DOOR[1] + (i ? -0.1 : 0.1), E_DOOR[2] + 0.15 + 0.75 * (1 - k)], k: 1, palm: [0, 0, 1], curl: 1.25, spread: 0};
  return {p, ry: yawTo(p, E_DOOR), t, s: i ? 0.8 : 1, crouch: 0.6, lean: 0.3, eyes: 1.2, breath: 1, head: [0, 0.15, 0], ...(i ? {armL: arm} : {armR: arm})}; };
