// 14 THE SNOW GLOBE v1 (2026-12-11) - Winterbrook, a cozy snowy town inside a snow globe on a giant kid's desk.
// One set per beat; the drone camera (takes.ts CAMPATH) flies through them.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {SnowTown, Bakery, Glass, GlassSky, GlobeBase, Room, GiantHand, SnowFall, GlobeSnow, GLOBE, POND, groundY} from '../../engine/kits/snowglobe/globe';
import {Roblox, type RExpr} from '../../engine/chars/roblox';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {FOLK, MAX_NOHAT} from './cast';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'snowglobe/voice_v1.wav', bed: null};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const PI = Math.PI;

/** townsfolk walking the sidewalks of Main St (along x) and Church St (along z) */
const Walkers: React.FC<{t: number; n: number; along: 'x' | 'z'; a0: number; a1: number; lanes: number[]; seed?: number; mood?: RExpr}> = ({t, n, along, a0, a1, lanes, seed = 0, mood}) => {
  const o: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) { const k = i + seed, dir = Q.rnd(k) < 0.5 ? 1 : -1, v = 0.9 + Q.rnd(k + 1) * 0.35, L = a1 - a0, d = v * t + Q.rnd(k + 2) * L, a = dir > 0 ? a0 + (d % L) : a1 - (d % L), sl = 0.5;
    const c = lanes[i % lanes.length] + (Q.rnd(k + 3) - 0.5) * 0.6, p: [number, number, number] = along === 'x' ? [a, 0.12, c] : [c, 0.12, a];
    o.push(<Roblox key={i} c={{who: FOLK[(k * 5) % FOLK.length], p, ry: along === 'x' ? dir * PI / 2 : (dir > 0 ? 0 : PI), t, walk: d / sl, stepLen: sl, stride: 0.9,
      expr: mood ?? (['smile', 'neutral', 'smile', 'grin'] as RExpr[])[k % 4], look: 0.3 * Math.sin(t * 0.5 + k), blink: true}} />); }
  return <>{o}</>;
};
/** people standing about the square (b_rumble: they stop and look up) */
const SquareFolk: React.FC<{t: number; up: number}> = ({t, up}) => <>{[[-6, 4.5, 2.2], [-3.5, 7.5, 2.8], [5.5, 6, -2.4], [7, -3, -1.6], [-7.5, -2.5, 1.1], [1.5, -8, 0.2], [-1, 8.6, 3.1]].map(([x, z, ry], i) =>
  <Roblox key={i} c={{who: FOLK[(i * 7 + 3) % FOLK.length], p: [x, 0.12, z], ry, t: t + i, expr: up > 0.5 ? 'worried' : 'smile', look: 0.2 * Math.sin(t * 0.6 + i), nod: -0.55 * up, blink: true,
    wave: i === 2 && up < 0.5 ? 0.7 : 0, waveT: t}} />)}</>;
/** Max's red beanie, blown off, sliding on the ice */
const Hat: React.FC<{x: number; z: number; spin: number}> = ({x, z, spin}) => <group position={[x, 0.09, z]} rotation={[0.5, spin, 0.3]}>
  <mesh castShadow><sphereGeometry args={[0.17, 18, 12, 0, 2 * PI, 0, PI / 2]} /><meshStandardMaterial color="#d42a22" roughness={0.9} side={THREE.DoubleSide} /></mesh>
  <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.175, 0.175, 0.06, 18, 1, true]} /><meshStandardMaterial color="#b82020" roughness={0.95} side={THREE.DoubleSide} /></mesh>
  <mesh position={[0, 0.2, 0]} castShadow><sphereGeometry args={[0.06, 10, 8]} /><meshStandardMaterial color="#f6f0e4" roughness={1} /></mesh></group>;
/** the whole globe (town + glass + base + inner snow) as one piece that the giant can move */
const WholeGlobe: React.FC<{t: number; swirl?: number; o?: {dx: number; dy: number; rz: number; rx: number}}> = ({t, swirl = 0, o = {dx: 0, dy: 0, rz: 0, rx: 0}}) =>
  <group position={[o.dx, o.dy, 0]}><group position={GLOBE.c} rotation={[o.rx, 0, o.rz]}><group position={[-GLOBE.c[0], -GLOBE.c[1], -GLOBE.c[2]]}>
    <SnowTown /><Bakery /><GlobeBase /><GlobeSnow t={t} swirl={swirl} /><Glass win={1} k={1} /></group></group></group>;
/** inside the globe: everything that tilts when it is shaken (pivot = the globe centre) */
const Tilt: React.FC<{r: [number, number]; at?: [number, number, number]; children: React.ReactNode}> = ({r, at = GLOBE.c, children}) =>
  <group position={at} rotation={[r[0], 0, r[1]]}><group position={[-at[0], -at[1], -at[2]]}>{children}</group></group>;

export const SetBefore: React.FC<P> = ({f, cam}) => {
  const t = f / 30, n = shotAt(f).name;
  const inside = (kids: React.ReactNode, tilt: [number, number] = [0, 0], at?: [number, number, number], hum = 0) =>
    <Tilt r={tilt} at={at}><SnowTown /><Bakery /><GlassSky t={t} hum={hum} /><Glass win={0.25} k={0.8} />{kids}</Tilt>;
  switch (n) {
    // ---------------------------------------------------------------- THE HOOK
    case 'a_globe':
      return inside(<><Walkers t={t} n={14} along="x" a0={-84} a1={-20} lanes={[5.5, -5.5]} seed={1} /><Walkers t={t} n={6} along="z" a0={20} a1={80} lanes={[5.5, -5.5]} seed={7} />
        <SquareFolk t={t} up={0} /></>);
    case 'a_inside': return <><Room /><WholeGlobe t={t} /></>;
    case 'a_shook': {
      const s = Q.shakeOf(t), inK = Q.sm((t - Q.HANDS_IN) / (Q.GRAB - Q.HANDS_IN)), off = (1 - inK) * 380;
      return <><Room /><WholeGlobe t={t} swirl={Q.sm((t - Q.SHAKE0) / 0.4)} o={s} />
        {([-1, 1] as const).map((sd) => <GiantHand key={sd} side={sd} p={[sd * (118 + off) + s.dx, 24 + s.dy + (1 - inK) * 120, -30]} yaw={-sd * 0.3} pitch={-0.15} grip={inK} sleeve="#3a5a9a" />)}</>; }
    case 'a_max': {
      const m = Q.maxAt(t), h = Q.hatAt(t), tl = Q.tiltIn(t, 1);
      return inside(<><Roblox c={{who: MAX_NOHAT, p: [m.x, 0.06, m.z], ry: Q.MAX_DIR, t, walk: m.d / 0.42, stepLen: 0.42, stride: 1.4, run: 0.8, expr: 'scared', blink: true,
        hands: {r: [-0.25, 1.0, 0.65], k: 0.7}}} /><Hat x={h.x} z={h.z} spin={h.spin} /></>, tl, [cam.x, cam.y, cam.z]); }
    case 'b_rumble': { const up = Q.sm((t - Q.RUMBLE0 - 0.2) / 0.6);
      return inside(<><SquareFolk t={t} up={up} /><Walkers t={t} n={6} along="x" a0={-60} a1={-20} lanes={[5.5, -5.5]} seed={21} /></>, [0, 0], undefined, Q.sm((t - Q.RUMBLE0) / 1.0)); }
    default:
      return inside(null);
  }
};
const OUT = new Set(['a_inside', 'a_shook']);
const CamFill: React.FC<{cam: THREE.Vector3}> = ({cam}) => <pointLight position={[cam.x, cam.y + 0.8, cam.z]} intensity={3} distance={16} decay={1.2} color="#e8eef8" />;
export const SetAfter: React.FC<P> = ({f, cam}) => { const t = f / 30, n = shotAt(f).name; if (OUT.has(n)) return null;
  const swirl = n === 'a_max' ? 0.8 : 0;
  return <><SnowFall t={t} cam={cam} swirl={swirl} /><SnowFall t={t} cam={cam} swirl={swirl} n={1600} box={90} size={0.16} op={0.8} seed={3} /><CamFill cam={cam} /></>; };
void POND; void groundY;
