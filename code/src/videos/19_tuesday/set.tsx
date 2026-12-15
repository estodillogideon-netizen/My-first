// 19 TUESDAY v1 (2026-12-15) - Sol Vista, a sunny seaside town where it has been Tuesday for forty years. Everyone has an undo button; Leo has a forward button.
// One set per beat; the drone camera (takes.ts CAMPATH) flies through them. No captions, no camera shake, no lens blur.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {World, CamFill, lip} from './common';
export {lip};

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'tuesday/voice_v1.wav', bed: null};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({f, cam, tod}) => {
  const t = f / 30, n = shotAt(f).name;
  switch (n) {
    default: return <World t={t} cam={cam} tod={tod} />;
  }
};
export const SetAfter: React.FC<P> = ({cam}) => <CamFill cam={cam} k={0.5} />;
