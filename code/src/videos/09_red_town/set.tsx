// 09 RED TOWN v1 (2026-12-08) — Ambervale at sunset / night, the forest, HIM. One set per shot.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {RedTown, RForest, DuskSky, RMist, RGlows, RLamps, SirenGlow, C, EDGE} from '../../engine/kits/redtown/town';
import {NightSky} from '../../engine/kits/hollow/town';
import {KaiHouse, type KaiHouseP} from '../../engine/kits/hollow/houses';
import {RedCoat} from '../../engine/chars/redcoat';
import {Roblox, type RobloxP} from '../../engine/chars/roblox';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {KAI, GIRL} from './cast';
import {SHOT_REAL as RT} from './timeline';
import {AppleCrate, HandPrint, Drips, Stool, BedroomDoor, Log, PrintField, BloodDrop, Bench, HairLeaves, Strip, Blob, DripFall} from './props';
import {HungCoat, LooseMask} from '../../engine/chars/redcoat';
import {robloxPoint} from '../../engine/chars/roblox';
import {RDog} from '../../engine/kits/lightsout/props';
import * as Q from './places';
import {todOf} from './look';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'red_town/voice_v1.wav', bed: 'red_town/bed_v1.wav'};
export const useSetData = () => null;
/** supersampled shots (engine: canvas pixel ratio): the drone over the town shimmers at 1x (fence pickets, trims, far windows) */
export const SSAA: Record<string, number> = {h_town: 2};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

/** no red in Kai's house either (the rusty coat on the hooks, the hall rug, the desk chair) */
const KAI_TINT: Record<string, string> = {'paint:#b5543c': '#5a6248', krug: '#a88a3a', 'paint:#e0453a': '#d8b040', door: '#3a4a3a'};
/** the whole outdoor world for a time of day. lamps = street lights on (0..1); mist = ground fog amount */
const World: React.FC<{t: number; cam: THREE.Vector3; tod: Tod; kai?: KaiHouseP; lamps?: number; mist?: number; siren?: number; moon?: number}> = ({t, cam, tod, kai = {}, lamps, mist = 1, siren = 0, moon = 1}) => {
  const eve = tod === 'rbxeve', lk = lamps ?? (eve ? 0.75 : 1);
  return <>
    {eve ? <DuskSky cam={cam} /> : <NightSky cam={cam} moon={moon} />}
    <RedTown /><RForest /><RGlows k={lk} /><RLamps at={cam} n={6} k={lk} />
    <KaiHouse t={t} hall={1} bed={0.5} porchL={1} tint={KAI_TINT} {...kai} />
    {mist > 0 && <RMist cam={cam} t={t} r={210} r0={EDGE.r + 8} n={260} op={(eve ? 0.09 : 0.14) * mist} col={eve ? '#b08a9a' : '#6a7aa8'} />}
    {mist > 0 && <RMist cam={cam} t={t} r={EDGE.r + 4} n={90} op={(eve ? 0.04 : 0.08) * mist} col={eve ? '#c09aa0' : '#7a88b0'} y={0.3} />}
    {siren > 0 && <SirenGlow t={t} on={siren} />}
  </>; };
void C;
/** v2: the townspeople in a shot (places.townAt) */
const Folk: React.FC<{t: number; n: string}> = ({t, n}) => <>{Q.townAt(t, n).map((c, i) => <Roblox key={i} c={c} />)}</>;

export const SetBefore: React.FC<P> = ({f, cam}) => {
  const t = f / 30, n = shotAt(f).name, tod = todOf(n);
  switch (n) {
    // ---------------------------------------------------------------- HOOK
    case 'h_town': case 'h_sign': case 'h_stop': return <><World t={t} cam={cam} tod={tod} /><Folk t={t} n={n} /></>;
    case 'h_him': return <><World t={t} cam={cam} tod={tod} mist={1.4} moon={0} /><RedCoat c={Q.himHook(t)} />
      <pointLight position={[Q.HIM_SPOT[0] + 2, 6, Q.HIM_SPOT[2] + 6]} intensity={30} distance={16} decay={1.4} color="#8aa0e8" />
      <pointLight position={[Q.HIM_SPOT[0] - 1, 9, Q.HIM_SPOT[2] - 11]} intensity={60} distance={30} decay={1.3} color="#5a78c8" />
      <pointLight position={[Q.HIM_SPOT[0] + 7, 4, Q.HIM_SPOT[2] + 1]} intensity={14} distance={14} decay={1.4} color="#6a84c8" />
      <pointLight position={[Q.HIM_SPOT[0] + 3.0, 3.2, Q.HIM_SPOT[2] + 9.6]} intensity={9} distance={9} decay={1.3} color="#7a90d0" />
      <pointLight position={[Q.HIM_SPOT[0] - 2.5, 3, Q.HIM_SPOT[2] - 2]} intensity={10} distance={8} decay={1.5} color="#ff6a50" /></>;
    case 'h_apples': return <><World t={t} cam={cam} tod={tod} /><AppleCrate p={Q.CRATE} ry={0.2} /><pointLight position={[0.7, 1.7, 9.4]} intensity={2.5} distance={4} decay={1.6} color="#ffd9a0" /></>;
    case 'h_shoes': { const x = Q.shoesX(t), kai: RobloxP = {who: KAI, p: [x, 0.1, Q.SHOES_Z - 0.35], ry: PI2, t, walk: (x - Q.SHOES_X0) / 0.5, stepLen: 0.5, stride: 1, blink: true, expr: 'smile'};
      const girl: RobloxP = {who: GIRL, p: [x + 0.7, 0.1, Q.SHOES_Z + 0.4], ry: PI2, t, walk: (x + 0.7 - Q.SHOES_X0) / 0.48, stepLen: 0.48, stride: 1, blink: true, expr: 'smile'};
      return <><World t={t} cam={cam} tod={tod} /><Roblox c={kai} /><Roblox c={girl} /><Folk t={t} n={n} /></>; }
    case 'h_woods': return <World t={t} cam={cam} tod={tod} mist={1.5} />;
    case 'h_siren': return <><World t={t} cam={cam} tod={tod} siren={Q.sm((t - RT.h_siren - 0.05) / 0.25)} /><Folk t={t} n={n} /></>;
    case 'h_out': { const c = Q.himOut(t); return <><World t={t} cam={cam} tod={tod} mist={1.3} siren={1} /><RedCoat c={c} />
      <pointLight position={[c.p[0] + 3.5, 4.2, c.p[2] + 7]} intensity={16} distance={16} decay={1.5} color="#ffb04a" />
      <pointLight position={[c.p[0] - 3, 5, c.p[2] - 4]} intensity={40} distance={12} decay={1.5} color="#9ab0ff" /></>; }
    // ---------------------------------------------------------------- HIM: under the lamp, the mark
    case 'm_coat': case 'm_mask': case 'm_smile': return <><World t={t} cam={cam} tod={tod} mist={1.2} /><RedCoat c={Q.himLamp(t, n)} />
      <pointLight position={[Q.UNDER[0] + 0.4, 4.0, Q.UNDER[2] - 0.6]} intensity={9} distance={7} decay={1.5} color="#ffb04a" />
      <pointLight position={[Q.UNDER[0] - 2.5, 2.6, Q.UNDER[2] - 3.5]} intensity={8} distance={9} decay={1.5} color="#9ab0ff" /></>;
    case 'm_choose': return <><World t={t} cam={cam} tod={tod} /><RedCoat c={Q.himChoose(t)} /></>;
    case 'm_mark': case 'm_print': return <><World t={t} cam={cam} tod={tod} /><RedCoat c={Q.himMark(t)} /><HandPrint p={Q.MARK_P} ry={Q.MARK_RY} s={0.5} op={Q.printOp(t)} />
      <pointLight position={[Q.MARK_P[0] - Math.sin(Q.MARK_RY) * -1.6, 2.4, Q.MARK_P[2] - Math.cos(Q.MARK_RY) * -1.6]} intensity={4} distance={5} decay={1.5} color="#ffc070" /></>;
    case 'm_blood': return <><World t={t} cam={cam} tod={tod} /><HandPrint p={Q.MARK_P} ry={Q.MARK_RY} s={0.5} /><Drips p={Q.MARK_P} ry={Q.MARK_RY} u={t - Q.PRESS0} />
      <pointLight position={[Q.MARK_P[0] + Math.sin(Q.MARK_RY) * 1.2, 2.3, Q.MARK_P[2] + Math.cos(Q.MARK_RY) * 1.2]} intensity={3} distance={4} decay={1.5} color="#ffc070" /></>;
    case 'm_morning': case 'm_fourteen': return <><World t={t} cam={cam} tod={tod} lamps={0.3} mist={1.6} />{(n === 'm_morning' ? [Q.MARK_LOT] : Q.MARKED).map((L) => <HandPrint key={L.idx} p={Q.markOf(L)} ry={L.ry + Math.PI} s={n === 'm_fourteen' ? 0.85 : 0.5} />)}
      {n === 'm_morning' && <Drips p={Q.MARK_P} ry={Q.MARK_RY} u={9} />}<Folk t={t} n={n} /></>;
    // ---------------------------------------------------------------- Kai and Mom: the bedroom, the bandage, the lock
    case 'k_promise': case 'k_woods': case 'k_hurt': case 'k_bandage': case 'k_lock': return <><World t={t} cam={cam} tod={tod} kai={{hall: 0.6, bed: 1.2}} mist={0.5} />
      <Roblox c={Q.kaiBed(t, n)} />{n === 'k_lock' ? <Roblox c={Q.momLock(t)} /> : <><Stool p={Q.STOOL} h={Q.STOOL_H} /><Roblox c={Q.momStool(t, n)} /></>}
      <BedroomDoor turn={n === 'k_lock' ? Q.lockTurn(t) : 0} />
      <pointLight position={[-3.0, 5.6, 15.2]} intensity={3.5} distance={5} decay={1.5} color="#ffd6a0" />
      <pointLight position={[-2.2, 5.0, 13.4]} intensity={1.6} distance={4} decay={1.6} color="#8aa0d8" />
      <pointLight position={[-4.45, 5.05, 15.05]} intensity={1.4} distance={2.2} decay={1.5} color="#ffd2a0" />{/* Mom's face (the bedside lamp side) */}</>;
    // ---------------------------------------------------------------- the woods
    case 'd_sunset': case 'd_biscuit': case 'd_after': { const dg = Q.dogAt(t), kai = n === 'd_after' ? Q.kaiAfter(t) : Q.kaiSunset(t);
      return <><World t={t} cam={cam} tod={tod} mist={1.2} /><Roblox c={kai} />{Q.dogD(t) < 26 && <RDog p={dg.p} ry={dg.ry} walk={dg.walk} wag={t * 3} look={dg.look} fur="#c8894a" collar="#f2c230" glow={0.15} />}
        <pointLight position={[1.2, 2.4, 7.2]} intensity={5} distance={9} decay={1.5} color="#ffc890" /></>; }
    case 'd_deeper': case 'd_sirens': case 'd_nine': { const kai = n === 'd_deeper' ? Q.kaiDeep(t) : Q.kaiStop(t, n), sir = n === 'd_deeper' ? 0 : 0.55 + 0.45 * Math.max(0, Math.sin(t * 7));
      return <><World t={t} cam={cam} tod={tod} mist={1.5} moon={0} /><Roblox c={kai} />
        <pointLight position={[kai.p[0] + 2, 5.5, kai.p[2] + 3]} intensity={16} distance={14} decay={1.4} color="#7a90d8" />
        <pointLight position={[kai.p[0] - 0.6, 1.9, kai.p[2] - 1.6]} intensity={2.2} distance={4} decay={1.5} color="#9ab0f0" />
        {sir > 0 && <pointLight position={[kai.p[0] + 3, 14, kai.p[2] + 22]} intensity={140 * sir} distance={40} decay={1.2} color="#ffa040" />}</>; }
    case 'd_trip': { const k = Q.kaiTrip(t);
      return <><World t={t} cam={cam} tod={tod} mist={1.4} moon={0} /><Log {...Q.LOG} />
        <group position={k.p} rotation={[1.32 * k.fall, k.ry, 0, 'YXZ']}><Roblox c={k.c} /></group>
        <pointLight position={[Q.TP.x + 2.5, 5, Q.TP.z + 2.5]} intensity={16} distance={14} decay={1.4} color="#7a90d8" />
        <pointLight position={[Q.TP.x + 1.8, 1.5, Q.TP.z - 0.2]} intensity={5} distance={5} decay={1.5} color="#c0c8ff" /></>; }
    case 'd_rip': case 'd_bleed': case 'd_crack': case 'd_coat': case 'd_mask': case 'd_sniff': case 'd_twice': case 'd_trees': case 'd_prints': case 'd_turn': {
      const him = Q.himWoods(t, n), lit = n === 'd_trees' || n === 'd_prints' ? 1 : 0.55;
      return <><World t={t} cam={cam} tod={tod} mist={1.3} moon={0} /><Log {...Q.LOG} /><Roblox c={Q.kaiLog(t, n)} /><PrintField spots={Q.PRINTS} />
        {n === 'd_bleed' && <BloodDrop p={[Q.KNEE_RIP[0] + Math.sin(Q.TP.ry) * 0.075, Q.KNEE_RIP[1] - 0.05, Q.KNEE_RIP[2] + Math.cos(Q.TP.ry) * 0.075]} u={t - RT.d_bleed - 0.1} />}
        {!['d_rip', 'd_bleed'].includes(n) && <RedCoat c={him} />}
        <pointLight position={[Q.TP.x + 1.5, 5.5, Q.TP.z + 1.0]} intensity={14 * lit + 6} distance={16} decay={1.3} color="#7a90d8" />
        <pointLight position={[Q.TP.x - 0.4, 1.4, Q.TP.z - 0.9]} intensity={['d_rip', 'd_bleed'].includes(n) ? 2.6 : 1.4} distance={3} decay={1.5} color="#c0c8ff" />
        <pointLight position={[Q.HIM_W[0] + 2.2, 4.5, Q.HIM_W[2] + 3.5]} intensity={22} distance={12} decay={1.4} color="#8aa0e8" />
        <pointLight position={[Q.HIM_W[0] - 2.5, 3.2, Q.HIM_W[2] - 2.5]} intensity={10} distance={8} decay={1.5} color="#ff6a50" />
        {(lit > 0.9 || n === 'd_turn') && <pointLight position={[Q.TP.x, 3.4, Q.TP.z]} intensity={22} distance={15} decay={1.25} color="#b8c0f0" />}</>; }
    case 'd_street': { const him = Q.himStreet(t);
      return <><World t={t} cam={cam} tod={tod} mist={1.4} moon={0} /><RedCoat c={him} />
        <pointLight position={[him.p[0] - 1.5, 4.5, him.p[2] - 3]} intensity={18} distance={12} decay={1.4} color="#8aa0e8" /></>; }
    case 'd_run': return <><World t={t} cam={cam} tod={tod} mist={1.4} /><Roblox c={Q.kaiBack(t)} />
      <pointLight position={[Q.kaiBack(t).p[0] + 1.5, 3, Q.BACK_Z + 4]} intensity={6} distance={9} decay={1.5} color="#ffc890" /></>;
    // ---------------------------------------------------------------- THE ENDING: the front door, then the hall
    case 'o_door': case 'o_leaves': { const mom = Q.momDoor(t), mh = robloxPoint(mom, 'head');
      return <><World t={t} cam={cam} tod={tod} kai={{door: Q.doorAng(t), hall: 1, porchL: 0.8, bed: 0.3}} /><Roblox c={Q.kaiPorch(t)} /><Roblox c={mom} />
        <HairLeaves p={mh} ry={mom.ry as number} s={1.1} />
        <pointLight position={[0.3, 2.3, 13.9]} intensity={4} distance={5} decay={1.5} color="#ffc890" />
        <pointLight position={[-0.4, 1.6, 12.1]} intensity={1.2} distance={2.2} decay={1.5} color="#ffd8b0" />
        <pointLight position={[1.6, 2.2, 9.6]} intensity={3} distance={5} decay={1.5} color="#8aa0e0" /></>; }
    case 'o_fix': case 'o_peel': case 'o_touch': case 'o_smell': case 'o_saw': case 'o_hand': case 'o_yellow': case 'o_everyone': case 'o_but': case 'o_fourteen': case 'o_found':
    case 'o_last': case 'o_hook': case 'o_coat': case 'o_table': case 'o_mask': case 'o_smile': {
      const mom = Q.momHall(t, n), kai = Q.kaiHall(t, n), mh = robloxPoint(mom, 'head'), hr = robloxPoint(mom, 'handR'), hl = robloxPoint(mom, 'handL');
      const dim = Q.sm((t - RT.o_last) / 2.2), after = (k: string) => t >= RT[k];
      const peel = Q.sm((t - RT.o_peel - 0.2) / 0.9), scratch = after('o_hand');
      return <><World t={t} cam={cam} tod={tod} kai={{door: 0, hall: 1 - 0.55 * dim, porchL: 0.8, bed: 0.3}} />
        <Bench p={Q.BENCH} /><Stool p={Q.STOOL2} /><Roblox c={kai} /><Roblox c={mom} /><HairLeaves p={mh} ry={mom.ry as number} s={1.1} />
        <Blob p={Q.BLOOD_H} r={0.05} flat={0.35} /><Strip a={[Q.BLOOD_H[0] + 0.02, Q.BLOOD_H[1] - 0.01, Q.BLOOD_H[2] - 0.02]} b={[Q.BLOOD_H[0] + 0.07, Q.BLOOD_H[1] - 0.2, Q.BLOOD_H[2] - 0.03]} w={0.016} col="#6a0205" gloss />
        {n === 'o_peel' && peel > 0.02 && <Strip a={[Q.BLOOD_H[0] + 0.01, Q.BLOOD_H[1] + 0.01, Q.BLOOD_H[2] - 0.03]} b={[hr[0] - 0.03, hr[1], hr[2]]} w={0.045} />}
        {(after('o_touch') && t > RT.o_touch + 0.4 && !after('o_saw')) && <Blob p={[hr[0] - 0.07, hr[1] - 0.02, hr[2]]} r={0.016} />}
        {scratch && <Strip a={[hl[0] - 0.075, hl[1] + 0.05, hl[2] - 0.045]} b={[hl[0] - 0.075, hl[1] - 0.04, hl[2] + 0.05]} w={0.018} col="#f0c818" gloss />}
        {n === 'o_yellow' && <BloodDrop p={[hl[0] - 0.08, hl[1] - 0.04, hl[2] + 0.04]} u={t - RT.o_yellow - 0.05} len={0.12} col="#e0b810" />}
        <group position={Q.HOOK4} scale={0.85}><HungCoat p={[0, 0, 0]} ry={-PI2} /></group>
        {[[0, 1.3, 13.2], [0.37, 1.36, 13.42], [0.71, 1.31, 13.3]].map(([o, x, z], i) => <DripFall key={i} p={[x, Q.FL + 0.12, z]} t={t} off={o} floor={Q.FL} every={1.05} />)}
        <Blob p={[1.32, Q.FL + 0.002, 13.3]} r={0.16} flat={0.012} />
        <group position={Q.MASK_T} rotation={[0, PI2, 0]}><LooseMask p={[0, 0, 0]} rot={[-0.3, 0, 0]} s={0.8} /></group>
        <pointLight position={[-1.3, 1.75, 13.15]} intensity={2.2 - 0.8 * dim} distance={3.5} decay={1.5} color="#ffc070" />
        <pointLight position={[0.2, 1.4, 14.9]} intensity={1.6} distance={3} decay={1.5} color="#ffd8b0" />
        {after('o_hook') && <pointLight position={[0.6, 2.0, 13.9]} intensity={3 * Q.sm((t - RT.o_hook) / 0.8)} distance={2.6} decay={1.5} color="#ffd8c0" />}
        {after('o_table') && <pointLight position={[-0.7, 1.75, 12.6]} intensity={2.5 * Q.sm((t - RT.o_table) / 0.6)} distance={1.8} decay={1.5} color="#ffe0c0" />}
        <pointLight position={[0.4, 0.75, 13.9]} intensity={0.9 * dim} distance={2} decay={1.5} color="#ff9060" /></>; }
    default: return <World t={t} cam={cam} tod={tod} />;
  }
};
const PI2 = Math.PI / 2;
export const SetAfter: React.FC<P> = () => null;
