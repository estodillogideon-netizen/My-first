// 05 LIGHTS OUT v2 (2026-12-03) — the whole story (1:41.6, 72 shots) in a SEASIDE town. One set per shot:
//   town (Seaside kit: harbour, promenade lamps, pastel front row, terraces, lighthouse) at night / dusk / day / dawn,
//   the kids' room (Bedroom kit, bed on tall legs with the black gap), the kitchen, and the VOID under the bed (black, duck light only).
// Characters are wardrobe looks (cast.ts). Only two things glow after nine: the duck (green-yellow) and the Lantern Man's lantern (orange).
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {seaWindows} from '../../engine/kits/seaside/seaside';
import {AutumnTown, FallingLeaves, AUT_LAMPS, AUT, HALL, FOUNTAIN, type ASky} from '../../engine/kits/autumn/autumn';
type Sky = ASky | 'dawn';
import {Bedroom, Duvet} from '../../engine/kits/suburb/bedroom';
import {Roblox, robloxPoint, sitHeight, type RobloxP} from '../../engine/chars/roblox';
import {TownClock, ShadowHand, Beanie, MissingPoster, type HandP} from '../../engine/kits/lightsout/lightsout';
import {GlowDuck, RDog, GlowJars, GlowStick, BulbString, HandLantern, Flashlight, Phone, WaterGlass, Battery, Candle, BareBulb, DarkBlob, Ladder, Dust, NoteCard, Glow, DUCK_C} from '../../engine/kits/lightsout/props';
import {shotAt, SHOT_REAL} from '../../engine/core/clock';
import type {Stage} from './stage';
import {ROOM_P, VOID_P, CLOCK_P, CANDY, STALL, PETE, PEEK, BENCH, SCHOOL_F, RW, BED_EDGE_Z, FRIDGE_NOTE, TABLE} from './places';
import {LEO, MOM6, ICE_MAN, WAVE_GIRL, TOWNS, STUDENTS} from './cast';
import {SAM, SAM_PJ, MIA, DAD, MOM, GRANDPA, PETERSON, LANTERN_MAN, CANDY_LADY, FISHER, SCHOOL_KIDS, ADULTS, TOMMY, TWINS, LOST_KIDS} from './cast';
import {TAKES} from './takes';
import {WORDS} from './timeline';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => useMats();
type V3 = [number, number, number];
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const R0 = (n: string) => SHOT_REAL[n];
/** a light dying: on until t0, two quick flickers, off by t0 + 0.18 s */
const die = (t: number, t0: number) => t < t0 ? 1 : t > t0 + 0.18 ? 0 : [1, 0.15, 0.8, 0.05, 0.4, 0][Math.floor((t - t0) / 0.03)] ?? 0;
/** flicker then die (flashlight / phone): wobbly from t0, dead at t1 */
const sputter = (t: number, t0: number, t1: number) => { if (t < t0) return 1; if (t >= t1) return 0; const k = (t - t0) / (t1 - t0), dip = (c: number, w: number) => Math.max(0, 1 - Math.abs(k - c) / w);
  return Math.max(0, 1 - 0.8 * dip(0.25, 0.07) - 0.9 * dip(0.55, 0.07) - 0.95 * dip(0.82, 0.06)) * (1 - 0.35 * k); };   // v2b: three blinks, then dead
/** lip flap from the voice words between a and b (seconds) */
const talkAt = (t: number, a: number, b: number) => { if (t < a || t > b) return 0; const w = WORDS.find((q) => t >= q[1] && t <= q[2] + 0.02); return w ? 0.25 + 0.45 * Math.abs(Math.sin((t - w[1]) * 17)) : 0; };

/** face key: soft cold light 45 deg off the camera axis, a little above the subject (shot subject from takes) */
const SUBJ: Record<string, THREE.Vector3> = Object.fromEntries(TAKES.map((tk) => { const m = /pos:([-\d.]+),([-\d.]+),([-\d.]+)/.exec(tk.keys[0].sub[0]);
  return [tk.name, m ? new THREE.Vector3(+m[1], +m[2], +m[3]) : new THREE.Vector3()]; }));
const FaceKey: React.FC<{n: string; cam: THREE.Vector3; i?: number; side?: number; c?: string; up?: number; at?: V3}> = ({n, cam, i = 1.6, side = 1, c = '#b9c6e6', up = 0.55, at}) => {
  const s = at ? new THREE.Vector3(...at) : SUBJ[n]; if (!s) return null;
  const d = new THREE.Vector3(cam.x - s.x, 0, cam.z - s.z); if (d.lengthSq() < 1e-6) d.set(0, 0, 1); d.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), side * 0.8);
  return <pointLight position={[s.x + d.x * 1.1, s.y + up, s.z + d.z * 1.1]} intensity={i} distance={3.2} decay={1.8} color={c} />;
};

// ---------------------------------------------------------------- people helpers
type Walk = {who: string; a: [number, number]; b: [number, number]; t0: number; v: number; run?: boolean; expr?: RobloxP['expr']; y?: number; look?: number; hands?: RobloxP['hands']; arms?: RobloxP['arms']};
const STEP: Record<string, number> = {};
/** walking (or running) from a to b starting at t0 at v m/s; stands at b afterwards (facing the walk direction) */
function walker(w: Walk, t: number): RobloxP {
  const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], L = Math.hypot(dx, dz), d = cl((t - w.t0) * w.v, 0, L), u = L > 0 ? d / L : 0;
  const step = w.run ? 0.95 : (STEP[w.who] ?? 0.5), gait = sm(d / 0.45) * sm((L - d) / 0.45);   // v2b: ease into / out of the gait (no leg pop)
  return {who: w.who, p: [w.a[0] + dx * u, w.y ?? 0, w.a[1] + dz * u], ry: Math.atan2(dx, dz), walk: d / step, stepLen: step, stride: gait * (w.run ? 1.45 : 1), run: w.run ? gait : 0,
    expr: w.expr ?? 'neutral', look: w.look ?? 0, t, blink: true, hands: w.hands, arms: w.arms};
}
const Folk: React.FC<{c: RobloxP[]}> = ({c}) => <>{c.map((q, i) => <Roblox key={i + q.who} c={q} />)}</>;
/** sitting on a seat whose top is at y (feet towards ry) */
const sitOn = (who: string, x: number, z: number, y: number, ry: number, o: Partial<RobloxP> = {}): RobloxP => ({who, p: [x, y + 0.05 - sitHeight(who), z], ry, sit: 1, sitFix: true, expr: 'neutral', blink: true, ...o});
/** a character lying on its back, head at `head`, body along yaw dir (radians, the direction from head to feet), back at height y */
const Lie: React.FC<{who: string; head: V3; dir: number; expr?: RobloxP['expr']; look?: number; len?: number}> = ({who, head, dir, expr = 'sleep', look = 0, len = 1.3}) => {
  const fx = head[0] + Math.sin(dir) * len, fz = head[2] + Math.cos(dir) * len;
  return <group position={[fx, head[1], fz]} rotation={[0, dir - Math.PI / 2, 0]}><group rotation={[0, 0, Math.PI / 2]}><group rotation={[0, Math.PI / 2, 0]}><Roblox c={{who, p: [0, 0, 0], ry: 0, expr, look, idle: 0.4}} /></group></group></group>;
};
const handW = (c: RobloxP, h: 'handL' | 'handR') => robloxPoint(c, h);

// ---------------------------------------------------------------- town helpers
/** glowing lantern heads over the kit's dimmed ones (per-lamp on 0..1); point lights only near the focus */
const AutLamps: React.FC<{on: (x: number, z: number) => number; focus: V3; near?: number}> = ({on, focus, near = 30}) => <>{AUT_LAMPS.map((l, i) => { const k = on(l[0], l[2]), d = Math.hypot(l[0] - focus[0], l[2] - focus[2]);
  return d < near && k > 0.01 ? <pointLight key={i} position={[l[0], l[1] - 0.3, l[2]]} intensity={18 * k} distance={13} decay={1.6} color="#ffcf88" /> : null; })}</>;
/** 06: the autumn lake town (Maple Hollow). lamp/win 0..1; leaves = falling maple leaves around the focus */
const Town: React.FC<{sky: Sky; t: number; lamp?: number; win?: number; beacon?: number; lampOn?: (x: number, z: number) => number; focus?: V3; near?: number; clock?: [number, number]; clockGlow?: number; beam?: number; leaves?: number}> =
  ({sky, t, lamp = 0, win = 0, lampOn, focus = [0, 0, 0], near = 30, leaves = 0}) => (<>
    <AutumnTown sky={sky === 'dawn' ? 'golden' : sky} t={t} glow={{lamp: lampOn ? 1 : lamp, win}} />
    <AutLamps on={lampOn ?? (() => lamp)} focus={focus} near={near} />
    {leaves > 0 && <FallingLeaves c={[focus[0], 0, focus[2]]} t={t} n={Math.round(160 * leaves)} r={10} h={8} />}
  </>);
/** ducks glowing in windows (front row + first terrace) */
const WINDUCKS = seaWindows([0, 1]);
const WinDucks: React.FC<{k: number; lights?: V3}> = ({k, lights}) => <>{WINDUCKS.map((w, i) => <GlowDuck key={i} p={[w.p[0], w.p[1] - 0.62, w.p[2] - 0.18]} ry={Math.PI + Math.sin(i * 3.1) * 0.4} s={1.5} glow={k} />)}
  {lights && <pointLight position={lights} intensity={8 * k} distance={30} decay={1.3} color="#dfff9a" />}</>;

// ---------------------------------------------------------------- the town crowd at dusk (hurrying home before nine)
const DUSK_WALK: Walk[] = [
  ...ADULTS.slice(0, 8).map((who, i): Walk => ({who, a: [-12 + i * 3.4, -0.2 + (i % 3) * 1.4], b: [-12 + i * 3.4 + (i % 2 ? 1.5 : -1.5), 12.6], t0: R0('dusk') - 0.6 - i * 0.15, v: 1.3 + (i % 3) * 0.15, expr: i % 3 ? 'worried' : 'neutral'})),
  ...SCHOOL_KIDS.slice(0, 7).map((who, i): Walk => ({who, a: [-8 + i * 2.6, 1.0 + (i % 2) * 1.5], b: [-6 + i * 2.6, 12.8], t0: R0('dusk') - 0.3 - i * 0.1, v: 2.9, run: true, expr: i % 2 ? 'scared' : 'worried'})),
  {who: FISHER[0], a: [-15, -0.3], b: [-14, 6], t0: R0('dusk') - 1.5, v: 0.9, expr: 'worried'},
];
// ---------------------------------------------------------------- neighbours running with lanterns (after nine)
const NEIGH: Walk[] = ADULTS.slice(2, 8).map((who, i): Walk => ({who, a: [-60 + i * 2.2, 6 + (i % 3) * 1.3], b: [-30 + i * 1.5, 8 + (i % 3)], t0: R0('neighbors') - 0.4 - i * 0.12, v: 3.6, run: true, expr: 'scared'}));

// ---------------------------------------------------------------- the void (relative to VOID_P)
const VP = (x: number, y: number, z: number): V3 => [VOID_P[0] + x, VOID_P[1] + y, VOID_P[2] + z];
type Held = {who: string; hand: V3; ry: number; s: number; kids: string[]};
const HELD: Held[] = (() => { const o: Held[] = [{who: 'mia', hand: VP(-1.4, 0.4, -1.6), ry: 0.5, s: 3.0, kids: [MIA]}, {who: 'tommy', hand: VP(1.8, 0.9, -2.8), ry: -0.6, s: 3.2, kids: [TOMMY]},
  {who: 'twins', hand: VP(-3.2, 1.7, -4.6), ry: 0.9, s: 3.6, kids: TWINS}];
  const rest = LOST_KIDS.slice(4); let k = 0;
  for (let i = 0; i < 17; i++) { const a = -2.2 + i * 0.27 + Math.sin(i * 7.1) * 0.1, d = 6 + (i % 4) * 3.2 + Math.sin(i * 3.3) * 1.2, y = -1.2 + (i % 5) * 1.3 + Math.sin(i * 1.7) * 0.6;
    const n = i % 3 === 0 ? 3 : 2, kids = rest.slice(k, k + n); k += n; if (!kids.length) break;
    o.push({who: 'g' + i, hand: VP(Math.sin(a) * d, y, -Math.cos(a) * d - 1.5), ry: a + Math.PI + (i % 2 ? 0.4 : -0.4), s: 3.4 + (n - 2) * 0.5, kids}); }
  return o; })();
/** a giant palm-up hand of darkness with sleeping kids lying on it */
const HoldingHand: React.FC<{h: Held; t: number; curl?: number; expr?: RobloxP['expr']; look?: number; lit?: number}> = ({h, t, curl = 0.25, expr = 'sleep', look = 0, lit = 0}) => {
  const breathe = 0.04 * Math.sin(t * 1.3 + h.hand[0]);
  const hp: HandP = {p: [h.hand[0], h.hand[1] + breathe, h.hand[2]], ry: h.ry, s: h.s, rz: Math.PI, curl: curl + 0.05 * Math.sin(t * 0.9 + h.hand[2]), spread: 0.5, arm: 1.3, rimK: 1.6};
  const dir = h.ry, fx = Math.sin(dir), fz = Math.cos(dir), rx = Math.cos(dir), rz = -Math.sin(dir);
  return <>{<ShadowHand h={hp} />}{lit > 0 && <pointLight position={[h.hand[0] + fx * 0.3 * h.s, h.hand[1] + 1.2, h.hand[2] + fz * 0.3 * h.s]} intensity={lit} distance={3.2} decay={1.4} color="#cfe2b4" />}{h.kids.map((k, i) => { const off = (i - (h.kids.length - 1) / 2) * 0.42 * h.s / 3;
    const head: V3 = [h.hand[0] + fx * 0.12 * h.s + rx * off, h.hand[1] + breathe + 0.2 + 0.045 * h.s, h.hand[2] + fz * 0.12 * h.s + rz * off];
    return <Lie key={k} who={k} head={head} dir={dir} expr={expr} look={look} len={k === MIA ? 1.05 : 1.3} />; })}</>;
};

// ================================================================ the set
export const SetBefore: React.FC<P> = ({f, cam}) => {
  const sh = shotAt(f), t = f / 30, n = sh.name, lt = t - R0(n);
  const camV: V3 = [cam.x, cam.y, cam.z];
  switch (n) {
    case 'tw_lake': return <Town sky="golden" t={t} leaves={1} focus={[0, 0, 10]} />;
    case 'tw_main': return <Town sky="golden" t={t} win={0.3} leaves={1} focus={[-20, 0, 11]} />;
    case 'tw_square': return <Town sky="dusk" t={t} lamp={1} win={0.7} leaves={1} focus={[FOUNTAIN[0], 0, FOUNTAIN[2]]} />;
    case 'tw_pier': return <Town sky="dusk" t={t} lamp={1} win={0.7} focus={[AUT.pierX, 0, -30]} near={45} />;
    case 'lineup': case 'lineup2': { const who = [LEO, ...STUDENTS, MOM6, ...TOWNS, ICE_MAN, WAVE_GIRL];
      return <><Town sky="dusk" t={t} lamp={0} win={0.3} beacon={0} /><Folk c={who.map((w, i): RobloxP => ({who: w, p: [-6.5 + i * 0.95, 0.12, 12.2], ry: Math.PI, expr: 'smile'}))} /></>; }
    // ---------------------------------------------------------- HOOK: nine o'clock, the lights die
    case 'clock': { const tk = t < 0.42 ? [8, 59] : [9, 0];
      return <><Town sky="night" t={t} lamp={1} win={1} beacon={1} beam={1} clock={tk as [number, number]} clockGlow={1} focus={CLOCK_P} />
        <pointLight position={[CLOCK_P[0], 4.0, CLOCK_P[2] - 1.4]} intensity={2.2} distance={4} decay={1.6} color="#ffe2b0" /></>; }
    case 'promo': { const LD = (x: number, z: number) => R0('promo') + 0.25 + cl((x + 84) / 120) * 0.85 + (z > 6 ? 0.05 : 0);
      return <Town sky="night" t={t} win={1} beacon={1} beam={1} lampOn={(x, z) => die(t, LD(x, z))} focus={[10, 0, 2]} near={60} clockGlow={1} />; }
    case 'windows': { const w = die(t, 2.68);
      return <><Town sky="night" t={t} win={w} beacon={w} beam={w} focus={[CANDY.x, 0, 12]} />
        {w > 0 && <pointLight position={[CANDY.x, 2.5, 11.5]} intensity={9 * w} distance={10} decay={1.6} color="#ffbf78" />}</>; }
    case 'harbour': return <Town sky="night" t={t} beacon={die(t, 3.62)} beam={die(t, 3.62)} />;
    case 'poster': return <><Town sky="night" t={t} /><MissingPoster p={[-12, 1.72, 0.55 - 0.13]} ry={Math.PI} t={t} wind={1.3} />
      <pointLight position={[-11.2, 2.6, -0.9]} intensity={1.8} distance={4} decay={1.6} color="#b9c6e6" /></>;
    // ---------------------------------------------------------- before nine: everybody hurries home (dusk)
    case 'dusk': return <><Town sky="dusk" t={t} lamp={1} win={0.6} beacon={1} /><Folk c={DUSK_WALK.map((w) => walker(w, t))} />
      <Folk c={[sitOn(FISHER[1], -20, 0.9, 0.52, Math.PI, {expr: 'worried', look: 0.5})]} /></>;
    case 'clock859': { const m = lt < 0.25 ? 58 : 59;
      return <><Town sky="dusk" t={t} lamp={1} win={0.6} clock={[8, m]} clockGlow={0.6} /><Folk c={DUSK_WALK.slice(8, 14).map((w, i) => walker({...w, a: [w.a[0] - 4 + i, 3.0 + (i % 2)], b: [w.a[0] + 1, 12.8], t0: R0('clock859') - 0.5}, t))} /></>; }
    case 'candy': case 'sticks': { const near = n === 'sticks', hand = sm((lt - 0.55) / 0.5);
      const lady = {who: CANDY_LADY, p: [STALL[0] + 1.25, 0, STALL[2] - 0.2] as V3, ry: Math.PI - 0.35, expr: 'smile' as const, t, blink: true, hands: near ? {r: [STALL[0] + 0.55, 1.05 + 0.1 * hand, STALL[2] - 0.75] as V3, kr: hand, space: 'world' as const} : undefined};
      const kid1: RobloxP = {who: SCHOOL_KIDS[1], p: [STALL[0] - 0.2, 0, STALL[2] - 1.35], ry: 0.15, expr: 'wow', t, blink: true, look: 0.2, hands: near ? {r: [STALL[0] + 0.4, 1.0 + 0.1 * hand, STALL[2] - 0.8], kr: hand, space: 'world'} : undefined};
      const kid2: RobloxP = {who: SCHOOL_KIDS[4], p: [STALL[0] - 1.25, 0, STALL[2] - 1.1], ry: 0.35, expr: 'smile', t, blink: true};
      const kid3: RobloxP = {who: SCHOOL_KIDS[7], p: [STALL[0] + 0.5, 0, STALL[2] - 2.0], ry: -0.2, expr: 'laugh', t, blink: true, look: -0.3};
      const sp = robloxPoint(lady, 'handR');
      return <><Town sky="dusk" t={t} lamp={1} win={0.7} focus={STALL} /><GlowJars p={[STALL[0], 0.62, STALL[2]]} ry={Math.PI} glow={1} t={t} w={2.4} />
        <mesh position={[STALL[0], 0.31, STALL[2]]}><boxGeometry args={[2.6, 0.62, 0.6]} /><meshStandardMaterial color="#ff9ec8" roughness={0.6} /></mesh>
        <NoteCard p={[STALL[0] - 0.85, 0.42, STALL[2] - 0.31]} ry={Math.PI} lines={['GLOW STICKS', '25¢', 'NO LOLLIPOPS']} w={0.5} h={0.4} ink="#c2185b" paper="#fff0f6" />
        <Folk c={near ? [lady, kid1] : [lady, kid1, kid2, kid3]} />{near && hand > 0.05 && <GlowStick p={sp} rot={[0, 0, 1.2]} c="#5cff9a" glow={1} />}
        {near && <FaceKey n={n} cam={cam} i={1.0} c="#ffd0e0" />}</>; }
    case 'dog': { const d1 = cl(lt * 1.05, 0, 1.6);
      return <><Town sky="dusk" t={t} lamp={1} win={0.7} focus={[-28, 0, 2]} />
        <RDog p={[-28.6 + d1, 0, 2.3]} ry={Math.PI / 2} walk={d1 / 0.25} wag={t} collar="#5cff9a" glow={1} s={1.15} />
        <RDog p={[-27.0, 0, 3.3]} ry={Math.PI / 2 + 0.5} wag={t + 1} collar="#ff4fb8" glow={1} fur="#f4efe6" s={0.95} look={Math.sin(t * 1.4) * 0.4} />
        <RDog p={[-29.9 + d1 * 0.8, 0, 3.0]} ry={Math.PI / 2 - 0.15} walk={d1 * 0.8 / 0.25} wag={t + 2} collar="#4fc8ff" glow={1} fur="#3a2a20" s={1.3} />
        <Folk c={[walker({who: ADULTS[1], a: [-30.4, 2.8], b: [-27.0, 2.8], t0: R0('dog'), v: 0.85, expr: 'smile'}, t)]} /></>; }
    // ---------------------------------------------------------- Mr. Peterson's forty bulbs
    case 'porch': case 'peterson': case 'pop1': case 'pop2': case 'pop3': case 'petface': {
      const night = n.startsWith('pop') || n === 'petface', X = PETE.x, F = PETE.front, yA = 2.95;
      const POPT = [19.07, 19.41, 19.73], first = [12, 27, 5];   // the 3 bulbs that pop on the 3 "Pop."s, then a cascade on "died anyway"
      const popAt = (i: number) => { const k = first.indexOf(i); if (k >= 0) return POPT[k] + 0.02; return 20.3 + ((i * 7) % 40) / 40 * 0.75; };
      const pop = (i: number) => night ? cl((t - popAt(i)) / 0.12) : 0;
      const pete: RobloxP = n === 'porch' ? {who: PETERSON, p: [X + 2.2, 0.95, F - 1.5], ry: Math.PI + 0.25, expr: 'smile', t, blink: true, hands: {r: [X + 2.15, 2.8, F - 0.75], l: [X + 2.5, 2.4, F - 1.25], k: 1, space: 'world'}}
        : {who: PETERSON, p: [X - 0.6, 0, F - 2.6], ry: Math.PI - 0.15, t, blink: true, expr: n === 'peterson' ? 'grin' : n === 'petface' ? (t > 20.6 ? 'sad' : 'scared') : 'worried',
          arms: n === 'peterson' ? {flex: 0.35, abd: 0.25, elbow: 1.9, twist: 0.6} : undefined, look: n === 'petface' ? Math.sin(t * 4) * 0.25 * (t > 20.3 ? 1 : 0) : 0, nod: n === 'petface' && t > 20.9 ? 0.2 : 0};
      return <><Town sky={night ? 'night' : 'dusk'} t={t} lamp={night ? 0 : 1} win={night ? 0 : 0.7} focus={[X, 0, F - 2]} />
        <BulbString a={[X - PETE.w / 2 - 0.3, yA, F - 0.35]} b={[X + PETE.w / 2 + 0.3, yA, F - 0.35]} n={20} sag={0.22} on={() => 1} pop={(i) => pop(i)} />
        <BulbString a={[X - PETE.w / 2 - 0.3, yA + 2.3, F - 0.12]} b={[X + PETE.w / 2 + 0.3, yA + 2.3, F - 0.12]} n={20} sag={0.3} on={(i) => n === 'porch' && i === 17 ? sm((lt - 0.7) / 0.1) : 1} pop={(i) => pop(i + 20)} lights={false} />
        {n === 'porch' && <Ladder p={[X + 2.2, 0, F - 1.05]} ry={Math.PI} h={3.0} lean={0.12} />}
        {n === 'porch' && <mesh position={[X + 2.2, 0.92, F - 1.5]}><boxGeometry args={[0.5, 0.06, 0.3]} /><meshStandardMaterial color="#c8ccd2" metalness={0.6} roughness={0.35} /></mesh>}
        <Folk c={[pete]} />{night && <FaceKey n={n} cam={cam} i={n === 'petface' ? 2.2 : 1.2} at={[X - 0.6, 1.9, F - 2.6]} />}
        {night && [0, 1, 2].map((k) => { const pk = cl((t - POPT[k]) / 0.15), i = first[k] % 20, top = first[k] >= 20;
          return pk > 0 && pk < 1 ? <Glow key={k} p={[X - PETE.w / 2 - 0.3 + (i + 0.5) / 20 * (PETE.w + 0.6), yA + (top ? 2.3 : 0) - 0.22, F - (top ? 0.2 : 0.4)]} c="#fff2c0" s={1.2 * (1 - pk)} o={1 - pk} /> : null; })}</>; }
    // ---------------------------------------------------------- the dark eats batteries, bulbs, candles (kitchen table, lights out)
    case 'battery': case 'bulb': case 'candle': case 'rule': {
      const day = n === 'rule';
      const kitchen = <Bedroom r={{kind: 'kitchen', p: ROOM_P, night: !day, day, lightsOut: !day, moonK: 1.2, fillI: day ? undefined : 6, fillC: '#7a8296', noBell: true}} />;
      if (n === 'rule') return <>{kitchen}<NoteCard p={[FRIDGE_NOTE[0], FRIDGE_NOTE[1], FRIDGE_NOTE[2] + 0.005]} lines={['RULE #1', 'IN BED', 'BY 9!']} w={0.3} h={0.38} />
        <NoteCard p={[FRIDGE_NOTE[0] - 0.28, FRIDGE_NOTE[1] + 0.3, FRIDGE_NOTE[2] + 0.004]} lines={['DUCK', 'BATTERIES? NO']} w={0.18} h={0.14} ink="#2a5ab8" paper="#f4fbff" />
        <pointLight position={[FRIDGE_NOTE[0] - 0.8, 1.9, FRIDGE_NOTE[2] + 1.6]} intensity={2.2} distance={5} decay={1.6} color="#ffd2a0" /></>;
      const p: V3 = [TABLE[0] + 0.55, TABLE[1], TABLE[2] + 0.3];   // clear corner of the table (fruit bowl sits in the middle)
      const eat = n === 'battery' ? sm((t - 22.35) / 0.75) : n === 'bulb' ? sm((t - 23.62) / 0.4) : sm((t - 24.48) / 0.45);
      return <>{kitchen}
        {n === 'battery' && <>{eat < 0.85 && <Battery p={[p[0], p[1] + 0.025, p[2]]} ry={0.4} s={2.3 * (1 - 0.5 * cl((eat - 0.6) / 0.25))} />}<Battery p={[p[0] + 0.2, p[1] + 0.025, p[2] + 0.05]} ry={1.2} s={2.3 * (eat > 0.95 ? 0 : 1)} />
          <DarkBlob p={[p[0] + 0.05, p[1], p[2]]} k={eat} size={0.14} dir={-0.8} t={t} /><Flashlight p={[p[0] - 0.3, p[1] + 0.04, p[2] + 0.15]} rot={[0, 0.9, Math.PI / 2]} on={0} /></>}
        {n === 'bulb' && <><BareBulb p={[p[0], p[1] + 0.85, p[2]]} on={1 - eat} cord={0.35} /><DarkBlob p={[p[0], p[1] + 0.45, p[2]]} k={eat} size={0.14} dir={0} t={t} /></>}
        {n === 'candle' && <><Candle p={p} flame={1 - eat} t={t} /><DarkBlob p={[p[0], p[1] + 0.12, p[2]]} k={eat} size={0.1} dir={2.4} t={t} /></>}
        <pointLight position={[p[0] + 0.5, p[1] + 0.6, p[2] + 0.8]} intensity={0.9} distance={3} decay={1.7} color="#b9c6e6" /></>; }
    case 'strikes': { const m = t < 28.2 ? 59 : 0, hr = m ? 8 : 9;
      return <Town sky="dusk" t={t} lamp={1} win={0.6} clock={[hr, m]} clockGlow={0.7} focus={CLOCK_P} />; }
    // ---------------------------------------------------------- school (day)
    case 'school': case 'duckboy': {
      const sam: RobloxP = {who: SAM, p: [SCHOOL_F[0] - 0.6, 0, SCHOOL_F[2] - 5.0], ry: n === 'school' ? Math.PI * 0.85 : 0.2, expr: 'sad', t, blink: true, nod: 0.18,
        hands: {l: [0.06, 0.92, 0.24], r: [-0.06, 0.92, 0.24], k: 1}};
      const dp = robloxPoint(sam, 'handL'), dp2 = robloxPoint(sam, 'handR');
      const kids = SCHOOL_KIDS.slice(0, 9).filter((_, i) => !(n === 'duckboy' && (i === 5 || i === 6))).map((who, i0): RobloxP => { const i = n === 'duckboy' && i0 >= 5 ? i0 + 2 : i0; const a = -1.1 + i * 0.28, r = 2.6 + (i % 3) * 0.7, x = sam.p[0] + Math.sin(a) * r, z = sam.p[2] + Math.cos(a) * r + 0.6;
        const point = i % 3 !== 1, flap = i === 4;
        return {who, p: [x, 0, z], ry: Math.atan2(sam.p[0] - x, sam.p[2] - z), expr: 'laugh', t: t + i * 0.3, blink: true, nod: -0.05 + 0.08 * Math.sin(t * 9 + i),
          hands: point && !flap ? {r: [sam.p[0], 1.1, sam.p[2]], kr: 0.9, space: 'world'} : undefined, arms: flap ? {flex: 0.2, abd: 0.6 + 0.4 * Math.sin(t * 16), elbow: 1.4} : undefined, look: 0}; });
      return <><Town sky="day" t={t} lamp={0} win={0} focus={[SCHOOL_F[0], 0, 9]} /><Folk c={[sam, ...kids]} />
        <GlowDuck p={[(dp[0] + dp2[0]) / 2, (dp[1] + dp2[1]) / 2 - 0.08, (dp[2] + dp2[2]) / 2 + 0.03]} ry={sam.ry} s={1.0} glow={0.15} /></>; }
    // ---------------------------------------------------------- Grandpa on the bench at sunset
    case 'grandpa': case 'grandpa2': {
      const gp = sitOn(GRANDPA, BENCH[0] - 0.45, BENCH[2] - 0.05, 0.52, Math.PI, {expr: n === 'grandpa2' ? (t > 38.4 ? 'neutral' : 'smile') : 'smile', talk: talkAt(t, 38.45, 40.5),
        look: n === 'grandpa2' ? (t > 40.0 ? -0.55 : 0.1) : -0.3, nod: 0.05});
      const sm2 = sitOn(SAM, BENCH[0] + 0.48, BENCH[2] - 0.05, 0.52, Math.PI, {expr: n === 'grandpa2' && t > 40 ? 'wow' : 'neutral', look: 0.45, hands: {l: [0.06, 0.6, 0.3], r: [-0.06, 0.6, 0.3], k: 1}});
      const dl = robloxPoint(sm2, 'handL'), dr = robloxPoint(sm2, 'handR');
      return <><Town sky="dusk" t={t} lamp={1} win={0.6} beacon={0.6} focus={BENCH} /><Folk c={[gp, sm2]} />
        <GlowDuck p={[(dl[0] + dr[0]) / 2, (dl[1] + dr[1]) / 2 - 0.08, (dl[2] + dr[2]) / 2]} ry={Math.PI} s={0.9} glow={0.25} />
        <FaceKey n={n} cam={cam} i={0.9} c="#ffd8b0" at={[BENCH[0] - 0.45, 1.4, BENCH[2]]} /></>; }
    // ---------------------------------------------------------- the town at nine (dong 1 + 3), neighbours, black town, the Lantern Man outside, ducks, end
    case 'dong1': return <><Town sky="night" t={t} lamp={1} win={1} beacon={1} beam={1} clock={[9, 0]} clockGlow={1} focus={CLOCK_P} />
      <pointLight position={[CLOCK_P[0], 4.0, CLOCK_P[2] - 1.4]} intensity={2.2} distance={4} decay={1.6} color="#ffe2b0" /></>;
    case 'dong3': return <Town sky="night" t={t} lamp={1} win={1} beacon={1} beam={1} clockGlow={1} focus={[-20, 0, 6]} near={50} />;
    case 'neighbors': { const on = (i: number) => die(t, 53.78 + i * 0.035);
      const folk = NEIGH.map((w) => ({...walker(w, t), hands: {r: [-0.25, 1.0, 0.25], kr: 0.8} as RobloxP['hands']}));
      return <><Town sky="night" t={t} /><Folk c={folk} />{folk.map((c, i) => { const h = handW(c, 'handR'); return <HandLantern key={i} p={[h[0], h[1] + 0.02, h[2]]} on={on(i)} swing={Math.sin(t * 9 + i) * 0.25} light={i % 2 ? 3.2 : 0} s={1.2} />; })}
        <FaceKey n={n} cam={cam} i={0.7} /></>; }
    case 'blacktown': return <Town sky="night" t={t} />;
    case 'tall': case 'lantern': case 'looking': {
      const X0 = PEEK.x + 6, walkEnd = PEEK.x + 0.4, stopT = 79.3;
      const wx = n === 'looking' ? lerp(X0 - 2.2, walkEnd, sm((t - 78.95) / 0.8)) : X0 - (t - 77.1) * 0.9;
      const lean = n === 'looking' ? sm((t - stopT) / 0.9) * 0.55 : 0, turn = n === 'looking' ? sm((t - stopT) / 0.6) : 0;
      const lm: RobloxP = {who: LANTERN_MAN, p: [wx, 0, 12.0], ry: lerp(-Math.PI / 2, 0, turn), walk: wx / -0.72, stepLen: 0.72, stride: n === 'looking' ? 0.8 * (1 - sm((t - stopT + 0.25) / 0.5)) : 0.8,
        expr: 'blank', t, lean, nod: lean * 0.4, hands: {r: [-0.22, 1.25, 0.18], kr: 0.55}};
      const hp = handW(lm, 'handR');
      const lit = n === 'looking' ? 1 - sm((t - 80.9) / 0.15) : 1;   // the one window still lit (he looks in, it goes dark on "on.")
      const W = seaWindows([0]).find((w) => Math.abs(w.h.x - PEEK.x) < 0.01 && Math.abs(w.p[1] - 1.65) < 0.1)!;
      return <><Town sky="night" t={t} focus={[wx, 0, 12]} /><Folk c={[lm]} />
        <HandLantern p={[hp[0], hp[1] + 0.02, hp[2]]} on={1} swing={Math.sin(t * 2.6) * 0.18} light={6} dist={9} s={1.3} />
        {W && <><mesh position={[W.p[0], W.p[1], W.p[2] - 0.12]} rotation={[0, Math.PI, 0]}><planeGeometry args={[1.2, 1.5]} /><meshStandardMaterial color="#ffd9a0" emissive="#ffc070" emissiveIntensity={2.4 * lit} /></mesh>
          {lit > 0.02 && <pointLight position={[W.p[0], W.p[1], W.p[2] - 0.8]} intensity={5 * lit} distance={6} decay={1.5} color="#ffc070" />}</>}</>; }
    case 'ducks': return <><Town sky="night" t={t} /><WinDucks k={1} lights={[0, 6, 10]} /></>;
    case 'end': { const LD = (x: number) => 96.2 + cl((x + 84) / 170) * 0.7;
      return <><Town sky="night" t={t} lampOn={(x) => die(t, LD(x))} win={die(t, 96.9)} focus={[0, 0, 4]} near={70} clockGlow={die(t, 96.9)} /><WinDucks k={1} /></>; }
    case 'endlantern': { const walk = Math.max(0, t - 98.6) * 0.8, turn = sm((t - 97.9) / 0.9);
      const lm: RobloxP = {who: LANTERN_MAN, p: [30, 0.25, -31 - walk], ry: lerp(0, Math.PI, turn), walk: walk / 0.72, stepLen: 0.72, stride: 0.8 * sm(walk / 0.4), expr: 'blank', t, hands: {r: [-0.22, 1.25, 0.18], kr: 0.55}};
      const hp = handW(lm, 'handR'), fade = 1 - sm((t - 100.2) / 1.0);
      return <><Town sky="night" t={t} /><WinDucks k={1} /><Folk c={[lm]} /><HandLantern p={[hp[0], hp[1] + 0.02, hp[2]]} on={fade} swing={Math.sin(t * 2.4) * 0.2} light={5} dist={10} s={1.3} /></>; }
    // ---------------------------------------------------------- sunrise: forty-three kids come home
    case 'sunrise': { const kids = LOST_KIDS.slice(0, 16), parents = ADULTS.concat([DAD, MOM]);
      const folk: RobloxP[] = [];
      kids.forEach((who, i) => { const x = -14 + (i % 8) * 3.4 + (i > 7 ? 1.5 : 0), z0 = i > 7 ? 0.4 : -0.4;
        if (i < 6) { const px = x + 0.9, pz = 5.6, meet = sm((t - 92.2 - i * 0.08) / 0.6);
          const k = walker({who, a: [x, z0], b: [px - 0.0, pz - 0.75], t0: 91.9 - 0.3, v: 3.4, run: true, expr: 'laugh'}, t);
          const pa = walker({who: parents[i % parents.length], a: [px + (i % 2 ? 1.2 : -1.2), 12.6], b: [px, pz], t0: 91.6, v: 3.6, run: true, expr: 'laugh'}, t);
          pa.ry = Math.atan2(k.p[0] - pa.p[0], k.p[2] - pa.p[2]); if (meet > 0.5) { pa.arms = {flex: 1.2, abd: 0.15, elbow: 1.2, k: meet}; k.arms = {flex: 1.3, abd: 0.25, elbow: 0.9, k: meet}; }
          folk.push(k, pa); }
        else folk.push(walker({who, a: [x, z0 - 1.5], b: [x + (i % 3 - 1) * 2, 9], t0: 91.95 - 0.5 + i * 0.05, v: 2.6, run: i % 2 === 0, expr: i % 2 ? 'smile' : 'laugh'}, t)); });
      const sam = walker({who: SAM, a: [-1, -0.6], b: [-1, 1.2], t0: 91.9, v: 1.0, expr: 'smile'}, t); sam.hands = {r: [-0.18, 1.55, 0.2], kr: 1}; const dp = handW(sam, 'handR');
      return <><Town sky="dawn" t={t} lamp={0} win={0.2} focus={[-2, 0, 4]} /><Folk c={[...folk, sam]} /><GlowDuck p={[dp[0], dp[1] - 0.02, dp[2]]} ry={0} s={1.0} glow={0.5} /></>; }
  }
  // ================================================================ the kids' room (Bedroom kit)
  const ROOM_SHOTS = ['bed', 'girl', 'grab', 'beanie', 'sam', 'duck', 'duck2', 'glows', 'mia', 'miawalk', 'dong2', 'click', 'taken', 'glass', 'dad', 'phone', 'except', 'crawl', 'window'];
  if (ROOM_SHOTS.includes(n)) {
    const lit = ['mia', 'miawalk', 'dong2'].includes(n) || (n === 'click' && t < 45.78);
    const room = <Bedroom r={{kind: 'kids', p: ROOM_P, time: lit ? '8:59' : '9:00', lamp: lit ? 0.25 : 0, wind: 0.05, windT: t, night: true, noBell: true, lightsOut: !lit, moonK: 1.3, fillI: 7, fillC: '#7a8296', bedGap: true,
      clear: [[-2.45, 2.45, -0.95, 3.75]]}} />;
    const hands: HandP[] = []; const people: RobloxP[] = []; let extra: React.ReactNode = null;
    // --- hook (old 10 s staging, retimed to the real voice)
    const NINA: V3 = [-1.3, 0, 8.62];
    if (n === 'bed') { const k = sm((t - 4.55) / 1.0), k2 = sm((t - 4.75) / 1.0);
      hands.push({p: [-1.8, 0.06, lerp(7.3, 8.85, k)], ry: 0.16, s: 1.45, crawl: (t - 4.55) * 1.6 * (k > 0 && k < 1 ? 1 : 0.3), lift: 0.25, arm: 1.4});
      hands.push({p: [-0.9, 0.06, lerp(7.25, 8.7, k2)], ry: -0.22, s: 1.4, crawl: (t - 4.75) * 1.6 * (k2 > 0 && k2 < 1 ? 1 : 0.3) + 0.4, lift: 0.3, arm: 1.4});
      extra = <pointLight position={[-1.0, 0.9, 9.6]} intensity={0.9} distance={3.2} decay={1.7} color="#b9c6e6" />; }
    if (n === 'girl') { const k = sm((t - 5.95) / 0.9), turn = sm((t - 6.5) / 0.4);
      people.push({who: 'nina', p: NINA, ry: 0, expr: turn > 0.3 ? 'scared' : 'worried', look: 0.75 * turn, nod: 0.12, t, blink: true});
      hands.push({p: [-0.78, 0.06, lerp(7.45, 8.45, k)], ry: -0.35, s: 1.3, crawl: (t - 5.95) * 1.4, lift: 0.4 * (1 - k) + 0.15, arm: 1.6}); }
    if (n === 'grab') { const curl = sm((t - 7.12) / 0.18), fall = sm((t - 7.37) / 0.28), yank = Math.pow(sm((t - 7.42) / 0.5), 1.4);
      extra = <group position={[NINA[0], 0, NINA[2] - 2.0 * yank]} rotation={[1.45 * fall, 0, 0]}><Roblox c={{who: 'nina', p: [0, 0, 0], ry: 0, expr: 'scared', look: 0.75 * (1 - fall), nod: 0.12 - 0.4 * fall, t, blink: false}} /></group>;
      hands.push({p: [-1.42, 0.05, 8.5 - 2.0 * yank], ry: 0.02, s: 1.15, curl: 0.15 + 0.85 * curl, lift: 0.15, arm: 1.6}); }
    if (n === 'beanie') { const reach = sm((t - 8.15) / 0.4), grab = sm((t - 8.55) / 0.12), back = sm((t - 8.66) / 0.3);
      const hz = lerp(7.4, 8.1, reach) - 0.95 * back, B0: V3 = [-1.0, 0.0, 8.38];
      hands.push({p: [-1.02, 0.05, hz], ry: 0, s: 1.0, crawl: reach < 1 ? (t - 8.15) * 1.8 : 0, curl: 0.1 + 0.75 * grab, lift: 0.2, arm: 1.5});
      extra = <><Beanie p={[B0[0], 0, B0[2] - (B0[2] - (hz + 0.3)) * grab * (back > 0 ? 1 : 0.3)]} ry={0.4} tiltX={0.25} /><pointLight position={[-0.6, 0.8, 8.9]} intensity={1.0} distance={2.5} decay={1.7} color="#b9c6e6" /></>; }
    // --- Sam on the bed edge with his duck (lights out: the duck is the light)
    if (['sam', 'duck', 'duck2', 'glows'].includes(n)) {
      const turnD = n === 'duck2' ? sm((t - 32.15) / 0.5) - sm((t - 33.1) / 0.35) : 0, bright = n === 'glows' ? 0.6 + 0.4 * sm((t - 33.8) / 0.4) : 0.6;
      const sam: RobloxP = sitOn(SAM_PJ, -1.25, BED_EDGE_Z + 0.12, 0.62, 0, {expr: n === 'glows' ? 'smile' : n === 'sam' ? (t > 29.5 ? 'worried' : 'neutral') : 'neutral', look: n === 'sam' ? (t > 29.4 ? 0.25 : 0) : 0,
        nod: n === 'sam' && t > 29.4 ? 0.12 : 0.05, hands: {l: [0.07, 0.6, 0.32], r: [-0.07, 0.6, 0.32], k: 1}, t});
      const a = robloxPoint(sam, 'handL'), b = robloxPoint(sam, 'handR');
      people.push(sam);
      extra = <><GlowDuck p={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.06, (a[2] + b[2]) / 2 + 0.04]} ry={0} rx={turnD * Math.PI} s={1.0} glow={bright} light={2.2 * bright} dist={4} />
        <FaceKey n={n} cam={cam} i={0.5} c={DUCK_C} at={[-1.25, 1.2, 8.1]} /></>; }
    // --- Mia before nine: nightlight on, gets up for water; dong; click; taken
    const MIA0: V3 = [-1.0, 0, 8.55];
    if (n === 'mia') { const up = sm((t - 41.55) / 0.5);
      people.push({...sitOn(MIA, -1.15, BED_EDGE_Z + 0.1, 0.62, 0.3, {expr: up > 0.5 ? 'neutral' : 'sleep', t}), sit: 1 - up, p: [-1.15 + 0.1 * up, (0.62 + 0.05 - sitHeight(MIA)) * (1 - up), BED_EDGE_Z + 0.1 + 0.35 * up]}); }
    if (n === 'miawalk' || n === 'dong2') {
      const c = n === 'miawalk' ? walker({who: MIA, a: [-1.05, 8.45], b: [0.4, 10.2], t0: 42.25, v: 0.62, expr: 'neutral'}, t) : {who: MIA, p: [0.4, 0, 10.2] as V3, ry: Math.atan2(1.45, 1.75), expr: 'scared' as const, t, look: t > 44.6 ? -1.0 : 0, nod: -0.1, blink: false};
      c.hands = {r: [-0.12, 0.62, 0.22], kr: 1}; people.push(c); const h = handW(c, 'handR'); extra = <WaterGlass p={[h[0], h[1] - 0.06, h[2]]} fill={0.0} />; }
    if (n === 'click') { const c: RobloxP = {who: MIA, p: MIA0, ry: 0.25, expr: 'scared', t, look: -0.4, blink: false, hands: {r: [-0.12, 0.62, 0.22], kr: 1}}; people.push(c); const h = handW(c, 'handR');
      extra = <><WaterGlass p={[h[0], h[1] - 0.06, h[2]]} fill={0.6} /><FaceKey n={n} cam={cam} i={t < 45.78 ? 0.6 : 1.2} at={[MIA0[0], 0.95, MIA0[2]]} /></>; }
    if (n === 'taken') { const k = sm((t - 46.25) / 0.45), curl = sm((t - 46.6) / 0.15), fall = sm((t - 46.72) / 0.25), yank = Math.pow(sm((t - 46.8) / 0.4), 1.4);
      hands.push({p: [-1.3, 0.05, lerp(7.6, 8.35, k) - 1.8 * yank], ry: 0.1, s: 1.2, crawl: k < 1 ? (t - 46.2) * 1.8 : 0, curl: 0.15 + 0.85 * curl, lift: 0.2, arm: 1.6});
      hands.push({p: [-0.55, 0.05, lerp(7.5, 8.2, sm((t - 46.35) / 0.45))], ry: -0.4, s: 1.3, crawl: (t - 46.35) * 1.6, lift: 0.5, arm: 1.6});
      extra = <><group position={[MIA0[0], 0, MIA0[2] - 1.9 * yank]} rotation={[1.4 * fall, 0, 0]}><Roblox c={{who: MIA, p: [0, 0, 0], ry: 0.25, expr: 'scared', look: -0.4 * (1 - fall), t, blink: false}} /></group>
        {t < 46.75 && <WaterGlass p={[MIA0[0] - 0.12, 0.52, MIA0[2] + 0.2]} fill={0.6} />}<FaceKey n={n} cam={cam} i={1.2} at={[MIA0[0], 0.9, MIA0[2]]} /></>; }
    if (n === 'glass') { const roll = sm((t - 47.25) / 0.6);
      extra = <><WaterGlass p={[-0.7 + 0.25 * roll, 0.035, 8.85 + 0.1 * roll]} rot={[0, 0, Math.PI / 2 + roll * 3]} fill={0.1} />
        <mesh position={[-0.9, 0.004, 8.75]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.18 + 0.12 * roll, 24]} /><meshStandardMaterial color="#3a4658" roughness={0.15} metalness={0.1} transparent opacity={0.5} /></mesh>
        <mesh position={[-1.2, 0.03, 8.5]} rotation={[0, 0.5, 0]}><boxGeometry args={[0.1, 0.06, 0.22]} /><meshStandardMaterial color="#ff9ec4" roughness={0.9} /></mesh>
        <pointLight position={[-0.5, 0.6, 9.4]} intensity={0.9} distance={2.5} decay={1.7} color="#b9c6e6" /></>; }
    // --- Dad's flashlight, Mom's phone
    if (n === 'dad') { const on = sputter(t, 48.85, 49.68);
      const c: RobloxP = {who: DAD, p: [0.5, 0, 11.6], ry: Math.PI + 0.25, expr: t > 49.7 ? 'scared' : 'worried', t, blink: true, look: Math.sin(t * 2) * 0.2, hands: {r: [-0.2, 1.2, 0.45], l: [0.15, 1.1, 0.35], k: 1}};
      people.push(c); const h = handW(c, 'handR'), h2 = handW(c, 'handL');
      extra = <><Flashlight p={[(h[0] + h2[0]) / 2, (h[1] + h2[1]) / 2 + 0.02, (h[2] + h2[2]) / 2]} rot={[0.12, c.ry, 0]} on={on} /><FaceKey n={n} cam={cam} i={0.8} at={[0.5, 1.9, 11.6]} /></>; }
    if (n === 'phone') { const on = sputter(t, 50.9, 51.3);
      const c: RobloxP = {who: MOM, p: [-0.3, 0, 11.3], ry: Math.PI - 0.2, expr: t > 51.3 ? 'scared' : 'worried', t, blink: true, nod: 0.25, hands: {r: [-0.05, 1.28, 0.32], kr: 1}};
      people.push(c); const h = handW(c, 'handR');
      extra = <><Phone p={[h[0], h[1] + 0.06, h[2] - 0.02]} rot={[-0.5, c.ry + Math.PI, 0]} on={on} /><FaceKey n={n} cam={cam} i={0.5} at={[-0.3, 1.7, 11.3]} /></>; }
    // --- except one: Sam hides under the duvet, the duck glows; crawls under the bed
    if (n === 'except') { extra = <><Lie who={SAM_PJ} head={[-2.15, 0.71, 7.43]} dir={Math.PI / 2} expr="worried" look={0.4} len={1.35} />
      <Duvet x0={-2.5} x1={-0.45} xa={-1.85} z={7.43} w={1.1} top={0.62} body={1} feetX={-0.75} a="#2b3d6b" b="#f2d36b" />
      <GlowDuck p={[-1.75, 0.82, 7.65]} ry={0.6} s={1.0} glow={0.9} light={2.4} dist={3.5} /></>; }
    if (n === 'crawl') { const k = sm((t - 57.65) / 1.5), z = lerp(9.35, 7.35, k);
      extra = <><group position={[-1.3, 0.16, z]} rotation={[0, Math.PI, 0]}><group rotation={[Math.PI / 2, 0, 0]}><Roblox c={{who: SAM_PJ, p: [0, 0, 0], ry: 0, expr: 'worried', t, arms: {flex: 2.9, abd: 0.15, elbow: 0.2}, nod: -0.9, walk: k * 4, stride: 0.5}} /></group></group>
        <GlowDuck p={[-1.3, 0.02, z - 1.45]} ry={Math.PI} s={1.0} glow={1} light={2.6} dist={3} /></>; }
    // --- through the window: the Lantern Man walks past outside, orange light sweeps the dark room
    if (n === 'window') { const wx = lerp(-4.8, 3.6, (t - 75.05) / 2.05);
      const lm: RobloxP = {who: LANTERN_MAN, p: [wx, 0, 5.3], ry: Math.PI / 2, walk: (wx + 4.8) / 0.72, stepLen: 0.72, stride: 0.8, expr: 'blank', t, hands: {r: [-0.22, 1.25, 0.18], kr: 0.55}};
      people.push(lm); const hp = handW(lm, 'handR');
      extra = <><HandLantern p={[hp[0], hp[1] + 0.02, hp[2]]} on={1} swing={Math.sin(t * 2.6) * 0.18} light={9} dist={8} s={1.3} />
        <Lie who={SAM_PJ} head={[-2.15, 0.71, 7.43]} dir={Math.PI / 2} expr="sleep" len={1.35} /><Duvet x0={-2.5} x1={-0.45} xa={-1.85} z={7.43} w={1.1} top={0.62} body={1} feetX={-0.75} a="#2b3d6b" b="#f2d36b" /></>; }
    return (<>{room}{hands.map((h, i) => <ShadowHand key={'h' + i} h={h} />)}<Folk c={people} />{extra}
      {(n === 'girl' || n === 'grab') && <FaceKey n={n} cam={cam} />}</>);
  }
  // ================================================================ the VOID under the bed (only the duck lights it)
  {
    const samP = VP(0, 0, 0), duckUp = ['butone', 'walkhome'].includes(n) ? 1 : 0;
    const sam: RobloxP = {who: SAM_PJ, p: samP, ry: Math.PI, expr: n === 'void' ? 'wow' : n === 'forever' ? 'worried' : n === 'shh' ? 'scared' : n === 'butone' ? 'smile' : 'wow', t, blink: true,
      look: n === 'void' ? Math.sin(t * 1.6) * 0.6 : n === 'lost' ? Math.sin(t) * 0.4 : 0, nod: n === 'shh' || n === 'lanternlight' ? -0.45 : 0,
      hands: duckUp ? {r: [-0.2, 1.6, 0.25], kr: sm((t - 87.85) / 0.5) * 0.9 + 0.1} : {r: [-0.12, 1.05, 0.3], kr: 1}};
    const dp = robloxPoint(sam, 'handR'), glow = n === 'butone' ? 0.7 + 0.3 * sm((t - 88.0) / 0.6) : 0.8, L = 3 + 3 * glow;
    const wideV = ['every', 'fortythree', 'nevertook'].includes(n);
    const holding = ['miasafe', 'tommy', 'twins', 'every', 'fortythree', 'holding', 'nevertook', 'hid'].includes(n);
    const awake = ['lost', 'eatslight', 'butone', 'walkhome', 'shh', 'lanternlight', 'pointup'].includes(n);
    let held: Held[] = holding ? HELD : [];
    if (n === 'miasafe' || n === 'hid') held = [HELD[0]]; if (n === 'tommy') held = HELD.slice(0, 2); if (n === 'twins') held = HELD.slice(0, 3);
    const curl = n === 'hid' ? 0.25 + 0.45 * sm((t - 83.45) / 0.5) : n === 'holding' ? 0.3 + 0.08 * Math.sin(t * 2.2) : 0.25;
    const stand: RobloxP[] = [];
    if (awake && n !== 'walkhome') LOST_KIDS.slice(0, 12).forEach((who, i) => { const a = -1.3 + i * 0.24, d = 2.2 + (i % 3) * 1.1;
      stand.push({who, p: VP(Math.sin(a) * d, 0, -Math.cos(a) * d - 0.4), ry: Math.atan2(-Math.sin(a), Math.cos(a)) + (n === 'butone' ? 0 : Math.sin(i * 2.3) * 0.6), expr: n === 'butone' ? 'wow' : n === 'shh' || n === 'lanternlight' ? 'scared' : 'worried', t: t + i, blink: true,
        nod: n === 'shh' || n === 'lanternlight' ? -0.5 : 0, look: n === 'lost' ? Math.sin(t * 1.3 + i) * 0.7 : 0}); });
    if (n === 'walkhome') LOST_KIDS.slice(0, 14).forEach((who, i) => { const w = walker({who, a: [-0.4 + (i % 2) * 0.8, -150 + 1.4 + i * 0.75], b: [-0.4 + (i % 2) * 0.8, -150 - 3 + i * 0.75], t0: 89.7, v: 0.9, expr: i % 3 ? 'smile' : 'wow'}, t); stand.push(w); });
    const samWalk = n === 'walkhome' ? walker({who: SAM_PJ, a: [0, -150 + 0.2], b: [0, -150 - 4.2], t0: 89.7, v: 0.9, expr: 'smile'}, t) : null;
    if (samWalk) { samWalk.hands = {r: [-0.2, 1.6, 0.25], kr: 1}; }
    const S = samWalk ?? sam, dpp = samWalk ? robloxPoint(samWalk, 'handR') : dp;
    const point: HandP | null = n === 'pointup' || n === 'shh' ? {p: VP(0.9, 0.2 + 1.5 * sm((t - 71.6) / 0.6), -1.4), ry: 0, rx: -Math.PI / 2 + 0.15, s: 2.6, curl: 0.95, curls: [-1.0, 0, 0, 0], thumbCurl: 0.9, arm: 3, rimK: 1.8} : null;
    const eatK = n === 'eatslight' ? sm((t - 86.3) / 1.0) : 0;
    return (<>
      <Dust c={VP(0, 1, -3)} rad={9} t={t} o={0.35} />
      <directionalLight position={VP(-6, 10, 8)} intensity={0.35} color="#7a88a8" />
      {n !== 'lanternlight' && <Folk c={[S]} />}
      {n !== 'lanternlight' && <GlowDuck p={[dpp[0], dpp[1] - 0.06, dpp[2] + 0.02]} ry={S.ry} s={1.0} glow={wideV ? 0.45 : glow} light={L} dist={n === 'forever' ? 4 : 9} />}
      {holding && <directionalLight position={VP(4, 9, 10)} intensity={wideV ? 0.7 : 0.4} color="#a8c0a0" />}
      {held.map((h) => <HoldingHand key={h.who} h={h} t={t} lit={wideV || n === 'twins' || n === 'tommy' ? 2.6 : 0} curl={h.who === 'mia' ? curl : 0.25 + (n === 'holding' ? 0.08 * Math.sin(t * 2.2 + h.hand[0]) : 0)} />)}
      {holding && <pointLight position={VP(-1.0, 2.5, -1.0)} intensity={2.5} distance={10} decay={1.5} color="#cfe8a0" />}
      <Folk c={stand} />
      {point && <ShadowHand h={point} />}
      {n === 'eatslight' && <><Candle p={VP(-3.5, 0.0, 1.0)} flame={1 - eatK} t={t} /><DarkBlob p={VP(-3.5, 0.12, 1.0)} k={eatK} size={0.12} dir={1.2} t={t} />
        <mesh position={VP(-3.5, -0.01, 1.0)} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.3, 24]} /><meshStandardMaterial color="#141416" roughness={0.9} /></mesh></>}
      {n === 'lanternlight' && <>
        <pointLight position={VP(lerp(-4, 4, sm((t - 73.6) / 1.3)), 4.5, -3)} intensity={16 * Math.sin(Math.PI * cl((t - 73.5) / 1.5))} distance={12} decay={1.3} color="#ffa040" /></>}
    </>);
  }
};

/** last 1.2 s: fade to black */
export const SetAfter: React.FC<P> = ({f, cam}) => {
  const t = f / 30, k = sm((t - 100.4) / 1.1);
  const m = React.useMemo(() => new THREE.MeshBasicMaterial({color: '#000000', transparent: true, opacity: 0, depthTest: false, depthWrite: false, side: THREE.BackSide, fog: false}), []);
  m.opacity = k; if (k <= 0) return null;
  return <mesh position={[cam.x, cam.y, cam.z]} material={m} renderOrder={999}><sphereGeometry args={[0.5, 16, 12]} /></mesh>;
};
