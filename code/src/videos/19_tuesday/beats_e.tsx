// 19 TUESDAY blocks E-G (44.4 - 79.5 s): the same Tuesday every morning (calendar, newspaper, weather, the dog and the tree); at midnight the whole
// town undoes its way back to Tuesday; Leo keeps going forward and grows old (gray tuft in 4th grade, 30 in a kid's desk, 80 and Mom still packs his
// lunch); the dinner: "why does nobody ever go to Wednesday?" - quiet, curtains, teeth out, "the batteries die"; the bubble of every undone mistake.
import React from 'react';
import * as THREE from 'three';
import {Roblox, robloxPoint, sitHeight, type RobloxP} from '../../engine/chars/roblox';
import {Remote, Liquid, WetStain, SoupBowl, Dentures, sm, type Drop} from '../../engine/kits/tuesday/props';
import {Fork} from '../../engine/kits/tuesday/props2';
import {CalPage, Newspaper, NewsStack, WeatherSign, GrayTuft, Cane, KidPack, LunchBox, Jug, Halo, Burst, MistakeBubble} from '../../engine/kits/tuesday/props3';
import {Kitchen, KIT, tAt, School, SCHOOL} from '../../engine/kits/tuesday/rooms';
import {groundY} from '../../engine/kits/tuesday/town';
import {RDog} from '../../engine/kits/lightsout/props';
import {LEO, MOM, DAD, GRANDMA, SOFI, LEO30, LEO80, TEACH_Y, FOLK} from './cast';
import * as Q from './places';
import {HeldRemote, add, held, lipIn, chat} from './common';

type V3 = [number, number, number];
const PI = Math.PI;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const rot = (v: V3, ry: number): V3 => [v[0] * Math.cos(ry) + v[2] * Math.sin(ry), v[1], -v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];
const K = (x: number, y: number, z: number) => tAt('kitchen', x, y, z);
const seatK = (i: number, who: string): V3 => { const [x, z] = KIT.seats[i]; return K(x, 0.485 - sitHeight(who), z + (z < KIT.table[2] ? -0.15 : 0.15)); };
/** the presses of this block: the town's midnight undos (blue), Leo's forward (orange) */
export const E_UNDO = [53.15, 54.45], E_FWD = [56.81];

// ================================================================ e_weird / e_calendar: the kitchen, morning. Leo tears the calendar: TUESDAY, TUESDAY, TUESDAY...
const CAL = K(KIT.cal[0], KIT.cal[1], KIT.cal[2]), TEARS = [46.5, 46.98, 47.42, 47.8], CAL_STAND: V3 = K(-3.42, 0, -0.28);
export const CalendarK: React.FC<{t: number; cam: THREE.Vector3}> = ({t}) => {
  // he eats cereal by the table, notices the calendar (44.9), walks over (45.25 - 45.95), tears page after page, turns to us at the end
  const walk = sm((t - 45.25) / 0.7), p0 = K(-1.9, 0, 1.25), lp = lerp3(p0, CAL_STAND, walk), notice = sm((t - 44.9) / 0.25);
  const ti = TEARS.findIndex((x) => t < x + 0.22), tearing = ti >= 0 && t > TEARS[ti] - 0.28 ? TEARS[ti] : -1, tk = tearing > 0 ? (t - tearing) : 0;
  const wall = add(CAL, [0.012, 0, 0]), grab: V3 = add(wall, [0.05, -0.24, -0.2]), yank: V3 = add(wall, [0.5, -0.5, -0.45]);
  const done = t > TEARS[3] + 0.35, turn = sm((t - 47.75) / 0.3);
  const ry = walk < 0.05 ? -0.35 * notice : walk < 1 ? Math.atan2(CAL_STAND[0] - p0[0], CAL_STAND[2] - p0[2]) : -PI / 2 + turn * PI;
  const hand: V3 = tearing > 0 ? (tk < 0 ? lerp3(add(lp, [-0.1, 1.0, 0.1]), grab, sm((tk + 0.28) / 0.25)) : lerp3(grab, yank, sm(tk / 0.18))) : add(lp, rot([-0.2, 0.62, 0.1], ry));
  const leo: RobloxP = {who: LEO, p: lp, ry, t, blink: true, walk: walk * 2.8 / 0.45, stepLen: 0.45, stride: walk > 0.02 && walk < 0.98 ? 1 : 0,
    expr: done ? 'angry' : t > 46.4 ? 'worried' : notice > 0.5 ? 'neutral' : 'smile', nod: notice > 0.5 && walk < 1 ? -0.08 : done ? 0.05 : -0.12, tilt: notice > 0.5 && !done ? 0.18 : 0,
    look: walk < 0.05 ? -0.5 * notice : 0,
    hands: tearing > 0 ? {l: hand, k: 1, space: 'world'} : walk < 0.05 ? {r: add(lp, rot([-0.12, 0.95, 0.32], ry)), l: add(lp, rot([0.16, 0.85, 0.3], ry)), k: 1, space: 'world'}
      : done ? {r: add(lp, rot([-0.3, 1.0, 0.2], ry)), l: add(lp, rot([0.3, 1.0, 0.2], ry)), k: 1, space: 'world'} : undefined};
  // Mom at the sink (back to us), Dad reading the paper at the table
  const mom: RobloxP = {who: MOM, p: K(0.45, 0, -2.45), ry: PI, t: t + 3, blink: true, expr: 'smile', hands: {l: [0.2, 0.95, 0.35], r: [-0.2, 0.95 + Math.abs(Math.sin(t * 6)) * 0.05, 0.35], k: 1, space: 'local'}};
  const dad: RobloxP = {who: DAD, p: seatK(1, DAD), ry: 0, t: t + 2, sit: 1, sitFix: true, blink: true, expr: 'neutral', hands: {l: [0.3, 1.18, 0.4], r: [-0.3, 1.18, 0.4], k: 1, space: 'local'}};
  const bowl = add(lp, rot([0.05, 0.86, 0.33], ry));
  return <>
    <Kitchen /><Roblox c={leo} /><Roblox c={mom} /><Roblox c={dad} />
    <Newspaper p={add(robloxPoint(dad, 'head'), [0, -0.12, 0.4])} s={1} />
    {walk < 0.05 && <SoupBowl p={bowl} s={0.9} />}
    {TEARS.map((x, i) => <CalPage key={i} wall={add(wall, [0.004 * (TEARS.length - i), 0, 0])} ry={PI / 2} u={t - x} seed={i * 1.7 + 1} floor={0.004 + i * 0.002} />)}
  </>;
};

// ================================================================ e_paper: Dad lowers the paper - TUESDAY - next to a stack of the same paper
export const PaperK: React.FC<{t: number; cam: THREE.Vector3}> = ({t}) => {
  const down = sm((t - 48.62) / 0.3), dad: RobloxP = {who: DAD, p: seatK(1, DAD), ry: 0, t: t + 2, sit: 1, sitFix: true, blink: true, expr: 'neutral', nod: 0.04, look: down * 0.12,
    hands: {l: [0.33, 1.18 - 0.32 * down, 0.4], r: [-0.33, 1.18 - 0.32 * down, 0.4], k: 1, space: 'local'}};
  const head = robloxPoint({...dad, hands: undefined}, 'head');
  return <>
    <Kitchen /><Roblox c={dad} />
    <Newspaper p={[head[0], head[1] - 0.1 - 0.34 * down, head[2] + 0.42]} tilt={-0.25 * down} />
    <NewsStack p={K(2.6, 0.79, 0.95)} n={18} ry={0.3} /><NewsStack p={K(1.45, 0.79, 0.92)} n={9} ry={-0.2} />
    <SoupBowl p={K(2.05, 0.79, 0.98)} s={1.0} />
  </>;
};

// ================================================================ e_weather / e_dog: the plaza in the morning: the sign says TUESDAY 24°C SUNNY; the same dog pees on the same tree
const DOG_STOP = 3.72, DOG_Z = 16.92, SIGN: V3 = [-0.2, 0.08, 17.4];
const dogX = (t: number) => lerp(0.6, DOG_STOP, 1 - (1 - Math.min(1, Math.max(0, (t - 49.1) / 1.5))) ** 1.6);
const PEE0 = 50.78, PEE1 = 51.62;
let _pee: Drop[] | null = null;
const peeDrops = () => _pee ??= (() => { const rear = add([DOG_STOP, 0.08, DOG_Z], rot([0.06, 0.25, -0.16], PI / 2)), N = 64;
  return Array.from({length: N}, (_, i) => { const u = i / N, land: V3 = [3.7 + Math.sin(i * 2.1) * 0.03, 0.4 + Math.sin(i * 1.3) * 0.06, 16.56 + Math.cos(i * 1.7) * 0.02];
    return {te: PEE0 + u * (PEE1 - PEE0), p0: rear, L: land, T: 0.11, s: 0.012 + (i % 3) * 0.003, seed: i}; }); })();
export const WeatherDog: React.FC<{t: number; cam: THREE.Vector3}> = ({t}) => {
  const x = dogX(t), walking = t < 50.6, lift = sm((t - 50.6) / 0.15) * (1 - sm((t - 51.7) / 0.15)), D = peeDrops();
  return <>
    <WeatherSign p={SIGN} ry={0} lines={['TUESDAY', '24°C SUNNY']} />
    <RDog p={[x, 0.08, DOG_Z]} ry={PI / 2} s={1} walk={walking ? (x - 0.6) / 0.3 : 0} wag={t} collar="#e84a4a" glow={0} fur="#d8a060" look={t > 51.72 ? 1.1 * sm((t - 51.72) / 0.2) : 0} lift={lift} />
    <Liquid drops={D} lt={t} col="#f2d43a" />
    {/* forty years of the same tree: an old stain, today's grows */}
    <WetStain p={[3.69, 0.42, 16.58]} rot={[0, -0.5, 0]} k={0.55 + 0.45 * sm((t - PEE0 - 0.1) / 0.6)} w={0.42} h={0.4} seed={21} runs pal="pee" />
    <WetStain p={[3.62, 0.084, 16.74]} rot={[-PI / 2, 0, 0.4]} k={0.5 + 0.5 * sm((t - PEE0 - 0.2) / 0.7)} w={0.5} h={0.34} seed={23} pal="pee" />
  </>;
};

// ================================================================ e_never: midnight. The clock reaches 12, the day board starts to flip to WEDNESDAY -
// blue undo bursts pop all over town and it all goes back to Tuesday. Twice.
const NIGHT = {up1: 52.75, u1: E_UNDO[0], up2: 54.1, u2: E_UNDO[1]};
export const nightHours = (t: number) => { const back = (tu: number) => sm((t - tu) / 0.35);
  if (t < NIGHT.u1) return 23.9 + 0.1 * sm((t - 52.0) / (NIGHT.up1 - 52.0));
  if (t < NIGHT.up2 - 0.3) return 24.0 - 0.12 * back(NIGHT.u1);
  if (t < NIGHT.u2) return 23.88 + 0.12 * sm((t - NIGHT.up2 + 0.3) / 0.45);
  return 24.0 - 0.12 * back(NIGHT.u2); };
export const nightFlip = (t: number) => t < NIGHT.up2 - 0.2 ? 0.82 * sm((t - NIGHT.up1) / 0.38) * (1 - sm((t - NIGHT.u1) / 0.32)) : 0.9 * sm((t - NIGHT.up2) / 0.3) * (1 - sm((t - NIGHT.u2) / 0.32));
/** where the bursts pop: the hall windows, the houses on the hill, people in the plaza */
const BURSTS: {p: V3; s: number; d: number}[] = (() => { const o: {p: V3; s: number; d: number}[] = []; let k = 0; const r = () => Q.rnd(k++ * 3.1 + 7);
  for (let i = 0; i < 9; i++) o.push({p: [-9 + r() * 18, 2 + r() * 7, -13.6], s: 0.6 + r() * 0.5, d: r() * 0.45});   // the town hall windows
  for (let i = 0; i < 14; i++) o.push({p: [-22 + r() * 44, 10 + r() * 5, -30 - r() * 25], s: 1.4 + r() * 1.0, d: r() * 0.45});   // over the roofs behind
  for (const [x, z] of [[-6.5, 6], [6.5, 3], [-6, -3], [6, -4], [-2, -5], [3, -6.5], [-4.5, -9], [1, -9.5], [-7.5, 10]] as [number, number][]) o.push({p: [x, 1.4, z], s: 0.7, d: r() * 0.3});
  return o; })();
const NIGHT_PEOPLE: [number, number][] = [[-6.5, 6], [6.5, 3], [-6, -3], [6, -4], [-2, -5], [3, -6.5], [-4.5, -9], [1, -9.5], [-7.5, 10]];
export const NightTown: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => <>
  {NIGHT_PEOPLE.map(([x, z], i) => { const who = FOLK[(i * 3 + 1) % FOLK.length], c: RobloxP = {who, p: [x, 0.08, z], ry: Math.atan2(-x, -23 - z), t: t + i, blink: true, expr: 'neutral', nod: -0.35,
      hands: {r: [-0.2, 1.05, 0.3], k: 1, space: 'local'}}; const h = held(c, cam);
    const press = Math.max(...E_UNDO.map((tu) => sm((t - tu + 0.05) / 0.05) * (1 - sm((t - tu - 0.15) / 0.1))));
    return <group key={i}><Roblox c={c} /><Remote {...h} press={press} glow={0.5 + 0.5 * press} s={1.2} /></group>; })}
  {BURSTS.map((b, i) => <React.Fragment key={i}>{E_UNDO.map((tu, j) => <Burst key={j} p={b.p} u={(t - tu - b.d) / 0.75} s={b.s} cam={cam} />)}</React.Fragment>)}
</>;

// ================================================================ e_except: everyone else walks backwards (rewinding); Leo walks forward, glowing orange
const EX = {t0: 55.17, t1: 57.8, z0: -1.4, z1: 2.4, x: -9.6};
export const exceptZ = (t: number) => lerp(EX.z0, EX.z1, (t - EX.t0) / (EX.t1 - EX.t0));
export const exceptT = (t: number) => EX.t0 - (t - EX.t0) * 1.5;   // the town's clock runs backwards
/** extra walkers behind Leo, all walking backwards (they face one way and slide the other, their remotes glowing blue) */
const REW: {x0: number; z: number; f: number; v: number; i: number}[] = [[-6.5, -4.2, 1, 1.1], [-12.5, -5.6, -1, 1.0], [-8.2, -7.4, 1, 1.25], [-11.0, -9.6, -1, 0.95], [-7.0, -11.5, 1, 1.15], [-13.2, -3.6, 1, 0.9], [-5.6, -8.6, -1, 1.05]]
  .map(([x0, z, f, v], i) => ({x0, z, f, v, i}));
export const Except: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const z = exceptZ(t), lp: V3 = [EX.x, 0.08, z], tr = exceptT(t), press = E_FWD[0];
  const leo: RobloxP = {who: LEO, p: lp, ry: 0, t, blink: true, walk: (z - EX.z0) / 0.45, stepLen: 0.45, stride: 1, expr: 'grin', look: Math.sin(t * 1.2) * 0.15,
    hands: {r: [-0.16, 0.86, 0.3], k: 1, space: 'local'}};
  return <>
    {Q.PLAZA_W.map((w) => { const a = Q.pwAt(w, tr); if (Math.abs(a.p[0] - EX.x) < 1.6 && a.p[2] > EX.z0 - 4 && a.p[2] < EX.z1 + 4) return null;
      const c: RobloxP = {who: FOLK[w.i % FOLK.length], p: a.p, ry: a.ry, t: tr + w.i, walk: a.walk, stepLen: 0.56, stride: a.stride, blink: true, expr: w.i % 3 ? 'smile' : 'neutral',
        hands: {r: [-0.18, 0.9, 0.3], k: 1, space: 'local'}};
      const h = robloxPoint(c, 'handR');
      return <group key={w.i}><Roblox c={c} /><Remote p={[h[0], h[1] + 0.06, h[2]]} rot={[-0.3, a.ry, 0]} glow={1} s={1.1} /></group>; })}
    {REW.map((w) => { const d = (t - EX.t0) * w.v, x = w.x0 - w.f * d, ry = w.f * PI / 2, c: RobloxP = {who: FOLK[(w.i * 5 + 3) % FOLK.length], p: [x, 0.08, w.z], ry, t: t + w.i, walk: -d / 0.56, stepLen: 0.56, stride: 1,
        blink: true, expr: w.i % 2 ? 'smile' : 'neutral', hands: {r: [-0.18, 0.95, 0.3], k: 1, space: 'local'}}; const h = robloxPoint(c, 'handR');
      return <group key={'rw' + w.i}><Roblox c={c} /><Remote p={[h[0], h[1] + 0.06, h[2]]} rot={[-0.3, Math.atan2(cam.x - h[0], cam.z - h[2]), 0]} glow={1} s={1.15} /></group>; })}
    <Roblox c={leo} />
    <Halo p={[EX.x, 0.85, z - 0.25]} col="#ff8a1e" s={2.6} o={0.4} />
    <pointLight position={[EX.x, 1.4, z + 0.6]} intensity={3.5} distance={4} decay={1.5} color="#ff9a3a" />
    <HeldRemote c={leo} t={t} cam={cam} tu={press} kind="fwd" s={1.3} fx={1.2} />
  </>;
};

// ================================================================ f_gray / f_thirty: the classroom. A gray curl springs out of Leo's hair (4th grade); at 30 he is
// squeezed into the same little desk and the teacher is younger than him
const SC = (x: number, y: number, z: number) => tAt('school', x, y, z);
const desk = (d: number, who: string): V3 => { const [x, z] = SCHOOL.desks[d]; return SC(x, 0.485 - sitHeight(who), z + 0.48); };
const KIDS_F = [0, 2, 3, 4, 5, 6, 8].map((d, i) => ({d, who: FOLK[[7, 8, 6, 11, 19, 20, 18][i] % FOLK.length]}));
export const GrayClass: React.FC<{t: number; cam: THREE.Vector3}> = ({t}) => {
  const pop = t < 58.2 ? 0 : 1 + Math.sin((t - 58.2) * 18) * Math.exp(-(t - 58.2) * 6) * 0.45, see = sm((t - 58.55) / 0.2), point = sm((t - 58.75) / 0.2);
  const leo: RobloxP = {who: LEO, p: desk(1, LEO), ry: PI, t, sit: 1, sitFix: true, blink: true, expr: see > 0.5 ? 'wow' : 'smile', nod: -0.28 * see, look: 0,
    hands: {l: see > 0.5 ? [0.12, 1.35, 0.06] : [0.14, 0.68, 0.3], r: [-0.14, 0.68, 0.3], k: 1, space: 'local'}};
  const head = robloxPoint(leo, 'head');
  // two kids by his desk (break time): they see it and point, laughing
  const kid = (i: number, x: number, z: number): RobloxP => { const p = SC(x, 0, z), ry = Math.atan2(head[0] - p[0], head[2] - p[2]);
    return {who: FOLK[[7, 19][i]], p, ry, t: t + i * 3, blink: true, expr: point > 0.3 ? 'laugh' : 'smile', talk: point > 0.3 ? 0.5 + 0.3 * Math.abs(Math.sin(t * 12 + i)) : chat(t, i), nod: -0.1,
      hands: point > 0 ? {r: [-0.12, 1.0 + 0.25 * point, 0.2 + 0.25 * point], l: [0.18, 0.62, 0.15], k: 1, space: 'local'} : undefined}; };
  return <>
    <School board={['GRADE 4', 'SPELLING TEST', '1. TUESDAY']} clock={10.3} />
    <Roblox c={leo} /><GrayTuft p={add(head, rot([0.04, 0.17, 0.02], PI))} k={pop} s={1.4} />
    <Roblox c={kid(0, -0.56, 0.55)} /><Roblox c={kid(1, 0.58, 0.5)} />
    {KIDS_F.slice(2).map(({d, who}, i) => <Roblox key={i} c={{who, p: desk(d, who), ry: PI + (point > 0 ? 0.0 : 0), t: t + i, sit: 1, sitFix: true, blink: true, expr: point > 0.3 ? 'laugh' : 'smile', nod: 0.05,
      look: point > 0.3 ? (SCHOOL.desks[d][0] > 0 ? -0.5 : 0.5) : 0, hands: {l: [0.12, 0.66, 0.3], r: [-0.12, 0.66, 0.3], k: 1, space: 'local'}}} />)}
  </>;
};
export const ThirtyClass: React.FC<{t: number; cam: THREE.Vector3}> = ({t}) => {
  const hand = sm((t - 60.3) / 0.25), teachTurn = sm((t - 60.55) / 0.3);
  const leo: RobloxP = {who: LEO30, p: add(desk(1, LEO30), [0, 0, 0.12]), ry: PI, t, sit: 1, sitFix: true, blink: true, expr: hand > 0.5 ? 'grin' : 'neutral', nod: 0.05,
    hands: {r: hand > 0 ? [-0.2, 0.75 + 0.95 * hand, 0.12] : [-0.16, 0.72, 0.36], l: [0.16, 0.72, 0.36], k: 1, space: 'local'}};
  const tp = SC(-0.66, 0, -0.12), teacher: RobloxP = {who: TEACH_Y, p: tp, ry: 1.95, look: -0.45 * teachTurn, t: t + 4, blink: true, expr: teachTurn > 0.5 ? 'smile' : 'neutral', talk: teachTurn > 0.5 ? chat(t * 1.3, 4) : 0,
    hands: {r: [-0.2, 1.0, 0.3], l: [0.2, 1.0, 0.3], k: 1, space: 'local'}};
  return <>
    <School board={['GRADE 4', 'MS. JUNE', '2 + 2 = 4']} clock={10.3} />
    <Roblox c={leo} /><Roblox c={teacher} />
    {KIDS_F.map(({d, who}, i) => <Roblox key={i} c={{who, p: desk(d, who), ry: PI, t: t + i, sit: 1, sitFix: true, blink: true, expr: hand > 0.5 ? 'wow' : 'smile', nod: 0.05,
      look: hand > 0.5 ? (SCHOOL.desks[d][0] > 0 ? -0.6 : SCHOOL.desks[d][0] < 0 ? 0.6 : 0) : 0, hands: {l: [0.12, 0.66, 0.3], r: [-0.12, 0.66, 0.3], k: 1, space: 'local'}}} />)}
  </>;
};

// ================================================================ f_eighty / f_lunch: Leo at 80 (cane, a kid's backpack) next to Mom, who has not aged a day.
// She pinches his cheeks, packs his lunch, kisses his bald head
const L80: V3 = K(-1.0, 0, 0.35), M0: V3 = K(-0.42, 0, 0.3), M1: V3 = K(-0.56, 0, 0.44);
export const Eighty: React.FC<{t: number; cam: THREE.Vector3}> = ({t}) => {
  const pinch = sm((t - 61.75) / 0.2) * (1 - sm((t - 62.55) / 0.2)), give = sm((t - 63.75) / 0.35), took = t > 64.15, step = sm((t - 64.05) / 0.3), kiss = sm((t - 64.35) / 0.2) * (1 - sm((t - 64.95) / 0.25));
  const lry = 0.2 + 0.25 * give, leo: RobloxP = {who: LEO80, p: L80, ry: lry, t, blink: true, expr: pinch > 0.3 ? 'sad' : kiss > 0.3 ? 'sleep' : t > 63.5 ? 'smile' : 'neutral', lean: 0.08, nod: 0.08 + 0.25 * kiss, tilt: 0.3 * kiss,
    hands: {r: [-0.26, 0.78, 0.18], l: took ? [0.12, 0.8, 0.3] : give > 0.5 ? [0.2, 0.78, 0.3] : [0.2, 0.55, 0.05], k: 1, space: 'local'}};
  const lh = robloxPoint({...leo, hands: undefined}, 'head'), mp = lerp3(M0, M1, step), mry = -0.6 - 0.75 * step;
  const cheek: V3 = add(lh, rot([0.2, -0.08, 0.1 + Math.sin(t * 24) * 0.012 * pinch], lry));
  const mom: RobloxP = {who: MOM, p: [mp[0], 0.05 * kiss, mp[2]], ry: mry, t: t + 7, blink: kiss < 0.3, expr: 'smile', lean: 0.08 * pinch + 0.25 * kiss, nod: 0.15 * kiss, tilt: -0.15 * pinch,
    mouthShape: kiss > 0.4 ? 'o' : undefined, look: -0.25 * (1 - kiss),
    hands: {r: pinch > 0.02 ? lerp3(add(mp, rot([-0.2, 0.7, 0.1], mry)), cheek, pinch) : give > 0 && !took ? add(mp, rot([-0.14, 0.72 + 0.2 * give, 0.12 + 0.3 * give], mry)) : add(mp, rot([-0.2, 0.62, 0.08], mry)),
      l: add(mp, rot([0.22, 0.62, 0.06], mry)), k: 1, space: 'world'}};
  const rh = robloxPoint(leo, 'handR'), box = took ? robloxPoint(leo, 'handL') : t > 62.9 ? robloxPoint(mom, 'handR') : null;
  return <>
    <Kitchen /><Roblox c={leo} /><Roblox c={mom} />
    <Cane p={add(rh, [0, 0.04, 0])} rot={[0, lry + PI / 2, 0.05]} />
    <KidPack p={robloxPoint(leo, 'chest')} ry={lry} s={0.95} />
    {box && <LunchBox p={add(box, [0, 0.03, 0])} ry={lry} />}
  </>;
};

// ================================================================ g_ask .. g_battery: dinner. "Mom... why does nobody ever go to Wednesday?" The kitchen goes quiet,
// Dad shuts the curtains, Grandma takes her teeth out, Mom: "Because on Wednesday... the batteries die."
export const darkK = (t: number) => 0.42 * sm((t - 70.45) / 0.7);
const DAD0: V3 = K(2.72, 0, 0.12), DAD1: V3 = K(3.48, 0, -0.05);
const ASK = {q0: 65.96, q1: 68.23, freeze: 68.42, fork: 68.95, cur0: 69.4, teeth: 71.42, bat0: 72.39, bat1: 74.35, die: 74.1};
export const Dinner: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const frz = t > ASK.freeze, ask = t > 65.85, turnL = sm((t - 65.85) / 0.3), turnM = sm((t - 66.5) / 0.4);
  const eat = (seed: number) => frz ? 0 : Math.max(0, Math.sin(t * 2.4 + seed)) * 0.18;
  // Leo (80) asks, turning to Mom
  const LL = lipIn(t, ASK.q0, ASK.q1);
  const leo: RobloxP = {who: LEO80, p: seatK(0, LEO80), ry: 0.45 * turnL, t, sit: 1, sitFix: true, blink: true, ...LL, expr: frz ? 'worried' : ask ? 'neutral' : 'smile', nod: 0.05,
    hands: {l: [0.16, 0.84, 0.36], r: [-0.18, 0.84 + eat(0), 0.38], k: 1, space: 'local'}};
  const ML = lipIn(t, ASK.bat0, ASK.bat1), up = sm((t - 72.95) / 0.35), die = t > ASK.die ? sm((t - ASK.die) / 0.25) : 0;
  const mom: RobloxP = {who: MOM, p: seatK(1, MOM), ry: -0.45 * turnM, t: t + 3, sit: 1, sitFix: true, blink: !frz || t > 71.8, ...ML,
    expr: t > ASK.bat0 - 0.2 ? (die > 0.5 ? 'scared' : 'worried') : frz ? 'neutral' : 'smile', nod: t > ASK.bat0 ? 0.1 : 0,
    hands: {l: up > 0 ? [0.2, 0.84 + 0.08 * up, 0.36 + 0.08 * up] : [0.16, 0.84, 0.36], r: [-0.18, 0.84 + eat(2), 0.38], k: 1, space: 'local'}};
  // Grandma: the fork slips at the quiet; later her teeth come out
  const out = sm((t - ASK.teeth) / 0.3), hold = t > ASK.teeth + 0.3;
  const gma: RobloxP = {who: GRANDMA, p: seatK(2, GRANDMA), ry: PI, t: t + 5, sit: 1, sitFix: true, blink: !frz, expr: frz ? (hold ? 'neutral' : 'worried') : 'smile', talk: frz ? 0 : chat(t, 2) * 0.6,
    mouthShape: hold ? 'm' : undefined, nod: hold ? 0.05 : 0.02, look: frz ? -0.35 : 0,
    hands: t > ASK.teeth - 0.3 ? {r: hold ? [-0.25, 1.22, 0.3] : [-0.1, 1.12 + 0.1 * out, 0.3], l: [0.16, 0.84, 0.36], k: 1, space: 'local'}
      : {r: t < ASK.fork ? [-0.18, 0.95 + eat(4) * 0.8, 0.36] : [-0.18, 0.95, 0.36], l: [0.16, 0.84, 0.36], k: 1, space: 'local'}};
  const sofi: RobloxP = {who: SOFI, p: seatK(3, SOFI), ry: PI, t: t + 8, sit: 1, sitFix: true, blink: !frz, expr: frz ? 'wow' : 'smile', talk: frz ? 0 : chat(t, 5) * 0.6, look: frz ? 0.4 : 0,
    hands: {l: [0.16, 0.84 + eat(5), 0.36], r: [-0.16, 0.84, 0.36], k: 1, space: 'local'}};
  // Dad: pours lemonade, freezes mid-pour, then walks to the east window and shuts the curtains
  const walk = sm((t - 69.6) / 0.7), dp = lerp3(DAD0, DAD1, walk), pull = sm((t - 70.42) / 0.5), dry = walk < 0.02 ? -PI / 2 + 0.6 : walk < 0.98 ? Math.atan2(DAD1[0] - DAD0[0], DAD1[2] - DAD0[2]) : PI / 2;
  const win = (s: number): V3 => K(3.92, 1.95, -0.4 + s * (0.72 - 0.66 * pull));
  const dad: RobloxP = {who: DAD, p: dp, ry: dry, t: t + 2, blink: !frz || walk > 0, expr: frz ? (walk > 0 ? 'angry' : 'worried') : 'smile', walk: walk * 0.78 / 0.56, stepLen: 0.56, stride: walk > 0.02 && walk < 0.98 ? 1 : 0, look: frz && walk === 0 ? -0.3 : 0,
    hands: walk >= 0.98 ? {r: win(1), l: win(-1), k: 1, space: 'world'} : walk > 0 ? undefined : {r: [-0.12, 1.02, 0.42], l: [0.2, 0.7, 0.1], k: 1, space: 'local'}};
  const curt = pull, mid = sm((pull - 0.55) / 0.45), cm = '#f2c230';
  const fk = t < ASK.fork ? null : (() => { const u = t - ASK.fork, h0 = robloxPoint({...gma, t: ASK.fork}, 'handR'), land = K(1.22, 0.8, 1.62), k = Math.min(1, u / 0.22);
    return {p: [lerp(h0[0], land[0], k), lerp(h0[1], land[1], k) + (u > 0.22 ? Math.abs(Math.sin((u - 0.22) * 16)) * 0.03 * Math.exp(-(u - 0.22) * 8) : 0), lerp(h0[2], land[2], k)] as V3, r: k * 2.6}; })();
  const gh = robloxPoint(gma, 'handR'), mh = held(mom, cam, 'handL');
  return <>
    <Kitchen curtains={curt} lamp={1 - 0.35 * sm((t - 70.45) / 0.7)} /><Roblox c={leo} /><Roblox c={mom} /><Roblox c={gma} /><Roblox c={sofi} /><Roblox c={dad} />
    {[0, 1, 2, 3].map((i) => <SoupBowl key={i} p={K(KIT.seats[i][0], 0.79, KIT.table[2] + (i < 2 ? -0.32 : 0.32))} s={1.1} />)}
    {walk === 0 && <Jug p={robloxPoint(dad, 'handR')} ry={dry} tip={frz ? 0.5 : 0.5 + 0.2 * Math.sin(t * 2)} />}
    {walk > 0 && <Jug p={K(2.38, 0.79, 0.95)} />}
    {/* the curtains meet in the middle (the shell's panels stop short): two extra pleated panels slide in */}
    {mid > 0 && <><mesh position={K(3.89, 1.7, -0.4)} rotation-y={-PI / 2} scale={[mid, 1, 1]}><planeGeometry args={[0.5, 1.85]} /><meshStandardMaterial color={cm} roughness={0.95} side={THREE.DoubleSide} /></mesh>
      <mesh position={K(0.4, 1.7, -3.09)} scale={[mid, 1, 1]}><planeGeometry args={[0.5, 1.85]} /><meshStandardMaterial color={cm} roughness={0.95} side={THREE.DoubleSide} /></mesh></>}
    {fk ? <Fork p={fk.p} rot={[fk.r, 0.4, 0]} /> : <Fork p={add(gh, [0, 0.02, 0])} rot={[1.2, 0, 0]} />}
    {t > ASK.teeth && <Dentures p={hold ? add(gh, [0, 0.08, 0.02]) : add(robloxPoint(gma, 'head'), rot([0, -0.14, 0.24 * (1 - out) + 0.3 * out], PI))} rot={[0.3, PI, 0]} s={1.3} open={hold ? 0.2 + 0.25 * Math.abs(Math.sin(t * 14)) : 0.2} />}
    {up > 0 && <Remote {...mh} glow={die > 0 ? Math.max(0, 1 - die) * (0.6 + 0.4 * Math.sin(t * 60)) : 1} dead={die} s={0.9} />}
    {up > 0 && <pointLight position={add(mh.p, [0, 0.15, 0.25])} intensity={2.2 * up * (1 - die)} distance={1.6} decay={1.5} color="#36b8ff" />}
  </>;
};

// ================================================================ g_out / g_waiting: night. Above the town hangs a huge blue bubble: every mistake ever undone
export const BUBBLE: {c: V3; r: number} = {c: [0, 86, -45], r: 34};
export const bubbleStrain = (t: number) => 0.15 + 0.85 * sm((t - 77.9) / 1.2);
const WATCHERS: [number, number][] = [[-3.5, 8], [-1.2, 10.5], [1.6, 9], [4, 11], [-5.5, 12.5], [2.8, 13.5], [0.2, 7]];
export const BubbleScene: React.FC<{t: number; cam: THREE.Vector3}> = ({t}) => <>
  {WATCHERS.map(([x, z], i) => <Roblox key={i} c={{who: FOLK[(i * 4 + 2) % FOLK.length], p: [x, 0.08, z], ry: PI + Math.sin(i) * 0.3, t: t + i, blink: true, expr: 'worried', nod: -0.45}} />)}
  <MistakeBubble c={BUBBLE.c} r={BUBBLE.r} t={t} strain={bubbleStrain(t)} />
</>;
