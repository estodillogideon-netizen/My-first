// 21 SEARCH HISTORY v1 (2026-12-19) - Pleasant Hills. In this town, every morning, everything you searched last night shows up on your forehead.
// One set per beat; the drone camera (takes.ts) flies through them. No captions, no camera shake, no lens blur.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {shotAt} from '../../engine/core/clock';
import {Motes} from '../../engine/kits/tuesday/props';
import type {Stage} from './stage';
import {World, CamFill, lip} from './common';
import {INSIDE} from './look';
import {Town, DadMirror, Dinner, NightBed} from './beats_a';
export {lip};

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'searchhistory/voice_v1.wav', bed: null};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({f, cam}) => {
  const t = f / 30, n = shotAt(f).name;
  switch (n) {
    case 'a_town': case 'a_rule': return <><World cam={cam} /><Town t={t} cam={cam} /></>;
    case 'b_dad': case 'b_dadtext': return <DadMirror t={t} />;
    case 'b_dinner': return <Dinner t={t} />;
    case 'c_night': case 'c_search': return <NightBed t={t} />;
    default: return <World cam={cam} mode="day" />;
  }
};
export const SetAfter: React.FC<P> = ({f, cam, tod}) => { const t = f / 30, n = shotAt(f).name, inside = INSIDE.has(n), night = tod === 'tunight';
  return <><CamFill cam={cam} k={inside ? (night ? 0.3 : 0.45) : 0.5} col={night ? '#c8d4ff' : '#f2f0ea'} />
    <Motes t={t} cam={cam} n={inside ? 90 : 150} op={night ? 0.25 : inside ? 0.35 : 0.5} r={inside ? 3.5 : 7} col={night ? '#bcd0ff' : '#fff4d8'} /></>; };
