// 18 THE RECTANGLE light per cut. Night is the default (the rectangle comes at night mostly); a_breakfast = morning, a_wedding = afternoon.
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';
const DAY: Record<string, Tod> = {a_breakfast: 'rcmorn', a_wedding: 'rcday'};
export const todOf = (n: string): Tod => DAY[n] ?? 'rcnight';
/** the sky for a tod (kits/rectangle/town MapleSky) */
export const skyOf = (t: Tod) => (({rcmorn: 'morning', rcday: 'day', rcnight: 'night', rcroom: 'night', rcblue: 'night'} as Record<string, string>)[t] ?? 'night') as 'night' | 'morning' | 'day' | 'dusk';
export const TOD: [number, Tod][] = Object.keys(SHOT_START).sort((a, b) => SHOT_START[a] - SHOT_START[b]).map((k) => [SHOT_START[k] / 30, todOf(k)] as [number, Tod]);
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number],
  wide: true, free: true, far: 3400, noPractical: true};
export const MOOD = (_f: number) => 0;
