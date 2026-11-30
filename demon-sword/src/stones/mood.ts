// Light per scene of "The Lie Stones":
//   town     the town by day: warm sun, blue sky, soft clouds
//   school   the school yard: the same, a touch brighter
//   home     the kitchen in the morning: bright warm window light
//   porch    the front steps at dawn: a low pale-gold sun, cool shadows
//   bedroom  the boy's room at night: one warm lamp, blue night in the window
//   night    the town and the valley under a full moon: cold blue key, deep sky with stars
//   storm    the hill in the rain at night: dark slate, a cold rim, lightning (the composition flashes)
//   dawn     the valley after the flood: low golden sun, wet stones shining, a clean sky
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
const DAY_SKY: [string, string, string] = ["#4a86d0", "#8ab8e8", "#f0eee4"];
const DAWN_SKY: [string, string, string] = ["#5a7ac0", "#f0b890", "#ffe0b0"];
const NIGHT_SKY: [string, string, string] = ["#02040c", "#0a1430", "#1a2a50"];
const STORM_SKY: [string, string, string] = ["#0a0c12", "#1a1e28", "#2a303c"];
const DAY: Opts = { hemi: ["#e0ecff", "#8a7a60", 1.0], key: ["#fff0d0", 3.0, 30], fill: ["#a8c0ff", 0.5], rim: ["#fff0d8", 3.0], exposure: 0.36, sat: 1.06, hi: "#fff4e0", vignette: [0.26, "#101420"], bloom: [0.8, 0.4, 42], camFill: 0.22 };
const HOME: Opts = { hemi: ["#fff0d8", "#8a6a4a", 1.0], key: ["#fff0c8", 3.0, 28], fill: ["#b8c8ff", 0.5], rim: ["#ffe0b0", 3.2], exposure: 0.4, sat: 1.06, hi: "#fff4e0", vignette: [0.26, "#1a120a"], bloom: [0.75, 0.5, 44], camFill: 0.24 };
const PORCH: Opts = { hemi: ["#c8d4f0", "#6a5a4a", 0.9], key: ["#ffd8a0", 2.8, 12], fill: ["#8aa0e0", 0.55], rim: ["#ffc880", 3.6], exposure: 0.4, sat: 1.04, hi: "#ffe8c0", vignette: [0.32, "#0e0c10"], bloom: [0.72, 0.5, 46], camFill: 0.22 };
const BEDROOM: Opts = { hemi: ["#5a6aa8", "#2a1a10", 0.55], key: ["#ffc888", 2.2, 30], fill: ["#6a7ad0", 0.4], rim: ["#8ab0ff", 2.8], exposure: 0.48, sat: 1.06, hi: "#ffe0b0", vignette: [0.42, "#06060e"], bloom: [0.6, 0.7, 48], camFill: 0.26 };
const NIGHT: Opts = { hemi: ["#3a4a88", "#10121a", 0.7], key: ["#b8c8ff", 2.0, 40], fill: ["#4a5aa8", 0.45], rim: ["#a8c0ff", 3.4], exposure: 0.52, sat: 1.0, hi: "#d8e4ff", vignette: [0.48, "#02030a"], bloom: [0.5, 0.85, 54], camFill: 0.26 };
const STORM: Opts = { hemi: ["#3a4458", "#0e1014", 0.75], key: ["#a8b8d8", 1.6, 50], fill: ["#4a5878", 0.45], rim: ["#c8d8ff", 3.0], exposure: 0.5, sat: 0.82, hi: "#e0e8f8", vignette: [0.52, "#020306"], bloom: [0.55, 0.75, 52], camFill: 0.26 };
const DAWN: Opts = { hemi: ["#ffe0c0", "#6a5a40", 1.0], key: ["#ffc888", 3.4, 14], fill: ["#a0b0f0", 0.55], rim: ["#ffb870", 4.0], exposure: 0.38, sat: 1.12, hi: "#ffe8c0", vignette: [0.3, "#1a0c06"], bloom: [0.66, 0.6, 48], camFill: 0.22 };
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
    case "bedroom":
      m = skyed(build(BEDROOM, cam), "#0a0a14", 0.0);
      break;
    case "porch":
      m = skyed(build(PORCH, cam), "#d8c8b8", 0.004, DAWN_SKY, { clouds: 0.4, cloudColor: "#ffd8b0", cloudLit: "#ffe8c8", sunOn: 0.6 });
      break;
    case "night":
      m = skyed(build(NIGHT, cam), "#0c1226", 0.006, NIGHT_SKY, { stars: 1.0, clouds: 0, moonOn: 1.0 });
      break;
    case "storm":
      m = skyed(build(STORM, cam), "#1a1e26", 0.02, STORM_SKY, { clouds: 0.9, cloudColor: "#20242c", cloudLit: "#3a4250" });
      break;
    case "dawn":
      m = skyed(build(DAWN, cam), "#f0d0b0", 0.004, DAWN_SKY, { clouds: 0.35, cloudColor: "#ffd8b0", cloudLit: "#fff0d8", sunOn: 0.8 });
      break;
    case "school":
      m = skyed(build({ ...DAY, exposure: 0.35, key: ["#fff4e0", 3.0, 38] }, cam), "#dce6f0", 0.0022, DAY_SKY, { clouds: 0.45, cloudColor: "#ffffff", cloudLit: "#ffffff", sunOn: 0.5 });
      break;
    default:
      m = skyed(build(DAY, cam), "#dce6f0", 0.0022, DAY_SKY, { clouds: 0.45, cloudColor: "#ffffff", cloudLit: "#ffffff", sunOn: 0.5 });
  }
  cache.set(k, m);
  return m;
};
