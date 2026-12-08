// 09 RED TOWN light per cut: 'rbxeve' (the last of the sunset), 'rbxwood' (deep in the forest), 'rbxfog' (the town at night), 'rbxlamp' (inside, night).
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';
const TODS: Record<string, Tod> = {h_town: 'rbxeve', h_sign: 'rbxeve', h_him: 'rbxwood', h_apples: 'rbxeve', h_shoes: 'rbxeve', h_stop: 'rbxeve', h_woods: 'rbxeve',
  k_promise: 'rbxlamp', k_woods: 'rbxlamp', k_hurt: 'rbxlamp', k_bandage: 'rbxlamp', k_lock: 'rbxlamp', d_sunset: 'rbxeve', d_biscuit: 'rbxeve', d_after: 'rbxeve',
  d_deeper: 'rbxwood', d_sirens: 'rbxwood', d_nine: 'rbxwood', d_trip: 'rbxwood', d_rip: 'rbxwood', d_bleed: 'rbxwood', d_crack: 'rbxwood', d_coat: 'rbxwood', d_mask: 'rbxwood',
  d_sniff: 'rbxwood', d_twice: 'rbxwood', d_trees: 'rbxwood', d_prints: 'rbxwood', d_turn: 'rbxwood', m_morning: 'rbxeve', m_fourteen: 'rbxeve'};
const IN = ['o_fix', 'o_peel', 'o_touch', 'o_smell', 'o_saw', 'o_hand', 'o_yellow', 'o_everyone', 'o_but', 'o_fourteen', 'o_found', 'o_last', 'o_hook', 'o_coat', 'o_table', 'o_mask', 'o_smile'];
export const todOf = (n: string): Tod => TODS[n] ?? (IN.includes(n) ? 'rbxlamp' : 'rbxfog');
export const TOD: [number, Tod][] = Object.keys(SHOT_START).sort((a, b) => SHOT_START[a] - SHOT_START[b]).map((k) => [SHOT_START[k] / 30, todOf(k)] as [number, Tod]);
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number],
  wide: true, free: true, far: 1500, noPractical: true};
export const MOOD = (_f: number) => 0;
