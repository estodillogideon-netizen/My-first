// ENGINE kit haunted/sets2 (2026-12-20, 22_haunted): the second-half sets + small props of Maple Falls.
//   THRIFT   "Second Chance Thrift" inside (world x 7000): shelves of old housewares - every one has a face - with flowers, candles and
//            R.I.P. price tags in front of them, like a cemetery. Cool fluorescent light, the shop window onto Main Street.
//   BATH     Leo's bathroom (world x 6100): white subway tile, blue paint, hex floor, the toilet (Harold) against the north wall, sink +
//            mirror (west), tub + shower curtain (east), the door in the south wall. Walls are one-sided: the camera can shoot from outside.
//   props: Sign (yard sign on a stake), Tape (police tape), DinChair, Keys, Bowl (cereal), CerealBox, Calendar, Knife, Fork, BathDoor (the
//            bathroom door in Leo's house, west wall), Oldies (small faced housewares: lamp, kettle, radio, mixer, fan, phone, clock).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Face, type FaceP, type V3, useEnv, emat, phys} from './objects';
import {Shell} from '../rectangle/rooms';
import {std, Bx, Cy, texM, tiles, paint, boards, mat} from '../searchhistory/rooms';
import {cv} from '../suburb/matlib';
const PI = Math.PI;
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const TX = new Map<string, THREE.Texture>();
const ctex = (k: string, f: () => HTMLCanvasElement) => { if (!TX.has(k)) { const t = new THREE.CanvasTexture(f()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TX.set(k, t); } return TX.get(k)!; };
const tm = (k: string, f: () => HTMLCanvasElement, rough = 0.7, emi = 0) => mat('s2:' + k, () => new THREE.MeshStandardMaterial({map: ctex(k, f), roughness: rough, ...(emi ? {emissive: '#ffffff', emissiveMap: ctex(k, f), emissiveIntensity: emi} : {})}));

// ------------------------------------------------------------------ text panels
/** a sign face: lines of text, centred */
export function signCanvas(lines: string[], bg: string, fg: string, W = 512, H = 320, font = 'Arial Black, Arial', strike = false) { const [c, g] = cv(W, H); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(12, 12, W - 24, H - 24); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const n = lines.length, fs = Math.min(120, (H - 60) / n * 0.8); lines.forEach((s, i) => { let f = fs; g.font = `900 ${f}px ${font}`; while (g.measureText(s).width > W - 60 && f > 10) { f -= 4; g.font = `900 ${f}px ${font}`; } g.fillText(s, W / 2, 30 + (H - 60) * (i + 0.5) / n); });
  if (strike) { g.strokeStyle = '#d81e1e'; g.lineWidth = 26; g.beginPath(); g.arc(W / 2, H / 2, H / 2 - 22, 0, 7); g.stroke(); g.beginPath(); g.moveTo(W / 2 - (H / 2 - 30) * 0.7, H / 2 - (H / 2 - 30) * 0.7); g.lineTo(W / 2 + (H / 2 - 30) * 0.7, H / 2 + (H / 2 - 30) * 0.7); g.stroke(); }
  return c; }
/** a yard sign on a wooden stake (faces +z), w x h board */
export const Sign: React.FC<{p: V3; ry?: number; lines: string[]; bg?: string; fg?: string; w?: number; h?: number; post?: number; strike?: boolean; tilt?: number}> = ({p, ry = 0, lines, bg = '#f4f0e4', fg = '#1a1a1a', w = 0.7, h = 0.45, post = 0.6, strike = false, tilt = 0}) => {
  const m = tm('sign:' + lines.join('|') + bg + fg + strike, () => signCanvas(lines, bg, fg, 512, Math.round(512 * h / w), undefined, strike), 0.7);
  return <group position={p} rotation={[0, ry, tilt]}><Bx s={[0.05, post + h * 0.5, 0.03]} p={[0, (post + h * 0.5) / 2, -0.03]} m={std('#8a6a44', 0.8)} />
    <mesh position={[0, post + h / 2, 0]} material={m} castShadow><boxGeometry args={[w, h, 0.012]} /></mesh></group>; };
/** a flat text panel (faces +z): shop signs, banners */
export const Panel: React.FC<{p: V3; ry?: number; rx?: number; lines: string[]; bg?: string; fg?: string; w: number; h: number; glow?: number}> = ({p, ry = 0, rx = 0, lines, bg = '#1a1a1a', fg = '#f2d070', w, h, glow = 0}) => {
  const m = tm('panel:' + lines.join('|') + bg + fg + glow, () => signCanvas(lines, bg, fg, 1024, Math.max(64, Math.round(1024 * h / w))), 0.6, glow);
  return <mesh position={p} rotation={[rx, ry, 0]} material={m}><planeGeometry args={[w, h]} /></mesh>; };
function tapeTex() { const W = 1024, H = 32, [c, g] = cv(W, H); g.fillStyle = '#f2d020'; g.fillRect(0, 0, W, H); g.fillStyle = '#111'; g.font = 'bold 22px Arial'; g.textBaseline = 'middle';
  for (let x = 12; x < W; x += 256) g.fillText(x % 512 < 256 ? 'POLICE LINE' : 'DO NOT CROSS', x, H / 2 + 1); return c; }
/** police tape from a to b (a slight sag), 7 cm wide, both sides */
export const Tape: React.FC<{a: V3; b: V3; sag?: number}> = ({a, b, sag = 0.06}) => {
  const m = useMemo(() => mat('s2:tape', () => { const t = new THREE.CanvasTexture(tapeTex()); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({map: t, roughness: 0.5, side: THREE.FrontSide}); }), []);
  // the back face gets its own material + mirrored u so the print reads correctly from both sides
  const mB = useMemo(() => mat('s2:tapeB', () => { const q = ((m as THREE.MeshStandardMaterial).map as THREE.Texture).clone(); q.needsUpdate = true; q.repeat.set(-1, 1); return new THREE.MeshStandardMaterial({map: q, roughness: 0.5, side: THREE.BackSide}); }), [m]);
  const g = useMemo(() => { const n = 16, L = Math.hypot(b[0] - a[0], b[2] - a[2]), pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) { const u = i / n, x = a[0] + (b[0] - a[0]) * u, z = a[2] + (b[2] - a[2]) * u, y = a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u);
      pos.push(x, y + 0.035, z, x, y - 0.035, z); uv.push(u * L / 3.2, 1, u * L / 3.2, 0); if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.setIndex(idx); G.computeVertexNormals(); return G; }, [a.join(), b.join(), sag]);
  return <><mesh geometry={g} material={m} /><mesh geometry={g} material={mB} /></>; };

// ------------------------------------------------------------------ small faced housewares (the dead at the thrift store / the yard sale)
export type OldKind = 'lamp' | 'kettle' | 'radio' | 'mixer' | 'fan' | 'phone' | 'clock' | 'iron';
/** one old houseware with a small face (front +z); face extras merged in. ~0.2-0.45 m tall */
export const Oldie: React.FC<{kind: OldKind; p: V3; ry?: number; t: number; face?: Partial<FaceP>; seed?: number}> = ({kind, p, ry = 0, t, face = {}, seed = 1}) => {
  const env = useEnv();
  const chrome = emat('s2chrome', env, () => new THREE.MeshStandardMaterial({color: '#e8eaee', metalness: 1, roughness: 0.14}), 1.1);
  const f: FaceP = {t, seed, blink: true, mood: -0.2, brow: 0.3, ...face};
  const pastel = ['#9ad0c0', '#f0b8c0', '#f2e0a0', '#a8c0e8'][seed % 4];
  const body = emat('s2pastel' + seed % 4, env, () => phys({color: pastel, roughness: 0.3, clearcoat: 0.8}), 0.6);
  return <group position={p} rotation-y={ry}>
    {kind === 'lamp' && <><Cy r={0.07} r2={0.08} h={0.03} p={[0, 0.015, 0]} m={chrome} /><mesh position={[0, 0.12, 0]} material={body}><sphereGeometry args={[0.075, 24, 16]} /></mesh>
      <Cy r={0.008} h={0.14} p={[0, 0.25, 0]} m={chrome} /><mesh position={[0, 0.36, 0]}><cylinderGeometry args={[0.08, 0.13, 0.15, 24, 1, true]} /><meshStandardMaterial color="#f2e8c8" roughness={0.9} side={THREE.DoubleSide} /></mesh>
      <Face f={f} w={0.11} p={[0, 0.12, 0.072]} lidM={body} /></>}
    {kind === 'kettle' && <><mesh position={[0, 0.1, 0]} scale={[1, 0.85, 1]} material={chrome}><sphereGeometry args={[0.1, 28, 18]} /></mesh>
      <mesh position={[0, 0.2, -0.0]} rotation-x={PI / 2} material={std('#1a1a1a', 0.4)}><torusGeometry args={[0.06, 0.012, 8, 20, PI]} /></mesh>
      <mesh position={[0.11, 0.1, 0]} rotation-z={-0.8} material={chrome}><cylinderGeometry args={[0.012, 0.02, 0.09, 10]} /></mesh>
      <Face f={f} w={0.12} p={[0, 0.1, 0.095]} lidM={chrome} /></>}
    {kind === 'radio' && <><Bx s={[0.34, 0.22, 0.16]} p={[0, 0.11, 0]} m={std('#7a4a26', 0.45)} /><mesh position={[0, 0.13, 0.081]}><planeGeometry args={[0.3, 0.12]} /><meshStandardMaterial color="#d8c8a0" roughness={0.9} /></mesh>
      {[-0.1, 0.1].map((x) => <Cy key={x} r={0.018} h={0.02} rx={PI / 2} p={[x, 0.035, 0.085]} m={std('#2a1a10', 0.4)} />)}
      <Face f={f} w={0.15} p={[0, 0.13, 0.085]} lidM={std('#7a4a26', 0.45)} /></>}
    {kind === 'mixer' && <><Bx s={[0.2, 0.03, 0.3]} p={[0, 0.015, 0]} m={body} /><Bx s={[0.08, 0.26, 0.08]} p={[0, 0.15, -0.1]} m={body} />
      <mesh position={[0, 0.3, 0.0]} rotation-x={PI / 2} scale={[1, 1.4, 1]} material={body}><capsuleGeometry args={[0.06, 0.12, 8, 16]} /></mesh>
      <mesh position={[0, 0.09, 0.06]} material={chrome}><cylinderGeometry args={[0.09, 0.06, 0.12, 24]} /></mesh>
      <Face f={f} w={0.1} p={[0, 0.31, 0.15]} lidM={body} /></>}
    {kind === 'fan' && <><Cy r={0.08} h={0.03} p={[0, 0.015, 0]} m={std('#3a5a6a', 0.4)} /><Cy r={0.012} h={0.2} p={[0, 0.13, 0]} m={chrome} />
      <mesh position={[0, 0.3, 0]} rotation-x={PI / 2}><torusGeometry args={[0.13, 0.006, 6, 32]} /><primitive object={chrome} attach="material" /></mesh>
      <mesh position={[0, 0.3, 0]} rotation-z={t * 0.3}>{[0, 1, 2].map((i) => <mesh key={i} rotation-z={i * 2.09} position={[0, 0, 0]}><boxGeometry args={[0.03, 0.2, 0.003]} /><meshStandardMaterial color="#3a5a6a" roughness={0.4} /></mesh>)}</mesh>
      <Face f={f} w={0.1} p={[0, 0.3, 0.02]} lidM={std('#3a5a6a', 0.4)} /></>}
    {kind === 'phone' && <><Bx s={[0.2, 0.1, 0.22]} p={[0, 0.05, 0]} m={body} rx={-0.15} /><mesh position={[0, 0.12, 0]} rotation-z={PI / 2} material={body}><capsuleGeometry args={[0.025, 0.16, 6, 12]} /></mesh>
      <Cy r={0.055} h={0.01} rx={PI / 2 - 0.15} p={[0, 0.06, 0.105]} m={std('#f2f0ea', 0.3)} />
      <Face f={f} w={0.09} p={[0, 0.065, 0.115]} rx={-0.15} lidM={body} /></>}
    {kind === 'clock' && <><Cy r={0.13} h={0.05} rx={PI / 2} p={[0, 0.15, 0]} m={std('#5a3a22', 0.4)} /><Cy r={0.11} h={0.01} rx={PI / 2} p={[0, 0.15, 0.026]} m={std('#f2ecdc', 0.5)} />
      <Face f={f} w={0.12} p={[0, 0.16, 0.035]} lidM={std('#f2ecdc', 0.5)} /></>}
    {kind === 'iron' && <><mesh position={[0, 0.05, 0]} scale={[0.6, 0.45, 1]} material={chrome}><sphereGeometry args={[0.13, 24, 12, 0, PI * 2, 0, PI / 2]} /></mesh>
      <Bx s={[0.03, 0.03, 0.14]} p={[0, 0.13, -0.01]} m={std('#2a2a2a', 0.4)} /><Face f={f} w={0.08} p={[0, 0.06, 0.08]} rx={-0.5} lidM={chrome} /></>}
  </group>;
};
/** flowers in a little vase + a candle (the "grave" offerings) */
export const Offering: React.FC<{p: V3; t: number; seed?: number}> = ({p, t, seed = 1}) => { const r = R(seed * 13 + 5); const cols = ['#e83a4a', '#f2c230', '#f4f0f0', '#e870a0', '#a060d0'];
  return <group position={p}><Cy r={0.025} r2={0.02} h={0.07} p={[0, 0.035, 0]} m={std('#c8d8e8', 0.1)} />
    {[0, 1, 2, 3].map((i) => { const a = i * 1.7 + seed, x = Math.cos(a) * 0.02, z = Math.sin(a) * 0.02; return <group key={i}><Cy r={0.003} h={0.12} p={[x, 0.12, z]} m={std('#3a6a2a', 0.8)} seg={4} />
      <mesh position={[x * 1.6, 0.18 + r() * 0.03, z * 1.6]}><sphereGeometry args={[0.018, 8, 6]} /><meshStandardMaterial color={cols[(i + seed) % cols.length]} roughness={0.7} /></mesh></group>; })}
    <group position={[0.07, 0, 0.02]}><Cy r={0.014} h={0.06} p={[0, 0.03, 0]} m={std('#c83a2a', 0.5)} />
      <mesh position={[0, 0.075, 0]} scale={[1, 1.7 + 0.25 * Math.sin(t * 13 + seed), 1]}><sphereGeometry args={[0.007, 8, 6]} /><meshStandardMaterial color="#ffd870" emissive="#ffb030" emissiveIntensity={3} /></mesh></group>
    <mesh position={[-0.05, 0.03, 0.04]} rotation={[-0.3, 0.2, 0]} material={tm('rip', () => signCanvas(['R.I.P.', '$2.99'], '#f4f0e4', '#1a1a1a', 128, 96), 0.7)}><planeGeometry args={[0.05, 0.038]} /></mesh>
  </group>; };

// ------------------------------------------------------------------ THRIFT (inside)
export const THRIFT0: V3 = [7000, 0, 0];
export const thAt = (x: number, y: number, z: number): V3 => [THRIFT0[0] + x, y, THRIFT0[2] + z];
const TH = {w: 9, d: 7, h: 3.1};
const KINDS: OldKind[] = ['lamp', 'kettle', 'radio', 'mixer', 'fan', 'phone', 'clock', 'iron'];
/** shelf slots (room-local): 3 shelf units on the north wall x 3 levels, + a table in the middle */
export const thriftSlots = (): {p: V3; kind: OldKind; seed: number}[] => { const o: {p: V3; kind: OldKind; seed: number}[] = []; let s = 0;
  for (const cx of [-2.6, 0, 2.6]) for (const [y, n] of [[0.5, 3], [1.05, 3], [1.6, 3]] as [number, number][]) for (let i = 0; i < n; i++) o.push({p: [cx - 0.75 + i * 0.75, y, -TH.d / 2 + 0.45], kind: KINDS[s % KINDS.length], seed: s++ + 3});
  for (let i = 0; i < 4; i++) o.push({p: [-1.2 + i * 0.8, 0.78, 0.3], kind: KINDS[(s + 3) % KINDS.length], seed: s++ + 3});
  return o; };
export const Thrift: React.FC<{t: number; faces?: (i: number) => Partial<FaceP>}> = ({t, faces = () => ({})}) => {
  const {w, d, h} = TH;
  const wall = useMemo(() => texM('thwall', () => paint('#d8dcc8', 9), 3, 2, 0.95), []), floor = useMemo(() => texM('thfloor', () => tiles('#d8d4c8', '#b8b4a8', 8, 'rgba(120,120,110,0.6)'), 5, 4, 0.4), []);
  const slots = useMemo(thriftSlots, []);
  return <group position={THRIFT0}>
    <Shell w={w} d={d} h={h} wall={wall} floor={floor} wins={[{wall: 's', c: -1.5, y0: 0.5, y1: 2.6, w: 4.0, view: 'day', frame: '#2a2a2a'}]} base="#5a5a52" trim="#5a5a52" />
    {/* metal shelf units on the north wall */}
    {[-2.6, 0, 2.6].map((cx) => <group key={cx} position={[cx, 0, -d / 2 + 0.45]}>
      {[0.48, 1.03, 1.58, 2.13].map((y) => <Bx key={y} s={[2.3, 0.025, 0.5]} p={[0, y, 0]} m={std('#8a8e92', 0.4, 0.5)} />)}
      {[-1.15, 1.15].map((x) => [-0.24, 0.24].map((z) => <Bx key={x + ':' + z} s={[0.03, 2.2, 0.03]} p={[x, 1.1, z]} m={std('#6a6e72', 0.4, 0.5)} />))}</group>)}
    {/* the middle table */}
    <Bx s={[3.4, 0.04, 0.9]} p={[0, 0.76, 0.3]} m={std('#a8845a', 0.6)} />{[[-1.6, -0.35], [1.6, -0.35], [-1.6, 0.95], [1.6, 0.95]].map(([x, z], i) => <Cy key={i} r={0.025} h={0.74} p={[x, 0.37, z]} m={std('#3a3a3a', 0.4, 0.6)} />)}
    {/* every old thing has a face + flowers, a candle and an R.I.P. tag */}
    {slots.map((s, i) => <group key={i}><Oldie kind={s.kind} p={[s.p[0], s.p[1], s.p[2]]} t={t} seed={s.seed} face={faces(i)} /><Offering p={[s.p[0] + 0.22, s.p[1], s.p[2] + 0.1]} t={t} seed={s.seed} /></group>)}
    {/* the shop sign on the back wall, racks of old clothes on the west, a "SECOND CHANCE" banner */}
    <Panel p={[0, 2.65, -d / 2 + 0.02]} lines={['SECOND CHANCE THRIFT']} bg="#2a4a3a" fg="#f2e8c8" w={3.6} h={0.42} />
    {[-1, 1].map((k) => <group key={k} position={[-w / 2 + 0.6, 0, k * 1.4]}><Cy r={0.012} h={1.4} p={[0, 0.7, -0.6]} m={std('#8a8e92', 0.3, 0.8)} /><Cy r={0.012} h={1.4} p={[0, 0.7, 0.6]} m={std('#8a8e92', 0.3, 0.8)} />
      <Cy r={0.012} h={1.2} rx={PI / 2} p={[0, 1.4, 0]} m={std('#8a8e92', 0.3, 0.8)} />
      {Array.from({length: 9}, (_, i) => <Bx key={i} s={[0.4, 0.7 + 0.06 * ((i * 7 + k) % 3), 0.03]} p={[0, 1.02 - 0.03 * ((i * 7 + k) % 3), -0.5 + i * 0.125]} ry={0.28} m={std(['#8a3a2a', '#3a5a7a', '#c8a050', '#5a6a3a', '#7a4a6a'][(i + k) % 5], 0.9)} />)}</group>)}
    {/* fluorescent tubes */}
    {[-2.5, 0, 2.5].map((x) => <group key={x}><Bx s={[1.3, 0.05, 0.14]} p={[x, h - 0.04, -0.6]} m={std('#f2f2f0', 0.4)} cast={false} />
      <mesh position={[x, h - 0.07, -0.6]}><boxGeometry args={[1.2, 0.02, 0.08]} /><meshStandardMaterial color="#f4f8ff" emissive="#eef4ff" emissiveIntensity={1.6} /></mesh></group>)}
    <pointLight position={[-2.5, h - 0.4, -0.8]} intensity={3.2} distance={7} decay={1.4} color="#eef2ff" />
    <pointLight position={[2.5, h - 0.4, -0.8]} intensity={3.2} distance={7} decay={1.4} color="#eef2ff" />
    <pointLight position={[0, h - 0.4, 1.2]} intensity={2.6} distance={7} decay={1.4} color="#fff4e0" />
  </group>;
};

// ------------------------------------------------------------------ BATH
export const BATH0: V3 = [6100, 0, 0];
export const bAt = (x: number, y: number, z: number): V3 => [BATH0[0] + x, y, BATH0[2] + z];
export const BS = {w: 3.0, d: 2.6, h: 2.6, toilet: [0, 0, -1.3 + 0.27] as V3, door: [0.6, 0, 1.3] as V3};
function hexTex() { const S = 512, [c, g] = cv(S, S); g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, S, S); const r = 22, hx = r * Math.sqrt(3);
  for (let row = -1, y = 0; y < S + r * 2; row++, y += r * 1.5) for (let x = (row % 2) * hx / 2 - hx; x < S + hx; x += hx) { g.beginPath(); for (let k = 0; k < 6; k++) { const a = PI / 6 + k * PI / 3; g.lineTo(x + Math.cos(a) * (r - 1.5), y + Math.sin(a) * (r - 1.5)); } g.closePath();
    g.fillStyle = (Math.abs(row * 7 + Math.round(x / hx) * 3) % 9 === 0) ? '#2a2a2e' : '#f6f6f2'; g.fill(); } g.strokeStyle = 'rgba(150,150,150,0.5)'; return c; }
export const Bath: React.FC<{t: number; light?: number; morning?: number}> = ({t, light = 1, morning = 0}) => {
  const {w, d, h} = BS;
  const wall = useMemo(() => texM('bwall', () => paint('#a8c8d8', 4), 2, 2, 0.9), []), floor = useMemo(() => texM('bhex', hexTex, 3, 3, 0.3), []);
  const sub = useMemo(() => texM('bsub', () => tiles('#f6f6f2', '#f6f6f2', 8, 'rgba(170,170,165,0.9)'), 4, 1, 0.15), []);
  const env = useEnv();
  const por = emat('porcelain', env, () => phys({color: '#d2d0ca', roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.08}), 0.5);
  const chrome = emat('chrome2', env, () => new THREE.MeshStandardMaterial({color: '#f2f4f6', metalness: 1, roughness: 0.08}), 1.2);
  const mirror = emat('mirror', env, () => new THREE.MeshStandardMaterial({color: '#dfe6ea', metalness: 1, roughness: 0.03}), 1.4);
  return <group position={BATH0}>
    <Shell w={w} d={d} h={h} wall={wall} floor={floor} wins={[{wall: 'n', c: 0.9, y0: 1.75, y1: 2.3, w: 0.6, view: 'day', frame: '#f6f4ee'}]} base="#f6f4ee" trim="#f6f4ee" />
    {/* wainscot tile to 1.2 m with a cap rail */}
    {([['n', 0, -d / 2 + 0.006, 0, w], ['s', 0, d / 2 - 0.006, PI, w], ['w', -w / 2 + 0.006, 0, PI / 2, d], ['e', w / 2 - 0.006, 0, -PI / 2, d]] as [string, number, number, number, number][]).map(([k, x, z, ry, L]) =>
      <group key={k} position={[x, 0, z]} rotation-y={ry}><mesh position={[0, 0.6, 0]} material={sub}><planeGeometry args={[L, 1.2]} /></mesh><Bx s={[L, 0.04, 0.03]} p={[0, 1.22, 0.01]} m={std('#f6f6f2', 0.2)} cast={false} /></group>)}
    {/* the sink on a pedestal + the mirror cabinet (west wall) */}
    <group position={[-w / 2 + 0.3, 0, -0.35]} rotation-y={PI / 2}><Cy r={0.09} r2={0.12} h={0.78} p={[0, 0.39, 0]} m={por} /><mesh position={[0, 0.82, 0.02]} scale={[1, 0.35, 0.8]} material={por}><sphereGeometry args={[0.28, 28, 14]} /></mesh>
      <Cy r={0.012} h={0.14} p={[0, 0.96, -0.14]} m={chrome} /><mesh position={[0, 1.03, -0.09]} rotation-x={PI / 2} material={chrome}><torusGeometry args={[0.05, 0.01, 8, 16, PI]} /></mesh>
      <Bx s={[0.56, 0.72, 0.1]} p={[0, 1.62, -0.25]} m={std('#f6f4ee', 0.4)} /><mesh position={[0, 1.62, -0.198]} material={mirror}><planeGeometry args={[0.5, 0.66]} /></mesh></group>
    {/* the tub + shower curtain (east) */}
    <group position={[w / 2 - 0.38, 0, 0.1]}><Bx s={[0.74, 0.55, 1.6]} p={[0, 0.275, 0]} m={por} /><Bx s={[0.6, 0.02, 1.45]} p={[0, 0.54, 0]} m={std('#e8eef0', 0.1)} cast={false} />
      <Cy r={0.012} h={1.7} rx={PI / 2} p={[-0.36, 1.95, 0]} m={chrome} />
      {Array.from({length: 14}, (_, i) => <mesh key={i} position={[-0.36 + 0.02 * Math.sin(i * 1.3), 1.25, -0.78 + i * 0.12]} rotation-y={PI / 2 + (i % 2 ? 0.25 : -0.25)}><planeGeometry args={[0.13, 1.4]} /><meshStandardMaterial color={i % 4 < 2 ? '#e8f0f4' : '#f6c8a0'} roughness={0.6} side={THREE.DoubleSide} /></mesh>)}</group>
    {/* towel bar + towel, toilet paper, a magazine rack, a little plant on the sill, a rubber duck */}
    <group position={[-0.7, 0, -d / 2 + 0.03]}><Cy r={0.01} h={0.6} rz={PI / 2} p={[0, 1.4, 0.06]} m={chrome} /><Bx s={[0.4, 0.55, 0.03]} p={[0, 1.18, 0.07]} m={std('#c8582a', 0.95)} /></group>
    <group position={[0.42, 0.72, -d / 2 + 0.3]}><Cy r={0.055} h={0.1} rz={PI / 2} p={[0, 0, 0]} m={std('#ffffff', 0.9)} /><Cy r={0.008} h={0.14} rz={PI / 2} p={[0, 0, 0]} m={chrome} /></group>
    <group position={[-0.5, 0, -d / 2 + 0.35]}><Bx s={[0.22, 0.3, 0.12]} p={[0, 0.15, 0]} m={std('#6a4428', 0.6)} /><Bx s={[0.18, 0.24, 0.02]} p={[0, 0.3, 0.02]} rx={-0.2} m={std('#c83a2a', 0.7)} /></group>
    <mesh position={[w / 2 - 0.2, 0.6, 0.8]}><sphereGeometry args={[0.04, 12, 10]} /><meshStandardMaterial color="#f2d020" roughness={0.3} /></mesh>
    {/* the door frame (south wall, open into the hall) */}
    <group position={[BS.door[0], 0, d / 2 - 0.02]}>{[-0.45, 0.45].map((x) => <Bx key={x} s={[0.08, 2.12, 0.12]} p={[x, 1.06, 0]} m={std('#f6f4ee', 0.4)} />)}<Bx s={[0.98, 0.08, 0.12]} p={[0, 2.12, 0]} m={std('#f6f4ee', 0.4)} />
      <Bx s={[0.82, 2.06, 0.04]} p={[-0.82, 1.03, 0.4]} ry={-1.9} m={std('#f6f4ee', 0.45)} /></group>
    {/* light: a vanity bar + a ceiling light; morning sun from the little window */}
    <mesh position={[-w / 2 + 0.06, 2.08, -0.35]} rotation-y={PI / 2}><boxGeometry args={[0.5, 0.06, 0.06]} /><meshStandardMaterial color="#fff8e8" emissive="#fff2d8" emissiveIntensity={1.5 * light} /></mesh>
    <pointLight position={[0, h - 0.3, 0]} intensity={3.0 * light} distance={6} decay={1.4} color="#fff0dc" />
    <pointLight position={[-w / 2 + 0.5, 1.9, -0.35]} intensity={1.4 * light} distance={4} decay={1.5} color="#fff4e4" />
    {morning > 0 && <spotLight position={[0.9, 3.4, -d / 2 - 1.5]} target-position={[0, 0.4, 0.2]} angle={0.45} penumbra={0.8} intensity={10 * morning} distance={8} decay={1.3} color="#ffe0b0" />}
  </group>;
};

// ------------------------------------------------------------------ small props
/** a wooden dining chair (seat 0.46), front +z */
export const DinChair: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => { const m = std('#6a4428', 0.5);
  return <group position={p} rotation-y={ry}><Bx s={[0.44, 0.04, 0.42]} p={[0, 0.44, 0]} m={m} />{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <Bx key={i} s={[0.035, 0.44, 0.035]} p={[x * 0.19, 0.22, z * 0.18]} m={m} />)}
    {[-1, 1].map((x) => <Bx key={x} s={[0.035, 0.5, 0.035]} p={[x * 0.19, 0.71, -0.18]} m={m} />)}<Bx s={[0.42, 0.12, 0.025]} p={[0, 0.88, -0.19]} m={m} /><Bx s={[0.42, 0.05, 0.025]} p={[0, 0.66, -0.19]} m={m} /></group>; };
/** car keys on a ring (lying flat) */
export const Keys: React.FC<{p: V3; ry?: number; rot?: [number, number, number]}> = ({p, ry = 0, rot}) => <group position={p} rotation={rot ?? [0, ry, 0]}>
  <mesh rotation-x={PI / 2}><torusGeometry args={[0.014, 0.0025, 6, 16]} /><meshStandardMaterial color="#c8ccd0" metalness={1} roughness={0.25} /></mesh>
  <Bx s={[0.02, 0.008, 0.05]} p={[0.012, 0, 0.035]} ry={0.4} m={std('#c8a040', 0.3, 0.9)} cast={false} /><Bx s={[0.02, 0.008, 0.055]} p={[-0.01, 0, 0.038]} ry={-0.3} m={std('#c8ccd0', 0.3, 0.9)} cast={false} />
  <Bx s={[0.032, 0.012, 0.045]} p={[0, 0.002, -0.03]} m={std('#1a1a1a', 0.4)} cast={false} /></group>;
function cerealTex(seed: number) { const W = 256, H = 360, [c, g] = cv(W, H); const bg = ['#e8302a', '#f2c230', '#2a6ad8', '#3a9a3a'][seed % 4]; g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = '#fff'; g.font = '900 54px Arial Black, Arial'; g.textAlign = 'center'; g.fillText(['CRUNCH', 'OATIES', 'FLAKES', 'LOOPS'][seed % 4], W / 2, 80);
  g.fillStyle = '#f4f0e4'; g.beginPath(); g.ellipse(W / 2, 230, 90, 50, 0, 0, 7); g.fill(); g.fillStyle = '#d8a050'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(W / 2 - 60 + (i * 37) % 120, 215 + (i * 23) % 30, 9, 0, 7); g.fill(); } return c; }
export const CerealBox: React.FC<{p: V3; ry?: number; seed?: number; rz?: number}> = ({p, ry = 0, seed = 0, rz = 0}) => { const m = tm('cereal' + seed % 4, () => cerealTex(seed), 0.6), side = std(['#e8302a', '#f2c230', '#2a6ad8', '#3a9a3a'][seed % 4], 0.6);
  return <group position={p} rotation={[0, ry, rz]}><mesh position={[0, 0.15, 0]} castShadow material={[side, side, side, side, m, side]}><boxGeometry args={[0.2, 0.3, 0.07]} /></mesh></group>; };
/** a cereal bowl (milk + flakes) */
export const Bowl: React.FC<{p: V3; full?: number}> = ({p, full = 1}) => <group position={p}><mesh position={[0, 0.04, 0]}><cylinderGeometry args={[0.08, 0.05, 0.08, 24, 1, true]} /><meshStandardMaterial color="#f6f4ee" roughness={0.3} side={THREE.DoubleSide} /></mesh>
  <Cy r={0.05} h={0.006} p={[0, 0.003, 0]} m={std('#f6f4ee', 0.3)} seg={20} />{full > 0.05 && <><Cy r={0.072} h={0.004} p={[0, 0.06 * full + 0.01, 0]} m={std('#fbfaf6', 0.2)} seg={20} />
  {Array.from({length: 9}, (_, i) => <mesh key={i} position={[Math.cos(i * 2.4) * 0.045 * ((i % 3) / 3 + 0.3), 0.065 * full + 0.012, Math.sin(i * 2.4) * 0.045 * ((i % 3) / 3 + 0.3)]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.012, 6, 4]} /><meshStandardMaterial color="#d8a050" roughness={0.7} /></mesh>)}</>}</group>;
/** a spoon / fork / knife (along local +z), handle at origin */
export const Cutlery: React.FC<{p: V3; rot?: [number, number, number]; kind: 'spoon' | 'fork' | 'knife'; s?: number}> = ({p, rot = [0, 0, 0], kind, s = 1}) => { const m = std('#d8dce0', 0.2, 1);
  return <group position={p} rotation={rot} scale={s}><Bx s={[0.012, 0.004, 0.1]} p={[0, 0, 0.05]} m={m} cast={false} />
    {kind === 'spoon' && <mesh position={[0, 0.004, 0.125]} scale={[1, 0.3, 1.4]} material={m}><sphereGeometry args={[0.018, 10, 6]} /></mesh>}
    {kind === 'fork' && [-0.008, -0.003, 0.003, 0.008].map((x) => <Bx key={x} s={[0.003, 0.003, 0.04]} p={[x, 0, 0.12]} m={m} cast={false} />)}
    {kind === 'knife' && <Bx s={[0.022, 0.003, 0.16]} p={[0.004, 0, 0.18]} m={m} cast={false} />}</group>; };
/** the carving knife (long blade along +z) */
export const Carver: React.FC<{p: V3; rot: [number, number, number]}> = ({p, rot}) => <group position={p} rotation={rot}><Bx s={[0.025, 0.025, 0.12]} p={[0, 0, 0.06]} m={std('#2a1a10', 0.5)} />
  <Bx s={[0.006, 0.035, 0.22]} p={[0, -0.004, 0.23]} m={std('#e8ecf0', 0.15, 1)} cast={false} /></group>;
function calTex(day: string, month: string) { const W = 256, H = 320, [c, g] = cv(W, H); g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8302a'; g.fillRect(0, 0, W, 80);
  g.fillStyle = '#fff'; g.font = 'bold 50px Arial'; g.textAlign = 'center'; g.fillText(month, W / 2, 58); g.fillStyle = '#1a1a1a'; g.font = '900 150px Arial'; g.fillText(day, W / 2, 250); return c; }
/** a tear-off wall calendar (faces +z); page 0..n shows dates; `flip` 0..1 the current page lifting */
export const Calendar: React.FC<{p: V3; ry?: number; page: number; flip?: number}> = ({p, ry = 0, page, flip = 0}) => {
  const day = (k: number) => { const d = 1 + k; return d <= 31 ? ['OCT', String(d)] : ['NOV', String(d - 31)]; };
  const m0 = tm('cal' + page, () => calTex(day(page)[1], day(page)[0]), 0.7), m1 = tm('cal' + (page + 1), () => calTex(day(page + 1)[1], day(page + 1)[0]), 0.7);
  return <group position={p} rotation-y={ry}><Bx s={[0.27, 0.34, 0.012]} p={[0, 0, -0.008]} m={std('#2a2a2a', 0.6)} cast={false} />
    <mesh position={[0, 0, 0.001]} material={m1}><planeGeometry args={[0.25, 0.32]} /></mesh>
    {flip < 0.999 && <group position={[0, 0.16, 0.003]} rotation-x={-flip * 2.2}><mesh position={[0, -0.16, 0]} material={m0}><planeGeometry args={[0.25, 0.32]} /></mesh></group>}</group>; };
/** the bathroom door in Leo's house (in the west wall at z, room-local; faces +x); `gap` the light under it */
export const BathDoor: React.FC<{p: V3; glow?: number}> = ({p, glow = 0}) => <group position={p} rotation-y={PI / 2}>
  <Bx s={[1.0, 2.14, 0.06]} p={[0, 1.07, 0.0]} m={std('#f6f4ee', 0.45)} /><Bx s={[0.86, 2.04, 0.04]} p={[0, 1.02, 0.03]} m={std('#ecebe4', 0.4)} />
  {[0.5, 1.4].map((y) => <Bx key={y} s={[0.6, 0.5, 0.01]} p={[0, y + 0.25, 0.052]} m={std('#e4e2da', 0.45)} cast={false} />)}
  <Cy r={0.026} h={0.05} rx={PI / 2} p={[0.33, 1.0, 0.07]} m={std('#c8a040', 0.3, 0.9)} />
  {glow > 0.01 && <mesh position={[0, 0.012, 0.08]} rotation-x={-PI / 2}><planeGeometry args={[0.8, 0.12]} /><meshBasicMaterial color="#fff2c8" transparent opacity={0.6 * glow} depthWrite={false} /></mesh>}</group>;
/** a pilgrim hat (black, buckle) for the Thanksgiving table; s = scale (1 = person-size, 0.3 = a toaster) */
export const PilgrimHat: React.FC<{p: V3; s?: number; rot?: [number, number, number]}> = ({p, s = 1, rot = [0, 0, 0]}) => <group position={p} rotation={rot} scale={s}>
  <Cy r={0.17} h={0.012} p={[0, 0.006, 0]} m={std('#1a1a1c', 0.7)} seg={28} /><Cy r={0.095} r2={0.11} h={0.15} p={[0, 0.085, 0]} m={std('#1a1a1c', 0.7)} seg={24} />
  <Cy r={0.111} h={0.03} p={[0, 0.03, 0]} m={std('#6a4428', 0.6)} seg={24} /><Bx s={[0.045, 0.04, 0.01]} p={[0, 0.03, 0.112]} m={std('#e8c040', 0.3, 0.9)} cast={false} /></group>;
