// Light per scene of "The Running Town":
//   day       the sunny street: bright warm sun, a deep blue sky with puffy clouds, saturated summer colour
//   kitchen   breakfast: soft bright morning window light
//   bedroom   Leo's room at night: one warm lamp, blue night in the window
//   golden    the mansion in the late-afternoon sun: low gold key, long shadows, a honey sky
//   night     the town and the mansion under the moon: cold blue key, lamps and windows warm, stars
//   basement  the mayor's basement: warm gold from below and the lamps, deep brown shadows
//   dawn      the sand fireworks at sunrise: a pink-gold sky, a low sun, everything glowing
//   day2      the next sunny day (like day, a touch softer)
import type { MoodPreset } from "../engine/core/moods";
import type { Cam } from "../engine/core/View";
import { build } from "../library/mood";
import type { Opts } from "../library/mood";

type Sky = MoodPreset["sky"];
const skyed = (m: MoodPreset, fog: string, density: number, sky?: [string, string, string], o: Partial<Sky> = {}): MoodPreset => ({
  ...m,
  fog: { color: fog, density },
  sky: sky ? ({ ...m.sky, top: sky[0], mid: sky[1], bottom: sky[2], cloudColor: sky[2], cloudLit: sky[2], sunOn: 0, moonOn: 0, stars: 0, clouds: 0, ...o } as Sky) : m.sky,
});
const DAY_SKY: [string, string, string] = ["#2a76d8", "#78b4f0", "#e8f2fa"];
const GOLD_SKY: [string, string, string] = ["#4a70b8", "#f0b878", "#ffe0a8"];
const DAWN_SKY: [string, string, string] = ["#5a6ab8", "#f0a0a0", "#ffd8a0"];
const NIGHT_SKY: [string, string, string] = ["#02040c", "#0a1430", "#1a2a50"];
const DAY: Opts = { hemi: ["#e0ecff", "#7a8a50", 1.05], key: ["#fff2d8", 3.1, 42], fill: ["#a8c4ff", 0.55], rim: ["#fff4e0", 2.8], exposure: 0.36, sat: 1.12, hi: "#fff6e8", vignette: [0.22, "#101420"], bloom: [0.82, 0.38, 40], camFill: 0.24 };
const KITCHEN: Opts = { hemi: ["#fff4e0", "#8a6a4a", 1.05], key: ["#fff4d8", 3.0, 30], fill: ["#c0d0ff", 0.55], rim: ["#ffe8c0", 3.0], exposure: 0.4, sat: 1.08, hi: "#fff6e8", vignette: [0.24, "#1a120a"], bloom: [0.78, 0.45, 44], camFill: 0.26 };
const BEDROOM: Opts = { hemi: ["#5a6aa8", "#2a1a10", 0.6], key: ["#ffc888", 2.2, 30], fill: ["#6a7ad0", 0.45], rim: ["#8ab0ff", 2.8], exposure: 0.48, sat: 1.06, hi: "#ffe0b0", vignette: [0.42, "#06060e"], bloom: [0.6, 0.7, 48], camFill: 0.28 };
const GOLDEN: Opts = { hemi: ["#ffe8c8", "#7a6a40", 1.0], key: ["#ffc878", 3.4, 16], fill: ["#a0b0f0", 0.5], rim: ["#ffb060", 4.0], exposure: 0.38, sat: 1.14, hi: "#ffe8c0", vignette: [0.3, "#1a0c06"], bloom: [0.7, 0.55, 46], camFill: 0.24 };
const NIGHT: Opts = { hemi: ["#3a4a88", "#10121a", 0.75], key: ["#b8c8ff", 2.0, 40], fill: ["#4a5aa8", 0.5], rim: ["#a8c0ff", 3.4], exposure: 0.52, sat: 1.04, hi: "#d8e4ff", vignette: [0.44, "#02030a"], bloom: [0.5, 0.85, 54], camFill: 0.3 };
const BASEMENT: Opts = { hemi: ["#ffc878", "#3a2010", 0.8], key: ["#ffc060", 2.6, 25], fill: ["#8a6a40", 0.5], rim: ["#ffd080", 3.4], exposure: 0.46, sat: 1.1, hi: "#ffe0a0", vignette: [0.46, "#0a0402"], bloom: [0.55, 0.85, 50], camFill: 0.28 };
const DAWN: Opts = { hemi: ["#ffe0d0", "#6a5a40", 1.0], key: ["#ffc890", 3.4, 14], fill: ["#a8b0f0", 0.55], rim: ["#ffb880", 4.0], exposure: 0.38, sat: 1.14, hi: "#ffe8c8", vignette: [0.28, "#1a0c06"], bloom: [0.6, 0.7, 50], camFill: 0.24 };
const cache = new Map<string, MoodPreset>();
export const moodOfShot = (id: string, scene: string, cam: Cam): MoodPreset => {
  const k = `${id}|${scene}`;
  const hit = cache.get(k);
  if (hit) return hit;
  let m: MoodPreset;
  switch (scene) {
    case "kitchen":
      m = skyed(build(KITCHEN, cam), "#e8d8c0", 0.0);
      break;
    case "bedroom":
      m = skyed(build(BEDROOM, cam), "#0a0a14", 0.0);
      break;
    case "golden":
      m = skyed(build(GOLDEN, cam), "#f0d0a0", 0.003, GOLD_SKY, { clouds: 0.4, cloudColor: "#ffd8a8", cloudLit: "#fff0d8", sunOn: 0.9 });
      break;
    case "night":
      m = skyed(build(NIGHT, cam), "#0c1226", 0.005, NIGHT_SKY, { stars: 1.0, clouds: 0, moonOn: 1.0 });
      break;
    case "basement":
      m = skyed(build(BASEMENT, cam), "#1a0e06", 0.0);
      break;
    case "dawn":
      m = skyed(build(DAWN, cam), "#f0c8b0", 0.003, DAWN_SKY, { clouds: 0, sunOn: 0.9 });
      break;
    case "day2":
      m = skyed(build({ ...DAY, exposure: 0.37, key: ["#fff4e0", 3.0, 46] }, cam), "#dce8f4", 0.002, DAY_SKY, { clouds: 0.5, cloudColor: "#ffffff", cloudLit: "#ffffff", sunOn: 0.6 });
      break;
    default:
      m = skyed(build(DAY, cam), "#dce8f4", 0.002, DAY_SKY, { clouds: 0.55, cloudColor: "#ffffff", cloudLit: "#ffffff", sunOn: 0.6 });
  }
  cache.set(k, m);
  return m;
};
