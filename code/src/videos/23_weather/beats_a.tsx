// 23 THE WEATHER MAN block A-C (0 - 10.4 s): the hook + the rule + Gary + Grandma's nose.
// a_sneeze (HOOK, frame 0): Gary at the weather wall, live: "Ah..." - head back - "TSUNAMI!" - the sneeze; the wall flips to TSUNAMI WARNING.
// a_wave: a 16 m wave rises out of the lake behind the pier and rolls down Main Street at the drone; people run, a car tumbles in the face.
// a_pays: street level - the jogger, the hot-dog guy, the kid with the ice cream run past; the man in the lawn chair keeps reading; the lip arches over us.
// b_gary: back in the studio - Gary turns to camera, the TV grin, finger guns, a little rainbow over his head.
// c_nippy: "a little nippy" - he waves at the wall (A LITTLE NIPPY 31). c_nose: Grandma on her porch - frost sweeps over a summer morning,
// her nose is frozen to her coffee cup; she tugs, the cup comes with her face; frosty breath.
import React from 'react';
import * as THREE from 'three';
import {Studio, sAt, SP, type Screen} from '../../engine/kits/weather/studio';
import {Wave, Spray, Snow, Rainbow, softTex} from '../../engine/kits/weather/fx';
import {granLot, lotW, CarProp} from '../../engine/kits/weather/town';
import {std, Cy, Bx} from '../../engine/kits/searchhistory/rooms';
import {GARY, GRANDMA, FOLK, CREW} from './cast';
import {SHOT_REAL as R, WORDS} from './timeline';
/** start / end time of the n-th spoken word w (exact token as in WORDS) - every beat follows the real voice */
const wI = (w: string, n = 1) => { let c = 0; for (const x of WORDS) if (x[0] === w && ++c === n) return x; throw new Error('word ' + w); };
const wS = (w: string, n = 1) => wI(w, n)[1], wE = (w: string, n = 1) => wI(w, n)[2];
import {Roblox, World, lipIn, robloxPoint, type RobloxP} from './common';
import {PI, cl, sm, bell, lerp, hash, type V3} from './util';

// ---------------------------------------------------------------- Gary in the studio
export const GARY_AT: V3 = sAt(SP.garyWall[0], 0, SP.garyWall[2]);
const GARY_RY = 0.42;
const SNEEZE = wS('TSUNAMI!"') + 0.1;
/** Gary over block A-C (studio shots) */
export const garyA = (t: number): RobloxP => {
  const base: RobloxP = {who: GARY, p: GARY_AT, ry: GARY_RY, t, blink: true, expr: 'smile', idle: 0.7, sitFix: true};
  if (t < R.a_wave) { const ah = sm((t - 0.02) / 0.26) * (1 - sm((t - SNEEZE) / 0.06)), hit = bell(t, SNEEZE, 0.06, 0.35), after = sm((t - 0.5) / 0.15);
    return {...base, expr: hit > 0.3 ? 'sleep' : after > 0.5 ? 'scared' : 'wow', talk: Math.max(0.55 * ah, 0.95 * hit), mouthShape: hit > 0.3 ? 'e' : 'o', nod: -0.3 * ah + 0.12 * hit, lean: -0.1 * ah + 0.16 * hit, tilt: 0.08 * ah,
      look: -0.5 * after, arms: {flex: 0.35 * ah + 0.9 * hit, abd: 0.2 + 0.15 * hit, elbow: 1.2 + 0.6 * hit, k: 1}, blink: false}; }
  if (t < R.c_nippy) { const turn = sm((t - R.b_gary - 0.05) / 0.35), guns = bell(t, R.b_gary + 0.6, 0.18, 0.4, 0.6);
    return {...base, expr: 'grin', look: lerp(-0.5, 0, turn), arms: {flex: 0.2 + 1.2 * guns, abd: 0.18 + 0.1 * guns, elbow: 0.4 + 0.3 * guns, k: 1}, nod: -0.06 * guns, tilt: 0.1 * Math.sin(t * 3) * turn}; }
  const g = bell(t, R.c_nippy + 0.25, 0.25, 0.4, 0.5), say = lipIn(t, wS('"a'), wE('nippy,"'));
  return {...base, expr: 'smile', ...say, look: -0.55 * g, hands: {l: [0.55 + 0.3 * g, 1.35 + 0.35 * g, 0.25 + 0.2 * g], k: 0.95 * g, kl: 1, kr: 0}, arms: {flex: 0.35, abd: 0.15, elbow: 1.2, k: 1 - g * 0.5}};
};
const screenOf = (t: number): Screen => (t < SNEEZE + 0.04 ? 'sunny' : t < R.a_wave ? 'tsunami' : t < R.c_nippy ? 'sunny' : 'nippy');
/** the sneeze: a burst of droplets from his face */
const Sneeze: React.FC<{t: number}> = ({t}) => { const u = t - SNEEZE; if (u < 0 || u > 0.5) return null;
  const m = React.useMemo(() => new THREE.MeshStandardMaterial({color: '#eef8ff', roughness: 0.05, transparent: true, opacity: 0.6}), []), cs = Math.cos(GARY_RY), sn = Math.sin(GARY_RY), hp = robloxPoint(garyA(SNEEZE + 0.05), 'head');
  const o: V3 = [hp[0] + sn * 0.2, hp[1] - 0.12, hp[2] + cs * 0.2];
  return <group position={o}>{Array.from({length: 40}, (_, i) => { const sp = 2.0 + hash(i) * 3, a = (hash(i + 5) - 0.5) * 0.9, e = (hash(i + 9) - 0.4) * 0.5, d = sp * u;
    const fx = Math.sin(a) * d, fz = Math.cos(a) * d; return <mesh key={i} material={m} position={[fx * cs + fz * sn, e * d - 4.9 * u * u, -fx * sn + fz * cs]}><sphereGeometry args={[0.004 + hash(i + 3) * 0.006, 6, 4]} /></mesh>; })}</group>; };
export const StudioA: React.FC<{t: number}> = ({t}) => <>
  <Studio screen={screenOf(t)} prompter="news" />
  <Roblox c={garyA(t)} />
  <Sneeze t={t} />
  {/* the crew behind cameras 1 and 3 */}
  <Roblox c={{who: CREW, p: sAt(SP.cams[0][0] + 0.15, 0, SP.cams[0][2] + 0.75), ry: PI - 0.35, t, idle: 0.6, expr: t > SNEEZE && t < R.a_wave ? 'wow' : 'neutral', hands: {l: [0.25, 1.5, 0.45], r: [-0.2, 1.42, 0.5], k: 1}}} />
  <Roblox c={{who: CREW, p: sAt(SP.cams[2][0] - 0.1, 0, SP.cams[2][2] + 0.75), ry: PI + 0.35, t, idle: 0.6, expr: 'neutral', hands: {l: [0.22, 1.5, 0.45], r: [-0.22, 1.42, 0.5], k: 1}}} />
  {t > R.b_gary + 0.4 && t < R.c_nippy && <Rainbow p={[GARY_AT[0], 2.35, GARY_AT[2] - 0.2]} r={0.7} w={0.16} ry={GARY_RY} op={0.85 * bell(t, R.b_gary + 0.45, 0.25, 0.3, 0.6)} />}
</>;

// ---------------------------------------------------------------- the wave on Main Street
/** where the wave's foot is (world x) and how tall it is */
export const waveA = (t: number) => { const u = t - R.a_wave; return {xf: 112 - (142 / (R.b_gary - R.a_wave)) * Math.max(0, u), h: lerp(9, 22, sm(u / 0.8)), hb: lerp(1.0, 4.0, sm(u / 1.2))}; };
type Runner = {who: string; x0: number; z: number; v: number; seed: number; kind?: 'chair' | 'dog'};
const RUN: Runner[] = [
  {who: FOLK[0], x0: 34, z: -2.0, v: 5.6, seed: 1}, {who: FOLK[1], x0: 38, z: 1.6, v: 5.0, seed: 2}, {who: FOLK[4], x0: 44, z: -5.4, v: 4.6, seed: 3}, {who: FOLK[3], x0: 30, z: 5.2, v: 4.2, seed: 4},
  {who: FOLK[8], x0: 52, z: 0.4, v: 5.2, seed: 5}, {who: FOLK[5], x0: 26, z: -5.6, v: 3.8, seed: 6}, {who: FOLK[9], x0: 58, z: 2.6, v: 5.8, seed: 7}, {who: FOLK[2], x0: 64, z: -1.2, v: 6.0, seed: 8},
  {who: FOLK[11], x0: 20, z: 5.6, v: 3.6, seed: 9}, {who: FOLK[12], x0: 16, z: -3.0, v: 4.4, seed: 10}, {who: FOLK[13], x0: 72, z: 4.0, v: 6.2, seed: 11}, {who: FOLK[14], x0: 46, z: 3.4, v: 5.4, seed: 12},
  // close to the a_pays camera (they reach it as the wave does)
  {who: FOLK[15], x0: -2, z: -1.8, v: 5.4, seed: 13}, {who: FOLK[16], x0: 4, z: 1.2, v: 5.8, seed: 14}, {who: FOLK[17], x0: -8, z: 0.2, v: 4.6, seed: 15}, {who: FOLK[18], x0: 8, z: -0.6, v: 6.2, seed: 16},
  {who: FOLK[19], x0: -12, z: 2.2, v: 4.0, seed: 17}, {who: FOLK[10], x0: 0, z: 3.0, v: 5.0, seed: 18},
];
const runnerAt = (r: Runner, t: number, xf: number, hb: number): RobloxP => {
  const u = Math.max(0, t - R.a_wave), xRun = r.x0 - r.v * u, caught = xf < xRun + 2.5;
  if (!caught) return {who: r.who, p: [xRun, 0, r.z], ry: -PI / 2 + 0.15 * Math.sin(r.seed), t, walk: (r.v * u) / 0.62, stride: 1.6, run: 1, expr: 'scared', look: 0.9 * Math.sin(t * 2 + r.seed) > 0.5 ? 1.1 : 0.2, idle: 0};
  // caught: carried along just behind the foot, bobbing on the face, arms up (a surfer or two)
  const bob = Math.sin(t * 5 + r.seed) * 0.3, surf = r.seed % 3 === 0;
  return {who: r.who, p: [xf + 1.6 + hash(r.seed) * 3, hb * 0.3 + 2.5 + 3 * hash(r.seed + 3) + bob, r.z], ry: -PI / 2, t, expr: surf ? 'laugh' : 'scared', idle: 0, arms: {flex: surf ? 0.2 : 2.6, abd: surf ? 1.4 : 0.4, elbow: surf ? 0.1 : 0.4, k: 1}, body: {rz: surf ? 0 : 0.3 * Math.sin(t * 4 + r.seed)}};
};
export const TownA: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => { const W = waveA(t);
  return <>
    <World cam={cam} t={t} />
    <Wave t={t} xf={W.xf} h={W.h} hb={W.hb} />
    <Spray t={t} xf={W.xf} h={W.h} n={600} />
    {RUN.map((r, i) => <Roblox key={i} c={runnerAt(r, t, W.xf, W.hb)} />)}
    {/* a car tumbling in the face + a beach umbrella + a lifeguard chair */}
    <CarProp x={W.xf + 2.5} y={W.h * 0.45} z={-2.5} ry={0.6 + t * 1.1} col="#e8c040" seed={11} tip={t * 2.2} />
    <CarProp x={W.xf + 4} y={W.h * 0.3} z={9} ry={-0.4 - t * 0.7} col="#2a6ab8" seed={12} tip={-t * 1.6} roll={0.4} />
    {t > R.a_pays - 0.2 && <LawnChairMan t={t} xf={W.xf} hb={W.hb} />}
    {t > R.a_pays - 0.2 && <Roblox c={{who: FOLK[6], p: [-27 - 4.2 * (t - R.a_pays), 0, -4.4], ry: -PI / 2 + 0.2, t, walk: 4.2 * (t - R.a_pays) / 0.6, stride: 1.6, run: 1, expr: 'scared', look: 1.0, hands: {r: [-0.18, 1.2, 0.35], k: 1, kr: 1, kl: 0}}} />}
  </>; };
/** the man in the lawn chair reading the paper on the sidewalk: never looks up (until he floats away) */
const LawnChairMan: React.FC<{t: number; xf: number; hb: number}> = ({t, xf, hb}) => { const x = -31, z = -5.4, lift = sm((x + 3 - xf) / 4), y = lift * (hb * 0.5 + 1.2 + Math.sin(t * 4) * 0.2);
  const ch = std('#2ab8c8', 0.6), fr = std('#d8d8dc', 0.3, 0.7), paper = std('#f2efe4', 0.9);
  return <group position={[x + lift * 2, y, z]} rotation-z={0.1 * lift * Math.sin(t * 3)}>
    {[-0.28, 0.28].map((s) => <Cy key={s} r={0.02} h={0.6} p={[s, 0.3, 0]} m={fr} />)}<Bx s={[0.6, 0.04, 0.5]} p={[0, 0.42, 0]} m={ch} /><Bx s={[0.6, 0.6, 0.04]} p={[0, 0.75, 0.28]} rx={-0.25} m={ch} />
    <Roblox c={{who: FOLK[7], p: [0, 0.12, 0], ry: 0, t, sit: 1, sitFix: true, expr: lift > 0.4 ? 'wow' : 'neutral', nod: 0.25, hands: {l: [0.25, 0.95, 0.38], r: [-0.25, 0.95, 0.38], k: 1}}} />
    <Bx s={[0.62, 0.42, 0.01]} p={[0, 1.02, -0.42]} rx={-0.25} m={paper} />
  </group>; };

// ---------------------------------------------------------------- Grandma's porch
export const GRAN_SIT = (): V3 => { const L = granLot(); return lotW(L, -L.w / 2 + 3.6, 0.6, -L.d / 2 - 1.25); };
const FROST = wS("Grandma's") - 0.15;   // "and" - the frost sweeps in
/** frost: icicles on the cup + her nose, a white rime, breath puffs */
const Frost: React.FC<{t: number; cup: V3; k: number}> = ({t, cup, k}) => { const ice = React.useMemo(() => new THREE.MeshPhysicalMaterial({color: '#dff4ff', roughness: 0.08, transmission: 0.4, thickness: 0.1, clearcoat: 1}), []);
  const rime = React.useMemo(() => new THREE.MeshStandardMaterial({color: '#f4fbff', roughness: 0.9, transparent: true, opacity: 0.85}), []), puff = React.useMemo(() => new THREE.SpriteMaterial({map: softTex(), color: '#ffffff', transparent: true, depthWrite: false}), []);
  if (k <= 0) return null; const br = (Math.sin(t * 4) * 0.5 + 0.5) * k; puff.opacity = 0.35 * br;
  return <group position={cup}>{Array.from({length: 7}, (_, i) => <mesh key={i} material={ice} position={[(i - 3) * 0.016, -0.06 - 0.03 * k, 0.02 + (i % 2) * 0.01]} rotation-x={PI}><coneGeometry args={[0.008, 0.05 + 0.06 * k * (0.5 + hash(i)), 5]} /></mesh>)}
    <mesh material={rime} position={[0, 0.01, 0]}><cylinderGeometry args={[0.052, 0.046, 0.11, 14]} /></mesh>
    <sprite material={puff} position={[0.04 + 0.08 * br, 0.03 + 0.06 * br, 0.06]} scale={[0.08 + 0.12 * br, 0.08 + 0.12 * br, 1]} /></group>; };
export const PorchC: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const L = granLot(), p = GRAN_SIT(), ry = L.ry + PI, k = sm((t - FROST) / 0.5), TUG = wS('froze'), tug = Math.max(0, Math.sin((t - TUG) * 7)) * sm((t - TUG) / 0.2), cs = Math.cos(ry), sn = Math.sin(ry);
  // the cup stuck to her nose (in front of the face, a little under the eyes), held by both hands; each tug she leans back and her head follows the cup
  const g0: RobloxP = {who: GRANDMA, p, ry, t, sit: 1, sitFix: true, expr: k > 0.5 ? (tug > 0.3 ? 'angry' : 'scared') : 'smile', blink: true, idle: 0.6, lean: 0.14 * tug, nod: 0.1 + 0.1 * tug};
  const hp = robloxPoint(g0, 'head'), head: V3 = [hp[0] + sn * (0.2 + 0.04 * tug), hp[1] - 0.07, hp[2] + cs * (0.2 + 0.04 * tug)];
  // one hand on the cup's handle (her right = -x local), the other flaps at her side in alarm
  const gran: RobloxP = {...g0, hands: {r: [head[0] - cs * 0.095, head[1] - 0.02, head[2] + sn * 0.095], k: 1, kr: 1, kl: 0, space: 'world'}, arms: {flex: 0.4 + 0.5 * k * Math.max(0, Math.sin(t * 9)), abd: 0.35 + 0.3 * k, elbow: 1.0, k: 1}};
  const chair = std('#f4f0e8', 0.6);
  return <>
    <World cam={cam} t={t} />
    <group position={[p[0], p[1], p[2]]} rotation-y={ry}>{[-0.3, 0.3].map((x) => <Bx key={x} s={[0.05, 0.05, 0.8]} p={[x, 0.02, -0.05]} m={chair} />)}<Bx s={[0.62, 0.05, 0.55]} p={[0, 0.45, 0]} m={chair} />
      <Bx s={[0.62, 0.8, 0.05]} p={[0, 0.9, -0.28]} rx={0.12} m={chair} />{[-0.3, 0.3].map((x) => <Bx key={'a' + x} s={[0.05, 0.4, 0.05]} p={[x, 0.65, 0.2]} m={chair} />)}</group>
    <Roblox c={gran} />
    <group position={head} rotation-y={ry}><Cy r={0.048} r2={0.052} h={0.1} p={[0, 0, 0]} m={std('#e83a4a', 0.4)} seg={18} /><mesh position={[0, 0.045, 0]} rotation-x={-PI / 2}><circleGeometry args={[0.044, 18]} /><meshStandardMaterial color={k > 0.6 ? '#c8a888' : '#5a3418'} roughness={0.2} /></mesh>
      <mesh position={[-0.06, 0, 0]} rotation-z={-PI / 2}><torusGeometry args={[0.025, 0.008, 6, 12, PI]} /><meshStandardMaterial color="#e83a4a" roughness={0.4} /></mesh></group>
    <Frost t={t} cup={head} k={k} />
    {/* bounce off the sunny lawn into the shaded porch: low and in front, so it lights her face more than the top of her hair */}
    <pointLight position={[p[0] + sn * 1.3, p[1] + 1.25, p[2] + cs * 1.3]} intensity={7} distance={4} decay={1.6} color="#fff0dc" />
    {/* the frost sweep: snowflakes swirling round the porch + rime on the rail */}
    {k > 0 && <Snow t={t} cam={new THREE.Vector3(p[0], p[1] + 1.4, p[2] + 0.5)} n={260} box={5} size={0.035} fall={0.5} wind={0.8} minD={0.3} op={0.9 * k} />}
    <Porch t={t} k={k} />
  </>; };
/** the porch thermometer (90 -> 31) + frosted flower baskets */
const Porch: React.FC<{t: number; k: number}> = ({k}) => { const L = granLot(), p = lotW(L, -L.w / 2 + 1.1, 1.9, -L.d / 2 - 0.06), ry = L.ry + PI;
  const temp = lerp(90, 31, k), tex = React.useMemo(() => { const c = document.createElement('canvas'); c.width = 128; c.height = 384; return {c, t: new THREE.CanvasTexture(c)}; }, []);
  const g = tex.c.getContext('2d')!; g.fillStyle = '#f4f0e4'; g.fillRect(0, 0, 128, 384); g.strokeStyle = '#2a2a2a'; g.lineWidth = 4; g.strokeRect(4, 4, 120, 376); g.fillStyle = '#ffffff'; g.fillRect(52, 40, 24, 290);
  const yy = 330 - (temp - 0) / 110 * 290; g.fillStyle = '#d8261e'; g.fillRect(56, yy, 16, 330 - yy); g.beginPath(); g.arc(64, 340, 22, 0, 7); g.fill();
  g.fillStyle = '#2a2a2a'; g.font = 'bold 22px Arial'; for (let v = 0; v <= 100; v += 20) g.fillText(String(v), 82, 330 - v / 110 * 290 + 8); tex.t.colorSpace = THREE.SRGBColorSpace; tex.t.needsUpdate = true;
  return <group position={p} rotation-y={ry}><mesh position={[0, 0, 0.012]}><planeGeometry args={[0.16, 0.48]} /><meshStandardMaterial map={tex.t} roughness={0.6} /></mesh></group>; };
export {cl};
