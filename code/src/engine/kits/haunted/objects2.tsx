// ENGINE kit haunted/objects2 (2026-12-20, 22_haunted): the rest of Maple Falls' haunted things + the props of the second half.
// Same realism as objects.tsx v2 (room reflections, smooth boxes, 3D faces). Each thing looks its age.
//   DOORCAM   the HOA president (d. 2021): a glossy black video doorbell; the lens is his one eye, a stern unibrow, a speaker-slot mouth, a bow tie.
//   WAGON     Mr. Peterson (d. 1999): his 1985 wood-panel station wagon; headlights are his eyes, the grille his screaming mouth (car alarm).
//   GRILL     the neighbours' late uncle: a brand-new stainless gas grill with his face on the hood.
//   CRT       a 1990s CRT TV (static on the screen); a face can come up on the glass.
//   CHAIR     a tufted leather club chair at a yard sale: the face is ON THE SEAT ("Excuse me. That's my face.").
//   NEWTOAST  Dad's brand-new matte black toaster (no face, a blue LED display).
//   TOILET    Harold, Dad's dad (d. 2020): white porcelain; his face on the tank, grey brows + mustache; the bowl swirls when he flushes.
//   DISHWASHER the last reveal: a stainless dishwasher; the door drops open by itself - steam, light and two eyes inside.
//   FEAST     the Thanksgiving table: cloth, a roast turkey, sides, pie, candles, place settings.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Face, RBox, Toast, useEnv, emat, phys, blinkAt, type FaceP, type V3} from './objects';
import {std, Bx, Cy} from '../searchhistory/rooms';
import {cv} from '../suburb/matlib';
const PI = Math.PI;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const MT = new Map<string, THREE.Material>();
const mat = <T extends THREE.Material>(k: string, f: () => T) => { if (!MT.has(k)) MT.set(k, f()); return MT.get(k)! as T; };
const TX = new Map<string, THREE.Texture>();
const ctex = (k: string, f: () => HTMLCanvasElement, rx = 1, ry = 1) => { if (!TX.has(k)) { const t = new THREE.CanvasTexture(f()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); TX.set(k, t); } return TX.get(k)!; };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);

// ------------------------------------------------------------------ textures
function woodgrain() { const W = 512, H = 128, [c, g] = cv(W, H), r = R(85); g.fillStyle = '#7a4a26'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { const y = r() * H; g.strokeStyle = r() < 0.5 ? 'rgba(40,20,8,0.35)' : 'rgba(180,120,70,0.25)'; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(0, y); for (let x = 0; x < W; x += 16) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 3); g.stroke(); }
  return c; }
function staticTex(seed: number) { const W = 128, H = 96, [c, g] = cv(W, H), r = R(seed); const im = g.createImageData(W, H);
  for (let i = 0; i < W * H; i++) { const v = 40 + r() * 200; im.data[i * 4] = v; im.data[i * 4 + 1] = v; im.data[i * 4 + 2] = v * 1.05; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); return c; }
function leatherTex() { const S = 512, [c, g] = cv(S, S), r = R(44); g.fillStyle = '#6a3a1e'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,220,180,0.05)' : 'rgba(20,8,0,0.09)'; g.beginPath(); g.arc(r() * S, r() * S, 1 + r() * 2.5, 0, 7); g.fill(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(30,12,2,0.12)'; g.beginPath(); g.ellipse(r() * S, r() * S, 20 + r() * 50, 8 + r() * 20, r() * 3, 0, 7); g.fill(); }   // creases, worn patches
  return c; }
function clothTex() { const S = 256, [c, g] = cv(S, S); g.fillStyle = '#f2ead8'; g.fillRect(0, 0, S, S); g.fillStyle = 'rgba(160,60,40,0.18)'; for (let k = 0; k < S; k += 32) { g.fillRect(k, 0, 10, S); g.fillRect(0, k, S, 10); } return c; }
function turkeyTex() { const S = 256, [c, g] = cv(S, S), r = R(1621); const gr = g.createRadialGradient(S / 2, S / 3, 10, S / 2, S / 2, S * 0.7); gr.addColorStop(0, '#d8903a'); gr.addColorStop(0.6, '#a85a1e'); gr.addColorStop(1, '#6a3410'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 700; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,220,150,0.18)' : 'rgba(60,20,0,0.18)'; g.beginPath(); g.arc(r() * S, r() * S, 1 + r() * 3, 0, 7); g.fill(); } return c; }
function ledTex(txt: string) { const W = 128, H = 48, [c, g] = cv(W, H); g.fillStyle = '#050608'; g.fillRect(0, 0, W, H); g.fillStyle = '#4ab8ff'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, H / 2 + 2); return c; }

// ------------------------------------------------------------------ DOORCAM (the HOA president)
export type DoorCamP = {p: V3; ry?: number; t: number; look?: [number, number]; brow?: number; talk?: number; rec?: boolean; squint?: number};
/** a video doorbell 6 x 13 cm on the door frame, looking +z */
export const DoorCam: React.FC<DoorCamP> = ({p, ry = 0, t, look = [0, 0], brow = -0.4, talk = 0, rec = true, squint = 0}) => {
  const env = useEnv();
  const shell = emat('camShell', env, () => phys({color: '#121316', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.06}), 0.9);
  const lens = emat('camLens', env, () => phys({color: '#050608', roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02}), 1.4);
  const ring = mat('camRing', () => new THREE.MeshStandardMaterial({color: '#2a8aff', emissive: '#3aa0ff', emissiveIntensity: 1.2, roughness: 0.3}));
  const W = 0.062, H = 0.13, D = 0.028, bl = blinkAt(t, 17), op = cl(1 - squint) * (1 - bl);
  const recOn = rec && Math.sin(t * 6) > 0;
  return <group position={p} rotation-y={ry}>
    <RBox smooth s={[W, H, D]} r={0.012} p={[0, 0, D / 2]} m={shell} />
    {/* the lens (his eye): glass dome, the iris rolls to look, a lid (shell) closes from the top to squint / blink */}
    <group position={[0, 0.034, D]}>
      <mesh material={lens} scale={[1, 1, 0.7]}><sphereGeometry args={[0.019, 32, 20, 0, PI * 2, 0, PI / 2]} /></mesh>
      <mesh rotation-x={PI / 2} position={[0, 0, 0.0005]}><torusGeometry args={[0.02, 0.0018, 8, 40]} /><meshStandardMaterial color="#3a3c40" metalness={0.8} roughness={0.3} /></mesh>
      <mesh position={[look[0] * 0.006, look[1] * 0.006, 0.0128]} material={mat('camIris', () => new THREE.MeshStandardMaterial({color: '#1a3a6a', emissive: '#2a5aa8', emissiveIntensity: 0.5, roughness: 0.2}))}><circleGeometry args={[0.0075, 24]} /></mesh>
      <mesh position={[look[0] * 0.006, look[1] * 0.006, 0.0131]} material={std('#020203', 0.2)}><circleGeometry args={[0.0035, 20]} /></mesh>
      <mesh position={[0.004, 0.006, 0.0134]} material={mat('camGlint', () => new THREE.MeshBasicMaterial({color: '#ffffff'}))}><circleGeometry args={[0.0018, 12]} /></mesh>
      {op < 0.98 && <mesh position={[0, 0.02 - 0.02 * (1 - op), 0.0138]} material={shell}><boxGeometry args={[0.042, 0.04 * (1 - op) + 0.002, 0.004]} /></mesh>}
      {/* the unibrow: a thick grey bar that tilts (stern by default) */}
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.011, 0.027 + Math.max(0, brow) * 0.004, 0.006]} rotation-z={-s * brow * 0.45}><boxGeometry args={[0.022, 0.006, 0.006]} /><meshStandardMaterial color="#9a9a9e" roughness={1} /></mesh>)}
    </group>
    {/* the speaker slots (his mouth): the middle slot opens when he talks */}
    {[-0.012, 0, 0.012].map((y, i) => <mesh key={i} position={[0, -0.004 + y * 0.6, D + 0.0005]}><boxGeometry args={[0.03, i === 1 ? 0.002 + talk * 0.008 : 0.0018, 0.001]} /><meshStandardMaterial color={i === 1 && talk > 0.05 ? '#2a0608' : '#050505'} /></mesh>)}
    {/* the button + its light ring, the red REC dot */}
    <mesh position={[0, -0.04, D + 0.001]} rotation-x={PI / 2}><cylinderGeometry args={[0.012, 0.012, 0.003, 32]} /><meshStandardMaterial color="#1e2024" roughness={0.3} /></mesh>
    <mesh position={[0, -0.04, D + 0.0018]} rotation-x={PI / 2} material={ring}><torusGeometry args={[0.012, 0.0013, 8, 40]} /></mesh>
    <mesh position={[0.022, 0.055, D + 0.0008]}><circleGeometry args={[0.0022, 12]} /><meshStandardMaterial color="#ff2020" emissive="#ff1010" emissiveIntensity={recOn ? 2 : 0.1} /></mesh>
    {/* a tiny navy bow tie under it (he wore one to every HOA meeting) */}
    <group position={[0, -H / 2 - 0.008, D * 0.6]}>{[-1, 1].map((s) => <mesh key={s} position={[s * 0.009, 0, 0]} rotation-z={s * PI / 2}><coneGeometry args={[0.007, 0.016, 3]} /><meshStandardMaterial color="#1e2a5a" roughness={0.6} /></mesh>)}
      <mesh><boxGeometry args={[0.005, 0.006, 0.006]} /><meshStandardMaterial color="#1e2a5a" roughness={0.6} /></mesh></group>
  </group>;
};

// ------------------------------------------------------------------ WAGON (Mr. Peterson, 1985)
export type WagonP = {p: V3; ry?: number; t: number; scream?: number; flash?: number; brow?: number};
/** a boxy 1985 station wagon, nose +z: woodgrain sides, chrome bumpers, square headlights (eyes), the grille (mouth) */
export const Wagon: React.FC<WagonP> = ({p, ry = 0, t, scream = 0, flash = 0, brow = 0}) => {
  const env = useEnv();
  const paint = emat('wagonPaint', env, () => phys({color: '#c8b89a', roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.25}), 0.6);
  const wood = mat('wagonWood', () => new THREE.MeshStandardMaterial({map: ctex('woodgrain', woodgrain, 2, 1), roughness: 0.55}));
  const chrome = emat('wchrome', env, () => new THREE.MeshStandardMaterial({color: '#e8eaee', metalness: 1, roughness: 0.12}), 1.1);
  const glass = emat('wglass', env, () => phys({color: '#1e2630', roughness: 0.05, clearcoat: 1}), 1.0);
  const tire = std('#141414', 0.85), L = 5.2, W = 1.9, on = flash > 0 && Math.sin(t * 14) > 0;
  const head = mat('wagonHead', () => new THREE.MeshStandardMaterial({color: '#f4f2e8', emissive: '#fff6d8', emissiveIntensity: 0, roughness: 0.2}));
  head.emissiveIntensity = on ? 3.5 : 0.08; const amber = mat('wagonAmber', () => new THREE.MeshStandardMaterial({color: '#e88a1a', emissive: '#ff8a10', emissiveIntensity: 0, roughness: 0.3})); amber.emissiveIntensity = on ? 2.5 : 0;
  const m = scream;
  return <group position={p} rotation-y={ry}>
    <RBox smooth s={[W, 0.62, L]} r={0.08} p={[0, 0.68, 0]} m={paint} />
    <RBox smooth s={[W - 0.12, 0.56, L - 1.7]} r={0.06} p={[0, 1.26, -0.45]} m={paint} />
    {[-1, 1].map((s) => <group key={s}>
      <mesh position={[s * (W / 2 + 0.003), 0.7, -0.1]} rotation-y={s * PI / 2} material={wood}><planeGeometry args={[L - 1.4, 0.38]} /></mesh>
      <mesh position={[s * (W / 2 - 0.055), 1.27, -0.45]} rotation-y={s * PI / 2} material={glass}><planeGeometry args={[L - 2.0, 0.42]} /></mesh>
      {[1.45, -1.55].map((z) => <mesh key={z} position={[s * (W / 2 - 0.06), 0.38, z]} rotation-z={PI / 2} material={tire}><cylinderGeometry args={[0.34, 0.34, 0.24, 24]} /></mesh>)}
      {[1.45, -1.55].map((z) => <mesh key={'h' + z} position={[s * (W / 2 + 0.065), 0.38, z]} rotation-z={PI / 2} material={chrome}><cylinderGeometry args={[0.18, 0.18, 0.02, 20]} /></mesh>)}</group>)}
    <mesh position={[0, 1.27, L / 2 - 0.86]} rotation-x={-0.5} material={glass}><planeGeometry args={[W - 0.2, 0.62]} /></mesh>
    <mesh position={[0, 1.27, -L / 2 + 0.43]} rotation-y={PI} rotation-x={-0.2} material={glass}><planeGeometry args={[W - 0.25, 0.48]} /></mesh>
    {/* roof rack */}
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.7, 1.58, -0.45]} material={chrome}><boxGeometry args={[0.04, 0.04, 2.8]} /></mesh>)}
    {/* the face: square headlights (eyes) under chrome brows, the grille as a mouth that drops open to scream */}
    {[-1, 1].map((s) => <group key={s} position={[s * 0.6, 0.78, L / 2 + 0.01]}>
      <mesh material={chrome}><boxGeometry args={[0.36, 0.22, 0.03]} /></mesh>
      <mesh position={[0, 0, 0.018]} material={head}><boxGeometry args={[0.3, 0.17, 0.01]} /></mesh>
      <mesh position={[0, 0.16 + Math.max(0, brow) * 0.03, 0.02]} rotation-z={s * (0.25 * m - brow * 0.3)} material={chrome}><boxGeometry args={[0.36, 0.04, 0.03]} /></mesh>
      <mesh position={[s * 0.25, -0.12, 0.005]} material={amber}><boxGeometry args={[0.1, 0.06, 0.02]} /></mesh></group>)}
    <group position={[0, 0.62, L / 2 + 0.01]}>
      <mesh position={[0, 0.06 - m * 0.06, 0]} material={chrome}><boxGeometry args={[0.66, 0.06 + m * 0.02, 0.04]} /></mesh>
      <mesh position={[0, 0.0 - m * 0.13, -0.005]}><boxGeometry args={[0.6, 0.1 + m * 0.34, 0.02]} /><meshStandardMaterial color={m > 0.05 ? '#2a0608' : '#1a1a1a'} roughness={0.6} /></mesh>
      {Array.from({length: 6}, (_, i) => <mesh key={i} position={[-0.25 + i * 0.1, 0.0 - m * 0.13, 0.006]} material={chrome}><boxGeometry args={[0.012, 0.1 + m * 0.32, 0.012]} /></mesh>)}
    </group>
    <mesh position={[0, 0.36, L / 2 + 0.06]} material={chrome}><boxGeometry args={[W + 0.06, 0.14, 0.12]} /></mesh>
    <mesh position={[0, 0.36, -L / 2 - 0.06]} material={chrome}><boxGeometry args={[W + 0.06, 0.14, 0.12]} /></mesh>
    {[-1, 1].map((s) => <mesh key={'t' + s} position={[s * 0.72, 0.72, -L / 2 - 0.005]} material={amber}><boxGeometry args={[0.3, 0.2, 0.02]} /></mesh>)}
  </group>;
};

// ------------------------------------------------------------------ GRILL
export type GrillP = {p: V3; ry?: number; t: number; face: FaceP; lid?: number; shine?: number};
/** a stainless gas grill on a cart, front +z; lid 0 shut .. 1 open; the face sits on the hood */
export const Grill: React.FC<GrillP> = ({p, ry = 0, t, face, lid = 0}) => {
  const env = useEnv();
  const steel = emat('grillSteel', env, () => new THREE.MeshStandardMaterial({color: '#dfe3e8', metalness: 1, roughness: 0.22}), 1.2);
  const black = emat('grillBlack', env, () => phys({color: '#1a1b1e', roughness: 0.4, clearcoat: 0.6}), 0.6);
  const W = 1.3, D = 0.6;
  return <group position={p} rotation-y={ry}>
    <RBox smooth s={[W, 0.75, D]} r={0.02} p={[0, 0.45, 0]} m={steel} />
    {[-1, 1].map((s) => <RBox smooth key={s} s={[0.32, 0.03, D - 0.04]} r={0.01} p={[s * (W / 2 + 0.16), 0.92, 0]} m={steel} />)}
    <RBox smooth s={[W, 0.12, D]} r={0.02} p={[0, 0.88, 0]} m={black} />
    {Array.from({length: 4}, (_, i) => <mesh key={i} position={[-0.42 + i * 0.28, 0.86, D / 2 + 0.03]} rotation-x={PI / 2} material={black}><cylinderGeometry args={[0.028, 0.028, 0.04, 20]} /></mesh>)}
    <mesh position={[0, 0.62, D / 2 + 0.06]} rotation-z={PI / 2} material={steel}><cylinderGeometry args={[0.014, 0.014, W - 0.3, 12]} /></mesh>
    {[-1, 1].map((s) => [-1, 1].map((z) => <mesh key={s + ':' + z} position={[s * (W / 2 - 0.08), 0.05, z * (D / 2 - 0.08)]} rotation-z={PI / 2} material={black}><cylinderGeometry args={[0.05, 0.05, 0.04, 16]} /></mesh>))}
    {/* the hood (opens back on its rear hinge), his face on the front */}
    <group position={[0, 0.94, -D / 2 + 0.02]} rotation-x={-lid * 1.2}>
      <mesh position={[0, 0, D / 2 - 0.02]} rotation-z={PI / 2} scale={[1, 1, 1.05]} material={steel}><cylinderGeometry args={[D / 2 - 0.02, D / 2 - 0.02, W, 40, 1, false, 0, PI]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * W / 2, 0, D / 2 - 0.02]} rotation-y={s * PI / 2} material={black}><circleGeometry args={[D / 2 - 0.02, 32, 0, PI]} /></mesh>)}
      <mesh position={[0, 0.2, D - 0.03]} rotation-z={PI / 2} material={steel}><cylinderGeometry args={[0.016, 0.016, W - 0.2, 12]} /></mesh>
      <Face f={{...face, seed: face.seed ?? 21}} w={0.52} p={[0, 0.1, D / 2 - 0.02 + (D / 2 - 0.02) * 0.9]} rx={-0.4} lidM={steel} />
    </group>
  </group>;
};

// ------------------------------------------------------------------ CRT TV (1990s)
export type CrtP = {p: V3; ry?: number; t: number; face?: FaceP; on?: number; w?: number};
export const Crt: React.FC<CrtP> = ({p, ry = 0, t, face, on = 1, w = 0.7}) => {
  const env = useEnv(), s = w / 0.7;
  const shell = emat('crtShell', env, () => phys({color: '#26262a', roughness: 0.45, clearcoat: 0.4}), 0.5);
  const sm2 = mat('crtStatic', () => new THREE.MeshStandardMaterial({map: ctex('static0', () => staticTex(1)), emissive: '#ffffff', emissiveMap: ctex('static0', () => staticTex(1)), emissiveIntensity: 0.6, roughness: 0.1}));
  const tx = TX.get('static0'); if (tx) { tx.offset.set((Math.floor(t * 30) * 0.37) % 1, (Math.floor(t * 30) * 0.61) % 1); }
  sm2.emissiveIntensity = 0.7 * on;
  return <group position={p} rotation-y={ry} scale={[s, s, s]}>
    <RBox smooth s={[0.7, 0.56, 0.5]} r={0.04} p={[0, 0.28, -0.05]} m={shell} />
    <RBox smooth s={[0.5, 0.42, 0.3]} r={0.06} p={[0, 0.28, -0.4]} m={shell} />
    <mesh position={[0, 0.3, 0.205]} scale={[1, 0.82, 0.12]} material={sm2}><sphereGeometry args={[0.28, 32, 16, 0, PI * 2, 0, PI / 2]} /></mesh>
    <mesh position={[0, 0.3, 0.21]} scale={[1, 0.82, 0.12]} material={emat('crtGlass', env, () => phys({color: '#ffffff', roughness: 0.03, transparent: true, opacity: 0.08, clearcoat: 1, depthWrite: false}), 1.2)}><sphereGeometry args={[0.281, 32, 16, 0, PI * 2, 0, PI / 2]} /></mesh>
    {[0, 1].map((i) => <mesh key={i} position={[0.22 + i * 0.05, 0.05, 0.205]} rotation-x={PI / 2} material={std('#9a9a9e', 0.4, 0.5)}><cylinderGeometry args={[0.012, 0.012, 0.012, 16]} /></mesh>)}
    {face && <Face f={face} w={0.32} p={[0, 0.3, 0.24]} lidM={shell} />}
    {/* rabbit ears */}
    {[-1, 1].map((k) => <mesh key={k} position={[k * 0.08, 0.72, -0.2]} rotation-z={-k * 0.5} material={std('#c8ccd0', 0.3, 0.9)}><cylinderGeometry args={[0.004, 0.004, 0.42, 6]} /></mesh>)}
  </group>;
};

// ------------------------------------------------------------------ CHAIR (yard sale)
export type ChairP = {p: V3; ry?: number; t: number; face: FaceP; squash?: number};
/** a tufted brown leather club chair, front +z; the face lies on the seat cushion looking up */
export const Chair: React.FC<ChairP> = ({p, ry = 0, t, face, squash = 0}) => {
  const env = useEnv();
  const lea = emat('leather', env, () => phys({map: ctex('leather', leatherTex), roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.35, sheen: 0.3, sheenColor: new THREE.Color('#ffd8b0')}), 0.5);
  const brass = emat('brassN', env, () => new THREE.MeshStandardMaterial({color: '#c8a048', metalness: 1, roughness: 0.3}), 1);
  const W = 0.9, D = 0.85;
  return <group position={p} rotation-y={ry}>
    <RBox smooth s={[W, 0.42, D]} r={0.06} p={[0, 0.27, 0]} m={lea} />
    <RBox smooth s={[W, 0.62, 0.22]} r={0.09} p={[0, 0.72, -D / 2 + 0.11]} m={lea} rx={-0.1} />
    {[-1, 1].map((s) => <group key={s}><RBox smooth s={[0.2, 0.3, D]} r={0.08} p={[s * (W / 2 - 0.1), 0.6, 0]} m={lea} />
      {Array.from({length: 6}, (_, i) => <mesh key={i} position={[s * (W / 2 + 0.002), 0.5, -D / 2 + 0.1 + i * 0.13]} rotation-z={PI / 2} material={brass}><cylinderGeometry args={[0.008, 0.008, 0.01, 10]} /></mesh>)}</group>)}
    {/* tufting buttons on the back */}
    {[-0.2, 0, 0.2].map((x) => [0.62, 0.8].map((y) => <mesh key={x + ':' + y} position={[x + (y > 0.7 ? 0.1 : 0) * Math.sign(x), y, -D / 2 + 0.23]} material={lea}><sphereGeometry args={[0.014, 10, 8]} /></mesh>))}
    {/* the seat cushion with the face on it (looking up) */}
    <group position={[0, 0.51 - squash * 0.06, 0.06]} scale={[1, 1 - squash * 0.4, 1]}>
      <RBox smooth s={[W - 0.4, 0.14, D - 0.3]} r={0.06} p={[0, 0, 0]} m={lea} />
      <Face f={{...face, seed: face.seed ?? 31}} w={0.34} p={[0, 0.131, 0.02]} rx={-PI / 2} lidM={lea} />
    </group>
    {[-1, 1].map((s) => [-1, 1].map((z) => <mesh key={s + ':' + z} position={[s * (W / 2 - 0.08), 0.03, z * (D / 2 - 0.08)]} material={std('#2a1a10', 0.4)}><cylinderGeometry args={[0.02, 0.025, 0.06, 12]} /></mesh>))}
  </group>;
};

// ------------------------------------------------------------------ NEW TOASTER (Dad's)
export const NewToaster: React.FC<{p: V3; ry?: number; t: number}> = ({p, ry = 0}) => {
  const env = useEnv();
  const body = emat('newToast', env, () => phys({color: '#1a1b1e', roughness: 0.55, clearcoat: 0.3}), 0.5);
  const chrome = emat('chrome2', env, () => new THREE.MeshStandardMaterial({color: '#f2f4f6', metalness: 1, roughness: 0.08}), 1.2);
  const led = mat('newLed', () => new THREE.MeshStandardMaterial({map: ctex('led', () => ledTex('3:00')), emissive: '#ffffff', emissiveMap: ctex('led', () => ledTex('3:00')), emissiveIntensity: 0.9}));
  return <group position={p} rotation-y={ry}>
    <RBox smooth s={[0.34, 0.2, 0.18]} r={0.06} p={[0, 0.11, 0]} m={body} />
    <RBox smooth s={[0.35, 0.025, 0.185]} r={0.01} p={[0, 0.04, 0]} m={chrome} />
    {[-0.035, 0.035].map((z) => <mesh key={z} position={[0, 0.211, z]}><boxGeometry args={[0.24, 0.004, 0.026]} /><meshStandardMaterial color="#030303" /></mesh>)}
    <mesh position={[0.08, 0.12, 0.091]} material={led}><planeGeometry args={[0.07, 0.026]} /></mesh>
    <RBox smooth s={[0.02, 0.02, 0.05]} r={0.006} p={[-0.18, 0.17, 0.03]} m={chrome} />
  </group>;
};

// ------------------------------------------------------------------ TOILET (Harold, Dad's dad)
export type ToiletP = {p: V3; ry?: number; t: number; face: FaceP; lid?: number; flush?: number; squash?: number};
/** a white porcelain toilet, front +z; the face on the tank; lid 0 down .. 1 up; flush 0..1 swirl */
export const Toilet: React.FC<ToiletP> = ({p, ry = 0, t, face, lid = 0, flush = 0, squash = 0}) => {
  const env = useEnv();
  const por = emat('porcelain', env, () => phys({color: '#d2d0ca', roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.08}), 0.5);
  const chrome = emat('chrome2', env, () => new THREE.MeshStandardMaterial({color: '#f2f4f6', metalness: 1, roughness: 0.08}), 1.2);
  const water = emat('water', env, () => phys({color: '#a8d0d8', roughness: 0.02, transparent: true, opacity: 0.85, clearcoat: 1}), 1.2);
  return <group position={p} rotation-y={ry}>
    {/* the bowl + pedestal (lathed), the seat, the lid (hinged at the back) */}
    <mesh position={[0, 0, 0.12]} scale={[1, 1, 1.25]} material={por} castShadow><latheGeometry args={[[[0.11, 0], [0.12, 0.05], [0.13, 0.2], [0.19, 0.33], [0.2, 0.39], [0.17, 0.4]].map(([x, y]) => new THREE.Vector2(x, y)), 40]} /></mesh>
    <mesh position={[0, 0.385, 0.12]} rotation-x={-PI / 2} scale={[1, 1.25, 1]}><circleGeometry args={[0.15, 40]} /><primitive object={water} attach="material" /></mesh>
    {flush > 0.01 && <mesh position={[0, 0.388, 0.12]} rotation={[-PI / 2, 0, t * 9]} scale={[1, 1.25, 1]}><ringGeometry args={[0.03, 0.14, 40, 1, 0, PI * 1.4]} /><meshStandardMaterial color="#e8f6fa" transparent opacity={0.5 * flush} depthWrite={false} /></mesh>}
    <group position={[0, 0.405 - squash * 0.01, 0.12]} scale={[1, 1, 1.25]}><mesh rotation-x={PI / 2} material={por}><torusGeometry args={[0.165, 0.025, 12, 40]} /></mesh></group>
    <group position={[0, 0.43, -0.07]} rotation-x={-lid * 1.6}><mesh position={[0, 0, 0.19]} scale={[1, 1, 1.25]} material={por}><cylinderGeometry args={[0.19, 0.19, 0.02, 40]} /></mesh></group>
    {/* the tank with the chrome flush lever; Harold on its front */}
    <RBox smooth s={[0.44, 0.38, 0.18]} r={0.03} p={[0, 0.62, -0.14]} m={por} />
    <RBox smooth s={[0.47, 0.04, 0.21]} r={0.015} p={[0, 0.83, -0.14]} m={por} />
    <mesh position={[-0.17, 0.75, -0.04]} rotation-z={PI / 2 - flush * 0.6} material={chrome}><cylinderGeometry args={[0.008, 0.008, 0.08, 10]} /></mesh>
    <mesh position={[-0.2, 0.75, -0.045]} rotation-x={PI / 2} material={chrome}><cylinderGeometry args={[0.018, 0.018, 0.012, 20]} /></mesh>
    <Face f={{...face, seed: face.seed ?? 41}} w={0.3} p={[0, 0.63, -0.049]} lidM={por} />
  </group>;
};

// ------------------------------------------------------------------ DISHWASHER
/** built in under the counter, front +z: the door drops open (hinge at the bottom) - steam, a light, and two eyes in the dark */
export const Dishwasher: React.FC<{p: V3; ry?: number; t: number; open?: number; eyes?: number}> = ({p, ry = 0, t, open = 0, eyes = 0}) => {
  const env = useEnv();
  const steel = emat('dwSteel', env, () => new THREE.MeshStandardMaterial({color: '#d8dce0', metalness: 1, roughness: 0.3}), 1.1);
  const W = 0.6, H = 0.82;
  return <group position={p} rotation-y={ry}>
    {/* the tub: hollow (back, sides, top, floor) so the eyes inside can be seen when the door drops */}
    <Bx s={[W - 0.02, H - 0.02, 0.02]} p={[0, H / 2, -0.56]} m={std('#1a1c20', 0.5, 0.6)} />
    {[-1, 1].map((sx) => <Bx key={sx} s={[0.02, H - 0.02, 0.56]} p={[sx * (W / 2 - 0.02), H / 2, -0.29]} m={std('#2a2c30', 0.4, 0.7)} />)}
    <Bx s={[W - 0.02, 0.02, 0.56]} p={[0, H - 0.02, -0.29]} m={std('#2a2c30', 0.4, 0.7)} /><Bx s={[W - 0.02, 0.02, 0.56]} p={[0, 0.02, -0.29]} m={std('#2a2c30', 0.4, 0.7)} />
    {/* inside: two racks with plates, a dim light */}
    {open > 0.02 && <group><Bx s={[W - 0.08, 0.01, 0.48]} p={[0, 0.28, -0.3]} m={std('#8a8e92', 0.4, 0.6)} cast={false} /><Bx s={[W - 0.08, 0.01, 0.48]} p={[0, 0.56, -0.3]} m={std('#8a8e92', 0.4, 0.6)} cast={false} />
      {Array.from({length: 6}, (_, i) => <mesh key={i} position={[-0.2 + i * 0.08, 0.38, -0.3]} rotation-y={PI / 2}><cylinderGeometry args={[0.11, 0.11, 0.01, 24]} /><meshStandardMaterial color="#f2f0ea" roughness={0.3} /></mesh>)}
      <pointLight position={[0, 0.5, 0.1]} intensity={0.8 * open} distance={1.6} decay={2} color="#bfd8ff" />
      {eyes > 0.01 && [-1, 1].map((s) => <mesh key={s} position={[s * 0.08, 0.67, -0.36]}><sphereGeometry args={[0.03, 16, 12]} /><meshStandardMaterial color="#fff6c8" emissive="#ffd860" emissiveIntensity={3 * eyes} /></mesh>)}</group>}
    <group position={[0, 0.02, 0]} rotation-x={open * 1.5}>
      <RBox smooth s={[W, H - 0.04, 0.05]} r={0.012} p={[0, (H - 0.04) / 2, 0.025]} m={steel} />
      <mesh position={[0, H - 0.12, 0.07]} rotation-z={PI / 2} material={emat('chrome2', env, () => new THREE.MeshStandardMaterial({color: '#f2f4f6', metalness: 1, roughness: 0.08}), 1.2)}><cylinderGeometry args={[0.012, 0.012, W - 0.1, 12]} /></mesh>
      <mesh position={[0.18, H - 0.06, 0.051]}><planeGeometry args={[0.12, 0.02]} /><meshStandardMaterial color="#050608" emissive="#3a8aff" emissiveIntensity={0.6} /></mesh>
    </group>
  </group>;
};

// ------------------------------------------------------------------ FEAST (Thanksgiving table)
/** a 2.2 x 1.0 m table along x, top at 0.76: cloth, turkey (carve 0..1 slices cut), sides, pie, candles, six place settings */
export const Feast: React.FC<{p: V3; ry?: number; t: number; carve?: number; jiggle?: number}> = ({p, ry = 0, t, carve = 0, jiggle = 0}) => {
  const env = useEnv();
  const cloth = mat('cloth', () => new THREE.MeshStandardMaterial({map: ctex('cloth', clothTex, 6, 3), roughness: 0.9}));
  const turkey = emat('turkey', env, () => phys({map: ctex('turkey', turkeyTex), roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.3}), 0.5);
  const china = emat('china', env, () => phys({color: '#f6f4ee', roughness: 0.2, clearcoat: 1}), 0.6);
  const glassM = emat('glassW', env, () => phys({color: '#ffffff', roughness: 0.02, transparent: true, opacity: 0.25, clearcoat: 1, depthWrite: false}), 1.2);
  const W = 2.2, D = 1.0, T = 0.76, jy = jiggle * 0.01 * Math.sin(t * 30);
  return <group position={p} rotation-y={ry}>
    <Bx s={[W, 0.05, D]} p={[0, T - 0.025, 0]} m={std('#5a3a22', 0.5)} />
    {[-1, 1].map((s) => [-1, 1].map((z) => <Cy key={s + ':' + z} r={0.035} h={T - 0.05} p={[s * (W / 2 - 0.1), (T - 0.05) / 2, z * (D / 2 - 0.1)]} m={std('#5a3a22', 0.5)} />))}
    <mesh position={[0, T + 0.002, 0]} rotation-x={-PI / 2} material={cloth} receiveShadow><planeGeometry args={[W + 0.1, D + 0.1]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[0, T - 0.12, s * (D / 2 + 0.05)]} rotation-y={s > 0 ? 0 : PI} material={cloth}><planeGeometry args={[W + 0.1, 0.25]} /></mesh>)}
    <group position={[0, jy, 0]}>
      {/* the turkey on a platter */}
      <mesh position={[0, T + 0.012, 0]} scale={[1.3, 1, 0.9]} material={china}><cylinderGeometry args={[0.24, 0.22, 0.02, 40]} /></mesh>
      <mesh position={[0, T + 0.1, 0]} scale={[1.25, 0.72 - carve * 0.1, 0.95]} material={turkey} castShadow><sphereGeometry args={[0.15, 32, 20]} /></mesh>
      {[-1, 1].map((s) => <group key={s} position={[0.14, T + 0.08, s * 0.08]} rotation-z={-0.5}><mesh scale={[1, 1.6, 1]} material={turkey}><sphereGeometry args={[0.045, 16, 12]} /></mesh>
        <mesh position={[0, 0.08, 0]} material={china}><cylinderGeometry args={[0.012, 0.012, 0.05, 8]} /></mesh></group>)}
      {Array.from({length: Math.floor(carve * 5)}, (_, i) => <mesh key={i} position={[-0.12 - i * 0.035, T + 0.026, 0.12]} rotation={[-PI / 2 + 0.3, 0, 0.2]}><boxGeometry args={[0.08, 0.06, 0.008]} /><meshStandardMaterial color="#f2dcc0" roughness={0.6} /></mesh>)}
      {/* sides: mashed potatoes, cranberry, green beans, corn, rolls, a pumpkin pie */}
      {([[-0.6, 0.18, '#f4ecd8', 'mound'], [0.6, -0.18, '#a8182a', 'disc'], [-0.6, -0.2, '#4a7a2a', 'mound'], [0.62, 0.2, '#f2c23a', 'mound'], [-0.35, 0.3, '#d8a060', 'rolls'], [0.35, -0.3, '#d8762a', 'pie']] as [number, number, string, string][]).map(([x, z, c, k], i) => <group key={i} position={[x, T, z]}>
        <mesh position={[0, 0.02, 0]} material={china}><cylinderGeometry args={[0.11, 0.08, 0.04, 28]} /></mesh>
        {k === 'mound' && <mesh position={[0, 0.045, 0]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.085, 20, 12]} /><meshStandardMaterial color={c} roughness={0.7} /></mesh>}
        {k === 'disc' && <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.07, 0.07, 0.05, 24]} /><meshStandardMaterial color={c} roughness={0.25} /></mesh>}
        {k === 'rolls' && [0, 1, 2, 3].map((q) => <mesh key={q} position={[Math.cos(q * 1.6) * 0.04, 0.06, Math.sin(q * 1.6) * 0.04]} scale={[1, 0.7, 1]}><sphereGeometry args={[0.035, 14, 10]} /><meshStandardMaterial color={c} roughness={0.6} /></mesh>)}
        {k === 'pie' && <><mesh position={[0, 0.045, 0]}><cylinderGeometry args={[0.1, 0.09, 0.03, 32]} /><meshStandardMaterial color="#c88a4a" roughness={0.7} /></mesh><mesh position={[0, 0.061, 0]} rotation-x={-PI / 2}><circleGeometry args={[0.088, 32]} /><meshStandardMaterial color={c} roughness={0.5} /></mesh></>}</group>)}
      {/* candles */}
      {[-0.2, 0.2].map((x) => <group key={x} position={[x, T, -0.28]}><Cy r={0.012} h={0.2} p={[0, 0.1, 0]} m={std('#f2ead8', 0.6)} />
        <mesh position={[0, 0.215, 0]} scale={[1, 1.8 + 0.2 * Math.sin(t * 17 + x * 9), 1]}><sphereGeometry args={[0.01, 10, 8]} /><meshStandardMaterial color="#ffd870" emissive="#ffb030" emissiveIntensity={2.5} /></mesh></group>)}
      {/* place settings: 3 per long side */}
      {[-1, 1].map((s) => [-0.75, 0, 0.75].map((x) => <group key={s + ':' + x} position={[x, T, s * 0.36]}>
        <mesh position={[0, 0.008, 0]} material={china}><cylinderGeometry args={[0.13, 0.11, 0.015, 32]} /></mesh>
        <mesh position={[0.16, 0.07, -s * 0.06]} material={glassM}><cylinderGeometry args={[0.035, 0.028, 0.13, 20, 1, true]} /></mesh></group>))}
    </group>
  </group>;
};
export {Toast};
