// 12 FLY (2026-12-10): a 10 s camera test on the 3 AM bus hook. Same voice + timing as 11_bus, plus one-word captions (reference shorts).
export * from '../11_bus/timeline';
import {WORDS as W0} from '../11_bus/timeline';
/** the aligner dropped the spoken "three" before AM: show it in the captions */
export const WORDS: [string, number, number][] = W0.map((w) => (/^AM/.test(w[0]) ? ['3 ' + w[0], w[1], w[2]] : w) as [string, number, number]);
export const DEMO_END = 11.45;
/** one word at a time, hard swap, for every word of the hook */
export const CAPS: [number, number][] = WORDS.map((w, i) => [i, i] as [number, number]).filter(([i]) => WORDS[i][1] < DEMO_END);
export const CAPTION = {font: '"Poppins", Arial, sans-serif', weight: 600, size: 76, stroke: 7, shadow: '0 4px 10px rgba(0,0,0,.6)', y: 0.64};
