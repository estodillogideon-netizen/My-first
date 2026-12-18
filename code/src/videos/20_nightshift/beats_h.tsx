// 20 NIGHT SHIFT block H-J (63.8 - 93.9 s): the noon dance final on HET PLEIN. The mayor announces it; the clock strikes twelve; Leo, awake,
// faces the whole town; one move, he falls, they laugh. He lies down and falls asleep; Grandma (dozing in her lawn chair) floats in:
// the worm, a backflip, the splits (crack - not hers). They win; the town screams his name. She turns to us with his face and winks:
// "Tomorrow... we skydive." - and out of a plane over Slumberg.
import React from 'react';
import * as THREE from 'three';
import {Roblox, robloxPoint, sitHeight, type RobloxP} from '../../engine/chars/roblox';
import {Ghost, Swirl, Glow, Speaker, Confetti, Plane, sm} from '../../engine/kits/nightshift/props';
import {LawnChair, MicStand, BigCup} from '../../engine/kits/nightshift/sets2';
import {Banner, Bunting} from '../../engine/kits/tuesday/props2';
import {STAGE} from '../../engine/kits/nightshift/town';
import {LEO_DAY, GRANDMA, MAYOR} from './cast';
import {SHOT_REAL as R} from './timeline';
import {lip, lipIn, chat} from './common';
import {worm, backflip, splits, topple, lieDown, mix, LIE} from './moves';
import {PlazaCrowd, type Mood, type Fan} from './crowd';
type V3 = [number, number, number];
const PI = Math.PI;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export const ON2: V3 = [STAGE[0], 1.0, STAGE[2] + 1.8];     // centre stage, toward the front
export const MIC: V3 = [STAGE[0] + 2.4, 1.0, STAGE[2] + 2.3];
export const CHAIR: V3 = [-3.6, 0.06, -36.4];              // Grandma's lawn chair, front row, left of the steps
export const SKIP: [number, number][] = [[CHAIR[0], CHAIR[2]]];
const GHOST_T = 79.35, IN_T = 80.05;                         // her spirit leaves her chair / reaches him

/** the moods of the crowd per shot (+ how the front rows near the action react) */
const MOODS: Record<string, Mood> = {h_final: 'watch', h_noon: 'watch', h_awake: 'watch', h_crowd: 'chant', h_music: 'bounce', h_move: 'watch', h_fall: 'gasp', h_laugh: 'laugh',
  h_idea: 'laugh', h_lay: 'wow', h_asleep: 'wow', i_in: 'wow', i_worm: 'cheer', i_flip: 'cheer', i_crack: 'gasp', i_hers: 'gasp', i_won: 'cheer', i_cheer: 'chant', j_turn: 'cheer', j_wink: 'cheer', j_sky: 'cheer'};

/** Grandma in her lawn chair: awake and beaming until the final, dozing off (h_asleep on), smiling in her sleep */
export const gmaChair = (t: number): RobloxP => { const asleep = t > R.h_asleep + 0.2, nodOff = sm((t - R.h_asleep) / 0.6);
  return {who: GRANDMA, p: [CHAIR[0], CHAIR[1] + 0.43 + 0.055 - sitHeight(GRANDMA), CHAIR[2]], ry: PI + 0.25, t, sit: 1, sitFix: true, blink: !asleep, expr: asleep ? 'sleep' : 'smile',
    nod: 0.25 * nodOff + 0.03 * Math.sin(t * 1.6) * nodOff, tilt: 0.25 * nodOff, hands: {l: [0.12, 0.62, 0.3], r: [-0.12, 0.62, 0.3], k: 1, space: 'local'}, idle: 0.5}; };

/** Leo (and later Grandma in Leo) on the stage, per shot */
export const leoNoon = (t: number, shot: string): RobloxP => {
  const b: RobloxP = {who: LEO_DAY, p: ON2, ry: 0, t, blink: true, expr: 'neutral', idle: 0.6};
  const lt = (k: string) => t - R[k];
  switch (shot) {
    case 'h_final': case 'h_noon': return {...b, p: [ON2[0] - 4.2, ON2[1], ON2[2] - 2.0], ry: 0.4, expr: 'worried'};
    case 'h_awake': { const g = sm((lt('h_awake') - 0.55) / 0.12) * (1 - sm((lt('h_awake') - 0.8) / 0.15));
      return {...b, expr: 'wow', blink: false, nod: -0.05 + 0.12 * g, mouthShape: 'm', body: {x: 0.008 * Math.sin(t * 40)}, hands: {l: [0.14, 0.95, 0.22], r: [-0.14, 0.95, 0.22], k: 0.7, space: 'local'}}; }
    case 'h_crowd': case 'h_music': return {...b, expr: 'scared', mouthShape: 'o', talk: 0.25, body: {x: 0.008 * Math.sin(t * 40)}, look: 0.1 * Math.sin(t * 2)};
    case 'h_move': { const u = sm((lt('h_move') - 0.25) / 0.75);
      return {...b, expr: 'scared', mouthShape: 'o', talk: 0.4, body: {ry: 2 * PI * u}, arms: {flex: 0.3, abd: 1.4 * sm(lt('h_move') / 0.2), elbow: 0.2, k: 1},
        legs: {l: [0.6 * Math.sin(u * PI), 0.2, 1.1 * Math.sin(u * PI)], r: [0, 0.05, 0.05], k: 1}}; }
    case 'h_fall': { const u = Math.max(0, (lt('h_fall') - 0.12) / 0.38), bounce = u > 1 ? 0.04 * Math.exp(-(u - 1) * 6) * Math.abs(Math.sin((u - 1) * 14)) : 0, tp = topple(Math.min(1, u));
      return {...b, ...tp, body: {...tp.body, y: (tp.body?.y ?? 0) + bounce}, expr: 'scared', mouthShape: 'o', talk: 0.5, blink: false}; }
    case 'h_laugh': case 'h_idea': { const tp = topple(1), idea = shot === 'h_idea' ? sm((lt('h_idea') - 0.75) / 0.2) : 0;
      return {...b, ...tp, expr: idea > 0.5 ? 'grin' : 'sad', blink: true, nod: -0.2 * idea, look: shot === 'h_idea' ? -0.3 * idea : 0}; }
    case 'h_lay': { const u = sm((lt('h_lay') - 0.15) / 0.8), fold = sm((lt('h_lay') - 0.85) / 0.35);
      return {...b, ...lieDown(1, u), expr: 'smile', blink: true, hands: fold > 0.01 ? {l: [0.1, 0.95, 0.12], r: [-0.1, 0.9, 0.12], k: fold, space: 'local'} : undefined}; }
    case 'h_asleep': case 'i_in': { const awake = t > IN_T + 0.1;
      return {...b, ...lieDown(1, 1), blink: false, expr: awake ? 'grin' : t > R.h_asleep + 0.35 ? 'sleep' : 'smile', hands: {l: [0.1, 0.95, 0.12], r: [-0.1, 0.9, 0.12], k: 1, space: 'local'}, idle: 0.3}; }
    case 'i_worm': { const w = worm(lt('i_worm') + 0.1, 1, 2.6);
      return {...b, p: [ON2[0], ON2[1], ON2[2] - 2.4], ...w, expr: 'grin', blink: false}; }
    case 'i_flip': { const u = lt('i_flip') / 0.46, sp = sm((lt('i_flip') - 0.48) / 0.22);
      return u < 1 ? {...b, ...backflip(u, 1.1, 0.2), expr: 'grin', blink: false} : {...b, ...splits(sp), p: [ON2[0], ON2[1], ON2[2] - 0.2], expr: 'grin', blink: false}; }
    case 'i_crack': case 'i_hers': { const ck = sm((t - 82.3) / 0.05) * (1 - sm((t - 82.62) / 0.25));
      return {...b, ...splits(1, ck * Math.sin(t * 60)), p: [ON2[0], ON2[1], ON2[2] - 0.2], expr: 'grin', blink: false, nod: -0.05 * ck}; }
    case 'i_won': { const get = sm((lt('i_won') - 0.1) / 0.3), up = sm((lt('i_won') - 0.4) / 0.16), sx = 0.42 * (1 - up);   // the cup held off to his side (his face stays clear), then a quick lift overhead
      return {...b, expr: 'grin', blink: false, ry: 0.5 * (1 - up),   // grin, not laugh+talk (that face drew a black bar over his mouth)
        hands: {l: [0.2 + sx, mix(1.05, 2.05, up), mix(0.3 + 0.05 * get, 0.05, up)], r: [-0.2 + sx, mix(1.05, 2.05, up), mix(0.3, 0.05, up)], k: 1, space: 'local'}}; }
    case 'i_cheer': { const j = Math.max(0, Math.sin((t - R.i_cheer) * 9)) * 0.12;
      return {...b, p: [ON2[0], ON2[1] + j, ON2[2]], expr: 'grin', blink: false, hands: {l: [0.2, 2.05, 0.05], r: [-0.2, 2.05, 0.05], k: 1, space: 'local'}}; }
    default: { // j_turn, j_wink, j_sky (the face part): the cup at the chest, she turns his head (then him) to us; winks; says it
      const turn = sm((t - 87.55) / 1.2), wink = t > 89.5 && t < 90.15, talk = lipIn(t, 90.45, 92.25);
      return {...b, ry: 0.35 * turn, look: 0.25 * turn + 0.05 * Math.sin(t * 0.8), expr: wink ? 'wink' : 'grin', blink: false, nod: -0.04, ...talk,
        hands: {l: [0.22, 0.95, 0.12], r: [-0.4, 0.68, 0.06], k: 1, space: 'local'}}; }   // the cup down at his right side: the face stays clear
  }
};
/** the cup in his hands (i_won on) */
const cupAt = (c: RobloxP, t: number): V3 | null => { if (t < R.i_won + 0.1) return null; const hl = robloxPoint(c, 'handL'), hr = robloxPoint(c, 'handR');
  if (t >= R.j_turn) return [hr[0], hr[1] - 0.22, hr[2]];
  const up = sm((t - R.i_won - 0.4) / 0.16);   // raised: the base sits on his hands, clear of his hair
  return [(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2 - 0.08 + 0.14 * up, (hl[2] + hr[2]) / 2]; };

/** the mayor: announces at the mic (h_final), hands over the cup (i_won) */
const mayorAt = (t: number, shot: string): RobloxP | null => {
  if (shot === 'h_final' || shot === 'h_noon') return {who: MAYOR, p: add(MIC, [0, 0, -0.45]), ry: 0, t, blink: true, expr: 'laugh', ...lip(t), talk: Math.max(lip(t).talk, chat(t * 1.2, 5) * 0.7),
    hands: {r: [-0.32, 1.85 + 0.08 * Math.sin(t * 4), 0.25], l: [0.08, 1.55, 0.42], k: 1, space: 'local'}};
  if (shot === 'i_won' || shot === 'i_cheer') { const give = 1 - sm((t - R.i_won - 0.1) / 0.3);
    return {who: MAYOR, p: [ON2[0] + 1.25, 1.0, ON2[2] - 0.3], ry: -PI / 2 + 0.3, t, blink: true, expr: 'laugh', talk: 0.4, mouthShape: 'o',
      hands: give > 0.01 ? {l: [0.2, 1.1, 0.55], r: [-0.2, 1.1, 0.55], k: give, space: 'local'} : undefined, wave: give < 0.5 ? 0.9 : 0, waveT: t}; }
  return null; };

export const Noon: React.FC<{t: number; shot: string; cam: THREE.Vector3; look: V3}> = ({t, shot, cam, look}) => {
  const leo = leoNoon(t, shot), may = mayorAt(t, shot), cup = cupAt(leo, t), gma = gmaChair(t);
  const mood = MOODS[shot] ?? 'watch', crowdMood = (f: Fan): Mood => (mood === 'laugh' && f.i % 5 === 2 ? 'wow' : mood);
  // the ghost: out of Grandma's chest, up in an arc onto the stage, down into him
  const gu = (t - GHOST_T) / (IN_T - GHOST_T), gk = gu > 0 && gu < 1.05 ? sm(gu / 0.15) * (1 - sm((gu - 0.85) / 0.2)) : 0;
  const g0 = add(gma.p, [0, 0.4, 0]), g1: V3 = [ON2[0], ON2[1] + 0.05, ON2[2] - 0.2], ge = sm(gu);
  const ghost: RobloxP = {who: GRANDMA, p: [mix(g0[0], g1[0], ge), mix(g0[1], g1[1], ge) + 2.4 * Math.sin(PI * Math.min(1, Math.max(0, gu))), mix(g0[2], g1[2], ge)], ry: 2.3, t, expr: 'laugh', idle: 0,
    blink: false, lean: 0.5 * Math.sin(PI * ge), arms: {flex: 2.5, abd: 0.4, elbow: 0.2, k: 1}, body: {rx: -PI / 2 * sm((gu - 0.7) / 0.3)}};
  const beat = Math.max(0, 1 - (((t - R.h_music) * 2) % 1) * 4) * (t > R.h_music ? 1 : 0);
  const crack = t > 82.3 && t < 82.75 ? 1 - (t - 82.3) / 0.45 : 0;
  return <>
    <Roblox c={leo} />{may && <Roblox c={may} />}
    {cup ? <BigCup p={cup} s={0.85} shine={1} /> : (shot === 'i_won' && may) ? <BigCup p={add(robloxPoint(may, 'handL'), [-0.15, -0.12, 0])} s={0.85} shine={1} /> : null}
    <LawnChair p={CHAIR} ry={PI + 0.25} /><Roblox c={gma} />
    {gk > 0 && <Ghost c={ghost} k={gk} op={0.5} halo={0.6} col="#b8e4ff" />}
    <Swirl p={[ON2[0], ON2[1], ON2[2] - 0.2]} u={(t - IN_T + 0.25) / 0.7} s={1.1} />
    {crack > 0 && <Glow p={add(ON2, [0, 0.16, -0.2])} s={0.9 * crack + 0.2} col="#ffffff" op={0.9 * crack} />}
    <MicStand p={MIC} ry={0} />
    <Banner p={[STAGE[0], 6.4, STAGE[2] - 3.0]} w={8.5} h={1.45} lines={['DANCE FINAL', 'TODAY  12:00  NOON']} />
    <Bunting a={[-6.2, 7.3, STAGE[2] - 3.1]} b={[6.2, 7.3, STAGE[2] - 3.1]} n={22} sag={0.9} />
    {[-1, 1].map((s) => <Speaker key={s} p={[s * 7.4, 0.06, STAGE[2] + 3.6]} ry={-s * 0.3} s={1.5} pulse={beat} />)}
    {t > R.i_won + 0.05 && <Confetti p={[ON2[0], 0, ON2[2] + 5]} u={t - R.i_won - 0.05} r={9} h={9} n={320} />}
    <PlazaCrowd t={t} cam={cam} mood={crowdMood} near={42} signs={shot === 'h_crowd' || shot === 'i_cheer' ? 1 : 0} look={look} skip={SKIP} />
  </>; };

// ================================================================ j_sky, the last 1.5 s: out of a plane over Slumberg
export const JUMP = 92.3, PLANE0: V3 = [-40, 95, -20];
export const diverAt = (t: number): V3 => { const u = Math.max(0, t - JUMP); return [PLANE0[0] + 6 + 9 * u, PLANE0[1] - 1.2 - 2.0 * u - 3.2 * u * u, PLANE0[2] + 0.2]; };
export const Sky: React.FC<{t: number}> = ({t}) => { const u = t - JUMP, d = diverAt(t), spread = sm(u / 0.5);
  const c: RobloxP = {who: LEO_DAY, p: d, ry: PI / 2, t, idle: 0, blink: false, expr: u > 0.9 && u < 1.25 ? 'wink' : 'laugh', mouthShape: 'o', talk: 0.5,
    body: {rx: PI / 2 * spread - 0.25 * spread}, arms: {flex: mix(2.6, 1.5, spread), abd: mix(0.4, 1.35, spread), elbow: 0.35, k: 1}, legs: {l: [-0.25 * spread, 0.35, 0.7 * spread], r: [-0.25 * spread, 0.35, 0.7 * spread], k: 1}, nod: -0.7 * spread};
  return <><Plane p={[PLANE0[0] + 14 * u, PLANE0[1], PLANE0[2]]} ry={0} s={2.2} t={t} /><Roblox c={c} />
    <pointLight position={add(d, [2, 3, 3])} intensity={20} distance={12} decay={1.2} color="#fff4e0" /></>; };
export {LIE};
