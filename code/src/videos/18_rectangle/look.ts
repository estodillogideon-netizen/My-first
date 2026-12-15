// 18 THE RECTANGLE light per cut. Night is the default (the rectangle comes at night mostly); a_breakfast = morning, a_wedding = afternoon.
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';
const DAY: Record<string, Tod> = {a_breakfast: 'rcmorn', a_wedding: 'rcday', d_2000: 'rcday', b_drill: 'rcday',
  b_umbrella: 'rcroom', b_weather: 'rcroom', b_hall: 'rcroom', d_grandma: 'rcroom', d_us: 'rcroom', d_grandpa: 'rcroom', d_tv: 'rcroom', e_dinner: 'rcroom', e_dad: 'rcblue', e_dont: 'rcblue', e_ding: 'rcblue', e_empty: 'rcblue',
  f_find: 'rcroom', f_watched: 'rcroom', f_400: 'rcroom', g_basement: 'rcroom', g_anyway: 'rcblue', g_face: 'rcblue', g_flicker: 'rcblue', h_grandma: 'rcblue', h_never: 'rcroom',
  h_someone: 'rcblue', h_you: 'rcblue', h_swipe: 'rcblue', h_still: 'rcblue'};
export const todOf = (n: string): Tod => DAY[n] ?? 'rcnight';
/** the sky for a tod (kits/rectangle/town MapleSky) */
export const skyOf = (t: Tod) => (({rcmorn: 'morning', rcday: 'day', rcnight: 'night', rcroom: 'night', rcblue: 'night'} as Record<string, string>)[t] ?? 'night') as 'night' | 'morning' | 'day' | 'dusk';
export const TOD: [number, Tod][] = Object.keys(SHOT_START).sort((a, b) => SHOT_START[a] - SHOT_START[b]).map((k) => [SHOT_START[k] / 30, todOf(k)] as [number, Tod]);
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number],
  wide: true, free: true, far: 3400, noPractical: true};
export const MOOD = (_f: number) => 0;
