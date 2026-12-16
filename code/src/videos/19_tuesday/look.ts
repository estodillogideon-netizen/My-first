// 19 TUESDAY light per cut. Sunny day is the default (it is always the same Tuesday); rooms use 'tuin'; the Wednesday storm uses 'tustorm'.
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';
/** the shots inside rooms (kits/tuesday/rooms) */
export const INSIDE = new Set(['b_pancake', 'b_teeth', 'b_sister', 'c_math', 'c_broccoli', 'd_dentist', 'd_party', 'd_mom', 'd_cant',
  'e_weird', 'e_calendar', 'e_paper', 'f_gray', 'f_thirty', 'f_eighty', 'f_lunch', 'g_ask', 'g_quiet', 'g_curtains', 'g_teeth', 'g_battery']);
export const DAY: Record<string, Tod> = {...Object.fromEntries([...INSIDE].map((k) => [k, 'tuin' as Tod])), e_weather: 'tumorn', e_dog: 'tumorn', e_never: 'tunight', g_out: 'tunight', g_waiting: 'tunight',
  h_stupid: 'tunight', h_point: 'tunight', ...Object.fromEntries(['h_wed', 'h_beep', 'h_back', 'h_pancakes', 'h_vases', 'h_dog', 'h_haircut', 'h_teethfly', 'h_president', 'h_sorry',
    'i_look', 'i_smile', 'i_skip', 'i_click'].map((k) => [k, 'tustorm' as Tod]))};
export const todOf = (n: string): Tod => DAY[n] ?? 'tuday';
/** the sky for a tod (kits/tuesday/town SVSky) */
export const skyOf = (t: Tod) => (({tuday: 'day', tumorn: 'gold', tuin: 'day', tunight: 'night', tustorm: 'storm'} as Record<string, string>)[t] ?? 'day') as 'day' | 'gold' | 'dusk' | 'storm' | 'night';
export const TOD: [number, Tod][] = Object.keys(SHOT_START).sort((a, b) => SHOT_START[a] - SHOT_START[b]).map((k) => [SHOT_START[k] / 30, todOf(k)] as [number, Tod]).concat([[118.1, 'tuday']]);   // i_click: back to the first shot under the flash
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number],
  wide: true, free: true, far: 3400, near: 0.12, noPractical: true};
export const MOOD = (_f: number) => 0;
