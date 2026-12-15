// 19 TUESDAY v1 (2026-12-15) - Sol Vista, a sunny seaside town where it has been Tuesday for forty years. Everyone has an undo button; Leo has a forward button.
// One set per beat; the drone camera (takes.ts CAMPATH) flies through them. No captions, no camera shake, no lens blur.
// Undo beats run on their own clock (props undoClock): forward until the press, then a smooth 0.55 s rewind, with the blue burst + screen tint.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {shotAt} from '../../engine/core/clock';
import {Roblox, robloxPoint, sitHeight, type RobloxP} from '../../engine/chars/roblox';
import {Remote, PressFx, ScreenTint, tintK, fxU, undoClock, Pan, Smoke, Dentures, SoupBowl, Cup, Pour, Stain, Motes, sm} from '../../engine/kits/tuesday/props';
import {Kitchen, KIT, tAt} from '../../engine/kits/tuesday/rooms';
import type {Stage} from './stage';
import {DAD, GRANDMA, WAITER, CUSTOMER, LEO, MOM} from './cast';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';
import {World, CamFill, PlazaFolk, Terrace, lip} from './common';
import {INSIDE} from './look';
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

// ---- a_notice + a_button: the cafe. The waiter brings a coffee, trips, it lands on the lady in white; she presses undo; it all runs back.
const cafe = (t: number, cam: THREE.Vector3) => {
  const S = Q.SPILL, tu = Q.U.cafe, TRIP = 1.55, lt = undoClock(t, S.t0 - 1.6, tu, 0.55, TRIP - 0.12);
  const walkU = Math.min(1, lt / TRIP), wx = S.waiter0[0] + (S.waiter1[0] - S.waiter0[0]) * (walkU < 0.8 ? walkU / 0.9 : 0.8 / 0.9 + (1 - 0.8 / 0.9) * sm((walkU - 0.8) / 0.2));
  const trip = sm((lt - TRIP) / 0.18) * (1 - sm((lt - TRIP - 0.5) / 0.4) * 0.6), spilt = sm((lt - TRIP - 0.32) / 0.15), after = t > tu + 0.55;
  const waiter: RobloxP = {who: WAITER, p: [wx, 0.08, S.waiter1[2]], ry: PI / 2, t, walk: (wx - S.waiter0[0]) / 0.56, stepLen: 0.56, stride: lt < TRIP ? 1 - sm((walkU - 0.85) / 0.15) : 0, blink: true,
    expr: trip > 0.3 && !after ? 'scared' : 'smile', lean: trip * 0.42, nod: trip * 0.2, look: after ? -0.3 : 0,
    hands: {r: [-0.14 - trip * 0.05, 1.3 - trip * 0.12, 0.3 + trip * 0.25], l: trip > 0.2 ? [0.3, 1.25, 0.42] : undefined, k: 1, space: 'local'}};
  const lady: RobloxP = {who: CUSTOMER, p: [S.lady[0], 0.08 + 0.485 - sitHeight(CUSTOMER), S.lady[2]], ry: 0, t, sit: 1, sitFix: true, blink: true,
    expr: after ? 'smile' : spilt > 0.5 ? (lt > TRIP + 0.55 ? 'angry' : 'wow') : 'smile', lean: -spilt * 0.12, look: after ? 0.25 : -0.35 * (1 - spilt),
    hands: {r: t > tu - 0.45 ? [-0.26, 0.9, 0.34] : [-0.15, 0.82, 0.3], l: spilt > 0.5 && !after ? [0.18, 0.95, 0.25] : [0.13, 0.8, 0.3], k: 1, space: 'local'}};
  const tray = robloxPoint(waiter, 'handR'), trayP: V3 = [tray[0], tray[1] + 0.03, tray[2]], chest = robloxPoint(lady, 'chest');
  const cupFly = sm((lt - TRIP - 0.05) / 0.3), cupP: V3 = [trayP[0] + (chest[0] - 0.05 - trayP[0]) * cupFly, trayP[1] + 0.02 + Math.sin(cupFly * PI) * 0.25 - (trayP[1] - 0.82) * cupFly * cupFly, trayP[2] + (S.table[2] - 0.25 - trayP[2]) * cupFly];
  const R1 = held(lady, cam), raise = sm((t - (tu - 0.42)) / 0.3);
  return <>
    <Terrace t={t} skip={['3:0', '!3:1']} />
    <Roblox c={waiter} /><Roblox c={lady} />
    <group position={trayP} rotation={[-trip * 0.5, 0, 0]}><mesh><cylinderGeometry args={[0.2, 0.2, 0.015, 24]} /><meshStandardMaterial color="#c8ccd0" roughness={0.3} metalness={0.8} /></mesh></group>
    <Cup p={cupFly > 0 ? cupP : [trayP[0], trayP[1] + 0.01, trayP[2]]} tip={cupFly} saucer={cupFly <= 0} />
    {lt > TRIP + 0.08 && lt < TRIP + 0.7 && <Pour a={add(trayP, [0, 0.08, 0])} b={[S.lady[0], 0.08 + 0.485 + 0.18, S.lady[2] + 0.22]} u={sm((lt - TRIP - 0.08) / 0.25) * (1 - sm((lt - TRIP - 0.45) / 0.25))} />}
    <Stain p={[S.lady[0], 0.08 + 0.485 + 0.155, S.lady[2] + 0.22]} rot={[-PI / 2, 0, 0.4]} k={spilt * (after ? 0 : 1)} w={0.42} />
    <Stain p={[chest[0] + 0.05, chest[1] - 0.2, chest[2] + 0.2]} rot={[0, 0.3, 0]} k={spilt * (after ? 0 : 1)} w={0.26} />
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
    default: return <World t={t} cam={cam} tod={tod} />;
  }
};
/** the screen tint of every press (blue undo / orange forward) */
const PRESSES: [number, 'undo' | 'fwd'][] = [[Q.U.cafe, 'undo'], [Q.U.pancake, 'undo'], [Q.U.teeth, 'undo'], ...Q.U.sneeze.map((x) => [x, 'undo'] as [number, 'undo'])];
export const SetAfter: React.FC<P> = ({f, cam}) => { const t = f / 30, inside = INSIDE.has(shotAt(f).name);
  const k = Math.max(0, ...PRESSES.map(([x]) => tintK(t, x)));
  return <><CamFill cam={cam} k={inside ? 0.45 : 0.5} /><Motes t={t} cam={cam} n={inside ? 90 : 150} op={inside ? 0.35 : 0.5} r={inside ? 3.5 : 7} /><ScreenTint cam={cam} k={k} /></>; };
