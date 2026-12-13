// 16 THE GLASS TOWN v1 (2026-12-13) - Clearwater, a summer town on a glass floor over the deep sea. Old Gray swims under it.
// One set per beat; the drone camera (takes.ts CAMPATH) flies through them.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {GlassFloor, GlassTown, Islands, SummerSky, Motes, Blob, type V3} from '../../engine/kits/glasstown/town';
import {SeaFloor, SeaLife, Fish, Jellies, Shafts, Plankton, SCHOOLS, type School, type Jelly} from '../../engine/kits/glasstown/sea';
import {OldGray} from '../../engine/kits/glasstown/gray';
import {Kitchen, Skateboard, Spoon, TABLE, TABLE_H, kAt, KITCHEN} from '../../engine/kits/glasstown/home';
import {UW, UnderwaterPatch} from '../../engine/kits/glasstown/water';
import {Roblox, robloxPoint, sitHeight, type RobloxP} from '../../engine/chars/roblox';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {FOLK, KIDS, PIP} from './cast';
import {SHOT_REAL as R} from './timeline';
import {ENV, SHP} from './lips';
import {darkAt} from './look';
import * as Q from './places';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'glass/voice_v1.wav', bed: null};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const PI = Math.PI;
/** lip sync from the voice (lips.ts, 100 Hz): talk 0..1 + mouth shape */
export const lip = (t: number): {talk: number; mouthShape?: 'o' | 'e' | 'm'} => { const i = Math.max(0, Math.min(ENV.length - 1, Math.round(t * 100))), v = (ENV.charCodeAt(i) - 48) / 40;
  let sh = '.'; for (let k = i; k >= 0 && k > i - 40; k--) if (SHP[k] !== '.') { sh = SHP[k]; break; }
  return {talk: Math.max(0, Math.min(1, v)), mouthShape: sh === 'o' ? 'o' : sh === 'e' ? 'e' : sh === 'm' ? 'm' : undefined}; };
void lip;
const face = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);

/** the sea + the town for a time of day (dark 0..1 = Old Gray's darkness) */
const World: React.FC<{t: number; cam: THREE.Vector3; dark?: number; schools?: School[]; jellies?: Jelly[]; town?: boolean}> = ({t, cam, dark = 0, schools = SCHOOLS, jellies, town = true}) => {
  UW.uwTime.value = t; UW.uwDark.value = dark * 0.85;
  return <><UnderwaterPatch /><GlassFloor />{town && <GlassTown lamps={dark} rooms={0.3 + dark} />}<Islands /><SummerSky cam={cam} />
    <SeaFloor /><SeaLife /><Fish t={t} schools={schools} /><Jellies t={t} list={jellies} near={cam} range={140} glow={1 + dark * 1.2} /><Shafts t={t} cam={cam} op={0.07 * (1 - dark)} /><Plankton t={t} cam={cam} /></>;
};
/** townsfolk walking the sidewalks near the camera (stop = the time they all stop and look down) */
const Folk: React.FC<{t: number; cam: THREE.Vector3; near?: number; stop?: number; look?: number; skip?: number[]}> = ({t, cam, near = 70, stop = 0, look = 0, skip = []}) => <>{Q.WALKERS.map((w) => {
  if (skip.includes(w.i)) return null; const a = Q.walkerAt(w, t, stop); if (Math.abs(a.p[0] - cam.x) > near) return null;
  const halted = stop > 0 && t > stop + 0.6, c: RobloxP = {who: FOLK[w.i % FOLK.length], p: a.p, ry: a.ry, t, walk: a.walk, stepLen: 0.62, stride: halted ? 0 : 1, blink: true,
    expr: halted ? 'worried' : 'smile', nod: halted ? 0.55 * look : 0};
  return <group key={w.i}><Roblox c={c} /><Blob p={a.p} s={0.85} op={0.35} /></group>; })}</>;

/** shots with Old Gray under the town: only the fish far out */
const FAR = SCHOOLS.filter((q) => Math.abs(q.c[2]) > 50), NOJ: Jelly[] = [];
/** b_cereal: fish swim right under the kitchen floor */
const KITCHEN_FISH: School[] = [{kind: 'tang', n: 40, c: [0, 0, 0], rx: 0, rz: 0, speed: 0.55, spread: 1.6, seed: 31, line: [[KITCHEN[0] - 26, -1.9, KITCHEN[2] - 0.6], [KITCHEN[0] + 26, -2.4, KITCHEN[2] - 0.2], R.b_cereal - 3.2]},
  {kind: 'sardine', n: 120, c: [0, 0, 0], rx: 0, rz: 0, speed: -0.4, spread: 2.2, seed: 32, line: [[KITCHEN[0] + 30, -3.6, KITCHEN[2] + 1.2], [KITCHEN[0] - 30, -3.2, KITCHEN[2] + 0.4], R.b_cereal - 4.5]},
  {kind: 'snapper', n: 16, c: [KITCHEN[0], -6, KITCHEN[2]], rx: 9, rz: 5, speed: 0.12, spread: 3, seed: 33}];
/** b_skate: big jellies under the road */
const SKATE_JELLY: Jelly[] = [{p: [-32, -4.2, -2.2], s: 1.9, col: '#ff8ad8', seed: 101}, {p: [-24, -5.6, 1.4], s: 2.2, col: '#8ae8ff', seed: 102}, {p: [-18, -3.8, -3.4], s: 1.6, col: '#c8a0ff', seed: 103},
  {p: [-38, -6.4, 2.6], s: 2.0, col: '#a0ffd8', seed: 104}, {p: [-12, -5.0, 0.4], s: 1.8, col: '#ffb0a0', seed: 105}, {p: [-6, -7.5, -1.5], s: 2.3, col: '#8ae8ff', seed: 106}];

export const SetBefore: React.FC<P> = ({f, cam}) => {
  const t = f / 30, n = shotAt(f).name, T = R[n] ?? 0, dark = darkAt(t), g = Q.grayAt(n, t);
  const gray = g && <OldGray p={g.p} ry={g.ry} t={t} swim={g.swim} eye={g.eye} beat={g.beat} />;
  switch (n) {
    case 'a_town': return <><World t={t} cam={cam} /><Folk t={t} cam={cam} near={140} /></>;
    case 'a_huge': return <><World t={t} cam={cam} schools={FAR} jellies={NOJ} />{gray}<Folk t={t} cam={cam} /></>;
    case 'a_stop': return <><World t={t} cam={cam} dark={dark} schools={FAR} jellies={NOJ} />{gray}<Folk t={t} cam={cam} near={90} stop={T - 1} look={1} /></>;
    case 'b_see': return <><World t={t} cam={cam} /><Folk t={t} cam={cam} /></>;
    case 'b_cereal': { const seat = TABLE_H * 0 + 0.47, a = 4.4, sp: V3 = [TABLE[0] + Math.cos(a) * 0.86, seat - sitHeight(PIP), TABLE[2] + Math.sin(a) * 0.86];
      const bowl: V3 = [TABLE[0] - 0.2, TABLE_H + 0.07, TABLE[2] - 0.25], base: RobloxP = {who: PIP, p: sp, ry: face(sp, [TABLE[0], 0, TABLE[2]]), t, sit: 1, sitFix: true, expr: 'smile', blink: true, nod: 0.35};
      const mouth = robloxPoint(base, 'head'), cyc = ((t - T) / 1.6) % 1, up = Math.sin(Math.min(1, Math.max(0, (cyc - 0.25) / 0.5)) * PI), hand: V3 = Q.L3([bowl[0], bowl[1] + 0.06, bowl[2]], [mouth[0], mouth[1] - 0.08, mouth[2]], up * 0.85);
      const c: RobloxP = {...base, hands: {r: hand, k: 1, space: 'world'}, look: -0.1};
      return <><World t={t} cam={cam} schools={KITCHEN_FISH} town={false} /><Kitchen /><Roblox c={c} /><Spoon p={hand} ry={c.ry + 0.4} rx={-0.3 - up * 0.6} />
        <Blob p={[TABLE[0], 0, TABLE[2]]} s={1.4} op={0.25} /></>; }
    case 'b_skate': { const cols = ['#e84a3a', '#3a8ac8', '#f2c440'];
      return <><World t={t} cam={cam} jellies={SKATE_JELLY} /><Folk t={t} cam={cam} />
        {[0, 1, 2].map((k) => { const p = Q.skaterAt(k, t), bob = 0.02 * Math.sin(t * 5 + k), c: RobloxP = {who: KIDS[k % KIDS.length], p: [p[0], 0.115 + bob, p[2]], ry: PI, t, look: -0.9, expr: k === 1 ? 'laugh' : 'grin', blink: true,
          arms: {flex: 0.15, abd: 0.9 + 0.1 * Math.sin(t * 2 + k), elbow: 0.35, k: 1}, lean: 0.08};
          return <group key={k}><Skateboard p={[p[0], 0, p[2]]} ry={0} col={cols[k]} tilt={0.03 * Math.sin(t * 3 + k)} /><Roblox c={c} /><Blob p={p} s={1.0} op={0.4} /></group>; })}</>; }
    default: return <><World t={t} cam={cam} dark={dark} /><Folk t={t} cam={cam} /></>;
  }
};
void kAt;
const CamFill: React.FC<{cam: THREE.Vector3; k?: number}> = ({cam, k = 1}) => <pointLight position={[cam.x, cam.y + 2.5, cam.z]} intensity={2.4 * k} distance={14} decay={1.2} color="#f2f6fa" />;
export const SetAfter: React.FC<P> = ({f, cam, tod}) => { const t = f / 30, room = tod === 'gtroom', dark = darkAt(t);
  return <>{cam.y > 0 && <Motes t={t} cam={cam} n={room ? 160 : 420} box={room ? 6 : 22} size={room ? 0.012 : 0.045} op={0.55 * (1 - dark * 0.6)} y1={room ? 2.8 : 1e9} minD={room ? 0.5 : 1.4} />}
    <CamFill cam={cam} k={room ? 0.6 : 0.8} /></>; };
