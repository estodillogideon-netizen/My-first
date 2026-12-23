// 23 THE WEATHER MAN block D-F (10.97 - 24.08 s): three forecasts, three disasters.
// d_flurry: studio - Gary wiggles snowflake fingers: "a few flurries". d_rain: Main Street - McFlurries pour out of a sunny sky, people catch them,
// a kid eats one straight from the air. d_broken: BURGER BARN - cups pile up on the sidewalk while the worker holds up ICE CREAM MACHINE BROKEN.
// e_hail: studio - a heroic "hail" (finger to the sky). e_dogs: WAREHOUSE CLUB lot - hot dogs hail down, bounce, pile on an umbrella.
// e_price: the hot-dog cart - HOT DOG + SODA $1.50; a dog lands on a customer's cap, he grins, thumbs up.
// f_show: studio - arms flung wide: "scattered showers". f_team: the stadium - a shower cloud bursts and blasts both teams into the sky,
// three ways. f_mid: the empty field, one referee, the ball drops into his hands. He blows the whistle anyway.
import React from 'react';
import * as THREE from 'three';
import {Studio, sAt, SP, type Screen} from '../../engine/kits/weather/studio';
import {Cloud, Rain, softTex} from '../../engine/kits/weather/fx';
import {shopAt, STADIUM} from '../../engine/kits/weather/town';
import {Fall, McFlurry, HotDog, Board} from '../../engine/kits/weather/props';
import {std, Cy, Bx} from '../../engine/kits/searchhistory/rooms';
import {GARY, FOLK, CREW, PLAYER, AWAY, REF, WORKER} from './cast';
import {SHOT_REAL as R, WORDS} from './timeline';
import {Roblox, World, lipIn, robloxPoint, type RobloxP, type RExpr} from './common';
import {PI, cl, sm, bell, lerp, hash, type V3} from './util';
export const wI = (w: string, n = 1) => { let c = 0; for (const x of WORDS) if (x[0] === w && ++c === n) return x; throw new Error('word ' + w); };
export const wS = (w: string, n = 1) => wI(w, n)[1], wE = (w: string, n = 1) => wI(w, n)[2];

// ---------------------------------------------------------------- Gary's forecasts (studio)
export const GARY_AT: V3 = sAt(SP.garyWall[0], 0, SP.garyWall[2]);
export const GARY_RY = 0.42;
export type Gesture = 'flurry' | 'hail' | 'shower' | 'none';
/** Gary at the weather wall saying a forecast (lip sync on [s0, s1]) with a gesture that peaks inside it */
export const garyF = (t: number, s0: number, s1: number, g: Gesture, expr: RExpr = 'grin'): RobloxP => {
  const base: RobloxP = {who: GARY, p: GARY_AT, ry: GARY_RY, t, blink: true, expr, idle: 0.7, sitFix: true, ...lipIn(t, s0, s1)};
  const k = sm((t - s0 + 0.35) / 0.3) * (1 - sm((t - s1 - 0.5) / 0.4));
  if (g === 'flurry') { const w = Math.sin(t * 16) * 0.025, d = sm((t - s0) / Math.max(0.2, s1 - s0));
    return {...base, look: -0.2 * k, nod: -0.08 * k, hands: {l: [0.44 + w, lerp(1.42, 1.02, d), 0.34], r: [-0.44 - w, lerp(1.46, 1.06, d), 0.34], k, kl: 1, kr: 1}}; }
  if (g === 'hail') return {...base, expr: 'grin', nod: -0.12 * k, tilt: 0.06 * k, lean: -0.05 * k, hands: {r: [-0.22, 2.05, 0.2], l: [0.18, 1.05, 0.12], k, kl: 0.5, kr: 1}};
  if (g === 'shower') return {...base, expr: 'laugh', nod: -0.05 * k, arms: {flex: 0.5, abd: 0.3 + 1.05 * k, elbow: 0.35, k: 0.4 + 0.6 * k}};
  return base;
};
export const Crew: React.FC<{t: number; wow?: boolean}> = ({t, wow}) => <>
  <Roblox c={{who: CREW, p: sAt(SP.cams[0][0] + 0.15, 0, SP.cams[0][2] + 0.75), ry: PI - 0.35, t, idle: 0.6, expr: wow ? 'wow' : 'neutral', hands: {l: [0.25, 1.5, 0.45], r: [-0.2, 1.42, 0.5], k: 1}}} />
  <Roblox c={{who: CREW, p: sAt(SP.cams[2][0] - 0.1, 0, SP.cams[2][2] + 0.75), ry: PI + 0.35, t, idle: 0.6, expr: 'neutral', hands: {l: [0.22, 1.5, 0.45], r: [-0.22, 1.42, 0.5], k: 1}}} />
</>;
const STUDIO_D: Record<string, [Screen, string, number, string, number, Gesture]> = {
  d_flurry: ['flurry', '"a', 2, 'flurries,"', 1, 'flurry'], e_hail: ['hail', '"hail,"', 1, '"hail,"', 1, 'hail'], f_show: ['shower', '"scattered', 1, 'showers,"', 1, 'shower'],
};
export const StudioD: React.FC<{t: number; n: string}> = ({t, n}) => { const [scr, a, na, b, nb, g] = STUDIO_D[n];
  return <><Studio screen={scr} prompter="news" /><Roblox c={garyF(t, wS(a, na), wE(b, nb), g)} /><Crew t={t} /></>; };

// ---------------------------------------------------------------- d_rain: McFlurries on Main Street
const streetY = (x: number, z: number) => (Math.abs(z) < 4.55 ? 0.045 : 0.125);
/** a person catching / eating / dodging what falls */
type Catcher = {who: string; p: V3; ry: number; do: 'mouth' | 'palms' | 'eat' | 'cover' | 'spin' | 'hold2' | 'point' | 'umbrella'; seed: number};
const catcherP = (c: Catcher, t: number): RobloxP => { const b: RobloxP = {who: c.who, p: c.p, ry: c.ry, t, blink: true, idle: 0.6, sitFix: true};
  const bob = Math.sin(t * 6 + c.seed) * 0.04;
  switch (c.do) {
    case 'mouth': return {...b, expr: 'wow', talk: 0.85, mouthShape: 'o', nod: -0.5, lean: -0.12, hands: {l: [0.32, 1.0, 0.3], r: [-0.32, 1.0, 0.3], k: 0.8}};
    case 'palms': return {...b, expr: 'laugh', nod: -0.35, hands: {l: [0.34, 1.12 + bob, 0.38], r: [-0.34, 1.12 - bob, 0.38], k: 1}};
    case 'eat': return {...b, expr: 'grin', nod: 0.1, hands: {r: [-0.12, 1.32 + bob * 0.5, 0.3], l: [0.1, 1.2, 0.3], k: 1}};
    case 'cover': return {...b, expr: 'scared', hands: {l: 'ear', r: 'ear', k: 1}, nod: 0.15};
    case 'spin': return {...b, ry: c.ry + t * 2.4, expr: 'laugh', arms: {flex: 0.3, abd: 1.35, elbow: 0.1, k: 1}, nod: -0.3};
    case 'hold2': return {...b, expr: 'laugh', hands: {l: [0.32, 1.55 + bob, 0.3], r: [-0.32, 1.55 - bob, 0.3], k: 1}};
    case 'point': return {...b, expr: 'laugh', look: 0.2, hands: {r: [-0.25, 1.5, 0.6], k: 1}, talk: 0.4 * Math.abs(Math.sin(t * 9)), lean: -0.06};
    case 'umbrella': return {...b, expr: 'neutral', hands: {r: [-0.12, 1.35, 0.25], k: 1}};
  }
};
const handHold = (c: RobloxP, side: 'handL' | 'handR', up = 0.05): V3 => { const h = robloxPoint(c, side); return [h[0], h[1] + up, h[2]]; };
const RAIN_D: Catcher[] = [
  {who: FOLK[3], p: [-7.2, 0.125, -5.4], ry: 0.4, do: 'mouth', seed: 1}, {who: FOLK[1], p: [-4.8, 0.045, -2.2], ry: -0.3, do: 'palms', seed: 2},
  {who: FOLK[0], p: [-9.6, 0.045, 0.6], ry: 0.9, do: 'eat', seed: 3}, {who: FOLK[6], p: [-2.2, 0.125, -5.6], ry: -0.6, do: 'cover', seed: 4},
  {who: FOLK[5], p: [-6.2, 0.045, 1.8], ry: 0, do: 'spin', seed: 5}, {who: FOLK[14], p: [-11.8, 0.125, -5.2], ry: 0.6, do: 'hold2', seed: 6},
  {who: FOLK[8], p: [-1.0, 0.045, 0.8], ry: -0.9, do: 'palms', seed: 7}, {who: FOLK[12], p: [-13.5, 0.045, -1.5], ry: 1.2, do: 'point', seed: 8},
];
export const RainD: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const cs = RAIN_D.map((c) => catcherP(c, t));
  return <><World cam={cam} t={t} />
    <Fall t={t} t0={R.d_rain - 1.4} kind="flurry" c={[-9, 0, -0.5]} r={15} n={900} dur={3.2} h={26} v={11} s={1.7} ground={streetY} />
    {cs.map((c, i) => <Roblox key={i} c={c} />)}
    {/* cups in hands: the eater, the two-handed kid */}
    <McFlurry p={handHold(cs[2], 'handR', -0.02)} rot={[0.3, 0, 0]} s={1.5} />
    <McFlurry p={handHold(cs[5], 'handL')} s={1.5} /><McFlurry p={handHold(cs[5], 'handR')} s={1.5} />
  </>; };

// ---------------------------------------------------------------- d_broken: the BURGER BARN
const BB = shopAt('BURGER BARN');   // [-30, 0, 6.6] - the shop faces -z (the street)
export const BrokenD: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const say = wS('broken.'), wp: V3 = [BB[0] + 1.2, 0.125, BB[2] - 0.75], up = sm((t - R.d_broken - 0.15) / 0.35), sorry = bell(t, say, 0.15, 0.5, 2);
  const wk: RobloxP = {who: WORKER, p: wp, ry: PI, t, blink: true, idle: 0.5, expr: sorry > 0.3 ? 'worried' : 'neutral', tilt: 0.18 * sorry, nod: 0.06 * sorry,
    hands: {l: [wp[0] - 0.3, lerp(1.0, 1.32, up), wp[2] - 0.34], r: [wp[0] + 0.3, lerp(1.0, 1.32, up), wp[2] - 0.34], k: 1, space: 'world'}};
  const cust: RobloxP = {who: FOLK[9], p: [BB[0] - 1.6, 0.125, BB[2] - 2.2], ry: PI - 0.5, t, blink: true, expr: 'laugh', look: 0.3, talk: 0.45 * Math.abs(Math.sin(t * 8)), hands: {r: [-0.2, 1.45, 0.55], l: [0.15, 1.15, 0.3], k: 1}};
  const eat: RobloxP = {who: FOLK[11], p: [BB[0] + 3.6, 0.125, BB[2] - 2.6], ry: PI + 0.7, t, blink: true, expr: 'grin', hands: {r: [-0.1, 1.32, 0.3], k: 1}, idle: 0.6};
  return <><World cam={cam} t={t} />
    {/* the pile: everything that fell on the sidewalk + a few still falling */}
    <Fall t={t} t0={R.d_rain - 2.2} kind="flurry" c={[0, 0, 0]} r={0} rect={[BB[0] - 6, BB[0] + 6, BB[2] - 6.3, BB[2] - 0.15]} n={300} dur={4.6} h={26} v={12} s={1.35} ground={streetY} seed={2} />
    {/* the window sign (taped up) */}
    <Board p={[BB[0] - 0.4, 1.7, BB[2] - 0.04]} ry={PI} w={0.95} h={0.75} lines={['SORRY!', 'ICE CREAM', 'MACHINE', 'BROKEN']} bg="#fffef4" fg="#c8261e" />
    <Roblox c={wk} />
    <Board p={[wp[0], lerp(1.0, 1.32, up) + 0.02, wp[2] - 0.36]} ry={PI} w={0.62} h={0.42} lines={['MACHINE', 'BROKEN']} bg="#fffef4" fg="#1a1a1a" />
    <Roblox c={cust} /><McFlurry p={handHold(cust, 'handL', -0.02)} s={1.35} />
    <Roblox c={eat} /><McFlurry p={handHold(eat, 'handR', -0.02)} rot={[0.4, 0, 0]} s={1.35} />
  </>; };

// ---------------------------------------------------------------- e_dogs: hot dogs on the WAREHOUSE CLUB lot
const LOT_Y = 0.08;
const UMB: V3 = [82.6, 0, -21.9];
const lotY = (x: number, z: number) => (Math.hypot(x - UMB[0] - 0.1, z - UMB[2] - 0.05) < 0.62 ? 2.08 : LOT_Y);
const Umbrella: React.FC<{p: V3; col?: string}> = ({p, col = '#2a8ac8'}) => <group position={p}><Cy r={0.012} h={0.95} p={[0, 0.47, 0]} m={std('#2a2a2e', 0.4, 0.6)} />
  <mesh position={[0, 0.98, 0]} material={std(col, 0.6)} castShadow><coneGeometry args={[0.72, 0.28, 12, 1, true]} /></mesh></group>;
const DOGS: Catcher[] = [
  {who: FOLK[2], p: [86.2, LOT_Y, -21.2], ry: -0.15, do: 'mouth', seed: 11}, {who: FOLK[7], p: [UMB[0], LOT_Y, UMB[2]], ry: 0.3, do: 'umbrella', seed: 12},
  {who: FOLK[14], p: [88.8, LOT_Y, -22.4], ry: -0.5, do: 'hold2', seed: 13}, {who: FOLK[10], p: [80.2, LOT_Y, -20.2], ry: 0.7, do: 'cover', seed: 14},
  {who: FOLK[16], p: [91.6, LOT_Y, -20.6], ry: -0.9, do: 'palms', seed: 15}, {who: FOLK[13], p: [84.6, LOT_Y, -24.6], ry: 0.1, do: 'point', seed: 16},
];
export const DogsE: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const cs = DOGS.map((c) => catcherP(c, t)), uh = handHold(cs[1], 'handR', -0.05);
  return <><World cam={cam} t={t} />
    <Fall t={t} t0={R.e_dogs - 1.6} kind="dog" c={[0, 0, 0]} r={0} rect={[62, 108, -25.6, -17.4]} n={620} dur={3.4} h={30} v={13} s={2.0} ground={lotY} />
    <Fall t={t} t0={R.e_dogs - 1.6} kind="dog" c={[0, 0, 0]} r={0} rect={[62, 108, -12.2, -7.2]} n={300} dur={3.4} h={30} v={13} s={2.0} ground={() => LOT_Y} seed={3} />
    {cs.map((c, i) => <Roblox key={i} c={c} />)}
    <Umbrella p={[uh[0], uh[1] + 0.1, uh[2]]} />
    <HotDog p={handHold(cs[2], 'handL', 0.02)} rot={[0, 0.3, 0.2]} s={2.0} /><HotDog p={handHold(cs[2], 'handR', 0.02)} rot={[0, -0.3, -0.2]} s={2.0} />
  </>; };

// ---------------------------------------------------------------- e_price: the hot-dog cart
const CART: V3 = [97.5, LOT_Y, -32.6];
export const PriceE: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const land = wS('dollar') + 0.05, fallU = cl((t - (land - 0.55)) / 0.55), hit = t >= land, after = sm((t - land - 0.15) / 0.3);
  const man: RobloxP = {who: FOLK[9], p: [96.55, LOT_Y, -30.1], ry: 0.12, t, blink: true, idle: 0.5, expr: hit ? 'grin' : 'neutral', nod: hit ? -0.04 + 0.05 * bell(t, land, 0.03, 0.12) : 0,
    look: 0.15, hands: {r: [-0.2, 1.3, 0.3], l: hit ? [0.36, lerp(1.0, 1.4, after), 0.32] : [0.16, 0.95, 0.15], k: 1}};
  const head = robloxPoint(man, 'head'), dogY = hit ? head[1] + 0.2 : lerp(head[1] + 9, head[1] + 0.2, fallU * fallU);
  return <><World cam={cam} t={t} />
    {/* the cart: a red box with a steel top, wheels, a striped umbrella and the price board */}
    <group position={CART}><Bx s={[1.5, 0.9, 0.75]} p={[0, 0.55, 0]} m={std('#c8261e', 0.4)} /><Bx s={[1.55, 0.05, 0.8]} p={[0, 1.02, 0]} m={std('#c8ccd2', 0.25, 0.8)} />
      {[-0.55, 0.55].map((x) => <mesh key={x} position={[x, 0.18, 0.4]} rotation-z={PI / 2} material={std('#1a1a1a', 0.6)}><cylinderGeometry args={[0.17, 0.17, 0.06, 16]} /></mesh>)}
      <Cy r={0.02} h={2.0} p={[0.65, 1.95, -0.1]} m={std('#d8dce0', 0.3, 0.7)} /><mesh position={[0.65, 2.9, -0.1]} material={std('#f8e858', 0.6)} castShadow><coneGeometry args={[1.05, 0.38, 12, 1, true]} /></mesh>
      {Array.from({length: 6}, (_, i) => <HotDog key={i} p={[-0.5 + i * 0.16, 1.07, 0.15]} rot={[0, PI / 2, 0]} s={1.4} />)}</group>
    <Board p={[CART[0] - 0.05, CART[1] + 1.45, CART[2] + 0.05]} w={1.05} h={0.62} lines={['HOT DOG', '+ SODA', '$1.50']} bg="#fff8e0" fg="#c8261e" border="#c8261e" post={0} />
    <Fall t={t} t0={R.e_dogs - 1.0} kind="dog" c={[0, 0, 0]} r={0} rect={[98.3, 100.8, -31.4, -29.2]} n={45} dur={3.6} h={22} v={12} s={1.6} ground={() => LOT_Y} seed={5} />
    <Roblox c={man} />
    <HotDog p={handHold(man, 'handR', 0.03)} rot={[0, 0.2, 0.1]} s={1.6} />
    <HotDog p={[head[0] + 0.02, dogY, head[2]]} rot={[0, 0.5 + (hit ? 0 : t * 6), hit ? 0 : t * 5]} s={1.6} />
  </>; };

// ---------------------------------------------------------------- f_team / f_mid: the stadium
const [SCX, , SCZ] = STADIUM.c;
const LAUNCH = wS('scattered') + 0.02;
type Pl = {who: string; x: number; z: number; ry: number; dir: number; seed: number};
const TEAM: Pl[] = [...PLAYER.map((w, i) => ({who: w, x: SCX - 7.5 + i * 3, z: SCZ - 1.3 - (i % 2) * 0.6, ry: 0, dir: i % 3, seed: i})),
  ...AWAY.map((w, i) => ({who: w, x: SCX - 7.2 + i * 3, z: SCZ + 1.4 + (i % 2) * 0.6, ry: PI, dir: (i + 1) % 3, seed: i + 6}))];
/** three ways: north (+z, left of frame), south (-z, right), and west - right over the camera */
const DIRS: [number, number][] = [[0.2, 1], [0.2, -1], [-1, -0.12]];
const playerAt = (p: Pl, t: number): RobloxP => { const u = t - LAUNCH - hash(p.seed) * 0.12;
  if (u < 0) { const set = sm((t - R.f_team - 0.1) / 0.4);   // set in a three-point stance, then rock
    return {who: p.who, p: [p.x, 0.06, p.z], ry: p.ry, t, blink: true, idle: 0.3, expr: 'angry', lean: 0.55 * set, nod: -0.35 * set, legs: {l: [0.6 * set, 0.15, 1.0 * set], r: [0.3 * set, 0.15, 0.7 * set], k: set},
      body: {y: -0.22 * set}, arms: {flex: 0.9 * set, abd: 0.15, elbow: 0.3, k: set}}; }
  const [dx, dz] = DIRS[p.dir], hz = 7 * Math.pow(u, 1.5) + 2.5 * u, up = 19 * u - 4.2 * u * u, sp = 5 + hash(p.seed + 3) * 4;
  return {who: p.who, p: [p.x + dx * hz, 0.06 + up, p.z + dz * hz], ry: p.ry + u * 2, t, blink: false, idle: 0, expr: p.seed % 3 ? 'scared' : 'wow', talk: 0.8, mouthShape: 'o',
    arms: {flex: 2.6, abd: 0.7 + 0.4 * Math.sin(t * 14 + p.seed), elbow: 0.5, k: 1}, legs: {l: [0.6 + 0.5 * Math.sin(t * 15 + p.seed), 0.2, 0.8], r: [0.6 - 0.5 * Math.sin(t * 15 + p.seed), 0.2, 0.8], k: 1},
    body: {rx: u * sp * (p.seed % 2 ? 1 : -1), rz: u * 2.5}};
};
/** the water burst under the team at the launch (droplets thrown up and out, falling back) */
const Burst: React.FC<{c: V3; t: number; t0: number; n?: number; r?: number}> = ({c, t, t0, n = 420, r = 8}) => {
  const o = React.useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({size: 0.32, map: softTex(), color: '#e8f4ff', transparent: true, opacity: 0.6, depthWrite: false, sizeAttenuation: true})); p.frustumCulled = false; return p; }, [n]);
  const u = t - t0, A = o.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < n; i++) { const a = hash(i + 1) * 2 * PI, rr = Math.sqrt(hash(i + 2)) * r, v = 8 + hash(i + 3) * 18, s = 1.5 + hash(i + 4) * 4, uu = Math.max(0, u - hash(i + 5) * 0.1);
    const y = Math.max(0.05, v * uu - 4.9 * uu * uu); A.setXYZ(i, c[0] + Math.cos(a) * (rr + s * uu), u < 0 ? -50 : c[1] + y, c[2] + Math.sin(a) * (rr + s * uu) * 0.6); }
  A.needsUpdate = true; (o.material as THREE.PointsMaterial).opacity = 0.6 * (1 - sm((u - 0.5) / 0.6)); return u < 0 || u > 1.15 ? null : <primitive object={o} />;
};
/** the home crowd standing on the east bleachers, cheering (then pointing up) */
const CROWD = Array.from({length: 18}, (_, i) => ({who: FOLK[(i * 7) % 20], k: 2 + (i % 4) * 2, z: SCZ - 24 + Math.floor(i / 4) * 0 + (i * 2.7) % 48, seed: i}));
const Crowd: React.FC<{t: number; up: number}> = ({t, up}) => <>{CROWD.map((c, i) => { const x = SCX + (STADIUM.w / 2 + 9 + c.k * 0.9), y = 0.5 + c.k * 0.5, j = Math.max(0, Math.sin(t * 7 + c.seed)) * 0.08 * (1 - up);
  return <Roblox key={i} c={{who: c.who, p: [x, y + j, c.z], ry: -PI / 2, t, blink: true, idle: 0.4, expr: up > 0.5 ? 'wow' : 'laugh', nod: -0.45 * up, talk: up > 0.5 ? 0.6 : 0.3 * Math.abs(Math.sin(t * 9 + i)),
    arms: {flex: lerp(2.5, 2.9, up), abd: 0.35 + 0.15 * Math.sin(t * 6 + i), elbow: 0.3, k: 1}}} />; })}</>;
const Football: React.FC<{p: V3; rot?: V3}> = ({p, rot = [0, 0, 0]}) => <group position={p} rotation={rot}><mesh scale={[0.085, 0.085, 0.14]} material={std('#7a3a1e', 0.55)} castShadow><sphereGeometry args={[1, 16, 12]} /></mesh>
  <Bx s={[0.012, 0.004, 0.08]} p={[0, 0.085, 0]} m={std('#f4f4f0', 0.5)} /></group>;
const BALL0: V3 = [SCX - 1.5, 0.08, SCZ - 0.4];
export const TeamF: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const up = sm((t - LAUNCH - 0.2) / 0.4), dark = sm((t - R.f_team + 0.2) / 0.6);
  return <><World cam={cam} t={t} />
    {/* the shower cloud parks over midfield */}
    {[0, 1, 2, 3].map((i) => <Cloud key={i} p={[SCX - 6 + i * 5, 26 + (i % 2) * 2, SCZ - 3 + (i % 2) * 6]} s={8} seed={i + 30} col={'#8a909c'} t={t} op={dark} />)}
    <Rain t={t} cam={cam} n={1600} box={24} fall={16} op={0.3 * dark} />
    {TEAM.map((p, i) => <Roblox key={i} c={playerAt(p, t)} />)}
    <Burst c={[SCX - 1, 0.1, SCZ]} t={t} t0={LAUNCH - 0.05} />
    <Football p={t < LAUNCH ? BALL0 : [BALL0[0], BALL0[1] + Math.max(0, 26 * (t - LAUNCH) - 4.9 * (t - LAUNCH) ** 2), BALL0[2]]} rot={[0, PI / 2, t > LAUNCH ? (t - LAUNCH) * 9 : 0]} />
    <Crowd t={t} up={up} />
  </>; };
/** f_mid: alone on the field. The ball comes back down into his hands; he looks round; blows the whistle; shrugs */
export const MidF: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const catchT = wS('Mid-game.') + 0.12, u = cl((t - (catchT - 0.7)) / 0.7), caught = t >= catchT, look = Math.sin((t - catchT) * 4) * 0.7 * sm((t - catchT - 0.1) / 0.2) * (1 - sm((t - catchT - 0.45) / 0.15));
  const blow = bell(t, catchT + 0.5, 0.1, 0.4), p: V3 = [SCX - 1.5, 0.06, SCZ];
  const ref: RobloxP = {who: REF, p, ry: PI, t, blink: true, idle: 0.5, expr: caught ? (blow > 0.3 ? 'neutral' : 'blank') : 'wow', nod: caught ? 0 : -0.5 * (1 - u * 0.6), look,
    hands: caught ? {l: [0.18, 1.12, 0.3], r: blow > 0.05 ? [-0.03, 1.52, 0.17] : [-0.18, 1.12, 0.3], k: 1} : {l: [0.25, 1.5, 0.35], r: [-0.25, 1.5, 0.35], k: sm(u / 0.5)}};
  const hp = robloxPoint(ref, 'handL'), ball: V3 = caught ? [hp[0] - 0.08, hp[1] + 0.02, hp[2]] : [p[0] - 0.05, lerp(28, 1.5, u * u), p[2] - 0.3];
  return <><World cam={cam} t={t} />
    <Roblox c={ref} />
    <Football p={ball} rot={[0.3, PI / 2, caught ? 0 : t * 8]} />
    {/* what is left on the turf: caps, a shoe, a towel, puddles */}
    {Array.from({length: 9}, (_, i) => <mesh key={i} position={[SCX - 9 + hash(i + 40) * 16, 0.1, SCZ - 5 + hash(i + 41) * 10]} rotation={[hash(i) * 0.4, hash(i + 1) * 6, 0]} material={std(i % 2 ? '#c8261e' : '#2a5ad8', 0.6)}>
      <sphereGeometry args={[0.12, 12, 8, 0, 2 * PI, 0, PI / 2]} /></mesh>)}
    <Bx s={[0.12, 0.1, 0.3]} p={[SCX + 2.4, 0.11, SCZ + 1.4]} ry={0.7} m={std('#f4f4f0', 0.5)} />
    {Array.from({length: 5}, (_, i) => <mesh key={'w' + i} position={[SCX - 6 + hash(i + 60) * 12, 0.075, SCZ - 4 + hash(i + 61) * 8]} rotation-x={-PI / 2} material={std('#8ab0c8', 0.08, 0.2)}>
      <circleGeometry args={[0.5 + hash(i + 62) * 0.9, 20]} /></mesh>)}
  </>; };
