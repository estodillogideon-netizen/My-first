// 17 PAPER TOWN v1 (2026-12-15) - a town folded from one sheet of paper; tonight it rains for the first time in a hundred years.
// One set per beat; the drone camera (takes.ts CAMPATH) flies through them.
import React from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {LOOK_LIGHT, type Tod} from '../../engine/look/look';
import {Sheet, Land, Houses, Trees, Lamps, LampLights, ClockTower, setNight, sm} from '../../engine/kits/papertown/town';
import {Sky, Rain} from '../../engine/kits/papertown/atmos';
import {PU, type V3} from '../../engine/kits/papertown/paper';
import {PaperPerson} from '../../engine/kits/papertown/people';
import {Motes} from '../../engine/kits/glasstown/town';
import {type RobloxP} from '../../engine/chars/roblox';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {FOLK, IVY, FOLDER, HOBBS, MAYOR, IVY_GLOVES} from './cast';
import {SHOT_REAL as R} from './timeline';
import {ENV, SHP} from './lips';
import {todOf, skyOf} from './look';
import * as Q from './places';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'paper/voice_v2.wav', bed: null};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const PI = Math.PI;
/** lip sync from the voice (lips.ts, 100 Hz) */
export const lip = (t: number): {talk: number; mouthShape?: 'o' | 'e' | 'm'} => { const i = Math.max(0, Math.min(ENV.length - 1, Math.round(t * 100))), v = (ENV.charCodeAt(i) - 48) / 40;
  let sh = '.'; for (let k = i; k >= 0 && k > i - 40; k--) if (SHP[k] !== '.') { sh = SHP[k]; break; }
  return {talk: Math.max(0, Math.min(1, v)), mouthShape: sh === 'o' ? 'o' : sh === 'e' ? 'e' : sh === 'm' ? 'm' : undefined}; };
const face = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);

/** the world: sky, land, the sheet, houses, trees, lanterns, the clock tower. wave = seconds since the corner was pulled (< 0: folded) */
const World: React.FC<{t: number; cam: THREE.Vector3; tod: Tod; wave?: number; storm?: number; range?: number}> = ({t, cam, tod, wave = -100, storm = 0, range = 260}) => {
  // depth precision: high up, push the near plane out (continuous in height, so no jump) - the stacked paper layers never z-fight from the air
  const {camera} = useThree(), pc = camera as THREE.PerspectiveCamera, nr = Math.min(2.5, Math.max(0.05, (cam.y - 8) * 0.03));
  if (Math.abs(pc.near - nr) > 1e-4) { pc.near = nr; pc.updateProjectionMatrix(); }
  const night = tod === 'ptnight' ? 1 : tod === 'ptstorm' || tod === 'ptroom' ? 0.85 : tod === 'ptdusk' ? 0.55 : 0; setNight(night); PU.time.value = t;
  { const L = (LOOK_LIGHT as any)[tod]; if (L) { PU.sunDir.value.set(...(L.sunOff as V3)).normalize(); PU.sunCol.value.set(L.sun).multiplyScalar(L.sunI); } }
  return <><Sky look={skyOf(tod)} t={t} storm={storm} cam={cam} /><Land t={t} /><Sheet wave={wave} />
    <Houses wave={wave} cam={cam} range={range} /><Trees wave={wave} cam={cam} range={Math.min(range, 160)} /><Lamps near={cam} range={range} /><ClockTower hour={tod === 'ptmorn' ? 6.6 : tod === 'ptday' ? 3.3 : 7.8} />
    {night > 0.3 && <LampLights cam={cam} n={6} k={night} />}</>;
};
/** townsfolk walking the Main Street sidewalks near the camera */
const Folk: React.FC<{t: number; cam: THREE.Vector3; near?: number; skip?: number[]}> = ({t, cam, near = 60, skip = []}) => <>{Q.WALKERS.map((w) => {
  if (skip.includes(w.i)) return null; const a = Q.walkerAt(w, t); if (Math.hypot(a.p[0] - cam.x, a.p[2] - cam.z) > near) return null;
  const c: RobloxP = {who: FOLK[w.i % FOLK.length], p: a.p, ry: a.ry, t, walk: a.walk, stepLen: 0.6, stride: 1, blink: true, expr: 'smile'};
  return <PaperPerson key={w.i} c={c} />; })}</>;

export const SetBefore: React.FC<P> = ({f, cam, tod}) => {
  const t = f / 30, n = shotAt(f).name, T0 = R[n] ?? 0;
  PU.wet.value = 0; PU.sag.value = 0;
  switch (n) {
    case 'a_town': case 'a_rain': return <><World t={t} cam={cam} tod={tod} storm={0.25 + 0.04 * (t - R.a_town)} range={400} /><Folk t={t} cam={cam} near={90} /></>;
    case 'b_people': case 'b_elbow': { // three townsfolk walking -x on the north sidewalk; the woman (FOLK[1]) carries a paper bag: her elbow fold flexes
      const T1 = R.b_people, u = t - T1, trio = [{who: FOLK[1], x0: 3.2, z: 5.45, v: 0.85}, {who: FOLK[8], x0: 3.9, z: 6.1, v: 0.85}, {who: FOLK[4], x0: 5.0, z: 5.0, v: 0.85}];
      return <><World t={t} cam={cam} tod={tod} range={140} /><Folk t={t} cam={cam} skip={Q.WALKERS.filter((w) => w.z > 0 && Math.abs(Q.walkerAt(w, T1).p[0] - 2) < 20).map((w) => w.i)} />
        {trio.map((q, k) => { const p: V3 = [q.x0 - u * q.v, 0, q.z], c: RobloxP = {who: q.who, p, ry: -PI / 2, t: t + k, walk: u * q.v / 0.5, stepLen: 0.5, stride: 1, blink: true, expr: 'smile',
          arms: k === 0 ? {flex: 0.18, abd: 0.06, elbow: 0.95 + 0.25 * Math.sin(u * 2.4), k: 1} : undefined};
          return <PaperPerson key={k} c={c} />; })}</>; }
    default: return <><World t={t} cam={cam} tod={tod} range={200} /><Folk t={t} cam={cam} /></>;
  }
};
const CamFill: React.FC<{cam: THREE.Vector3; k?: number}> = ({cam, k = 1}) => <pointLight position={[cam.x, cam.y + 2.5, cam.z]} intensity={2.2 * k} distance={14} decay={1.2} color="#f6f2ea" />;
export const SetAfter: React.FC<P> = ({f, cam, tod}) => { const t = f / 30, room = tod === 'ptroom', rain = 0;
  return <>{cam.y > 0 && !room && rain < 0.2 && <Motes t={t} cam={cam} n={380} box={22} size={0.04} op={tod === 'ptnight' ? 0.35 : 0.5} />}
    <Rain t={t} cam={cam} k={rain} /><CamFill cam={cam} k={room ? 0.6 : 0.8} /></>; };
