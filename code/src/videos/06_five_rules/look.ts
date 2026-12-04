// 06 FIVE RULES light per cut. Golden afternoon = 'rbxautumn' (hook, rule 2, rule 4); dusk = 'rbxdusk' (rule 1, the pier); the hall behind
// the red door = 'rbxvoid' (black, lit only by the door light); the kitchen = 'rbxkitchen'; the night town = 'rbxdark' (moonlight).
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';
// light changes on the cut's FIRST FRAME (v1 used SHOT_REAL seconds: 34.35 s fell half a frame after the cut at frame 1030 -> one dusk frame)
const R = new Proxy({} as Record<string, number>, {get: (_, k: string) => SHOT_START[k] / 30});
export const TOD: [number, Tod][] = [[0, 'rbxautumn'], [R.r1_street, 'rbxdusk'], [R.r2_crack, 'rbxautumn'], [R.r3_pier, 'rbxdusk'], [R.r3_kids2, 'rbxvoid'],
  [R.r3_leo, 'rbxdusk'], [R.r3_girl2, 'rbxvoid'], [R.r4_truck, 'rbxautumn'], [R.m_house, 'rbxdark'], [R.m_table, 'rbxkitchen'], [R.r5_square, 'rbxdark']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number],
  wide: true, noPractical: true};
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;
