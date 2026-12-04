// 06 FIVE RULES — TEST timeline (wardrobe lineup) until the narration arrives; then GENERATED from the voice.
export const FPS = 30;
export const OLD_TOTAL = 60;
export const WORDS: [string, number, number][] = [];
export const CAPS: [number, number][] = [];
export const CAPTION = {font: '"Poppins", Arial, sans-serif', weight: 600, size: 62, stroke: 5, shadow: '0 3px 8px rgba(0,0,0,.55)', y: 0.70};
export const SHOT_START: Record<string, number> = {lineup: 0, lineup2: 30};
export const SHOT_REAL: Record<string, number> = {lineup: 0, lineup2: 1.0};
export const WORDS_REAL = WORDS;
export const END_REAL = 2.0;
export const VOICE_END = 2.0;
export const WARP: [number, number][] = [[0, 0], [2, 2]];
export const warp = (t: number) => t;
