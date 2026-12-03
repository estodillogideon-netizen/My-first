// Light per scene of "The Game Town":
//   day     Main Street in the sun: bright, saturated, a blue sky with clouds
//   school  the school outside in the morning: fresh, a touch cooler
//   home    the kitchen: bright warm morning
//   class   the classroom: soft daylight from the windows, a warm key
//   hall    the hallway: even overhead light, a glossy floor, a cool rim from the end windows
//   dusk    Main Street after school: low gold sun, long shadows
//   arcade  the old arcade: dark purple, the machine's glow, light leaks
//   glow    the school bursting with light: everything warm and bright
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
const DUSK_SKY: [string, string, string] = ["#4a5ab0", "#f09a70", "#ffd8a0"];
const DAY: Opts = { hemi: ["#e0ecff", "#7a8a50", 1.05], key: ["#fff2d8", 3.1, 42], fill: ["#a8c4ff", 0.55], rim: ["#fff4e0", 2.8], exposure: 0.36, sat: 1.12, hi: "#fff6e8", vignette: [0.22, "#101420"], bloom: [0.82, 0.38, 40], camFill: 0.24 };
const HOME: Opts = { hemi: ["#fff4e0", "#8a6a4a", 1.05], key: ["#fff4d8", 3.0, 30], fill: ["#c0d0ff", 0.55], rim: ["#ffe8c0", 3.0], exposure: 0.4, sat: 1.08, hi: "#fff6e8", vignette: [0.24, "#1a120a"], bloom: [0.78, 0.45, 44], camFill: 0.26 };
const CLASS: Opts = { hemi: ["#f4f0e8", "#8a7050", 1.0], key: ["#fff4e0", 2.8, 32], fill: ["#c8d8ff", 0.6], rim: ["#e0f0ff", 3.0], exposure: 0.4, sat: 1.06, hi: "#fff6e8", vignette: [0.26, "#141018"], bloom: [0.78, 0.45, 44], camFill: 0.28 };
const HALL: Opts = { hemi: ["#f0f0ec", "#7a7060", 1.0], key: ["#fff8ec", 2.6, 60], fill: ["#c8d8ff", 0.6], rim: ["#dceeff", 3.2], exposure: 0.4, sat: 1.06, hi: "#fff6e8", vignette: [0.28, "#101018"], bloom: [0.78, 0.45, 44], camFill: 0.3 };
const DUSK: Opts = { hemi: ["#ffe0c8", "#6a5a40", 1.0], key: ["#ffb870", 3.4, 12], fill: ["#a0a8f0", 0.5], rim: ["#ffa860", 4.0], exposure: 0.38, sat: 1.14, hi: "#ffe8c8", vignette: [0.3, "#1a0c06"], bloom: [0.66, 0.6, 48], camFill: 0.24 };
const ARCADE: Opts = { hemi: ["#6a5a9a", "#1a1020", 0.6], key: ["#ffd8a0", 1.6, 25], fill: ["#5a6ad0", 0.5], rim: ["#ff7ae0", 3.4], exposure: 0.5, sat: 1.15, hi: "#ffe0f0", vignette: [0.46, "#06030a"], bloom: [0.5, 0.85, 52], camFill: 0.3 };
const GLOW: Opts = { hemi: ["#fff4d8", "#8a7a50", 1.3], key: ["#fff0c0", 3.6, 40], fill: ["#ffe8c0", 0.8], rim: ["#ffffff", 4.2], exposure: 0.44, sat: 1.15, hi: "#fff8e0", vignette: [0.2, "#201408"], bloom: [0.55, 0.95, 60], camFill: 0.3 };
const cache = new Map<string, MoodPreset>();
export const moodOfShot = (id: string, scene: string, cam: Cam): MoodPreset => {
  const k = `${id}|${scene}`;
  const hit = cache.get(k);
  if (hit) return hit;
  let m: MoodPreset;
  switch (scene) {
    case "home":
      m = skyed(build(HOME, cam), "#e8d8c0", 0.0);
      break;
    case "class":
      m = skyed(build(CLASS, cam), "#e8e0d0", 0.0);
      break;
    case "hall":
      m = skyed(build(HALL, cam), "#e8e8e0", 0.0);
      break;
    case "arcade":
      m = skyed(build(ARCADE, cam), "#0a0610", 0.0);
      break;
    case "dusk":
      m = skyed(build(DUSK, cam), "#f0c8a0", 0.003, DUSK_SKY, { clouds: 0.35, cloudColor: "#ffc8a0", cloudLit: "#fff0d8", sunOn: 0.9 });
      break;
    case "glow":
      m = skyed(build(GLOW, cam), "#fff0d0", 0.002, DAY_SKY, { clouds: 0.4, cloudColor: "#ffffff", cloudLit: "#ffffff", sunOn: 0.9 });
      break;
    case "school":
      m = skyed(build({ ...DAY, exposure: 0.37, key: ["#fff4e0", 3.0, 36] }, cam), "#dce8f4", 0.002, DAY_SKY, { clouds: 0.5, cloudColor: "#ffffff", cloudLit: "#ffffff", sunOn: 0.6 });
      break;
    default:
      m = skyed(build(DAY, cam), "#dce8f4", 0.002, DAY_SKY, { clouds: 0.55, cloudColor: "#ffffff", cloudLit: "#ffffff", sunOn: 0.6 });
  }
  cache.set(k, m);
  return m;
};
