// ENGINE kit haunted/house (2026-12-20, 22_haunted): LEO'S HOUSE in Willow Creek, inside. Far east (x = 6000), alone.
// One open-plan room, 10 x 7 m: the KITCHEN on the west half (white shaker cabinets, grey worktop, subway tile, the sink under
// the north window onto the autumn yard, the island with stools; Aunt Sue's avocado fridge stands in the NW corner and Grandma
// the toaster sits on the counter right of the sink), the LIVING ROOM on the east half (Uncle Rick the 1998 couch facing the
// TV on the north wall, coffee table, rug, floor lamp, bookcase, a big east window). The front door is in the south wall.
// Room-local metres: x across (west -), z depth (north -), y up. hAt() turns room-local into world.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {Shell, Lamp, Shelf, Rug, Frame} from '../rectangle/rooms';
import {std, Bx, Cy, texM, tiles, boards, paint, mat} from '../searchhistory/rooms';
import {Dishwasher} from './objects2';

export type V3 = [number, number, number];
const PI = Math.PI;
export const HOUSE0: V3 = [6000, 0, 0];
export const hAt = (x: number, y: number, z: number): V3 => [HOUSE0[0] + x, y, HOUSE0[2] + z];
export const HS = {w: 10, d: 7, h: 2.7,
  counterZ: -3.5 + 0.32, topY: 0.92, sinkX: -2.6, toaster: [-2.2, 0.92, -1.42] as V3, fridge: [-4.5, 0, -3.1] as V3, range: [-3.75, 0, -3.18] as V3,
  island: [-2.4, 0, -1.3] as V3, dishX: -1.7, stools: [[-3.0, -0.6], [-2.4, -0.6], [-1.8, -0.6]] as [number, number][],
  couch: [2.6, 0, 1.75] as V3, tv: [2.6, 0, -3.3] as V3, coffee: [2.6, 0, 0.45] as V3, door: [0.4, 0, 3.5] as V3,
  win: {c: -2.6, y0: 1.1, y1: 2.15, w: 1.5}, winE: {c: -0.6, y0: 0.7, y1: 2.25, w: 2.2}};
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const TX = new Map<string, THREE.Texture>();
const ctex = (k: string, f: () => HTMLCanvasElement) => { if (!TX.has(k)) { const t = new THREE.CanvasTexture(f()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TX.set(k, t); } return TX.get(k)!; };

/** the autumn back yard through the window: fence, maples in orange + red, leaves on the lawn, a neighbour's roof */
function yardView(seed: number) { const W = 1024, H = 640, [c, g] = cv(W, H), r = R(seed);
  const sky = g.createLinearGradient(0, 0, 0, H * 0.7); sky.addColorStop(0, '#8ab0d8'); sky.addColorStop(1, '#e8d8c0'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.fillStyle = '#c8b8a0'; g.beginPath(); g.moveTo(0, 330); for (let x = 0; x <= W; x += 32) g.lineTo(x, 300 + Math.sin(x * 0.01) * 18); g.lineTo(W, H); g.lineTo(0, H); g.fill();   // far hills
  for (let k = 0; k < 2; k++) { const x = 140 + k * 560, w = 300; g.fillStyle = k ? '#8a3a2a' : '#5a6a7a'; g.fillRect(x, 300, w, 120); g.fillStyle = '#3a2e28'; g.beginPath(); g.moveTo(x - 20, 300); g.lineTo(x + w / 2, 220); g.lineTo(x + w + 20, 300); g.fill();
    g.fillStyle = '#f4ecd8'; for (const wx of [x + 40, x + w - 90]) g.fillRect(wx, 330, 50, 50); }
  const TC = ['#d8641e', '#b8321e', '#e8a020', '#c8801a', '#a83a1e'];
  for (let k = 0; k < 9; k++) { const x = r() * W, y = 330 + r() * 60, s = 70 + r() * 70; g.fillStyle = '#3a2a1e'; g.fillRect(x - 6, y, 12, 140);
    for (let q = 0; q < 14; q++) { g.fillStyle = TC[Math.floor(r() * TC.length)]; g.beginPath(); g.arc(x + (r() - 0.5) * s * 1.3, y - r() * s * 1.1, s * (0.3 + r() * 0.3), 0, 7); g.fill(); } }
  g.fillStyle = '#7a7a3a'; g.fillRect(0, 470, W, H - 470);
  for (let i = 0; i < 700; i++) { g.fillStyle = TC[Math.floor(r() * TC.length)]; g.beginPath(); g.ellipse(r() * W, 475 + r() * 170, 4 + r() * 4, 2 + r() * 2, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = '#e8e0d0'; for (let x = 0; x < W; x += 36) { g.fillRect(x, 440, 26, 80); g.beginPath(); g.moveTo(x, 440); g.lineTo(x + 13, 428); g.lineTo(x + 26, 440); g.fill(); } g.fillRect(0, 460, W, 10); g.fillRect(0, 500, W, 10);   // white picket fence
  return c; }
const viewM = (k: string, seed: number, night = false) => mat('hview:' + k + (night ? 'n' : ''), () => new THREE.MeshBasicMaterial({map: ctex('hview' + k, () => yardView(seed)), fog: false, color: night ? '#2a3a6a' : '#ffffff'}));
function shaker(base: string) { const S = 256, [c, g] = cv(S, S); g.fillStyle = base; g.fillRect(0, 0, S, S); g.strokeStyle = 'rgba(0,0,0,0.14)'; g.lineWidth = 6; g.strokeRect(22, 22, S - 44, S - 44);
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2; g.strokeRect(28, 28, S - 56, S - 56); g.fillStyle = 'rgba(0,0,0,0.1)'; g.fillRect(0, 0, 3, S); return c; }
const shakerM = () => mat('shaker', () => new THREE.MeshStandardMaterial({map: ctex('shaker', () => shaker('#f2f0ea')), roughness: 0.5}));

/** a run of base cabinets along x (centre cx, length L) against the north wall, with worktop + door faces + knobs */
const BaseRun: React.FC<{cx: number; L: number; z: number}> = ({cx, L, z}) => { const n = Math.max(1, Math.round(L / 0.6)), dw = L / n, sh = shakerM();
  return <group>
    <Bx s={[L, 0.86, 0.6]} p={[cx, 0.43, z]} m={std('#ecebe4', 0.6)} />
    <Bx s={[L + 0.04, 0.04, 0.64]} p={[cx, HS.topY - 0.02, z + 0.02]} m={std('#8a8a8c', 0.25, 0.1)} />
    <Bx s={[L, 0.1, 0.02]} p={[cx, 0.05, z + 0.27]} m={std('#3a3a3a', 0.7)} cast={false} />
    {Array.from({length: n}, (_, i) => { const x = cx - L / 2 + dw * (i + 0.5);
      return <group key={i}><mesh position={[x, 0.5, z + 0.302]} material={sh}><planeGeometry args={[dw - 0.012, 0.7]} /></mesh>
        <mesh position={[x, 0.82, z + 0.302]} material={sh}><planeGeometry args={[dw - 0.012, 0.12]} /></mesh>
        <Cy r={0.011} h={0.02} p={[x + (i % 2 ? -1 : 1) * (dw / 2 - 0.06), 0.66, z + 0.315]} rx={PI / 2} m={std('#2a2a2a', 0.3, 0.8)} seg={10} /></group>; })}
  </group>; };
const UpperRun: React.FC<{cx: number; L: number; z: number}> = ({cx, L, z}) => { const n = Math.max(1, Math.round(L / 0.5)), dw = L / n, sh = shakerM();
  return <group><Bx s={[L, 0.75, 0.34]} p={[cx, 1.92, z]} m={std('#ecebe4', 0.6)} />
    {Array.from({length: n}, (_, i) => <mesh key={i} position={[cx - L / 2 + dw * (i + 0.5), 1.92, z + 0.172]} material={sh}><planeGeometry args={[dw - 0.012, 0.72]} /></mesh>)}</group>; };

/** Leo's kitchen + living room. `flick` 0..1 lights dip (the haunting), `tvOn` the TV glow, `morning` the sun through the window */
export const LeoHouse: React.FC<{t: number; flick?: number; tvOn?: number; morning?: number; lights?: number; hideCouch?: boolean; night?: boolean; dish?: {open: number; eyes: number}}> = ({t, flick = 0, tvOn = 0, morning = 1, lights = 1, night = false, dish}) => {
  const {w, d, h} = HS, nz = -d / 2;
  const wall = useMemo(() => texM('hhwall', () => paint('#e8dcc4', 5), 3, 2, 0.95), []), floor = useMemo(() => texM('hhfloor', () => boards('#a8784a', 22), 4, 3, 0.55), []);
  const sub = useMemo(() => texM('hhsub', () => tiles('#f4f2ec', '#f4f2ec', 8, 'rgba(180,180,175,0.9)'), 6, 1, 0.2), []);
  const steel = std('#c8ccd0', 0.25, 0.85), dark = std('#1a1a1c', 0.4);
  const L = lights * (1 - flick * 0.85 * (0.5 + 0.5 * Math.sin(t * 47) * Math.sin(t * 13)));
  return <group position={HOUSE0}>
    <Shell w={w} d={d} h={h} wall={wall} floor={floor}
      wins={[{wall: 'n', c: HS.win.c, y0: HS.win.y0, y1: HS.win.y1, w: HS.win.w, view: 'day', frame: '#f6f4ee'}, {wall: 'e', c: HS.winE.c, y0: HS.winE.y0, y1: HS.winE.y1, w: HS.winE.w, view: 'day', frame: '#f6f4ee', curtain: '#a8582a', shut: 0}]}
      base="#f6f4ee" trim="#f6f4ee" />
    {/* a shadow-casting lid over the room (the Shell's ceiling casts none: the sun leaked through it in blotches) */}
    <mesh position={[0, h + 0.06, 0]} rotation-x={PI / 2} castShadow><planeGeometry args={[w + 0.4, d + 0.4]} /><meshBasicMaterial colorWrite={false} depthWrite={false} side={THREE.DoubleSide} /></mesh>
    {/* the autumn yard in the windows (1.0 m out: in front of the Shell's own view at 1.4 m) */}
    <mesh position={[HS.win.c, 1.6, nz - 1.0]} material={viewM('n', 3, night)}><planeGeometry args={[4.2, 2.6]} /></mesh>
    <mesh position={[w / 2 + 1.0, 1.5, HS.winE.c]} rotation-y={-PI / 2} material={viewM('e', 8, night)}><planeGeometry args={[5.2, 3.2]} /></mesh>
    {/* ---------------- KITCHEN */}
    <BaseRun cx={-3.15} L={2.3} z={nz + 0.3} />
    {/* the dishwasher at the east end of the run (under its own piece of worktop) - the last reveal */}
    <Bx s={[0.64, 0.04, 0.64]} p={[HS.dishX, HS.topY - 0.02, nz + 0.32]} m={std('#8a8a8c', 0.25, 0.1)} />
    <Bx s={[0.6, 0.06, 0.6]} p={[HS.dishX, HS.topY - 0.07, nz + 0.3]} m={std('#ecebe4', 0.6)} />
    <Bx s={[0.6, 0.1, 0.02]} p={[HS.dishX, 0.05, nz + 0.57]} m={std('#3a3a3a', 0.7)} cast={false} />
    <Bx s={[0.025, 0.86, 0.6]} p={[HS.dishX + 0.3125, 0.43, nz + 0.3]} m={std('#ecebe4', 0.6)} />
    <Dishwasher p={[HS.dishX, 0.0, nz + 0.6]} t={t} open={dish?.open ?? 0} eyes={dish?.eyes ?? 0} />
    <mesh position={[-2.6, 1.22, nz + 0.012]} material={sub}><planeGeometry args={[3.3, 0.6]} /></mesh>
    <UpperRun cx={-3.85} L={0.9} z={nz + 0.17} /><UpperRun cx={-1.55} L={1.0} z={nz + 0.17} />
    {/* sink + faucet under the window */}
    <Bx s={[0.72, 0.012, 0.44]} p={[HS.sinkX, HS.topY + 0.001, nz + 0.33]} m={std('#9a9ea2', 0.3, 0.8)} cast={false} />
    <group position={[HS.sinkX, HS.topY, nz + 0.1]}><Cy r={0.014} h={0.32} p={[0, 0.16, 0]} m={steel} /><mesh position={[0, 0.32, 0.08]} rotation-x={PI / 2} material={steel}><torusGeometry args={[0.08, 0.012, 8, 16, PI]} /></mesh></group>
    {/* the range (black glass top) */}
    <group position={[HS.range[0], 0, nz + 0.32]}><Bx s={[0.76, 0.9, 0.62]} p={[0, 0.45, 0]} m={std('#d8dadc', 0.3, 0.7)} /><Bx s={[0.6, 0.38, 0.01]} p={[0, 0.42, 0.312]} m={dark} cast={false} />
      <Bx s={[0.76, 0.012, 0.6]} p={[0, 0.906, 0]} m={std('#0e0e10', 0.15)} cast={false} />
      <Bx s={[0.76, 0.6, 0.45]} p={[0, 1.85, -0.07]} m={std('#c8ccd0', 0.3, 0.8)} /></group>
    {/* counter clutter: knife block, a fruit bowl, a coffee maker, a plant on the sill, a cutting board */}
    <group position={[-1.0, HS.topY, nz + 0.25]}><Bx s={[0.12, 0.2, 0.1]} p={[0, 0.1, 0]} m={std('#6a4428', 0.6)} />{[-0.03, 0, 0.03].map((x) => <Bx key={x} s={[0.012, 0.08, 0.025]} p={[x, 0.23, 0]} m={dark} cast={false} />)}</group>
    <group position={[-3.15, HS.topY, nz + 0.3]}><Bx s={[0.2, 0.32, 0.22]} p={[0, 0.16, 0]} m={dark} /><Cy r={0.06} h={0.12} p={[0, 0.07, 0.04]} m={std('#a8c8d8', 0.1)} /></group>
    <group position={[HS.sinkX + 0.5, HS.win.y0 + 0.03, nz + 0.08]}><Cy r={0.05} r2={0.04} h={0.09} p={[0, 0.045, 0]} m={std('#c8582a', 0.6)} />
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.3) * 0.03, 0.12, Math.sin(i * 1.3) * 0.02]} rotation-z={Math.cos(i * 1.3) * 0.5}><sphereGeometry args={[0.035, 8, 6]} /><meshStandardMaterial color="#4a7a3a" roughness={0.8} /></mesh>)}</group>
    <Bx s={[0.4, 0.02, 0.28]} p={[-2.0, HS.topY + 0.01, nz + 0.36]} m={std('#b8844a', 0.6)} />
    {/* the island + stools + pendants */}
    <group position={[HS.island[0], 0, HS.island[2]]}>
      <Bx s={[2.0, 0.88, 0.9]} p={[0, 0.44, 0]} m={std('#2e4a5a', 0.55)} />
      <Bx s={[2.2, 0.04, 1.05]} p={[0, 0.9, 0.05]} m={std('#e8e6e0', 0.25)} />
      {[-0.6, 0.6].map((x) => <group key={x}><Cy r={0.004} h={0.6} p={[x, h - 0.3, 0]} m={dark} seg={4} /><Cy r={0.15} r2={0.04} h={0.2} p={[x, h - 0.7, 0]} m={std('#1e2a2e', 0.4, 0.6)} />
        <mesh position={[x, h - 0.81, 0]}><sphereGeometry args={[0.04, 10, 8]} /><meshStandardMaterial color="#fff2d0" emissive="#ffd890" emissiveIntensity={2 * L} /></mesh></group>)}
      <Cy r={0.16} r2={0.1} h={0.08} p={[0.78, 0.96, 0.15]} m={std('#e8e0d0', 0.3)} />
      {[[0, 0], [0.05, 0.04], [-0.05, 0.04]].map(([x, z], i) => <mesh key={i} position={[0.78 + x, 1.02, 0.15 + z]}><sphereGeometry args={[0.045, 12, 10]} /><meshStandardMaterial color={['#c8302a', '#e8a020', '#8ab03a'][i]} roughness={0.4} /></mesh>)}
    </group>
    {HS.stools.map(([x, z], i) => <group key={i} position={[x, 0, z]}><Cy r={0.18} h={0.05} p={[0, 0.66, 0]} m={std('#6a4428', 0.5)} seg={20} />
      {[0, 1, 2, 3].map((k) => <Cy key={k} r={0.012} h={0.66} p={[Math.cos(k * PI / 2 + 0.78) * 0.13, 0.33, Math.sin(k * PI / 2 + 0.78) * 0.13]} m={dark} seg={6} />)}
      <mesh position={[0, 0.25, 0]} rotation-x={PI / 2} material={dark}><torusGeometry args={[0.13, 0.008, 6, 20]} /></mesh></group>)}
    <pointLight position={[HS.island[0], 1.8, HS.island[2]]} intensity={4.5 * L} distance={7} decay={1.4} color="#ffdca8" />
    {/* the sun through the north window onto the counter (morning) */}
    {morning > 0 && <spotLight position={[HS.win.c - 0.6, 3.2, nz - 2.2]} target-position={[HS.win.c + 0.6, 0.9, nz + 0.8]} angle={0.5} penumbra={0.7} intensity={14 * morning} distance={9} decay={1.3} color="#ffd8a0" />}
    {night && <><pointLight position={[HS.win.c, 1.7, -d / 2 + 0.6]} intensity={1.2} distance={6} decay={1.5} color="#8aa0e8" /><pointLight position={[w / 2 - 0.6, 1.6, HS.winE.c]} intensity={1.0} distance={6} decay={1.5} color="#8aa0e8" /></>}
    {/* ---------------- LIVING ROOM */}
    <Rug p={[HS.coffee[0], 0.004, 0.9]} w={3.2} d={2.6} col="#8a5a3a" col2="#e8d8b8" />
    {/* TV on a low console (north wall) */}
    <group position={[HS.tv[0], 0, nz + 0.25]}><Bx s={[1.9, 0.5, 0.42]} p={[0, 0.25, 0]} m={std('#5a3a24', 0.55)} />
      <Bx s={[1.5, 0.86, 0.05]} p={[0, 1.15, -0.05]} m={dark} />
      <mesh position={[0, 1.15, -0.022]}><planeGeometry args={[1.44, 0.8]} /><meshStandardMaterial color="#0a0c10" emissive="#6a8ac8" emissiveIntensity={tvOn * 0.9} roughness={0.15} /></mesh>
      <Bx s={[0.3, 0.06, 0.18]} p={[0, 0.53, 0]} m={std('#2a2a2c', 0.4)} />
      {[-0.7, 0.7].map((x) => <Cy key={x} r={0.07} r2={0.09} h={0.22} p={[x, 0.61, 0]} m={std(['#3a6a5a', '#c8a040'][x > 0 ? 1 : 0], 0.4)} />)}</group>
    {tvOn > 0 && <pointLight position={[HS.tv[0], 1.2, nz + 0.8]} intensity={1.8 * tvOn} distance={5} decay={1.5} color="#8aa8e8" />}
    {/* coffee table */}
    <group position={HS.coffee}><Bx s={[1.2, 0.05, 0.6]} p={[0, 0.42, 0]} m={std('#7a5232', 0.45)} />{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <Bx key={i} s={[0.05, 0.4, 0.05]} p={[x * 0.54, 0.2, z * 0.25]} m={std('#5a3a22', 0.5)} />)}
      <Bx s={[0.26, 0.03, 0.2]} p={[-0.3, 0.46, 0.05]} m={std('#c83a2a', 0.6)} /><Cy r={0.04} h={0.1} p={[0.3, 0.495, -0.08]} m={std('#f4f0e4', 0.3)} /></group>
    <Lamp p={[w / 2 - 0.5, 0, 2.9]} on={0.8 * L} h={1.6} />
    <Shelf p={[w / 2 - 0.25, 0, 1.0]} ry={-PI / 2} w={1.2} h={1.9} books />
    {/* family photos (the dead ones too) above the console, a clock, a wreath of autumn leaves on the door */}
    {[[1.6, 1.95, 0.3, 0.38, 1], [2.1, 2.05, 0.26, 0.32, 2], [3.1, 2.0, 0.3, 0.38, 3], [3.6, 1.9, 0.24, 0.3, 4]].map(([x, y, fw, fh, s], i) => <Frame key={i} p={[x, y, nz + 0.02]} ry={0} w={fw} h={fh} seed={s} />)}
    <group position={[-0.2, 2.1, nz + 0.03]}><Cy r={0.16} h={0.03} rx={PI / 2} p={[0, 0, 0]} m={std('#f4f0e4', 0.4)} seg={28} /><Bx s={[0.012, 0.11, 0.01]} p={[0, 0.04, 0.02]} m={dark} cast={false} /><Bx s={[0.08, 0.012, 0.01]} p={[0.03, 0, 0.02]} m={dark} cast={false} /></group>
    {/* the front door (south wall) with a leaf wreath */}
    <group position={[HS.door[0], 0, d / 2 - 0.03]}><Bx s={[1.0, 2.1, 0.05]} p={[0, 1.05, 0]} m={std('#6a1e1a', 0.45)} /><Cy r={0.025} h={0.04} p={[0.38, 1.0, -0.04]} rx={PI / 2} m={std('#c8a040', 0.3, 0.9)} />
      {Array.from({length: 18}, (_, i) => { const a = i / 18 * PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.2, 1.6 + Math.sin(a) * 0.2, -0.05]}><sphereGeometry args={[0.055, 8, 6]} /><meshStandardMaterial color={['#d8641e', '#b8321e', '#e8a020'][i % 3]} roughness={0.8} /></mesh>; })}</group>
    {/* ceiling lights + a soft fill over the counter run */}
    <pointLight position={[-2.2, 2.3, -2.4]} intensity={2.6 * L} distance={5} decay={1.4} color="#ffe8cc" />
    <pointLight position={[HS.coffee[0], 2.4, 0.8]} intensity={3.5 * L} distance={8} decay={1.4} color="#ffe4c0" />
    <pointLight position={[-2.6, 2.4, 1.6]} intensity={3.2 * L} distance={7} decay={1.4} color="#ffe4c0" />
  </group>;
};
