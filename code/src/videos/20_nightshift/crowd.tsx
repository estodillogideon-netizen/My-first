// 20 NIGHT SHIFT: the crowd on HET PLEIN in front of the stage (the 3 AM battle, the noon final). Full Roblox people, culled by distance.
import React from 'react';
import * as THREE from 'three';
import {Roblox, robloxPoint, type RobloxP, type RExpr} from '../../engine/chars/roblox';
import {STAGE, rnd} from '../../engine/kits/nightshift/town';
import {FanSign} from '../../engine/kits/nightshift/sets2';
import {FOLK, MOM, DAD, TEACHER} from './cast';
import {chat} from './common';
type V3 = [number, number, number];
const PI = Math.PI;
export type Mood = 'watch' | 'cheer' | 'laugh' | 'wow' | 'chant' | 'gasp' | 'bounce';
export type Fan = {i: number; p: V3; who: string; ry: number; sign?: string; h: number};
/** ~90 people in loose rows from the stage front (z -37) back to z -17, a gap down the middle for the camera */
export const FANS: Fan[] = (() => { const o: Fan[] = []; let i = 0;
  for (let r = 0; r < 9; r++) for (let k = 0; k < 13; k++) { const x = -13 + k * 2.15 + (rnd(i * 3 + 1) - 0.5) * 0.9 + (r % 2) * 1.0, z = -36.2 + r * 2.2 + (rnd(i * 5 + 2) - 0.5) * 0.8;
    if (Math.abs(x) < 1.3 && r > 1) { i++; continue; } if (rnd(i * 7 + 4) < 0.14 && r > 0) { i++; continue; }
    const who = i === 17 ? MOM : i === 18 ? DAD : i === 40 ? TEACHER : FOLK[(i * 7 + r) % FOLK.length];
    o.push({i, p: [x, 0.06, z], who, ry: Math.atan2(STAGE[0] - x, STAGE[2] + 1 - z) + (rnd(i) - 0.5) * 0.3, sign: rnd(i * 11 + 6) < 0.12 ? (rnd(i) < 0.5 ? 'NIGHT|LEO' : 'WE \u2665|LEO') : undefined, h: rnd(i * 13 + 1)});
    i++; }
  return o; })();
/** a fan's pose for a mood (k = how much of it) */
export const fanPose = (f: Fan, t: number, mood: Mood, k = 1): RobloxP => {
  const ph = t * (5 + f.h * 2) + f.i, jump = Math.max(0, Math.sin(ph)) * 0.12, base: RobloxP = {who: f.who, p: f.p, ry: f.ry, t: t + f.i, blink: true, idle: 0.6};
  switch (mood) {
    case 'cheer': return {...base, expr: f.i % 3 ? 'laugh' : 'grin', p: [f.p[0], f.p[1] + jump * k, f.p[2]], talk: 0.6 * k, mouthShape: 'o',
      arms: {flex: 2.6 + 0.3 * Math.sin(ph * 1.3), abd: 0.45, elbow: 0.25, k}, look: 0.15 * Math.sin(t * 2 + f.i)};
    case 'chant': return {...base, expr: 'grin', talk: (Math.sin(t * 9) > 0 ? 0.7 : 0.15) * k, mouthShape: 'o',
      hands: {r: [-0.2, 1.45 + 0.25 * Math.max(0, Math.sin(t * 9 + 1)), 0.25], l: [0.2, 1.45 + 0.25 * Math.max(0, Math.sin(t * 9)), 0.25], k, space: 'local'}};
    case 'laugh': return {...base, expr: 'laugh', talk: 0.5 + 0.3 * Math.sin(t * 14 + f.i), mouthShape: 'o', lean: 0.25 * Math.abs(Math.sin(t * 7 + f.i)) * k, nod: -0.15 * k,
      hands: f.i % 2 ? {l: [0.18, 0.95, 0.2], r: [-0.18, 0.95, 0.2], k, space: 'local'} : {r: {at: [-0.3, 1.3, 0.55], fingers: [0, 0, 1]}, l: [0.18, 0.95, 0.2], k, space: 'local'}};
    case 'wow': return {...base, expr: 'wow', mouthShape: 'o', talk: 0.6 * k, hands: f.i % 3 === 0 ? {l: [0.08, 1.4, 0.22], r: [-0.08, 1.4, 0.22], k, space: 'local'} : undefined, lean: -0.08 * k};
    case 'gasp': return {...base, expr: 'scared', mouthShape: 'o', talk: 0.7 * k, hands: {l: [0.1, 1.38, 0.22], r: [-0.1, 1.38, 0.22], k, space: 'local'}, lean: -0.12 * k};
    case 'bounce': return {...base, expr: 'smile', p: [f.p[0], f.p[1] + 0.06 * Math.abs(Math.sin(t * PI * 2)) * k, f.p[2]], talk: chat(t, f.i) * 0.4};
    default: return {...base, expr: f.i % 4 ? 'smile' : 'neutral', talk: chat(t, f.i) * 0.5, look: 0.25 * Math.sin(t * 0.7 + f.i)};
  }
};
/** the crowd: everyone within `near` of the camera and not behind it. mood(f) picks each one's mood; signs go up when signs > 0 */
export const PlazaCrowd: React.FC<{t: number; cam: THREE.Vector3; mood: (f: Fan) => Mood; k?: number; near?: number; signs?: number; look?: V3; skip?: [number, number][]}> = ({t, cam, mood, k = 1, near = 45, signs = 0, look, skip = []}) => {
  const fwd = look ? new THREE.Vector3(look[0] - cam.x, 0, look[2] - cam.z).normalize() : null;
  return <>{FANS.map((f) => { const dx = f.p[0] - cam.x, dz = f.p[2] - cam.z; if (Math.hypot(dx, dz) > near) return null;
    if (fwd && dx * fwd.x + dz * fwd.z < -3) return null;
    if (skip.some(([x, z]) => Math.hypot(f.p[0] - x, f.p[2] - z) < 1.1)) return null;
    const c = fanPose(f, t, mood(f), k), up = f.sign && signs > 0;
    const c2: RobloxP = up ? {...c, hands: {l: [0.1, 1.6 + 0.08 * Math.sin(t * 6 + f.i), 0.2], r: [-0.1, 1.6 + 0.08 * Math.sin(t * 6 + f.i), 0.2], k: signs, space: 'local'}, arms: undefined} : c;
    const hs = up ? robloxPoint(c2, 'handL') : null;
    return <group key={f.i}><Roblox c={c2} />{hs && <FanSign p={[hs[0] - 0.1 * Math.cos(f.ry), hs[1] + 0.15, hs[2] + 0.1 * Math.sin(f.ry)]} ry={f.ry} tilt={0.1 * Math.sin(t * 3 + f.i)} text={f.sign!} bg={f.i % 2 ? '#f4f2ec' : '#1a1a22'} fg={f.i % 2 ? '#d82a6a' : '#f2c230'} s={0.9} />}</group>; })}</>;
};
export type {RExpr};
