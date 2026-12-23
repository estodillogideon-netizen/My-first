// LOOK: premium light / colour / atmosphere preset (see review_premium/PREMIUM_REPORT.md for v5 and review_look/LOOK_GUIDE.md for v4).
// Everything that sets the "look" of the short lives here so it can be ported to other videos as one file:
// lighting rig, toon ramp, fog/haze, sky, palette harmonisation, character tint, post (bloom, grade, vignette, grain, DOF).
import * as THREE from 'three';
import {getInputProps} from 'remotion';
import type {GradeParams} from './ink';
import {patchToon, type ColourOpts} from './premium';
import {TOD} from '@story/look';

/** A/B switch for look experiments: render with --props='{"exp":"noink+nobloom"}'. X('noink') is true for that render only. */
const _exp = (() => { try { return String((getInputProps() as any)?.exp ?? ''); } catch { return ''; } })().split('+');
export const X = (k: string) => _exp.includes(k);
export const XV = (k: string, def: number) => { const e = _exp.find((s) => s.startsWith(k + '=')); return e ? +e.slice(k.length + 1) : def; };

/** X('v4') renders the previous (v4) look for A/B comparisons; everything below falls back to the archived v4 values. */
export const V4 = X('v4');
/** X('v5') renders the v5 (premium, before Colour v2) look: one daylight setup, sepia-warm grade, no sky in the wides. */
export const V5 = V4 || X('v5');

/** time of day / light setup per story beat (todAt): day street, golden-hour street (later beats), practical-lit workshop interior */
/** indoor (ENGINE v1.1): daylight interior (the grocery) - day rig, calmer colour so teal/blue tiles and shelves do not clip */
export type Tod = 'day' | 'golden' | 'workshop' | 'indoor' | 'roblox' | 'rbxsoft' | 'rbxnight' | 'rbxkitchen' | 'rbxdayin' | 'rbxday' | 'rbxhouse' | 'rbxdark' | 'rbxdusk' | 'rbxdawn' | 'rbxvoid' | 'rbxautumn' | 'rbxsky' | 'rbxsunny' | 'rbxcloud' | 'rbxmoon' | 'rbxhome' | 'rbxeve' | 'rbxfog' | 'rbxwood' | 'rbxlamp' | 'rbxsleep' | 'rbxmill' | 'rbxwalk' | 'rbxbus' | 'rbxbusin' | 'rbxfly' | 'rbxhill' | 'rbxmorn' | 'rbxsnow' | 'rbxroom' | 'rbxsnownight' | 'rbxsnowfar' | 'rbxoffice' | 'hrday' | 'hrdawn' | 'hrdusk' | 'hrnight' | 'hrroom' | 'gtday' | 'gtroom' | 'ptday' | 'ptdusk' | 'ptnight' | 'ptstorm' | 'ptroom' | 'ptmorn' | 'rcnight' | 'rcmorn' | 'rcday' | 'rcroom' | 'rcblue' | 'tuday' | 'tumorn' | 'tuin' | 'tunight' | 'tustorm' | 'hhday' | 'hhin' | 'hhdusk' | 'wmday' | 'wmstudio' | 'wmstorm' | 'wmsnow' | 'wmdusk' | 'wmwater';

/** soft 5-step toon ramp (linear filtered): deep, slightly cool core shadow -> clean white. Replaces v3 `ramp` (0.47/0.75/1.0 nearest). */
export const LOOK_RAMP = (() => {
  const d = new Uint8Array([
    74, 76, 102, 255,     // core shadow side: ~0.30 of the key, violet-blue bias
    128, 128, 150, 255,
    198, 196, 204, 255,
    240, 238, 238, 255,
    255, 255, 255, 255,
  ]);
  const t = new THREE.DataTexture(d, 5, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();

/** lighting rig per time of day. Intensities are three.js physical units as used by the scene (MeshToon). */
const DAY_V4 = {
  sun: '#fff0da', sunI: 4.6, sunOff: [8, 9, 7] as [number, number, number],   // 3/4 side-front, ~40 deg elevation
  skyFill: '#9dbef2', groundFill: '#c9a983', hemiI: 0.8,   // open-sky fill: makes cast shadows blue-violet
  amb: '#c9cfe6', ambI: 0.12,
  rim: '#d8e8ff', rimI: 0.9,                                    // back/rim from the far side of the street
  bounce: '#ffc890', bounceI: 0.28,                             // warm ground bounce
  shadowRadius: XV('shr', 12),
};
/** PREMIUM day rig (review_premium/PREMIUM_REPORT.md): ~38 deg sun whose shadows cover the whole visible street (LOOK_PREM.shadow),
 *  exposure +0.5 stop to pay for the new shadow area / AO, plum (not sky-blue) fill so cast shadows land on RC's plum (a+, b-) */
const DAY_PREM = {
  sun: '#fff0da', sunI: 6.4, sunOff: [8, 8.2, 7.8] as [number, number, number],
  skyFill: '#c2bcc8', groundFill: '#d6aa8a', hemiI: 1.57,   // muted plum: neutral surfaces in shade land on C* ~12 like RC (#322632 / #2e2539), not saturated violet
  amb: '#c9c2cf', ambI: 0.235,
  rim: '#e4e2ee', rimI: 0.9,   // rim has no shadow map and the toon ramp floor is 0.3, so it also fills every shadow: kept neutral and weaker
  bounce: '#ffc890', bounceI: 0.39,
  shadowRadius: XV('shr', 12),
};
/** COLOUR v2 day rig (review_look/LOOK_GUIDE.md "Colour v2"): sun a touch less yellow (lit neutrals were b* +19 vs RC +7.5), fill bluer-violet
 *  so shadows land cool (RC day shadows b* -4..-13, a* +17), ground fill / bounce less orange (they tinted every shadow and the whole frame sepia) */
const DAY_C2 = {
  sun: '#fff3e2', sunI: 6.4 * XV('sun2', 0.88),   /* v20: day sun -12 % */ sunOff: [8, 8.2, 7.8] as [number, number, number],
  skyFill: '#b4b8dc', groundFill: '#c8ae9a', hemiI: 1.57,
  amb: '#c0c2dc', ambI: 0.235,
  rim: '#e4e6f4', rimI: 0.9,
  bounce: '#ffd8b0', bounceI: 0.3,
  shadowRadius: XV('shr', 12),
};
const GOLDEN_V4 = {
  sun: '#ffc27a', sunI: 3.6, sunOff: [12, 4.5, -6] as [number, number, number],    // low, from behind-side: long shadows + rim
  skyFill: '#8f9ee0', groundFill: '#d49a6a', hemiI: 1.15,
  amb: '#b8a8d8', ambI: 0.14,
  rim: '#ffd0a0', rimI: 1.3,
  bounce: '#ffb070', bounceI: 0.35,
  shadowRadius: XV('shr', 12),
};
/** COLOUR v2 golden hour (story beats from "But then something strange happened", 39.72 s): low (~20 deg) orange sun raking down the street
 *  from the camera side, lavender sky fill so shadows go violet-blue (RC golden: warm 70 %, shadow a* +19 / b* -6), premium exposure */
const GOLDEN_C2 = {
  sun: '#ffb46c', sunI: 6.0, sunOff: [12, 5, 4.5] as [number, number, number],   // v20: deeper orange sun, less pastel fill (was #ffc690 6.6 / #b0b0d8 1.6)
  skyFill: '#9a9ccc', groundFill: '#c89478', hemiI: 1.35,
  amb: '#b8a6cc', ambI: 0.18,
  rim: '#ffd6b0', rimI: 0.8,
  bounce: '#ffb880', bounceI: 0.34,
  shadowRadius: XV('shr', 12),
};
export const LOOK_LIGHT = {
  day: V4 ? DAY_V4 : V5 ? DAY_PREM : DAY_C2,
  golden: V5 ? GOLDEN_V4 : GOLDEN_C2,
  indoor: V4 ? DAY_V4 : V5 ? DAY_PREM : DAY_C2,
  workshop: V4 ? DAY_V4 : V5 ? DAY_PREM : DAY_C2,   // interior scaling + practical lamp: LOOK_PREM.interior (Cart.tsx Lights)
};

/** atmospheric perspective: pale blue haze (day) / peach-lavender haze (golden). fog is linear near..far (m).
 *  Colour v2: haze starts closer and is bluer so the far end of the street, towers and skyline recede (scale instead of a miniature) */
export const LOOK_FOG = V5 ? {
  day: {color: '#c3d6ec', near: 26, far: 175}, golden: {color: '#f2c6a8', near: 22, far: 150}, workshop: {color: '#c3d6ec', near: 26, far: 175},
} : {
  day: {color: '#bcd2ee', near: 16, far: 120}, golden: {color: '#e8b49c', near: 30, far: 170}, workshop: {color: '#bcd2ee', near: 26, far: 175},   // v20: golden haze pushed back (was near 16 far 115 -> milky pastel street)
};

/** painted sky gradient stops (top -> bottom of the sky cylinder; the horizon sits at ~0.86) + distant skyline haze colours.
 *  Colour v2: deeper, cleaner blue zenith, brighter haze band at the horizon, skyline layers in blue haze; golden = lavender -> peach glow */
type Sky = {stops: [number, string][]; cap: string; skyline: [string, string]; cloud: string; cloudShade: string; glow?: [number, string]};
const SKY_V5: Sky = {
  stops: [[0, '#3c7fd6'], [0.42, '#7fb2e8'], [0.74, '#c9dff2'], [0.9, '#e9eef2'], [1, '#f6ead8']],
  cap: '#3c7fd6',
  skyline: ['rgba(150,172,206,.55)', 'rgba(132,150,190,.62)'],
  cloud: 'rgba(255,255,255,.95)', cloudShade: 'rgba(170,182,220,.45)',
};
// @ts-ignore  indoor is added below
export const LOOK_SKY: Record<Tod, Sky> = V5 ? {day: SKY_V5, golden: SKY_V5, workshop: SKY_V5} : {
  day: {stops: [[0, '#2f6fd0'], [0.4, '#5f9ae2'], [0.7, '#a9cdf0'], [0.84, '#d8e8f6'], [0.9, '#e8eff4'], [1, '#dfe6ee']], cap: '#2f6fd0',
    skyline: ['rgba(158,184,222,.75)', 'rgba(138,164,208,.8)'], cloud: 'rgba(255,255,255,.96)', cloudShade: 'rgba(160,178,222,.5)'},
  golden: {stops: [[0, '#3f52b0'], [0.38, '#7a74c0'], [0.62, '#d08aa4'], [0.78, '#f6a070'], [0.88, '#ffc884'], [1, '#eaa888']], cap: '#4f62b8',
    skyline: ['rgba(186,128,150,.55)', 'rgba(150,104,140,.62)'], cloud: 'rgba(255,214,186,.95)', cloudShade: 'rgba(196,128,150,.5)', glow: [0.86, 'rgba(255,226,170,.85)']},
  workshop: {} as Sky,
};
LOOK_SKY.workshop = LOOK_SKY.day;

/** characters are unlit painted billboards: give them the light colour, never a brown cast (heads must stay white). */
export const LOOK_CHAR_TINT: Record<Tod, string> = <any>{day: '#fffdf9', golden: V5 ? '#fff1e2' : '#fff2e6', workshop: V5 ? '#fffdf9' : '#fff6ec'};
/** soft halo behind characters (separates them from busy backgrounds, reads as rim) */
export const LOOK_HALO: Record<Tod, {color: string; opacity: number}> = <any>{day: {color: '#e6f0ff', opacity: 0.16}, golden: {color: '#ffd7a8', opacity: 0.22}, workshop: {color: '#ffe2b8', opacity: 0.16}};

/**
 * palette harmonisation for every authored material colour: cleans "muddy" mid browns/olives, lifts very dark
 * values to a readable floor, makes creams whiter, and keeps saturated accents (reds, blues, teals) punchy.
 */
/**
 * COLOUR v2 palette harmonisation (authored hex -> harmonised hex), applied to every authored colour that goes through lookColor and to the
 * painted awnings. Rule: warm dominant (brick, terracotta, apricot, ochre, cream) + ONE cool complementary family (teal / powder blue /
 * blue-grey stone) + red accents. Pinks, mint and purples are folded into those families (RC frames hold ~3.7 hue families, v5 4.6-4.9),
 * pale cream walls become denser apricot / sand so sunlit colour has body (sunlit chroma v5 22-25 vs RC 33-36), the far towers go hazy blue-grey.
 */
export const LOOK_PALETTE: Record<string, string> = V5 ? {} : {
  '#e9b0a0': '#e39a6e',   // salmon-pink walls (bakery, jeweler) -> apricot terracotta
  '#a8d0b8': '#6fb0bc',   // mint walls (barber, toys) -> powder teal (cool accent)
  '#f2d27a': '#e8b040',   // pale yellow (radio shop) -> ochre gold
  '#efe0c0': '#e8c49a',   // pale cream walls (drug store, tailor, music) -> warm sand
  '#d8cdb4': '#c4ccd4',   // stone (bank, insurance) -> cool blue-grey stone
  '#d0607a': '#2f7f86',   // pink awning -> teal
  '#8a3a5a': '#2a5f9a',   // plum / purple awning + sign -> blue
  '#5b8fb5': '#2f6f9a',   // pale blue awning -> denser blue
  '#e8c8a8': '#d6c2b6', '#d8dce4': '#b6c6da', '#c8a890': '#c2b2ac', '#e4d8c0': '#c6d0dc', '#b8c4cc': '#a6b8cc',   // towers: hazy, cooler
  '#c9b48e': '#b4ac9c',   // far ground: less yellow
  '#b8ad98': '#b2aca2',   // curbs: less yellow
};
export const lookPal = (c: string) => LOOK_PALETTE[c.toLowerCase()] ?? c;
const _h = {h: 0, s: 0, l: 0};
export function lookColor(c: THREE.ColorRepresentation): THREE.Color {
  const col = new THREE.Color(typeof c === 'string' ? lookPal(c) : c); col.getHSL(_h); let {h, s, l} = _h; const deg = h * 360;
  if (l > 0.82) s *= 0.55;                                              // creams -> clean warm white
  else if (deg > 15 && deg < 60 && s < 0.6 && l < 0.6) { s *= 0.82; l = Math.max(l, 0.3); }   // muddy browns/khaki
  else if (deg >= 60 && deg < 100 && s < 0.5) { h += 20 / 360; s *= 0.8; }  // olive -> fresher green
  else if (s > 0.45) s = Math.min(1, s * (V5 ? 1.08 : 1.14));            // accents (Colour v2: 1.08 -> 1.14)
  if (l < 0.16) l = 0.16 + (l - 0.16) * 0.4;                            // value floor (ink is drawn by the ink pass)
  return col.setHSL(h, s, l);
}
export const lookHex = (c: string) => '#' + lookColor(c).getHexString();

/** toon factory for the look: soft ramp + harmonised colour + premium world-space terms (premium.ts). gloss: 0 matte, 1 car paint, 1.5 chrome */
export const lookToon = (o: THREE.MeshToonMaterialParameters, gloss = 0): THREE.MeshToonMaterial => {
  const col = o.color !== undefined ? {color: lookColor(o.color as THREE.ColorRepresentation)} : {};
  if (X('pbr')) { const {gradientMap: _g, ...r} = o as any; return patchToon(new THREE.MeshStandardMaterial({...r, ...col, roughness: gloss > 0 ? 0.35 : 0.8, metalness: 0}), 0) as any; }   // experiment only
  return patchToon(new THREE.MeshToonMaterial({...o, gradientMap: LOOK_RAMP, ...col}), V4 ? 0 : gloss);
};

/** post. Grade = per-zone curve/saturation/tint (v3 GradeEffect). Values tuned against Ricks Clips day frames (see guide). */
const GRADE_V5: Record<'day' | 'golden', GradeParams> = {
  // premium: highlight saturation 1.0 -> 1.2 (sunlit colours stay dense instead of pastel), shadow tint toward plum (Cr) not blue (Cb), vignette 0.4 -> 0.32
  day: V4 ? {ky: [0.0, 0.085, 0.255, 0.56, 0.84, 0.955, 1], sat: [1.15, 1.38, 1.0], tintS: [0.032, 0.012], tintM: [0.004, 0.0], tintH: [-0.004, 0.002], vig: [0.4, 0.42]}
    : {ky: [0.0, 0.085, 0.255, 0.56, 0.84, 0.955, 1], sat: [0.95, 1.38, 1.2], tintS: [0.0, 0.014], tintM: [0.004, 0.0], tintH: [-0.004, 0.002], vig: [0.32, 0.42]},
  golden: {ky: [0.0, 0.12, 0.3, 0.58, 0.83, 0.95, 1], sat: [1.0, 1.12, 1.05], tintS: [0.04, 0.012], tintM: [-0.006, 0.01], tintH: [-0.03, 0.022], vig: [0.34, 0.45]},
};
/** COLOUR v2 grade. Day: no sepia veil (mids/highlights pulled to neutral-cool with +Cb), violet-blue shadows (+Cb +Cr: "warm light, cool
 *  shadows"), saturation moved from a global highlight boost (yellowed the creams) to the hue-aware vibrance of LOOK_COLOUR.
 *  Golden: warm-peach highlights, rose mids, violet shadows. Workshop: calmer saturation, cool shadow corners around the warm lamp pool. */
// @ts-ignore  indoor is added below
export const LOOK_GRADE: Record<Tod, GradeParams> = V5 ? {...GRADE_V5, workshop: GRADE_V5.day} : {
  day: {ky: [0.0, 0.1, 0.25, 0.5, 0.76, 0.905, 0.985], sat: [1.05, 1.4, 1.22], tintS: [XV('tsb', 0.006), 0.01], tintM: [XV('tmb', 0.01), 0.002], tintH: [XV('thb', 0.006), 0.0], vig: [0.32, 0.42]}   /* v18: highlights roll off (no burnt sidewalk), lifted less-blue shadows, richer colour */,
  golden: {ky: [0.0, 0.1, 0.26, 0.51, 0.76, 0.905, 0.985], sat: [1.02, 1.3, 1.15], tintS: [0.014, 0.012], tintM: [0.0, 0.01], tintH: [-0.01, 0.012], vig: [0.34, 0.44]},   // v18
  workshop: {ky: [0.0, 0.08, 0.24, 0.53, 0.82, 0.95, 1], sat: [0.95, 1.05, 1.0], tintS: [0.028, 0.006], tintM: [0.008, 0.002], tintH: [-0.006, 0.006], vig: [0.46, 0.38]},
};
/** COLOUR v2 hue-aware vibrance (premium.ts ColourEffect). vib = [amount, chroma of full gain, fade start, fade end] (BT.709 chroma);
 *  hue = gains for [cool teal..blue, warm orange..yellow, red, pink/magenta]; hue2 = [green, highlight fade-out luma start]. null = off (v5) */
// @ts-ignore  indoor is added below
export const LOOK_COLOUR: Record<Tod, ColourOpts> | null = V5 ? null : {
  day: {vib: [XV('vib', 0.3), 0.08, 0.3, 0.5], hue: [XV('cool', 0.55), XV('warm', 0.05), XV('red', 0.0), XV('pink', -0.45)], hue2: [0.0, XV('hlf', 0.93)]},
  golden: {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.4, -0.12, 0.0, -0.15], hue2: [-0.1, 0.82]},
  workshop: {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.4, -0.42, -0.15, -0.2], hue2: [0.0, 0.84]},
};
export const LOOK_BLACK: [number, number, number] = [10 / 255, 9 / 255, 20 / 255];   // lifted, blue-violet black
/** premium: bloom only on real highlights (threshold .82 -> .92, intensity .55 -> .33). The old bloom was the largest single source of the milky veil. */
export const LOOK_BLOOM = V4 ? {intensity: 0.55, threshold: 0.82, smoothing: 0.25, radius: 0.75} : {intensity: 0.33, threshold: 0.92, smoothing: 0.25, radius: 0.75};
export const LOOK_NOISE = 0.035;            // overlay grain opacity
/** background blur relative to the camera solver's cInf. Colour v2: 0.6 -> 0.47 (the judge measured the background blur ~22 % above RC) */
export const LOOK_DOF = {cInfScale: V5 ? 0.6 : XV('dof', 0.47)};
export const LOOK_BG: Record<Tod, string> = <any>{day: '#c3d6ec', golden: '#f2c6a8', workshop: '#c3d6ec'};


// ---- ENGINE v1.1 'indoor' = day everywhere except colour: grocery v8 frames had highlight saturation p90 0.92 vs v6 0.78 (Mahdi: "colours overdone")
(LOOK_FOG as any).indoor = (LOOK_FOG as any).day;
LOOK_SKY.indoor = LOOK_SKY.day;
LOOK_CHAR_TINT.indoor = LOOK_CHAR_TINT.day;
LOOK_HALO.indoor = LOOK_HALO.day;
LOOK_BG.indoor = LOOK_BG.day;
LOOK_GRADE.indoor = {...LOOK_GRADE.day, sat: [XV('isat0', 1.0), XV('isat1', 1.12), XV('isat2', 0.88)]};
if (LOOK_COLOUR) LOOK_COLOUR.indoor = {vib: [XV('ivib', 0.0), 0.08, 0.3, 0.5], hue: [XV('icool', 0.0), 0.0, 0.0, -0.45], hue2: [0.0, 0.85]};

/**
 * PREMIUM layer (premium.ts + Cart.tsx Lights/Post). Measured against Ricks Clips (review_premium/PREMIUM_REPORT.md).
 *  shadow   the sun's shadow map covers +-26 m around the subject and the light sits 60 m away along its direction, so buildings,
 *           awnings and cars OFF screen still throw shadows into the frame (v4: +-11 m, light 13 m away -> almost no cast shadows)
 *  cookie   soft broken sun patches (tile = size of one pattern repeat in m) - light pools on facades and street
 *  macro    +-amplitude of low-frequency albedo variation on every toon surface (painted unevenness, no flat fills)
 *  ground   darkening of vertical surfaces toward the ground (0.7 m fade): wall bases, posts, car sills
 *  ao       screen-space AO (depth only, half res, bilateral blur): contact darkness in corners, under awnings / cars / feet
 *  pool     light pool on the subject (+gain at the subject's screen position, gaussian radius in screen heights); edge darkens far from it
 *  ink      world ink fades with distance so the background reads as atmosphere and the subject plane stays crisp
 *  interior practical-lit interiors (workshop): sky / sun scaled down, a lamp spot pool with shadows
 *  asphalt  neutral-warm asphalt base (v4 slate #5c5e6c turned the whole shaded street blue-violet); sidewalk a touch darker/warmer
 *           so sunlit pavement is not a big paper-white area (near-white share 9.8 % -> RC 4.8 %)
 *  macroGround  extra gain of the macro variation on horizontal surfaces (big ground planes need more unevenness than walls)
 */
export const LOOK_PREM = V4 ? {
  shadow: {extent: 11, mapSize: 2048, dist: 0, far: 30}, cookie: {strength: 0, tile: 34}, macro: 0, ground: 0,
  ao: {strength: 0, radius: 0.9, gain: 6, color: '#2a2440', scale: 0.5}, pool: {gain: 0, edge: 0, radius: 0.45},
  ink: {farOpacity: 0.85, fadeNear: 18, fadeFar: 30}, interior: null as null | {sun: number; sky: number; amb: number; rim: number; lamp: number; cool: number}, asphalt: '#5c5e6c', sidewalk: '#b9b3a8', macroGround: 1,
} : {
  shadow: {extent: 26, mapSize: 4096, dist: 60, far: 110}, cookie: {strength: 0.3, tile: 34}, macro: 0.1, ground: 0.2,
  ao: {strength: 1.0, radius: 0.9, gain: 6, color: '#2a2440', scale: 0.5}, pool: {gain: 0.08, edge: 0.0, radius: 0.45},
  ink: {farOpacity: 0.5, fadeNear: 9, fadeFar: 26}, interior: (V5 ? {sun: 0.45, sky: 0.45, amb: 0.6, rim: 0.4, lamp: 60, cool: 0} : {sun: 0.28, sky: 0.24, amb: 0.34, rim: 0.3, lamp: 70, cool: 24}) as null | {sun: number; sky: number; amb: number; rim: number; lamp: number; cool: number},
  // Colour v2: ground less yellow-grey (part of the sepia veil): asphalt a touch cooler, sidewalk neutral grey-beige
  asphalt: V5 ? '#67616a' : '#5d5862', sidewalk: V5 ? '#b4ada0' : '#a59c92',   /* v18: warmer asphalt, darker warm sidewalk (was #625f6c / #a8a4a2) */ macroGround: 1.6,
};

/** story-driven time of day: the story lists [start seconds, tod] in '@story/look' TOD (the change always happens on a cut).
 *  X('v5') / X('allday'): day throughout; X('allgold'): golden except interiors. */
export const todAt = (f: number): Tod => {
  if (V5 || X('allday')) return 'day';
  const t = f / 30 + 1e-6; let r: Tod = 'day';
  for (const [a, k] of TOD) if (t >= a) r = k;
  if (r === 'workshop') return r;
  return X('allgold') ? 'golden' : r;
};


// ---- ENGINE v2.1 (2026-11-29) 'roblox' = Roblox-story-shorts light (measured against viral Roblox shorts, Teaching video 4 refs):
// warm afternoon sun, clean blue sky fill (no plum/violet shadows: refs shadow green-vs-magenta -0.06 vs ours -0.17), more contrast
// (refs p5 0.14 vs ours 0.18), denser colour (sat 0.49 vs 0.45), a little darker overall (0.46 vs 0.51), soft glow, no ink, almost no grain.
(LOOK_LIGHT as any).roblox = {sun: '#fff3e3', sunI: XV('rsun', 4.9), sunOff: [9, 7.6, 6.8] as [number, number, number],
  skyFill: '#9cc0f2', groundFill: '#cbc4b8', hemiI: XV('rhemi', 0.62), amb: '#d0dcf2', ambI: 0.16,
  rim: '#fff6ea', rimI: 1.1, bounce: '#ffe8cc', bounceI: 0.24, shadowRadius: XV('shr', 3)};
(LOOK_FOG as any).roblox = {color: '#cfe1f5', near: 48, far: 210};
LOOK_SKY.roblox = LOOK_SKY.day;
LOOK_CHAR_TINT.roblox = '#ffffff';
LOOK_HALO.roblox = {color: '#fff4e0', opacity: 0.06};
LOOK_BG.roblox = '#cfe1f5';
LOOK_GRADE.roblox = {ky: [0.0, 0.045, 0.15, 0.39, 0.69, 0.895, 0.985], sat: [1.3, 1.55, 1.2], tintS: [XV('rtsb', 0.014), XV('rtsr', -0.012)], tintM: [0.008, -0.006], tintH: [0.002, 0.0], vig: [0.26, 0.45]};
if (LOOK_COLOUR) LOOK_COLOUR.roblox = {vib: [0.12, 0.08, 0.3, 0.5], hue: [0.08, -0.05, 0.05, -0.2], hue2: [0.05, 0.9]};
/** per time-of-day post overrides (ink off, grain, bloom, DOF scale) */
/** ao (optional, 2026-11-30): screen-space AO strength multiplier for this tod (undefined = engine default, untouched) */
export const LOOK_POST: Partial<Record<Tod, {ink: boolean; noise: number; bloomI: number; bloomT: number; dof: number; ao?: number}>> = {
  roblox: {ink: false, noise: 0.012, bloomI: 0.42, bloomT: 0.86, dof: 1.2},
};

// ---- 'rbxsoft' (2026-11-29, Roblox suburb): soft even daylight like the reference shorts — strong sky fill, light soft shadows,
// near-neutral grade (no crushed mids, little extra saturation), weak vignette, white clouds. 'roblox' above stays for 05 (frozen).
(LOOK_LIGHT as any).rbxsoft = {sun: '#fff6ea', sunI: XV('ssun', 4.3), sunOff: [8, 9.5, 7.5] as [number, number, number],
  skyFill: '#cfe0f5', groundFill: '#e2dccf', hemiI: XV('shemi', 1.4), amb: '#e8eef8', ambI: 0.35,
  rim: '#ffffff', rimI: 0.7, bounce: '#fff2e0', bounceI: 0.35, shadowRadius: XV('sshr', 12)};
(LOOK_FOG as any).rbxsoft = {color: '#d8e6f4', near: 70, far: 280};
LOOK_SKY.rbxsoft = LOOK_SKY.day;
LOOK_CHAR_TINT.rbxsoft = '#ffffff';
LOOK_HALO.rbxsoft = {color: '#ffffff', opacity: 0.0};
LOOK_BG.rbxsoft = '#dfe9f3';
LOOK_GRADE.rbxsoft = {ky: [0.0, 0.085, 0.235, 0.5, 0.765, 0.925, 0.995], sat: [1.0, XV('ssat', 1.04), 0.98], tintS: [0.006, -0.004], tintM: [0.0, 0.0], tintH: [-0.004, 0.003], vig: [0.1, 0.32]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxsoft = {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxsoft = {ink: false, noise: 0.008, bloomI: 0.3, bloomT: 0.9, dof: 1.25};

// ---- 'rbxnight' (2026-11-29, ice-cream story): Roblox suburb at night — cool moonlight key with soft shadows, deep blue fill,
// warm practicals (street lamps, windows, truck eyes) carry the picture; blue shadows, stronger bloom for glows, dark vignette.
(LOOK_LIGHT as any).rbxnight = {sun: '#9fb6ff', sunI: XV('nsun', 1.5), sunOff: [-7, 10, -6] as [number, number, number],
  skyFill: '#3c5296', groundFill: '#1a2038', hemiI: XV('nhemi', 0.75), amb: '#4a5c9a', ambI: 0.22,
  rim: '#8fb0ff', rimI: 0.9, bounce: '#2a3050', bounceI: 0.1, shadowRadius: 8};
(LOOK_FOG as any).rbxnight = {color: '#1a2546', near: 30, far: 150};
LOOK_SKY.rbxnight = LOOK_SKY.day;
LOOK_CHAR_TINT.rbxnight = '#dfe6ff';
LOOK_HALO.rbxnight = {color: '#ffd9a0', opacity: 0.0};
LOOK_BG.rbxnight = '#0f1a36';
LOOK_GRADE.rbxnight = {ky: [0.0, 0.05, 0.16, 0.4, 0.68, 0.88, 0.99], sat: [1.05, 1.08, 1.0], tintS: [0.02, -0.004], tintM: [0.006, 0.0], tintH: [-0.006, 0.006], vig: [0.22, 0.5]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxnight = {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxnight = {ink: false, noise: 0.012, bloomI: 0.75, bloomT: 0.72, dof: 1.25};

// ---- 'rbxkitchen' (2026-11-30, judge v2 fix): night INTERIOR lit by its own warm pendant. Same night blue outside the window,
// but the sky fill is weaker + warmer, bloom only on real highlights (threshold 0.9) so skin is not hazed, softer grade.
(LOOK_LIGHT as any).rbxkitchen = {sun: '#9fb6ff', sunI: 0.5, sunOff: [-7, 10, -6] as [number, number, number],
  skyFill: '#7f8fb8', groundFill: '#4a3a30', hemiI: 0.7, amb: '#8a90b0', ambI: 0.28,
  rim: '#8fb0ff', rimI: 0.5, bounce: '#ffd9b0', bounceI: 0.25, shadowRadius: 8};
(LOOK_FOG as any).rbxkitchen = {color: '#1a2546', near: 30, far: 150};
LOOK_SKY.rbxkitchen = LOOK_SKY.day;
LOOK_CHAR_TINT.rbxkitchen = '#fff4ea';
LOOK_HALO.rbxkitchen = {color: '#ffd9a0', opacity: 0.0};
LOOK_BG.rbxkitchen = '#0f1a36';
LOOK_GRADE.rbxkitchen = {ky: [0.0, 0.06, 0.19, 0.45, 0.72, 0.9, 0.985], sat: [1.0, 1.02, 0.96], tintS: [0.012, -0.004], tintM: [0.0, 0.0], tintH: [-0.004, 0.004], vig: [0.18, 0.45]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxkitchen = {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxkitchen = {ink: false, noise: 0.01, bloomI: 0.35, bloomT: 0.9, dof: 1.25};

// ---- 'rbxdark' (2026-12-03, 05_lights_out): AFTER LIGHTS OUT — no practicals, the moon is the only key. Measured against the
// reference "Midnight Radio Tower": neutral blue-grey night (shadows ~RGB 9,10,13 not navy/purple, highlights neutral grey-white),
// saturation ~0.35, mean luma ~0.26. Only story lights (lantern orange / duck green-yellow) carry colour; bloom so they glow.
(LOOK_LIGHT as any).rbxdark = {sun: '#c8d0e0', sunI: XV('dsun', 2.8), sunOff: [-7, 10, -6] as [number, number, number],
  skyFill: '#5c6478', groundFill: '#1c1e22', hemiI: XV('dhemi', 1.25), amb: '#5e6474', ambI: 0.38,
  rim: '#b4c0d8', rimI: 0.95, bounce: '#2a2c30', bounceI: 0.1, shadowRadius: 8};
(LOOK_FOG as any).rbxdark = {color: '#1a1e26', near: 26, far: 140};
LOOK_SKY.rbxdark = LOOK_SKY.day;
LOOK_CHAR_TINT.rbxdark = '#eceef4';
LOOK_HALO.rbxdark = {color: '#c4cee2', opacity: 0.0};
LOOK_BG.rbxdark = '#10131a';
// v1d: blacks back down (ky0 0), mids up, sat 0.25->~0.35. v1c measured luma 0.10 / sat 0.55 / shadows RGB 10,10,25 vs REF1 0.26 / 0.35 / 9,10,13 -> lift the mids, cut saturation, pull blue out of the shadows
LOOK_GRADE.rbxdark = {ky: [0.0, 0.11, 0.36, 0.64, 0.84, 0.95, 0.995], sat: [0.5, 0.8, 0.9], tintS: [-0.038, 0.004], tintM: [-0.012, 0.0], tintH: [0.01, -0.004], vig: [0.2, 0.5]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxdark = {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxdark = {ink: false, noise: 0.014, bloomI: 0.8, bloomT: 0.7, dof: 1.25};

// ---- 'rbxdayin' (2026-11-30, 10_midnight_day): DAYTIME INTERIOR, one believable light: the sun comes in through the back-wall window
// (-z, room kits put the window there) and throws a soft-edged patch with real wall/window-frame shadows, the "rim" directional is the
// sky through the same window, front fill = soft neutral sky bounce (hemi + amb + warm floor bounce from the camera side). No practicals.
// Neutral-warm white balance, low bloom (no milky haze on faces), grade close to rbxsoft but with a touch more mid contrast.
(LOOK_LIGHT as any).rbxdayin = {sun: '#fff2df', sunI: XV('isun', 5.2), sunOff: [-2.6, 4.3, -8.2] as [number, number, number],   // ~26 deg: the window patch reaches the middle of the room (rim on the characters)
  skyFill: '#e4ecf8', groundFill: '#efe4d2', hemiI: XV('ihemi', 2.0), amb: '#f4f1ec', ambI: XV('iamb', 0.55),
  rim: '#f2f6ff', rimI: 0.55, bounce: '#fff0de', bounceI: XV('ibounce', 0.9), shadowRadius: 10};
(LOOK_FOG as any).rbxdayin = {color: '#dde9f5', near: 70, far: 280};
LOOK_SKY.rbxdayin = LOOK_SKY.day;
LOOK_CHAR_TINT.rbxdayin = '#ffffff';
LOOK_HALO.rbxdayin = {color: '#ffffff', opacity: 0.0};
LOOK_BG.rbxdayin = '#cfe2f6';
LOOK_GRADE.rbxdayin = {ky: [0.0, 0.075, 0.225, 0.49, 0.76, 0.92, 0.99], sat: [1.0, 1.06, 0.98], tintS: [0.004, -0.002], tintM: [0.0, 0.0], tintH: [-0.003, 0.003], vig: [0.1, 0.32]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxdayin = {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxdayin = {ink: false, noise: 0.008, bloomI: 0.12, bloomT: 0.96, dof: 1.25, ao: XV('iao', 0.3)};   // AO 0.3: in room close-ups the 0.9 m AO turned walls / corners navy (read as night)

// ---- 'rbxday' (2026-11-30, 10_midnight_day): STREET daylight = rbxsoft (08/06 keep using rbxsoft unchanged) with a little more sky fill +
// sun, because the day street has no lamp pools any more (09/08 night lamps used to lift the encounter area). Same grade / post.
(LOOK_LIGHT as any).rbxday = {...(LOOK_LIGHT as any).rbxsoft, sunI: XV('dsun', 4.7), hemiI: XV('dhemi', 1.65), ambI: 0.42};
(LOOK_FOG as any).rbxday = (LOOK_FOG as any).rbxsoft;
LOOK_SKY.rbxday = LOOK_SKY.rbxsoft; LOOK_CHAR_TINT.rbxday = LOOK_CHAR_TINT.rbxsoft; LOOK_HALO.rbxday = LOOK_HALO.rbxsoft; LOOK_BG.rbxday = LOOK_BG.rbxsoft;
LOOK_GRADE.rbxday = LOOK_GRADE.rbxsoft;
if (LOOK_COLOUR) LOOK_COLOUR.rbxday = LOOK_COLOUR.rbxsoft;
(LOOK_POST as any).rbxday = {...(LOOK_POST as any).rbxsoft, ao: XV('dao', 0.75)};

// ---- 'rbxhouse' (2026-11-30, FULL HOUSE kit day light): the house has its OWN window suns (house.tsx), so the global fill must be
// much lower than rbxdayin (that one was tuned for the small room kits). rbxdayin + the house lights = double fill -> milky, flat, blown
// white ceilings. Here: low sky/amb fill, warm floor bounce, more AO for corners/furniture contact, contrast grade, almost no bloom.
(LOOK_LIGHT as any).rbxhouse = {sun: '#ffeacc', sunI: XV('hsun', 4.6), sunOff: [-2.6, 4.3, -8.2] as [number, number, number],
  skyFill: '#dde7f5', groundFill: '#d8c2a2', hemiI: XV('hhemi', 1.3), amb: '#eee8de', ambI: XV('hamb', 0.28),
  rim: '#f2f6ff', rimI: 0.45, bounce: '#ffe4c4', bounceI: XV('hbounce', 0.4), shadowRadius: 6};
(LOOK_FOG as any).rbxhouse = {color: '#dde9f5', near: 70, far: 280};
LOOK_SKY.rbxhouse = LOOK_SKY.day;
LOOK_CHAR_TINT.rbxhouse = '#ffffff';
LOOK_HALO.rbxhouse = {color: '#ffffff', opacity: 0.0};
LOOK_BG.rbxhouse = '#cfe2f6';
LOOK_GRADE.rbxhouse = {ky: [0.0, 0.055, 0.18, 0.44, 0.72, 0.895, 0.985], sat: [1.04, 1.1, 1.0], tintS: [0.004, -0.004], tintM: [0.003, 0.0], tintH: [-0.004, 0.006], vig: [0.18, 0.42]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxhouse = {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxhouse = {ink: false, noise: 0.008, bloomI: 0.06, bloomT: 0.97, dof: 1.25, ao: XV('hao', 0.6)};

// ---- 05_lights_out v2 (2026-12-03): seaside town.
// 'rbxdusk': sunset over the sea — low warm sun from the water side (-z) on the pastel fronts, violet-blue sky fill, long soft shadows.
(LOOK_LIGHT as any).rbxdusk = {sun: '#ffb070', sunI: XV('usun', 3.6), sunOff: [-7, 3.2, -9] as [number, number, number],
  skyFill: '#8a86b8', groundFill: '#6a5048', hemiI: XV('uhemi', 1.1), amb: '#b09ab0', ambI: 0.3,
  rim: '#ffc890', rimI: 1.0, bounce: '#ffb88a', bounceI: 0.3, shadowRadius: 10};
(LOOK_FOG as any).rbxdusk = {color: '#b28a96', near: 60, far: 300};
LOOK_SKY.rbxdusk = LOOK_SKY.day; LOOK_CHAR_TINT.rbxdusk = '#fff0e4'; LOOK_HALO.rbxdusk = {color: '#ffd0a0', opacity: 0.0}; LOOK_BG.rbxdusk = '#c08a8a';
LOOK_GRADE.rbxdusk = {ky: [0.0, 0.07, 0.22, 0.48, 0.74, 0.91, 0.99], sat: [0.95, 1.05, 0.95], tintS: [0.012, 0.006], tintM: [-0.006, 0.006], tintH: [-0.01, 0.006], vig: [0.22, 0.45]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxdusk = {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxdusk = {ink: false, noise: 0.01, bloomI: 0.5, bloomT: 0.82, dof: 1.25};
// 'rbxdawn': sunrise ending — soft pink-gold sun from the east end of the bay, bright sky fill (relief after the dark).
(LOOK_LIGHT as any).rbxdawn = {sun: '#ffd6a8', sunI: XV('wsun', 3.8), sunOff: [9, 4.2, -8] as [number, number, number],
  skyFill: '#c8d4f0', groundFill: '#c8b0a0', hemiI: XV('whemi', 1.4), amb: '#e8dce8', ambI: 0.36,
  rim: '#ffe2c0', rimI: 0.9, bounce: '#ffd8b8', bounceI: 0.3, shadowRadius: 10};
(LOOK_FOG as any).rbxdawn = {color: '#e0c8c8', near: 60, far: 300};
LOOK_SKY.rbxdawn = LOOK_SKY.day; LOOK_CHAR_TINT.rbxdawn = '#fff6ee'; LOOK_HALO.rbxdawn = {color: '#ffe0c0', opacity: 0.0}; LOOK_BG.rbxdawn = '#e8d0c8';
LOOK_GRADE.rbxdawn = {ky: [0.0, 0.08, 0.235, 0.5, 0.76, 0.92, 0.99], sat: [1.0, 1.05, 0.96], tintS: [0.008, 0.004], tintM: [0.0, 0.004], tintH: [-0.006, 0.006], vig: [0.14, 0.38]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxdawn = {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxdawn = {ink: false, noise: 0.008, bloomI: 0.35, bloomT: 0.88, dof: 1.25};
// 'rbxvoid': UNDER THE BED — endless black. No moon, almost no fill: the glow duck (story point light) is the only key.
(LOOK_LIGHT as any).rbxvoid = {sun: '#9aa4b8', sunI: 0.12, sunOff: [-4, 10, 5] as [number, number, number],
  skyFill: '#2a2e38', groundFill: '#0a0a0c', hemiI: 0.22, amb: '#30343e', ambI: 0.12,
  rim: '#8a96b0', rimI: 0.25, bounce: '#101012', bounceI: 0.0, shadowRadius: 8};
(LOOK_FOG as any).rbxvoid = {color: '#050608', near: 14, far: 80};   // far enough for the 'all forty-three' wide
LOOK_SKY.rbxvoid = LOOK_SKY.day; LOOK_CHAR_TINT.rbxvoid = '#f4f6ee'; LOOK_HALO.rbxvoid = {color: '#dfff9a', opacity: 0.0}; LOOK_BG.rbxvoid = '#050608';
LOOK_GRADE.rbxvoid = {ky: [0.0, 0.1, 0.32, 0.6, 0.82, 0.95, 0.995], sat: [0.6, 0.85, 0.95], tintS: [-0.03, 0.004], tintM: [-0.008, 0.0], tintH: [0.006, -0.002], vig: [0.24, 0.55]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxvoid = {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxvoid = {ink: false, noise: 0.014, bloomI: 0.9, bloomT: 0.65, dof: 1.25};

// ---- 06_five_rules (2026-12-04): autumn lake town. 'rbxautumn': clear golden hour — low gold sun from the lake (-z) and the west,
// warm amber haze only far away (hills + far shore stay readable), soft violet sky fill.
(LOOK_LIGHT as any).rbxautumn = {sun: '#ffc27a', sunI: XV('asun', 4.0), sunOff: [-8, 3.6, -8] as [number, number, number],
  skyFill: '#a6aed8', groundFill: '#7a5a40', hemiI: XV('ahemi', 1.25), amb: '#d8b8a0', ambI: 0.32,
  rim: '#ffd08a', rimI: 1.1, bounce: '#ffb880', bounceI: 0.35, shadowRadius: 10};
(LOOK_FOG as any).rbxautumn = {color: '#e2b48a', near: 110, far: 620};
LOOK_SKY.rbxautumn = LOOK_SKY.day; LOOK_CHAR_TINT.rbxautumn = '#fff2e2'; LOOK_HALO.rbxautumn = {color: '#ffd8a0', opacity: 0.0}; LOOK_BG.rbxautumn = '#e8b890';
LOOK_GRADE.rbxautumn = {ky: [0.0, 0.07, 0.225, 0.49, 0.75, 0.915, 0.99], sat: [1.0, 1.08, 0.97], tintS: [0.004, 0.006], tintM: [0.004, 0.0], tintH: [-0.008, 0.004], vig: [0.2, 0.42]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxautumn = {vib: [0.0, 0.1, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxautumn = {ink: false, noise: 0.008, bloomI: 0.4, bloomT: 0.86, dof: 1.25};

// ---- 07_sky_town (2026-12-05). 'rbxsky': clear morning ABOVE the clouds — high bright sun from the south-east, strong blue sky fill
// (the cloud sea below bounces white light up), crisp shadows, pale blue aerial haze on the far islands.
(LOOK_LIGHT as any).rbxsky = {sun: '#fff1d8', sunI: XV('ssun', 4.4), sunOff: [6, 7.5, 7] as [number, number, number],
  skyFill: '#a9c8f0', groundFill: '#e8eef6', hemiI: XV('shemi', 1.45), amb: '#dfe8f4', ambI: 0.34,
  rim: '#f4f8ff', rimI: 0.8, bounce: '#f2f6fc', bounceI: 0.45, shadowRadius: 8};
(LOOK_FOG as any).rbxsky = {color: '#cfe2f4', near: 180, far: 1250};   // needs the story's camera far ~1400 (INTERIOR.far)
LOOK_SKY.rbxsky = LOOK_SKY.day; LOOK_CHAR_TINT.rbxsky = '#ffffff'; LOOK_HALO.rbxsky = {color: '#ffffff', opacity: 0.0}; LOOK_BG.rbxsky = '#d4e6f6';
LOOK_GRADE.rbxsky = {ky: [0.0, 0.07, 0.22, 0.49, 0.76, 0.92, 0.99], sat: [1.05, 1.18, 1.0], tintS: [0.0, -0.006], tintM: [0.0, 0.0], tintH: [-0.004, 0.004], vig: [0.14, 0.4]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxsky = {vib: [0.22, 0.1, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxsky = {ink: false, noise: 0.003, bloomI: 0.35, bloomT: 0.88, dof: 0.5};   // 07 v2: crisper
// 'rbxsunny': the town UNDER the clouds — warm late-morning sun, green bounce from the lawns, soft warm haze; the cloud ceiling
// above keeps the fill a little softer than rbxsky.
(LOOK_LIGHT as any).rbxsunny = {sun: '#ffe6bc', sunI: XV('nsun', 4.3), sunOff: [-6, 7, 6] as [number, number, number],
  skyFill: '#b8d0ee', groundFill: '#9ab87a', hemiI: XV('nhemi', 1.35), amb: '#efe6d8', ambI: 0.32,
  rim: '#fff0d8', rimI: 0.9, bounce: '#e8f0c8', bounceI: 0.35, shadowRadius: 9};
(LOOK_FOG as any).rbxsunny = {color: '#d6e4f0', near: 380, far: 1900};   // 07 v2: less haze on the town + hills
LOOK_SKY.rbxsunny = LOOK_SKY.day; LOOK_CHAR_TINT.rbxsunny = '#fffaf2'; LOOK_HALO.rbxsunny = {color: '#ffffff', opacity: 0.0}; LOOK_BG.rbxsunny = '#d8e4ee';
LOOK_GRADE.rbxsunny = {ky: [0.0, 0.07, 0.225, 0.49, 0.755, 0.915, 0.99], sat: [1.06, 1.2, 1.0], tintS: [0.004, 0.0], tintM: [0.004, 0.0], tintH: [-0.006, 0.004], vig: [0.14, 0.4]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxsunny = {vib: [0.22, 0.1, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxsunny = {ink: false, noise: 0.003, bloomI: 0.3, bloomT: 0.9, dof: 0.5};   // 07 v2: crisper
// 'rbxcloud': INSIDE the cloud layer while falling — white-out fog close to the camera, soft shadowless light from everywhere.
(LOOK_LIGHT as any).rbxcloud = {sun: '#ffffff', sunI: 1.6, sunOff: [3, 9, 4] as [number, number, number],
  skyFill: '#f2f6fa', groundFill: '#c8d4e2', hemiI: 2.0, amb: '#eef2f8', ambI: 0.6,
  rim: '#ffffff', rimI: 0.6, bounce: '#e8eef6', bounceI: 0.4, shadowRadius: 12};
(LOOK_FOG as any).rbxcloud = {color: '#e6edf4', near: 3, far: 42};
LOOK_SKY.rbxcloud = LOOK_SKY.day; LOOK_CHAR_TINT.rbxcloud = '#ffffff'; LOOK_HALO.rbxcloud = {color: '#ffffff', opacity: 0.0}; LOOK_BG.rbxcloud = '#e6edf4';
LOOK_GRADE.rbxcloud = {ky: [0.0, 0.08, 0.24, 0.51, 0.77, 0.925, 0.99], sat: [0.95, 1.0, 0.95], tintS: [-0.004, -0.004], tintM: [0.0, 0.0], tintH: [0.0, 0.0], vig: [0.18, 0.45]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxcloud = {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxcloud = {ink: false, noise: 0.004, bloomI: 0.25, bloomT: 0.9, dof: 0.6};

// ---- 08_giant_town (2026-12-06). 'rbxmoon': a big night town + a black pine forest under a full moon. Cool moon key from the north-west
// (low, long shadows, the side the moon is on in the sky), deep navy fill, the warm practicals (windows, lamps, porch lights) carry it;
// long fog so the far forest goes to navy silhouettes. Strong bloom for the glows (the giant's eyes), crisp (low noise, light dof).
(LOOK_LIGHT as any).rbxmoon = {sun: '#a9bdff', sunI: XV('msun', 2.2), sunOff: [-5.4, 5.6, -10.6] as [number, number, number],
  skyFill: '#3a5090', groundFill: '#161c30', hemiI: XV('mhemi', 0.8), amb: '#3c4e86', ambI: 0.22,
  rim: '#9ab8ff', rimI: 1.1, bounce: '#2a3050', bounceI: 0.08, shadowRadius: 6};
(LOOK_FOG as any).rbxmoon = {color: '#121b36', near: 45, far: 950};
LOOK_SKY.rbxmoon = LOOK_SKY.day; LOOK_CHAR_TINT.rbxmoon = '#e2e8ff'; LOOK_HALO.rbxmoon = {color: '#ffd9a0', opacity: 0.0}; LOOK_BG.rbxmoon = '#0a1024';
LOOK_GRADE.rbxmoon = {ky: [0.0, 0.05, 0.17, 0.43, 0.71, 0.9, 0.995], sat: [1.05, 1.12, 1.0], tintS: [0.018, -0.004], tintM: [0.004, 0.0], tintH: [-0.004, 0.006], vig: [0.24, 0.48]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxmoon = {vib: [0.1, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxmoon = {ink: false, noise: 0.006, bloomI: 0.8, bloomT: 0.72, dof: 0.6};
// 'rbxhome': inside a house at night (the hall, Kai's bedroom): warm lamps inside, the moon through the windows, weaker sky fill.
(LOOK_LIGHT as any).rbxhome = {sun: '#a9bdff', sunI: 0.9, sunOff: [-5.4, 5.6, -10.6] as [number, number, number],
  skyFill: '#6a78a8', groundFill: '#3a3028', hemiI: 0.55, amb: '#6a7090', ambI: 0.22, rim: '#9ab8ff', rimI: 0.5, bounce: '#ffd9b0', bounceI: 0.2, shadowRadius: 6};
(LOOK_FOG as any).rbxhome = {color: '#121b36', near: 45, far: 950};
LOOK_SKY.rbxhome = LOOK_SKY.day; LOOK_CHAR_TINT.rbxhome = '#fff2e6'; LOOK_HALO.rbxhome = {color: '#ffd9a0', opacity: 0.0}; LOOK_BG.rbxhome = '#0a1024';
LOOK_GRADE.rbxhome = {ky: [0.0, 0.06, 0.2, 0.47, 0.74, 0.91, 0.995], sat: [1.03, 1.08, 1.0], tintS: [0.012, -0.002], tintM: [0.0, 0.0], tintH: [-0.002, 0.004], vig: [0.2, 0.45]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxhome = {vib: [0.08, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxhome = {ink: false, noise: 0.006, bloomI: 0.5, bloomT: 0.8, dof: 0.8};

// ---- 09_red_town (2026-12-08). A yellow town ringed by a black forest.
// 'rbxeve': the last of the sunset — warm low key from the west over the trees (the sun is behind the forest), violet sky fill,
// the yellow houses glow gold, the forest goes nearly black; light warm haze.
(LOOK_LIGHT as any).rbxeve = {sun: '#ff9a50', sunI: XV('esun', 2.6), sunOff: [-9, 2.6, -6] as [number, number, number],
  skyFill: '#6a5c9a', groundFill: '#3a2a2a', hemiI: XV('ehemi', 0.95), amb: '#8a6a8a', ambI: 0.26,
  rim: '#ffb070', rimI: 1.3, bounce: '#ff9a6a', bounceI: 0.2, shadowRadius: 8};
(LOOK_FOG as any).rbxeve = {color: '#4a3446', near: 60, far: 1100};
LOOK_SKY.rbxeve = LOOK_SKY.day; LOOK_CHAR_TINT.rbxeve = '#ffe8d8'; LOOK_HALO.rbxeve = {color: '#ffd0a0', opacity: 0.0}; LOOK_BG.rbxeve = '#3a2a40';
LOOK_GRADE.rbxeve = {ky: [0.0, 0.05, 0.18, 0.45, 0.72, 0.9, 0.99], sat: [1.0, 1.1, 1.0], tintS: [0.016, 0.004], tintM: [-0.004, 0.004], tintH: [-0.012, 0.006], vig: [0.26, 0.5]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxeve = {vib: [0.06, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxeve = {ink: false, noise: 0.008, bloomI: 0.6, bloomT: 0.78, dof: 0.9};
// 'rbxfog': the town at night after the sirens — cold moon key, sodium-yellow street light carries the houses, ground fog, the forest a black wall.
(LOOK_LIGHT as any).rbxfog = {sun: '#9ab0f0', sunI: XV('fsun', 1.7), sunOff: [-5.4, 5.6, -10.6] as [number, number, number],
  skyFill: '#2a3a6a', groundFill: '#12141e', hemiI: XV('fhemi', 0.7), amb: '#34406a', ambI: 0.2,
  rim: '#8aa4ff', rimI: 1.2, bounce: '#3a3020', bounceI: 0.1, shadowRadius: 6};
(LOOK_FOG as any).rbxfog = {color: '#10172a', near: 30, far: 520};
LOOK_SKY.rbxfog = LOOK_SKY.day; LOOK_CHAR_TINT.rbxfog = '#dfe4ff'; LOOK_HALO.rbxfog = {color: '#ffd9a0', opacity: 0.0}; LOOK_BG.rbxfog = '#080c1a';
LOOK_GRADE.rbxfog = {ky: [0.0, 0.045, 0.16, 0.42, 0.7, 0.9, 0.995], sat: [1.05, 1.1, 1.0], tintS: [0.02, -0.006], tintM: [0.004, 0.0], tintH: [-0.004, 0.008], vig: [0.28, 0.52]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxfog = {vib: [0.1, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxfog = {ink: false, noise: 0.007, bloomI: 0.85, bloomT: 0.7, dof: 0.7};
// 'rbxwood': deep in the forest at night — almost no fill, thin cold moon shafts, thick near fog (trees fade out at ~40 m).
(LOOK_LIGHT as any).rbxwood = {sun: '#8aa0e8', sunI: XV('wsun', 1.5), sunOff: [-4, 7, -6] as [number, number, number],
  skyFill: '#22305a', groundFill: '#0c0e14', hemiI: XV('whemi', 0.55), amb: '#2a3458', ambI: 0.16,
  rim: '#9ab0ff', rimI: 1.4, bounce: '#1a1a22', bounceI: 0.05, shadowRadius: 5};
(LOOK_FOG as any).rbxwood = {color: '#0c1222', near: 6, far: 70};
LOOK_SKY.rbxwood = LOOK_SKY.day; LOOK_CHAR_TINT.rbxwood = '#d8e0ff'; LOOK_HALO.rbxwood = {color: '#ffd9a0', opacity: 0.0}; LOOK_BG.rbxwood = '#070a14';
LOOK_GRADE.rbxwood = {ky: [0.0, 0.04, 0.15, 0.4, 0.68, 0.88, 0.99], sat: [1.05, 1.1, 1.0], tintS: [0.022, -0.006], tintM: [0.004, 0.0], tintH: [-0.004, 0.006], vig: [0.32, 0.55]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxwood = {vib: [0.12, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxwood = {ink: false, noise: 0.008, bloomI: 0.8, bloomT: 0.7, dof: 0.8};
// 'rbxlamp': inside Kai's house at night (the hall): warm lamp light, the cold night through the open door.
(LOOK_LIGHT as any).rbxlamp = {sun: '#9ab0f0', sunI: 0.7, sunOff: [-5.4, 5.6, -10.6] as [number, number, number],
  skyFill: '#5a6898', groundFill: '#3a3028', hemiI: 0.5, amb: '#6a6a80', ambI: 0.2, rim: '#9ab0ff', rimI: 0.6, bounce: '#ffd9b0', bounceI: 0.25, shadowRadius: 6};
(LOOK_FOG as any).rbxlamp = {color: '#10172a', near: 40, far: 600};
LOOK_SKY.rbxlamp = LOOK_SKY.day; LOOK_CHAR_TINT.rbxlamp = '#fff0e0'; LOOK_HALO.rbxlamp = {color: '#ffd9a0', opacity: 0.0}; LOOK_BG.rbxlamp = '#080c1a';
LOOK_GRADE.rbxlamp = {ky: [0.0, 0.055, 0.19, 0.46, 0.73, 0.91, 0.995], sat: [1.03, 1.08, 1.0], tintS: [0.014, -0.002], tintM: [0.0, 0.0], tintH: [-0.002, 0.004], vig: [0.24, 0.5]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxlamp = {vib: [0.08, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxlamp = {ink: false, noise: 0.007, bloomI: 0.55, bloomT: 0.8, dof: 0.8};

// ---- 10_sleepwalk (2026-12-09). 'rbxsleep': the suburb at midnight seen far down the street (rbxnight, but the fog opens to ~380 m so the
// lit factory on the hill at the street's end reads; a little more moon + sky fill so pastel pajama crowds read in the wides).
(LOOK_LIGHT as any).rbxsleep = {...(LOOK_LIGHT as any).rbxnight, sunI: XV('wsun', 1.9), hemiI: XV('whemi', 0.95), ambI: 0.26};
(LOOK_FOG as any).rbxsleep = {color: '#1a2546', near: 60, far: 380};
// 'rbxwalk': rbxsleep with the moon in FRONT of the sleepwalkers (they walk +x): faces lit for the close example shots
(LOOK_LIGHT as any).rbxwalk = {...(LOOK_LIGHT as any).rbxsleep, sunOff: [7, 9, 6] as [number, number, number], ambI: 0.3};
(LOOK_FOG as any).rbxwalk = (LOOK_FOG as any).rbxsleep;
LOOK_SKY.rbxsleep = LOOK_SKY.rbxnight; LOOK_CHAR_TINT.rbxsleep = LOOK_CHAR_TINT.rbxnight; LOOK_HALO.rbxsleep = LOOK_HALO.rbxnight; LOOK_BG.rbxsleep = LOOK_BG.rbxnight;
LOOK_GRADE.rbxsleep = LOOK_GRADE.rbxnight;
if (LOOK_COLOUR) LOOK_COLOUR.rbxsleep = LOOK_COLOUR.rbxnight;
(LOOK_POST as any).rbxsleep = {...(LOOK_POST as any).rbxnight};
// 'rbxmill': inside the factory at night: hanging sodium lamps (the set's own point lights), cold moonlight through the tall windows,
// haze; warm-cold contrast, bloom on the lamps and the machine.
(LOOK_LIGHT as any).rbxmill = {sun: '#9ab0f0', sunI: XV('msun', 1.2), sunOff: [-6, 9, -7] as [number, number, number],
  skyFill: '#4a5a8a', groundFill: '#3a2a20', hemiI: XV('mhemi', 0.75), amb: '#6a6a80', ambI: 0.25,
  rim: '#9ab0ff', rimI: 0.7, bounce: '#ffc890', bounceI: 0.3, shadowRadius: 8};
(LOOK_FOG as any).rbxmill = {color: '#1c1a22', near: 25, far: 140};
LOOK_SKY.rbxmill = LOOK_SKY.day; LOOK_CHAR_TINT.rbxmill = '#fff0e0'; LOOK_HALO.rbxmill = {color: '#ffd9a0', opacity: 0.0}; LOOK_BG.rbxmill = '#0c0a10';
LOOK_GRADE.rbxmill = {ky: [0.0, 0.05, 0.17, 0.43, 0.71, 0.9, 0.99], sat: [1.04, 1.08, 1.0], tintS: [0.012, -0.004], tintM: [0.004, 0.0], tintH: [-0.004, 0.006], vig: [0.22, 0.5]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxmill = {vib: [0.06, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxmill = {ink: false, noise: 0.01, bloomI: 0.7, bloomT: 0.75, dof: 1.0};
LOOK_SKY.rbxwalk = LOOK_SKY.rbxsleep; LOOK_CHAR_TINT.rbxwalk = LOOK_CHAR_TINT.rbxsleep; LOOK_HALO.rbxwalk = LOOK_HALO.rbxsleep; LOOK_BG.rbxwalk = LOOK_BG.rbxsleep;
LOOK_GRADE.rbxwalk = LOOK_GRADE.rbxsleep; if (LOOK_COLOUR) LOOK_COLOUR.rbxwalk = LOOK_COLOUR.rbxsleep; (LOOK_POST as any).rbxwalk = (LOOK_POST as any).rbxsleep;

// ---- 11_bus (2026-12-09). 'rbxbus': Pine Hollow at 3 AM: cold grey-green moon key through thick fog (near 10, far 120), almost no colour,
// the few live sodium lamps + lit windows carry the picture; deep vignette, more grain.
(LOOK_LIGHT as any).rbxbus = {sun: '#a8b8d8', sunI: XV('bsun', 1.35), sunOff: [-6, 9, -8] as [number, number, number],
  skyFill: '#3a4a60', groundFill: '#161c22', hemiI: XV('bhemi', 0.7), amb: '#4a5a6a', ambI: 0.22,
  rim: '#9ab0c8', rimI: 0.7, bounce: '#22282e', bounceI: 0.08, shadowRadius: 8};
(LOOK_FOG as any).rbxbus = {color: '#1c232a', near: 10, far: 120};
LOOK_SKY.rbxbus = LOOK_SKY.day; LOOK_CHAR_TINT.rbxbus = '#dde4ea'; LOOK_HALO.rbxbus = {color: '#ffd9a0', opacity: 0.0}; LOOK_BG.rbxbus = '#11161c';
LOOK_GRADE.rbxbus = {ky: [0.0, 0.045, 0.15, 0.39, 0.66, 0.87, 0.985], sat: [0.82, 0.86, 0.9], tintS: [0.006, 0.01], tintM: [0.0, 0.004], tintH: [-0.004, 0.004], vig: [0.3, 0.55]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxbus = {vib: [0.0, 0.04, 0.2, 0.4], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxbus = {ink: false, noise: 0.016, bloomI: 0.8, bloomT: 0.7, dof: 1.1};
// 'rbxbusin': inside a dark house at 3 AM (Eli's room, the hall): moonlight through the window, no lamps.
(LOOK_LIGHT as any).rbxbusin = {...(LOOK_LIGHT as any).rbxlamp, sunI: XV('bisun', 0.8), ambI: 0.18};
(LOOK_FOG as any).rbxbusin = {color: '#10151c', near: 30, far: 400};
LOOK_SKY.rbxbusin = LOOK_SKY.day; LOOK_CHAR_TINT.rbxbusin = '#e0e6f0'; LOOK_HALO.rbxbusin = {color: '#ffd9a0', opacity: 0.0}; LOOK_BG.rbxbusin = '#080b10';
LOOK_GRADE.rbxbusin = {...LOOK_GRADE.rbxbus}; if (LOOK_COLOUR) LOOK_COLOUR.rbxbusin = LOOK_COLOUR.rbxbus;
(LOOK_POST as any).rbxbusin = {ink: false, noise: 0.016, bloomI: 0.6, bloomT: 0.78, dof: 0.9};

// ---- 12_fly (2026-12-10). 'rbxfly': the 3 AM bus town, brighter and clearer like the reference shorts (moonlit blue, readable, fog only far away).
(LOOK_LIGHT as any).rbxfly = {...(LOOK_LIGHT as any).rbxbus, sunI: XV('fsun', 2.3), hemiI: XV('fhemi', 1.25), ambI: 0.4, skyFill: '#4a6088', rimI: 1.0, bounceI: 0.14};
(LOOK_FOG as any).rbxfly = {color: '#26324a', near: 22, far: 190};
LOOK_SKY.rbxfly = LOOK_SKY.day; LOOK_CHAR_TINT.rbxfly = '#e4ebf4'; LOOK_HALO.rbxfly = {color: '#ffd9a0', opacity: 0.0}; LOOK_BG.rbxfly = '#1a2436';
LOOK_GRADE.rbxfly = {ky: [0.0, 0.075, 0.22, 0.48, 0.74, 0.91, 0.99], sat: [0.95, 1.0, 1.0], tintS: [0.004, 0.018], tintM: [0.0, 0.006], tintH: [-0.004, 0.004], vig: [0.24, 0.5]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxfly = LOOK_COLOUR.rbxbus;
(LOOK_POST as any).rbxfly = {ink: false, noise: 0.01, bloomI: 0.9, bloomT: 0.68, dof: 0};

// ---- 13_houses (2026-12-10). 'rbxhill': Crooked Creek at midnight under a huge low moon over the hill: clear blue moonlight, readable
// like the reference shorts (no thick fog: the hill 230 m away stays visible, hazy). 'rbxmorn': the morning after, pale gold, empty.
(LOOK_LIGHT as any).rbxhill = {sun: '#b4c6ea', sunI: XV('hsun', 2.6), sunOff: [-7, 10, 6] as [number, number, number],
  skyFill: '#5068a0', groundFill: '#1a2230', hemiI: XV('hhemi', 1.35), amb: '#5a6a88', ambI: 0.42,
  rim: '#a8c0f0', rimI: 1.1, bounce: '#2a3040', bounceI: 0.14, shadowRadius: 6};
(LOOK_FOG as any).rbxhill = {color: '#2c3a5a', near: 70, far: 560};
LOOK_SKY.rbxhill = LOOK_SKY.day; LOOK_CHAR_TINT.rbxhill = '#e8eef8'; LOOK_HALO.rbxhill = {color: '#ffd9a0', opacity: 0.0}; LOOK_BG.rbxhill = '#1c2840';
LOOK_GRADE.rbxhill = {ky: [0.0, 0.08, 0.23, 0.5, 0.76, 0.92, 0.99], sat: [1.0, 1.05, 1.0], tintS: [0.004, 0.02], tintM: [0.0, 0.006], tintH: [-0.002, 0.004], vig: [0.22, 0.5]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxhill = {vib: [0.0, 0.06, 0.24, 0.45], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxhill = {ink: false, noise: 0.01, bloomI: 0.95, bloomT: 0.66, dof: 0};
(LOOK_LIGHT as any).rbxmorn = {sun: '#ffe0b8', sunI: XV('msun', 3.4), sunOff: [10, 5, -6] as [number, number, number],
  skyFill: '#a8b8d0', groundFill: '#4a4638', hemiI: 1.3, amb: '#b0b0b8', ambI: 0.4, rim: '#ffe8c8', rimI: 0.8, bounce: '#6a5a48', bounceI: 0.2, shadowRadius: 6};
(LOOK_FOG as any).rbxmorn = {color: '#c8c0c0', near: 60, far: 520};
LOOK_SKY.rbxmorn = LOOK_SKY.day; LOOK_CHAR_TINT.rbxmorn = '#fff6ee'; LOOK_HALO.rbxmorn = {color: '#ffe0c0', opacity: 0.0}; LOOK_BG.rbxmorn = '#d8c8c0';
LOOK_GRADE.rbxmorn = {ky: [0.0, 0.08, 0.235, 0.5, 0.76, 0.92, 0.99], sat: [0.95, 1.0, 0.96], tintS: [0.008, 0.004], tintM: [0.0, 0.004], tintH: [-0.006, 0.006], vig: [0.16, 0.42]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxmorn = {vib: [0.0, 0.06, 0.26, 0.45], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxmorn = {ink: false, noise: 0.008, bloomI: 0.4, bloomT: 0.86, dof: 0};

// ---- 14_snowglobe (2026-12-11). 'rbxsnow': inside the snow globe, a bright overcast winter morning: soft high key, big sky fill,
// snow bounce from below, a pale haze that turns the glass sky white. 'rbxroom': outside the glass, the giant kid's bedroom:
// warm lamp key from the left, cool window fill, dark warm haze far away.
(LOOK_LIGHT as any).rbxsnow = {sun: '#fff2e2', sunI: XV('ssun', 2.4), sunOff: [-6, 10, -5] as [number, number, number],
  skyFill: '#dbe6f4', groundFill: '#b8c2d0', hemiI: XV('shemi', 1.55), amb: '#c8d4e4', ambI: 0.42, rim: '#e8f0ff', rimI: 0.7, bounce: '#dfe6f0', bounceI: 0.35, shadowRadius: 9};
(LOOK_FOG as any).rbxsnow = {color: '#d6dee8', near: 45, far: 300};
LOOK_SKY.rbxsnow = LOOK_SKY.day; LOOK_CHAR_TINT.rbxsnow = '#f4f6fa'; LOOK_HALO.rbxsnow = {color: '#ffffff', opacity: 0.0}; LOOK_BG.rbxsnow = '#d2dae6';
LOOK_GRADE.rbxsnow = {ky: [0.0, 0.07, 0.22, 0.48, 0.74, 0.9, 0.975], sat: [1.0, 1.06, 0.98], tintS: [0.0, 0.012], tintM: [0.0, 0.004], tintH: [-0.002, 0.004], vig: [0.14, 0.42]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxsnow = {vib: [0.04, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxsnow = {ink: false, noise: 0.008, bloomI: 0.7, bloomT: 0.82, dof: 0};
(LOOK_LIGHT as any).rbxroom = {sun: '#ffd8a8', sunI: XV('rsun', 2.8), sunOff: [-8, 7, 5] as [number, number, number],
  skyFill: '#a8b8d0', groundFill: '#4a3020', hemiI: XV('rhemi', 1.0), amb: '#8a7a70', ambI: 0.35, rim: '#c8dcff', rimI: 1.3, bounce: '#8a5a3a', bounceI: 0.3, shadowRadius: 6};
(LOOK_FOG as any).rbxroom = {color: '#3a2c26', near: 1400, far: 9000};
LOOK_SKY.rbxroom = LOOK_SKY.day; LOOK_CHAR_TINT.rbxroom = '#fff4ea'; LOOK_HALO.rbxroom = {color: '#ffe0c0', opacity: 0.0}; LOOK_BG.rbxroom = '#2a201c';
LOOK_GRADE.rbxroom = {ky: [0.0, 0.06, 0.2, 0.46, 0.73, 0.9, 0.985], sat: [1.0, 1.05, 1.0], tintS: [0.006, 0.0], tintM: [0.004, 0.0], tintH: [-0.002, 0.004], vig: [0.24, 0.5]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxroom = {vib: [0.04, 0.08, 0.28, 0.48], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxroom = {ink: false, noise: 0.01, bloomI: 0.8, bloomT: 0.75, dof: 0};

// ---- 14_snowglobe (2026-12-11) more: 'rbxsnowfar' = rbxsnow with the haze pushed far out (the giant's face / finger behind the glass
// must read); 'rbxsnownight' = the globe town at night: cool moon key on the snow, deep blue fill, warm windows + Christmas lights carry it;
// 'rbxoffice' = the mayor's office (a small warm room: soft warm fill, the room's own lamps do the rest).
(LOOK_LIGHT as any).rbxsnowfar = {...(LOOK_LIGHT as any).rbxsnow};
(LOOK_FOG as any).rbxsnowfar = {color: '#d6dee8', near: 260, far: 2600};
LOOK_SKY.rbxsnowfar = LOOK_SKY.rbxsnow; LOOK_CHAR_TINT.rbxsnowfar = LOOK_CHAR_TINT.rbxsnow; LOOK_HALO.rbxsnowfar = LOOK_HALO.rbxsnow; LOOK_BG.rbxsnowfar = LOOK_BG.rbxsnow;
LOOK_GRADE.rbxsnowfar = LOOK_GRADE.rbxsnow; if (LOOK_COLOUR) LOOK_COLOUR.rbxsnowfar = LOOK_COLOUR.rbxsnow; (LOOK_POST as any).rbxsnowfar = {...(LOOK_POST as any).rbxsnow};
(LOOK_LIGHT as any).rbxsnownight = {sun: '#a8c0ff', sunI: XV('snsun', 1.35), sunOff: [-6, 10, -5] as [number, number, number],
  skyFill: '#4a62a8', groundFill: '#2a3458', hemiI: XV('snhemi', 0.95), amb: '#5a6caa', ambI: 0.26, rim: '#9ab8ff', rimI: 0.8, bounce: '#3a4670', bounceI: 0.18, shadowRadius: 8};
(LOOK_FOG as any).rbxsnownight = {color: '#1e2a4c', near: 40, far: 240};
LOOK_SKY.rbxsnownight = LOOK_SKY.day; LOOK_CHAR_TINT.rbxsnownight = '#e4ebff'; LOOK_HALO.rbxsnownight = {color: '#ffd9a0', opacity: 0.0}; LOOK_BG.rbxsnownight = '#131c38';
LOOK_GRADE.rbxsnownight = {ky: [0.0, 0.05, 0.17, 0.42, 0.7, 0.89, 0.99], sat: [1.05, 1.08, 1.0], tintS: [0.02, -0.004], tintM: [0.006, 0.0], tintH: [-0.006, 0.006], vig: [0.22, 0.5]};
if (LOOK_COLOUR) LOOK_COLOUR.rbxsnownight = {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).rbxsnownight = {ink: false, noise: 0.012, bloomI: 0.85, bloomT: 0.7, dof: 0};
(LOOK_LIGHT as any).rbxoffice = {sun: '#ffe6c8', sunI: XV('osun', 0.5), sunOff: [-3, 10, 6] as [number, number, number],
  skyFill: '#f0dcc0', groundFill: '#6a4a30', hemiI: XV('ohemi', 1.1), amb: '#c8a888', ambI: 0.4, rim: '#dfe8f6', rimI: 0.5, bounce: '#8a5a3a', bounceI: 0.3, shadowRadius: 5};
(LOOK_FOG as any).rbxoffice = {color: '#3a2c22', near: 60, far: 200};
LOOK_SKY.rbxoffice = LOOK_SKY.day; LOOK_CHAR_TINT.rbxoffice = '#fff4ea'; LOOK_HALO.rbxoffice = {color: '#ffe0c0', opacity: 0.0}; LOOK_BG.rbxoffice = '#2a201c';
LOOK_GRADE.rbxoffice = LOOK_GRADE.rbxroom; if (LOOK_COLOUR) LOOK_COLOUR.rbxoffice = LOOK_COLOUR.rbxroom; (LOOK_POST as any).rbxoffice = {...(LOOK_POST as any).rbxroom};

// ---- 15_snowmen (2026-12-12) HOLLYRIDGE. 'hrday': a real winter day on Holly Lane - low pale sun through thin cloud (soft, long shadows),
// big cold sky fill, snow bounce; haze opens to ~420 m so the street reads end to end. 'hrdawn': first light, cold pink-gold low sun.
// 'hrdusk': blue hour, the last orange in the west, windows + Christmas lights start to glow. 'hrnight': moonlit snow, deep navy fill,
// warm windows / lamps / bulbs carry it. 'hrroom': inside a kid's bedroom at night (lamp + window moonlight).
(LOOK_LIGHT as any).hrday = {sun: '#fff0dc', sunI: XV('hdsun', 2.9), sunOff: [-8, 6.5, -6] as [number, number, number],
  skyFill: '#d4e2f2', groundFill: '#b4bfcd', hemiI: XV('hdhemi', 1.45), amb: '#c4d0e2', ambI: 0.38, rim: '#eef4ff', rimI: 0.8, bounce: '#dfe6f0', bounceI: 0.35, shadowRadius: 7};
(LOOK_FOG as any).hrday = {color: '#cfd9e6', near: 70, far: 420};
LOOK_SKY.hrday = LOOK_SKY.day; LOOK_CHAR_TINT.hrday = '#f6f8fc'; LOOK_HALO.hrday = {color: '#ffffff', opacity: 0.0}; LOOK_BG.hrday = '#cdd8e6';
LOOK_GRADE.hrday = {ky: [0.0, 0.065, 0.21, 0.47, 0.73, 0.9, 0.975], sat: [1.0, 1.06, 0.98], tintS: [0.0, 0.014], tintM: [0.0, 0.004], tintH: [-0.002, 0.004], vig: [0.16, 0.44]};
if (LOOK_COLOUR) LOOK_COLOUR.hrday = {vib: [0.04, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).hrday = {ink: false, noise: 0.008, bloomI: 0.6, bloomT: 0.84, dof: 0};
(LOOK_LIGHT as any).hrdawn = {sun: '#ffc89a', sunI: XV('hwsun', 3.0), sunOff: [9, 3.0, -7] as [number, number, number],
  skyFill: '#b8c4e0', groundFill: '#9aa2b8', hemiI: XV('hwhemi', 1.2), amb: '#b0b4cc', ambI: 0.34, rim: '#ffd8c0', rimI: 1.0, bounce: '#d8d0d8', bounceI: 0.3, shadowRadius: 7};
(LOOK_FOG as any).hrdawn = {color: '#d8c4c8', near: 60, far: 380};
LOOK_SKY.hrdawn = LOOK_SKY.day; LOOK_CHAR_TINT.hrdawn = '#fff4ee'; LOOK_HALO.hrdawn = {color: '#ffe0c0', opacity: 0.0}; LOOK_BG.hrdawn = '#e0ccc8';
LOOK_GRADE.hrdawn = {ky: [0.0, 0.07, 0.22, 0.48, 0.74, 0.91, 0.985], sat: [1.0, 1.06, 0.96], tintS: [0.008, 0.008], tintM: [0.002, 0.002], tintH: [-0.006, 0.006], vig: [0.18, 0.44]};
if (LOOK_COLOUR) LOOK_COLOUR.hrdawn = {vib: [0.02, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).hrdawn = {ink: false, noise: 0.008, bloomI: 0.6, bloomT: 0.82, dof: 0};
(LOOK_LIGHT as any).hrdusk = {sun: '#ff9c6a', sunI: XV('husun', 1.6), sunOff: [-9, 2.2, -6] as [number, number, number],
  skyFill: '#5a6aa8', groundFill: '#3a4266', hemiI: XV('huhemi', 1.0), amb: '#6a72a8', ambI: 0.3, rim: '#ffb890', rimI: 0.9, bounce: '#4a5278', bounceI: 0.22, shadowRadius: 8};
(LOOK_FOG as any).hrdusk = {color: '#4a5482', near: 50, far: 320};
LOOK_SKY.hrdusk = LOOK_SKY.day; LOOK_CHAR_TINT.hrdusk = '#f0ecff'; LOOK_HALO.hrdusk = {color: '#ffd0a0', opacity: 0.0}; LOOK_BG.hrdusk = '#3a4472';
LOOK_GRADE.hrdusk = {ky: [0.0, 0.055, 0.18, 0.44, 0.71, 0.89, 0.99], sat: [1.04, 1.08, 1.0], tintS: [0.016, -0.002], tintM: [0.004, 0.0], tintH: [-0.006, 0.006], vig: [0.2, 0.48]};
if (LOOK_COLOUR) LOOK_COLOUR.hrdusk = {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).hrdusk = {ink: false, noise: 0.01, bloomI: 0.85, bloomT: 0.72, dof: 0};
(LOOK_LIGHT as any).hrnight = {sun: '#a8c0ff', sunI: XV('hnsun', 1.3), sunOff: [-6, 9, -7] as [number, number, number],
  skyFill: '#4a5ea0', groundFill: '#283256', hemiI: XV('hnhemi', 0.9), amb: '#5466a4', ambI: 0.25, rim: '#9ab8ff', rimI: 0.85, bounce: '#3a4670', bounceI: 0.18, shadowRadius: 8};
(LOOK_FOG as any).hrnight = {color: '#18223f', near: 45, far: 260};
LOOK_SKY.hrnight = LOOK_SKY.day; LOOK_CHAR_TINT.hrnight = '#e4ebff'; LOOK_HALO.hrnight = {color: '#ffd9a0', opacity: 0.0}; LOOK_BG.hrnight = '#0e1530';
LOOK_GRADE.hrnight = {ky: [0.0, 0.05, 0.17, 0.42, 0.7, 0.89, 0.99], sat: [1.05, 1.08, 1.0], tintS: [0.02, -0.004], tintM: [0.006, 0.0], tintH: [-0.006, 0.006], vig: [0.22, 0.5]};
if (LOOK_COLOUR) LOOK_COLOUR.hrnight = {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).hrnight = {ink: false, noise: 0.012, bloomI: 0.9, bloomT: 0.68, dof: 0};
(LOOK_LIGHT as any).hrroom = {sun: '#9ab0ff', sunI: XV('hrsun', 0.7), sunOff: [0, 6, -8] as [number, number, number],
  skyFill: '#c8a888', groundFill: '#4a3424', hemiI: XV('hrhemi', 0.75), amb: '#8a7464', ambI: 0.3, rim: '#a8c0ff', rimI: 0.9, bounce: '#6a4a30', bounceI: 0.25, shadowRadius: 5};
(LOOK_FOG as any).hrroom = {color: '#1a1820', near: 60, far: 240};
LOOK_SKY.hrroom = LOOK_SKY.day; LOOK_CHAR_TINT.hrroom = '#fff2e4'; LOOK_HALO.hrroom = {color: '#ffd9a0', opacity: 0.0}; LOOK_BG.hrroom = '#1a1820';
LOOK_GRADE.hrroom = LOOK_GRADE.rbxroom; if (LOOK_COLOUR) LOOK_COLOUR.hrroom = LOOK_COLOUR.rbxroom; (LOOK_POST as any).hrroom = {...(LOOK_POST as any).rbxroom, dof: 0};

// ---- 16_glasstown (2026-12-13) CLEARWATER. 'gtday': a clear summer noon on a glass town over the sea - high white sun, deep blue sky fill,
// and the SEA under the glass lights everything from below (aqua ground fill + an aqua bounce from under the street). Haze only far out.
// 'gtroom': the glass-floor kitchen (window daylight, warm room, the same aqua light coming up through the floor).
(LOOK_LIGHT as any).gtday = {sun: '#fff6e8', sunI: XV('gsun', 3.9), sunOff: [-5, 12, 4.5] as [number, number, number],
  skyFill: '#a8ccf2', groundFill: '#86d6dc', hemiI: XV('ghemi', 1.3), amb: '#e4eef4', ambI: 0.3, rim: '#fff4e8', rimI: 0.75, bounce: '#8adce6', bounceI: 0.5, shadowRadius: 6};
(LOOK_FOG as any).gtday = {color: '#cfe4f0', near: 260, far: 1800};
LOOK_SKY.gtday = LOOK_SKY.day; LOOK_CHAR_TINT.gtday = '#fffaf4'; LOOK_HALO.gtday = {color: '#ffffff', opacity: 0.0}; LOOK_BG.gtday = '#cfe4f0';
LOOK_GRADE.gtday = {ky: [0.0, 0.065, 0.215, 0.48, 0.75, 0.915, 0.99], sat: [1.06, 1.14, 1.0], tintS: [-0.004, 0.006], tintM: [0.002, 0.0], tintH: [-0.006, 0.004], vig: [0.14, 0.42]};
if (LOOK_COLOUR) LOOK_COLOUR.gtday = {vib: [0.16, 0.1, 0.3, 0.5], hue: [0.0, 0.0, 0.0, 0.0], hue2: [0.0, 0.95]};
(LOOK_POST as any).gtday = {ink: false, noise: 0.004, bloomI: 0.35, bloomT: 0.86, dof: 0};
(LOOK_LIGHT as any).gtroom = {sun: '#fff2e0', sunI: XV('grsun', 3.2), sunOff: [-3, 12, -6] as [number, number, number],
  skyFill: '#c8dcf0', groundFill: '#7ccdd6', hemiI: XV('grhemi', 1.2), amb: '#f0e8dc', ambI: 0.36, rim: '#fff0dc', rimI: 0.6, bounce: '#86d6e0', bounceI: 0.55, shadowRadius: 5};
(LOOK_FOG as any).gtroom = {color: '#cfe4f0', near: 260, far: 1800};
LOOK_SKY.gtroom = LOOK_SKY.day; LOOK_CHAR_TINT.gtroom = '#fff8f0'; LOOK_HALO.gtroom = {color: '#ffffff', opacity: 0.0}; LOOK_BG.gtroom = '#cfe4f0';
LOOK_GRADE.gtroom = LOOK_GRADE.gtday; if (LOOK_COLOUR) LOOK_COLOUR.gtroom = LOOK_COLOUR.gtday; (LOOK_POST as any).gtroom = {...(LOOK_POST as any).gtday, ao: XV('gao', 0)};   // AO off in the kitchen: at table range its 0.9 m kernel striped the table top (row noise 0.30 -> 0.02)

// ---- 17_papertown (2026-12-15) THE PAPER TOWN. Paper wants soft, broad light: a big sky fill, warm paper bounce from the ground, soft shadows.
// 'ptday' afternoon (town life), 'ptdusk' the storm coming at sunset (the hook), 'ptnight' moonlit with glowing paper lanterns and windows,
// 'ptstorm' under the black clouds in the rain (dim, cool, low contrast, rain haze), 'ptroom' the Folder's workshop (desk lamp), 'ptmorn' the sun after.
const PT = (k: string, L: any, fog: [string, number, number], bg: string, tint: string, grade: any, post: any) => {
  (LOOK_LIGHT as any)[k] = L; (LOOK_FOG as any)[k] = {color: fog[0], near: fog[1], far: fog[2]}; (LOOK_SKY as any)[k] = LOOK_SKY.day; (LOOK_CHAR_TINT as any)[k] = tint;
  (LOOK_HALO as any)[k] = {color: '#ffffff', opacity: 0.0}; (LOOK_BG as any)[k] = bg; (LOOK_GRADE as any)[k] = grade; if (LOOK_COLOUR) (LOOK_COLOUR as any)[k] = LOOK_COLOUR.gtday; (LOOK_POST as any)[k] = post; };
const PTG = (vig: number, sat = 1.04): any => ({ky: [0.0, 0.06, 0.2, 0.47, 0.74, 0.91, 0.99], sat: [sat, sat + 0.05, 1.0], tintS: [0.0, 0.004], tintM: [0.002, 0.0], tintH: [-0.002, 0.002], vig: [vig, 0.45]});
PT('ptday', {sun: '#fff2dc', sunI: XV('psun', 3.3), sunOff: [-6, 11, 5] as [number, number, number], skyFill: '#b6cdea', groundFill: '#d8ccb0', hemiI: XV('phemi', 1.25), amb: '#f2ece2', ambI: 0.3,
  rim: '#fff0dc', rimI: 0.6, bounce: '#f0e0c4', bounceI: 0.45, shadowRadius: 7}, ['#d6e0e8', 240, 1700], '#d6e0e8', '#fff8f0', PTG(0.14), {ink: false, noise: 0.004, bloomI: 0.35, bloomT: 0.86, dof: 1});
PT('ptdusk', {sun: '#ffb27a', sunI: XV('pdsun', 2.6), sunOff: [-10, 4.2, -5] as [number, number, number], skyFill: '#8c8cbc', groundFill: '#a88a74', hemiI: XV('pdhemi', 1.0), amb: '#c8aaa4', ambI: 0.3,
  rim: '#ffc890', rimI: 1.0, bounce: '#e8b890', bounceI: 0.35, shadowRadius: 7}, ['#a898a8', 160, 1300], '#a898a8', '#fff0e4', PTG(0.2, 1.06), {ink: false, noise: 0.006, bloomI: 0.5, bloomT: 0.8, dof: 1});
PT('ptnight', {sun: '#a8bcff', sunI: XV('pnsun', 1.25), sunOff: [5, 10, -8] as [number, number, number], skyFill: '#3c4c84', groundFill: '#3a3440', hemiI: XV('pnhemi', 0.75), amb: '#4c5c8c', ambI: 0.3,
  rim: '#8aa8ff', rimI: 0.9, bounce: '#ffb070', bounceI: 0.2, shadowRadius: 6}, ['#141c34', 50, 700], '#141c34', '#e8ecff', PTG(0.24), {ink: false, noise: 0.01, bloomI: 0.85, bloomT: 0.7, dof: 1});
PT('ptstorm', {sun: '#a4b0c6', sunI: XV('pssun', 0.95), sunOff: [4, 12, -6] as [number, number, number], skyFill: '#5a667e', groundFill: '#34363e', hemiI: XV('pshemi', 0.95), amb: '#5c6678', ambI: 0.36,
  rim: '#a0b4d4', rimI: 0.65, bounce: '#ffb070', bounceI: 0.16, shadowRadius: 9}, ['#2c333f', 30, 420], '#2c333f', '#e8ecf4', PTG(0.26, 0.96), {ink: false, noise: 0.012, bloomI: 0.7, bloomT: 0.72, dof: 1});
PT('ptroom', {sun: '#9ab0d8', sunI: XV('prsun', 0.7), sunOff: [3, 9, -6] as [number, number, number], skyFill: '#7a849c', groundFill: '#5a4434', hemiI: XV('prhemi', 0.55), amb: '#a08468', ambI: 0.3,
  rim: '#9ab0d8', rimI: 0.5, bounce: '#ffb070', bounceI: 0.3, shadowRadius: 5}, ['#1a1a22', 60, 260], '#1a1a22', '#fff2e4', PTG(0.26), {ink: false, noise: 0.01, bloomI: 0.6, bloomT: 0.75, dof: 1});
PT('ptmorn', {sun: '#ffdcae', sunI: XV('pmsun', 3.6), sunOff: [11, 5.5, -4] as [number, number, number], skyFill: '#a8c4e8', groundFill: '#e8d2b4', hemiI: XV('pmhemi', 1.2), amb: '#f4e8dc', ambI: 0.3,
  rim: '#fff0d4', rimI: 0.8, bounce: '#ffe0c0', bounceI: 0.45, shadowRadius: 7}, ['#f0e2d4', 220, 1500], '#f0e2d4', '#fff6ea', PTG(0.16, 1.06), {ink: false, noise: 0.004, bloomI: 0.5, bloomT: 0.82, dof: 1});

// ---- 18_rectangle (2026-12-15) MAPLE FALLS in late October. The key light at night comes from the south sky, where the RECTANGLE hangs
// (the Rectangle adds its own blue-white light when it is on: this is the cool moon/sky base). No lens blur anywhere (dof 0).
// 'rcnight' night street (warm windows + lamps against the cold sky), 'rcmorn' breakfast (low gold sun, cool shade), 'rcday' the wedding
// (clear autumn afternoon), 'rcroom' interiors (warm lamps), 'rcblue' the dinner room when it turns blue (screen-light key).
const RCG = (vig: number, sat = 1.04, cool = 0): any => ({ky: [0.0, 0.055, 0.19, 0.45, 0.72, 0.9, 0.99], sat: [sat, sat + 0.05, 1.0], tintS: [cool * 0.02, 0.004 - cool * 0.006], tintM: [0.002, 0.0], tintH: [-0.004, 0.004], vig: [vig, 0.46]});
PT('rcnight', {sun: '#9ab4ff', sunI: XV('rnsun', 1.5), sunOff: [0, 6, -11] as [number, number, number], skyFill: '#3a4c84', groundFill: '#2a2e3a', hemiI: XV('rnhemi', 1.0), amb: '#4a5a8c', ambI: 0.26,
  rim: '#9ab8ff', rimI: 0.9, bounce: '#ffb070', bounceI: 0.18, shadowRadius: 7}, ['#1c2640', 28, 330], '#0c1224', '#e6ecff', RCG(0.24, 1.05, 1), {ink: false, noise: 0.01, bloomI: 0.9, bloomT: 0.7, dof: 0});
PT('rcmorn', {sun: '#ffd6a0', sunI: XV('rmsun', 3.4), sunOff: [10, 4.2, 6] as [number, number, number], skyFill: '#a8c0e0', groundFill: '#b8a888', hemiI: XV('rmhemi', 1.15), amb: '#e8e0d4', ambI: 0.3,
  rim: '#ffe0b8', rimI: 0.8, bounce: '#e8c8a0', bounceI: 0.4, shadowRadius: 7}, ['#d8dce4', 60, 620], '#d8dce4', '#fff6ec', RCG(0.16, 1.06), {ink: false, noise: 0.004, bloomI: 0.45, bloomT: 0.84, dof: 0});
PT('rcday', {sun: '#fff0d8', sunI: XV('rdsun', 3.6), sunOff: [-6, 10, 5] as [number, number, number], skyFill: '#a8c4ea', groundFill: '#a8a07a', hemiI: XV('rdhemi', 1.25), amb: '#f0ece4', ambI: 0.3,
  rim: '#fff0dc', rimI: 0.6, bounce: '#e8d8b0', bounceI: 0.4, shadowRadius: 6}, ['#c8d8e8', 110, 900], '#c8d8e8', '#fffaf2', RCG(0.14, 1.08), {ink: false, noise: 0.004, bloomI: 0.35, bloomT: 0.86, dof: 0});
PT('rcroom', {sun: '#9ab0d8', sunI: XV('rrsun', 0.6), sunOff: [3, 9, -6] as [number, number, number], skyFill: '#c8a888', groundFill: '#4a3424', hemiI: XV('rrhemi', 0.7), amb: '#8a7464', ambI: 0.3,
  rim: '#ffd8a8', rimI: 0.7, bounce: '#6a4a30', bounceI: 0.3, shadowRadius: 5}, ['#1a1820', 60, 260], '#1a1820', '#fff2e4', RCG(0.24), {ink: false, noise: 0.01, bloomI: 0.6, bloomT: 0.75, dof: 0});
PT('rcblue', {sun: '#a8c8ff', sunI: XV('rbsun', 2.4), sunOff: [0, 8, -6] as [number, number, number], skyFill: '#5a78c0', groundFill: '#1a2238', hemiI: XV('rbhemi', 0.8), amb: '#4a64a8', ambI: 0.3,
  rim: '#c8dcff', rimI: 1.0, bounce: '#3a4a7a', bounceI: 0.25, shadowRadius: 5}, ['#101830', 60, 260], '#101830', '#dce8ff', RCG(0.26, 1.0, 1), {ink: false, noise: 0.01, bloomI: 0.8, bloomT: 0.7, dof: 0});

// ---- 19_tuesday (2026-12-15) SOL VISTA: a bright, warm, sunny seaside comedy. No lens blur (dof 0). 'tuday' plaza/beach midday sun,
// 'tumorn' golden morning (the calendar, the dog), 'tuin' interiors (warm daylight through windows), 'tunight' blue night, 'tustorm' Wednesday's mistakes cloud.
const TUG = (vig: number, sat = 1.08): any => ({ky: [0.0, 0.05, 0.19, 0.46, 0.74, 0.91, 0.99], sat: [sat, sat + 0.06, 1.0], tintS: [0.0, 0.004], tintM: [0.002, 0.0], tintH: [-0.003, 0.003], vig: [vig, 0.46]});
PT('tuday', {sun: '#fff2dc', sunI: XV('tdsun', 3.8), sunOff: [-7, 11, 9] as [number, number, number], skyFill: '#9cc4f0', groundFill: '#d8c8a4', hemiI: XV('tdhemi', 1.3), amb: '#f4efe6', ambI: 0.3,
  rim: '#fff4e0', rimI: 0.7, bounce: '#f0d8b0', bounceI: 0.45, shadowRadius: 5}, ['#cfe2f4', 160, 1300], '#cfe2f4', '#fffaf2', TUG(0.13, 1.1), {ink: false, noise: 0.003, bloomI: 0.35, bloomT: 0.86, dof: 0});
PT('tumorn', {sun: '#ffd8a8', sunI: XV('tmsun', 3.5), sunOff: [-10, 5, 8] as [number, number, number], skyFill: '#a8c4e8', groundFill: '#e8d2b0', hemiI: XV('tmhemi', 1.2), amb: '#f6eadc', ambI: 0.3,
  rim: '#ffe4bc', rimI: 0.9, bounce: '#f0d0a8', bounceI: 0.45, shadowRadius: 6}, ['#e8dccc', 140, 1100], '#e8dccc', '#fff6ea', TUG(0.15, 1.08), {ink: false, noise: 0.004, bloomI: 0.45, bloomT: 0.84, dof: 0});
PT('tuin', {sun: '#fff0d8', sunI: XV('tisun', 1.6), sunOff: [-4, 7, 6] as [number, number, number], skyFill: '#d8d0c0', groundFill: '#b89878', hemiI: XV('tihemi', 1.05), amb: '#f4e8d8', ambI: 0.38,
  rim: '#fff0d8', rimI: 0.6, bounce: '#e8c8a0', bounceI: 0.45, shadowRadius: 5}, ['#e8e0d4', 60, 300], '#e8e0d4', '#fff6ec', TUG(0.16, 1.08), {ink: false, noise: 0.004, bloomI: 0.4, bloomT: 0.84, dof: 0});
PT('tunight', {sun: '#a8bcff', sunI: XV('tnsun', 1.4), sunOff: [5, 10, -8] as [number, number, number], skyFill: '#3c4c84', groundFill: '#3a3440', hemiI: XV('tnhemi', 0.8), amb: '#4c5c8c', ambI: 0.3,
  rim: '#8aa8ff', rimI: 0.9, bounce: '#ffb070', bounceI: 0.2, shadowRadius: 6}, ['#141c34', 60, 900], '#141c34', '#e8ecff', TUG(0.22, 1.04), {ink: false, noise: 0.008, bloomI: 0.85, bloomT: 0.7, dof: 0});
PT('tustorm', {sun: '#d0c8dc', sunI: XV('tssun', 1.9), sunOff: [8, 16, 3] as [number, number, number], skyFill: '#74748e', groundFill: '#4a4450', hemiI: XV('tshemi', 1.2), amb: '#7a7890', ambI: 0.4,
  rim: '#c8b8ff', rimI: 0.8, bounce: '#e0a070', bounceI: 0.2, shadowRadius: 8}, ['#4a4a60', 80, 900], '#4a4a60', '#eeeaff', TUG(0.22, 1.02), {ink: false, noise: 0.008, bloomI: 0.6, bloomT: 0.74, dof: 0});
// ---- 22_haunted (2026-12-20) WILLOW CREEK in Thanksgiving week: 'hhday' crisp late-autumn afternoon (low amber sun, long shadows, a little haze),
// 'hhin' Leo's house by day (warm window light, cosy), 'hhdusk' the yard sale / Thanksgiving evening (sunset orange, warm lamps).
PT('hhday', {sun: '#ffd2a0', sunI: XV('hhsun', 3.4), sunOff: [-9, 6, 8] as [number, number, number], skyFill: '#a8c0e0', groundFill: '#d8b888', hemiI: XV('hhhemi', 1.15), amb: '#f4e4d0', ambI: 0.3,
  rim: '#ffd8a8', rimI: 0.9, bounce: '#f0c890', bounceI: 0.45, shadowRadius: 6}, ['#e8d8c4', 150, 1100], '#e8d8c4', '#fff4e4', TUG(0.15, 1.1), {ink: false, noise: 0.004, bloomI: 0.45, bloomT: 0.84, dof: 0});
PT('hhin', {sun: '#ffe6c4', sunI: XV('hhisun', 1.7), sunOff: [-4, 7, 6] as [number, number, number], skyFill: '#dcd0bc', groundFill: '#b89070', hemiI: XV('hhihemi', 1.05), amb: '#f4e4d0', ambI: 0.38,
  rim: '#ffe8c8', rimI: 0.6, bounce: '#e8c098', bounceI: 0.45, shadowRadius: 5}, ['#e8dccc', 60, 300], '#e8dccc', '#fff4e8', TUG(0.16, 1.1), {ink: false, noise: 0.004, bloomI: 0.42, bloomT: 0.84, dof: 0, ao: XV('hhiao', 0.12)});   // AO low: the 0.9 m AO blotched the walls purple in close-ups
PT('hhdusk', {sun: '#ffa868', sunI: XV('hhdsun', 2.6), sunOff: [-12, 3.5, 6] as [number, number, number], skyFill: '#8a8ab8', groundFill: '#b07a5a', hemiI: XV('hhdhemi', 1.0), amb: '#e8c0a8', ambI: 0.32,
  rim: '#ffb878', rimI: 1.0, bounce: '#f0a070', bounceI: 0.4, shadowRadius: 7}, ['#d8a890', 120, 1000], '#d8a890', '#fff0e0', TUG(0.18, 1.1), {ink: false, noise: 0.005, bloomI: 0.6, bloomT: 0.8, dof: 0, ao: XV('hhdao', 0.15)});

// ---- 23_weather (2026-12-22) SUNNY SHORES, THE WEATHER MAN: 'wmday' bright summer noon by the lake (crisp sun, blue sky, long view),
// 'wmstudio' the Channel 4 studio (bright soft key from the lighting grid), 'wmstorm' a dark storm (Wendy angry: cold grey light),
// 'wmsnow' blizzard / Canada (flat white overcast), 'wmdusk' the Fourth of July evening (golden), 'wmwater' under the flood (blue-green, short fog).
PT('wmday', {sun: '#fff1dc', sunI: XV('wdsun', 3.9), sunOff: [-8, 12, -7] as [number, number, number], skyFill: '#9cc4f0', groundFill: '#c8c8a0', hemiI: XV('wdhemi', 1.4), amb: '#f4f0e8', ambI: 0.34,   // 2026-12-23: sun to the SOUTH (z<0) - the north-side house fronts (Grandma's porch) were back-lit / grey
  rim: '#fff4e0', rimI: 0.7, bounce: '#e8e0b8', bounceI: 0.4, shadowRadius: 5}, ['#cfe2f4', 220, 1600], '#cfe2f4', '#fffaf2', TUG(0.12, 1.12), {ink: false, noise: 0.003, bloomI: 0.35, bloomT: 0.86, dof: 0});
PT('wmstudio', {sun: '#fff6ea', sunI: XV('wssun', 2.6), sunOff: [-3, 8, 6] as [number, number, number], skyFill: '#eef0f8', groundFill: '#7a84a8', hemiI: XV('wshemi', 1.4), amb: '#f4f4f8', ambI: 0.5,   // 2026-12-23 (user: "the lighting"): studio wide was 36% crushed black -> bright TV-studio light
  rim: '#cfe0ff', rimI: 1.3, bounce: '#c8d0e8', bounceI: 0.55, shadowRadius: 6}, ['#2a3256', 40, 200], '#2a3256', '#fff8f0', TUG(0.08, 1.1), {ink: false, noise: 0.003, bloomI: 0.2, bloomT: 0.93, dof: 0, ao: XV('wsao', 0.12)});
PT('wmstorm', {sun: '#dce4f2', sunI: XV('wtsun', 2.5), sunOff: [-6, 14, -5] as [number, number, number], skyFill: '#8e98aa', groundFill: '#5c6068', hemiI: XV('wthemi', 1.65), amb: '#8e94a4', ambI: 0.55,   // 2026-12-23: storm frames measured mean luma 15-45 (near black) -> brighter cold grey; sun to the south like wmday
  rim: '#c8d8ff', rimI: 0.9, bounce: '#6e6e74', bounceI: 0.3, shadowRadius: 8}, ['#6c7484', 110, 1000], '#6c7484', '#eef2ff', TUG(0.16, 1.0), {ink: false, noise: 0.006, bloomI: 0.6, bloomT: 0.74, dof: 0});
PT('wmsnow', {sun: '#eef2ff', sunI: XV('wnsun', 2.0), sunOff: [-6, 12, 6] as [number, number, number], skyFill: '#c8d0dc', groundFill: '#e8ecf2', hemiI: XV('wnhemi', 1.4), amb: '#e4e8f0', ambI: 0.42,
  rim: '#ffffff', rimI: 0.6, bounce: '#e8eef4', bounceI: 0.5, shadowRadius: 9}, ['#d8dee8', 50, 700], '#d8dee8', '#f4f8ff', TUG(0.14, 1.0), {ink: false, noise: 0.004, bloomI: 0.4, bloomT: 0.86, dof: 0});
PT('wmdusk', {sun: '#ffb878', sunI: XV('wusun', 3.0), sunOff: [-12, 4, 6] as [number, number, number], skyFill: '#8a98c8', groundFill: '#c09070', hemiI: XV('wuhemi', 1.1), amb: '#f0d0b8', ambI: 0.32,
  rim: '#ffc890', rimI: 1.0, bounce: '#f0b080', bounceI: 0.4, shadowRadius: 6}, ['#e0b8a0', 140, 1200], '#e0b8a0', '#fff2e2', TUG(0.16, 1.12), {ink: false, noise: 0.004, bloomI: 0.6, bloomT: 0.8, dof: 0});
PT('wmwater', {sun: '#d8f4ff', sunI: XV('wwsun', 2.2), sunOff: [-4, 14, 4] as [number, number, number], skyFill: '#5ab8c8', groundFill: '#1a4a5a', hemiI: XV('wwhemi', 1.2), amb: '#6ac0d0', ambI: 0.45,
  rim: '#c8f8ff', rimI: 0.7, bounce: '#2a6a7a', bounceI: 0.3, shadowRadius: 8}, ['#1e6a7c', 4, 34], '#1e6a7c', '#e0fcff', TUG(0.24, 1.05), {ink: false, noise: 0.005, bloomI: 0.6, bloomT: 0.75, dof: 0});
