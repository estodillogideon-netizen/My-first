// 22 HAUNTED HOUSEWARES: shared staging pieces - Maple Falls in Thanksgiving week, lip sync, camera fill.
import React from 'react';
import * as THREE from 'three';
import {WillowCreek, WcGround, WcCanopies, WcHills} from '../../engine/kits/haunted/town';
import {MapleSky} from '../../engine/kits/rectangle/town';
import {MainStreet} from '../../engine/kits/haunted/mainstreet';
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

/** Maple Falls: sky, Main Street downtown, the Juniper Lane suburb, leafy lawns, autumn canopies, hills */
export const World: React.FC<{cam: THREE.Vector3; mode?: 'morning' | 'day' | 'dusk'}> = ({cam, mode = 'day'}) =>
  <><MapleSky mode={mode} cam={cam} /><WillowCreek /><MainStreet /><WcGround /><WcCanopies /><WcHills /></>;
export const CamFill: React.FC<{cam: THREE.Vector3; k?: number; col?: string}> = ({cam, k = 1, col = '#f2ece2'}) => <pointLight position={[cam.x, cam.y + 2.5, cam.z]} intensity={2.2 * k} distance={14} decay={1.2} color={col} />;

/** falling autumn leaves in a box round the camera (deterministic: each leaf drifts down, flutters and wraps) */
const LC = ['#d8641e', '#e8a020', '#b8321e', '#c8801a', '#a8521a', '#d8b030'];
export const Leaves: React.FC<{t: number; cam: THREE.Vector3; n?: number; r?: number}> = ({t, cam, n = 120, r = 10}) => {
  const ms = React.useMemo(() => LC.map((c) => new THREE.MeshStandardMaterial({color: c, roughness: 0.8, side: THREE.DoubleSide})), []);
  const g = React.useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, -0.05); s.bezierCurveTo(0.04, -0.02, 0.04, 0.03, 0, 0.05); s.bezierCurveTo(-0.04, 0.03, -0.04, -0.02, 0, -0.05); return new THREE.ShapeGeometry(s, 6); }, []);
  const D = r * 2, wrap = (v: number, c: number) => c - r + ((((v - (c - r)) % D) + D) % D);
  return <>{Array.from({length: n}, (_, i) => { const h = (k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
    const x = wrap(h(1) * 400 + Math.sin(t * 0.9 + i) * 0.4 + t * 0.35, cam.x), z = wrap(h(2) * 400 + Math.cos(t * 0.7 + i) * 0.4, cam.z), y = wrap(h(3) * 400 - t * (0.7 + h(4) * 0.5), cam.y);
    return <mesh key={i} geometry={g} material={ms[i % ms.length]} position={[x, y, z]} rotation={[t * (1 + h(5) * 2) + i, t * 1.3 + i * 2, Math.sin(t * 3 + i) * 0.8]} scale={1.4 + h(6)} />; })}</>;
};
