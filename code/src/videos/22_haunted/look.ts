// 22 HAUNTED HOUSEWARES light per cut. Willow Creek outside = 'hhday' (late-autumn afternoon); Leo's house + the stores = 'hhin';
// the yard sale, Black Friday dusk, Thanksgiving dinner = 'hhdusk'.
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';
/** the shots outdoors (Willow Creek) */
export const OUTSIDE = new Set(['a_town', 'g_sale', 'g_grill', 'h_hoa', 'h_lawn', 'i_alarm', 'i_park', 'j_friday', 'j_tv', 'k_furn', 'k_chair', 'k_face']);
const NIGHT = ['d_open', 'd_again'];
export const NIGHTS = new Set(NIGHT);
const DUSK = ['q_thanks', 'q_family', 'r_bump', 'r_calories', 's_carve', 't_count', 't_c1', 't_c2', 't_c3', 't_c4', 't_c5', 'u_wait', 'v_toilet', 'z_told', 'zz_dish', 'zz_dont'];
export const INSIDE = new Set(Object.keys(SHOT_START).filter((k) => !OUTSIDE.has(k)));
export const DAY: Record<string, Tod> = {...Object.fromEntries([...OUTSIDE].map((k) => [k, 'hhday' as Tod])), ...Object.fromEntries(DUSK.map((k) => [k, 'hhdusk' as Tod])), ...Object.fromEntries(NIGHT.map((k) => [k, 'tunight' as Tod]))};
export const todOf = (n: string): Tod => DAY[n] ?? 'hhin';
export const TOD: [number, Tod][] = Object.keys(SHOT_START).sort((a, b) => SHOT_START[a] - SHOT_START[b]).map((k) => [SHOT_START[k] / 30, todOf(k)] as [number, Tod]);
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number],
  wide: true, free: true, far: 3400, near: 0.12, noPractical: true};
export const MOOD = (_f: number) => 0;
