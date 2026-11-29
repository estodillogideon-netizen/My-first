// Light per scene of "I Can See Everyone's Last Words":
//   day      the town in a warm late-afternoon sun, blue sky, soft clouds, pink blossom
//   school   the school yard: the same, a touch brighter
//   market   the plaza market: the same as day
//   home     the kitchen in the morning: bright, warm sun through the window
//   bedroom  Kai's room at night: one warm bedside lamp, the blue night in the window
//   mirror   what the bedroom mirror shows: the same room, a touch cooler and darker
//   dusk     Mom's flower shop at sunset: low golden sun, long shadows, an orange sky
//   night    the street at night: a deep blue sky with stars, warm pools of lamp light, a cold moon rim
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
const DUSK_SKY: [string, string, string] = ["#3a4a90", "#d87a5a", "#ffc070"];
const NIGHT_SKY: [string, string, string] = ["#03050f", "#0c1638", "#1e2a5a"];
const DAY: Opts = { hemi: ["#e0ecff", "#8a7a60", 1.0], key: ["#fff0d0", 3.0, 30], fill: ["#a8c0ff", 0.5], rim: ["#fff0d8", 3.0], exposure: 0.36, sat: 1.08, hi: "#fff4e0", vignette: [0.26, "#101420"], bloom: [0.8, 0.4, 42], camFill: 0.22 };
const HOME: Opts = { hemi: ["#fff0d8", "#8a6a4a", 1.0], key: ["#fff0c8", 3.0, 28], fill: ["#b8c8ff", 0.5], rim: ["#ffe0b0", 3.2], exposure: 0.4, sat: 1.06, hi: "#fff4e0", vignette: [0.26, "#1a120a"], bloom: [0.75, 0.5, 44], camFill: 0.24 };
const BEDROOM: Opts = { hemi: ["#5a6aa8", "#2a1a10", 0.55], key: ["#ffc888", 2.2, 30], fill: ["#6a7ad0", 0.4], rim: ["#8ab0ff", 2.8], exposure: 0.48, sat: 1.06, hi: "#ffe0b0", vignette: [0.42, "#06060e"], bloom: [0.6, 0.7, 48], camFill: 0.26 };
const DUSK: Opts = { hemi: ["#ffc8a0", "#5a3a30", 0.9], key: ["#ffb060", 3.4, 10], fill: ["#8a8ae0", 0.55], rim: ["#ffa050", 4.2], exposure: 0.4, sat: 1.12, hi: "#ffd8a0", vignette: [0.34, "#1a0a06"], bloom: [0.66, 0.6, 48], camFill: 0.22 };
const NIGHT: Opts = { hemi: ["#3a4a90", "#141018", 0.7], key: ["#ffc080", 2.2, 40], fill: ["#5a6ad8", 0.45], rim: ["#8ab0ff", 3.6], exposure: 0.54, sat: 1.08, hi: "#ffd8a0", vignette: [0.48, "#03040a"], bloom: [0.5, 0.9, 54], camFill: 0.24 };
const cache = new Map<string, MoodPreset>();
export const moodOfShot = (id: string, scene: string, cam: Cam): MoodPreset => {
  const k = `${id}|${scene}`;
  const hit = cache.get(k);
  if (hit) return hit;
  let m: MoodPreset;
  const day = (o: Opts, sky = DAY_SKY, fog = "#dce6f0", dens = 0.0022) => skyed(build(o, cam), fog, dens, sky, { clouds: 0.45, cloudColor: "#ffffff", cloudLit: "#ffffff", sunOn: 0.5 });
  switch (scene) {
    case "home":
      m = skyed(build(HOME, cam), "#e8d8c0", 0.0);
      break;
    case "bedroom":
      m = skyed(build(BEDROOM, cam), "#0a0a14", 0.0);
      break;
    case "mirror":
      m = skyed(build({ ...BEDROOM, exposure: 0.46, sat: 0.95 }, cam), "#0a0a14", 0.0);
      break;
    case "dusk":
      m = skyed(build(DUSK, cam), "#f0b890", 0.003, DUSK_SKY, { clouds: 0.5, cloudColor: "#ffb080", cloudLit: "#ffd8a0", sunOn: 0.7 });
      break;
    case "night":
      m = skyed(build(NIGHT, cam), "#10162e", 0.004, NIGHT_SKY, { stars: 1.0, clouds: 0, moonOn: 0.6 });
      break;
    case "school":
      m = day({ ...DAY, exposure: 0.35, key: ["#fff4e0", 3.0, 38] });
      break;
    default:
      m = day(DAY);
  }
  cache.set(k, m);
  return m;
};
