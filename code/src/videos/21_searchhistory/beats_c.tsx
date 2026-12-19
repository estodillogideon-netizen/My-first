// 21 SEARCH HISTORY block C-D (12.1 - 28.4 s): Emma in front of him in class (strawberries + confidence; "hi" - "you too" - face into the desk),
// back at 2 A.M. the clock: eight hours. Then the town tries: Uncle scrubs his forehead (it stays), Sis dabs makeup on hers (it GLOWS),
// and a man walks down Oak Lane with INCOGNITO on his face - everyone backs away.
import React from 'react';
import * as THREE from 'three';
import {robloxPoint, type RobloxP} from '../../engine/chars/roblox';
import {Bath, LeoRoom, AlarmClock, sAt, std, Sp, Bx} from '../../engine/kits/searchhistory/rooms';
import {ClassRoom, CLASS} from '../../engine/kits/searchhistory/school';
import {Phone, Sponge, Compact, Sparkle} from '../../engine/kits/searchhistory/props';
import {LEO, EMMA, KIDS, UNCLE, SIS, LEO_PJ, FOLK} from './cast';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';
import {Who, World, inBed, lipIn, chat, type RExpr} from './common';
import {leoNight, NIGHT_Q} from './beats_a';
type V3 = [number, number, number];
const PI = Math.PI, sm = Q.sm;
export const CL = (x: number, y: number, z: number) => sAt('cls', x, y, z);

// ================================================================ the classroom: Leo + Emma + the class (students face -z)
/** a seated student at desk (col i, row j) */
const seatAt = (i: number, j: number): V3 => CL(CLASS.cols[i], 0, CLASS.rows[j] + 0.04);
export const LEO_SEAT = CL(CLASS.leo[0], 0, CLASS.leo[2] + 0.04), EMMA_SEAT = CL(CLASS.emma[0], 0, CLASS.emma[2] + 0.04);
/** the other 14 students: who, seat, idle behaviour */
export const CLASSMATES = CLASS.cols.flatMap((_, i) => CLASS.rows.map((__, j) => ({i, j}))).filter(({i, j}) => !(i === 2 && (j === 1 || j === 2))).map(({i, j}, k) => ({who: KIDS[(k * 5 + 3) % KIDS.length], p: seatAt(i, j), k}));
export const seated = (who: string, p: V3, t: number, extra: Partial<RobloxP> = {}): RobloxP => ({who, p, ry: PI, t, sit: 1, sitFix: true, blink: true, idle: 0.6,
  hands: {l: [0.17, 0.78, 0.36], r: [-0.17, 0.78, 0.36], k: 1, space: 'local'}, ...extra});
/** the class, everyone but Leo and Emma (fore = their forehead searches; none before the morning) */
export const Classmates: React.FC<{t: number; skip?: number[]; fore?: boolean; look?: (k: number) => number}> = ({t, skip = [], fore = false, look}) => <>{CLASSMATES.filter((c) => !skip.includes(c.k)).map((c) =>
  <Who key={c.k} c={seated(c.who, c.p, t + c.k * 0.7, {look: look ? look(c.k) : 0.15 * Math.sin(t * 0.5 + c.k), talk: chat(t, c.k) * 0.5, nod: 0.05 * Math.sin(t + c.k)})}
    brow={fore ? {lines: [KID_TXT[c.k % KID_TXT.length]], style: 'bar'} : null} />)}</>;
export const KID_TXT = ['how to grow a mustache fast', 'is homework illegal', 'why does my dog ignore me', 'how to be taller by friday', 'can you sneeze in your sleep',
  'how many push ups is a lot', 'are pickles cucumbers', 'how to win rock paper scissors', 'is the moon a planet', 'what is a mortgage', 'how to look cool in gym',
  'can fish get thirsty', 'why is my sister like that', 'how to train a cat'];

/** a strawberry (for "she smells like strawberries") */
const Strawberry: React.FC<{p: V3; s?: number; r?: number}> = ({p, s = 1, r = 0}) => <group position={p} scale={s} rotation={[r, r * 1.3, 0]}>
  <Sp r={0.035} p={[0, 0, 0]} s={[1, 1.25, 1]} m={std('#e8202a', 0.35)} />{[0, 1, 2, 3, 4].map((k) => <Bx key={k} s={[0.012, 0.004, 0.03]} p={[Math.sin(k * 1.26) * 0.012, 0.042, Math.cos(k * 1.26) * 0.012]} ry={k * 1.26} rx={0.5} m={std('#2a8a2a', 0.6)} />)}</group>;

export const EMMA_HI = 18.19, YOU_TOO = 19.32;
/** Emma: sits facing the board; flips her hair on "strawberries" (16.1), turns round + waves "hi" (17.9 - 18.9), turns back */
export const emmaAt = (t: number): RobloxP => { const flip = Math.sin(PI * Math.min(1, Math.max(0, (t - 16.0) / 0.5))), turn = sm((t - 17.75) / 0.35) * (1 - sm((t - 19.0) / 0.4));
  return seated(EMMA, EMMA_SEAT, t, {look: -0.5 * flip - 1.25 * turn, tilt: 0.25 * flip, nod: -0.1 * flip, expr: turn > 0.3 ? 'smile' : flip > 0.2 ? 'grin' : 'neutral',
    talk: lipIn(t, 18.15, 18.45).talk, body: turn > 0.01 ? {ry: -0.75 * turn} : undefined,
    wave: sm((t - 17.95) / 0.2) * (1 - sm((t - 18.85) / 0.2)), waveT: t, hands: turn > 0.3 ? undefined : {l: [0.17, 0.78, 0.36], r: [-0.17, 0.78, 0.36], k: 1, space: 'local'}}); };
/** Leo: chin on his hands, dreaming (hearts in his eyes = 'wow'), sniffs the strawberries, freezes at "hi", says "you too", face-plants */
export const leoClass = (t: number): RobloxP => { const sniff = sm((t - 16.2) / 0.3) * (1 - sm((t - 17.3) / 0.3)), frozen = sm((t - 18.2) / 0.12), plant = sm((t - 19.62) / 0.16);
  return seated(LEO, LEO_SEAT, t, {expr: plant > 0.5 ? 'sad' : frozen > 0.5 ? (t > YOU_TOO + 0.2 ? 'scared' : 'wow') : sniff > 0.5 ? 'sleep' : 'smile',
    talk: lipIn(t, YOU_TOO - 0.05, YOU_TOO + 0.25).talk, nod: 0.18 - 0.3 * sniff + 0.9 * plant, lean: 0.25 + 0.15 * sniff * 0 + 0.55 * plant, idle: frozen > 0.5 ? 0.1 : 0.6,
    tilt: 0.12 * (1 - frozen), body: plant > 0.01 ? {y: -0.04 * plant} : undefined,
    hands: plant > 0.5 ? {l: [0.3, 0.8, 0.3], r: [-0.3, 0.8, 0.3], k: 1, space: 'local'} : {l: [0.07, 1.02 - 0.2 * frozen, 0.32], r: [-0.07, 1.02 - 0.2 * frozen, 0.32], k: 1, space: 'local'}}); };
export const ClassEmma: React.FC<{t: number}> = ({t}) => { const e = emmaAt(t), head = robloxPoint(e, 'head'), l = robloxPoint(leoClass(t), 'head');
  const berries = t > 16.0 && t < 17.7 ? [0, 1, 2, 3, 4, 5] : [];
  return <><ClassRoom /><Classmates t={t} />
    <Who c={e} brow={null} /><Who c={leoClass(t)} brow={null} />
    {berries.map((k) => { const u = Math.min(1, Math.max(0, (t - 16.0 - k * 0.12) / 1.2)); if (u <= 0 || u >= 1) return null;
      const p: V3 = [Q.lerp(head[0], l[0], u) + 0.18 * Math.sin(u * 6 + k), Q.lerp(head[1] + 0.1, l[1], u) + 0.25 * Math.sin(PI * u) + 0.05 * Math.sin(u * 9 + k), Q.lerp(head[2], l[2] - 0.2, u)];
      return <Strawberry key={k} p={p} s={1.2 * Math.sin(PI * u) + 0.2} r={u * 4 + k} />; })}
    {t > 16.9 && t < 17.6 && <Sparkle p={[head[0] + 0.25, head[1] + 0.25, head[2]]} t={t} k={1 - Math.abs(t - 17.25) / 0.35} s={0.9} />}</>; };

// ================================================================ c_clock: 2 A.M. - eight hours
export const NightClock: React.FC<{t: number}> = ({t}) => { const lt = t - R.c_clock, c = leoNight(R.c_night + 2.6), panic = sm((lt - 0.9) / 0.25);
  const leo: RobloxP = {...inBed(LEO_PJ, Q.LEO_BED, t, 0.6 + 0.15 * panic), expr: panic > 0.5 ? 'scared' : 'worried', blink: true, look: -0.45 * (1 - panic), nod: -0.1 * panic,
    hands: panic > 0.5 ? {l: 'ear', r: 'ear', k: panic} : undefined, talk: 0};
  void c;
  return <><LeoRoom lamp={0} clock={lt < 1.6 ? '2:00' : '2:01'} />
    <Bx s={[0.86, 0.5, 0.2]} p={[Q.LEO_BED[0], 0.82, Q.LEO_BED[2] - 0.78]} rx={-0.45} m={std('#e8e4dc', 0.95)} />
    <Who c={leo} brow={null} />
    {panic < 0.5 && <Phone p={Q.add3(robloxPoint(leo, 'head'), [0, -0.12, 0.38])} rot={[0.5, PI, 0]} screen={{q: NIGHT_Q, kb: false, dark: true}} glow={1.4} />}</>; };
void AlarmClock;

// ================================================================ d_wash: Uncle scrubs (it stays). d_glow: Sis dabs makeup (it glows)
export const UNCLE_TXT = 'is cereal soup', SIS_TXT = 'can i marry a horse';
const SINK_SPOT = Q.DAD_SINK;
export const WashGlow: React.FC<{t: number; shot: string}> = ({t, shot}) => {
  if (shot === 'd_wash') { const lt = t - R.d_wash, sc = sm(lt / 0.15), ph = lt * 9;
    const c: RobloxP = {who: UNCLE, p: SINK_SPOT, ry: PI, t, blink: true, expr: lt > 0.75 ? 'angry' : 'worried', nod: -0.08, idle: 0.4,
      hands: {r: [-0.02 + 0.07 * Math.sin(ph), 1.95 + 0.04 * Math.cos(ph), 0.3], l: [0.25, 1.0, 0.25], kr: sc, kl: 0.5, space: 'local'}};
    const hr = robloxPoint(c, 'handR');
    return <><Bath light={1} /><Who c={c} brow={{lines: [UNCLE_TXT], style: 'bar'}} /><Sponge p={[hr[0], hr[1], hr[2] - 0.06]} rot={[PI / 2, 0, 0.3 * Math.sin(ph)]} />
      {[0, 1, 2, 3, 4, 5, 6].map((k) => { const u = ((lt * 0.8 + k / 7) % 1); return <Sp key={k} r={0.025 + 0.02 * (k % 3) * 0.5} p={Q.add3(robloxPoint(c, 'head'), [0.25 * Math.sin(k * 2.3), 0.3 + 0.1 * u, 0.2 - 0.25 * u])} m={std('#f6faff', 0.2)} />; })}</>; }
  // d_glow
  const lt = t - R.d_glow, dab = Math.max(0, Math.sin(lt * 10)) * sm(lt / 0.2) * (1 - sm((lt - 0.8) / 0.2)), glow = sm((lt - 0.45) / 0.5);
  const c: RobloxP = {who: SIS, p: Q.add3(SINK_SPOT, [0, 0.3, 0.12]), ry: PI, t, blink: true, expr: glow > 0.6 ? 'wow' : 'neutral', idle: 0.4, nod: -0.05,
    hands: {r: [-0.04, 1.43 + 0.03 * dab, 0.25 + 0.05 * (1 - dab)], l: [0.12, 1.15, 0.3], k: 1, space: 'local'}};
  const hl = robloxPoint(c, 'handL');
  return <><Bath light={1} /><Bx s={[0.5, 0.3, 0.4]} p={Q.add3(SINK_SPOT, [0, 0.15, 0.12])} m={std('#3a8ac8', 0.6)} />
    <Who c={c} brow={{lines: [SIS_TXT], style: 'bar', glow: 1.4 * glow}} /><Compact p={hl} rot={[-1.0, PI, 0]} />
    {glow > 0.3 && <Sparkle p={Q.add3(robloxPoint(c, 'head'), [0.3, 0.25, 0.1])} t={t} k={glow} s={0.8} />}</>; };

// ================================================================ d_incog: INCOGNITO on Oak Lane - everyone backs away
export const INC = {x0: 6, z: 6.2, v: 1.15};
export const Incognito: React.FC<{t: number; cam: THREE.Vector3}> = ({t}) => { const lt = t - R.d_incog, x = INC.x0 + INC.v * lt;
  const man: RobloxP = {who: FOLK[9], p: [x, 0.08, INC.z], ry: PI / 2, t, walk: INC.v * lt / 0.56, stride: 1, blink: true, expr: lt > 2.0 ? 'sad' : 'smile', wave: sm((lt - 0.4) / 0.2) * (1 - sm((lt - 1.2) / 0.2)), waveT: t};
  // bystanders on the walk: they turn to him, then step back (a mom pulls her kid, a jogger turns round, a man drops his coffee)
  // on the lawns behind his path (the camera walks backwards in front of him, so they are always behind him in frame)
  const by: {who: string; p: V3; ry: number; back: number; d: number}[] = [{who: FOLK[1], p: [7.4, 0.08, 8.2], ry: PI - 0.5, back: 1, d: 0.5}, {who: KIDS[2], p: [7.9, 0.08, 8.6], ry: PI - 0.6, back: 1, d: 0.55},
    {who: FOLK[3], p: [6.2, 0.08, 7.4], ry: PI - 0.2, back: 1, d: 0.25}, {who: FOLK[11], p: [8.0, 0.05, 9.6], ry: PI, back: 1, d: 1.0}];
  return <><Who c={man} brow={{lines: ['INCOGNITO'], style: 'incog'}} />
    {by.map((b, i) => { const turn = sm((lt - b.d) / 0.3), back = sm((lt - b.d - 0.35) / 0.6), dir = Math.sign(b.p[0] - x) || 1;
      const c: RobloxP = {who: b.who, p: [b.p[0] + dir * 0.35 * back, b.p[1], b.p[2] + 1.0 * back], ry: b.ry, t: t + i, blink: true, walk: back * 1.3 / 0.5, stride: back > 0.02 && back < 0.98 ? 1 : 0,
        look: (Math.atan2(x - b.p[0], INC.z - b.p[2]) - b.ry) * turn * 0.7, expr: turn > 0.5 ? 'scared' : 'smile'};
      return <Who key={i} c={c} brow={{lines: [['how to make friends', 'is my kid normal', 'calories in a donut', 'best lawn mowers 2026'][i]], style: 'bar'}} />; })}</>; };
void World; void Bx; void LEO; void KIDS;
export type {RExpr};
