// 07 SKY TOWN v1 (2026-12-05) — the whole story in SKYHAVEN (floating islands above the clouds) and the town BELOW the clouds.
// One set per shot. Kai (orange hoodie) is the clumsiest kid: three safety ropes from his harness. Grandpa wears the green fishing hat.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {SkyTown, SkyDome, CloudSea, Balloons, BakeryIsland, RopeBridge, CloudRush, MAIN, GRANNY, rimPt, rimR, bridgePt, BRIDGE_RY, zipPt, LOOK_TH, LOOK_RY} from '../../engine/kits/sky/sky';
import {BelowTown, BelowDome, CloudCeiling, CagedIslands, Haystack, HAY, FIELD, X0} from '../../engine/kits/below/below';
import {Roblox, type RobloxP} from '../../engine/chars/roblox';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {KAI, KAI_SMALL, SIS, GRANDPA, GRANDMA, BAKER, FALLER, SKY_KIDS, SKY_FOLK, BELOW_KIDS, BELOW_FOLK} from './cast';
import {WORDS, SHOT_STAGE} from './timeline';
import {BALL_TH, bakery, LADY_TH, WIRE, KAI_Z, SNAP, swayAt, windAt, kaiU, BN, railPt, deckPt, hangPt, FALLP, T_LAND, kaiDrop, KB, GB, KHAY, GHAY0, GHAY1, CROWD,
  UPM, SIS_P, SIS_RY, FALLER_P, yawTo} from './places';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'sky_town/voice_v1.wav', bed: 'sky_town/bed_v1.wav'};
export const useSetData = () => useMats();
type V3 = [number, number, number];
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const R0 = (n: string) => SHOT_STAGE[n];
const PI = Math.PI;
const talkAt = (t: number, a: number, b: number) => { if (t < a || t > b) return 0; const w = WORDS.find((q) => t >= q[1] && t <= q[2] + 0.02); return w ? 0.25 + 0.45 * Math.abs(Math.sin((t - w[1]) * 17)) : 0; };

// ---------------------------------------------------------------- people helpers
type Walk = {who: string; a: [number, number]; b: [number, number]; t0: number; v: number; run?: boolean; expr?: RobloxP['expr']; y?: number; look?: number; nod?: number};
function walker(w: Walk, t: number): RobloxP {
  const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], L = Math.hypot(dx, dz), d = cl((t - w.t0) * w.v, 0, L), u = L > 0 ? d / L : 0;
  const step = w.run ? 0.95 : 0.5, gait = sm(d / 0.45) * sm((L - d) / 0.45);
  return {who: w.who, p: [w.a[0] + dx * u, w.y ?? 0, w.a[1] + dz * u], ry: Math.atan2(dx, dz), walk: d / step, stepLen: step, stride: gait * (w.run ? 1.45 : 1), run: w.run ? gait : 0,
    expr: w.expr ?? 'smile', look: w.look ?? 0, nod: w.nod ?? 0, t, blink: true};
}
/** a burst (cloud / hay / dust): k 0..1 life; spheres fly out and fade */
const Puff: React.FC<{c: V3; k: number; s?: number; col?: string; n?: number}> = ({c, k, s = 1, col = '#ffffff', n = 14}) => { if (k <= 0 || k >= 1) return null; const e = 1 - (1 - k) ** 2.2;
  return <>{Array.from({length: n}, (_, i) => { const a = i / n * 2 * PI + i * 0.7, up = (i % 3) * 0.25, r = s * (0.4 + 1.6 * e) * (0.8 + (i % 4) * 0.12);
    return <mesh key={i} position={[c[0] + Math.cos(a) * r, c[1] + up * s + e * s * 0.6, c[2] + Math.sin(a) * r]} scale={s * (0.35 + 0.5 * e) * (0.8 + (i % 3) * 0.2)}>
      <icosahedronGeometry args={[1, 2]} /><meshStandardMaterial color={col} roughness={1} transparent opacity={0.95 * (1 - k) ** 1.4} depthWrite={false} /></mesh>; })}</>; };
/** hay bits flying out of the haystack */
const HayBurst: React.FC<{c: V3; k: number}> = ({c, k}) => { if (k <= 0 || k >= 1) return null;
  return <>{Array.from({length: 26}, (_, i) => { const a = i * 2.39, v = 2.2 + (i % 5) * 0.7, up = 3 + (i % 4) * 1.1, tt = k * 1.4, x = Math.cos(a) * v * tt, z = Math.sin(a) * v * tt, y = up * tt - 4.9 * tt * tt;
    return <mesh key={i} position={[c[0] + x, Math.max(0.03, c[1] + y), c[2] + z]} rotation={[i, k * 9 + i, i * 0.5]}><boxGeometry args={[0.03, 0.03, 0.32]} /><meshStandardMaterial color={i % 2 ? '#e8c060' : '#d0a848'} roughness={1} /></mesh>; })}</>; };
const Folk: React.FC<{c: RobloxP[]}> = ({c}) => <>{c.map((q, i) => <Roblox key={i + q.who} c={q} />)}</>;
/** a character turned as a whole: pitch (forward fall, rad) / roll about the feet (or about `pivot` height) */
const Tilt: React.FC<{c: RobloxP; pitch?: number; roll?: number; pivot?: number}> = ({c, pitch = 0, roll = 0, pivot = 0}) => (
  <group position={[c.p[0], c.p[1] + pivot, c.p[2]]} rotation={[0, c.ry, 0]}><group rotation={[pitch, 0, roll]}><group position={[0, -pivot, 0]}><Roblox c={{...c, p: [0, 0, 0], ry: 0}} /></group></group></group>);

// ---------------------------------------------------------------- props: ropes, harness, dog, wind streaks
/** a rope from a to b with a little sag (segments of cylinders, made once, moved every frame) */
const Cord: React.FC<{a: V3; b: V3; col: string; sag?: number; r?: number; wob?: number; t?: number}> = ({a, b, col, sag = 0.12, r = 0.022, wob = 0, t = 0}) => {
  const N = 16, o = useMemo(() => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({color: col, roughness: 0.8}); const segs = Array.from({length: N}, () => { const s = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 6), m); s.castShadow = true; g.add(s); return s; }); return {g, segs}; }, [col]);
  const P = (u: number) => new THREE.Vector3(a[0] + (b[0] - a[0]) * u + wob * Math.sin(t * 13 + u * 6) * Math.sin(u * PI), a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u + wob * Math.cos(t * 11 + u * 5) * Math.sin(u * PI));
  const up = new THREE.Vector3(0, 1, 0);
  o.segs.forEach((s, i) => { const A = P(i / N), B = P((i + 1) / N), D = B.clone().sub(A), L = D.length(); s.position.copy(A).addScaledVector(D, 0.5); s.scale.set(r, Math.max(1e-3, L), r); if (L > 1e-5) s.quaternion.setFromUnitVectors(up, D.normalize()); });
  return <primitive object={o.g} />;
};
const ROPE_COL = ['#e0453a', '#f2c230', '#3a7bd5'];
/** the harness belt + back ring (Kai) */
const Harness: React.FC<{p: V3; ry: number; s?: number; pitch?: number}> = ({p, ry, s = 1, pitch = 0}) => (
  <group position={p} rotation={[0, ry, 0]}><group rotation={[pitch, 0, 0]}>
    <mesh position={[0, 0.66 * s, 0]} castShadow><boxGeometry args={[0.6 * s, 0.07 * s, 0.33 * s]} /><meshStandardMaterial color="#2a2a30" roughness={0.6} /></mesh>
    <mesh position={[0, 0.66 * s, -0.18 * s]}><torusGeometry args={[0.06 * s, 0.015 * s, 6, 12]} /><meshStandardMaterial color="#c8c8cc" metalness={0.8} roughness={0.3} /></mesh>
  </group></group>);
const harnessPt = (p: V3, ry: number, s = 1, pitch = 0): V3 => { const h = 0.66 * s, back = -0.18 * s, y = h * Math.cos(pitch) - back * Math.sin(pitch), f = h * Math.sin(pitch) + back * Math.cos(pitch); return [p[0] + Math.sin(ry) * f, p[1] + y, p[2] + Math.cos(ry) * f]; };
/** the guide wire over the south sidewalk + three rings sliding with Kai */
const Wire: React.FC<{x: number}> = ({x}) => <>
  <mesh position={[(WIRE.x0 + WIRE.x1) / 2, WIRE.y, WIRE.z]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.014, 0.014, WIRE.x1 - WIRE.x0, 5]} /><meshStandardMaterial color="#5a5a62" metalness={0.6} roughness={0.4} /></mesh>
  {[-0.5, 0, 0.5].map((dx, i) => <mesh key={i} position={[x + dx, WIRE.y - 0.05, WIRE.z]}><torusGeometry args={[0.07, 0.018, 6, 12]} /><meshStandardMaterial color={ROPE_COL[i]} metalness={0.3} roughness={0.5} /></mesh>)}</>;
/** Kai on the street: character + harness + three ropes up to the wire */
const StreetKai: React.FC<{c: RobloxP; pitch?: number; small?: boolean; t: number}> = ({c, pitch = 0, small, t}) => { const s = small ? 0.72 : 1, h = harnessPt(c.p, c.ry, s, pitch);
  return <><Tilt c={c} pitch={pitch} /><Harness p={c.p} ry={c.ry} s={s} pitch={pitch} /><Wire x={c.p[0]} />
    {[-0.5, 0, 0.5].map((dx, i) => <Cord key={i} a={[c.p[0] + dx, WIRE.y - 0.1, WIRE.z]} b={h} col={ROPE_COL[i]} sag={0.05} t={t} />)}</>; };
/** grandma's dog on the roof ridge (tail wags) */
const Dog: React.FC<{p: V3; ry: number; t: number}> = ({p, ry, t}) => { const fur = '#e2a85a', w = '#fbf4e6', dk = '#3a2a20';
  return <group position={p} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.34, 0]} castShadow><boxGeometry args={[0.3, 0.26, 0.58]} /><meshStandardMaterial color={fur} roughness={0.9} /></mesh>
    <mesh position={[0, 0.3, 0.2]}><boxGeometry args={[0.24, 0.2, 0.2]} /><meshStandardMaterial color={w} roughness={0.9} /></mesh>
    {[[-0.1, 0.21], [0.1, 0.21], [-0.1, -0.21], [0.1, -0.21]].map(([x, z], i) => <mesh key={i} position={[x, 0.12, z]} castShadow><boxGeometry args={[0.08, 0.24, 0.08]} /><meshStandardMaterial color={fur} roughness={0.9} /></mesh>)}
    <group position={[0, 0.56, 0.34]} rotation={[0.1 * Math.sin(t * 2), 0.25 * Math.sin(t * 1.3), 0]}>
      <mesh castShadow><boxGeometry args={[0.28, 0.25, 0.26]} /><meshStandardMaterial color={fur} roughness={0.9} /></mesh>
      <mesh position={[0, -0.05, 0.17]}><boxGeometry args={[0.16, 0.12, 0.12]} /><meshStandardMaterial color={w} roughness={0.9} /></mesh>
      <mesh position={[0, -0.01, 0.24]}><boxGeometry args={[0.06, 0.05, 0.03]} /><meshStandardMaterial color={dk} roughness={0.5} /></mesh>
      {[-0.07, 0.07].map((x, i) => <mesh key={i} position={[x, 0.04, 0.131]}><boxGeometry args={[0.04, 0.05, 0.01]} /><meshStandardMaterial color={dk} roughness={0.4} /></mesh>)}
      {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 0.15, 0.04, -0.02]} rotation={[0, 0, sx * 0.3]}><boxGeometry args={[0.05, 0.18, 0.12]} /><meshStandardMaterial color="#b07a3a" roughness={0.9} /></mesh>)}
    </group>
    <mesh position={[0, 0.48, -0.32]} rotation={[-0.7, Math.sin(t * 14) * 0.7, 0]}><boxGeometry args={[0.05, 0.05, 0.22]} /><meshStandardMaterial color={fur} roughness={0.9} /></mesh>
  </group>; };
/** fast white wind streaks around a point */
const Streaks: React.FC<{c: V3; t: number; k: number; dir: [number, number]; n?: number; r?: number}> = ({c, t, k, dir, n = 30, r = 9}) => { if (k <= 0.02) return null; const ry = Math.atan2(dir[0], dir[1]);
  return <group position={c} rotation={[0, ry, 0]}>{Array.from({length: n}, (_, i) => { const a = (i * 0.618) % 1, b = (i * 0.37) % 1, z = (((t * 28 + i * 7.3) % 40) - 20);
    return <mesh key={i} position={[(a - 0.5) * 2 * r, (b - 0.3) * r * 0.6, z]}><boxGeometry args={[0.025, 0.025, 2.6 + (i % 3)]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.45 * k * Math.sin(((z + 20) / 40) * PI)} depthWrite={false} /></mesh>; })}</group>; };
/** a fade to white over everything (end card) */
const Fade: React.FC<{cam: THREE.Vector3; k: number}> = ({cam, k}) => k <= 0 ? null : <mesh position={cam} renderOrder={999}><sphereGeometry args={[0.3, 16, 12]} /><meshBasicMaterial color="#ffffff" side={THREE.BackSide} transparent opacity={k} depthTest={false} depthWrite={false} fog={false} /></mesh>;

// ---------------------------------------------------------------- worlds
const Sky: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => <><SkyDome cam={cam} /><SkyTown t={t} /><CloudSea t={t} /><Balloons t={t} /></>;
const Below: React.FC<{t: number; cam: THREE.Vector3; bars?: number; chains?: number; squash?: number}> = ({t, cam, bars = 1, chains = 1, squash = 0}) =>
  <><BelowDome cam={cam} /><BelowTown /><CloudCeiling t={t} /><CagedIslands t={t} bars={bars} chains={chains} /><Haystack p={HAY} squash={squash} /></>;

// ---------------------------------------------------------------- HOOK + WORLD (first 15 s)
const STREET: Walk[] = [
  {who: SKY_FOLK[0], a: [-30, 1.4], b: [30, 1.4], t0: -8, v: 1.1}, {who: SKY_FOLK[3], a: [26, -1.5], b: [-30, -1.5], t0: -6, v: 1.0}, {who: SKY_KIDS[0], a: [-28, 0.6], b: [30, 0.6], t0: -4, v: 1.5, run: true},
  {who: SKY_FOLK[5], a: [-20, -0.9], b: [30, -0.9], t0: -9, v: 0.8}, {who: SKY_KIDS[4], a: [30, 1.9], b: [-30, 1.9], t0: -7, v: 1.3}, {who: SKY_FOLK[8], a: [30, -2.0], b: [-30, -2.0], t0: -14, v: 1.1},
  {who: SKY_FOLK[1], a: [-30, -1.2], b: [30, -1.2], t0: -18, v: 1.05}, {who: SKY_KIDS[7], a: [-30, 1.0], b: [30, 1.0], t0: -12, v: 1.4, run: true}];
const streetFolk = (t: number, skip: string[] = []) => STREET.filter((w) => !skip.includes(w.who)).map((w) => walker({...w, y: 0.06}, t));
const ballAt = (t: number): V3 => { const t0 = R0('h_edge'), u = t - t0, r0 = rimR(MAIN, BALL_TH) - 9, rr = r0 + u * 3.2, rim = rimR(MAIN, BALL_TH);
  const fall = Math.max(0, (rr - rim) / 3.2), y = 0.15 - 4.9 * fall * fall;
  return [Math.cos(BALL_TH) * rr, y, Math.sin(BALL_TH) * rr]; };
const BALLTEX = (() => { if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d')!;
  ['#e0453a', '#ffffff', '#f2c230', '#ffffff', '#3a7bd5', '#ffffff'].forEach((col, i) => { g.fillStyle = col; g.fillRect(i * 256 / 6, 0, 256 / 6 + 1, 128); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const Ball: React.FC<{p: V3; t: number; r?: number}> = ({p, t, r = 0.22}) => <mesh position={[p[0], p[1] + r * 0.32, p[2]]} rotation={[t * 7, 0.6, 0]} castShadow><sphereGeometry args={[r, 24, 16]} /><meshStandardMaterial map={BALLTEX} roughness={0.4} /></mesh>;
const chaser = (t: number): RobloxP => { const t0 = R0('h_edge'), r0 = rimR(MAIN, BALL_TH) - 11, stop = rimR(MAIN, BALL_TH) - 2.0, rr = Math.min(stop, r0 + Math.max(0, t - t0 - 0.2) * 3.0), run = rr < stop - 0.05;
  const ry = Math.atan2(Math.cos(BALL_TH), Math.sin(BALL_TH));
  return {who: SKY_KIDS[2], p: [Math.cos(BALL_TH) * rr, 0, Math.sin(BALL_TH) * rr], ry, walk: rr / 0.95, stepLen: 0.95, stride: run ? 1.45 : 0, run: run ? 1 : 0, expr: run ? 'smile' : 'scared', t, blink: true,
    hands: run ? undefined : {l: [0.13, 1.3, 0.22], r: [-0.13, 1.3, 0.22], k: sm((t - t0 - 2.9) / 0.3)}}; };
const bakerAt = (t: number): RobloxP => { const b = bakery(t), ry = Math.atan2(-b[0], -b[2]), c = Math.cos(ry), s = Math.sin(ry), lx = 0.5, lz = 2.0;
  return {who: BAKER, p: [b[0] + lx * c + lz * s, b[1], b[2] - lx * s + lz * c], ry, t, expr: 'laugh', blink: true, wave: t > R0('w_bread') ? 0 : sm((t - 8.2) / 0.3), waveT: t}; };
const loafAt = (t: number): V3 | null => { const t0 = R0('w_bread') + 0.25, u = (t - t0) / 0.75; if (u < 0) return null; const b = bakerAt(t0), A: V3 = [b.p[0], b.p[1] + 1.35, b.p[2]], L = rimPt(MAIN, LADY_TH, 2.1, 1.2), k = Math.min(1, u);
  return [A[0] + (L[0] - A[0]) * k, A[1] + (L[1] - A[1]) * k + 2.2 * Math.sin(k * PI), A[2] + (L[2] - A[2]) * k]; };
const lady = (t: number): RobloxP => { const p = rimPt(MAIN, LADY_TH, 2.3), ry = Math.atan2(Math.cos(LADY_TH), Math.sin(LADY_TH)), c = sm((t - R0('w_bread') - 0.7) / 0.3);
  return {who: SKY_FOLK[1], p, ry, t, expr: c > 0.5 ? 'laugh' : 'smile', blink: true, hands: {l: [0.2, 1.25, 0.42], r: [-0.2, 1.25, 0.42], k: 0.3 + 0.7 * c}}; };
const BRIDGE_FOLK = (t: number): RobloxP[] => [[0.1, 1, 0.35, SKY_FOLK[6]], [0.9, -1, 0.3, SKY_KIDS[5]], [0.25, 1, 0.42, SKY_KIDS[3]], [0.7, -1, 0.28, SKY_FOLK[9]]].map(([u0, dir, v, who]) => {
  const u = cl((u0 as number) + (dir as number) * (v as number) * (t - 6.45) / 22, 0.02, 0.98), p = bridgePt(u, (dir as number) * -0.35, 0, 0.04);
  return {who: who as string, p, ry: BRIDGE_RY + ((dir as number) < 0 ? PI : 0), walk: u * 22 / 0.5, stepLen: 0.5, stride: 1, t, expr: 'smile', blink: true} as RobloxP; });
// kids on the zip rope to school (hang under a trolley)
const zipKid = (who: string, u: number, t: number): {c: RobloxP; top: V3} => { const top = zipPt(u), nx = zipPt(u + 0.01), ry = Math.atan2(nx[0] - top[0], nx[2] - top[2]);
  // v2: the kid hangs from a T-bar on two cords under the trolley, arms straight up, legs swinging; a little sway along the rope
  const sw = 0.06 * Math.sin(t * 2.6), lx = Math.cos(ry), lz = -Math.sin(ry), fx = Math.sin(ry) * sw, fz = Math.cos(ry) * sw, by = top[1] - ZIP_BAR;   // sway sw (rad) swings bar + kid forward
  return {top, c: {who, p: [top[0] + fx * 2.0, top[1] - 2.0, top[2] + fz * 2.0], ry, t, expr: 'laugh', blink: true, walk: t * 1.1, stride: 0.55, stepLen: 0.5, wave: 0, nod: -0.15,
    hands: {l: [top[0] + lx * 0.2 + fx * ZIP_BAR, by, top[2] + lz * 0.2 + fz * ZIP_BAR], r: [top[0] - lx * 0.2 + fx * ZIP_BAR, by, top[2] - lz * 0.2 + fz * ZIP_BAR], space: 'world', k: 1}}}; };
const ZIP_BAR = 0.45;
const Trolley: React.FC<{p: V3; ry: number; t?: number}> = ({p, ry, t = 0}) => { const sw = 0.06 * Math.sin(t * 2.6);
  return <group position={p} rotation={[0, ry, 0]}>
  <mesh position={[0, 0.06, 0]}><boxGeometry args={[0.16, 0.18, 0.32]} /><meshStandardMaterial color="#e0453a" roughness={0.5} /></mesh>
  <mesh position={[0, 0.02, 0.1]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.05, 0.05, 0.2, 10]} /><meshStandardMaterial color="#3a3a40" metalness={0.6} roughness={0.35} /></mesh>
  <mesh position={[0, 0.02, -0.1]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.05, 0.05, 0.2, 10]} /><meshStandardMaterial color="#3a3a40" metalness={0.6} roughness={0.35} /></mesh>
  <group rotation={[-sw, 0, 0]}>
    {[-1, 1].map((x, i) => <mesh key={i} position={[x * 0.14, -ZIP_BAR / 2, 0]} rotation={[0, 0, x * 0.4]}><cylinderGeometry args={[0.012, 0.012, ZIP_BAR * 1.08, 5]} /><meshStandardMaterial color="#d9c08a" roughness={0.9} /></mesh>)}
    <mesh position={[0, -ZIP_BAR, 0]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.03, 0.03, 0.56, 8]} /><meshStandardMaterial color="#f2c12e" roughness={0.45} /></mesh></group></group>; };
// grandma's tiny island: her door, the roof ridge for the dog
export const GR = (() => { const [x, y, z] = GRANNY.c, cz = z + 0.2, ry = Math.atan2(-x, -z) + PI, f: [number, number] = [-Math.sin(ry), -Math.cos(ry)], lx: [number, number] = [Math.cos(ry), -Math.sin(ry)];
  return {door: [x + f[0] * 2.05, y, cz + f[1] * 2.05] as V3, fry: Math.atan2(f[0], f[1]), ridge: [x + lx[0] * 0.5, y + 0.35 + 2.8 + 2.4 - 0.02, cz + lx[1] * 0.5] as V3, dry: Math.atan2(lx[0], lx[1])}; })();
// the lookout: the rule, people who never look, the man who looks, the man who falls
const rimWalk = (who: string, th0: number, inset: number, v: number, t0: number, t: number, extra: Partial<RobloxP> = {}): RobloxP => {
  const r = rimR(MAIN, th0) - inset, th = th0 - (t - t0) * v / r, p = rimPt(MAIN, th, inset), dir = [Math.sin(th), -Math.cos(th)];
  return {who, p: [p[0], 0, p[2]], ry: Math.atan2(dir[0], dir[1]), walk: (t - t0) * v / 0.5, stepLen: 0.5, stride: 1, t, blink: true, expr: 'neutral', ...extra}; };
const fallerAt = (t: number): {c: RobloxP; pitch: number} => { const th = LOOK_TH + 0.07, n = [Math.cos(th), Math.sin(th)], t0 = 20.15, u = t - t0;
  const look = sm((t - 18.6) / 0.6), lean = 0.35 * look + 0.5 * sm(u / 0.35);
  if (u < 0.35) return {c: {who: FALLER, p: FALLER_P, ry: LOOK_RY, t, blink: false, expr: t > 19.0 ? 'wow' : 'neutral', look: t < 18.4 ? -0.6 * Math.sin((t - 17.9) * 6) : 0, nod: 0.55 * look,
    hands: {l: [0.25, 0.95, 0.35], r: [-0.25, 0.95, 0.35], k: look}}, pitch: lean};
  const k = sm((u - 0.35) / 0.5), out = 1.9 * k, drop = u > 0.85 ? 0.5 * 9.8 * (u - 0.85) ** 2 : 0, pitch = lean + 1.3 * k + (u > 0.85 ? (u - 0.85) * 3.2 : 0);
  const p: V3 = [FALLER_P[0] + n[0] * out, FALLER_P[1] + 0.5 * Math.sin(k * PI) - drop, FALLER_P[2] + n[1] * out];
  return {c: {who: FALLER, p, ry: LOOK_RY, t, expr: 'scared', blink: false, hands: {l: [0.4, 1.7, 0.2], r: [-0.4, 1.7, 0.2], k: k}}, pitch}; };
const gaspers = (t: number): RobloxP[] => { const run = sm((t - 20.4) / 0.2);
  return ([[SKY_FOLK[2], LOOK_TH - 0.13, 4.5], [SKY_FOLK[7], LOOK_TH + 0.2, 4.2], [SKY_KIDS[6], LOOK_TH + 0.02, 6.0]] as [string, number, number][]).map(([who, th, ins], i) => {
    const a = rimPt(MAIN, th, ins + 2.2), b = rimPt(MAIN, th, 2.2), k = sm((t - 20.4 - i * 0.12) / 0.9), p: V3 = [lerp(a[0], b[0], k), 0, lerp(a[2], b[2], k)], hy = who === SKY_KIDS[6] ? 1.05 : 1.25, moving = k > 0 && k < 1;
    return {who, p, ry: Math.atan2(Math.cos(th), Math.sin(th)), t, blink: true, expr: run > 0.5 ? 'scared' : 'smile', walk: k * ins / 0.9, stepLen: 0.9, stride: moving ? 1.4 : 0, run: moving ? 1 : 0,
      hands: run > 0.5 ? {l: [0.12, hy, 0.25], r: [-0.12, hy, 0.25], k: sm((t - 20.9 - i * 0.1) / 0.3)} : undefined} as RobloxP; }); };

// ---------------------------------------------------------------- KAI on the street
const kaiStreet = (t: number, x: number, ry: number, o: Partial<RobloxP> = {}): RobloxP => ({who: KAI, p: [x, 0.06, KAI_Z], ry, t, blink: true, expr: 'smile', ...o});
const tripAt = (t: number) => { const t0 = R0('k_trip'), u = t - t0, xw = 2 + Math.min(u, 0.62) * 1.4, pitch = PI / 2 * sm((u - 0.62) / 0.42) ** 1.6, slide = 0.5 * sm((u - 0.62) / 0.5);
  return {c: kaiStreet(t, xw + slide, PI / 2, {walk: xw / 0.5, stepLen: 0.5, stride: 1 - sm((u - 0.6) / 0.2), expr: u > 0.62 ? 'scared' : 'grin', hands: u > 0.7 ? {l: [0.25, 1.0, 0.45], r: [-0.25, 1.0, 0.45], k: sm((u - 0.7) / 0.2)} : undefined}), pitch: pitch * 0.96}; };
const laughers = (t: number, x: number, kids = [SKY_KIDS[1], SKY_KIDS[8]]): RobloxP[] => kids.map((who, i) => { const p: V3 = [x + (i ? 2.6 : -0.6), 0.06, -1.2 - i * 0.5];
  return {who, p, ry: yawTo(p, [x + 1.2, KAI_Z]), t, blink: true, expr: 'laugh', hands: i ? {r: [-0.2, 1.25, 0.55], k: 1} : {l: [0.15, 0.85, 0.15], r: [-0.15, 0.85, 0.15], k: 1}, nod: 0.1 * Math.sin(t * 16)} as RobloxP; });

// ---------------------------------------------------------------- the BRIDGE incident
const leftRail = (u: number, t: number): V3 => bridgePt(u, -1.05, swayAt(t) * 1.15, 1.05);
const bridgeKids = (t: number): RobloxP[] => ([[0.08, SKY_KIDS[3], 0.3], [0.16, SKY_KIDS[5], -0.3], [-0.08, SKY_KIDS[9], -0.25]] as [number, string, number][]).map(([du, who, side]) => {
  const u = kaiU(t) + du, p = deckPt(u, t, side), grab = sm((t - 39.15 - Math.abs(du) * 3) / 0.3), w = windAt(t);
  const hl = side > 0 ? railPt(u - 0.01, t) : leftRail(u - 0.01, t), hr = side > 0 ? railPt(u + 0.01, t) : leftRail(u + 0.01, t);
  return {who, p, ry: BRIDGE_RY, t, blink: true, expr: w > 0.3 ? 'scared' : 'smile', walk: u * 24 / 0.5, stepLen: 0.5, stride: 1 - sm((t - 38.1) / 0.3), lean: 0.12 * w,
    hands: grab > 0 ? {l: hl, r: hr, space: 'world', k: grab} : undefined} as RobloxP; });
const kaiBridge = (t: number): {c: RobloxP; pitch: number; h: V3; hang: boolean} => {
  const u = kaiU(t), d = deckPt(u, t), ryN = Math.atan2(BN[0], BN[1]), w = windAt(t);
  if (t < 41.03) { const grab = sm((t - 39.4) / 0.4) * (1 - sm((t - 40.9) / 0.12));
    const c: RobloxP = {who: KAI, p: d, ry: BRIDGE_RY, t, blink: true, expr: w > 0.3 ? 'worried' : 'smile', walk: u * 24 / 0.5, stepLen: 0.5, stride: 1 - sm((t - 38.1) / 0.3), look: t > 40.5 ? -0.3 : 0, nod: t > 40.5 ? 0.35 : 0,
      hands: grab > 0 ? {l: leftRail(u - 0.012, t), r: leftRail(u + 0.012, t), space: 'world', k: grab} : undefined};
    return {c, pitch: 0, h: harnessPt(d, BRIDGE_RY), hang: false}; }
  const v = (t - 41.03) / 0.8, turn = sm(v / 0.25), dyaw = ((ryN - BRIDGE_RY + 3 * PI) % (2 * PI)) - PI, ry = BRIDGE_RY + dyaw * turn;
  if (t < 41.86) { const pitch = 1.25 * sm(v / 0.45) * (1 - 0.8 * sm((v - 0.7) / 0.3)), out = 1.75 * sm((v - 0.3) / 0.55), drop = 2.45 * sm((v - 0.45) / 0.55);
    const p: V3 = [d[0] + BN[0] * out, d[1] - drop, d[2] + BN[1] * out];
    return {c: {who: KAI, p, ry, t, expr: 'scared', blink: false, hands: {l: [0.3, 1.1, 0.5], r: [-0.3, 1.1, 0.5], k: sm(v / 0.4)}}, pitch, h: harnessPt(p, ry, 1, pitch), hang: false}; }
  const p = hangPt(t), sw = 0.12 * Math.sin((t - 41.86) * 4.2), fall = t > SNAP[2] + 0.05, hold: V3 = [p[0], p[1] + 1.55, p[2]];
  return {c: {who: KAI, p, ry: ryN + PI + sw, t, expr: 'scared', blink: false, walk: fall ? t * 5 : t * 2.2, stride: fall ? 0.9 : 0.4, stepLen: 0.5,
    hands: fall ? {l: [0.45, 1.75, 0.2], r: [-0.45, 1.75, 0.2], k: 1} : {l: hold, r: hold, space: 'world', k: 1}}, pitch: fall ? Math.min(1.2, (t - SNAP[2]) * 0.8) : 0.1, h: [p[0], p[1] + 0.66, p[2]], hang: true}; };
/** the three ropes: clipped on the hand rope (side +1); each snaps at SNAP[i] into two flailing halves */
const BridgeRopes: React.FC<{t: number; h: V3}> = ({t, h}) => { const u = kaiU(t);
  return <>{[-0.022, 0, 0.022].map((du, i) => { const a = railPt(u + du, t), s = SNAP[i];
    if (t < s) return <Cord key={i} a={a} b={h} col={ROPE_COL[i]} sag={t > 41.86 ? 0.0 : 0.25} t={t} />;
    const k = sm((t - s) / 0.25), mid: V3 = [lerp(a[0], h[0], 0.5), lerp(a[1], h[1], 0.5), lerp(a[2], h[2], 0.5)];
    const top: V3 = [a[0] + (mid[0] - a[0]) * 0.6, a[1] - 1.1 * k - (1 - k) * (a[1] - mid[1]) * 0.6, a[2] + (mid[2] - a[2]) * 0.6 + 0.3 * Math.sin((t - s) * 18) * (1 - k * 0.6)];
    const bot: V3 = [h[0] + 0.35 * Math.sin((t - s) * 15), h[1] - 0.9 * k + 0.6 * (1 - k), h[2] + 0.35 * Math.cos((t - s) * 13)];
    return <React.Fragment key={i}><Cord a={a} b={top} col={ROPE_COL[i]} sag={0.05} wob={0.08} t={t} /><Cord a={h} b={bot} col={ROPE_COL[i]} sag={0.05} wob={0.1} t={t} />
      <Puff c={mid} k={(t - s) / 0.45} s={0.18} col="#e8d8b8" n={8} /></React.Fragment>; })}</>; };
const bridgeSet = (t: number, cam: THREE.Vector3) => { const kb = kaiBridge(t), w = windAt(t);
  return <><Sky t={t} cam={cam} /><RopeBridge t={t} sway={swayAt(t)} wind={w} /><Folk c={bridgeKids(t)} /><Tilt c={kb.c} pitch={kb.pitch} pivot={kb.hang ? 1.55 : 0} />
    <Harness p={kb.c.p} ry={kb.c.ry} pitch={kb.hang ? 0 : kb.pitch} />{t < SNAP[2] + 1.2 && <BridgeRopes t={t} h={kb.h} />}
    <Streaks c={deckPt(kaiU(t), t)} t={t} k={w} dir={BN} /></>; };

// ---------------------------------------------------------------- the FALL through the clouds
const fallKai = (t: number, o: Partial<RobloxP> = {}): RobloxP => ({who: KAI, p: FALLP, ry: 0.4 + 0.18 * Math.sin(t * 0.9), t, blink: false, expr: 'scared', walk: t * 4.5, stride: 0.8, stepLen: 0.5,
  hands: {l: [0.5, 1.6 + 0.1 * Math.sin(t * 7), 0.15], r: [-0.5, 1.6 + 0.1 * Math.cos(t * 6), 0.15], k: 1}, ...o});
const FallSet: React.FC<{t: number; c: RobloxP; cam: THREE.Vector3}> = ({t, c, cam}) => <><CloudRush c={[c.p[0], c.p[1] + 1, c.p[2]]} rise={t * 34} n={200} r={16} h={90} cam={cam} /><CloudRush c={[c.p[0], c.p[1] + 1, c.p[2]]} rise={t * 22 + 40} n={60} r={5} h={50} dense={0.6} cam={cam} />
  <Tilt c={c} pitch={0.25} pivot={0.8} /><Harness p={c.p} ry={c.ry} />
  {[0, 1, 2].map((i) => <Cord key={i} a={harnessPt(c.p, c.ry)} b={[c.p[0] + Math.sin(i * 2.1 + t * 3) * 0.6, c.p[1] + 1.9 + i * 0.2, c.p[2] + Math.cos(i * 2.1 + t * 3) * 0.6]} col={ROPE_COL[i]} sag={0.1} wob={0.12} t={t} />)}</>;

// ---------------------------------------------------------------- BELOW: the landing, Grandpa, everyone who fell
const squashAt = (t: number) => t < T_LAND ? 0 : sm((t - T_LAND) / 0.06) * (1 - 0.75 * sm((t - T_LAND - 0.12) / 0.4));
const GLEN = Math.hypot(GHAY1[0] - GHAY0[0], GHAY1[2] - GHAY0[2]);
const grandpaHay = (t: number): RobloxP => { const d = cl((t - 55.3) * 1.15, 0, GLEN), u = d / GLEN, p: V3 = [lerp(GHAY0[0], GHAY1[0], u), 0, lerp(GHAY0[2], GHAY1[2], u)], hand = sm((t - 56.3) / 0.4);
  return {who: GRANDPA, p, ry: yawTo(p, KHAY), t, blink: true, expr: 'smile', walk: d / 0.48, stepLen: 0.48, stride: sm(d / 0.4) * sm((GLEN - d) / 0.4), talk: talkAt(t, 57.27, 58.28),
    hands: hand > 0 ? {r: [-0.12, 1.0, 0.55], k: hand} : undefined, nod: 0.18}; };
const kaiHay = (t: number): RobloxP => ({who: KAI, p: KHAY, ry: yawTo(KHAY, GHAY1), t, blink: t > 55.2, expr: t < 56.4 ? 'scared' : t < 58.5 ? 'worried' : 'wow', sit: 1, sitFix: true,
  hands: t > 58.9 ? {l: [0.12, 0.75, 0.32], r: [-0.12, 0.75, 0.32], k: sm((t - 58.9) / 0.3)} : undefined, nod: t < 57.3 ? 0.15 : -0.1});
const KAI_RY_B = yawTo(KB, [(CROWD[0][0] + CROWD[3][0]) / 2, (CROWD[0][1] + CROWD[3][1]) / 2]);
const CAGE_RY = yawTo(KB, [UPM.c[0], UPM.c[2]]);
const kaiB = (t: number, o: Partial<RobloxP> = {}): RobloxP => ({who: KAI, p: KB, ry: KAI_RY_B, t, blink: true, expr: 'wow', ...o});
const grandpaB = (t: number, o: Partial<RobloxP> = {}): RobloxP => ({who: GRANDPA, p: GB, ry: yawTo(GB, KB), t, blink: true, expr: 'smile', ...o});
const CROWD_WHO = [BELOW_FOLK[0], FALLER, BELOW_KIDS[0], BELOW_FOLK[3], BELOW_FOLK[5], BELOW_KIDS[2], BELOW_FOLK[6], BELOW_FOLK[8]];
const crowd = (t: number, o: {wave?: boolean; up?: number} = {}): RobloxP[] => CROWD.map(([x, z], i) => {
  const L = 9 + (i % 3) * 1.5, t0 = 58.6 + (i % 4) * 0.15, d = cl((t - t0) * 1.3, 0, L), p: V3 = [x, 0, z - (L - d)], ry = d < L - 0.3 ? 0 : yawTo([x, z], KB);
  const wv = o.wave || i % 2 === 0 ? sm((t - 59.6 - i * 0.1) / 0.3) : 0, up = o.up ?? 0;
  return {who: CROWD_WHO[i], p, ry, t, blink: true, expr: i % 3 === 0 ? 'laugh' : 'grin', walk: d / 0.5, stepLen: 0.5, stride: sm(d / 0.4) * sm((L - d) / 0.4), wave: wv, waveT: t + i, nod: -0.8 * up} as RobloxP; });
const BELOW_STREET: Walk[] = [
  {who: BELOW_FOLK[1], a: [X0 - 40, 6.2], b: [X0 + 40, 6.2], t0: 48, v: 1.0}, {who: BELOW_FOLK[2], a: [X0 + 30, -6.2], b: [X0 - 40, -6.2], t0: 47, v: 0.8}, {who: BELOW_KIDS[3], a: [X0 - 30, 1.0], b: [X0 + 40, 1.0], t0: 49, v: 1.6, run: true},
  {who: BELOW_FOLK[4], a: [X0 + 10, -36.6], b: [X0 - 40, -36.6], t0: 46, v: 1.0}, {who: BELOW_FOLK[7], a: [X0 - 30, -37.6], b: [X0 + 40, -37.6], t0: 44, v: 1.1}, {who: BELOW_FOLK[9], a: [X0 - 2, 22], b: [X0 - 2, -22], t0: 48, v: 0.9},
  {who: BELOW_KIDS[4], a: [X0 + 1.2, -24], b: [X0 + 1.2, 24], t0: 49, v: 1.5, run: true}, {who: BELOW_KIDS[7], a: [X0 + 20, -1.3], b: [X0 - 40, -1.3], t0: 46, v: 1.4, run: true}];
const belowFolk = (t: number) => BELOW_STREET.map((w) => walker({...w, y: 0.06}, t));
const picnic = (t: number): RobloxP[] => ([[X0 - 10, -14, BELOW_FOLK[4]], [X0 - 21, -6, BELOW_FOLK[2]], [X0 - 4, -22, BELOW_FOLK[9]], [X0 - 8.8, -13.2, BELOW_KIDS[6]]] as [number, number, string][]).map(([x, z, who], i) =>
  ({who, p: [x + 0.3, 0.04, z + 0.2] as V3, ry: i * 1.7, sit: 1, sitFix: true, t, blink: true, expr: 'laugh', nod: 0.05 * Math.sin(t * 11 + i)} as RobloxP));
const fieldBall = (t: number): V3 => { const a = (t - 52) * 1.6; return [FIELD[0] + 5 * Math.sin(a), 0.06 + Math.abs(Math.sin(a * 3)) * 0.5, FIELD[2] + 2.2 * Math.sin(a * 2.1)]; };
const fieldKids = (t: number): RobloxP[] => { const b = fieldBall(t);
  return [0, 1, 2, 3, 5].map((k, i) => { const a = i / 5 * 2 * PI + t * 0.4, p: V3 = [b[0] + Math.cos(a) * (2 + i * 0.7), 0, b[2] + Math.sin(a) * (1.5 + i * 0.4)];
    return {who: BELOW_KIDS[k], p, ry: yawTo(p, b), t, blink: true, expr: 'laugh', walk: t * 3.2 + i, stepLen: 0.95, stride: 1.4, run: 0.8} as RobloxP; }); };

// ---------------------------------------------------------------- the ENDING: the sister at the edge
const sisAt = (t: number): RobloxP => { const lean = sm((t - 72.8) / 0.6) * 0.22 + sm((t - 77.3) / 0.7) * 0.16, glance = t > 75.4 && t < 76.9 ? sm((t - 75.4) / 0.3) * (1 - sm((t - 76.6) / 0.3)) : 0;
  const climb = sm((t - 80.6) / 0.5);
  return {who: SIS, p: [SIS_P[0], 0.5 + 0.45 * climb, SIS_P[2]], ry: SIS_RY, t, blink: t < 73.3 || t > 78.5, expr: t > 79.8 ? 'grin' : 'wow', nod: 0.6 * sm((t - 72.7) / 0.5) * (1 - 0.4 * glance) - 0.4 * climb, look: -0.9 * glance, lean: lean * (1 - climb),
    hands: {l: [0.2, 0.46 + 0.3 * climb, 0.3], r: [-0.2, 0.46 + 0.3 * climb, 0.3], k: 1 - 0.3 * climb}}; };
const sisUp = (t: number): RobloxP => { const dx = UPM.c[0] - MAIN.c[0], dy = UPM.c[1] - MAIN.c[1], dz = UPM.c[2] - MAIN.c[2], s = sisAt(t); return {...s, p: [s.p[0] + dx, s.p[1] + dy, s.p[2] + dz]}; };

// ================================================================ the set
export const SetBefore: React.FC<P> = ({f, cam}) => {
  const sh = shotAt(f), t = f / 30, n = sh.name;
  switch (n) {
    // ---- HOOK
    case 'h_sky': case 'h_islands': return <><Sky t={t} cam={cam} /><RopeBridge t={t} /><BakeryIsland p={bakery(t)} /><Folk c={streetFolk(t)} /></>;
    case 'h_clouds': return <><Sky t={t} cam={cam} /><RopeBridge t={t} /></>;
    case 'h_edge': { const b = ballAt(t); return <><Sky t={t} cam={cam} /><Ball p={b} t={t} /><Folk c={[chaser(t)]} /></>; }
    case 'h_never': { const u = t - R0('h_never'), y = -20 - 4.9 * ((u + 0.75) ** 2 - 0.5625), rr = rimR(MAIN, BALL_TH) + 5, b: V3 = [Math.cos(BALL_TH) * rr, y, Math.sin(BALL_TH) * rr], tin = R0('h_never') + Math.sqrt(18.4 / 4.9 + 0.5625) - 0.75;
      return <><Sky t={t} cam={cam} />{y > -38.6 && <Ball p={b} t={t} />}<Puff c={[b[0], -38.4, b[2]]} k={(t - tin) / 1.3} s={1.7} col="#d2dce8" n={18} /></>; }
    // ---- WORLD
    case 'w_bridges': return <><Sky t={t} cam={cam} /><RopeBridge t={t} sway={0.05 * Math.sin(t * 1.3)} /><Folk c={BRIDGE_FOLK(t)} /></>;
    case 'w_bakery': case 'w_bread': { const l = loafAt(t);
      return <><Sky t={t} cam={cam} /><BakeryIsland p={bakery(t)} /><Folk c={[bakerAt(t), lady(t)]} />
        {l && <mesh position={l} rotation={[t * 7, t * 3, 0]} castShadow><capsuleGeometry args={[0.1, 0.3, 4, 8]} /><meshStandardMaterial color="#c8843a" roughness={0.7} /></mesh>}</>; }
    case 'w_rope': { const u0 = R0('w_rope'), a = zipKid(SKY_KIDS[4], 0.3 + (t - u0) * 0.06, t), b = zipKid(SKY_KIDS[0], 0.235 + (t - u0) * 0.06, t + 0.5);
      return <><Sky t={t} cam={cam} /><RopeBridge t={t} />{[a, b].map((k, i) => <React.Fragment key={i}><Trolley p={k.top} ry={k.c.ry} t={t + i * 0.5} /><Roblox c={k.c} /></React.Fragment>)}</>; }
    case 'w_grandma': case 'w_dog': return <><Sky t={t} cam={cam} /><Dog p={GR.ridge} ry={GR.dry} t={t} />
      <Folk c={[{who: GRANDMA, p: GR.door, ry: GR.fry, t, blink: true, expr: 'laugh', wave: sm((t - 12.0) / 0.4), waveT: t}]} /></>;
    // ---- THE RULE
    case 'r_sign': return <><Sky t={t} cam={cam} /><Folk c={[rimWalk(SKY_FOLK[4], LOOK_TH + 0.32, 4.6, 1.0, 14.6, t), rimWalk(SKY_FOLK[9], LOOK_TH + 0.2, 5.4, 0.9, 14.4, t, {expr: 'smile'})]} /></>;
    case 'r_edge': { const mom = rimWalk(SKY_FOLK[3], LOOK_TH + 0.18, 3.6, 0.95, 16.2, t), kid = rimWalk(SKY_KIDS[1], LOOK_TH + 0.2, 2.9, 0.95, 16.2, t, {expr: 'worried', nod: 0.15}), cover = sm((t - 16.7) / 0.35);
      mom.hands = {r: [kid.p[0], 1.27, kid.p[2]], space: 'world', k: cover}; mom.look = -0.4 * cover;
      return <><Sky t={t} cam={cam} /><Folk c={[mom, kid, rimWalk(SKY_FOLK[0], LOOK_TH - 0.02, 3.4, 1.1, 15.4, t, {look: 0.5})]} /></>; }
    case 'r_year': case 'r_falls': { const fa = fallerAt(t);
      return <><Sky t={t} cam={cam} /><Tilt c={fa.c} pitch={fa.pitch} /><Folk c={n === 'r_falls' ? gaspers(t) : [rimWalk(SKY_FOLK[2], LOOK_TH - 0.16, 5.5, 0.9, 16, t)]} /></>; }
    // ---- KAI
    case 'k_me': { const c = kaiStreet(t, 6, 1.25, {expr: 'grin', wave: sm((t - R0('k_me') - 0.05) / 0.25), waveT: t});
      return <><Sky t={t} cam={cam} /><StreetKai c={c} t={t} /><Folk c={streetFolk(t, [SKY_KIDS[4], SKY_FOLK[0]])} /></>; }
    case 'k_trip': { const tr = tripAt(t); return <><Sky t={t} cam={cam} /><StreetKai c={tr.c} pitch={tr.pitch} t={t} /><Folk c={streetFolk(t, [SKY_KIDS[4], SKY_FOLK[0]])} /></>; }
    case 'k_nothing': { const u = t - R0('k_nothing'), lift = sm((u - 0.5) / 0.4) * 0.25, c = kaiStreet(t, 3.4, PI / 2, {expr: 'sad', nod: -0.5 * lift, hands: {l: [0.25, 1.0, 0.5], r: [-0.25, 1.0, 0.5], k: 1}});
      return <><Sky t={t} cam={cam} /><StreetKai c={c} pitch={PI / 2 * 0.96 - lift} t={t} /><Folk c={laughers(t, 3.4)} /></>; }
    case 'k_ropes': { const u = t - R0('k_ropes'), c = kaiStreet(t, 3.6, 1.35, {expr: 'smile', look: -0.2, nod: -0.35, hands: {r: [3.6, 1.62, KAI_Z + 0.15], space: 'world', k: sm(u / 0.4)}});
      return <><Sky t={t} cam={cam} /><StreetKai c={c} t={t} /><Folk c={streetFolk(t, [SKY_KIDS[4], SKY_FOLK[0]])} /></>; }
    case 'k_ropes2': { const u = t - R0('k_ropes2'), x = 8 - u * 1.1, c = kaiStreet(t, x, -PI / 2, {walk: (8 - x) / 0.5, stepLen: 0.5, stride: 1, expr: 'grin'});
      return <><Sky t={t} cam={cam} /><StreetKai c={c} t={t} /><Folk c={[...streetFolk(t, [SKY_KIDS[4], SKY_FOLK[0]]), {who: SKY_FOLK[6], p: [0.5, 0.06, -2.4], ry: 0.4, t, blink: true, expr: 'laugh', wave: 1, waveT: t}]} /></>; }
    // ---- GRANDPA (ten years ago)
    case 'g_grandpa': { const u = t - R0('g_grandpa'), up = sm((u - 1.0) / 0.6), hand: V3 = [-11.2, 0.5 + 0.35 * up, KAI_Z + 0.1];
      const kid = kaiStreet(t, -12, PI / 2, {who: KAI_SMALL, expr: up > 0.3 ? 'smile' : 'sad', nod: -0.4, hands: {r: hand, space: 'world', k: 1}});
      const gp: RobloxP = {who: GRANDPA, p: [-10.3, 0.06, KAI_Z - 0.5], ry: -PI / 2 + 0.35, t, blink: true, expr: 'smile', nod: 0.5, lean: 0.35, hands: {r: hand, space: 'world', k: sm(u / 0.4)}};
      return <><Sky t={t} cam={cam} /><StreetKai c={kid} pitch={PI / 2 * 0.96 * (1 - up)} small t={t} /><Folk c={[gp, ...laughers(t, -13.2, [SKY_KIDS[0], SKY_KIDS[7]])]} /></>; }
    case 'g_fell': case 'g_told': case 'g_line': case 'g_eyes': {
      const g0 = rimPt(MAIN, LOOK_TH + 0.04, 2.4), k0 = rimPt(MAIN, LOOK_TH + 0.04 + 0.032, 2.3), told = n !== 'g_fell', turn = told ? 1 : sm((t - 30.9) / 0.4);
      const eyes = n === 'g_eyes' ? sm((t - 34.62) / 0.3) : 0;
      const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), gTo = wrap(yawTo(g0, k0) - 0.35 - LOOK_RY), kTo = wrap(yawTo(k0, g0) + 0.35 - LOOK_RY);   // face each other, 3/4 to the camera
      const gp: RobloxP = {who: GRANDPA, p: g0, ry: LOOK_RY + gTo * turn, t, blink: true, expr: told ? 'smile' : 'neutral', nod: told ? 0.22 : 0.1, lean: told ? 0.12 : 0, talk: talkAt(t, 32.14, 35.62),
        hands: told ? {l: eyes > 0 ? [0.3, 1.5, 0.26] : [0.18, 0.95, 0.38], r: [-0.25, 0.85, 0.4], k: eyes > 0 ? eyes : 0.6} : {l: [0.35, 0.8, 0.15], k: 0.6}};
      const kd: RobloxP = {who: KAI_SMALL, p: k0, ry: LOOK_RY + kTo * turn, t, blink: true, expr: told ? 'wow' : 'smile', nod: told ? -0.45 : 0, hands: told ? undefined : {r: [-0.32, 0.62, 0.05], k: 0.6}};
      return <><Sky t={t} cam={cam} /><Folk c={[gp, kd]} /></>; }
    // ---- THE INCIDENT
    case 'i_bridge': case 'i_wind': case 'i_grab': case 'i_me': case 'i_trip': case 'i_snap1': case 'i_snap2': case 'i_snap3': case 'i_all': return bridgeSet(t, cam);
    // ---- THE FALL (in the clouds)
    case 'f_fall': return <FallSet t={t} cam={cam} c={fallKai(t)} />;
    case 'f_scream': { const u = t - R0('f_scream'), cover = sm((u - 0.7) / 0.25);
      return <FallSet t={t} cam={cam} c={fallKai(t, {talk: u < 0.75 ? 0.75 : 0, hands: {l: cover > 0 ? [0.05, 1.22, 0.24] : [0.5, 1.6, 0.15], r: cover > 0 ? [-0.05, 1.22, 0.24] : [-0.5, 1.6, 0.15], k: 1}})} />; }
    case 'f_open': { const u = t - R0('f_open'); return <FallSet t={t} cam={cam} c={fallKai(t, {expr: u > 0.3 ? 'wow' : 'scared'})} />; }
    // ---- BELOW
    case 'd_under': case 'd_town': case 'd_sunny': case 'd_green': case 'd_kids': case 'd_hay': {
      const falling = t < T_LAND;
      return <><Below t={t} cam={cam} squash={squashAt(t)} bars={0} chains={0} /><Folk c={[...belowFolk(t), ...fieldKids(t), ...picnic(t)]} /><Ball p={fieldBall(t)} t={t} r={0.18} />
        {falling && <Tilt c={fallKai(t, {p: kaiDrop(t), expr: 'wow'})} pitch={0.2} pivot={0.8} />}
        {!falling && <><Roblox c={kaiHay(t)} /><Puff c={[HAY[0], 1.6, HAY[2]]} k={(t - T_LAND) / 1.1} s={1.5} col="#ecd08a" n={16} /><HayBurst c={[HAY[0], 1.8, HAY[2]]} k={(t - T_LAND) / 1.2} /></>}</>; }
    case 'd_man': case 'd_took': case 'd_grandpa':
      return <><Below t={t} cam={cam} squash={squashAt(t)} bars={0} chains={0} /><Folk c={[kaiHay(t), grandpaHay(t), ...picnic(t)]} /><HayBurst c={[HAY[0], 1.8, HAY[2]]} k={(t - T_LAND) / 1.2} /></>;
    case 'd_everyone': case 'd_free':
      return <><Below t={t} cam={cam} squash={0.25} bars={0} chains={0} /><Folk c={[kaiB(t, {expr: n === 'd_free' ? 'laugh' : 'wow'}), grandpaB(t, {expr: 'laugh', hands: {r: [-0.2, 0.95, 0.4], k: 0.3}}), ...crowd(t), ...fieldKids(t)]} /></>;
    // ---- THE TWIST
    case 't_up': { const up = sm((t - 63.1) / 0.5); return <><Below t={t} cam={cam} squash={0.25} bars={0} chains={0} /><Folk c={[kaiB(t, {expr: up > 0.5 ? 'worried' : 'laugh', nod: -0.75 * up, look: 0.5 * up}), grandpaB(t, {nod: -0.3 * up}), ...crowd(t)]} /></>; }
    case 't_sky': return <Below t={t} cam={cam} squash={0.25} bars={0} chains={0} />;
    case 't_cages': return <Below t={t} cam={cam} squash={0.25} bars={sm((t - 66.45) / 0.35)} chains={0.25 + 0.75 * sm((t - 66.9) / 0.4)} />;
    case 't_chains': return <Below t={t} cam={cam} squash={0.25} />;
    case 't_grandpa': case 't_said': case 't_out': {
      const g = grandpaB(t, {expr: n === 't_out' ? 'grin' : 'smile', talk: talkAt(t, 68.744, 69.888) + talkAt(t, 70.856, 71.504), nod: n === 't_said' ? -0.6 : 0.12, hands: n === 't_out' ? {r: [-0.25, 1.4, 0.35], k: sm((t - 70.9) / 0.3)} : undefined});
      const k = kaiB(t, {expr: n === 't_said' ? 'worried' : 'wow', nod: n === 't_said' ? -0.7 : -0.1, ry: n === 't_said' ? CAGE_RY : yawTo(KB, GB)});
      if (n === 't_said') g.ry = CAGE_RY;
      return <><Below t={t} cam={cam} squash={0.25} /><Folk c={[g, k, ...crowd(t)]} /></>; }
    // ---- THE ENDING
    case 'e_edge': return <><Below t={t} cam={cam} squash={0.25} /><Roblox c={sisUp(t)} /></>;
    case 'e_face': case 'e_sister': case 'e_rule': case 'e_never': case 'e_jump': return <><Sky t={t} cam={cam} /><Roblox c={sisAt(t)} /></>;
    case 'e_once': return <><Below t={t} cam={cam} squash={0.25} /><Folk c={[kaiB(t, {expr: 'laugh', nod: -0.7, wave: 1, waveT: t}), grandpaB(t, {nod: -0.6, wave: 1, waveT: t + 0.3, expr: 'laugh'}), ...crowd(t, {wave: true, up: 1})]} /></>;
  }
  return <><Sky t={t} cam={cam} /><RopeBridge t={t} /><Folk c={streetFolk(t)} /></>;
};
export const SetAfter: React.FC<P> = ({f, cam}) => <Fade cam={cam} k={sm((f / 30 - 81.75) / 0.7)} />;
