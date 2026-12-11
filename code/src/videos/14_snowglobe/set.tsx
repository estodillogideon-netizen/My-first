// 14 THE SNOW GLOBE v1 (2026-12-11) - Winterbrook, a cozy snowy town inside a snow globe on a giant kid's desk.
// One set per beat; the drone camera (takes.ts CAMPATH) flies through them.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {SnowTown, Bakery, Glass, GlassSky, GlobeBase, Room, GiantHand, SnowFall, GlobeSnow, GLOBE, POND, groundY, lotById} from '../../engine/kits/snowglobe/globe';
import {lotW} from '../../engine/kits/bustown/town';
import {GiantKid, FlyingGnomes, NoticeBoard, Office, BigSnowman, handFrame, wristFor, fingerLocal} from '../../engine/kits/snowglobe/story';
import {Roblox, sitHeight, type RExpr, type RobloxP} from '../../engine/chars/roblox';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {FOLK, MAX, MAX_NOHAT, LILY, SAM, MOM, BAKER, PIKE, MAYOR} from './cast';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'snowglobe/voice_v1.wav', bed: null};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const PI = Math.PI;

/** townsfolk walking the sidewalks of Main St (along x) and Church St (along z) */
const Walkers: React.FC<{t: number; n: number; along: 'x' | 'z'; a0: number; a1: number; lanes: number[]; seed?: number; mood?: RExpr}> = ({t, n, along, a0, a1, lanes, seed = 0, mood}) => {
  const o: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) { const k = i + seed, dir = Q.rnd(k) < 0.5 ? 1 : -1, v = 0.9 + Q.rnd(k + 1) * 0.35, L = a1 - a0, d = v * t + Q.rnd(k + 2) * L, a = dir > 0 ? a0 + (d % L) : a1 - (d % L), sl = 0.5;
    const c = lanes[i % lanes.length] + (Q.rnd(k + 3) - 0.5) * 0.6, p: [number, number, number] = along === 'x' ? [a, 0.12, c] : [c, 0.12, a];
    o.push(<Roblox key={i} c={{who: FOLK[(k * 5) % FOLK.length], p, ry: along === 'x' ? dir * PI / 2 : (dir > 0 ? 0 : PI), t, walk: d / sl, stepLen: sl, stride: 0.9,
      expr: mood ?? (['smile', 'neutral', 'smile', 'grin'] as RExpr[])[k % 4], look: 0.3 * Math.sin(t * 0.5 + k), blink: true}} />); }
  return <>{o}</>;
};
/** people standing about the square (b_rumble: they stop and look up) */
const SquareFolk: React.FC<{t: number; up: number}> = ({t, up}) => <>{[[-6, 4.5, 2.2], [-3.5, 7.5, 2.8], [5.5, 6, -2.4], [7, -3, -1.6], [-7.5, -2.5, 1.1], [1.5, -8, 0.2], [-1, 8.6, 3.1]].map(([x, z, ry], i) =>
  <Roblox key={i} c={{who: FOLK[(i * 7 + 3) % FOLK.length], p: [x, 0.12, z], ry, t: t + i, expr: up > 0.5 ? 'worried' : 'smile', look: 0.2 * Math.sin(t * 0.6 + i), nod: -0.55 * up, blink: true,
    wave: i === 2 && up < 0.5 ? 0.7 : 0, waveT: t}} />)}</>;
/** Max's red beanie, blown off, sliding on the ice */
const Hat: React.FC<{x: number; z: number; spin: number}> = ({x, z, spin}) => <group position={[x, 0.09, z]} rotation={[0.5, spin, 0.3]}>
  <mesh castShadow><sphereGeometry args={[0.17, 18, 12, 0, 2 * PI, 0, PI / 2]} /><meshStandardMaterial color="#d42a22" roughness={0.9} side={THREE.DoubleSide} /></mesh>
  <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.175, 0.175, 0.06, 18, 1, true]} /><meshStandardMaterial color="#b82020" roughness={0.95} side={THREE.DoubleSide} /></mesh>
  <mesh position={[0, 0.2, 0]} castShadow><sphereGeometry args={[0.06, 10, 8]} /><meshStandardMaterial color="#f6f0e4" roughness={1} /></mesh></group>;
/** the whole globe (town + glass + base + inner snow) as one piece that the giant can move */
const WholeGlobe: React.FC<{t: number; swirl?: number; o?: {dx: number; dy: number; rz: number; rx: number}}> = ({t, swirl = 0, o = {dx: 0, dy: 0, rz: 0, rx: 0}}) =>
  <group position={[o.dx, o.dy, 0]}><group position={GLOBE.c} rotation={[o.rx, 0, o.rz]}><group position={[-GLOBE.c[0], -GLOBE.c[1], -GLOBE.c[2]]}>
    <SnowTown /><Bakery /><GlobeBase /><GlobeSnow t={t} swirl={swirl} /><Glass win={1} k={1} /></group></group></group>;
/** inside the globe: everything that tilts when it is shaken (pivot = the globe centre) */
const Tilt: React.FC<{r: [number, number]; at?: [number, number, number]; children: React.ReactNode}> = ({r, at = GLOBE.c, children}) =>
  <group position={at} rotation={[r[0], 0, r[1]]}><group position={[-at[0], -at[1], -at[2]]}>{children}</group></group>;


type V3 = [number, number, number];
const ROLE: Record<string, string> = {};
void ROLE;
/** kids among the FOLK (boy / girl / small / teen bodies) */
const KIDS = [2, 3, 8, 9, 12, 13, 18, 19, 22, 23].map((i) => FOLK[i]);
/** a front door (world) of a lot: on the wall plane, centre */
const doorOf = (id: string): V3 => { const L = lotById(id); return lotW(L, 0, 0, -L.d / 2); };
/** people running for their doors (they go in: the wall hides them, then they are gone) */
const Runners: React.FC<{t: number; list: Q.Runner[]}> = ({t, list}) => <>{list.map((r, i) => { const s = Q.runnerAt(r, t); if (s.gone) return null;
  return <Roblox key={i} c={{who: FOLK[r.who % FOLK.length], p: s.p, ry: s.ry, t, walk: s.d / 0.8, stepLen: 0.8, stride: s.moving ? 1.5 : 0, run: s.moving ? 1 : 0, expr: 'scared', blink: true, look: 0.25 * Math.sin(t * 3 + i)}} />; })}</>;
const run = (id: string, from: [number, number], t0: number, who: number, v = 4.2): Q.Runner => ({from: [from[0], 0.06, from[1]], door: doorOf(id), t0, v, who});
/** characters lying down (on the back along x: head toward -x) */
const Lying: React.FC<{p: V3; c: Omit<RobloxP, 'p' | 'ry'>; ry?: number}> = ({p, c, ry = 0}) => <group position={p} rotation={[0, ry, 0]}><group rotation={[-PI / 2, 0, 0]}><group rotation={[0, 0, PI / 2]}>
  <Roblox c={{...c, p: [0, 0, 0], ry: 0} as RobloxP} /></group></group></group>;
/** the giant pointing hand inside the globe (from the finger plan in places.ts) */
const FingerHand: React.FC<{t: number}> = ({t}) => { const h = Q.handNow(t); return <GiantHand side={1} p={h.p} yaw={h.yaw} pitch={h.pitch} roll={0} point={1} grip={1} sleeve="#3a5a9a" />; };
const CUT: [number, number, number, number] = [52, 100, 26, 66];
/** the tiny people on the fingertip. mode: 'wave' (all waving), 'sam' (Sam's three waves), 'play' (laughing, one slides, one spins, jumping) */
const Riders: React.FC<{t: number; mode: 'wave' | 'sam' | 'play' | 'calm'; beats?: number[]; at?: (i: number) => V3; face?: (i: number) => number; skipSam?: boolean}> = ({t, mode, beats = [], at, face, skipSam}) => {
  const who = [SAM, KIDS[1], FOLK[5], KIDS[4], FOLK[10], KIDS[7]];
  return <>{who.map((w, i) => { if (skipSam && i === 0) return null; let p = at ? at(i) : Q.riderAt(i, t); const ry = face ? face(i) : Q.riderFace(i, t); const c: RobloxP = {who: w, p, ry, t: t + i * 1.7, blink: true, expr: i % 2 ? 'laugh' : 'grin', look: 0.3 * Math.sin(t * 0.8 + i)};
    if (mode === 'wave') { c.wave = 0.85; c.waveT = t * (0.9 + 0.1 * i) + i; }
    if (mode === 'sam') { if (i === 0) { const w2 = Q.waveOf(t, beats); c.wave = w2.wave; c.waveT = w2.waveT; c.expr = 'smile'; c.look = 0; } else { c.wave = i % 3 === 1 ? 0.5 : 0; c.waveT = t; } }
    if (mode === 'play') { if (i === 5) { const u = 0.69 + 0.11 * Q.sm((t - R.h_gone - 0.3) / 1.6); p = Q.riderAt(5, t, u); c.p = [p[0], p[1] - 0.25, p[2]]; c.sit = 1; c.sitFix = true; c.ry = Q.fingerAt(t).yaw; c.expr = 'laugh'; c.arms = {flex: 2.4, abd: 0.6, elbow: 0.3, k: 1}; }
      else if (i === 2) { c.ry = ry + t * 3.5; c.arms = {flex: 0.4, abd: 1.4, elbow: 0.1, k: 1}; }
      else if (i % 2 === 1) { c.p = [p[0], p[1] + Math.max(0, Math.sin(t * 6 + i)) * 0.4, p[2]]; c.wave = 0.6; c.waveT = t; } }
    if (mode === 'calm') { c.expr = 'smile'; }
    return <Roblox key={i} c={c} />; })}</>; };
const NIGHT_SKY = '#2c3654';

export const SetBefore: React.FC<P> = ({f, cam}) => {
  const t = f / 30, n = shotAt(f).name;
  type O = {skip?: string[]; cut?: [number, number, number, number]; sky?: number; tint?: string; open?: number; lights?: number; glass?: number};
  const inside = (kids: React.ReactNode, tilt: [number, number] = [0, 0], at?: [number, number, number], hum = 0, o: O = {}) => { const sl = Q.slideAt(t), sk = sl / Q.SLID;
    return <Tilt r={tilt} at={at}><SnowTown skip={o.skip} cut={o.cut} lights={o.lights ?? 1} /><Bakery slide={sl} spin={0.1 * sk} tilt={0.03 * Math.sin(t * 5) * sk * (1 - Q.sm((t - R.f_gnomes) / 0.5))} />
      <GlassSky t={t} hum={hum} k={o.sky ?? 1} tint={o.tint} open={o.open ?? 0} /><Glass win={o.glass ?? 0.25} k={0.8} />{kids}</Tilt>; };
  const here: [number, number, number] = [cam.x, cam.y, cam.z], tn = Q.tiltNow(t);
  const night = (kids: React.ReactNode) => inside(<>{kids}<pointLight position={[Q.PORCH.x, 2.7, Q.PORCH.z + 0.4]} intensity={7} distance={11} decay={1.5} color="#ffcf8a" /></>, [0, 0], undefined, 0, {tint: NIGHT_SKY, lights: 1.5, glass: 0});
  switch (n) {
    // ---------------------------------------------------------------- THE HOOK
    case 'a_globe':
      return inside(<><Walkers t={t} n={14} along="x" a0={-84} a1={-20} lanes={[5.5, -5.5]} seed={1} /><Walkers t={t} n={6} along="z" a0={20} a1={80} lanes={[5.5, -5.5]} seed={7} />
        <SquareFolk t={t} up={0} /></>);
    case 'a_inside': return <><Room /><WholeGlobe t={t} /></>;
    case 'a_shook': {
      const s = Q.shakeOf(t), inK = Q.sm((t - Q.HANDS_IN) / (Q.GRAB - Q.HANDS_IN)), off = (1 - inK) * 380;
      return <><Room /><WholeGlobe t={t} swirl={Q.sm((t - Q.SHAKE0) / 0.4)} o={s} />
        {([-1, 1] as const).map((sd) => <GiantHand key={sd} side={sd} p={[sd * (118 + off) + s.dx, 24 + s.dy + (1 - inK) * 120, -30]} yaw={-sd * 0.3} pitch={-0.15} grip={inK} sleeve="#3a5a9a" />)}</>; }
    case 'a_max': {
      const m = Q.maxAt(t), h = Q.hatAt(t), tl = Q.tiltIn(t, 1);
      return inside(<><Roblox c={{who: MAX_NOHAT, p: [m.x, 0.06, m.z], ry: Q.MAX_DIR, t, walk: m.d / 0.42, stepLen: 0.42, stride: 1.4, run: 0.8, expr: 'scared', blink: true,
        hands: {r: [-0.25, 1.0, 0.65], k: 0.7}}} /><Hat x={h.x} z={h.z} spin={h.spin} /></>, tl, [cam.x, cam.y, cam.z]); }
    case 'b_rumble': { const up = Q.sm((t - Q.RUMBLE0 - 0.2) / 0.6);
      return inside(<><SquareFolk t={t} up={up} /><Walkers t={t} n={6} along="x" a0={-60} a1={-20} lanes={[5.5, -5.5]} seed={21} /></>, [0, 0], undefined, Q.sm((t - Q.RUMBLE0) / 1.0)); }

    // ---------------------------------------------------------------- b: the rule
    case 'b_rule': { const T = R.b_rule;
      const list = [run('h13', [-24, 3.5], T + 0.3, 1, 3.0), run('lily', [-33, 4.2], T + 0.1, 4, 3.2), run('lily', [-34.5, 3.0], T + 0.4, 9, 2.9), run('h15', [-46, 4.0], T + 0.3, 6, 3.4),
        run('h13', [-30, 1.5], T + 0.8, 12, 3.1), run('lily', [-38, 1.0], T + 1.0, 14, 3.0), run('h15', [-50, 2.0], T + 0.6, 17, 3.3), run('h13', [-21, 1.0], T + 1.3, 19, 3.2),
        run('lily', [-42, 4.6], T + 1.6, 21, 3.0), run('h13', [-26, 4.5], T + 1.9, 23, 3.3)];
      return inside(<Runners t={t} list={list} />, [0, 0], undefined, 0.6 * (1 - Q.sm((t - T) / 2.5))); }
    case 'b_picked': { const u = Q.sm((t - 15.55) / 1.6), y = 0.06 + 3.6 * u * u;
      return inside(<Roblox c={{who: FOLK[6], p: [0.8, y, 44], ry: PI * 0.85, t, expr: u > 0.15 ? 'wow' : 'worried', nod: -0.5 * u, look: 0.2 * Math.sin(t), blink: true,
        arms: {flex: 0.25 * u, abd: 1.25 * u, elbow: 0.2, k: Q.sm(u * 3)}}} />); }
    case 'c_mayor': return <><Office /><Lying p={[0.95, 0.2, -1.2]} c={{who: MAYOR, t, expr: 'sleep', idle: 0.3, look: -1.0}} />
      <mesh position={[-0.75, 0.06, -1.2]}><boxGeometry args={[0.45, 0.12, 0.35]} /><meshStandardMaterial color="#f0ece4" roughness={1} /></mesh>
      <mesh position={[0.45, 0.33, -1.2]} rotation={[0, 0, 0.05]}><boxGeometry args={[1.0, 0.08, 0.62]} /><meshStandardMaterial color="#8a3a3a" roughness={1} /></mesh></>;
    case 'h_adults': { const D: V3[] = [[-2.2, 0.6, 0.15], [2.3, 0.7, -0.2]];
      return <><Office desks={D} /><Lying p={[0.95, 0.2, -1.2]} c={{who: MAYOR, t, expr: 'scared', idle: 0.6, look: 0.3}} />
        {[[-2.4, 0.55, FOLK[0]], [-1.9, 0.75, FOLK[1]], [2.1, 0.6, FOLK[6]], [2.6, 0.85, FOLK[11]]].map(([x, z, who], i) => { const w = who as string, sh = sitHeight(w);
          return <Roblox key={i} c={{who: w, p: [x as number, -sh + 0.04, z as number], ry: (i % 2 ? 0.3 : -0.3), t: t + i, sit: 1, sitFix: true, expr: i % 2 ? 'scared' : 'worried', nod: -0.25, lean: 0.25, blink: true,
            look: 0.4 * Math.sin(t * 0.9 + i * 2), hands: {l: [0.12, 0.25 - sh + 0.3, 0.42], r: [-0.12, 0.25 - sh + 0.3, 0.42], k: 1}}} />; })}</>; }
    case 'b_nobody': return inside(<NoticeBoard p={Q.BOARD.p} ry={Q.BOARD.ry} />);
    // ---------------------------------------------------------------- c: everybody's Shake rule
    case 'c_shake': return inside(<><Walkers t={t} n={12} along="x" a0={20} a1={80} lanes={[5.5, -5.5]} seed={31} /><SquareFolk t={t} up={0} /></>);
    case 'c_baker': { const k = 0.5 + 0.5 * Math.sin(t * 5), hp: V3 = [18.8 + 0.05 * k, 1.05 + 0.04 * k, -9.3];
      return inside(<><Roblox c={{who: BAKER, p: [17.55, 0.06, -9.45], ry: Math.atan2(18.8 - 17.55, -9.3 + 9.45), t, expr: 'angry', lean: 0.35, blink: true,
        hands: {l: [hp[0] - 0.12, hp[1] + 0.12, hp[2] + 0.05], r: [hp[0] + 0.05, hp[1] - 0.08, hp[2] - 0.05], k: 1, space: 'world'}}} /><Walkers t={t} n={4} along="x" a0={8} a1={40} lanes={[5.5]} seed={41} /></>); }
    case 'c_gnomes': { const g: V3 = [-9.2, 0.35, 29.6];
      return inside(<Roblox c={{who: PIKE, p: [-7.9, 0.06, 29.4], ry: -PI / 2 + 0.15, t, expr: 'neutral', lean: 0.55, nod: 0.45, blink: true,
        hands: {r: [g[0] + 0.15, g[1] + 0.12, g[2] - 0.05], l: [g[0] + 0.35, g[1] + 0.3, g[2] + 0.25], k: 1, space: 'world'}}} />); }
    case 'c_kids': { const n = 5, up = Q.sm((t - Q.wordAt(/^up/, R.c_kids) + 0.1) / 0.4), sky = Q.sm((t - Q.wordAt(/^sky/, R.c_kids)) / 0.4);
      return inside(<>{Array.from({length: n}, (_, i) => { const a = i / n * 2 * PI + 0.4, x = Q.SCHOOLYARD.x + Math.sin(a) * 1.15, z = Q.SCHOOLYARD.z + Math.cos(a) * 1.15, ry = a + PI;
        const teller = i === 0; return <Roblox key={i} c={{who: KIDS[(i * 3) % KIDS.length], p: [x, 0.06, z], ry, t: t + i, blink: true, expr: teller ? 'wow' : (sky > 0.5 ? 'scared' : 'worried'),
          nod: -0.6 * (teller ? up : sky), look: 0.2 * Math.sin(t + i), hands: teller ? {r: [x + Math.sin(ry) * 0.25 - Math.cos(ry) * 0.2, 1.6 + 0.4 * up, z + Math.cos(ry) * 0.25 + Math.sin(ry) * 0.2], k: up, space: 'world'} : undefined}} />; })}</>); }
    case 'c_looks': return <><GiantKid t={t} z={-330} head={300} expr="neutral" nod={0.55} look={0.15 * (1 - Q.sm((t - R.c_looks - 0.2) / 0.8))} />{inside(null, [0, 0], undefined, 0, {sky: 0.84})}</>;
    // ---------------------------------------------------------------- d: Lily and Sam
    case 'd_lily': return inside(<><Roblox c={{who: LILY, p: [Q.YARD.x, 0.06, Q.YARD.z], ry: 0.05, t, expr: 'smile', blink: true, look: 0.05 * Math.sin(t)}} />
      <Walkers t={t} n={5} along="x" a0={-70} a1={-20} lanes={[5.5]} seed={51} /></>);
    case 'd_sam': { const up = Q.sm((t - Q.wordAt(/^happened/, R.d_sam) + 0.3) / 0.5);
      return inside(<><BigSnowman p={Q.SNOWMAN.p} ry={Q.SNOWMAN.ry} s={Q.SNOWMAN.s} ladder={false} />
        <Roblox c={{who: SAM, p: [-5.1, 0.09, -0.4], ry: -2.4 + 0.6 * up, t, expr: up > 0.3 ? 'wow' : 'grin', nod: -0.65 * up, blink: true}} /></>); }
    case 'd_snowman': { const a = 0.3, sc = Q.SNOWMAN.s, h = 1.4 * sc / Math.cos(a), xb = -0.42 * sc - h * Math.sin(a), u = 0.5, lx = xb + u * h * Math.sin(a), ly = u * h * Math.cos(a);
      const ry = Q.SNOWMAN.ry, w = (x: number, y: number, z: number): V3 => [Q.SNOWMAN.p[0] + x * Math.cos(ry) + z * Math.sin(ry), Q.SNOWMAN.p[1] + y, Q.SNOWMAN.p[2] - x * Math.sin(ry) + z * Math.cos(ry)];
      const sp = w(lx - 0.2, ly, 0), hb = w(-0.4 * sc * 0.97, 1.15 * sc + 0.1, 0);
      return inside(<><BigSnowman p={Q.SNOWMAN.p} ry={ry} s={sc} />
        <Roblox c={{who: SAM, p: sp, ry: ry + PI / 2, t, expr: 'grin', lean: 0.2, blink: true, hands: {l: [hb[0], hb[1] + 0.25, hb[2] - 0.3], r: [hb[0] + 0.05, hb[1] - 0.1, hb[2] + 0.35], k: 1, space: 'world'}}} />
        {[[-4.4, -6.6], [-4.0, -1.0], [-10.8, -0.2], [-6.0, 0.4]].map(([x, z], i) => <Roblox key={i} c={{who: KIDS[i * 2 + 1], p: [x, 0.09, z], ry: Math.atan2(Q.SNOWMAN.p[0] - x, Q.SNOWMAN.p[2] - z), t: t + i,
          expr: 'laugh', nod: -0.45, wave: i % 2 ? 0.9 : 0, waveT: t + i, blink: true}} />)}</>); }
    case 'd_sign': case 'd_wave': case 'd_okay': { const beats = Q.waves(R.d_wave - 0.3), w = n === 'd_sign' ? {wave: Q.sm((t - Q.wordAt(/^waves/, R.d_sign) + 0.2) / 0.4) * 0.8, waveT: t} : Q.waveOf(t, beats);
      return night(<><Roblox c={{who: LILY, p: [-41.2, 0.06, -8.6], ry: 1.78, t, expr: n === 'd_okay' ? 'smile' : 'wow', nod: -0.35, blink: true}} />
        <Roblox c={{who: SAM, p: [-39.8, 0.06, -8.9], ry: -1.36, t, expr: 'smile', nod: 0.3, lean: 0.12, blink: true, ...w}} /></>); }
    // ---------------------------------------------------------------- e: waving every night
    case 'e_night': { const tw = Q.wordAt(/^wave/, R.e_night), w = Q.sm((t - tw + 0.5) / 0.4);
      return night(<Roblox c={{who: LILY, p: [Q.YARD.x, 0.06, Q.YARD.z], ry: 0.1, t, expr: 'smile', nod: -0.55, wave: w, waveT: t, blink: true}} />); }
    case 'e_mom': return night(<><Roblox c={{who: MOM, p: [Q.DOOR.x, 0.5, Q.DOOR.z + 0.5], ry: 0.15, t, expr: 'sad', look: 0.35 * Math.sin((t - R.e_mom) * 6.5), blink: true,
        hands: {l: [0.18, 0.95, 0.2], r: [-0.18, 0.92, 0.22], k: 1}}} />
      <Roblox c={{who: LILY, p: [-40.6, 0.06, -7.7], ry: PI + 0.2, t, expr: 'sad', nod: -0.2, blink: true}} /></>);
    case 'e_kids': { const lz = -30 - 1.6 * (t - R.e_kids), lily: V3 = [5.1, 0.06, lz];
      return inside(<><Roblox c={{who: LILY, p: lily, ry: PI, t, walk: (t - R.e_kids) * 1.6 / 0.5, stepLen: 0.5, stride: 1, expr: 'sad', nod: 0.3, blink: true}} />
        {[[7.6, -37.4], [8.4, -36.2], [7.0, -36.0], [8.9, -37.8]].map(([x, z], i) => { const ry = Math.atan2(lily[0] - x, lily[2] - z); return <Roblox key={i} c={{who: KIDS[(i * 3 + 2) % KIDS.length], p: [x, 0.06, z], ry, t: t + i,
          expr: 'laugh', blink: true, hands: i % 2 === 0 ? {r: [x + Math.sin(ry) * 0.45 - Math.cos(ry) * 0.18, 1.0, z + Math.cos(ry) * 0.45 + Math.sin(ry) * 0.18], k: 1, space: 'world'} : undefined}} />; })}</>); }
    case 'e_nobody': return night(<Roblox c={{who: LILY, p: [Q.YARD.x, 0.06, Q.YARD.z], ry: 0.1, t, expr: 'sad', nod: -0.55, wave: 1, waveT: t, blink: true}} />);
    // ---------------------------------------------------------------- f: this morning's Shake
    case 'f_early': { const up = Q.sm((t - Q.wordAt(/^early/, R.f_early) + 0.2) / 0.6);
      return inside(<><Walkers t={t} n={16} along="x" a0={-84} a1={-20} lanes={[5.5, -5.5]} seed={61} mood={up > 0.5 ? 'worried' : undefined} /><SquareFolk t={t} up={up} /></>, tn, here, Q.sm((t - Q.SHAKE2 + 0.2) / 0.6)); }
    case 'f_bakery': { const T = R.f_bakery; return inside(<Runners t={t} list={[run('h6', [33, -3], T, 3), run('mom2', [36, 2.5], T + 0.2, 8), run('h1', [24, 3.5], T + 0.1, 11)]} />, tn, here, 1); }
    case 'f_gnomes': { const T = Q.wordAt(/^flying/, R.f_gnomes) - 0.65;
      return inside(<><FlyingGnomes u={Math.max(0, t - T)} /><Runners t={t} list={[{from: [-7.4, 0.06, 30.6], door: doorOf('pike'), t0: R.f_gnomes, v: 2.6, who: 0}]} />
        <Roblox c={{who: PIKE, p: Q.runnerAt({from: [-7.4, 0.06, 30.6], door: doorOf('pike'), t0: R.f_gnomes, v: 2.6, who: 0}, t).p, ry: -PI / 2 - 0.3, t, expr: 'scared', run: 1, stride: 1.4,
          walk: Q.runnerAt({from: [-7.4, 0.06, 30.6], door: doorOf('pike'), t0: R.f_gnomes, v: 2.6, who: 0}, t).d / 0.7, stepLen: 0.7, blink: true}} /></>, tn, here, 1, {skip: ['gnomes']}); }
    case 'f_doors': { const T = R.f_doors;
      return inside(<Runners t={t} list={[run('h28', [3.5, -31], T, 2, 3.6), run('h29', [3.0, -40], T + 0.1, 5, 3.8), run('h29', [4.4, -43], T + 0.35, 13, 3.4), run('h28', [2.0, -35], T + 0.6, 15, 3.6),
        run('h29', [1.5, -45], T + 0.8, 18, 3.5), run('h30', [2.6, -50], T + 0.15, 20, 3.8), run('h30', [0.8, -55], T + 0.5, 22, 3.6), run('h28', [4.8, -36], T + 1.1, 16, 3.5)]} />, tn, here, 1); }
    case 'f_max': { const m = Q.max2At(t), h = Q.hat2At(t);
      return inside(<><Roblox c={{who: MAX_NOHAT, p: [m.x, 0.06, m.z], ry: Q.MAX2.dir, t, walk: m.d / 0.42, stepLen: 0.42, stride: 1.4, run: 0.8, expr: 'scared', blink: true, hands: {r: [-0.25, 1.0, 0.65], k: 0.7}}} />
        <Hat x={h.x} z={h.z} spin={h.spin} /></>, tn, here, 1); }
    case 'f_ran': { const a = Q.lilyRun(t), d = Q.sm((t - R.f_ran) / 0.3) * 1, dist = Math.hypot(a[0] - Q.RUN0[0], a[2] - Q.RUN0[2]);
      return inside(<><Roblox c={{who: LILY, p: a, ry: Math.atan2(Q.RUN1[0] - Q.RUN0[0], Q.RUN1[2] - Q.RUN0[2]), t, walk: dist / 0.75, stepLen: 0.75, stride: 1.5 * d, run: d, expr: 'scared', blink: true}} />
        <Roblox c={{who: MAX_NOHAT, p: [Q.MAXG.x - 3, 0.06, Q.MAXG.z - 2.5], ry: -2.4, t, expr: 'scared', wave: 0.6, waveT: t * 1.3, blink: true}} /></>, tn, here, 1, {cut: [24, 38, 16, 36]}); }
    case 'f_side': return inside(<><SquareFolk t={t} up={1} /><Walkers t={t} n={6} along="z" a0={20} a1={70} lanes={[5.5, -5.5]} seed={71} mood="scared" /></>, tn, here, 1);
    case 'f_up': case 'g_name': { const up = n === 'g_name' ? 1 : Q.sm((t - Q.wordAt(/^looked/, R.f_up) + 0.2) / 0.5);
      return inside(<Roblox c={{who: LILY, p: [Q.LILYP.x, 0.06, Q.LILYP.z], ry: 0.95, t, expr: n === 'g_name' ? 'sad' : (up > 0.5 ? 'wow' : 'scared'), nod: -0.75 * up, lean: 0.35 * (1 - up), blink: n !== 'g_name',
        talk: n === 'g_name' ? 0.35 * Q.sm((t - Q.wordAt(/^Sam\./, R.g_name)) / 0.12) * (1 - Q.sm((t - Q.wordAt(/^Sam\./, R.g_name) - 0.4) / 0.15)) : 0}} />,
        n === 'g_name' ? [0, 0] : tn, here, n === 'g_name' ? 0 : 1, n === 'g_name' ? {cut: CUT, sky: 0.55} : {}); }
    // ---------------------------------------------------------------- g: the face and the finger
    case 'g_face': return <><GiantKid t={t} z={-330} head={300} expr="neutral" nod={0.6} look={0.1} blink={false} />
      {([-1, 1] as const).map((sd) => <GiantHand key={sd} side={sd} p={[sd * 118, 24, -30]} yaw={-sd * 0.3} pitch={-0.15} grip={1} sleeve="#3a5a9a" />)}
      {inside(<Roblox c={{who: LILY, p: [Q.LILYP.x, 0.06, Q.LILYP.z], ry: Math.atan2(-Q.LILYP.x, -330 - Q.LILYP.z), t, expr: 'wow', nod: -0.75, blink: true}} />, tn, here, 0.4, {sky: 0.62})}</>;
    case 'g_kid': { const rz = Q.tiltNow(t)[1], c = Math.cos(rz), sn = Math.sin(rz), hp = (sd: number): V3 => { const x = sd * 118, y = 24 - 25; return [x * c - y * sn, 25 + x * sn + y * c, -30]; };
      return <><Room /><WholeGlobe t={t} swirl={0.4} o={{dx: 0, dy: 0, rz, rx: 0}} /><GiantKid t={t} expr="neutral" nod={0.32} look={0.05 * Math.sin(t)} />
        {([-1, 1] as const).map((sd) => <GiantHand key={sd} side={sd} p={hp(sd)} yaw={-sd * 0.3} pitch={-0.15 + 0} roll={-sd * PI / 2 + rz} grip={1} sleeve="#3a5a9a" />)}</>; }
    case 'g_smile': { const k = Q.sm((t - Q.wordAt(/^smiling/, R.g_smile) + 0.25) / 0.3);
      return <><GiantKid t={t} z={-330} head={300} expr={k > 0.5 ? 'grin' : 'neutral'} nod={0.6} />{inside(null, tn, here, 0, {sky: 0.4})}</>; }
    case 'g_finger': case 'g_toward': return inside(<><FingerHand t={t} />
      <Roblox c={{who: MAX_NOHAT, p: [Q.MAXG.x, 0.06, Q.MAXG.z], ry: PI / 2 - 0.15, t, expr: n === 'g_toward' ? 'scared' : 'wow', nod: -0.7, blink: true}} /></>, [0, 0], undefined, 0, {cut: CUT, sky: 0.55});
    case 'g_tip': return inside(<><FingerHand t={t} /><Riders t={t} mode="wave" /></>, [0, 0], undefined, 0, {cut: CUT, sky: 0.55});
    case 'g_sam': return inside(<><FingerHand t={t} /><Riders t={t} mode="sam" beats={Q.waves(R.g_sam + 1.5)} /></>, [0, 0], undefined, 0, {cut: CUT, sky: 0.55});
    // ---------------------------------------------------------------- h: the truth
    case 'h_gone': case 'h_play': return inside(<><FingerHand t={t} /><Riders t={t} mode="play" /></>, [0, 0], undefined, 0, {cut: CUT, sky: 0.55});
    // ---------------------------------------------------------------- i: Lily takes Max's place
    case 'i_run': { const a = Q.lilySq(t), dist = Math.hypot(a[0] - Q.SQ0[0], a[2] - Q.SQ0[2]), mv = 1 - Q.sm((t - R.i_run - 3.9) / 0.4);
      return inside(<><FingerHand t={t} /><Riders t={t} mode="calm" /><Roblox c={{who: LILY, p: a, ry: Math.atan2(Q.SQL[0] - Q.SQ0[0], Q.SQL[2] - Q.SQ0[2]), t, walk: dist / 0.75, stepLen: 0.75, stride: 1.5 * mv, run: mv, expr: 'scared', blink: true}} /></>, [0, 0], undefined, 0, {cut: CUT, sky: 0.55}); }
    case 'i_wave': case 'i_stop': { const beats = Q.waves(R.i_wave), w = Q.waveOf(t, beats), tw = n === 'i_wave' ? w : {wave: 0, waveT: 0};
      return inside(<><FingerHand t={t} /><Riders t={t} mode="calm" />
        <Roblox c={{who: LILY, p: Q.SQL, ry: 0.94, t, expr: n === 'i_stop' ? 'wow' : 'smile', nod: -0.45, blink: true, ...tw}} />
        <Roblox c={{who: MAX_NOHAT, p: [Q.MAXG.x, 0.06, Q.MAXG.z], ry: -2.0, t, expr: 'scared', nod: -0.4, blink: true}} /></>, [0, 0], undefined, 0, {cut: CUT, sky: 0.55}); }
    case 'i_last': { const e = Q.lilyOnFinger(t), mp: V3 = [19.3, 0.06, -9.5];
      return inside(<><FingerHand t={t} /><Riders t={t} mode="calm" />
        <Roblox c={{who: MAX_NOHAT, p: mp, ry: Math.atan2(e[0] - mp[0], e[2] - mp[2]), t, expr: 'scared', nod: -0.6, talk: 0.55 + 0.35 * Math.sin(t * 7), blink: true, wave: 0.8, waveT: t * 1.4}} /></>, [0, 0], undefined, 0, {cut: CUT, sky: 0.55}); }
    case 'i_up': { const op = Q.sm((t - Q.wordAt(/^opened/, R.i_up) + 0.3) / 1.4), e = Q.lilyOnFinger(t);
      return inside(<><FingerHand t={t} /><Riders t={t} mode="calm" /><Roblox c={{who: LILY, p: e, ry: Q.riderFace(2, t), t, expr: 'wow', nod: 0.5, blink: true}} /></>, [0, 0], undefined, 0, {cut: CUT, open: op, sky: 0.55}); }
    // ---------------------------------------------------------------- j: the ending
    case 'j_say': return inside(<><NoticeBoard p={Q.BOARD.p} ry={Q.BOARD.ry} lily /><Walkers t={t} n={8} along="x" a0={-60} a1={-20} lanes={[5.5, -5.5]} seed={81} /></>);
    case 'j_max': { const beats = Q.waves(R.j_max + 4), w = Q.waveOf(t, beats);
      return inside(<><Roblox c={{who: MAX, p: Q.SQL, ry: PI - 0.25, t, expr: 'smile', nod: -0.5 * Q.sm((t - R.j_max - 2) / 1.5), blink: true, ...w}} />
        <Walkers t={t} n={8} along="x" a0={-70} a1={-22} lanes={[5.5, -5.5]} seed={91} /><Walkers t={t} n={6} along="z" a0={22} a1={70} lanes={[5.5, -5.5]} seed={95} /></>); }
    case 'j_back': { const W = Q.jFrame(), wp = wristFor(Q.J_HAND.tip, Q.J_HAND.yaw, Q.J_HAND.pitch, 0), beats = [Q.wordAt(/^waves/, R.j_back), Q.wordAt(/^waves/, R.j_back) + 0.55, Q.wordAt(/^waves/, R.j_back) + 1.1];
      const face = (i: number) => { const p = Q.jRider(i); return Math.atan2(0 - p[0], 8 - p[2]); }, L = Q.jLily(), lw = Q.waveOf(t, beats);
      void W; return <><Room /><WholeGlobe t={t} /><GiantKid t={t} expr="smile" nod={0.2} look={-0.12} />
        <GiantHand side={1} p={wp} yaw={Q.J_HAND.yaw} pitch={Q.J_HAND.pitch} roll={0} point={1} grip={1} sleeve="#3a5a9a" />
        <Riders t={t} mode="sam" beats={beats} at={(i) => Q.jRider(i)} face={face} />
        <Roblox c={{who: LILY, p: L, ry: Math.atan2(-L[0], 8 - L[2]), t, expr: 'smile', nod: 0.55, blink: true, ...lw}} /></>; }
    default:
      return inside(null);
  }
};
const OUT = new Set(['a_inside', 'a_shook', 'g_kid', 'j_back', 'c_mayor', 'h_adults']);
const CamFill: React.FC<{cam: THREE.Vector3}> = ({cam}) => <pointLight position={[cam.x, cam.y + 0.8, cam.z]} intensity={3} distance={16} decay={1.2} color="#e8eef8" />;
export const SetAfter: React.FC<P> = ({f, cam}) => { const t = f / 30, n = shotAt(f).name; if (OUT.has(n)) return null;
  const swirl = n === 'a_max' ? 0.8 : 0;
  return <><SnowFall t={t} cam={cam} swirl={swirl} /><SnowFall t={t} cam={cam} swirl={swirl} n={1600} box={90} size={0.16} op={0.8} seed={3} /><CamFill cam={cam} /></>; };
void POND; void groundY;
