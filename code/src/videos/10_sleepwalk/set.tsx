// 10 SLEEPWALK TOWN v1 (2026-12-09) — the suburb at midnight, the hill and HOLLOWAY MILL, Kai's house, school, the factory floor.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Suburb} from '../../engine/kits/suburb/suburb';
import {FactoryHill, OpenDoors, DOORS} from '../../engine/kits/sleepwalk/hill';
import {KaiHome, KAI_LOT, Slippers} from '../../engine/kits/sleepwalk/home';
import type {KaiHouseP} from '../../engine/kits/hollow/houses';
import {sitHeight} from '../../engine/chars/roblox';
import {Roblox, type RobloxP} from '../../engine/chars/roblox';
import {Crowd} from '../../engine/chars/crowd';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {PJ, KAI, MOM} from './cast';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';
import {todOf} from './look';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'sleepwalk/voice_v1.wav', bed: null};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

/** the street at night: suburb + the hill + the factory + doors (open per door index at story time ts) */
const Street: React.FC<{t: number; ts?: number; doors?: boolean; kai?: KaiHouseP; night?: boolean}> = ({t, ts = t, doors = true, kai = {}, night = true}) => <>
  <Suburb night={night} skip={[KAI_LOT]} /><FactoryHill t={t} night={night} />
  <KaiHome t={t} hall={0.0} bed={0} porchL={night ? 1 : 0} clock="12:00" {...kai} />
  {doors && night && <OpenDoors open={(i) => Q.doorOpen(i, ts)} skip={[KAI_LOT]} />}
</>;
/** a Roblox character lying on its back on Kai's bed (head toward world -z); eyes per expr */
const InBed: React.FC<{c: Partial<RobloxP> & {who: string}}> = ({c}) => <group position={Q.BED_FEET} rotation-y={-Math.PI / 2}>
  <group rotation={[0, 0, Math.PI / 2]}><group rotation={[0, Math.PI / 2, 0]}><Roblox c={{p: [0, 0, 0], ry: 0, ...c} as RobloxP} /></group></group></group>;
/** the duvet over Kai (from his feet to his chest) */
const Cover: React.FC = () => <group>
  <mesh position={[Q.BED_FEET[0], Q.BED_FEET[1] - 0.02, Q.BED_FEET[2] - 0.3]} castShadow receiveShadow><boxGeometry args={[1.3, 0.34, 1.0]} /><meshStandardMaterial color="#5a7ab8" roughness={0.95} /></mesh>
  <mesh position={[Q.BED_FEET[0], Q.BED_FEET[1] + 0.1, Q.BED_FEET[2] - 0.82]} castShadow receiveShadow><boxGeometry args={[1.32, 0.12, 0.14]} /><meshStandardMaterial color="#f2efe6" roughness={0.9} /></mesh></group>;
/** night practicals in Kai's room: a dim warm night-light by the bed + cool moonlight from the window */
const RoomLight: React.FC<{k?: number}> = ({k = 1}) => <>
  <pointLight position={Q.kw([-4.3, KH_U + 0.5, -0.4])} intensity={5 * k} distance={5} decay={1.6} color="#ffb070" />
  <pointLight position={Q.kw([-3.3, KH_U + 1.9, -4.2])} intensity={7 * k} distance={7} decay={1.5} color="#9ab4f0" /></>;
/** the river of sleepwalkers seen from Kai's window (passing his house) */
const River: React.FC<{t: number; n?: number; x0?: number; x1?: number}> = ({t, n = 90, x0 = -60, x1 = 40}) => <Crowd t={t} people={Q.streetStream(t, n, x0, x1, 4)} />;
void DOORS;

const KH_U = 3.5, KH_F = 0.5;
export const SetBefore: React.FC<P> = ({f}) => {
  const t = f / 30, n = shotAt(f).name, tod = todOf(n); void tod;
  switch (n) {
    case 'h_door': { const hero = Q.doorWalker(Q.HERO_DOOR, 0, t, PJ[0]);
      const near = Q.NEAR_DOORS.flatMap((i) => Array.from({length: Q.nOut(i)}, (_, k) => Q.outT(i, k) <= t ? Q.doorWalker(i, k, t, PJ[1 + (i * 3 + k) % 7]) : null).filter(Boolean)) as RobloxP[];
      return <><Street t={t} /><Roblox c={hero} />{near.map((c, k) => <Roblox key={k} c={c} />)}
        <Crowd t={t} people={[...Q.streetCrowd(t, -130, 190, (i) => i === Q.HERO_DOOR || Q.NEAR_DOORS.includes(i)), ...Q.streetStream(t, 170, -60, 195, 1, [-14, 26], R.h_door + 3.4)]} />
        <pointLight position={[DOORS[Q.HERO_DOOR].x, 2.2, DOORS[Q.HERO_DOOR].face - 1.2]} intensity={5} distance={7} decay={1.6} color="#ffc890" /></>; }
    case 'h_hill': return <><Street t={t} ts={t + 60} /><Crowd t={t} people={[...Q.streetStream(t, 60, 179, 200, 2), ...Q.roadStream(t, 340, 199, 246)]} /></>;
    // ---------------------------------------------------------------- KAI'S HOUSE (night)
    case 'h_clock': return <><Street t={t} kai={{clock: t < R.h_clock + 0.5 ? '11:59' : '12:00'}} /><InBed c={{who: KAI, expr: 'worried', t, blink: true}} /><Cover /><RoomLight /></>;
    case 'k_me': case 'k_never': case 'z_asleep': { const shut = n === 'z_asleep' ? t > Q.wordsAt(/asleep/i, R.z_asleep)[0] - 0.2 : false;
      return <><Street t={t} /><InBed c={{who: KAI, expr: shut ? 'sleep' : 'neutral', t, blink: !shut}} /><Cover /><River t={t} />
        <RoomLight /></>; }
    case 'k_window': { const kai: RobloxP = {who: KAI, p: Q.kw([-3.3, KH_U, -4.35]), ry: Q.kry(Math.PI), t, expr: 'worried', blink: true, hands: {l: [0.25, 1.05, 0.38], r: [-0.25, 1.05, 0.38], k: 0.8}};
      return <><Street t={t} /><Roblox c={kai} /><River t={t} n={140} /><Cover /><RoomLight k={0.8} /></>; }
    case 'k_mom': case 'k_eyes': case 'k_hear': { const mom = n !== 'k_hear', lamp = n === 'k_hear' ? 0 : 1;
      const momC: RobloxP = {who: MOM, p: Q.kw([-4.25, KH_U + 0.55 - sitHeight(MOM), -1.6]), ry: Q.kry(0.6), t, sit: 1, sitFix: true, look: -0.35, expr: 'smile', blink: true, talk: Q.talkAt(t, 38.13, 42.2)};
      const shut = n === 'k_eyes' && t > R.k_eyes + 0.4;
      return <><Street t={t} kai={{bed: lamp}} /><InBed c={{who: KAI, expr: shut ? 'sleep' : n === 'k_hear' ? 'worried' : 'neutral', t, blink: !shut, look: mom ? 0.5 : 0}} /><Cover />{mom && <Roblox c={momC} />}<RoomLight k={n === 'k_hear' ? 0.6 : 0.5} />
        {n === 'k_hear' && <River t={t} />}</>; }
    case 'n_steps': case 'n_slippers': case 'n_door': { const q = Q.momHouse(Q.momU(t, n)), u = Q.momU(t, n);
      const momC: RobloxP = {who: MOM, p: q.p, ry: q.ry, t, walk: u / 0.42, stepLen: 0.42, stride: 0.55, sleepwalk: 1, expr: 'sleep'};
      const door = n === 'n_door' ? 1.35 * Q.sm((t - R.n_door - 0.15) / 1.1) : 0;
      const kai: RobloxP | null = n === 'n_slippers' ? {who: KAI, p: Q.kw([-0.6, KH_U, -1.0]), ry: Q.kry(0.55), t, expr: 'worried', blink: true, look: 0.3, lean: 0.1}
        : n === 'n_door' ? {who: KAI, p: Q.kw([0.3, KH_F, -1.5]), ry: Q.kry(Math.PI - 0.15), t, expr: 'scared', blink: true} : null;
      return <><Street t={t} kai={{hall: 0.25, door}} /><Roblox c={momC} />{kai && <Roblox c={kai} />}<River t={t} n={120} /></>; }
    case 'z_slippers': return <><Street t={t} night={false} doors={false} kai={{hall: 0, porchL: 0}} />
      <Slippers p={Q.kw([0.9, Q.stairY(1.65), 1.65])} ry={Q.kry(Math.PI) + 0.25} />
      <pointLight position={Q.kw([0.0, KH_F + 2.6, -3.5])} intensity={3} distance={8} decay={1.4} color="#ffe2b8" /></>;
    default: return <Street t={t} />;
  }
};
export const SetAfter: React.FC<P> = () => null;
