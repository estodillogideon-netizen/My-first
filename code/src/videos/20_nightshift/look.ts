// 20 NIGHT SHIFT light per cut. Night town = 'tunight'; rooms at night 'tunight' (their own lamps + moonlight); mornings inside = 'tuin';
// the daytime dance final = 'tuday'.
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';
/** the shots inside rooms */
export const INSIDE = new Set(['a_pay', 'a_bed', 'a_out', 'a_back', 'b_dad', 'b_mom', 'b_rule', 'b_ask', 'c_me', 'c_grass', 'c_shoes', 'c_legs', 'c_worm', 'c_dance', 'c_clap',
  'd_school', 'd_legend', 'd_like', 'e_cam', 'e_two', 'e_sit', 'e_shades', 'e_stretch', 'e_window', 'e_stairs', 'f_list', 'f_renter', 'f_card', 'f_gma',
  'g_trophy', 'g_ask', 'g_knees', 'g_mad']);
/** mornings + days inside (soft daylight) */
const MORNING = ['a_pay', 'a_back', 'b_dad', 'b_mom', 'c_me', 'c_grass', 'c_shoes', 'c_legs', 'c_worm', 'c_dance', 'c_clap', 'd_school', 'd_legend', 'd_like', 'e_stairs',
  'g_trophy', 'g_ask', 'g_knees', 'g_mad'];
/** the daytime town: the noon dance final, the skydive */
const NOON = ['h_final', 'h_noon', 'h_awake', 'h_crowd', 'h_music', 'h_move', 'h_fall', 'h_laugh', 'h_idea', 'h_lay', 'h_asleep', 'i_in', 'i_worm', 'i_flip', 'i_crack', 'i_hers',
  'i_won', 'i_cheer', 'j_turn', 'j_wink', 'j_sky'];
export const DAY: Record<string, Tod> = {a_town: 'tunight', a_bed: 'tunight', a_out: 'tunight', b_neighbor: 'tumorn', d_vanish: 'tumorn', f_sneak: 'tumorn',
  ...Object.fromEntries(MORNING.map((k) => [k, 'tuin' as Tod])), ...Object.fromEntries(NOON.map((k) => [k, 'tuday' as Tod]))};
export const todOf = (n: string): Tod => DAY[n] ?? 'tunight';
/** the sky for a tod (kits/tuesday/town SVSky) */
export const skyOf = (t: Tod) => (({tuday: 'day', tumorn: 'gold', tuin: 'day', tunight: 'night', tustorm: 'storm'} as Record<string, string>)[t] ?? 'night') as 'day' | 'gold' | 'dusk' | 'storm' | 'night';
export const TOD: [number, Tod][] = Object.keys(SHOT_START).sort((a, b) => SHOT_START[a] - SHOT_START[b]).map((k) => [SHOT_START[k] / 30, todOf(k)] as [number, Tod]);
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number],
  wide: true, free: true, far: 3400, near: 0.12, noPractical: true};
export const MOOD = (_f: number) => 0;
