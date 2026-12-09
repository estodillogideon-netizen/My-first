// 10 SLEEPWALK TOWN v1 (2026-12-09) — the suburb at midnight, the hill and HOLLOWAY MILL, Kai's house, school, the factory floor.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Suburb} from '../../engine/kits/suburb/suburb';
import {FactoryHill, OpenDoors, DOORS} from '../../engine/kits/sleepwalk/hill';
import {Roblox, type RobloxP} from '../../engine/chars/roblox';
import {Crowd} from '../../engine/chars/crowd';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {PJ} from './cast';
import * as Q from './places';
import {todOf} from './look';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'sleepwalk/voice_v1.wav', bed: null};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

/** the street at night: suburb + the hill + the factory + doors (open per door index at story time ts) */
const Street: React.FC<{t: number; ts?: number; doors?: boolean}> = ({t, ts = t, doors = true}) => <>
  <Suburb night /><FactoryHill t={t} />
  {doors && <OpenDoors open={(i) => Q.doorOpen(i, ts)} />}
</>;
void DOORS;

export const SetBefore: React.FC<P> = ({f}) => {
  const t = f / 30, n = shotAt(f).name, tod = todOf(n); void tod;
  switch (n) {
    case 'h_door': { const hero = Q.doorWalker(Q.HERO_DOOR, 0, t, PJ[0]);
      const near = Q.NEAR_DOORS.flatMap((i) => Array.from({length: Q.nOut(i)}, (_, k) => Q.outT(i, k) <= t ? Q.doorWalker(i, k, t, PJ[1 + (i * 3 + k) % 7]) : null).filter(Boolean)) as RobloxP[];
      return <><Street t={t} /><Roblox c={hero} />{near.map((c, k) => <Roblox key={k} c={c} />)}
        <Crowd t={t} people={[...Q.streetCrowd(t, -130, 190, (i) => i === Q.HERO_DOOR || Q.NEAR_DOORS.includes(i)), ...Q.streetStream(t, 170, -60, 195, 1, [-14, 26])].filter((c) => !(Math.abs(c.p[0] - 4.5) < 13 && c.p[2] > 7))} />
        <pointLight position={[DOORS[Q.HERO_DOOR].x, 2.2, DOORS[Q.HERO_DOOR].face - 1.2]} intensity={5} distance={7} decay={1.6} color="#ffc890" /></>; }
    case 'h_hill': return <><Street t={t} ts={t + 60} /><Crowd t={t} people={[...Q.streetStream(t, 60, 179, 200, 2), ...Q.roadStream(t, 340, 199, 246)]} /></>;
    default: return <Street t={t} />;
  }
};
export const SetAfter: React.FC<P> = () => null;
