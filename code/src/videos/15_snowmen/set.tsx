// 15 THE SNOWMEN v1 (2026-12-12) - Hollyridge, Holly Lane in deep winter. Every house has a snowman guard.
// One set per beat; the drone camera (takes.ts CAMPATH) flies through them.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Hollyridge, SnowGround, HollyDoors, SnowCars, Pines, Mountains, WinterSky, ChimneySmoke, Snowfall, LAMPS, KidRoom, lotById, lotW, winSlots, windowStand, type SkyMode, type HLot, type V3} from '../../engine/kits/snowmen/town';
import {Snowman, SnowBall, SnowTrail, SlushPile, Shovel, Drip, snowEyes, type SnowP} from '../../engine/kits/snowmen/snowman';
import {Roblox, type RExpr, type RobloxP} from '../../engine/chars/roblox';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {FOLK, FROST, LEO, LEO_PJ, LEO_SMALL, MIA_PJ, MIA_FROST, MOM, GRANDPA, TWIN_A, TWIN_B, BAKER, PIKE, MAYOR} from './cast';
import {SHOT_REAL as R} from './timeline';
import {ENV, SHP} from './lips';
import * as Q from './places';
import {YARD_Y as Y0} from '../../engine/kits/snowmen/town';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'snowmen/voice_v1.wav', bed: null};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const PI = Math.PI;
/** lip sync from the voice (lips.ts, 100 Hz): talk 0..1 + mouth shape */
export const lip = (t: number): {talk: number; mouthShape?: 'o' | 'e' | 'm'} => { const i = Math.max(0, Math.min(ENV.length - 1, Math.round(t * 100))), v = (ENV.charCodeAt(i) - 48) / 40;
  let sh = '.'; for (let k = i; k >= 0 && k > i - 40; k--) if (SHP[k] !== '.') { sh = SHP[k]; break; }
  return {talk: Math.max(0, Math.min(1, v)), mouthShape: sh === 'o' ? 'o' : sh === 'e' ? 'e' : sh === 'm' ? 'm' : undefined}; };
const SKY: Record<string, SkyMode> = {hrday: 'day', hrdawn: 'dawn', hrdusk: 'dusk', hrnight: 'night', hrroom: 'night'};
/** the whole town for a time of day */
const Town: React.FC<{t: number; tod: Tod; cam: THREE.Vector3; doors?: (L: HLot) => number}> = ({t, tod, cam, doors}) => {
  const night = tod === 'hrnight', dusk = tod === 'hrdusk', dark = night || dusk;
  return <><SnowGround /><Hollyridge lit={night ? 1.25 : dusk ? 1.0 : 0.45} lamps={night ? 1 : dusk ? 0.8 : 0} bulbs={night ? 1 : dusk ? 0.85 : 0.35} />
    <HollyDoors open={doors} /><SnowCars /><Pines /><Mountains /><WinterSky mode={SKY[tod] ?? 'day'} cam={cam} />
    <ChimneySmoke t={t} cam={cam} col={dark ? '#8a94aa' : '#dfe3ea'} op={dark ? 0.35 : 0.45} />
    {dark && LAMPS.filter((p) => Math.abs(p[0] - cam.x) < 60).map((p, i) => <pointLight key={i} position={[p[0], 4.0, p[2]]} intensity={night ? 14 : 8} distance={16} decay={1.5} color="#ffcf8a" />)}</>;
};
/** every yard's guard (the hook night: they turn and go in) */
const Guards: React.FC<{t: number; skip?: string[]; cam: THREE.Vector3; near?: number}> = ({t, skip = [], cam, near = 140}) => <>{Q.GUARDS.map((g, i) => {
  if (skip.includes(g.L.id) || Math.abs(g.spot[0] - cam.x) > near) return null; const s = Q.guardAt(g, t); if (s.gone) return null;
  return <Snowman key={i} c={{...s, blink: blinkOf(t, i)}} />; })}</>;
/** a slow, rare blink for snowmen (eyes squeeze shut ~0.15 s every 5-9 s) */
const blinkOf = (t: number, i: number) => { const per = 5 + Q.rnd(i + 31) * 4, u = ((t + Q.rnd(i) * per) % per); return u < 0.15 ? Math.sin(u / 0.15 * PI) : 0; };
const PORCH_LEO: V3 = [Q.LEO.x - 0.9, 2.6, Q.LEO.fz - 1.2];
const BUILD: [string, number][] = [['S-52', 0], ['S-65', 1], ['S-78', 2]];
/** b_build: families building snowmen in the south yards (a kid rolls the bottom ball, a dad sets the middle on, a girl gives it a nose) */
const Builders: React.FC<{t: number}> = ({t}) => { const u = t - R.b_build, o: React.ReactNode[] = [];
  BUILD.forEach(([id, mode], k) => { const g = Q.guardOf(id), L = g.L, sp = g.spot, sd = g.side;
    if (mode === 0) {   // a kid rolls the bottom ball toward the spot
      const d = Math.min(3.6, 0.85 * u + 0.4), dir = PI / 2, bp: V3 = [sp[0] - (3.6 - d), Y0, sp[2] - L.side * 0.9], r = 0.3 + d * 0.055;
      o.push(<SnowBall key={'b' + k} p={bp} r={r} dir={dir} roll={d} seed={L.idx} />);
      const kp: V3 = [bp[0] - Math.sin(dir) * (r + 0.55), Y0, bp[2]];
      o.push(<Roblox key={'k' + k} c={{who: FOLK[(k * 5 + 2) % FOLK.length], p: kp, ry: dir, t, walk: d / 0.45, stepLen: 0.45, stride: 1, lean: 0.35, expr: 'grin', blink: true,
        hands: {l: [bp[0] - Math.sin(dir) * r * 0.75 + Math.cos(dir) * 0.22, Y0 + r * 1.1, bp[2] - Math.sin(dir) * 0.22], r: [bp[0] - Math.sin(dir) * r * 0.75 - Math.cos(dir) * 0.22, Y0 + r * 1.1, bp[2] + Math.sin(dir) * 0.22], k: 1, space: 'world'}}} />);
    } else if (mode === 1) {   // dad lifts the middle ball onto the bottom one
      const lift = Q.sm((u - 0.6) / 1.4), mp: V3 = [sp[0] + 0.9 * (1 - lift), Y0 + 0.5 * (1 - lift) + lift * 0.92 * g.s, sp[2]];
      o.push(<Snowman key={'s' + k} c={{p: sp, ry: L.ry + PI, s: g.s, kind: 'classic', seed: g.seed, parts: 1, t}} />);
      o.push(<SnowBall key={'m' + k} p={[mp[0], mp[1] - Y0 * (1 - lift), mp[2]]} r={0.32 * g.s} seed={L.idx + 3} />);
      const hp: V3 = [mp[0] + 0.55, Y0, mp[2] + 0.35 * sd];
      o.push(<Roblox key={'d' + k} c={{who: FOLK[(k * 7) % FOLK.length], p: hp, ry: -PI / 2, t, expr: 'smile', lean: 0.25 * (1 - lift), blink: true,
        hands: {l: [mp[0] + 0.12, mp[1] + 0.3, mp[2] - 0.25], r: [mp[0] + 0.12, mp[1] + 0.3, mp[2] + 0.25], k: 1, space: 'world'}}} />);
    } else {   // finished: a girl presses on the carrot nose, her mom watches
      o.push(<Snowman key={'s' + k} c={{p: sp, ry: L.ry + PI, s: g.s, kind: 'classic', seed: g.seed, scarf: g.scarf, hat: g.hat, hatCol: g.hatCol, t, nose: u > 1.6}} />);
      const gp: V3 = [sp[0] + 0.15, Y0, sp[2] - sd * 0.85 * -1];
      o.push(<Roblox key={'g' + k} c={{who: FOLK[3], p: [sp[0] + 0.1, Y0, sp[2] + sd * 0.95], ry: sd > 0 ? PI : 0, t, expr: 'grin', blink: true, nod: -0.2,
        hands: u < 1.6 ? {r: [sp[0], Y0 + 1.55 * g.s, sp[2] + sd * 0.35], k: 1, space: 'world'} : undefined, wave: u > 2.0 ? 0.6 : 0, waveT: t}} />);
      void gp; o.push(<Roblox key={'w' + k} c={{who: FOLK[1], p: [sp[0] + 1.9, Y0, sp[2] + sd * 1.4], ry: sd > 0 ? PI + 0.7 : -0.7, t, expr: 'smile', blink: true}} />);
    } });
  return <>{o}</>; };

/** guards by phase: day (a..e: they creep), night (f: turn, walk in), new (g..: neighbours' hats) */
const DayGuards: React.FC<{t: number; cam: THREE.Vector3; skip?: string[]; near?: number; over?: (g: Q.Guard) => Partial<SnowP> | null}> = ({t, cam, skip = [], near = 120, over}) => <>{Q.GUARDS.map((g, i) => {
  if (skip.includes(g.L.id) || Math.abs(g.spot[0] - cam.x) > near) return null; const o = over?.(g); return <Snowman key={i} c={{...Q.dayGuard(g, t), blink: blinkOf(t, i), ...(o ?? {})}} />; })}</>;
const NightGuards: React.FC<{t: number; cam: THREE.Vector3; skip?: string[]; near?: number}> = ({t, cam, skip = [], near = 120}) => <>{Q.GUARDS.map((g, i) => {
  if (skip.includes(g.L.id) || Math.abs(g.spot[0] - cam.x) > near) return null; const s = Q.nightGuard(g, t); if (s.gone) return null; return <Snowman key={i} c={{...s, blink: blinkOf(t, i)}} />; })}</>;
const NewGuards: React.FC<{t: number; cam: THREE.Vector3; skip?: string[]; near?: number; over?: (g: Q.Guard) => Partial<SnowP> | null}> = ({t, cam, skip = [], near = 120, over}) => <>{Q.GUARDS.map((g, i) => {
  if (skip.includes(g.L.id) || Math.abs(g.spot[0] - cam.x) > near) return null; const o = over?.(g); return <Snowman key={i} c={{...Q.newGuard(g, t), blink: blinkOf(t, i + 7), ...(o ?? {})}} />; })}</>;
/** a character lying on its back; head toward local +z of the group */
const Lying: React.FC<{p: V3; c: Omit<RobloxP, 'p' | 'ry'>; ry?: number}> = ({p, c, ry = 0}) => <group position={p} rotation={[0, ry, 0]}><group rotation={[-PI / 2, 0, 0]}><group rotation={[0, 0, PI / 2]}>
  <Roblox c={{...c, p: [0, 0, 0], ry: 0} as RobloxP} /></group></group></group>;
const ML = Q.LEO, MM = Q.MIA, PS = Q.guardOf('leo').spot, MS = Q.guardOf('mia').spot;
const LEOWIN = windowStand(ML, Q.LEO_WIN, 0.45), MIAWIN = windowStand(MM, Q.MIA_WIN, 0.45);
/** Leo's + Mia's bedrooms (upstairs, facing each other) */
const LeoRoom: React.FC<{lamp?: number}> = ({lamp = 1}) => <KidRoom L={ML} slot={Q.LEO_WIN} paper={['#7a96c0', '#8aa6cc']} lamp={lamp} bedSide={1} />;
const MiaRoom: React.FC<{lamp?: number; children?: React.ReactNode}> = ({lamp = 1, children}) => <KidRoom L={MM} slot={Q.MIA_WIN} paper={['#e8b8c8', '#f0c8d4']} lamp={lamp} bedSide={1}>{children}</KidRoom>;
/** Mia's bed (local to her KidRoom group): the bed's centre top */
const miaBed = (): V3 => { const s = winSlots(MM.w)[Q.MIA_WIN], Wd = s.ww + 1.5, zf = -MM.d / 2 + 0.16, D = 3.3; return [s.lx + (Wd / 2 - 0.55), 3.52 + 0.58, zf + D - 1.1]; };
const at = (L: HLot, lx: number, lz: number, y = Y0): V3 => lotW(L, lx, y, lz);
const face = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const talkOf = (t: number, k = 1) => { const l = lip(t); return {talk: l.talk * k, mouthShape: l.mouthShape}; };
const wordT = (re: RegExp, t0: number) => Q.wordAt(re, t0);
/** people hurrying home at dusk (b_night) */
const HOME: Q.Walk[] = [{L: lotById('N-13'), from: [-17.5, 0.12, 5.4], t0: R.b_night - 0.4, v: 2.4}, {L: lotById('twins'), from: [21.5, 0.12, 5.6], t0: R.b_night + 0.2, v: 2.6},
  {L: lotById('N13'), from: [7.5, 0.12, 5.2], t0: R.b_night - 0.1, v: 2.5}, {L: ML, from: [-4.0, 0.12, 5.5], t0: R.b_night + 0.6, v: 2.3}];
const MOM_ROUTE: Q.Walk = {L: ML, from: at(ML, 0, -ML.d / 2 - 4.2), t0: 0, v: 1};

export const SetBefore: React.FC<P> = ({f, cam, tod}) => {
  const t = f / 30, n = shotAt(f).name, T = R[n] ?? 0;
  const town = (doors?: (L: HLot) => number) => <Town t={t} tod={tod} cam={cam} doors={doors} />;
  switch (n) {
    // ---------------------------------------------------------------- THE HOOK
    case 'a_town': return <>{town()}<Guards t={t} cam={cam} /></>;
    case 'a_turn': case 'a_inside': case 'a_puddle': return <>{town((L) => Q.doorOpen(L, t))}<Guards t={t} cam={cam} />
      <pointLight position={PORCH_LEO} intensity={5} distance={9} decay={1.6} color="#ffcf8a" /></>;
    // ---------------------------------------------------------------- b: the rule
    case 'b_build': return <>{town()}<Builders t={t} /><Guards t={0} cam={cam} skip={BUILD.map((b) => b[0])} /></>;
    case 'b_guard': { const g = Q.guardOf('S-13'), kid: V3 = [g.spot[0] + 0.85, Y0, g.spot[2] + 0.55];
      return <>{town()}<DayGuards t={0} cam={cam} />
        <Roblox c={{who: FOLK[8], p: kid, ry: face(kid, g.spot), t, expr: 'smile', blink: true, hands: {r: [g.spot[0] + 0.32, Y0 + 0.95, g.spot[2] + 0.3], k: Q.sm((t - T - 0.3) / 0.4), space: 'world'}}} /></>; }
    case 'b_rule': return <>{town()}<DayGuards t={0} cam={cam} near={200} /></>;
    case 'b_night': { const walkers = HOME.map((w, i) => { const s = Q.walkAt(w, t); if (s.gone) return null;
        return <Roblox key={i} c={{who: [FOLK[0], FOLK[3], FOLK[7], MOM][i], p: s.p, ry: s.ry, t, walk: s.d / 0.62, stepLen: 0.62, stride: s.moving ? 1.25 : 0, expr: 'worried', blink: true, look: 0.2 * Math.sin(t * 2 + i)}} />; });
      return <>{town((L) => { const w = HOME.find((q) => q.L === L); return w ? Q.walkDoor(w, t) : 0; })}<DayGuards t={0} cam={cam} />{walkers}</>; }
    // ---------------------------------------------------------------- c: everybody's snowman is different
    case 'c_all': return <>{town()}<DayGuards t={0} cam={cam} /></>;
    case 'c_baker': { const g = Q.guardOf('bakery'), door = at(g.L, 0.6, -g.L.d / 2 - 0.6, 0.5);
      return <>{town()}<DayGuards t={0} cam={cam} /><Roblox c={{who: BAKER, p: door, ry: face(door, g.spot), t, expr: 'laugh', blink: true, look: 0.15 * Math.sin(t * 2.2)}} /></>; }
    case 'c_mayor': { const g = Q.guardOf('hall'), m = at(g.L, -3.2, -g.L.d / 2 - 1.2), m2 = at(g.L, 4.0, -g.L.d / 2 - 5.2);
      return <>{town()}<DayGuards t={0} cam={cam} /><Roblox c={{who: MAYOR, p: m2, ry: g.L.ry + PI - 0.5, t, expr: 'grin', blink: true, nod: -0.5}} />
        <Roblox c={{who: FOLK[5], p: m, ry: face(m, g.spot), t, expr: 'wow', nod: -0.6, blink: true}} /></>; }
    case 'c_twins': { const g = Q.guardOf('twins'), a = at(g.L, -1.3, -g.L.d / 2 - g.L.yard * 0.68 - 1.1), b = at(g.L, 1.5 + g.spot[0] - g.L.x, -g.L.d / 2 - g.L.yard * 0.68 - 1.1);
      const ph = Math.floor((t - T) / 0.55) % 2, wob = Math.abs(Math.sin((t - T) * 11));
      return <>{town()}<DayGuards t={0} cam={cam} over={(q) => q === g ? {talk: ph ? 0 : 0.8 * wob, talk2: ph ? 0.8 * wob : 0} : null} />
        <Roblox c={{who: TWIN_A, p: a, ry: face(a, b), t, expr: 'angry', blink: true, talk: ph ? 0 : 0.5 * wob}} /><Roblox c={{who: TWIN_B, p: b, ry: face(b, a), t, expr: 'angry', blink: true, talk: ph ? 0.5 * wob : 0}} /></>; }
    case 'c_pike': { const g = Q.guardOf('pike'), ts = wordT(/^step/, T), x = Math.min(g.spot[0] - 1.6, -33.2 + (t - T) * 1.15), onLawn = Q.sm((t - ts + 0.3) / 0.35), back = Q.sm((t - ts - 0.55) / 0.4);
      const kid: V3 = [x, onLawn > 0 ? Y0 : 0.12, -5.7 - 1.1 * onLawn + 1.1 * back], pk = at(g.L, 1.1, -g.L.d / 2 - 2.6, 0.5);
      return <>{town()}<DayGuards t={0} cam={cam} over={(q) => q === g ? {lookAt: kid, nod: 0.1} : null} />
        <Roblox c={{who: FOLK[2], p: kid, ry: onLawn > 0.5 && back < 0.5 ? PI + 0.4 : PI / 2, t, walk: (t - T) * 1.15 / 0.5, stepLen: 0.5, stride: back > 0.1 && back < 0.95 ? 1 : (onLawn > 0.5 ? 0 : 1), expr: onLawn > 0.6 ? 'scared' : 'smile', blink: true}} />
        <Roblox c={{who: PIKE, p: pk, ry: g.L.ry + PI - 0.35, t, expr: 'angry', blink: true, hands: {l: [-0.28, 1.0, 0.05], r: [0.28, 1.0, 0.05], k: 1}}} /></>; }
    // ---------------------------------------------------------------- d: Leo and the Puddle
    case 'd_leo': case 'd_ugly': case 'i_worst': { const p: V3 = [1.5, Y0, 7.3], ug = n === 'd_ugly' ? Q.sm((t - wordT(/^ugliest/, T) + 0.4) / 0.5) : 0;
      return <>{town()}<DayGuards t={0} cam={cam} />
        <Roblox c={{who: LEO, p, ry: PI - 0.5 * ug + (n === 'i_worst' ? 0.15 : 0), t, expr: n === 'i_worst' ? 'worried' : n === 'd_ugly' ? 'smile' : 'grin', blink: true, look: 0.25 * ug, ...talkOf(t)}} /></>; }
    case 'd_tiny': return <>{town()}<DayGuards t={0} cam={cam} /><Drip p={[PS[0] + 0.05, 0.62, PS[2] - 0.32]} t={t} ground={Y0} /></>;
    case 'd_grandpa': case 'd_said': case 'd_never': { const fb = n === 'd_grandpa', gp: V3 = fb ? [PS[0] - 0.5, Y0, PS[2] + 0.72] : [PS[0] - 0.95, Y0, PS[2] - 0.55], kid: V3 = fb ? [PS[0] + 0.55, Y0, PS[2] + 0.2] : [PS[0] + 0.75, Y0, PS[2] - 0.7];
      const lift = n === 'd_grandpa' ? Q.sm((t - T - 0.3) / 1.1) : 1, head: V3 = n === 'd_grandpa' ? [PS[0] - 0.25 + 0.25 * lift, Y0 + 1.1 - 0.23 * lift, PS[2] + 0.35 - 0.45 * lift] : [PS[0], Y0 + 0.87, PS[2] - 0.1];
      return <>{town()}<DayGuards t={0} cam={cam} skip={['leo']} />
        <Snowman c={{p: PS, ry: PI, kind: 'puddle', t, seed: Q.guardOf('leo').seed, scarf: n === 'd_grandpa' ? null : '#a83a2a', parts: n === 'd_grandpa' && lift < 0.98 ? 2 : 3}} />
        {n === 'd_grandpa' && lift < 0.98 && <SnowBall p={[head[0], head[1] - 0.2, head[2]]} r={0.2} seed={77} />}
        <Roblox c={{who: GRANDPA, p: gp, ry: n === 'd_never' ? face(gp, kid) : face(gp, PS), t, expr: 'smile', blink: true, nod: n === 'd_never' ? 0.3 : -0.2,
          hands: n === 'd_grandpa' ? {l: [head[0] - 0.2, head[1] - 0.22, head[2] + 0.08], r: [head[0] + 0.2, head[1] - 0.22, head[2] + 0.08], k: 1 - Q.sm((t - T - 1.4) / 0.3), space: 'world'} : undefined,
          ...(n === 'd_never' ? talkOf(t) : {})}} />
        <Roblox c={{who: LEO_SMALL, p: kid, ry: n === 'd_grandpa' ? face(kid, PS) : face(kid, gp), t, expr: n === 'd_never' ? 'wow' : 'grin', blink: true, nod: -0.25}} /></>; }
    case 'd_school': { const L = lotById('school'), lp: V3 = [L.x + 0.5, 0.12, 5.4];
      return <>{town()}<DayGuards t={0} cam={cam} /><Roblox c={{who: LEO, p: lp, ry: PI + 0.3, t, expr: 'sad', nod: 0.35, blink: true}} />
        {[[-1.4, 0.7], [-1.9, -0.4], [1.5, 0.9], [2.1, -0.2], [0.4, 1.7]].map(([dx, dz], i) => { const p: V3 = [lp[0] + dx, 0.12, lp[2] + dz - 0.4];
          return <Roblox key={i} c={{who: FOLK[[2, 3, 8, 9, 12][i]], p, ry: face(p, lp), t: t + i, expr: 'laugh', blink: true, look: 0.1 * Math.sin(t * 3 + i),
            hands: i % 2 === 0 ? {r: [lp[0], 1.0, lp[2]], k: 1, space: 'world'} : undefined}} />; })}</>; }
    case 'd_mom': { const mp: V3 = [PS[0] + 1.3, Y0, PS[2] - 0.9], lp: V3 = [PS[0] + 0.62, Y0, PS[2] - 0.42], up = Q.sm((t - wordT(/^knock/, T) + 0.3) / 0.4);
      const grip: V3 = [mp[0] - 0.12, 1.0 + 0.12 * up, mp[2] - 0.12], blade: V3 = [mp[0] - 0.55 - 0.25 * up, 0.25 + 1.15 * up, mp[2] + 0.05 - 0.35 * up];
      return <>{town()}<DayGuards t={0} cam={cam} /><Shovel grip={grip} blade={blade} />
        <Roblox c={{who: MOM, p: mp, ry: face(mp, PS), t, expr: 'angry', blink: true, hands: {l: grip, r: [grip[0] + (blade[0] - grip[0]) * 0.35, grip[1] + (blade[1] - grip[1]) * 0.35, grip[2]], k: 1, space: 'world'}}} />
        <Roblox c={{who: LEO, p: lp, ry: face(lp, mp), t, expr: 'scared', blink: true, nod: -0.3, hands: {l: [-0.45, 1.1, 0.2], r: [0.45, 1.1, 0.2], k: up}}} /></>; }
    case 'd_joke': { const tw = wordT(/^wasn/, T) - 0.2, k = Q.sm((t - tw) / 0.5);
      return <>{town()}<NightGuards t={0} cam={cam} /><LeoRoom lamp={0.7} />
        <Roblox c={{who: LEO_PJ, p: LEOWIN.p, ry: LEOWIN.ry, t, expr: k > 0.5 ? 'scared' : 'neutral', blink: true, nod: 0.25}} />
        <Snowman c={{...Q.nightGuard(Q.guardOf('mia'), 0), lookAt: k > 0 ? LEOWIN.p : null, headTurn: 0, nod: 0.35 * k, blink: 0}} /></>; }
    // ---------------------------------------------------------------- e: every morning a little closer
    case 'e_closer': case 'e_steps': case 'e_ours': case 'e_melt': return <>{town()}<DayGuards t={t} cam={cam} />
      {n === 'e_melt' && <Drip p={[PS[0] + 0.05, 0.62, PS[2] - 0.32]} t={t} ground={Y0} />}</>;
    case 'e_prints': case 'e_noses': return <>{town()}<DayGuards t={t} cam={cam} />
      {Q.GUARDS.filter((g) => g.kind !== 'puddle' && g.kind !== 'mayor' && Math.abs(g.spot[0] - cam.x) < 60).map((g, i) => <SnowTrail key={i} a={g.spot} b={Q.creepPos(g, 0.82)} k={0.9} r={0.28} />)}</>;
    // ---------------------------------------------------------------- f: the longest night
    case 'f_night': case 'f_midnight': case 'f_walk': case 'f_doors': return <>{town((L) => Q.nightDoor(L, t))}<NightGuards t={t} cam={cam} /></>;
    case 'f_mia': { const tw = wordT(/^waved/, T) - 0.15, w = Q.sm((t - tw) / 0.3);
      return <>{town()}<NightGuards t={0} cam={cam} /><LeoRoom lamp={0.5} /><MiaRoom lamp={1} />
        <Roblox c={{who: LEO_PJ, p: LEOWIN.p, ry: LEOWIN.ry, t, expr: 'smile', blink: true, wave: Q.sm((t - tw - 0.5) / 0.3) * 0.8, waveT: t}} />
        <Roblox c={{who: MIA_PJ, p: MIAWIN.p, ry: MIAWIN.ry, t, expr: 'grin', blink: true, wave: w, waveT: t}} /></>; }
    case 'f_lean': { const b = miaBed(), ln = Q.sm((t - wordT(/^leaned/, T) + 0.2) / 1.0), sp: V3 = [b[0] - 1.05, 3.52, b[2] + 0.1];
      return <>{town()}<NightGuards t={0} cam={cam} /><MiaRoom lamp={0.35}>
        <Lying p={[b[0], b[1] + 0.05, b[2] + 0.2]} ry={PI / 2} c={{who: MIA_PJ, t, expr: 'sleep', blink: false}} />
        <Snowman c={{p: sp, ry: PI / 2, kind: 'classic', s: 0.9, t, seed: Q.guardOf('mia').seed, lean: 0.55 * ln, nod: -0.25 * ln, arms: 'reach', reach: ln}} /></MiaRoom></>; }
    // ---------------------------------------------------------------- g: this morning
    case 'g_yards': case 'g_scarves': return <>{town()}<NewGuards t={t} cam={cam} near={160} /></>;
    case 'g_pink': { const tb = wordT(/^blinked/, T); return <>{town()}<NewGuards t={t} cam={cam} over={(g) => g.L.id === 'mia' ? {blink: Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - tb) / 0.35)) * PI)), lookAt: LEOWIN.p, nod: 0.25} : null} /></>; }
    case 'g_mia': { const tw = wordT(/^waved/, T), w = Q.sm((t - tw + 0.1) / 1.2);
      return <>{town()}<NewGuards t={t} cam={cam} /><MiaRoom lamp={0} /><LeoRoom lamp={0} />
        <Roblox c={{who: LEO_PJ, p: LEOWIN.p, ry: LEOWIN.ry, t, expr: 'scared', blink: true}} />
        <Roblox c={{who: MIA_FROST, p: MIAWIN.p, ry: MIAWIN.ry, t: T + (t - T) * 0.35, expr: 'blank', blink: false, wave: w, waveT: T + (t - T) * 0.45, look: 0}} /></>; }
    // ---------------------------------------------------------------- h: they were waiting to move in
    case 'h_wait': return <>{town()}<NewGuards t={t} cam={cam} />
      {Q.MAIN.filter((L) => L.row === 'ms' && Math.abs(L.x - cam.x) < 40 && L.id !== 'hall').flatMap((L, i) => [2, 3].map((slot) => { const w = windowStand(L, slot, 0.32), k = i * 2 + slot;
        return <Roblox key={k} c={{who: FROST[k % FROST.length], p: w.p, ry: w.ry, t: 0, expr: 'blank', blink: false, look: 0.15 * Math.sin(k * 1.7)}} />; }))}</>;
    case 'h_ours': { const g = Q.guardOf('leo'); return <>{town()}<NewGuards t={t} cam={cam} over={(q) => q === g ? {melt: 0.45, arms: 'down'} : null} /><SnowTrail a={g.spot} b={Q.puddleAfter()} k={0.8} r={0.22} /></>; }
    // ---------------------------------------------------------------- i: what Mom did
    case 'i_mom': { const w: Q.Walk = {...MOM_ROUTE}; const d = Math.max(0, (t - T) * 1.35), P = [...Q.walkPath(w)].reverse().slice(1), a = Q.along(P, d + 1.6), p = a.p;
      const grip: V3 = [p[0] + Math.sin(a.dir) * 0.3, 1.2, p[2] + Math.cos(a.dir) * 0.3], blade: V3 = [grip[0] + Math.sin(a.dir) * 0.3 - 0.2, 0.5, grip[2] + Math.cos(a.dir) * 0.3];
      return <>{town((L) => L === ML ? 1.3 * (1 - Q.sm((t - T - 0.9) / 0.6)) : 0)}<DayGuards t={0} cam={cam} /><Shovel grip={grip} blade={blade} />
        <Roblox c={{who: MOM, p, ry: a.dir, t, walk: d / 0.6, stepLen: 0.6, stride: 1, expr: 'angry', blink: true, hands: {r: grip, k: 1, space: 'world'}}} /></>; }
    case 'i_said': { const mp: V3 = [PS[0] + 1.3, Y0, PS[2] - 0.7], lp: V3 = [PS[0] - 1.1, Y0, PS[2] - 1.3];
      return <>{town()}<DayGuards t={0} cam={cam} /><Shovel grip={[mp[0] + 0.5, 1.15, mp[2] + 0.4]} blade={[mp[0] + 0.62, 0.15, mp[2] + 0.5]} />
        <Roblox c={{who: MOM, p: mp, ry: face(mp, lp), t, expr: 'angry', blink: true, hands: {l: [-0.3, 1.0, 0.05], r: [0.3, 1.0, 0.05], k: 1}, ...talkOf(t)}} />
        <Roblox c={{who: LEO, p: lp, ry: face(lp, mp), t, expr: 'sad', nod: -0.3, blink: true}} /></>; }
    case 'i_new': case 'i_looking': case 'j_ugly': { const night = n !== 'i_new', mp: V3 = [PS[0] + 1.6, Y0, PS[2] - 0.6], lp: V3 = [PS[0] - 1.5, Y0, PS[2] - 1.4];
      const up = n === 'i_looking' ? Q.sm((t - wordT(/^looking/, T) + 0.3) / 0.9) : n === 'j_ugly' ? 1 : 0, snap = n === 'j_ugly' ? Q.sm((t - wordT(/^ugly/, T) + 0.05) / 0.22) : 0;
      const camP: V3 = [cam.x, cam.y, cam.z];
      return <>{town()}<DayGuards t={0} cam={cam} skip={['leo']} />
        <Snowman c={{p: PS, ry: night ? 0 : PI, kind: 'perfect', s: 1.32, t, seed: 91, scarf: '#2a2a34', hat: 'top', nod: night ? 0.45 * up * (1 - snap) : 0, lookAt: snap > 0.5 ? camP : null, blink: 0}} />
        <SlushPile p={[PS[0] - 1.35, Y0, PS[2] + 0.35]} ry={0.7} scarf="#a83a2a" />
        {n === 'i_new' && <><Roblox c={{who: MOM, p: mp, ry: face(mp, PS) + 0.5, t, expr: 'grin', blink: true, hands: {r: [PS[0] + 0.65, 1.6, PS[2] - 0.2], k: 1, space: 'world'}}} />
          <Roblox c={{who: LEO, p: lp, ry: face(lp, PS), t, expr: 'scared', nod: -0.45, blink: true}} /></>}
        {night && <><LeoRoom lamp={1} />{n === 'j_ugly' && <pointLight position={[LEOWIN.p[0] - 0.3, 4.6, LEOWIN.p[2] - 0.4]} intensity={0.8} distance={2.6} decay={2} color="#d8e0ff" />}<Roblox c={{who: LEO_PJ, p: n === 'j_ugly' ? [LEOWIN.p[0] - 0.3, LEOWIN.p[1], LEOWIN.p[2]] : LEOWIN.p, ry: LEOWIN.ry, t, expr: n === 'j_ugly' ? 'worried' : 'scared', blink: true, nod: 0.35, ...(n === 'j_ugly' ? talkOf(t) : {})}} /></>}</>; }
    default: return <>{town()}<DayGuards t={0} cam={cam} /></>;
  }
};
void snowEyes; void MOM_ROUTE;
void (null as unknown as RExpr); void (null as unknown as SnowP);
const CamFill: React.FC<{cam: THREE.Vector3; k?: number}> = ({cam, k = 1}) => <pointLight position={[cam.x, cam.y + 3.0, cam.z]} intensity={3.4 * k} distance={16} decay={1.2} color="#e8eef8" />;
export const SetAfter: React.FC<P> = ({f, cam, tod}) => { const t = f / 30, n = shotAt(f).name, night = tod === 'hrnight';
  const fall = n === 'b_build' ? 0.6 : n.startsWith('d_') || n.startsWith('i_') ? 0.5 : 1;
  return <><Snowfall t={t} cam={cam} n={Math.round(2600 * fall)} /><Snowfall t={t} cam={cam} n={Math.round(1400 * fall)} box={80} size={0.14} op={0.75} wind={0.6} minD={6} /><CamFill cam={cam} k={night ? 1.3 : 0.8} /></>; };
