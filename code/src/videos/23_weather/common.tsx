// 23 THE WEATHER MAN: shared staging pieces - Sunny Shores (summer lake town), lip sync, camera fill.
import React from 'react';
import * as THREE from 'three';
import {SunnyTown, SunnyGround, SunnyCanopies, SunnyPines, SunnyHills, SunnySky, Lake, QuakeLots, WarehouseBox, TacoShackProp, type SkyMode} from '../../engine/kits/weather/town';
import {ENV, SHP} from './lips';
import {Roblox, robloxPoint, sitHeight, type RobloxP, type RExpr} from '../../engine/chars/roblox';
export {robloxPoint, sitHeight, Roblox};
export type {RExpr, RobloxP};

/** lip sync from the voice (lips.ts, 100 Hz) */
export const lip = (t: number): {talk: number; mouthShape?: 'o' | 'e' | 'm'} => { const i = Math.max(0, Math.min(ENV.length - 1, Math.round(t * 100))), v = (ENV.charCodeAt(i) - 48) / 40, sh = SHP[i];
  return {talk: Math.max(0, Math.min(1, v)), mouthShape: sh === 'o' ? 'o' : sh === 'e' ? 'e' : sh === 'm' ? 'm' : undefined}; };
export const lipIn = (t: number, t0: number, t1: number) => (t >= t0 && t <= t1 ? lip(t) : {talk: 0});
/** a chatting mouth for extras (not the voice): bursts of talk */
export const chat = (t: number, seed: number) => { const s = Math.sin(t * 1.3 + seed * 2.1) > 0.15 ? 1 : 0; return s * (0.25 + 0.3 * Math.abs(Math.sin(t * 11 + seed))); };

/** Sunny Shores: sky, the town, the lake, lawns, canopies, pines, hills. quake(id) wobbles the downtown lots */
export type WhPose = {at?: [number, number, number]; rot?: [number, number, number]; s?: number};
export const World: React.FC<{cam: THREE.Vector3; t: number; sky?: SkyMode; lake?: number; quake?: (id: string) => [number, number, number, number]; tint?: string; wh?: WhPose | null; taco?: number}> = ({cam, t, sky = 'day', lake, quake, tint, wh, taco}) =>
  <><SunnySky mode={sky} cam={cam} tint={tint} /><SunnyTown /><QuakeLots shake={quake} /><SunnyGround /><SunnyCanopies /><SunnyPines /><SunnyHills /><Lake t={t} level={lake} />
    {(wh === undefined ? (t < EATEN ? {} : null) : wh) && <WarehouseBox {...(wh ?? {})} />}<TacoShackProp squash={taco ?? (t > STOMPED ? 1 : 0)} /></>;
/** after Gerald: the WAREHOUSE CLUB is gone (eaten) and the TACO SHACK stays flat */
const EATEN = 69.3, STOMPED = 68.2;
export const CamFill: React.FC<{cam: THREE.Vector3; k?: number; col?: string}> = ({cam, k = 1, col = '#f2ece2'}) => <pointLight position={[cam.x, cam.y + 2.5, cam.z]} intensity={2.2 * k} distance={14} decay={1.2} color={col} />;
