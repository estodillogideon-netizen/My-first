// 18 THE RECTANGLE: shared staging pieces - the town for a time of day, the townsfolk, lip sync.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {MapleTown, MapleGround, Canopies, Pines, Hills, MapleSky, PopSign, LampLights, TownMist, type V3} from '../../engine/kits/rectangle/town';
import {Rectangle, type RectP} from '../../engine/kits/rectangle/rect';
import {Tarp, Umbrella} from '../../engine/kits/rectangle/rooms';
import {Roblox, robloxPoint, type RobloxP, type RExpr} from '../../engine/chars/roblox';
import {FOLK} from './cast';
import {ENV, SHP} from './lips';
import {skyOf} from './look';
import * as Q from './places';

/** lip sync from the voice (lips.ts, 100 Hz; already snapped to mouth levels + held 60 ms + 40 ms lead) */
export const lip = (t: number): {talk: number; mouthShape?: 'o' | 'e' | 'm'} => { const i = Math.max(0, Math.min(ENV.length - 1, Math.round(t * 100))), v = (ENV.charCodeAt(i) - 48) / 40, sh = SHP[i];
  return {talk: Math.max(0, Math.min(1, v)), mouthShape: sh === 'o' ? 'o' : sh === 'e' ? 'e' : sh === 'm' ? 'm' : undefined}; };
/** lip sync only between t0 and t1 (mouth eases shut outside) */
export const lipIn = (t: number, t0: number, t1: number) => (t >= t0 && t <= t1 ? lip(t) : {talk: 0});

/** the whole town for a time of day */
export const World: React.FC<{t: number; cam: THREE.Vector3; tod: Tod; rect?: RectP; sign?: number; tarp?: number; mist?: number}> = ({t, cam, tod, rect, sign = 1312, tarp = -1, mist = 1}) => {
  const night = tod === 'rcnight' || tod === 'rcroom' || tod === 'rcblue', morn = tod === 'rcmorn';
  return <><MapleGround /><MapleTown lit={night ? 1.2 : morn ? 0.5 : 0.35} lamps={night ? 1 : 0} /><Canopies /><Pines /><Hills /><MapleSky mode={skyOf(tod)} cam={cam} />
    <PopSign n={sign} />{night && <LampLights cam={cam} />}
    {mist > 0 && <TownMist cam={cam} t={t} op={(night ? 0.2 : morn ? 0.13 : 0.08) * mist} near={4} col={night ? '#7888b4' : morn ? '#f0e6d8' : '#eef2f6'} n={night ? 620 : 420} />}
    {tarp >= 0 && <Tarp glow={tarp} />}
    {rect && <Rectangle t={t} {...rect} />}</>;
};
const UMB = ['#2a3a6a', '#8a2a2a', '#2a5a3a', '#1a1a1e', '#c8902e', '#5a3a6a', '#e8e4dc', '#b84a3a'];
/** how the townsfolk act: walk (default), umb = umbrellas up, duck 0..1 = crouch with hands on the head, down = heads bowed, still = stop walking */
export type FolkMode = {umb?: boolean; duck?: number; down?: number; still?: boolean; up?: number; expr?: RExpr};
/** townsfolk on the Main Street sidewalks near the camera */
export const Folk: React.FC<{t: number; cam: THREE.Vector3; near?: number; skip?: (x: number, z: number) => boolean; m?: FolkMode; tStop?: number}> = ({t, cam, near = 70, skip, m = {}, tStop}) => <>{Q.WALKERS.map((w) => {
  const tw = m.still && tStop !== undefined ? Math.min(t, tStop) : t, a = Q.folkAt(w, tw); if (Math.hypot(a.p[0] - cam.x, a.p[2] - cam.z) > near || skip?.(a.p[0], a.p[2])) return null;
  const duck = m.duck ?? 0, still = m.still && tStop !== undefined && t > tStop, sd = still ? Q.sm((t - tStop!) / 0.35) : 0;
  const c: RobloxP = {who: FOLK[w.i % FOLK.length], p: a.p, ry: a.ry, t: t + w.i, walk: a.walk, stepLen: 0.56, stride: 1 - sd, blink: true, expr: duck > 0.3 ? 'scared' : m.expr ?? 'neutral',
    nod: (m.down ?? 0) * 0.55 - (m.up ?? 0) * 0.6 + duck * 0.45, sit: duck * 0.85, lean: duck * 0.55,
    hands: duck > 0 ? {l: 'ear', r: 'ear', k: Q.sm(duck * 1.6)} : m.umb ? {r: [-0.18, 1.18, 0.22], k: 1, space: 'local'} : undefined};
  const hand = m.umb && duck <= 0 ? robloxPoint(c, 'handR') : null;
  return <group key={w.i}><Roblox c={c} />{hand && <Umbrella p={hand} col={UMB[w.i % UMB.length]} />}</group>; })}</>;
/** a group standing still (story crowd): p, facing ry, gaze up etc. */
export type Stand = {who: string; p: V3; ry: number; expr?: RExpr; nod?: number; look?: number; hands?: RobloxP['hands']; sit?: number; lean?: number; talk?: number; mouthShape?: RobloxP['mouthShape']; tilt?: number; i?: number};
export const Crowd: React.FC<{t: number; list: Stand[]}> = ({t, list}) => <>{list.map((s, i) =>
  <Roblox key={i} c={{who: s.who, p: s.p, ry: s.ry, t: t + (s.i ?? i) * 1.7, blink: true, expr: s.expr ?? 'neutral', nod: s.nod, look: s.look, hands: s.hands, sit: s.sit, sitFix: !!s.sit, lean: s.lean, talk: s.talk, mouthShape: s.mouthShape, tilt: s.tilt}} />)}</>;
export const CamFill: React.FC<{cam: THREE.Vector3; k?: number}> = ({cam, k = 1}) => <pointLight position={[cam.x, cam.y + 2.5, cam.z]} intensity={2.2 * k} distance={14} decay={1.2} color="#f2f0ea" />;
/** a handful of people walking past the camera on Main Street (story crowd, always near): x0 at t0, speed v, dir +-1 along x */
export type Walk = {who: string; x0: number; z: number; v: number; dir: 1 | -1};
export const nearWalkers = (cx: number, n: number, seed = 1): Walk[] => Array.from({length: n}, (_, i) => ({who: FOLK[(i * 7 + seed) % FOLK.length], x0: cx - 14 + Q.rnd(i * 3 + seed) * 28,
  z: (i % 2 ? 1 : -1) * (4.9 + Q.rnd(i * 5 + seed) * 1.3), v: 0.9 + Q.rnd(i + seed * 7) * 0.4, dir: (Q.rnd(i * 11 + seed) < 0.5 ? 1 : -1) as 1 | -1}));
export const Walkers: React.FC<{t: number; t0: number; list: Walk[]; m?: FolkMode; tStop?: number}> = ({t, t0, list, m = {}, tStop}) => <>{list.map((w, i) => {
  const te = tStop !== undefined ? Math.min(t, tStop) : t, d = (te - t0) * w.v, x = w.x0 + w.dir * d, duck = m.duck ?? 0, sd = tStop !== undefined && t > tStop ? Q.sm((t - tStop) / 0.35) : 0;
  const c: RobloxP = {who: w.who, p: [x, 0.12, w.z], ry: w.dir > 0 ? Math.PI / 2 : -Math.PI / 2, t: t + i * 1.3, walk: d / 0.56, stepLen: 0.56, stride: 1 - sd, blink: true,
    expr: duck > 0.3 ? 'scared' : m.expr ?? 'neutral', nod: (m.down ?? 0) * 0.6 - (m.up ?? 0) * 0.6 + duck * 0.45, sit: duck * 0.85, lean: duck * 0.55,
    hands: duck > 0 ? {l: 'ear', r: 'ear', k: Q.sm(duck * 1.6)} : m.umb ? {r: [-0.18, 1.18, 0.22], k: 1, space: 'local'} : undefined};
  const hand = m.umb && duck <= 0 ? robloxPoint(c, 'handR') : null;
  return <group key={i}><Roblox c={c} />{hand && <Umbrella p={hand} col={UMB[i % UMB.length]} />}</group>; })}</>;
