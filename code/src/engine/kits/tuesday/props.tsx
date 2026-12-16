// ENGINE kit tuesday/props (2026-12-15, 19_tuesday): the UNDO remote everyone carries (blue, a big round button with a curled-back arrow), Leo's
// FORWARD remote (orange, a double triangle), the undo / forward bursts, a screen tint, and the small story props of the first scenes
// (frying pan + pancake that burns, kitchen smoke, dentures, soup bowl with a splash, coffee cup + spill).
// Rewinds are smooth: a story beat is a function of its own clock `lt`; `undoClock` runs it forward, then eases it back to 0 after the press.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {cv} from '../suburb/matlib';
import {GLOW} from '../hollow/town';

export type V3 = [number, number, number];
const PI = Math.PI;
export const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
export const smr = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * u * (u * (u * 6 - 15) + 10); };
/** the clock of an undoable beat: lt = t - t0 until the press at tu, then it runs back to 0 over `back` s (smooth, fast in the middle) */
/** the clock of a forward skip: lt = t - t0 until the press at tp, then it jumps ahead by `jump` s over `dur` s (smooth), then runs on */
export const fwdClock = (t: number, t0: number, tp: number, jump: number, dur = 0.4) => t < tp ? Math.max(0, t - t0) : tp - t0 + jump * smr((t - tp) / dur) + Math.max(0, t - tp - dur);
export const undoClock = (t: number, t0: number, tu: number, back = 0.55, to = 0) => { const span = Math.max(0, tu - t0);
  if (t < tu) return Math.max(0, t - t0); const e = smr((t - tu) / back); return span * (1 - e) + Math.min(to, span) * e; };
/** 0..1 progress of the burst after a press at tu */
export const fxU = (t: number, tu: number, dur = 0.7) => (t - tu) / dur;

const MT = new Map<string, THREE.Material>();
const mat = (k: string, f: () => THREE.Material) => { if (!MT.has(k)) MT.set(k, f()); return MT.get(k)!; };
const std = (col: string, rough = 0.6, metal = 0) => mat(`s:${col}:${rough}:${metal}`, () => new THREE.MeshStandardMaterial({color: col, roughness: rough, metalness: metal}));
const glowM = (col: string, k = 1) => mat(`g:${col}:${k}`, () => new THREE.MeshStandardMaterial({color: col, emissive: col, emissiveIntensity: k, roughness: 0.4}));
const TX = new Map<string, THREE.Texture>();
const tex = (k: string, f: () => HTMLCanvasElement) => { if (!TX.has(k)) { const t = new THREE.CanvasTexture(f()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TX.set(k, t); } return TX.get(k)!; };

export const UNDO_COL = '#36b8ff', FWD_COL = '#ff8a1e';
/** the button faces: an undo arrow (curls back, counter-clockwise) or a forward double triangle; white on the button colour */
function glyph(kind: 'undo' | 'fwd', bg: string | null) { const S = 256, [c, g] = cv(S, S);
  if (bg) { const gr = g.createRadialGradient(S / 2, S * 0.42, 10, S / 2, S / 2, S / 2); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.18, bg); gr.addColorStop(1, bg); g.fillStyle = gr; g.beginPath(); g.arc(S / 2, S / 2, S / 2, 0, 7); g.fill(); }
  g.strokeStyle = '#ffffff'; g.fillStyle = '#ffffff'; g.lineWidth = 26; g.lineCap = 'round';
  if (kind === 'undo') { g.beginPath(); g.arc(S / 2, S / 2 + 6, 62, -PI * 0.95, PI * 0.55); g.stroke();
    const a = -PI * 0.95, x = S / 2 + 62 * Math.cos(a), y = S / 2 + 6 + 62 * Math.sin(a); g.beginPath(); g.moveTo(x - 40, y - 4); g.lineTo(x + 26, y - 30); g.lineTo(x + 14, y + 40); g.closePath(); g.fill(); }
  else { for (const o of [-34, 34]) { g.beginPath(); g.moveTo(S / 2 + o - 34, S / 2 - 48); g.lineTo(S / 2 + o + 34, S / 2); g.lineTo(S / 2 + o - 34, S / 2 + 48); g.closePath(); g.fill(); } }
  return c; }
const glyphTex = (kind: 'undo' | 'fwd', bg: string | null) => tex(`gl:${kind}:${bg}`, () => glyph(kind, bg));

let _rb: THREE.BufferGeometry | null = null;
const rbody = () => _rb ??= new RoundedBoxGeometry(0.1, 0.24, 0.036, 4, 0.016);
/** the remote. Local frame: +y along its length (top = LED end), +z out of the button face. press 0..1 pushes the big button in; glow 0..1 lights it */
export const Remote: React.FC<{p: V3; rot?: [number, number, number]; kind?: 'undo' | 'fwd'; press?: number; glow?: number; s?: number; dead?: number}> = ({p, rot = [0, 0, 0], kind = 'undo', press = 0, glow = 0, s = 1, dead = 0}) => {
  const col = kind === 'undo' ? UNDO_COL : FWD_COL, body = kind === 'undo' ? '#f4f6f8' : '#2a2a30', bm = std(body, 0.35);
  const face = useMemo(() => new THREE.MeshStandardMaterial({map: glyphTex(kind, col), emissive: '#ffffff', emissiveMap: glyphTex(kind, col), emissiveIntensity: 0.25, roughness: 0.3}), [kind, col]);
  face.emissiveIntensity = (0.25 + glow * 1.6) * (1 - dead); face.color.set(dead > 0.5 ? '#5a6068' : '#ffffff');
  return <group position={p} rotation={rot} scale={s}>
    <mesh geometry={rbody()} material={bm} castShadow />
    {/* the rim + the big button */}
    <mesh position={[0, 0.035, 0.018]} rotation-x={PI / 2} material={std('#b8c0c8', 0.3, 0.5)}><cylinderGeometry args={[0.04, 0.04, 0.006, 32]} /></mesh>
    <mesh position={[0, 0.035, 0.024 - press * 0.006]} rotation-x={PI / 2} material={std(dead > 0.5 ? '#5a6068' : col, 0.3)}><cylinderGeometry args={[0.034, 0.035, 0.012, 32]} /></mesh>
    <mesh position={[0, 0.035, 0.0305 - press * 0.006]} material={face}><circleGeometry args={[0.034, 32]} /></mesh>
    {/* small keys + the LED + a strap ring */}
    {[[-0.022, -0.04], [0.022, -0.04], [-0.022, -0.072], [0.022, -0.072]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.019]} material={std(kind === 'undo' ? '#c8d0d8' : '#4a4a54', 0.4)}><boxGeometry args={[0.026, 0.018, 0.006]} /></mesh>)}
    <mesh position={[0, 0.1, 0.019]} material={glowM(dead > 0.5 ? '#3a1a1a' : kind === 'undo' ? '#7affb0' : '#ffd040', dead > 0.5 ? 0.1 : 1.2)}><sphereGeometry args={[0.006, 10, 8]} /></mesh>
    <mesh position={[0, 0.124, 0]} rotation-x={PI / 2} material={std('#c8c8c8', 0.3, 0.7)}><torusGeometry args={[0.01, 0.0025, 6, 14]} /></mesh>
  </group>;
};

const addM = (col: string) => mat(`add:${col}`, () => new THREE.MeshBasicMaterial({color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide, fog: false}));
/** the burst when a button is pressed: two rings run out from p, the glyph pops up and spins (undo spins backwards), sparkles fly. u 0..1 (outside = nothing).
 *  face = the direction the rings face (default: toward the camera, pass cam) */
export const PressFx: React.FC<{p: V3; u: number; kind?: 'undo' | 'fwd'; s?: number; cam?: THREE.Vector3}> = ({p, u, kind = 'undo', s = 1, cam}) => {
  const col = kind === 'undo' ? UNDO_COL : FWD_COL;
  const gm = useMemo(() => new THREE.SpriteMaterial({map: glyphTex(kind, null), color: '#ffffff', transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false}), [kind]);
  const glm = useMemo(() => new THREE.SpriteMaterial({map: GLOW(), color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false}), [col]);
  const q = useMemo(() => new THREE.Quaternion(), []);
  if (u <= 0 || u >= 1) return null;
  if (cam) { const m = new THREE.Matrix4().lookAt(cam, new THREE.Vector3(...p), new THREE.Vector3(0, 1, 0)); q.setFromRotationMatrix(m); }
  const r1 = s * (0.08 + 1.9 * (1 - (1 - u) ** 3)), r2 = s * (0.05 + 1.3 * (1 - (1 - Math.max(0, u - 0.12) / 0.88) ** 3)), o1 = (1 - u) ** 1.5, pop = Math.sin(Math.min(1, u / 0.75) * PI);
  const r1m = addM(col) as THREE.MeshBasicMaterial; r1m.opacity = 0.9 * o1;
  gm.opacity = pop; gm.rotation = (kind === 'undo' ? 1 : -1) * u * 2.2; glm.opacity = 0.75 * (1 - u);
  return <group position={p}>
    <group quaternion={q}>
      <mesh material={r1m}><ringGeometry args={[r1 * 0.9, r1, 64]} /></mesh>
      {u > 0.12 && <mesh material={addM('#ffffff')}><ringGeometry args={[r2 * 0.94, r2, 64]} /></mesh>}
      {Array.from({length: 14}, (_, i) => { const a = i / 14 * PI * 2 + (kind === 'undo' ? -u : u) * 1.4, d = s * (0.1 + 1.6 * (1 - (1 - u) ** 2)) * (0.75 + 0.5 * ((i * 37) % 10) / 10);
        return <mesh key={i} position={[Math.cos(a) * d, Math.sin(a) * d, 0.01]} material={addM(i % 3 ? col : '#ffffff')} scale={(1 - u) * s}><circleGeometry args={[0.035, 8]} /></mesh>; })}
    </group>
    <sprite material={glm} scale={[s * 1.4, s * 1.4, 1]} />
    <sprite material={gm} scale={[s * 0.75 * pop, s * 0.75 * pop, 1]} renderOrder={20} />
  </group>;
};
/** a soft full-screen colour wash: a sphere round the camera, drawn last. k 0..1 */
export const ScreenTint: React.FC<{cam: THREE.Vector3; k: number; col?: string}> = ({cam, k, col = UNDO_COL}) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({color: col, transparent: true, depthTest: false, depthWrite: false, side: THREE.BackSide, toneMapped: false, fog: false, blending: THREE.AdditiveBlending}), [col]);
  if (k <= 0.001) return null; m.opacity = Math.min(1, k) * 0.16;
  return <mesh position={[cam.x, cam.y, cam.z]} material={m} renderOrder={999}><sphereGeometry args={[0.3, 16, 12]} /></mesh>;
};
/** the tint shape of a press at tu: rises in 0.08 s, holds, fades by `dur` */
export const tintK = (t: number, tu: number, dur = 0.6) => { const u = t - tu; return u < 0 || u > dur ? 0 : Math.min(1, u / 0.08) * (1 - sm((u - 0.15) / (dur - 0.15))); };

// ------------------------------------------------------------------ the kitchen beats
/** frying pan (handle toward local +x) with a pancake: burn 0..1 golden -> black; puff 0..1 lifts it a little */
export const Pan: React.FC<{p: V3; ry?: number; burn?: number; flip?: number}> = ({p, ry = 0, burn = 0, flip = 0}) => {
  const pc = new THREE.Color('#e8b45a').lerp(new THREE.Color('#0c0908'), Math.min(1, burn)), pm = useMemo(() => new THREE.MeshStandardMaterial({roughness: 0.85}), []); pm.color.copy(pc);
  const fy = Math.sin(Math.min(1, flip) * PI) * 0.35, fr = Math.min(1, flip) * PI * 2;
  return <group position={p} rotation-y={ry}>
    <mesh position={[0, 0.02, 0]} material={std('#2a2a2e', 0.35, 0.6)} castShadow><cylinderGeometry args={[0.15, 0.12, 0.045, 28, 1, true]} /></mesh>
    <mesh position={[0, 0.0, 0]} rotation-x={-PI / 2} material={std('#1e1e22', 0.4, 0.5)}><circleGeometry args={[0.12, 28]} /></mesh>
    <mesh position={[0.27, 0.035, 0]} rotation-z={0.12} material={std('#3a2a1a', 0.6)} castShadow><boxGeometry args={[0.24, 0.025, 0.035]} /></mesh>
    <mesh position={[0, 0.018 + fy, 0]} rotation-x={fr} material={pm} castShadow><cylinderGeometry args={[0.1, 0.1, 0.018, 24]} /></mesh>
  </group>;
};
/** smoke puffs from p as a function of the beat clock lt (so a rewind sucks them back in). k = density 0..1 */
export const Smoke: React.FC<{p: V3; lt: number; k?: number; n?: number; col?: string}> = ({p, lt, k = 1, n = 18, col = '#5a5650'}) => <group position={p}>{Array.from({length: n}, (_, i) => {
  const born = i * 0.07, age = lt - born; if (age <= 0 || k <= 0) return null; const life = 2.0, a = Math.min(age, life), r = ((i * 53) % 17) / 17 - 0.5, r2 = ((i * 31) % 13) / 13 - 0.5;
  const m = smokeM(col, i); m.opacity = Math.min(1, age / 0.15) * (1 - a / life) * 0.95 * k;
  const sc = 0.4 + a * 1.2; return <sprite key={i} position={[r * 0.4 * a + Math.sin(age * 2 + i) * 0.08, 0.15 + a * 1.1, r2 * 0.35 * a + 0.12 * a]} scale={[sc, sc, 1]} material={m} />; })}</group>;
const SM_M = new Map<string, THREE.SpriteMaterial>();
let _puff: THREE.Texture | null = null;
/** a cloud puff: overlapping soft blobs, a little darker at the bottom (reads as a billow, not a glow) */
const puffTex = () => _puff ??= (() => { const S = 128, [c, g] = cv(S, S); let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 9; k++) { const x = 34 + r() * 60, y = 34 + r() * 60, rr = 18 + r() * 22, gr = g.createRadialGradient(x, y, 0, x, y, rr), v = Math.round(200 + (64 - y) * 0.6 + r() * 30);
    gr.addColorStop(0, `rgba(${v},${v},${v},0.95)`); gr.addColorStop(0.65, `rgba(${v},${v},${v},0.7)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
export const smokeM = (col: string, i: number) => { const k = col + i; if (!SM_M.has(k)) SM_M.set(k, new THREE.SpriteMaterial({map: puffTex(), color: col, transparent: true, depthWrite: false, rotation: i * 1.3})); return SM_M.get(k)!; };

/** dentures (upper + lower), mouth opening along local +z. chatter adds a clack */
export const Dentures: React.FC<{p: V3; rot?: [number, number, number]; s?: number; open?: number}> = ({p, rot = [0, 0, 0], s = 1, open = 0.15}) => {
  const gum = std('#e87888', 0.45), tooth = std('#fbf8ee', 0.25);
  const jaw = (up: boolean) => <group position={[0, up ? 0.012 + open * 0.03 : -0.012, 0]} rotation-x={up ? -open * 0.5 : 0}>
    <mesh rotation-x={PI / 2} material={gum} scale={[1, 1, 0.5]}><torusGeometry args={[0.04, 0.012, 8, 20, PI]} /></mesh>
    {Array.from({length: 8}, (_, i) => { const a = (i + 0.5) / 8 * PI; return <mesh key={i} position={[Math.cos(a) * 0.04, up ? -0.012 : 0.012, Math.sin(a) * 0.04]} rotation-y={-a} material={tooth}><boxGeometry args={[0.011, 0.016, 0.012]} /></mesh>; })}</group>;
  return <group position={p} rotation={rot} scale={s}>{jaw(true)}{jaw(false)}</group>;
};
/** a soup bowl (tomato soup) with a splash: splash 0..1 = drops thrown up and out + a ring on the surface */
export const SoupBowl: React.FC<{p: V3; splash?: number; s?: number}> = ({p, splash = -1, s = 1}) => {
  const geo = useMemo(() => { const pts = [[0, 0], [0.05, 0], [0.075, 0.01], [0.105, 0.045], [0.12, 0.075], [0.115, 0.078], [0.1, 0.05], [0.07, 0.02], [0, 0.018]].map(([x, y]) => new THREE.Vector2(x, y)); return new THREE.LatheGeometry(pts, 32); }, []);
  const u = splash;
  return <group position={p} scale={s}>
    <mesh geometry={geo} material={std('#f4f0e6', 0.3)} castShadow />
    <mesh position={[0, 0.062, 0]} rotation-x={-PI / 2} material={std('#d8582a', 0.3)}><circleGeometry args={[0.104, 28]} /></mesh>
    {u > 0 && u < 1 && <>
      <mesh position={[0, 0.064, 0]} rotation-x={-PI / 2} material={std('#f0a070', 0.3)}><ringGeometry args={[0.02 + u * 0.08, 0.03 + u * 0.08, 28]} /></mesh>
      {Array.from({length: 10}, (_, i) => { const a = i / 10 * PI * 2, v = 0.5 + ((i * 7) % 5) / 10, x = Math.cos(a) * u * 0.18 * v, z = Math.sin(a) * u * 0.18 * v, y = 0.07 + u * 0.55 * v - u * u * 0.62;
        return y > 0.05 ? <mesh key={i} position={[x, y, z]} material={std('#d8582a', 0.3)}><sphereGeometry args={[0.011 * (1 - u * 0.4), 8, 6]} /></mesh> : null; })}</>}
    {/* spoon */}
    <mesh position={[0.16, 0.012, 0.02]} rotation={[0, 0.3, 0]} material={std('#c8ccd0', 0.25, 0.85)}><boxGeometry args={[0.13, 0.006, 0.016]} /></mesh>
  </group>;
};
/** a coffee cup + saucer; tip 0..1 tilts it (rad = tip * 1.6) about local x */
export const Cup: React.FC<{p: V3; ry?: number; tip?: number; saucer?: boolean}> = ({p, ry = 0, tip = 0, saucer = true}) => <group position={p} rotation-y={ry}>
  {saucer && <mesh position={[0, 0.004, 0]} material={std('#ffffff', 0.25)}><cylinderGeometry args={[0.07, 0.06, 0.008, 24]} /></mesh>}
  <group rotation-x={-tip * 1.6} position={[0, 0.008, 0]}>
    <mesh position={[0, 0.04, 0]} material={std('#ffffff', 0.25)} castShadow><cylinderGeometry args={[0.042, 0.032, 0.08, 20, 1, true]} /></mesh>
    <mesh position={[0, 0.001, 0]} rotation-x={-PI / 2} material={std('#ffffff', 0.25)}><circleGeometry args={[0.032, 20]} /></mesh>
    {tip < 0.3 && <mesh position={[0, 0.068, 0]} rotation-x={-PI / 2} material={std('#4a2a14', 0.15)}><circleGeometry args={[0.04, 20]} /></mesh>}
    <mesh position={[0.05, 0.045, 0]} material={std('#ffffff', 0.25)}><torusGeometry args={[0.018, 0.005, 6, 12]} /></mesh></group></group>;
/** a coffee arc from a to b: u 0..1 = how far the liquid has travelled (drops spaced along a parabola) */
export const Pour: React.FC<{a: V3; b: V3; u: number; col?: string}> = ({a, b, u, col = '#5a3216'}) => { if (u <= 0) return null; const m = std(col, 0.15);
  return <>{Array.from({length: 26}, (_, i) => { const k = i / 25; if (k > u) return null; const s = k;
    const x = a[0] + (b[0] - a[0]) * s, z = a[2] + (b[2] - a[2]) * s, y = a[1] + (b[1] - a[1]) * s + Math.sin(s * PI) * 0.18; return <mesh key={i} position={[x, y, z]} material={m}><sphereGeometry args={[0.014 + 0.006 * Math.sin(i * 1.7) ** 2, 8, 6]} /></mesh>; })}</>; };
/** a brown stain growing on a surface (dress): a flat blob, k 0..1 */
export const Stain: React.FC<{p: V3; rot?: [number, number, number]; k: number; w?: number}> = ({p, rot = [0, 0, 0], k, w = 0.24}) => k <= 0.01 ? null :
  <mesh position={p} rotation={rot} scale={[k, k * 1.25, 1]} material={std('#4a2810', 0.3)}><circleGeometry args={[w / 2, 20]} /></mesh>;

/** sunny-air motes: soft specks drifting round the camera (box of +-r m that wraps with the camera), warm in sun */
export const Motes: React.FC<{t: number; cam: THREE.Vector3; n?: number; r?: number; op?: number; col?: string}> = ({t, cam, n = 140, r = 7, op = 0.55, col = '#fff4d8'}) => {
  const m = useMemo(() => new THREE.SpriteMaterial({map: GLOW(), color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}), [col]); m.opacity = op;
  const w = (v: number, c: number) => c + ((((v - c) % (2 * r)) + 3 * r) % (2 * r)) - r;
  return <>{Array.from({length: n}, (_, i) => { const h = (k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
    const x = w(h(1) * 400 + t * (0.25 + h(4) * 0.2) + Math.sin(t * 0.7 + i) * 0.3, cam.x), y = w(h(2) * 400 + Math.sin(t * 0.5 + i * 1.3) * 0.4 + t * 0.06, cam.y), z = w(h(3) * 400 - t * (0.15 + h(5) * 0.15), cam.z);
    const d = Math.hypot(x - cam.x, y - cam.y, z - cam.z), edge = Math.max(Math.abs(x - cam.x), Math.abs(y - cam.y), Math.abs(z - cam.z));
    const s = (0.035 + h(6) * 0.05) * sm((d - 0.5) / 0.6) * (1 - sm((edge - 0.7 * r) / (0.28 * r))); if (s <= 0.0005) return null;
    return <sprite key={i} position={[x, y, z]} scale={[s, s, 1]} material={m} />; })}</>;
};

// ------------------------------------------------------------------ realistic spills (2026-12-16)
/** one drop of a spill: leaves p0 at lt te, flies ballistically (real gravity) and lands on L at te + T; then splashes */
export type Drop = {te: number; p0: V3; L: V3; T: number; s: number; seed: number};
const G = -9.8;
const _q = new THREE.Quaternion(), _z = new THREE.Vector3(0, 0, 1), _v = new THREE.Vector3();
/** the liquid in flight + the splash droplets, all from the beat clock lt (a rewind flies it all back) */
export const Liquid: React.FC<{drops: Drop[]; lt: number; col?: string}> = ({drops, lt, col = '#3e2210'}) => {
  const m = mat(`liq:${col}`, () => new THREE.MeshPhysicalMaterial({color: col, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.05}));
  const out: React.ReactNode[] = [];
  for (const d of drops) { const age = lt - d.te; if (age <= 0) continue;
    if (age < d.T) { const v = [0, 1, 2].map((k) => (d.L[k] - d.p0[k] - (k === 1 ? 0.5 * G * d.T * d.T : 0)) / d.T);
      // a drop plus a tapering tail along its own path: neighbouring drops' tails overlap into one ribbon of liquid that breaks up
      for (let j = 0; j < 5; j++) { const a = age - j * 0.011; if (a < 0) break;
        const p: V3 = [d.p0[0] + v[0] * a, d.p0[1] + v[1] * a + 0.5 * G * a * a, d.p0[2] + v[2] * a], vel = _v.set(v[0], v[1] + G * a, v[2]), sp = vel.length();
        _q.setFromUnitVectors(_z, vel.normalize()); const st = 1 + Math.min(3.0, sp * 0.5), sz = d.s * (1 - j * 0.16);
        out.push(<mesh key={'d' + d.seed + ':' + j} position={p} quaternion={_q.clone()} scale={[sz, sz, sz * st]} material={m}><sphereGeometry args={[1, 10, 8]} /></mesh>); }
      continue; }
    // splash: two or three droplets thrown up and out from the landing point, falling back (0.32 s)
    const a = age - d.T; if (a > 0.32) continue;
    for (let k = 0; k < 3; k++) { const ang = d.seed * 2.4 + k * 2.1, sp = 0.35 + ((d.seed * 7 + k * 3) % 5) * 0.12, up = 0.5 + ((d.seed + k) % 4) * 0.2;
      const y = Math.max(d.L[1], d.L[1] + up * a + 0.5 * G * a * a), sz = d.s * 0.55 * (1 - a / 0.32);
      if (sz > 0.001) out.push(<mesh key={'s' + d.seed + k} position={[d.L[0] + Math.cos(ang) * sp * a, y, d.L[2] + Math.sin(ang) * sp * a]} scale={sz} material={m}><sphereGeometry args={[1, 8, 6]} /></mesh>); } }
  return <>{out}</>;
};
/** how much of a group of drops has landed by lt (0..1, smooth) */
export const landed = (drops: Drop[], lt: number) => { if (!drops.length) return 0; let n = 0; for (const d of drops) n += sm((lt - d.te - d.T) / 0.08); return n / drops.length; };
/** wet coffee stain: an uneven blotch with a darker rim and a few runs downward (alpha texture) */
const PAL: Record<string, [string, string, string]> = {coffee: ['rgba(58,30,12,0.95)', 'rgba(92,52,24,0.9)', 'rgba(64,34,14,0.9)'], snot: ['rgba(170,205,120,0.9)', 'rgba(215,235,175,0.85)', 'rgba(185,215,140,0.9)'], pee: ['rgba(230,200,60,0.8)', 'rgba(245,225,120,0.7)', 'rgba(230,200,60,0.8)']};
const stainTex = (seed: number, runs: boolean, pal = 'coffee') => tex(`stain:${seed}:${runs}:${pal}`, () => { const [P0, P1, P2] = PAL[pal]; const S = 256, [c, g] = cv(S, S); let s = seed * 97 + 13; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const blob = (col: string, grow: number) => { g.fillStyle = col; for (let k = 0; k < 14; k++) { const a = r() * PI * 2, d = r() * 60, rr = (22 + r() * 34) * grow; g.beginPath(); g.ellipse(128 + Math.cos(a) * d, 120 + Math.sin(a) * d * 0.8, rr, rr * (0.6 + r() * 0.5), r() * PI, 0, 7); g.fill(); } };
  s = seed * 97 + 13; blob(P0, 1.0); s = seed * 97 + 13; g.globalCompositeOperation = 'source-atop'; blob(P1, 0.82); g.globalCompositeOperation = 'source-over';
  for (let k = 0; k < 18; k++) { g.fillStyle = P0; g.beginPath(); g.arc(30 + r() * 196, 30 + r() * 196, 2 + r() * 6, 0, 7); g.fill(); }
  if (runs) for (let k = 0; k < 4; k++) { const x = 80 + r() * 96, y = 150 + r() * 20, L = 40 + r() * 60; g.fillStyle = P2; g.fillRect(x - 4, y, 8, L); g.beginPath(); g.arc(x, y + L, 6, 0, 7); g.fill(); }
  return c; });
export const WetStain: React.FC<{p: V3; rot?: [number, number, number]; k: number; w: number; h?: number; seed?: number; runs?: boolean; pal?: string}> = ({p, rot = [0, 0, 0], k, w, h, seed = 1, runs = false, pal = 'coffee'}) => {
  const m = mat(`wet:${seed}:${runs}:${pal}`, () => new THREE.MeshStandardMaterial({map: stainTex(seed, runs, pal), transparent: true, roughness: 0.12, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4}));
  if (k <= 0.01) return null; const e = Math.min(1, k); return <mesh position={p} rotation={rot} scale={[w * (0.35 + 0.65 * e), (h ?? w) * (0.25 + 0.75 * e), 1]} material={m} renderOrder={5}><planeGeometry args={[1, 1]} /></mesh>;
};
/** steam over a hot cup: soft wisps rising and fading (t = real seconds, loops) */
export const Steam: React.FC<{p: V3; t: number; k?: number}> = ({p, t, k = 1}) => { if (k <= 0.01) return null;
  return <group position={p}>{Array.from({length: 6}, (_, i) => { const ph = ((t * 0.9 + i / 6) % 1), mm = smokeM('#ffffff', 100 + i); mm.opacity = Math.sin(ph * PI) * 0.35 * k;
    const sc = 0.04 + ph * 0.1; return <sprite key={i} position={[Math.sin(ph * 6 + i) * 0.02, 0.02 + ph * 0.22, Math.cos(ph * 5 + i) * 0.015]} scale={[sc, sc * 1.4, 1]} material={mm} />; })}</group>; };
