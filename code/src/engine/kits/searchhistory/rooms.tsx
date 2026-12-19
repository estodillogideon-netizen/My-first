// ENGINE kit searchhistory/rooms (2026-12-19, 21_searchhistory): the indoor sets of SEARCH HISTORY, each standing alone far east (x >= 5000).
// BATH: the family bathroom - vanity + big mirror on the north wall (the camera stands "in" the mirror), tub with a curtain, tiles, towel.
// DINING: the dining room - long table for six (roast, salad, rolls, candles), a chandelier, a hutch, the window to the evening yard.
// LEO: Leo's room - bed under the east window (head north), nightstand with the alarm clock (2:00) + lamp, desk, posters, the phone.
// Room-local metres: x across, z depth (+z = toward the usual camera), y up. Walls face in (rectangle Shell).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {Shell, Table, Chair, Lamp, Shelf, Rug, Frame, SpotAt} from '../rectangle/rooms';
import {Bed} from '../nightshift/rooms';

export type V3 = [number, number, number];
const PI = Math.PI;
export const SHR = {bath: [5000, 0, 0], dining: [5040, 0, 0], leo: [5080, 0, 0], kitchen: [5120, 0, 0], hall: [5160, 0, 0], cls: [5200, 0, 0], gym: [5240, 0, 0],
  office: [5280, 0, 0], cafe: [5320, 0, 0], nurse: [5360, 0, 0], gran: [5400, 0, 0]} as const;
export type SRoom = keyof typeof SHR;
export const sAt = (r: SRoom, x: number, y: number, z: number): V3 => [SHR[r][0] + x, y, SHR[r][2] + z];

const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const TX = new Map<string, THREE.Texture>();
const ctex = (k: string, f: () => HTMLCanvasElement, rx = 1, ry = 1) => { if (!TX.has(k)) { const t = new THREE.CanvasTexture(f()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); TX.set(k, t); } return TX.get(k)!; };
const MT = new Map<string, THREE.Material>();
export const mat = (k: string, f: () => THREE.Material) => { if (!MT.has(k)) MT.set(k, f()); return MT.get(k)!; };
export const std = (col: string, rough = 0.7, metal = 0) => mat(`s:${col}:${rough}:${metal}`, () => new THREE.MeshStandardMaterial({color: col, roughness: rough, metalness: metal}));
export const glowM = (col: string, k = 1) => mat(`g:${col}:${k}`, () => new THREE.MeshStandardMaterial({color: col, emissive: col, emissiveIntensity: k, roughness: 0.5}));
export const texM = (k: string, f: () => HTMLCanvasElement, rx: number, ry: number, rough = 0.8) => mat('t:' + k + rx + ry, () => new THREE.MeshStandardMaterial({map: ctex(k + rx + ry, f, rx, ry), roughness: rough}));
export const Bx: React.FC<{s: V3; p: V3; m: THREE.Material; ry?: number; rx?: number; rz?: number; cast?: boolean}> = ({s, p, m, ry = 0, rx = 0, rz = 0, cast = true}) =>
  <mesh position={p} rotation={[rx, ry, rz]} material={m} castShadow={cast} receiveShadow><boxGeometry args={s} /></mesh>;
export const Cy: React.FC<{r: number; r2?: number; h: number; p: V3; m: THREE.Material; seg?: number; rz?: number; rx?: number}> = ({r, r2, h, p, m, seg = 16, rz = 0, rx = 0}) =>
  <mesh position={p} rotation={[rx, 0, rz]} material={m} castShadow><cylinderGeometry args={[r2 ?? r, r, h, seg]} /></mesh>;
export const Sp: React.FC<{r: number; p: V3; m: THREE.Material; s?: V3}> = ({r, p, m, s = [1, 1, 1]}) => <mesh position={p} scale={s} material={m} castShadow><sphereGeometry args={[r, 16, 12]} /></mesh>;

// ------------------------------------------------------------------ textures
export function tiles(a: string, b: string, n = 8, grout = 'rgba(255,255,255,0.7)') { const S = 512, [c, g] = cv(S, S), s = S / n, r = R(n * 7); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = (r() - 0.5) * 0.06;
    g.fillStyle = (x + y) % 2 && a !== b ? b : a; g.fillRect(x * s, y * s, s, s); g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; g.fillRect(x * s, y * s, s, s); }
  g.strokeStyle = grout; g.lineWidth = 3; for (let k = 0; k <= n; k++) { g.beginPath(); g.moveTo(k * s, 0); g.lineTo(k * s, S); g.stroke(); g.beginPath(); g.moveTo(0, k * s); g.lineTo(S, k * s); g.stroke(); } return c; }
export function boards(base: string, seed: number) { const S = 512, [c, g] = cv(S, S), r = R(seed); g.fillStyle = base; g.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 40) { const off = r() * S; for (let x = -S; x < S; x += 220) { const v = (r() - 0.5) * 0.18; g.fillStyle = v > 0 ? `rgba(255,236,210,${v})` : `rgba(40,20,8,${-v})`; g.fillRect(x + off, y, 220, 40); g.fillStyle = 'rgba(40,20,8,0.45)'; g.fillRect(x + off, y, 2, 40); }
    g.fillStyle = 'rgba(40,20,8,0.5)'; g.fillRect(0, y, S, 2); for (let k = 0; k < 26; k++) { g.fillStyle = 'rgba(60,30,10,0.07)'; g.fillRect(r() * S, y + 4 + r() * 32, 30 + r() * 90, 1); } }
  return c; }
export function paint(base: string, seed = 3) { const S = 256, [c, g] = cv(S, S), r = R(seed); g.fillStyle = base; g.fillRect(0, 0, S, S); for (let k = 0; k < 3000; k++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.035)'; g.fillRect(r() * S, r() * S, 2, 2); } return c; }
function wainscot(top: string, bot: string) { const S = 512, [c, g] = cv(S, S), r = R(5); g.fillStyle = top; g.fillRect(0, 0, S, S * 0.6); g.fillStyle = bot; g.fillRect(0, S * 0.6, S, S * 0.4);
  g.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = 0; x < S; x += 64) g.fillRect(x, S * 0.6, 3, S * 0.4); g.fillStyle = '#f6f4ee'; g.fillRect(0, S * 0.6 - 8, S, 12);
  for (let k = 0; k < 3000; k++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'; g.fillRect(r() * S, r() * S, 2, 2); } return c; }
function posterTex(kind: number) { const W = 384, H = 512, [c, g] = cv(W, H);
  if (kind === 0) { g.fillStyle = '#12182e'; g.fillRect(0, 0, W, H); g.fillStyle = '#f2c230'; g.font = 'bold 64px Arial'; g.textAlign = 'center'; g.fillText('HAWKS', W / 2, 90); g.font = 'bold 34px Arial'; g.fillText('BASKETBALL', W / 2, 136);
    g.fillStyle = '#e8601a'; g.beginPath(); g.arc(W / 2, 320, 110, 0, 7); g.fill(); g.strokeStyle = '#2a1a10'; g.lineWidth = 6; g.beginPath(); g.arc(W / 2, 320, 110, 0, 7); g.moveTo(W / 2 - 110, 320); g.lineTo(W / 2 + 110, 320); g.moveTo(W / 2, 210); g.lineTo(W / 2, 430); g.stroke(); }
  else if (kind === 1) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0a0a2a'); gr.addColorStop(1, '#4a1a6a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let k = 0; k < 60; k++) { g.fillStyle = '#fff'; g.fillRect((k * 97) % W, (k * 61) % H, 2, 2); } g.fillStyle = '#c8c8d8'; g.beginPath(); g.arc(W / 2, 260, 90, 0, 7); g.fill(); g.fillStyle = '#9a9ab0'; for (const [x, y, r] of [[160, 230, 18], [220, 290, 12], [200, 220, 8]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = '#f4f2ec'; g.font = 'bold 48px Arial'; g.textAlign = 'center'; g.fillText('SPACE CAMP', W / 2, 450); }
  else { g.fillStyle = '#2a8a5a'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.font = 'bold 54px Arial'; g.textAlign = 'center'; g.fillText('DINO', W / 2, 90); g.fillText('WORLD', W / 2, 150);
    g.fillStyle = '#1a4a2a'; g.beginPath(); g.ellipse(W / 2, 330, 120, 60, 0, 0, 7); g.fill(); g.fillRect(W / 2 + 70, 200, 30, 130); g.beginPath(); g.ellipse(W / 2 + 110, 200, 40, 22, 0, 0, 7); g.fill(); }
  return c; }
function nightYard() { const W = 512, H = 512, [c, g] = cv(W, H), r = R(5); const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#060c22'); sky.addColorStop(1, '#22305a'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.5})`; g.fillRect(r() * W, r() * 260, 1.6, 1.6); }
  g.fillStyle = '#eef2ff'; g.beginPath(); g.arc(390, 100, 22, 0, 7); g.fill();
  for (let x = -20; x < W; x += 150 + r() * 30) { const w = 130, h = 110, y = 430 - h; g.fillStyle = '#121a30'; g.fillRect(x, y, w, H); g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x + w / 2, y - 40); g.lineTo(x + w + 10, y); g.fill();
    for (const wx of [x + 18, x + w - 40]) { g.fillStyle = r() < 0.4 ? '#ffc070' : '#1e2640'; g.fillRect(wx, y + 30, 22, 28); } }
  g.fillStyle = '#0a120c'; g.fillRect(0, 460, W, 52); return c; }
function eveYard() { const W = 512, H = 512, [c, g] = cv(W, H), r = R(7); const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#2a3a6a'); sky.addColorStop(0.6, '#c87a5a'); sky.addColorStop(1, '#f0b070'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 9; k++) { const x = r() * W, h = 120 + r() * 120; g.fillStyle = '#1e2a1c'; g.beginPath(); g.ellipse(x, 470 - h * 0.6, 60 + r() * 40, h * 0.6, 0, 0, 7); g.fill(); }
  g.fillStyle = '#4a3a2a'; for (let x = 0; x < W; x += 18) g.fillRect(x, 400, 10, 70); g.fillRect(0, 410, W, 8); g.fillRect(0, 440, W, 8); g.fillStyle = '#2a3a1e'; g.fillRect(0, 470, W, 42); return c; }
const viewM = (k: string, f: () => HTMLCanvasElement) => mat('view:' + k, () => new THREE.MeshBasicMaterial({map: ctex('view' + k, f), fog: false}));

// ------------------------------------------------------------------ BATH
export const BATH = {w: 3.6, d: 3.2, h: 2.6, sink: [0, 0, -1.32] as V3, mirror: [0, 1.62, -1.585] as V3, tub: [-1.1, 0, 0.4] as V3};
/** the bathroom. light 0..1 = the vanity bulbs */
export const Bath: React.FC<{light?: number}> = ({light = 1}) => { const {w, d, h} = BATH, s = BATH.sink;
  return <group position={SHR.bath as unknown as V3}>
    <Shell w={w} d={d} h={h} wall={texM('bw', () => tiles('#eaf2f4', '#eaf2f4', 10, 'rgba(160,180,190,0.6)'), 2.4, 1.6, 0.35)} floor={texM('bf', () => tiles('#2a3a4a', '#f2f2ee', 8), 2, 2, 0.4)}
      wins={[{wall: 'e', c: 0.6, y0: 1.5, y1: 2.2, w: 0.8, view: 'day', frame: '#f6f4ee'}]} base="#f6f4ee" trim="#f6f4ee" />
    {/* vanity: cabinet, counter, basin, faucet */}
    <Bx s={[1.5, 0.82, 0.55]} p={[s[0], 0.41, s[2] + 0.02]} m={std('#f2f0ea', 0.5)} />
    {[-0.37, 0.37].map((x) => <Bx key={x} s={[0.7, 0.72, 0.02]} p={[s[0] + x, 0.43, s[2] + 0.3]} m={std('#e8e6e0', 0.45)} />)}
    {[-0.1, 0.1].map((x) => <Bx key={'k' + x} s={[0.03, 0.12, 0.03]} p={[s[0] + x, 0.6, s[2] + 0.33]} m={std('#c8ccd0', 0.25, 0.9)} />)}
    <Bx s={[1.6, 0.05, 0.6]} p={[s[0], 0.845, s[2] + 0.02]} m={std('#e8e2d8', 0.2)} />
    <mesh position={[s[0], 0.87, s[2] + 0.04]} rotation-x={-PI / 2} material={std('#ffffff', 0.15)}><circleGeometry args={[0.2, 24]} /></mesh>
    <Cy r={0.025} h={0.22} p={[s[0], 0.98, s[2] - 0.2]} m={std('#d8dce0', 0.15, 0.95)} /><Bx s={[0.04, 0.03, 0.16]} p={[s[0], 1.08, s[2] - 0.13]} m={std('#d8dce0', 0.15, 0.95)} />
    {/* the mirror (a bright silvery panel: the camera usually stands just in front of it) + vanity bulbs */}
    <Bx s={[1.3, 1.0, 0.03]} p={[BATH.mirror[0], BATH.mirror[1], BATH.mirror[2] - 0.01]} m={std('#c8ccd2', 0.4, 0.5)} cast={false} />
    <mesh position={[BATH.mirror[0], BATH.mirror[1], BATH.mirror[2] + 0.006]} material={std('#b8c8d4', 0.05, 0.9)}><planeGeometry args={[1.22, 0.92]} /></mesh>
    {[-0.45, -0.15, 0.15, 0.45].map((x) => <Sp key={x} r={0.05} p={[x, 2.22, -d / 2 + 0.08]} m={glowM('#fff6e0', 1.6 * light)} />)}
    <Bx s={[1.2, 0.06, 0.06]} p={[0, 2.22, -d / 2 + 0.03]} m={std('#c8ccd0', 0.25, 0.9)} />
    {/* toothbrush cup, soap, towel */}
    <Cy r={0.035} h={0.1} p={[s[0] + 0.55, 0.92, s[2] - 0.12]} m={std('#7ab8d8', 0.3)} /><Bx s={[0.008, 0.18, 0.008]} p={[s[0] + 0.54, 1.0, s[2] - 0.12]} m={std('#e84a4a', 0.4)} rz={0.2} />
    <Bx s={[0.1, 0.04, 0.06]} p={[s[0] - 0.55, 0.89, s[2] - 0.1]} m={std('#f2c8e0', 0.5)} />
    <Bx s={[0.6, 0.03, 0.03]} p={[w / 2 - 0.03, 1.4, -0.4]} m={std('#c8ccd0', 0.25, 0.9)} ry={PI / 2} />
    <Bx s={[0.04, 0.8, 0.5]} p={[w / 2 - 0.06, 1.05, -0.4]} m={std('#3a8ac8', 0.95)} />
    {/* tub + curtain */}
    <Bx s={[0.8, 0.55, 1.7]} p={[BATH.tub[0] - 0.3, 0.275, BATH.tub[2]]} m={std('#f6f6f4', 0.25)} />
    <Bx s={[0.04, 1.7, 1.7]} p={[BATH.tub[0] + 0.12, 1.45, BATH.tub[2]]} m={texM('cur', () => tiles('#f4d84a', '#ffffff', 6, 'rgba(0,0,0,0)'), 1, 1, 0.9)} />
    <Cy r={0.012} h={1.8} p={[BATH.tub[0] + 0.12, 2.32, BATH.tub[2]]} m={std('#c8ccd0', 0.25, 0.9)} rx={PI / 2} />
    {/* toilet */}
    <group position={[1.25, 0, -1.2]}><Bx s={[0.4, 0.4, 0.5]} p={[0, 0.2, 0.1]} m={std('#fbfbf8', 0.2)} /><Bx s={[0.44, 0.42, 0.18]} p={[0, 0.62, -0.18]} m={std('#fbfbf8', 0.2)} /><Bx s={[0.42, 0.04, 0.46]} p={[0, 0.42, 0.12]} m={std('#f2f2ee', 0.3)} /></group>
    <Rug p={[0, 0, -0.5]} w={0.9} d={0.6} col="#5aa0c8" col2="#3a80a8" />
    {light > 0 && <pointLight position={[0, 2.1, -0.9]} intensity={5 * light} distance={6} decay={1.3} color="#fff4e4" />}
    <pointLight position={[0, 2.4, 0.8]} intensity={3} distance={6} decay={1.3} color="#f4f6ff" />
  </group>; };

// ------------------------------------------------------------------ DINING
export const DINING = {w: 6, d: 5, h: 2.7, table: [0, 0, 0] as V3, tw: 2.6, td: 1.1,
  seats: {head: [-1.75, 0, 0, PI / 2], foot: [1.75, 0, 0, -PI / 2], l1: [-0.6, 0, -0.95, 0], l2: [0.6, 0, -0.95, 0], r1: [-0.6, 0, 0.95, PI], r2: [0.6, 0, 0.95, PI]} as Record<string, [number, number, number, number]>};
/** a cooked roast on a platter with greens */
export const Roast: React.FC<{p: V3}> = ({p}) => <group position={p}><Cy r={0.26} h={0.02} p={[0, 0.01, 0]} m={std('#f6f4ee', 0.3)} seg={28} />
  <Sp r={0.16} p={[0, 0.1, 0]} s={[1.25, 0.7, 0.95]} m={std('#a8582a', 0.55)} /><Sp r={0.05} p={[0.17, 0.05, 0.04]} s={[1.6, 0.6, 0.8]} m={std('#c8803a', 0.5)} />
  {[0, 1, 2, 3, 4, 5].map((k) => <Sp key={k} r={0.035} p={[Math.cos(k) * 0.2, 0.035, Math.sin(k) * 0.2]} m={std(k % 2 ? '#4a8a3a' : '#e8802a', 0.7)} />)}</group>;
/** the dining room: table for six, food, candles; a chandelier; evening light (eve 0..1) */
export const Dining: React.FC<{eve?: number}> = ({eve = 1}) => { const {w, d, h, tw, td} = DINING;
  return <group position={SHR.dining as unknown as V3}>
    <Shell w={w} d={d} h={h} wall={texM('dw', () => wainscot('#c8a878', '#f2eee4'), 2.5, 1, 0.9)} floor={texM('df', () => boards('#8a5a34', 6), 1.6, 1.4, 0.55)}
      wins={[{wall: 'n', c: 1.4, y0: 0.9, y1: 2.2, w: 1.5, view: 'night', curtain: '#8a2a2a', shut: 0.15, frame: '#f6f4ee'}]} base="#f6f4ee" trim="#f6f4ee" />
    <mesh position={[1.4, 1.55, -d / 2 - 1.3]} material={viewM('eve', eveYard)}><planeGeometry args={[4.4, 3.2]} /></mesh>
    <Table p={DINING.table} w={tw} d={td} h={0.76} top="#6a3a1e" cloth="#f4f0e4" />
    {Object.values(DINING.seats).map(([x, , z, ry], i) => <Chair key={i} p={[x, 0, z]} ry={ry} col="#5a3418" />)}
    {/* food: the roast, a salad, rolls, plates + glasses, two candles */}
    <Roast p={[0, 0.8, 0]} />
    <Cy r={0.14} r2={0.1} h={0.1} p={[-0.85, 0.84, 0.15]} m={std('#f6f4ee', 0.3)} /><Sp r={0.12} p={[-0.85, 0.88, 0.15]} s={[1, 0.5, 1]} m={std('#5aa03a', 0.8)} />
    <Cy r={0.13} h={0.04} p={[0.85, 0.81, -0.15]} m={std('#c8a060', 0.8)} />{[0, 1, 2, 3].map((k) => <Sp key={k} r={0.045} p={[0.8 + (k % 2) * 0.09, 0.85, -0.2 + Math.floor(k / 2) * 0.09]} m={std('#d8a050', 0.6)} />)}
    {Object.values(DINING.seats).map(([x, , z], i) => { const ux = -x, uz = -z, L = Math.hypot(ux, uz) || 1, px = x + ux / L * 0.5, pz = z + uz / L * 0.5;
      return <group key={'p' + i}><Cy r={0.13} h={0.015} p={[px, 0.79, pz]} m={std('#ffffff', 0.25)} seg={24} /><Cy r={0.03} r2={0.035} h={0.12} p={[px + 0.17, 0.85, pz - 0.1]} m={std('#e8f2f8', 0.05)} /></group>; })}
    {[-0.4, 0.4].map((x) => <group key={'c' + x}><Cy r={0.03} h={0.06} p={[x, 0.82, 0]} m={std('#c8a050', 0.3, 0.8)} /><Cy r={0.015} h={0.22} p={[x, 0.96, 0]} m={std('#f6f0e0', 0.6)} />
      <Sp r={0.018} p={[x, 1.09, 0]} s={[1, 1.6, 1]} m={glowM('#ffc860', 3)} /></group>)}
    {/* chandelier */}
    <Cy r={0.015} h={0.5} p={[0, h - 0.25, 0]} m={std('#c8a050', 0.3, 0.8)} /><Cy r={0.3} r2={0.06} h={0.12} p={[0, h - 0.52, 0]} m={std('#c8a050', 0.3, 0.8)} />
    {[0, 1, 2, 3, 4].map((k) => { const a = k / 5 * 2 * PI; return <Sp key={k} r={0.05} p={[Math.cos(a) * 0.32, h - 0.5, Math.sin(a) * 0.32]} m={glowM('#ffe0a0', 2)} />; })}
    <pointLight position={[0, h - 0.7, 0]} intensity={9} distance={8} decay={1.4} color="#ffd8a0" castShadow />
    {/* the hutch with plates, framed photos */}
    <group position={[-w / 2 + 0.3, 0, 0]} rotation-y={PI / 2}><Bx s={[1.6, 0.9, 0.5]} p={[0, 0.45, 0]} m={std('#5a3418', 0.6)} /><Bx s={[1.5, 1.1, 0.3]} p={[0, 1.5, -0.1]} m={std('#5a3418', 0.6)} />
      {[-0.5, -0.17, 0.17, 0.5].map((x) => <Cy key={x} r={0.13} h={0.02} p={[x, 1.55, 0.02]} m={std('#f2f0ea', 0.3)} rx={PI / 2 - 0.2} />)}</group>
    <Frame p={[w / 2 - 0.02, 1.6, -0.6]} ry={-PI / 2} w={0.5} h={0.4} seed={2} /><Frame p={[w / 2 - 0.02, 1.55, 0.5]} ry={-PI / 2} w={0.35} h={0.45} seed={5} />
    <Rug p={[0, 0, 0]} w={3.6} d={2.6} col="#8a3a2a" col2="#c8a070" />
    <pointLight position={[0, 2.2, 2.0]} intensity={2.5 * eve + 1} distance={8} decay={1.3} color="#ffe8d0" />
  </group>; };

// ------------------------------------------------------------------ LEO'S ROOM
export const LEOR = {w: 4.6, d: 4.2, h: 2.6, bed: [1.55, 0, -0.75] as V3, stand: [0.72, 0, -1.55] as V3, desk: [-1.5, 0, -1.75] as V3, win: {c: -0.2, y0: 0.95, y1: 2.15, w: 1.3}};
/** an alarm clock reading `txt` (red LED) */
export const AlarmClock: React.FC<{p: V3; ry?: number; txt: string}> = ({p, ry = 0, txt}) => { const tex = useMemo(() => { const [c, g] = cv(256, 112); g.fillStyle = '#050505'; g.fillRect(0, 0, 256, 112);
    g.fillStyle = '#ff2a20'; g.shadowColor = '#ff2a20'; g.shadowBlur = 14; g.font = 'bold 88px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 60);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }, [txt]);
  return <group position={p} rotation-y={ry}><Bx s={[0.2, 0.09, 0.08]} p={[0, 0.045, 0]} m={std('#1a1a1e', 0.4)} />
    <mesh position={[0, 0.048, 0.041]}><planeGeometry args={[0.17, 0.07]} /><meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={1.6} /></mesh></group>; };
/** Leo's room. lamp = desk lamp, day = morning light, clock text */
export const LeoRoom: React.FC<{lamp?: number; day?: number; clock?: string; moon?: number}> = ({lamp = 0, day = 0, clock = '2:00', moon = 1}) => { const {w, d, h, win} = LEOR;
  return <group position={SHR.leo as unknown as V3}>
    <Shell w={w} d={d} h={h} wall={texM('lw', () => paint('#4a6a8a', 7), 2, 1, 0.95)} floor={texM('lf', () => boards('#b07a4a', 9), 1.6, 1.4, 0.6)}
      wins={[{wall: 'n', c: win.c, y0: win.y0, y1: win.y1, w: win.w, view: day ? 'day' : 'night', curtain: '#2a3a5a', shut: 0.1, frame: '#f6f4ee'}]} base="#f6f4ee" trim="#f6f4ee" />
    {!day && <mesh position={[win.c, (win.y0 + win.y1) / 2, -d / 2 - 1.2]} material={viewM('nightYard', nightYard)}><planeGeometry args={[4.0, 3.2]} /></mesh>}
    <Bed p={LEOR.bed} w={1.0} L={2.0} col="#3a3a42" q={['#c83a2a', '#e86a4a']} back={0.35} />
    <group position={LEOR.stand}><Bx s={[0.45, 0.55, 0.4]} p={[0, 0.275, 0]} m={std('#f2f0ea', 0.5)} /><AlarmClock p={[0.06, 0.55, 0.05]} txt={clock} /><Lamp p={[-0.12, 0.55, -0.06]} on={0} h={0.3} /></group>
    <Table p={LEOR.desk} w={1.2} d={0.6} h={0.74} top="#e8e2d4" /><Chair p={[LEOR.desk[0], 0, LEOR.desk[2] + 0.62]} ry={PI} col="#2a6ad8" />
    <Bx s={[0.5, 0.32, 0.03]} p={[LEOR.desk[0] + 0.1, 0.94, LEOR.desk[2] - 0.2]} m={std('#141418', 0.3, 0.2)} rx={-0.1} />
    <Lamp p={[LEOR.desk[0] - 0.45, 0.76, LEOR.desk[2] - 0.15]} on={lamp} h={0.38} />
    <Shelf p={[-w / 2 + 0.18, 0, 0.4]} ry={PI / 2} w={1.2} h={1.7} />
    {[0, 1, 2].map((k) => <group key={k} position={[[-1.2, 0.6, 1.7][k] - 0.0, [1.7, 1.75, 1.6][k], k === 2 ? -0.0 : d / 2 - 0.02]} rotation-y={k === 2 ? -PI / 2 : PI}>
      {k === 2 ? <group position={[0, 0, 0]} /> : <mesh material={mat('lp' + k, () => new THREE.MeshStandardMaterial({map: ctex('lp' + k, () => posterTex(k)), roughness: 0.6}))}><planeGeometry args={[0.55, 0.73]} /></mesh>}</group>)}
    <group position={[w / 2 - 0.02, 1.7, 0.8]} rotation-y={-PI / 2}><mesh material={mat('lp2', () => new THREE.MeshStandardMaterial({map: ctex('lp2', () => posterTex(2)), roughness: 0.6}))}><planeGeometry args={[0.55, 0.73]} /></mesh></group>
    <Rug p={[0, 0, 0.5]} w={1.8} d={1.3} col="#3a8a8a" col2="#2a6a6a" />
    <Bx s={[0.9, 2.1, 0.03]} p={[-1.4, 1.05, d / 2 - 0.02]} m={std('#f4f2ec', 0.6)} cast={false} />
    {/* a basketball, a backpack */}
    <Sp r={0.12} p={[0.4, 0.12, 1.3]} m={std('#e8601a', 0.6)} /><Bx s={[0.34, 0.42, 0.2]} p={[-0.4, 0.21, -1.8]} m={std('#c83a2a', 0.8)} />
    {!day && moon > 0 && <><pointLight position={[win.c, 1.9, -d / 2 + 0.6]} intensity={3 * moon} distance={6} decay={1.3} color="#6a8aff" />
      <SpotAt p={[win.c, 2.4, -d / 2 - 1.5]} at={[win.c + 0.6, 0, 0.3]} i={22 * moon} angle={0.5} pen={0.7} dist={10} col="#7a98ff" /></>}
    {day > 0 && <><SpotAt p={[win.c, 3.0, -d / 2 - 2.4]} at={[win.c + 0.5, 0, 0.6]} i={70 * day} angle={0.5} pen={0.6} dist={12} col="#fff0d0" />
      <pointLight position={[0, 2.3, 0.4]} intensity={6 * day} distance={8} decay={1.2} color="#fff4e4" /></>}
    <pointLight position={[0, 2.3, 1.3]} intensity={day ? 1.5 : 0.8} distance={7} decay={1.3} color={day ? '#fff4e4' : '#5a6ab8'} />
  </group>; };
