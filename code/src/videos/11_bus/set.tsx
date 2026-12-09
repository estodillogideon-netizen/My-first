// 11 THE 3 AM BUS v1 (2026-12-09) — Pine Hollow at 3 AM: fog, dead street lights, the rusted school bus with the kids' hands on every window.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {PineHollow, TreeLine, StreetFog, TownGlows, TownLights, Swings, lotW, winSlots} from '../../engine/kits/bustown/town';
import {SchoolBus, busKids, busW, BUS, type BusP} from '../../engine/kits/bustown/bus';
import {KaiHouse, type KaiHouseP} from '../../engine/kits/hollow/houses';
import {NightSky} from '../../engine/kits/hollow/town';
import {Roblox, sitHeight, type RobloxP} from '../../engine/chars/roblox';
import {Crowd} from '../../engine/chars/crowd';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {WIN_KID, REAL_DAD} from './cast';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';
import {todOf} from './look';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'bus/voice_v1.wav', bed: null};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

// the hook's window: dark in the static town; its own lamp switches on when the boy comes to the window
Q.HOOK_LOT.lit[Q.WIN_SLOT] = false; Q.HOOK_LOT.curtain[Q.WIN_SLOT] = true;

/** the street at 3 AM: town + Eli's house + trees + fog + sky */
const Town: React.FC<{t: number; cam: THREE.Vector3; rooms?: number; lamps?: number; eli?: KaiHouseP; fog?: number; sky?: boolean}> = ({t, cam, rooms = 1, lamps = 1, eli = {}, fog = 1, sky = false}) => <>
  <PineHollow rooms={rooms} lamps={lamps} /><TreeLine /><Swings t={t} k={0.5} />
  <KaiHouse hall={0} bed={0} porchL={0} clock="3:00" {...eli} />
  <TownLights k={lamps} /><TownGlows k={lamps} />
  {fog > 0 && <StreetFog cam={cam} t={t} cx={cam.x} len={180} n={170} op={0.2 * fog} />}
  {sky && <NightSky cam={cam} moon={0.5} />}
</>;
/** the bus + the kids inside it + the driver (a still, dark shape at the wheel: the real Dad, revealed at d_dad) */
const Bus: React.FC<BusP & {kids?: boolean; driver?: boolean}> = ({kids = true, driver = true, ...b}) => {
  const sp = busW(b.p, b.ry, [BUS.front - 0.78, BUS.floor + 0.5 + 0.05 - sitHeight(REAL_DAD), 0.6]);
  return <><SchoolBus {...b} />{kids && <Crowd t={b.t ?? 0} people={busKids(b.p, b.ry, 1)} />}
    {driver && <Roblox c={{who: REAL_DAD, p: sp, ry: Math.atan2(Math.cos(b.ry), -Math.sin(b.ry)), sit: 1, sitFix: true, t: b.t ?? 0, expr: 'neutral',
      hands: {l: busW(b.p, b.ry, [BUS.front - 0.36, BUS.floor + 1.08, 0.78]), r: busW(b.p, b.ry, [BUS.front - 0.36, BUS.floor + 1.08, 0.42]), k: 1, space: 'world'}}} />}</>;
};

export const SetBefore: React.FC<P> = ({f, cam}) => {
  const t = f / 30, n = shotAt(f).name, tod = todOf(n); void tod;
  switch (n) {
    // ---------------------------------------------------------------- THE HOOK: the bus creeps down Maple St and stops at a house
    case 'h_road': case 'h_dark': case 'h_hands': case 'h_slow': case 'h_curtain': case 'h_never': {
      const bp = Q.hookBus(t), door = Q.hookDoor(t), w = Q.winSpot(), lampOn = Q.sm((t - R.h_curtain + 0.3) / 0.25);
      const out = n === 'h_never' ? Q.sm((t - R.h_never - 0.9) / 0.5) : 0;   // the boy is pulled back from the glass
      const lx = winSlots(Q.HOOK_LOT.w)[Q.WIN_SLOT].lx, hd = Q.HOOK_LOT.d / 2;
      const boy: RobloxP = {who: WIN_KID, p: lotW(Q.HOOK_LOT, lx - 0.1, 3.5, -hd + 0.62 + 0.8 * out), ry: w.ry, t, expr: 'scared', look: 0.25,
        hands: {r: lotW(Q.HOOK_LOT, lx + 0.12, 4.95, -hd + 0.2), k: Q.sm((t - R.h_curtain - 0.5) / 0.35) * (1 - out), space: 'world'}};
      const lampP = lotW(Q.HOOK_LOT, lx + 0.5, 4.9, -hd + 1.05);
      return <><Town t={t} cam={cam} fog={n === 'h_road' ? 0.55 : 1} />
        <Bus p={bp} ry={Q.BUS_RY} roll={Q.hookRoll(t)} door={door} hands={n === 'h_road' || n === 'h_dark' ? 0 : n === 'h_hands' ? Q.hookHands(t) : 1} inside={0.25 + 0.6 * door} t={t} />
        {['h_curtain', 'h_never', 'h_slow'].includes(n) && lampOn > 0 && <><Roblox c={boy} />
          <pointLight position={lampP} intensity={9 * lampOn * (1 - Q.sm((t - R.h_never - 1.2) / 0.1))} distance={5} decay={1.4} color="#ffb870" /></>}
      </>; }
    default: return <><Town t={t} cam={cam} /><Bus p={[0, 0, Q.BUS_Z]} ry={Q.BUS_RY} hands={1} t={t} /></>;
  }
};
export const SetAfter: React.FC<P> = () => null;
