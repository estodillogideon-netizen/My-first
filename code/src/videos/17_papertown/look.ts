// 17 PAPER TOWN light per cut. a_ = sunset, the storm on the hills (the hook); b_ d_ = town life (afternoon); c_ = night (the Folder's rounds);
// e_ on = tonight: the storm, rain from f_drops; the workshop = ptroom; i_morning on = morning.
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';
const ROOM = new Set(['e_empty', 'e_bird', 'e_note', 'e_says', 'e_unfold', 'e_finds', 'e_flat', 'e_safe']);
export const todOf = (n: string): Tod => ROOM.has(n) ? 'ptroom' : n[0] === 'a' || n[0] === 'b' ? 'ptdusk' : n[0] === 'd' ? 'ptday' : n[0] === 'c' ? 'ptnight'
  : n === 'i_morning' || n === 'i_fold' || n === 'i_laugh' ? 'ptmorn' : 'ptstorm';
/** the sky look for a tod (kits/papertown/atmos SKIES) */
export const skyOf = (t: Tod) => ({ptday: 'day', ptdusk: 'dusk', ptnight: 'night', ptstorm: 'storm', ptroom: 'storm', ptmorn: 'morn'} as Record<string, string>)[t] ?? 'day';
export const TOD: [number, Tod][] = Object.keys(SHOT_START).sort((a, b) => SHOT_START[a] - SHOT_START[b]).map((k) => [SHOT_START[k] / 30, todOf(k)] as [number, Tod]);
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number],
  wide: true, free: true, far: 3400, noPractical: true};
export const MOOD = (_f: number) => 0;
