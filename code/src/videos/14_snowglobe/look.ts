// 14 THE SNOW GLOBE light per cut: 'rbxsnow' (inside the globe, overcast winter morning), 'rbxroom' (outside the glass: the giant kid's room).
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';
export const OUTSIDE = new Set<string>(['a_inside', 'a_shook', 'g_kid', 'j_back']);
const NIGHT = new Set(['d_sign', 'd_wave', 'd_okay', 'e_night', 'e_mom', 'e_nobody']), FAR = new Set(['c_looks', 'g_face', 'g_smile']), OFFICE = new Set(['c_mayor', 'h_adults']);
export const todOf = (n: string): Tod => OUTSIDE.has(n) ? 'rbxroom' : NIGHT.has(n) ? 'rbxsnownight' : FAR.has(n) ? 'rbxsnowfar' : OFFICE.has(n) ? 'rbxoffice' : 'rbxsnow';
export const TOD: [number, Tod][] = Object.keys(SHOT_START).sort((a, b) => SHOT_START[a] - SHOT_START[b]).map((k) => [SHOT_START[k] / 30, todOf(k)] as [number, Tod]);
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number],
  wide: true, free: true, far: 12000, noPractical: true};
export const MOOD = (_f: number) => 0;
