// 08 GIANT TOWN v1 (2026-12-06) — Hollow Pines at night, the forest, the giant. One set per shot.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {HollowTown, Forest, NightSky, Mist, StreetGlows, NearLamps, SHAKE_BOX} from '../../engine/kits/hollow/town';
import {KaiHouse, PorterHouse, PorterHole, Leash, KH, kai} from '../../engine/kits/hollow/houses';
import {Giant, GiantHand, giantPose, type GiantP} from '../../engine/chars/giant';
import {Roblox, robloxPoint, sitHeight, type RobloxP} from '../../engine/chars/roblox';
import {RDog} from '../../engine/kits/lightsout/props';
import {RCar} from '../../engine/kits/suburb/suburb';
import {Bracelet, BabyBundle, DirtFall} from './props';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {KAI, MR_P, MRS_P, MOM, P_KIDS, MOM_Y, DAD_Y} from './cast';
import {SHOT_STAGE} from './timeline';
import {sm, cl, PI, knockAt, HOOK_KNOCKS, doorOpen, knobAt, OPEN1, gEyes, gKnock, gOpen, gGrabHook, gWhy, giantRoot, PORTER_PORCH, LAB, gLab, wordsAt, type V3} from './places';
import * as Q from './places';
import {SHOT_REAL as RT} from './timeline';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'giant_town/voice_v1.wav', bed: 'giant_town/bed_v1.wav'};
export const useSetData = () => null;
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const R0 = (n: string) => SHOT_STAGE[n];

/** a character turned as a whole (lying in bed etc.): pitch / roll about the feet */
const Tilt: React.FC<{c: RobloxP; pitch?: number; roll?: number; pivot?: number}> = ({c, pitch = 0, roll = 0, pivot = 0}) => (
  <group position={[c.p[0], c.p[1] + pivot, c.p[2]]} rotation={[0, c.ry, 0]}><group rotation={[pitch, 0, roll]}><group position={[0, -pivot, 0]}><Roblox c={{...c, p: [0, 0, 0], ry: 0}} /></group></group></group>);
/** the trees near the giant shake as it pushes through */
const shakeNear = (gs: GiantP[], boom = 0) => (x: number, z: number) => { let a = boom * 0.035; for (const g of gs) { const [gx, gz] = giantRoot(g), d = Math.hypot(x - gx, z - gz); a += 0.11 * Math.exp(-d / 6) * (0.4 + 0.6 * (g.stride ?? 0.3)); } return a; };

/** the whole outdoor world. moonOn = the visible moon; gs = giants (for the shaking trees) */
const World: React.FC<{t: number; cam: THREE.Vector3; gs?: GiantP[]; boom?: number; kai?: Parameters<typeof KaiHouse>[0]; porter?: Parameters<typeof PorterHouse>[0] | null; mist?: number; lamps?: number; dawn?: boolean}> =
  ({t, cam, gs = [], boom = 0, kai: kp = {}, porter: porterIn = {}, mist = 1, lamps = 6, dawn = false}) => { const porter = porterIn && Object.keys(porterIn).length === 0 && t >= RT.m_hole && t < RT.t_flash - 0.01 || (porterIn && Object.keys(porterIn).length === 0 && t >= RT.t_never) ? null : porterIn; return <>
    {!dawn && <NightSky cam={cam} />}<HollowTown /><Forest t={t} shake={shakeNear(gs, boom)} /><StreetGlows /><NearLamps at={cam} n={lamps} />
    <KaiHouse t={t} {...kp} />{porter && <PorterHouse t={t} {...porter} />}<PorterHole />
    {mist > 0 && <Mist cam={cam} t={t} c={[0, 0, -62]} r={70} n={220} op={0.13 * mist} />}
    {mist > 0 && <Mist cam={cam} t={t} c={[0, 0, -8]} r={40} n={90} op={0.07 * mist} y={0.4} />}
    {(kp.door ?? 0) > 1.4 && t >= RT.r_eyes && t < RT.e_walk && <pointLight position={[0.15, 2.3, 11.3]} intensity={7} distance={7} decay={1.3} color="#ffcf8a" />}
  </>; };

// ---------------------------------------------------------------- story helpers (2026-12-06)
const LIGHTS_OFF = wordsAt(/off/i, 19.9, 21.2)[0] ?? RT.p_lights + 0.9, THREE_AM = wordsAt(/three/i, 34.6, 35.95)[0] ?? 35.0;
const openN = (t: number) => 1.55 * sm((t - RT.n_open - 0.15) / 0.75);
const winKai = (t: number, o: Partial<RobloxP> = {}): RobloxP => ({who: KAI, p: Q.KAI_WIN, ry: PI, t, blink: true, idle: 0.6, ...o});
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], nrm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/** Kai's red bead bracelet on his left wrist (he has worn it his whole life) */
const KaiBr: React.FC<{c: RobloxP}> = ({c}) => { const h = robloxPoint(c, 'handL'), ax = nrm(sub(h, robloxPoint(c, 'chest'))); return <Bracelet p={[h[0] - ax[0] * 0.13, h[1] - ax[1] * 0.13, h[2] - ax[2] * 0.13]} axis={ax} r={0.13} />; };
/** the same bracelet, tiny in the giant's open palm */
const PalmBracelet: React.FC<{g: GiantP}> = ({g}) => { const p = giantPose(g), Y = nrm(sub(p.wrR, p.elR)), Z0: V3 = [0, 1, 0], d = Z0[0] * Y[0] + Z0[1] * Y[1] + Z0[2] * Y[2], Z = nrm([Z0[0] - d * Y[0], Z0[1] - d * Y[1], Z0[2] - d * Y[2]]);
  return <Bracelet p={[p.wrR[0] + Y[0] * 1.25 + Z[0] * 0.3, p.wrR[1] + Y[1] * 1.25 + Z[1] * 0.3, p.wrR[2] + Y[2] * 1.25 + Z[2] * 0.3]} axis={Z} r={0.13} />; };
/** Mom (n_mom .. n_shake): rushes in from the living room, stops in front of Kai and takes him by the shoulders */
const momGrab = (t: number, kid: RobloxP, n: string): RobloxP => { const u = n === 'n_mom' ? cl((t - RT.n_mom - 0.05) / 0.45) : 1, a: V3 = [-1.3, 0.5, 14.7], b: V3 = [-0.15, 0.5, 13.35];
  const p: V3 = [a[0] + (b[0] - a[0]) * sm(u), 0.5, a[2] + (b[2] - a[2]) * sm(u)], ch = robloxPoint(kid, 'chest'), grip = sm((u - 0.6) / 0.4);
  const talk = n === 'n_dont' ? Q.talkAt(t, RT.n_dont, RT.n_please) : n === 'n_please' ? Q.talkAt(t, RT.n_please, RT.n_bulge) : 0;
  return {who: MOM, p, ry: u < 0.7 ? PI / 2 + 0.6 : 0, t, walk: u * 1.6 / 0.42, stepLen: 0.42, stride: u < 1 ? 1 - sm((u - 0.8) / 0.2) : 0, expr: n === 'n_please' ? 'angry' : 'scared', blink: true, talk,
    look: n === 'n_bulge' || n === 'n_shake' ? -0.9 * sm((t - Q.BIG_KNOCK) / 0.25) : 0, nod: 0.25,
    hands: {l: [ch[0] + 0.21, ch[1] + 0.12, ch[2] - 0.02], r: [ch[0] - 0.21, ch[1] + 0.12, ch[2] - 0.02], k: grip, space: 'world'}}; };
/** Mom behind Kai in the hall, dropping to her knees (k 0..1; the floor hides her shins) */
const kneelMom = (t: number, k: number, n = ''): RobloxP => ({who: MOM, p: [Q.MOM_DOOR[0], 0.5 - 0.55 * k, Q.MOM_DOOR[2]], ry: PI, t, expr: n === 't_scream' ? 'scared' : 'sad', blink: n !== 't_scream', nod: 0.15 - 0.3 * k,
  talk: n === 't_found' ? Q.talkAt(t, RT.t_found, RT.t_flash) : n === 't_scream' ? 0.55 + 0.35 * Math.abs(Math.sin(t * 9)) : 0,
  hands: n === 't_scream' ? {r: [0.25, 1.3, 11.85], k: sm((t - RT.t_scream - 0.1) / 0.3), space: 'world'} : undefined});
/** the Porters inside their house (house-local): held up at the back windows, or hiding behind the sofa */
const Fam: React.FC<{t: number; hide?: boolean}> = ({t, hide}) => {
  if (hide) { const sit = (who: string, p: V3, o: Partial<RobloxP> = {}): RobloxP => ({who, p: [p[0], p[1] - sitHeight(who) + 0.12, p[2]], ry: PI, t, sit: 1, sitFix: true, expr: 'scared', blink: true, idle: 0.4, ...o});
    return <><Roblox c={sit(MR_P, Q.HIDE.mr, {look: 0.3})} /><Roblox c={sit(MRS_P, Q.HIDE.mrs)} />{P_KIDS.map((k, i) => <Roblox key={k} c={sit(k, Q.HIDE.kids[i], {look: (i - 1) * 0.3})} />)}
      <RDog p={Q.HIDE.dog} ry={PI} wag={0} fur="#c8894a" collar="#c8282c" glow={0.2} /></>; }
  const bang = (x: number, y: number, ph: number): {l: V3; r: V3; k: number; space: 'world'} => ({l: [x - 0.28, y, 4.6 - 0.06 * Math.max(0, Math.sin(t * 12 + ph))], r: [x + 0.28, y + 0.05, 4.6 - 0.06 * Math.max(0, Math.sin(t * 12 + ph + 1.6))], k: 1, space: 'world'});
  return <><Roblox c={{who: MR_P, p: Q.FAM.mr, ry: 0, t, expr: 'scared', blink: true, talk: 0.6, hands: bang(-2.75, 5.0, 0)}} />
    <Roblox c={{who: MRS_P, p: Q.FAM.mrs, ry: 0, t, expr: 'scared', blink: true, talk: 0.5, hands: bang(-2.65, 2.05, 2)}} />
    {P_KIDS.map((k, i) => <Roblox key={k} c={{who: k, p: Q.FAM.kids[i], ry: 0, t, expr: i === 2 ? 'sad' : 'scared', blink: true, hands: i === 1 ? bang(2.85, 2.3, 4) : undefined}} />)}
    <pointLight position={[0, 4.9, 3.4]} intensity={5} distance={5} decay={1.4} color="#a8b8e8" /><pointLight position={[0, 1.9, 3.4]} intensity={5} distance={5} decay={1.4} color="#a8b8e8" />
    <RDog p={Q.FAM.dog} ry={PI / 2} wag={t * 3} look={0.35 * Math.sin(t * 8)} fur="#c8894a" collar="#c8282c" glow={0.2} /></>;
};
/** t_inside: the giant's eye at the Porters' front window (before) */
const insideG = (t: number): GiantP => ({p: [3.3, 0, -5.5], ry: PI, t, crouch: 0.95, lean: 0.8, kneel: 0.5, head: [0.12 * Math.sin(t * 0.8), -0.4, 0.1], eyes: 1.4, breath: 1, jaw: 0.08});
/** twelve years ago: the forest lane, the baby giant, the red car */
const Flashback: React.FC<{t: number; cam: THREE.Vector3; n: string}> = ({t, cam, n}) => {
  const y = (x: number, z: number) => Q.fbY(x, z), shrink = n === 't_small' ? 1 - sm((t - Q.SHRINK) / 0.22) : n === 't_keep' ? 0 : 1, g = Q.gBaby(t, 0.45 * Math.max(0.001, shrink));
  const walk = n === 't_flash' ? Math.max(0, t - RT.t_flash + 0.6) * 1.1 : 2.2, mz = -93 - walk, dz = -92.6 - walk;
  const mp: V3 = n === 't_keep' || n === 't_small' ? [-9.0, y(-9.0, -98.8), -98.8] : [-8.8, y(-8.8, mz), mz], dp: V3 = n === 't_keep' ? [-8.3, y(-8.3, -98.3), -98.3] : [-9.9, y(-9.9, dz), dz];
  const mry = n === 't_flash' ? PI : n === 't_car' ? PI + 0.9 : -2.0, mom: RobloxP = {who: MOM_Y, p: mp, ry: mry, t, walk: n === 't_flash' ? walk / 0.45 : 0, stepLen: 0.45, stride: n === 't_flash' ? 1 : 0, blink: true,
    expr: n === 't_keep' ? 'smile' : n === 't_small' ? 'worried' : 'wow', hands: n === 't_small' ? {r: [mp[0] - 0.55, mp[1] + 1.45, mp[2] - 0.45], k: sm((t - RT.t_small) / 0.3), space: 'world'} : undefined};
  const momB = n === 't_keep' ? (() => { const c = robloxPoint({...mom, hands: undefined}, 'chest'), f: V3 = [Math.sin(mry) * 0.24, 0, Math.cos(mry) * 0.24]; return {c, f}; })() : null;
  const momH: RobloxP = momB ? {...mom, hands: {l: [momB.c[0] + momB.f[0] + 0.1, momB.c[1] - 0.12, momB.c[2] + momB.f[2]], r: [momB.c[0] + momB.f[0] - 0.1, momB.c[1] - 0.12, momB.c[2] + momB.f[2]], k: 1, space: 'world'}} : mom;
  const dad: RobloxP = {who: DAD_Y, p: dp, ry: n === 't_keep' ? -2.0 : mry, t, walk: n === 't_flash' ? walk / 0.5 : 0, stepLen: 0.5, stride: n === 't_flash' ? 1 : 0, blink: true, expr: n === 't_keep' ? 'smile' : 'wow',
    hands: {r: [dp[0] - 0.15, dp[1] + 1.05, dp[2] + 0.25], k: n === 't_keep' ? 0 : 1, space: 'world'}};
  const lamp = robloxPoint(dad, 'handR'), glowEye = n === 't_keep' && t > RT.t_keep + 0.55 && t < RT.t_keep + 0.75 ? 1 : 0;
  return <><World t={t} cam={cam} gs={[g]} mist={1.2} lamps={2} />{shrink > 0.002 && <Giant g={g} />}
    {n === 't_small' && <pointLight position={[Q.BABY_P[0], y(Q.BABY_P[0], Q.BABY_P[2]) + 1.5, Q.BABY_P[2]]} intensity={80 * sm((t - RT.t_small - 0.1) / 0.4) * (1 - sm((t - Q.SHRINK - 0.1) / 0.3))} distance={14} decay={1.3} color="#fff0b0" />}
    {(n === 't_small' && shrink < 0.5) && <BabyBundle p={[Q.BABY_P[0] + 0.6, y(Q.BABY_P[0], Q.BABY_P[2]) + 0.15, Q.BABY_P[2] + 0.4]} ry={0.8} tilt={0.0} />}
    {momB && <BabyBundle p={[momB.c[0] + momB.f[0] * 1.2, momB.c[1] - 0.1, momB.c[2] + momB.f[2] * 1.2]} ry={mry + 0.6} tilt={-0.45} glow={glowEye} />}
    <RCar p={[-6.6, y(-6.6, -97.5), -97.5]} ry={0.25} col="#c8423a" />
    <Roblox c={momH} /><Roblox c={dad} />
    {n !== 't_keep' && <><mesh position={[lamp[0], lamp[1] - 0.12, lamp[2]]}><boxGeometry args={[0.12, 0.18, 0.12]} /><meshStandardMaterial color="#fff2c0" emissive="#ffd070" emissiveIntensity={3} /></mesh>
      <pointLight position={[lamp[0], lamp[1], lamp[2]]} intensity={12} distance={12} decay={1.4} color="#ffc070" /></>}</>;
};

export const SetBefore: React.FC<P> = ({f, cam}) => {
  const t = f / 30, n = shotAt(f).name;
  if (LAB) { const g = gLab(t); return <><World t={t} cam={cam} gs={[g]} porter={null} /><Giant g={g} /><pointLight position={[cam.x, cam.y + 2, cam.z]} intensity={60} distance={60} decay={1.2} color="#c8d4ff" /></>; }
  switch (n) {
    // ---------------------------------------------------------------- HOOK
    case 'h_town': return <World t={t} cam={cam} />;
    case 'h_eyes': { const g = gEyes(t); return <><World t={t} cam={cam} gs={[g]} /><Giant g={g} /></>; }
    case 'h_knock': { const g = gKnock(t), k = knockAt(t, HOOK_KNOCKS); return <><World t={t} cam={cam} gs={[g]} kai={{doorShake: 0.025 * k, porchL: 1 - 0.5 * k * (Math.sin(t * 90) > 0 ? 1 : 0), shake: 0.006 * k}} /><Giant g={g} /></>; }
    case 'h_clock': { const kid: RobloxP = {who: KAI, p: kai([-5.15, 4.2, -1.55]), ry: PI, t, expr: 'sleep', idle: 0.3};
      return <><World t={t} cam={cam} kai={{clock: t < 2.13 ? '2:59' : '3:00', hall: 0, bed: 0.25}} mist={0} lamps={3} /><Tilt c={kid} pitch={-PI / 2} />
        <mesh position={kai([-5.15, 4.38, -2.0])} castShadow receiveShadow><boxGeometry args={[1.3, 0.12, 1.5]} /><meshStandardMaterial color="#2a4a8a" roughness={0.95} /></mesh></>; }
    case 'h_open': { const g = gOpen(t), a = doorOpen(t), hold = 1 - sm((t - OPEN1 + 0.25) / 0.2), kn = knobAt(a);
      const kid: RobloxP = {who: KAI, p: [-0.2, 0.5, 13.0], ry: PI, t, expr: t > OPEN1 - 0.1 ? 'scared' : 'worried', blink: true, nod: -0.25 * sm((t - OPEN1) / 0.3),
        hands: {l: [kn[0], kn[1], kn[2] + 0.05], k: hold, space: 'world'}};
      return <><World t={t} cam={cam} gs={[g]} kai={{door: a, hall: 1, bed: 0}} /><Giant g={g} /><Roblox c={kid} /></>; }
    case 'h_dont': { const g = gGrabHook(t), grip = sm((t - R0('h_dont') - 1.0) / 0.4); return <><World t={t} cam={cam} gs={[g]} porter={{lights: 0, shake: 0.03 * grip, t}} /><Mist cam={cam} t={t} c={[0, 0, -40]} r={18} n={80} op={0.22} col="#9fb2dc" y={7} /><Giant g={g} /></>; }
    case 'h_gone': return <><World t={t} cam={cam} porter={null} mist={0.3} /><Leash t={t} /></>;
    case 'h_why': { const g = gWhy(t); return <><World t={t} cam={cam} gs={[g]} porter={null} /><Giant g={g} /></>; }
    // ---------------------------------------------------------------- THE PORTERS (last week)
    case 'p_porter': { const u = t - R0('p_porter'), turn = sm((u - 0.5) / 0.5);
      const mr: RobloxP = {who: MR_P, p: PORTER_PORCH, ry: PI * 0 + 0.0 - turn * 2.6, t, expr: turn > 0.5 ? 'worried' : 'neutral', blink: true, look: -0.6 * turn};
      return <><World t={t} cam={cam} /><Roblox c={mr} /></>; }
    case 'p_lock': { const u = t - R0('p_lock'), ch = sm((u - 0.15) / 0.35), back = sm((u - 0.75) / 0.35);
      const mr: RobloxP = {who: MR_P, p: [0.05, 0.5, -12.75 + 0.22 * back], ry: back > 0.5 ? PI : 0, t, expr: back > 0.3 ? 'scared' : 'worried', blink: true,
        hands: back > 0.5 ? undefined : {r: [0.24 - 0.12 * ch, 2.12, -12.33], l: [-0.12, 1.5, -12.3], k: 1, space: 'world'}};
      return <><World t={t} cam={cam} porter={{lights: 1, t}} /><Roblox c={mr} /></>; }
    // ---------------------------------------------------------------- I watched from my window
    case 'k_window': { const kid = winKai(t, {expr: 'worried', look: -0.15}); return <><World t={t} cam={cam} kai={{bed: 0.3, hall: 0, porchL: 0.6}} /><Roblox c={kid} /><KaiBr c={kid} /></>; }
    case 'f_boom1': { const g = Q.gDeep(t); return <><World t={t} cam={cam} gs={[g]} boom={Q.boomAt(t)} kai={{bed: 0.3, hall: 0}} /><Giant g={g} /></>; }
    case 'f_boom2': { const b = Q.boomAt(t); return <World t={t} cam={cam} boom={b} porter={{lights: 1, shake: 0.03 * b, t}} kai={{bed: 0.3, hall: 0}} />; }
    case 'f_boom3': { const b = Q.boomAt(t), kid = winKai(t, {expr: 'scared', nod: -0.25 * b, lean: -0.08 * b}); return <><World t={t} cam={cam} boom={b} kai={{bed: 0.3, hall: 0, shake: 0.01 * b, t}} /><Roblox c={kid} /><KaiBr c={kid} /></>; }
    case 'f_shake': { const g = Q.gDeep(t); return <><World t={t} cam={cam} gs={[g]} boom={0.35 + 0.25 * Math.abs(Math.sin(t * 3.1))} kai={{bed: 0.3, hall: 0}} /><Giant g={g} /></>; }
    // ---------------------------------------------------------------- it walks out and knocks at the Porters'
    case 'g_out': { const g = Q.gOut(t); return <><World t={t} cam={cam} gs={[g]} boom={0.25} kai={{bed: 0.3, hall: 0}} /><Giant g={g} /></>; }
    case 'g_walk': { const g = Q.gWalk(t); return <><World t={t} cam={cam} gs={[g]} kai={{bed: 0.3, hall: 0}} /><Giant g={g} /></>; }
    case 'g_stop': { const g = Q.gStop(t); return <><World t={t} cam={cam} gs={[g]} kai={{bed: 0.3, hall: 0}} /><Giant g={g} /></>; }
    case 'g_knock': { const g = Q.gKnockP(t), k = knockAt(t, Q.P_KNOCKS); return <><World t={t} cam={cam} gs={[g]} porter={{lights: 1, shake: 0.012 * k, t}} kai={{bed: 0.3, hall: 0}} /><Giant g={g} /></>; }
    case 'p_lights': { const g = Q.gWaitP(t), off = 1 - sm((t - LIGHTS_OFF) / 0.06);
      return <><World t={t} cam={cam} gs={[g]} porter={{lights: off, t}} kai={{bed: 0.12, hall: 0}} /><Giant g={g} /></>; }
    case 'p_hide': { const g = Q.gWaitP(t); return <><World t={t} cam={cam} gs={[g]} porter={{lights: 0, t, children: <Fam t={t} hide />}} mist={0.4} /><Giant g={g} />
      <pointLight position={Q.pHeld(0, [-2.6, 2.6, -3.2])} intensity={14} distance={9} decay={1.4} color="#8ea8e8" /></>; }
    case 'g_wait': { const g = Q.gWaitP(t); return <><World t={t} cam={cam} gs={[g]} porter={{lights: 0, t}} kai={{bed: 0.12, hall: 0}} /><Giant g={g} /></>; }
    case 'g_grab': case 'g_pull': case 'p_mr': case 'p_mrs': case 'p_kids': case 'p_dog': {
      const g = Q.gGrab(t), L = Q.liftAt(t), sw = Q.holdSway(t), grip = sm((t - RT.g_grab - 0.3) / 0.6), pull = t > RT.g_pull ? 1 : 0, rumble = pull * (1 - sm((t - RT.g_pull - 1.0) / 0.4));
      return <><World t={t} cam={cam} gs={[g]} boom={0.6 * rumble} kai={{bed: 0.12, hall: 0}}
        porter={{lights: 0, t, lift: L, tilt: [0.02 * sw, 0.03 * sw], shake: 0.02 * grip * (1 - pull) + 0.035 * rumble, children: n === 'g_grab' ? null : <Fam t={t} />}} /><Giant g={g} />
        {n === 'g_pull' && <DirtFall t={t - RT.g_pull - 0.15} lift={L} />}
        {n !== 'g_grab' && n !== 'g_pull' && <pointLight position={[0, 6 + L, -27]} intensity={30} distance={22} decay={1.2} color="#9fb2e8" />}
        {n === 'p_dog' && <pointLight position={Q.pHeld(t, [6.6, 2.3, 0])} intensity={9} distance={5} decay={1.4} color="#b8c8f0" />}</>; }
    case 'k_gasp': { const base = winKai(t, {expr: 'scared'}), hd = robloxPoint(base, 'head'), kid: RobloxP = {...base, hands: {l: [hd[0] - 0.07, hd[1] - 0.14, hd[2] - 0.2], r: [hd[0] + 0.07, hd[1] - 0.14, hd[2] - 0.2], k: sm((t - RT.k_gasp) / 0.2), space: 'world'}};
      return <><World t={t} cam={cam} kai={{bed: 0.3, hall: 0}} porter={null} /><Roblox c={kid} /><KaiBr c={kid} /></>; }
    // ---------------------------------------------------------------- the morning: just a hole
    case 'm_hole': case 'm_top': { const kid: RobloxP = {who: KAI, p: [1.1, 0, -7.55], ry: PI + 0.15, t, expr: 'sad', blink: true, nod: 0.35, idle: 0.6};
      return <><World t={t} cam={cam} porter={null} mist={n === 'm_top' ? 0.1 : 0.5} lamps={0} kai={{bed: 0, hall: 0, porchL: 0}} dawn /><Leash t={t} /><Roblox c={kid} /><KaiBr c={kid} /></>; }
    case 'm_leash': { const u = t - RT.m_leash, base: RobloxP = {who: KAI, p: [2.45, 0, -6.25], ry: PI, t, expr: 'sad', blink: true, nod: 0.3}, kid: RobloxP = {...base, hands: {l: [2.62, 0.62, -6.8], k: sm((u - 0.35) / 0.5), space: 'world'}};
      return <><World t={t} cam={cam} porter={null} mist={0.5} lamps={0} kai={{bed: 0, hall: 0, porchL: 0}} dawn /><Leash t={t} /><Roblox c={kid} /><KaiBr c={kid} /></>; }
    // ---------------------------------------------------------------- last night, 3 AM: our door
    case 'n_house': return <World t={t} cam={cam} kai={{bed: 0, hall: 0, porchL: 0.7}} />;
    case 'n_clock': { const kid: RobloxP = {who: KAI, p: kai([-5.15, 4.2, -1.55]), ry: PI, t, expr: 'worried', blink: true, idle: 0.2, look: 0.25};
      return <><World t={t} cam={cam} kai={{clock: t < THREE_AM ? '2:59' : '3:00', hall: 0, bed: 0.2}} mist={0} lamps={3} /><Tilt c={kid} pitch={-PI / 2} />
        <mesh position={kai([-5.15, 4.38, -2.0])} castShadow receiveShadow><boxGeometry args={[1.3, 0.12, 1.5]} /><meshStandardMaterial color="#2a4a8a" roughness={0.95} /></mesh></>; }
    case 'n_knock': { const k = knockAt(t, Q.KNOCKS2); return <World t={t} cam={cam} kai={{hall: 0.55, bed: 0, porchL: 1, doorShake: 0.03 * k, shake: 0.004 * k, t}} mist={0} lamps={3} />; }
    case 'n_our': { const kid: RobloxP = {who: KAI, p: Q.KAI_TOP, ry: PI, t, expr: 'scared', blink: true, nod: 0.4, hands: {r: [1.42, 4.45, 20.75], k: 1, space: 'world'}};
      return <><World t={t} cam={cam} kai={{hall: 0.55, bed: 0}} mist={0} lamps={3} /><Roblox c={kid} /><KaiBr c={kid} /></>; }
    case 'n_mom': case 'n_dont': case 'n_please': case 'n_think': case 'n_bulge': case 'n_shake': {
      const big = Q.decayAt(t, [Q.BIG_KNOCK], 3), trem = n === 'n_shake' ? 0.5 + 0.5 * Math.sin(t * 9) : 0, sh = Math.max(big, trem * 0.6);
      const kid: RobloxP = {who: KAI, p: [-0.1, 0.5, 14.15], ry: PI, t, expr: n === 'n_think' ? 'worried' : 'scared', blink: true, look: n === 'n_think' ? 0.35 * sm((t - RT.n_think) / 0.4) : 0, nod: n === 'n_think' ? 0.1 : 0};
      const m = momGrab(t, kid, n);
      return <><World t={t} cam={cam} kai={{hall: 0.6 * (1 - 0.6 * sh * (Math.sin(t * 47) > 0 ? 1 : 0)), bed: 0, doorShake: 0.09 * big, shake: 0.03 * sh, t}} mist={0} lamps={3} /><Roblox c={kid} /><KaiBr c={kid} /><Roblox c={m} /></>; }
    case 'n_knob': { const a = 0, kn = knobAt(a), kid: RobloxP = {who: KAI, p: [-0.2, 0.5, 13.0], ry: PI, t, expr: 'worried', blink: true, hands: {l: [kn[0], kn[1], kn[2] + 0.05], k: sm((t - RT.n_knob - 0.2) / 0.5), space: 'world'}};
      return <><World t={t} cam={cam} kai={{hall: 0.6, bed: 0}} mist={0} lamps={3} /><Roblox c={kid} /><KaiBr c={kid} /></>; }
    case 'n_open': { const a = openN(t), kn = knobAt(a), hold = 1 - sm((t - RT.n_open - 0.8) / 0.25), g = Q.gTall(t);
      const kid: RobloxP = {who: KAI, p: [-0.2, 0.5, 13.0], ry: PI, t, expr: a > 1 ? 'scared' : 'worried', blink: true, nod: -0.35 * sm((t - RT.n_open - 0.7) / 0.5), hands: {l: [kn[0], kn[1], kn[2] + 0.05], k: hold, space: 'world'}};
      return <><World t={t} cam={cam} gs={[g]} kai={{door: a, hall: 1, bed: 0}} /><Giant g={g} /><Roblox c={kid} /><KaiBr c={kid} /></>; }
    // ---------------------------------------------------------------- the giant at the door
    case 'r_tall': case 'r_eyes': case 'r_teeth': case 'r_claw': case 'r_me': case 'r_stop': case 'r_sniff': case 'r_cry': case 't_never': {
      const g = n === 'r_tall' ? Q.gTall(t) : n === 'r_eyes' ? Q.gDoor(t, {beam: sm((t - RT.r_eyes - 0.1) / 0.3), eyes: 1.6}) : n === 'r_teeth' ? Q.gDoor(t, {jaw: 0.1 + 0.8 * sm((t - RT.r_teeth - 0.1) / 0.9), head: [0, -0.1, 0]})
        : n === 'r_sniff' ? Q.gSniff(t) : n === 'r_cry' || n === 't_never' ? Q.gCry(t) : Q.gClaw(t);
      const back = n === 'r_me' || n === 'r_stop' ? sm((t - RT.r_me) / 0.5) : 0, cry = n === 'r_cry' || n === 't_never';
      const kid: RobloxP = {who: KAI, p: [-0.1, 0.5, 12.65 + 0.2 * back], ry: PI, t, expr: cry ? 'sad' : 'scared', blink: true, lean: -0.18 * back, nod: n === 'r_tall' ? -0.5 : n === 'r_eyes' ? -0.45 : -0.15, tilt: n === 'r_sniff' ? 0.1 * Math.sin(t * 13) : 0};
      const mom: RobloxP = {who: MOM, p: [-0.95, 0.5, 14.6], ry: PI + 0.3, t, expr: 'scared', blink: true};
      return <><World t={t} cam={cam} gs={[g]} mist={n === 'r_tall' || n === 't_never' ? 0.35 : 1} kai={{door: 1.55, hall: 1, bed: 0, porchL: 1}} /><Giant g={g} /><Roblox c={kid} /><KaiBr c={kid} />{n !== 'r_tall' && <Roblox c={n === 't_never' ? kneelMom(t, 1) : mom} />}</>; }
    // ---------------------------------------------------------------- the bracelet
    case 'b_claw': case 'b_mine': case 't_baby': case 't_hand': { const open = n === 'b_claw' ? sm((t - RT.b_claw - 0.15) / 0.7) : 1, g = Q.gPalm(t, open);
      const lift = n === 'b_mine' ? sm((t - RT.b_mine - 0.2) / 0.6) : 0;
      const kid: RobloxP = {who: KAI, p: Q.KAI_PORCH, ry: PI, t, expr: n === 'b_mine' ? 'wow' : 'sad', blink: true, nod: 0.45, hands: lift > 0 ? {l: [0.5, 1.5, 9.55], k: lift, space: 'world'} : undefined};
      return <><World t={t} cam={cam} gs={[g]} kai={{door: 1.55, hall: 1, bed: 0, porchL: 1}} /><Giant g={g} /><PalmBracelet g={g} /><pointLight position={[0.6, 2.5, 8.9]} intensity={5} distance={4} decay={1.4} color="#ffd9a0" /><Roblox c={kid} /><KaiBr c={kid} />{n !== 'b_claw' && n !== 'b_mine' && <Roblox c={kneelMom(t, 1)} />}</>; }
    // ---------------------------------------------------------------- the truth
    case 't_knees': case 't_found': case 't_scream': { const k = n === 't_knees' ? sm((t - RT.t_knees - 0.35) / 0.45) : 1, m = kneelMom(t, k, n), g = Q.gPalm(t, 1);
      const kid: RobloxP = {who: KAI, p: Q.KAI_PORCH, ry: n === 't_scream' ? PI : PI - 0.5 * sm((t - RT.t_knees - 0.3) / 0.5), t, expr: 'sad', blink: true, look: n === 't_scream' ? 0 : 0.7};
      return <><World t={t} cam={cam} gs={[g]} kai={{door: 1.55, hall: 1, bed: 0, porchL: 1}} /><Giant g={g} /><PalmBracelet g={g} /><Roblox c={kid} /><KaiBr c={kid} /><Roblox c={m} /></>; }
    case 't_flash': case 't_car': case 't_small': case 't_keep': return <Flashback t={t} cam={cam} n={n} />;
    case 't_inside': { const g = insideG(t); return <><World t={t} cam={cam} gs={[g]} porter={{lights: 1, t}} mist={0.4} /><Giant g={g} /></>; }
    case 't_me': { const g = Q.gPalm(t, 1), kid: RobloxP = {who: KAI, p: Q.KAI_PORCH, ry: PI, t, expr: 'sad', blink: true, nod: -0.25};
      return <><World t={t} cam={cam} gs={[g]} kai={{door: 1.55, hall: 1, bed: 0, porchL: 1}} /><Giant g={g} /><Roblox c={kid} /><KaiBr c={kid} /></>; }
    case 't_grow': { const g = Q.gPalm(t, 1), u = t - RT.t_grow, kid: RobloxP = {who: KAI, p: Q.KAI_PORCH, ry: PI, t, expr: u > 1.2 ? 'wow' : 'scared', blink: true, nod: 0.3,
        hands: {l: [0.62, 1.2, 9.68], r: [0.08, 1.2, 9.68], k: sm(u / 0.4), space: 'world'}}, gr = 0.07 + 0.15 * sm((u - 0.35) / 1.4);
      const hl = robloxPoint(kid, 'handL'), hr = robloxPoint(kid, 'handR');
      return <><World t={t} cam={cam} gs={[g]} kai={{door: 1.55, hall: 1, bed: 0, porchL: 1}} /><Giant g={g} /><Roblox c={kid} /><KaiBr c={kid} />
        <GiantHand p={[hl[0], hl[1] - 0.05, hl[2] - 0.02]} rot={[-1.25, 0, -0.15]} s={gr} curl={0.35 + 0.2 * Math.sin(u * 3)} side={1} /><GiantHand p={[hr[0], hr[1] - 0.05, hr[2] - 0.02]} rot={[-1.25, 0, 0.15]} s={gr} curl={0.35 + 0.2 * Math.sin(u * 3 + 1)} side={-1} /></>; }
    // ---------------------------------------------------------------- the end
    case 'e_walk': { const g = Q.gLeave(t), w = Math.max(0, t - Q.E_WALK0) * 2.0, KS = 2.2, kp: V3 = [-3.6, 0, 0.6 - w], wr = giantPose(g).wrR;
      const kid: RobloxP = {who: KAI, p: [0, 0, 0], ry: PI, t, walk: w / (0.5 * KS), stepLen: 0.5, stride: 1, expr: 'smile', hands: {l: [(wr[0] - kp[0]) / KS, (wr[1] - 0.25) / KS, (wr[2] - kp[2]) / KS], k: 1, space: 'world'}};
      const mom: RobloxP = {who: MOM, p: [-1.6, 0.5, 9.4], ry: PI, t, expr: 'sad', blink: true, hands: {r: [-1.75, 1.2, 9.1], k: 0.5, space: 'world'}};
      return <><World t={t} cam={cam} gs={[g]} kai={{door: 1.55, hall: 1, bed: 0, porchL: 1}} /><Giant g={g} /><group position={kp} scale={KS}><Roblox c={kid} /><KaiBr c={kid} /></group><Roblox c={mom} /></>; }
    case 'e_town': return <World t={t} cam={cam} kai={{door: 1.55, hall: 1, bed: 0, porchL: 1}} />;
    case 'e_eyes': { const g0 = Q.gEnd(t, 0), g1 = Q.gEnd(t, 1); return <><World t={t} cam={cam} gs={[g0, g1]} /><Giant g={g0} /><Giant g={g1} /></>; }
    case 'e_knock': { const g0 = Q.gKnockE(t, 0), g1 = Q.gKnockE(t, 1), p1 = giantPose(g1), ax: V3 = [p1.wrL[0] - p1.elL[0], p1.wrL[1] - p1.elL[1], p1.wrL[2] - p1.elL[2]], al = Math.hypot(...ax) || 1;
      return <><World t={t} cam={cam} gs={[g0, g1]} lamps={6} /><Giant g={g0} /><Giant g={g1} />
        <Bracelet p={[p1.wrL[0] - ax[0] / al * 0.55, p1.wrL[1] - ax[1] / al * 0.55, p1.wrL[2] - ax[2] / al * 0.55]} axis={[ax[0] / al, ax[1] / al, ax[2] / al]} r={0.42} />
        <pointLight position={[Q.E_DOOR[0], 2.9, Q.E_DOOR[2] + 1.2]} intensity={10} distance={10} decay={1.5} color="#ffd08a" /></>; }
  }
  return <World t={t} cam={cam} />;
};
export const SetAfter: React.FC<P> = () => null;
void cl; void SHAKE_BOX; void giantPose; void KH;
