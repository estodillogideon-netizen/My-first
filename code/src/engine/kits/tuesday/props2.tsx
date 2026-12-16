// ENGINE kit tuesday/props2 (2026-12-16, 19_tuesday): story props of the later scenes. The sneeze mist, the stage banner + bunting, the
// salon (chair, scissors, tally card), ice cream + ball for the plaza gags. Everything driven by plain numbers (no state).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {smokeM} from './props';

export type V3 = [number, number, number];
const PI = Math.PI;
const MT = new Map<string, THREE.Material>();
export const mat = (k: string, f: () => THREE.Material) => { if (!MT.has(k)) MT.set(k, f()); return MT.get(k)!; };
export const std = (col: string, rough = 0.6, metal = 0) => mat(`s:${col}:${rough}:${metal}`, () => new THREE.MeshStandardMaterial({color: col, roughness: rough, metalness: metal}));
export const glowM = (col: string, k = 1) => mat(`g:${col}:${k}`, () => new THREE.MeshStandardMaterial({color: col, emissive: col, emissiveIntensity: k, roughness: 0.4}));
const TX = new Map<string, THREE.Texture>();
export const tex = (k: string, f: () => HTMLCanvasElement) => { if (!TX.has(k)) { const t = new THREE.CanvasTexture(f()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TX.set(k, t); } return TX.get(k)!; };
export const texM = (k: string, f: () => HTMLCanvasElement, rough = 0.8) => mat('tm:' + k, () => new THREE.MeshStandardMaterial({map: tex(k, f), roughness: rough}));
const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

/** a sneeze / spit mist: soft puffs thrown from p along dir, spreading and fading. u = seconds since the burst (0..0.9). base = material index range */
export const Mist: React.FC<{p: V3; dir: V3; u: number; s?: number; col?: string; base?: number; n?: number}> = ({p, dir, u, s = 1, col = '#e8f2dc', base = 300, n = 9}) => {
  if (u <= 0 || u > 0.9) return null;
  return <group position={p}>{Array.from({length: n}, (_, i) => { const a = (i * 2.4) % (2 * PI), sp = (0.6 + ((i * 7) % 5) * 0.12) * s, k = 1 - (1 - Math.min(1, u / 0.5)) ** 2;
    const m = smokeM(col, base + i); m.opacity = 0.55 * (1 - sm(u / 0.9)) * Math.min(1, u / 0.05);
    const x = dir[0] * sp * k + Math.cos(a) * 0.12 * k * s, y = dir[1] * sp * k + Math.sin(a) * 0.12 * k * s, z = dir[2] * sp * k + Math.sin(a * 1.7) * 0.12 * k * s;
    const sc = (0.12 + 0.45 * k) * s; return <sprite key={i} material={m} position={[x, y, z]} scale={[sc, sc, 1]} />; })}</group>;
};

/** a painted cloth banner between two poles (text on both lines) */
export function bannerTex(lines: string[], bg = '#f6f0e0', fg = '#b8282a') { const W = 1024, H = 256, [c, g] = cv(W, H); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#e2b83a'; g.lineWidth = 14; g.strokeRect(10, 10, W - 20, H - 20); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => { g.font = `bold ${i === 0 ? 92 : 64}px Georgia, serif`; let s = 1; while (g.measureText(l).width * s > W - 80) s *= 0.95; g.save(); g.translate(W / 2, H * (lines.length === 1 ? 0.5 : i === 0 ? 0.38 : 0.76)); g.scale(s, s); g.fillText(l, 0, 0); g.restore(); });
  return c; }
export const Banner: React.FC<{p: V3; w: number; h: number; lines: string[]; ry?: number; pole?: number}> = ({p, w, h, lines, ry = 0, pole = 0}) =>
  <group position={p} rotation-y={ry}>
    <mesh material={mat('ban:' + lines.join('|'), () => new THREE.MeshStandardMaterial({map: tex('ban:' + lines.join('|'), () => bannerTex(lines)), roughness: 0.9, side: THREE.DoubleSide}))} castShadow><planeGeometry args={[w, h]} /></mesh>
    {pole > 0 && [-1, 1].map((k) => <mesh key={k} position={[k * (w / 2 + 0.05), h / 2 - pole / 2, 0]} material={std('#e8e2d2', 0.5)} castShadow><cylinderGeometry args={[0.04, 0.05, pole, 10]} /></mesh>)}
  </group>;
/** a string of triangle flags from a to b, sagging */
export const Bunting: React.FC<{a: V3; b: V3; n?: number; sag?: number; cols?: string[]}> = ({a, b, n = 16, sag = 0.5, cols = ['#d82a2a', '#f2c230', '#2a7ad8', '#f4f2ec', '#3aa87a']}) => {
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.13, 0, 0, 0.13, 0, 0, 0, -0.32, 0], 3)); g.computeVertexNormals(); return g; }, []);
  const at = (u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * PI) * sag, a[2] + (b[2] - a[2]) * u], ry = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
  return <>{Array.from({length: n}, (_, i) => { const u = (i + 0.5) / n; return <mesh key={i} geometry={geo} position={at(u)} rotation-y={ry} material={mat('bunt:' + cols[i % cols.length], () => new THREE.MeshStandardMaterial({color: cols[i % cols.length], roughness: 0.8, side: THREE.DoubleSide}))} />; })}
    {Array.from({length: 24}, (_, i) => { const u0 = i / 24, u1 = (i + 1) / 24, p0 = at(u0), p1 = at(u1), m: V3 = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2], L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]).normalize());
      return <mesh key={'c' + i} position={m} quaternion={q} material={std('#f4f2ec', 0.8)}><cylinderGeometry args={[0.008, 0.008, L, 4]} /></mesh>; })}</>;
};

// ---- the salon (Sofi's haircut)
/** a tally card on the wall: "UNDOS" and the big number */
export const TallyCard: React.FC<{p: V3; n: number; ry?: number; w?: number}> = ({p, n, ry = 0, w = 0.7}) =>
  <mesh position={p} rotation-y={ry} material={mat('tally:' + n, () => new THREE.MeshStandardMaterial({roughness: 0.8, map: tex('tally:' + n, () => { const [c, g] = cv(512, 384); g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, 512, 384);
    g.fillStyle = '#2a7ad8'; g.fillRect(0, 0, 512, 90); g.fillStyle = '#ffffff'; g.font = 'bold 64px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('UNDOS', 256, 48);
    g.fillStyle = '#1a1a1a'; g.font = 'bold 210px Arial'; g.fillText(String(n), 256, 245); return c; })}))}><planeGeometry args={[w, w * 0.75]} /></mesh>;
/** scissors: two blades opening by `open` (rad), pointing along local +x */
export const Scissors: React.FC<{p: V3; rot?: [number, number, number]; open?: number; s?: number}> = ({p, rot = [0, 0, 0], open = 0.3, s = 1}) => {
  const steel = std('#d8dce0', 0.2, 0.9), ring = std('#d82a4a', 0.4);
  return <group position={p} rotation={rot} scale={s}>{[-1, 1].map((k) => <group key={k} rotation-z={k * open / 2}>
    <mesh position={[0.06, 0, k * 0.002]} material={steel}><boxGeometry args={[0.12, 0.012, 0.004]} /></mesh>
    <mesh position={[-0.04, k * 0.018, 0]} material={ring}><torusGeometry args={[0.016, 0.005, 6, 14]} /></mesh></group>)}</group>;
};
/** a barber chair (seat + back + chrome pump) facing +z */
export const SalonChair: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => { const red = std('#c8283a', 0.45), chrome = std('#d8dce0', 0.2, 0.9);
  return <group position={p} rotation-y={ry}>
    <mesh position={[0, 0.05, 0]} material={chrome}><cylinderGeometry args={[0.32, 0.36, 0.06, 24]} /></mesh>
    <mesh position={[0, 0.25, 0]} material={chrome}><cylinderGeometry args={[0.06, 0.08, 0.36, 12]} /></mesh>
    <mesh position={[0, 0.47, 0.02]} material={red} castShadow><boxGeometry args={[0.56, 0.12, 0.54]} /></mesh>
    <mesh position={[0, 0.82, -0.24]} material={red} castShadow><boxGeometry args={[0.54, 0.6, 0.1]} /></mesh>
    {[-1, 1].map((k) => <mesh key={k} position={[k * 0.3, 0.62, 0.02]} material={chrome}><boxGeometry args={[0.05, 0.04, 0.46]} /></mesh>)}</group>; };
/** a hairdresser's cape draped from the neck (a cone of cloth) */
export const Cape: React.FC<{p: V3; ry?: number; s?: number; col?: string}> = ({p, ry = 0, s = 1, col = '#f4f2ec'}) =>
  <mesh position={p} rotation-y={ry} scale={s} material={std(col, 0.9)} castShadow><cylinderGeometry args={[0.1, 0.42, 0.62, 18, 1, true]} /></mesh>;

// ---- plaza gags
/** an ice-cream cone (scoop on top); splat = 0..1 the scoop flattened on the ground at p */
export const IceCream: React.FC<{p: V3; rot?: [number, number, number]; col?: string; s?: number}> = ({p, rot = [0, 0, 0], col = '#f4a8c8', s = 1}) =>
  <group position={p} rotation={rot} scale={s}>
    <mesh position={[0, -0.06, 0]} rotation-x={PI} material={std('#d8a05a', 0.8)} castShadow><coneGeometry args={[0.035, 0.13, 12]} /></mesh>
    <mesh position={[0, 0.02, 0]} material={std(col, 0.5)} castShadow><sphereGeometry args={[0.045, 14, 10]} /></mesh></group>;
export const Splat: React.FC<{p: V3; k: number; col?: string; s?: number}> = ({p, k, col = '#f4a8c8', s = 1}) => k <= 0.01 ? null :
  <group position={p} scale={s}><mesh position={[0, 0.012 * (1 - k * 0.5), 0]} scale={[1 + k * 0.8, 0.5 - k * 0.3, 1 + k * 0.7]} material={std(col, 0.4)}><sphereGeometry args={[0.05, 14, 8]} /></mesh>
    <mesh position={[0.03, 0.02, 0.01]} rotation={[0.4, 0, 2.4]} material={std('#d8a05a', 0.8)}><coneGeometry args={[0.035, 0.13, 12]} /></mesh></group>;
/** a beach ball (striped) */
export const Ball: React.FC<{p: V3; spin?: number; r?: number}> = ({p, spin = 0, r = 0.12}) => {
  const m = mat('ball', () => new THREE.MeshStandardMaterial({roughness: 0.45, map: tex('ball', () => { const [c, g] = cv(256, 128); const C = ['#e84a4a', '#f4f2ec', '#2a7ad8', '#f4f2ec', '#f2c230', '#f4f2ec'];
    C.forEach((col, i) => { g.fillStyle = col; g.fillRect(i * 256 / 6, 0, 256 / 6 + 1, 128); }); return c; })}));
  return <mesh position={p} rotation={[spin, spin * 0.6, 0]} material={m} castShadow><sphereGeometry args={[r, 20, 14]} /></mesh>;
};

// ---- Leo's skips
/** a plate of broccoli: n florets left (0..8) */
export const Broccoli: React.FC<{p: V3; n?: number}> = ({p, n = 8}) => { const g = std('#3a8a2a', 0.8), g2 = std('#4aa03a', 0.8), st = std('#8ac06a', 0.7);
  return <group position={p}><mesh position={[0, 0.008, 0]} material={std('#f8f6f0', 0.3)} receiveShadow><cylinderGeometry args={[0.14, 0.11, 0.016, 28]} /></mesh>
    {Array.from({length: 8}, (_, i) => { if (i >= Math.round(n)) return null; const a = i * 2.4, r = 0.03 + (i % 3) * 0.028, x = Math.cos(a) * r, z = Math.sin(a) * r;
      return <group key={i} position={[x, 0.016, z]} rotation={[Math.sin(a) * 0.4, a, Math.cos(a) * 0.4]}><mesh position={[0, 0.02, 0]} material={st}><cylinderGeometry args={[0.009, 0.012, 0.04, 6]} /></mesh>
        {[[0, 0.05, 0], [0.018, 0.045, 0.008], [-0.016, 0.046, -0.01], [0.004, 0.048, -0.019]].map(([a1, b, c], k) => <mesh key={k} position={[a1, b, c]} material={k % 2 ? g : g2}><sphereGeometry args={[0.016, 8, 6]} /></mesh>)}</group>; })}</group>; };
/** a fork (lying or held), along local +z */
export const Fork: React.FC<{p: V3; rot?: [number, number, number]}> = ({p, rot = [0, 0, 0]}) => <group position={p} rotation={rot}>
  <mesh material={std('#d8dce0', 0.25, 0.9)}><boxGeometry args={[0.012, 0.005, 0.15]} /></mesh>
  {[-0.009, -0.003, 0.003, 0.009].map((x) => <mesh key={x} position={[x, 0, 0.09]} material={std('#d8dce0', 0.25, 0.9)}><boxGeometry args={[0.003, 0.004, 0.04]} /></mesh>)}</group>;
/** the queue barrier: posts with a red rope along a polyline (y = ground) */
export const QueueRope: React.FC<{pts: V3[]}> = ({pts}) => { const post = std('#d8b850', 0.3, 0.8), rope = std('#c8283a', 0.7);
  return <>{pts.map((p, i) => <group key={i} position={p}><mesh position={[0, 0.5, 0]} material={post} castShadow><cylinderGeometry args={[0.03, 0.03, 1.0, 8]} /></mesh><mesh position={[0, 0.02, 0]} material={post}><cylinderGeometry args={[0.14, 0.16, 0.04, 14]} /></mesh></group>)}
    {pts.slice(1).map((b, i) => { const a = pts[i], m: V3 = [(a[0] + b[0]) / 2, a[1] + 0.86, (a[2] + b[2]) / 2], L = Math.hypot(b[0] - a[0], b[2] - a[2]);
      return <mesh key={'r' + i} position={m} rotation={[0, Math.atan2(b[0] - a[0], b[2] - a[2]), 0]} material={rope}><boxGeometry args={[0.03, 0.03, L]} /></mesh>; })}</>; };
/** a sign on a post (two lines) */
export const PostSign: React.FC<{p: V3; lines: string[]; ry?: number; bg?: string; fg?: string; w?: number}> = ({p, lines, ry = 0, bg = '#f2c230', fg = '#1a1a1a', w = 0.9}) =>
  <group position={p} rotation-y={ry}><mesh position={[0, 0.9, 0]} material={std('#3a3a3a', 0.5)}><cylinderGeometry args={[0.035, 0.035, 1.8, 8]} /></mesh>
    <mesh position={[0, 1.9, 0.04]} material={mat('ps:' + lines.join('|') + bg, () => new THREE.MeshStandardMaterial({roughness: 0.7, map: tex('ps:' + lines.join('|') + bg, () => { const [c, g] = cv(512, 300); g.fillStyle = bg; g.fillRect(0, 0, 512, 300);
      g.strokeStyle = fg; g.lineWidth = 12; g.strokeRect(10, 10, 492, 280); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      lines.forEach((l, i) => { g.font = `bold ${i === 0 ? 64 : 96}px Arial`; g.fillText(l, 256, lines.length === 1 ? 150 : 90 + i * 120); }); return c; })}))}><planeGeometry args={[w, w * 300 / 512]} /></mesh></group>;
/** a street bin */
export const Bin: React.FC<{p: V3}> = ({p}) => <group position={p}><mesh position={[0, 0.45, 0]} material={std('#2a6a3a', 0.5)} castShadow><cylinderGeometry args={[0.28, 0.24, 0.9, 18, 1, true]} /></mesh>
  <mesh position={[0, 0.9, 0]} rotation-x={PI / 2} material={std('#1a4a2a', 0.5)}><torusGeometry args={[0.28, 0.025, 6, 24]} /></mesh><mesh position={[0, 0.02, 0]} material={std('#1a3a20', 0.6)}><cylinderGeometry args={[0.24, 0.24, 0.04, 18]} /></mesh></group>;
/** braces on Leo's teeth: a steel wire with square brackets, in front of the mouth (p = mouth centre, ry = his facing) */
export const Braces: React.FC<{p: V3; ry: number; s?: number; k?: number}> = ({p, ry, s = 1, k = 1}) => k <= 0.01 ? null : <group position={p} rotation-y={ry} scale={s * k}>
  <mesh material={std('#e8eef2', 0.15, 1)}><boxGeometry args={[0.2, 0.008, 0.006]} /></mesh>
  {Array.from({length: 7}, (_, i) => <mesh key={i} position={[-0.09 + i * 0.03, 0, 0.003]} material={std('#f4f8fa', 0.1, 1)}><boxGeometry args={[0.016, 0.016, 0.008]} /></mesh>)}
  <mesh position={[0, -0.002, -0.004]} material={std('#ffffff', 0.3)}><boxGeometry args={[0.22, 0.03, 0.004]} /></mesh></group>;
/** the dentist's drill (a handpiece on a cable) */
export const Drill: React.FC<{p: V3; rot?: [number, number, number]; spin?: number}> = ({p, rot = [0, 0, 0], spin = 0}) => <group position={p} rotation={rot}>
  <mesh material={std('#f4f8f8', 0.3)}><cylinderGeometry args={[0.014, 0.018, 0.17, 10]} /></mesh>
  <mesh position={[0, 0.095, 0.012]} rotation-x={0.4} material={std('#d8dce0', 0.2, 0.9)}><cylinderGeometry args={[0.01, 0.012, 0.04, 8]} /></mesh>
  <mesh position={[0, 0.115, 0.03]} rotation-y={spin} material={std('#c8ccd0', 0.2, 1)}><cylinderGeometry args={[0.002, 0.002, 0.03, 4]} /></mesh></group>;
/** the birthday party aftermath (k 0 = nothing, 1 = all): banner, balloons on the floor and drooping, the cake with one slice left, hats, confetti */
export const PartyMess: React.FC<{p: V3; k: number; table: V3; name?: string}> = ({p, k, table, name = 'LEO'}) => { if (k <= 0.01) return null; const cols = ['#e84a8a', '#3a8ac8', '#f2c230', '#3aa87a', '#a86ad8', '#f08a24'];
  return <group>
    <Banner p={[p[0], p[1], p[2]]} w={2.4} h={0.45} lines={[`HAPPY BIRTHDAY ${name}!`]} />
    {Array.from({length: 9}, (_, i) => { const x = table[0] - 1.6 + (i % 5) * 0.75 + ((i * 37) % 10) / 30, z = table[2] - 1.0 + Math.floor(i / 5) * 2.1 + ((i * 13) % 10) / 25, low = i % 3 !== 0;
      return <group key={i} position={[x, low ? 0.16 : 0.5 + (i % 2) * 0.3, z]} scale={k}><mesh scale={[1, low ? 0.75 : 1.15, 1]} material={std(cols[i % cols.length], 0.25)} castShadow><sphereGeometry args={[0.16, 14, 10]} /></mesh>
        {!low && <mesh position={[0, -0.45, 0]} material={std('#f4f2ec', 0.6)}><cylinderGeometry args={[0.003, 0.003, 0.6, 4]} /></mesh>}</group>; })}
    {/* the cake: one slice left, a candle still smoking */}
    <group position={[table[0] - 0.2, table[1] + 0.79, table[2] + 0.05]} scale={k}><mesh position={[0, 0.005, 0]} material={std('#f8f6f0', 0.3)}><cylinderGeometry args={[0.2, 0.18, 0.012, 28]} /></mesh>
      <mesh position={[0.02, 0.06, 0.02]} rotation-y={0.4} material={std('#f4e0c8', 0.6)}><cylinderGeometry args={[0.16, 0.16, 0.1, 28, 1, false, 0, 0.7]} /></mesh>
      <mesh position={[0.02, 0.112, 0.02]} rotation-y={0.4} material={std('#e84a8a', 0.5)}><cylinderGeometry args={[0.162, 0.162, 0.012, 28, 1, false, 0, 0.7]} /></mesh>
      <mesh position={[0.08, 0.15, 0.08]} material={std('#3a8ac8', 0.5)}><cylinderGeometry args={[0.006, 0.006, 0.07, 6]} /></mesh></group>
    {/* party hats + plates */}
    {[[-0.6, -0.25], [0.3, 0.3], [0.55, -0.3]].map(([x, z], i) => <mesh key={i} position={[table[0] + x, table[1] + 0.86, table[2] + z]} rotation-z={i === 1 ? 1.4 : 0.1} scale={k} material={std(cols[(i + 2) % 6], 0.6)} castShadow><coneGeometry args={[0.06, 0.16, 14]} /></mesh>)}
    {/* confetti on the floor */}
    {Array.from({length: 60}, (_, i) => { const x = table[0] - 2 + ((i * 53) % 100) / 25, z = table[2] - 1.6 + ((i * 31) % 100) / 30;
      return <mesh key={'c' + i} position={[x, 0.004, z]} rotation={[-PI / 2, 0, i]} material={std(cols[i % 6], 0.6)}><planeGeometry args={[0.03 * k, 0.018 * k]} /></mesh>; })}
  </group>; };
