// 07 SKY TOWN v1 (2026-12-05) — the whole story in SKYHAVEN (floating islands above the clouds) and the town BELOW the clouds.
// One set per shot. Kai (orange hoodie) is the clumsiest kid: three safety ropes from his harness. Grandpa wears the green fishing hat.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {SkyTown, SkyDome, CloudSea, Balloons, BakeryIsland, RopeBridge, MAIN, rimPt, rimR, bridgePt, BRIDGE_RY} from '../../engine/kits/sky/sky';
import {BelowTown, BelowDome, CloudCeiling, CagedIslands, Haystack, HAY, X0} from '../../engine/kits/below/below';
import {Roblox, type RobloxP} from '../../engine/chars/roblox';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {KAI, SIS, GRANDPA, GRANDMA, BAKER, FALLER, SKY_KIDS, SKY_FOLK} from './cast';
import {WORDS, SHOT_STAGE} from './timeline';
import {BALL_TH, bakery, LADY_TH} from './places';
void SIS; void X0; void GRANDPA; void GRANDMA; void FALLER; void WORDS;

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'sky_town/voice_v1.wav', bed: null};
export const useSetData = () => useMats();
type V3 = [number, number, number];
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
const R0 = (n: string) => SHOT_STAGE[n];
const PI = Math.PI;

// ---------------------------------------------------------------- people helpers
type Walk = {who: string; a: [number, number]; b: [number, number]; t0: number; v: number; run?: boolean; expr?: RobloxP['expr']; y?: number; look?: number; nod?: number};
function walker(w: Walk, t: number): RobloxP {
  const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], L = Math.hypot(dx, dz), d = cl((t - w.t0) * w.v, 0, L), u = L > 0 ? d / L : 0;
  const step = w.run ? 0.95 : 0.5, gait = sm(d / 0.45) * sm((L - d) / 0.45);
  return {who: w.who, p: [w.a[0] + dx * u, w.y ?? 0, w.a[1] + dz * u], ry: Math.atan2(dx, dz), walk: d / step, stepLen: step, stride: gait * (w.run ? 1.45 : 1), run: w.run ? gait : 0,
    expr: w.expr ?? 'smile', look: w.look ?? 0, nod: w.nod ?? 0, t, blink: true};
}
/** a burst of white (cloud / hay / dust): k 0..1 life; spheres fly out and fade */
const Puff: React.FC<{c: V3; k: number; s?: number; col?: string; n?: number}> = ({c, k, s = 1, col = '#ffffff', n = 14}) => { if (k <= 0 || k >= 1) return null; const e = 1 - (1 - k) ** 2.2;
  return <>{Array.from({length: n}, (_, i) => { const a = i / n * 2 * PI + i * 0.7, up = (i % 3) * 0.25, r = s * (0.4 + 1.6 * e) * (0.8 + (i % 4) * 0.12);
    return <mesh key={i} position={[c[0] + Math.cos(a) * r, c[1] + up * s + e * s * 0.6, c[2] + Math.sin(a) * r]} scale={s * (0.35 + 0.5 * e) * (0.8 + (i % 3) * 0.2)}>
      <icosahedronGeometry args={[1, 2]} /><meshStandardMaterial color={col} roughness={1} transparent opacity={0.95 * (1 - k) ** 1.4} depthWrite={false} /></mesh>; })}</>; };
const Folk: React.FC<{c: RobloxP[]}> = ({c}) => <>{c.map((q, i) => <Roblox key={i + q.who} c={q} />)}</>;

// ---------------------------------------------------------------- worlds
const Below: React.FC<{t: number; cam: THREE.Vector3; cage?: boolean}> = ({t, cam, cage}) => <><BelowDome cam={cam} /><BelowTown /><CloudCeiling t={t} />{cage && <CagedIslands t={t} />}<Haystack p={HAY} /></>;
const Sky: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => <><SkyDome cam={cam} /><SkyTown t={t} /><CloudSea t={t} /><Balloons t={t} /></>;

// ---------------------------------------------------------------- HOOK
/** town life on the main street (both directions, sidewalk lanes z +-1.6) */
const STREET: Walk[] = [
  {who: SKY_FOLK[0], a: [-30, 1.4], b: [30, 1.4], t0: -8, v: 1.1}, {who: SKY_FOLK[3], a: [26, -1.5], b: [-30, -1.5], t0: -6, v: 1.0}, {who: SKY_KIDS[0], a: [-28, 0.6], b: [30, 0.6], t0: -4, v: 1.5, run: true},
  {who: SKY_FOLK[5], a: [-20, -0.9], b: [30, -0.9], t0: -9, v: 0.8}, {who: SKY_KIDS[4], a: [30, 1.9], b: [-30, 1.9], t0: -7, v: 1.3}, {who: SKY_FOLK[8], a: [30, -2.0], b: [-30, -2.0], t0: -14, v: 1.1},
  {who: SKY_FOLK[1], a: [-30, -1.2], b: [30, -1.2], t0: -18, v: 1.05}, {who: SKY_KIDS[7], a: [-30, 1.0], b: [30, 1.0], t0: -12, v: 1.4, run: true}];
const streetFolk = (t: number) => STREET.map((w) => walker({...w, y: 0.06}, t));
// the ball that rolls off the edge (h_edge) and falls into the clouds (h_never)
const ballAt = (t: number): V3 => { const t0 = R0('h_edge'), u = t - t0, r0 = rimR(MAIN, BALL_TH) - 9, rr = r0 + u * 3.2, rim = rimR(MAIN, BALL_TH);
  const fall = Math.max(0, (rr - rim) / 3.2), y = 0.15 - 4.9 * fall * fall;
  return [Math.cos(BALL_TH) * rr, y, Math.sin(BALL_TH) * rr]; };
const BALLTEX = (() => { if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d')!;
  ['#e0453a', '#ffffff', '#f2c230', '#ffffff', '#3a7bd5', '#ffffff'].forEach((col, i) => { g.fillStyle = col; g.fillRect(i * 256 / 6, 0, 256 / 6 + 1, 128); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
/** a striped beach ball */
const Ball: React.FC<{p: V3; t: number}> = ({p, t}) => <mesh position={[p[0], p[1] + 0.07, p[2]]} rotation={[t * 7, 0.6, 0]} castShadow><sphereGeometry args={[0.22, 24, 16]} /><meshStandardMaterial map={BALLTEX} roughness={0.4} /></mesh>;
const chaser = (t: number): RobloxP => { const t0 = R0('h_edge'), r0 = rimR(MAIN, BALL_TH) - 11, stop = rimR(MAIN, BALL_TH) - 2.0, rr = Math.min(stop, r0 + Math.max(0, t - t0 - 0.2) * 3.0), run = rr < stop - 0.05;
  const ry = Math.atan2(Math.cos(BALL_TH), Math.sin(BALL_TH));
  return {who: SKY_KIDS[2], p: [Math.cos(BALL_TH) * rr, 0, Math.sin(BALL_TH) * rr], ry, walk: rr / 0.95, stepLen: 0.95, stride: run ? 1.45 : 0, run: run ? 1 : 0, expr: run ? 'smile' : 'scared', t, blink: true,
    hands: run ? undefined : {l: [0.18, 1.0, 0.3], r: [-0.18, 1.0, 0.3], k: sm((t - t0 - 2.9) / 0.3)}}; };
// ---------------------------------------------------------------- the WORLD
const bakerAt = (t: number): RobloxP => { const b = bakery(t), ry = Math.atan2(-b[0], -b[2]), c = Math.cos(ry), s = Math.sin(ry), lx = 0.5, lz = 2.0;
  return {who: BAKER, p: [b[0] + lx * c + lz * s, b[1], b[2] - lx * s + lz * c], ry, t, expr: 'laugh', blink: true, wave: t > R0('w_bread') ? 0 : sm((t - 8.2) / 0.3), waveT: t}; };
/** the loaf the baker tosses across the gap to the lady at the fence */
const loafAt = (t: number): V3 | null => { const t0 = R0('w_bread') + 0.25, u = (t - t0) / 0.75; if (u < 0) return null; const b = bakerAt(t0), A: V3 = [b.p[0], b.p[1] + 1.35, b.p[2]], L = rimPt(MAIN, LADY_TH, 2.1, 1.2), k = Math.min(1, u);
  return [A[0] + (L[0] - A[0]) * k, A[1] + (L[1] - A[1]) * k + 2.2 * Math.sin(k * PI), A[2] + (L[2] - A[2]) * k]; };
const lady = (t: number): RobloxP => { const p = rimPt(MAIN, LADY_TH, 2.3), ry = Math.atan2(Math.cos(LADY_TH), Math.sin(LADY_TH)), c = sm((t - R0('w_bread') - 0.7) / 0.3);
  return {who: SKY_FOLK[1], p, ry, t, expr: c > 0.5 ? 'laugh' : 'smile', blink: true, hands: {l: [0.2, 1.25, 0.42], r: [-0.2, 1.25, 0.42], k: 0.3 + 0.7 * c}}; };
const BRIDGE_FOLK = (t: number): RobloxP[] => [[0.1, 1, 0.35, SKY_FOLK[6]], [0.9, -1, 0.3, SKY_KIDS[5]], [0.25, 1, 0.42, SKY_KIDS[3]], [0.7, -1, 0.28, SKY_FOLK[9]]].map(([u0, dir, v, who]) => {
  const u = cl((u0 as number) + (dir as number) * (v as number) * (t - 6.45) / 22, 0.02, 0.98), p = bridgePt(u, (dir as number) * -0.35, 0, 0.04);
  return {who: who as string, p, ry: BRIDGE_RY + ((dir as number) < 0 ? PI : 0), walk: u * 22 / 0.5, stepLen: 0.5, stride: 1, t, expr: 'smile', blink: true} as RobloxP; });

// ================================================================ the set
export const SetBefore: React.FC<P> = ({f, cam}) => {
  const sh = shotAt(f), t = f / 30, n = sh.name;
  switch (n) {
    case 'h_sky': case 'h_islands': return <><Sky t={t} cam={cam} /><RopeBridge t={t} /><BakeryIsland p={bakery(t)} /><Folk c={streetFolk(t)} /></>;
    case 'h_clouds': return <><Sky t={t} cam={cam} /><RopeBridge t={t} /></>;
    case 'h_edge': { const b = ballAt(t); return <><Sky t={t} cam={cam} /><Ball p={b} t={t} /><Folk c={[chaser(t)]} /></>; }
    case 'h_never': { const u = t - R0('h_never'), y = -24 - 4.9 * (u + 0.9) ** 2 + 4.9 * 0.81, rr = rimR(MAIN, BALL_TH) + 5, b: V3 = [Math.cos(BALL_TH) * rr, y, Math.sin(BALL_TH) * rr], tin = R0('h_never') + 0.93;
      return <><Sky t={t} cam={cam} />{y > -38.6 && <Ball p={b} t={t} />}<Puff c={[b[0], -38.4, b[2]]} k={(t - tin) / 1.2} s={1.1} col="#eef3f9" /></>; }
    case 'w_bridges': return <><Sky t={t} cam={cam} /><RopeBridge t={t} sway={0.05 * Math.sin(t * 1.3)} /><Folk c={BRIDGE_FOLK(t)} /></>;
    case 'w_bakery': case 'w_bread': { const l = loafAt(t);
      return <><Sky t={t} cam={cam} /><BakeryIsland p={bakery(t)} /><Folk c={[bakerAt(t), lady(t)]} />
        {l && <mesh position={l} rotation={[t * 7, t * 3, 0]} castShadow><capsuleGeometry args={[0.1, 0.3, 4, 8]} /><meshStandardMaterial color="#c8843a" roughness={0.7} /></mesh>}</>; }
    case 'd_under': case 'd_town': case 'd_sunny': case 'd_green': return <Below t={t} cam={cam} />;
    case 't_cages': case 't_chains': return <Below t={t} cam={cam} cage />;
  }
  return <><Sky t={t} cam={cam} /><RopeBridge t={t} /><Folk c={streetFolk(t)} /></>;
};
export const SetAfter: React.FC<P> = () => null;
