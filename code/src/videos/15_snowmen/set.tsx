// 15 THE SNOWMEN v1 (2026-12-12) - Hollyridge, Holly Lane in deep winter. Every house has a snowman guard.
// One set per beat; the drone camera (takes.ts CAMPATH) flies through them.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Hollyridge, SnowGround, HollyDoors, SnowCars, Pines, Mountains, WinterSky, ChimneySmoke, Snowfall, LAMPS, type SkyMode, type HLot, type V3} from '../../engine/kits/snowmen/town';
import {Snowman, SnowBall, type SnowP} from '../../engine/kits/snowmen/snowman';
import {Roblox, type RExpr} from '../../engine/chars/roblox';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {FOLK} from './cast';
import {SHOT_REAL as R} from './timeline';
import {ENV, SHP} from './lips';
import * as Q from './places';
import {YARD_Y as Y0} from '../../engine/kits/snowmen/town';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'snowmen/voice_v1.wav', bed: null};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const PI = Math.PI;
/** lip sync from the voice (lips.ts, 100 Hz): talk 0..1 + mouth shape */
export const lip = (t: number): {talk: number; mouthShape?: 'o' | 'e' | 'm'} => { const i = Math.max(0, Math.min(ENV.length - 1, Math.round(t * 100))), v = (ENV.charCodeAt(i) - 48) / 40;
  let sh = '.'; for (let k = i; k >= 0 && k > i - 40; k--) if (SHP[k] !== '.') { sh = SHP[k]; break; }
  return {talk: Math.max(0, Math.min(1, v)), mouthShape: sh === 'o' ? 'o' : sh === 'e' ? 'e' : sh === 'm' ? 'm' : undefined}; };
const SKY: Record<string, SkyMode> = {hrday: 'day', hrdawn: 'dawn', hrdusk: 'dusk', hrnight: 'night', hrroom: 'night'};
/** the whole town for a time of day */
const Town: React.FC<{t: number; tod: Tod; cam: THREE.Vector3; doors?: (L: HLot) => number}> = ({t, tod, cam, doors}) => {
  const night = tod === 'hrnight', dusk = tod === 'hrdusk', dark = night || dusk;
  return <><SnowGround /><Hollyridge lit={night ? 1.25 : dusk ? 1.0 : 0.45} lamps={night ? 1 : dusk ? 0.8 : 0} bulbs={night ? 1 : dusk ? 0.85 : 0.35} />
    <HollyDoors open={doors} /><SnowCars /><Pines /><Mountains /><WinterSky mode={SKY[tod] ?? 'day'} cam={cam} />
    <ChimneySmoke t={t} cam={cam} col={dark ? '#8a94aa' : '#dfe3ea'} op={dark ? 0.35 : 0.45} />
    {dark && LAMPS.filter((p) => Math.abs(p[0] - cam.x) < 60).map((p, i) => <pointLight key={i} position={[p[0], 4.0, p[2]]} intensity={night ? 14 : 8} distance={16} decay={1.5} color="#ffcf8a" />)}</>;
};
/** every yard's guard (the hook night: they turn and go in) */
const Guards: React.FC<{t: number; skip?: string[]; cam: THREE.Vector3; near?: number}> = ({t, skip = [], cam, near = 140}) => <>{Q.GUARDS.map((g, i) => {
  if (skip.includes(g.L.id) || Math.abs(g.spot[0] - cam.x) > near) return null; const s = Q.guardAt(g, t); if (s.gone) return null;
  return <Snowman key={i} c={{...s, blink: blinkOf(t, i)}} />; })}</>;
/** a slow, rare blink for snowmen (eyes squeeze shut ~0.15 s every 5-9 s) */
const blinkOf = (t: number, i: number) => { const per = 5 + Q.rnd(i + 31) * 4, u = ((t + Q.rnd(i) * per) % per); return u < 0.15 ? Math.sin(u / 0.15 * PI) : 0; };
const PORCH_LEO: V3 = [Q.LEO.x - 0.9, 2.6, Q.LEO.fz - 1.2];
const BUILD: [string, number][] = [['S-52', 0], ['S-65', 1], ['S-78', 2]];
/** b_build: families building snowmen in the south yards (a kid rolls the bottom ball, a dad sets the middle on, a girl gives it a nose) */
const Builders: React.FC<{t: number}> = ({t}) => { const u = t - R.b_build, o: React.ReactNode[] = [];
  BUILD.forEach(([id, mode], k) => { const g = Q.guardOf(id), L = g.L, sp = g.spot, sd = g.side;
    if (mode === 0) {   // a kid rolls the bottom ball toward the spot
      const d = Math.min(3.6, 0.85 * u + 0.4), dir = PI / 2, bp: V3 = [sp[0] - (3.6 - d), Y0, sp[2] - L.side * 0.9], r = 0.3 + d * 0.055;
      o.push(<SnowBall key={'b' + k} p={bp} r={r} dir={dir} roll={d} seed={L.idx} />);
      const kp: V3 = [bp[0] - Math.sin(dir) * (r + 0.55), Y0, bp[2]];
      o.push(<Roblox key={'k' + k} c={{who: FOLK[(k * 5 + 2) % FOLK.length], p: kp, ry: dir, t, walk: d / 0.45, stepLen: 0.45, stride: 1, lean: 0.35, expr: 'grin', blink: true,
        hands: {l: [bp[0] - Math.sin(dir) * r * 0.75 + Math.cos(dir) * 0.22, Y0 + r * 1.1, bp[2] - Math.sin(dir) * 0.22], r: [bp[0] - Math.sin(dir) * r * 0.75 - Math.cos(dir) * 0.22, Y0 + r * 1.1, bp[2] + Math.sin(dir) * 0.22], k: 1, space: 'world'}}} />);
    } else if (mode === 1) {   // dad lifts the middle ball onto the bottom one
      const lift = Q.sm((u - 0.6) / 1.4), mp: V3 = [sp[0] + 0.9 * (1 - lift), Y0 + 0.5 * (1 - lift) + lift * 0.92 * g.s, sp[2]];
      o.push(<Snowman key={'s' + k} c={{p: sp, ry: L.ry + PI, s: g.s, kind: 'classic', seed: g.seed, parts: 1, t}} />);
      o.push(<SnowBall key={'m' + k} p={[mp[0], mp[1] - Y0 * (1 - lift), mp[2]]} r={0.32 * g.s} seed={L.idx + 3} />);
      const hp: V3 = [mp[0] + 0.55, Y0, mp[2] + 0.35 * sd];
      o.push(<Roblox key={'d' + k} c={{who: FOLK[(k * 7) % FOLK.length], p: hp, ry: -PI / 2, t, expr: 'smile', lean: 0.25 * (1 - lift), blink: true,
        hands: {l: [mp[0] + 0.12, mp[1] + 0.3, mp[2] - 0.25], r: [mp[0] + 0.12, mp[1] + 0.3, mp[2] + 0.25], k: 1, space: 'world'}}} />);
    } else {   // finished: a girl presses on the carrot nose, her mom watches
      o.push(<Snowman key={'s' + k} c={{p: sp, ry: L.ry + PI, s: g.s, kind: 'classic', seed: g.seed, scarf: g.scarf, hat: g.hat, hatCol: g.hatCol, t, nose: u > 1.6}} />);
      const gp: V3 = [sp[0] + 0.15, Y0, sp[2] - sd * 0.85 * -1];
      o.push(<Roblox key={'g' + k} c={{who: FOLK[3], p: [sp[0] + 0.1, Y0, sp[2] + sd * 0.95], ry: sd > 0 ? PI : 0, t, expr: 'grin', blink: true, nod: -0.2,
        hands: u < 1.6 ? {r: [sp[0], Y0 + 1.55 * g.s, sp[2] + sd * 0.35], k: 1, space: 'world'} : undefined, wave: u > 2.0 ? 0.6 : 0, waveT: t}} />);
      void gp; o.push(<Roblox key={'w' + k} c={{who: FOLK[1], p: [sp[0] + 1.9, Y0, sp[2] + sd * 1.4], ry: sd > 0 ? PI + 0.7 : -0.7, t, expr: 'smile', blink: true}} />);
    } });
  return <>{o}</>; };

export const SetBefore: React.FC<P> = ({f, cam, tod}) => {
  const t = f / 30, n = shotAt(f).name;
  switch (n) {
    // ---------------------------------------------------------------- THE HOOK
    case 'a_town': return <><Town t={t} tod={tod} cam={cam} /><Guards t={t} cam={cam} /></>;
    case 'a_turn': case 'a_inside': case 'a_puddle': return <><Town t={t} tod={tod} cam={cam} doors={(L) => Q.doorOpen(L, t)} /><Guards t={t} cam={cam} />
      <pointLight position={PORCH_LEO} intensity={5} distance={9} decay={1.6} color="#ffcf8a" /></>;
    case 'b_build': return <><Town t={t} tod={tod} cam={cam} /><Builders t={t} /><Guards t={0} cam={cam} skip={BUILD.map((b) => b[0])} /></>;
    default: return <><Town t={t} tod={tod} cam={cam} /><Guards t={0} cam={cam} /></>;
  }
};
void (null as unknown as RExpr); void (null as unknown as SnowP);
const CamFill: React.FC<{cam: THREE.Vector3; k?: number}> = ({cam, k = 1}) => <pointLight position={[cam.x, cam.y + 3.0, cam.z]} intensity={3.4 * k} distance={16} decay={1.2} color="#e8eef8" />;
export const SetAfter: React.FC<P> = ({f, cam, tod}) => { const t = f / 30, n = shotAt(f).name, night = tod === 'hrnight';
  const fall = n === 'b_build' ? 0.6 : 1;
  return <><Snowfall t={t} cam={cam} n={Math.round(2600 * fall)} /><Snowfall t={t} cam={cam} n={Math.round(1400 * fall)} box={80} size={0.14} op={0.75} wind={0.6} minD={6} /><CamFill cam={cam} k={night ? 1.3 : 0.8} /></>; };
