// 11 THE 3 AM BUS light per cut: 'rbxbus' (the foggy street at 3 AM), 'rbxbusin' (inside the dark houses + the bus).
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';
const IN = new Set<string>([]);
export const todOf = (n: string): Tod => IN.has(n) ? 'rbxbusin' : 'rbxbus';
export const TOD: [number, Tod][] = Object.keys(SHOT_START).sort((a, b) => SHOT_START[a] - SHOT_START[b]).map((k) => [SHOT_START[k] / 30, todOf(k)] as [number, Tod]);
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number],
  wide: true, free: true, far: 1500, noPractical: true};
export const MOOD = (_f: number) => 0;
