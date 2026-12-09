// 10 SLEEPWALK TOWN v1 (2026-12-09) — the suburb at midnight, the hill and HOLLOWAY MILL, Kai's house, school, the factory floor.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Suburb} from '../../engine/kits/suburb/suburb';
import {FactoryHill, OpenDoors, DOORS} from '../../engine/kits/sleepwalk/hill';
import {KaiHome, KAI_LOT, Slippers} from '../../engine/kits/sleepwalk/home';
import {MillHall, Machine, Lever, NightsBoard, type MachineP} from '../../engine/kits/sleepwalk/mill';
import type {KaiHouseP} from '../../engine/kits/hollow/houses';
import {sitHeight} from '../../engine/chars/roblox';
import {Roblox, type RobloxP} from '../../engine/chars/roblox';
import {Crowd} from '../../engine/chars/crowd';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {PJ, KAI, MOM, LOPEZ, TWIN_A, TWIN_B, KIM, MAIL, KAI_DAY, KIDS} from './cast';
import {BreadTray, Cane, Letter, MailBag, RuleSign, Classroom, DESKS, cw} from './props';
import {RDog} from '../../engine/kits/lightsout/props';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';
import {todOf} from './look';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'sleepwalk/voice_v1.wav', bed: 'sleepwalk/bed_v1.wav'};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

/** the street at night: suburb + the hill + the factory + doors (open per door index at story time ts) */
const Street: React.FC<{t: number; ts?: number; doors?: boolean; kai?: KaiHouseP; night?: boolean}> = ({t, ts = t, doors = true, kai = {}, night = true}) => <>
  <Suburb night={night} skip={[KAI_LOT]} /><FactoryHill t={t} night={night} />
  <KaiHome t={t} hall={0.0} bed={0} porchL={night ? 1 : 0} clock="12:00" {...kai} />
  {doors && night && <OpenDoors open={(i) => Q.doorOpen(i, ts)} skip={[KAI_LOT]} />}
</>;
/** a Roblox character lying on its back on Kai's bed (head toward world -z); eyes per expr */
const InBed: React.FC<{c: Partial<RobloxP> & {who: string}}> = ({c}) => <group position={Q.BED_FEET} rotation-y={-Math.PI / 2}>
  <group rotation={[0, 0, Math.PI / 2]}><group rotation={[0, Math.PI / 2, 0]}><Roblox c={{p: [0, 0, 0], ry: 0, ...c} as RobloxP} /></group></group></group>;
/** the duvet over Kai (from his feet to his chest) */
const Cover: React.FC = () => { const [x, y, z] = Q.BED_FEET; return <group>
  <mesh position={[x, y + 0.105, z - 0.05]} castShadow receiveShadow><boxGeometry args={[1.3, 0.47, 0.95]} /><meshStandardMaterial color="#5a7ab8" roughness={0.95} /></mesh>
  <mesh position={[x, y + 0.045, z - 0.65]} castShadow receiveShadow><boxGeometry args={[1.3, 0.35, 0.45]} /><meshStandardMaterial color="#5a7ab8" roughness={0.95} /></mesh>
  <mesh position={[x, y + 0.22, z - 0.83]} castShadow receiveShadow><boxGeometry args={[1.32, 0.1, 0.14]} /><meshStandardMaterial color="#f2efe6" roughness={0.9} /></mesh></group>; };
/** night practicals in Kai's room: a dim warm night-light by the bed + cool moonlight from the window */
const RoomLight: React.FC<{k?: number}> = ({k = 1}) => <>
  <pointLight position={Q.kw([-4.3, KH_U + 0.5, -0.4])} intensity={5 * k} distance={5} decay={1.6} color="#ffb070" />
  <pointLight position={Q.kw([-3.3, KH_U + 1.9, -4.2])} intensity={7 * k} distance={7} decay={1.5} color="#9ab4f0" /></>;
/** the river of sleepwalkers seen from Kai's window (passing his house) */
const River: React.FC<{t: number; n?: number; x0?: number; x1?: number}> = ({t, n = 90, x0 = -60, x1 = 40}) => <Crowd t={t} people={Q.streetStream(t, n, x0, x1, 4)} />;
void DOORS;

const KH_U = 3.5, KH_F = 0.5;
export const SetBefore: React.FC<P> = ({f}) => {
  const t = f / 30, n = shotAt(f).name, tod = todOf(n); void tod;
  switch (n) {
    case 'h_door': { const hero = Q.doorWalker(Q.HERO_DOOR, 0, t, PJ[0], {sleepwalk: Q.sm((t - Q.doorOpenT(Q.HERO_DOOR) - 0.25) / 0.5)});   // arms rise as the door opens
      const near = Q.NEAR_DOORS.flatMap((i) => Array.from({length: Q.nOut(i)}, (_, k) => Q.outT(i, k) <= t ? Q.doorWalker(i, k, t, PJ[1 + (i * 3 + k) % 7]) : null).filter(Boolean)) as RobloxP[];
      return <><Street t={t} /><Roblox c={hero} />{near.map((c, k) => <Roblox key={k} c={c} />)}
        <Crowd t={t} people={[...Q.streetCrowd(t, -130, 190, (i) => i === Q.HERO_DOOR || Q.NEAR_DOORS.includes(i)), ...Q.streetStream(t, 170, -60, 195, 1, [-14, 26], R.h_door + 3.4)]} />
        <pointLight position={[DOORS[Q.HERO_DOOR].x, 2.2, DOORS[Q.HERO_DOOR].face - 1.2]} intensity={5} distance={7} decay={1.6} color="#ffc890" /></>; }
    case 'h_hill': return <><Street t={t} ts={t + 60} /><Crowd t={t} people={[...Q.streetStream(t, 60, 179, 200, 2), ...Q.roadStream(t, 340, 199, 246)]} /></>;
    // ---------------------------------------------------------------- THE TOWN AT MIDNIGHT: the examples
    case 'h_morning': { const man: RobloxP = {who: PJ[0], p: [DOORS[Q.HERO_DOOR].x - 0.3, 0.3, DOORS[Q.HERO_DOOR].face - 1.2], ry: Math.PI + 0.4, t, expr: t > R.h_morning + 1.1 ? 'smile' : 'wow', blink: true,
        arms: t < R.h_morning + 1.1 ? {flex: 2.6, abd: 0.5, elbow: 1.2, k: Q.sm((t - R.h_morning) / 0.35) * (1 - Q.sm((t - R.h_morning - 0.8) / 0.3))} : undefined};
      return <><Street t={t} night={false} doors={false} /><Roblox c={man} /><Crowd t={t} people={Q.morningFolk(t)} /></>; }
    case 'e_baker': case 'e_bread': { const p = Q.lopezAt(t), u = (t - R.e_baker) * 0.62;
      const lop: RobloxP = {who: LOPEZ, p, ry: Math.PI / 2, t, walk: u / 0.42, stepLen: 0.42, stride: 0.55, sleepwalk: 1, expr: 'sleep', hands: {l: [0.24, 1.13, 0.4], r: [-0.24, 1.13, 0.4], k: 1}};
      return <><Street t={t} /><Roblox c={lop} /><BreadTray p={[p[0] + 0.42, 1.16, p[2]]} ry={Math.PI / 2} />
        <Crowd t={t} people={Q.streetStream(t, 170, -60, 195, 5, [p[0] - 3, p[0] + 6], R.e_baker + 1)} /></>; }
    case 'e_twins': case 'e_step': { const x = Q.twinsX(t), u = (t - R.e_twins) * 0.55;
      const tw = (who: string, z: number, hand: 'l' | 'r'): RobloxP => ({who, p: [x, 0.02, z], ry: Math.PI / 2, t, walk: u / 0.36, stepLen: 0.36, stride: 0.6, sleepwalk: 1, expr: 'sleep',
        hands: {[hand]: [hand === 'r' ? -0.42 : 0.42, 0.62, 0.12], ['k' + hand]: 1, k: 1} as RobloxP['hands']});
      return <><Street t={t} /><Roblox c={tw(TWIN_A, Q.TWIN_Z[0], 'r')} /><Roblox c={tw(TWIN_B, Q.TWIN_Z[1], 'l')} />
        <Crowd t={t} people={Q.streetStream(t, 170, -60, 195, 6, [x - 3, x + 8], R.e_twins + 1)} /></>; }
    case 'e_kim': { const q = Q.kimWalk(t), d = DOORS[Q.KIM_DOOR];
      const kim: RobloxP = {who: KIM, p: q.p, ry: q.ry, t, walk: q.u / 0.34, stepLen: 0.34, stride: 0.5, sleepwalk: 1, expr: 'sleep', lean: 0.12};
      return <><Street t={t} /><Roblox c={kim} /><Cane p={[d.x + 0.78, 0.3, d.face + 0.12]} ry={0} lean={-0.16} />
        <Crowd t={t} people={Q.streetStream(t, 120, -60, 195, 7)} /></>; }
    case 'e_run': { const x = Q.kimRunX(t);
      const kim: RobloxP = {who: KIM, p: [x, 0.02, Q.KIM_RUN_Z], ry: Math.PI / 2, t, walk: (x + 17.2) / 0.95, stepLen: 0.95, stride: 1.5, run: 1, sleepwalk: 0.35, expr: 'sleep'};
      return <><Street t={t} /><Roblox c={kim} /><Crowd t={t} people={Q.streetStream(t, 170, -60, 195, 8)} /></>; }
    case 'e_mail': case 'e_nobody': { const x = Q.mailX(t), walking = t < R.e_mail + 1.1, post = Q.sm((t - R.e_mail - 1.15) / 0.45);
      const slot: [number, number, number] = [Q.MAILBOX[0] - 0.05, Q.MAILBOX[1] + 0.05, Q.MAILBOX[2] + 0.2];
      // e_nobody (close-up): his hand has let go; the envelope sticks out of the box, TO: blank, then slides in by itself
      const hold = n === 'e_nobody', ins = Q.sm((t - R.e_nobody - 0.45) / 0.5);
      const lp = hold ? [slot[0], slot[1] - 0.02, slot[2] + 0.17 - 0.4 * ins] as [number, number, number] : Q.lerp3([x + 0.35, 1.05, Q.MAIL_Z - 0.1], [slot[0], slot[1] - 0.02, slot[2] + 0.3], post);
      const man: RobloxP = {who: MAIL, p: [x, 0.14, Q.MAIL_Z], ry: walking ? Math.PI / 2 : Math.PI / 2 - 0.6 * post, t, walk: Math.min(t - R.e_mail, 1.1) * 0.62 / 0.42, stepLen: 0.42, stride: walking ? 0.55 : 0,
        sleepwalk: hold ? 0 : 1 - post, expr: 'sleep', hands: post > 0 && !hold ? {l: [lp[0] - 0.02, lp[1] - 0.03, lp[2] + 0.12] as [number, number, number], kl: post, k: 1, space: 'world'} : undefined};   // the mailbox is on his LEFT
      return <><Street t={t} />{!hold && <><Roblox c={man} /><MailBag p={[x + 0.05, 0.85, Q.MAIL_Z + 0.3]} ry={Math.PI / 2} /></>}   {/* the insert sees only the box + the letter */}
        {<Letter p={lp} rot={[-Math.PI / 2, 0, Math.PI / 2]} />}
        <Crowd t={t} people={Q.streetStream(t, 170, -60, 195, 9)} /></>; }
    case 'e_dogs': return <><Street t={t} />{Q.DOGS.map((d, k) => <RDog key={k} p={[Q.dogX(k, t), 0.02, d.z]} ry={Math.PI / 2} s={d.s} walk={(Q.dogX(k, t) - d.x0) / 0.28} wag={0.3} collar="#c0392b" glow={0} fur={d.fur} look={0} />)}
      <Crowd t={t} people={Q.streetStream(t, 170, -60, 195, 10, [-16, 2], R.e_dogs)} /></>;
    case 'r_rule': return <><Street t={t} /><RuleSign p={Q.SIGN} /><Crowd t={t} people={Q.streetStream(t, 170, -60, 195, 11)} /></>;
    case 'r_never': { const p = Q.neverAt(t), u = (t - R.r_never) * 0.62;
      return <><Street t={t} /><Roblox c={{who: PJ[4], p, ry: Math.PI / 2, t, walk: u / 0.42, stepLen: 0.42, stride: 0.55, sleepwalk: 1, expr: 'sleep'}} />
        <Crowd t={t} people={Q.streetStream(t, 170, -60, 195, 12, [p[0] - 3, p[0] + 3], R.r_never + 1)} /></>; }
    case 'n_join': { const m = Q.momRoad(t), k = Q.kaiRoad(t), u = (t - R.n_join) * 0.62;
      return <><Street t={t} /><Roblox c={{who: MOM, p: m, ry: Math.PI / 2, t, walk: u / 0.42, stepLen: 0.42, stride: 0.55, sleepwalk: 1, expr: 'sleep'}} />
        <Roblox c={{who: KAI, p: k, ry: Math.PI / 2, t, walk: u / 0.4, stepLen: 0.4, stride: 0.55, sleepwalk: 1, expr: 'scared', blink: true, look: -0.25}} />
        <Crowd t={t} people={Q.streetStream(t, 170, -60, 195, 13, [k[0] - 3, m[0] + 3], R.n_join + 0.6)} /></>; }
    // ---------------------------------------------------------------- SCHOOL (day)
    case 'k_school': { const kaiD = DESKS[1]; const kai: RobloxP = {who: KAI_DAY, p: cw([kaiD[0], 0, kaiD[2] + 0.1]), ry: Math.PI, t, sit: 1, sitFix: true, nod: 0.55, lean: 0.35, expr: 'worried', blink: true,
        hands: {l: [0.12, 0.78, 0.42], r: [-0.12, 0.78, 0.42], k: 1}};
      const head = cw([kaiD[0], 1.05, kaiD[2] - 0.2]);
      const kids: RobloxP[] = [[0, KIDS[0]], [2, KIDS[1]], [4, KIDS[2]], [5, KIDS[3]]].map(([di, who], j) => { const d = DESKS[di as number], p = cw([d[0], 0, d[2] + 0.1]);
        return {who: who as string, p, ry: Q.yawTo(p, head), t, sit: 1, sitFix: true, expr: 'laugh', blink: true, look: 0, talk: 0.2 + 0.2 * Math.abs(Math.sin(t * 9 + j)),
          hands: j % 2 === 0 ? {r: [head[0], head[1] + 0.15, head[2]], kr: 0.85, k: 1, space: 'world'} : undefined}; });
      return <><Classroom /><Roblox c={kai} />{kids.map((c, i) => <Roblox key={i} c={c} />)}</>; }
    // ---------------------------------------------------------------- KAI'S HOUSE (night)
    case 'h_clock': return <><Street t={t} kai={{clock: t < R.h_clock + 0.5 ? '11:59' : '12:00'}} /><InBed c={{who: KAI, expr: 'worried', t, blink: true}} /><Cover /><RoomLight /></>;
    case 'k_me': case 'k_never': case 'z_asleep': { const shut = n === 'z_asleep' ? t > Q.wordsAt(/asleep/i, R.z_asleep)[0] - 0.2 : false;
      return <><Street t={t} /><InBed c={{who: KAI, expr: shut ? 'sleep' : 'worried', t, blink: !shut}} /><Cover /><River t={t} />
        <RoomLight /></>; }
    case 'k_window': { const kai: RobloxP = {who: KAI, p: Q.kw([-3.3, KH_U, -4.35]), ry: Q.kry(Math.PI), t, expr: 'worried', blink: true, hands: {l: [0.25, 1.05, 0.38], r: [-0.25, 1.05, 0.38], k: 0.8}};
      return <><Street t={t} /><Roblox c={kai} /><River t={t} n={140} /><Cover /><RoomLight k={0.8} /></>; }
    case 'k_mom': case 'k_eyes': case 'k_hear': { const mom = n !== 'k_hear', lamp = n === 'k_hear' ? 0 : 1;
      const momC: RobloxP = {who: MOM, p: Q.kw([-4.25, KH_U + 0.55 - sitHeight(MOM), -1.0]), ry: Q.kry(-0.75), t, sit: 1, sitFix: true, look: -0.35, expr: 'smile', blink: true, talk: Q.talkAt(t, 38.13, 42.2)};
      const shut = n === 'k_eyes' && t > R.k_eyes + 0.4;
      return <><Street t={t} kai={{bed: lamp}} /><InBed c={{who: KAI, expr: shut ? 'sleep' : n === 'k_hear' ? 'worried' : 'neutral', t, blink: !shut, look: mom ? 0.5 : 0}} /><Cover />{mom && <Roblox c={momC} />}<RoomLight k={n === 'k_hear' ? 0.6 : 0.5} />
        {n === 'k_hear' && <River t={t} />}</>; }
    case 'n_steps': case 'n_slippers': case 'n_door': { const q = Q.momHouse(Q.momU(t, n)), u = Q.momU(t, n);
      const momC: RobloxP = {who: MOM, p: q.p, ry: q.ry, t, walk: u / 0.42, stepLen: 0.42, stride: 0.55, sleepwalk: 1, expr: 'sleep'};
      const door = n === 'n_door' ? 1.35 * Q.sm((t - R.n_door - 0.15) / 1.1) : 0;
      const kai: RobloxP | null = n === 'n_door' ? {who: KAI, p: Q.kw([0.3, KH_F, -1.5]), ry: Q.kry(Math.PI - 0.15), t, expr: 'scared', blink: true} : null;
      return <><Street t={t} kai={{hall: 0.25, door}} /><Roblox c={momC} />{kai && <Roblox c={kai} />}<River t={t} n={120} /></>; }
    case 'z_slippers': return <><Street t={t} night={false} doors={false} kai={{hall: 0, porchL: 0}} />
      <Slippers p={Q.kw([0.9, Q.stairY(1.65), 1.65])} ry={Q.kry(Math.PI) + 0.25} />
      <pointLight position={Q.kw([0.0, KH_F + 2.6, -3.5])} intensity={3} distance={8} decay={1.4} color="#ffe2b8" /></>;
    // ---------------------------------------------------------------- THE MILL
    case 'f_inside': case 'f_houses': case 'f_street': case 'f_school': case 'f_kitchen': case 'f_line': case 'f_machine': case 'f_making': case 'f_copies':
    case 'f_last': case 'f_home': case 'f_stay': case 'c_wake': case 'c_stop': case 'c_turn': case 'c_copy': case 't_dreams': case 't_zero': case 't_boom': case 't_wake':
      return <Mill t={t} n={n} />;
    default: return <Street t={t} />;
  }
};
export const SetAfter: React.FC<P> = () => null;

/** the night shift inside the mill: hall, machine, the workers, the belt, the copies, the sleepers, Kai + Mom per shot */
const NEAR: Record<string, [number, number, number]> = {f_houses: [8, 0, 6], f_street: [15, 0, -6.5], f_school: [33, 0, -15], f_kitchen: [32, 0, 13], f_line: [36, 0, 0], c_wake: [38, 0, -1.6], c_stop: [40, 0, -2], f_inside: [4, 0, 0]};
const Mill: React.FC<{t: number; n: string}> = ({t, n}) => {
  const eyeRest = Q.mw([42.5, 1.2, 0]), kaiHead = Q.mw([Q.KAI_SCAN[0], 1.25, Q.KAI_SCAN[2]]);
  const boom = n === 't_boom' ? Q.cl((t - R.t_boom - 0.15) / 1.3) : n === 't_wake' ? 1 : 0;
  const lamps = n === 't_boom' ? (boom < 0.05 ? 1 : boom < 0.5 ? (Math.sin(t * 40) > 0 ? 0.7 : 0.1) : 0.2) : n === 't_wake' ? 0.3 : 1;
  const turn = n === 'c_turn' ? Q.sm((t - Q.wordsAt(/turned/i, R.c_turn)[0] - 0.05) / 1.1) : ['c_copy', 't_dreams', 't_zero', 't_boom', 't_wake'].includes(n) ? 1 : 0;
  const aim: [number, number, number] = [eyeRest[0] + (kaiHead[0] - eyeRest[0]) * turn, eyeRest[1] + (kaiHead[1] - eyeRest[1]) * turn, eyeRest[2] + (kaiHead[2] - eyeRest[2]) * turn];
  const beam = n === 'c_copy' ? Q.sm((t - R.c_copy - 0.25) / 0.5) : n === 't_dreams' ? 1 : n === 't_zero' ? 1 - Q.sm((t - R.t_zero - 0.6) / 0.4) : 0;
  const alarm = (n === 'c_turn' && turn > 0.6) || n === 'c_copy' ? 0 : (n === 't_zero' && t > R.t_zero + 0.5) || n === 't_boom' ? 1 : 0;
  const pct = Math.min(99, Math.floor((t - R.t_dreams) * 52));
  const screen: MachineP['screen'] = n === 't_dreams' ? {lines: ['SCANNING DREAMS', `${pct}%`], wave: 0.0} : n === 't_zero' || n === 't_boom' ? {lines: ['DREAMS FOUND:', '0'], col: '#ff4a3a', wave: 0}
    : n === 'c_copy' ? {lines: ['NEW SUBJECT', 'KAI'], col: '#ffb040', wave: 0.6} : {lines: ['DREAM SCAN', 'COPYING...'], wave: 0.5};
  const awake = n === 't_wake', near = NEAR[n];
  const isNear = (w: typeof Q.WORKERS[number]) => !!near && Math.hypot(w.p[0] - near[0], w.p[2] - near[2]) < 6.5 && w.gait !== 'stand';
  // spots the hero characters stand on: no worker may share them (Mom stands IN the belt line at x 38.2)
  const TAKEN: [number, number, number][] = [Q.MOM_LINE, Q.KAI_LINE, Q.KAI_SCAN, [42.85, 0, -5.0]];
  const taken = (w: typeof Q.WORKERS[number]) => TAKEN.some((q) => Math.hypot(w.p[0] - q[0], w.p[2] - q[2]) < 1.1);
  const crowd = [...Q.workerCrowd((w) => isNear(w) || taken(w)).map((c) => awake ? {...c, gait: 'stand' as const, eyes: 1} : c), ...(awake ? [] : Q.millWalkers(t)), ...Q.beltBodies(awake || n === 't_boom' ? R.t_boom : t),
    ...Q.copyCrowd(), ...Q.sleepers().map((c) => awake ? {...c, eyes: 1} : c), ...(n === 'f_home' ? Q.copiesLeaving(t) : [])];
  const nearR = near ? Q.WORKERS.filter((w) => isNear(w) && !taken(w)).map((w) => ({...Q.workerRoblox(w, t), ...(awake ? {expr: 'wow' as const, arms: undefined} : {})})) : [];
  // Kai + Mom
  const pull = n === 'c_stop' ? Q.sm((t - R.c_stop - 0.2) / 0.45) : 0;
  const kai: RobloxP | null = n === 'f_inside' ? {who: KAI, p: Q.mw([Q.KAI_GATE[0] + Q.SLEEP_V * (t - R.f_inside), 0, Q.KAI_GATE[2]]), ry: Math.PI / 2, t, walk: Q.SLEEP_V * (t - R.f_inside) / 0.42, stepLen: 0.42, stride: 0.55, sleepwalk: 0.7, expr: 'scared', blink: true}
    : n === 'c_wake' ? {who: KAI, p: Q.mw(Q.KAI_LINE), ry: Q.yawTo(Q.KAI_LINE, Q.MOM_LINE), t, expr: 'scared', talk: Q.talkAt(t, R.c_wake, R.c_stop), hands: {r: [Q.mw(Q.MOM_LINE)[0] - 0.25, 1.1, Q.mw(Q.MOM_LINE)[2] - 0.05 + 0.05 * Math.sin(t * 18)], l: [Q.mw(Q.MOM_LINE)[0] - 0.1, 1.05 + 0.04 * Math.sin(t * 18 + 1), Q.mw(Q.MOM_LINE)[2] - 0.25], k: 1, space: 'world'}}
    : n === 'c_stop' ? {who: KAI, p: Q.mw([42.85, 0, -5.0]), ry: -Math.PI / 2, t, expr: 'angry', lean: -0.15 * Q.sm((t - R.c_stop - 0.2) / 0.4), hands: {r: Q.mw([42.0 - 0.92 * Math.sin(0.7 - 1.4 * pull), 1.2 + 0.92 * Math.cos(0.7 - 1.4 * pull), -5.0]), l: Q.mw([42.0 - 0.92 * Math.sin(0.7 - 1.4 * pull), 1.15 + 0.92 * Math.cos(0.7 - 1.4 * pull), -4.95]), k: 1, space: 'world'}}
    : ['c_turn', 'c_copy', 't_dreams', 't_zero', 't_boom', 't_wake'].includes(n) ? {who: KAI, p: Q.mw(Q.KAI_SCAN), ry: Q.yawTo(Q.mw(Q.KAI_SCAN), Q.mw([48, 0, -1.5])) + (n === 't_wake' ? 0.8 : 0), t, look: 0, expr: n === 't_boom' ? 'scared' : n === 't_wake' ? 'wow' : n === 't_zero' ? 'worried' : 'scared', blink: n !== 'c_copy', lean: n === 't_boom' ? -0.15 : 0,
      arms: n === 't_boom' ? {flex: 1.4, abd: 0.4, elbow: 1.6, k: Q.sm((t - R.t_boom - 0.1) / 0.3)} : undefined}
    : null;
  const mom: RobloxP | null = ['c_wake', 'f_line', 'c_stop'].includes(n) ? {who: MOM, p: Q.mw(Q.MOM_LINE), ry: 0, t, expr: 'sleep', arms: {flex: 1.0 + 0.2 * Math.sin(t * 2.2), abd: 0.1, elbow: 0.9, k: 1}, nod: 0.25}
    : n === 't_wake' ? {who: MOM, p: Q.mw([39.2, 0, -3.4]), ry: -2.4, t, expr: 'wow', blink: true} : null;
  return <><MillHall t={t} lamps={lamps} haze={n === 't_wake' ? 1.6 : 1} />
    <Machine t={t} aim={aim} beam={beam} screen={screen} boom={boom} alarm={alarm} glow={n === 't_wake' ? 0 : 1} />
    <Lever pull={pull} /><NightsBoard n={n === 'f_last' && t > R.f_last + 0.6 ? 0 : 1} />
    <Crowd t={t} people={crowd} />
    {nearR.map((c, k) => <Roblox key={k} c={c} />)}
    {n === 'f_copies' || n === 'f_making' || n === 'f_home' ? Q.copyFront(t).map((c, k) => <Roblox key={'cf' + k} c={c} />) : null}
    {n === 'f_making' && <Roblox c={{who: LOPEZ, p: Q.mw([53.6 + 0.6 * Q.cl((t - R.f_making) / 1.1), Q.MILL.out.y, 0]), ry: Math.PI / 2, t, walk: (t - R.f_making) * 1.2, stepLen: 0.5, stride: 0.6, expr: 'neutral'}} />}
    {kai && <Roblox c={kai} />}{mom && <Roblox c={mom} />}
    {n === 't_wake' && <pointLight position={Q.mw([40, 4, -6])} intensity={30} distance={20} decay={1.4} color="#ffa060" />}
  </>;
};
