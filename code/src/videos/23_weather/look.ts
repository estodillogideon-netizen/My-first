// 23 THE WEATHER MAN light per cut: Sunny Shores outside = 'wmday'; the Channel 4 studio = 'wmstudio'; storms = 'wmstorm'; blizzard + Canada = 'wmsnow';
// the Fourth of July = 'wmdusk'; under the flood = 'wmwater'.
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';
export const STUDIO = new Set(['a_sneeze', 'b_gary', 'c_nippy', 'd_flurry', 'e_hail', 'f_show', 'g_brit', 'h_anchor', 'h_pack', 'h_ask', 'i_hands', 'k_kiss', 'k_sneeze', 'o_sick', 'p_live', 'q_prompt', 'r_shake', 'r_read', 's_boom', 's_mask', 't_brit', 'u_test', 'z_forgot']);
const SET: Record<string, Tod> = {k_dmv: 'wmwater', w_canada: 'wmsnow', y_card: 'wmsnow', za_july: 'wmdusk', za_blizzard: 'wmsnow', za_quake: 'wmsnow', za_pool: 'wmsnow', za_fire: 'wmsnow', zb_turn: 'wmsnow', zb_frozen: 'wmsnow', zb_happy: 'wmsnow',
  v_wendy: 'wmstorm', v_scream: 'wmstorm', w_tornado: 'wmstorm', n_mob: 'wmstorm', n_tools: 'wmstorm', n_roomba: 'wmstorm', n_fix: 'wmstorm', o_kaboom: 'wmstorm', o_look: 'wmstorm', p_screens: 'wmstorm'};
export const INSIDE = new Set([...STUDIO, 'i_barber', 'i_yoga', 'k_dmv', 'p_bingo']);
export const todOf = (n: string): Tod => SET[n] ?? (INSIDE.has(n) ? 'wmstudio' : 'wmday');
export const TOD: [number, Tod][] = Object.keys(SHOT_START).sort((a, b) => SHOT_START[a] - SHOT_START[b]).map((k) => [SHOT_START[k] / 30, todOf(k)] as [number, Tod]);
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number],
  wide: true, free: true, far: 3400, near: 0.12, noPractical: true};
export const MOOD = (_f: number) => 0;
