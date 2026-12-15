// 18 THE RECTANGLE v1 (2026-12-15) - Maple Falls, late October. Sometimes a glowing rectangle appears in the sky; every time, someone disappears.
// One set per beat; the drone camera (takes.ts CAMPATH) flies through them. No captions, no camera shake, no lens blur.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {MapleTown, MapleGround, Canopies, Pines, Hills, MapleSky, PopSign, LampLights, FallingLeaves, TownMist, type V3} from '../../engine/kits/rectangle/town';
import {Rectangle, Vanish, type RectP} from '../../engine/kits/rectangle/rect';
import {Roblox, robloxPoint, type RobloxP} from '../../engine/chars/roblox';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {FOLK, GUESTS, WALKER, BDAD, ROBE, GROOM, BRIDE, OFFICIANT} from './cast';
import {SHOT_REAL as R} from './timeline';
import {ENV, SHP} from './lips';
import {todOf, skyOf} from './look';
import * as Q from './places';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'rectangle/voice_v1.wav', bed: null};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const PI = Math.PI;
/** lip sync from the voice (lips.ts, 100 Hz; already snapped to mouth levels + held 60 ms + 40 ms lead) */
export const lip = (t: number): {talk: number; mouthShape?: 'o' | 'e' | 'm'} => { const i = Math.max(0, Math.min(ENV.length - 1, Math.round(t * 100))), v = (ENV.charCodeAt(i) - 48) / 40, sh = SHP[i];
  return {talk: Math.max(0, Math.min(1, v)), mouthShape: sh === 'o' ? 'o' : sh === 'e' ? 'e' : sh === 'm' ? 'm' : undefined}; };

/** the whole town for a time of day */
const World: React.FC<{t: number; cam: THREE.Vector3; tod: Tod; rect?: RectP; sign?: number}> = ({t, cam, tod, rect, sign = 2000}) => {
  const night = tod === 'rcnight' || tod === 'rcroom' || tod === 'rcblue', morn = tod === 'rcmorn';
  return <><MapleGround /><MapleTown lit={night ? 1.2 : morn ? 0.5 : 0.35} lamps={night ? 1 : 0} /><Canopies /><Pines /><Hills /><MapleSky mode={skyOf(tod)} cam={cam} />
    <PopSign n={sign} />{night && <LampLights cam={cam} />}<TownMist cam={cam} t={t} op={night ? 0.2 : morn ? 0.13 : 0.08} near={4} col={night ? '#7888b4' : morn ? '#f0e6d8' : '#eef2f6'} n={night ? 620 : 420} />{rect && <Rectangle t={t} {...rect} />}</>;
};
/** townsfolk on the Main Street sidewalks near the camera */
const Folk: React.FC<{t: number; cam: THREE.Vector3; near?: number; skip?: (x: number, z: number) => boolean}> = ({t, cam, near = 70, skip}) => <>{Q.WALKERS.map((w) => {
  const a = Q.folkAt(w, t); if (Math.hypot(a.p[0] - cam.x, a.p[2] - cam.z) > near || skip?.(a.p[0], a.p[2])) return null;
  const c: RobloxP = {who: FOLK[w.i % FOLK.length], p: a.p, ry: a.ry, t, walk: a.walk, stepLen: 0.56, stride: 1, blink: true, expr: 'neutral'};
  return <Roblox key={w.i} c={c} />; })}</>;
/** a paper grocery bag (+ a baguette and apples); falls when dropped (drop = seconds since let go, -1 = held) */
const Bag: React.FC<{p: V3; ry: number; drop?: number}> = ({p, ry, drop = -1}) => {
  const u = drop < 0 ? 0 : Math.min(1, drop / 0.32), y = drop < 0 ? p[1] : p[1] - (p[1] - 0.12) * u * u, tip = drop < 0 ? 0 : Q.sm((drop - 0.28) / 0.25) * 1.35;
  return <group position={[p[0], y, p[2]]} rotation={[0, ry, 0]}><group rotation={[0, 0, tip]} position={[0, 0, 0]}>
    <mesh position={[0, 0.17, 0]} castShadow><boxGeometry args={[0.3, 0.36, 0.2]} /><meshStandardMaterial color="#b8905a" roughness={0.95} /></mesh>
    <mesh position={[0.06, 0.42, 0]} rotation-z={0.15} castShadow><cylinderGeometry args={[0.035, 0.04, 0.34, 8]} /><meshStandardMaterial color="#d8a860" roughness={0.9} /></mesh>
    <mesh position={[-0.07, 0.36, 0.03]}><sphereGeometry args={[0.05, 10, 8]} /><meshStandardMaterial color="#b8261e" roughness={0.4} /></mesh></group>
    {drop > 0.4 && [0, 1, 2].map((k) => { const d = Math.min(1, (drop - 0.4) / 1.2), e = 1 - (1 - d) ** 2; return <mesh key={k} position={[0.2 + e * (0.4 + k * 0.25), 0.05, (k - 1) * 0.18 * e]}><sphereGeometry args={[0.05, 10, 8]} /><meshStandardMaterial color="#b8261e" roughness={0.4} /></mesh>; })}</group>;
};
/** a coffee mug (falls when dropped) */
const Mug: React.FC<{p: V3; drop?: number; floor?: number}> = ({p, drop = -1, floor = 0.5}) => { const u = drop < 0 ? 0 : Math.min(1, drop / 0.3), y = drop < 0 ? p[1] : p[1] - (p[1] - floor - 0.05) * u * u, tip = drop < 0 ? 0 : Q.sm((drop - 0.28) / 0.15) * PI / 2;
  return <group position={[p[0], y, p[2]]} rotation={[tip, 0, 0]}><mesh castShadow><cylinderGeometry args={[0.045, 0.04, 0.1, 14]} /><meshStandardMaterial color="#c83a2a" roughness={0.35} /></mesh>
    <mesh position={[0.05, 0, 0]} rotation-x={PI / 2}><torusGeometry args={[0.025, 0.008, 6, 12]} /><meshStandardMaterial color="#c83a2a" roughness={0.35} /></mesh></group>; };
/** a wheeled trash bin with a lid */
const TrashBin: React.FC<{p: V3; ry: number; tilt?: number}> = ({p, ry, tilt = 0}) => <group position={p} rotation={[0, ry, 0]}><group rotation={[tilt, 0, 0]}>
  <mesh position={[0, 0.52, 0]} castShadow><boxGeometry args={[0.6, 0.95, 0.7]} /><meshStandardMaterial color="#2e4a3a" roughness={0.6} /></mesh>
  <mesh position={[0, 1.02, 0.02]} castShadow><boxGeometry args={[0.66, 0.06, 0.76]} /><meshStandardMaterial color="#26402e" roughness={0.6} /></mesh>
  {[-0.25, 0.25].map((x) => <mesh key={x} position={[x, 0.1, 0.33]} rotation-z={PI / 2}><cylinderGeometry args={[0.1, 0.1, 0.06, 12]} /><meshStandardMaterial color="#1a1a1a" /></mesh>)}</group></group>;
/** white folding chair */
const Chair: React.FC<{p: V3; ry: number}> = ({p, ry}) => <group position={p} rotation={[0, ry, 0]}>
  <mesh position={[0, 0.46, 0]} castShadow><boxGeometry args={[0.44, 0.04, 0.42]} /><meshStandardMaterial color="#f4f2ec" roughness={0.5} /></mesh>
  <mesh position={[0, 0.78, -0.2]} castShadow><boxGeometry args={[0.44, 0.34, 0.03]} /><meshStandardMaterial color="#f4f2ec" roughness={0.5} /></mesh>
  {[[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]].map(([x, z], i) => <mesh key={i} position={[x, 0.23, z]}><cylinderGeometry args={[0.015, 0.015, 0.46, 6]} /><meshStandardMaterial color="#e8e6e0" /></mesh>)}</group>;
const Bouquet: React.FC<{p: V3}> = ({p}) => <group position={p}>{[[0, 0.06, 0, '#f4f0f4'], [0.05, 0.04, 0.02, '#e8a0b0'], [-0.05, 0.04, 0.01, '#f4f0f4'], [0.01, 0.03, -0.05, '#d87080'], [-0.02, 0.02, 0.05, '#f8d8e0']].map(([x, y, z, c], i) =>
  <mesh key={i} position={[x as number, y as number, z as number]}><sphereGeometry args={[0.05, 10, 8]} /><meshStandardMaterial color={c as string} roughness={0.7} /></mesh>)}
  <mesh position={[0, -0.08, 0]}><cylinderGeometry args={[0.02, 0.015, 0.16, 6]} /><meshStandardMaterial color="#4a6a3a" /></mesh></group>;

export const SetBefore: React.FC<P> = ({f, cam, tod}) => {
  const t = f / 30, n = shotAt(f).name;
  switch (n) {
    case 'a_town': return <><World t={t} cam={cam} tod={tod} rect={{k: Q.rectK(t)}} /><Folk t={t} cam={cam} near={120} /></>;
    case 'a_vanish': { // the man with the grocery bag: walks +x, eases to a stop, looks up at the sky over his shoulder, then he is gone
      const a = Q.walkerAt(t), u = Q.vanishU(t, Q.WALK.gone), look = Q.sm((t - Q.WALK.look) / 0.5), p: V3 = [a.x, 0.12, Q.WALK.z];
      const c: RobloxP = {who: WALKER, p, ry: PI / 2, t, walk: a.walk, stepLen: 0.56, stride: a.stride, blink: true, expr: look > 0.5 ? 'scared' : 'neutral', look: -0.35 * look, nod: -0.62 * look};
      const hand = robloxPoint(c, 'handR'), drop = u >= 0.5 ? (u - 0.5) * 0.8 : -1;
      return <><World t={t} cam={cam} tod={tod} rect={{k: 1}} /><Folk t={t} cam={cam} skip={(x, z) => z < 0 && Math.abs(x - a.x) < 14} />
        {u < 0.5 && <Roblox c={c} />}<Bag p={[hand[0], hand[1] - 0.4, hand[2]]} ry={PI / 2} drop={drop} />
        <Vanish p={[p[0], 0.12, p[2]]} u={u} h={1.85} seed={3} /></>; }
    case 'a_breakfast': { // Dad on the front step (Cape Cod S-85, faces +z) with his coffee; gone
      const L = Q.BFAST, u = Q.vanishU(t, Q.BF_GONE, 0.55), p: V3 = [L.x, 0.5, L.fz + 0.45];
      const c: RobloxP = {who: BDAD, p, ry: 0, t, blink: true, expr: 'smile', hands: {r: [0.3, 1.05, 0.32], k: 1, space: 'local'}, nod: -0.25};
      const hand = robloxPoint(c, 'handR'), drop = u >= 0.5 ? (u - 0.5) * 0.55 : -1;
      return <><World t={t} cam={cam} tod={tod} rect={{k: 1, light: 0.5}} />{u < 0.5 && <Roblox c={c} />}<Mug p={[hand[0], hand[1] + 0.06, hand[2] + 0.04]} drop={drop} floor={0.5} />
        <Vanish p={p} u={u} h={1.85} seed={5} /></>; }
    case 'a_midnight': { // a woman in her robe at the curb with the trash bin (Queen Anne S-100); gone
      const L = Q.MIDN, u = Q.vanishU(t, Q.MN_GONE, 0.6), p: V3 = [L.x + 2.2, 0.12, -5.6], bin: V3 = [L.x + 2.25, 0.12, -4.95];
      const c: RobloxP = {who: ROBE, p, ry: 0, t, blink: true, expr: 'neutral', nod: -0.35, hands: {r: [bin[0] + 0.1, 1.08, bin[2] + 0.3], l: [bin[0] - 0.15, 1.08, bin[2] + 0.3], k: 1, space: 'world'}};
      return <><World t={t} cam={cam} tod={tod} rect={{k: 1}} />{u < 0.5 && <Roblox c={c} />}<TrashBin p={bin} ry={PI} tilt={u < 0.5 ? 0.12 : 0.12 * (1 - Q.sm((u - 0.5) / 0.2))} />
        <Vanish p={p} u={u} h={1.75} seed={7} /></>; }
    case 'a_wedding': { // the couple in the gazebo; the groom is gone mid-vow; the bride is left holding nothing
      const u = Q.vanishU(t, Q.WED_GONE, 0.6), gone = u >= 0.5, shock = Q.sm((t - Q.WED_GONE - 0.35) / 0.3);
      const groom: RobloxP = {who: GROOM, p: Q.GROOM_P, ry: PI / 2, t, blink: true, expr: 'smile', hands: {r: [Q.GZ[0] - 0.05, 1.75, Q.GZ[2] - 0.12], k: 1, space: 'world'}};
      const bride: RobloxP = {who: BRIDE, p: Q.BRIDE_P, ry: -PI / 2, t, blink: true, expr: shock > 0.5 ? 'scared' : 'smile', lean: -0.08 * shock,
        hands: {l: [Q.GZ[0] + 0.05, 1.75 + 0.1 * shock, Q.GZ[2] - 0.12], r: [Q.GZ[0] + 0.55, 1.62, Q.GZ[2] + 0.1], k: 1, space: 'world'}};
      return <><World t={t} cam={cam} tod={tod} rect={{k: 1, light: 0.4}} />
        {!gone && <Roblox c={groom} />}<Roblox c={bride} /><Bouquet p={[Q.GZ[0] + 0.55, 1.66, Q.GZ[2] + 0.1]} />
        <Roblox c={{who: OFFICIANT, p: Q.OFF_P, ry: 0, t, blink: true, expr: shock > 0.5 ? 'scared' : 'smile', hands: {l: [0.15, 1.05, 0.3], r: [-0.15, 1.05, 0.3], k: 1, space: 'local'}}} />
        {Q.CHAIRS.map((ch) => <group key={ch.i}><Chair p={ch.p} ry={PI} /><Roblox c={{who: GUESTS[ch.i % GUESTS.length], p: ch.p, ry: PI, t: t + ch.i, sit: 1, sitFix: true, blink: true, expr: shock > 0.5 && ch.i % 3 !== 0 ? 'scared' : 'smile', look: shock * (Q.rnd(ch.i) - 0.5) * 0.4}} /></group>)}
        <Vanish p={Q.GROOM_P} u={u} h={1.9} seed={9} /></>; }
    default: return <World t={t} cam={cam} tod={tod} rect={{k: 1}} />;
  }
};
const CamFill: React.FC<{cam: THREE.Vector3; k?: number}> = ({cam, k = 1}) => <pointLight position={[cam.x, cam.y + 2.5, cam.z]} intensity={2.2 * k} distance={14} decay={1.2} color="#f2f0ea" />;
export const SetAfter: React.FC<P> = ({f, cam, tod}) => { const t = f / 30, night = tod === 'rcnight';
  return <><FallingLeaves t={t} cam={cam} n={night ? 160 : 220} op={night ? 0.75 : 0.95} /><CamFill cam={cam} k={night ? 0.7 : 0.5} /></>; };
