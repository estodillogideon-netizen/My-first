// 06 FIVE RULES — TEST timeline (wardrobe lineup) until the narration arrives; then GENERATED from the voice.
export const FPS = 30;
export const OLD_TOTAL = 180;
export const WORDS: [string, number, number][] = [];
export const CAPS: [number, number][] = [];
export const CAPTION = {font: '"Poppins", Arial, sans-serif', weight: 600, size: 62, stroke: 5, shadow: '0 3px 8px rgba(0,0,0,.55)', y: 0.70};
export const SHOT_START: Record<string, number> = {tw_lake: 0, tw_main: 30, tw_square: 60, tw_pier: 90, lineup: 120, lineup2: 150};
export const SHOT_REAL: Record<string, number> = {tw_lake: 0, tw_main: 1, tw_square: 2, tw_pier: 3, lineup: 4, lineup2: 5};
export const WORDS_REAL = WORDS;
export const END_REAL = 6.0;
export const VOICE_END = 6.0;
export const WARP: [number, number][] = [[0, 0], [6, 6]];
export const warp = (t: number) => t;
