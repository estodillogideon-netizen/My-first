// 22 HAUNTED HOUSEWARES block L-P (61.4 - 84.72 s): Dad had enough.
// l_enough: Dad on a stool, four coal slices stacked on his plate; Grandma pops the fifth - it flips onto the stack. His eye twitches.
// l_walmart: Dad strides in from the living room with a brand-new matte black toaster and lifts it over his head like a trophy (warm glow).
// m_mistake: Grandma's eyes slide to it. Glare. Smoke from her slots.
// n_flicker: the lights flicker.  n_roomba: Grandpa zooms in front of the front door and stops, brows down.
// n_fridge: the chain + padlock snap across Aunt Sue's doors.  n_couch: Dad reaches for his keys on the couch - the cushion jaw opens, gulp.
// o_turn: Grandma, back to us, slowly turns round. Lights dim.  o_diapers / o_useless: "Gary. I changed your diapers... You were useless."
// p_down: Dad sets the new toaster down, backs off, hands up.  p_cereal: a month of cereal - the boxes pile up, the desk calendar flips.
import React from 'react';
import {robloxPoint, type RobloxP} from '../../engine/chars/roblox';
import {LeoHouse, HS, hAt} from '../../engine/kits/haunted/house';
import {Toaster, Roomba, Fridge, Couch, Remote, Smoke, Toast, type FaceP} from '../../engine/kits/haunted/objects';
import {NewToaster} from '../../engine/kits/haunted/objects2';
import {Keys, Bowl, CerealBox, Calendar, Cutlery} from '../../engine/kits/haunted/sets2';
import {std, Cy, Bx} from '../../engine/kits/searchhistory/rooms';
import {DAD} from './cast';
import {SHOT_REAL as R} from './timeline';
import {Roblox, lip} from './common';
type V3 = [number, number, number];
const PI = Math.PI;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const bell = (t: number, t0: number, a: number, b: number) => sm((t - t0) / a) * (1 - sm((t - t0 - a) / b));
const lerp = (a: number, b: number, u: number) => a + (b - a) * cl(u);
const lipF = (t: number, t0: number, t1: number) => (t >= t0 && t <= t1 ? lip(t) : {talk: 0} as ReturnType<typeof lip>);

export const GRAN: Partial<FaceP> = {iris: '#6a8aa8', shadow: '#a87092', lashes: true, lip: '#b8384a', glasses: '#8a2a5a', catEye: true, blush: '#f08aa0', browCol: '#8a8a92', wrinkles: true};
export const SUE: Partial<FaceP> = {iris: '#4a7a3a', lashes: true, shadow: '#5a8ad8', lip: '#e0507a', browCol: '#6a3a1a', blush: '#f08aa0'};
export const RICK: Partial<FaceP> = {browCol: '#3a2a1a', brows: 'bushy', mustache: '#4a3020'};
export const NIB: Partial<FaceP> = {browCol: '#c89060', brows: 'thin', blush: '#f0a0b0'};
export const TOASTER: V3 = hAt(HS.toaster[0], HS.toaster[1], HS.toaster[2]);
export const FRIDGE: V3 = hAt(HS.fridge[0], 0, HS.fridge[2]);
export const COUCH: V3 = hAt(HS.couch[0], 0, HS.couch[2]);
/** a stool seat (x = the stool's x), Dad facing the island (-z) */
const STOOL = (x: number): V3 => hAt(x, 0.685 - 0.45, -0.55);
const PLATE: V3 = hAt(-2.45, HS.topY + 0.005, -1.02);
const Plate: React.FC<{p: V3}> = ({p}) => <group position={p}><Cy r={0.12} r2={0.1} h={0.014} p={[0, 0.007, 0]} m={std('#f6f4ee', 0.3)} seg={28} />
  <mesh position={[0, 0.0145, 0]} rotation-x={-PI / 2}><ringGeometry args={[0.1, 0.115, 32]} /><meshStandardMaterial color="#3a6ad8" roughness={0.4} /></mesh></group>;
/** n slices of coal toast stacked on the plate (slightly messy) */
const Stack: React.FC<{p: V3; n: number}> = ({p, n}) => <>{Array.from({length: n}, (_, i) => <Toast key={i} p={[p[0] + 0.008 * Math.sin(i * 2.1), p[1] + 0.022 + i * 0.017, p[2] + 0.008 * Math.cos(i * 1.7)]} rot={[-PI / 2, 0, 0.3 * Math.sin(i * 1.3)]} burnt={1} />)}</>;

// ---------------------------------------------------------------- Grandma's face + spin over the block
const granAt = (t: number): {face: FaceP; turn: number; pop: number; smoke: number; hop: number} => {
  const base = {...GRAN, t};
  if (t < R.l_walmart) { const pop = bell(t, 63.75, 0.08, 0.5);   // the fifth slice: she pops it at "fifth"
    return {face: {...base, smirk: 0.7, mood: 0.35, brow: 0.2 + 0.3 * pop, look: [0, 0.3 * pop]}, turn: 0, pop, smoke: 0.4 * bell(t, 63.8, 0.2, 0.8), hop: 0.03 * pop}; }
  if (t < R.m_mistake) { const sus = sm((t - 66.4) / 0.5);   // she watches him come in: eyes follow, a brow goes up
    return {face: {...base, mood: 0.2 - 0.4 * sus, brow: 0.5 * sus, look: [0.7, 0.1], open: 1 + 0.2 * sus}, turn: 0.55, pop: 0, smoke: 0, hop: 0}; }
  if (t < R.n_flicker) { const g = sm((t - 67.85) / 0.2);
    return {face: {...base, mood: -0.5 * g, brow: -0.9 * g, open: 1 - 0.35 * g, look: [0.6, 0], blink: false}, turn: 0.55, pop: 0, smoke: 0.7 * g, hop: 0}; }
  if (t < R.o_turn) return {face: {...base, mood: -0.5, brow: -0.9, open: 0.65, look: [0.6, 0], blink: false}, turn: 0.55, pop: 0, smoke: 0.5, hop: 0};
  if (t < R.o_diapers) { const u = sm((t - 74.3) / 1.3);   // the slow turn round (from her back to us)
    return {face: {...base, mood: -0.4, brow: -1, open: 0.6, look: [0, 0.1], blink: false}, turn: PI * (1 - u), pop: 0, smoke: 0.35, hop: 0}; }
  const L = lipF(t, 75.8, 80.4), well = bell(t, 77.75, 0.25, 0.6), useless = sm((t - 79.3) / 0.2);
  if (t < R.p_down) return {face: {...base, talk: L.talk, shape: L.mouthShape, mood: -0.3 + 0.6 * well - 0.3 * useless, smirk: 0.8 * well, brow: -0.6 + 0.8 * well - 0.4 * useless, open: 0.85 + 0.3 * well, look: [0, 0.15], blink: true}, turn: 0, pop: 0, smoke: 0.2 * useless, hop: 0};
  if (t < R.p_cereal) return {face: {...base, mood: 0.6, smirk: 0.9, brow: 0.2, look: [0.3 * Math.sin(t), 0.2]}, turn: 0, pop: 0, smoke: 0, hop: 0};
  return {face: {...base, mood: 0.8, smirk: 0.5, brow: 0.3, open: 0.15, sleepy: 0.6, blink: false}, turn: 0.35, pop: 0, smoke: 0, hop: 0.012 * Math.max(0, Math.sin(t * 5))};
};

// ---------------------------------------------------------------- Dad
const dadAt = (t: number): RobloxP => {
  const base: RobloxP = {who: DAD, p: STOOL(-2.4), ry: PI, t, blink: true, expr: 'neutral', idle: 0.6};
  if (t < R.l_walmart) { // on the stool staring at the stack; the twitch at "enough" (62.1), slams both hands at "toast" (64.36)
    const slam = bell(t, 64.3, 0.08, 0.3), twitch = t > 62.1 && t < 63.3 ? 0.06 * Math.max(0, Math.sin(t * 40)) : 0;
    return {...base, sit: 1, sitFix: true, expr: t < 62.1 ? 'sad' : t < 64.25 ? 'angry' : 'angry', nod: 0.35 - 0.2 * slam + twitch, lean: 0.15 + 0.1 * slam, tilt: twitch,
      hands: {l: hAt(-2.15, HS.topY + 0.06 + 0.12 * (1 - slam) * sm((t - 63.9) / 0.3), -0.95), r: hAt(-2.65, HS.topY + 0.06 + 0.12 * (1 - slam) * sm((t - 63.9) / 0.3), -0.95), k: 1, space: 'world'}}; }
  if (t < R.m_mistake + 0.4) { // strides in from the living room (64.62-66.7), stops, lifts the new toaster overhead at "Walmart" (67.05)
    const u = sm((t - R.l_walmart) / 2.1), lift = sm((t - 66.85) / 0.35), from = hAt(2.2, 0, 2.9), to = hAt(-0.1, 0, 1.25);
    const p: V3 = [lerp(from[0], to[0], u), 0, lerp(from[2], to[2], u)];
    return {...base, p, ry: -2.3 + 0.5 * u, walk: u * 2.73 / 0.55, stride: (1 - sm((t - 66.5) / 0.3)) * sm((t - R.l_walmart) / 0.2), expr: lift > 0.5 ? 'laugh' : 'grin', look: 0.2,
      hands: {l: [0.14, lerp(1.0, 1.95, lift), lerp(0.3, 0.12, lift)], r: [-0.14, lerp(1.0, 1.95, lift), lerp(0.3, 0.12, lift)], k: 1, space: 'local'}}; }
  if (t < R.o_turn) { // frozen with it held at his chest as the house turns on him (looks round)
    const fr = sm((t - 68.2) / 0.3);
    return {...base, p: hAt(-0.1, 0, 1.25), ry: -1.8, expr: 'scared', look: 0.6 * Math.sin((t - 68.7) * 2.2) * fr, lean: -0.1 * fr,
      hands: {l: [0.14, lerp(1.95, 1.15, fr), lerp(0.12, 0.32, fr)], r: [-0.14, lerp(1.95, 1.15, fr), lerp(0.12, 0.32, fr)], k: 1, space: 'local'}}; }
  if (t < R.p_down) { // facing Grandma across the island, clutching the new one; deflates at "useless"
    const def = sm((t - 79.4) / 0.4);
    const oT = t < R.o_diapers; // in o_turn he stands off to the east so the camera sees the toaster's face
    return {...base, p: oT ? hAt(-1.4, 0, -0.3) : hAt(-2.25, 0, -0.25), ry: oT ? PI + 0.55 : PI, expr: def > 0.5 ? 'sad' : 'scared', lean: -0.08 + 0.12 * def, nod: 0.25 * def,
      hands: {l: [0.14, 1.12 - 0.08 * def, 0.32], r: [-0.14, 1.12 - 0.08 * def, 0.32], k: 1, space: 'local'}}; }
  if (t < R.p_cereal) { // sets it down on the island (80.6-81.4), then backs away hands up (82.0-82.8)
    const down = sm((t - 80.65) / 0.7), up = sm((t - 81.5) / 0.3), back = sm((t - 81.9) / 0.9);
    const p = hAt(-1.6, 0, lerp(-0.25, 0.75, back));
    return {...base, p, ry: PI, walk: back * 1.0 / 0.4, stride: bell(t, 81.9, 0.2, 0.7), expr: 'scared', lean: 0.25 * down * (1 - up) - 0.1 * back,
      hands: up < 0.05 ? {l: [0.14, lerp(1.12, 0.98, down), lerp(0.32, 0.55, down)], r: [-0.14, lerp(1.12, 0.98, down), lerp(0.32, 0.55, down)], k: 1, space: 'local'} : {l: [0.32, 1.55, 0.2], r: [-0.32, 1.55, 0.2], k: up, space: 'local'}}; }
  // p_cereal: on the stool, spooning cereal - mechanically, dead-eyed
  const sp = (t * 1.6) % 1, mouth = Math.sin(sp * PI);
  return {...base, p: STOOL(-3.0), sit: 1, sitFix: true, expr: 'sad', nod: 0.2, talk: 0.3 * Math.max(0, Math.sin(t * 9.6)),
    hands: {r: hAt(-3.0 - 0.05, lerp(HS.topY + 0.08, 1.33, mouth), lerp(-0.95, -0.66, mouth)), l: hAt(-2.85, HS.topY + 0.06, -0.95), k: 1, space: 'world'}};
};

// ---------------------------------------------------------------- the block
export const KitchenL: React.FC<{t: number; shot: string}> = ({t, shot}) => {
  const g = granAt(t), dad = dadAt(t);
  const flick = shot === 'n_flicker' ? sm((t - 68.75) / 0.1) * (1 - sm((t - 69.45) / 0.15)) : shot.startsWith('n_') ? 0.12 : 0;
  const lights = shot === 'o_turn' ? 1 - 0.45 * sm((t - 74.0) / 1.2) : shot.startsWith('o_') ? 0.6 : 1;
  // the fifth slice: out of the slot at 63.78, a flip, onto the stack at 64.2
  const f5 = (() => { const u = cl((t - 63.78) / 0.42), from: V3 = [TOASTER[0], TOASTER[1] + 0.24, TOASTER[2]], to: V3 = [PLATE[0], PLATE[1] + 0.022 + 4 * 0.017, PLATE[2]];
    return {p: [lerp(from[0], to[0], u), lerp(from[1], to[1], u) + 0.32 * 4 * u * (1 - u), lerp(from[2], to[2], u)] as V3, rot: [-(PI / 2 + 2 * PI) * u, 0, 0.2 * u] as [number, number, number]}; })();
  const block = t < R.l_walmart, cereal = shot === 'p_cereal';
  const handNew = t >= R.l_walmart && t < R.p_down + 1.0 ? (() => { const a = robloxPoint(dad, 'handL'), b = robloxPoint(dad, 'handR'); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.1, (a[2] + b[2]) / 2] as V3; })() : null;
  const newOn: V3 = hAt(-1.6, HS.topY, -1.2);
  const putDown = shot === 'p_down' ? sm((t - 80.65) / 0.7) : 0;
  // Grandpa: by the island (most shots); n_roomba: zooms in front of the front door and stops
  const rb = shot === 'n_roomba' ? (() => { const u = sm((t - R.n_roomba) / 0.45); return {p: hAt(lerp(2.6, 0.4, u), 0, 3.05), ry: lerp(-PI / 2, PI, sm((t - R.n_roomba - 0.35) / 0.25)), brow: -1, bump: bell(t, R.n_roomba + 0.45, 0.05, 0.25)}; })()
    : t >= R.n_roomba && t < R.o_turn ? {p: hAt(0.4, 0, 3.05), ry: PI, brow: -1, bump: 0} : {p: hAt(-3.6 + 0.4 * Math.sin(t * 0.5), 0, -2.45), ry: PI / 2 + 0.3 * Math.cos(t * 0.5), brow: 0, bump: 0};
  const lock = t >= R.n_fridge ? sm((t - 70.4) / 0.18) : 0;
  // Uncle Rick eats the keys: jaw open 71.5-72.7, the keys slide in at 72.75, snap shut, a burp puff at 73.3
  const chew = shot === 'n_couch' ? sm((t - 71.5) / 0.4) * (1 - sm((t - 72.8) / 0.12)) + 0.25 * bell(t, 73.25, 0.08, 0.3) : 0;
  const keysGone = t > 72.85 || t >= R.o_turn;
  const keyPos = (() => { const a = -0.5 * chew, ry = 0.15, rz = 0.14, slide = sm((t - 72.62) / 0.2);
    const y = 0.46 + ry * Math.cos(a) - rz * Math.sin(a), z = 0.06 + ry * Math.sin(a) + rz * Math.cos(a);
    return [COUCH[0] - 0.05, lerp(y + 0.015, 0.5, slide), COUCH[2] - lerp(z, -0.1, slide)] as V3; })();
  const dadCouch: RobloxP | null = shot === 'n_couch' ? (() => { const reach = sm((t - 71.0) / 0.4) * (1 - sm((t - 72.6) / 0.15)), recoil = sm((t - 72.65) / 0.2);
    return {who: DAD, p: hAt(1.85, 0, 0.9 - 0.25 * recoil), ry: 0.8, t, blink: true, expr: recoil > 0.3 ? 'scared' : 'neutral', lean: 0.45 * reach - 0.2 * recoil,
      hands: reach > 0.02 ? {r: [keyPos[0] + 0.05, keyPos[1] + 0.06, keyPos[2] - 0.1], kr: reach, l: [0.2, 1.4 * recoil + 0.9 * (1 - recoil), 0.3], kl: 0.6, space: 'world'} : undefined} as RobloxP; })() : null;
  const L = lights;
  return <>
    <LeoHouse t={t} flick={flick} lights={L} />
    <Toaster p={TOASTER} t={t} face={g.face} turn={g.turn} pop={block ? g.pop * 0.9 : 0} toast={block && t > 63.5 && t < 63.9} burnt={1} smoke={g.smoke} hop={g.hop} />
    {block && <><Plate p={PLATE} /><Stack p={PLATE} n={t >= 64.2 ? 5 : 4} />{t >= 63.78 && t < 64.2 && <Toast p={f5.p} rot={f5.rot} burnt={1} />}<Smoke t={t} k={0.45} p={[PLATE[0], PLATE[1] + 0.1, PLATE[2]]} n={4} /></>}
    {shot !== 'n_couch' && <Roblox c={dad} />}
    {dadCouch && <Roblox c={dadCouch} />}
    {handNew && !(shot === 'p_down' && putDown > 0.98) && shot !== 'n_couch' && <NewToaster p={shot === 'p_down' ? [lerp(handNew[0], newOn[0], putDown), lerp(handNew[1], newOn[1], putDown), lerp(handNew[2], newOn[2], putDown)] : handNew} ry={dad.ry} t={t} />}
    {((shot === 'p_down' && putDown > 0.98)) && <NewToaster p={newOn} ry={PI} t={t} />}
    {/* glory: a warm halo round the new toaster when he lifts it */}
    {shot === 'l_walmart' && handNew && <pointLight position={[handNew[0], handNew[1] + 0.3, handNew[2]]} intensity={3 * sm((t - 66.85) / 0.35)} distance={3} decay={1.6} color="#ffe2a0" />}
    <Roomba p={rb.p} ry={rb.ry} t={t} brow={rb.brow} bump={rb.bump} look={[0, 0.2]} talk={shot === 'n_roomba' ? 0.4 * bell(t, R.n_roomba + 0.45, 0.05, 0.2) : 0} />
    <Fridge p={FRIDGE} t={t} lock={lock} face={{...SUE, t, mood: t >= R.n_fridge ? -0.4 : 0.1, brow: t >= R.n_fridge ? -0.8 * sm((t - 70.4) / 0.2) : 0, open: t >= R.n_fridge ? 0.7 : 1, look: [0.5, -0.1]}} />
    <Couch p={COUCH} ry={PI} t={t} chew={chew} face={{...RICK, t, sleepy: shot === 'n_couch' ? 0.2 : 0.7, mood: shot === 'n_couch' ? 0.3 * sm((t - 72.9) / 0.2) : 0.1, gape: chew * 0.6, shape: 'o', look: shot === 'n_couch' ? [-0.3, 0] : [0, 0]}} />
    {shot === 'n_couch' && !keysGone && <Keys p={keyPos} ry={0.4} />}
    {shot === 'n_couch' && <Smoke t={t} k={0.5 * bell(t, 73.25, 0.1, 0.5)} p={[COUCH[0], 0.85, COUCH[2] - 0.2]} n={4} col="#c8b8a0" />}
    {cereal && <CerealMonth t={t} />}
  </>;
};

/** p_cereal: the bowl, the spoon in Dad's hand, cereal boxes piling up on the island, the desk calendar flipping through November; the new toaster in the bin */
const CerealMonth: React.FC<{t: number}> = ({t}) => { const u = cl((t - R.p_cereal) / 1.8), pages = Math.min(29, Math.floor(u * 30)), flip = (u * 30) % 1;
  const boxes = 1 + Math.floor(u * 9);
  return <group>
    <Bowl p={hAt(-3.0, HS.topY, -0.95)} full={1} />
    {Array.from({length: boxes}, (_, i) => <CerealBox key={i} p={hAt(-2.45 + (i % 5) * 0.21, HS.topY + Math.floor(i / 5) * 0.3, -1.05 - (i % 2) * 0.06)} ry={0.1 * Math.sin(i * 3)} seed={i} />)}
    <group position={hAt(-3.3, HS.topY, -1.45)} rotation-y={PI - 0.35}><Bx s={[0.2, 0.012, 0.14]} p={[0, 0.006, 0]} m={std('#2a2a2a', 0.6)} /><Bx s={[0.012, 0.26, 0.012]} p={[0, 0.13, -0.05]} m={std('#2a2a2a', 0.6)} />
      <group position={[0, 0.24, -0.03]} rotation-x={-0.25}><Calendar p={[0, 0, 0]} page={31 + pages} flip={flip} /></group></group>
    {/* the bin by the island with the new toaster in it */}
    <group position={hAt(-3.75, 0, -0.5)}><Cy r={0.17} r2={0.15} h={0.5} p={[0, 0.25, 0]} m={std('#c8ccd0', 0.35, 0.7)} /><group position={[0, 0.42, 0]} rotation={[0.5, 0.6, 0.3]}><NewToaster p={[0, 0, 0]} t={t} /></group></group>
  </group>; };
export {Remote};
