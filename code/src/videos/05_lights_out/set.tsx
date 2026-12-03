// 05 LIGHTS OUT (story v1, 2026-12-03) — first 10 s: town clock hits nine, the lamps die down the street, the houses go dark,
// the whole town black; under a bed the dark has hands; Nina out of bed is pulled under; her beanie is dragged in; MISSING poster.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {Suburb} from '../../engine/kits/suburb/suburb';
import {Bedroom} from '../../engine/kits/suburb/bedroom';
import {Roblox, type RobloxP} from '../../engine/chars/roblox';
import {TownClock, LampHeads, ShadowHand, Beanie, MissingPoster, type HandP} from '../../engine/kits/lightsout/lightsout';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {ROOM_P, CLOCK_P} from './solids';
import {TAKES} from './takes';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const sm = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** a light dying: on until t0, two quick flickers, off by t0 + 0.18 s */
const die = (t: number, t0: number) => t < t0 ? 1 : t > t0 + 0.18 ? 0 : [1, 0.15, 0.8, 0.05, 0.4, 0][Math.floor((t - t0) / 0.03)] ?? 0;

const STREET = ['clock', 'street', 'houses', 'town', 'poster'];
/** when each street lamp dies (shot 'street', "the lights go out at nine"): far end (-x) first, rolling toward the camera (+x) */
const LAMP_DIE = (x: number, z: number) => 1.0 + Math.min(1, Math.max(0, (x + 70) / 100)) * 1.05 + (z > 12 ? 0.06 : 0);
const WIN_DIE = 2.95;   // "Every light." -> windows + porch lamps

/** face key: soft cold light 45 deg off the camera axis, a little above the subject (R3 rule), so faces read in the dark */
const SUBJ: Record<string, THREE.Vector3> = Object.fromEntries(TAKES.map((tk) => { const m = /pos:([-\d.]+),([-\d.]+),([-\d.]+)/.exec(tk.keys[0].sub[0]);
  return [tk.name, m ? new THREE.Vector3(+m[1], +m[2], +m[3]) : new THREE.Vector3()]; }));
const FaceKey: React.FC<{n: string; cam: THREE.Vector3; i?: number; side?: number; c?: string; up?: number}> = ({n, cam, i = 1.6, side = 1, c = '#b9c6e6', up = 0.55}) => {
  const s = SUBJ[n]; if (!s) return null;
  const d = new THREE.Vector3(cam.x - s.x, 0, cam.z - s.z); if (d.lengthSq() < 1e-6) d.set(0, 0, 1); d.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), side * 0.8);
  return <pointLight position={[s.x + d.x * 1.1, s.y + up, s.z + d.z * 1.1]} intensity={i} distance={3.2} decay={1.8} color={c} />;
};

// bedroom staging (world): bed gap face z 7.98, Nina stands in front of it
const NINA: [number, number, number] = [-1.3, 0, 8.62];
const BEANIE0: [number, number, number] = [-1.0, 0.0, 8.38];

export const SetBefore: React.FC<P> = ({f, cam}) => {
  const sh = shotAt(f), t = f / 30, n = sh.name;
  if (STREET.includes(n)) {
    const win = n === 'clock' || n === 'street' ? 1 : n === 'houses' ? die(t, WIN_DIE) : 0;
    const lampOn = (x: number, z: number) => n === 'clock' ? 1 : n === 'street' ? die(t, LAMP_DIE(x, z)) : 0;
    const clockT = t < 0.42 ? {hour: 8, minute: 59} : {hour: 9, minute: 0};
    return (<>
      <Suburb night glow={{lamp: win, win}} />
      <LampHeads on={lampOn} focus={[cam.x, 0, cam.z]} near={n === 'street' ? 70 : 30} />
      <TownClock p={CLOCK_P} hour={clockT.hour} minute={clockT.minute} glow={n === 'clock' || n === 'street' ? 1 : 0} />
      {n === 'clock' && <pointLight position={[CLOCK_P[0], 4.0, CLOCK_P[2] + 1.4]} intensity={2.2} distance={4} decay={1.6} color="#ffe2b0" />}
      {n === 'houses' && win > 0 && <pointLight position={[-0.37, 2.2, 0.6]} intensity={9 * win} distance={9} decay={1.6} color="#ffbf78" />}
      {n === 'poster' && <MissingPoster p={[9, 1.72, 7.83]} ry={Math.PI} t={t} wind={1} />}
      {n === 'poster' && <pointLight position={[8.2, 2.6, 6.6]} intensity={1.6} distance={4} decay={1.6} color="#b9c6e6" />}
    </>);
  }
  // ---- the kid's bedroom, lights out (moon through the window only), bed on tall legs with the dark underneath
  const hands: HandP[] = []; const people: RobloxP[] = []; let beanie: [number, number, number] | null = null; let yank = 0, fall = 0;
  if (n === 'bed') {   // two hands slide out of the gap on "hands." (5.65), fingers walking
    const k = sm((t - 5.35) / 1.0), k2 = sm((t - 5.55) / 1.0);
    hands.push({p: [-1.8, 0.06, lerp(7.3, 8.85, k)], ry: 0.16, s: 1.45, crawl: (t - 5.35) * 1.6 * (k > 0 && k < 1 ? 1 : 0.3), lift: 0.25, arm: 1.4});
    hands.push({p: [-0.9, 0.06, lerp(7.25, 8.7, k2)], ry: -0.22, s: 1.4, crawl: (t - 5.55) * 1.6 * (k2 > 0 && k2 < 1 ? 1 : 0.3) + 0.4, lift: 0.3, arm: 1.4});
  }
  if (n === 'girl') {   // Nina out of bed; a hand creeps toward her heels; she turns her head toward the sound on "bed," (7.62)
    const k = sm((t - 6.7) / 1.3), turn = sm((t - 7.4) / 0.45);
    people.push({who: 'nina', p: NINA, ry: 0, expr: turn > 0.3 ? 'scared' : 'worried', look: 0.75 * turn, nod: 0.12, t, blink: true});
    hands.push({p: [-0.78, 0.06, lerp(7.45, 8.45, k)], ry: -0.35, s: 1.3, crawl: (t - 6.7) * 1.4, lift: 0.4 * (1 - k) + 0.15, arm: 1.6});   // beside her legs, toward her heel
  }
  if (n === 'grab') {   // curl on "pull" (8.28); she falls forward and is dragged feet first under the bed 8.45..8.95
    const curl = sm((t - 8.15) / 0.18); fall = sm((t - 8.4) / 0.28); yank = Math.pow(sm((t - 8.45) / 0.5), 1.4);
    people.push({who: 'nina', p: [0, 0, 0], ry: 0, expr: 'scared', look: 0.75 * (1 - fall), nod: 0.12 - 0.4 * fall, t, blink: false});
    hands.push({p: [-1.42, 0.05, 8.5 - 2.0 * yank], ry: 0.02, s: 1.15, curl: 0.15 + 0.85 * curl, lift: 0.15, arm: 1.6});
  }
  if (n === 'beanie') {   // the beanie on the floor; a hand creeps to it (9.4..9.8), closes (9.85), drags it under (9.95..10.15)
    const reach = sm((t - 9.38) / 0.45), grab = sm((t - 9.8) / 0.12), back = sm((t - 9.92) / 0.3);
    const hz = lerp(7.4, 8.1, reach) - 0.95 * back;
    hands.push({p: [-1.02, 0.05, hz], ry: 0, s: 1.0, crawl: reach < 1 ? (t - 9.38) * 1.8 : 0, curl: 0.1 + 0.75 * grab, lift: 0.2, arm: 1.5});
    beanie = [BEANIE0[0], 0, BEANIE0[2] - (BEANIE0[2] - (hz + 0.3)) * grab * (back > 0 ? 1 : 0.3)];
  }
  return (<>
    <Bedroom r={{kind: 'kids', p: ROOM_P, time: '9:00', lamp: 0, wind: 0.05, windT: t, night: true, noBell: true, lightsOut: true, moonK: 1.3, fillI: 7, fillC: '#7a8296', bedGap: true, clear: [[-2.45, 2.45, -0.95, 3.75]]}} />
    {hands.map((h, i) => <ShadowHand key={'h' + i} h={h} />)}
    {n === 'girl' && people.map((c, i) => <Roblox key={'p' + i} c={c} />)}
    {n === 'grab' && <group position={[NINA[0], 0, NINA[2] - 2.0 * yank]} rotation={[1.45 * fall, 0, 0]}>{people.map((c, i) => <Roblox key={'p' + i} c={c} />)}</group>}
    {beanie && <Beanie p={beanie} ry={0.4} tiltX={0.25} />}
    {(n === 'girl' || n === 'grab') && <FaceKey n={n} cam={cam} />}
    {n === 'beanie' && <pointLight position={[-0.6, 0.8, 8.9]} intensity={1.0} distance={2.5} decay={1.7} color="#b9c6e6" />}
    {n === 'bed' && <pointLight position={[-1.0, 0.9, 9.6]} intensity={0.9} distance={3.2} decay={1.7} color="#b9c6e6" />}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
