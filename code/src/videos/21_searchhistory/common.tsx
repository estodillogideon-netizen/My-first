// 21 SEARCH HISTORY: shared staging pieces - Pleasant Hills by day, lip sync, camera fill, lying in bed, a person with a forehead.
import React from 'react';
import * as THREE from 'three';
import {PleasantHills, PhGround, PhCanopies, PhHills} from '../../engine/kits/searchhistory/town';
import {MapleSky} from '../../engine/kits/rectangle/town';
import {Brow, BrowLoad, BrowRing, type BrowP} from '../../engine/kits/searchhistory/brow';
import {ENV, SHP} from './lips';
import {Roblox, robloxPoint, sitHeight, type RobloxP, type RExpr} from '../../engine/chars/roblox';
export {robloxPoint, sitHeight, Brow, BrowLoad, BrowRing};
type V3 = [number, number, number];
const PI = Math.PI;

/** lip sync from the voice (lips.ts, 100 Hz) */
export const lip = (t: number): {talk: number; mouthShape?: 'o' | 'e' | 'm'} => { const i = Math.max(0, Math.min(ENV.length - 1, Math.round(t * 100))), v = (ENV.charCodeAt(i) - 48) / 40, sh = SHP[i];
  return {talk: Math.max(0, Math.min(1, v)), mouthShape: sh === 'o' ? 'o' : sh === 'e' ? 'e' : sh === 'm' ? 'm' : undefined}; };
export const lipIn = (t: number, t0: number, t1: number) => (t >= t0 && t <= t1 ? lip(t) : {talk: 0});
/** a chatting mouth for extras (not the voice): bursts of talk */
export const chat = (t: number, seed: number) => { const s = Math.sin(t * 1.3 + seed * 2.1) > 0.15 ? 1 : 0; return s * (0.25 + 0.3 * Math.abs(Math.sin(t * 11 + seed))); };

/** Pleasant Hills: sky, the suburb, lawns, canopies, hills */
export const World: React.FC<{cam: THREE.Vector3; mode?: 'morning' | 'day'}> = ({cam, mode = 'morning'}) =>
  <><MapleSky mode={mode} cam={cam} /><PleasantHills /><PhGround /><PhCanopies /><PhHills /></>;
export const CamFill: React.FC<{cam: THREE.Vector3; k?: number; col?: string}> = ({cam, k = 1, col = '#f2f0ea'}) => <pointLight position={[cam.x, cam.y + 2.5, cam.z]} intensity={2.2 * k} distance={14} decay={1.2} color={col} />;

/** lying on the back in a bed whose head is toward -z (room ry 0): `up` 0 = flat .. 1 = sitting up */
export const inBed = (who: string, p: V3, t: number, up: number, extra: Partial<RobloxP> = {}): RobloxP => {
  const rx = -PI / 2 * (1 - up), flex = PI / 2 * up;
  return {who, p, ry: 0, t, blink: true, idle: 0.4, body: {rx}, legs: {l: [flex, 0.04, 0], r: [flex, 0.04, 0], k: 1},
    hands: up < 0.5 ? {l: [0.24, 0.88, 0.04], r: [-0.24, 0.88, 0.04], k: 1 - up * 2, space: 'local'} : undefined, ...extra};
};
/** a person, optionally with a forehead (brow: the Brow props without `who`), a loading wheel, or the LED ring */
export type Fore = Omit<BrowP, 'who'>;
export const Who: React.FC<{c: RobloxP; brow?: Fore | null; load?: {t: number; k?: number} | null; ring?: {t: number; rows: string[][]; red?: string; k?: number; hold?: number; back?: boolean} | null}> = ({c, brow, load, ring}) =>
  <Roblox c={c} onHead={(brow || load || ring) ? <>{brow && <Brow who={c.who} {...brow} />}{load && <BrowLoad who={c.who} t={load.t} k={load.k} />}{ring && <BrowRing who={c.who} t={ring.t} rows={ring.rows} red={ring.red} k={ring.k} hold={ring.hold} back={ring.back} />}</> : undefined} />;
export type {RExpr, RobloxP};
