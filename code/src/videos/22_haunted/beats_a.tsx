// 22 HAUNTED HOUSEWARES block A-B (0 - 9.34 s): the rule + Grandma.
// a_toast (HOOK, frame 0): tight on Grandma the toaster; she fires two charcoal slices onto Dad's plate, smoke, and winks at "dies".
// a_town: the drone swoops over Willow Creek in Thanksgiving week (leaves falling, a neighbour raking, kids in a leaf pile) to Leo's house.
// b_toaster: back in the kitchen, Grandma turns to camera all sweet ("That's Grandma"), hops, lashes.
// b_burn: Dad, deadpan, drops in fresh bread and presses the lever; Grandma's eyes slide to the camera; at "On purpose" - POP, coal + smoke.
import React from 'react';
import * as THREE from 'three';
import {robloxPoint, type RobloxP} from '../../engine/chars/roblox';
import {LeoHouse, HS, hAt} from '../../engine/kits/haunted/house';
import {Toaster, Roomba, Fridge, Couch, Smoke, Toast, type FaceP} from '../../engine/kits/haunted/objects';
import {std, Cy, Bx} from '../../engine/kits/searchhistory/rooms';
import {DAD, FOLK} from './cast';
import {SHOT_REAL as R} from './timeline';
import {Roblox, World, Leaves} from './common';
type V3 = [number, number, number];
const PI = Math.PI;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const bell = (t: number, t0: number, a: number, b: number) => sm((t - t0) / a) * (1 - sm((t - t0 - a) / b));
const lerp = (a: number, b: number, u: number) => a + (b - a) * cl(u);
export const lookAt = (p: V3, ry: number, q: V3, lim = 1.2) => { let a = Math.atan2(q[0] - p[0], q[2] - p[2]) - ry; while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return Math.max(-lim, Math.min(lim, a)); };

// ---------------------------------------------------------------- places (world)
export const TOASTER: V3 = hAt(HS.toaster[0], HS.toaster[1], HS.toaster[2]);
export const PLATE: V3 = hAt(-2.66, HS.topY + 0.005, -1.28);
export const DAD_K: V3 = hAt(-2.34, 0, -2.08);
/** b_burn: Dad steps in to the toaster for the lever and back */
const DAD_IN: V3 = hAt(-2.36, 0, -1.96);
const DAD_RY = 0.08;
/** the lever (world) for the hand */
const LEVER = (down: number): V3 => [TOASTER[0] - 0.164, TOASTER[1] + 0.012 + 0.19 * (0.8 - 0.5 * down) + 0.01, TOASTER[2] + 0.03];

/** a plate (white, a blue rim) */
const Plate: React.FC<{p: V3}> = ({p}) => <group position={p}><Cy r={0.12} r2={0.1} h={0.014} p={[0, 0.007, 0]} m={std('#f6f4ee', 0.3)} seg={28} />
  <mesh position={[0, 0.0145, 0]} rotation-x={-PI / 2}><ringGeometry args={[0.1, 0.115, 32]} /><meshStandardMaterial color="#3a6ad8" roughness={0.4} /></mesh></group>;
/** one slice of toast in the air or on the plate: burnt 0..1 (the kit's realistic slice; its centre sits 0.014 m above the old box centre) */
const Slice: React.FC<{p: V3; rot: [number, number, number]; burnt: number}> = ({p, rot, burnt}) => <group position={p} rotation={rot}><Toast p={[0, -0.012, 0]} burnt={burnt} /></group>;
/** a slice launched from the toaster slot at t0 that lands flat on the plate at t0 + dur (one and a half flips), then a tiny bounce */
const flyToast = (t: number, t0: number, dur: number, from: V3, to: V3, k: number): {p: V3; rot: [number, number, number]} => {
  const u = cl((t - t0) / dur), e = u, peak = 0.62;
  const y = lerp(from[1], to[1], e) + 4 * peak * e * (1 - e), land = t - t0 - dur, bounce = land > 0 ? Math.abs(Math.sin(land * 14)) * Math.exp(-land * 9) * 0.03 : 0;
  return {p: [lerp(from[0], to[0], e), y + bounce + k * 0.018, lerp(from[2], to[2], e)], rot: [-(PI / 2 + 2 * PI) * u, 0.3 * k * u, 0]};
};

// ---------------------------------------------------------------- Grandma's face over the first 10 s
const GRAN: Partial<FaceP> = {iris: '#6a8aa8', shadow: '#a87092', lashes: true, lip: '#b8384a', glasses: '#8a2a5a', catEye: true, blush: '#f08aa0', browCol: '#8a8a92', wrinkles: true};
const granFace = (t: number): FaceP => {
  // a_toast: smug from frame 0, the pop at 0.25 (eyes up with the toast), back to camera + wink-squint at "dies" (1.42)
  // b_toaster: sweet (big smile, eyes on the camera); b_burn: innocent, then the eyes slide to camera + smirk; "On purpose": brows up, grin
  if (t < R.a_town) { const up = bell(t, 0.25, 0.25, 0.6);
    return {...GRAN, t, smirk: 0.8, brow: 0.3 * up - 0.25 * sm((t - 1.35) / 0.15), look: [-0.6 * up, 0.9 * up], wink: bell(t, 1.4, 0.1, 0.5), mood: 0.35 + 0.4 * bell(t, 1.4, 0.1, 0.5), blink: false}; }
  if (t < R.b_burn) { const s = sm((t - R.b_toaster - 0.15) / 0.3);
    return {...GRAN, t, mood: 0.2 + 0.8 * s, brow: 0.35 * s, look: [0, 0], open: 1.05}; }
  const slide = sm((t - 7.1) / 0.35), pop = sm((t - 8.45) / 0.12);
  return {...GRAN, t, mood: 0.15 + 0.5 * slide + 0.3 * pop, smirk: 0.9 * slide, brow: -0.1 * slide + 0.55 * pop, look: [lerp(-0.7, 0.55, slide) * (1 - pop * 0.6), 0.1 * slide], open: 1 - 0.25 * slide * (1 - pop) + 0.15 * pop};
};

// ---------------------------------------------------------------- Dad in the kitchen
const dadAt = (t: number): RobloxP => {
  const base: RobloxP = {who: DAD, p: DAD_K, ry: DAD_RY, t, blink: true, expr: 'neutral', idle: 0.6};
  if (t < R.a_town) { const flinch = bell(t, 0.5, 0.06, 0.6), see = bell(t, 0.27, 0.1, 0.3);
    return {...base, expr: t < 0.27 ? 'neutral' : t < 0.5 ? 'wow' : t < 0.95 ? 'sleep' : 'sad', lean: -0.08 * see - 0.16 * flinch, look: lookAt(DAD_K, DAD_RY, PLATE) * sm((t - 1.0) / 0.4) * 0.6, nod: 0.2 - 0.3 * flinch - 0.15 * see + 0.15 * sm((t - 1.0) / 0.4),
      hands: {l: [0.34, 0.97 + 0.12 * flinch, 0.24], r: [-0.34, 0.97 + 0.12 * flinch, 0.24], k: 0.8, space: 'local'}}; }
  if (t < R.b_burn) return {...base, expr: 'sad', nod: 0.2, look: lookAt(DAD_K, DAD_RY, TOASTER) * 0.6, hands: {r: [-0.3, 1.2, 0.2], kr: 1, l: [0.34, 0.97, 0.22], kl: 0.8, space: 'local'}};
  // b_burn: bread in (6.15-6.35), lever down at 6.5, wait (sighs), the pop at 8.46 -> flinch, deadpan
  const press = sm((t - 6.35) / 0.18) * (1 - sm((t - 6.75) / 0.25)), reach = sm((t - 6.05) / 0.3) * (1 - sm((t - 6.85) / 0.3)), flinch = bell(t, 8.46, 0.1, 0.7);
  const step = sm((t - 5.95) / 0.35) * (1 - sm((t - 6.9) / 0.4)), p: V3 = [lerp(DAD_K[0], DAD_IN[0], step), 0, lerp(DAD_K[2], DAD_IN[2], step)];
  return {...base, p, walk: step * 0.5, stride: bell(t, 5.95, 0.2, 0.15) + bell(t, 6.9, 0.2, 0.2), expr: t < 8.46 ? 'neutral' : t < 9.0 ? 'scared' : 'sad', lean: 0.12 * reach - 0.2 * flinch, nod: 0.3 * reach + 0.1 - 0.25 * flinch, look: lookAt(DAD_K, DAD_RY, TOASTER) * 0.8,
    hands: reach > 0.01 ? {r: LEVER(press), kr: reach, space: 'world'} : {l: [0.34, 0.97, 0.24], r: [-0.34, 0.97, 0.24], k: 0.7, space: 'local'}};
};

/** the kitchen block (a_toast, b_toaster, b_burn): the house, Grandma, Dad, the toast, the Roomba + the fridge in the back */
export const KitchenA: React.FC<{t: number}> = ({t}) => {
  const dad = dadAt(t);
  const shot0 = t < R.a_town, burn = t >= R.b_burn;
  // the toaster's state: a_toast pops at 0.25 (empty after); b_burn bread down at 6.4 .. pops at 8.46
  const pop0 = sm((t - 0.25) / 0.08), down = burn ? sm((t - 6.4) / 0.12) : 0, pop1 = sm((t - 8.46) / 0.08);
  const toastIn = burn && t > 6.2, lever = burn ? 1 - down * (1 - pop1) : shot0 ? (t < 0.25 ? 0 : 1) : 1;
  const squash = shot0 ? bell(t, 0.22, 0.05, 0.25) : burn ? bell(t, 8.44, 0.05, 0.3) : 0;
  const hop = !shot0 && !burn ? Math.max(0, Math.sin(cl((t - 5.35) / 0.32) * PI)) * 0.06 : 0;
  const turn = shot0 ? 0.25 * (1 - sm((t - 1.1) / 0.3)) : !burn ? -0.5 * (1 - sm((t - R.b_toaster) / 0.35)) : -0.35 + 0.35 * sm((t - 7.1) / 0.35);
  const slot = (z: number): V3 => [TOASTER[0], TOASTER[1] + 0.24, TOASTER[2] + z];
  const flying = shot0 && t > 0.25;
  const hd = robloxPoint(dad, 'head'), face: V3 = [hd[0] + 0.02, hd[1] - 0.02, hd[2] + 0.24];
  const f1 = t < 0.5 ? (() => { const u = cl((t - 0.27) / 0.23), from = slot(-0.035); return {p: [lerp(from[0], face[0], u), lerp(from[1], face[1], u) + 0.18 * 4 * u * (1 - u), lerp(from[2], face[2], u)] as V3, rot: [-2 * PI * u, 0, 0] as [number, number, number]}; })()
    : t < 0.85 ? {p: [face[0], face[1] - 0.06 * sm((t - 0.5) / 0.35), face[2]] as V3, rot: [0, 0, 0.12 * sm((t - 0.5) / 0.35)] as [number, number, number]}
    : (() => { const u = cl((t - 0.85) / 0.3), a: V3 = [face[0], face[1] - 0.06, face[2]], b: V3 = [PLATE[0], PLATE[1] + 0.01, PLATE[2]], land = t - 1.15, bo = land > 0 ? Math.abs(Math.sin(land * 14)) * Math.exp(-land * 9) * 0.03 : 0;
      return {p: [lerp(a[0], b[0], u), lerp(a[1], b[1], u * u) + bo, lerp(a[2], b[2], u)] as V3, rot: [-PI / 2 * sm(u), 0, 0.12] as [number, number, number]}; })();
  const f2 = flyToast(t, 0.33, 0.62, slot(0.035), [PLATE[0] + 0.01, PLATE[1] + 0.01, PLATE[2] + 0.01], 1);
  // b_burn: the new slices rise out of the slot at the pop and drop back (they stay in it, smoking)
  const om = 0.42, roomba: V3 = hAt(-2.05 + 1.25 * Math.sin(om * t), 0, -2.55 + 0.12 * Math.cos(om * t)), rr = Math.atan2(1.25 * Math.cos(om * t), -0.12 * Math.sin(om * t));
  return <>
    <LeoHouse t={t} />
    <Toaster p={TOASTER} t={t} face={granFace(t)} pop={burn ? (toastIn ? 0.6 * (1 - down) + pop1 * 0.85 : 0) : 0} lever={lever} burnt={burn ? 0.3 + 0.7 * sm((t - 7.5) / 0.9) : 1}
      toast={toastIn} smoke={shot0 ? 0.6 * bell(t, 0.25, 0.1, 1.5) : burn ? sm((t - 8.0) / 0.4) : 0} squash={squash} hop={hop} turn={turn} />
    <Plate p={PLATE} />
    {flying ? <><Slice p={f1.p} rot={f1.rot} burnt={1} /><Slice p={f2.p} rot={f2.rot} burnt={1} /></> : !shot0 && <><Slice p={[PLATE[0], PLATE[1] + 0.022, PLATE[2]]} rot={[-PI / 2, 0, 0.1]} burnt={1} /><Slice p={[PLATE[0] + 0.01, PLATE[1] + 0.04, PLATE[2] + 0.01]} rot={[-PI / 2, 0, 0.4]} burnt={1} /></>}
    {flying && <Smoke t={t} k={0.55 * (1 - sm((t - 1.7) / 0.35))} p={[f1.p[0], f1.p[1] + 0.04, f1.p[2]]} n={5} />}
    {/* Dad (with the fresh bread in b_toaster) */}
    <Roblox c={dad} />
    {(t >= R.b_toaster && t < 6.25) && (() => { const h = robloxPoint(dad, 'handR'); return <Slice p={[h[0], h[1] + 0.05, h[2]]} rot={[0, DAD_RY, 0]} burnt={0} />; })()}
    {/* Grandpa the Roomba bumbling by the island; Aunt Sue the fridge in the corner, Uncle Rick asleep on the couch */}
    <Roomba p={roomba} ry={rr} t={t} />
    <Fridge p={hAt(HS.fridge[0], 0, HS.fridge[2])} t={t} face={{t, lashes: true, shadow: '#5a8ad8', lip: '#e86a8a', browCol: '#6a3a1a', mood: 0.1, look: [0.5, -0.2], seed: 7}} />
    <Couch p={hAt(HS.couch[0], 0, HS.couch[2])} ry={PI} t={t} face={{t, sleepy: 0.8, mood: 0.2, browCol: '#3a2a1a', seed: 11}} />
  </>;
};

// ---------------------------------------------------------------- a_town: Willow Creek
/** a rake (head on the ground at local +z) */
const Rake: React.FC<{p: V3; ry: number; tip: number}> = ({p, ry, tip}) => <group position={p} rotation-y={ry}><group rotation-x={tip}>
  <Cy r={0.014} h={1.5} p={[0, 0.75, 0]} m={std('#a8784a', 0.6)} /><Bx s={[0.42, 0.03, 0.04]} p={[0, 0.02, 0.0]} m={std('#2a8a3a', 0.5)} /></group></group>;
export const TownA: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const tt = t - R.a_town;
  // a neighbour raking (N-34 lawn), two kids taking turns jumping into a leaf pile (S-12 lawn)
  const rx = 32, rz = -12.5, rake = Math.sin(tt * 4.2);
  const raker: RobloxP = {who: FOLK[0], p: [rx, 0.05, rz], ry: 0.3, t, blink: true, expr: 'smile', lean: 0.2 + 0.08 * rake, hands: {l: [rx + 0.2 + 0.25 * rake, 1.0, rz + 0.45], r: [rx + 0.05 + 0.25 * rake, 0.75, rz + 0.75], k: 1, space: 'world'}};
  const kids = [0, 1].map((i) => { const ph = ((tt + i * 0.9) % 1.8) / 1.8, jump = Math.sin(cl(ph / 0.45) * PI), x = -18 + i * 1.4 + (ph < 0.45 ? ph / 0.45 * 0.8 : 0.8) * (i ? -1 : 1);
    return {who: FOLK[3 + i], p: [x, 0.05 + 0.6 * jump, 12.5] as V3, ry: PI + (i ? 0.6 : -0.6), t, blink: true, expr: 'laugh' as const, wave: jump, waveT: t, arms: {flex: 2.6 * jump, abd: 0.6, elbow: 0.2, k: jump}} as RobloxP; });
  // Main Street shoppers: walkers on both sidewalks, a man carrying a pie, a couple at the theater
  const MX = -60, shoppers: RobloxP[] = [[-8.2, 38, -1, 6], [-7.6, 26, 1, 7], [8.0, 30, -1, 8], [7.4, 18, 1, 9], [-8.4, 14, -1, 10], [8.3, -12, 1, 11], [-7.8, -20, -1, 1]].map(([dx, z0, dir, k], i) => {
    const v = 1.25 + (i % 3) * 0.12, z = z0 - dir * v * tt; return {who: FOLK[k % FOLK.length], p: [MX + dx, 0.09, z] as V3, ry: dir > 0 ? PI : 0, t, walk: v * tt / 0.55, stride: 1, blink: true, expr: (i % 2 ? 'smile' : 'neutral') as 'smile' | 'neutral'}; });
  return <><World cam={cam} />
    {shoppers.map((c, i) => <Roblox key={'m' + i} c={c} />)}
    <Roblox c={raker} /><Rake p={[rx + 0.2 + 0.25 * rake, 0.03, rz + 0.95]} ry={0.3} tip={0} />
    {kids.map((c, i) => <Roblox key={i} c={c} />)}
    <Leaves t={t} cam={cam} n={160} r={14} />
  </>;
};
