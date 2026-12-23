// 23 THE WEATHER MAN block G-J (24.08 - 46.15 s): the hero, the co-anchor, the hand-holding quake, "Sorry, Wendy."
// g_hero: Gary on the Channel 4 steps in a superhero pose, the town cheering with signs, a kid in a red towel cape copying him.
// g_brit: "Until Brittany." - she walks into the studio, hair flip, a sparkle. h_anchor: at the desk; "Perfect hair" = the flip + glints, Gary stares.
// h_pack: she steps round the desk - the black fanny pack; pats it. h_ask: chin on her hands, leaning in: "So... how exactly does your power work?"
// i_hands: their hands meet on the desk - sparks, the papers jump. i_shook: Main Street dances (the buildings, never the camera).
// i_barber: the clippers jump - one eyebrow gone. i_yoga: the whole class backflips. i_cup: the wreck outside the diner; one tumbler stands, lit from heaven.
// j_look: Gary looks up (a heart-shaped cloud drifts by). j_sorry: "Sorry, Wendy." j_who: the town shrugs.
import React from 'react';
import * as THREE from 'three';
import {Studio, sAt, SP, type Screen} from '../../engine/kits/weather/studio';
import {Cloud} from '../../engine/kits/weather/fx';
import {ST, shopAt} from '../../engine/kits/weather/town';
import {Board, FannyPack, KaboomCape, StanleyCup, McFlurry} from '../../engine/kits/weather/props';
import {BarberShop, YogaStudio, Mat, BARB, YOGA, at} from '../../engine/kits/weather/rooms';
import {Sparkle} from '../../engine/kits/searchhistory/props';
import {Confetti} from '../../engine/kits/nightshift/props';
import {SalonChair, Cape} from '../../engine/kits/tuesday/props2';
import {Chair} from '../../engine/kits/rectangle/rooms';
import {std, glowM, Cy, Bx} from '../../engine/kits/searchhistory/rooms';
import {GARY, BRIT, FOLK, CREW, BARBER, CUST, CUST_NB, YOGI} from './cast';
import {SHOT_REAL as R} from './timeline';
import {Roblox, World, lip, lipIn, robloxPoint, type RobloxP, type RExpr} from './common';
import {Crew, wS, wE} from './beats_b';
import {PI, cl, sm, bell, lerp, hash, type V3} from './util';

// ---------------------------------------------------------------- g_hero: outside Channel 4
const HERO: V3 = [ST.x, 0.06, ST.z0 - 2.2];
const FANS = Array.from({length: 14}, (_, i) => { const side = i % 2 ? 1 : -1, k = Math.floor(i / 2), x = ST.x + side * (1.35 + k * 0.62 + hash(i) * 0.25), z = ST.z0 - 4.4 - (k % 3) * 1.05 - hash(i + 3) * 0.35;
  return {who: FOLK[(i * 3 + 1) % 20], p: [x, 0.06, z] as V3, ry: Math.atan2(HERO[0] - x, HERO[2] - z), seed: i}; });
export const HeroG: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const u = t - R.g_hero, pose = sm((u - 0.15) / 0.4), hp: RobloxP = {who: GARY, p: HERO, ry: PI, t, blink: true, idle: 0.4, expr: 'grin', nod: -0.12 * pose, lean: -0.08 * pose,
    hands: {l: [0.3, 0.98, 0.04], r: [-0.3, 0.98, 0.04], k: pose}, ...lipIn(t, -1, -1)};
  const kid: RobloxP = {who: FOLK[3], p: [ST.x - 1.05, 0.06, ST.z0 - 5.3], ry: 0.55, t, blink: true, idle: 0.4, expr: 'grin', nod: -0.1, lean: -0.08, hands: {l: [0.24, 0.72, 0.03], r: [-0.24, 0.72, 0.03], k: sm((u - 0.5) / 0.3)}};
  const kidNeck = robloxPoint(kid, 'chest');
  return <><World cam={cam} t={t} />
    <Roblox c={hp} />
    {FANS.map((f, i) => { const sign = i === 2 || i === 5, c: RobloxP = {who: f.who, p: [f.p[0], f.p[1] + Math.max(0, Math.sin(t * 8 + i)) * 0.07, f.p[2]], ry: f.ry, t, blink: true, idle: 0.3, expr: i % 3 ? 'laugh' : 'grin',
      talk: 0.35 * Math.abs(Math.sin(t * 10 + i)), arms: sign ? undefined : {flex: 2.6, abd: 0.3 + 0.2 * Math.sin(t * 7 + i), elbow: 0.3, k: 1}, hands: sign ? {l: [0.3, 1.75, 0.25], r: [-0.3, 1.75, 0.25], k: 1} : undefined};
      return <React.Fragment key={i}><Roblox c={c} />{sign && <Board p={[f.p[0] + Math.sin(f.ry) * 0.27, 1.95, f.p[2] + Math.cos(f.ry) * 0.27]} ry={f.ry} w={0.95} h={0.6} lines={i === 2 ? ['WE ♥', 'GARY'] : ['#1', 'WEATHERMAN']} bg={i === 2 ? '#fff4f8' : '#fff8e0'} fg={i === 2 ? '#d8264a' : '#1a3a8a'} />}</React.Fragment>; })}
    <Roblox c={kid} /><KaboomCape at={[kidNeck[0] - Math.sin(kid.ry) * 0.12, kidNeck[1] + 0.12, kidNeck[2] - Math.cos(kid.ry) * 0.12]} ry={kid.ry} t={t} len={0.75} w={0.55} col="#d8262a" lining="#a81e20" wind={1.2} />
    <KaboomCape at={(() => { const c = robloxPoint(hp, 'chest'); return [c[0], c[1] + 0.2, c[2] + 0.16] as V3; })()} ry={PI} t={t} len={1.05} w={0.7} col="#d8262a" lining="#f2c230" wind={1.0} />
    <Confetti p={[HERO[0], 0, HERO[2] - 3]} u={cl((u - 0.2) / 1.6)} r={6} h={7} n={300} />
  </>; };

// ---------------------------------------------------------------- the desk: Gary + Brittany
const GD: V3 = sAt(SP.garyDesk[0], SP.garyDesk[1], SP.garyDesk[2]), BD: V3 = sAt(SP.britDesk[0], SP.britDesk[1], SP.britDesk[2]);
const DY = SP.deskY, DZ = SP.deskZ;
const wD = (x: number, y: number, z: number): V3 => sAt(x, y, z);
/** a glint across her hair (two star sparkles + a soft flare) */
const HairGlint: React.FC<{p: V3; t: number; k: number}> = ({p, t, k}) => k <= 0.01 ? null : <><Sparkle p={p} t={t} k={k} s={2.2} /><Sparkle p={[p[0] + 0.12, p[1] - 0.08, p[2] + 0.05]} t={t + 0.4} k={k} s={1.5} /></>;
/** g_brit: she walks in toward the desk, slow and sure; the hair flip as she passes */
export const BritG: React.FC<{t: number}> = ({t}) => { const u = cl((t - R.g_brit) / (R.h_anchor - R.g_brit + 0.3)), a = wD(3.6, 0.0, 1.4), b = wD(2.5, 0.0, -0.6);
  const p: V3 = [lerp(a[0], b[0], u), 0, lerp(a[2], b[2], u)], ry = Math.atan2(b[0] - a[0], b[2] - a[2]), flip = bell(t, R.g_brit + 0.45, 0.12, 0.3);
  const c: RobloxP = {who: BRIT, p, ry, t, blink: true, idle: 0.3, expr: 'smile', walk: u * 2.2 / 0.55, stride: 0.9, tilt: 0.25 * flip, look: 0.35 * flip - 0.2, nod: -0.06};
  const gary: RobloxP = {who: GARY, p: GD, ry: 0.6 * sm((t - R.g_brit - 0.2) / 0.3), t, blink: false, idle: 0.3, expr: 'wow', talk: 0.5, mouthShape: 'o', look: 0.5};
  return <><Studio screen="logo" prompter="news" /><Roblox c={c} /><Roblox c={gary} /><HairGlint p={(() => { const h = robloxPoint(c, 'head'); return [h[0], h[1] + 0.12, h[2]] as V3; })()} t={t} k={flip} /><Crew t={t} /></>; };
const garyDesk = (t: number, o: Partial<RobloxP> = {}): RobloxP => ({who: GARY, p: GD, ry: 0.08, t, blink: true, idle: 0.5, expr: 'smile', hands: {l: wD(-0.38, DY + 0.03, DZ), r: wD(-0.86, DY + 0.03, DZ), k: 1, space: 'world'}, ...o});
const britDesk = (t: number, o: Partial<RobloxP> = {}): RobloxP => ({who: BRIT, p: BD, ry: -0.08, t, blink: true, idle: 0.5, expr: 'smile', hands: {l: wD(0.86, DY + 0.03, DZ), r: wD(0.38, DY + 0.03, DZ), k: 1, space: 'world'}, ...o});
const headTop = (c: RobloxP, up = 0.12): V3 => { const h = robloxPoint(c, 'head'); return [h[0], h[1] + up, h[2]]; };
/** h_anchor: the new co-anchor at the desk; "Perfect hair." = flip + glint; Gary can't stop staring */
export const AnchorH: React.FC<{t: number}> = ({t}) => { const flip = bell(t, wS('hair.') - 0.1, 0.12, 0.35, 0.1), stare = sm((t - R.h_anchor - 0.3) / 0.4);
  const b = britDesk(t, {tilt: 0.3 * flip, look: -0.15 + 0.25 * flip, nod: -0.08 * flip, expr: 'grin'}), g = garyDesk(t, {look: 0.75 * stare, expr: stare > 0.5 ? 'wow' : 'smile', talk: 0.25 * stare, mouthShape: 'o', blink: false});
  return <><Studio screen="logo" prompter="news" /><Roblox c={g} /><Roblox c={b} /><HairGlint p={headTop(b, 0.14)} t={t} k={Math.max(flip, 0.35 * sm((t - wS('Perfect')) / 0.2))} /><Crew t={t} /></>; };
/** the fanny pack sits at her hips (from the chest point, down + forward) */
export const packAt = (c: RobloxP): V3 => { const ch = robloxPoint(c, 'chest'); return [ch[0] + Math.sin(c.ry) * 0.2, ch[1] - 0.36, ch[2] + Math.cos(c.ry) * 0.2]; };
/** h_pack: she steps out beside the desk - the fanny pack; she pats it, thumbs up */
export const PackH: React.FC<{t: number}> = ({t}) => { const u = sm((t - R.h_pack) / 0.6), p: V3 = wD(lerp(1.2, 2.25, u), 0.14, lerp(-4.25, -3.5, u)), pat = bell(t, wS('pack.') - 0.15, 0.1, 0.4, 0.2);
  const c: RobloxP = {who: BRIT, p, ry: lerp(0.6, -0.15, u), t, blink: true, idle: 0.4, expr: 'grin', walk: u * 1.2 / 0.5, stride: 1 - sm((t - R.h_pack - 0.5) / 0.2),
    hands: {l: [0.12, lerp(1.0, 0.9, pat), 0.2], r: [-0.3, 1.25 + 0.15 * pat, 0.32], k: sm((t - R.h_pack - 0.4) / 0.3)}, nod: 0.1 * pat};
  return <><Studio screen="logo" prompter="news" /><Roblox c={garyDesk(t, {look: 0.9, expr: 'smile'})} /><Roblox c={c} /><FannyPack at={packAt(c)} ry={c.ry} s={1.25} /><Crew t={t} /></>; };
/** h_ask: chin on her hands, leaning in at Gary: "So... how exactly does your power work?" Gary sweats, grins, looks away */
export const AskH: React.FC<{t: number}> = ({t}) => { const lean = sm((t - R.h_ask - 0.1) / 0.5), say = lipIn(t, wS('"So...'), wE('work?"')), dart = Math.sin(t * 3.1) > 0.3 ? -0.45 : -0.1;
  const b = britDesk(t, {ry: -0.55 * lean, lean: 0.32 * lean, expr: 'smile', ...say, look: -0.1, tilt: 0.12 * lean, hands: {l: [0.06, 1.38, 0.36], r: [-0.06, 1.38, 0.36], k: lean}});
  const g = garyDesk(t, {ry: 0.2, expr: 'worried', look: dart * lean, nod: 0.04, blink: true});
  const head = robloxPoint(g, 'head'), drop = (t * 0.9) % 1;
  return <><Studio screen="logo" prompter="news" /><Roblox c={g} /><Roblox c={b} /><FannyPack at={packAt(b)} ry={b.ry} s={1.25} />
    {/* a bead of sweat runs down Gary's temple */}
    {lean > 0.5 && <mesh position={[head[0] - 0.17, head[1] + 0.05 - drop * 0.18, head[2] + 0.06]} material={std('#bfe4ff', 0.05)} scale={[1, 1.4, 1]}><sphereGeometry args={[0.018, 10, 8]} /></mesh>}<Crew t={t} /></>; };

// ---------------------------------------------------------------- i_hands: the touch
export const HandsI: React.FC<{t: number}> = ({t}) => { const touch = wS('hands,') - 0.05, u = sm((t - R.i_hands - 0.1) / Math.max(0.2, touch - R.i_hands - 0.1)), hit = t > touch ? 1 : 0, zz = bell(t, touch, 0.04, 0.5, 0.3);
  const g = garyDesk(t, {look: 0.6, expr: hit ? 'wow' : 'smile', hands: {l: wD(-0.08, DY + 0.03, DZ - 0.02), r: wD(-0.86, DY + 0.03, DZ), k: 1, space: 'world'}});
  const b = britDesk(t, {look: -0.6, expr: 'smile', hands: {l: wD(0.86, DY + 0.03, DZ), r: wD(lerp(0.4, -0.05, u), DY + 0.03 + 0.05 * u * (1 - u) * 4, DZ - 0.02), k: 1, space: 'world'}});
  const h = wD(-0.06, DY + 0.06, DZ - 0.02);
  return <><Studio screen={hit ? 'heart' : 'logo'} prompter="news" /><Roblox c={g} /><Roblox c={b} /><FannyPack at={packAt(b)} ry={b.ry} s={1.25} />
    {/* sparks where the hands meet + the papers jump */}
    {zz > 0.02 && Array.from({length: 18}, (_, i) => { const a = hash(i) * 2 * PI, r = 0.05 + 0.25 * zz * hash(i + 1), y = 0.04 + 0.2 * hash(i + 2) * zz;
      return <mesh key={i} position={[h[0] + Math.cos(a) * r, h[1] + y, h[2] + Math.sin(a) * r * 0.5]} rotation-z={a} material={glowM(i % 3 ? '#ffe68a' : '#8ad0ff', 3)}><boxGeometry args={[0.035, 0.005, 0.005]} /></mesh>; })}
    {zz > 0.02 && <pointLight position={[h[0], h[1] + 0.15, h[2] + 0.2]} intensity={3 * zz} distance={2} color="#fff0b0" />}
  </>; };

// ---------------------------------------------------------------- the quake (objects shake; the camera never does)
const QK0 = wS('hands,') + 0.05;
/** quake strength 0..1 over time: builds on "hands", strongest on "shook", fades by the yoga backflip */
export const quakeK = (t: number) => sm((t - QK0) / 0.5) * (1 - sm((t - wE('backflip.') - 0.2) / 0.8));
export const quakeOf = (t: number) => { const k = quakeK(t); return (id: string): [number, number, number, number] => { const ph = hash(id.length * 7 + id.charCodeAt(id.length - 1)) * 9;
  return [0.22 * k * Math.sin(t * 19 + ph), 0.1 * k * Math.abs(Math.sin(t * 23 + ph)), 0.03 * k * Math.sin(t * 13 + ph * 1.3), 0.025 * k * Math.sin(t * 11 + ph * 2)]; }; };
const STUMBLE = [{who: FOLK[0], p: [-12, 0.125, -5.2] as V3, ry: 1.2}, {who: FOLK[4], p: [-6, 0.045, -2.5] as V3, ry: -0.3}, {who: FOLK[7], p: [3, 0.125, 5.4] as V3, ry: 2.6},
  {who: FOLK[11], p: [-18, 0.045, 1.5] as V3, ry: 0.8}, {who: FOLK[15], p: [8, 0.125, -5.6] as V3, ry: -1.8}, {who: FOLK[19], p: [-2, 0.045, 2.6] as V3, ry: 3.0}];
export const ShookI: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const k = quakeK(t);
  return <><World cam={cam} t={t} quake={quakeOf(t)} />
    {STUMBLE.map((s, i) => <Roblox key={i} c={{who: s.who, p: [s.p[0] + 0.12 * k * Math.sin(t * 9 + i), s.p[1], s.p[2]], ry: s.ry + 0.3 * k * Math.sin(t * 5 + i), t, blink: true, idle: 0, expr: 'scared', talk: 0.6, mouthShape: 'o',
      arms: {flex: 1.2 + 0.5 * Math.sin(t * 11 + i), abd: 1.2, elbow: 0.4, k}, body: {rz: 0.18 * k * Math.sin(t * 8 + i * 2), rx: 0.1 * k * Math.sin(t * 7 + i)}, legs: {l: [0.3 * k, 0.3, 0.3], r: [-0.1, 0.3, 0.2], k: 0.6 * k}}} />)}
  </>; };

// ---------------------------------------------------------------- i_barber
const SEAT: V3 = at(BARB, -1.4, 0, -1.2);
export const BarberI: React.FC<{t: number}> = ({t}) => { const swipe = wS('eyebrow.') - 0.12, k = quakeK(t), j = 0.03 * k * Math.sin(t * 31), gone = t > swipe + 0.05;
  const cu: RobloxP = {who: gone ? CUST_NB : CUST, p: [SEAT[0], SEAT[1] + 0.06, SEAT[2]], ry: 0, t, blink: !gone, idle: 0.2, sit: 1, sitFix: true, expr: gone ? 'wow' : 'neutral', talk: gone ? 0.6 : 0, mouthShape: 'o',
    look: j * 3};
  const head = robloxPoint(cu, 'head'), sw = sm((t - swipe) / 0.12);
  // the barber stands at the customer's left (screen right of the camera that faces the customer), the clippers at the brow, then jerked across
  const bp: V3 = [SEAT[0] + 0.6, 0, SEAT[2] + 0.05], clip: V3 = [head[0] + lerp(0.2, -0.16, sw) + j, head[1] + 0.12 + j, head[2] + 0.28];
  const ba: RobloxP = {who: BARBER, p: bp, ry: -PI / 2 + 0.35, t, blink: true, idle: 0.2, expr: gone ? 'scared' : 'neutral', body: {rz: 0.05 * k * Math.sin(t * 17)},
    hands: {r: clip, l: [head[0] + 0.12, head[1] + 0.24, head[2] - 0.02], k: 1, space: 'world'}};
  return <><BarberShop t={t} shake={k} />
    <SalonChair p={[SEAT[0] + j, SEAT[1], SEAT[2]]} ry={0} />
    <Roblox c={cu} /><Cape p={[head[0], head[1] - 0.62, head[2]]} ry={0} />
    <Roblox c={ba} />
    <group position={clip} rotation={[0, -0.5, 0.4]}><Bx s={[0.05, 0.13, 0.04]} p={[0, -0.04, 0]} m={std('#1a1a1e', 0.4, 0.3)} /><Bx s={[0.055, 0.015, 0.045]} p={[0, 0.03, 0]} m={std('#c8ccd2', 0.3, 0.8)} /></group>
    {/* the eyebrow falls (a little dark tuft) */}
    {gone && <mesh position={[head[0] - 0.1, head[1] + 0.12 - Math.min(0.75, (t - swipe) * 1.6), head[2] + 0.25]} rotation-z={(t - swipe) * 5} material={std('#3a2414', 0.8)}><boxGeometry args={[0.07, 0.016, 0.02]} /></mesh>}
  </>; };

// ---------------------------------------------------------------- i_yoga: the backflip
const MATS: [number, number, string][] = [[-0.95, -2.3, '#a87ac8'], [0.95, -2.3, '#2ab8c8'], [-0.95, -0.2, '#e86a9a'], [0.95, -0.2, '#f2c230'], [-0.95, 1.9, '#3aa87a'], [0.95, 1.9, '#f08a3a']];
export const YogaI: React.FC<{t: number}> = ({t}) => { const k = quakeK(t), fl = wS('backflip.') - 0.32;
  return <><YogaStudio />
    {MATS.map(([x, z, col], i) => <Mat key={'m' + i} p={at(YOGA, x, 0.0, z)} col={col} />)}
    {MATS.map(([x, z], i) => { const d = hash(i + 4) * 0.08, u = cl((t - fl - d) / 0.62), air = Math.sin(u * PI), tree = 1 - sm(u / 0.15) + sm((u - 0.85) / 0.15) * 0;
      const c: RobloxP = {who: YOGI[i + 1], p: at(YOGA, x, 0.012 + air * 1.35, z), ry: PI, t, blink: true, idle: 0, expr: u > 0.05 && u < 1 ? 'wow' : u >= 1 ? 'scared' : 'trance',
        hands: u < 0.02 ? {l: [0.06, 1.95, 0.05], r: [-0.06, 1.95, 0.05], k: 1} : undefined, arms: u >= 0.02 ? {flex: lerp(2.9, 0.4, sm((u - 0.6) / 0.4)), abd: 0.5, elbow: 0.3, k: 1} : undefined,
        legs: u < 0.02 ? {r: [0.15, 0.9, 1.9], k: tree} : {l: [1.2 * air, 0.1, 1.6 * air], r: [1.2 * air, 0.1, 1.6 * air], k: 1}, body: {rx: -2 * PI * sm(u), py: 0.9, rz: 0.04 * k * Math.sin(t * 14 + i)}};
      return <Roblox key={i} c={c} />; })}
    {/* the instructor at the front, facing the class */}
    <Mat p={at(YOGA, 0, 0, -4.3)} col="#f4f0e4" />
    <Roblox c={{who: YOGI[0], p: at(YOGA, 0, 0.012, -4.3), ry: 0, t, blink: true, idle: 0.3, expr: t > fl + 0.2 ? 'wow' : 'smile', talk: t > fl + 0.2 ? 0.7 : 0, mouthShape: 'o', arms: {flex: t > fl + 0.2 ? 2.6 : 0.2, abd: 0.6, elbow: 0.2, k: 1}}} />
  </>; };

// ---------------------------------------------------------------- i_cup: the only survivor
const DINER = shopAt('SUNNY DINER');   // [-6, 0, 6.6]
const TABLE: V3 = [DINER[0] + 0.4, 0.125, DINER[2] - 1.62];
export const CupI: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const glow = sm((t - R.i_cup - 0.2) / 0.5), sv = wS('survived.');
  return <><World cam={cam} t={t} />
    {/* the cafe table (standing), everything else knocked flat: chairs on their backs, plates in pieces, a tipped trash can, spilled coffee */}
    <group position={TABLE}><Cy r={0.4} h={0.04} p={[0, 0.74, 0]} m={std('#f4f4f0', 0.4)} seg={24} /><Cy r={0.04} h={0.72} p={[0, 0.37, 0]} m={std('#2a2a2e', 0.4, 0.6)} /><Cy r={0.25} h={0.03} p={[0, 0.02, 0]} m={std('#2a2a2e', 0.4, 0.6)} /></group>
    <StanleyCup p={[TABLE[0] + 0.05, TABLE[1] + 0.76, TABLE[2] + 0.02]} s={1.15} glow={glow} t={t} />
    {glow > 0.3 && <pointLight position={[TABLE[0], TABLE[1] + 1.6, TABLE[2] + 0.3]} intensity={2.5 * glow} distance={3} color="#fff2c0" />}
    {/* daylight bounce off the street: the table sits at the awning's edge */}
    <pointLight position={[TABLE[0] + 0.6, 1.4, TABLE[2] - 2.2]} intensity={4} distance={6} decay={1.3} color="#fff6ea" />
    <group position={[TABLE[0] - 0.9, TABLE[1] + 0.22, TABLE[2] + 0.2]} rotation={[-PI / 2, 0, 0.6]}><Chair p={[0, 0, 0]} ry={0} col="#2a8aa8" /></group>
    <group position={[TABLE[0] + 1.0, TABLE[1] + 0.22, TABLE[2] - 0.1]} rotation={[0, 0.4, PI / 2]}><Chair p={[0, 0, 0]} ry={0} col="#2a8aa8" /></group>
    {Array.from({length: 7}, (_, i) => <mesh key={i} position={[TABLE[0] - 0.5 + hash(i) * 1.2, TABLE[1] + 0.012, TABLE[2] - 0.5 + hash(i + 1) * 1.1]} rotation={[-PI / 2, 0, hash(i + 2) * 6]} material={std('#f8f8f4', 0.3)}>
      <circleGeometry args={[0.13, 12, 0, 1.2 + hash(i + 3) * 2]} /></mesh>)}
    <mesh position={[TABLE[0] + 0.3, TABLE[1] + 0.008, TABLE[2] + 0.5]} rotation-x={-PI / 2} material={std('#4a2a14', 0.15)}><circleGeometry args={[0.32, 20]} /></mesh>
    <McFlurry p={[TABLE[0] - 0.4, TABLE[1] + 0.05, TABLE[2] + 0.55]} rot={[PI / 2, 0.4, 0]} s={1.5} />
    <group position={[TABLE[0] + 1.8, TABLE[1] + 0.3, TABLE[2] + 0.4]} rotation={[0, 0.3, PI / 2]}><Cy r={0.28} r2={0.24} h={0.9} p={[0, 0, 0]} m={std('#3a5a3a', 0.5, 0.3)} /></group>
    {/* dazed folks in the background */}
    <Roblox c={{who: FOLK[5], p: [DINER[0] - 3.2, 0.125, DINER[2] - 1.6], ry: 0.4, t, blink: true, idle: 0.6, expr: t > sv ? 'wow' : 'blank', look: t > sv ? 0.5 : 0, tilt: 0.15}} />
    <Roblox c={{who: FOLK[8], p: [DINER[0] + 3.4, 0.125, DINER[2] - 2.2], ry: -0.6, t, blink: true, idle: 0.6, expr: 'blank', tilt: -0.2, hands: {l: 'ear', k: 1}}} />
  </>; };

// ---------------------------------------------------------------- j_look / j_sorry / j_who: Main Street after the quake
const GJ: V3 = [DINER[0] + 3.2, 0.045, 0.3];
const garyJ = (t: number): RobloxP => { const up = sm((t - R.j_look - 0.3) / 0.6), say = lipIn(t, wS('"Sorry,'), wE('Wendy."'));
  return {who: GARY, p: GJ, ry: -PI / 2, t, blink: true, idle: 0.4, expr: t > R.j_sorry - 0.2 ? 'worried' : 'neutral', nod: -0.62 * up, ...say, lean: -0.05 * up}; };
/** a cloud drifting into the shape of a heart (two lobes + a point) */
/** a heart-shaped cloud: a soft puffy extruded heart (round bevel) with cloud puffs scalloped round its outline; grows in with k */
const heartGeo = (() => { let g: THREE.ExtrudeGeometry | null = null; return () => g ??= (() => { const sh = new THREE.Shape(); sh.moveTo(0, -0.95);
  sh.bezierCurveTo(-0.35, -0.6, -1.0, -0.25, -1.0, 0.25); sh.bezierCurveTo(-1.0, 0.7, -0.55, 0.95, -0.27, 0.95); sh.bezierCurveTo(-0.1, 0.95, 0, 0.82, 0, 0.62);
  sh.bezierCurveTo(0, 0.82, 0.1, 0.95, 0.27, 0.95); sh.bezierCurveTo(0.55, 0.95, 1.0, 0.7, 1.0, 0.25); sh.bezierCurveTo(1.0, -0.25, 0.35, -0.6, 0, -0.95);
  const e = new THREE.ExtrudeGeometry(sh, {depth: 0.2, bevelEnabled: true, bevelThickness: 0.22, bevelSize: 0.16, bevelSegments: 8, curveSegments: 40}); e.center(); e.computeVertexNormals(); return e; })(); })();
const HEART_EDGE: [number, number][] = Array.from({length: 18}, (_, i) => { const a = i / 18 * 2 * PI, x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); return [x / 17, y / 17 + 0.05]; });
const HeartCloud: React.FC<{p: V3; s: number; t: number; k: number}> = ({p, s, t, k}) => { const m = React.useMemo(() => new THREE.MeshStandardMaterial({color: '#ffd4e2', roughness: 1, emissive: '#ffb8d0', emissiveIntensity: 0.42}), []);
  const g = 0.55 + 0.45 * k;
  return <group position={p} rotation-y={PI / 2} scale={s * g}><mesh geometry={heartGeo()} material={m} />
    {HEART_EDGE.map(([x, y], i) => <mesh key={i} material={m} position={[x * 0.98, y * 0.98, 0.02 * Math.sin(i)]} scale={0.3 + 0.06 * Math.sin(i * 2.3 + t * 0.4)}><sphereGeometry args={[1, 18, 12]} /></mesh>)}</group>; };
export const LookJ: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const k = sm((t - R.j_look) / (R.j_who - R.j_look));
  return <><World cam={cam} t={t} /><Roblox c={garyJ(t)} /><HeartCloud p={[GJ[0] - 46, 23, GJ[2] + 2 - 3 * k]} s={8} t={t} k={k} /></>; };
const WHO = [{who: FOLK[1], x: -11.2, ry: 0.5}, {who: FOLK[6], x: -9.8, ry: -0.4}, {who: FOLK[12], x: -8.3, ry: 0.3}, {who: FOLK[17], x: -6.9, ry: -0.5}, {who: FOLK[9], x: -5.4, ry: 0.2}];
export const WhoJ: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => <><World cam={cam} t={t} /><Roblox c={{...garyJ(t), nod: -0.4}} />
  {WHO.map((w, i) => { const sh = bell(t, R.j_who + 0.35 + i * 0.12, 0.2, 0.6, 0.4), lk = Math.sin(t * 2.2 + i * 1.7) * 0.6;
    const c: RobloxP = {who: w.who, p: [w.x, 0.045, 2.5 + (i % 2) * 0.6], ry: PI + w.ry, t, blink: true, idle: 0.5, expr: i % 2 ? 'blank' : 'worried', look: lk, tilt: 0.15 * sh * (i % 2 ? 1 : -1),
      hands: {l: {at: [0.36, 1.0 + 0.08 * sh, 0.22], palm: [0, 1, 0]}, r: {at: [-0.36, 1.0 + 0.08 * sh, 0.22], palm: [0, 1, 0]}, k: sh}, talk: i === 2 ? 0.4 * Math.abs(Math.sin(t * 9)) : 0};
    return <Roblox key={i} c={c} />; })}
</>;
export const SorryJ = LookJ;
export {lip};
