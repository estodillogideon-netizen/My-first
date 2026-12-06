// 08 GIANT TOWN light per cut: 'rbxmoon' outside (full moon, warm practicals), 'rbxhome' inside a house at night, 'rbxdawn' the morning hole.
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';
const IN = ['h_clock', 'h_open', 'p_lock', 'k_window', 'p_hide', 'k_gasp', 'n_clock', 'n_knock', 'n_our', 'n_mom', 'n_dont', 'n_please', 'n_bulge', 'n_shake', 'n_think', 'n_knob', 'n_open'];
const DAWN = ['m_hole', 'm_top', 'm_leash'];
export const TOD: [number, Tod][] = Object.keys(SHOT_START).sort((a, b) => SHOT_START[a] - SHOT_START[b]).map((k) => [SHOT_START[k] / 30, IN.includes(k) ? 'rbxhome' : DAWN.includes(k) ? 'rbxdawn' : 'rbxmoon'] as [number, Tod]);
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number],
  wide: true, free: true, far: 1700, noPractical: true};
export const MOOD = (_f: number) => 0;
