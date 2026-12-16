// 19 TUESDAY blocks C + D (20.3 - 44.4 s): everyone has an undo button except Leo; his FORWARD button; the skips (math, broccoli, the roller
// coaster line, throwing up); it can't go back; the dentist (braces), the missed birthday party, Mom: "Just undo it, sweetie." - "I CAN'T!"
// A skip = the orange burst + the scene's clock jumping ahead (fwdClock): people zip, clocks spin, plates empty. No camera shake.
import React from 'react';
import * as THREE from 'three';
import {Roblox, robloxPoint, sitHeight, type RobloxP} from '../../engine/chars/roblox';
import {Remote, PressFx, Liquid, sm, smr, fwdClock, type Drop} from '../../engine/kits/tuesday/props';
import {Broccoli, Fork, QueueRope, PostSign, Bin, Braces, Drill, PartyMess} from '../../engine/kits/tuesday/props2';
import {Kitchen, KIT, tAt, School, SCHOOL, Dentist} from '../../engine/kits/tuesday/rooms';
import {COASTER, Coaster, SV} from '../../engine/kits/tuesday/town';
import {LEO, MOM, DAD, GRANDMA, TEACHER, DENTIST, FOLK} from './cast';
import * as Q from './places';
import {HeldRemote, add, held, lipIn, chat} from './common';

type V3 = [number, number, number];
const PI = Math.PI;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const rot = (v: V3, ry: number): V3 => [v[0] * Math.cos(ry) + v[2] * Math.sin(ry), v[1], -v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];
const w = (re: RegExp, t0: number) => Q.wordAt(re, t0);
/** Leo's forward presses (the burst lands on the word) */
export const FWD = {awesome: 25.56, math: w(/^Skip/, 27.5) - 0.04, broccoli: w(/^Skip/, 28.8) - 0.04, line: 30.69, threw: w(/^Skip/, 32.2) - 0.04, dentist: w(/^skipped/, 35.8) - 0.03, party: w(/^skipped/, 38.4) - 0.03};
export const FWD_PRESSES = Object.values(FWD);
const LOOK_AT = (from: V3, to: V3) => Math.atan2(to[0] - from[0], to[2] - from[2]);
/** Leo's mouth (for braces) */
const mouthOf = (c: RobloxP): V3 => add(robloxPoint(c, 'head'), rot([0, -0.11, 0.215], c.ry));

// ================================================================ c_me / c_born / c_forward / c_awesome: the plaza, the whole town holds up its undo remote
const LEO_P: V3 = [0, 0.08, 12.6];
const CROWD: [number, number][] = [[-1.3, 11.1], [1.3, 11.1], [-2.5, 11.5], [2.5, 11.5], [-0.65, 10.1], [0.65, 10.1], [-1.9, 9.8], [1.9, 9.8], [-3.3, 10.4], [3.3, 10.4], [-1.2, 8.8], [1.2, 8.8], [0, 9.2], [-2.6, 8.6], [2.6, 8.6]];
export const PlazaLeo: React.FC<{t: number; cam: THREE.Vector3; n: string}> = ({t, cam, n}) => {
  const up = (i: number) => sm((t - (20.85 + (i % 5) * 0.09)) / 0.25) * (1 - sm((t - 22.75) / 0.4));
  const shrug = sm((t - 21.95) / 0.2) * (1 - sm((t - 22.75) / 0.3));
  // the forward remote: out of the pocket (22.95), looked at, turned to the camera on "forward" (24.3)
  const out = sm((t - 22.95) / 0.35), show = sm((t - 24.25) / 0.3), pressA = FWD.awesome, jump = Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - 25.85) / 0.5)) * PI)) * 0.32;
  const L = lipIn(t, 21.9, 26.9), joy = t > pressA + 0.2;
  const leo: RobloxP = {who: LEO, p: [LEO_P[0], LEO_P[1] + jump, LEO_P[2]], ry: 0, t, blink: true, ...L,
    expr: joy ? 'laugh' : t > 24.25 ? 'grin' : t > 22.95 ? 'smile' : t > 21.4 ? 'sad' : 'neutral', look: t < 21.4 ? Math.sin(t * 2.2) * 0.35 : 0, nod: t > 22.95 && t < 24.2 ? 0.3 : t < 21.4 ? 0 : 0.05,
    hands: {r: joy ? [-0.22, 1.35 + jump * 0.3, 0.12] : out > 0 ? [-0.12 - 0.02 * show, 0.6 + 0.24 * out + 0.08 * show, 0.12 + 0.18 * out + 0.06 * show] : shrug > 0 ? [-0.36, 0.78 + 0.1 * shrug, 0.22] : [-0.2, 0.55, 0.05],
      l: joy ? [0.2, 0.7, 0.18] : shrug > 0 && out < 0.5 ? [0.36, 0.78 + 0.1 * shrug, 0.22] : [0.18, 0.55, 0.05], k: 1, space: 'local'}};
  const pressing = t > pressA - 0.4, rp = held(leo, cam, 'handR');
  return <>
    <Roblox c={leo} />
    {CROWD.map(([x, z], i) => { const who = FOLK[(i * 5 + 2) % FOLK.length], c: RobloxP = {who, p: [x, 0.08, z], ry: Math.atan2(-x * 0.2, 1), t: t + i * 1.3, blink: true,
        expr: t > 22.9 ? (i % 3 ? 'wow' : 'neutral') : i % 2 ? 'smile' : 'grin', look: t > 22.9 ? Math.atan2(LEO_P[0] - x, LEO_P[2] - z) * 0.6 : 0, talk: t < 20.9 ? chat(t, i) : 0,
        hands: {r: [-0.2, 0.62 + 0.75 * up(i), 0.08 + 0.22 * up(i)], k: 1, space: 'local'}};
      const h = robloxPoint(c, 'handR'); return <group key={i}><Roblox c={c} /><Remote p={[h[0], h[1] + 0.06, h[2]]} rot={[-0.2 * up(i), Math.atan2(cam.x - h[0], cam.z - h[2]), 0]} glow={up(i)} s={1.2} /></group>; })}
    {out > 0 && <Remote p={rp.p} rot={[rp.rot[0], rp.rot[1] + (1 - show) * 1.4, 0]} kind="fwd" press={pressing ? sm((t - pressA + 0.05) / 0.05) * (1 - sm((t - pressA - 0.15) / 0.1)) : 0} glow={show} s={1.35} />}
    <PressFx p={add(rp.p, [0, 0.05, 0])} u={(t - pressA) / 0.7} cam={cam} kind="fwd" s={1.6} />
  </>;
};
/** the plaza clock for c_awesome: the walkers zip on after Leo's press */
export const awesomeT = (t: number) => fwdClock(t, 0, FWD.awesome, 25, 0.45);

// ================================================================ c_math: school - Skip: the clock spins, the class empties
const SC = (x: number, y: number, z: number) => tAt('school', x, y, z);
const KIDS = [0, 2, 3, 4, 5, 7, 8].map((d, i) => ({d, who: FOLK[[7, 8, 6, 11, 19, 20, 18][i] % FOLK.length]}));
export const MathClass: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const tp = FWD.math, lt = fwdClock(t, 26.6, tp, 60, 0.45), END = 1.1 + 20, gone = (k: number) => sm((lt - END - k * 1.5) / 6);
  const [dx, dz] = SCHOOL.desks[1], seat = (x: number, z: number, who: string): V3 => SC(x, 0.485 - sitHeight(who), z + 0.48);
  const leo: RobloxP = {who: LEO, p: seat(dx, dz, LEO), ry: PI, t, sit: 1, sitFix: true, blink: true, expr: lt > END ? 'laugh' : t > tp - 0.35 ? 'grin' : 'sleep', nod: lt > END ? -0.05 : 0.22,
    hands: {l: lt > END ? [0.3, 1.25, 0.15] : [0.12, 1.02, 0.28], r: t > tp - 0.4 ? [-0.14, 0.72, 0.32] : [-0.16, 0.66, 0.3], k: 1, space: 'local'}};
  const door = SC(-3.4, 0.08, -2.0), teach0 = SC(-0.9, 0, -1.0);
  const tg = gone(0), tPos: V3 = [lerp(teach0[0], door[0], tg), 0, lerp(teach0[2], door[2], tg)];
  const teacher: RobloxP = {who: TEACHER, p: tPos, ry: tg > 0.02 ? LOOK_AT(teach0, door) : 0.9, t: t + 2, blink: true, expr: 'smile', walk: tg * 6, stepLen: 0.56, stride: tg > 0.02 && tg < 0.98 ? 1 : 0,
    talk: tg > 0 ? 0 : chat(t * 1.4, 3) + 0.2, hands: tg > 0 ? undefined : {r: [-0.3, 1.3 + Math.sin(t * 3) * 0.08, 0.35], k: 1, space: 'local'}};
  return <>
    <School board={lt > END ? ['7x + 3 = 24', 'x = 3', 'HOMEWORK: p. 40-47', 'TEST FRIDAY!'] : ['7x + 3 = 24', 'x = ?']} clock={9.1 + lt / 60} />
    {/* a second clock on the back wall, behind the class (the camera sees it spin) */}
    <group position={SC(-1.6, 2.3, 3.47)} rotation-y={PI}><mesh><circleGeometry args={[0.3, 32]} /><meshStandardMaterial color="#ffffff" roughness={0.4} /></mesh>
      <mesh position={[0, 0, -0.005]}><circleGeometry args={[0.33, 32]} /><meshStandardMaterial color="#2a2a2a" /></mesh>
      <group rotation-z={-((9.1 + lt / 60) % 12) / 12 * 2 * PI}><mesh position={[0, 0.08, 0.006]}><planeGeometry args={[0.03, 0.17]} /><meshStandardMaterial color="#1a1a1a" /></mesh></group>
      <group rotation-z={-((9.1 + lt / 60) % 1) * 2 * PI}><mesh position={[0, 0.12, 0.008]}><planeGeometry args={[0.018, 0.25]} /><meshStandardMaterial color="#c82a2a" /></mesh></group></group>
    <Roblox c={leo} />{tg < 1 && <Roblox c={teacher} />}
    {KIDS.map(({d, who}, i) => { const [x, z] = SCHOOL.desks[d], g = gone(i * 0.4 + 0.5), s0 = seat(x, z, who); if (g >= 1) return null;
      const c: RobloxP = g <= 0 ? {who, p: s0, ry: PI, t: t + i, sit: 1, sitFix: true, blink: true, expr: i % 2 ? 'neutral' : 'sleep', nod: 0.15, hands: {l: [0.12, 0.66, 0.3], r: [-0.12, 0.66, 0.3], k: 1, space: 'local'}}
        : {who, p: [lerp(s0[0], door[0], g), 0.08, lerp(s0[2], door[2], g)], ry: LOOK_AT(s0, door), t: t + i, walk: g * 9, stepLen: 0.56, stride: 1, blink: true, expr: 'laugh'};
      return <Roblox key={i} c={c} />; })}
    <HeldRemote c={leo} t={t} cam={cam} tu={tp} kind="fwd" show={t > tp - 0.4 && t < tp + 0.5} s={1.2} fx={0.9} />
  </>;
};

// ================================================================ c_broccoli: the kitchen table - Skip: the plate is empty
export const BroccoliB: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const tp = FWD.broccoli, lt = fwdClock(t, 28.0, tp, 240, 0.45), ate = sm((lt - 1.0) / 200), done = lt > 200;
  const [sx, sz] = KIT.seats[0], leo: RobloxP = {who: LEO, p: tAt('kitchen', sx, 0.485 - sitHeight(LEO), sz - 0.15), ry: 0, t, sit: 1, sitFix: true, blink: true,
    expr: done ? 'grin' : t > tp - 0.35 ? 'grin' : 'worried', nod: done ? 0 : 0.08, lean: done ? -0.06 : 0.05, mouthShape: !done && t < tp - 0.35 ? 'e' : undefined, talk: !done && t < tp - 0.35 ? 0.15 : 0,
    hands: {l: done ? [0.3, 1.15, 0.3] : [0.18, 0.86, 0.36], r: [-0.18, 0.86, 0.36], k: 1, space: 'local'}};
  const momP = tAt('kitchen', 2.75, 0, 0.75), mom: RobloxP = {who: MOM, p: momP, ry: -PI / 2 - 0.35, t: t + 6, blink: true, expr: done ? 'wow' : 'neutral', nod: 0.1,
    hands: done ? {l: [0.2, 1.1, 0.3], r: [-0.2, 1.1, 0.3], k: 1, space: 'local'} : {l: [0.32, 0.85, -0.02], r: [-0.32, 0.85, -0.02], k: 1, space: 'local'}};
  return <>
    <Kitchen /><Roblox c={leo} /><Roblox c={mom} />
    <Broccoli p={tAt('kitchen', sx, 0.79, KIT.table[2] - 0.28)} n={8 * (1 - ate)} />
    <Fork p={tAt('kitchen', sx + 0.17, 0.795, KIT.table[2] - 0.25)} rot={[0, 0.3, 0]} />
    <HeldRemote c={leo} t={t} cam={cam} tu={tp} kind="fwd" show={t > tp - 0.4 && t < tp + 0.5} s={1.2} fx={0.8} />
  </>;
};

// ================================================================ c_line / c_coaster / c_threw: the pier and the coaster
const DECK = SV.pier.y + 0.15;
const QUEUE: V3[] = (() => { const o: V3[] = []; for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { const z = 133 + r * 1.3, x = r % 2 ? 70.5 - k * 1.0 : 64.5 + k * 1.0; o.push([x, DECK, z]); } return o; })();
const LINE_LEO: V3 = [64.2, DECK, 131.4];
export const Line: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const tp = FWD.line, leo: RobloxP = {who: LEO, p: LINE_LEO, ry: 0.05, t, blink: true, expr: t > tp - 0.45 ? 'grin' : 'sad', nod: t > tp - 0.45 ? 0.15 : -0.15, look: t > tp - 0.45 ? 0 : Math.sin(t * 1.5) * 0.2,
    hands: {r: t > tp - 0.45 ? [-0.14, 0.85, 0.3] : [-0.2, 0.55, 0.05], l: [0.2, 0.55, 0.05], k: 1, space: 'local'}};
  return <>
    <Roblox c={leo} />
    {QUEUE.map((p, i) => { const who = FOLK[(i * 7 + 3) % FOLK.length], next = QUEUE[Math.min(QUEUE.length - 1, i + 1)];
      return <Roblox key={i} c={{who, p, ry: i % 6 === 5 ? 0 : LOOK_AT(p, next), t: t + i * 0.9, blink: true, expr: i % 4 ? 'sad' : 'sleep', nod: 0.15, look: Math.sin(t * 0.5 + i) * 0.3}} />; })}
    <QueueRope pts={[[63.9, DECK, 132.4], [70.9, DECK, 132.4]]} /><QueueRope pts={[[63.9, DECK, 133.7], [70.1, DECK, 133.7]]} /><QueueRope pts={[[64.9, DECK, 135.0], [70.9, DECK, 135.0]]} /><QueueRope pts={[[63.9, DECK, 136.3], [70.1, DECK, 136.3]]} />
    <PostSign p={[63.3, DECK, 131.6]} ry={0.5} lines={['WAIT FROM HERE', '3 HOURS']} />
    <HeldRemote c={leo} t={t} cam={cam} tu={tp} kind="fwd" show={t > tp - 0.45} s={1.3} fx={1.1} />
  </>;
};
/** the drop of the coaster: car 0 from the top of the lift hill to the bottom */
let _drop: [number, number] | null = null;
const dropS = () => _drop ??= (() => { let a = 0, b = 0, ya = -1, yb = 1e9; for (let i = 0; i < 2000; i++) { const s = i / 2000, p = COASTER.getPointAt(s); if (p.y > ya) { ya = p.y; a = s; } }
  for (let i = 0; i < 400; i++) { const s = a + i / 4000, p = COASTER.getPointAt(s % 1); if (p.y < yb) { yb = p.y; b = s; } } return [a, b]; })();
export const coasterU = (t: number) => { const [a, b] = dropS(), k = Math.min(1.3, Math.max(0, (t - 30.6) / 1.15)); return lerp(a + 0.003, b, k * k * (k < 1 ? 1 : 1)); };
export const carAt = (u: number) => { const s = ((u % 1) + 1) % 1, p = COASTER.getPointAt(s), tg = COASTER.getTangentAt(s); return {p: [p.x, p.y + 0.35, p.z] as V3, tg: [tg.x, tg.y, tg.z] as V3}; };
export const Ride: React.FC<{t: number}> = ({t}) => {
  const u = coasterU(t), L = COASTER.getLength();
  return <>{[0, 1, 2].map((i) => { const c = carAt(u - i * 2.6 / L), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...c.tg));
    const who = i === 0 ? LEO : FOLK[(i * 9 + 4) % FOLK.length], y = 0.12 - sitHeight(who);
    return <group key={i} position={c.p} quaternion={q}>{[-0.3, 0.3].map((x, k) => (i > 0 || k === 0) && <Roblox key={k} c={{who: k === 0 ? who : FOLK[(i * 5 + 11) % FOLK.length], p: [x, y, 0.1], ry: 0, t: t + i + k, sit: 1, sitFix: true, blink: false,
      expr: 'scared', mouthShape: 'o', talk: 0.8 + 0.2 * Math.sin(t * 20 + i), nod: -0.25, hands: {l: [0.28, 1.45, 0.15], r: [-0.28, 1.45, 0.15], k: 1, space: 'local'}}} />)}</group>; })}</>;
};
/** c_threw: off the ride, Leo is sick into a bin; Skip: he is fine */
const SICK: V3 = [66.0, DECK, 144.0], BIN: V3 = [66.62, DECK, 144.1];
let _puke: Drop[] | null = null;
export const Threw: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const tp = FWD.threw, done = t > tp + 0.2, bend = done ? 0 : sm((t - 31.5) / 0.15), heave = !done && t > 31.62 && t < 32.15 ? 1 : 0;
  const leo: RobloxP = {who: LEO, p: SICK, ry: PI / 2, t, blink: !heave, expr: done ? 'grin' : heave ? 'scared' : 'worried', mouthShape: heave ? 'o' : undefined, talk: heave ? 1 : 0,
    lean: 0.35 * bend * (1 - (t > 32.15 ? sm((t - 32.15) / 0.2) * 0.6 : 0)), nod: 0.12 * bend, hands: done ? {r: [-0.14, 0.85, 0.3], l: [0.25, 1.3, 0.1], k: 1, space: 'local'} : {l: [0.25, 0.92, 0.42], r: [-0.25, 0.92, 0.42], k: 1, space: 'local'}};
  const m = add(robloxPoint({...leo, t: 31.8, talk: 1, mouthShape: 'o', lean: 0.35, nod: 0.12}, 'head'), rot([0, -0.12, 0.22], PI / 2));
  const D = _puke ??= Array.from({length: 70}, (_, i) => ({te: 31.62 + (i / 70) * 0.5, p0: m, L: [BIN[0] + 0.05 * Math.sin(i), BIN[1] + 0.75, BIN[2] + 0.06 * Math.cos(i * 1.7)] as V3, T: 0.16 + (i % 3) * 0.02, s: 0.016 + (i % 4) * 0.004, seed: i}));
  return <>
    <Roblox c={leo} /><Bin p={BIN} />
    {!done && <Liquid drops={D} lt={t} col="#8cc23a" />}
    <HeldRemote c={leo} t={t} cam={cam} tu={tp} kind="fwd" show={t > tp - 0.4} s={1.3} fx={1.0} />
  </>;
};

// ================================================================ d_problem / d_back: the remote close up - one button, no way back
export const PROB: V3 = [66.0, DECK, 145.2];
export const Problem: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const flip = sm((t - 33.35) / 0.45) * (1 - sm((t - 34.05) / 0.45)), mash = t > 34.75 && t < 35.65 ? Math.max(0, Math.sin((t - 34.75) * 22)) : 0, shake = t > 35.0 ? Math.sin(t * 26) * 0.04 * (1 - sm((t - 35.6) / 0.2)) : 0;
  const leo: RobloxP = {who: LEO, p: PROB, ry: 0, t, blink: true, expr: t > 34.7 ? (t > 35.2 ? 'angry' : 'worried') : 'neutral', nod: 0.35, look: t > 35.0 ? Math.sin(t * 9) * 0.25 : 0,
    hands: {r: [-0.07 + shake, 0.86, 0.3], l: [0.07 + shake, 0.84, 0.3], k: 1, space: 'local'}};
  const hr = robloxPoint(leo, 'handR'), hl = robloxPoint(leo, 'handL'), rp: V3 = [(hr[0] + hl[0]) / 2, (hr[1] + hl[1]) / 2 + 0.07, (hr[2] + hl[2]) / 2 + 0.02];
  return <><Roblox c={leo} /><Remote p={rp} rot={[-0.35, Math.atan2(cam.x - rp[0], cam.z - rp[2]) + flip * PI, shake * 3]} kind="fwd" press={mash} glow={0.4 + 0.6 * mash} s={1.5} /></>;
};

// ================================================================ d_dentist: the drill comes - Skip - he wakes up with braces
const DN = (x: number, y: number, z: number) => tAt('dentist', x, y, z);
export const DentistB: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const tp = FWD.dentist, done = t > tp + 0.25, wake = sm((t - 37.05) / 0.25), sitUp = done ? sm((t - 37.1) / 0.4) : 0;
  const leo: RobloxP = {who: LEO, p: DN(0, 0.55 - sitHeight(LEO), 0.18), ry: 0, t, sit: 1, sitFix: true, blink: done && wake > 0.9, expr: !done ? 'scared' : wake < 0.5 ? 'sleep' : 'grin',
    mouthShape: !done ? 'o' : undefined, talk: !done ? 0.7 : 0, lean: -0.8 * (1 - sitUp) - 0.05 * sitUp, nod: -0.1 * (1 - sitUp),
    hands: {l: [0.25, 0.7, 0.3], r: !done && t > tp - 0.4 ? [-0.16, 0.85, 0.4] : [-0.25, 0.7, 0.3], k: 1, space: 'local'}};
  const mouth = mouthOf(leo), dp = DN(-0.62, 0, -0.05), dent: RobloxP = {who: DENTIST, p: dp, ry: PI / 2 - 0.2, t: t + 1, blink: true, expr: done ? 'grin' : 'grin', lean: done ? 0 : 0.35, nod: done ? 0 : 0.35,
    hands: done ? {r: [-0.25, 1.35, 0.3], l: [0.2, 0.9, 0.25], k: 1, space: 'local'} : {r: add(mouth, [-0.12 + 0.06 * sm((t - 35.9) / 0.4), 0.08, 0]), l: add(mouth, [-0.1, 0.25, -0.1]), k: 1, space: 'world'}};
  const dh = robloxPoint(dent, 'handR'), lamp = done ? 1 : 1;
  return <>
    <Dentist lamp={lamp} /><Roblox c={leo} /><Roblox c={dent} />
    {!done && <Drill p={dh} rot={[0, 0, -1.3]} spin={t * 80} />}
    <Braces p={add(mouth, rot([0, 0.022, 0.012], leo.ry))} ry={leo.ry} k={done && wake > 0.5 ? 1 : 0} s={0.8} />
    <HeldRemote c={leo} t={t} cam={cam} tu={tp} kind="fwd" show={t > tp - 0.4 && t < tp + 0.5} s={1.2} fx={0.9} />
  </>;
};

// ================================================================ d_party / d_mom / d_cant: the kitchen after the party he skipped
const LEO_K: V3 = tAt('kitchen', 1.6, 0, 0.05), BAN: V3 = tAt('kitchen', 1.6, 2.55, -3.12);
export const Party: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const tp = FWD.party, k = sm((t - tp - 0.05) / 0.35), sad = t > 39.9, mom = sm((t - 41.4) / 0.7), cant = t > 43.5;
  const L = cant ? lipIn(t, 43.5, 44.4) : {talk: 0};
  const leo: RobloxP = {who: LEO, p: LEO_K, ry: cant ? 0 : mom > 0.8 ? -0.5 : 0, t, blink: true, ...L, expr: cant ? 'angry' : sad ? 'sad' : t > tp - 0.35 && t < 39.2 ? 'grin' : t < tp ? 'neutral' : 'wow',
    look: !cant && t > 39.1 && t < 39.9 ? Math.sin((t - 39.1) * 5) * 0.5 : 0, nod: sad && !cant ? 0.22 : cant ? -0.12 : 0,
    hands: cant ? {r: [-0.25, 1.05 + Math.sin(t * 24) * 0.05, 0.3], l: [0.28, 0.95, 0.25], k: 1, space: 'local'} : {r: t > tp - 0.4 && t < tp + 0.5 ? [-0.14, 0.85, 0.3] : [-0.2, 0.55, 0.05], l: [0.2, 0.55, 0.05], k: 1, space: 'local'}};
  const [s0x, s0z] = KIT.seats[2], [s1x, s1z] = KIT.seats[3];
  const dad: RobloxP = {who: DAD, p: tAt('kitchen', s0x, 0.485 - sitHeight(DAD), s0z + 0.15), ry: PI, t: t + 2, sit: 1, sitFix: true, expr: 'sleep', nod: 0.55, lean: 0.45, hands: {l: [0.25, 0.86, 0.42], r: [-0.25, 0.86, 0.42], k: 1, space: 'local'}};
  const gma: RobloxP = {who: GRANDMA, p: tAt('kitchen', s1x, 0.485 - sitHeight(GRANDMA), s1z + 0.15), ry: PI - 0.2, t: t + 4, sit: 1, sitFix: true, expr: 'sleep', nod: 0.4, tilt: 0.3, hands: {l: [0.18, 0.75, 0.3], r: [-0.18, 0.75, 0.3], k: 1, space: 'local'}};
  // Mom walks in from the left, bends to him, offers her undo remote: "Just undo it, sweetie." Startled at "I CAN'T!"
  const m0 = tAt('kitchen', -1.2, 0, 0.3), m1 = tAt('kitchen', 0.95, 0, 0.15), mp: V3 = [lerp(m0[0], m1[0], mom), 0, lerp(m0[2], m1[2], mom)], ML = lipIn(t, 42.38, 43.4);
  const mum: RobloxP = {who: MOM, p: mp, ry: PI / 2 - 0.1, t: t + 7, blink: true, walk: mom * 3, stepLen: 0.56, stride: mom > 0 && mom < 1 ? 1 : 0, ...ML,
    expr: cant ? 'wow' : 'smile', lean: mom >= 1 && !cant ? 0.22 : cant ? -0.15 : 0, nod: mom >= 1 && !cant ? 0.15 : 0, tilt: mom >= 1 && !cant ? 0.15 : 0,
    hands: {r: mom > 0.6 && !cant ? [-0.15, 0.95, 0.42] : cant ? [-0.2, 1.15, 0.3] : [-0.2, 0.6, 0.05], l: mom >= 1 && !cant ? [0.12, 1.0, 0.5] : [0.2, 0.6, 0.05], k: 1, space: 'local'}};
  return <>
    <Kitchen /><Roblox c={leo} /><Roblox c={dad} /><Roblox c={gma} />{mom > 0 && <Roblox c={mum} />}
    <PartyMess p={BAN} k={k} table={tAt('kitchen', KIT.table[0], 0, KIT.table[2])} />
    {k > 0.5 && <><mesh position={add(robloxPoint(dad, 'head'), [0, 0.24, 0.04])} rotation-x={0.6}><coneGeometry args={[0.1, 0.24, 14]} /><meshStandardMaterial color="#3a8ac8" roughness={0.6} /></mesh>
      <mesh position={add(robloxPoint(gma, 'head'), [0.02, 0.2, 0])} rotation-z={-0.3}><coneGeometry args={[0.08, 0.2, 14]} /><meshStandardMaterial color="#e84a8a" roughness={0.6} /></mesh></>}
    <HeldRemote c={leo} t={t} cam={cam} tu={tp} kind="fwd" show={(t > tp - 0.4 && t < tp + 0.5) || cant} s={1.25} fx={0.9} />
    {mom > 0.6 && !cant && <HeldRemote c={mum} t={t} cam={cam} tu={99} s={1.2} />}
  </>;
};
export {smr};
