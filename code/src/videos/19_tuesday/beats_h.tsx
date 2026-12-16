// 19 TUESDAY blocks H-I (79.47 - 119.18 s): old Leo climbs the stage at night and presses forward on the whole town - Wednesday.
// Every undo button dies (beep... beep... dead), the bubble bursts and every mistake comes back at once: ten thousand burnt pancakes,
// every vase since 1985 (and their shards), forty years of dog pee in one second, the mayor's worst haircut (twice), Grandma's teeth
// (every time they fell), the president still wiping his face. The whole town says sorry, turns, and looks at Leo. He smiles: "Don't worry.
// I'll skip this part." Click - white - and we are back at the start of the film (it loops).
import React from 'react';
import * as THREE from 'three';
import {Roblox, robloxPoint, type RobloxP, type RExpr} from '../../engine/chars/roblox';
import {Remote, WetStain, Dentures, sm, smokeM, UNDO_COL} from '../../engine/kits/tuesday/props';
import {Halo, MistakeBubble, WeatherSign} from '../../engine/kits/tuesday/props3';
import {Shock, PancakeRain, Pancake, makeFalls, VaseField, Torrent, Flood, BigHair, Hankie, PANCAKE_H, type Vase} from '../../engine/kits/tuesday/props4';
import {RDog} from '../../engine/kits/lightsout/props';
import {R as RNG} from '../../engine/kits/tuesday/town';
import {LEO80, MOM, DAD, GRANDMA, SOFI, MAYOR, PRESIDENT, WAITER, CUSTOMER, FOLK} from './cast';
import * as Q from './places';
import {HeldRemote, held, lipIn} from './common';

type V3 = [number, number, number];
const PI = Math.PI;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const rot = (v: V3, ry: number): V3 => [v[0] * Math.cos(ry) + v[2] * Math.sin(ry), v[1], -v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const alerp = (a: number, b: number, k: number) => a + wrap(b - a) * k;
const pulse = (t: number, a: number, up: number, hold: number, down: number) => sm((t - a) / up) * (1 - sm((t - a - up - hold) / down));

/** the beats of this block (real seconds, on the words) */
export const H = {fwd: 83.76, flip0: 84.72, beep1: 87.25, beep2: 87.81, dead: 88.33, burst: 89.77, rain0: 91.15, rain1: 93.6, vpop: 93.95, vbreak: 95.49,
  peed: 97.17, forty: 98.46, sec: 99.96, hair1: 101.39, hair2: 102.43, flew: 103.9, bow: 110.95, sorry: 111.68, turn: 112.9, smile: 114.35, held: 115.05,
  lip0: 116.08, lip1: 117.5, click: 117.88, swap: 118.1};
export const H_FWD = [H.fwd, H.click];
export const BUB = {c: [0, 86, -45] as V3, r: 34};

// ---------------------------------------------------------------- old Leo on the stage
export const LEO_ST: V3 = [0, 0.8, -12.4];
export const leoH = (t: number): RobloxP => {
  const up = 1 - sm((t - 80.2) / 0.45), point = sm((t - 81.62) / 0.5) * (1 - sm((t - 84.9) / 0.5)), raise = sm((t - H.held) / 0.4), lp = lipIn(t, H.lip0, H.lip1);
  const rest: V3 = [-0.13, 1.02, 0.3], aim: V3 = [-0.21, 1.3, 0.6], show: V3 = [0.28, 1.32, 0.36], restL: V3 = [0.13, 1.02, 0.3], press = sm((t - H.click + 0.12) / 0.1) * 0.03;
  // up to the jump he holds it in his right hand (and points it); at the end in his left, held up toward us
  const late = t > 100, r = mix(rest, aim, point), l = add(mix(restL, show, raise), [0, 0, -press]);
  const expr: RExpr = t < 80.55 ? 'neutral' : t < 86 ? 'grin' : t < 113.25 ? 'neutral' : t < H.smile ? 'worried' : lp.talk > 0 || t > 116 ? 'smile' : 'grin';
  return {who: LEO80, p: LEO_ST, ry: 0, t, blink: true, expr, nod: t < 81.4 ? -0.45 * up + 0.2 * (1 - up) : t < 86 ? 0.04 : -0.04, look: t < 81.4 ? 0.12 * up : 0,
    talk: lp.talk, mouthShape: lp.mouthShape, hands: late ? {l, k: 1, space: 'local'} : {r, k: 1, space: 'local'}};
};
export const OldLeo: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const L = leoH(t), tu = t < 100 ? H.fwd : H.click;
  return <><Roblox c={L} /><HeldRemote c={L} t={t} cam={cam} tu={tu} kind="fwd" side={t < 100 ? 'handR' : 'handL'} s={1.3} fx={t < 100 ? 1.6 : 1.2} />
    {t < 100 && <Shock p={[LEO_ST[0], 0.08, LEO_ST[2]]} u={(t - H.fwd) / 1.15} far={130} h={8} />}
    {t < 84.67 && <pointLight position={[0.5, 7, -8.5]} color={UNDO_COL} intensity={22} distance={22} decay={1.4} />}</>; };

// ---------------------------------------------------------------- the town in front of the stage: forty people in pairs
type CM = {who: string; x: number; z: number; side: 0 | 1; i: number; ry0: number};
const ROWS = [-9.8, -7.7, -5.6, -3.5], COLS = [-7.2, -3.6, 0, 3.6, 7.2];
const SPECIAL: Record<string, string> = {'3:0:0': WAITER, '3:0:1': CUSTOMER, '3:1:0': MAYOR, '3:1:1': PRESIDENT, '3:2:0': MOM, '3:2:1': DAD, '3:3:0': SOFI, '3:3:1': GRANDMA};
export const CROWD: CM[] = (() => { const o: CM[] = []; let i = 0;
  ROWS.forEach((z, ri) => COLS.forEach((xc, ci) => ([0, 1] as const).forEach((side) => { const sp = SPECIAL[`${ri}:${ci}:${side}`], off = ri === 0 || ri === 2 ? 1.8 : 0;
    const x = xc + off + (side ? 0.65 : -0.65) + (sp ? 0 : (Q.rnd(i * 5.3 + 1) - 0.5) * 0.2), zz = z + (sp ? 0 : (Q.rnd(i * 2.9 + 4) - 0.5) * 0.4);
    o.push({who: sp ?? FOLK[(i * 7 + 3) % FOLK.length], x, z: zz, side, i, ry0: sp ? 0 : (Q.rnd(i * 3.7 + 2) - 0.5) * 0.5}); i++; })));
  return o; })();
const find = (who: string) => CROWD.find((m) => m.who === who)!;
export const C_MAYOR = find(MAYOR), C_PRES = find(PRESIDENT), C_GMA = find(GRANDMA), C_DAD = find(DAD);
const HS = new Map<string, {hh: number; hs: number}>();
/** head centre height and head half-width of a look */
const headOf = (who: string) => { let v = HS.get(who); if (!v) { const c: RobloxP = {who, p: [0, 0, 0], ry: 0, t: 0, idle: 0}; v = {hh: robloxPoint(c, 'head', 'local')[1], hs: robloxPoint(c, 'earL', 'local')[0]}; HS.set(who, v); } return v; };
/** where everyone looks: the chaos (south, at the sky), their partner (sorry), then old Leo on the stage */
const crowdRy = (m: CM, t: number) => { const d = Q.rnd(m.i * 1.9 + 7) * 0.3, toPair = sm((t - 109.75 - d) / 0.6), turn = sm((t - (H.turn + d)) / 0.6);
  return alerp(alerp(m.ry0, m.side ? -PI / 2 : PI / 2, toPair), Math.atan2(LEO_ST[0] - m.x, LEO_ST[2] - m.z), turn); };
export const crowdPose = (m: CM, t: number): RobloxP => {
  const {hh} = headOf(m.who), d = Q.rnd(m.i * 1.9 + 7) * 0.3, ry = crowdRy(m, t), turn = sm((t - (H.turn + d)) / 0.6), toPair = sm((t - 109.75 - d) / 0.6) * (1 - turn);
  const bow = sm((t - (H.bow + (m.x + 9) * 0.025 + d * 0.3)) / 0.38) * (1 - sm((t - 112.3 - d * 0.5) / 0.4)), say = pulse(t, H.sorry - 0.05 + d * 0.2, 0.06, 0.25, 0.12);
  const base: RobloxP = {who: m.who, p: [m.x, 0.08, m.z], ry, t: t + m.i * 1.3, blink: true, expr: 'wow', walk: (toPair + turn) * 1.6, stepLen: 0.56, stride: 0.35 * (Math.sin(toPair * PI) + Math.sin(turn * PI))};
  if (t >= 85.4 && t < 88.9) {   // h_beep: remotes up at the sky, pressing and pressing
    const sh = Math.sin(t * 17 + m.i) * 0.015, e: RExpr = t < H.beep1 ? 'worried' : t < H.dead ? 'scared' : 'wow', drop = sm((t - H.dead - 0.15) / 0.4);
    return {...base, expr: e, nod: -0.22, look: Math.sin(m.i * 2.3) * 0.15, hands: {r: [-0.22, hh + 0.2 - drop * 0.35 + sh, 0.3 + drop * 0.05], k: 1, space: 'local'}, mouthShape: e === 'wow' ? 'o' : undefined, talk: e === 'wow' ? 0.4 : 0};
  }
  if (t >= 90.9 && t < 94) {   // h_pancakes: hands over their heads, looking up
    const duck = 0.12 + 0.1 * Math.sin(t * 3 + m.i);
    return {...base, expr: m.i % 3 ? 'scared' : 'wow', nod: -0.28, lean: duck, hands: {l: [0.15, hh + 0.12, 0.05], r: [-0.15, hh + 0.12, 0.05], k: 1, space: 'local'}, mouthShape: m.i % 3 ? undefined : 'o', talk: m.i % 3 ? 0 : 0.5};
  }
  if (t < 108.5) return {...base, expr: m.i % 4 === 1 ? 'scared' : 'wow', look: Math.sin(t * 0.7 + m.i) * 0.3, nod: -0.1};
  // h_sorry / i_look: they bow to each other, say sorry, straighten, turn and stare at old Leo
  return {...base, expr: turn > 0.5 ? (m.i % 5 === 2 ? 'angry' : 'neutral') : 'sad', lean: bow * 0.42, nod: bow * 0.35 + toPair * 0.05 - turn * 0.08, talk: say * 0.55, mouthShape: say > 0.1 ? 'o' : undefined,
    hands: bow > 0.01 ? {l: [0.12, 0.78, 0.12], r: [-0.12, 0.78, 0.12], k: bow, space: 'local'} : undefined};
};
const headTop = (c: RobloxP): V3 => { const h = robloxPoint(c, 'head'), {hs} = headOf(c.who as string); return [h[0], h[1] + hs * 0.98, h[2]]; };

// ---------------------------------------------------------------- the remotes: beep (red LED), beep, dead
const LED_OFF = new THREE.Vector3();
const ledAt = (p: V3, r: [number, number, number], s: number): V3 => { LED_OFF.set(0, 0.1 * s, 0.03 * s).applyEuler(new THREE.Euler(...r)); return [p[0] + LED_OFF.x, p[1] + LED_OFF.y, p[2] + LED_OFF.z]; };
const beepK = (t: number) => Math.max(pulse(t, H.beep1, 0.03, 0.1, 0.14), pulse(t, H.beep2, 0.03, 0.1, 0.14), pulse(t, H.dead, 0.03, 0.06, 0.3) * 1.2);

// ---------------------------------------------------------------- what came back: pancakes, vases, pee, hair, teeth, snot
const FOUNT: V3 = [0, 0, 4], POTS: [number, number][] = [[-9, -8], [9, -8], [-12, 10], [12, 10], [-4, 16], [4, 16]];
const TABLES = Q.CAFE.map((c) => c.p);
const clear = (x: number, z: number, crowd = true) => (crowd && CROWD.some((m) => Math.hypot(m.x - x, m.z - z) < 0.5)) || Math.hypot(x - FOUNT[0], z - FOUNT[2]) < 5.3
  || POTS.some(([a, b]) => Math.hypot(a - x, b - z) < 0.95) || z < -11.1 || (Math.abs(x) < 1.8 && z < -10.0) || TABLES.some((p) => Math.hypot(p[0] - x, p[2] - z) < 1.35)
  || Math.hypot(x + 0.2, z - 17.4) < 0.7 || Math.hypot(x - 9.3, z + 1.3) < 2.4 || (x > 2.9 && x < 4.6 && z > 16.4 && z < 18.2);
let _falls: ReturnType<typeof makeFalls> | null = null;
export const FALLS = () => _falls ??= makeFalls(2400, [-18, 18, -11, 24], H.rain0, H.rain1, 91, (x, z) => clear(x, z));
/** the five whose heads catch a pancake (Dad first: he burnt them all) */
const HEADS: [CM, number][] = [[C_DAD, 91.7], [CROWD[22], 91.95], [CROWD[13], 92.25], [CROWD[36], 92.5], [CROWD[26], 92.8]];
export const HeadCakes: React.FC<{t: number; poses: Map<number, RobloxP>}> = ({t, poses}) => <>{HEADS.map(([m, tl], k) => { if (t < tl - 1.4) return null;
  const c = poses.get(m.i) ?? crowdPose(m, t), top = headTop(c), dt = Math.max(0, tl - t), b = t > tl ? Math.abs(Math.sin((t - tl) * 20)) * 0.04 * Math.exp(-(t - tl) * 10) : 0;
  const tilt = (c.lean ?? 0) + (c.nod ?? 0);
  return <Pancake key={k} p={[top[0], top[1] + PANCAKE_H / 2 + dt * 16 + b, top[2]]} rot={dt > 0 ? [dt * 9, dt * 4 + k, dt * 6] : [tilt * Math.cos(c.ry), k * 1.3, -tilt * Math.sin(c.ry)]} s={1.05} />; })}</>;

// vases: on the cafe tables and all over the west side of the plaza
let _vases: Vase[] | null = null;
export const VASES = () => _vases ??= (() => { const r = RNG(7), o: Vase[] = [];
  const floor = (x: number, z: number) => TABLES.some((p) => Math.hypot(p[0] - x, p[2] - z) < 0.4) ? 0.837 : 0.083;
  TABLES.forEach((p) => { for (let k = 0; k < 4; k++) { const a = k / 4 * PI * 2 + r() * 0.8, d = 0.14 + r() * 0.16; o.push({p: [p[0] + Math.cos(a) * d, 0.837, p[2] + Math.sin(a) * d], s: 0.75 + r() * 0.35, col: Math.floor(r() * 7), d: r() * 0.55, floor}); } });
  let g = 0; while (o.length < 150 && g++ < 4000) { const x = -21 + r() * 19, z = 12.2 + r() * 12; if (TABLES.some((p) => Math.hypot(p[0] - x, p[2] - z) < 1.3) || Math.hypot(x + 7.9, z - 23.2) < 1.6 || POTS.some(([a, b]) => Math.hypot(a - x, b - z) < 1.0)) continue;
    if (o.some((v) => Math.hypot(v.p[0] - x, v.p[2] - z) < 0.45)) continue; o.push({p: [x, 0.083, z], s: 1.0 + r() * 1.1, col: Math.floor(r() * 7), d: r() * 0.6, floor}); }
  return o; })();
/** blue sparkles where each vase comes back */
const VasePops: React.FC<{t: number}> = ({t}) => <>{VASES().map((v, i) => { const a = t - (H.vpop + v.d); if (a < 0 || a > 0.4) return null;
  return <Halo key={i} p={[v.p[0], v.p[1] + 0.2 * v.s, v.p[2]]} col={UNDO_COL} s={0.9 * v.s} o={Math.sin(a / 0.4 * PI) * 0.8} />; })}</>;

// the dog, the tree, forty years in one second
const DOG_Z = 16.92, DOG_X = 3.72, POT: V3 = [4, 0, 16];
const dogAt = (t: number) => { const walk = 1 - (1 - Math.min(1, Math.max(0, (t - 96.45) / 0.75))) ** 1.6, push = 0.35 * sm((t - H.peed - 0.1) / 0.5) + 0.55 * sm((t - H.forty) / 0.6) + 0.45 * sm((t - H.sec) / 0.4);
  return {x: 0.9 + (DOG_X - 0.9) * walk, z: DOG_Z + push, walking: t < 97.15, lift: sm((t - H.peed + 0.1) / 0.15)}; };
const streamW = (t: number) => t < H.peed + 0.05 ? 0 : 0.012 + 0.04 * sm((t - H.forty) / 0.35) + 0.06 * sm((t - 99.7) / 0.28) + 0.05 * sm((t - H.sec) / 0.2);
export const floodR = (t: number) => 0.3 * sm((t - H.peed - 0.15) / 0.8) + 0.9 * sm((t - H.forty) / 1.1) + 1.4 * sm((t - 99.4) / 0.6) + 8.4 * sm((t - H.sec) / 0.55);
const FLOOD_C: V3 = [3.9, 0.097, 16.5];
const Spray: React.FC<{p: V3; t: number; k: number}> = ({p, t, k}) => { if (k <= 0.005) return null;
  return <group position={p}>{Array.from({length: 14}, (_, i) => { const ph = (t * 2.6 + i / 14) % 1, m = smokeM('#f4e08a', 300 + i), a = i * 2.4, sc = (0.05 + ph * 0.5) * k * 8;
    m.opacity = Math.sin(ph * PI) * 0.55 * Math.min(1, k * 12); return <sprite key={i} position={[Math.cos(a) * ph * 0.6 * k * 6, ph * 0.5 * k * 6 - ph * ph * 0.3, 0.05 + Math.sin(a) * ph * 0.3 * k * 6]} scale={[sc, sc, 1]} material={m} />; })}</group>; };
export const DogFlood: React.FC<{t: number}> = ({t}) => { const d = dogAt(t), rear: V3 = add([d.x, 0.08, d.z], [-0.16, 0.25, -0.06]), w = streamW(t);
  const tgt: V3 = [3.72, 0.42 + 0.1 * sm((t - H.forty) / 0.5), 16.62];
  return <>
    <WeatherSign p={[-0.2, 0.08, 17.4]} ry={0} lines={['WEDNESDAY', 'ERROR']} blink={0.5 + 0.5 * Math.sign(Math.sin(t * 9))} />
    <RDog p={[d.x, 0.08, d.z]} ry={PI / 2} s={1} walk={d.walking ? (d.x - 0.9) / 0.3 : 0} wag={t * (t > H.sec ? 3 : 1)} collar="#e84a4a" glow={0} fur="#d8a060" look={t > 100.1 ? 1.1 * sm((t - 100.1) / 0.25) : 0} lift={d.lift} />
    {w > 0 && t < 100.75 && <><Torrent a={rear} b={tgt} arc={0.05 + (d.z - DOG_Z) * 0.1} w={w} t={t} /><Spray p={tgt} t={t} k={w} /></>}
    <WetStain p={[3.69, 0.42, 16.6]} rot={[0, -0.5, 0]} k={1} w={0.5} h={0.45} seed={21} runs pal="pee" />
  </>; };

// the mayor's hair: the worst haircut, then the worst haircut again (stacked)
export const hairK = (t: number) => [sm((t - H.hair1) / 0.22), sm((t - H.hair2) / 0.22)];
// Grandma's teeth: every time they ever fell, all at once
type Tooth = {te: number; v: V3; spin: V3; tl: number; L: V3};
let _teeth: Tooth[] | null = null;
const TEETH = () => _teeth ??= (() => { const r = RNG(19), o: Tooth[] = []; const g = gmaPose(104), h = robloxPoint(g, 'head'), m = add(h, rot([0, -0.1, 0.22], g.ry));
  for (let i = 0; i < 72; i++) { const te = H.flew + i * 0.027, fw = 0.5 + r() * 1.1, lat = (r() - 0.5) * 3.6, up = 2.2 + r() * 2.4, v = rot([lat, up, fw], g.ry);
    const tl = (v[1] + Math.sqrt(v[1] * v[1] + 19.6 * (m[1] - 0.1))) / 9.8; o.push({te, v, spin: [r() * 16 - 8, r() * 16 - 8, r() * 16 - 8], tl, L: [m[0] + v[0] * tl, 0.1, m[2] + v[2] * tl]}); }
  return o; })();
const gmaMouth = (t: number) => { const g = gmaPose(t), h = robloxPoint(g, 'head'); return add(h, rot([0, -0.1, 0.22], g.ry)); };
/** Grandma while her teeth fly: mouth wide open, hands up */
function gmaPose(t: number): RobloxP { const c = crowdPose(C_GMA, t); if (t < 103.55 || t >= 108.5) return c; const fl = t > H.flew - 0.05;
  return {...c, expr: fl ? 'scared' : 'wow', mouthShape: 'o', talk: fl ? 0.85 : 0.6, nod: -0.12, lean: -0.06,
    hands: {l: [0.3, 1.25 + 0.06 * Math.sin(t * 13), 0.25], r: [-0.3, 1.25 + 0.06 * Math.cos(t * 12), 0.25], k: 1, space: 'local'}}; }
export const FlyingTeeth: React.FC<{t: number}> = ({t}) => { const m = gmaMouth(t);
  return <>{TEETH().map((q, i) => { const a = t - q.te; if (a < 0) return null; const bounce = a > q.tl ? Math.abs(Math.sin((a - q.tl) * 9)) * 0.12 * Math.exp(-(a - q.tl) * 6) : 0;
    const tt = Math.min(a, q.tl), p: V3 = a < q.tl ? [m[0] + q.v[0] * tt, m[1] + q.v[1] * tt - 4.9 * tt * tt, m[2] + q.v[2] * tt] : [q.L[0] + q.v[0] * 0.04 * sm((a - q.tl) / 0.3), 0.1 + bounce, q.L[2] + q.v[2] * 0.04 * sm((a - q.tl) / 0.3)];
    const s = a < q.tl ? tt : q.tl, rr: [number, number, number] = a < q.tl ? [q.spin[0] * s, q.spin[1] * s, q.spin[2] * s] : [0, q.spin[1] * q.tl, 0];
    return <Dentures key={i} p={p} rot={rr} s={1.2} open={a < q.tl ? 0.25 + 0.25 * Math.abs(Math.sin(t * 24 + i)) : 0.12} />; })}</>; };

// ---------------------------------------------------------------- the crowd with everything that happened to them
export const Crowd: React.FC<{t: number; cam: THREE.Vector3; remotes?: boolean; near?: number}> = ({t, cam, remotes = false, near = 60}) => {
  const poses = new Map<number, RobloxP>(), hk = hairK(t), gmaOpen = t > 103.55;
  const out = CROWD.map((m) => { if (Math.hypot(m.x - cam.x, m.z - cam.z) > near) return null; let c = crowdPose(m, t);
    if (m === C_MAYOR && t > H.hair1 - 0.1) { const s1 = sm((t - H.hair1 - 0.05) / 0.2), s2 = sm((t - H.hair2 - 0.05) / 0.2), grab = t < 108.5 ? Math.max(pulse(t, H.hair1 + 0.15, 0.2, 0.55, 0.3), pulse(t, H.hair2 + 0.12, 0.2, 0.5, 0.3)) : 0;
      if (t < 108.5) c = {...c, expr: s2 > 0.5 ? (t > H.hair2 + 0.4 ? 'sad' : 'wow') : s1 > 0.5 ? 'scared' : c.expr, look: 0, nod: -0.12 * grab, mouthShape: 'o', talk: 0.4 * grab,
        hands: grab > 0.01 ? {l: [0.47, 1.9, 0.0], r: [-0.47, 1.9, 0.0], k: grab, space: 'local'} : undefined}; }
    if (m === C_PRES) { const w = t * 9.5, wipe = t > 106.0 ? 1 : 0;
      if (wipe) c = {...c, expr: 'angry', blink: true, look: t < 108.5 ? 0 : c.look, hands: {r: [-0.13 + 0.04 * Math.sin(w), 2.33 + 0.05 * Math.cos(w * 1.3), 0.27], l: c.hands?.l, k: 1, kl: c.hands?.l ? 1 : 0, space: 'local'}}; }
    if (m === C_GMA && gmaOpen && t < 108.5) c = gmaPose(t);
    poses.set(m.i, c); return c; });
  const may = poses.get(C_MAYOR.i), pres = poses.get(C_PRES.i);
  return <>{out.map((c, k) => c && <Roblox key={k} c={c} />)}
    {remotes && out.map((c, k) => { if (!c) return null; const R1 = held(c, cam), dead = sm((t - H.dead) / 0.08), bk = beepK(t);
      return <group key={'r' + k}><Remote {...R1} press={0.5 + 0.5 * Math.sin(t * 17 + k)} glow={dead > 0.5 ? 0 : 0.6} s={1.25} dead={dead} />
        {bk > 0.01 && <Halo p={ledAt(R1.p, R1.rot, 1.25)} col="#ff2a1a" s={0.16} o={bk} />}</group>; })}
    <HeadCakes t={t} poses={poses} />
    {may && hk[0] > 0 && <><BigHair p={robloxPoint(may, 'head')} ry={may.ry} k={hk[0]} s={1.05} col="#8a4ab8" seed={5} />
      {hk[1] > 0 && <BigHair p={add(robloxPoint(may, 'head'), [0, 0.5, -0.06])} ry={may.ry + 1} k={hk[1]} s={0.95} col="#d85aa0" seed={9} />}</>}
    {pres && t > 106.0 && (() => { const f = add(robloxPoint(pres, 'head'), rot([0, 0.02, 0.245], pres.ry)), hp = robloxPoint(pres, 'palmR');
      return <><WetStain p={add(f, rot([0, 0, 0.006], pres.ry))} rot={[0, pres.ry, 0]} k={1} w={0.42} h={0.42} seed={22} runs pal="snot" />
        <WetStain p={add(robloxPoint(pres, 'chest'), rot([0.02, -0.05, 0.2], pres.ry))} rot={[0, pres.ry, 0]} k={1} w={0.42} h={0.5} seed={24} runs pal="snot" />
        <Hankie p={add(hp, rot([0, 0.02, 0.05], pres.ry))} rot={[0.1, pres.ry, 0.3 + Math.sin(t * 9.5) * 0.3]} s={1.1} /></>; })()}
  </>; };

// ---------------------------------------------------------------- the bubble: straining, then it bursts
export const bubStrain = (t: number) => 0.8 + 0.2 * sm((t - 85) / 3);
export const Bubble: React.FC<{t: number}> = ({t}) => t > H.burst + 2.6 ? null : <MistakeBubble c={BUB.c} r={BUB.r} t={t} strain={t < H.burst ? bubStrain(t) * (1 + 0.6 * sm((t - H.burst + 0.9) / 0.9)) : 1} burst={t >= H.burst ? t - H.burst : -1} />;

/** everything that came back and stays (on the ground) */
export const Aftermath: React.FC<{t: number}> = ({t}) => <>
  {t > H.rain0 - 2.6 && <PancakeRain t={Math.max(t, 0)} falls={FALLS()} />}
  {t > H.vpop && <><VaseField t={t} vases={VASES()} tPop={H.vpop} tBreak={H.vbreak} />{t < H.vbreak && <VasePops t={t} />}</>}
  {t > H.flew && <FlyingTeeth t={t} />}
  <Flood c={FLOOD_C} R={floodR(t)} />
</>;
