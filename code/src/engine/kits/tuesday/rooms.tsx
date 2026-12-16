// ENGINE kit tuesday/rooms (2026-12-15, 19_tuesday): the indoor sets of Sol Vista, each standing alone far east of town (x >= 3000).
// KITCHEN (Leo's family): whitewashed walls, terracotta floor, blue-and-white azulejo splashback, an island with the cooktop (the cook faces
// the camera), the dining table, a big window to the sea with curtains (they close in g_curtains), the wall calendar that always says TUESDAY.
// Room-local metres: x across, z depth (+z = toward the usual camera), y up. Walls face in (rectangle Shell): a camera outside sees through.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {Shell, Table, Chair} from '../rectangle/rooms';

export type V3 = [number, number, number];
const PI = Math.PI;
export const TROOMS = {kitchen: [3000, 0, 0], salon: [3100, 0, 0], school: [3200, 0, 0], dentist: [3300, 0, 0]} as const;
export type TRoom = keyof typeof TROOMS;
export const tAt = (r: TRoom, x: number, y: number, z: number): V3 => [TROOMS[r][0] + x, y, TROOMS[r][2] + z];

const TX = new Map<string, THREE.Texture>();
const ctex = (k: string, f: () => HTMLCanvasElement, rx = 1, ry = 1) => { if (!TX.has(k)) { const t = new THREE.CanvasTexture(f()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); TX.set(k, t); } return TX.get(k)!; };
const MT = new Map<string, THREE.Material>();
const mat = (k: string, f: () => THREE.Material) => { if (!MT.has(k)) MT.set(k, f()); return MT.get(k)!; };
const std = (col: string, rough = 0.7, metal = 0) => mat(`s:${col}:${rough}:${metal}`, () => new THREE.MeshStandardMaterial({color: col, roughness: rough, metalness: metal}));
const texM = (k: string, f: () => HTMLCanvasElement, rx: number, ry: number, rough = 0.8) => mat('t:' + k + rx + ry, () => new THREE.MeshStandardMaterial({map: ctex(k + rx + ry, f, rx, ry), roughness: rough}));
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);

const Bx: React.FC<{s: V3; p: V3; m: THREE.Material; ry?: number; cast?: boolean}> = ({s, p, m, ry = 0, cast = true}) => <mesh position={p} rotation-y={ry} material={m} castShadow={cast} receiveShadow><boxGeometry args={s} /></mesh>;
const Cy: React.FC<{r: number; r2?: number; h: number; p: V3; m: THREE.Material; seg?: number; rz?: number}> = ({r, r2, h, p, m, seg = 16, rz = 0}) => <mesh position={p} rotation-z={rz} material={m} castShadow><cylinderGeometry args={[r, r2 ?? r, h, seg]} /></mesh>;

// ---- textures
function terracotta() { const S = 512, [c, g] = cv(S, S), r = R(5); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const k = (r() - 0.5) * 18;
  g.fillStyle = `rgb(${190 + k},${100 + k * 0.6},${66 + k * 0.4})`; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,50,30' : '240,170,120'},0.12)`; g.fillRect(x * 128 + r() * 120, y * 128 + r() * 120, 3 + r() * 8, 2 + r() * 5); } }
  g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#d8c8b0'; g.fillRect(0, 0, S, S); return c; }
function azulejo() { const S = 256, [c, g] = cv(S, S); g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, S, S); g.strokeStyle = '#1e4a9a'; g.fillStyle = '#1e4a9a';
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const cx = x * 128 + 64, cy = y * 128 + 64; g.lineWidth = 6;
    g.beginPath(); g.arc(cx, cy, 22, 0, 7); g.fill(); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; g.beginPath(); g.ellipse(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40, 16, 8, a, 0, 7); g.fill(); }
    g.lineWidth = 4; g.strokeRect(x * 128 + 6, y * 128 + 6, 116, 116); g.fillStyle = '#f2b81e'; g.beginPath(); g.arc(cx, cy, 8, 0, 7); g.fill(); g.fillStyle = '#1e4a9a'; }
  g.strokeStyle = '#d8d4c8'; g.lineWidth = 3; for (let k = 0; k <= 2; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128, S); g.stroke(); g.beginPath(); g.moveTo(0, k * 128); g.lineTo(S, k * 128); g.stroke(); } return c; }
function plaster() { const S = 512, [c, g] = cv(S, S), r = R(8); g.fillStyle = '#f6f0e4'; g.fillRect(0, 0, S, S); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '200,180,150' : '255,255,250'},${0.06 + r() * 0.06})`; g.beginPath(); g.arc(r() * S, r() * S, 1 + r() * 5, 0, 7); g.fill(); } return c; }
function seaView() { const W = 1024, H = 512, [c, g] = cv(W, H), r = R(3); const sky = g.createLinearGradient(0, 0, 0, 300); sky.addColorStop(0, '#5aa0e8'); sky.addColorStop(1, '#cfe6f8'); g.fillStyle = sky; g.fillRect(0, 0, W, 300);
  for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(255,255,255,0.8)'; const x = r() * W, y = 40 + r() * 120; for (let j = 0; j < 5; j++) { g.beginPath(); g.ellipse(x + j * 26, y + Math.sin(j) * 6, 34, 14, 0, 0, 7); g.fill(); } }
  const sea = g.createLinearGradient(0, 290, 0, 420); sea.addColorStop(0, '#2a7ab0'); sea.addColorStop(1, '#3ab8c8'); g.fillStyle = sea; g.fillRect(0, 290, W, 130);
  for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(r() * W, 300 + r() * 110, 6 + r() * 14, 1.5); }
  // rooftops + palms in front
  for (let x = -30; x < W; x += 120 + r() * 60) { const w = 100 + r() * 60, y = 400 + r() * 30; g.fillStyle = ['#f6f2ea', '#f2d8b8', '#f6e2a8'][Math.floor(r() * 3)]; g.fillRect(x, y, w, H - y);
    g.fillStyle = '#c8582a'; g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x + w / 2, y - 26); g.lineTo(x + w + 10, y); g.fill(); }
  for (const px of [180, 760]) { g.strokeStyle = '#7a5a3a'; g.lineWidth = 10; g.beginPath(); g.moveTo(px, H); g.quadraticCurveTo(px + 20, 330, px + 10, 250); g.stroke(); g.fillStyle = '#2a7a3a';
    for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2; g.beginPath(); g.ellipse(px + 10 + Math.cos(a) * 50, 250 + Math.sin(a) * 18 + 10, 56, 12, a, 0, 7); g.fill(); } }
  return c; }
/** the wall calendar page: a big day name (TUESDAY), the date number, a sun doodle */
export function calTex(day: string, n: number) { const [c, g] = cv(512, 640); g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, 512, 640); g.fillStyle = '#d83a2a'; g.fillRect(0, 0, 512, 150);
  g.fillStyle = '#ffffff'; g.font = 'bold 96px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 1; while (g.measureText(day).width * s > 470) s *= 0.95;
  g.save(); g.translate(256, 78); g.scale(s, s); g.fillText(day, 0, 0); g.restore();
  g.fillStyle = '#1a1a1a'; g.font = 'bold 300px Georgia, serif'; g.fillText(String(n), 256, 380); g.fillStyle = '#f2b81e'; g.beginPath(); g.arc(420, 560, 34, 0, 7); g.fill();
  g.fillStyle = '#8a8a8a'; g.font = '36px Arial'; g.fillText('SOL VISTA', 180, 570);
  for (let k = 0; k < 9; k++) { g.fillStyle = '#c8c8c8'; g.beginPath(); g.arc(40 + k * 54, 8, 7, 0, 7); g.fill(); } return c; }
const calM = (day: string, n: number) => mat(`cal:${day}:${n}`, () => { const t = new THREE.CanvasTexture(calTex(day, n)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({map: t, roughness: 0.8}); });

// ---- the kitchen
export const KIT = {
  w: 8, d: 6.4, h: 2.95,
  island: [-0.6, 0, -1.1] as V3, cook: [-0.6, 0, -1.78] as V3, pan: [-0.62, 0.955, -0.92] as V3, stove: [-0.62, 0.94, -0.98] as V3,
  table: [1.6, 0, 1.3] as V3, seats: [[1.15, 0.55, 0], [2.05, 0.55, 0], [1.15, 2.05, PI], [2.05, 2.05, PI]] as [number, number, number][],   // north pair faces +z (the camera)
  cal: [-3.98, 1.62, 0.3] as V3, win: {c: 0.4, y0: 1.0, y1: 2.35, w: 2.2},
};
/** the kitchen. curtains 0 = open .. 1 = shut (east window); cal = the calendar's day */
export const Kitchen: React.FC<{curtains?: number; cal?: string; calN?: number; lamp?: number}> = ({curtains = 0, cal = 'TUESDAY', calN = 14, lamp = 1}) => {
  const wall = useMemo(() => texM('plaster', plaster, 3, 2, 0.95), []), floor = useMemo(() => texM('terra', terracotta, 5, 4, 0.7), []);
  const azul = useMemo(() => texM('azul', azulejo, 16, 2, 0.25), []), wood = std('#8a5a32', 0.6), cab = std('#3a6a8a', 0.55), top = std('#e8e2d6', 0.3), steel = std('#c8ccd0', 0.25, 0.85);
  const view = useMemo(() => mat('seaview', () => { const t = new THREE.CanvasTexture(seaView()); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({map: t, fog: false}); }), []);
  const {w, d, h} = KIT, nz = -d / 2;
  return <group position={TROOMS.kitchen as unknown as V3}>
    <Shell w={w} d={d} h={h} wall={wall} floor={floor} wins={[{wall: 'n', c: KIT.win.c, y0: KIT.win.y0, y1: KIT.win.y1, w: KIT.win.w, view: 'day', curtain: '#f2c230', shut: curtains, frame: '#3a6a8a'},
      {wall: 'e', c: -0.4, y0: 1.0, y1: 2.35, w: 1.4, view: 'day', curtain: '#f2c230', shut: curtains, frame: '#3a6a8a'}]} base="#c8582a" trim="#f6f0e4" />
    {/* the sea in the windows (in front of the Shell's painted view) */}
    <mesh position={[KIT.win.c, 1.75, nz - 1.0]} material={view}><planeGeometry args={[5.6, 2.8]} /></mesh>
    <mesh position={[w / 2 + 1.0, 1.75, -0.4]} rotation-y={-PI / 2} material={view}><planeGeometry args={[4.2, 2.4]} /></mesh>
    {/* ceiling beams */}
    {[-3, -1.5, 0, 1.5, 3].map((x) => <Bx key={x} s={[0.16, 0.18, d]} p={[x, h - 0.09, 0]} m={std('#6a4428', 0.8)} cast={false} />)}
    {/* north counter run: cabinets, worktop, azulejo splashback, sink under the window, upper cabinets to the left */}
    <Bx s={[6.4, 0.86, 0.62]} p={[0, 0.43, nz + 0.31]} m={cab} /><Bx s={[6.5, 0.05, 0.66]} p={[0, 0.885, nz + 0.33]} m={top} />
    <mesh position={[0, 1.2, nz + 0.012]} material={azul}><planeGeometry args={[6.4, 0.6]} /></mesh>
    {Array.from({length: 8}, (_, i) => <Bx key={i} s={[0.012, 0.6, 0.01]} p={[-3.2 + i * 0.8 + 0.4, 0.45, nz + 0.625]} m={std('#2a5a7a', 0.5)} cast={false} />)}
    <Bx s={[0.7, 0.04, 0.44]} p={[KIT.win.c, 0.9, nz + 0.33]} m={steel} cast={false} /><Cy r={0.012} h={0.3} p={[KIT.win.c, 1.04, nz + 0.12]} m={steel} />
    <Bx s={[1.9, 0.7, 0.36]} p={[-2.2, 2.05, nz + 0.18]} m={cab} /><Bx s={[1.0, 0.7, 0.36]} p={[2.6, 2.05, nz + 0.18]} m={cab} />
    {/* open shelf with jars + plates */}
    {[-2.8, -2.4, -2.0, -1.6].map((x, i) => <Cy key={x} r={0.06} h={0.16} p={[x, 1.6, nz + 0.12]} m={std(['#e8c050', '#c84a2a', '#4a8a3a', '#f4f0e4'][i], 0.3)} />)}
    {/* fridge */}
    <Bx s={[0.8, 1.9, 0.68]} p={[3.45, 0.95, nz + 0.36]} m={std('#e8f0f4', 0.3)} /><Bx s={[0.03, 0.5, 0.04]} p={[3.12, 1.2, nz + 0.72]} m={steel} />
    {/* the island with the cooktop (the cook stands on its north side, facing +z) */}
    <Bx s={[2.2, 0.88, 0.95]} p={[KIT.island[0], 0.44, KIT.island[2]]} m={std('#f4efe4', 0.6)} />
    <Bx s={[2.3, 0.05, 1.05]} p={[KIT.island[0], 0.905, KIT.island[2]]} m={std('#5a4a3a', 0.35)} />
    <Bx s={[0.62, 0.012, 0.52]} p={[KIT.stove[0], 0.935, KIT.stove[2]]} m={std('#141418', 0.2)} cast={false} />
    {[[-0.14, -0.12], [0.14, -0.12], [-0.14, 0.12], [0.14, 0.12]].map(([x, z], i) => <mesh key={i} position={[KIT.stove[0] + x, 0.9425, KIT.stove[2] + z]} rotation-x={-PI / 2} material={std('#3a3a40', 0.4)}><ringGeometry args={[0.06, 0.085, 24]} /></mesh>)}
    {/* fruit bowl + a plate stack on the island */}
    <Cy r={0.14} r2={0.08} h={0.08} p={[0.05, 0.97, -1.0]} m={std('#3a6a8a', 0.4)} />
    {[[0, 0], [0.06, 0.04], [-0.05, 0.05], [0.02, -0.06]].map(([x, z], i) => <mesh key={i} position={[0.05 + x, 1.03, -1.0 + z]} material={std(['#f08a24', '#f2c230', '#e84a2a', '#f08a24'][i], 0.4)}><sphereGeometry args={[0.045, 12, 10]} /></mesh>)}
    {/* pendant lamps */}
    {[KIT.island[0] - 0.5, KIT.island[0] + 0.5].map((x) => <group key={x}><Cy r={0.005} h={0.9} p={[x, h - 0.45, KIT.island[2]]} m={std('#2a2a2a')} seg={4} />
      <Cy r={0.16} r2={0.05} h={0.16} p={[x, h - 0.95, KIT.island[2]]} m={std('#c84a2a', 0.5)} /></group>)}
    <pointLight position={[KIT.island[0], 1.9, KIT.island[2]]} intensity={5 * lamp} distance={7} decay={1.4} color="#ffd8a0" />
    {/* the dining table + chairs */}
    <Table p={KIT.table} w={1.8} d={1.0} cloth="#f4f0e4" top="#8a5a32" />
    {KIT.seats.map(([x, z, ry], i) => <Chair key={i} p={[x, 0, z + (z < KIT.table[2] ? -0.15 : 0.15)]} ry={ry} col="#6a4428" />)}
    <Cy r={0.16} r2={0.05} h={0.16} p={[KIT.table[0], h - 0.85, KIT.table[2]]} m={std('#f2c230', 0.5)} /><Cy r={0.005} h={0.8} p={[KIT.table[0], h - 0.4, KIT.table[2]]} m={std('#2a2a2a')} seg={4} />
    <pointLight position={[KIT.table[0], 1.8, KIT.table[2]]} intensity={4 * lamp} distance={6} decay={1.4} color="#ffd8a0" />
    {/* west wall: the calendar, a clock, a door */}
    <group position={KIT.cal} rotation-y={PI / 2}><mesh material={calM(cal, calN)}><planeGeometry args={[0.5, 0.62]} /></mesh>
      <mesh position={[0, 0, -0.005]} material={std('#c8c0b0', 0.8)}><planeGeometry args={[0.52, 0.66]} /></mesh></group>
    <group position={[-3.985, 2.25, -1.4]} rotation-y={PI / 2}><mesh material={std('#ffffff', 0.4)}><circleGeometry args={[0.2, 32]} /></mesh>
      <mesh position={[0, 0, -0.004]} material={std('#2a2a2a', 0.4)}><circleGeometry args={[0.22, 32]} /></mesh>
      <mesh position={[0, 0.06, 0.004]} material={std('#1a1a1a')}><planeGeometry args={[0.014, 0.13]} /></mesh><mesh position={[0.04, 0, 0.005]} rotation-z={-PI / 2} material={std('#1a1a1a')}><planeGeometry args={[0.012, 0.09]} /></mesh></group>
    <Bx s={[0.06, 2.15, 1.0]} p={[-3.98, 1.075, 2.1]} m={std('#8a5a32', 0.6)} cast={false} />
    {/* plants */}
    <Cy r={0.2} r2={0.15} h={0.4} p={[3.4, 0.2, 2.4]} m={std('#c8582a', 0.8)} />
    {Array.from({length: 9}, (_, i) => { const a = i / 9 * PI * 2; return <mesh key={i} position={[3.4 + Math.cos(a) * 0.16, 0.75, 2.4 + Math.sin(a) * 0.16]} rotation={[Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5]} material={std('#3a7a3a', 0.7)} castShadow><boxGeometry args={[0.1, 0.7, 0.02]} /></mesh>; })}
  </group>;
};

// ---- the salon (Sofi's 900 haircuts): pink walls, black-and-white floor, hairstyle posters, the chair facing the mirror (= the camera, +z)
function checker(a: string, b: string) { const S = 256, [c, g] = cv(S, S); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * 64, y * 64, 64, 64); } return c; }
function hairPoster(i: number) { const [c, g] = cv(256, 340); g.fillStyle = ['#f8e8ee', '#e8f4f8', '#fff4d8'][i % 3]; g.fillRect(0, 0, 256, 340); g.fillStyle = '#e2ae88'; g.beginPath(); g.ellipse(128, 170, 62, 76, 0, 0, 7); g.fill();
  g.fillStyle = ['#2a1a10', '#d8a848', '#8a3a1a'][i % 3]; g.beginPath(); if (i % 3 === 0) g.ellipse(128, 130, 74, 56, 0, PI, 0); else if (i % 3 === 1) { g.ellipse(128, 120, 70, 44, 0, PI, 0); g.fillRect(58, 120, 26, 120); g.fillRect(172, 120, 26, 120); } else g.ellipse(128, 118, 66, 70, 0, PI * 0.95, PI * 0.05); g.fill();
  g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(104, 176, 6, 0, 7); g.arc(152, 176, 6, 0, 7); g.fill(); g.fillStyle = '#c84a6a'; g.fillRect(110, 214, 36, 6);
  g.fillStyle = '#2a2a2a'; g.font = 'bold 30px Georgia'; g.textAlign = 'center'; g.fillText(['LA BOB', 'SOL', 'MAR'][i % 3], 128, 320); return c; }
export const SALON = {chair: [0, 0, 0] as V3, w: 5, d: 4.4, h: 2.8};
export const Salon: React.FC = () => {
  const wall = std('#f4c8d4', 0.9), floor = useMemo(() => texM('salonf', () => checker('#1a1a1a', '#f4f2ec'), 6, 6, 0.35), []);
  return <group position={TROOMS.salon as unknown as V3}>
    <Shell w={SALON.w} d={SALON.d} h={SALON.h} wall={wall} floor={floor} wins={[{wall: 'e', c: -0.6, y0: 0.9, y1: 2.3, w: 1.4, view: 'day', frame: '#f4f2ec'}]} base="#f4f2ec" trim="#f4f2ec" />
    {[0, 1, 2].map((i) => <group key={i} position={[-1.3 + i * 1.3, 1.75, -SALON.d / 2 + 0.02]}><mesh material={mat('hp' + i, () => new THREE.MeshStandardMaterial({map: new THREE.CanvasTexture(hairPoster(i)), roughness: 0.8}))}><planeGeometry args={[0.6, 0.8]} /></mesh>
      <mesh position={[0, 0, -0.008]} material={std('#2a2a2a', 0.5)}><planeGeometry args={[0.66, 0.86]} /></mesh></group>)}
    {/* back counter with bottles, a hair dryer hood, a plant */}
    <Bx s={[3.6, 0.9, 0.5]} p={[0, 0.45, -SALON.d / 2 + 0.25]} m={std('#f4f2ec', 0.4)} /><Bx s={[3.7, 0.05, 0.56]} p={[0, 0.925, -SALON.d / 2 + 0.28]} m={std('#2a2a2a', 0.3)} />
    {[-1.5, -1.3, -1.1, 0.9, 1.1, 1.4].map((x, i) => <Cy key={x} r={0.04} h={0.2 + (i % 3) * 0.05} p={[x, 1.05 + (i % 3) * 0.025, -SALON.d / 2 + 0.25]} m={std(['#e84a8a', '#3aa8a0', '#f2c230'][i % 3], 0.25)} />)}
    <Cy r={0.06} h={1.4} p={[-2.1, 0.7, -1.2]} m={std('#d8dce0', 0.2, 0.9)} /><mesh position={[-2.1, 1.5, -1.1]} rotation-x={0.5} material={std('#f4f2ec', 0.4)}><sphereGeometry args={[0.3, 20, 12, 0, PI * 2, 0, PI / 2]} /></mesh>
    <pointLight position={[0, 2.4, 0.6]} intensity={7} distance={7} decay={1.3} color="#fff0e8" />
  </group>;
};

// ---- the school classroom (c_math, f_gray, f_thirty): green chalkboard on the north wall, a wall clock, rows of small desks facing it, windows east.
// The camera usually looks from the front corner at Leo's desk (front row, middle).
function board(lines: string[]) { const [c, g] = cv(1024, 384); g.fillStyle = '#2a4a3a'; g.fillRect(0, 0, 1024, 384); g.fillStyle = 'rgba(255,255,255,0.05)'; const r = R(4); for (let i = 0; i < 40; i++) g.fillRect(r() * 1024, r() * 384, 120, 8);
  g.fillStyle = '#f0f0e8'; g.font = 'bold 58px "Comic Sans MS", Arial'; lines.forEach((l, i) => g.fillText(l, 50, 80 + i * 72)); return c; }
export const SCHOOL = {w: 8, d: 7, h: 3.1, board: [0, 1.6, -3.47] as V3, clock: [2.6, 2.45, -3.47] as V3, desks: [[-1.6, 0], [0, 0], [1.6, 0], [-1.6, 1.4], [0, 1.4], [1.6, 1.4], [-1.6, 2.6], [0, 2.6], [1.6, 2.6]] as [number, number][],
  teacher: [-0.4, 0, -2.6] as V3, door: [-3.6, 0, -2.4] as V3};
/** the classroom. board = chalkboard lines; clock = hours on the wall clock (spins in a skip) */
export const School: React.FC<{board?: string[]; clock?: number}> = ({board: lines = ['7x + 3 = 24', 'x = ?'], clock = 9.1}) => {
  const bm = mat('board:' + lines.join('|'), () => { const t = new THREE.CanvasTexture(board(lines)); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({map: t, roughness: 0.9}); });
  const floor = useMemo(() => texM('schf', () => { const S = 256, [c, g] = cv(S, S); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#c8c0b0' : '#d8d0c0'; g.fillRect(x * 64, y * 64, 64, 64); } return c; }, 8, 7, 0.5), []);
  const {w, d, h} = SCHOOL, hA = -(clock % 12) / 12 * 2 * PI, mA = -(clock % 1) * 2 * PI;
  return <group position={TROOMS.school as unknown as V3}>
    <Shell w={w} d={d} h={h} wall={std('#f2e8c8', 0.95)} floor={floor} wins={[{wall: 'e', c: -1.4, y0: 0.9, y1: 2.5, w: 1.8, view: 'day', frame: '#3a6a8a'}, {wall: 'e', c: 1.4, y0: 0.9, y1: 2.5, w: 1.8, view: 'day', frame: '#3a6a8a'}]} base="#3a6a8a" trim="#f4f2ec" />
    <Bx s={[4.6, 1.5, 0.05]} p={[0, 1.6, -d / 2 + 0.03]} m={std('#6a4428', 0.6)} cast={false} />
    <mesh position={SCHOOL.board} material={bm}><planeGeometry args={[4.4, 1.32]} /></mesh>
    <Bx s={[4.4, 0.05, 0.1]} p={[0, 0.85, -d / 2 + 0.08]} m={std('#6a4428', 0.6)} />
    {/* the wall clock */}
    <group position={SCHOOL.clock}><mesh material={std('#ffffff', 0.4)}><circleGeometry args={[0.26, 32]} /></mesh><mesh position={[0, 0, -0.005]} material={std('#2a2a2a', 0.4)}><circleGeometry args={[0.29, 32]} /></mesh>
      <group rotation-z={hA}><mesh position={[0, 0.07, 0.006]} material={std('#1a1a1a')}><planeGeometry args={[0.025, 0.15]} /></mesh></group>
      <group rotation-z={mA}><mesh position={[0, 0.1, 0.008]} material={std('#c82a2a')}><planeGeometry args={[0.015, 0.21]} /></mesh></group></group>
    {/* the teacher's desk + the pupils' desks (small, the chair behind each, facing the board) */}
    <Table p={[-0.4, 0, -2.2]} w={1.4} d={0.7} top="#8a5a32" />
    {SCHOOL.desks.map(([x, z], i) => <group key={i}><Table p={[x, 0, z]} w={0.9} d={0.55} h={0.62} top="#c8a070" leg="#6a6a6a" /><Chair p={[x, 0, z + 0.48]} ry={PI} col="#3a6a8a" /></group>)}
    {/* posters, an alphabet strip, the door */}
    {Array.from({length: 8}, (_, i) => <mesh key={i} position={[-3.8 + i * 1.08, 2.62, -d / 2 + 0.02]} material={std(['#e84a4a', '#f2c230', '#3a8ac8', '#3aa87a'][i % 4], 0.8)}><planeGeometry args={[0.9, 0.28]} /></mesh>)}
    <Bx s={[0.06, 2.1, 1.0]} p={[-w / 2 + 0.03, 1.05, -2.4]} m={std('#8a5a32', 0.6)} cast={false} />
    {[[-2.2, 1.2], [2.2, 1.2], [0, -0.5]].map(([x, z], i) => <pointLight key={i} position={[x, h - 0.3, z]} intensity={4.5} distance={7} decay={1.4} color="#f8f4ec" />)}
  </group>;
};

// ---- the dentist (d_dentist): mint walls, the reclining chair facing +z (toward the camera), the big lamp on its arm, a tray of tools
export const DENT = {chair: [0, 0, 0] as V3, w: 5, d: 4.6, h: 2.8};
export const Dentist: React.FC<{lamp?: number}> = ({lamp = 1}) => {
  const mint = std('#bfe8dc', 0.9), white = std('#f4f8f8', 0.35), chrome = std('#d8dce0', 0.2, 0.9), seat = std('#3aa8c8', 0.4);
  return <group position={TROOMS.dentist as unknown as V3}>
    <Shell w={DENT.w} d={DENT.d} h={DENT.h} wall={mint} floor={std('#e8ece8', 0.4)} wins={[{wall: 'w', c: -0.6, y0: 1.0, y1: 2.3, w: 1.3, view: 'day', frame: '#f4f2ec'}]} base="#f4f8f8" trim="#f4f8f8" />
    {/* the chair: base, seat, back reclined, head rest; Leo lies on it */}
    <Bx s={[0.6, 0.35, 0.9]} p={[0, 0.17, 0]} m={white} /><Bx s={[0.66, 0.14, 0.9]} p={[0, 0.48, 0.2]} m={seat} />
    <mesh position={[0, 0.78, -0.42]} rotation-x={-0.95} material={seat} castShadow><boxGeometry args={[0.62, 0.12, 0.85]} /></mesh>
    <Bx s={[0.66, 0.1, 0.5]} p={[0, 0.44, 0.85]} m={seat} />
    {/* the lamp arm over the chair + the light */}
    <Cy r={0.05} h={2.4} p={[0.8, 1.2, -0.9]} m={chrome} /><mesh position={[0.4, 2.35, -0.6]} rotation-z={1.2} material={chrome}><cylinderGeometry args={[0.035, 0.035, 0.9, 10]} /></mesh>
    <mesh position={[0.05, 2.05, -0.35]} rotation-x={0.6} material={white}><cylinderGeometry args={[0.18, 0.24, 0.12, 20]} /></mesh>
    <mesh position={[0.05, 1.99, -0.31]} rotation-x={0.6 + PI / 2} material={glowM('#fffbe8', 2 * lamp)}><circleGeometry args={[0.17, 20]} /></mesh>
    <spotLight position={[0.05, 1.98, -0.3]} target-position={[0, 0.9, 0.1]} angle={0.6} penumbra={0.6} intensity={18 * lamp} distance={5} decay={1.2} color="#fffbe8" />
    {/* tray of tools + a sink + cabinets */}
    <Bx s={[0.5, 0.03, 0.35]} p={[-0.75, 1.0, -0.2]} m={chrome} /><Cy r={0.03} h={1.0} p={[-0.75, 0.5, -0.2]} m={chrome} />
    {[-0.9, -0.82, -0.74, -0.66].map((x) => <Bx key={x} s={[0.012, 0.012, 0.2]} p={[x, 1.03, -0.2]} m={chrome} cast={false} />)}
    <Bx s={[2.4, 0.9, 0.55]} p={[0.6, 0.45, -DENT.d / 2 + 0.28]} m={white} /><Bx s={[2.5, 0.04, 0.6]} p={[0.6, 0.92, -DENT.d / 2 + 0.3]} m={std('#2a8a9a', 0.3)} />
    <mesh position={[-0.9, 1.7, -DENT.d / 2 + 0.02]} material={std('#ffffff', 0.6)}><planeGeometry args={[0.7, 0.9]} /></mesh>
    <mesh position={[-0.9, 1.75, -DENT.d / 2 + 0.03]} material={std('#e8f0f4', 0.6)}><circleGeometry args={[0.22, 3]} /></mesh>
    <pointLight position={[0, 2.5, 1.0]} intensity={6} distance={7} decay={1.3} color="#f4fbff" />
  </group>;
};
const glowM = (col: string, k = 1) => mat(`gl:${col}:${k}`, () => new THREE.MeshStandardMaterial({color: col, emissive: col, emissiveIntensity: k, roughness: 0.4}));
