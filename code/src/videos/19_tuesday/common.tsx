// 19 TUESDAY: shared staging pieces - the town, lip sync, camera fill.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {SolVista, SVGround, Sea, Palms, SVHills, SVSky, DayBoard, TowerClock, FountainWater, Coaster, Wheel} from '../../engine/kits/tuesday/town';
import {ENV, SHP} from './lips';
import {skyOf} from './look';

/** lip sync from the voice (lips.ts, 100 Hz) */
export const lip = (t: number): {talk: number; mouthShape?: 'o' | 'e' | 'm'} => { const i = Math.max(0, Math.min(ENV.length - 1, Math.round(t * 100))), v = (ENV.charCodeAt(i) - 48) / 40, sh = SHP[i];
  return {talk: Math.max(0, Math.min(1, v)), mouthShape: sh === 'o' ? 'o' : sh === 'e' ? 'e' : sh === 'm' ? 'm' : undefined}; };
export const lipIn = (t: number, t0: number, t1: number) => (t >= t0 && t <= t1 ? lip(t) : {talk: 0});

/** the whole town: sky, sea, hills, palms, the plaza with its fountain, the clock tower and its day board, the pier rides */
export const World: React.FC<{t: number; cam: THREE.Vector3; tod: Tod; flip?: number; hours?: number; coaster?: number}> = ({t, cam, tod, flip = 0, hours = 10.2, coaster}) =>
  <><SVSky mode={skyOf(tod)} cam={cam} /><SVGround /><Sea t={t} /><SVHills /><SolVista /><Palms /><FountainWater t={t} />
    <DayBoard flip={flip} /><TowerClock hours={hours} /><Coaster u={coaster ?? t * 0.05} /><Wheel t={t} /></>;
export const CamFill: React.FC<{cam: THREE.Vector3; k?: number}> = ({cam, k = 1}) => <pointLight position={[cam.x, cam.y + 2.5, cam.z]} intensity={2.2 * k} distance={14} decay={1.2} color="#f2f0ea" />;
