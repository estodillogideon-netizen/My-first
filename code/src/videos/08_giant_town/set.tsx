// 08 GIANT TOWN v1 (2026-12-06) — Hollow Pines at night, the forest, the giant. One set per shot.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {HollowTown, Forest, NightSky, Mist, StreetGlows, NearLamps, SHAKE_BOX} from '../../engine/kits/hollow/town';
import {KaiHouse, PorterHouse, PorterHole, Leash, KH, kai} from '../../engine/kits/hollow/houses';
import {Giant, giantPose, type GiantP} from '../../engine/chars/giant';
import {Roblox, type RobloxP} from '../../engine/chars/roblox';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {KAI, MR_P} from './cast';
import {SHOT_STAGE} from './timeline';
import {sm, cl, PI, knockAt, HOOK_KNOCKS, doorOpen, knobAt, OPEN1, gEyes, gKnock, gOpen, gGrabHook, gWhy, giantRoot, PORTER_PORCH, LAB, gLab, type V3} from './places';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'giant_town/voice_v1.wav', bed: null};
export const useSetData = () => null;
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const R0 = (n: string) => SHOT_STAGE[n];

/** a character turned as a whole (lying in bed etc.): pitch / roll about the feet */
const Tilt: React.FC<{c: RobloxP; pitch?: number; roll?: number; pivot?: number}> = ({c, pitch = 0, roll = 0, pivot = 0}) => (
  <group position={[c.p[0], c.p[1] + pivot, c.p[2]]} rotation={[0, c.ry, 0]}><group rotation={[pitch, 0, roll]}><group position={[0, -pivot, 0]}><Roblox c={{...c, p: [0, 0, 0], ry: 0}} /></group></group></group>);
/** the trees near the giant shake as it pushes through */
const shakeNear = (gs: GiantP[], boom = 0) => (x: number, z: number) => { let a = boom * 0.035; for (const g of gs) { const [gx, gz] = giantRoot(g), d = Math.hypot(x - gx, z - gz); a += 0.11 * Math.exp(-d / 6) * (0.4 + 0.6 * (g.stride ?? 0.3)); } return a; };

/** the whole outdoor world. moonOn = the visible moon; gs = giants (for the shaking trees) */
const World: React.FC<{t: number; cam: THREE.Vector3; gs?: GiantP[]; boom?: number; kai?: Parameters<typeof KaiHouse>[0]; porter?: Parameters<typeof PorterHouse>[0] | null; mist?: number; lamps?: number}> =
  ({t, cam, gs = [], boom = 0, kai: kp = {}, porter = {}, mist = 1, lamps = 6}) => <>
    <NightSky cam={cam} /><HollowTown /><Forest t={t} shake={shakeNear(gs, boom)} /><StreetGlows /><NearLamps at={cam} n={lamps} />
    <KaiHouse t={t} {...kp} />{porter && <PorterHouse t={t} {...porter} />}<PorterHole />
    {mist > 0 && <Mist cam={cam} t={t} c={[0, 0, -62]} r={70} n={220} op={0.13 * mist} />}
    {mist > 0 && <Mist cam={cam} t={t} c={[0, 0, -8]} r={40} n={90} op={0.07 * mist} y={0.4} />}
  </>;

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
  }
  return <World t={t} cam={cam} />;
};
export const SetAfter: React.FC<P> = () => null;
void cl; void SHAKE_BOX; void giantPose; void KH;
