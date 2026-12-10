// 13 THE WALKING HOUSES light per cut: 'rbxhill' (moonlit midnight under the hill), 'rbxmorn' (the morning after).
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';
const MORN = new Set<string>(['h_morning', 'h_ours', 'h_called', 'h_slow', 'i_worst', 'i_fixed', 'c_bakery', 'c_mail', 'd_toby', 'd_school', 'd_dad', 'd_grandpa']);
export const todOf = (n: string): Tod => MORN.has(n) ? 'rbxmorn' : 'rbxhill';
export const TOD: [number, Tod][] = Object.keys(SHOT_START).sort((a, b) => SHOT_START[a] - SHOT_START[b]).map((k) => [SHOT_START[k] / 30, todOf(k)] as [number, Tod]);
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number],
  wide: true, free: true, far: 1700, noPractical: true};
export const MOOD = (_f: number) => 0;
