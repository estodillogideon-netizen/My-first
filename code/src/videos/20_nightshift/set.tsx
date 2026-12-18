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
import {Neighbor, RuleB, MeGrass, Shoes, Legs, WormC, DanceClap} from './beats_b';
import {SchoolD, Battle, Vanish, HideCam, Footage, NVOverlay, RoofFlip, StairsE} from './beats_d';
import {Sneak, OfficeF, GranFly, Skate, Surf, GranG} from './beats_f';
import {Noon, Sky, JUMP} from './beats_h';
import {CAMPATH} from './takes';
const NV = new Set(['e_two', 'e_sit', 'e_shades', 'e_stretch', 'e_window']);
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
    case 'b_neighbor': return <><World t={t} cam={cam} tod={tod} hours={7.5} /><Neighbor t={t} /></>;
    case 'b_rule': case 'b_ask': return <RuleB t={t} />;
    case 'c_me': case 'c_grass': return <MeGrass t={t} />;
    case 'c_shoes': return <Shoes t={t} />;
    case 'c_legs': return <Legs t={t} />;
    case 'c_worm': return <WormC t={t} />;
    case 'c_dance': case 'c_clap': return <DanceClap t={t} />;
    case 'd_school': case 'd_legend': case 'd_like': return <SchoolD t={t} />;
    case 'd_battle': return <><World t={t} cam={cam} tod={tod} hours={3.0} /><Battle t={t} cam={cam} /></>;
    case 'd_vanish': return <><World t={t} cam={cam} tod={tod} hours={5.9} /><Vanish t={t} cam={cam} /></>;
    case 'e_cam': return <HideCam t={t} />;
    case 'e_two': case 'e_sit': case 'e_shades': case 'e_stretch': case 'e_window': return <Footage t={t} shot={n} />;
    case 'e_flip': return <><World t={t} cam={cam} tod={tod} hours={3.2} /><RoofFlip t={t} /></>;
    case 'e_stairs': return <StairsE t={t} />;
    case 'f_sneak': return <><World t={t} cam={cam} tod={tod} hours={6.4} /><Sneak t={t} /></>;
    case 'f_list': case 'f_renter': case 'f_card': case 'f_gma': return <OfficeF t={t} shot={n} />;
    case 'g_year': return <><World t={t} cam={cam} tod={tod} hours={1.5} /><GranFly t={t} /></>;
    case 'g_skate': return <><World t={t} cam={cam} tod={tod} hours={2.2} /><Skate t={t} /></>;
    case 'g_concert': return <><World t={t} cam={cam} tod={tod} hours={1.0} /><Surf t={t} cam={cam} /></>;
    case 'g_trophy': case 'g_ask': case 'g_knees': case 'g_mad': return <GranG t={t} shot={n} />;
    default: {
      if (n === 'j_sky' && t >= JUMP) return <><World t={t} cam={cam} tod={tod} hours={12.3} /><Sky t={t} /></>;
      if (n.startsWith('h_') || n.startsWith('i_') || n.startsWith('j_')) return <><World t={t} cam={cam} tod={tod} hours={12 + Math.max(0, t - 66) / 300} /><Noon t={t} shot={n} cam={cam} look={CAMPATH(t).l} /></>;
      return <World t={t} cam={cam} tod={tod} />; }
  }
};
export const SetAfter: React.FC<P> = ({f, cam, tod}) => { const t = f / 30, n = shotAt(f).name, inside = INSIDE.has(n), night = tod === 'tunight';
  return <>{NV.has(n) && <NVOverlay t={t} shot={n} />}<CamFill cam={cam} k={inside ? (night ? 0.35 : 0.45) : 0.5} col={night ? '#c8d4ff' : '#f2f0ea'} />
    <Motes t={t} cam={cam} n={inside ? 90 : 150} op={night ? 0.3 : inside ? 0.35 : 0.5} r={inside ? 3.5 : 7} col={night ? '#bcd0ff' : '#fff4d8'} /></>; };
