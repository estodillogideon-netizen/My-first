// 22 HAUNTED HOUSEWARES block C-F (9.34 - 29.89 s): Grandpa, Aunt Sue, Uncle Rick, Mr. Nibbles - all in Leo's house.
// c_roomba: floor-level tracking beside Grandpa the Roomba cruising the living room (cap, walrus mustache, a sock gets sucked up).
// c_corner: stuck in the corner by the TV - bump, back off, bump, rock; brows furious.  c_dog: he rolls up to Biscuit and YELLS (mustache flapping).
// d_fridge: Aunt Sue the 1970s avocado fridge bats her lashes.  d_open: 10:47 P.M., Mom in her robe tiptoes in and opens the door - the light.
// d_again: "Again, Linda? Really?" - Sue talks down at her; Mom frozen with the cake.
// e_couch / e_noticed / e_1998: Uncle Rick the 1998 floral couch; the family sits on him watching TV; he yawns, snores, a 1998 TV Guide.
// f_remote / f_hide: Mr. Nibbles the remote peeks out between the cushions while Leo hunts for him; Grandpa rolls past - he ducks, shaking.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {sitHeight, type RobloxP} from '../../engine/chars/roblox';
import {LeoHouse, HS, hAt} from '../../engine/kits/haunted/house';
import {Toaster, Roomba, Fridge, Couch, Remote, type FaceP} from '../../engine/kits/haunted/objects';
import {RDog} from '../../engine/kits/lightsout/props';
import {std, Cy, Bx, mat} from '../../engine/kits/searchhistory/rooms';
import {cv} from '../../engine/kits/suburb/matlib';
import {DAD, MOM, MOM_PJ, LEO} from './cast';
import {SHOT_REAL as R} from './timeline';
import {Roblox, lip} from './common';
type V3 = [number, number, number];
const PI = Math.PI;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const bell = (t: number, t0: number, a: number, b: number) => sm((t - t0) / a) * (1 - sm((t - t0 - a) / b));
const lerp = (a: number, b: number, u: number) => a + (b - a) * cl(u);

// ---------------------------------------------------------------- the relatives' faces (shared looks)
const SUE: Partial<FaceP> = {iris: '#4a7a3a', lashes: true, shadow: '#5a8ad8', lip: '#e0507a', browCol: '#6a3a1a', blush: '#f08aa0'};
const RICK: Partial<FaceP> = {browCol: '#3a2a1a', brows: 'bushy', mustache: '#4a3020'};
const GRAN: Partial<FaceP> = {iris: '#6a8aa8', shadow: '#a87092', lashes: true, lip: '#b8384a', glasses: '#8a2a5a', catEye: true, blush: '#f08aa0', browCol: '#8a8a92', wrinkles: true};
const NIB: Partial<FaceP> = {browCol: '#c89060', brows: 'thin', blush: '#f0a0b0'};
/** the props that always stand in the house (Grandma on the island, Sue in the corner, Rick facing the TV) when a shot doesn't animate them */
const Home: React.FC<{t: number; night?: boolean; tvOn?: number; skip?: ('toaster' | 'fridge' | 'couch')[]}> = ({t, night = false, tvOn = 0, skip = []}) => <>
  <LeoHouse t={t} night={night} tvOn={tvOn} lights={night ? 0.12 : 1} morning={night ? 0 : 1} />
  {!skip.includes('toaster') && <Toaster p={hAt(HS.toaster[0], HS.toaster[1], HS.toaster[2])} t={t} face={{...GRAN, t, mood: 0.3, open: night ? 0 : 1, blink: !night}} toast={false} />}
  {!skip.includes('fridge') && <Fridge p={hAt(HS.fridge[0], 0, HS.fridge[2])} t={t} face={{...SUE, t, mood: 0.2, look: [0.4, -0.2], open: night ? 0 : 1, blink: !night}} />}
  {!skip.includes('couch') && <Couch p={hAt(HS.couch[0], 0, HS.couch[2])} ry={PI} t={t} face={{...RICK, t, sleepy: 0.85, mood: 0.1}} />}
</>;

// ---------------------------------------------------------------- c_roomba / c_corner / c_dog
/** Grandpa's cruise (c_roomba): across the living room along z = -1.0, 0.9 m/s, a little swagger */
export const roombaCruise = (t: number): {p: V3; ry: number} => { const u = t - R.c_roomba; return {p: hAt(0.1 + 0.9 * u, 0, -1.0 + 0.06 * Math.sin(u * 2.2)), ry: PI / 2 - 0.13 * Math.cos(u * 2.2)}; };
const CORNER: V3 = hAt(4.62, 0, -3.12);
const Sock: React.FC<{p: V3; ry: number; k: number}> = ({p, ry, k}) => <group position={p} rotation-y={ry} scale={[1, 1, Math.max(0.01, k)]}>
  <Bx s={[0.07, 0.02, 0.22]} p={[0, 0.01, -0.11]} m={std('#f4f0e8', 0.9)} /><Bx s={[0.07, 0.021, 0.04]} p={[0, 0.011, -0.2]} m={std('#c83a2a', 0.9)} /></group>;
export const LivingC: React.FC<{t: number; shot: string}> = ({t, shot}) => {
  let rb: {p: V3; ry: number; talk?: number; brow?: number; bump?: number; tilt?: number; look?: [number, number]} = {p: CORNER, ry: 0};
  let dog = {p: hAt(1.85, 0, -1.2), ry: PI / 2, look: 0, lift: 0, wag: 0.6};
  if (shot === 'c_roomba') { const c = roombaCruise(t); rb = {...c, brow: 0.2, look: [0.3, 0]}; }
  else if (shot === 'c_corner') { const u = t - R.c_corner, ph = (u * 2.6) % 1, hit = Math.max(0, 1 - ph * 5), back = Math.sin(ph * PI) * 0.07, swing = 0.3 * Math.sin(Math.floor(u * 2.6) * 2.1);
    const dir = Math.atan2(1, -1) + swing; rb = {p: [CORNER[0] - Math.sin(dir) * back, 0, CORNER[2] - Math.cos(dir) * back], ry: dir, brow: -0.9, bump: hit, tilt: -0.08 * hit, talk: 0.4 * hit, look: [0, 0.3]}; }
  else { const u = t - R.c_dog, roll = sm(u / 0.5), yell = u > 0.45 ? 0.5 + 0.5 * Math.abs(Math.sin(u * 17)) : 0, x = lerp(3.4, 2.58, roll);
    rb = {p: hAt(x, 0, -1.2), ry: -PI / 2, talk: yell, brow: -1, tilt: -0.05 * yell, look: [0, 0.4]};
    const scoot = sm((u - 0.8) / 0.5); dog = {p: hAt(1.85 - 0.35 * scoot, 0, -1.2), ry: PI / 2, look: 0.15 * Math.sin(u * 3), lift: -0.3 * sm((u - 0.45) / 0.2), wag: 0}; }
  const cr = shot === 'c_roomba' ? roombaCruise(t) : null, sockK = cr ? 1 - sm((t - 11.2) / 0.35) : 0;
  return <><Home t={t} />
    <Roomba p={rb.p} ry={rb.ry} t={t} talk={rb.talk ?? 0} brow={rb.brow ?? 0} bump={rb.bump ?? 0} tilt={rb.tilt ?? 0} look={rb.look ?? [0, 0]} />
    {sockK > 0.01 && <Sock p={t < 11.2 ? hAt(2.0, 0.002, -1.0) : [cr!.p[0] + 0.15, 0.002, cr!.p[2]]} ry={PI / 2} k={sockK} />}
    <RDog p={dog.p} ry={dog.ry} s={1.15} wag={dog.wag} collar="#c83a2a" glow={0} fur="#d8a050" look={dog.look} lift={dog.lift} />
  </>;
};

// ---------------------------------------------------------------- d_fridge / d_open / d_again
const FRIDGE: V3 = hAt(HS.fridge[0], 0, HS.fridge[2]);
const MOM_END: V3 = hAt(-4.6, 0, -2.12);
const momNight = (t: number): RobloxP => {
  const u = sm((t - R.d_open - 0.05) / 1.1), p: V3 = [lerp(hAt(-3.7, 0, 0)[0], MOM_END[0], u), 0, lerp(-0.6, MOM_END[2], u)], walking = t < R.d_open + 1.15;
  const tip = walking ? 0.5 + 0.5 * Math.sin((t - R.d_open) * 9) : 0, grab = sm((t - 17.75) / 0.3), freeze = t > R.d_again;
  return {who: MOM_PJ, p, ry: walking ? Math.atan2(MOM_END[0] - hAt(-3.7, 0, 0)[0], MOM_END[2] + 0.6) : PI + 0.15, t, blink: !freeze, walk: u * 1.5 / 0.45, stride: walking ? 0.8 : 0,
    expr: freeze ? (t < R.d_again + 0.25 ? 'wow' : 'scared') : 'smile', lean: walking ? 0.25 : 0.05, nod: freeze ? -0.35 : 0.1, look: freeze ? 0.25 : 0,
    body: walking ? {y: 0.02 * tip} : undefined,
    hands: freeze ? {l: [0.1, 1.05, 0.32], r: [-0.1, 1.05, 0.34], k: 1, space: 'local'} : grab > 0.01 ? {r: [FRIDGE[0] + 0.32, 0.95, FRIDGE[2] + 0.48], kr: grab * (1 - sm((t - 18.2) / 0.3)), space: 'world'} : {l: [0.2, 1.3, 0.25], r: [-0.2, 1.3, 0.25], k: walking ? 0.6 : 0, space: 'local'}};
};
/** a slice of chocolate cake on a saucer (Mom's crime) */
const Cake: React.FC<{p: V3; ry: number}> = ({p, ry}) => <group position={p} rotation-y={ry}><Cy r={0.09} h={0.01} p={[0, 0, 0]} m={std('#f6f4ee', 0.3)} seg={20} />
  <mesh position={[0, 0.045, 0]} rotation-y={-0.5}><cylinderGeometry args={[0.07, 0.07, 0.08, 12, 1, false, 0, 0.9]} /><meshStandardMaterial color="#4a2418" roughness={0.6} /></mesh>
  <mesh position={[0, 0.088, 0]} rotation-y={-0.5}><cylinderGeometry args={[0.07, 0.07, 0.008, 12, 1, false, 0, 0.9]} /><meshStandardMaterial color="#f4ecdc" roughness={0.5} /></mesh></group>;
export const KitchenD: React.FC<{t: number; shot: string}> = ({t, shot}) => {
  const night = shot !== 'd_fridge';
  let face: FaceP = {...SUE, t, mood: 0.55, look: [0.2, -0.1], brow: 0.35, open: 1.05};
  let door = 0;
  if (shot === 'd_fridge') face = {...face, mood: 0.6 + 0.2 * bell(t, 15.9, 0.2, 0.5), wink: bell(t, 16.2, 0.1, 0.35), look: [0.1, -0.05]};
  if (shot === 'd_open') { door = sm((t - 17.95) / 0.45); face = {...SUE, t, open: lerp(0, 1.1, sm((t - 18.25) / 0.2)), blink: false, brow: -0.4 * sm((t - 18.25) / 0.2), mood: -0.2, look: [-0.3, -0.8]}; }
  if (shot === 'd_again') { door = 1; const L = lip(t);
    face = {...SUE, t, talk: L.talk, shape: L.mouthShape, brow: t < 19.6 ? -0.7 : 0.6, mood: t < 19.6 ? -0.4 : -0.15, look: [-0.35, -0.85], open: t > 19.7 ? 1.25 : 0.95, gape: 0}; }
  const mom = night ? momNight(t) : null;
  return <><Home t={t} night={night} skip={['fridge']} />
    <Fridge p={FRIDGE} t={t} face={face} door={door} lean={shot === 'd_again' ? -0.03 * sm((t - 19.65) / 0.2) : 0} />
    {mom && <Roblox c={mom} />}
    {mom && t > R.d_again && <Cake p={[mom.p[0] + 0.05, 1.08, mom.p[2] - 0.36]} ry={0.3} />}
  </>;
};

// ---------------------------------------------------------------- e_couch / e_noticed / e_1998
const COUCH: V3 = hAt(HS.couch[0], 0, HS.couch[2]);
/** a seat on the couch (lx = the couch's own x: -0.57 / 0 / 0.57), facing the TV (-z) */
const seat = (lx: number): V3 => [COUCH[0] - lx, 0.52 - 0.45 + 0.0 * sitHeight(DAD), COUCH[2] - 0.12];
function guideTex() { const W = 256, H = 340, [c, g] = cv(W, H); g.fillStyle = '#f4f0e4'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8202a'; g.fillRect(0, 0, W, 70);
  g.fillStyle = '#fff'; g.font = 'bold 52px Arial'; g.textAlign = 'center'; g.fillText('TV GUIDE', W / 2, 54); g.fillStyle = '#1a1a1a'; g.font = 'bold 30px Arial'; g.fillText('FALL 1998', W / 2, 120);
  g.fillStyle = '#6a8ac8'; g.fillRect(28, 140, W - 56, 150); g.fillStyle = '#f2c230'; g.font = 'bold 26px Arial'; g.fillText('NEW SEASON!', W / 2, 225); return c; }
const Guide: React.FC<{p: V3; ry: number}> = ({p, ry}) => { const m = useMemo(() => mat('tvguide', () => new THREE.MeshStandardMaterial({map: (() => { const t = new THREE.CanvasTexture(guideTex()); t.colorSpace = THREE.SRGBColorSpace; return t; })(), roughness: 0.7})), []);
  return <mesh position={p} rotation={[-PI / 2, 0, ry]} material={m} castShadow><boxGeometry args={[0.2, 0.27, 0.006]} /></mesh>; };
export const LivingE: React.FC<{t: number; shot: string}> = ({t, shot}) => {
  let face: FaceP = {...RICK, t, sleepy: 0.8, mood: 0.15};
  if (shot === 'e_couch') face = {...face, sleepy: 0.6 - 0.3 * bell(t, 21.3, 0.2, 0.5), mood: 0.3, look: [0.2, 0]};
  if (shot === 'e_noticed') { const yawn = bell(t, 22.1, 0.35, 0.5); face = {...face, gape: yawn, sleepy: 0.7 + 0.3 * yawn, look: [Math.sin((t - 22.6) * 3) * 0.7 * sm((t - 22.6) / 0.2), 0], shape: 'o'}; }
  if (shot === 'e_1998') { const snore = 0.5 + 0.5 * Math.sin((t - 23.6) * 4.2); face = {...face, sleepy: 1, open: 0, blink: false, gape: 0.25 * snore, shape: 'o'}; }
  const fam = shot === 'e_noticed';
  const sit = (who: string, lx: number, look: number, extra: Partial<RobloxP> = {}): RobloxP => ({who, p: seat(lx), ry: PI, t, sit: 1, sitFix: true, blink: true, expr: 'neutral', look, idle: 0.5, ...extra});
  return <><Home t={t} skip={['couch']} tvOn={fam ? 1 : 0} />
    <Couch p={COUCH} ry={PI} t={t} face={face} sag={fam ? 1 : 0} />
    {fam && <><Roblox c={sit(DAD, -0.62, 0.1, {expr: 'smile', hands: {r: [-0.12, 0.85, 0.3], kr: 1, space: 'local'}})} /><Roblox c={sit(MOM, 0.62, -0.1, {expr: 'smile'})} /></>}
    {shot === 'e_1998' && <Guide p={[COUCH[0] + 0.95, 0.885, COUCH[2] + 0.05]} ry={0.4} />}
  </>;
};

// ---------------------------------------------------------------- f_remote / f_hide
const NIB_SPOT: V3 = [COUCH[0] - 0.3, 0.5, COUCH[2] - 0.05];
export const LivingF: React.FC<{t: number; shot: string}> = ({t, shot}) => {
  const hide = shot === 'f_hide', duck = hide ? sm((t - 28.85) / 0.25) : 0, peek = sm((t - R.f_remote - 0.2) / 0.4);
  const face: FaceP = {...NIB, t, open: hide ? 1.35 : 1.05, brow: hide ? 0.8 : 0.3, mood: hide ? -0.5 : 0.4, look: hide ? [0.9, -0.2] : [Math.sin(t * 2) * 0.5, 0.2], gape: hide ? 0.4 : 0, shape: hide ? 'o' : undefined};
  const nib: V3 = [NIB_SPOT[0] + (hide ? 0.004 * Math.sin(t * 60) : 0), NIB_SPOT[1] + 0.05 * peek - 0.06 * duck, NIB_SPOT[2]];
  // Leo hunting under the coffee table (bent over on the far side), then looks up at "missing"
  const leoP = hAt(1.35, 0, 0.45), up = sm((t - 27.9) / 0.3);
  const leo: RobloxP = {who: LEO, p: leoP, ry: PI / 2 + 0.2, t, blink: true, expr: up > 0.5 ? 'worried' : 'neutral', lean: 0.9 * (1 - up) + 0.1, nod: 0.5 * (1 - up), look: -0.5 * up,
    legs: {l: [0.6 * (1 - up), 0.05, 0.9 * (1 - up)], r: [0.6 * (1 - up), 0.05, 0.9 * (1 - up)], k: 1}, body: {y: -0.16 * (1 - up)},
    hands: {l: [0.15, 0.25 + 0.6 * up, 0.5], r: [-0.15, 0.25 + 0.6 * up, 0.5], k: 1 - up * 0.6, space: 'local'}};
  const rbx = hide ? lerp(3.0, 1.5, (t - 28.7) / 1.3) : -99;
  return <><Home t={t} />
    <Remote p={nib} ry={PI} rx={-1.05} t={t} face={face} wiggle={hide ? 1 : 0.3} />
    {!hide && <Roblox c={leo} />}
    {hide && <Roomba p={hAt(rbx, 0, 0.98)} ry={-PI / 2} t={t} brow={-0.3} look={[0.3, 0.2]} />}
  </>;
};
