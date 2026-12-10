// 13 THE WALKING HOUSES v1 (2026-12-10) - Crooked Creek at midnight: realistic houses on long wooden legs, the big moonlit hill with
// the mouth on top. One set per beat; the drone camera (takes.ts CAMPATH) flies through them.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {WalkHouse, setHouseLights, type HouseSpec} from '../../engine/kits/walkhouses/houses';
import {Valley, Mouth, HillSky, HillGrass, LowMist, DirtPatch, HILL, groundY} from '../../engine/kits/walkhouses/land';
import {parked, type HouseState, type Move} from '../../engine/kits/walkhouses/gait';
import {Roblox} from '../../engine/chars/roblox';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {OUTSIDE, FOLK_NIGHT, FOLK_DAY, KIDS, TOBY, TOBY_PJ, MAX, DAD, GRANDPA, MAILMAN} from './cast';
import {Spray, Crack, TinyRoom, Prints, Hammer, Walkers, threeLegs} from './props';
import {winSlots} from '../../engine/kits/bustown/town';
import {houseState, rigOf} from '../../engine/kits/walkhouses/houses';
import type {RExpr} from '../../engine/chars/roblox';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'houses/voice_v2.wav', bed: 'houses/bed_v1.wav'};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const PI = Math.PI;

/** a house on the hill: past the lip it falls into the throat */
const falls = (s: HouseState): HouseState => { const dy = Q.dropOf(s.x, s.z); if (dy <= 0) return s;
  return {...s, y: s.y - dy, rx: s.rx + Math.min(1.1, dy * 0.06), feet: s.feet.map((f) => [f[0], f[1] - dy, f[2]]), knees: s.knees.map((k) => [k[0], k[1] - dy, k[2]]), hips: s.hips.map((h) => [h[0], h[1] - dy, h[2]])}; };
/** the family inside a house, at its lit windows (body-local: front wall at z +d/2, bustown window slot lx mirrored by the house's PI turn) */
const EXPR: RExpr[] = ['worried', 'neutral', 'smile', 'scared', 'wow', 'neutral'];
const WindowFolk: React.FC<{spec: HouseSpec; t: number; mood?: RExpr}> = ({spec, t, mood}) => {
  if (spec.kind !== 'home' || !spec.lit) return null;
  const sl = winSlots(spec.w), o: React.ReactNode[] = []; let n = 0;
  for (const i of [2, 0, 3, 1]) { if (!spec.lit[i] || n >= 2) continue; const k = spec.seed * 3 + i, who = FOLK_NIGHT[k % FOLK_NIGHT.length], wave = (k % 4 === 1) ? 0.8 : 0;
    o.push(<Roblox key={i} c={{who, p: [-sl[i].lx + (Q.rnd(k) - 0.5) * 0.3, i < 2 ? 1.15 : 4.0, spec.d / 2 - 0.62], ry: (Q.rnd(k + 1) - 0.5) * 0.5, t: t + k, expr: mood ?? EXPR[k % EXPR.length],
      look: 0.4 * Math.sin(t * 0.7 + k), blink: true, wave, waveT: t + k}} />); n++; }
  return <>{o}</>;
};
/** a house; families in its windows when the camera is close */
const H: React.FC<{spec: HouseSpec; move: Move; t: number; hill?: boolean; cam?: THREE.Vector3; folk?: number; mood?: RExpr; shake?: number; post?: (s: HouseState) => HouseState; children?: React.ReactNode; room?: boolean}> =
  ({spec, move, t, hill, cam, folk = 70, mood, shake, post, children, room = true}) => {
  let near = false; if (cam && folk > 0) { const s = houseState(rigOf(spec), move, t, spec.seed, hill ? groundY : undefined); near = Math.hypot(s.x - cam.x, s.y - cam.y, s.z - cam.z) < folk; }
  return <WalkHouse spec={spec} move={move} t={t} ground={hill ? groundY : undefined} post={post ?? (hill ? falls : undefined)} shake={shake}>{near ? <WindowFolk spec={spec} t={t} mood={mood} /> : null}{spec.kind === 'tiny' && room ? <TinyRoom t={t} swing={0.25} /> : null}{children}</WalkHouse>;
};
/** Max at his upper front window (in his house's local frame), lit warm from inside */
const maxSlot = () => { const sl = winSlots(Q.MAXH.w)[3]; return {x: -sl.lx, y: 4.0, z: Q.MAXH.d / 2 - 0.55}; };
const MaxWin: React.FC<{t: number; laugh?: number; point?: number; light?: number}> = ({t, laugh = 1, point = 0, light = 1}) => { const m = maxSlot();
  return <><Roblox c={{who: MAX, p: [m.x, m.y, m.z], ry: -0.5, t, expr: laugh > 0.5 ? 'laugh' : 'smile', talk: laugh > 0.5 ? 0.35 + 0.3 * Math.abs(Math.sin(t * 9)) : 0, look: -0.4, blink: true,
    wave: point > 0.5 ? 0 : 1, waveT: t * 1.3, hands: point > 0.5 ? {r: [-0.25, 1.35, 0.6], k: point} : undefined}} />
    {light > 0 && <pointLight position={[m.x, m.y + 1.6, m.z - 1.2]} intensity={7 * light} distance={6} decay={1.5} color="#ffbf70" />}
    {light > 0 && <pointLight position={[m.x - 0.4, m.y + 1.9, m.z + 1.6]} intensity={4 * light} distance={5} decay={1.5} color="#ffd8a8" />}</>; };
/** Toby at the tiny house's front window (house-local), pyjamas at night */
const TobyWin: React.FC<{t: number; expr?: RExpr; night?: boolean; hands?: boolean}> = ({t, expr = 'scared', night = true, hands}) =>
  <><Roblox c={{who: night ? TOBY_PJ : TOBY, p: [1.35, 0.72, Q.TINY.d / 2 - 0.5], ry: 0, t, expr, blink: true, look: 0.1 * Math.sin(t * 0.8),
    hands: hands ? {l: [0.25, 1.32, 0.42], r: [-0.25, 1.32, 0.42], k: 1} : undefined}} />
    <pointLight position={[1.35, 2.6, Q.TINY.d / 2 - 1.6]} intensity={4.5} distance={5} decay={1.5} color="#ffc078" />
    <pointLight position={[1.1, 2.5, Q.TINY.d / 2 + 1.0]} intensity={night ? 3.2 : 1.5} distance={4} decay={1.5} color="#ffe0c0" /></>;
/** the town sitting at night, every light on */
const TownSit: React.FC<{t: number; cam: THREE.Vector3; skip?: number}> = ({t, cam}) => <>{Q.TOWN_SIT.map((h) => <H key={h.spec.id} spec={h.spec} move={parked(h.x, h.z, h.ry)} t={t} cam={cam} folk={45} />)}</>;
const Street: React.FC<{t: number; cam: THREE.Vector3; skip?: string}> = ({t, cam, skip}) => <>{Q.streetParked().filter((h) => h.spec.id !== skip).map((h) => <H key={h.spec.id} spec={h.spec} move={h.move} t={t} cam={cam} folk={40} />)}</>;

export const SetBefore: React.FC<P> = ({f, cam}) => {
  const t = f / 30, n = shotAt(f).name;
  setHouseLights(1);
  const world = <><Valley /><HillSky cam={cam} /><LowMist cam={cam} t={t} c={[0, 0, 105]} r={110} n={160} op={0.12} /></>;
  const day = <><Valley /><HillSky cam={cam} moon={0} dawn={1} /><Mouth open={0} t={t} /></>;
  const morn = <><Valley /><HillSky cam={cam} moon={0} dawn={1} /><Mouth open={0} t={t} /><LowMist cam={cam} t={t} c={[0, 0, 105]} r={110} n={120} op={0.1} col="#e8d8d0" /></>;
  switch (n) {
    // ---------------------------------------------------------------- THE HOOK
    case 'a_town':
      return <>{world}<Mouth open={0} t={t} />{Q.TOWN_WALK.map((w) => <H key={w.spec.id} spec={w.spec} move={w.move} t={t} cam={cam} />)}</>;
    case 'a_eaten':
      return <>{world}<Mouth open={Q.mouthOpenA(t)} t={t} chew={0} /><HillGrass t={t} />
        {Q.HILL_LINE.map((w) => <H key={w.spec.id} spec={w.spec} move={w.move} t={t} hill cam={cam} mood="scared" />)}</>;
    case 'a_mine':
      return <>{world}<Mouth open={0} t={t} /><H spec={Q.TINY} move={Q.TINY_A} t={t} />
        {Q.LOST_PATCHES.map((p, i) => <DirtPatch key={i} x={p.x} z={p.z} ry={p.ry} w={p.w} d={p.d} />)}</>;
    case 'b_stand': {
      return <>{world}<Mouth open={0} t={t} />
        {Q.ROW_N.map((r, k) => <H key={r.spec.id} spec={r.spec} move={Q.rowWalk(r.x, r.spec.d, k)} t={t} cam={cam} />)}
        {Q.ROW_S.map((r) => <H key={r.spec.id} spec={r.spec} move={parked(r.x, -9 - r.spec.d / 2, 0)} t={t} cam={cam} />)}</>; }
    case 'b_rule': {
      const k = Q.sm((t - Q.RULE_T + 0.3) / 0.5);
      return <>{world}<Mouth open={0} t={t} />
        {Q.ROW_N.map((r, i) => <H key={r.spec.id} spec={r.spec} move={Q.ruleWalk(i)} t={t} cam={cam} />)}
        {Q.ROW_S.slice(0, 2).map((r) => <H key={r.spec.id} spec={r.spec} move={parked(r.x - 30, -9 - r.spec.d / 2, 0)} t={t} />)}
        <Roblox c={{who: OUTSIDE, p: Q.MAN.p, ry: -PI * 0.1 + 0.5 * k, t, expr: k > 0.5 ? 'scared' : 'worried', look: 0.6 * k, blink: true,
          arms: {flex: 1.2 * k, abd: 0.4, elbow: 1.6 * k, k}}} /></>; }
    case 'b_lost': {
      const turn = Q.sm((t - R.b_lost) / 1.2);
      return <>{world}<Mouth open={0} t={t} />
        {Q.LOST_PATCHES.map((p, i) => <DirtPatch key={i} x={p.x} z={p.z} ry={p.ry} w={p.w} d={p.d} />)}
        {Q.LOST_PARKED.map((p) => <H key={p.spec.id} spec={p.spec} move={parked(p.x, p.z, p.ry)} t={t} />)}
        <Roblox c={{who: OUTSIDE, p: Q.MAN.p, ry: PI * 0.2 + turn * PI * 1.3, t, expr: 'scared', look: -0.5 + turn, blink: true}} /></>; }
    // ---------------------------------------------------------------- c: the town and its houses
    case 'c_bakery': { setHouseLights(0.1);
      return <>{day}<WalkHouse spec={Q.SCHOOL} move={parked(Q.SCHOOL_AT.x, Q.SCHOOL_AT.z, 0)} t={t} /><WalkHouse spec={Q.BAKERY} move={Q.BAKERY_C} t={t} />
        {Q.STREET_N.slice(4).map((r) => <WalkHouse key={r.spec.id} spec={r.spec} move={parked(r.x - 40, 9 + r.spec.d / 2, PI)} t={t} />)}
        {Q.DONUT_KIDS.map((k, i) => { const cheer = Q.sm((t - Q.T_DONUT + 0.6) / 0.4);
          return <Roblox key={i} c={{who: i < 3 ? KIDS[i] : FOLK_DAY[(i * 3 + 2) % 16], p: [k.x, 0.12, k.z], ry: k.ry + PI * 0.15, t: t + i, expr: cheer > 0.5 ? 'laugh' : 'wow', blink: true, look: 0.4 * Math.sin(t + i),
            wave: i % 2 ? cheer : 0, waveT: t * 1.5 + i, arms: i % 2 ? undefined : {flex: 2.6 * cheer, abd: 0.5, elbow: 0.3, k: cheer}}} />; })}
        <Walkers t={t} n={6} x0={-105} x1={-25} z={[5.6, 6.4, -6.2]} seed={3} /></>; }
    case 'c_millers': {
      const sh = Q.sm((t - Q.T_SHAKE) / 0.2) * (1 - Q.sm((t - Q.T_SHAKE - 1.3) / 0.4)), s = houseState(rigOf(Q.MILLERS), Q.MILLERS_M, t, Q.MILLERS.seed);
      return <>{world}<Mouth open={0} t={t} /><H spec={Q.MILLERS} move={Q.MILLERS_M} t={t} cam={cam} shake={5 * sh} mood="worried" />
        <Spray c={[s.x, s.y + 0.4, s.z]} w={Q.MILLERS.w} d={Q.MILLERS.d} ry={s.ry} t={t} t0={Q.T_SHAKE} /></>; }
    case 'c_fire':
      return <>{world}<Mouth open={0} t={t} /><WalkHouse spec={Q.FIRE} move={Q.FIRE_C} t={t} />{Q.FIRE_COL.map((w) => <H key={w.spec.id} spec={w.spec} move={w.move} t={t} cam={cam} />)}</>;
    case 'c_mansion':
      return <>{world}<Mouth open={0} t={t} /><WalkHouse spec={Q.MANSION} move={Q.MANSION_C} t={t} />
        {Q.LOST_PATCHES.slice(0, 7).map((p, i) => <DirtPatch key={i} x={p.x} z={p.z} ry={p.ry} w={p.w} d={p.d} />)}</>;
    case 'c_mail': { setHouseLights(0.1);
      return <>{day}<DirtPatch x={Q.MAIL_P[0]} z={-14} ry={0} w={10} d={9.4} /><Street t={t} cam={cam} skip={Q.STREET_S[4].spec.id} />
        <Roblox c={{who: MAILMAN, p: Q.MAIL_P, ry: 0.3, t, expr: 'sad', nod: 0.25, blink: true, talk: 0.2 + 0.2 * Math.abs(Math.sin(t * 6)), hands: {l: [0.12, 1.25, 0.32], r: [-0.12, 1.45, 0.3], k: 1}}} />
        <mesh position={[Q.MAIL_P[0] + 0.4, 0.55, -8.5]} castShadow><boxGeometry args={[0.08, 1.0, 0.08]} /><meshStandardMaterial color="#4a3a2a" /></mesh>
        <Walkers t={t} n={4} x0={-30} x1={40} z={[6.0, -6.4]} seed={9} /></>; }
    // ---------------------------------------------------------------- d: Toby, the Limper, Dad, Grandpa
    case 'd_toby': { setHouseLights(0.1); const wv = Q.sm((t - R.d_toby - 0.2) / 0.4) * (1 - Q.sm((t - 31) / 0.5));
      return <>{day}<Street t={t} cam={cam} /><H spec={Q.TINY} move={Q.TINY_HOME} t={t} />
        <Roblox c={{who: TOBY, p: Q.TOBY_P, ry: 0.15, t, expr: t < 31 ? 'smile' : 'sad', wave: wv, waveT: t * 1.4, blink: true, talk: 0}} />
        <Walkers t={t} n={5} x0={0} x1={100} z={[6.0, 6.6]} seed={14} /></>; }
    case 'd_tiny':
      return <>{world}<Mouth open={0} t={t} /><H spec={Q.TINY} move={Q.TINY_UP} t={t} cam={cam} />
        {Q.STREET_S.slice(0, 4).map((r, k) => <DirtPatch key={k} x={r.x} z={-9 - r.spec.d / 2} ry={0} w={r.spec.w} d={r.spec.d} />)}</>;
    case 'd_limps':
      return <>{world}<Mouth open={0} t={t} /><H spec={Q.TINY} move={Q.TINY_LIMP} t={t} cam={cam} />{Q.LIMP_COL.map((w) => <H key={w.spec.id} spec={w.spec} move={w.move} t={t} cam={cam} />)}</>;
    case 'd_school': { setHouseLights(0.1);
      return <>{day}<WalkHouse spec={Q.SCHOOL} move={parked(Q.SCHOOL_AT.x, Q.SCHOOL_AT.z, 0)} t={t} />
        {Q.SCHOOL_KIDS.map((k, i) => <Roblox key={i} c={{who: i < 3 ? KIDS[i] : FOLK_DAY[(i * 5 + 1) % 16], p: [k.x, 0.12, k.z], ry: k.ry, t: t + i * 0.3, expr: 'laugh', talk: 0.3 + 0.3 * Math.abs(Math.sin(t * 8 + i)), blink: true,
          hands: i % 2 === 0 ? {r: [-0.2, 1.3, 0.62], k: 1} : {l: [0.15, 0.9, 0.2], r: [-0.15, 0.9, 0.2], k: 0.8}, lean: i % 2 ? 0.25 + 0.1 * Math.sin(t * 9 + i) : 0}} />)}
        <Roblox c={{who: TOBY, p: Q.TOBY_SCHOOL, ry: PI + 0.1, t, expr: 'sad', nod: 0.3, blink: true}} /></>; }
    case 'd_dad': { setHouseLights(0.1); const sw = Math.max(0, Math.sin((t - R.d_dad) * 5.5));
      const hp: [number, number, number] = [Q.DAD_P[0] + 0.45, 1.35 + 0.25 * sw, Q.DAD_P[2] + 0.35];
      return <>{day}<Street t={t} cam={cam} /><H spec={Q.TINY} move={Q.TINY_HOME} t={t} />
        <Roblox c={{who: DAD, p: Q.DAD_P, ry: 0.4, t, expr: 'grin', blink: true, talk: 0.25 + 0.25 * Math.abs(Math.sin(t * 7)), hands: {r: hp, k: 1, space: 'world'}}} /><Hammer p={[hp[0], hp[1] + 0.12, hp[2]]} ry={0.4} rx={-0.3 - 0.6 * sw} />
        <Roblox c={{who: TOBY, p: [Q.DAD_P[0] + 1.6, 0.12, Q.DAD_P[2] + 0.9], ry: -0.6, t, expr: 'smile', look: -0.4, blink: true}} /></>; }
    case 'd_grandpa': { setHouseLights(0.1); const up = Q.sm((t - Q.wordAt(/^.Don't/, 44) + 0.25) / 0.35);
      return <>{day}<Street t={t} cam={cam} /><H spec={Q.TINY} move={Q.TINY_HOME} t={t} />
        <Roblox c={{who: GRANDPA, p: Q.GPA_P, ry: 0.1, t, expr: up > 0.5 ? 'angry' : 'neutral', talk: t > 44.95 && t < 47.4 ? 0.2 + 0.25 * Math.abs(Math.sin(t * 7)) : 0, blink: true,
          hands: {r: [-0.32, 1.05 + 0.75 * up, 0.3], k: up}}} /></>; }
    case 'd_alive':
      return <>{world}<Mouth open={0} t={t} /><H spec={Q.TINY} move={Q.TINY_UP} t={t} cam={cam} /><LowMist cam={cam} t={t} c={[Q.TINY_X, 0, -6]} r={30} n={60} op={0.16} y={0.6} s={0.5} /></>;
    // ---------------------------------------------------------------- e: the humming
    case 'e_hill': case 'e_hum':
      return <>{world}<Mouth open={Q.humOpen(t)} t={t} /><HillGrass t={t} /><TownSit t={t} cam={cam} /></>;
    case 'e_other':
      return <>{world}<Mouth open={Q.humOpen(t)} t={t} /><HillGrass t={t} />{Q.AWAY.map((w) => <H key={w.spec.id} spec={w.spec} move={w.move} t={t} cam={cam} />)}</>;
    case 'e_until':
      return <>{world}<Mouth open={Q.humOpen(t)} t={t} /><HillGrass t={t} /></>;
    // ---------------------------------------------------------------- f: last night
    case 'f_loud': { const k = Q.sm((t - Q.T_CRACK) / 0.18), sh = Q.sm((t - R.f_loud - 0.8) / 2.0);
      return <>{world}<Mouth open={0.012} t={t} chew={0} /><Street t={t} cam={cam} />
        <H spec={Q.TINY} move={Q.TINY_HOME} t={t} shake={0.6 * sh}><TobyWin t={t} hands /><Crack p={[1.35, 1.85, Q.TINY.d / 2 + 0.03]} s={1.5} k={k} /></H></>; }
    case 'f_stood':
      return <>{world}<Mouth open={0.012} t={t} />{Q.STREET_UP().map((h) => <H key={h.spec.id} spec={h.spec} move={h.move} t={t} cam={cam} mood="scared" />)}
        <H spec={Q.MAXH} move={Q.MAX_STOOD} t={t} cam={cam} /><H spec={Q.TINY} move={Q.TINY_STOOD} t={t} cam={cam} /></>;
    case 'f_ran':
      return <>{world}<Mouth open={0.012} t={t} /><HillGrass t={t} />{Q.RUN_UP.map((w, i) => <H key={i} spec={{...w.spec, id: 'run' + i}} move={w.move} t={t} hill cam={cam} mood="scared" />)}</>;
    case 'f_max': case 'f_hurry': {
      const point = n === 'f_hurry' ? Q.sm((t - R.f_hurry + 0.15) / 0.3) : 0;
      return <>{world}<Mouth open={0.012} t={t} /><H spec={Q.TINY} move={Q.TINY_WAIT} t={t} cam={cam} />
        {Q.STREET_S.slice(4).map((r) => <DirtPatch key={r.spec.id} x={r.x} z={-9 - r.spec.d / 2} ry={0} w={r.spec.w} d={r.spec.d} />)}
        <DirtPatch x={Q.MAX_X} z={Q.MAX_Z} ry={0} w={Q.MAXH.w} d={Q.MAXH.d} />
        <WalkHouse spec={Q.MAXH} move={Q.MAX_RUN} t={t}><MaxWin t={t} point={point} /></WalkHouse></>; }
    case 'f_limp': case 'f_alone':
      return <>{world}<Mouth open={0.012} t={t} />
        {[...Q.STREET_S, ...Q.STREET_N].map((r, k) => <DirtPatch key={k} x={r.x} z={(k < 6 ? -1 : 1) * (9 + r.spec.d / 2)} ry={0} w={r.spec.w} d={r.spec.d} />)}
        <DirtPatch x={Q.MAX_X} z={Q.MAX_Z} ry={0} w={Q.MAXH.w} d={Q.MAXH.d} /><DirtPatch x={Q.TINY_X} z={Q.TINY_Z} ry={0} w={Q.TINY.w} d={Q.TINY.d} />
        <H spec={Q.TINY} move={Q.TINY_GO} t={t} cam={cam} /></>;
    case 'f_inside':
      return <>{world}<H spec={Q.TINY} move={Q.TINY_GO} t={t} room={false}><TinyRoom t={t} tFall={R.f_inside + 0.1} tScream={Q.wordAt(/^screaming/, 83)} tHold={Q.wordAt(/^.Hold/, 84.5)} /></H></>;
    // ---------------------------------------------------------------- g: from the window, the whole town climbs the hill
    case 'g_watch': case 'g_list':
      return <>{world}<Mouth open={0.012} t={t} /><HillGrass t={t} />
        <H spec={Q.TINY} move={Q.TINY_WATCH} t={t} cam={cam}><TobyWin t={t} expr="sad" /></H>
        {Q.CLIMBERS.map((w) => <WalkHouse key={w.spec.id} spec={w.spec} move={w.move} t={t} ground={groundY}>{w.spec.id === 'max' ? <MaxWin t={t} laugh={0} light={0.6} /> : null}</WalkHouse>)}</>;
    case 'g_open': case 'g_mouth': case 'g_teeth': case 'g_in': case 'g_max': case 'g_crunch':
      return <>{world}<Mouth open={Q.mouthOpenG(t)} t={t} /><HillGrass t={t} />
        {Q.INTO_LINE.map((w) => <H key={w.spec.id} spec={w.spec} move={w.move} t={t} hill cam={cam} folk={0} />)}
        <WalkHouse spec={Q.MAXH} move={Q.MAX_INTO} t={t} ground={groundY} post={falls}><MaxWin t={t} laugh={0} light={1 - Q.sm((t - Q.T_DARK) / 0.35)} /></WalkHouse></>;
    // ---------------------------------------------------------------- h: this morning
    case 'h_morning': case 'h_ours': case 'h_called': case 'h_slow':
      return <>{morn}<HillGrass t={t} /><Prints pts={Q.PRINTS} />{Q.GONE_PATCHES.map((p, i) => <DirtPatch key={i} x={p.x} z={p.z} ry={p.ry} w={p.w} d={p.d} />)}
        <H spec={Q.TINY} move={Q.TINY_MORN} t={t} post={threeLegs}>{n === 'h_ours' || n === 'h_slow' ? <TobyWin t={t} expr="sad" night={false} /> : null}</H></>;
    // ---------------------------------------------------------------- i: Dad fixed the leg. Tonight the humming is back
    case 'i_worst': case 'i_fixed': { const fixed = n === 'i_fixed', sw = fixed ? 0 : Math.max(0, Math.sin((t - R.i_worst) * 6));
      const leg = houseState(rigOf(Q.TINY), Q.TINY_UP, 1e4, Q.TINY.seed), K = leg.knees[0], dp: [number, number, number] = [K[0] - 1.0, 0.12, K[2] + 0.9];
      const hp: [number, number, number] = [K[0] - 0.4, K[1] - 0.2 + 0.3 * sw, K[2] + 0.45];
      return <>{morn}<Prints pts={Q.PRINTS} />{Q.GONE_PATCHES.map((p, i) => <DirtPatch key={i} x={p.x} z={p.z} ry={p.ry} w={p.w} d={p.d} />)}
        <H spec={fixed ? Q.TINY_FIXED : Q.TINY} move={Q.TINY_UP} t={1e4} />
        <Roblox c={{who: DAD, p: dp, ry: 0.75 + PI * 0.25, t, expr: fixed ? 'grin' : 'neutral', blink: true, hands: fixed ? undefined : {r: hp, k: 1, space: 'world'}, wave: fixed ? 0.6 : 0, waveT: t}} />
        {!fixed && <Hammer p={[hp[0], hp[1] + 0.12, hp[2]]} ry={1.2} rx={-0.3 - 0.7 * sw} />}
        <Roblox c={{who: TOBY, p: fixed ? [Q.TINY_X + 3.4, 0.12, -5.0] : [Q.TINY_X - 0.4, 0.12, -5.6], ry: fixed ? -2.4 : 0.48, t, expr: fixed ? 'scared' : 'worried', look: fixed ? 0.6 : 0.1 * Math.sin(t), blink: true}} /></>; }
    case 'i_back': case 'i_end': {
      const m = n === 'i_back' ? Q.TINY_HOME : Q.TINY_CALLED;
      return <>{world}<Mouth open={n === 'i_end' ? Q.humOpen(t) + 0.06 * Q.sm((t - 132.6) / 1.5) : Q.humOpen(t)} t={t} /><HillGrass t={t} />
        {[...Q.STREET_S, ...Q.STREET_N].map((r, k) => <DirtPatch key={k} x={r.x} z={(k < 6 ? -1 : 1) * (9 + r.spec.d / 2)} ry={0} w={r.spec.w} d={r.spec.d} />)}
        <H spec={Q.TINY_FIXED} move={m} t={t}><TobyWin t={t} expr="scared" hands /></H></>; }
    default:
      return <>{world}<Mouth open={0} t={t} /></>;
  }
};
// ------------------------------------------------------------------ after: drifting leaves round the camera, camera fill
const N = 500, BOX = 26;
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const Leaves: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const mesh = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.1, 0.07), m = new THREE.MeshStandardMaterial({color: '#5a6a34', roughness: 0.9, side: THREE.DoubleSide});
    const im = new THREE.InstancedMesh(g, m, N); im.frustumCulled = false;
    const c = new THREE.Color(); for (let i = 0; i < N; i++) im.setColorAt(i, c.set(['#5a6a34', '#7a5a2c', '#6a7a3a', '#8a6a3a'][i % 4]).multiplyScalar(0.7 + 0.5 * rnd(i + 9)));
    return im; }, []);
  const o = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    const fall = 0.45 + 0.4 * rnd(i + 3), wind = 0.9 + 0.7 * rnd(i + 5);
    const wrap = (v: number, c: number) => c + ((((v - c) % BOX) + BOX * 1.5) % BOX) - BOX / 2;
    const x = wrap(rnd(i) * 400 + wind * t + 0.4 * Math.sin(t * 1.3 + i), cam.x);
    const z = wrap(rnd(i + 2) * 400 + 0.5 * Math.sin(t * 0.9 + i * 0.7), cam.z);
    let y = cam.y - 4 + ((((rnd(i + 1) * 40 - fall * t) % 10) + 10) % 10), X = x, Z = z;
    // never right at the lens: push leaves out to 2.5 m from the camera
    const dx = X - cam.x, dy = y - cam.y, dz = Z - cam.z, dd = Math.hypot(dx, dy, dz); if (dd < 2.5) { const k = 2.5 / Math.max(0.01, dd); X = cam.x + dx * k; y = cam.y + dy * k; Z = cam.z + dz * k; }
    o.position.set(X, Math.max(groundY(X, Z) + 0.05, y), Z); o.rotation.set(t * (2 + 3 * rnd(i + 6)) + i, t * (1.5 + 2 * rnd(i + 7)), t * 2.5 * rnd(i + 8));
    o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};
const CamFill: React.FC<{cam: THREE.Vector3}> = ({cam}) => <pointLight position={[cam.x, cam.y + 0.8, cam.z]} intensity={5} distance={18} decay={1.2} color="#a8bce6" />;
export const SetAfter: React.FC<P> = ({f, cam}) => <><Leaves t={f / 30} cam={cam} /><CamFill cam={cam} /></>;
void HILL;
