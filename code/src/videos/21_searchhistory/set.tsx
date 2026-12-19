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
import {ClassEmma, NightClock, WashGlow, Incognito} from './beats_c';
import {NightE} from './beats_e';
import {MirrorF, Disguise} from './beats_f';
import {HallH, GranCall, CallUI} from './beats_h';
import {ClassI, NurseK} from './beats_k';
import {CAMPATH} from './takes';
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
    case 'c_emma': case 'c_smell': case 'c_hi': case 'c_hi2': return <ClassEmma t={t} />;
    case 'c_clock': return <NightClock t={t} />;
    case 'd_wash': case 'd_glow': return <WashGlow t={t} shot={n} />;
    case 'd_incog': return <><World cam={cam} /><Incognito t={t} cam={cam} /></>;
    case 'g_disguise': case 'g_hostage': return <><World cam={cam} /><Disguise t={t} /></>;
    case 'h_grandma': return <GranCall t={t} />;
  }
  if (n.startsWith('e_')) return <NightE t={t} shot={n} />;
  if (n.startsWith('f_')) return <MirrorF t={t} />;
  if (n.startsWith('h_')) return <HallH t={t} shot={n} />;
  if (n.startsWith('i_') || n.startsWith('j_')) return <ClassI t={t} shot={n} />;
  if (n.startsWith('k_')) return <NurseK t={t} shot={n} />;
  return <World cam={cam} mode="day" />;
};
export const SetAfter: React.FC<P> = ({f, cam, tod}) => { const t = f / 30, n = shotAt(f).name, inside = INSIDE.has(n), night = tod === 'tunight';
  const cp = n === 'h_grandma' ? CAMPATH(t) : null;
  return <>{cp && <CallUI cam={cp.p} look={cp.l} fov={cp.fov} t={t} />}<CamFill cam={cam} k={inside ? (night ? 0.3 : 0.45) : 0.5} col={night ? '#c8d4ff' : '#f2f0ea'} />
    <Motes t={t} cam={cam} n={inside ? 90 : 150} op={night ? 0.25 : inside ? 0.35 : 0.5} r={inside ? 3.5 : 7} col={night ? '#bcd0ff' : '#fff4d8'} /></>; };
