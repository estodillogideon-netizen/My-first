// 21 SEARCH HISTORY block F-G (42.3 - 63.5 s): 6 A.M., the mirror. His forehead is so full it wraps round his head - Times Square: two LED
// rows scrolling opposite ways; the red one slides to the front: "how to talk to Emma without passing out - searched 47 times". Mom (robe,
// coffee) walks in behind him, reads the back of his head: "Toy Story 3?". Then the disguise at the front door - "you look like a hostage".
import React from 'react';
import * as THREE from 'three';
import {robloxPoint, type RobloxP} from '../../engine/chars/roblox';
import {Bath, std, Cy, Bx} from '../../engine/kits/searchhistory/rooms';
import {LEO_PJ, LEO_DIS, MOM_AM, MOM} from './cast';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';
import {Who, lipIn, type RExpr} from './common';
import {HISTORY} from './beats_e';
type V3 = [number, number, number];
const PI = Math.PI, sm = Q.sm;

export const RED = 'how to talk to Emma without passing out  (x47)';
/** the two LED rows (row 0 holds the red search) */
export const RING_ROWS: string[][] = [[...HISTORY.slice(0, 6), RED, ...HISTORY.slice(6, 12)], HISTORY.slice(12, 26)];
/** how far round the head the band has grown (0..1): from "wrapped" (44.6) for 1.6 s */
export const ringK = (t: number) => sm((t - 44.55) / 1.6);
/** the red row slides to the front and holds: from "in red" (48.3) */
export const ringHold = (t: number) => sm((t - 48.25) / 0.9);
/** a Leo with the ring this morning (any outfit) */
/** back: the red search parks at the back of the head (first period: the kids behind him read it) */
export const ringOf = (t: number, k = ringK(t), hold = ringHold(t), back = false) => ({t, rows: RING_ROWS, red: RED, k, hold, back});

/** Leo at the vanity, facing the mirror (-z) */
export const LEO_SINK: V3 = Q.add3(Q.DAD_SINK, [0, 0, -0.05]);
export const leoMirror = (t: number): RobloxP => { const lt = t - R.f_mirror, run = 1 - sm((lt - 0.0) / 0.75), p = Q.add3(LEO_SINK, [0, 0, 1.6 * run]);
  const shock = sm((t - 44.4) / 0.2), mom = sm((t - R.f_mom - 0.6) / 0.4), toy = sm((t - R.f_toy - 0.2) / 0.3);
  return {who: LEO_PJ, p, ry: PI, t, blink: true, walk: (1.6 - 1.6 * run) / 0.5, stride: run > 0.02 ? 1.4 : 0, run: run > 0.02 ? 1 : 0, idle: 0.5,
    expr: toy > 0.5 ? 'scared' : shock > 0.5 ? (t > R.f_red ? 'worried' : 'wow') : 'neutral', look: 0.6 * mom * (1 - toy) - 0.1 * toy, nod: -0.08 * shock,
    hands: t > R.f_times && t < R.f_mom ? {l: 'ear', r: 'ear', k: sm((t - R.f_times) / 0.3) * (1 - sm((t - R.f_mom + 0.3) / 0.3))} : undefined}; };
/** Mom: walks in behind him with her coffee, leans to read the back of his head, whispers */
export const momMirror = (t: number): RobloxP => { const lt = t - R.f_mom, w = sm(lt / 0.9), lean = sm((lt - 0.9) / 0.4);
  const p = Q.add3(LEO_SINK, [0.55 - 0.15 * w, 0, 1.9 - 1.25 * w]);
  return {who: MOM_AM, p, ry: PI + 0.35 * (1 - lean) + 0.1, t, blink: true, walk: 1.25 * w / 0.5, stride: w > 0.02 && w < 0.98 ? 1 : 0, lean: 0.25 * lean, nod: 0.15 * lean, tilt: 0.15 * lean,
    expr: t > R.f_toy ? 'worried' : 'neutral', ...lipIn(t, R.f_toy - 0.05, R.f_toy + 1.0), hands: {r: [-0.2, 1.05, 0.3], k: 1, space: 'local'}}; };
export const MirrorF: React.FC<{t: number}> = ({t}) => { const leo = leoMirror(t), mom = t > R.f_mom - 0.05 ? momMirror(t) : null;
  const glowCol = new THREE.Color('#ffd86a'), lk = ringK(t), head = robloxPoint(leo, 'head');
  return <><Bath light={1} />
    <Who c={leo} ring={t > 44.5 ? ringOf(t) : null} />
    {mom && <><Who c={mom} brow={{lines: ['is it normal to like the dog more'], style: 'bar'}} /><Cup p={robloxPoint(mom, 'handR')} /></>}
    {lk > 0.05 && <pointLight position={[head[0], head[1] + 0.25, head[2] + 0.4]} intensity={1.6 * lk} distance={1.6} decay={1.6} color={glowCol} />}</>; };
const Cup: React.FC<{p: V3}> = ({p}) => <group position={[p[0], p[1] + 0.03, p[2] + 0.04]}><Cy r={0.04} r2={0.035} h={0.1} p={[0, 0, 0]} m={std('#f2f0ea', 0.4)} /><Cy r={0.034} h={0.005} p={[0, 0.048, 0]} m={std('#5a3418', 0.3)} /></group>;

// ================================================================ g_disguise + g_hostage: the front door of Leo's house
/** Leo's front door (world) and where he stops on the walk */
export const LEO_DOOR = Q.DOOR_LEO;
export const Disguise: React.FC<{t: number}> = ({t}) => { const lt = t - R.g_disguise, door = LEO_DOOR, out = sm(lt / 1.2), pose = sm((lt - 1.4) / 0.4);
  // the porch floor is 0.5 m up (house front at door z - 2.0, porch edge at door z - 0.3): he steps down the front steps on the way out
  const z = door[2] - 1.35 + 2.4 * out, y = 0.05 + 0.5 * (1 - sm((z - (door[2] - 0.3)) / 0.55)), p: V3 = [door[0], y, z];
  const leo: RobloxP = {who: LEO_DIS, p, ry: 0, t, blink: true, walk: 2.4 * out / 0.5, stride: out > 0.02 && out < 0.98 ? 1 : 0, expr: t > R.g_hostage + 0.8 ? 'sad' : 'grin',
    hands: pose > 0.01 && t < R.g_hostage ? {l: [0.32, 1.0, 0.1], r: [-0.32, 1.0, 0.1], k: pose, space: 'local'} : undefined, look: t > R.g_hostage ? -0.9 * sm((t - R.g_hostage) / 0.3) : 0};
  const mom: RobloxP = {who: MOM, p: [door[0] + 0.7, 0.55, door[2] - 1.6], ry: -0.2, t, blink: true, expr: t > R.g_hostage ? 'worried' : 'neutral', lean: t > R.g_hostage ? 0.1 : 0,
    ...lipIn(t, R.g_hostage, R.g_hostage + 2.0), hands: {l: [0.12, 1.1, 0.3], r: [-0.12, 1.1, 0.3], k: t > R.g_hostage ? 1 : 0, space: 'local'}};
  return <><Who c={leo} brow={null} />{t > R.g_hostage - 0.6 && <Who c={mom} brow={{lines: ['how to tell my son he looks weird'], style: 'bar'}} />}</>; };
void Bx;
export type {RExpr};
