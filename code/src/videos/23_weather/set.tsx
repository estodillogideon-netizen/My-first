// 23 THE WEATHER MAN v1 (2026-12-22) - Sunny Shores. In this town, the weather does whatever the weatherman says.
// One set per beat; the drone camera (takes.ts) flies through them. No captions, no camera shake, no lens blur.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {shotAt} from '../../engine/core/clock';
import {Motes} from '../../engine/kits/tuesday/props';
import type {Stage} from './stage';
import {World, CamFill, lip} from './common';
import {INSIDE} from './look';
import {StudioA, TownA, PorchC} from './beats_a';
export {lip};

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'weather/voice_v3.wav', bed: null};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({f, cam}) => {
  const t = f / 30, n = shotAt(f).name;
  switch (n) {
    case 'a_sneeze': case 'b_gary': case 'c_nippy': return <StudioA t={t} />;
    case 'a_wave': case 'a_pays': return <TownA t={t} cam={cam} />;
    case 'c_nose': return <PorchC t={t} cam={cam} />;
  }
  return <World cam={cam} t={t} />;
};
export const SetAfter: React.FC<P> = ({f, cam}) => { const t = f / 30, n = shotAt(f).name, inside = INSIDE.has(n);
  return <><CamFill cam={cam} k={inside ? 0.45 : 0.5} />
    <Motes t={t} cam={cam} n={inside ? 40 : 120} op={inside ? 0.12 : 0.35} r={inside ? 3.5 : 7} col="#fff8e0" /></>; };
