// 19 TUESDAY v1 (2026-12-15) - Sol Vista, a sunny seaside town where it has been Tuesday for forty years. Everyone has an undo button; Leo has a forward button.
// One set per beat; the drone camera (takes.ts CAMPATH) flies through them. No captions, no camera shake, no lens blur.
// Undo beats run on their own clock (props undoClock): forward until the press, then a smooth 0.55 s rewind, with the blue burst + screen tint.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {shotAt} from '../../engine/core/clock';
import {Roblox, robloxPoint, sitHeight, type RobloxP} from '../../engine/chars/roblox';
import {Remote, PressFx, ScreenTint, tintK, FWD_COL, fxU, undoClock, Pan, Smoke, Dentures, SoupBowl, Cup, Motes, Liquid, landed, WetStain, Steam, sm} from '../../engine/kits/tuesday/props';
import {Kitchen, KIT, tAt} from '../../engine/kits/tuesday/rooms';
import type {Stage} from './stage';
import {DAD, GRANDMA, WAITER, CUSTOMER, LEO, MOM} from './cast';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';
import {World, CamFill, PlazaFolk, Terrace, lip} from './common';
import {INSIDE} from './look';
import {Sneeze, Sister, Sorry, SISTER_PRESS, SORRY_PRESS} from './beats_b';
import {PlazaLeo, awesomeT, MathClass, BroccoliB, Line, Ride, coasterU, Threw, Problem, DentistB, Party, FWD_PRESSES} from './beats_c';
import {CalendarK, PaperK, WeatherDog, NightTown, nightFlip, nightHours, Except, exceptT, GrayClass, ThirtyClass, Eighty, Dinner, darkK, BubbleScene, E_UNDO, E_FWD} from './beats_e';
import {Dim} from '../../engine/kits/tuesday/props3';
import {Flash} from '../../engine/kits/tuesday/props4';
import {H, H_FWD, OldLeo, Crowd, Bubble, Aftermath, DogFlood} from './beats_h';
export {lip};

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'tuesday/voice_v1.wav', bed: null};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
type V3 = [number, number, number];
const PI = Math.PI;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** a remote held in a hand: at the grip, turned to face the camera, tilted back a little */
const held = (c: RobloxP, cam: THREE.Vector3, side: 'handL' | 'handR' = 'handR') => { const h = robloxPoint(c, side); return {p: [h[0], h[1] + 0.06, h[2]] as V3, rot: [-0.25, Math.atan2(cam.x - h[0], cam.z - h[2]), 0] as [number, number, number]}; };

// ---- a_notice + a_button: the cafe. The waiter brings a hot coffee, catches his foot, the tray tips: the cup tumbles onto the table and the coffee
// flies (real gravity) onto the lady in white - her dress, her lap, the tablecloth, drips off the edge. She jolts, looks down, glares; undo: it all flies back.
const C = {TRIP: 1.55, C0: 1.65, HIT: 1.85, torsoZ: 18.94, lapY: 0.668, top: 0.837};
const waiterPose = (lt: number, t: number, after: boolean): RobloxP => { const S = Q.SPILL, walkU = Math.min(1, lt / C.TRIP);
  const lunge = 0.1 * sm((lt - C.TRIP) / 0.25), wx = S.waiter0[0] + (S.waiter1[0] - S.waiter0[0]) * (walkU < 0.8 ? walkU / 0.9 : 0.8 / 0.9 + (1 - 0.8 / 0.9) * sm((walkU - 0.8) / 0.2)) + lunge;
  const trip = sm((lt - C.TRIP) / 0.15), rec = sm((lt - C.TRIP - 0.35) / 0.4), shock = sm((lt - C.HIT) / 0.2);
  return {who: WAITER, p: [wx, 0.08, S.waiter1[2]], ry: PI / 2, t, walk: (wx - S.waiter0[0]) / 0.56, stepLen: 0.56, stride: lt < C.TRIP ? 1 - sm((walkU - 0.85) / 0.15) : 0, blink: true,
    expr: trip > 0.3 && !after ? 'scared' : 'smile', lean: trip * (0.5 - 0.3 * rec), nod: trip * 0.25, look: after ? -0.3 : shock * -0.5,
    hands: shock > 0.5 && !after ? {l: [0.16, 1.5, 0.22], r: [-0.16, 1.5, 0.22], k: shock, space: 'local'}
      : {r: [-0.14, 1.3 - 0.15 * trip, 0.3 + 0.28 * trip], l: trip > 0.05 ? [0.35, 1.3 + 0.25 * trip, 0.3] : undefined, k: 1, space: 'local'}};
};
/** the cup leaves the tray at C0 from here (the tray as it is at that moment) */
let _launch: V3 | null = null;
const launchP = (): V3 => _launch ??= (() => { const h = robloxPoint(waiterPose(C.C0, 0, false), 'handR'); return [h[0], h[1] + 0.045, h[2]] as V3; })();
const CUP_L: V3 = [-12.2, C.top + 0.034, 19.24], CUP_T = 0.3;
const cupAt = (lt: number, live: V3): {p: V3; tip: number; ry: number} => { const P0 = launchP(), ry = Math.atan2(CUP_L[0] - P0[0], CUP_L[2] - P0[2]);
  if (lt < C.C0) return {p: live, tip: 0, ry};
  const a = Math.min(lt - C.C0, CUP_T), v = [0, 1, 2].map((k) => (CUP_L[k] - P0[k] - (k === 1 ? -4.9 * CUP_T * CUP_T : 0)) / CUP_T);
  if (lt - C.C0 < CUP_T) return {p: [P0[0] + v[0] * a, P0[1] + v[1] * a - 4.9 * a * a, P0[2] + v[2] * a], tip: (a / CUP_T) * (2 * PI + 1.6) / 1.6, ry};
  const b = lt - C.C0 - CUP_T; return {p: [CUP_L[0] + 0.03 * sm(b / 0.3), CUP_L[1], CUP_L[2] - 0.02 * sm(b / 0.3)], tip: (2 * PI + 1.6 + 0.18 * Math.sin(b * 22) * Math.exp(-b * 7)) / 1.6, ry}; };
/** every drop of the coffee: from the tumbling cup's mouth to her dress front, her lap, the tablecloth, the ground; then drips off the table edge */
type Drop = import('../../engine/kits/tuesday/props').Drop;
let _drops: {torso: Drop[]; lap: Drop[]; table: Drop[]; ground: Drop[]} | null = null;
const spillDrops = () => _drops ??= (() => { let k = 0; const r = () => Q.rnd(k++ * 1.7 + 3);
  const mk = (n: number, land: () => V3, t0: number, t1: number): Drop[] => Array.from({length: n}, () => { const te = C.C0 + 0.025 + r() * r() * 0.12, cp = cupAt(te, launchP()).p, arr = t0 + r() * (t1 - t0);
    return {te, p0: [cp[0] + (r() - 0.5) * 0.03, cp[1] + 0.02, cp[2] + (r() - 0.5) * 0.03], L: land(), T: Math.max(0.06, arr - te), s: 0.008 + r() * 0.012, seed: k}; });
  const torso = mk(44, () => [-12 + (r() - 0.5) * 0.3, 0.8 + r() * 0.32, C.torsoZ], C.HIT - 0.02, C.HIT + 0.12);
  const lap = mk(20, () => [-12 + (r() - 0.5) * 0.28, C.lapY, 18.86 + r() * 0.16], C.HIT, C.HIT + 0.14);
  const table = mk(26, () => [-12.24 + r() * 0.3, C.top, 19.22 + r() * 0.2], C.HIT - 0.05, C.HIT + 0.08);
  const ground = mk(12, () => [-12.5 + r() * 0.3, 0.083, 19.0 + r() * 0.25], C.HIT + 0.02, C.HIT + 0.16);
  // drips off the table edge onto her lap
  for (let i = 0; i < 5; i++) { const x = -12.08 + i * 0.04; lap.push({te: C.HIT + 0.3 + i * 0.14, p0: [x, C.top - 0.01, 19.09], L: [x, C.lapY + 0.002, 19.01], T: 0.18, s: 0.009, seed: 900 + i}); }
  return {torso, lap, table, ground}; })();
const cafe = (t: number, cam: THREE.Vector3) => {
  const S = Q.SPILL, tu = Q.U.cafe, lt = undoClock(t, S.t0 - 1.6, tu, 0.6, C.TRIP - 0.12), after = t > tu + 0.6;
  const waiter = waiterPose(lt, t, after), trip = sm((lt - C.TRIP) / 0.15) * (1 - sm((lt - C.TRIP - 0.35) / 0.4) * 0.7);
  const jolt = sm((lt - C.HIT) / 0.1), down = sm((lt - C.HIT - 0.18) / 0.15), glare = sm((lt - C.HIT - 0.4) / 0.15), held0 = t > tu - 0.45;
  const lady: RobloxP = {who: CUSTOMER, p: [S.lady[0], 0.08 + 0.485 - sitHeight(CUSTOMER), S.lady[2]], ry: 0, t, sit: 1, sitFix: true, blink: jolt < 0.1,
    expr: after ? 'smile' : glare > 0.5 ? 'angry' : jolt > 0.3 ? 'wow' : 'smile', lean: -0.24 * jolt * (1 - down * 0.6) + down * 0.12 * (1 - glare), nod: down * 0.28 * (1 - glare) + (after ? 0 : -0.05 * glare),
    look: after ? 0.25 : glare * -0.55 + (1 - jolt) * -0.3, mouthShape: jolt > 0.3 && glare < 0.5 && !after ? 'o' : undefined, talk: jolt > 0.3 && glare < 0.5 && !after ? 0.7 : 0,
    hands: {r: held0 ? [-0.26, 0.9, 0.34] : jolt > 0.01 && !after ? [-0.15 - 0.14 * jolt, 0.82 + 0.3 * jolt - 0.1 * down, 0.3 - 0.1 * jolt] : [-0.15, 0.82, 0.3],
      l: jolt > 0.01 && !after ? [0.13 + 0.14 * jolt, 0.8 + 0.3 * jolt - 0.1 * down, 0.3 - 0.1 * jolt] : [0.13, 0.8, 0.3], k: 1, space: 'local'}};
  const tray = robloxPoint(waiter, 'handR'), trayP: V3 = [tray[0], tray[1] + 0.03, tray[2]], cup = cupAt(lt, [trayP[0], trayP[1] + 0.015, trayP[2]]), D = spillDrops();
  const R1 = held(lady, cam), raise = sm((t - (tu - 0.42)) / 0.3), wet = (d: Drop[]) => after ? 0 : landed(d, lt);
  return <>
    <Terrace t={t} skip={['3:0', '!3:1']} noUmb={[3]} />
    <Roblox c={waiter} /><Roblox c={lady} />
    <group position={trayP} rotation={[0, 0, -0.55 * trip]}><mesh><cylinderGeometry args={[0.2, 0.2, 0.012, 28]} /><meshStandardMaterial color="#c8ccd0" roughness={0.25} metalness={0.85} /></mesh>
      <mesh position={[0.02 * trip, 0.01, 0]}><cylinderGeometry args={[0.07, 0.06, 0.008, 24]} /><meshStandardMaterial color="#ffffff" roughness={0.25} /></mesh></group>
    <Cup p={cup.p} ry={cup.ry} tip={cup.tip} saucer={false} />
    <Steam p={[cup.p[0], cup.p[1] + 0.08, cup.p[2]]} t={t} k={1 - sm((lt - C.C0) / 0.1)} />
    {!after && <><Liquid drops={D.torso} lt={lt} /><Liquid drops={D.lap} lt={lt} /><Liquid drops={D.table} lt={lt} /><Liquid drops={D.ground} lt={lt} /></>}
    <WetStain p={[-12, 0.96, C.torsoZ + 0.004]} k={wet(D.torso)} w={0.32} h={0.4} seed={3} runs />
    <WetStain p={[-12, C.lapY + 0.003, 18.95]} rot={[-PI / 2, 0, 0.3]} k={wet(D.lap)} w={0.3} h={0.24} seed={5} />
    <WetStain p={[-12.09, C.top + 0.002, 19.32]} rot={[-PI / 2, 0, 0.8]} k={wet(D.table)} w={0.38} h={0.3} seed={7} />
    <WetStain p={[-12.35, 0.083, 19.12]} rot={[-PI / 2, 0, 1.4]} k={wet(D.ground)} w={0.28} h={0.22} seed={9} />
    {raise > 0 && <Remote {...R1} press={sm((t - tu + 0.05) / 0.05) * (1 - sm((t - tu - 0.15) / 0.1))} glow={1 - sm((t - tu - 0.4) / 0.4)} s={1.3} />}
    <PressFx p={add(R1.p, [0, 0.05, 0])} u={fxU(t, tu)} cam={cam} s={0.9} />
  </>;
};

// ---- b_pancake: Dad flips the pancake proudly - it is charcoal underneath, smoke everywhere; undo: it runs back to golden
const pancake = (t: number, cam: THREE.Vector3) => {
  const tu = Q.U.pancake, t0 = R.b_pancake + 0.05, FLIP = 0.15, lt = undoClock(t, t0, tu, 0.55, 0.05), after = t > tu + 0.55;
  const flip = sm((lt - FLIP) / 0.45), burn = flip > 0.5 ? 1 : 0.12, smoke = sm((lt - FLIP - 0.4) / 0.3), cough = smoke > 0.3 && !after ? Math.sin(t * 15) * 0.08 : 0;
  const cook = tAt('kitchen', KIT.cook[0], 0, KIT.cook[2]), handle = tAt('kitchen', KIT.pan[0], KIT.pan[1] + 0.03, KIT.pan[2] - 0.27);
  const raise = sm((t - (tu - 0.4)) / 0.3) * (1 - sm((t - tu - 0.9) / 0.4));
  const dad: RobloxP = {who: DAD, p: cook, ry: 0, t, blink: true, expr: after ? 'smile' : flip < 0.4 ? 'grin' : smoke > 0.4 ? 'scared' : 'wow', nod: 0.18 + cough - flip * 0.1 * (1 - smoke), look: -0.2,
    lean: 0.08, hands: {r: [handle[0], handle[1] + 0.05 + Math.sin(Math.min(1, flip) * PI) * 0.12, handle[2]], l: raise > 0 ? add(cook, [0.42, 1.0 + raise * 0.1, 0.36]) : smoke > 0.2 && !after ? add(cook, [0.35 + Math.sin(t * 9) * 0.15, 1.35, 0.4]) : add(cook, [0.3, 0.95, 0.25]), k: 1, space: 'world'}};
  const R1 = held(dad, cam, 'handL');
  return <>
    <Kitchen /><Roblox c={dad} />
    <Pan p={tAt('kitchen', KIT.pan[0], KIT.pan[1], KIT.pan[2])} ry={PI / 2} burn={burn} flip={flip} />
    <Smoke p={tAt('kitchen', KIT.pan[0], KIT.pan[1] + 0.05, KIT.pan[2])} lt={Math.max(0, lt - FLIP - 0.4)} k={smoke > 0 ? 1 : 0} n={34} col="#6e6a66" />
    {raise > 0 && <Remote {...R1} press={sm((t - tu + 0.05) / 0.05) * (1 - sm((t - tu - 0.15) / 0.1))} glow={1 - sm((t - tu - 0.4) / 0.4)} s={1.3} />}
    <PressFx p={add(R1.p, [0, 0.05, 0])} u={fxU(t, tu)} cam={cam} s={0.8} />
  </>;
};

// ---- b_teeth: Grandma laughs so hard her teeth fly out into the soup; undo: they fly back in
const teeth = (t: number, cam: THREE.Vector3) => {
  const tu = Q.U.teeth, t0 = R.b_teeth + 0.05, POP = 0.42, LAND = 0.95, lt = undoClock(t, t0, tu, 0.6, 0.25), after = t > tu + 0.6;
  const [sx, sz] = KIT.seats[0], gp = tAt('kitchen', sx, 0.485 - sitHeight(GRANDMA), sz - 0.15), laugh = lt < POP + 0.05 || after;
  const raise = sm((t - (tu - 0.4)) / 0.3) * (1 - sm((t - tu - 1.0) / 0.4));
  const gma: RobloxP = {who: GRANDMA, p: gp, ry: 0, t, sit: 1, sitFix: true, blink: !laugh, expr: laugh ? 'laugh' : lt > LAND + 0.2 ? 'wow' : 'scared',
    nod: laugh ? -0.25 + Math.sin(t * 13) * 0.06 : 0.25, talk: laugh ? 0.55 + 0.35 * Math.abs(Math.sin(t * 13)) : lt > LAND ? 0.5 : 0, mouthShape: lt > POP && !laugh ? 'o' : undefined, lean: laugh ? -0.08 : 0.12,
    hands: {l: raise > 0 ? [0.34, 0.8 + raise * 0.08, 0.36] : [0.2, 0.8, 0.32], r: laugh ? [-0.22, 0.85 + Math.abs(Math.sin(t * 13)) * 0.05, 0.38] : [-0.2, 1.05, 0.38], k: 1, space: 'local'}};
  const head = robloxPoint(gma, 'head'), mouth: V3 = [head[0], head[1] - 0.1, head[2] + 0.24], bowl = tAt('kitchen', sx, 0.79, KIT.table[2] - 0.32);
  const fly = Math.min(1, Math.max(0, (lt - POP) / (LAND - POP))), tp: V3 = fly <= 0 ? mouth : [mouth[0] + (bowl[0] - mouth[0]) * fly, mouth[1] + (bowl[1] + 0.05 - mouth[1]) * fly + Math.sin(fly * PI) * 0.45, mouth[2] + (bowl[2] - mouth[2]) * fly];
  const dadP = tAt('kitchen', KIT.seats[1][0], 0.485 - sitHeight(DAD), KIT.seats[1][1] - 0.15), R1 = held(gma, cam, 'handL');
  return <>
    <Kitchen /><Roblox c={gma} />
    <Roblox c={{who: DAD, p: dadP, ry: -0.25, t: t + 3, sit: 1, sitFix: true, blink: true, expr: lt > LAND && !after ? 'wow' : 'laugh', look: -0.4, talk: laugh ? 0.4 * Math.abs(Math.sin(t * 11)) : 0,
      hands: {l: [0.15, 0.82, 0.32], r: [-0.15, 0.82, 0.32], k: 1, space: 'local'}}} />
    <SoupBowl p={bowl} splash={(lt - LAND) / 0.55} s={1.2} />
    <SoupBowl p={tAt('kitchen', KIT.seats[1][0], 0.79, KIT.table[2] - 0.32)} s={1.2} />
    {(fly > 0 && fly < 1 || lt >= LAND) && <Dentures p={lt >= LAND ? [bowl[0], bowl[1] + 0.07, bowl[2]] : tp} rot={[fly * 5, fly * 3, 0]} s={1.5} open={0.3 + 0.2 * Math.sin(t * 20)} />}
    {raise > 0 && <Remote {...R1} press={sm((t - tu + 0.05) / 0.05) * (1 - sm((t - tu - 0.15) / 0.1))} glow={1 - sm((t - tu - 0.4) / 0.4)} s={1.3} />}
    <PressFx p={add(R1.p, [0, 0.05, 0])} u={fxU(t, tu)} cam={cam} s={0.8} />
  </>;
};

export const SetBefore: React.FC<P> = ({f, cam, tod}) => {
  const t = f / 30, n = shotAt(f).name;
  switch (n) {
    case 'a_town': return <><World t={t} cam={cam} tod={tod} /><PlazaFolk t={t} cam={cam} near={200} /><Terrace t={t} /></>;
    case 'a_notice': case 'a_button': return <><World t={t} cam={cam} tod={tod} /><PlazaFolk t={t} cam={cam} skip={(x, z) => x < -8 && x > -20 && z > 13 && z < 22} />{cafe(t, cam)}</>;
    case 'b_pancake': return pancake(t, cam);
    case 'b_teeth': return teeth(t, cam);
    case 'b_sneeze': case 'b_undo2': case 'b_undo3': return <><World t={t} cam={cam} tod={tod} /><PlazaFolk t={t} cam={cam} skip={(x, z) => z < -6 && Math.abs(x) < 9} /><Sneeze t={t} cam={cam} /></>;
    case 'b_sister': return <Sister t={t} cam={cam} />;
    case 'b_sorry': return <><World t={t} cam={cam} tod={tod} /><PlazaFolk t={t} cam={cam} skip={(x, z) => z > 6.5 && z < 19 && Math.abs(x) < 7} /><Terrace t={t} /><Sorry t={t} cam={cam} /></>;
    case 'c_me': case 'c_born': case 'c_forward': return <><World t={t} cam={cam} tod={tod} /><PlazaFolk t={t} cam={cam} skip={(x, z) => z > 7 && z < 17 && Math.abs(x) < 5} /><Terrace t={t} /><PlazaLeo t={t} cam={cam} n={n} /></>;
    case 'c_awesome': { const ta = awesomeT(t); return <><World t={ta} cam={cam} tod={tod} /><PlazaFolk t={ta} cam={cam} skip={(x, z) => z > 7 && z < 17 && Math.abs(x) < 5} /><Terrace t={ta} /><PlazaLeo t={t} cam={cam} n={n} /></>; }
    case 'c_math': return <MathClass t={t} cam={cam} />;
    case 'c_broccoli': return <BroccoliB t={t} cam={cam} />;
    case 'c_line': return <><World t={t} cam={cam} tod={tod} coaster={coasterU(30.6)} /><Line t={t} cam={cam} /></>;
    case 'c_coaster': return <><World t={t} cam={cam} tod={tod} coaster={coasterU(t)} /><Ride t={t} /></>;
    case 'c_threw': return <><World t={t} cam={cam} tod={tod} /><Threw t={t} cam={cam} /></>;
    case 'd_problem': case 'd_back': return <><World t={t} cam={cam} tod={tod} /><Problem t={t} cam={cam} /></>;
    case 'd_dentist': return <DentistB t={t} cam={cam} />;
    case 'd_party': case 'd_mom': case 'd_cant': return <Party t={t} cam={cam} />;
    case 'e_weird': case 'e_calendar': return <CalendarK t={t} cam={cam} />;
    case 'e_paper': return <PaperK t={t} cam={cam} />;
    case 'e_weather': case 'e_dog': return <><World t={t} cam={cam} tod={tod} /><PlazaFolk t={t} cam={cam} skip={(x, z) => x > -1.5 && x < 7 && z > 13 && z < 21} /><Terrace t={t} /><WeatherDog t={t} cam={cam} /></>;
    case 'e_never': return <><World t={t} cam={cam} tod={tod} flip={nightFlip(t)} hours={nightHours(t)} /><NightTown t={t} cam={cam} /></>;
    case 'e_except': { const tr = exceptT(t); return <><World t={tr} cam={cam} tod={tod} /><Terrace t={tr} /><Except t={t} cam={cam} /></>; }
    case 'f_gray': return <GrayClass t={t} cam={cam} />;
    case 'f_thirty': return <ThirtyClass t={t} cam={cam} />;
    case 'f_eighty': case 'f_lunch': return <Eighty t={t} cam={cam} />;
    case 'g_ask': case 'g_quiet': case 'g_curtains': case 'g_teeth': case 'g_battery': return <Dinner t={t} cam={cam} />;
    case 'g_out': case 'g_waiting': return <><World t={t} cam={cam} tod={tod} hours={0.05} /><BubbleScene t={t} cam={cam} /></>;
    // ---- H-I: Wednesday
    case 'h_stupid': case 'h_point': return <><World t={t} cam={cam} tod={tod} hours={0.1} /><Bubble t={t} /><OldLeo t={t} cam={cam} /></>;
    case 'h_wed': return <><World t={t} cam={cam} tod={tod} flip={sm((t - H.flip0) / 0.4)} hours={0.1 + 7.9 * sm((t - 84.67) / 0.45)} /><Bubble t={t} /></>;
    case 'h_back': return <><World t={t} cam={cam} tod={tod} flip={1} hours={8} /><Bubble t={t} /></>;
    case 'h_beep': return <><World t={t} cam={cam} tod={tod} flip={1} hours={8} /><Crowd t={t} cam={cam} remotes /><OldLeo t={t} cam={cam} /></>;
    case 'h_vases': return <><World t={t} cam={cam} tod={tod} flip={1} hours={8} /><Terrace t={t} scare={sm((t - H.vpop - 0.1) / 0.3)} /><Aftermath t={t} /></>;
    case 'h_dog': return <><World t={t} cam={cam} tod={tod} flip={1} hours={8} /><Aftermath t={t} /><DogFlood t={t} /></>;
    case 'h_pancakes': case 'h_haircut': case 'h_teethfly': case 'h_president': case 'h_sorry': case 'i_look': case 'i_smile': case 'i_skip':
      return <><World t={t} cam={cam} tod={tod} flip={1} hours={8} /><Terrace t={t} scare={1} /><Crowd t={t} cam={cam} /><Aftermath t={t} /><OldLeo t={t} cam={cam} /></>;
    case 'i_click': { if (t < H.swap) return <><World t={t} cam={cam} tod={tod} flip={1} hours={8} /><Crowd t={t} cam={cam} /><Aftermath t={t} /><OldLeo t={t} cam={cam} /></>;
      // under the white flash: back to the very first shot of the film (it loops)
      const ta = t - 119.18; return <><World t={ta} cam={cam} tod={tod} /><PlazaFolk t={ta} cam={cam} near={200} /><Terrace t={ta} /></>; }
    default: return <World t={t} cam={cam} tod={tod} />;
  }
};
/** the screen tint of every press (blue undo / orange forward) */
const PRESSES: [number, 'undo' | 'fwd'][] = [[Q.U.cafe, 'undo'], [Q.U.pancake, 'undo'], [Q.U.teeth, 'undo'], ...Q.U.sneeze.map((x) => [x, 'undo'] as [number, 'undo']), ...SISTER_PRESS.map((x) => [x, 'undo'] as [number, 'undo']), ...SORRY_PRESS.map((x) => [x, 'undo'] as [number, 'undo']), ...E_UNDO.map((x) => [x, 'undo'] as [number, 'undo'])];
export const SetAfter: React.FC<P> = ({f, cam, tod}) => { const t = f / 30, inside = INSIDE.has(shotAt(f).name), night = tod === 'tunight';
  const k = Math.max(0, ...PRESSES.map(([x]) => tintK(t, x))), kf = Math.max(0, ...[...FWD_PRESSES, ...E_FWD, ...H_FWD].map((x) => tintK(t, x, 0.7))), n = shotAt(f).name, dk = n.startsWith('g_') && INSIDE.has(n) ? darkK(t) : 0;
  return <><CamFill cam={cam} k={inside ? 0.45 : tod === 'tustorm' ? 1.0 : 0.5} />{!night && <Motes t={t} cam={cam} n={inside ? 90 : 150} op={inside ? 0.35 : 0.5} r={inside ? 3.5 : 7} />}<ScreenTint cam={cam} k={k} /><ScreenTint cam={cam} k={kf} col={FWD_COL} /><Dim cam={cam} k={dk} /><Flash cam={cam} k={clickFlash(t)} /></>; };
/** i_click: white-out on the click, the film cuts back to its first shot underneath, then the white fades */
const clickFlash = (t: number) => t < H.click || t > 118.95 ? 0 : t < 118.3 ? sm((t - H.click) / 0.12) : 1 - sm((t - 118.3) / 0.6);
