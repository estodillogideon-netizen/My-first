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
import {StudioD, RainD, BrokenD, DogsE, PriceE, TeamF, MidF} from './beats_b';
import {HeroG, BritG, AnchorH, PackH, AskH, HandsI, ShookI, BarberI, YogaI, CupI, LookJ, WhoJ} from './beats_c';
import {KissK, DmvK, FloridaK, DateL, HoaL, RiseM, FaceM, OpeM, TacoM, CostcoM} from './beats_d';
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
    case 'd_flurry': case 'e_hail': case 'f_show': return <StudioD t={t} n={n} />;
    case 'd_rain': return <RainD t={t} cam={cam} />;
    case 'd_broken': return <BrokenD t={t} cam={cam} />;
    case 'e_dogs': return <DogsE t={t} cam={cam} />;
    case 'e_price': return <PriceE t={t} cam={cam} />;
    case 'f_team': return <TeamF t={t} cam={cam} />;
    case 'f_mid': return <MidF t={t} cam={cam} />;
    case 'g_hero': return <HeroG t={t} cam={cam} />;
    case 'g_brit': return <BritG t={t} />;
    case 'h_anchor': return <AnchorH t={t} />;
    case 'h_pack': return <PackH t={t} />;
    case 'h_ask': return <AskH t={t} />;
    case 'i_hands': return <HandsI t={t} />;
    case 'i_shook': return <ShookI t={t} cam={cam} />;
    case 'i_barber': return <BarberI t={t} />;
    case 'i_yoga': return <YogaI t={t} />;
    case 'i_cup': return <CupI t={t} cam={cam} />;
    case 'j_look': case 'j_sorry': return <LookJ t={t} cam={cam} />;
    case 'j_who': return <WhoJ t={t} cam={cam} />;
    case 'k_kiss': case 'k_sneeze': return <KissK t={t} />;
    case 'k_dmv': return <DmvK t={t} />;
    case 'k_florida': return <FloridaK t={t} cam={cam} />;
    case 'l_date': case 'l_volcano': case 'm_love': return <DateL t={t} cam={cam} />;
    case 'l_hoa': return <HoaL t={t} cam={cam} />;
    case 'm_rise': return <RiseM t={t} cam={cam} />;
    case 'm_gerald': return <FaceM t={t} cam={cam} />;
    case 'm_ope': return <OpeM t={t} cam={cam} />;
    case 'm_taco': return <TacoM t={t} cam={cam} />;
    case 'm_costco': return <CostcoM t={t} cam={cam} />;
  }
  return <World cam={cam} t={t} />;
};
export const SetAfter: React.FC<P> = ({f, cam}) => { const t = f / 30, n = shotAt(f).name, inside = INSIDE.has(n);
  return <><CamFill cam={cam} k={inside ? 0.45 : 0.5} />
    <Motes t={t} cam={cam} n={inside ? 40 : 120} op={inside ? 0.12 : 0.35} r={inside ? 3.5 : 7} col="#fff8e0" /></>; };
