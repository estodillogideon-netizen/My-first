// 21 SEARCH HISTORY block I-K (78.4 - 117 s): first period. Nobody notices - then the AC turns on, the hat flies off, the LED band lights
// the room, the kids behind him read every search out loud, standing, hands on hearts like the pledge; the red part - silence.
// Emma turns round: "how to talk to Leo without passing out". Same search. They look at each other - and both pass out.
// The nurse's office: Emma on the next bed, her forehead loading... "he's cute when he's dumb". He jumps off the bed, screams, hugs the
// nurse - and his forehead updates live: "what does dumb mean".
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {robloxPoint, robloxPart, type RobloxP} from '../../engine/chars/roblox';
import {std, Cy, sAt} from '../../engine/kits/searchhistory/rooms';
import {ClassRoom, CLASS, NurseRoom, NURSE} from '../../engine/kits/searchhistory/school';
import {LEO_DIS, LEO_HOOD, EMMA, TEACHER, NURSE as NURSE_WHO} from './cast';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';
import {Who, chat, type RExpr} from './common';
import {seated, CLASSMATES, KID_TXT, LEO_SEAT, EMMA_SEAT} from './beats_c';
import {ringOf} from './beats_f';
import {topple} from './moves';
type V3 = [number, number, number];
const PI = Math.PI, sm = Q.sm;
export const EMMA_TXT = 'how to talk to Leo without passing out', CUTE = '...he\'s cute when he\'s dumb', DUMB = 'what does dumb mean';
const HAT_T = 83.55;   // the hat lifts off
/** the readers: the kids in the rows behind Leo (rows 2/3 = z 1.0 / 2.3 behind... Leo is row 2 -> the row behind is 3) + the neighbours */
const READERS = new Set(CLASSMATES.filter((c) => c.p[2] > LEO_SEAT[2] + 0.5 || (Math.abs(c.p[2] - LEO_SEAT[2]) < 0.2)).map((c) => c.k));

// ================================================================ the classroom, i_class .. j_faint
/** Leo in class: disguised (hat) until HAT_T, then the hood/shades/mustache look with the LED band; faints at j_faint */
export const leoI = (t: number): RobloxP => { const ac = sm((t - R.i_ac - 0.3) / 0.3), look = sm((t - R.j_turn - 0.2) / 0.4), faint = Math.min(1.2, Math.max(0, (t - 100.45) / 0.45));
  const base = seated(t < HAT_T ? LEO_DIS : LEO_HOOD, LEO_SEAT, t, {expr: t > R.i_red ? 'scared' : t > HAT_T ? 'worried' : t > R.i_ac ? 'worried' : 'grin', nod: -0.35 * ac * (1 - sm((t - HAT_T) / 0.35)) + 0.05,
    look: t > R.j_turn ? 0 : 0.2 * Math.sin(t * 0.8), idle: t > R.i_silent && t < R.j_faint ? 0.15 : 0.6});
  if (faint <= 0) return {...base, expr: look > 0.5 ? 'wow' : base.expr};
  const tp = topple(faint); return {...base, ...tp, expr: 'sleep', sit: 1 - sm(faint), body: {...tp.body, x: 0.3 * sm(faint)}, hands: undefined}; };
/** Emma in class: faces the board; turns round at j_turn; faints at j_faint (the other way) */
export const emmaI = (t: number): RobloxP => { const turn = sm((t - R.j_turn - 0.1) / 0.6), faint = Math.min(1.2, Math.max(0, (t - 100.35) / 0.45));
  const base = seated(EMMA, EMMA_SEAT, t, {look: -1.2 * turn, body: turn > 0.01 ? {ry: -0.9 * turn} : undefined, expr: t > R.j_same ? 'wow' : turn > 0.5 ? 'worried' : 'neutral',
    hands: turn > 0.4 ? {l: [0.12, 1.05, 0.3], r: [-0.12, 1.05, 0.3], k: sm((t - R.j_her - 0.6) / 0.3), space: 'local'} : undefined});
  if (faint <= 0) return base; const tp = topple(faint); return {...base, ...tp, body: {...tp.body, rz: -(tp.body?.rz ?? 0), ry: -0.9, x: -0.3 * sm(faint)}, expr: 'sleep', sit: 1 - sm(faint), hands: undefined}; };
/** the bucket hat: on his head, then up and away on the AC wind (spinning) */
const Hat: React.FC<{head: V3; t: number}> = ({head, t}) => { const u = Math.max(0, t - HAT_T), y = head[1] + 0.34 + 1.6 * u - 0.9 * u * u * 0.6, z = head[2] + 1.1 * u, rx = -u * 5;
  if (u > 1.6) return null;
  return <group position={[head[0] + 0.25 * u, y, z]} rotation={[rx, u * 3, 0.3 * u]}><Cy r={0.22} r2={0.25} h={0.18} p={[0, 0, 0]} m={std('#2a4a3a', 0.9)} /><Cy r={0.36} h={0.02} p={[0, -0.08, 0]} m={std('#2a4a3a', 0.9)} /></group>; };
/** the shades: the same meshes, taken off his face at HAT_T (where they sat that instant) and blown up and back with the hat */
let SH0: {m: THREE.Matrix4; obj: THREE.Object3D} | null | undefined;
const Shades: React.FC<{t: number}> = ({t}) => {
  if (SH0 === undefined) SH0 = robloxPart(leoI(HAT_T - 1e-4), 'shades');
  const obj = useMemo(() => { const o = SH0?.obj.clone(); if (o) o.matrixAutoUpdate = false; return o; }, []);
  const u = t - HAT_T; if (!SH0 || !obj || u < 0 || u > 1.6) return null;
  const c = new THREE.Vector3().setFromMatrixPosition(SH0.m), spin = new THREE.Matrix4().makeRotationX(-7 * u).multiply(new THREE.Matrix4().makeRotationZ(2.5 * u));
  const M = new THREE.Matrix4().makeTranslation(c.x - 0.12 * u, c.y + 2.2 * u - 1.2 * u * u, c.z + 0.3 * u + 1.4 * u * u).multiply(spin).multiply(new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z)).multiply(SH0.m);
  obj.matrix.copy(M); obj.matrixWorldNeedsUpdate = true;
  return <primitive object={obj} />; };
/** reading out loud: everyone behind stands (i_pledge) with a hand on the heart, mouths in unison */
export const ClassI: React.FC<{t: number; shot: string}> = ({t}) => {
  const leo = leoI(t), emma = emmaI(t), head = robloxPoint(leo, 'head'), pledge = sm((t - R.i_pledge - 0.1) / 0.5) * (1 - sm((t - R.i_silent - 0.6) / 0.6));
  const reading = t > R.i_read && t < R.i_silent, silent = t > R.i_silent, unison = 0.25 + 0.5 * Math.abs(Math.sin(t * 9.5));
  const ringT = t > HAT_T ? ringOf(t, 1, sm((t - R.i_red - 0.1) / 0.7), true) : null;
  return <><ClassRoom vent={sm((t - R.i_ac - 0.2) / 0.3)} t={t} />
    {CLASSMATES.map((c) => { const rd = READERS.has(c.k), lean = rd && reading ? 0.25 : 0, up = rd ? pledge : 0, lookL = Math.atan2(head[0] - c.p[0], head[2] - c.p[2]) - PI;
      const p: RobloxP = {...seated(c.who, c.p, t + c.k * 0.7, {look: (t > HAT_T ? 0.8 : 0.1) * Math.max(-1, Math.min(1, lookL)) + 0.1 * Math.sin(t * 0.5 + c.k), lean: lean * (1 - up),
        talk: reading ? unison : silent ? 0 : chat(t, c.k) * 0.5, mouthShape: silent && t < R.j_turn ? 'o' : undefined, expr: silent ? 'wow' : reading ? 'grin' : 'neutral'}),
        ...(up > 0.01 ? {sit: 1 - up, hands: {r: [0.08, 1.15, 0.2], k: up, space: 'local'}} : {})};
      return <Who key={c.k} c={p} brow={{lines: [KID_TXT[c.k % KID_TXT.length]], style: 'bar'}} />; })}
    <Who c={emma} brow={t > R.j_turn + 0.3 ? {lines: [EMMA_TXT], style: 'bar', pop: true, k: sm((t - R.j_her - 0.15) / 0.3)} : null} />
    <Who c={leo} brow={null} ring={ringT} />
    {t < HAT_T + 1.6 && <Hat head={head} t={t} />}
    <Shades t={t} />
    <Who c={{who: TEACHER, p: sAt('cls', -1.6, 0, -2.6), ry: 0.3, t, blink: true, expr: silent ? 'wow' : 'neutral', look: t > HAT_T ? 0.5 : 0, hands: {r: [-0.12, 1.1, 0.3], k: 1, space: 'local'}}}
      brow={{lines: ['jobs for people who hate children'], style: 'bar'}} />
    {t > HAT_T && <pointLight position={[head[0], head[1] + 0.4, head[2]]} intensity={2.2} distance={2.2} decay={1.5} color="#ffe08a" />}</>; };

// ================================================================ the nurse's office, k_nurse .. k_dumb
const NR = (x: number, y: number, z: number) => sAt('nurse', x, y, z);
/** lying on a cot (head north): on the back, `up` 0..1 sits up */
const onCot = (who: string, cot: V3, t: number, up: number, extra: Partial<RobloxP> = {}): RobloxP => ({who, p: NR(cot[0], 0.12, cot[2] + 0.12), ry: 0, t, blink: true, idle: 0.4,
  body: {rx: -PI / 2 * (1 - up)}, legs: {l: [PI / 2 * up, 0.04, 0], r: [PI / 2 * up, 0.04, 0], k: 1}, ...extra});
export const leoK = (t: number): RobloxP => { const wake = sm((t - R.k_nurse - 0.2) / 0.5), turn = sm((t - R.k_nurse - 1.5) / 0.3), jump = t - R.k_best - 0.9;
  if (t < R.k_best + 0.9) return onCot(LEO_HOOD, NURSE.cotR, t, 0.15 + 0.55 * wake, {expr: t > R.k_cute + 0.3 ? 'wow' : wake > 0.5 ? 'neutral' : 'sleep', look: -0.9 * turn});
  // off the bed: a hop down, then jumping with his arms up, screaming; runs to the nurse and hugs her; then still while his forehead types
  const hop = sm(jump / 0.35), x = NURSE.cotR[0] + 0.62 * hop, hug = sm((t - R.k_hug) / 0.3), j = t < R.k_hug ? Math.abs(Math.sin((t - R.k_best) * 6.5)) * 0.22 : 0;
  const back = sm((t - R.k_update) / 0.45), p0 = NR(Q.lerp(x, 1.35, hug), 0, Q.lerp(NURSE.cotR[2] + 0.4, 1.0, hug)), p = Q.mixV(p0, NR(1.05, 0, 1.05), back);
  return {who: LEO_HOOD, p: [p[0], j, p[2]], ry: Q.lerp(Q.lerp(0.2, Math.atan2(1.75 - 1.35, 1.25 - 1.0), hug), -0.25, back), t, blink: true,
    expr: t > R.k_update ? 'worried' : 'laugh', talk: t < R.k_hug ? 0.9 : 0, mouthShape: undefined,
    arms: t < R.k_hug ? {flex: 2.7, abd: 0.5, elbow: 0.2, k: 1} : undefined,
    hands: t >= R.k_hug && t < R.k_update ? {l: [0.25, 1.1, 0.35], r: [-0.25, 1.1, 0.35], k: hug, space: 'local'} : undefined, walk: hug * 2, stride: hug > 0.05 && hug < 0.95 ? 1 : 0}; };
export const emmaK = (t: number): RobloxP => onCot(EMMA, NURSE.cotL, t, 0.55, {expr: t > R.k_cute ? 'smile' : 'neutral', look: 0.8, nod: 0.05});
export const NurseK: React.FC<{t: number; shot: string}> = ({t}) => { const leo = leoK(t), loading = t > R.k_loading + 0.2 && t < R.k_cute;
  const typedDumb = t > R.k_update + 0.6 ? (t - R.k_update - 0.6) * 9 : 0;
  const nurse: RobloxP = {who: NURSE_WHO, p: NR(1.75, 0, 1.25), ry: Math.atan2(1.35 - 1.75, 1.0 - 1.25), t, blink: true, expr: t > R.k_hug ? 'wow' : 'neutral', hands: {r: [-0.15, 1.0, 0.35], l: [0.15, 1.0, 0.35], k: 1, space: 'local'}};
  return <><NurseRoom />
    <Who c={emmaK(t)} brow={t > R.k_cute - 0.05 ? {lines: [CUTE], style: 'bar', pop: true, k: sm((t - R.k_cute) / 0.3)} : null} load={loading ? {t, k: sm((t - R.k_loading - 0.2) / 0.3)} : null} />
    <Who c={leo} ring={t < R.k_update ? ringOf(t, 1, 1) : null}
      brow={t > R.k_update + 0.3 ? {lines: [DUMB], style: 'bar', typed: typedDumb, cursor: Math.floor(t * 3) % 2 === 0, pop: true, k: sm((t - R.k_update - 0.3) / 0.3)} : null} />
    <Who c={nurse} brow={{lines: ['how to say no to kids'], style: 'bar'}} /></>; };
export type {RExpr};
