// 23 THE WEATHER MAN block K-M (46.15 - 70.26 s): the kiss -> the sneeze -> the flood; the first date -> the volcano; "I love you" -> GERALD.
// k_kiss: at the desk she kisses his cheek (a heart pops), his nose twitches. k_sneeze: the sneeze from the opening (the wall flips to TSUNAMI).
// k_dmv: the D.M.V. under water - the line just waits; NOW SERVING ticks to 002; bubbles, papers, a fish. k_florida: Florida Man on a jet ski
// riding the crest of the wave down Main Street, Big Gulp held high - and he catches air. l_date: a candle-lit table in the SUPERMART lot.
// l_volcano: a volcano bursts up out of the asphalt behind them, cars tossed. l_hoa: the HOA man measures it and slaps a fine on it.
// m_love: "I love you, Brittany" by lava light. m_rise: Gerald rises out of the lake. m_gerald: his friendly face. m_ope: "Ope, sorry."
// m_taco: his foot comes down on the TACO SHACK. m_costco: he eats the WAREHOUSE CLUB like a sandwich.
import React from 'react';
import * as THREE from 'three';
import {Studio, sAt, SP} from '../../engine/kits/weather/studio';
import {Wave, Spray, softTex} from '../../engine/kits/weather/fx';
import {SM, TACO, WH, WH_C, CarProp, LAKE_Y} from '../../engine/kits/weather/town';
import {Board, FannyPack, JetSki, Volcano, wtex} from '../../engine/kits/weather/props';
import {Dmv, DMV, at} from '../../engine/kits/weather/rooms';
import {Gerald, WaterFoam, geraldHead, type GeraldP} from '../../engine/kits/weather/gerald';
import {Chair} from '../../engine/kits/rectangle/rooms';
import {std, glowM, Cy, Bx} from '../../engine/kits/searchhistory/rooms';
import {GARY, BRIT, FOLK, FLORIDA, HOA} from './cast';
import {SHOT_REAL as R} from './timeline';
import {Roblox, World, lipIn, robloxPoint, sitHeight, type RobloxP} from './common';
import {Crew, wS, wE} from './beats_b';
import {packAt} from './beats_c';
import {PI, cl, sm, bell, lerp, hash, type V3} from './util';

const GD: V3 = sAt(SP.garyDesk[0], SP.garyDesk[1], SP.garyDesk[2]), BD: V3 = sAt(SP.britDesk[0], SP.britDesk[1], SP.britDesk[2]);
const DY = SP.deskY, DZ = SP.deskZ, wD = (x: number, y: number, z: number): V3 => sAt(x, y, z);
/** a little heart that pops up and floats */
const HeartPop: React.FC<{p: V3; k: number; s?: number}> = ({p, k, s = 0.12}) => k <= 0.01 ? null : <group position={[p[0], p[1] + 0.25 * k, p[2]]} scale={s * Math.min(1, k * 3) * (1 + 0.15 * Math.sin(k * 20))}>
  <mesh rotation-z={PI / 4} material={glowM('#ff4a7a', 1.4)}><boxGeometry args={[0.7, 0.7, 0.25]} /></mesh>
  {[-1, 1].map((q) => <mesh key={q} position={[q * 0.25, 0.25, 0]} rotation-x={PI / 2} material={glowM('#ff4a7a', 1.4)}><cylinderGeometry args={[0.35, 0.35, 0.25, 20]} /></mesh>)}</group>;
const deskHands = (sx: number): RobloxP['hands'] => ({l: wD(sx * 0.62 + 0.24, DY + 0.03, DZ), r: wD(sx * 0.62 - 0.24, DY + 0.03, DZ), k: 1, space: 'world'});

// ---------------------------------------------------------------- k_kiss + k_sneeze (the desk)
const KISS = wS('kissed') + 0.15, SNZ = wS('sneeze.') + 0.12;
const garyK = (t: number): RobloxP => { const kissed = sm((t - KISS - 0.1) / 0.2), twitch = t > KISS + 0.5 ? Math.max(0, Math.sin((t - KISS) * 18)) * 0.06 : 0;
  const ah = sm((t - (SNZ - 0.45)) / 0.35) * (1 - sm((t - SNZ) / 0.06)), hit = bell(t, SNZ, 0.05, 0.3), after = sm((t - SNZ - 0.35) / 0.2);
  return {who: GARY, p: GD, ry: 0.08 + 0.15 * kissed * (1 - after), t, blink: hit < 0.3, idle: 0.4, expr: hit > 0.3 ? 'sleep' : t > SNZ + 0.3 ? 'scared' : kissed > 0.5 ? 'wow' : 'smile',
    talk: Math.max(0.5 * ah, 0.95 * hit, kissed > 0.5 && t < SNZ - 0.5 ? 0.3 : 0), mouthShape: hit > 0.3 ? 'e' : 'o', nod: -0.32 * ah + 0.14 * hit - twitch, lean: -0.1 * ah + 0.18 * hit, look: 0.5 * kissed * (1 - ah),
    hands: hit > 0.05 || ah > 0.3 ? {l: [0.05, 1.5, 0.3], r: [-0.05, 1.5, 0.3], k: Math.max(hit, ah * 0.6)} : deskHands(-1)}; };
const britK = (t: number): RobloxP => { const go = sm((t - (KISS - 0.55)) / 0.45) * (1 - sm((t - KISS - 0.35) / 0.35)), recoil = sm((t - SNZ) / 0.15);
  return {who: BRIT, p: [lerp(BD[0], BD[0] - 0.42, go), BD[1], BD[2] + 0.04 * go], ry: lerp(-0.08, -1.25, go) + 0.3 * recoil, t, blink: true, idle: 0.4, expr: recoil > 0.5 ? 'scared' : go > 0.3 ? 'smile' : 'smile',
    lean: 0.3 * go - 0.2 * recoil, nod: 0.05 * go, talk: go > 0.7 ? 0 : 0, mouthShape: 'm', hands: go > 0.1 ? undefined : deskHands(1)}; };
/** the sneeze spray (from his face toward the camera side) */
const Sneeze2: React.FC<{t: number; o: V3; ry: number}> = ({t, o, ry}) => { const u = t - SNZ; if (u < 0 || u > 0.5) return null; const cs = Math.cos(ry), sn = Math.sin(ry);
  const m = React.useMemo(() => new THREE.MeshStandardMaterial({color: '#eef8ff', roughness: 0.05, transparent: true, opacity: 0.6}), []);
  return <group position={o}>{Array.from({length: 40}, (_, i) => { const sp = 2 + hash(i) * 3, a = (hash(i + 5) - 0.5) * 0.9, e = (hash(i + 9) - 0.4) * 0.5, d = sp * u, fx = Math.sin(a) * d, fz = Math.cos(a) * d;
    return <mesh key={i} material={m} position={[fx * cs + fz * sn, e * d - 4.9 * u * u, -fx * sn + fz * cs]}><sphereGeometry args={[0.004 + hash(i + 3) * 0.006, 6, 4]} /></mesh>; })}</group>; };
export const KissK: React.FC<{t: number}> = ({t}) => { const g = garyK(t), b = britK(t), gh = robloxPoint(g, 'head'), hk = cl((t - KISS - 0.05) / 0.9);
  return <><Studio screen={t > SNZ + 0.04 ? 'tsunami' : 'heart'} prompter="news" onAir /><Roblox c={g} /><Roblox c={b} /><FannyPack at={packAt(b)} ry={b.ry} />
    <HeartPop p={[gh[0] + 0.22, gh[1] + 0.1, gh[2] + 0.08]} k={t < SNZ ? hk : 0} />
    <Sneeze2 t={t} o={[gh[0] + Math.sin(g.ry) * 0.2, gh[1] - 0.1, gh[2] + Math.cos(g.ry) * 0.2]} ry={g.ry} />
    {/* a blush on his cheeks after the kiss */}
    {t > KISS && t < SNZ && [-1, 1].map((q) => <sprite key={q} position={[gh[0] + q * 0.16 + Math.sin(g.ry) * 0.17, gh[1] - 0.06, gh[2] + Math.cos(g.ry) * 0.17]} scale={[0.09, 0.05, 1]}><spriteMaterial map={softTex()} color="#ff7a90" transparent opacity={0.55 * sm((t - KISS) / 0.3)} depthWrite={false} /></sprite>)}
    <Crew t={t} wow={t > SNZ} /></>; };

// ---------------------------------------------------------------- k_dmv: the line under water
type Q = {who: string; x: number; z: number; ry: number; sit?: boolean; mag?: boolean; snorkel?: boolean; seed: number};
const LINE: Q[] = [
  {who: FOLK[4], x: -3.6, z: 1.9, ry: -PI / 2 + 0.1, seed: 1}, {who: FOLK[7], x: -2.6, z: 1.9, ry: -PI / 2, seed: 2, snorkel: true}, {who: FOLK[13], x: -1.6, z: 1.9, ry: -PI / 2 - 0.1, seed: 3, mag: true},
  {who: FOLK[6], x: -0.6, z: 1.9, ry: -PI / 2, seed: 4}, {who: FOLK[18], x: 0.45, z: 1.9, ry: -PI / 2 + 0.15, seed: 5}, {who: FOLK[10], x: 1.5, z: 1.9, ry: -PI / 2, seed: 6},
  {who: FOLK[2], x: -2.5, z: 3.7, ry: PI, sit: true, seed: 7}, {who: FOLK[16], x: -0.5, z: 3.7, ry: PI, sit: true, seed: 8, mag: true}, {who: FOLK[19], x: 1.5, z: 3.7, ry: PI, sit: true, seed: 9},
];
export const DmvK: React.FC<{t: number}> = ({t}) => { const serve = t > wS('Underwater.') + 0.15 ? '002' : '001';
  return <><Dmv t={t} serving={serve} />
    {LINE.map((q, i) => { const bob = Math.sin(t * 1.2 + q.seed) * 0.03, p = at(DMV, q.x, (q.sit ? 0 : 0.0) + bob, q.z);
      const c: RobloxP = {who: q.who, p, ry: q.ry, t, blink: true, idle: 0.5, expr: q.snorkel ? 'smile' : i % 3 === 0 ? 'sad' : 'blank', sit: q.sit ? 1 : 0, sitFix: true, look: 0.15 * Math.sin(t * 0.7 + q.seed),
        hands: q.mag ? {l: [0.12, q.sit ? 0.78 : 1.15, 0.35], r: [-0.12, q.sit ? 0.78 : 1.15, 0.35], k: 1} : undefined, arms: q.mag ? undefined : {flex: 0.25 + 0.12 * Math.sin(t * 1.5 + q.seed), abd: 0.25 + 0.1 * Math.sin(t * 1.1 + q.seed), elbow: 0.4, k: 1}};
      const head = robloxPoint(c, 'head'), hd = (t * 0.55 + hash(q.seed)) % 1;
      return <React.Fragment key={i}><Roblox c={c} />
        {q.mag && <mesh position={(() => { const h = robloxPoint(c, 'handL'), hr = robloxPoint(c, 'handR'); return [(h[0] + hr[0]) / 2, (h[1] + hr[1]) / 2 + 0.1, (h[2] + hr[2]) / 2] as V3; })()} rotation={[0, q.ry + PI, 0]} material={std('#e8402a', 0.7)}><boxGeometry args={[0.3, 0.22, 0.01]} /></mesh>}
        {q.snorkel && <group position={head} rotation-y={q.ry}><Bx s={[0.3, 0.14, 0.05]} p={[0, 0.06, 0.2]} m={std('#2a8ac8', 0.2)} /><Cy r={0.018} h={0.4} p={[0.17, 0.3, 0.12]} m={std('#f2c230', 0.4)} /></group>}
        {/* a few bubbles rising from each head */}
        {[0, 1, 2].map((b) => { const u = (hd + b * 0.33) % 1; return <mesh key={b} position={[head[0] + Math.sin(t * 3 + b) * 0.04, head[1] + 0.25 + u * 1.2, head[2] + 0.1]} material={std('#e8f8ff', 0.05)} scale={(1 - u) * 0.6 + 0.4}><sphereGeometry args={[0.025, 8, 6]} /></mesh>; })}</React.Fragment>; })}
    {/* the clerk behind window 2, unbothered */}
    <Roblox c={{who: FOLK[12], p: at(DMV, 0, 0, -4.1), ry: 0, t, blink: true, idle: 0.4, expr: 'blank', hands: {l: [0.15, 1.15, 0.4], r: [-0.15, 1.15, 0.4], k: 1}}} />
  </>; };

// ---------------------------------------------------------------- k_florida: on the crest
/** a giant gas-station soda cup (red + white, lid, straw); p = the bottom centre */
const SodaCup: React.FC<{p: V3; s?: number; ry?: number}> = ({p, s = 1, ry = 0}) => <group position={p} rotation-y={ry} scale={s}>
  <Cy r={0.075} r2={0.1} h={0.34} p={[0, 0.17, 0]} m={std('#e8302a', 0.5)} seg={24} /><Cy r={0.087} r2={0.094} h={0.09} p={[0, 0.2, 0]} m={std('#f8f8f4', 0.5)} seg={24} />
  <Cy r={0.104} r2={0.104} h={0.025} p={[0, 0.35, 0]} m={std('#f4f4f0', 0.35)} seg={24} /><Cy r={0.009} h={0.22} p={[0.02, 0.45, 0]} m={std('#f2c230', 0.4)} /></group>;
export const FW = {x0: 66, v: 12.5, h: 19, hb: 4};
export const fxf = (t: number) => FW.x0 - FW.v * (t - R.k_florida);
const amp = (z: number, t: number) => 1 + 0.12 * Math.sin(z * 0.06 + t * 1.3) + 0.06 * Math.sin(z * 0.21 - t * 2.1) + 0.03 * Math.sin(z * 0.53 + t * 3.7);
const lag = (z: number, t: number) => 2.4 * Math.sin(z * 0.045 + t * 0.6) + 0.8 * Math.sin(z * 0.15 - t * 1.1);
/** the jet ski on the crest: along the crest (z), riding just behind the top; the jump off the lip on "Holding a Big Gulp" */
export const jsAt = (t: number) => { const u = cl((t - R.k_florida) / (R.l_date - R.k_florida)), z = lerp(9, -7, u), xf = fxf(t), jmp = cl((t - wS('Holding') + 0.1) / 0.85), air = Math.sin(jmp * PI);
  const x = xf + lag(z, t) + 1.6 - 3.5 * air, y = FW.h * amp(z, t) * 0.99 + 0.25 + 4.5 * air;
  return {p: [x, y, z] as V3, ry: PI + 0.25 * Math.sin(t * 1.8), rz: 0.18 * Math.sin(t * 2.3), rx: -0.25 * air + 0.06 * Math.sin(t * 3), spin: 2 * PI * sm(jmp) * 0};
};
export const FloridaK: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const xf = fxf(t), J = jsAt(t), sh = sitHeight(FLORIDA);
  const seat: V3 = [J.p[0] - Math.sin(J.ry) * 0.35, J.p[1] + 0.54, J.p[2] - Math.cos(J.ry) * 0.35];
  const fm: RobloxP = {who: FLORIDA, p: [seat[0], seat[1] - sh + 0.05, seat[2]], ry: J.ry, t, blink: true, idle: 0, sit: 1, sitFix: true, expr: 'laugh', talk: 0.7 + 0.25 * Math.sin(t * 9), mouthShape: 'o',
    body: {rz: J.rz, rx: J.rx}, hands: {r: [-0.25, 1.0, 0.55], l: [0.32, 1.95, 0.2], k: 1}};
  const cup = robloxPoint(fm, 'handL');
  return <><World cam={cam} t={t} lake={0.3} />
    <Wave t={t} xf={xf} h={FW.h} hb={FW.hb} /><Spray t={t} xf={xf} h={FW.h} n={500} />
    <JetSki p={J.p} ry={J.ry} rx={J.rx} rz={J.rz} />
    <Roblox c={fm} /><SodaCup p={[cup[0], cup[1] - 0.12, cup[2]]} s={1.35} ry={J.ry} />
    {/* his wake: a white trail behind the jet ski */}
    {Array.from({length: 16}, (_, i) => { const tt = t - i * 0.06, j = jsAt(tt); return <sprite key={i} position={[j.p[0] + 0.2, j.p[1] - 0.15 + i * 0.03, j.p[2] + 0.4 + i * 0.05]} scale={[0.8 + i * 0.12, 0.5 + i * 0.08, 1]}>
      <spriteMaterial map={softTex()} color="#ffffff" transparent opacity={0.55 * (1 - i / 16)} depthWrite={false} /></sprite>; })}
  </>; };

// ---------------------------------------------------------------- the date in the SUPERMART lot
const LOT = 0.08, TB: V3 = [-78, LOT, -20.5], VOL: V3 = [-92, LOT, -21], VR = 9, VH = 15;
const VOL_UP = wS('popped') - 0.25;
const volGrow = (t: number) => (t < R.l_volcano ? 0 : sm((t - VOL_UP) / 0.7));
const DateTable: React.FC = () => <group position={TB}><Cy r={0.55} h={0.04} p={[0, 0.76, 0]} m={std('#f8f8f4', 0.8)} seg={28} /><Cy r={0.58} r2={0.62} h={0.5} p={[0, 0.5, 0]} m={std('#f8f8f4', 0.85)} seg={28} />
  <Cy r={0.06} h={0.74} p={[0, 0.37, 0]} m={std('#2a2a2e', 0.4, 0.6)} />
  <Cy r={0.02} h={0.18} p={[0, 0.87, 0]} m={std('#f8f4e8', 0.6)} /><mesh position={[0, 0.99, 0]} material={glowM('#ffb040', 3)}><sphereGeometry args={[0.018, 8, 6]} /></mesh>
  <Cy r={0.04} r2={0.03} h={0.16} p={[0.22, 0.86, 0.1]} m={std('#cfe4ea', 0.05)} />{[0, 1, 2].map((k) => <mesh key={k} position={[0.22 + (k - 1) * 0.03, 0.97, 0.1]} material={std('#c8102a', 0.6)}><sphereGeometry args={[0.03, 8, 6]} /></mesh>)}
  {[-1, 1].map((s) => <group key={s}><Cy r={0.13} h={0.01} p={[s * 0.3, 0.785, 0]} m={std('#f4f4f0', 0.3)} seg={20} /><Cy r={0.03} r2={0.02} h={0.18} p={[s * 0.3, 0.87, -0.18]} m={std('#e8f4f8', 0.05)} /></group>)}
  <pointLight position={[0, 1.1, 0]} intensity={1.2} distance={3} color="#ffb060" /></group>;
const garyDate = (t: number, o: Partial<RobloxP> = {}): RobloxP => ({who: GARY, p: [TB[0] - 0.95, LOT, TB[2]], ry: PI / 2, t, blink: true, idle: 0.5, sit: 1, sitFix: true, expr: 'smile', hands: {l: [0.18, 0.84, 0.48], r: [-0.18, 0.84, 0.48], k: 1}, ...o});
const britDate = (t: number, o: Partial<RobloxP> = {}): RobloxP => ({who: BRIT, p: [TB[0] + 0.95, LOT, TB[2]], ry: -PI / 2, t, blink: true, idle: 0.5, sit: 1, sitFix: true, expr: 'smile', hands: {l: [0.18, 0.84, 0.48], r: [-0.18, 0.84, 0.48], k: 1}, ...o});
const TOSSED: [number, number, string, number][] = [[-89.6, -14.9, '#c8261e', 0], [-93.4, -26.2, '#2a6ab8', 1], [-97.3, -14.9, '#e8c040', 2]];
export const DateL: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const g = volGrow(t), er = sm((t - VOL_UP - 0.5) / 0.5), shot = t < R.m_love ? null : 'love';
  const say = lipIn(t, wS('"I'), wE('Brittany"...')), hold = shot ? sm((t - R.m_love - 0.2) / 0.5) : 0;
  const gc = garyDate(t, {expr: shot ? 'grin' : g > 0.2 ? 'wow' : 'smile', ...say, look: shot ? 0 : g > 0.2 ? 0.9 : 0, hands: hold > 0 ? {l: [0.12, 0.84, 0.66], r: [-0.12, 0.84, 0.66], k: 1} : undefined});
  const bc = britDate(t, {expr: shot ? (t > wE('Brittany"...') ? 'wink' : 'smile') : 'smile', look: shot ? 0.12 : 0, hands: hold > 0 ? {l: [0.12, 0.84, 0.66], r: [-0.12, 0.84, 0.66], k: 1} : undefined});
  return <><World cam={cam} t={t} />
    {g > 0.001 && <Volcano p={VOL} r={VR} h={VH} t={t} grow={g} erupt={er} seed={3} />}
    {/* cars tossed by the volcano */}
    {g > 0.001 && TOSSED.map(([x, z, col, i]) => { const u = cl((t - VOL_UP - 0.15 - i * 0.12) / 1.4), d = Math.hypot(x - VOL[0], z - VOL[2]), dx = (x - VOL[0]) / d, dz = (z - VOL[2]) / d;
      return <CarProp key={i} x={x + dx * 16 * u} y={Math.max(0, 18 * u - 16 * u * u) + 0.0} z={z + dz * 16 * u} ry={i + u * 3} col={col} seed={i + 70} tip={u * (4 + i)} />; })}
    <DateTable /><group position={[TB[0] - 0.95, LOT, TB[2]]}><Chair p={[0, 0, 0]} ry={-PI / 2} col="#f4f4f0" /></group><group position={[TB[0] + 0.95, LOT, TB[2]]}><Chair p={[0, 0, 0]} ry={PI / 2} col="#f4f4f0" /></group>
    <Roblox c={gc} /><Roblox c={bc} /><FannyPack at={packAt(bc)} ry={bc.ry} />
    {/* string lights over the table */}
    {Array.from({length: 14}, (_, i) => { const u = i / 13, x = TB[0] - 2.4 + 4.8 * u, y = 2.6 - Math.sin(u * PI) * 0.4; return <mesh key={i} position={[x, y, TB[2] - 0.4]} material={glowM(['#ffe08a', '#ff9aa8', '#9ad8ff'][i % 3], 2.2)}><sphereGeometry args={[0.04, 8, 6]} /></mesh>; })}
    {[-2.45, 2.45].map((x) => <Cy key={x} r={0.03} h={2.6} p={[TB[0] + x, LOT + 1.3, TB[2] - 0.4]} m={std('#2a2a2e', 0.4, 0.6)} />)}
  </>; };
/** l_hoa: the HOA man measures it, writes, slaps the fine on the rock */
export const HoaL: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const slap = wS('tall.') - 0.25, wr = cl((t - R.l_hoa - 0.3) / 1.2), stuck = t > slap + 0.12;
  const hp: V3 = [VOL[0] + 9.35, LOT, VOL[2] + 0.9];
  const turn = sm((t - slap + 0.45) / 0.3), c: RobloxP = {who: HOA, p: hp, ry: lerp(2.35, 3 * PI / 2 - 0.15, turn), t, blink: true, idle: 0.4, expr: stuck ? 'smile' : 'angry', nod: stuck ? -0.05 : 0.25, talk: t > wS('fined') && t < slap ? 0.3 * Math.abs(Math.sin(t * 10)) : 0,
    hands: t < slap - 0.2 ? {l: [0.12, 1.12, 0.36], r: [-0.08, 1.15 + 0.04 * Math.sin(t * 14) * (wr < 1 ? 1 : 0), 0.4], k: 1} : {r: [-0.05, 1.45, 0.75 * sm((t - slap + 0.2) / 0.25)], l: [0.18, 1.0, 0.3], k: 1}};
  const tk: V3 = [VOL[0] + 8.3, LOT + 1.45, VOL[2] + 0.75];
  return <><World cam={cam} t={t} /><Volcano p={VOL} r={VR} h={VH} t={t} grow={1} erupt={0.8} seed={3} />
    <Roblox c={c} />
    {/* the clipboard while writing; then the pink ticket on the rock */}
    {t < slap - 0.2 && (() => { const h = robloxPoint(c, 'handL'); return <group position={h} rotation={[-0.9, c.ry, 0]}><Bx s={[0.24, 0.32, 0.015]} p={[0, 0.05, 0]} m={std('#8a5a30', 0.6)} /><Bx s={[0.2, 0.26, 0.004]} p={[0, 0.04, 0.01]} m={std('#f8f4ff', 0.8)} /></group>; })()}
    {stuck ? <Board p={tk} ry={PI / 2 - 0.1} w={0.32} h={0.42} lines={['HOA', 'VIOLATION', 'HEIGHT', '> 6 FT', '$250']} bg="#ffc8e0" fg="#a8103a" />
      : t > slap - 0.2 && (() => { const h = robloxPoint(c, 'handR'); return <Board p={[h[0] - 0.05, h[1], h[2]]} ry={PI / 2 - 0.1} w={0.32} h={0.42} lines={['HOA', 'VIOLATION', 'HEIGHT', '> 6 FT', '$250']} bg="#ffc8e0" fg="#a8103a" />; })()}
    {/* the measuring pole he brought (6 ft, striped) dwarfed by the cone */}
    <group position={[hp[0] - 0.9, LOT, hp[2] - 1.3]}>{Array.from({length: 6}, (_, i) => <Bx key={i} s={[0.06, 0.305, 0.06]} p={[0, 0.152 + i * 0.305, 0]} m={std(i % 2 ? '#f4f4f0' : '#c8261e', 0.5)} />)}</group>
  </>; };

// ---------------------------------------------------------------- GERALD
const LAKE_G: V3 = [300, LAKE_Y, 0];
const GH = 91;
const RISE0 = R.m_rise + 0.1;
const riseY = (t: number) => lerp(-GH * 0.95, -GH * 0.14, sm((t - RISE0) / 2.1));
/** water pouring off him as he rises (falling sheets of droplets from his shoulders and head) */
const Pour: React.FC<{c: V3; t: number; top: number; k: number}> = ({c, t, top, k}) => {
  const o = React.useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(900 * 3), 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({size: 1.6, map: softTex(), color: '#e8f6ff', transparent: true, opacity: 0.6, depthWrite: false, sizeAttenuation: true})); p.frustumCulled = false; return p; }, []);
  const A = o.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < 900; i++) { const a = hash(i) * 2 * PI, r = GH * (0.06 + 0.12 * hash(i + 1)), ph = (t * 0.6 + hash(i + 2)) % 1, y0 = top - GH * 0.05 - hash(i + 3) * GH * 0.35, y = y0 - ph * ph * 40;
    A.setXYZ(i, c[0] + Math.cos(a) * r * (1 + ph * 0.3), Math.max(LAKE_Y, y), c[2] + Math.sin(a) * r * 0.7 * (1 + ph * 0.3)); }
  A.needsUpdate = true; (o.material as THREE.PointsMaterial).opacity = 0.6 * k; return <primitive object={o} />; };
const PEEPS = [{who: FOLK[0], p: [147.6, 0.08, -19.6] as V3}, {who: FOLK[5], p: [148.4, 0.08, -23.4] as V3}, {who: FOLK[9], p: [146.6, 0.08, -17.2] as V3}, {who: FOLK[14], p: [149.0, 0.08, -25.6] as V3}];
export const RiseM: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const y = riseY(t), g: GeraldP = {p: [LAKE_G[0], y, LAKE_G[2]], ry: -PI / 2, H: GH, t, smile: 1, nod: 0.1, armL: [0.3, 0.3, 0.6], armR: [0.3, 0.3, 0.6]};
  const wet = 1 - sm((t - RISE0 - 2.6) / 1.5);
  return <><World cam={cam} t={t} /><Gerald {...g} /><WaterFoam c={[LAKE_G[0], LAKE_Y, LAKE_G[2]]} r={GH * 0.22} t={t} k={sm((t - RISE0) / 0.3)} n={90} />
    <Pour c={LAKE_G} t={t} top={y + GH} k={wet * sm((t - RISE0 - 0.3) / 0.3)} />
    {PEEPS.map((q, i) => <Roblox key={i} c={{who: q.who, p: q.p, ry: PI / 2 + (hash(i) - 0.5) * 0.6, t, blink: true, idle: 0.3, expr: 'wow', talk: 0.7, mouthShape: 'o', nod: -0.45, hands: i % 2 ? {r: [-0.25, 1.7, 0.6], k: 1} : {l: 'ear', r: 'ear', k: 1}}} />)}
  </>; };
const gStand = (t: number, o: Partial<GeraldP> = {}): GeraldP => ({p: [LAKE_G[0], -GH * 0.14, LAKE_G[2]], ry: -PI / 2, H: GH, t, smile: 1, armL: [0.3, 0.3, 0.6], armR: [0.3, 0.3, 0.6], ...o});
export const FaceM: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => <><World cam={cam} t={t} /><Gerald {...gStand(t, {tilt: 0.12 * sm((t - R.m_gerald - 0.2) / 0.3), nod: 0.05})} /><WaterFoam c={LAKE_G} r={GH * 0.22} t={t} n={60} /></>;
/** "Ope, sorry": he looks down at the beach, paw to his mouth, lip sync on the voice */
export const OpeM: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const say = lipIn(t, wS('"Ope,'), wE('sorry,"')), oops = sm((t - wS('"Ope,') + 0.1) / 0.25);
  const g = gStand(t, {nod: 0.35 * oops, tilt: -0.15 * oops, talk: say.talk, armR: [lerp(0.3, 1.25, oops), lerp(0.3, 0.05, oops), lerp(0.6, 1.9, oops)], p: [LAKE_G[0] - 8 * sm((t - R.m_ope) / 1.2), -GH * 0.14, LAKE_G[2]]});
  return <><World cam={cam} t={t} /><Gerald {...g} /><WaterFoam c={[g.p[0], LAKE_Y, g.p[2]]} r={GH * 0.22} t={t} n={60} /></>; };
// m_taco: he stands on the beach; the left foot comes down on the TACO SHACK
const GT: V3 = [TACO[0] + 0.205 * GH, 0, TACO[2] - 0.135 * GH];
const STOMP = wS('Taco') + 0.05;
export const TacoM: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const u = cl((t - (STOMP - 0.55)) / 0.55), st = lerp(0.45, 1, sm(u)), squash = sm((t - STOMP + 0.08) / 0.12);
  const g: GeraldP = {p: GT, ry: -PI / 2, H: GH, t, stepL: st, lean: 0.1, nod: 0.45, armL: [0.3, 0.5, 0.5], armR: [0.3, 0.5, 0.5]};
  return <><World cam={cam} t={t} taco={squash} /><Gerald {...g} />
    {/* the dust ring + flying tacos when the foot lands */}
    {t > STOMP && Array.from({length: 26}, (_, i) => { const v = t - STOMP, a = hash(i) * 2 * PI, sp = 6 + hash(i + 1) * 10, x = TACO[0] + Math.cos(a) * sp * v, z = TACO[2] + Math.sin(a) * sp * v, y = Math.max(0.15, (8 + hash(i + 2) * 8) * v - 9.8 * v * v);
      return <mesh key={i} position={[x, y, z]} rotation={[v * 6 + i, v * 4, 0]} material={std(i % 2 ? '#f2c860' : '#d8a040', 0.7)}><sphereGeometry args={[0.35, 10, 6, 0, PI]} /></mesh>; })}
    {t > STOMP && <sprite position={[TACO[0], 2, TACO[2]]} scale={[16 + (t - STOMP) * 20, 6 + (t - STOMP) * 6, 1]}><spriteMaterial map={softTex()} color="#d8c8a8" transparent opacity={0.6 * (1 - sm((t - STOMP) / 1.0))} depthWrite={false} /></sprite>}
  </>; };
// m_costco: he holds the WAREHOUSE CLUB up to his mouth and eats it in three bites
const GC: V3 = [WH_C[0], 0, -112];
export const CostcoM: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const b0 = wS('ate') - 0.05, bites = [b0, b0 + 0.45, b0 + 0.9], u = (t - b0) / 1.25;
  const chomp = Math.max(...bites.map((b) => bell(t, b, 0.08, 0.16))), s = Math.max(0, 1 - 0.28 * bites.filter((b) => t > b + 0.12).length - 0.16 * sm((t - bites[2] - 0.12) / 0.3));
  const g: GeraldP = {p: GC, ry: 0, H: GH, t, talk: chomp, nod: 0.12, lean: 0.06, armL: [1.0, 0.28, 1.45], armR: [1.0, 0.28, 1.45], smile: 1};
  const head = geraldHead(g), near: V3 = [head[0], head[1] - GH * 0.075 - 2 * sm(u), head[2] + GH * 0.15 - 2.5 * sm(u)];
  return <><World cam={cam} t={t} wh={s > 0.02 ? {at: near, rot: [0.25, PI / 2, 0.15], s: 0.42 * s} : null} /><Gerald {...g} />
    {/* crumbs falling from the bites */}
    {t > b0 && Array.from({length: 30}, (_, i) => { const v = (t - b0 - hash(i) * 0.9); if (v < 0) return null; const x = head[0] + (hash(i + 1) - 0.5) * 10, z = head[2] + 8 + (hash(i + 2) - 0.5) * 6, y = head[1] - 8 - 4.9 * v * v * 3;
      return y < 0 ? null : <mesh key={i} position={[x, y, z]} rotation={[v * 5, i, v * 3]} material={std(i % 3 ? '#c8bca8' : '#c8261e', 0.8)}><boxGeometry args={[1.2, 0.5, 0.9]} /></mesh>; })}
  </>; };
