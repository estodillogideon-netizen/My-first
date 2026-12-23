// 23 THE WEATHER MAN block N-W (70.26 - 116.03 s): the mob -> Dr. Kaboom -> live on Channel 4 -> the end of the world -> lightning -> it was Brittany
// -> Wendy (the weather) had a crush on Gary -> the tornado -> Canada -> the fanny pack stayed.
// n_mob: a storm mob marches down Main Street with pitchforks. n_tools: leaf blowers. n_roomba: one guy holds up a Roomba. n_fix: at the station, a chant
// with a pump on every word. o_kaboom: lightning hits the roof - Dr. Kaboom is there. o_look: cape / mask / fanny pack (the camera lingers on the pack).
// o_sick: Brittany's spot is empty ("OUT SICK"). p_live: Kaboom takes the desk. p_screens: every TV, every phone. p_bingo: Grandma drops her card.
// q_prompt: the prompter. r_shake / r_read: Gary trembles and reads. s_boom: lightning in the studio. s_mask: the mask flies off. t_brit: it was Brittany.
// u_test: her clipboard of "tests". v_wendy: the storm forms a face - Wendy, blushing. v_scream: "GET AWAY FROM HER!" w_tornado / w_canada / w_pack.
import React from 'react';
import * as THREE from 'three';
import {Studio, sAt, SP} from '../../engine/kits/weather/studio';
import {Rain, StormDeck, Lightning, Snow, softTex} from '../../engine/kits/weather/fx';
import {ST} from '../../engine/kits/weather/town';
import {Board, FannyPack, Pitchfork, LeafBlower, Roomba, KaboomCape, KaboomMask, FlatTV, KPhone, BingoCard, Tornado, WendyFace} from '../../engine/kits/weather/props';
import {BingoHall, BINGO, CanadaField, CAN, at} from '../../engine/kits/weather/rooms';
import {Chair} from '../../engine/kits/rectangle/rooms';
import {std, glowM, Bx, Cy} from '../../engine/kits/searchhistory/rooms';
import {GARY, KABOOM, GRANDMA, FOLK, YOGI} from './cast';
import {SHOT_REAL as R} from './timeline';
import {Roblox, World, lipIn, robloxPoint, type RobloxP} from './common';
import {Crew, wS, wE} from './beats_b';
import {packAt} from './beats_c';
import {PI, cl, sm, bell, lerp, hash, type V3} from './util';

const GD: V3 = sAt(SP.garyDesk[0], SP.garyDesk[1], SP.garyDesk[2]), BD: V3 = sAt(SP.britDesk[0], SP.britDesk[1], SP.britDesk[2]);
const DY = SP.deskY, DZ = SP.deskZ, wD = (x: number, y: number, z: number): V3 => sAt(x, y, z);
const deskHands = (sx: number): RobloxP['hands'] => ({l: wD(sx * 0.62 + 0.24, DY + 0.03, DZ), r: wD(sx * 0.62 - 0.24, DY + 0.03, DZ), k: 1, space: 'world'});
const fwd = (ry: number, d: number): [number, number] => [Math.sin(ry) * d, Math.cos(ry) * d];

// ---------------------------------------------------------------- the storm outside + lightning
/** one lightning strike: a fast rise and a smooth fade (no strobe), with its light */
const Strike: React.FC<{t: number; t0: number; a: V3; b: V3; seed: number; light?: number; w?: number}> = ({t, t0, a, b, seed, light = 1, w = 0.5}) => { const u = t - t0;
  if (u < 0 || u > 0.32) return null; const k = u < 0.03 ? u / 0.03 : Math.exp(-(u - 0.03) * 11);
  return <><Lightning a={a} b={b} seed={seed} k={k} w={w} forks={4} /><pointLight position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} intensity={260 * k * light} distance={260} decay={1} color="#d8e4ff" /></>; };
const StormWorld: React.FC<{t: number; cam: THREE.Vector3; rain?: number; c?: V3}> = ({t, cam, rain = 1, c = [70, 0, 10]}) => <>
  <World cam={cam} t={t} sky="storm" /><StormDeck t={t} c={c} y={62} />{rain > 0 && <Rain t={t} cam={cam} n={1700} box={24} fall={16} op={0.3 * rain} />}</>;

// ---------------------------------------------------------------- the mob
type Tool = 'fork' | 'blower' | 'roomba' | 'sign';
type Mob = {who: string; dx: number; dz: number; tool: Tool; sign: string; seed: number};
const SIGNS = ['FIX IT GARY!', 'WE WANT SUN', 'NO MORE HAIL', 'MY CAR :('];
const MOB: Mob[] = Array.from({length: 26}, (_, i) => { const row = Math.floor(i / 5), col = i % 5;
  const tool: Tool = i === 3 ? 'roomba' : i === 1 || i === 8 ? 'blower' : i % 6 === 4 ? 'sign' : 'fork';
  return {who: i < 20 ? FOLK[(i * 7) % 20] : YOGI[i - 20], dx: -row * 1.25 + (hash(i + 40) - 0.5) * 0.5, dz: (col - 2) * 1.15 + (hash(i + 41) - 0.5) * 0.4 + (row % 2) * 0.35, tool, sign: SIGNS[i % 4], seed: i}; });
const MARCH0 = R.n_mob, MARCH_V = 1.35;
const mobBase = (t: number): V3 => [40 + MARCH_V * (t - MARCH0), 0.045, 0];
const CHANT = () => ['"GARY!', 'FIX!', 'THE!', 'WEATHER!"'].map((w) => wS(w));
/** one person of the mob. base = the crowd centre, ry = which way it faces, march = walking 0/1, pump = fists up 0..1, spread = side spacing */
const mobP = (m: Mob, t: number, base: V3, ry: number, march: number, pump: number, spread = 1, lookUp = 0): RobloxP => {
  const [fx, fz] = fwd(ry, 1), lx = Math.cos(ry), lz = -Math.sin(ry), dz = m.dz * spread;
  const p: V3 = [base[0] + fx * m.dx + lx * dz, base[1], base[2] + fz * m.dx + lz * dz], up = pump * (0.85 + 0.3 * hash(m.seed));
  let hands: RobloxP['hands'];
  if (m.tool === 'fork') hands = {r: [-0.22, 1.5 + 0.38 * up, 0.25 - 0.08 * up], l: m.seed % 2 ? [0.24, 1.2 + 0.6 * up, 0.3] : [0.2, 0.95, 0.3], k: 1};
  else if (m.tool === 'sign') hands = {l: [0.26, 1.72 + 0.12 * up, 0.22], r: [-0.26, 1.72 + 0.12 * up, 0.22], k: 1};
  else if (m.tool === 'blower') hands = {l: [0.06, 1.02, 0.42], r: [-0.12, 1.04, 0.42], k: 1};
  else hands = {l: [0.22, 2.18 + 0.1 * up, 0.12], r: [-0.22, 2.18 + 0.1 * up, 0.12], k: 1};
  return {who: m.who, p, ry: ry + (hash(m.seed + 5) - 0.5) * 0.3, t, blink: true, idle: 0.3, expr: m.tool === 'roomba' ? 'grin' : 'angry', talk: Math.max(pump * 0.9, march * 0.25 * Math.abs(Math.sin(t * 6 + m.seed))), mouthShape: 'o',
    walk: march > 0 ? march * MARCH_V * (t - MARCH0) / 0.55 + hash(m.seed + 3) * 6 : undefined, stride: march > 0 ? 0.85 : undefined, nod: -0.35 * lookUp, hands};
};
const MobTools: React.FC<{m: Mob; c: RobloxP; t: number}> = ({m, c, t}) => {
  if (m.tool === 'fork') { const h = robloxPoint(c, 'handR'); return <group position={h} rotation-y={c.ry}><Pitchfork p={[0, 0, 0]} rot={[0.18, 0, 0]} /></group>; }
  if (m.tool === 'blower') { const h = robloxPoint(c, 'handR'); return <LeafBlower p={h} ry={c.ry} t={t} blow={1} />; }
  const hl = robloxPoint(c, 'handL'), hr = robloxPoint(c, 'handR'), mid: V3 = [(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2, (hl[2] + hr[2]) / 2];
  if (m.tool === 'sign') return <Board p={[mid[0], mid[1] + 0.32, mid[2]]} ry={c.ry} w={0.95} h={0.55} lines={[m.sign]} bg="#f8f4e8" fg="#c8261e" />;
  return <group position={[mid[0], mid[1] + 0.06, mid[2]]} rotation-y={c.ry}><group position={[0, 0.16, 0]} scale={2.3}><Roomba p={[0, 0, 0]} rot={[0.45, 0, 0]} spin={t * 22} t={t} /></group></group>;
};
const MobCrowd: React.FC<{t: number; base: V3; ry: number; march: number; pump: number; spread?: number; lookUp?: number; skip?: number}> = ({t, base, ry, march, pump, spread = 1, lookUp = 0}) => <>
  {MOB.map((m, i) => { const c = mobP(m, t, base, ry, march, pump * (i % 3 === 2 ? 0.8 : 1), spread, lookUp); return <React.Fragment key={i}><Roblox c={c} /><MobTools m={m} c={c} t={t} /></React.Fragment>; })}</>;
/** blown leaves swirling ahead of the mob */
const Leaves: React.FC<{t: number; c: V3; n?: number}> = ({t, c, n = 60}) => <>{Array.from({length: n}, (_, i) => { const ph = (t * 0.7 + hash(i)) % 1, a = hash(i + 1) * 2 * PI + t * 1.5;
  return <mesh key={i} position={[c[0] + 1 + ph * 7 + Math.cos(a) * 0.6, 0.15 + ph * 2.4 * hash(i + 2) + Math.sin(t * 4 + i) * 0.2, c[2] + (hash(i + 3) - 0.5) * 6 + Math.sin(a) * 0.6]} rotation={[t * 4 + i, t * 3 + i * 0.5, i]}
    material={std(['#c8822a', '#a8a02a', '#d8582a', '#8a5a2a'][i % 4], 0.8)} scale={1 - ph * 0.3}><boxGeometry args={[0.09, 0.005, 0.07]} /></mesh>; })}</>;
export const MobN: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const b = mobBase(t), n = t < R.n_tools ? 0 : 1;
  return <><StormWorld t={t} cam={cam} c={[50, 0, 0]} /><MobCrowd t={t} base={b} ry={PI / 2} march={1} pump={0.25 + 0.2 * Math.max(0, Math.sin(t * 3))} />
    {n > 0 && <Leaves t={t} c={b} />}
    <Strike t={t} t0={R.n_mob + 0.45} a={[95, 62, -40]} b={[88, 0, -55]} seed={11} light={0.5} /></>; };
const PUMP = (t: number) => Math.max(...CHANT().map((w) => bell(t, w - 0.08, 0.1, 0.3, 0.05)));
const FIXB: V3 = [ST.x, 0.045, 8.4];
export const FixN: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => <><StormWorld t={t} cam={cam} c={[78, 0, 10]} />
  <MobCrowd t={t} base={FIXB} ry={0} march={0} pump={PUMP(t)} spread={1.7} /></>;

// ---------------------------------------------------------------- Dr. Kaboom on the roof
const KB_ROOF: V3 = [ST.x - 2, ST.h + 0.9, ST.z0 + 0.12];   // on the front parapet, left of the roof sign (the parapet hid her from the front)
const KB_IN = wS('Kaboom') - 0.12;   // the strike + reveal land on her name
const kaboomR = (t: number): RobloxP => { const swirl = bell(t, wS('Cape.') - 0.1, 0.2, 0.5, 0.2), mask = bell(t, wS('Mask.') - 0.1, 0.15, 0.45, 0.25), pat = bell(t, wS('Fanny') - 0.05, 0.15, 0.5, 0.6);
  const evil = bell(t, wS('Evil') - 0.05, 0.2, 0.4, 0.4);
  return {who: KABOOM, p: KB_ROOF, ry: PI + 0.35 * swirl, t, blink: true, idle: 0.3, expr: evil > 0.3 ? 'laugh' : 'grin', talk: evil * 0.8, mouthShape: 'o', nod: -0.25 * evil + 0.05,
    hands: evil > 0.05 ? {l: [0.42, 1.85, 0.2], r: [-0.42, 1.85, 0.2], k: evil} : mask > 0.05 ? {r: [-0.12, 1.62, 0.32], l: [0.3, 1.0, 0.2], k: mask} : pat > 0.05 ? {l: [0.05, 0.86, 0.32], r: [-0.3, 1.0, 0.25], k: pat}
      : swirl > 0.05 ? {r: [-0.6, 1.3, 0.0], l: [0.3, 0.95, 0.15], k: swirl} : {l: [0.3, 0.98, 0.05], r: [-0.3, 0.98, 0.05], k: 1}};
};
/** Kaboom's costume: cape + mask (in the head frame, studs) + fanny pack */
const MASK_S = 3.0;
const KaboomDressed: React.FC<{c: RobloxP; t: number; wind?: number; mask?: boolean}> = ({c, t, wind = 1, mask = true}) => { const ch = robloxPoint(c, 'chest'), [bx, bz] = fwd(c.ry, -0.17);
  return <><Roblox c={c} onHead={mask ? <KaboomMask at={[0, 0.08, 0.6]} ry={0} s={MASK_S} /> : null} />
    <KaboomCape at={[ch[0] + bx, ch[1] + 0.27, ch[2] + bz]} ry={c.ry} t={t} wind={wind} len={1.3} w={0.9} />
    <FannyPack at={packAt(c)} ry={c.ry} s={1.25} /></>; };
export const KaboomO: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const here = t > KB_IN + 0.02, smoke = cl((t - KB_IN) / 1.6);
  return <><StormWorld t={t} cam={cam} c={[78, 0, 10]} rain={0.85} />
    <MobCrowd t={t} base={FIXB} ry={0} march={0} pump={0} spread={1.7} lookUp={sm((t - KB_IN) / 0.4)} />
    <Strike t={t} t0={KB_IN - 0.03} a={[KB_ROOF[0] + 6, 64, KB_ROOF[2] + 30]} b={[KB_ROOF[0], KB_ROOF[1] + 0.2, KB_ROOF[2]]} seed={21} light={0.8} w={0.6} />
    {here && <KaboomDressed c={kaboomR(t)} t={t} wind={1.4} />}
    {here && smoke < 1 && Array.from({length: 10}, (_, i) => <sprite key={i} position={[KB_ROOF[0] + (hash(i) - 0.5) * 2.4 * (0.4 + smoke), KB_ROOF[1] + 0.3 + smoke * (1 + hash(i + 1) * 2), KB_ROOF[2] + (hash(i + 2) - 0.5) * 1.2]}
      scale={[1.2 + smoke * 2, 1.2 + smoke * 2, 1]}><spriteMaterial map={softTex()} color="#8a8e98" transparent opacity={0.5 * (1 - smoke)} depthWrite={false} /></sprite>)}
  </>; };
export const LookO: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => <><StormWorld t={t} cam={cam} c={[78, 0, 10]} rain={0.7} /><KaboomDressed c={kaboomR(t)} t={t} wind={1.2 + bell(t, wS('Cape.') - 0.1, 0.2, 0.5, 0.2)} />
  <MobCrowd t={t} base={FIXB} ry={0} march={0} pump={0} spread={1.7} lookUp={1} /></>;

// ---------------------------------------------------------------- the studio: out sick, the takeover
const SickCard: React.FC = () => <group position={wD(0.6, DY + 0.06, DZ - 0.05)} rotation-x={-0.25}><Board p={[0, 0, 0]} w={0.36} h={0.13} lines={['OUT SICK']} bg="#f8f8f4" fg="#c8261e" />
  <Bx s={[0.36, 0.13, 0.01]} p={[0, -0.01, -0.06]} rx={0.5} m={std('#f8f8f4', 0.7)} /></group>;
const Tissues: React.FC = () => <group position={wD(0.92, DY + 0.06, DZ - 0.1)}><Bx s={[0.22, 0.1, 0.12]} p={[0, 0, 0]} m={std('#9ad0e8', 0.6)} /><mesh position={[0, 0.08, 0]} material={std('#ffffff', 0.9)}><coneGeometry args={[0.04, 0.08, 6]} /></mesh></group>;
export const SickO: React.FC<{t: number}> = ({t}) => { const glance = sm((t - R.o_sick - 0.35) / 0.3), shrug = bell(t, wS('day.') - 0.2, 0.2, 0.4, 0.2);
  const g: RobloxP = {who: GARY, p: GD, ry: 0.08 + 0.35 * glance, t, blink: true, idle: 0.4, expr: 'worried', look: 0.6 * glance, tilt: 0.1 * shrug,
    hands: shrug > 0.05 ? {l: {at: [0.4, 1.12, 0.22], palm: [0, 1, 0]}, r: {at: [-0.4, 1.12, 0.22], palm: [0, 1, 0]}, k: shrug} : deskHands(-1)};
  return <><Studio screen="logo" prompter="news" /><Roblox c={g} /><SickCard /><Tissues />
    {/* her get-well balloon tied to the desk */}
    <group position={wD(1.05, DY + 0.05, DZ - 0.05)}><Cy r={0.004} h={1.1} p={[0, 0.55, 0]} m={std('#f4f4f4', 0.6)} /><mesh position={[0.02 * Math.sin(t * 1.3), 1.25, 0]} scale={[1, 1.15, 1]} material={std('#ff5a8a', 0.25, 0.1)}><sphereGeometry args={[0.16, 20, 14]} /></mesh></group>
    <Crew t={t} /></>; };
/** Kaboom at the desk (Brittany's spot): from p_live through u_test */
const KB_WALK0 = R.p_live + 0.1;
const kaboomDesk = (t: number, o: Partial<RobloxP> = {}): RobloxP => { const u = sm((t - KB_WALK0) / 0.75), p: V3 = [lerp(BD[0] + 2.4, BD[0], u), BD[1], lerp(BD[2] + 1.4, BD[2], u)];
  const laugh = bell(t, R.p_live + 1.2, 0.3, 0.6, 1.0);
  return {who: KABOOM, p, ry: lerp(-1.6, -0.1, u), t, blink: true, idle: 0.35, expr: laugh > 0.3 ? 'laugh' : 'grin', talk: laugh * 0.8, mouthShape: 'o', nod: -0.2 * laugh,
    walk: u < 1 ? u * 2.6 / 0.5 : undefined, stride: 1 - sm((t - KB_WALK0 - 0.6) / 0.2),
    hands: laugh > 0.05 ? {l: [0.45, 1.8, 0.2], r: [-0.45, 1.8, 0.2], k: laugh} : t > KB_WALK0 + 0.75 ? deskHands(1) : undefined, ...o};
};
const garyCower = (t: number, o: Partial<RobloxP> = {}): RobloxP => { const k = sm((t - KB_WALK0 - 0.4) / 0.4);
  return {who: GARY, p: [GD[0] - 0.2 * k, GD[1], GD[2]], ry: 0.08 + 0.5 * k, t, blink: true, idle: 0.4, expr: 'scared', look: 0.5 * k, lean: -0.12 * k, hands: deskHands(-1), ...o}; };
export const LiveP: React.FC<{t: number}> = ({t}) => { const k = kaboomDesk(t);
  return <><Studio screen="breaking" prompter="news" onAir /><Roblox c={garyCower(t)} /><KaboomDressed c={k} t={t} wind={0.5} /><Crew t={t} wow /></>; };

// ---------------------------------------------------------------- every TV, every phone (sidewalk outside the HARDWARE store)
const TVR: V3 = [-8, 0.125, -6.15];
const WATCH = [{who: FOLK[2], x: -8.8}, {who: FOLK[11], x: -7.9}, {who: FOLK[15], x: -7.0}];
const PHONES = [{who: FOLK[4], x: -5.6}, {who: FOLK[8], x: -4.75}, {who: FOLK[13], x: -3.9}, {who: FOLK[18], x: -3.05}];
export const ScreensP: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => <><StormWorld t={t} cam={cam} c={[-5, 0, 0]} rain={0.6} />
  {/* a sale rack of TVs under the awning, all showing Kaboom */}
  <group position={TVR}><Bx s={[2.7, 0.06, 0.5]} p={[0, 0.7, 0]} m={std('#3a3a40', 0.5, 0.4)} /><Bx s={[2.7, 0.06, 0.5]} p={[0, 1.45, 0]} m={std('#3a3a40', 0.5, 0.4)} />
    {[-1.3, 1.3].map((x) => <Bx key={x} s={[0.05, 2.2, 0.5]} p={[x, 1.1, 0]} m={std('#3a3a40', 0.5, 0.4)} />)}
    {[[-0.85, 1.05], [0, 1.05], [0.85, 1.05], [-0.85, 1.8], [0, 1.8], [0.85, 1.8]].map(([x, y], i) => <FlatTV key={i} p={[x, y, 0.05]} w={0.78} />)}
    <Board p={[0, 2.35, 0.1]} w={1.4} h={0.3} lines={['TV SALE']} bg="#f2c230" fg="#c8261e" /></group>
  {WATCH.map((w, i) => <Roblox key={i} c={{who: w.who, p: [w.x, 0.125, -4.95], ry: PI + (i - 1) * 0.15, t, blink: true, idle: 0.3, expr: 'wow', talk: 0.3, mouthShape: 'o', nod: -0.05}} />)}
  {PHONES.map((w, i) => { const c: RobloxP = {who: w.who, p: [w.x, 0.125, -5.35 + (i % 2) * 0.25], ry: (i % 2 ? 0.12 : -0.1), t, blink: true, idle: 0.3, expr: i % 2 ? 'wow' : 'scared', nod: 0.14,
    talk: 0.3, mouthShape: 'o', hands: {l: [0.07, 1.2, 0.34], r: [-0.07, 1.18, 0.34], k: 1}};
    const h = robloxPoint(c, 'handL'), hr = robloxPoint(c, 'handR'), ph: V3 = [(h[0] + hr[0]) / 2, (h[1] + hr[1]) / 2 + 0.07, (h[2] + hr[2]) / 2];
    // everyone staring down at the phone in their hands; the screen glow lights their faces
    return <React.Fragment key={i}><Roblox c={c} /><group position={ph} rotation={[0, c.ry + PI, 0]}><KPhone p={[0, 0, 0]} rot={[-0.75, 0, 0]} s={1.6} /></group>
      <pointLight position={[ph[0], ph[1] + 0.12, ph[2] - 0.05]} color="#b9a4ff" intensity={0.9} distance={0.9} decay={2} /></React.Fragment>; })}
</>;

// ---------------------------------------------------------------- bingo: Grandma drops her card
const GSEAT: V3 = at(BINGO, 3.55, 0, 1.35);
const DROP = wS('dropped') + 0.05;
const PLAYERS = [{who: FOLK[1], p: at(BINGO, 1.6, 0, 1.35), ry: PI / 2 - 0.3}, {who: FOLK[16], p: at(BINGO, 0.4, 0, 1.35), ry: PI / 2 - 0.2}, {who: FOLK[10], p: at(BINGO, 1.2, 0, -0.15), ry: PI / 2 + 0.4}, {who: FOLK[19], p: at(BINGO, -0.4, 0, -0.15), ry: PI / 2 + 0.3}];
export const BingoP: React.FC<{t: number}> = ({t}) => { const shock = sm((t - DROP + 0.25) / 0.2), fall = cl((t - DROP) / 0.7);
  const g: RobloxP = {who: GRANDMA, p: GSEAT, ry: PI / 2 - 0.15, t, blink: shock < 0.5, idle: 0.3, sit: 1, sitFix: true, expr: shock > 0.5 ? 'wow' : 'smile', talk: shock * 0.7, mouthShape: 'o', nod: -0.12,
    hands: {l: [0.14, lerp(0.92, 0.8, shock), lerp(0.42, 0.36, shock)], r: [-0.14, lerp(0.92, 0.8, shock), lerp(0.42, 0.36, shock)], k: 1}};
  const hl = robloxPoint(g, 'handL'), hr = robloxPoint(g, 'handR'), card0: V3 = [(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2 + 0.06, (hl[2] + hr[2]) / 2];
  const cardP: V3 = t < DROP ? card0 : [card0[0] + 0.25 * fall, Math.max(0.01, card0[1] - card0[1] * (fall * fall)) , card0[2] + 0.1 * Math.sin(fall * 5)];
  return <><BingoHall />
    {PLAYERS.map((q, i) => <React.Fragment key={i}><Chair p={q.p} ry={q.ry} col="#8a5a30" /><Roblox c={{who: q.who, p: q.p, ry: q.ry, t, blink: true, idle: 0.4, sit: 1, sitFix: true, expr: 'wow', nod: -0.05, talk: 0.25, mouthShape: 'o'}} /></React.Fragment>)}
    <Chair p={GSEAT} ry={g.ry} col="#8a5a30" /><Roblox c={g} />
    <BingoCard p={cardP} rot={t < DROP ? [-1.0, g.ry, 0] : [-1.0 - fall * 2.6, g.ry + fall * 1.5, fall * 0.8]} s={1} />
    {/* her dauber */}
    <group position={at(BINGO, 3.2, 0.82, 1.0)}><Cy r={0.025} h={0.12} p={[0, 0, 0]} m={std('#c8264a', 0.4)} /></group></>; };

// ---------------------------------------------------------------- the end of the world: prompter, shaking, reading
export const PromptQ: React.FC<{t: number}> = ({t}) => <><Studio screen="end" prompter="end" onAir /><Roblox c={garyCower(t, {expr: 'scared', ry: 0.05, look: 0, lean: 0})} />
  <KaboomDressed c={kaboomDesk(t, {expr: 'grin', hands: {l: [0.32, 1.1, 0.15], r: [-0.32, 1.1, 0.15], k: 1}})} t={t} wind={0.5} /><Crew t={t} /></>;
const tremble = (t: number, k: number) => k * (0.012 * Math.sin(t * 29) + 0.008 * Math.sin(t * 41 + 1));
export const ShakeR: React.FC<{t: number}> = ({t}) => { const k = sm((t - R.r_shake) / 0.25), j = tremble(t, k), rd = t > R.r_read, say = rd ? lipIn(t, wS('"Tonight...'), wE('of—"') + 0.15) : {};
  const g: RobloxP = {who: GARY, p: [GD[0] + j, GD[1], GD[2] + j * 0.5], ry: 0.05, t, blink: true, idle: 0.2, expr: 'scared', ...say, nod: 0.03 + j * 3, tilt: j * 4, body: {rz: j * 2},
    hands: {l: wD(-0.38 + j, DY + 0.03, DZ), r: wD(-0.86 + j, DY + 0.03, DZ), k: 1, space: 'world'}};
  const head = robloxPoint(g, 'head'), charge = sm((t - (R.s_boom - 0.9)) / 0.6);
  return <><Studio screen="end" prompter="end" onAir /><Roblox c={g} />
    <KaboomDressed c={kaboomDesk(t, {expr: 'grin', hands: charge > 0.02 ? {l: [0.4, 1.7, 0.25], r: [-0.4, 1.7, 0.25], k: charge} : {l: [0.32, 1.1, 0.15], r: [-0.32, 1.1, 0.15], k: 1}})} t={t} wind={0.5 + charge} />
    {/* sweat drops off his forehead */}
    {[0, 1, 2].map((i) => { const ph = (t * 1.1 + i * 0.33) % 1; return <mesh key={i} position={[head[0] + (i - 1) * 0.12, head[1] + 0.12 - ph * 0.5, head[2] + 0.2]} material={std('#bfe6ff', 0.05)} scale={[1, 1.5, 1]}><sphereGeometry args={[0.018, 8, 6]} /></mesh>; })}
    {/* papers rattling on the desk */}
    {[0, 1].map((i) => <Bx key={i} s={[0.21, 0.003, 0.29]} p={wD(-0.62 + (i - 0.5) * 0.24 + j * 1.5, DY + 0.035 + i * 0.002, DZ + 0.04)} ry={0.1 * i + j * 6} m={std('#f8f8f4', 0.8)} />)}
    <Crew t={t} /></>; };

// ---------------------------------------------------------------- lightning hits Kaboom; the mask flies off; it was Brittany
const HIT = wS('hit') - 0.03, FLEW = wS('flew') - 0.1;
const kaboomHit = (t: number): RobloxP => { const z = sm((t - HIT) / 0.08) * (1 - sm((t - HIT - 0.9) / 0.4)), j = z * 0.03 * Math.sin(t * 47), stun = sm((t - HIT - 0.6) / 0.4);
  return kaboomDesk(t, {expr: z > 0.3 ? 'wow' : stun > 0.5 ? 'sad' : 'grin', talk: z * 0.9, mouthShape: 'o', body: {rz: j * 3, x: j}, nod: -0.1 * z + 0.08 * stun,
    hands: {l: [0.5 + j, 1.45 + 0.2 * z, 0.1], r: [-0.5 - j, 1.45 + 0.2 * z, 0.1], k: Math.max(z, 1 - stun)}}); };
export const BoomS: React.FC<{t: number}> = ({t}) => { const k = kaboomHit(t), h = robloxPoint(k, 'head'), smoke = cl((t - HIT - 0.2) / 2.2);
  return <><Studio screen="end" prompter="end" onAir /><Roblox c={garyCower(t, {expr: t > HIT ? 'wow' : 'scared', look: 0.7, lean: -0.15})} /><KaboomDressed c={k} t={t} wind={0.8} />
    <Strike t={t} t0={HIT} a={sAt(BD[0] - 6000 + 0.3, 5.6, BD[2] - 0.4)} b={[h[0], h[1] + 0.25, h[2]]} seed={31} light={0.25} w={0.12} />
    {/* sparks crawling over her for a moment, then smoke from her hair */}
    {t > HIT && t < HIT + 0.9 && Array.from({length: 14}, (_, i) => <mesh key={i} position={[h[0] + (hash(i + Math.floor(t * 30)) - 0.5) * 0.7, h[1] - 0.9 + hash(i * 3 + Math.floor(t * 30)) * 1.3, h[2] + (hash(i * 7) - 0.5) * 0.4]}
      material={glowM('#cfe4ff', 2)}><sphereGeometry args={[0.012, 6, 4]} /></mesh>)}
    {smoke > 0 && smoke < 1 && Array.from({length: 6}, (_, i) => <sprite key={i} position={[h[0] + (hash(i) - 0.5) * 0.3, h[1] + 0.3 + smoke * (0.6 + i * 0.12), h[2]]} scale={[0.3 + smoke * 0.5, 0.3 + smoke * 0.5, 1]}>
      <spriteMaterial map={softTex()} color="#6a6a70" transparent opacity={0.45 * (1 - smoke)} depthWrite={false} /></sprite>)}
    <Crew t={t} wow={t > HIT} /></>; };
export const MaskS: React.FC<{t: number}> = ({t}) => { const k = kaboomHit(t), on = t < FLEW, u = Math.max(0, t - FLEW), h = robloxPoint(k, 'head'), [fx, fz] = fwd(k.ry, 0.3);
  const reveal = sm((t - R.t_brit + 0.1) / 0.3);
  const kk: RobloxP = {...k, expr: t > R.t_brit + 0.25 ? 'grin' : t > FLEW ? 'wow' : k.expr, nod: t > R.t_brit ? -0.06 * reveal : k.nod};
  return <><Studio screen="end" prompter="end" onAir /><Roblox c={garyCower(t, {expr: t > R.t_brit ? 'wow' : 'scared', look: 0.7, lean: -0.1, talk: t > R.t_brit ? 0.6 : 0, mouthShape: 'o'})} />
    <KaboomDressed c={kk} t={t} wind={0.6} mask={on} />
    {!on && u < 2.5 && <KaboomMask at={[h[0] + fx + 0.4 * u, h[1] + 0.08 + 1.6 * u - 0.9 * u * u, h[2] + fz + 0.9 * u]} ry={k.ry + u * 7} nod={u * 4} s={1} />}
    {/* smoke still curling off her hair */}
    {Array.from({length: 5}, (_, i) => { const ph = (t * 0.5 + i * 0.2) % 1; return <sprite key={i} position={[h[0] + (hash(i) - 0.5) * 0.3, h[1] + 0.35 + ph * 0.9, h[2]]} scale={[0.25 + ph * 0.5, 0.25 + ph * 0.5, 1]}>
      <spriteMaterial map={softTex()} color="#7a7a80" transparent opacity={0.32 * (1 - ph)} depthWrite={false} /></sprite>; })}
    <Crew t={t} wow /></>; };
/** u_test: her clipboard of tests; Gary heartbroken (a tear) */
export const TestU: React.FC<{t: number}> = ({t}) => { const show = sm((t - R.u_test - 0.2) / 0.5), point = bell(t, wS('test.') - 0.3, 0.2, 0.4, 0.6);
  const b = kaboomDesk(t, {ry: -0.45, expr: 'grin', blink: true, nod: -0.04, hands: {l: [0.18, 1.2 + 0.06 * point, 0.42], r: [-0.18, 1.18, 0.42], k: show}, talk: 0});
  const g = garyCower(t, {expr: 'sad', look: 0.6, lean: 0, ry: 0.45});
  const hl = robloxPoint(b, 'handL'), hr = robloxPoint(b, 'handR'), mid: V3 = [(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2 + 0.22, (hl[2] + hr[2]) / 2], gh = robloxPoint(g, 'head'), tear = (t * 0.6) % 1;
  return <><Studio screen="end" prompter="end" onAir /><Roblox c={g} /><KaboomDressed c={b} t={t} wind={0.4} mask={false} />
    {show > 0.05 && <group position={mid} rotation-y={b.ry}><Bx s={[0.34, 0.46, 0.015]} p={[0, 0, -0.012]} m={std('#8a5a30', 0.6)} /><Bx s={[0.12, 0.04, 0.03]} p={[0, 0.22, 0.0]} m={std('#c8c8cc', 0.3, 0.8)} />
      <Board p={[0, -0.01, 0.002]} w={0.3} h={0.4} lines={['GARY TESTS', 'FLOOD - PASS', 'VOLCANO - PASS', 'IGUANA - PASS', 'POWER: 100%']} bg="#fbfaf4" fg="#2a2a2a" /></group>}
    <mesh position={[gh[0] + 0.14 + Math.sin(g.ry) * 0.2, gh[1] - 0.02 - tear * 0.22, gh[2] + Math.cos(g.ry) * 0.2]} material={std('#bfe6ff', 0.05)} scale={[1, 1.4, 1]}><sphereGeometry args={[0.016, 8, 6]} /></mesh>
    <Crew t={t} wow /></>; };

// ---------------------------------------------------------------- Wendy: the storm has a face
const WEND: V3 = [250, 44, 6], WS = 72, WRY = -PI / 2;   // over the lake, east of the station (looking north the station hid her)
const GW: V3 = [ST.x - 0.6, 0.045, 1.2];
const BW: V3 = [ST.x + 1.4, 0.045, 1.6];
export const WendyV: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const form = sm((t - R.v_wendy - 0.2) / 1.2), crush = sm((t - wS('crush') + 0.1) / 0.5);
  const scream = t > R.v_scream, ang = sm((t - R.v_scream - 0.3) / 0.6), yell = scream ? lipIn(t, wS('"GET'), wE('HER!"')) : {talk: 0};
  const g: RobloxP = {who: GARY, p: GW, ry: PI / 2 + 0.05, t, blink: true, idle: 0.3, expr: scream ? 'scared' : crush > 0.5 ? 'wow' : 'worried', nod: -0.5, talk: scream ? 0 : 0.3 * crush, mouthShape: 'o'};
  const b: RobloxP = {...kaboomDesk(t, {}), p: BW, ry: PI / 2 - 0.15, walk: undefined, stride: undefined, expr: scream ? 'scared' : 'grin', nod: -0.4, hands: undefined, talk: 0};
  const bolts = scream ? [wS('"GET'), wS('AWAY'), wS('FROM'), wS('HER!"')] : [];
  return <><World cam={cam} t={t} sky="storm" /><StormDeck t={t} c={[160, 0, 0]} y={94} col={scream ? '#4e5462' : '#646c7a'} />
    <Rain t={t} cam={cam} n={scream ? 2200 : 1200} box={24} fall={16} op={scream ? 0.36 : 0.22} wind={scream ? 3 : 1} />
    <WendyFace p={WEND} ry={WRY} s={WS * (0.85 + 0.15 * form)} t={t} mood={scream ? 'angry' : crush > 0.3 ? 'love' : 'happy'} dark={scream ? 0.75 * ang + 0.1 : lerp(0.55, 0.12, form)} talk={scream ? (t > wS('"GET') - 0.08 && t < wE('HER!"') + 0.3 ? Math.max(0.8, yell.talk ?? 0) : 0.12) : 0} look={[0, -0.5]} />
    <Roblox c={g} /><KaboomDressed c={b} t={t} wind={scream ? 1.6 : 0.8} mask={false} />
    {bolts.map((w, i) => <Strike key={i} t={t} t0={w} a={[WEND[0] - 25, 40 + 6 * i, WEND[2] + (i - 1.5) * 26]} b={[165 + i * 14, 0, (i - 1.5) * 18]} seed={41 + i} light={0.6} />)}</>; };

// ---------------------------------------------------------------- the tornado takes her; Canada; the fanny pack stays
const TOR: V3 = [ST.x + 10, 0, 1.5];   // east of them, against the lighter sky over the lake
const PICK = wS('picked') - 0.15;
const britUp = (t: number): {p: V3; rot: [number, number, number]} => { const u = Math.max(0, t - PICK), a = 7.5 * u + 1.2, r = 1.4 + 2.2 * cl(u);
  const p: V3 = u <= 0 ? BW : [lerp(BW[0], TOR[0] + Math.cos(a) * r, sm(u / 0.3)), 0.045 + 9 * u * u + 2 * u, lerp(BW[2], TOR[2] + Math.sin(a) * r, sm(u / 0.3))];
  return {p, rot: [u * 5, u * 7, u * 3]}; };
export const TornadoW: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const k = sm((t - R.w_tornado + 0.1) / 0.5), up = britUp(t);
  const b: RobloxP = {...kaboomDesk(t, {}), p: up.p, ry: up.rot[1], walk: undefined, stride: undefined, expr: 'scared', talk: t > PICK ? 0.9 : 0, mouthShape: 'o', body: t > PICK ? {rx: up.rot[0], rz: up.rot[2], py: 0.9} : undefined,
    hands: t > PICK ? {l: [0.5, 1.9, 0.1], r: [-0.5, 1.9, 0.1], k: 1} : undefined};
  const g: RobloxP = {who: GARY, p: GW, ry: PI / 2 - 0.1, t, blink: true, idle: 0.3, expr: 'wow', nod: -0.35, lean: -0.15, hands: {l: [0.3, 1.2, 0.35], r: [-0.3, 1.2, 0.35], k: 1}};
  return <><World cam={cam} t={t} sky="storm" /><StormDeck t={t} c={[140, 0, 0]} y={94} /><Rain t={t} cam={cam} n={1400} box={24} fall={16} op={0.26} wind={4} /><WendyFace p={WEND} ry={WRY} s={WS} t={t} mood="angry" dark={0.5} talk={0} look={[0, -0.5]} />
    <Tornado p={TOR} h={66} t={t} k={k} lean={0.12} /><Roblox c={g} /><KaboomDressed c={b} t={t} wind={2} mask={false} />
    {/* debris circling the funnel */}
    {Array.from({length: 26}, (_, i) => { const a = t * (3 + hash(i) * 2) + i, r = 3 + hash(i + 1) * 5, y = (t * 4 + hash(i + 2) * 30) % 30;
      return <mesh key={i} position={[TOR[0] + Math.cos(a) * r * (1 + y * 0.05), y, TOR[2] + Math.sin(a) * r * (1 + y * 0.05)]} rotation={[a, a * 1.3, 0]} material={std(['#6a5a4a', '#8a7a5a', '#4a6a3a'][i % 3], 0.8)}><boxGeometry args={[0.3, 0.05, 0.22]} /></mesh>; })}</>; };
const LAND = wS('Canada.') + 0.06;
export const CanadaW: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const u = cl((t - R.w_canada) / (LAND - R.w_canada)), landed = t >= LAND, after = Math.max(0, t - LAND);
  const kick = landed ? Math.sin(after * 11) : 0;
  const b: RobloxP = landed ? {...kaboomDesk(t, {}), who: KABOOM, p: at(CAN, 0, 0.15, 0), ry: 0.4, walk: undefined, stride: undefined, expr: 'scared', blink: true, body: {rx: PI, py: 0.9}, hands: undefined,
    legs: {l: [0.4 + 0.35 * kick, 0.25, 0.5 + 0.4 * kick], r: [0.4 - 0.35 * kick, 0.25, 0.5 - 0.4 * kick], k: 1}}
    : {...kaboomDesk(t, {}), p: at(CAN, 0.4 * (1 - u), 0.15 + 34 * (1 - u * u), 1.2 * (1 - u)), ry: 0.4 + u * 3, walk: undefined, stride: undefined, expr: 'scared', talk: 0.9, mouthShape: 'o', body: {rx: PI * sm(u * 1.3), py: 0.9},
      hands: {l: [0.5, 1.95, 0.1], r: [-0.5, 1.95, 0.1], k: 1}};
  return <><CanadaField t={t} /><Snow t={t} cam={cam} n={900} op={0.6} />
    <Roblox c={b} />
    {/* the snow burst on impact */}
    {landed && after < 1.4 && Array.from({length: 22}, (_, i) => { const a = hash(i) * 2 * PI, v = 2 + hash(i + 1) * 3, y = 1.1 + (3 + hash(i + 2) * 3) * after - 4.9 * after * after;
      return y < 0 ? null : <sprite key={i} position={[CAN[0] + Math.cos(a) * v * after, y, CAN[2] + Math.sin(a) * v * after]} scale={[0.5, 0.5, 1]}><spriteMaterial map={softTex()} color="#ffffff" transparent opacity={0.8 * (1 - after / 1.4)} depthWrite={false} /></sprite>; })}</>; };
const STAY = wS('stayed.') - 0.35;
export const PackW: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const u = cl((t - (STAY - 0.75)) / 0.75), y = t < STAY ? 0.08 + 9 * (1 - u * u) : 0.08 + Math.max(0, Math.sin((t - STAY) * 9) * 0.12 * Math.exp(-(t - STAY) * 4));
  const look = sm((t - STAY - 0.1) / 0.35);
  const g: RobloxP = {who: GARY, p: [GW[0], GW[1], GW[2] + 0.6], ry: PI, t, blink: true, idle: 0.3, expr: look > 0.5 ? 'wow' : 'worried', nod: lerp(-0.3, 0.55, look), lean: 0.08 * look};
  const pp: V3 = [GW[0] + 0.05, y, GW[2] - 0.15];
  return <><World cam={cam} t={t} sky="day" /><Roblox c={g} /><group position={pp} rotation={[0, 0.6 + (t < STAY ? t * 5 : 0), t < STAY ? t * 3 : 0]}><FannyPack at={[0, 0.06, 0]} ry={0} s={1.25} /></group>
    {/* puddles left by the storm */}
    {[[-1.2, -1.4, 1.2], [2.2, 0.9, 0.9], [0.8, -2.6, 1.5]].map(([x, z, r], i) => <mesh key={i} position={[GW[0] + x, 0.052, GW[2] + z]} rotation-x={-PI / 2} material={std('#8aa0b8', 0.05, 0.2)}><circleGeometry args={[r, 28]} /></mesh>)}</>; };
