// 21 SEARCH HISTORY block E (28.4 - 42.3 s): the plan - bury it. Leo sits up (lamp on, knuckles), stays up all night (the clock races 2:00 ->
// 5:59, energy-drink cans pile up, his hair goes wild), five nice searches (screen / face / screen / tears at Toy Story 3 / screen),
// "nobody knows, not even Google" (no results), three hundred searches - the phone drops on his face.
import React from 'react';
import {robloxPoint, type RobloxP} from '../../engine/chars/roblox';
import {LeoRoom, std, Bx, Cy, Sp} from '../../engine/kits/searchhistory/rooms';
import {Phone} from '../../engine/kits/searchhistory/props';
import {LEO_PJ} from './cast';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';
import {Who, inBed, type RExpr} from './common';
type V3 = [number, number, number];
const PI = Math.PI, sm = Q.sm;

export const SEARCHES: Record<string, string> = {e_s1: 'how to save puppies', e_s2: 'how to be humble', e_s3: 'books for smart people', e_s4: 'is it normal to cry at Toy Story 3', e_s5: 'how to fold a fitted sheet'};
const ROWS: Record<string, string[]> = {e_s1: ['puppy rescue near me', 'are puppies allowed in heaven'], e_s3: ['War and Peace (1,296 pages)', 'books that make you look smart'],
  e_s5: ['fitted sheet folding: impossible?', 'fitted sheet support group']};
/** the clock through the night: 2:00 at e_allnight start, 5:59 at e_300's end */
export const nightClock = (t: number) => { const u = Math.min(1, Math.max(0, (t - R.e_allnight) / (R.f_mirror - R.e_allnight))), m = Math.round(120 + u * 239);
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
/** cans on the nightstand: one more every ~2 s from e_allnight */
const cans = (t: number) => Math.max(0, Math.min(9, Math.floor((t - R.e_allnight) / 1.3)));
/** hair gets wilder through the night (a tilt + nod wobble) */
const wild = (t: number) => Math.min(1, Math.max(0, (t - R.e_allnight) / 10));

export const leoBed = (t: number, extra: Partial<RobloxP> = {}): RobloxP => ({...inBed(LEO_PJ, Q.LEO_BED, t, 0.62), blink: true, ...extra});
/** the phone in his hands: world position for a body c */
export const phoneOf = (c: RobloxP, drop = 0): V3 => Q.add3(robloxPoint(c, 'head'), [0, -0.1 - 0.12 * drop, 0.38 - 0.1 * drop]);
const holding = (ph: V3): RobloxP['hands'] => ({l: [ph[0] + 0.075, ph[1] - 0.15, ph[2]], r: [ph[0] - 0.075, ph[1] - 0.15, ph[2]], k: 1, space: 'world'});
const Cans: React.FC<{n: number}> = ({n}) => <>{Array.from({length: n}, (_, i) => { const st = Q.LEOR_STAND, a = i * 2.39, r = 0.05 + 0.03 * (i % 3);
  return <group key={i} position={[st[0] + 0.05 + Math.cos(a) * r, 0.55 + (i > 5 ? 0.12 : 0), st[2] + 0.06 + Math.sin(a) * r]}><Cy r={0.028} h={0.12} p={[0, 0.06, 0]} m={std(['#2ad84a', '#e8202a', '#2a6ae8'][i % 3], 0.3, 0.6)} />
    <Cy r={0.026} h={0.005} p={[0, 0.122, 0]} m={std('#c8ccd0', 0.3, 0.9)} /></group>; })}</>;
const Pillow: React.FC = () => <Bx s={[0.86, 0.5, 0.2]} p={[Q.LEO_BED[0], 0.82, Q.LEO_BED[2] - 0.78]} rx={-0.45} m={std('#e8e4dc', 0.95)} />;

export const NightE: React.FC<{t: number; shot: string}> = ({t, shot}) => {
  const lamp = shot === 'e_plan' ? sm((t - R.e_plan - 0.15) / 0.12) : 1, clock = t < R.e_allnight ? '2:01' : nightClock(t), w = wild(t);
  let c: RobloxP, ph: V3 | null = null, q = '', typed = 0, rows: string[] = [], tear = 0;
  switch (shot) {
    case 'e_plan': { const lt = t - R.e_plan, up = sm(lt / 0.4), crack = Math.max(0, Math.sin((lt - 0.55) * 16)) * sm((lt - 0.5) / 0.1) * (1 - sm((lt - 1.1) / 0.1));
      c = leoBed(t, {...inBed(LEO_PJ, Q.LEO_BED, t, 0.62 + 0.3 * up), expr: lt > 0.4 ? 'angry' : 'worried', nod: -0.1 * up, blink: true,
        hands: {l: [0.05 + 0.02 * crack, 1.05, 0.32], r: [-0.05 - 0.02 * crack, 1.05, 0.32], k: up, space: 'local'}}); break; }
    case 'e_bury': { const lt = t - R.e_bury; c = leoBed(t, {...inBed(LEO_PJ, Q.LEO_BED, t, 0.92), expr: 'grin', nod: 0.05, tilt: 0.12 * sm(lt / 0.3)});
      ph = Q.add3(robloxPoint(c, 'head'), [0, -0.05, 0.4]); c = {...c, hands: holding(ph)}; q = ''; break; }
    case 'e_allnight': { c = leoBed(t, {expr: 'angry', nod: 0.08 + 0.04 * Math.sin(t * 7), tilt: 0.1 * w * Math.sin(t * 2)}); ph = phoneOf(c); c = {...c, hands: holding(ph)};
      const la = Math.max(0, t - R.e_allnight);   // (a 120 fps frame can land a hair before the word: never negative)
      q = ['how to save puppies', 'how to be humble', 'books for smart people', 'how to help old ladies', 'how to recycle'][Math.floor(la * 2.4) % 5]; typed = (la * 2.4 % 1) * 30; break; }
    case 'e_s2': { const lt = t - R.e_s2; c = leoBed(t, {expr: 'sleep', nod: -0.15, tilt: 0.1 * w, hands: {l: [0.04, 1.0, 0.25], r: [-0.25, 0.95, 0.3], k: sm(lt / 0.25), space: 'local'}}); break; }
    case 'e_s4': { const lt = t - R.e_s4; tear = sm((lt - 0.6) / 0.3); c = leoBed(t, {expr: tear > 0.3 ? 'sad' : 'worried', nod: 0.1, tilt: 0.1 * w + 0.08 * Math.sin(t * 9) * tear}); ph = phoneOf(c); c = {...c, hands: holding(ph)};
      q = SEARCHES.e_s4; break; }
    case 'e_300': { const lt = t - R.e_300, drop = sm((lt - 0.55) / 0.22); c = leoBed(t, {...inBed(LEO_PJ, Q.LEO_BED, t, 0.62 - 0.45 * drop), expr: drop > 0.5 ? 'sleep' : 'worried', nod: 0.1 * (1 - drop)});
      ph = Q.add3(robloxPoint(c, 'head'), [0, 0.2 * drop - 0.1 * (1 - drop), 0.38 * (1 - drop) + 0.05 * drop]); c = {...c, hands: drop > 0.6 ? undefined : holding(ph)};
      q = 'how to fold a fitted sheet'; const k0 = Math.floor(Math.max(0, lt) * 40) % 20; rows = HISTORY.slice(k0, k0 + 6); break; }
    default: { // e_s1 e_s3 e_s5 e_google: the phone screen (POV)
      c = leoBed(t, {expr: 'neutral', nod: 0.08}); ph = phoneOf(c); c = {...c, hands: holding(ph)};
      const t0 = R[shot] ?? t, word = (shot === 'e_google' ? SEARCHES.e_s5 : SEARCHES[shot]) ?? ''; q = word; typed = Math.max(0, (t - t0 - 0.05) * 26);
      rows = shot === 'e_google' ? ['No results found.', 'Nobody knows.', 'Not even us. - Google'] : typed > word.length + 4 ? ROWS[shot] ?? [] : []; }
  }
  const head = robloxPoint(c, 'head');
  return <><LeoRoom lamp={lamp} clock={clock} /><Pillow /><Cans n={cans(t)} />
    <Who c={c} brow={null} />
    {ph && <Phone p={ph} rot={shot === 'e_300' && t - R.e_300 > 0.55 ? [PI / 2 * sm((t - R.e_300 - 0.55) / 0.22) + 0.5, PI, 0] : [0.5, PI, 0]}
      screen={{q, typed: typed || q.length, rows, kb: rows.length === 0, cur: rows.length === 0, dark: true}} glow={1.4} />}
    {tear > 0 && [0.11, -0.11].map((x) => <Sp key={x} r={0.018} s={[1, 1.4, 1]} p={[head[0] + x, head[1] - 0.02 - 0.12 * ((t * 1.3) % 1), head[2] + 0.2]} m={std('#8ac8ff', 0.1)} />)}</>; };
/** 300 searches scrolling past */
export const HISTORY = ['how to save puppies', 'how to be humble', 'books for smart people', 'is it normal to cry at Toy Story 3', 'how to fold a fitted sheet', 'how to help old ladies',
  'how to recycle', 'kind things to say', 'how to adopt a turtle', 'best vegetables', 'how to be a good son', 'am I nice', 'polite words list', 'how to plant a tree', 'is reading cool',
  'how to tie a tie', 'how to say thank you in french', 'how to pet a goose', 'how to clean my room', 'facts about owls', 'how to save puppies', 'how to be humble', 'books for smart people',
  'how to recycle', 'kind things to say', 'how to adopt a turtle'];
export type {RExpr};
