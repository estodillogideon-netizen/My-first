// 20 NIGHT SHIFT block F-G (46.4 - 63.8 s): Leo sneaks into the rental office (closed, early morning), finds his name on the board, the renter:
// MARGARET, 92 - Grandma. Her year in his body (her spirit swooping into his window, skateboarding, crowd-surfing, 42 trophies); he asks why;
// "Sweetie, my knees stopped working in 1999." He can't be mad.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Roblox, robloxPoint, sitHeight, type RobloxP} from '../../engine/chars/roblox';
import {Ghost, Skateboard, RenterCard, Glow, sm} from '../../engine/kits/nightshift/props';
import {Office, GranRoom, GRAN_R, nAt} from '../../engine/kits/nightshift/rooms';
import {GRANDMA, LEO, LEO_DAY, NIGHT_LEO} from './cast';
import {SHOT_REAL as R} from './timeline';
import {lipIn, chat} from './common';
import {mix} from './moves';
import {PlazaCrowd} from './crowd';
import {OF} from './beats_b';
import {LEO_WIN} from './places';
type V3 = [number, number, number];
const PI = Math.PI;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const GR = (x: number, y: number, z: number): V3 => nAt('gran', x, y, z);
const STD = new Map<string, THREE.Material>();
const std = (col: string, r = 0.5, m = 0) => { const k = col + r + m; if (!STD.has(k)) STD.set(k, new THREE.MeshStandardMaterial({color: col, roughness: r, metalness: m})); return STD.get(k)!; };
const BEAM_M = new THREE.MeshBasicMaterial({color: '#fff4d8', transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false});
const LENS_M = new THREE.MeshStandardMaterial({color: '#fff6d8', emissive: '#fff6d8', emissiveIntensity: 3});

/** a flashlight at p aimed at `to`: the body, a glowing lens, a soft beam cone and a real spot light (its target in the scene) */
export const Torch: React.FC<{p: V3; to: V3; on?: number; reach?: number}> = ({p, to, on = 1, reach = 2.6}) => {
  const tg = useMemo(() => new THREE.Object3D(), []); tg.position.set(...to);
  const d = new THREE.Vector3(to[0] - p[0], to[1] - p[1], to[2] - p[2]).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d);
  return <><primitive object={tg} />
    <group position={p} quaternion={q}>
      <mesh rotation-x={PI / 2} material={std('#2a2a30', 0.4, 0.5)}><cylinderGeometry args={[0.022, 0.018, 0.16, 12]} /></mesh>
      <mesh position={[0, 0, 0.081]} material={LENS_M}><circleGeometry args={[0.021, 16]} /></mesh>
      {on > 0 && <mesh position={[0, 0, 0.08 + reach / 2]} rotation-x={-PI / 2} material={BEAM_M} renderOrder={6}><coneGeometry args={[reach * 0.3, reach, 24, 1, true]} /></mesh>}
    </group>
    {on > 0 && <spotLight position={add(p, [d.x * 0.1, d.y * 0.1, d.z * 0.1])} target={tg} angle={0.3} penumbra={0.55} intensity={30 * on} distance={8} decay={1.3} color="#fff2d0" />}</>; };

// ================================================================ f_sneak: early morning, the office is shut; he tiptoes along the quay to its door
const DOOR: V3 = [47.27, 0.05, -11.0], SN0 = [43.4, -10.2];   // from the west, along the fronts (the linden at x 49 stays out of it)
export const Sneak: React.FC<{t: number}> = ({t}) => {
  const lt = t - R.f_sneak, u = sm(lt / 1.4), x = mix(SN0[0], DOOR[0] - 0.2, u), z = mix(SN0[1], DOOR[2], u);
  const c: RobloxP = {who: LEO_DAY, p: [x, 0.05, z], ry: Math.atan2(DOOR[0] - SN0[0], DOOR[2] - SN0[1]) - 0.1, t, walk: Math.hypot(x - SN0[0], z - SN0[1]) / 0.34, stride: 0.7, blink: true, expr: 'worried',
    lean: 0.35, body: {y: -0.07}, look: 0.6 * Math.sin(lt * 3.2), nod: 0.1, hands: {l: [0.2, 1.0, 0.3], r: [-0.2, 1.05, 0.3], k: 0.8, space: 'local'}};
  return <Roblox c={c} />; };

// ================================================================ f_list .. f_gma: inside the dark office with the flashlight
export const LEO_OF: V3 = OF(0.35, 0, -1.95);
const ROW: V3 = OF(-0.15, 1.46, -2.95);
export const OfficeF: React.FC<{t: number; shot: string}> = ({t, shot}) => {
  const hi = t > R.f_renter + 0.25 ? 4 : -1;
  let c: RobloxP, aim: V3, card: {p: V3; rot: V3} | null = null;
  if (shot === 'f_list' || shot === 'f_renter') { const lt = t - R.f_list, sweep = Math.sin(lt * 2.4) * (1 - sm((t - R.f_renter) / 0.35));
    aim = t < R.f_renter ? OF(-0.9 + 1.3 * sweep, 1.75 - 0.15 * Math.cos(lt * 3), -2.95) : add(ROW, [0.3 * sweep, 0, 0]);
    c = {who: LEO_DAY, p: LEO_OF, ry: PI + 0.15, t, blink: true, expr: hi === 4 ? 'wow' : 'worried', nod: -0.1, look: 0.25 * sweep, lean: 0.05,
      hands: {r: [-0.16, 1.2, 0.42], k: 1, space: 'local'}}; }
  else { const lt = t - R.f_card, gma = shot === 'f_gma', lift = sm((lt + 0.1) / 0.4), drop = gma ? sm((t - R.f_gma) / 0.2) : 0;
    c = {who: LEO_DAY, p: LEO_OF, ry: 0.0, t, blink: !gma, expr: gma ? 'scared' : 'worried', mouthShape: gma ? 'o' : undefined, talk: gma ? 0.85 : 0, nod: gma ? -0.05 : 0.3, lean: gma ? -0.1 : 0.08,
      hands: {l: [0.1, mix(0.93 + 0.04 * lift, 0.78, drop), 0.34], r: gma ? [-0.14, 1.02, 0.3] : [-0.2, 1.12, 0.42], k: 1, space: 'local'}};
    const hl = robloxPoint(c, 'handL'); card = {p: add(hl, [-0.1, 0.08, 0.03]), rot: [-0.15 - 0.8 * drop, 0, 0.05]};
    aim = gma ? add(robloxPoint(c, 'head'), [0, 0.05, 0.05]) : add(card.p, [0, 0, 0]); }
  const hr = robloxPoint(c, 'handR'), torchP: V3 = shot === 'f_gma' ? add(robloxPoint(c, 'handR'), [0, -0.05, 0.12]) : hr;
  return <><Office hi={hi} glow={hi === 4 ? 1.2 : 0.55} />
    <Roblox c={c} />
    <Torch p={torchP} to={aim} on={shot === 'f_gma' ? 0.1 : 1} reach={shot === 'f_gma' ? 0.6 : shot === 'f_card' ? 0.35 : 2.6} />   {/* f_gma: the torch 40 cm under his chin - 10% power (full power burnt his face white) */}
    {shot === 'f_card' && card && <pointLight position={add(card.p, [0, 0.15, 0.35])} intensity={1.6} distance={1.2} decay={1.5} color="#fff2d0" />}
    {card && <RenterCard p={card.p} rot={card.rot} s={1.7} />}
    {hi === 4 && <Glow p={add(ROW, [0.2, 0, 0.1])} s={1.6} col="#ffc83c" op={0.35} />}
  </>; };

// ================================================================ g_year: her spirit swoops over the night canal into Leo's attic window
export const YEAR = {a: [-58, 15.5, -18] as V3, b: [LEO_WIN.p[0], LEO_WIN.p[1] - 0.6, LEO_WIN.p[2] - 0.3] as V3};
export const yearAt = (t: number) => { const u = Math.min(1, Math.max(0, (t - R.g_year) / 1.8)), e = sm(u), A = YEAR.a, B = YEAR.b;
  return {p: [mix(A[0], B[0], e), mix(A[1], B[1], e) + 2.2 * Math.sin(PI * e), mix(A[2], B[2], e)] as V3, u, e}; };
export const GranFly: React.FC<{t: number}> = ({t}) => { const {p, u, e} = yearAt(t), k = sm(u / 0.1) * (1 - sm((u - 0.9) / 0.1));
  const c: RobloxP = {who: GRANDMA, p, ry: Math.atan2(YEAR.b[0] - YEAR.a[0], YEAR.b[2] - YEAR.a[2]), t, expr: 'laugh', idle: 0, blink: false, lean: 0.8 * e,
    arms: {flex: 2.4, abd: 0.5, elbow: 0.15, k: 1}, legs: {l: [-0.3, 0, 0.4], r: [-0.1, 0, 0.2], k: 1}};
  return <><Ghost c={c} k={k} op={0.55} halo={0.8} col="#a8e0ff" /><pointLight position={add(p, [0, 0.9, 0])} intensity={14 * k} distance={9} decay={1.4} color="#9fd8ff" /></>; };

// ================================================================ g_skate: Night Leo skateboards down the south quay at night
export const SK = {x0: -66, x1: -51.5, z: 8.6};
export const skateX = (t: number) => mix(SK.x0, SK.x1, (t - R.g_skate) / 0.75);
export const Skate: React.FC<{t: number}> = ({t}) => { const x = skateX(t), lt = t - R.g_skate, carve = Math.sin(lt * 7) * 0.12;
  const c: RobloxP = {who: NIGHT_LEO, p: [x, 0.18, SK.z + carve * 0.8], ry: PI / 2 + 0.55, t, idle: 0, blink: false, expr: 'grin', lean: 0.15, body: {y: -0.1, rz: carve},
    legs: {l: [0.35, 0.35, 0.6], r: [-0.2, 0.35, 0.35], k: 1}, arms: {flex: 0.4, abd: 1.2, elbow: 0.3, k: 1}};
  return <><Roblox c={c} /><Skateboard p={[x, 0.12, SK.z + carve * 0.8]} rot={[0, PI / 2, -carve]} s={1.1} /></>; };

// ================================================================ g_concert: crowd-surfing over the plaza crowd at night
export const Surf: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const lt = t - R.g_concert, z = mix(-30.5, -33.5, lt / 0.75);
  const c: RobloxP = {who: NIGHT_LEO, p: [0.4 + 0.2 * Math.sin(lt * 4), 2.15 + 0.08 * Math.sin(lt * 9), z], ry: PI, t, idle: 0, blink: false, expr: 'laugh', talk: 0.6, mouthShape: 'o',
    body: {rx: -PI / 2 + 0.1}, arms: {flex: 2.9, abd: 0.6, elbow: 0.2, k: 1}, legs: {l: [0.2, 0.25, 0.3], r: [0.1, 0.2, 0.2], k: 1}};
  return <><Roblox c={c} /><PlazaCrowd t={t} cam={cam} mood={() => 'cheer'} near={30} />
    <pointLight position={[c.p[0], c.p[1] + 1.6, c.p[2] + 0.6]} intensity={9} distance={5} decay={1.4} color="#ff8ad8" /><pointLight position={[c.p[0] + 2, 4, c.p[2] - 2]} intensity={14} distance={9} decay={1.4} color="#7ac8ff" /></>; };

// ================================================================ G: Gran's room - the trophies, Leo asks why, her knees, he can't be mad
const RK = GRAN_R.rocker, SEAT_Y = 0.58 - sitHeight(GRANDMA);
export const gmaSeat = (t: number): RobloxP => { const rock = 0.07 * Math.sin(t * 2.2);
  return {who: GRANDMA, p: GR(RK[0], SEAT_Y, RK[2]), ry: 0.35, t, sit: 1, sitFix: true, blink: true, expr: 'smile', body: {rx: -rock}, idle: 0.6,
    hands: {l: [0.12, 0.72, 0.32], r: [-0.12, 0.72, 0.32], k: 1, space: 'local'}}; };
export const LEO_GR: V3 = GR(0.45, 0, 0.85);
export const GranG: React.FC<{t: number; shot: string}> = ({t, shot}) => {
  const rock = shot === 'g_knees' || shot === 'g_mad' ? 0.03 * Math.sin(t * 2.2) : 0.07 * Math.sin(t * 2.2);
  let g = gmaSeat(t), leo: RobloxP | null = null;
  const gp = GR(RK[0], 0, RK[2]), toG = Math.atan2(gp[0] - LEO_GR[0], gp[2] - LEO_GR[2]);
  if (shot === 'g_ask') { const lt = t - R.g_ask, why = sm((lt - 0.1) / 0.25);
    leo = {who: LEO_DAY, p: LEO_GR, ry: toG, t, blink: true, expr: 'worried', talk: chat(t, 3) * 0.7, mouthShape: 'e', tilt: 0.15 * why,
      hands: {l: [0.42, 1.05 + 0.08 * why, 0.3], r: [-0.42, 1.05 + 0.08 * why, 0.3], k: why, space: 'local'}, lean: 0.05};
    g = {...g, look: 0.25, expr: 'smile'}; }
  else if (shot === 'g_knees') { const lt = t - R.g_knees, pat = Math.max(0, Math.sin((t - 60.1) * 14)) * sm((t - 60.05) / 0.1) * (1 - sm((t - 60.75) / 0.1)), lean = sm((lt - 0.6) / 0.4);
    const sh = sm((t - 61.0) / 0.2) * (1 - sm((t - 61.9) / 0.2)), kn = sm((t - 59.95) / 0.15) * (1 - sm((t - 60.75) / 0.15));
    const hk = (d: number): V3 => { const rest: V3 = [0.12 * d, 0.72, 0.32], knee: V3 = [0.13 * d, 0.58 + 0.06 * pat, 0.36], up: V3 = [0.34 * d, 0.95 + 0.12 * sh, 0.25];
      return [0, 1, 2].map((i) => mix(mix(rest[i], knee[i], kn), up[i], sh)) as V3; };
    g = {...g, ...lipIn(t, 59.45, 61.98), expr: t > 61.9 ? 'laugh' : 'smile', look: 0.3, nod: 0.08, lean: 0.18 * lean, tilt: 0.12 * Math.sin(t * 2),
      hands: {l: hk(1), r: hk(-1), k: 1, space: 'local'}};   // blended (the knee pat and the shrug used to snap the hands in one frame: a double image)
    leo = {who: LEO_DAY, p: LEO_GR, ry: toG, t, blink: true, expr: 'neutral', hands: {l: [0.15, 0.95, 0.15], r: [-0.15, 0.95, 0.15], k: 0.6, space: 'local'}}; }
  else if (shot === 'g_mad') { const lt = t - R.g_mad, sigh = sm(lt / 0.4) * (1 - sm((lt - 0.7) / 0.3)), smile = sm((lt - 0.75) / 0.25), pinch = sm((lt - 0.95) / 0.3);
    leo = {who: LEO_DAY, p: add(LEO_GR, [-0.32 * pinch, 0, -0.3 * pinch]), ry: toG, t, blink: true, expr: smile > 0.5 ? 'laugh' : 'sad', nod: 0.2 * sigh - 0.05 * smile, lean: 0.25 * pinch,
      talk: smile > 0.5 ? 0.3 : 0, mouthShape: smile > 0.5 ? 'o' : undefined, arms: sigh > 0.01 ? {flex: 0.25, abd: 0.35 + 0.25 * sigh, elbow: 0.5, k: sigh} : undefined};
    const cheek = add(robloxPoint(leo, 'head'), [-0.12, -0.04, -0.12]);
    g = {...g, expr: 'laugh', look: 0.2, lean: 0.25 * pinch, hands: pinch > 0.01 ? {l: cheek, kl: pinch, space: 'world'} : g.hands}; }
  return <><GranRoom rock={rock} shine={shot === 'g_trophy' ? 1.6 : 1} day={1} />
    {shot !== 'g_trophy' && <Roblox c={g} />}{leo && <Roblox c={leo} />}
    {shot === 'g_trophy' && <pointLight position={GR(1.2, 2.2, -0.2)} intensity={6} distance={5} decay={1.3} color="#ffe8c0" />}
  </>; };
export {LEO, PlazaCrowd};
