// 21 SEARCH HISTORY light per cut. Pleasant Hills mornings outside = 'tumorn' (golden, long shadows); rooms by day = 'tuin';
// Leo's room at night = 'tunight'; the dinner = 'tuin' + its chandelier.
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';
/** the shots outdoors (Pleasant Hills) */
export const OUTSIDE = new Set(['a_town', 'a_rule', 'g_disguise', 'g_hostage']);
/** the night shots (Leo's room, 2 A.M. + all night) */
const NIGHT = ['c_night', 'c_search', 'c_clock', 'e_plan', 'e_bury', 'e_allnight', 'e_s1', 'e_s2', 'e_s3', 'e_s4', 'e_s5', 'e_google', 'e_300'];
export const INSIDE = new Set(Object.keys(SHOT_START).filter((k) => !OUTSIDE.has(k)));
export const DAY: Record<string, Tod> = {a_town: 'tumorn', a_rule: 'tumorn', g_disguise: 'tumorn', g_hostage: 'tumorn', ...Object.fromEntries(NIGHT.map((k) => [k, 'tunight' as Tod]))};
export const todOf = (n: string): Tod => DAY[n] ?? 'tuin';
export const TOD: [number, Tod][] = Object.keys(SHOT_START).sort((a, b) => SHOT_START[a] - SHOT_START[b]).map((k) => [SHOT_START[k] / 30, todOf(k)] as [number, Tod]);
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number],
  wide: true, free: true, far: 3400, near: 0.12, noPractical: true};
export const MOOD = (_f: number) => 0;
