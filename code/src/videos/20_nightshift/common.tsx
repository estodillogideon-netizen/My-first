// 20 NIGHT SHIFT: shared staging pieces - the town at night, lip sync, camera fill, lying in bed.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {SolVista, SVGround, Sea, Palms, SVHills, SVSky, TowerClock, FountainWater, Wheel, svMats} from '../../engine/kits/tuesday/town';
import {ENV, SHP} from './lips';
import {skyOf} from './look';
import {Roblox, robloxPoint, sitHeight, type RobloxP, type RExpr} from '../../engine/chars/roblox';
export {robloxPoint, sitHeight};
type V3 = [number, number, number];
const PI = Math.PI;

/** lip sync from the voice (lips.ts, 100 Hz) */
export const lip = (t: number): {talk: number; mouthShape?: 'o' | 'e' | 'm'} => { const i = Math.max(0, Math.min(ENV.length - 1, Math.round(t * 100))), v = (ENV.charCodeAt(i) - 48) / 40, sh = SHP[i];
  return {talk: Math.max(0, Math.min(1, v)), mouthShape: sh === 'o' ? 'o' : sh === 'e' ? 'e' : sh === 'm' ? 'm' : undefined}; };
export const lipIn = (t: number, t0: number, t1: number) => (t >= t0 && t <= t1 ? lip(t) : {talk: 0});
/** a chatting mouth for extras (not the voice): bursts of talk */
export const chat = (t: number, seed: number) => { const s = Math.sin(t * 1.3 + seed * 2.1) > 0.15 ? 1 : 0; return s * (0.25 + 0.3 * Math.abs(Math.sin(t * 11 + seed))); };

/** night: a fifth of the town's windows glow warm (the kit's 'insideLit'); by day they are only faintly warm */
const setNight = (night: boolean) => { const m = svMats()('insideLit') as THREE.MeshStandardMaterial; m.emissiveIntensity = night ? 3.2 : 0.25; m.emissive.set(night ? '#ffc880' : '#ffd8a0'); };
/** the whole town: sky, sea, hills, palms, the plaza, the clock tower */
export const World: React.FC<{t: number; cam: THREE.Vector3; tod: Tod; hours?: number}> = ({t, cam, tod, hours = 3}) => { setNight(tod === 'tunight');
  return <><SVSky mode={skyOf(tod)} cam={cam} /><SVGround /><Sea t={t} /><SVHills /><SolVista /><Palms /><FountainWater t={t} /><TowerClock hours={hours} /><Wheel t={t} /></>; };
export const CamFill: React.FC<{cam: THREE.Vector3; k?: number; col?: string}> = ({cam, k = 1, col = '#f2f0ea'}) => <pointLight position={[cam.x, cam.y + 2.5, cam.z]} intensity={2.2 * k} distance={14} decay={1.2} color={col} />;

/** lying on the back in a bed whose head is toward -z (room ry 0): `up` 0 = flat .. 1 = sitting bolt upright (legs stay on the mattress) */
export const inBed = (who: string, p: V3, t: number, up: number, extra: Partial<RobloxP> = {}): RobloxP => {
  const rx = -PI / 2 * (1 - up), flex = PI / 2 * up;
  return {who, p, ry: 0, t, blink: true, idle: 0.4, body: {rx}, legs: {l: [flex, 0.04, 0], r: [flex, 0.04, 0], k: 1},
    hands: up < 0.5 ? {l: [0.24, 0.88, 0.04], r: [-0.24, 0.88, 0.04], k: 1 - up * 2, space: 'local'} : undefined, ...extra};
};
export const Who: React.FC<{c: RobloxP}> = ({c}) => <Roblox c={c} />;
export type {RExpr};
