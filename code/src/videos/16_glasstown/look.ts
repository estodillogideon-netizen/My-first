// 16 THE GLASS TOWN light per cut (Clearwater): gtday (summer noon) / gtroom (the glass-floor kitchen).
// MOOD = the darkness when Old Gray is under the town (0 = sun, 1 = the town is dark).
import type {Tod} from '../../engine/look/look';
import {SHOT_START, SHOT_REAL as R} from './timeline';
const ROOM = new Set(['b_cereal', 'e_pip', 'e_wave', 'e_friend', 'e_scary']);
export const todOf = (n: string): Tod => ROOM.has(n) ? 'gtroom' : 'gtday';
export const TOD: [number, Tod][] = Object.keys(SHOT_START).sort((a, b) => SHOT_START[a] - SHOT_START[b]).map((k) => [SHOT_START[k] / 30, todOf(k)] as [number, Tod]);
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number],
  wide: true, free: true, far: 3200, noPractical: true};
const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
/** the darkness 0..1 at real time t (seconds) */
export const darkAt = (t: number) => {
  if (t >= R.a_stop && t < R.b_see) return 0.72;                                       // yesterday: it stopped (dark)
  if (t >= R.d_dark && t < R.e_pip) return 0.82 * sm((t - R.d_dark - 0.15) / 0.9);    // every day at noon: dark for eight seconds
  if (t >= R.e_pip && t < R.f_noon) return 0.88;                                       // night (Pip waves at it)
  if (t >= R.f_noon) return 0.85 * sm((t - R.f_noon - 0.5) / 1.6);                     // yesterday at noon: dark ... and stayed dark
  return 0;
};
export const MOOD = (f: number) => darkAt(f / 30);
