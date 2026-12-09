// 10 SLEEPWALK TOWN light per cut: 'rbxnight' (the street, the hill, moonlight + lamps), 'rbxkitchen' (inside the house at night, factory),
// 'rbxday' (the morning street), 'rbxdayin' (school), 'rbxhouse' (the last morning on the stairs).
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';
const TODS: Record<string, Tod> = {h_morning: 'rbxday', k_school: 'rbxdayin', z_slippers: 'rbxhouse', h_clock: 'rbxkitchen',
  k_me: 'rbxkitchen', k_never: 'rbxkitchen', k_window: 'rbxkitchen', k_mom: 'rbxkitchen', k_eyes: 'rbxkitchen', k_hear: 'rbxkitchen', n_steps: 'rbxkitchen', n_slippers: 'rbxkitchen',
  z_asleep: 'rbxkitchen'};
const FACTORY = ['f_inside', 'f_houses', 'f_street', 'f_school', 'f_kitchen', 'f_line', 'f_machine', 'f_making', 'f_copies', 'f_last', 'f_home', 'f_stay',
  'c_wake', 'c_stop', 'c_turn', 'c_copy', 't_dreams', 't_zero', 't_boom', 't_wake'];
export const todOf = (n: string): Tod => TODS[n] ?? (FACTORY.includes(n) ? 'rbxmill' : 'rbxsleep');
export const TOD: [number, Tod][] = Object.keys(SHOT_START).sort((a, b) => SHOT_START[a] - SHOT_START[b]).map((k) => [SHOT_START[k] / 30, todOf(k)] as [number, Tod]);
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number],
  wide: true, free: true, far: 1500, noPractical: true};
export const MOOD = (_f: number) => 0;
