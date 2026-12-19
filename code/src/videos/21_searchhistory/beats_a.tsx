// 21 SEARCH HISTORY block A-C (0 - 12.1 s): the rule. Morning in Pleasant Hills: a jogger, a man mowing, a mom watering, kids at the bus stop,
// and the neighbour bending for his paper - the search lights up on his forehead. Dad screams at the mirror ("how to get out of a family
// dinner"); the whole family at the dinner table stares at him. Then 2 A.M.: Leo in bed, half asleep, the phone lighting his face.
import React from 'react';
import * as THREE from 'three';
import {robloxPoint, type RobloxP} from '../../engine/chars/roblox';
import {Bath, Dining, LeoRoom, std, Cy, Bx} from '../../engine/kits/searchhistory/rooms';
import {Phone, Newspaper, Sparkle} from '../../engine/kits/searchhistory/props';
import {NEIGHBOR, FOLK, KIDS, DAD_AM, DAD, MOM, GRANDMA, UNCLE, SIS, LEO, LEO_PJ} from './cast';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';
import {Who, World, inBed, chat, lip, type Fore, type RExpr} from './common';
type V3 = [number, number, number];
const PI = Math.PI, sm = Q.sm, lerp = Q.lerp;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** head yaw (relative to the body facing ry) that looks from p at q, clamped */
export const lookAt = (p: V3, ry: number, q: V3, lim = 1.2) => { let a = Math.atan2(q[0] - p[0], q[2] - p[2]) - ry; while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return Math.max(-lim, Math.min(lim, a)); };
/** the forehead lighting up: k 0..1 over 0.35 s from t0 (a soft wipe + glow flash) */
const lightUp = (t: number, t0: number) => ({k: sm((t - t0) / 0.3), glow: Math.max(0, 1 - Math.abs(t - t0 - 0.25) / 0.35) * 0.3});

// ================================================================ a_town + a_rule: Oak Lane, 7 A.M.
/** a push mower (handle toward -z local) */
const Mower: React.FC<{p: V3; ry: number}> = ({p, ry}) => <group position={p} rotation-y={ry}>
  <Bx s={[0.5, 0.22, 0.6]} p={[0, 0.2, 0.25]} m={std('#c8202a', 0.4)} /><Cy r={0.12} h={0.12} p={[0, 0.36, 0.25]} m={std('#2a2a2a', 0.5)} />
  {[[-0.27, 0.02], [0.27, 0.02], [-0.27, 0.5], [0.27, 0.5]].map(([x, z], i) => <Cy key={i} r={0.09} h={0.05} p={[x, 0.09, z]} m={std('#1a1a1a', 0.8)} rz={PI / 2} />)}
  {[-0.2, 0.2].map((x) => <Bx key={x} s={[0.03, 0.03, 1.1]} p={[x, 0.6, -0.25]} m={std('#2a2a2a', 0.4, 0.5)} rx={-0.75} />)}
  <Bx s={[0.46, 0.035, 0.035]} p={[0, 0.98, -0.66]} m={std('#2a2a2a', 0.4, 0.5)} /></group>;
const WaterCan: React.FC<{p: V3; ry: number; tip: number}> = ({p, ry, tip}) => <group position={p} rotation={[0, ry, 0]}><group rotation-x={tip}>
  <Cy r={0.11} h={0.22} p={[0, -0.12, 0.1]} m={std('#3aa86a', 0.5)} /><Bx s={[0.03, 0.03, 0.3]} p={[0, -0.04, 0.32]} m={std('#3aa86a', 0.5)} rx={-0.6} /></group></group>;
const NBR_TXT = 'can my dog sue me';
/** the neighbour: walks out to his paper, bends, picks it up, straightens, unrolls it; the search lights up on his forehead at "shows up" */
export const nbrAt = (t: number) => { const p0: V3 = [Q.NBR[0] - 0.3, Q.NBR[1], Q.NBR[2] - 2.6], u = sm(t / 1.15), p: V3 = Q.mixV(p0, Q.NBR, u);
  const bend = sm((t - 1.15) / 0.35) * (1 - sm((t - 1.75) / 0.4)), hold = t > 1.7, open = sm((t - 2.35) / 0.35);
  const c: RobloxP = {who: NEIGHBOR, p, ry: 0.0 + 0.12 * open, t, blink: true, walk: u * 2.6 / 0.56, stride: t < 1.15 ? 1 : 1 - sm((t - 1.15) / 0.15), expr: t > 3.25 ? 'smile' : 'neutral',
    lean: 0.95 * bend, nod: 0.55 * bend - 0.25 * open + 0.1 * sm((t - 3.2) / 0.3),
    legs: bend > 0.01 ? {l: [0.55 * bend, 0.05, 0.9 * bend], r: [0.55 * bend, 0.05, 0.9 * bend], k: 1} : undefined, body: bend > 0.01 ? {y: -0.16 * bend} : undefined,
    hands: !hold ? {r: Q.add3(Q.PAPER, [0, 0.06, 0]), kr: bend, space: 'world'} : {l: [0.24 * open + 0.05, 1.05 + 0.08 * open, 0.42], r: [-0.24 * open - 0.05, 1.05 + 0.08 * open, 0.42], kl: open, kr: 1, space: 'local'}};
  return c; };
export const Neighbor: React.FC<{t: number}> = ({t}) => { const c = nbrAt(t), open = sm((t - 2.35) / 0.35), hR = robloxPoint(c, 'handR'), hL = robloxPoint(c, 'handL'), hold = t > 1.7;
  const fore: Fore = {lines: [NBR_TXT], style: 'bar', pop: true, ...lightUp(t, 2.85)}, head = robloxPoint(c, 'head');
  return <><Who c={c} brow={fore} />
    {!hold ? <Newspaper p={Q.PAPER} rot={[0, 0.3, 0]} /> : open < 0.5 ? <Newspaper p={hR} rot={[0, 0, 0]} />
      : <Newspaper p={[(hL[0] + hR[0]) / 2, (hL[1] + hR[1]) / 2 + 0.05, (hL[2] + hR[2]) / 2]} rot={[-0.35, c.ry + PI, 0]} open={1} />}
    {t > 2.8 && t < 3.6 && <Sparkle p={add(head, [0.42, 0.32, 0.1])} t={t} k={1 - Math.abs(t - 3.05) / 0.55} s={0.8} />}</>; };
export const Town: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const jx = Q.JOG.x0 + Q.JOG.v * t, jog: RobloxP = {who: FOLK[5], p: [jx, 0.08, Q.JOG.z], ry: -PI / 2, t, walk: Math.abs(Q.JOG.v * t) / 0.95, stride: 1.6, run: 1, blink: true, expr: 'smile'};
  const mx = Q.NBR_LOT.x - 6.5 - 0.55 * t, mow: RobloxP = {who: FOLK[2], p: [mx, 0.05, -12.5], ry: -PI / 2, t, walk: 0.55 * t / 0.5, stride: 1, blink: true, expr: 'neutral', lean: 0.15,
    hands: {l: [mx - 0.72, 0.98, -12.5 - 0.22], r: [mx - 0.72, 0.98, -12.5 + 0.22], k: 1, space: 'world'}};
  const ex = Q.EXTRAS.filter((e) => e.act !== 'wash').map((e, i) => { const c: RobloxP = {who: FOLK[e.who + 6], p: e.p, ry: e.ry, t, blink: true, expr: 'smile',
    wave: e.act === 'wave' ? 1 : 0, waveT: t, hands: e.act === 'water' ? {r: [-0.25, 0.95, 0.35], k: 1, space: 'local'} : e.act === 'phone' ? {r: [-0.08, 1.25, 0.32], l: [0.08, 1.2, 0.3], k: 1, space: 'local'} : undefined};
    return {c, e, i}; });
  const kids = [0, 1, 2, 3].map((i) => ({who: KIDS[i * 3 + 1], p: [-42 + i * 0.85, 0.08, 6.0 + (i % 2) * 0.5] as V3, ry: PI + (i - 1.5) * 0.4, t: t + i, blink: true, expr: (i % 2 ? 'grin' : 'smile') as RExpr, talk: chat(t, i)}));
  void cam;
  return <>
    <Who c={jog} brow={{lines: ['calories in one grape'], style: 'bar'}} />
    <Who c={mow} brow={{lines: ['is grass a vegetable'], style: 'bar'}} /><Mower p={[mx - 0.95, 0.03, -12.5]} ry={-PI / 2} />
    {ex.map(({c, e, i}) => <React.Fragment key={i}><Who c={c} brow={{lines: [e.txt], style: 'bar'}} />
      {e.act === 'water' && <WaterCan p={robloxPoint(c, 'handR')} ry={c.ry} tip={0.5 + 0.1 * Math.sin(t * 2)} />}
      {e.act === 'phone' && <Phone p={robloxPoint(c, 'handR')} rot={[-0.6, c.ry, 0]} screen={{q: e.txt}} glow={0} />}</React.Fragment>)}
    {kids.map((c, i) => <Who key={'k' + i} c={c} brow={{lines: [['how to skip school legally', 'are teachers real people', 'why is math', 'how to be famous at 12'][i]], style: 'bar'}} />)}
    <Neighbor t={t} /></>; };

// ================================================================ b_dad + b_dadtext: the bathroom mirror (the camera is the mirror)
const DAD_TXT = 'how to get out of a family dinner';
export const DadMirror: React.FC<{t: number}> = ({t}) => { const lt = t - R.b_dad, look = sm((lt - 0.05) / 0.25), scream = sm((lt - 0.45) / 0.12) * (1 - sm((t - R.b_dadtext - 0.1) / 0.3));
  const jolt = Math.sin(Math.PI * Math.min(1, Math.max(0, (lt - 0.45) / 0.3))), after = t > R.b_dadtext, lean = after ? 0.18 * sm((t - R.b_dadtext - 0.2) / 0.6) : 0, side = sm((t - 7.25) / 0.2);
  const c: RobloxP = {who: DAD_AM, p: Q.DAD_SINK, ry: PI, t, blink: !(scream > 0.5), idle: 0.6, expr: scream > 0.3 ? 'scared' : after ? 'worried' : look > 0.5 ? 'wow' : 'neutral',
    talk: scream > 0.3 ? 1 : 0, nod: -0.12 * look + 0.08 * lean - 0.12 * scream, lean: lean - 0.12 * scream, look: 0.25 * side,
    body: scream > 0.01 ? {y: 0.06 * jolt, z: 0.05 * scream} : undefined,
    hands: scream > 0.01 ? {l: 'ear', r: 'ear', k: scream} : undefined};
  return <><Bath light={1} /><Who c={c} brow={{lines: [DAD_TXT], style: 'bar', k: 1}} /></>; };

// ================================================================ b_dinner: the family stares at Dad
const DIN: {who: string; seat: string; txt: string}[] = [{who: DAD, seat: 'head', txt: DAD_TXT}, {who: GRANDMA, seat: 'foot', txt: 'how to make gravy less sad'},
  {who: MOM, seat: 'l1', txt: 'is it rude to leave your own party'}, {who: LEO, seat: 'l2', txt: 'how to look busy'}, {who: UNCLE, seat: 'r1', txt: 'is cereal soup'}, {who: SIS, seat: 'r2', txt: 'can i marry a horse'}];
export const Dinner: React.FC<{t: number}> = ({t}) => { const lt = t - R.b_dinner, turn = sm((lt - 0.1) / 0.35), dadHead: V3 = Q.add3(Q.SEAT.head.p, [0, 1.35, 0]);
  return <><Dining eve={1} />
    {DIN.map((d, i) => { const s = Q.SEAT[d.seat], fwd: V3 = [Math.sin(s.ry) * 0.06, 0, Math.cos(s.ry) * 0.06], dad = d.seat === 'head';
      const c: RobloxP = {who: d.who, p: Q.add3(s.p, fwd), ry: s.ry, t: t + i, sit: 1, sitFix: true, blink: true, idle: 0.5,
        expr: dad ? 'worried' : d.seat === 'foot' ? 'angry' : i === 3 ? 'wow' : 'neutral', look: dad ? 0.15 * Math.sin(lt * 3) : lookAt(s.p, s.ry, dadHead) * turn, nod: dad ? 0.12 * sm((lt - 0.6) / 0.5) : 0,
        body: dad ? {y: -0.08 * sm((lt - 0.6) / 0.5)} : undefined,
        hands: {l: [0.2, 0.86, 0.38], r: [-0.2, 0.86, 0.38], k: 1, space: 'local'}};
      return <Who key={i} c={c} brow={{lines: [d.txt], style: 'bar'}} />; })}</>; };

// ================================================================ c_night: 2 A.M., Leo half asleep under the phone
export const NIGHT_Q = 'how to talk to Emma without passing out';
export const leoNight = (t: number) => { const lt = t - R.c_night, yawn = sm((lt - 1.5) / 0.15) * (1 - sm((lt - 2.05) / 0.2)), doze = sm((lt - 0.7) / 0.1) * (1 - sm((lt - 1.05) / 0.08));
  return inBed(LEO_PJ, Q.LEO_BED, t, 0.6, {expr: doze > 0.5 ? 'sleep' : yawn > 0.3 ? 'neutral' : 'neutral' as RExpr, blink: true, talk: yawn * 0.95, mouthShape: yawn > 0.3 ? 'o' : undefined,
    nod: 0.28 * doze - 0.1 * yawn, tilt: 0.12 * doze}); };
/** propped up on his pillows at 2 A.M., the phone in both hands lighting his face; he dozes off (0.7 s), yawns (1.5 s), then types */
export const NightBed: React.FC<{t: number}> = ({t}) => { const c = leoNight(t), head = robloxPoint(c, 'head'), lt = t - R.c_night, droop = sm((lt - 0.7) / 0.1) * (1 - sm((lt - 1.1) / 0.1));
  const ph: V3 = [head[0], head[1] - 0.1 - 0.12 * droop, head[2] + 0.38], tip = 0.5 + 0.5 * droop;
  const c2: RobloxP = {...c, hands: {l: [ph[0] + 0.075, ph[1] - 0.15, ph[2]], r: [ph[0] - 0.075, ph[1] - 0.15, ph[2]], k: 1, space: 'world'}};
  const typed = lt > 2.5 ? (lt - 2.5) * 19.5 : 0;   // 39 letters, done on "out" (13.72 s)
  return <><LeoRoom lamp={0} clock="2:00" />
    <Bx s={[0.86, 0.5, 0.2]} p={[Q.LEO_BED[0], 0.82, Q.LEO_BED[2] - 0.78]} rx={-0.45} m={std('#e8e4dc', 0.95)} />
    <Who c={c2} brow={null} />
    <Phone p={ph} rot={[tip, PI, 0]} screen={{q: NIGHT_Q, typed, kb: true, cur: true, dark: true}} glow={1.7} /></>; };
void lip;
