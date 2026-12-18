// 20 NIGHT SHIFT v1 (2026-12-18) - Sol Vista by night. In this town you can rent out your body while you sleep; Leo's renter is Grandma (92).
// One set per beat; the drone camera (takes.ts) flies through them. No captions, no camera shake, no lens blur.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {shotAt} from '../../engine/core/clock';
import {Motes} from '../../engine/kits/tuesday/props';
import type {Stage} from './stage';
import {World, CamFill, lip} from './common';
import {INSIDE} from './look';
import {Spirits, Pay, BedOut, Back, DadB, MomB} from './beats_a';
export {lip};

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'nightshift/voice_v1.wav', bed: null};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({f, cam, tod}) => {
  const t = f / 30, n = shotAt(f).name;
  switch (n) {
    case 'a_town': return <><World t={t} cam={cam} tod={tod} /><Spirits t={t} /></>;
    case 'a_pay': return <Pay t={t} />;
    case 'a_bed': case 'a_out': return <BedOut t={t} />;
    case 'a_back': return <Back t={t} />;
    case 'b_dad': return <DadB t={t} />;
    case 'b_mom': return <MomB t={t} />;
    default: return <World t={t} cam={cam} tod={tod} />;
  }
};
export const SetAfter: React.FC<P> = ({f, cam, tod}) => { const t = f / 30, inside = INSIDE.has(shotAt(f).name), night = tod === 'tunight';
  return <><CamFill cam={cam} k={inside ? (night ? 0.35 : 0.45) : 0.5} col={night ? '#c8d4ff' : '#f2f0ea'} />
    <Motes t={t} cam={cam} n={inside ? 90 : 150} op={night ? 0.3 : inside ? 0.35 : 0.5} r={inside ? 3.5 : 7} col={night ? '#bcd0ff' : '#fff4d8'} /></>; };
