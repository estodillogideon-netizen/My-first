// 15 THE SNOWMEN light per cut (Hollyridge): hrday / hrdawn / hrdusk / hrnight / hrroom.
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';
const NIGHT = new Set(['a_turn', 'a_inside', 'a_puddle', 'd_joke', 'f_night', 'f_midnight', 'f_walk', 'f_doors', 'f_mia', 'f_lean']);
const FLASH = new Set(['d_grandpa', 'd_said', 'd_never']);
const DUSK = new Set(['b_night', 'j_ugly', 'i_looking']), DAWN = new Set(['a_town', 'e_closer', 'e_steps', 'e_prints', 'e_noses', 'e_ours', 'e_melt', 'g_yards', 'g_scarves', 'g_pink', 'g_mia']);
const ROOM = new Set<string>([]);
export const todOf = (n: string): Tod => ROOM.has(n) ? 'hrroom' : NIGHT.has(n) ? 'hrnight' : DUSK.has(n) ? 'hrdusk' : DAWN.has(n) || FLASH.has(n) ? 'hrdawn' : 'hrday';
export const TOD: [number, Tod][] = Object.keys(SHOT_START).sort((a, b) => SHOT_START[a] - SHOT_START[b]).map((k) => [SHOT_START[k] / 30, todOf(k)] as [number, Tod]);
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number],
  wide: true, free: true, far: 12000, noPractical: true};
export const MOOD = (_f: number) => 0;
