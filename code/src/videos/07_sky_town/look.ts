// 07 SKY TOWN light per cut: 'rbxsky' (above the clouds), 'rbxcloud' (inside the cloud layer while falling), 'rbxsunny' (the town below).
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';
const R = new Proxy({} as Record<string, number>, {get: (_, k: string) => SHOT_START[k] / 30});
export const TOD: [number, Tod][] = [[0, 'rbxsky'], [R.f_fall, 'rbxcloud'], [R.d_under, 'rbxsunny'], [R.e_face, 'rbxsky'], [R.e_once, 'rbxsunny'], [R.e_jump, 'rbxsky']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number],
  wide: true, free: true, far: 1400, noPractical: true};
export const MOOD = (_f: number) => 0;
