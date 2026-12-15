// 18 THE RECTANGLE: staging for b_ready .. h_gone (the town beats, the family, the basement, the twist). One case per shot.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {CarProp, MapleSky, type V3} from '../../engine/kits/rectangle/town';
import {Vanish, RECT} from '../../engine/kits/rectangle/rect';
import {Studio, Classroom, Diner, HallRoom, Home, HOME, Retro, Bedroom, Basement, BASE, rAt, Umbrella, Bat, Spaghetti, Fork, Notebook, Clipboard, Teddy, Podium, Cat, Rocker, Mug} from '../../engine/kits/rectangle/rooms';
import {GLOW} from '../../engine/kits/hollow/town';
import {Roblox, robloxPoint, sitHeight, type RobloxP} from '../../engine/chars/roblox';
import {FOLK, LEO, MIA, DAD, MOM, GRANDMA, GRANDPA, MAYOR, HENDERSON, KEVIN, WEATHERMAN, MRSHALL, TEACHER, KIDS, CARPETKID} from './cast';
import {SHOT_REAL as R} from './timeline';
import {World, Folk, Crowd, Walkers, nearWalkers, lipIn, type Stand} from './common';
import * as Q from './places';

const PI = Math.PI, sm = Q.sm, W = Q.W;
type SP = {n: string; t: number; f: number; cam: THREE.Vector3; tod: Tod};
/** a person lying face-down (drill): feet at p, head toward ry */
const Lie: React.FC<{who: string; p: V3; ry: number; t: number; peek?: number}> = ({who, p, ry, t, peek = 0}) => <group position={[p[0], 0.17, p[2]]} rotation-y={ry}>
  <group rotation-x={PI / 2}><Roblox c={{who, p: [0, 0, 0], ry: 0, t, idle: 0.25, blink: true, expr: peek > 0 ? 'wow' : 'sleep', nod: -0.9 * peek, hands: {l: [0.32, 1.0, 0.05], r: [-0.32, 1.0, 0.05], k: 1, space: 'local'}}} /></group></group>;
/** y to stand a sitter so the hip lands on a seat of height h */
const seat = (who: string, h: number) => h - sitHeight(who);
/** local (char frame) -> world */
const lw = (p: V3, ry: number, l: V3): V3 => [p[0] + l[0] * Math.cos(ry) + l[2] * Math.sin(ry), p[1] + l[1], p[2] - l[0] * Math.sin(ry) + l[2] * Math.cos(ry)];
const Bench: React.FC<{p: V3; ry: number}> = ({p, ry}) => <group position={p} rotation-y={ry}>
  <mesh position={[0, 0.45, 0]} castShadow receiveShadow><boxGeometry args={[1.6, 0.06, 0.45]} /><meshStandardMaterial color="#7a5232" roughness={0.7} /></mesh>
  <mesh position={[0, 0.75, -0.21]} castShadow><boxGeometry args={[1.6, 0.4, 0.05]} /><meshStandardMaterial color="#7a5232" roughness={0.7} /></mesh>
  {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.22, 0]}><boxGeometry args={[0.06, 0.44, 0.4]} /><meshStandardMaterial color="#2a2a2a" roughness={0.5} metalness={0.5} /></mesh>)}</group>;
/** smoke puffs rising from p */
const Smoke: React.FC<{p: V3; t: number; n?: number; col?: string}> = ({p, t, n = 14, col = '#5a5a60'}) => <>{Array.from({length: n}, (_, i) => {
  const u = ((t * 0.35 + i / n) % 1), s = 0.6 + u * 2.6; return <sprite key={i} position={[p[0] + Math.sin(i * 2.3 + t * 0.5) * u * 1.2, p[1] + u * 7, p[2] + Math.cos(i * 1.7) * u * 0.8]} scale={[s, s, 1]}>
    <spriteMaterial map={GLOW()} color={col} transparent opacity={0.55 * Math.sin(u * PI)} depthWrite={false} /></sprite>; })}</>;
/** the baseball bat swing: s 0 = cocked over the right shoulder, 1 = follow-through to the left. Returns hands (local) + bat (world) */
const swingOf = (p: V3, ry: number, s: number) => { const a = -2.3 + 4.2 * s, e = 1.05 - 0.75 * Math.sin(PI * Math.min(1, s * 1.1)), g: V3 = [Math.sin(a) * 0.26, 1.28 - 0.18 * Math.sin(PI * s), 0.12 + Math.cos(a) * 0.26];
  const dl = new THREE.Vector3(Math.sin(a + 0.7) * Math.cos(e), Math.sin(e), Math.cos(a + 0.7) * Math.cos(e)).normalize(), dw = dl.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), ry);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dw), eu = new THREE.Euler().setFromQuaternion(q, 'YXZ');
  return {hands: {l: [g[0] + dl.x * 0.1, g[1] + dl.y * 0.1, g[2] + dl.z * 0.1] as V3, r: g, k: 1, space: 'local' as const}, knob: lw(p, ry, [g[0] - dl.x * 0.06, g[1] - dl.y * 0.06, g[2] - dl.z * 0.06]), rot: [eu.x, eu.y, eu.z] as [number, number, number]}; };
/** family at the dinner table (HOME): who, seat index */
const FAMILY: [string, number][] = [[MOM, 0], [DAD, 1], [GRANDPA, 2], [GRANDMA, 3], [MIA, 4], [LEO, 5]];
const seatP = (who: string, i: number): {p: V3; ry: number} => { const [x, , z, ry] = HOME.seats[i]; return {p: rAt('home', x, seat(who, 0.485), z + (z < 0 ? -0.17 : 0.17)), ry}; };
const Family: React.FC<{t: number; blue: number; dad?: Partial<RobloxP> | null; leo?: Partial<RobloxP> | null; react?: number; fork?: boolean}> = ({t, blue, dad = {}, leo = {}, react = 0, fork = true}) => <>
  {FAMILY.map(([who, i]) => { const s = seatP(who, i), [x, , z] = HOME.seats[i], plate = rAt('home', x, 0.79, z < 0 ? -0.3 : 0.3), back = z < 0;
    const hy = 0.9 - s.p[1], c: RobloxP = {who, p: s.p, ry: s.ry, t: t + i * 1.3, sit: 1, sitFix: true, blink: true, expr: react > 0.4 ? 'scared' : blue > 0.5 ? 'worried' : 'smile',
      hands: {l: [0.17, hy, 0.36], r: [-0.17, hy, 0.36], k: 1, space: 'local'}, nod: blue > 0.5 ? -0.2 * blue : 0.15, look: react > 0 && who !== DAD ? (x < -1.2 ? 0.5 : x > -1.2 ? -0.5 : 0) * react * (back ? 1 : -1) : 0,
      ...(who === DAD ? dad ?? {} : who === LEO ? leo ?? {} : {})};
    return <group key={i}><Spaghetti p={plate} />{!(who === DAD && dad === null) && !(who === LEO && leo === null) && <Roblox c={c} />}
      {who === DAD && dad !== null && fork && <Fork p={robloxPoint(c, 'handR')} spin={0} tilt={0.9} ry={PI / 2} />}</group>; })}
  {[[-2.6, 0.2], [0.2, -0.15]].map(([x, z], k) => <Mug key={k} p={rAt('home', x, 0.79, z)} col="#e8e0d0" />)}</>;
/** Leo in the basement: standing by the mattress (or turning to camera) */
const LEO_B: V3 = rAt('basement', -0.5, 0, 1.0);
const MIA_B: V3 = rAt('basement', BASE.mattress[0], 0, BASE.mattress[2] + 0.15);
const miaB = (t: number, o: Partial<RobloxP> = {}): RobloxP => ({who: MIA, p: [MIA_B[0], seat(MIA, 0.21), MIA_B[2]], ry: 0, t, sit: 1, sitFix: true, blink: true, expr: 'worried',
  hands: {l: [0.08, 0.5, 0.2], r: [-0.08, 0.5, 0.2], k: 1, space: 'local'}, ...o});
const MiaTeddy: React.FC<{c: RobloxP}> = ({c}) => { const h = robloxPoint(c, 'handL'); return <Teddy p={[h[0] - 0.05, h[1] - 0.18, h[2] + 0.02]} s={0.9} />; };

export const More: React.FC<SP> = ({n, t, f, cam, tod}) => {
  void f;
  switch (n) {
    // ------------------------------------------------------------------ b: so we're ready
    case 'b_ready': return <><World t={t} cam={cam} tod={tod} rect={{k: 1, t}} /><Folk t={t} cam={cam} m={{umb: true}} /><Walkers t={t} t0={R.b_ready} list={nearWalkers(-5, 20, 3)} m={{umb: true}} /></>;
    case 'b_umbrella': { // the diner: everyone at the counter has an umbrella up, indoors
      const list: {who: string; x: number; e: string}[] = [{who: FOLK[0], x: -2.2, e: 'neutral'}, {who: FOLK[1], x: -1.2, e: 'smile'}, {who: HENDERSON, x: 0.8, e: 'neutral'}, {who: FOLK[5], x: 1.8, e: 'smile'}, {who: FOLK[3], x: 3.8, e: 'neutral'}];
      return <><Diner /><MapleSky mode="night" cam={cam} />{list.map((q, i) => { const p = rAt('diner', q.x, seat(q.who, 0.76), -1.05), c: RobloxP = {who: q.who, p, ry: PI, t: t + i, sit: 1, sitFix: true, blink: true, expr: q.e as any,
        hands: {r: [-0.16, 0.95 - 0.0, 0.22], l: [0.18, 1.08 - (p[1] - 0), 0.42], k: 1, space: 'local'}, look: (i % 2 ? 0.2 : -0.15)};
        const h = robloxPoint(c, 'handR'); return <group key={i}><Roblox c={c} /><Umbrella p={h} col={['#2a3a6a', '#8a2a2a', '#1a1a1e', '#2a5a3a', '#c8902e'][i]} tilt={0.08} /><Mug p={rAt('diner', q.x, 1.11, -1.75)} /></group>; })}
        {(() => { const p = rAt('diner', 2.8, 0, -2.6), c: RobloxP = {who: FOLK[9], p, ry: 0, t, blink: true, expr: 'smile', hands: {r: [-0.2, 1.2, 0.22], l: [0.25, 1.0, 0.35], k: 1, space: 'local'}};
          return <><Roblox c={c} /><Umbrella p={robloxPoint(c, 'handR')} col="#e8e4dc" /></>; })()}</>; }
    case 'b_weather': { // channel 7: 0% rain, 40% rectangle
      const p = rAt('studio', 0.45, 0, -2.55), on = sm((t - W.wxQuote + 0.3) / 0.4), second = sm((t - (W.wxQuote + 1.0)) / 0.4);
      const tgt: V3 = rAt('studio', 1.9 - 0.15 * second, 2.35 - 0.8 * second, -3.4);
      return <><Studio /><Roblox c={{who: WEATHERMAN, p, ry: 0.0, t, blink: true, expr: 'grin', look: -0.1 + 0.1 * on, ...lipIn(t, W.wxQuote - 0.05, W.wxEnd), hands: {l: tgt, k: on, space: 'world'}}} /></>; }
    case 'b_drill': { // rectangle drill: the whole class (and the teacher) lies flat on the carpet
      const xs = [-2.7, -0.9, 0.9, 2.7], zs = [-1.5, 0.4, 2.2];
      return <><Classroom /><MapleSky mode="day" cam={cam} />
        {zs.map((z, j) => xs.map((x, i) => { const k = j * 4 + i, who = k === 5 ? CARPETKID : KIDS[k % KIDS.length]; return <Lie key={k} who={who} p={rAt('cls', x + (Q.rnd(k) - 0.5) * 0.3, 0, z + 0.7)} ry={PI + (Q.rnd(k + 5) - 0.5) * 0.25} t={t + k} peek={k === 10 ? sm((t - R.b_drill - 1.6) / 0.4) * (1 - sm((t - R.b_drill - 2.9) / 0.3)) : 0} />; }))}
        <Lie who={TEACHER} p={rAt('cls', -0.8, 0, -3.3)} ry={PI / 2} t={t} /><Clipboard p={rAt('cls', 0.45, 0.02, -3.0)} rx={-PI / 2} ry={0.4} /></>; }
    case 'b_hall': { // Mrs. Hall: curtains shut and taped for four years
      const p = rAt('hallroom', 0.2, seat(MRSHALL, 0.55), -1.36);
      return <><HallRoom edge={1} /><Roblox c={{who: MRSHALL, p, ry: 0, t, sit: 1, sitFix: true, blink: true, expr: 'neutral', nod: 0.05, hands: {l: [0.12, 0.62, 0.32], r: [-0.12, 0.62, 0.3], k: 1, space: 'local'}}} />
        <Cat p={lw(p, 0, [0, 0.55, 0.3])} ry={PI / 2} /></>; }
    case 'b_hoa': { // Mr. Henderson files a complaint against the sky
      const p: V3 = [-140, 0.12, -5.6], c: RobloxP = {who: HENDERSON, p, ry: PI, t, blink: true, expr: 'angry', nod: -0.5, look: 0.1,
        hands: {l: [0.26, 1.55, 0.3], r: [-0.22, 2.05, 0.38], k: 1, space: 'local'}};
      const h = robloxPoint(c, 'handL');
      return <><World t={t} cam={cam} tod={tod} rect={{k: 1, t}} /><Folk t={t} cam={cam} skip={(x, z) => z < 0 && Math.abs(x + 140) < 6} /><Roblox c={c} /><Clipboard p={[h[0], h[1] + 0.12, h[2] - 0.05]} rx={-0.6} ry={PI} /></>; }
    case 'b_tarp': return <World t={t} cam={cam} tod={tod} rect={{k: 1, t}} tarp={0} />;
    case 'b_tarp2': { // under the tarp: the mayor's speech; the rectangle shines through; the mayor is gone
      const glow = sm((t - W.anyway + 0.2) / 0.7), u = Q.vanishU(t, W.mayorGone, 0.6), mp: V3 = [55, 1.0, 11.75];
      const patch = new THREE.Vector3(55, 34, 9).addScaledVector(new THREE.Vector3(0, 0, -1), 0).add(new THREE.Vector3(0, 0, -62));
      const crowd: Stand[] = Array.from({length: 12}, (_, i) => ({who: FOLK[(i * 5) % FOLK.length], p: [50 + (i % 6) * 2.0 + Q.rnd(i) * 0.6, 0.03, 2.6 - Math.floor(i / 6) * 1.6 + Q.rnd(i + 3) * 0.4] as V3, ry: 0.08 * (Q.rnd(i + 9) - 0.5),
        expr: glow > 0.5 ? 'scared' : 'neutral', nod: -0.5 * glow, i}));
      return <><World t={t} cam={cam} tod={tod} rect={{k: 1, t, light: 0.4}} tarp={0.25 * glow} /><Crowd t={t} list={crowd} />
        <mesh position={[patch.x, patch.y, patch.z]} rotation-x={-PI / 2}><planeGeometry args={[46, 80]} /><meshBasicMaterial map={GLOW()} color="#cfe0ff" transparent opacity={0.95 * glow} depthWrite={false} fog={false} blending={THREE.AdditiveBlending} /></mesh>
        <pointLight position={[55, 20, -10]} intensity={300 * glow} distance={70} decay={1.2} color="#9ab8ff" />
        <Podium p={[55, 1.0, 11.15]} ry={PI} />{u < 0.5 && <Roblox c={{who: MAYOR, p: mp, ry: PI, t, blink: true, expr: glow > 0.5 ? 'scared' : 'grin', nod: -0.45 * glow,
          hands: glow > 0.3 ? {l: [0.3, 1.25, 0.35], r: [-0.3, 1.25, 0.35], k: 1, space: 'local'} : {l: [0.22, 1.12, 0.42], r: [-0.22, 1.12, 0.42], k: 1, space: 'local'}}} />}
        <Vanish p={mp} u={u} h={1.85} seed={11} /></>; }
    case 'b_kevin': { // Kevin vs the sky, with a baseball bat
      const p: V3 = [-110, 0.03, 0], ry = PI, s1 = sm((t - W.swing + 0.1) / 0.32), back = sm((t - W.swing - 0.55) / 0.45), s2 = sm((t - W.swing2 + 0.05) / 0.32), s = Math.max(0, s1 - back) + s2;
      const sw = swingOf(p, ry, Math.min(1, s));
      return <><World t={t} cam={cam} tod={tod} rect={{k: 1, t}} /><Folk t={t} cam={cam} skip={(x) => Math.abs(x + 110) < 8} />
        <Roblox c={{who: KEVIN, p, ry, t, blink: true, expr: 'angry', nod: -0.45, lean: 0.05, hands: sw.hands}} /><Bat p={sw.knob} rot={sw.rot} /></>; }
    case 'b_bat': { // the bat is still up there, stuck in the rectangle
      const c = new THREE.Vector3(...RECT.c), nrm = new THREE.Vector3(...RECT.look).sub(c).normalize(), up = new THREE.Vector3(0, 1, 0), right = new THREE.Vector3().crossVectors(up, nrm).normalize();
      const at = c.clone().addScaledVector(right, 38).addScaledVector(up, 70), dir = right.clone().multiplyScalar(-0.45).addScaledVector(up, 0.55).addScaledVector(nrm, -0.7).normalize(), L = 120;
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir), eu = new THREE.Euler().setFromQuaternion(q, 'YXZ'), knob = at.clone().addScaledVector(dir, -L * 0.55);
      return <><World t={t} cam={cam} tod={tod} rect={{k: 1, t}} /><Bat p={[knob.x, knob.y, knob.z]} rot={[eu.x, eu.y, eu.z]} len={L} fog={false} />
        <pointLight position={[at.x, at.y, at.z + 60]} intensity={0} /></>; }
    // ------------------------------------------------------------------ c: it does weird stuff
    case 'c_weird': case 'c_thumb': case 'c_heart': case 'c_first': case 'c_nobody': case 'c_ding': case 'c_rule': {
      const rect = {k: 1, t, thumb: n === 'c_thumb' ? sm((t - W.thumb + 0.4) / 1.6) : 0, thumbK: n === 'c_thumb' ? sm((t - W.thumb + 0.6) / 0.3) * (1 - sm((t - W.thumb - 1.2) / 0.3)) : 0,
        hearts: n === 'c_heart' ? [0, 0.35, 0.6, 1.0, 1.3].map((d) => t - (W.heart - 0.3 + d)) : n === 'c_first' || n === 'c_nobody' ? [] : [],
        text: n === 'c_first' ? (t < W.first - 0.45 ? 'lol' : 'first') : null, textK: n === 'c_first' ? (t < W.first - 0.45 ? sm((t - R.c_first - 0.5) / 0.3) * (1 - sm((t - W.first + 0.75) / 0.3)) : sm((t - W.first + 0.35) / 0.3)) : 0,
        ding: n === 'c_ding' && t > W.ding - 0.05 ? t - W.ding + 0.05 : 0};
      if (n === 'c_weird') { const crowd: Stand[] = Array.from({length: 11}, (_, i) => ({who: FOLK[(i * 7 + 2) % FOLK.length], p: [-5 + (i % 6) * 2.0 + Q.rnd(i) * 0.8, 0.03, -0.5 + Math.floor(i / 6) * 1.8 + Q.rnd(i + 4) * 0.6] as V3,
        ry: PI + (Q.rnd(i + 2) - 0.5) * 0.5, expr: (['wow', 'worried', 'neutral'] as const)[i % 3], nod: -0.55 - Q.rnd(i + 7) * 0.15, i}));
        return <><World t={t} cam={cam} tod={tod} rect={rect} /><Crowd t={t} list={crowd} /></>; }
      if (n === 'c_nobody') { const xs = [-11.0, -10.0, -9.0], who = [FOLK[0], FOLK[1], FOLK[3]];
        const crowd: Stand[] = xs.map((x, i) => ({who: who[i], p: [x, 0.12, 5.4 + (i === 1 ? 0.25 : 0)] as V3, ry: PI + (i - 1) * -0.35, expr: 'worried', look: (i === 0 ? -0.6 : i === 2 ? 0.6 : 0) * sm((t - R.c_nobody - 0.2) / 0.4), tilt: (i - 1) * 0.15,
          hands: {l: {at: [0.42, 1.02, 0.28], palm: [0, 1, 0]}, r: {at: [-0.42, 1.02, 0.28], palm: [0, 1, 0]}, k: sm((t - R.c_nobody - 0.1) / 0.35), space: 'local'}, i}));
        return <><World t={t} cam={cam} tod={tod} rect={rect} /><Folk t={t} cam={cam} skip={(x, z) => z > 0 && Math.abs(x + 10) < 5} /><Crowd t={t} list={crowd} /></>; }
      if (n === 'c_ding') { const dk = sm((t - W.ding - 0.05) / 0.28); return <><World t={t} cam={cam} tod={tod} rect={rect} /><Folk t={t} cam={cam} near={80} m={{still: true, duck: dk}} tStop={W.ding} /><Walkers t={t} t0={R.c_ding} list={nearWalkers(-6, 16, 5)} m={{duck: dk}} tStop={W.ding} /></>; }
      if (n === 'c_rule') return <><World t={t} cam={cam} tod={tod} rect={rect} /><Folk t={t} cam={cam} m={{down: 1}} /><Walkers t={t} t0={R.c_rule} list={nearWalkers(1, 14, 9)} m={{down: 1}} /></>;
      return <><World t={t} cam={cam} tod={tod} rect={rect} /><Folk t={t} cam={cam} near={40} m={{up: 1, expr: 'wow'}} /></>; }
    // ------------------------------------------------------------------ d: me? I'm Leo
    case 'd_leo': { const p: V3 = [-70, 0.12, 5.6], c: RobloxP = {who: LEO, p, ry: PI, t, blink: true, expr: 'smile', ...lipIn(t, W.leoTalk[0], W.leoTalk[1]), hands: {l: [0.2, 0.78, 0.22], k: 1, space: 'local'}};
      const h = robloxPoint(c, 'handL'); return <><World t={t} cam={cam} tod={tod} rect={{k: 1, t}} /><Folk t={t} cam={cam} skip={(x, z) => z > 0 && Math.abs(x + 70) < 6} /><Roblox c={c} /><Notebook p={[h[0], h[1] + 0.03, h[2] + 0.04]} rx={1.2} ry={PI} /></>; }
    case 'd_sign': { const u = t - R.d_sign, x = 173.6 + 1.1 * u, p: V3 = [x, 0.03, -6.1];
      return <><World t={t} cam={cam} tod={tod} rect={{k: 1, t}} /><Roblox c={{who: LEO, p, ry: PI / 2, t, walk: (x - 173.6) / 0.5, stepLen: 0.5, stride: 1, blink: true, expr: 'neutral', look: -0.3}} /></>; }
    case 'd_2000': return <World t={t} cam={cam} tod={tod} sign={2000} />;
    case 'd_1312': { const p: V3 = [180.6, 0.03, -6.0], c: RobloxP = {who: LEO, p, ry: -PI / 2 - 0.35, t, blink: true, expr: 'neutral', nod: -0.25, hands: {l: [0.12, 0.85, 0.3], r: [-0.08, 0.9, 0.3], k: 1, space: 'local'}};
      const h = robloxPoint(c, 'handL'); return <><World t={t} cam={cam} tod={tod} rect={{k: 1, t}} sign={1312} /><Roblox c={c} /><Notebook p={[h[0], h[1] + 0.02, h[2]]} rx={0.9} ry={-PI / 2} /></>; }
    case 'd_grandma': case 'h_never': { // Grandma in her rocker: "It only comes when someone is watching."
      const rp = rAt('home', ...HOME.rocker), rock = 0.06 * Math.sin(t * 1.7), talk = n === 'd_grandma' ? lipIn(t, W.gmaQ - 0.05, W.gmaQEnd) : {talk: 0};
      return <><Home blue={n === 'd_grandma' ? 0.25 : 0} /><MapleSky mode="night" cam={cam} />
        <group position={rp} rotation-y={-0.5}><group rotation-x={rock}><Rocker p={[0, 0, 0]} ry={0} />
          <Roblox c={{who: GRANDMA, p: [0, seat(GRANDMA, 0.485), -0.06], ry: 0, t, sit: 1, sitFix: true, blink: true, expr: 'smile', look: 0.3, nod: 0.05, ...talk, hands: {l: [0.07, 0.58, 0.32], r: [-0.07, 0.6, 0.32], k: 1, space: 'local'}}} />
          <mesh position={[0, 0.5, 0.34]}><sphereGeometry args={[0.06, 12, 10]} /><meshStandardMaterial color="#c83a4a" roughness={0.95} /></mesh></group></group>
</>; }
    case 'd_us': { const p = rAt('home', -0.8, 0, -3.0);
      return <><Home blue={0.6} /><MapleSky mode="night" cam={cam} /><Roblox c={{who: LEO, p, ry: PI, t, blink: true, expr: 'worried', nod: -0.45, look: 0.1}} />
        <pointLight position={[p[0], 2.2, p[2] - 1.6]} intensity={10} distance={5} decay={1.4} color="#8ab0ff" /></>; }
    case 'd_grandpa': { const ry = -PI / 2 + 0.3, base = rAt('home', ...HOME.arm), p: V3 = [base[0] + 0.1, seat(GRANDPA, 0.55), base[2] - 0.03], wide = sm((t - Q.wordAt(/^way/, 67.9)) / 0.45);
      return <><Home /><MapleSky mode="night" cam={cam} /><Roblox c={{who: GRANDPA, p, ry, t, sit: 1, sitFix: true, blink: true, expr: 'grin', look: 0.25,
        hands: {l: [0.25 + 0.5 * wide, 0.75 + 0.45 * wide, 0.32], r: [-0.25 - 0.5 * wide, 0.75 + 0.45 * wide, 0.32], k: 1, space: 'local'}}} /></>; }
    case 'd_tv': { const ppl: [string, number][] = [[FOLK[0], -0.5], [FOLK[1], 0.5]];
      return <><Retro on={1} /><MapleSky mode="night" cam={cam} />{ppl.map(([who, x], i) => <Roblox key={i} c={{who, p: rAt('retro', x, seat(who, 0.55), 1.5), ry: PI, t: t + i, sit: 1, sitFix: true, blink: true, expr: 'wow', look: -x * 0.2}} />)}</>; }
    // ------------------------------------------------------------------ e: dinner
    case 'e_dinner': { const blue = sm((t - W.blue + 0.4) / 0.9);
      return <><Home blue={blue} lamp={1 - 0.35 * blue} /><MapleSky mode="night" cam={cam} /><Family t={t} blue={blue} /></>; }
    case 'e_dad': { const up = sm((t - W.dadUp + 0.15) / 0.45);
      return <><Home blue={1} lamp={0.65} /><MapleSky mode="night" cam={cam} /><Family t={t} blue={1} dad={{nod: -0.7 * up, expr: up > 0.5 ? 'trance' : 'worried'}} /></>; }
    case 'e_dont': { const s = seatP(LEO, 5);
      return <><Home blue={1} lamp={0.65} /><MapleSky mode="night" cam={cam} /><Family t={t} blue={1} dad={{nod: -0.7, expr: 'trance'}} leo={null} />
        {/* Leo's left hand reaches across the table to Dad */}
        <Roblox c={{who: LEO, p: s.p, ry: s.ry, t: t + 6.5, sit: 1, sitFix: true, blink: true, expr: 'scared', lean: 0.2, ...lipIn(t, W.dont[0], W.dont[1]), hands: {l: rAt('home', -0.95, 1.05, 0.0), k: sm((t - R.e_dont) / 0.3), space: 'world'}}} /></>; }
    case 'e_ding': { const u = Q.vanishU(t, W.dadGone, 0.6), s = seatP(DAD, 1), react = sm((t - W.dadGone - 0.3) / 0.3);
      return <><Home blue={1} lamp={0.65} /><MapleSky mode="night" cam={cam} /><Family t={t} blue={1} react={react} dad={u < 0.5 ? {nod: -0.7, expr: 'trance'} : null} />
        <Vanish p={[s.p[0], s.p[1] + 0.25, s.p[2]]} u={u} h={1.55} seed={13} />{u >= 0.5 && <Fork p={rAt('home', -1.25, 0.98, -0.34)} spin={(t - W.dadGone) * 9} tilt={0.35} />}</>; }
    case 'e_empty': return <><Home blue={1} lamp={0.65} /><MapleSky mode="night" cam={cam} /><Family t={t} blue={1} react={1} dad={null} /><Fork p={rAt('home', -1.25, 0.98 - 0.02 * Math.sin(t * 2), -0.34)} spin={(t - W.dadGone) * 9} tilt={0.35} /></>;
    // ------------------------------------------------------------------ f: I watched it
    case 'f_find': { const p = rAt('bedroom', 1.7, seat(LEO, 0.485), -0.95);
      return <><Bedroom tally={0.08} lamp={1} blue={0.25} /><MapleSky mode="night" cam={cam} /><Roblox c={{who: LEO, p, ry: PI, t, sit: 1, sitFix: true, blink: true, expr: 'neutral', nod: 0.35,
        hands: {l: rAt('bedroom', 1.52, 0.82, -1.55), r: rAt('bedroom', 1.75 + 0.03 * Math.sin(t * 7), 0.81, -1.6), k: 1, space: 'world'}}} /></>; }
    case 'f_watched': { const p = rAt('bedroom', -0.03, 0, -1.8);
      return <><Bedroom tally={0.12} lamp={0.3} blue={0.85} /><MapleSky mode="night" cam={cam} /><pointLight position={[p[0], 2.1, p[2] - 1.7]} intensity={9} distance={5} decay={1.4} color="#8ab0ff" /><Roblox c={{who: LEO, p, ry: PI, t, blink: true, expr: 'neutral', nod: -0.4, look: 0,
        hands: {l: [0.1, 1.2, 0.22], r: [-0.1, 1.2, 0.22], k: 1, space: 'local'}}} /></>; }
    case 'f_laughed': { const party: Stand[] = [[-152.2, 0.2], [-151.2, -0.3], [-150.1, 0.15], [-149.0, -0.2]].map(([x, r], i) => ({who: FOLK[(i * 5 + 1) % FOLK.length], p: [x, 0.12, 5.5 + Q.rnd(i) * 0.4] as V3, ry: PI + r,
        expr: 'laugh', nod: -0.15 + 0.1 * Math.sin(t * 9 + i), lean: 0.05 * Math.sin(t * 9 + i * 2), hands: {r: [-0.2, 1.05, 0.3], k: 1, space: 'local'}, i}));
      const crier: Stand = {who: FOLK[4], p: [-145.0, seat(FOLK[4], 0.57), 5.75], ry: PI, sit: 1, expr: 'sad', nod: 0.45, hands: {l: [0.08, 1.02 - seat(FOLK[4], 0.57) + 0.0, 0.22], r: [-0.08, 1.02 - seat(FOLK[4], 0.57), 0.22], k: 1, space: 'local'}};
      return <><World t={t} cam={cam} tod={tod} rect={{k: 1, t}} /><Crowd t={t} list={[...party, crier]} />{party.map((s, i) => <Mug key={i} p={lw(s.p, s.ry, [-0.2, 1.0, 0.3])} col={['#c83a2a', '#2a4a8a', '#f2c230', '#3a6a3a'][i]} />)}
        <Bench p={[-145.0, 0.12, 5.9]} ry={0} /></>; }
    case 'f_most': { // something bad: a car through a lamp post on Main Street; it comes brighter than ever, hearts pouring out
      const crowd: Stand[] = Array.from({length: 7}, (_, i) => ({who: FOLK[(i * 3 + 6) % FOLK.length], p: [-47.5 + (i % 4) * 2.2 + Q.rnd(i) * 0.5, 0.03, -0.4 + Math.floor(i / 4) * 1.6] as V3, ry: (i % 2 ? 2.6 : -2.6) + Q.rnd(i) * 0.3,
        expr: i % 2 ? 'scared' : 'worried', nod: i % 3 === 0 ? -0.55 : 0.1, hands: i % 3 === 1 ? {l: 'ear', r: 'ear', k: 1} : undefined, i}));
      return <><World t={t} cam={cam} tod={tod} rect={{k: 1, t, glow: 1.35, light: 1.3, hearts: Array.from({length: 10}, (_, i) => t - (R.f_most - 1 + i * 0.32))}} />
        <CarProp x={-44.2} z={-3.3} ry={0.12} col="#8a2a2a" seed={3} /><CarProp x={-40.2} z={-0.4} ry={PI / 2 + 0.5} col="#2e4a6a" seed={8} />
        <Smoke p={[-44.3, 1.2, -5.2]} t={t} /><Crowd t={t} list={crowd} />
        <pointLight position={[-44.3, 1.0, -5.4]} intensity={6 + 2 * Math.sin(t * 13)} distance={6} color="#ff8a3a" /></>; }
    case 'f_400': { const u = (t - R.f_400) / (R.f_sign - R.f_400), blue = 0.45 + 0.55 * Math.pow(Math.sin(t * PI * 2.2), 2);
      const p = rAt('bedroom', 2.0, 0, 0.55 - 0.9 * sm(u));
      return <><Bedroom tally={0.15 + 0.85 * sm(u)} lamp={0.6} blue={blue} /><MapleSky mode="night" cam={cam} />
        <Roblox c={{who: LEO, p, ry: PI / 2, t, blink: true, expr: 'worried', hands: {r: rAt('bedroom', 2.42, 1.25 + 0.25 * Math.sin(t * 11), p[2] + 0.18 + 0.08 * Math.sin(t * 17)), k: 1, kl: 0, space: 'world'}}} /></>; }
    case 'f_sign': { const nn = t < W.n1311 ? 1312 : t < W.n1200 ? 1311 : t < W.n900 ? 1200 : 900;
      return <><World t={t} cam={cam} tod={tod} rect={{k: 1, t}} sign={nn} /><Roblox c={{who: LEO, p: [180.8, 0.03, -5.7], ry: -PI / 2 - 0.4, t, blink: true, expr: 'scared', nod: -0.3}} /></>; }
    // ------------------------------------------------------------------ g: the basement
    case 'g_basement': { const c = miaB(t);
      return <><Basement hole={0} t={t} /><Roblox c={c} /><MiaTeddy c={c} /><Roblox c={{who: LEO, p: LEO_B, ry: 1.96, t, blink: true, expr: 'worried', nod: 0.2}} /></>; }
    case 'g_anyway': case 'g_face': case 'g_flicker': { const hole = n === 'g_anyway' ? sm((t - W.anyway2 + 0.2) / 1.2) : 1, up = n === 'g_anyway' ? sm((t - W.anyway2 - 0.1) / 0.5) : 1;
      const c = miaB(t, {nod: -0.6 * up, expr: up > 0.5 ? 'wow' : 'worried'}), fl = n === 'g_flicker' ? sm((t - W.flicker + 0.4) / 0.3) : 0;
      const vis = fl < 0.5 || Math.sin(t * 41) + Math.sin(t * 23.7 + 1) > -0.7;
      return <><Basement hole={hole} t={t} bulb={1 - 0.6 * hole} />{vis && <><Roblox c={c} /><MiaTeddy c={c} /></>}
        {fl > 0 && <Vanish p={[MIA_B[0], 0.05, MIA_B[2]]} u={0.22 + 0.08 * Math.sin(t * 6)} h={1.1} seed={17} beam />}
        <Roblox c={{who: LEO, p: LEO_B, ry: 1.96, t, blink: true, expr: up > 0.5 ? 'scared' : 'worried', nod: -0.5 * up}} /></>; }
    case 'h_grandma': { const c = miaB(t, {nod: -0.6, expr: 'wow'}), vis = Math.sin(t * 41) + Math.sin(t * 23.7 + 1) > -0.7;
      return <><Basement hole={1} t={t} bulb={0.4} />{vis && <><Roblox c={c} /><MiaTeddy c={c} /></>}<Vanish p={[MIA_B[0], 0.05, MIA_B[2]]} u={0.22 + 0.08 * Math.sin(t * 6)} h={1.1} seed={17} />
        <Roblox c={{who: LEO, p: LEO_B, ry: 1.96 - 0.6 * sm((t - R.h_grandma - 0.3) / 0.6), t, blink: true, expr: 'wow', nod: -0.1, look: -0.4 * sm((t - R.h_grandma - 0.3) / 0.6)}} /></>; }
    case 'h_someone': case 'h_you': case 'h_swipe': case 'h_still': { // Leo turns to us. "It's you. Please... swipe. ...You're still here."
      const turn = n === 'h_someone' ? sm((t - W.turn + 0.3) / 1.3) : 1, ry = 1.96 * (1 - turn) - 0.4 * (1 - turn) * 0;
      const talk = n === 'h_you' ? lipIn(t, W.you[0], W.you[1]) : n === 'h_swipe' ? lipIn(t, W.swipe[0], W.swipe[1]) : n === 'h_still' ? lipIn(t, W.still[0], W.still[1]) : {talk: 0};
      const gone = n === 'h_still', c = miaB(t, {nod: -0.6, expr: 'wow'}), vis = !gone && Math.sin(t * 41) + Math.sin(t * 23.7 + 1) > -0.7;
      return <><Basement hole={1} t={t} bulb={0.4} />{vis && <><Roblox c={c} /><MiaTeddy c={c} /></>}
        {!gone && <Vanish p={[MIA_B[0], 0.05, MIA_B[2]]} u={0.22 + 0.08 * Math.sin(t * 6)} h={1.1} seed={17} beam={false} />}
        {gone && <Teddy p={[MIA_B[0] + 0.1, 0.22, MIA_B[2] + 0.1]} ry={0.6} s={0.9} />}
        <pointLight position={[LEO_B[0] + 0.2, 1.45, LEO_B[2] + 1.1]} intensity={2.6} distance={3.5} decay={1.4} color="#a8c0ff" />
        <Roblox c={{who: LEO, p: LEO_B, ry, t, blink: n !== 'h_you', expr: n === 'h_swipe' ? 'worried' : n === 'h_still' ? 'sad' : n === 'h_you' ? 'neutral' : 'wow', look: -0.5 * (1 - turn) * sm((t - W.turn + 0.8) / 0.4), nod: n === 'h_swipe' ? -0.08 : 0, ...talk}} /></>; }
    case 'h_gone': { // the sign: 899. The rectangle in the sky is a phone now - and someone is looking into it
      const u = t - R.h_gone, ph = sm((u - 0.5) / 1.3), fc = sm((u - 1.0) / 1.5);
      return <><World t={t} cam={cam} tod={tod} rect={{k: 1, t, phone: ph, face: fc * 0.9, hearts: [u - 1.6, u - 2.2]}} sign={899} /></>; }
    default: return <World t={t} cam={cam} tod={tod} rect={{k: 1, t}} />;
  }
};
/** the shots that happen indoors (no leaves, no town mist) */
export const INSIDE = new Set(['b_umbrella', 'b_weather', 'b_drill', 'b_hall', 'd_grandma', 'd_us', 'd_grandpa', 'd_tv', 'e_dinner', 'e_dad', 'e_dont', 'e_ding', 'e_empty', 'f_find', 'f_watched', 'f_400',
  'g_basement', 'g_anyway', 'g_face', 'g_flicker', 'h_grandma', 'h_never', 'h_someone', 'h_you', 'h_swipe', 'h_still']);
