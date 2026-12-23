// 23 THE WEATHER MAN block X-ZC (116.03 - 151.62 s): the parade -> proposing to the sky -> lightning writes YES -> the wedding (the bride wore a cloud,
// Gerald the ring bearer) -> Brittany's gift card from Canada -> three perfect weeks -> he forgot the anniversary -> the Fourth of July barbecue
// (blizzard, earthquake, a volcano in the pool, Uncle Rick's snowball fireworks) -> everyone turns to Gary: frozen solid, holding a hot dog ->
// "...Happy anniversary, Wendy." -> "Oh, and me? I'm Gerald. Wendy's my mom. So... hi, Dad."
import React from 'react';
import * as THREE from 'three';
import {Studio, sAt, SP} from '../../engine/kits/weather/studio';
import {Snow, Rainbow, softTex} from '../../engine/kits/weather/fx';
import {PARK, LAKE_Y} from '../../engine/kits/weather/town';
import {Board, Fall, HotDog, IceBlock, McFlurry, Volcano, WendyFace, BoltWord, wtex} from '../../engine/kits/weather/props';
import {CanadaField, CAN, at} from '../../engine/kits/weather/rooms';
import {Gerald, WaterFoam, type GeraldP} from '../../engine/kits/weather/gerald';
import {Confetti} from '../../engine/kits/nightshift/props';
import {Chair} from '../../engine/kits/rectangle/rooms';
import {std, glowM, Bx, Cy} from '../../engine/kits/searchhistory/rooms';
import {GARY, KABOOM, FOLK, YOGI, GRANDMA} from './cast';
import {SHOT_REAL as R} from './timeline';
import {Roblox, World, lipIn, robloxPoint, type RobloxP} from './common';
import {wS, wE} from './beats_b';
import {PI, cl, sm, bell, lerp, hash, type V3} from './util';

const G0 = 0.05;   // lawn / road height
const fwd = (ry: number, d: number): [number, number] => [Math.sin(ry) * d, Math.cos(ry) * d];
/** the cloud bride: a small cloud with Wendy's face, a veil and a bouquet. p = face centre */
const CloudBride: React.FC<{p: V3; ry: number; t: number; s?: number; veil?: boolean; mood?: 'love' | 'happy' | 'shy'}> = ({p, ry, t, s = 1.15, veil = true, mood = 'love'}) => {
  const vm = React.useMemo(() => new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.6, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false}), []);
  return <group position={[p[0], p[1] + 0.05 * Math.sin(t * 1.7), p[2]]}><WendyFace p={[0, 0, 0]} ry={ry} s={s} t={t} mood={mood} />
    {veil && <group rotation-y={ry}><mesh position={[0, 0.42 * s, -0.12 * s]} rotation-x={-0.25} material={vm}><coneGeometry args={[0.5 * s, 0.95 * s, 24, 1, true]} /></mesh>
      <mesh position={[0, 0.6 * s, 0.02 * s]} rotation-x={PI / 2} material={std('#f2d27a', 0.25, 0.8)}><torusGeometry args={[0.16 * s, 0.018 * s, 8, 24]} /></mesh>
      <group position={[0.1 * s, -0.5 * s, 0.25 * s]}>{Array.from({length: 7}, (_, i) => <mesh key={i} position={[(hash(i) - 0.5) * 0.18 * s, (hash(i + 1) - 0.5) * 0.1 * s, (hash(i + 2) - 0.5) * 0.12 * s]} material={std(['#ff6a8a', '#ffffff', '#ffb0c8'][i % 3], 0.6)}><sphereGeometry args={[0.06 * s, 10, 8]} /></mesh>)}
        <Cy r={0.015 * s} h={0.22 * s} p={[0, -0.13 * s, 0]} m={std('#3a8a3a', 0.6)} /></group></group>}</group>; };

// ---------------------------------------------------------------- x_parade: the float down Main Street
const FLOAT_V = 2.2, FLOAT_X0 = -14;
const floatX = (t: number) => FLOAT_X0 + FLOAT_V * (t - R.x_parade);
const Float: React.FC<{x: number; t: number}> = ({x, t}) => <group position={[x, 0, 0.4]}>
  <Bx s={[5.2, 0.9, 2.4]} p={[0, 0.65, 0]} m={std('#f4f4f0', 0.6)} />{[-1.6, 1.6].map((dx) => [-1.15, 1.15].map((dz) => <Cy key={dx + ',' + dz} r={0.34} h={0.25} p={[dx, 0.34, dz]} rx={PI / 2} m={std('#1a1a1e', 0.8)} />))}
  {/* skirt of red / white / blue bunting + flowers along the top edge */}
  {Array.from({length: 18}, (_, i) => <Bx key={i} s={[5.2 / 18 + 0.01, 0.42, 2.46]} p={[-2.6 + (i + 0.5) * 5.2 / 18, 0.55, 0]} m={std(['#c8261e', '#f8f8f4', '#2a4a9a'][i % 3], 0.6)} />)}
  {Array.from({length: 30}, (_, i) => { const a = i / 30, x0 = a < 0.5 ? -2.55 + a * 2 * 5.1 : 2.55 - (a - 0.5) * 2 * 5.1, z0 = a < 0.5 ? 1.2 : -1.2;
    return <mesh key={i} position={[x0, 1.12, z0]} material={std(['#ff6a8a', '#f2c230', '#ffffff'][i % 3], 0.6)}><sphereGeometry args={[0.13, 10, 8]} /></mesh>; })}
  <group position={[-1.2, 1.1, 0]}><Cy r={0.04} h={1.8} p={[0, 0.9, 0]} m={std('#c8c8cc', 0.3, 0.8)} /><Board p={[0, 1.9, 0.06]} ry={0} w={2.4} h={0.8} lines={['OUR HERO', 'GARY!']} bg="#f2c230" fg="#c8261e" />
    <Board p={[0, 1.9, -0.06]} ry={PI} w={2.4} h={0.8} lines={['OUR HERO', 'GARY!']} bg="#f2c230" fg="#c8261e" /></group>
  {/* balloons */}
  {[[2.2, 1.0], [2.4, -0.9], [-2.4, 1.0], [-2.3, -1.0]].map(([dx, dz], i) => <group key={i}><Cy r={0.006} h={1.4} p={[dx, 1.8, dz]} m={std('#f4f4f4', 0.6)} />
    <mesh position={[dx + 0.05 * Math.sin(t * 2 + i), 2.65, dz]} scale={[1, 1.2, 1]} material={std(['#c8261e', '#2a4a9a', '#f2c230', '#ff6a8a'][i], 0.25)}><sphereGeometry args={[0.28, 16, 12]} /></mesh></group>)}
</group>;
const WAVERS = Array.from({length: 16}, (_, i) => ({who: i < 13 ? FOLK[(i * 3 + 2) % 20] : YOGI[i - 13], x: -20 + i * 2.6 + hash(i) * 0.8, z: i % 2 ? 5.4 : -5.4, seed: i}));
export const ParadeX: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const x = floatX(t);
  const g: RobloxP = {who: GARY, p: [x + 0.6, 1.1, 0.4], ry: -0.25 + 0.5 * Math.sin(t * 1.2), t, blink: true, idle: 0.4, expr: 'grin', talk: 0.3 * Math.abs(Math.sin(t * 5)), mouthShape: 'o',
    hands: {r: [-0.32, 1.95 + 0.08 * Math.sin(t * 9), 0.15], l: [0.3, 0.98, 0.05], k: 1}};
  return <><World cam={cam} t={t} /><Float x={x} t={t} /><Roblox c={g} />
    {WAVERS.map((w, i) => { const c: RobloxP = {who: w.who, p: [w.x, 0.125, w.z], ry: w.z > 0 ? PI : 0, t, blink: true, idle: 0.4, expr: i % 3 ? 'laugh' : 'grin', look: cl((x - w.x) / 8) * -0.5 * (w.z > 0 ? -1 : 1),
      talk: 0.4 * Math.abs(Math.sin(t * 8 + i)), arms: {flex: 2.6, abd: 0.35 + 0.25 * Math.sin(t * 9 + i), elbow: 0.3, k: 1}}; return <Roblox key={i} c={c} />; })}
    <Confetti p={[x, 0, 0.4]} u={cl((t - R.x_parade) / 1.8)} r={9} h={8} n={320} />
    <Confetti p={[x + 7, 0, 0.4]} u={cl((t - R.x_parade - 0.3) / 1.8)} r={8} h={8} n={220} /></>; };

// ---------------------------------------------------------------- x_propose + x_yes: in the park, to the sky
const GP: V3 = [PARK.gazebo[0], G0, 14.2];
const SKYF: V3 = [GP[0], 24, 52];
const RingBox: React.FC<{p: V3; ry: number; open: number}> = ({p, ry, open}) => <group position={p} rotation-y={ry}><Bx s={[0.08, 0.05, 0.08]} p={[0, 0, 0]} m={std('#8a1a2a', 0.4)} />
  <group position={[0, 0.025, -0.04]} rotation-x={-1.9 * open}><Bx s={[0.08, 0.02, 0.08]} p={[0, 0.01, 0.04]} m={std('#8a1a2a', 0.4)} /></group>
  <mesh position={[0, 0.045, 0]} material={std('#f2d27a', 0.2, 0.9)}><torusGeometry args={[0.018, 0.005, 8, 20]} /></mesh><mesh position={[0, 0.07, 0]} material={glowM('#eaf6ff', 2.2)}><octahedronGeometry args={[0.009]} /></mesh></group>;
const garyKneel = (t: number, o: Partial<RobloxP> = {}): RobloxP => ({who: GARY, p: GP, ry: 0, t, blink: true, idle: 0.3, expr: 'grin', nod: -0.55, body: {y: -0.36},
  legs: {l: [1.45, 0.06, 1.5], r: [0.05, 0.06, 1.6], k: 1}, hands: {r: [-0.16, 1.32, 0.42], l: [0.3, 0.7, 0.2], k: 1}, ...o});
const CHEER = Array.from({length: 10}, (_, i) => { const sd = i % 2 ? 1 : -1, k = Math.floor(i / 2); return {who: FOLK[(i * 9 + 4) % 20], p: [GP[0] + sd * (2.6 + k * 1.2 + hash(i) * 0.4), G0, GP[2] + 1.2 + (k % 2) * 1.1] as V3, seed: i}; });
export const ProposeX: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const yes = t > R.x_yes, draw = cl((t - (wS('YES.') - 0.15)) / 0.55), blush = sm((t - wS('YES.')) / 0.4);
  const g = garyKneel(t, {expr: yes && draw > 0.5 ? 'laugh' : 'grin', talk: !yes ? lipIn(t, wS('proposed') - 0.05, wS('sky.') + 0.3).talk : 0.5 * blush});
  const hr = robloxPoint(g, 'handR');
  return <><World cam={cam} t={t} /><Roblox c={g} /><group position={[hr[0], hr[1] + 0.13, hr[2] + 0.04]} scale={2.6}><RingBox p={[0, 0, 0]} ry={0} open={sm((t - R.x_propose - 0.2) / 0.3)} /></group>
    <WendyFace p={SKYF} ry={PI} s={16} t={t} mood={yes ? 'love' : 'shy'} look={[0, -0.6]} />
    {yes && <BoltWord word="YES" p={[SKYF[0], SKYF[1] + 13, SKYF[2] - 6]} ry={PI} s={6} draw={draw} k={1 - 0.3 * sm((t - wS('YES.') - 0.6) / 0.6)} seed={7} />}
    {yes && <pointLight position={[SKYF[0], SKYF[1] + 12, SKYF[2]]} intensity={60 * bell(t, wS('YES.') - 0.1, 0.05, 0.5)} distance={120} decay={1} color="#dfe8ff" />}
    {CHEER.map((q, i) => { const go = yes ? sm((t - wS('YES.') - 0.1 - i * 0.04) / 0.25) : 0; return <Roblox key={i} c={{who: q.who, p: [q.p[0], q.p[1] + go * Math.max(0, Math.sin(t * 9 + i)) * 0.18, q.p[2]], ry: 0.15 * (hash(i) - 0.5), t, blink: true, idle: 0.4,
      expr: yes ? 'laugh' : 'wow', talk: yes ? 0.6 : 0.2, mouthShape: 'o', nod: -0.35, arms: {flex: lerp(0.3, 2.7, go), abd: 0.3 + 0.2 * go, elbow: 0.3, k: 1}, hands: go > 0.02 ? undefined : {l: [0.15, 1.2, 0.3], r: [-0.15, 1.2, 0.3], k: 1 - go}}} />; })}</>; };

// ---------------------------------------------------------------- the wedding at the gazebo
const GZ = PARK.gazebo, DECK = 0.7;
const GW: V3 = [GZ[0] - 0.55, DECK, GZ[2] + 0.2], BRIDE: V3 = [GZ[0] + 0.58, DECK + 1.45, GZ[2] + 0.2], OFFI: V3 = [GZ[0], DECK, GZ[2] + 1.9];
const SEATS = Array.from({length: 24}, (_, i) => { const row = Math.floor(i / 6), col = i % 6, side = col < 3 ? -1 : 1, k = col % 3;
  return {who: i % 7 === 3 ? GRANDMA : i < 20 ? FOLK[(i * 11 + 3) % 20] : YOGI[i - 20], p: [GZ[0] + side * (1.3 + k * 0.85), G0, GZ[2] - 6.2 - row * 1.25] as V3, seed: i}; });
const Garland: React.FC = () => <>{Array.from({length: 40}, (_, i) => { const a = i / 40 * 2 * PI, r = 3.72; return <mesh key={i} position={[GZ[0] + Math.sin(a) * r, 3.35 - 0.12 * Math.abs(Math.sin(a * 4)), GZ[2] + Math.cos(a) * r]} material={std(['#ff6a8a', '#ffffff', '#ffb0c8'][i % 3], 0.6)}><sphereGeometry args={[0.14, 10, 8]} /></mesh>; })}</>;
export const WeddingY: React.FC<{t: number; cam: THREE.Vector3; ring?: boolean}> = ({t, cam}) => { const vows = sm((t - R.y_bride - 0.2) / 0.4);
  const g: RobloxP = {who: GARY, p: GW, ry: PI / 2 + 0.35, t, blink: true, idle: 0.35, expr: 'grin', look: 0.1, hands: {l: [0.12, 0.92, 0.2], r: [-0.12, 0.92, 0.2], k: 1}};
  return <><World cam={cam} t={t} /><Garland />
    <Roblox c={g} /><CloudBride p={BRIDE} ry={-PI / 2 - 0.55} t={t} mood={vows > 0.5 ? 'love' : 'happy'} />
    <Roblox c={{who: FOLK[12], p: OFFI, ry: PI, t, blink: true, idle: 0.35, expr: 'smile', hands: {l: [0.12, 1.08, 0.3], r: [-0.12, 1.08, 0.3], k: 1}, talk: t < R.y_gerald ? 0.25 * Math.abs(Math.sin(t * 6)) : 0}} />
    <Bx s={[0.26, 0.04, 0.34]} p={[OFFI[0], OFFI[1] + 1.1, OFFI[2] + 0.32]} rx={-0.5} m={std('#2a2a2e', 0.5)} />
    {SEATS.map((q, i) => <React.Fragment key={i}><Chair p={q.p} ry={PI} col="#f4f4f0" /><Roblox c={{who: q.who, p: q.p, ry: 0, t, blink: true, idle: 0.4, sit: 1, sitFix: true, expr: i % 4 ? 'smile' : 'grin',
      look: 0.15 * Math.sin(t * 0.8 + i), nod: t > R.y_gerald ? -0.45 * sm((t - R.y_gerald - 0.2 - hash(i) * 0.3) / 0.4) : 0}} /></React.Fragment>)}
    {/* the aisle runner */}
    <Bx s={[1.0, 0.01, 7.0]} p={[GZ[0], G0 + 0.005, GZ[2] - 7.2]} m={std('#f8f4f0', 0.8)} />
  </>; };
/** y_gerald: Gerald in the lake behind the gazebo, leaning in with the ring pillow */
const GG: GeraldP = {p: [176, -91 * 0.14, 30], ry: -PI / 2, H: 91, t: 0, smile: 1, lean: 0.28, nod: 0.35, hold: 'pillow', armL: [0.75, 0.1, 0.9], armR: [0.75, 0.1, 0.9]};
export const RingY: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => <><WeddingY t={t} cam={cam} /><Gerald {...GG} t={t} tilt={0.1 * Math.sin(t * 0.8)} /><WaterFoam c={[176, LAKE_Y, 30]} r={20} t={t} n={60} /></>;
/** y_card: in Canada, Brittany mails a gift card */
const CARD_IN = wS('card.', 2) - 0.1;
export const CardY: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const push = sm((t - (CARD_IN - 0.35)) / 0.35), gone = t > CARD_IN + 0.05, shiver = 0.012 * Math.sin(t * 37);
  const b: RobloxP = {who: KABOOM, p: at(CAN, 3.2 + shiver, 0, -1.62), ry: PI, t, blink: true, idle: 0.2, expr: gone ? 'angry' : 'sad', nod: 0.12, body: {rz: shiver * 2},
    hands: gone ? {l: [-0.25, 1.1, 0.2], r: [0.25, 1.1, 0.2], k: 1} : {r: [-0.04, 1.38, lerp(0.35, 0.55, push)], l: [0.3, 0.95, 0.15], k: 1}};
  const hr = robloxPoint(b, 'handR');
  return <><CanadaField t={t} /><Snow t={t} cam={cam} n={900} op={0.55} /><Roblox c={b} />
    {!gone && <Board p={[hr[0], hr[1] + 0.02, hr[2] - 0.04]} ry={PI} w={0.2} h={0.12} lines={['GIFT CARD', '$5']} bg="#f2c230" fg="#8a1a2a" />}</>; };

// ---------------------------------------------------------------- z_sun: three perfect weeks
const WALK_V = 0.95;
export const SunZ: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const u = t - R.z_sun, x = -11 + WALK_V * u;
  const g: RobloxP = {who: GARY, p: [x, G0, 1.2], ry: PI / 2 - 0.15, t, blink: true, idle: 0.3, expr: 'grin', walk: WALK_V * u / 0.55, stride: 0.8, look: -0.4, hands: {l: [0.42, 1.05, 0.1], k: 1}};
  return <><World cam={cam} t={t} /><Rainbow p={[-95, 0, 8]} r={48} ry={PI / 2} op={0.55} grow={1} /><Roblox c={g} /><CloudBride p={[x + 0.15, 1.75, 0.15]} ry={PI / 2 + 0.5} t={t} s={0.95} veil={false} mood="love" />
    {[{who: FOLK[3], p: [-5.4, 0.125, 5.2] as V3}, {who: FOLK[14], p: [-3.6, 0.125, 5.4] as V3}, {who: FOLK[9], p: [-2.2, 0.125, -5.3] as V3}, {who: FOLK[17], p: [-6.6, 0.125, -5.4] as V3}].map((q, i) => {
      const c: RobloxP = {who: q.who, p: q.p, ry: q.p[2] > 0 ? PI + 0.4 : 0.4, t, blink: true, idle: 0.4, expr: 'laugh', talk: 0.3 * Math.abs(Math.sin(t * 7 + i)), hands: {r: [-0.25, 1.25, 0.32], l: i % 2 ? [0.3, 1.85, 0.1] : [0.25, 0.95, 0.1], k: 1}};
      const h = robloxPoint(c, 'handR'); return <React.Fragment key={i}><Roblox c={c} /><McFlurry p={[h[0], h[1] + 0.02, h[2]]} s={1.3} /></React.Fragment>; })}</>; };
/** z_forgot: a wall calendar by the desk (JULY 4 circled: ANNIVERSARY!) - Gary eats a hot dog, oblivious */
function calCanvas() { const W = 512, H = 600, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!; g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#c8261e'; g.fillRect(0, 0, W, 110); g.fillStyle = '#ffffff'; g.font = 'bold 84px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('JULY', W / 2, 58);
  g.strokeStyle = '#c8c8cc'; g.lineWidth = 2; g.fillStyle = '#2a2a2a'; g.font = 'bold 34px Arial';
  for (let r = 0; r < 5; r++) for (let q = 0; q < 7; q++) { const x = 8 + q * 71, y = 124 + r * 94, d = r * 7 + q - 1; g.strokeRect(x, y, 71, 94); if (d >= 1 && d <= 31) g.fillText(String(d), x + 22, y + 24); }
  const x4 = 8 + 5 * 71, y4 = 124; g.strokeStyle = '#e8102a'; g.lineWidth = 7; g.beginPath(); g.ellipse(x4 + 35, y4 + 47, 40, 52, 0.1, 0, 7); g.stroke();
  g.fillStyle = '#e8102a'; g.font = 'bold 40px Arial'; g.save(); g.translate(W / 2 - 20, 300); g.rotate(-0.12); g.fillText('ANNIVERSARY!!', 0, 0); g.restore();
  g.font = 'bold 30px Arial'; g.fillText("DON'T FORGET GARY", W / 2, 352); return c; }
const GD: V3 = sAt(SP.garyDesk[0], SP.garyDesk[1], SP.garyDesk[2]);
export const ForgotZ: React.FC<{t: number}> = ({t}) => { const cm = React.useMemo(() => new THREE.MeshStandardMaterial({map: wtex('wm_cal', calCanvas), roughness: 0.8}), []);
  const bite = bell(t, R.z_forgot + 1.4, 0.15, 0.25, 0.1), chew = t > R.z_forgot + 1.55 ? 0.4 * Math.abs(Math.sin(t * 9)) : 0;
  const g: RobloxP = {who: GARY, p: GD, ry: 0.15, t, blink: true, idle: 0.4, expr: 'grin', talk: Math.max(bite, chew), mouthShape: 'o', hands: {r: [-0.06, lerp(1.25, 1.55, bite), lerp(0.35, 0.22, bite)], l: [0.25, 1.0, 0.25], k: 1}};
  const h = robloxPoint(g, 'handR');
  return <><Studio screen="perfect" prompter="news" onAir /><Roblox c={g} /><HotDog p={[h[0], h[1] + 0.05, h[2] + 0.02]} rot={[0, PI / 2, 0]} s={1.3} />
    <group position={sAt(-2.1, 0, -4.1)} rotation-y={0.3}><Cy r={0.03} h={1.2} p={[-0.3, 0.6, -0.05]} m={std('#2a2a2e', 0.5, 0.6)} /><Cy r={0.03} h={1.2} p={[0.3, 0.6, -0.05]} m={std('#2a2a2e', 0.5, 0.6)} />
      <mesh position={[0, 1.55, 0]} material={cm}><planeGeometry args={[0.85, 1.0]} /></mesh><Bx s={[0.9, 1.05, 0.03]} p={[0, 1.55, -0.02]} m={std('#2a2a2e', 0.5)} /></group></>; };

// ---------------------------------------------------------------- the Fourth of July barbecue in the park
const BBQ: V3 = [119, G0, 16];
const TABLES: [number, number][] = [[-3.2, 0.8], [0.6, 0.6], [4.2, 1.0], [-1.2, 4.2], [2.8, 4.4]];
const GRILL: V3 = [BBQ[0] - 1.4, G0, BBQ[2] - 4.4];
const GARY_B: V3 = [BBQ[0] - 0.9, G0, BBQ[2] - 5.3];
const EATERS = TABLES.flatMap(([x, z], k) => [-1, 1].map((sd) => ({who: k * 2 + (sd > 0 ? 1 : 0) < 8 ? FOLK[(k * 5 + (sd > 0 ? 3 : 0) + 1) % 20] : YOGI[(k + 2) % 7], x: BBQ[0] + x + sd * 0.45, z: BBQ[2] + z + sd * 0.72, ry: sd > 0 ? PI : 0, k, seed: k * 2 + (sd > 0 ? 1 : 0)})));
type Phase = {july: number; bliz: number; quake: number; snowy: number};
const phaseOf = (t: number): Phase => ({july: 1, bliz: sm((t - R.za_blizzard + 0.05) / 0.25), quake: t > R.za_quake && t < R.za_pool + 0.3 ? 1 : 0, snowy: sm((t - R.za_blizzard) / 0.6)});
const jit = (t: number, i: number, k: number) => k * 0.05 * Math.sin(t * 33 + i * 1.9);
const Picnic: React.FC<{x: number; z: number; t: number; i: number; ph: Phase}> = ({x, z, t, i, ph}) => { const j = jit(t, i, ph.quake), jz = jit(t, i + 7, ph.quake), hop = ph.quake * Math.max(0, Math.sin(t * 21 + i)) * 0.06;
  return <group position={[BBQ[0] + x + j, G0 + hop, BBQ[2] + z + jz]} rotation-y={j * 2}>
    <Bx s={[1.8, 0.06, 0.8]} p={[0, 0.74, 0]} m={std('#f8f8f4', 0.7)} />{Array.from({length: 6}, (_, k) => <Bx key={k} s={[0.3, 0.004, 0.8]} p={[-0.75 + k * 0.3, 0.775, 0]} m={std(k % 2 ? '#c8261e' : '#f8f8f4', 0.7)} />)}
    {[-0.8, 0.8].map((dx) => <Bx key={dx} s={[0.06, 0.72, 0.7]} p={[dx, 0.36, 0]} m={std('#8a5a30', 0.7)} />)}{[-0.72, 0.72].map((dz) => <Bx key={dz} s={[1.8, 0.05, 0.28]} p={[0, 0.44, dz]} m={std('#8a5a30', 0.7)} />)}
    {[-0.5, 0.1, 0.55].map((dx, k) => <group key={k} position={[dx, 0.79 + (ph.quake ? Math.max(0, Math.sin(t * 25 + k + i)) * 0.07 : 0), (k - 1) * 0.12]}><Cy r={0.12} h={0.012} p={[0, 0, 0]} m={std('#f4f4f0', 0.4)} seg={18} />
      <HotDog p={[0, 0.03, 0]} rot={[0, k, 0]} s={1} />{ph.snowy > 0.05 && <mesh position={[0, 0.05, 0]} scale={[1, 0.35 * ph.snowy, 1]} material={std('#f8fbff', 0.8)}><sphereGeometry args={[0.11, 10, 6, 0, 2 * PI, 0, PI / 2]} /></mesh>}</group>)}
    {ph.snowy > 0.05 && <Bx s={[1.82, 0.05 * ph.snowy, 0.82]} p={[0, 0.79, 0]} m={std('#f4f8ff', 0.8)} />}</group>; };
const Bunting: React.FC<{a: V3; b: V3; t: number; n?: number}> = ({a, b, t, n = 14}) => <>{Array.from({length: n}, (_, i) => { const u = (i + 0.5) / n, sag = Math.sin(u * PI) * 0.5;
  return <mesh key={i} position={[lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag - 0.14, lerp(a[2], b[2], u)]} rotation={[0.1 * Math.sin(t * 2 + i), Math.atan2(b[0] - a[0], b[2] - a[2]) + PI / 2, PI]} material={std(['#c8261e', '#f8f8f4', '#2a4a9a'][i % 3], 0.6)}>
    <coneGeometry args={[0.13, 0.28, 3]} /></mesh>; })}</>;
const Grill: React.FC<{t: number; ph: Phase}> = ({t, ph}) => { const j = jit(t, 3, ph.quake);
  return <group position={[GRILL[0] + j, G0, GRILL[2]]}><Cy r={0.32} h={0.42} p={[0, 0.85, 0]} rx={PI / 2} m={std('#1a1a1e', 0.4, 0.5)} />{[-0.2, 0.2].map((x) => <Cy key={x} r={0.025} h={0.7} p={[x, 0.35, 0]} m={std('#2a2a2e', 0.4, 0.6)} />)}
    {[0, 1, 2, 3].map((k) => <Bx key={k} s={[0.16, 0.03, 0.1]} p={[-0.18 + k * 0.12, 1.08 + (ph.quake ? Math.max(0, Math.sin(t * 27 + k)) * 0.08 : 0), 0]} m={std('#6a3a22', 0.6)} />)}
    {ph.bliz < 0.5 && Array.from({length: 6}, (_, i) => { const p2 = (t * 0.5 + i / 6) % 1; return <sprite key={i} position={[Math.sin(i * 2 + t) * 0.15, 1.2 + p2 * 1.6, 0]} scale={[0.4 + p2 * 0.7, 0.4 + p2 * 0.7, 1]}>
      <spriteMaterial map={softTex()} color="#b8b4b0" transparent opacity={0.35 * (1 - p2)} depthWrite={false} /></sprite>; })}</group>; };
/** the public pool next to the lawn - the volcano comes up in it */
const POOL: V3 = [112.5, 0, 26];
const Pool: React.FC<{t: number; v: number}> = ({t, v}) => <group position={POOL}>
  {[[0, 2.0, 8.4, 0.4], [0, -2.0, 8.4, 0.4], [-4.0, 0, 0.4, 3.6], [4.0, 0, 0.4, 3.6]].map(([x, z, w, d], i) => <Bx key={i} s={[w, 0.14, d]} p={[x, 0.07, z]} m={std('#f0ece4', 0.7)} />)}
  <mesh position={[0, 0.115, 0]} rotation-x={-PI / 2} material={std('#3ab8d8', 0.05, 0.1)}><planeGeometry args={[7.6, 3.6]} /></mesh><Bx s={[7.6, 0.02, 3.6]} p={[0, 0.02, 0]} m={std('#2a7a9a', 0.6)} />
  <Bx s={[1.6, 0.06, 0.4]} p={[-4.6, 0.5, 0]} ry={PI / 2} m={std('#2a8ac8', 0.4)} />{[-0.25, 0.25].map((z) => <Cy key={z} r={0.025} h={1.0} p={[3.9, 0.5, z]} m={std('#c8c8cc', 0.3, 0.8)} />)}
  {[[-2, 0.8, '#ff6a3a'], [1.5, -1.0, '#f2c230'], [2.6, 1.1, '#3ad87a']].map(([x, z, col], i) => { const up = v * (1 - Math.exp(-(t - R.za_pool - 0.2) * 3)), fl = Math.max(0, Math.sin(cl((t - R.za_pool - 0.25) / 1.2) * PI));
    return <mesh key={i} position={[(x as number) * (1 + up * 0.6), 0.14 + fl * (3 + i) * v, (z as number) * (1 + up * 0.4)]} rotation={[PI / 2 + t * 2 * v * i, 0, t * v]} material={std(col as string, 0.3)}><torusGeometry args={[0.35, 0.13, 10, 22]} /></mesh>; })}
  {v > 0.001 && <Volcano p={[0, 0.05, 0]} r={1.6} h={2.6} t={t} grow={v} erupt={v} seed={9} />}</group>;
const RICK = FOLK[6];
const RACK: V3 = [BBQ[0] + 3.6, G0, BBQ[2] + 8.6];
const LAUNCH = wS('fireworks') + 0.05, POP = wS('snowballs.') - 0.25;
const Rockets: React.FC<{t: number}> = ({t}) => <>{[0, 1, 2, 3, 4].map((i) => { const u = t - LAUNCH - i * 0.08; if (u < 0 || t > POP + 0.05) return null; const y = 0.7 + 26 * u * u * 1.6 + 6 * u;
  return <group key={i} position={[RACK[0] - 0.4 + i * 0.2 + (i - 2) * u * 2.5, y, RACK[2] + (i % 2 ? 0.3 : -0.3) * u]}><Cy r={0.04} h={0.3} p={[0, 0, 0]} m={std('#c8261e', 0.4)} />
    {Array.from({length: 6}, (_, k) => <sprite key={k} position={[0, -0.25 - k * 0.3, 0]} scale={[0.25 + k * 0.05, 0.25 + k * 0.05, 1]}><spriteMaterial map={softTex()} color={k < 2 ? '#ffd890' : '#c8c8c8'} transparent opacity={0.6 * (1 - k / 6)} depthWrite={false} /></sprite>)}</group>; })}
  {t > POP && t < POP + 0.5 && [0, 1, 2, 3, 4].map((i) => { const k = 1 - (t - POP) / 0.5; return <sprite key={'b' + i} position={[RACK[0] - 5 + i * 2.5, 15 + hash(i) * 4, RACK[2] - 4 + hash(i + 1) * 3]} scale={[4 * (1.4 - k), 4 * (1.4 - k), 1]}>
    <spriteMaterial map={softTex()} color="#f4f8ff" transparent opacity={0.85 * k} depthWrite={false} /></sprite>; })}</>;
export const JulyZ: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const ph = phaseOf(t), name = t < R.za_blizzard ? 'july' : 'storm', turn = sm((t - R.zb_turn - 0.2) / 1.4);
  const rick: RobloxP = {who: RICK, p: [RACK[0] - 0.8, G0, RACK[2] - 0.9], ry: 0.6, t, blink: true, idle: 0.3, expr: t > POP ? 'wow' : 'grin', nod: t > LAUNCH ? -0.45 : 0, hands: t < LAUNCH && t > R.za_fire ? {r: [-0.2, 0.85, 0.55], l: [0.3, 1.0, 0.2], k: 1} : undefined, talk: t > POP ? 0.6 : 0, mouthShape: 'o'};
  const garyB: RobloxP = {who: GARY, p: GARY_B, ry: 0.35, t, blink: true, idle: 0.35, expr: t > R.zb_turn ? 'worried' : 'grin', hands: {r: [-0.25, 1.05, 0.45], l: [0.25, 0.95, 0.2], k: 1}, body: ph.quake ? {x: jit(t, 9, 1) * 0.6} : undefined};
  return <><World cam={cam} t={t} sky={name === 'july' ? 'dusk' : 'snow'} />
    {name !== 'july' && <Snow t={t} cam={cam} n={ph.bliz > 0.5 && t < R.za_quake ? 2600 : 1100} op={0.7} wind={t < R.za_quake ? 7 : 2} />}
    {TABLES.map(([x, z], i) => <Picnic key={i} x={x} z={z} t={t} i={i} ph={ph} />)}
    <Grill t={t} ph={ph} /><Pool t={t} v={sm((t - (wS('volcano', 2) - 0.25)) / 0.6)} />
    <Bunting a={[BBQ[0] - 6, 3.2, BBQ[2] - 1.5]} b={[BBQ[0] + 6, 3.2, BBQ[2] - 1.5]} t={t} /><Bunting a={[BBQ[0] - 6, 3.2, BBQ[2] + 6]} b={[BBQ[0] + 6, 3.2, BBQ[2] + 6]} t={t} />
    {[[-6, -1.5], [6, -1.5], [-6, 6], [6, 6]].map(([x, z], i) => <Cy key={i} r={0.05} h={3.3} p={[BBQ[0] + x, G0 + 1.65, BBQ[2] + z]} m={std('#f4f4f0', 0.5)} />)}
    {EATERS.map((e, i) => { const sh = jit(t, i, ph.quake), toG = Math.atan2(GARY_B[0] - e.x, GARY_B[2] - e.z);
      const c: RobloxP = {who: e.who, p: [e.x + sh, G0, e.z], ry: lerp(e.ry, toG, sm(turn * 0.8)), t, blink: true, idle: 0.35, sit: 1, sitFix: true, expr: t > R.zb_turn ? (i % 3 ? 'angry' : 'blank') : ph.quake ? 'scared' : ph.bliz > 0.5 ? 'wow' : i % 2 ? 'laugh' : 'smile',
        talk: t < R.za_blizzard ? 0.35 * Math.abs(Math.sin(t * 6 + i)) : ph.quake ? 0.6 : 0, mouthShape: 'o', look: t > R.zb_turn ? 0 : 0.2 * Math.sin(t + i), nod: t > R.zb_turn ? 0.05 : 0, body: ph.quake ? {rz: sh * 2} : undefined,
        hands: t < R.zb_turn ? {l: [0.15, 1.0, 0.4], r: [-0.15, 1.0, 0.4], k: ph.bliz > 0.5 && t < R.za_quake ? 0 : 1} : undefined, arms: ph.bliz > 0.5 && t < R.za_quake ? {flex: 0.6, abd: 0.1, elbow: 2.2, k: 1} : undefined};
      return <Roblox key={i} c={c} />; })}
    {t < R.zb_frozen && <Roblox c={garyB} />}
    <Roblox c={rick} />
    {/* the firework rack */}
    <group position={RACK}><Bx s={[1.3, 0.5, 0.5]} p={[0, 0.25, 0]} m={std('#5a3a22', 0.8)} />{[0, 1, 2, 3, 4].map((i) => <Cy key={i} r={0.06} h={0.45} p={[-0.4 + i * 0.2, 0.7, 0]} m={std(['#c8261e', '#2a4a9a', '#f2c230'][i % 3], 0.5)} />)}</group>
    <Rockets t={t} />
    <Fall t={t} t0={POP} kind="snowball" c={[BBQ[0] + 1, 0, BBQ[2] + 3.5]} r={7} n={200} dur={1.4} h={26} v={12} s={2.2} seed={5} />
    {t > R.zb_frozen && <FrozenGary t={t} />}
  </>; };
// ---------------------------------------------------------------- frozen solid, holding a hot dog
const FrozenGary: React.FC<{t: number}> = ({t}) => { const say = t > R.zb_happy ? lipIn(t, wS('"...Happy'), wE('Wendy."', 2)) : {talk: 0};
  const g: RobloxP = {who: GARY, p: GARY_B, ry: 0.35, t, blink: false, idle: 0, expr: 'scared', talk: (say.talk ?? 0) * 0.35, mouthShape: 'm', hands: {r: [-0.25, 1.05, 0.45], l: [0.25, 0.95, 0.2], k: 1}};
  const h = robloxPoint(g, 'handR'), [fx, fz] = fwd(0.35, 0.05);
  return <><Roblox c={g} /><HotDog p={[h[0] + fx, h[1] + 0.06, h[2] + fz]} rot={[0, 0.35 + PI / 2, 0.2]} s={1.4} /><IceBlock c={[GARY_B[0] + fx, GARY_B[1] + 0.98, GARY_B[2] + fz]} s={[1.15, 1.98, 1.0]} frost={0.55} ry={0.35} /></>; };

// ---------------------------------------------------------------- Gerald: "Oh, and me? I'm Gerald. Wendy's my mom. So... hi, Dad."
const LG: V3 = [300, -91 * 0.14, 0];
export const GeraldZC: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const wave = t < R.zc_gerald ? bell(t, wS("I'm") - 0.2, 0.3, 0.5, 0.9) : 0, mom = bell(t, wS("Wendy's") - 0.1, 0.35, 0.5, 0.7);
  const phone = sm((t - (wS('So...') - 0.4)) / 0.45), hi = bell(t, wS('hi,') - 0.05, 0.25, 0.6, 1.2), endW = sm((t - wS('Dad.') - 0.2) / 0.4);
  const say = lipIn(t, R.zc_me, R.end), wv = Math.sin(t * 6) * 0.25;
  const g: GeraldP = {p: LG, ry: -PI / 2, H: 91, t, smile: 1, talk: say.talk ?? 0, nod: -0.25 * mom + 0.08, tilt: 0.12 * Math.sin(t * 0.9), lean: 0.05,
    armR: wave > 0.02 || endW > 0.02 ? [lerp(0.2, 2.5, Math.max(wave, endW)), 0.35 + wv * Math.max(wave, endW), 0.5] : phone > 0.02 ? [lerp(0.2, 1.15, phone), 0.2, lerp(0.6, 1.7, phone)] : [0.2, 0.15, 0.6],
    armL: hi > 0.02 ? [lerp(0.2, 2.3, hi), 0.4 + wv * hi, 0.5] : [0.2, 0.15, 0.6], hold: phone > 0.3 && endW < 0.5 ? 'phone' : null};
  return <><World cam={cam} t={t} /><Gerald {...g} /><WaterFoam c={[LG[0], LAKE_Y, LG[2]]} r={20} t={t} n={70} />
    <WendyFace p={[260, 120, 60]} ry={-PI / 2 - 0.6} s={36} t={t} mood={t > wS("Wendy's") ? 'love' : 'happy'} look={[0.3, -0.4]} />
    <Rainbow p={[250, 0, 80]} r={90} ry={-PI / 2 - 0.3} op={0.4} grow={sm((t - R.zc_gerald) / 2)} /></>; };
