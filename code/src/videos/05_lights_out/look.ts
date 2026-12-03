// 05 LIGHTS OUT v2 light per cut. Night = 'rbxdark' (moon only); dusk, day, dawn for the before-nine / school / sunrise shots;
// kitchen / kids room before nine = 'rbxkitchen'; under the bed = 'rbxvoid' (black, only the duck lights it).
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
export const TOD: [number, Tod][] = [[0, 'rbxdark'], [R.dusk, 'rbxdusk'], [R.pop1, 'rbxdark'], [R.rule, 'rbxdusk'], [R.sam, 'rbxdark'], [R.school, 'rbxday'],
  [R.grandpa, 'rbxdusk'], [R.mia, 'rbxkitchen'], [R.dong1, 'rbxdark'], [R.dong2, 'rbxkitchen'], [R.dong3, 'rbxdark'], [R.void, 'rbxvoid'], [R.window, 'rbxdark'],
  [R.nevertook, 'rbxvoid'], [R.sunrise, 'rbxdawn'], [R.ducks, 'rbxdark']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number],
  wide: true, noPractical: true};
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;
