// 11 THE 3 AM BUS v1 (2026-12-09) — Pine Hollow at 3 AM: fog, dead street lights, the rusted school bus with the kids' hands on every window.
// Rewatch rule: the real people blink (Eli, Mia, the kids, the real Dad, the real Lily); the copies never do (Mom, Dad, Noah, the town, the Lily on the bus).
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {PineHollow, TreeLine, StreetFog, TownGlows, TownLights, Swings, lotW, winSlots, Poster, STOP, type Lot} from '../../engine/kits/bustown/town';
import {SchoolBus, busKids, aisleKids, busW, BUS, WIN_X, type BusP, type BusKid} from '../../engine/kits/bustown/bus';
import {KaiHouse, type KaiHouseP} from '../../engine/kits/hollow/houses';
import {NightSky} from '../../engine/kits/hollow/town';
import {Slippers} from '../../engine/kits/sleepwalk/home';
import {RDog} from '../../engine/kits/lightsout/props';
import {Roblox, sitHeight, type RobloxP} from '../../engine/chars/roblox';
import {Crowd} from '../../engine/chars/crowd';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {WIN_KID, REAL_DAD, ELI, LILY, MIA, NOAH, MOM, DAD, TOWN} from './cast';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';
import {todOf} from './look';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'bus/voice_v1.wav', bed: 'bus/bed_v1.wav'};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
type V3 = Q.V3;
const PI = Math.PI;

// the hook's window: dark in the static town; its own lamp switches on when the boy comes to the window
Q.HOOK_LOT.lit[Q.WIN_SLOT] = false; Q.HOOK_LOT.curtain[Q.WIN_SLOT] = true;

/** the town clock of the story: lights on until w_lights, off after (2:59), the windows all light up again on s_street */
const roomsAt = (t: number) => t < R.w_lights + 0.25 ? 1 : t < R.w_lights + 1.6 ? [1, 0.62, 0.3, 0][Math.min(3, Math.floor((t - R.w_lights - 0.25) / 0.38))] : t >= R.s_street ? 1 : 0;
const lampsAt = (t: number) => t < R.w_lights + 1.0 ? 1 : t < R.w_lights + 1.25 ? (Math.sin(t * 60) > 0 ? 0.6 : 0.1) : 0;
const allLitAt = (t: number) => t >= R.s_street && t < R.r_rule ? 1 : 0;

/** the street at 3 AM: town + Eli's house + trees + fog */
const Town: React.FC<{t: number; cam: THREE.Vector3; eli?: KaiHouseP; fog?: number; doors?: (L: Lot) => number; rooms?: number; lamps?: number}> = ({t, cam, eli = {}, fog = 1, doors, rooms, lamps}) => {
  const rm = rooms ?? roomsAt(t), lp = lamps ?? lampsAt(t);
  return <>
    <PineHollow rooms={rm} lamps={lp} allLit={allLitAt(t)} doors={doors} /><TreeLine /><Swings t={t} k={0.5} />
    <KaiHouse hall={0} bed={0} porchL={0} clock={t < R.n_clock + 0.45 ? '2:59' : '3:00'} {...eli} />
    {lp > 0 && <><TownLights k={lp} /><TownGlows k={lp} /></>}
    {fog > 0 && <StreetFog cam={cam} t={t} cx={cam.x} len={180} n={170} op={0.2 * fog} />}
  </>;
};
const NoSky = NightSky; void NoSky;
/** the bus + the kids inside it + the driver (a still, dark shape at the wheel: the real Dad, revealed at d_dad) */
const Bus: React.FC<BusP & {kids?: boolean; driver?: boolean; skip?: (k: BusKid) => boolean; turn?: number; dexpr?: RobloxP['expr']; long?: boolean}> = ({kids = true, driver = true, skip, turn = 0, dexpr = 'neutral', long = false, ...b}) => {
  const sp = busW(b.p, b.ry, [BUS.front - 0.78, BUS.floor + 0.5 + 0.05 - sitHeight(REAL_DAD), 0.6]), t = b.t ?? 0;
  return <><SchoolBus {...b} />{kids && <Crowd t={t} people={long ? aisleKids(b.p, b.ry, b.aisle ?? 10.2, 1.5) : busKids(b.p, b.ry, 1, skip)} />}
    {driver && <Roblox c={{who: REAL_DAD, p: sp, ry: Math.atan2(Math.cos(b.ry), -Math.sin(b.ry)) + turn * 1.9, sit: 1, sitFix: true, t, expr: dexpr, blink: true, look: turn * 0.5,
      hands: turn > 0.05 ? undefined : {l: busW(b.p, b.ry, [BUS.front - 0.36, BUS.floor + 1.08, 0.78]), r: busW(b.p, b.ry, [BUS.front - 0.36, BUS.floor + 1.08, 0.42]), k: 1, space: 'world'}}} />}</>;
};
/** a bus-local point at Eli's (world) */
const EB = (t: number, L: V3) => busW(Q.eliBus(t), Q.BUS_RY, L);
const MIA_SKIP = (k: BusKid) => k.side < 0 && Math.abs(k.x - WIN_X[Q.MIA_WIN_I]) < 0.5;
/** Mia at her window in the bus, hands on the glass */
const miaInBus = (t: number, o: Partial<RobloxP> = {}): RobloxP => {
  const hx = WIN_X[Q.MIA_WIN_I], g = -(BUS.hw - 0.0);
  return {who: MIA, p: EB(t, Q.MIA_LOCAL), ry: Q.BUS_RY + PI, t, blink: true, expr: 'sad',
    hands: {l: EB(t, [hx + 0.2, 2.12, g]), r: EB(t, [hx - 0.2, 2.16, g]), k: 1, space: 'world'}, ...o};
};
/** cold moonlight inside Eli's room (through the window) + the faint glow that lets faces read */
const EliRoom: React.FC<{k?: number}> = ({k = 1}) => <>
  <pointLight position={[-3.3, 5.2, 13.2]} intensity={6 * k} distance={6} decay={1.5} color="#9ab0e0" />
  <pointLight position={[-2.0, 4.6, 15.8]} intensity={1.6 * k} distance={6} decay={1.5} color="#6a7aa8" /></>;
/** memorial candles at the bus stop (warm flicker) */
const Candles: React.FC<{t: number; at: V3; n?: number}> = ({t, at, n = 7}) => {
  const wax = React.useMemo(() => new THREE.MeshStandardMaterial({color: '#e8e0c8', roughness: 0.7}), []), fl = React.useMemo(() => new THREE.MeshStandardMaterial({color: '#ffd080', emissive: '#ffa040', emissiveIntensity: 3}), []);
  return <group position={at}>{Array.from({length: n}, (_, i) => { const x = (i - n / 2) * 0.17 + Q.rnd(i) * 0.06, z = Q.rnd(i + 9) * 0.2, h = 0.08 + Q.rnd(i + 3) * 0.1;
    return <group key={i} position={[x, 0, z]}><mesh material={wax} position={[0, h / 2, 0]}><cylinderGeometry args={[0.03, 0.03, h, 10]} /></mesh>
      <mesh material={fl} position={[0, h + 0.03, 0]} scale={[1, 1.4 + 0.3 * Math.sin(t * 13 + i), 1]}><sphereGeometry args={[0.014, 8, 6]} /></mesh></group>; })}
    <pointLight position={[0, 0.5, 0.25]} intensity={2.2 + 0.4 * Math.sin(t * 9)} distance={4} decay={1.6} color="#ffb060" /></group>;
};
/** a neighbour hammering a plank across a downstairs window (w_nail) */
const Hammering: React.FC<{t: number; L: Lot}> = ({t, L}) => {
  const s = winSlots(L.w)[0], hd = L.d / 2, y0 = L.porch && Math.abs(s.lx) < Math.min(5.4, L.w * 0.5) / 2 ? 0.5 : 0.05;
  const swing = Math.max(0, Math.sin(t * 7.5)), hit = lotW(L, s.lx + 0.45, 2.05, -hd - 0.12), up = lotW(L, s.lx + 0.55, 2.6, -hd - 0.45);
  const rh = Q.lerp3(hit, up, swing), lh = lotW(L, s.lx - 0.5, 2.05, -hd - 0.14);
  const wood = React.useMemo(() => new THREE.MeshStandardMaterial({color: '#6a5640', roughness: 0.95}), []), steel = React.useMemo(() => new THREE.MeshStandardMaterial({color: '#4a4c50', roughness: 0.4, metalness: 0.8}), []);
  const man: RobloxP = {who: TOWN[0], p: lotW(L, s.lx, y0, -hd - 0.75), ry: L.ry, t, expr: 'neutral', hands: {l: lh, r: rh, k: 1, space: 'world'}};
  return <><Roblox c={man} />
    {[0, 1].map((k) => <mesh key={k} material={wood} position={lotW(L, s.lx, s.y0 + 0.25 + k * 0.9, -hd - 0.1)} rotation-y={L.ry} castShadow><boxGeometry args={[s.ww + 0.35, 0.16, 0.035]} /></mesh>)}
    <mesh material={wood} position={lotW(L, s.lx, 2.05, -hd - 0.1)} rotation-y={L.ry} castShadow><boxGeometry args={[s.ww + 0.35, 0.16, 0.035]} /></mesh>
    <group position={rh} rotation-y={L.ry}><mesh material={wood} position={[0, 0.05, 0]}><boxGeometry args={[0.03, 0.26, 0.03]} /></mesh><mesh material={steel} position={[0, 0.18, 0.03]}><boxGeometry args={[0.04, 0.05, 0.12]} /></mesh></group>
    <pointLight position={lotW(L, s.lx, 3.2, -hd - 1.8)} intensity={4} distance={6} decay={1.5} color="#ffd8a0" /></>;
};
/** scared neighbours at lit windows (they never blink) */
const Peekers: React.FC<{t: number; x0: number; x1: number; n?: number}> = ({t, x0, x1, n = 5}) => <>{Q.peekSpots(x0, x1, n).map((s, i) =>
  <Roblox key={i} c={{who: TOWN[(s.L.idx + s.slot) % TOWN.length], p: s.p, ry: s.ry + (Q.rnd(i) - 0.5) * 0.5, t, expr: i % 2 ? 'scared' : 'worried', lean: -0.08, look: (Q.rnd(i + 4) - 0.5) * 0.6,
    hands: i % 3 === 0 ? {r: Q.lerp3(s.p, lotW(s.L, winSlots(s.L.w)[s.slot].lx + 0.45, s.slot < 2 ? 2.1 : 5.0, -s.L.d / 2 + 0.2), 1), k: 1, space: 'world'} : undefined}} />)}</>;
/** Eli sitting on the edge of his bed, facing the window */
const eliOnBed = (t: number, o: Partial<RobloxP> = {}): RobloxP => ({who: ELI, p: [-4.45, 4.02 + 0.05 - sitHeight(ELI), 15.0], ry: -2.6, sit: 1, sitFix: true, t, blink: true, expr: 'worried', ...o});
/** standing at the porch edge / sitting on it */
const sitAt = (who: string, x: number, y: number, z: number, ry: number, o: Partial<RobloxP> = {}): RobloxP => ({who, p: [x, y + 0.05 - sitHeight(who), z], ry, sit: 1, sitFix: true, blink: true, expr: 'neutral', ...o});
/** two runners hand in hand: Eli pulls Lily */
const pair = (t: number, e: {p: V3; ry: number; u: number}, l: {p: V3; ry: number; u: number}, run = true): RobloxP[] => {
  const mid = Q.lerp3(e.p, l.p, 0.5); const hy = Math.max(e.p[1], l.p[1]) + 0.72;
  return [{who: ELI, p: e.p, ry: e.ry, t, walk: e.u / 0.8, stepLen: 0.8, stride: run ? 1.4 : 0.8, run: run ? 1 : 0, expr: 'scared', blink: true, hands: {l: [mid[0], hy, mid[2]], k: 1, space: 'world'}},
    {who: LILY, p: l.p, ry: l.ry, t, walk: l.u / 0.62, stepLen: 0.62, stride: run ? 1.4 : 0.8, run: run ? 1 : 0, expr: 'neutral', hands: {r: [mid[0], hy, mid[2]], k: 1, space: 'world'}}];
};
const side = (q: {p: V3; ry: number; u: number}, d: number) => ({...q, p: [q.p[0] + Math.cos(q.ry) * d, q.p[1], q.p[2] - Math.sin(q.ry) * d] as V3});

export const SetBefore: React.FC<P> = ({f, cam}) => {
  const t = f / 30, n = shotAt(f).name, tod = todOf(n); void tod;
  const eliBusP = Q.eliBus(t), eliBus = (o: Partial<BusP> & {kids?: boolean; driver?: boolean; skip?: (k: BusKid) => boolean; turn?: number; dexpr?: RobloxP['expr']; long?: boolean} = {}) =>
    <Bus p={eliBusP} ry={Q.BUS_RY} roll={Q.eliRoll(t)} door={Q.eliDoor(t)} hands={1} inside={0.25 + 0.6 * Q.eliDoor(t)} t={t} skip={MIA_SKIP} {...o} />;
  switch (n) {
    // ---------------------------------------------------------------- THE HOOK: the bus creeps down Maple St and stops at a house
    case 'h_road': case 'h_dark': case 'h_hands': case 'h_slow': case 'h_curtain': case 'h_never': {
      const bp = Q.hookBus(t), door = Q.hookDoor(t), w = Q.winSpot(), lampOn = Q.sm((t - R.h_curtain + 0.3) / 0.25);
      const out = n === 'h_never' ? Q.sm((t - R.h_never - 0.9) / 0.5) : 0;   // the boy is pulled back from the glass
      const lx = winSlots(Q.HOOK_LOT.w)[Q.WIN_SLOT].lx, hd = Q.HOOK_LOT.d / 2;
      const boy: RobloxP = {who: WIN_KID, p: lotW(Q.HOOK_LOT, lx - 0.1, 3.5, -hd + 0.62 + 0.8 * out), ry: w.ry, t, expr: 'scared', look: 0.25, blink: true,
        hands: {r: lotW(Q.HOOK_LOT, lx + 0.12, 4.95, -hd + 0.2), k: Q.sm((t - R.h_curtain - 0.5) / 0.35) * (1 - out), space: 'world'}};
      const lampP = lotW(Q.HOOK_LOT, lx + 0.5, 4.9, -hd + 1.05);
      return <><Town t={t} cam={cam} fog={n === 'h_road' ? 0.55 : 1} />
        <Bus p={bp} ry={Q.BUS_RY} roll={Q.hookRoll(t)} door={door} hands={n === 'h_road' || n === 'h_dark' ? 0 : n === 'h_hands' ? Q.hookHands(t) : 1} inside={0.25 + 0.6 * door} t={t} />
        {['h_dark', 'h_hands', 'h_slow'].includes(n) && <Peekers t={t} x0={-40} x1={30} n={6} />}
        {['h_curtain', 'h_never', 'h_slow'].includes(n) && lampOn > 0 && <><Roblox c={boy} />
          <pointLight position={lampP} intensity={9 * lampOn * (1 - Q.sm((t - R.h_never - 1.2) / 0.1))} distance={5} decay={1.4} color="#ffb870" /></>}
      </>; }
    // ---------------------------------------------------------------- 200 KIDS WENT OUTSIDE
    case 'p_went': { const b = Q.boyToBus(t);
      return <><Town t={t} cam={cam} doors={(L) => L === Q.HOOK_LOT ? 1.3 : 0} />
        <Bus p={Q.hookBus(R.h_never + 2)} ry={Q.BUS_RY} roll={Q.hookRoll(R.h_never + 2)} door={1} hands={1} inside={0.85} t={t} />
        <Roblox c={{who: WIN_KID, p: b.p, ry: b.ry, t, walk: b.u / 0.42, stepLen: 0.42, stride: b.u < 5.7 ? 0.7 : 0, expr: 'trance', blink: true}} />
        <Peekers t={t} x0={-45} x1={-20} n={3} /></>; }
    case 'p_back': { const bp = Q.hookBusAfter(t);
      return <><Town t={t} cam={cam} doors={(L) => L === Q.HOOK_LOT ? 1.3 : 0} />
        <Bus p={bp} ry={Q.BUS_RY} roll={Q.HOOK_STOP - bp[0]} door={1 - Q.sm((t - R.p_back) / 0.4)} hands={1} t={t} />
        <Slippers p={[Q.HOOK_LOT.x + 0.3, 0.07, 9.6]} ry={2.6} col="#6a7a90" sole="#4a5a70" apart={0.5} rot={1.2} />
        <pointLight position={lotW(Q.HOOK_LOT, 0, 2.2, -Q.HOOK_LOT.d / 2 + 1.0)} intensity={2.5} distance={5} decay={1.6} color="#ffc890" />
        <Peekers t={t} x0={-50} x1={10} n={4} /></>; }
    case 'p_stop': case 'p_wood':
      return <><Town t={t} cam={cam} fog={0.7} /><Candles t={t} at={[STOP.x, 0.12, STOP.z + 1.15]} n={9} />
        <pointLight position={[STOP.x, 2.2, STOP.z + 2.6]} intensity={3} distance={7} decay={1.5} color="#c8d4f0" /></>;
    // ---------------------------------------------------------------- HOW THE TOWN LIVES WITH IT
    case 'w_nail': { const L = Q.NAIL_LOT; return <><Town t={t} cam={cam} /><Hammering t={t} L={L} /></>; }
    case 'w_dogs': return <><Town t={t} cam={cam} />{Q.DOG_LOTS.map((L, i) => { const d = Q.dogSpot(L);
      return <group key={i} position={d.p} rotation-y={d.ry} scale={[1, 0.62, 1]}><RDog p={[0, 0, 0]} ry={0} s={1.0} glow={0} collar="#5a2a1e" fur={i ? '#3a2e26' : '#8a6a48'} /></group>; })}
      {Q.DOG_LOTS.map((L, i) => <pointLight key={'l' + i} position={lotW(L, 0, 3.0, -L.d / 2 - 1.2)} intensity={3} distance={5} decay={1.6} color="#ffc890" />)}</>;
    case 'w_clock': case 'n_clock': return <><Town t={t} cam={cam} /><Roblox c={eliOnBed(t, {expr: 'worried', look: 0.3})} /><EliRoom k={0.8} />
      <pointLight position={[-4.0, 4.4, 16.4]} intensity={1.2} distance={1.4} decay={1.6} color="#ff3020" /></>;
    case 'w_lights': return <><Town t={t} cam={cam} fog={0.8} /></>;
    case 'w_wait': { const L = Q.WAIT_LOT, s = winSlots(L.w)[1], hd = L.d / 2;
      const fam: RobloxP[] = [{who: TOWN[1], p: lotW(L, s.lx - 0.35, 0.5, -hd + 0.6), ry: L.ry + PI, t, expr: 'scared', lean: -0.06, hands: {r: lotW(L, s.lx - 0.1, 2.3, -hd + 0.25), k: 1, space: 'world'}},
        {who: TOWN[4], p: lotW(L, s.lx + 0.45, 0.5, -hd + 0.85), ry: L.ry + PI + 0.15, t, expr: 'worried'}, {who: WIN_KID, p: lotW(L, s.lx + 0.05, 0.5, -hd + 0.45), ry: L.ry + PI, t, expr: 'scared', blink: true}];
      return <><Town t={t} cam={cam} />{fam.map((c, i) => <Roblox key={i} c={c} />)}
        <pointLight position={lotW(L, s.lx, 2.4, -hd - 1.6)} intensity={5} distance={5} decay={1.5} color="#9ab0e0" />
        <pointLight position={lotW(L, s.lx + 0.9, 1.6, -hd + 1.8)} intensity={1.6} distance={3} decay={1.6} color="#ffb870" /></>; }
    // ---------------------------------------------------------------- ELI, MIA, NOAH
    case 'm_eli': return <><Town t={t} cam={cam} /><Roblox c={eliOnBed(t)} /><EliRoom /></>;
    case 'm_since': return <><Town t={t} cam={cam} fog={0.7} /><Poster p={Q.MIA_POSTER} ry={0} name="MIA R." age={16} seed={7} s={1.15} />
      <Candles t={t} at={[STOP.x + 2.4, 0.12, STOP.z + 1.15]} n={6} /></>;
    case 'm_mia': case 'm_said': { const talk = n === 'm_said' ? Q.talkAt(t, R.m_said, R.m_gone) : 0;
      return <><Town t={t} cam={cam} eli={{porchL: 1}} />
        <Roblox c={sitAt(ELI, -0.55, 0.5, 9.95, PI + 0.25, {expr: n === 'm_mia' ? 'laugh' : 'worried', look: n === 'm_mia' ? 0.15 : 0.2})} />
        <Roblox c={sitAt(MIA, 0.4, 0.5, 9.95, PI - 0.3, {expr: n === 'm_mia' ? 'smile' : 'worried', look: n === 'm_mia' ? -0.12 : -0.18, talk})} />
        <pointLight position={[0, 2.9, 10.6]} intensity={5} distance={6} decay={1.5} color="#ffcf90" /></>; }
    case 'm_noah': { const q = Q.noahToBus(t); return <><Town t={t} cam={cam} doors={(L) => L === Q.MIA_LOT ? 1.3 : 0} />
      <Bus p={Q.MIA_BUS} ry={Q.BUS_RY} roll={0} door={1} hands={1} inside={0.85} t={t} />
      <Roblox c={{who: NOAH, p: q.p, ry: q.ry, t, walk: q.u / 0.38, stepLen: 0.38, stride: 0.7, expr: 'trance', blink: true}} />
      <Peekers t={t} x0={0} x1={45} n={4} /></>; }
    case 'm_back': case 'm_same': case 'm_blink': {
      const noah: RobloxP = {who: NOAH, p: [Q.MIA_LOT.x + 0.1, 0.05, n === 'm_back' ? 6.4 : 6.0], ry: n === 'm_back' ? 0 : PI, t, expr: n === 'm_back' ? 'neutral' : 'smile', look: n === 'm_blink' ? 0.12 : 0, nod: n === 'm_blink' ? -0.05 : 0};
      return <><Town t={t} cam={cam} doors={(L) => L === Q.MIA_LOT ? (n === 'm_back' ? 1.1 : 0.9) : 0} /><Roblox c={noah} />
        {n === 'm_back' && <Roblox c={{who: MIA, p: lotW(Q.MIA_LOT, 0, 0.5, -Q.MIA_LOT.d / 2 - 0.5), ry: PI, t, expr: 'scared', blink: true}} />}
        <pointLight position={[Q.MIA_LOT.x - 1.2, 2.2, 3.6]} intensity={2.6} distance={6} decay={1.5} color="#a8b8e0" /></>; }
    case 'm_gone': return <><Town t={t} cam={cam} doors={(L) => L === Q.MIA_LOT ? 1.0 + 0.08 * Math.sin(t * 1.3) : 0} />
      <Poster p={[Q.MIA_LOT.x + 1.6, 0.95, 7.53]} ry={PI} name="MIA R." age={16} seed={7} /></>;
    // ---------------------------------------------------------------- TONIGHT: THE BUS STOPS AT ELI'S HOUSE
    case 'n_stop': case 'n_mia': case 'n_cry': case 'n_words': case 'n_help': case 'n_behind': {
      const talk = n === 'n_words' || n === 'n_help' ? 0.25 + 0.4 * Math.abs(Math.sin(t * 5.2)) : n === 'n_behind' ? Q.talkAt(t, R.n_behind + 0.8, R.s_turn) * 1.2 : 0;
      const momIn = n === 'n_behind' ? Q.sm((t - R.n_behind - 0.5) / 1.0) : 0;
      return <><Town t={t} cam={cam} />{eliBus({clear: n === 'n_stop' ? -1 : Q.MIA_WIN_I})}
        {n !== 'n_stop' && <Roblox c={miaInBus(t, {talk, expr: n === 'n_mia' ? 'worried' : 'sad', nod: n === 'n_cry' ? 0.08 * Math.sin(t * 9) : -0.12})} />}
        {n !== 'n_stop' && <><pointLight position={EB(t, [WIN_X[Q.MIA_WIN_I], 2.6, -0.1])} intensity={3} distance={2.5} decay={1.6} color="#c8d4ec" />
          <pointLight position={EB(t, [WIN_X[Q.MIA_WIN_I], 2.35, -(BUS.hw - 0.35)])} intensity={2.2} distance={1.3} decay={1.6} color="#b8c8e8" /></>}
        {(n === 'n_help' || n === 'n_behind') && <pointLight position={[-3.3, 5.0, 11.4]} intensity={3.5} distance={3.5} decay={1.6} color="#9ab0e0" />}
        <Roblox c={{who: ELI, p: Q.ELI_WIN, ry: PI, t, blink: true, expr: n === 'n_help' ? 'worried' : 'scared', nod: 0.25}} />
        {momIn > 0 && <Roblox c={{who: MOM, p: Q.lerp3([-2.4, Q.U, 14.6], Q.MOM_BEHIND, momIn), ry: PI + 0.1, t, expr: 'smile'}} />}
        <EliRoom /></>; }
    case 's_turn': case 's_mom': case 's_bed': case 's_blink': {
      const turn = n === 's_turn' ? Q.sm((t - R.s_turn - 0.15) / 0.5) : 1;
      return <><Town t={t} cam={cam} />{eliBus({clear: Q.MIA_WIN_I})}<Roblox c={miaInBus(t, {expr: 'sad'})} />
        <Roblox c={{who: ELI, p: Q.ELI_WIN, ry: PI - turn * (PI - 0.12), t, blink: true, expr: 'scared', lean: -0.06 * turn}} />
        <Roblox c={{who: MOM, p: Q.MOM_BEHIND, ry: PI + 0.1 - turn * 0.0, t, expr: n === 's_blink' ? 'smile' : 'smile', talk: n === 's_bed' || n === 's_mom' ? Q.talkAt(t, R.s_mom + 3.2, R.s_blink) : 0, look: n === 's_blink' ? 0.1 : 0}} />
        <EliRoom /></>; }
    case 's_run': case 's_dad': { const q = Q.landingRun(t), stop = n === 's_dad';
      const eli: RobloxP = stop ? {who: ELI, p: Q.kw([1.0, Q.U, -0.9]), ry: 0.1, t, expr: 'scared', blink: true} : {who: ELI, p: q.p, ry: q.ry, t, walk: q.u / 0.8, stepLen: 0.8, stride: 1.4, run: 1, expr: 'scared', blink: true};
      return <><Town t={t} cam={cam} />{eliBus()}<Roblox c={eli} />
        <Roblox c={{who: DAD, p: Q.kw([0.93, Q.stairY(2.1) - 0.02, 2.1]), ry: PI, t, expr: 'neutral', nod: -0.15}} />
        <Roblox c={{who: MOM, p: Q.kw([-1.1, Q.U, -0.9]), ry: PI / 2, t, expr: 'smile'}} />
        <pointLight position={Q.kw([0.9, 4.5, -1.6])} intensity={3} distance={6} decay={1.5} color="#8a9ad0" />
        <pointLight position={Q.kw([0.9, 3.6, 3.6])} intensity={2.5} distance={4} decay={1.6} color="#a8b8e8" /></>; }
    case 's_look': case 's_lily': {
      const eli: RobloxP = n === 's_look' ? {who: ELI, p: [3.3, Q.U, 12.72], ry: PI, t, expr: 'scared', blink: true}
        : {who: ELI, p: [4.0, Q.U, 13.3], ry: Math.PI * 0.75, t, expr: 'scared', blink: true, hands: {r: [4.35, 4.15, 13.75], k: Q.sm((t - R.s_lily - 0.2) / 0.3), space: 'world'}};
      return <><Town t={t} cam={cam} />{eliBus()}<Roblox c={eli} />
        <LilyBed /><Roblox c={sitAt(LILY, Q.LILY_BED[0] - 0.2, 4.0, Q.LILY_BED[2] - 0.5, -PI * 0.2, {expr: 'neutral', blink: false, look: 0.2, hands: n === 's_lily' ? {l: [4.35, 4.15, 13.75], k: Q.sm((t - R.s_lily - 0.2) / 0.3), space: 'world'} : undefined})} />
        <pointLight position={[3.3, 5.2, 13.2]} intensity={5} distance={6} decay={1.5} color="#9ab0e0" /></>; }
    case 's_street': case 's_stare': case 's_nobody': case 's_years': case 's_away':
      return <><Town t={t} cam={cam} />{eliBus()}<Crowd t={t} people={Q.windowFolk(-120, 120)} />
        <Roblox c={{who: ELI, p: [3.3, Q.U, 12.72], ry: PI, t, expr: 'scared', blink: true}} />
        {(n === 's_stare' || n === 's_nobody') && <pointLight position={[cam.x, cam.y + 0.5, cam.z + 1]} intensity={6} distance={14} decay={1.3} color="#a8b8e0" />}</>;
    // ---------------------------------------------------------------- I BROKE THE RULE
    case 'r_rule': { const e = Q.hallRun(t), l = side(Q.hallRun(t, 0.22), 0.45);
      return <><Town t={t} cam={cam} eli={{door: 1.35 * Q.sm((t - R.r_rule - 0.65) / 0.35), hall: 0}} />{eliBus()}{pair(t, e, l).map((c, i) => <Roblox key={i} c={c} />)}
        <pointLight position={Q.kw([0, 2.6, -2.0])} intensity={2.5} distance={6} decay={1.5} color="#8a9ad0" /></>; }
    case 'r_door': case 'r_street': { const e = Q.eliRun(t), l = side(Q.eliRun(t, 0.2), 0.5);
      return <><Town t={t} cam={cam} eli={{door: 1.35, porchL: n === 'r_door' ? 1 : 0}} />{n === 'r_door' && <pointLight position={[0.2, 2.9, 10.4]} intensity={4} distance={7} decay={1.5} color="#ffcf90" />}{eliBus()}{pair(t, e, l).map((c, i) => <Roblox key={i} c={c} />)}
        {n === 'r_street' && <Crowd t={t} people={Q.windowFolk(-60, 60)} />}</>; }
    case 'r_doors': case 'r_crowd': case 'r_silent': { const e = Q.eliRun(t), l = side(Q.eliRun(t, 0.2), 0.5);
      const lead: RobloxP[] = n === 'r_silent' ? [0, 1, 2].map((k) => { const x = 22 - (t - R.r_silent) * 4.2 + k * 1.6, z = -1.8 + k * 1.1;
        return {who: TOWN[(k * 2) % TOWN.length], p: [x, 0.02, z], ry: -PI / 2, t, walk: x / -0.9, stepLen: 0.9, stride: 1.5, run: 1, expr: 'neutral'}; }) : [];
      return <><Town t={t} cam={cam} eli={{door: 1.35}} doors={(L) => Q.doorOpen(L, t)} fog={n === 'r_doors' ? 0.45 : 1} />{eliBus()}
        {pair(t, e, l).map((c, i) => <Roblox key={i} c={c} />)}
        {n === 'r_doors' && <pointLight position={[-30, 4, 5]} intensity={5} distance={16} decay={1.3} color="#a8b8e0" />}
        <Crowd t={t} people={Q.runners(t)} />{lead.map((c, i) => <Roblox key={'r' + i} c={c} />)}</>; }
    // ---------------------------------------------------------------- INSIDE THE BUS
    case 'b_open': { const e = Q.eliRun(t), l = side(Q.eliRun(t, 0.2), 0.5);
      return <><Town t={t} cam={cam} eli={{door: 1.35}} doors={(L) => Q.doorOpen(L, t)} />{eliBus()}
        <pointLight position={EB(t, [3.95, 1.7, -1.9])} intensity={6 * Q.eliDoor(t)} distance={5} decay={1.5} color="#c4d0e8" />
        {pair(t, {...e, ry: Q.BUS_RY + PI}, {...l, ry: Q.BUS_RY + PI}, false).map((c, i) => <Roblox key={i} c={{...c, stride: 0}} />)}<Crowd t={t} people={Q.runners(t)} /></>; }
    case 'b_inside': case 'b_aisle': case 'b_mia': case 'b_saved': case 'b_rule': case 'd_turn': case 'd_dad': case 'd_left': {
      const long = n === 'b_inside' || n === 'b_aisle', aisle = 60;
      const grab = n === 'b_mia' ? Q.sm((t - R.b_mia - 0.25) / 0.35) : ['b_saved', 'b_rule', 'd_turn', 'd_dad', 'd_left'].includes(n) ? 1 : 0;
      const ePos = EB(t, [3.35, BUS.floor, -0.5]), mPos = EB(t, [2.2, BUS.floor, 0.0]), hand = EB(t, [2.78, BUS.floor + 0.88, -0.25]);
      const turn = n === 'd_turn' ? Q.sm((t - R.d_turn - 0.3) / 0.8) : n === 'd_dad' || n === 'd_left' ? 1 : 0;
      const miaTalk = n === 'b_saved' || n === 'b_rule' ? Q.talkAt(t, R.b_saved, R.d_turn) : 0;
      return <><Town t={t} cam={cam} eli={{door: 1.35}} doors={(L) => Q.doorOpen(L, t)} />
        {eliBus({aisle: long ? aisle : 10.2, shell: !long, long, kids: true, turn, dexpr: n === 'd_dad' ? 'smile' : 'neutral', inside: 1.1})}
        {long && <><pointLight position={EB(t, [-6, 2.6, 0])} intensity={6} distance={14} decay={1.3} color="#c4d0e8" /><pointLight position={EB(t, [-20, 2.6, 0])} intensity={6} distance={16} decay={1.3} color="#c4d0e8" /></>}
        {!long && <Roblox c={{who: ELI, p: ePos, ry: Q.BUS_RY - PI / 2 + (n === 'd_dad' || n === 'd_left' || n === 'd_turn' ? 2.6 : 0), t, expr: n === 'd_left' ? 'sad' : n === 'd_dad' ? 'wow' : 'scared', blink: true,
          hands: grab > 0 ? {l: hand, k: grab, space: 'world'} : undefined}} />}
        {!long && <Roblox c={{who: MIA, p: mPos, ry: Q.BUS_RY + PI / 2, t, expr: n === 'b_saved' ? 'smile' : n === 'b_rule' ? 'angry' : 'sad', blink: true, talk: miaTalk, hands: grab > 0 ? {r: hand, k: grab, space: 'world'} : undefined}} />}
        {!long && <Roblox c={{who: LILY, p: EB(t, [3.7, BUS.floor, -0.85]), ry: Q.BUS_RY - PI / 2 + (turn > 0.5 ? 2.0 : 0), t, expr: 'neutral'}} />}
        {!long && <pointLight position={EB(t, [3.0, 2.6, -0.2])} intensity={2.5} distance={3.5} decay={1.6} color="#c4d0e8" />}</>; }
    // ---------------------------------------------------------------- WE DROVE OUT OF TOWN
    case 'x_drive': case 'x_crowd':
      return <><Town t={t} cam={cam} eli={{door: 1.35}} doors={(L) => Q.doorOpen(L, t)} />{eliBus()}<Crowd t={t} people={Q.chasers(t)} /></>;
    case 'x_hold': case 'x_look': case 'x_noblink': { const up = n === 'x_hold' ? 0 : Q.sm((t - R.x_look - 0.2) / 0.5);
      const eSeat = EB(t, [2.3, BUS.floor + 0.48 + 0.05 - sitHeight(ELI), -0.92]), lSeat = EB(t, [2.3, BUS.floor + 0.48 + 0.05 - sitHeight(LILY), -0.42]);
      return <><Town t={t} cam={cam} doors={(L) => Q.doorOpen(L, t)} />{eliBus({inside: 1.1, shake: 1, skip: (k) => MIA_SKIP(k) || (k.side < 0 && Math.abs(k.x - 2.3) < 0.9)})}
        <pointLight position={EB(t, [3.1, 2.45, -0.6])} intensity={5} distance={3} decay={1.6} color="#c4d0e8" />
        <Roblox c={{who: ELI, p: eSeat, ry: Q.BUS_RY + PI / 2, sit: 1, sitFix: true, t, expr: n === 'x_noblink' ? 'worried' : 'sad', blink: true, look: n === 'x_hold' ? -0.3 : 0.35 * up}} />
        <Roblox c={{who: LILY, p: lSeat, ry: Q.BUS_RY + PI / 2, sit: 1, sitFix: true, t, expr: n === 'x_noblink' ? 'neutral' : 'neutral', look: -0.75 * up, nod: -0.35 * up,
          hands: {l: EB(t, [2.42, BUS.floor + 0.95, -0.72]), r: EB(t, [2.18, BUS.floor + 0.92, -0.72]), k: 1, space: 'world'}}} /></>; }
    case 'x_back': case 'x_porch': case 'x_pulled': {
      const pull = n === 'x_pulled' ? Q.sm((t - R.x_pulled - 0.1) / 1.0) : 0, shut = n === 'x_pulled' ? Q.sm((t - R.x_pulled - 1.15) / 0.4) : 0;
      const lily: RobloxP = {who: LILY, p: Q.lerp3([0.25, 0.5, 10.2], [0.05, 0.5, 12.4], pull), ry: PI, t, expr: 'scared', blink: true, talk: 0.5 + 0.4 * Math.abs(Math.sin(t * 7)), lean: -0.1 * pull,
        hands: {l: [0.0 + 0.12 * Math.sin(t * 11), 1.55 + 0.15 * Math.abs(Math.sin(t * 11)), 9.6], r: [0.5 - 0.12 * Math.sin(t * 11 + 1), 1.55 + 0.15 * Math.abs(Math.sin(t * 11 + 1)), 9.6], k: 1 - pull, space: 'world'}};
      const mom: RobloxP = {who: MOM, p: Q.lerp3([0.1, 0.5, 11.3], [0.05, 0.5, 13.3], pull), ry: PI, t, expr: 'smile', hands: {l: [0.0, 1.35, lily.p[2] + 0.1], r: [0.45, 1.35, lily.p[2] + 0.1], k: n === 'x_porch' ? Q.sm((t - R.x_porch - 2.3) / 0.4) : 1, space: 'world'}};
      return <><Town t={t} cam={cam} eli={{door: 1.35 * (1 - shut), porchL: 1}} doors={(L) => Q.doorOpen(L, t)} />
        {n === 'x_back' ? eliBus({inside: 1.0, shake: 1}) : null}
        {n === 'x_back' ? <Crowd t={t} people={Q.chasers(t, 180)} /> : null}
        <Roblox c={lily} />{(n !== 'x_porch' || t > R.x_porch + 2.0) && <Roblox c={mom} />}
        <PorchGlass />
        {n !== 'x_back' && <pointLight position={[0.3, 1.9, 8.4]} intensity={3.5} distance={4} decay={1.6} color="#c8d4ec" />}
        <pointLight position={[0.2, 2.9, 10.6]} intensity={5} distance={6} decay={1.5} color="#ffcf90" /></>; }
    case 'z_fog': case 'z_check': {
      const lilyP = EB(t, [BUS.rear + 0.5, BUS.floor + 0.1, 0]);
      return <><Town t={t} cam={cam} fog={n === 'z_fog' ? 0.35 : 1.3} />{eliBus({tail: n === 'z_check' ? 0.5 : 1, inside: 0.5})}
        <Roblox c={{who: LILY, p: lilyP, ry: Q.BUS_RY + PI / 2 + PI, t, expr: 'neutral', hands: {l: EB(t, [BUS.rear - 0.02, 2.15, 0.22]), r: EB(t, [BUS.rear - 0.02, 2.12, -0.22]), k: 1, space: 'world'}}} />
        {n === 'z_check' && <pointLight position={EB(t, [BUS.rear - 0.6, 2.3, 0])} intensity={4} distance={1.5} decay={1.6} color="#b8c8e8" />}
        {n === 'z_fog' && <Crowd t={t} people={Q.watchers()} />}</>; }
    default: return <><Town t={t} cam={cam} />{eliBus()}</>;
  }
};
export const SetAfter: React.FC<P> = () => null;

/** Lily's bed (upstairs front-right): frame, mattress, a yellow quilt, a night-light */
const LilyBed: React.FC = () => { const [x, y, z] = Q.LILY_BED; return <group>
  <mesh position={[x, y + 0.2, z]} castShadow receiveShadow><boxGeometry args={[1.0, 0.3, 1.9]} /><meshStandardMaterial color="#e8e0d0" roughness={0.8} /></mesh>
  <mesh position={[x, y + 0.42, z + 0.1]} castShadow receiveShadow><boxGeometry args={[0.96, 0.14, 1.5]} /><meshStandardMaterial color="#e8c860" roughness={0.95} /></mesh>
  <mesh position={[x, y + 0.45, z - 0.75]} castShadow><boxGeometry args={[0.6, 0.12, 0.35]} /><meshStandardMaterial color="#f4efe6" roughness={0.9} /></mesh>
  <mesh position={[x, y + 0.6, z - 0.95]}><boxGeometry args={[1.0, 0.9, 0.06]} /><meshStandardMaterial color="#e8e0d0" roughness={0.8} /></mesh>
  <pointLight position={[x - 0.7, y + 0.3, z - 0.9]} intensity={1.2} distance={2.5} decay={1.6} color="#ffd890" /></group>; };
/** a glass storm door on the front of the porch (Lily bangs on it) */
const PorchGlass: React.FC = () => <group position={[0.25, 0.5, 9.55]}>
  <mesh position={[0, 1.15, 0]}><planeGeometry args={[1.0, 1.9]} /><meshPhysicalMaterial color="#b8c4d0" transparent opacity={0.22} roughness={0.08} metalness={0.1} depthWrite={false} side={THREE.DoubleSide} /></mesh>
  {[-0.52, 0.52].map((x) => <mesh key={x} position={[x, 1.1, 0]}><boxGeometry args={[0.05, 2.2, 0.05]} /><meshStandardMaterial color="#e8e4da" /></mesh>)}
  <mesh position={[0, 2.13, 0]}><boxGeometry args={[1.09, 0.06, 0.05]} /><meshStandardMaterial color="#e8e4da" /></mesh>
  <mesh position={[0, 0.12, 0]}><boxGeometry args={[1.09, 0.24, 0.05]} /><meshStandardMaterial color="#e8e4da" /></mesh></group>;
