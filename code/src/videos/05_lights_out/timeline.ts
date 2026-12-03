// 05 LIGHTS OUT — first 10 s (lines 1-3). PLACEHOLDER word timings (~3.6 words/s, no voice yet): replace with timeline.py from the real voice.
export const FPS = 30;
export const OLD_TOTAL = 360;
export const WORDS: [string, number, number][] = [["In", 0.0, 0.12], ["this", 0.12, 0.3], ["town,", 0.3, 0.62], ["the", 0.8, 0.92], ["lights", 0.92, 1.25], ["go", 1.25, 1.4], ["out", 1.4, 1.62], ["at", 1.62, 1.74], ["nine.", 1.74, 2.2], ["Every", 2.55, 2.85], ["light.", 2.85, 3.25], ["Every", 3.55, 3.85], ["night.", 3.85, 4.35], ["And", 4.85, 5.0], ["the", 5.0, 5.12], ["dark", 5.12, 5.45], ["has", 5.45, 5.65], ["hands.", 5.65, 6.15], ["If", 6.7, 6.8], ["they", 6.8, 6.95], ["catch", 6.95, 7.22], ["you", 7.22, 7.36], ["out", 7.36, 7.52], ["of", 7.52, 7.62], ["bed,", 7.62, 7.95], ["they", 8.15, 8.28], ["pull", 8.28, 8.55], ["you", 8.55, 8.68], ["under", 8.68, 8.95], ["it.", 8.95, 9.25], ["And", 9.75, 9.88], ["you", 9.88, 10.0], ["never", 10.0, 10.3], ["come", 10.3, 10.5], ["back.", 10.5, 10.95]];
/** 1 word at a time (reference REF1: small bold white, centre) */
export const CAPS: [number, number][] = [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8], [9, 9], [10, 10], [11, 11], [12, 12], [13, 13], [14, 14], [15, 15], [16, 16], [17, 17], [18, 18], [19, 19], [20, 20], [21, 21], [22, 22], [23, 23], [24, 24], [25, 25], [26, 26], [27, 27], [28, 28], [29, 29], [30, 30], [31, 31], [32, 32], [33, 33], [34, 34]];
export const CAPTION = {font: '"Poppins", Arial, sans-serif', weight: 600, size: 62, stroke: 5, shadow: '0 3px 8px rgba(0,0,0,.55)', y: 0.70};
export const SHOT_START: Record<string, number> = {"clock": 0, "street": 23, "houses": 74, "town": 104, "bed": 136, "girl": 196, "grab": 242, "beanie": 280, "poster": 304};
export const SHOT_REAL: Record<string, number> = {"clock": 0.0, "street": 0.78, "houses": 2.45, "town": 3.45, "bed": 4.55, "girl": 6.55, "grab": 8.05, "beanie": 9.35, "poster": 10.15};
export const WORDS_REAL = WORDS;
export const END_REAL = 12.0;
export const VOICE_END = 12.0;
export const WARP: [number, number][] = [[0, 0], [12.0, 12.0]];
export const warp = (t: number) => t;
