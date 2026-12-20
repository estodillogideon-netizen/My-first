// 22 HAUNTED HOUSEWARES v1 (2026-12-20) - Willow Creek. In this town, when somebody dies, they come back as a household appliance.
// One set per beat; the drone camera (takes.ts) flies through them. No captions, no camera shake, no lens blur.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {shotAt} from '../../engine/core/clock';
import {Motes} from '../../engine/kits/tuesday/props';
import type {Stage} from './stage';
import {World, CamFill, lip} from './common';
import {INSIDE, NIGHTS} from './look';
import {envLevel} from '../../engine/kits/haunted/objects';
import {KitchenA, TownA} from './beats_a';
import {LivingC, KitchenD, LivingE, LivingF} from './beats_c';
import {TownG} from './beats_g';
import {KitchenL} from './beats_l';
import {DinnerQ} from './beats_q';
import {BathV, KitchenZ} from './beats_v';
export {lip};

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'haunted/voice_v2.wav', bed: null};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({f, cam}) => {
  const t = f / 30, n = shotAt(f).name;
  envLevel(NIGHTS.has(n) ? 0.22 : 1);   // object reflections: a dark kitchen reflects little
  switch (n) {
    case 'a_toast': case 'b_toaster': case 'b_burn': return <KitchenA t={t} />;
    case 'a_town': return <TownA t={t} cam={cam} />;
  }
  if (n.startsWith('c_')) return <LivingC t={t} shot={n} />;
  if (n.startsWith('d_')) return <KitchenD t={t} shot={n} />;
  if (n.startsWith('e_')) return <LivingE t={t} shot={n} />;
  if (n.startsWith('f_')) return <LivingF t={t} shot={n} />;
  if (/^[g-k]_/.test(n)) return <TownG t={t} shot={n} cam={cam} />;
  if (/^[l-p]_/.test(n)) return <KitchenL t={t} shot={n} />;
  if (/^[q-u]_/.test(n) || n === 'v_toilet' || n === 'z_told') return <DinnerQ t={t} shot={n} />;
  if (n.startsWith('zz_')) return <KitchenZ t={t} shot={n} />;
  if (/^[w-z]_/.test(n)) return <BathV t={t} shot={n} />;
  return <World cam={cam} />;
};
export const SetAfter: React.FC<P> = ({f, cam, tod}) => { const t = f / 30, n = shotAt(f).name, inside = INSIDE.has(n), dusk = tod === 'hhdusk';
  return <><CamFill cam={cam} k={inside ? 0.45 : 0.5} col={dusk ? '#ffe0c8' : '#f2ece2'} />
    <Motes t={t} cam={cam} n={inside ? 40 : 150} op={inside ? 0.12 : 0.5} r={inside ? 3.5 : 7} col="#fff0d0" /></>; };
