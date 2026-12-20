// 22 HAUNTED HOUSEWARES block G-K (29.89 - 61.4 s): the town's rules.
// g_sale: a garage sale on Juniper Lane behind police tape; the old things on the table look round, scared.
// g_goodwill: inside Second Chance Thrift - every old thing has a face, flowers, a candle, an R.I.P. tag; a woman lays a flower.
// g_grill: across the street a neighbour flips burgers on a shiny new grill (the uncle's face on the hood, sweating); Leo points
//          and opens his mouth to ask - Dad clamps a hand over it. The neighbour's head turns slowly. Big smile.
// h_hoa / h_lawn: the drone flies up Leo's walk to the doorbell camera - the HOA president: unibrow, bow tie, red REC light;
//          he prints a violation ticket out of his chin ("Grass. Three inches. Violation.").
// i_alarm / i_park: Mr. Peterson, a 1985 wood-panel wagon at the curb. A sedan parks crooked and taps him - he SCREAMS (lights, horn mouth).
// j_friday / j_tv: Main Street, BLACK FRIDAY at TV & RADIO - nobody; a clerk with a sign, a tumbleweed. Outside: an old CRT, FREE - an old man blinks in it.
// k_furn / k_chair / k_face: a yard sale; people walk wide round it. Dad sits in a lovely leather chair... "Excuse me. That's my face."
import React from 'react';
import * as THREE from 'three';
import {robloxPoint, type RobloxP} from '../../engine/chars/roblox';
import {Smoke, type FaceP} from '../../engine/kits/haunted/objects';
import {DoorCam, Wagon, Grill, Crt, Chair} from '../../engine/kits/haunted/objects2';
import {Thrift, thAt, thriftSlots, Oldie, Sign, Tape, Panel} from '../../engine/kits/haunted/sets2';
import {CarProp} from '../../engine/kits/rectangle/town';
import {std, Cy, Bx} from '../../engine/kits/searchhistory/rooms';
import {DAD, LEO, FOLK} from './cast';
import {SHOT_REAL as R} from './timeline';
import {Roblox, World, Leaves, lip, chat} from './common';
type V3 = [number, number, number];
const PI = Math.PI;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const bell = (t: number, t0: number, a: number, b: number) => sm((t - t0) / a) * (1 - sm((t - t0 - a) / b));
const lerp = (a: number, b: number, u: number) => a + (b - a) * cl(u);
const lipF = (t: number, t0: number, t1: number) => (t >= t0 && t <= t1 ? lip(t) : {talk: 0});

// ---------------------------------------------------------------- places (world)
export const SALE: V3 = [2.6, 0, 10.5];      // the garage sale table (S10 lawn), faces the street (-z)
export const GRILL: V3 = [-17.5, 0, 10.8];       // the new grill (S-12 lawn), faces the street
export const CAM_DOOR: V3 = [-7.79, 1.62, -15.93];   // the HOA doorbell, right of Leo's front door, faces the street (+z)
export const WAGON: V3 = [10, 0, -2.9];      // Mr. Peterson at the curb in front of N10, nose -x
export const TVSHOP: V3 = [-70.5, 0, -13];   // TV & RADIO's front (Main Street, west side, faces +x)
export const CRT_P: V3 = [-68.2, 0, -9.6];
export const CHAIR: V3 = [26, 0, 10.8];     // the yard-sale chair (S32 lawn), faces the street (-z)

const UNCLE: Partial<FaceP> = {browCol: '#5a4a3a', brows: 'bushy', mustache: '#6a5440', iris: '#5a4030'};
const OLDMAN: Partial<FaceP> = {browCol: '#c8c8cc', brows: 'bushy', glasses: '#3a2a1a', wrinkles: true, mustache: '#d8d8d8', iris: '#4a6a8a'};
const CHAIRMAN: Partial<FaceP> = {browCol: '#9a9aa0', brows: 'bushy', glasses: '#c8a050', wrinkles: true, iris: '#5a4a3a', lip: '#a86a5a'};

// ---------------------------------------------------------------- g_sale + g_goodwill
const Table: React.FC<{p: V3; w?: number}> = ({p, w = 1.8}) => <group position={p}><Bx s={[w, 0.04, 0.75]} p={[0, 0.74, 0]} m={std('#e8e4dc', 0.5)} />
  {[-1, 1].map((s) => <group key={s}><Bx s={[0.03, 0.74, 0.03]} p={[s * (w / 2 - 0.1), 0.37, -0.3]} m={std('#3a3a3a', 0.4, 0.6)} /><Bx s={[0.03, 0.74, 0.03]} p={[s * (w / 2 - 0.1), 0.37, 0.3]} m={std('#3a3a3a', 0.4, 0.6)} /></group>)}</group>;
const Post: React.FC<{p: V3}> = ({p}) => <group position={p}><Cy r={0.13} r2={0.16} h={0.03} p={[0, 0.015, 0]} m={std('#f2602a', 0.5)} /><Cy r={0.02} r2={0.12} h={0.72} p={[0, 0.39, 0]} m={std('#f2602a', 0.5)} />
  <Cy r={0.06} r2={0.095} h={0.12} p={[0, 0.42, 0]} m={std('#f4f4f0', 0.5)} /></group>;
const SaleSet: React.FC<{t: number}> = ({t}) => { const [x, , z] = SALE, tt = t - R.g_sale;
  // the old things on the table: they look round (scared) and freeze when the camera arrives at "illegal"
  const look = (i: number): [number, number] => [Math.sin(tt * 2.6 + i * 1.7) * 0.8 * (1 - sm((t - 31.5) / 0.2)) + (t > 31.5 ? (i - 1.5) * -0.4 : 0), 0.15 + 0.2 * sm((t - 31.5) / 0.2)];
  const fc = (i: number): Partial<FaceP> => ({look: look(i), open: 1.15 + 0.25 * sm((t - 31.5) / 0.2), brow: 0.7, mood: -0.5, gape: 0.25 * sm((t - 31.5) / 0.2)});
  const posts: V3[] = [[x - 1.7, 0, z - 1.3], [x + 1.7, 0, z - 1.3], [x + 1.7, 0, z + 1.2], [x - 1.7, 0, z + 1.2]];
  return <group>
    <Table p={SALE} />
    {(['lamp', 'kettle', 'radio', 'phone'] as const).map((k, i) => <Oldie key={k} kind={k} p={[x - 0.66 + i * 0.44, 0.76, z - 0.05]} ry={PI} t={t} seed={i + 11} face={fc(i)} />)}
    {/* a box of records, a cardboard box marked 25c */}
    <Bx s={[0.4, 0.3, 0.32]} p={[x + 1.15, 0.15, z - 0.2]} m={std('#b88a5a', 0.9)} /><Bx s={[0.36, 0.3, 0.3]} p={[x - 1.15, 0.15, z + 0.1]} m={std('#c8985a', 0.9)} />
    {posts.map((p, i) => <Post key={i} p={p} />)}
    {posts.map((p, i) => { const q = posts[(i + 1) % 4]; return <Tape key={'t' + i} a={[p[0], 0.62, p[2]]} b={[q[0], 0.62, q[2]]} />; })}
    <Sign p={[x - 2.3, 0, z - 2.5]} ry={PI + 0.15} lines={['GARAGE', 'SALE']} bg="#f2d020" fg="#1a1a1a" strike tilt={0.08} />
    <Sign p={[x + 2.2, 0, z - 2.1]} ry={PI - 0.2} lines={['BY ORDER OF', 'MAPLE FALLS', 'NO SALES'] } bg="#f4f0e4" fg="#8a1e1e" w={0.55} h={0.42} />
  </group>; };
const ThriftSet: React.FC<{t: number}> = ({t}) => { const tt = t - R.g_goodwill;
  // the things turn their eyes to the camera, sad; the woman (FOLK 5) kneels and lays a flower at the radio on the middle table
  const faces = (i: number): Partial<FaceP> => ({mood: -0.6, brow: 0.9, open: 0.9, look: [Math.sin(i * 2.1) * 0.5 * (1 - sm(tt / 0.8)), 0.1], sleepy: 0.25});
  const sl = thriftSlots(), at = sl[sl.length - 4].p, wP = thAt(at[0] + 0.1, 0, at[2] + 0.85);
  const lay = sm((tt - 0.4) / 0.7);
  const woman: RobloxP = {who: FOLK[5], p: wP, ry: PI, t, blink: true, expr: 'sad', lean: 0.35 + 0.25 * lay, nod: 0.45, body: {y: -0.2 * lay}, legs: {l: [0.9 * lay, 0, 1.3 * lay], r: [0.2 * lay, 0, 0.5 * lay], k: 1},
    hands: {r: thAt(at[0] + 0.1, 0.92 - 0.1 * lay, at[2] + 0.45 - 0.05 * lay), l: [0.12, 1.0, 0.25], kr: 1, kl: 0.8, space: 'world'}};
  const man: RobloxP = {who: FOLK[6], p: thAt(-2.6, 0, -2.2), ry: PI, t, blink: true, expr: 'sad', nod: 0.4, hands: {l: [0.1, 0.95, 0.2], r: [-0.1, 0.95, 0.2], k: 1, space: 'local'}};
  const handR = robloxPoint(woman, 'handR');
  return <><Thrift t={t} faces={faces} /><Roblox c={woman} /><Roblox c={man} />
    {/* the flower she lays (a red rose) */}
    <group position={[handR[0], handR[1] - 0.02, handR[2]]} rotation-x={PI / 2 - 0.3}><Cy r={0.004} h={0.22} p={[0, 0, 0]} m={std('#3a6a2a', 0.8)} seg={4} /><mesh position={[0, 0.12, 0]}><sphereGeometry args={[0.022, 10, 8]} /><meshStandardMaterial color="#c81e2a" roughness={0.6} /></mesh></group>
  </>; };

// ---------------------------------------------------------------- g_grill
const Spatula: React.FC<{p: V3; rot: [number, number, number]}> = ({p, rot}) => <group position={p} rotation={rot}><Bx s={[0.02, 0.02, 0.22]} p={[0, 0, 0.11]} m={std('#2a2a2a', 0.5)} /><Bx s={[0.08, 0.004, 0.1]} p={[0, 0, 0.27]} m={std('#d8dce0', 0.2, 1)} /></group>;
const GrillSet: React.FC<{t: number}> = ({t}) => { const tt = t - R.g_grill, [gx, , gz] = GRILL;
  const ask = sm((t - 35.25) / 0.25), clamp = sm((t - 35.72) / 0.18), turn = sm((t - 36.0) / 0.7), grin = sm((t - 36.6) / 0.3);
  // the uncle on the hood: sweating, eyes darting to Leo for help; when Dad stops Leo he looks down, sad; the neighbour turns -> he freezes, fake smile
  const gface: FaceP = {...UNCLE, t, seed: 21, open: 1.2 - 0.1 * turn, brow: 0.8 - 0.4 * turn, mood: -0.4 + 0.9 * grin, look: [lerp(0.5 * Math.sin(tt * 5), -0.7, ask) * (1 - turn) + 0.6 * turn, -0.1 * (1 - ask)], gape: 0.25 * ask * (1 - clamp)};
  const flip = Math.max(0, Math.sin(tt * 3.4)), nb: V3 = [gx + 0.15, 0, gz + 0.75];
  const neighbor: RobloxP = {who: FOLK[2], p: nb, ry: PI - 0.6 * turn, t, blink: true, expr: grin > 0.5 ? 'grin' : 'smile', look: -1.0 * turn, nod: 0.25 * (1 - turn),
    hands: {r: [gx - 0.2, 1.0 + 0.12 * flip * (1 - turn), gz - 0.05], l: [gx + 0.6, 0.95, gz + 0.3], kr: 1 - 0.4 * turn, kl: 0.6, space: 'world'}};
  const leoP: V3 = [gx - 0.6, 0, 7.0], dadP: V3 = [gx - 1.4, 0, 6.8];
  const leo: RobloxP = {who: LEO, p: leoP, ry: 0.15, t, blink: true, expr: clamp > 0.3 ? 'wow' : ask > 0.3 ? 'wow' : 'neutral', lean: -0.15 * clamp, look: 0.3 * (1 - clamp) - 0.5 * clamp, talk: ask * (1 - clamp) * 0.7,
    wave: 0, hands: ask > 0.01 ? {r: [gx - 0.3, 1.3, 7.8], kr: ask * (1 - clamp * 0.7), space: 'world'} : undefined};
  const lh = robloxPoint({...leo}, 'head');
  const dad: RobloxP = {who: DAD, p: dadP, ry: 0.45, t, blink: true, expr: clamp > 0.3 ? 'scared' : 'neutral', lean: 0.1 * clamp, look: 0.4,
    hands: clamp > 0.01 ? {l: [lh[0] + 0.02, lh[1] - 0.06, lh[2] + 0.16], r: [lh[0] - 0.1, lh[1] - 0.3, lh[2] - 0.05], kl: clamp, kr: clamp * 0.8, space: 'world'} : undefined};
  return <group>
    <Grill p={GRILL} ry={PI} t={t} face={gface} lid={0} />
    <Smoke t={t} k={0.5} p={[gx, 1.25, gz + 0.35]} n={6} />
    <Roblox c={neighbor} />
    {(() => { const h = robloxPoint(neighbor, 'handR'); return <Spatula p={h} rot={[-0.4 - 0.5 * flip * (1 - turn), PI - 0.6 * turn, 0]} />; })()}
    <Roblox c={leo} /><Roblox c={dad} />
    {/* a few sweat drops on the hood */}
    {[0, 1, 2].map((i) => { const u = ((tt * 0.9 + i * 0.33) % 1); return <mesh key={i} position={[gx - 0.12 + i * 0.12, 1.28 - 0.18 * u, gz - 0.36 - 0.03 * u]} scale={[1, 1.4, 1]}><sphereGeometry args={[0.008, 8, 6]} /><meshStandardMaterial color="#c8e8f8" roughness={0.05} transparent opacity={0.8 * (1 - u)} /></mesh>; })}
  </group>; };

// ---------------------------------------------------------------- h_hoa + h_lawn
/** the violation ticket printing out of the doorbell's chin */
function ticketTex() { const W = 128, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!; g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#c81e1e'; g.font = 'bold 20px Arial'; g.textAlign = 'center'; g.fillText('VIOLATION', W / 2, 40); g.fillStyle = '#222'; g.font = '14px monospace';
  ['LAWN: 3.0 IN', 'MAX: 2.5 IN', 'FINE: $250', '', 'HOA OF', 'MAPLE FALLS'].forEach((s, i) => g.fillText(s, W / 2, 80 + i * 24)); g.fillRect(14, 230, W - 28, 3); return c; }
let _tk: THREE.Material | null = null;
const Ticket: React.FC<{p: V3; len: number; curl: number}> = ({p, len, curl}) => { _tk ??= (() => { const t = new THREE.CanvasTexture(ticketTex()); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({map: t, roughness: 0.8, side: THREE.DoubleSide}); })();
  if (len < 0.002) return null; const tex = (_tk as THREE.MeshStandardMaterial).map!; tex.repeat.set(1, len / 0.12); tex.offset.set(0, 1 - len / 0.12);
  return <group position={p} rotation-x={curl}><mesh position={[0, -len / 2, 0]} material={_tk}><planeGeometry args={[0.04, len]} /></mesh></group>; };
const HoaSet: React.FC<{t: number}> = ({t}) => {
  const lawn = t >= R.h_lawn;
  // h_hoa: the eye follows Dad on the lawn (left), snaps to the camera at "camera" (39.58) and narrows; h_lawn: talks; the ticket prints
  const snap = sm((t - 39.5) / 0.15);
  const look: [number, number] = lawn ? [0.15 * Math.sin(t * 3), -0.2] : [lerp(-0.8 + 0.2 * Math.sin(t * 1.5), 0, snap), lerp(-0.4, 0, snap)];
  const talk = lawn ? lipF(t, 41.5, 43.4).talk : 0;
  const tick = lawn ? sm((t - 41.6) / 1.5) * 0.12 : 0;
  const dad: RobloxP = {who: DAD, p: [-5.6, 0.02, -9.4 + 0.4 * Math.sin((t - 37.7) * 0.4)], ry: PI - 0.4, t, blink: true, expr: 'neutral', look: 0.2, hands: {r: [-0.25, 1.15, 0.25], kr: 1, space: 'local'}};
  const mug = robloxPoint(dad, 'handR');
  return <group>
    <DoorCam p={CAM_DOOR} t={t} look={look} brow={lawn ? -0.8 : -0.45 - 0.35 * snap} squint={lawn ? 0.15 : 0.35 * snap} talk={talk} />
    <Ticket p={[CAM_DOOR[0], CAM_DOOR[1] - 0.066, CAM_DOOR[2] + 0.02]} len={tick} curl={0.25 * sm(tick / 0.12)} />
    <Bx s={[0.07, 0.14, 0.06]} p={[CAM_DOOR[0], CAM_DOOR[1], CAM_DOOR[2] - 0.03]} m={std('#e8e4d8', 0.5)} />
    {!lawn && <><Roblox c={dad} /><Cy r={0.04} h={0.1} p={[mug[0], mug[1] + 0.03, mug[2]]} m={std('#c83a2a', 0.4)} /></>}
  </group>; };

// ---------------------------------------------------------------- i_alarm + i_park
const WagonSet: React.FC<{t: number}> = ({t}) => {
  const park = t >= R.i_park, tt = t - R.i_park;
  // the bad parker: in from +x along the lane at z -1.9, swings in crooked and taps the wagon's back bumper at 46.9 (park badly);
  // the scream from 47.3; the sedan backs off fast at 48.2
  // nose-in at an angle into the curb behind him, its tail left out in the road; the nose taps his back bumper at 46.86
  const arrive = sm(tt / 0.47), tap = bell(t, 46.86, 0.06, 0.3), back = sm((t - 48.2) / 0.9);
  const sx = lerp(26, 14.7, arrive) + 0.1 * tap + 9 * back * back, sz = lerp(-1.6, -1.5, arrive) + 1.2 * back, sry = PI / 2 - 0.5 * sm((tt - 0.1) / 0.37) * (1 - back * 0.6);
  const scream = park ? sm((t - 47.3) / 0.12) : 0, startle = bell(t, 46.86, 0.05, 0.35);
  const brow = park ? -1 * scream + 0.6 * startle : -0.45;
  return <group>
    <Wagon p={[WAGON[0] - 0.07 * tap, WAGON[1], WAGON[2]]} ry={-PI / 2} t={t} scream={park ? Math.max(scream * (0.75 + 0.25 * Math.abs(Math.sin(t * 22))), startle * 0.4) : 0.06 + 0.05 * Math.max(0, Math.sin(t * 2.1))} flash={scream} brow={brow} />
    {park && <CarProp x={sx} z={sz} ry={sry} col="#8ab0c8" seed={7} tip={0.02 * tap} />}
  </group>; };

// ---------------------------------------------------------------- j_friday + j_tv
const Tumbleweed: React.FC<{p: V3; rot: number}> = ({p, rot}) => <group position={p} rotation={[rot, rot * 0.3, 0]}>{Array.from({length: 14}, (_, i) => <mesh key={i} rotation={[i * 0.7, i * 1.3, i * 0.4]}><torusGeometry args={[0.22, 0.008, 4, 18]} /><meshStandardMaterial color="#8a6a3a" roughness={1} /></mesh>)}</group>;
const FridaySet: React.FC<{t: number}> = ({t}) => { const [fx, , fz] = TVSHOP, tt = t - R.j_friday;
  const clerk: RobloxP = {who: FOLK[9], p: [fx + 1.2, 0.09, fz - 2.2], ry: PI / 2 - 0.2, t, blink: true, expr: 'sad', nod: 0.35, lean: 0.1, hands: {l: [0.18, 1.05, 0.25], r: [-0.18, 1.05, 0.25], k: 1, space: 'local'}};
  const ch = robloxPoint(clerk, 'chest');
  const tw = -1 + tt * 3.2, twy = 0.25 + Math.abs(Math.sin(tt * 5)) * 0.25;
  // passers-by on the far (east) sidewalk, walking quickly, not looking
  const walkers: RobloxP[] = [[-66.9, -24, 1, 1], [-67.4, -1, -1, 10]].map(([x, z0, dir, k]) => { const v = 1.5; return {who: FOLK[k], p: [x, 0.09, z0 + dir * v * tt] as V3, ry: dir > 0 ? 0 : PI, t, walk: v * tt / 0.55, stride: 1, blink: true, expr: 'neutral', look: dir * 0.7} as RobloxP; });
  return <group>
    <Panel p={[fx + 0.12, 4.35, fz]} ry={PI / 2} lines={['BLACK FRIDAY']} bg="#0e0e10" fg="#f2c230" w={6.4} h={0.9} glow={0.25} />
    <Panel p={[fx + 0.08, 2.1, fz - 2.5]} ry={PI / 2} lines={['DOORBUSTER', 'ALL TVs 70% OFF']} bg="#c81e1e" fg="#ffffff" w={1.6} h={0.8} glow={0.2} />
    <Panel p={[fx + 0.08, 2.1, fz + 2.6]} ry={PI / 2} lines={['PLEASE', 'COME IN']} bg="#f2d020" fg="#1a1a1a" w={1.2} h={0.7} />
    <Roblox c={clerk} />
    <Panel p={[ch[0] + 0.3, ch[1] - 0.05, ch[2] - 0.06]} ry={PI / 2 - 0.2} lines={['SALE', '$99 TV']} bg="#f4f0e4" fg="#c81e1e" w={0.5} h={0.36} />
    {tw < 14 && <Tumbleweed p={[fx + 3.2, twy, fz - 6 + tw]} rot={-tt * 6} />}
    {walkers.map((c, i) => <Roblox key={i} c={c} />)}
    {/* the old TV left on the curb */}
    <CrtCurb t={t} />
  </group>; };
const CrtCurb: React.FC<{t: number}> = ({t}) => { const tv = t >= R.j_tv;
  const face: FaceP = {...OLDMAN, t, seed: 51, open: tv ? 1.05 + 0.25 * sm((t - 53.3) / 0.15) : 0.95, mood: tv ? 0.2 : 0, brow: tv ? 0.3 + 0.4 * sm((t - 53.3) / 0.15) : 0, look: tv ? [Math.sin((t - 52.5) * 2.2) * 0.6 * (1 - sm((t - 53.3) / 0.15)), 0.05] : [0.5, 0], blink: true};
  return <group>
    <Bx s={[0.5, 0.32, 0.42]} p={[CRT_P[0], 0.16 + 0.09, CRT_P[2]]} m={std('#2a5aa8', 0.6)} />
    <Crt p={[CRT_P[0], 0.41, CRT_P[2]]} ry={PI / 2 + 0.25} t={t} face={face} on={0.55} w={0.55} />
    <Sign p={[CRT_P[0] + 0.45, 0.09, CRT_P[2] + 0.55]} ry={PI / 2 + 0.5} lines={['FREE']} bg="#f4f0e4" fg="#1a1a1a" w={0.42} h={0.28} post={0.3} tilt={-0.1} />
  </group>; };

// ---------------------------------------------------------------- k_furn + k_chair + k_face
const YardSet: React.FC<{t: number}> = ({t}) => { const [cx, , cz] = CHAIR, furn = t < R.k_chair, faceShot = t >= R.k_face;
  // Dad: walks up the lawn (56.83), turns, drops into the chair with a happy sigh (57.5-58.0), sinks in; "Excuse me" (59.62): he springs out to his right
  const tc = t - R.k_chair, arrive = sm(tc / 0.55), turn = sm((tc - 0.45) / 0.3), sit = sm((tc - 0.7) / 0.45), jump = sm((t - 59.62) / 0.28), away = sm((t - 59.75) / 0.6);
  const standP: V3 = [cx, 0, cz - 0.62], seatP: V3 = [cx, 0.13, cz - 0.06 - 0.12];
  const dadP: V3 = jump > 0 ? [lerp(seatP[0], cx + 1.3, away), lerp(seatP[1], 0, jump) + 0.32 * Math.sin(cl((t - 59.62) / 0.45) * PI), lerp(seatP[2], cz - 1.0, away)]
    : [lerp(lerp(cx - 1.6, standP[0], arrive), seatP[0], sit), lerp(0, seatP[1], sit), lerp(lerp(cz - 2.2, standP[2], arrive), seatP[2], sit)];
  const dad: RobloxP = {who: DAD, p: dadP, ry: jump > 0 ? lerp(PI, PI - 1.2, away) : lerp(0.6, PI, turn), t, blink: true, walk: (arrive * 2.2 + away * 2) / 0.55, stride: (1 - turn) * arrive * (1 - sit) + bell(t, 59.75, 0.15, 0.4),
    sit: sit * (1 - jump), sitFix: true, expr: jump > 0.2 ? 'scared' : sit > 0.6 ? 'smile' : 'neutral', lean: -0.25 * jump, look: jump > 0 ? 0.6 * away : 0,
    hands: sit > 0.5 && jump < 0.1 ? {l: [cx - 0.38, 0.8, cz - 0.12], r: [cx + 0.38, 0.8, cz - 0.12], k: sit, space: 'world'} : jump > 0.1 ? {l: [0.3, 1.55, 0.3], r: [-0.3, 1.55, 0.3], k: jump, space: 'local'} : undefined};
  // the chair's face: asleep under Dad; at "Excuse me" eyes open, annoyed; talks "That's my face"
  const talk = faceShot ? lipF(t, 59.6, 61.2) : {talk: 0};
  const face: FaceP = {...CHAIRMAN, t, seed: 31, open: faceShot ? 1.0 : 0, blink: faceShot, brow: faceShot ? -0.7 : 0, mood: faceShot ? -0.5 : 0.1, talk: talk.talk, shape: (talk as {mouthShape?: 'o' | 'e' | 'm'}).mouthShape, look: faceShot ? [0.4 * (1 - away) + 0.5 * away, 0.2] : [0, 0], sleepy: faceShot ? 0.15 : 1};
  // passers-by: on the sidewalk (z 5.9) they bend out into the road round the sale
  const tk = t - R.k_furn;
  const pass: RobloxP[] = [[23.2, 1, 11], [20.0, 1, 2], [29.2, -1, 8], [32.6, -1, 0]].map(([x0, dir, k], i) => { const v = 1.35, x = x0 + dir * v * tk, near = Math.exp(-((x - cx) ** 2) / 18), z = 5.9 - 3.4 * near;
    return {who: FOLK[k], p: [x, 0.05, z] as V3, ry: (dir > 0 ? PI / 2 : -PI / 2) - dir * 0.6 * Math.sign(cx - x) * near * (1 - near) * 2.5, t, walk: v * tk / 0.55, stride: 1, blink: true, expr: near > 0.3 ? 'worried' : 'neutral', look: -dir * 0.9 * near} as RobloxP; });
  const seller: RobloxP = {who: FOLK[7], p: [cx + 2.2, 0.01, cz + 1.3], ry: PI - 0.4, t, sit: 1, sitFix: true, blink: true, expr: 'smile', idle: 0.6};
  return <group>
    <Chair p={CHAIR} ry={PI} t={t} face={face} squash={sit * (1 - jump) * 0.5} />
    {!furn && <Roblox c={dad} />}
    {/* the rest of the sale: a lamp on a side table, a dresser with a mirror, a lawn chair for the seller, the sign */}
    <group position={[cx - 1.3, 0, cz + 0.2]}><Bx s={[0.45, 0.55, 0.45]} p={[0, 0.275, 0]} m={std('#6a4428', 0.5)} /><Oldie kind="lamp" p={[0, 0.55, 0]} ry={PI} t={t} seed={33} face={{mood: -0.3, brow: 0.6, look: [0.6, 0], open: 1.1}} /></group>
    <group position={[cx + 1.4, 0, cz + 0.6]} rotation-y={PI}><Bx s={[1.1, 0.8, 0.45]} p={[0, 0.4, 0]} m={std('#8a5a32', 0.5)} />{[0.2, 0.45, 0.68].map((y) => <Bx key={y} s={[1.0, 0.18, 0.01]} p={[0, y, 0.228]} m={std('#7a4a26', 0.5)} cast={false} />)}
      <Bx s={[0.7, 0.8, 0.03]} p={[0, 1.25, -0.1]} m={std('#6a4428', 0.5)} /><mesh position={[0, 1.25, -0.08]}><planeGeometry args={[0.6, 0.7]} /><meshStandardMaterial color="#cfd8dc" metalness={1} roughness={0.05} /></mesh></group>
    <group position={[cx + 2.2, 0, cz + 1.3]} rotation-y={PI - 0.4}><Bx s={[0.5, 0.04, 0.45]} p={[0, 0.42, 0]} m={std('#2a6a8a', 0.6)} /><Bx s={[0.5, 0.5, 0.04]} p={[0, 0.7, -0.22]} rx={-0.15} m={std('#2a6a8a', 0.6)} />
      {[-0.23, 0.23].map((x) => <Bx key={x} s={[0.02, 0.42, 0.42]} p={[x, 0.21, 0]} m={std('#c8ccd0', 0.3, 0.8)} />)}</group>
    <Roblox c={seller} />
    <Sign p={[cx - 2.6, 0, 7.7]} ry={PI + 0.25} lines={['YARD SALE', 'EVERYTHING', 'MUST GO']} bg="#f4f0e4" fg="#c81e1e" w={0.75} h={0.5} />
    {furn && pass.map((c, i) => <Roblox key={i} c={c} />)}
  </group>; };

// ---------------------------------------------------------------- the block
export const TownG: React.FC<{t: number; shot: string; cam: THREE.Vector3}> = ({t, shot, cam}) => {
  if (shot === 'g_goodwill') return <ThriftSet t={t} />;
  return <><World cam={cam} />
    {shot === 'g_sale' && <SaleSet t={t} />}
    {shot === 'g_grill' && <GrillSet t={t} />}
    {(shot === 'h_hoa' || shot === 'h_lawn') && <HoaSet t={t} />}
    {(shot === 'i_alarm' || shot === 'i_park') && <WagonSet t={t} />}
    {(shot === 'j_friday' || shot === 'j_tv') && <FridaySet t={t} />}
    {shot.startsWith('k_') && <YardSet t={t} />}
    <Leaves t={t} cam={cam} n={90} r={10} />
  </>;
};
export {chat};
