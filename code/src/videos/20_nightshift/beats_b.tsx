// 20 NIGHT SHIFT block B-C (11.7 - 26.5 s): the neighbor woke up married; the one rule at the rental office; Leo's mornings: grass in his hair,
// worn-out shoes, sore legs, a perfect worm - and he can't dance or even clap on the beat.
import React from 'react';
import {Roblox, robloxPoint, type RobloxP} from '../../engine/chars/roblox';
import {Veil, Ring, Confetti, GrassBits, WornShoe, Boombox, sm} from '../../engine/kits/nightshift/props';
import {LeoRoom, Office, nAt, LEO_R} from '../../engine/kits/nightshift/rooms';
import {RulePlaque} from '../../engine/kits/nightshift/sets2';
import {Banner} from '../../engine/kits/tuesday/props2';
import {NEIGHBOR, BRIDE, TOWNSMAN, FOLK, LEO} from './cast';
import {SHOT_REAL as R} from './timeline';
import {inBed, chat} from './common';
import {worm, mix} from './moves';
type V3 = [number, number, number];
const PI = Math.PI;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const LR = (x: number, y: number, z: number): V3 => nAt('leo', x, y, z);

// ================================================================ b_neighbor: on the quay in front of his door (next to Leo's mint house)
export const NB = {p: [-36.55, 0.05, -10.75] as V3, bride: [-35.92, 0.05, -10.82] as V3, door: [-36.21, 0, -12]};   // across the canal from Leo's (n1-25), lit by the morning sun
export const Neighbor: React.FC<{t: number}> = ({t}) => {
  const lt = t - R.b_neighbor, look = sm((lt - 0.15) / 0.35), dbl = sm((lt - 0.85) / 0.2);
  // he stares at the ring on his hand, then at her (double take); she hugs his arm, beaming, head on his shoulder
  const nb: RobloxP = {who: NEIGHBOR, p: NB.p, ry: 0.15, t, blink: true, expr: dbl > 0.5 ? 'scared' : 'wow', look: 0.75 * dbl, nod: 0.3 * look * (1 - dbl), mouthShape: 'o', talk: 0.35,
    hands: {l: {at: [0.06, 1.38, 0.36], fingers: [0, 1, 0.2], palm: [0, 0, 1]}, k: look, space: 'local'}};
  const ring = robloxPoint(nb, 'handL');
  const br: RobloxP = {who: BRIDE, p: NB.bride, ry: -0.35, t: t + 1, blink: true, expr: 'laugh', look: -0.45, tilt: -0.25, talk: chat(t, 2) * 0.6,
    hands: {l: [NB.p[0] + 0.3, 1.02, NB.p[2] - 0.05], r: [NB.p[0] + 0.32, 0.88, NB.p[2] + 0.15], k: 1, space: 'world'}};
  const bh = robloxPoint(br, 'head');
  return <>
    <Roblox c={nb} /><Ring p={add(ring, [0.0, 0.07, 0.0])} s={1.4} />
    <Roblox c={br} /><Veil p={[bh[0], bh[1] + 0.05, bh[2]]} ry={br.ry - 0.45} s={0.78} />
    <Banner p={[-37.25, 3.1, -11.86]} w={3.2} h={0.62} lines={['JUST MARRIED']} ry={0} />
    <Confetti p={[NB.p[0] + 0.3, 0.05, NB.p[2]]} u={lt + 1.2} r={2.2} h={4.2} n={180} />
  </>; };

// ================================================================ b_rule + b_ask: the rental office - RULE #1 on the wall; the clerk wags a finger
export const OF = (x: number, y: number, z: number): V3 => nAt('office', x, y, z);
export const PLAQUE: V3 = OF(2.45, 1.85, -2.96);
export const RuleB: React.FC<{t: number}> = ({t}) => {
  const lt = t - R.b_rule, tap = 0, wag = sm((lt - 1.35) / 0.25), w = Math.sin(lt * 15);
  // the clerk (behind the counter) taps the plaque with a finger, then turns to the man at the counter and wags it: no.
  const ck: RobloxP = {who: FOLK[9], p: OF(0.85, 0, -1.3), ry: -0.12, t, blink: true, expr: wag > 0.5 ? 'angry' : 'neutral', look: -0.35 * tap * (1 - wag) - 0.25 * wag,
    talk: wag > 0.5 ? chat(t * 1.3, 7) : 0, nod: -0.06,
    hands: tap > 0.01 && wag < 0.5 ? {r: {at: add(PLAQUE, [-0.45, -0.05, 0.12]), fingers: [1, 0.2, -0.6]}, k: tap, space: 'world'}
      : wag > 0.01 ? {r: {at: [-0.44 + 0.06 * w, 1.7, 0.16], fingers: [0.3 * w, 1, 0.1], palm: [0, 0, 1]}, k: wag, space: 'local'} : undefined};
  // the man at the counter (in pajamas, his back to us) leans in to ask, then shrinks back
  const _cu: RobloxP = {who: TOWNSMAN, p: OF(0.3, 0, 0.3), ry: PI + 0.25, t, blink: true, expr: wag > 0.5 ? 'scared' : 'smile', lean: 0.2 * (1 - wag) - 0.08 * wag, look: 0.2, talk: wag < 0.3 ? chat(t, 1) * 0.6 : 0,
    hands: {l: [0.22, 1.08, 0.38], r: wag < 0.5 ? [-0.25, 1.25, 0.35] : [-0.2, 1.05, 0.35], k: 1, space: 'local'}};
  return <><Office hi={-1} glow={0.8} />
    <RulePlaque p={PLAQUE} w={1.3} glow={1} />
    <Roblox c={ck} />
    <pointLight position={OF(0.6, 2.2, -0.4)} intensity={5} distance={5} decay={1.4} color="#ffe2b0" />
    <pointLight position={OF(1.6, 2.4, 1.6)} intensity={3} distance={6} decay={1.4} color="#9ab8ff" />
  </>; };

// ================================================================ C: Leo's room, mornings
export const LEO_LIE: V3 = LR(LEO_R.bed[0], 0.06, -0.85);
/** c_me + c_grass: he sits up in bed, arms crossed, determined - then pulls grass out of his hair and stares at it */
export const MeGrass: React.FC<{t: number}> = ({t}) => {
  const a = t - R.c_me, b = t - R.c_grass, up = sm((a + 0.1) / 0.45), nod = sm((a - 0.75) / 0.15) * (1 - sm((a - 1.0) / 0.2));
  const reach = sm((b - 0.35) / 0.3), pull = sm((b - 0.75) / 0.35), stare = sm((b - 1.1) / 0.25);
  const handHead: V3 = [-0.08, 1.38 + 0.08 * pull, 0.06 + 0.1 * pull], held: V3 = [-0.1, 1.22, 0.34];
  const c = inBed(LEO, LEO_LIE, t, up, {expr: b < 0 ? (a > 0.3 ? 'angry' : 'neutral') : stare > 0.5 ? 'wow' : 'neutral', nod: 0.25 * nod + 0.2 * stare, look: b < 0 ? 0.25 : 0.1 * stare,
    mouthShape: stare > 0.5 ? 'o' : undefined, talk: stare > 0.5 ? 0.3 : 0,
    hands: b < 0 ? {l: [-0.1, 0.92, 0.24], r: [0.1, 0.89, 0.28], k: up, space: 'local'}
      : {l: [-0.12 + 0.1 * reach, 1.02, 0.2], r: reach > 0 ? (stare > 0 ? [handHead[0] + (held[0] - handHead[0]) * stare, handHead[1] + (held[1] - handHead[1]) * stare, handHead[2] + (held[2] - handHead[2]) * stare] : handHead) : [0.12, 1.0, 0.24],
        k: 1, space: 'local'}});
  const hd = robloxPoint(c, 'head'), hr = robloxPoint(c, 'handR');
  return <><LeoRoom day={1} lamp={0} back={0.6} />
    <Roblox c={c} /><GrassBits p={[hd[0], hd[1] + 0.12, hd[2] - 0.02]} s={1.15} />
    {b > 0.7 && <group position={hr} rotation={[0.3, 0.4, 0.2]}>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0.01 * i - 0.02, 0.06, 0]} rotation-z={(i - 2) * 0.18}><boxGeometry args={[0.012, 0.15, 0.004]} /><meshStandardMaterial color={i % 2 ? '#4a8a2a' : '#6aa83a'} roughness={0.8} /></mesh>)}</group>}
  </>; };
/** c_shoes: the two worn-out sneakers on the floor by the bed (sock showing through the toe), his slippers dangling above them */
export const Shoes: React.FC<{t: number}> = ({t}) => {
  const lt = t - R.c_shoes, sw = Math.sin(lt * 4) * 0.12;
  const c: RobloxP = {who: LEO, p: LR(-1.28, 0, -0.45), ry: PI / 2, t, sit: 1, sitFix: true, blink: true, expr: 'sad', nod: 0.45, legs: {l: [PI / 2 - 0.3 + sw, 0.05, 1.3 + sw], r: [PI / 2 - 0.3 - sw, 0.05, 1.3 - sw], k: 1},
    hands: {l: [0.16, 0.62, 0.3], r: [-0.16, 0.62, 0.3], k: 1, space: 'local'}};
  return <><LeoRoom day={1} lamp={0} back={1} />
    <Roblox c={c} />
    <WornShoe p={LR(-0.55, 0.0, -0.32)} ry={1.9} s={1.8} /><WornShoe p={LR(-0.42, 0.0, 0.05)} ry={1.35} s={1.8} />
  </>; };
/** c_legs: he stands and limps toward the door, hands on his sore thighs */
export const Legs: React.FC<{t: number}> = ({t}) => {
  const lt = t - R.c_legs, d = 0.5 * lt + 0.1, ph = d / 0.45;
  const c: RobloxP = {who: LEO, p: LR(-1.0 + d, 0, 0.35), ry: PI / 2 - 0.25, t, walk: ph, stride: 0.55, blink: true, expr: 'sad', tilt: 0.12 * Math.sin(lt * 6), lean: 0.3, nod: 0.15,
    talk: 0.3 * Math.max(0, Math.sin(lt * 6)), mouthShape: 'e', body: {y: -0.04 * Math.max(0, Math.sin(ph * PI)), rz: 0.07 * Math.sin(ph * PI)},
    hands: {l: [0.17, 0.56, 0.16], r: [-0.17, 0.56, 0.16], k: 1, space: 'local'}};
  return <><LeoRoom day={1} lamp={0} back={1} /><Roblox c={c} /></>; };
/** c_worm: a PERFECT worm across the rug, then he looks up at us, amazed at himself */
export const WormC: React.FC<{t: number}> = ({t}) => {
  const lt = t - R.c_worm, u = Math.min(lt, 1.45), w = worm(u, 1, 2.0), done = sm((lt - 1.45) / 0.25);
  const c: RobloxP = {who: LEO, p: LR(-1.3, 0, 0.05), ry: PI / 2, t, idle: 0, blink: true, expr: done > 0.5 ? 'wow' : 'grin', ...w,
    nod: mix(-0.5, -0.95, done), look: -0.9 * done, mouthShape: done > 0.5 ? 'o' : undefined, talk: 0.4 * done};
  return <><LeoRoom day={1} lamp={0} back={1} /><Roblox c={c} /></>; };
/** c_dance + c_clap: the boombox thumps (120 bpm); he flails, then claps - never once on the beat */
export const BEAT = (t: number) => { const ph = ((t - R.c_dance) * 2) % 1; return Math.max(0, 1 - ph * 4); };
const CLAPS = [25.2, 25.47, 25.62, 25.98, 26.14, 26.33];
export const DanceClap: React.FC<{t: number}> = ({t}) => {
  const a = t - R.c_dance, clap = t >= R.c_clap - 0.1, cl = CLAPS.reduce((m, c) => Math.min(m, Math.abs(t - c)), 9), shut = sm(1 - cl / 0.09);
  const c: RobloxP = clap
    ? {who: LEO, p: LR(0.3, 0, 0.4), ry: 0.25, t, blink: true, expr: 'worried', look: 0.15 * Math.sin(t * 5), nod: 0.1 * Math.sin(t * 7 + 1), tilt: 0.1 * Math.sin(t * 3.3),
      hands: {l: [0.04 + 0.2 * (1 - shut), 1.05, 0.34], r: [-0.04 - 0.2 * (1 - shut), 1.05, 0.34], k: sm((t - R.c_clap + 0.1) / 0.15), space: 'local'}, body: {y: -0.03 * Math.abs(Math.sin(t * 4.3))}}
    : {who: LEO, p: LR(0.3, 0, 0.4), ry: 0.25 + 0.4 * Math.sin(a * 5), t, blink: true, expr: 'worried', mouthShape: 'e', talk: 0.25,
      arms: {flex: 1.0 + 1.3 * Math.sin(a * 9.3), abd: 0.9 + 0.6 * Math.sin(a * 7.1 + 1), elbow: 0.6 + 0.5 * Math.sin(a * 11), k: sm(a / 0.12)},
      legs: {l: [0.5 * Math.max(0, Math.sin(a * 8)), -0.2, 0.9 * Math.max(0, Math.sin(a * 8))], r: [0.3 * Math.max(0, -Math.sin(a * 8)), -0.25, 0.6 * Math.max(0, -Math.sin(a * 8))], k: 1},
      body: {y: -0.08 * Math.abs(Math.sin(a * 8)), rz: 0.15 * Math.sin(a * 6)}, tilt: 0.25 * Math.sin(a * 7), lean: 0.1};
  return <><LeoRoom day={1} lamp={0} back={1} /><Roblox c={c} /><Boombox p={LR(1.15, 0, -0.1)} ry={-0.5} s={1.2} beat={BEAT(t)} /></>; };
