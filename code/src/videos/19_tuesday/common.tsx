// 19 TUESDAY: shared staging pieces - the town, lip sync, camera fill.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {SolVista, SVGround, Sea, Palms, SVHills, SVSky, DayBoard, TowerClock, FountainWater, Coaster, Wheel} from '../../engine/kits/tuesday/town';
import {ENV, SHP} from './lips';
import {skyOf} from './look';
import {Roblox, robloxPoint, sitHeight, type RExpr} from '../../engine/chars/roblox';
import {Chair as RChair} from '../../engine/kits/rectangle/rooms';
import {FOLK} from './cast';
import * as Q from './places';

/** lip sync from the voice (lips.ts, 100 Hz) */
export const lip = (t: number): {talk: number; mouthShape?: 'o' | 'e' | 'm'} => { const i = Math.max(0, Math.min(ENV.length - 1, Math.round(t * 100))), v = (ENV.charCodeAt(i) - 48) / 40, sh = SHP[i];
  return {talk: Math.max(0, Math.min(1, v)), mouthShape: sh === 'o' ? 'o' : sh === 'e' ? 'e' : sh === 'm' ? 'm' : undefined}; };
export const lipIn = (t: number, t0: number, t1: number) => (t >= t0 && t <= t1 ? lip(t) : {talk: 0});

/** the whole town: sky, sea, hills, palms, the plaza with its fountain, the clock tower and its day board, the pier rides */
export const World: React.FC<{t: number; cam: THREE.Vector3; tod: Tod; flip?: number; hours?: number; coaster?: number}> = ({t, cam, tod, flip = 0, hours = 10.2, coaster}) =>
  <><SVSky mode={skyOf(tod)} cam={cam} /><SVGround /><Sea t={t} /><SVHills /><SolVista /><Palms /><FountainWater t={t} />
    <DayBoard flip={flip} /><TowerClock hours={hours} /><Coaster u={coaster ?? t * 0.05} /><Wheel t={t} /></>;
export const CamFill: React.FC<{cam: THREE.Vector3; k?: number}> = ({cam, k = 1}) => <pointLight position={[cam.x, cam.y + 2.5, cam.z]} intensity={2.2 * k} distance={14} decay={1.2} color="#f2f0ea" />;

// ---- people in the plaza
export {robloxPoint, sitHeight};
/** a chatting mouth for extras (not the voice): bursts of talk */
export const chat = (t: number, seed: number) => { const s = Math.sin(t * 1.3 + seed * 2.1) > 0.15 ? 1 : 0; return s * (0.25 + 0.3 * Math.abs(Math.sin(t * 11 + seed))); };
export const PlazaFolk: React.FC<{t: number; cam: THREE.Vector3; near?: number; skip?: (x: number, z: number) => boolean; expr?: RExpr}> = ({t, cam, near = 90, skip, expr = 'smile'}) => <>{Q.PLAZA_W.map((w) => {
  const a = Q.pwAt(w, t); if (Math.hypot(a.p[0] - cam.x, a.p[2] - cam.z) > near || skip?.(a.p[0], a.p[2])) return null;
  return <Roblox key={w.i} c={{who: FOLK[w.i % FOLK.length], p: a.p, ry: a.ry, t: t + w.i, walk: a.walk, stepLen: 0.56, stride: a.stride, blink: true, expr: w.i % 3 ? expr : 'neutral', look: Math.sin(t * 0.3 + w.i) * 0.2}} />; })}</>;
const UMB = ['#f4f2ec', '#e84a4a', '#3a8ac8', '#f2c230'];
/** a cafe table with an umbrella (round top, one leg) */
export const CafeTable: React.FC<{p: V3; i: number; umb?: boolean}> = ({p, i, umb = true}) => <group position={p}>
  <mesh position={[0, 0.74, 0]} castShadow receiveShadow><cylinderGeometry args={[0.42, 0.42, 0.03, 28]} /><meshStandardMaterial color="#f4f2ec" roughness={0.4} /></mesh>
  <mesh position={[0, 0.37, 0]}><cylinderGeometry args={[0.03, 0.03, 0.72, 8]} /><meshStandardMaterial color="#2a2a2a" roughness={0.4} metalness={0.6} /></mesh>
  <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.24, 0.26, 0.03, 16]} /><meshStandardMaterial color="#2a2a2a" roughness={0.4} metalness={0.6} /></mesh>
  {umb && <><mesh position={[0, 1.4, 0]}><cylinderGeometry args={[0.022, 0.022, 1.35, 8]} /><meshStandardMaterial color="#f4f2ec" roughness={0.5} /></mesh>
    <mesh position={[0, 2.25, 0]} castShadow><coneGeometry args={[1.25, 0.5, 8, 1, true]} /><meshStandardMaterial color={UMB[i % UMB.length]} roughness={0.8} side={THREE.DoubleSide} /></mesh></>}
</group>;
/** the cafe terrace: tables, chairs, people sitting and chatting. skip = seat keys "table:seat" left empty (story people sit there) */
export const Terrace: React.FC<{t: number; skip?: string[]; noUmb?: number[]; scare?: number}> = ({t, skip = [], noUmb = [], scare = 0}) => <>{Q.CAFE.map((c, i) => <group key={i}><CafeTable p={c.p} i={i} umb={!noUmb.includes(i)} />
  {c.seats.map(([x, z], k) => { const ry = z < c.p[2] ? 0 : Math.PI, who = FOLK[(i * 2 + k + 5) % FOLK.length];
    if (skip.includes(`!${i}:${k}`)) return null;
    return <group key={k}><RChair p={[x, 0.08, z + (z < c.p[2] ? -0.12 : 0.12)]} ry={ry} col="#3a3a3a" />
      {!skip.includes(`${i}:${k}`) && <Roblox c={{who, p: [x, 0.08 + 0.485 - sitHeight(who), z + (z < c.p[2] ? -0.12 : 0.12)], ry, t: t + i * 2 + k, sit: 1, sitFix: true, blink: true, expr: scare > 0.5 ? ((i + k) % 2 ? 'scared' : 'wow') : (i + k) % 2 ? 'laugh' : 'smile',
        talk: scare > 0.5 ? 0 : chat(t, i * 2 + k), look: Math.sin(t * 0.4 + i + k) * 0.25 * (1 - scare), nod: -0.2 * scare, lean: -0.12 * scare,
        hands: scare > 0 ? {l: [0.12 + 0.08 * scare, 0.8 + 0.42 * scare, 0.3 - 0.12 * scare], r: [-0.14 - 0.08 * scare, 0.82 + 0.4 * scare, 0.32 - 0.12 * scare], k: 1, space: 'local'} : {l: [0.12, 0.8, 0.3], r: [-0.14, 0.82, 0.32], k: 0.8, space: 'local'}}} />}</group>; })}</group>)}</>;
type V3 = [number, number, number];

// ---- remotes in hands (used by every beat)
import {Remote, PressFx, sm} from '../../engine/kits/tuesday/props';
import type {RobloxP} from '../../engine/chars/roblox';
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** a remote held in a hand: at the grip, turned to face the camera, tilted back a little */
export const held = (c: RobloxP, cam: THREE.Vector3, side: 'handL' | 'handR' = 'handR') => { const h = robloxPoint(c, side); return {p: [h[0], h[1] + 0.06, h[2]] as V3, rot: [-0.25, Math.atan2(cam.x - h[0], cam.z - h[2]), 0] as [number, number, number]}; };
export const pressV = (t: number, tu: number) => sm((t - tu + 0.05) / 0.05) * (1 - sm((t - tu - 0.15) / 0.1));
/** the remote in c's hand + its burst at tu. show = draw the remote at all */
export const HeldRemote: React.FC<{c: RobloxP; t: number; cam: THREE.Vector3; tu: number; kind?: 'undo' | 'fwd'; side?: 'handL' | 'handR'; s?: number; fx?: number; show?: boolean; dead?: number}> =
  ({c, t, cam, tu, kind = 'undo', side = 'handR', s = 1.3, fx = 0.8, show = true, dead = 0}) => { const R1 = held(c, cam, side);
    return <>{show && <Remote {...R1} kind={kind} press={pressV(t, tu)} glow={dead > 0 ? 0 : 1 - sm((t - tu - 0.4) / 0.4)} s={s} dead={dead} />}
      <PressFx p={add(R1.p, [0, 0.05, 0])} u={(t - tu) / 0.7} cam={cam} s={fx} kind={kind} /></>; };
