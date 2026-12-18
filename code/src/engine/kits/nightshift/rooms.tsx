// ENGINE kit nightshift/rooms (2026-12-18, 20_nightshift): the indoor sets of NIGHT SHIFT, each standing alone far east of town (x >= 4000).
// LEO'S ROOM: bed on the west wall (head north), the north window (a casement that opens: the body leaves through it), nightstand with an alarm
//   clock + lamp + the cash the night pays, desk, bookshelf on the east wall (the hidden camcorder sits on it), a tall mirror, posters, rug.
// GRAN'S ROOM (Margaret, 92): floral paper, lace curtains, the rocking chair, a cabinet of 42 dance trophies, record player, photos, a tea table.
// THE RENTAL OFFICE (BODY RENTALS): counter with a bell + terminal, the board of who rents whom, filing cabinets, waiting chairs, exit light.
// A TOWN BEDROOM (a_bed): double bed, a man going to sleep; the window to the night street.
// Room-local metres: x across, z depth (+z = toward the usual camera), y up. Walls face in (rectangle Shell): a camera outside a wall sees in.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {Shell, Table, Chair, Lamp, Shelf, Rug, Frame, Rocker} from '../rectangle/rooms';
import {Trophy, BoardScreen, Cash, Glow} from './props';

export type V3 = [number, number, number];
const PI = Math.PI;
export const NSR = {leo: [4000, 0, 0], gran: [4040, 0, 0], office: [4080, 0, 0], town: [4120, 0, 0]} as const;
export type NRoom = keyof typeof NSR;
/** room-local -> world */
export const nAt = (r: NRoom, x: number, y: number, z: number): V3 => [NSR[r][0] + x, y, NSR[r][2] + z];

const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const TX = new Map<string, THREE.Texture>();
const ctex = (k: string, f: () => HTMLCanvasElement, rx = 1, ry = 1) => { if (!TX.has(k)) { const t = new THREE.CanvasTexture(f()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); TX.set(k, t); } return TX.get(k)!; };
const MT = new Map<string, THREE.Material>();
const mat = (k: string, f: () => THREE.Material) => { if (!MT.has(k)) MT.set(k, f()); return MT.get(k)!; };
const std = (col: string, rough = 0.7, metal = 0) => mat(`s:${col}:${rough}:${metal}`, () => new THREE.MeshStandardMaterial({color: col, roughness: rough, metalness: metal}));
const glowM = (col: string, k = 1) => mat(`g:${col}:${k}`, () => new THREE.MeshStandardMaterial({color: col, emissive: col, emissiveIntensity: k, roughness: 0.5}));
const texM = (k: string, f: () => HTMLCanvasElement, rx: number, ry: number, rough = 0.8) => mat('t:' + k + rx + ry, () => new THREE.MeshStandardMaterial({map: ctex(k + rx + ry, f, rx, ry), roughness: rough}));
const Bx: React.FC<{s: V3; p: V3; m: THREE.Material; ry?: number; rx?: number; rz?: number; cast?: boolean}> = ({s, p, m, ry = 0, rx = 0, rz = 0, cast = true}) =>
  <mesh position={p} rotation={[rx, ry, rz]} material={m} castShadow={cast} receiveShadow><boxGeometry args={s} /></mesh>;
const Cy: React.FC<{r: number; r2?: number; h: number; p: V3; m: THREE.Material; seg?: number; rz?: number; rx?: number}> = ({r, r2, h, p, m, seg = 16, rz = 0, rx = 0}) =>
  <mesh position={p} rotation={[rx, 0, rz]} material={m} castShadow><cylinderGeometry args={[r2 ?? r, r, h, seg]} /></mesh>;

/** a spot light whose target is in the scene (a bare target-position is never put in the scene: the light would aim at the world origin) */
const Spot: React.FC<{p: V3; to: V3} & Record<string, any>> = ({p, to, ...rest}) => { const tg = useMemo(() => new THREE.Object3D(), []); tg.position.set(...to);
  return <><primitive object={tg} /><spotLight position={p} target={tg} {...rest} /></>; };

// ------------------------------------------------------------------ textures
function boards(base: string, seed: number) { const S = 512, [c, g] = cv(S, S), r = R(seed); g.fillStyle = base; g.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 40) { const off = r() * S; for (let x = -S; x < S; x += 220) { const v = (r() - 0.5) * 0.18; g.fillStyle = v > 0 ? `rgba(255,236,210,${v})` : `rgba(40,20,8,${-v})`; g.fillRect(x + off, y, 220, 40); g.fillStyle = 'rgba(40,20,8,0.45)'; g.fillRect(x + off, y, 2, 40); }
    g.fillStyle = 'rgba(40,20,8,0.5)'; g.fillRect(0, y, S, 2); for (let k = 0; k < 26; k++) { g.fillStyle = 'rgba(60,30,10,0.07)'; g.fillRect(r() * S, y + 4 + r() * 32, 30 + r() * 90, 1); } }
  return c; }
function stripes(a: string, b: string) { const S = 256, [c, g] = cv(S, S), r = R(3); g.fillStyle = a; g.fillRect(0, 0, S, S); g.fillStyle = b; for (let x = 0; x < S; x += 64) g.fillRect(x, 0, 22, S);
  for (let k = 0; k < 2000; k++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.035)'; g.fillRect(r() * S, r() * S, 2, 2); } return c; }
function floral() { const S = 256, [c, g] = cv(S, S), r = R(11); g.fillStyle = '#f2e2d2'; g.fillRect(0, 0, S, S);
  for (let y = 24; y < S; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < S + 32; x += 64) { g.strokeStyle = '#8aa07a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 10); g.quadraticCurveTo(x + 10, y + 26, x + 2, y + 34); g.stroke();
    for (let k = 0; k < 5; k++) { const a = k * 1.2566; g.fillStyle = k % 2 ? '#e08aa0' : '#d8748e'; g.beginPath(); g.ellipse(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 6, 4, a, 0, 7); g.fill(); }
    g.fillStyle = '#f2c860'; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); }
  for (let k = 0; k < 1800; k++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(90,50,30,0.04)'; g.fillRect(r() * S, r() * S, 2, 2); } return c; }
function carpet(a: string, b: string) { const S = 256, [c, g] = cv(S, S), r = R(7); g.fillStyle = a; g.fillRect(0, 0, S, S); for (let k = 0; k < 5000; k++) { g.fillStyle = r() < 0.5 ? b : 'rgba(255,255,255,0.05)'; g.globalAlpha = 0.18; g.fillRect(r() * S, r() * S, 2, 2); } g.globalAlpha = 1; return c; }
function tiles(a: string, b: string) { const S = 256, [c, g] = cv(S, S); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * 64, y * 64, 64, 64); }
  g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, S); g.stroke(); g.beginPath(); g.moveTo(0, k * 64); g.lineTo(S, k * 64); g.stroke(); } return c; }
function quilt(a: string, b: string) { const S = 256, [c, g] = cv(S, S); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * 64, y * 64, 64, 64); }
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.setLineDash([6, 6]); g.lineWidth = 2; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, S); g.stroke(); g.beginPath(); g.moveTo(0, k * 64); g.lineTo(S, k * 64); g.stroke(); } return c; }
function posterTex(kind: number) { const W = 384, H = 512, [c, g] = cv(W, H);
  if (kind === 0) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1a1a4a'); gr.addColorStop(1, '#6a2a8a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);   // a rocket
    g.fillStyle = '#f2f2f2'; g.beginPath(); g.moveTo(192, 80); g.quadraticCurveTo(250, 200, 230, 360); g.lineTo(154, 360); g.quadraticCurveTo(134, 200, 192, 80); g.fill(); g.fillStyle = '#e84a4a'; g.beginPath(); g.arc(192, 220, 26, 0, 7); g.fill();
    g.fillStyle = '#f2a030'; g.beginPath(); g.moveTo(160, 360); g.lineTo(192, 470); g.lineTo(224, 360); g.fill(); for (let k = 0; k < 40; k++) { g.fillStyle = '#fff'; g.fillRect((k * 97) % W, (k * 61) % H, 2, 2); } }
  else { g.fillStyle = '#2a8a5a'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f2ec'; g.lineWidth = 8; g.strokeStyle = '#f4f2ec'; g.strokeRect(30, 30, W - 60, H - 60);   // a football pitch
    g.beginPath(); g.moveTo(30, H / 2); g.lineTo(W - 30, H / 2); g.stroke(); g.beginPath(); g.arc(W / 2, H / 2, 60, 0, 7); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(W / 2 + 20, H / 2 - 40, 22, 0, 7); g.fill(); }
  return c; }
function nightView() { const W = 512, H = 512, [c, g] = cv(W, H), r = R(5); const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#081028'); sky.addColorStop(1, '#2a3a6a'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.5})`; g.fillRect(r() * W, r() * 260, 1.6, 1.6); }
  const mg = g.createRadialGradient(380, 110, 4, 380, 110, 90); mg.addColorStop(0, 'rgba(230,240,255,0.95)'); mg.addColorStop(0.3, 'rgba(160,190,255,0.3)'); mg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = mg; g.fillRect(260, 0, 252, 240);
  g.fillStyle = '#f4f6ff'; g.beginPath(); g.arc(380, 110, 26, 0, 7); g.fill();
  for (let x = -20; x < W; x += 120 + r() * 30) { const w = 100 + r() * 30, h = 120 + r() * 60, y = 440 - h; g.fillStyle = '#121a30'; g.fillRect(x, y, w, H);
    g.fillStyle = '#5a2a20'; g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x + w / 2, y - 36); g.lineTo(x + w + 10, y); g.fill();
    for (const wx of [x + 16, x + w - 38]) { g.fillStyle = r() < 0.6 ? '#ffc070' : '#2a3048'; g.fillRect(wx, y + 30, 22, 30); } }
  return c; }
function dayView() { const W = 512, H = 512, [c, g] = cv(W, H), r = R(9); const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#6aa8e8'); sky.addColorStop(1, '#dceaf6'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(255,255,255,0.85)'; const x = r() * W, y = 40 + r() * 140; for (let j = 0; j < 5; j++) { g.beginPath(); g.ellipse(x + j * 24, y + Math.sin(j) * 5, 30, 13, 0, 0, 7); g.fill(); } }
  for (let x = -20; x < W; x += 120 + r() * 30) { const w = 100 + r() * 30, h = 120 + r() * 60, y = 440 - h; g.fillStyle = ['#f6f0e4', '#f2dcc0', '#f4e6b8'][Math.floor(r() * 3)]; g.fillRect(x, y, w, H);
    g.fillStyle = '#c8582a'; g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x + w / 2, y - 36); g.lineTo(x + w + 10, y); g.fill(); for (const wx of [x + 16, x + w - 38]) { g.fillStyle = '#3a6a8a'; g.fillRect(wx, y + 30, 22, 30); } }
  g.fillStyle = '#4a8a3a'; g.fillRect(0, 470, W, 42); return c; }
const viewM = (kind: 'night' | 'day') => mat('nsview:' + kind, () => new THREE.MeshBasicMaterial({map: ctex('nsview' + kind, kind === 'night' ? nightView : dayView), fog: false}));

// ------------------------------------------------------------------ furniture
/** a bed: frame, mattress, quilt (folded back by `back` 0..1 = how much of the body is uncovered), pillow. Head toward -z local. */
export const Bed: React.FC<{p: V3; ry?: number; w?: number; L?: number; col?: string; q?: [string, string]; back?: number}> = ({p, ry = 0, w = 1.0, L = 2.0, col = '#6a4a30', q = ['#2a5aa8', '#3a7ad8'], back = 0}) => {
  const fm = std(col, 0.6), top = 0.55, qL = L * 0.72 * (1 - 0.55 * back);
  return <group position={p} rotation-y={ry}>
    <Bx s={[w + 0.08, 0.3, L + 0.06]} p={[0, 0.2, 0]} m={fm} /><Bx s={[w + 0.1, 0.95, 0.08]} p={[0, 0.48, -L / 2 - 0.04]} m={fm} /><Bx s={[w + 0.1, 0.55, 0.06]} p={[0, 0.3, L / 2 + 0.03]} m={fm} />
    <Bx s={[w, 0.2, L]} p={[0, top - 0.1, 0]} m={std('#f2f0ea', 0.95)} />
    <Bx s={[w + 0.04, 0.08, qL]} p={[0, top + 0.03, L / 2 - qL / 2]} m={texM('quilt' + q[0], () => quilt(q[0], q[1]), 1.5, 2.5, 0.95)} />
    {back > 0 && <Bx s={[w + 0.04, 0.12, 0.22]} p={[0, top + 0.06, L / 2 - qL - 0.06]} m={texM('quilt' + q[0], () => quilt(q[0], q[1]), 1.5, 2.5, 0.95)} />}
    {(w > 1.2 ? [-w / 4, w / 4] : [0]).map((x) => <Bx key={x} s={[w > 1.2 ? w / 2 - 0.1 : w * 0.7, 0.12, 0.36]} p={[x, top + 0.06, -L / 2 + 0.25]} m={std('#fbfaf6', 1)} />)}
  </group>; };
/** a nightstand with a lamp (on 0..1), an alarm clock and (cash) the money the night paid */
export const Nightstand: React.FC<{p: V3; ry?: number; on?: number; cash?: number}> = ({p, ry = 0, on = 1, cash = 0}) => <group position={p} rotation-y={ry}>
  <Bx s={[0.45, 0.55, 0.4]} p={[0, 0.275, 0]} m={std('#8a5a32', 0.6)} /><Bx s={[0.3, 0.02, 0.02]} p={[0, 0.38, 0.205]} m={std('#c8a050', 0.3, 0.7)} cast={false} />
  <Lamp p={[-0.1, 0.55, -0.05]} on={on} h={0.32} col="#f6dca8" />
  <group position={[0.12, 0.55, 0.05]}><Bx s={[0.12, 0.08, 0.06]} p={[0, 0.04, 0]} m={std('#d83a2a', 0.5)} /><mesh position={[0, 0.045, 0.031]} material={glowM('#7aff9a', 1.6)}><planeGeometry args={[0.08, 0.035]} /></mesh></group>
  {cash > 0 && <Cash p={[0.05, 0.55, 0.08]} n={Math.round(1 + cash * 4)} ry={0.4} s={0.8} />}
</group>;
/** a casement window pair in a wall hole (north wall of a room at z0): panes swing in by `open` 0..1 */
const Casement: React.FC<{c: number; y0: number; y1: number; w: number; z0: number; open: number; col?: string}> = ({c, y0, y1, w, z0, open, col = '#f4f2ec'}) => {
  const fr = std(col, 0.5), gl = mat('glass', () => new THREE.MeshStandardMaterial({color: '#cfe4ff', transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.3, depthWrite: false})), hh = y1 - y0, pw = w / 2;
  return <>{[-1, 1].map((s) => <group key={s} position={[c + s * w / 2, (y0 + y1) / 2, z0 + 0.06]} rotation-y={-s * open * 1.45}>
    <group position={[-s * pw / 2, 0, 0]}><Bx s={[pw, 0.05, 0.05]} p={[0, hh / 2 - 0.025, 0]} m={fr} cast={false} /><Bx s={[pw, 0.05, 0.05]} p={[0, -hh / 2 + 0.025, 0]} m={fr} cast={false} />
      <Bx s={[0.05, hh, 0.05]} p={[pw / 2 - 0.025, 0, 0]} m={fr} cast={false} /><Bx s={[0.05, hh, 0.05]} p={[-pw / 2 + 0.025, 0, 0]} m={fr} cast={false} />
      <Bx s={[pw - 0.08, 0.03, 0.03]} p={[0, 0, 0]} m={fr} cast={false} />
      <mesh material={gl}><planeGeometry args={[pw - 0.06, hh - 0.06]} /></mesh></group></group>)}</>; };

// ------------------------------------------------------------------ rooms
export const LEO_R = {w: 5, d: 4.5, h: 2.7, bed: [-1.75, 0, -0.95] as V3, stand: [-0.95, 0, -1.95] as V3, win: {c: 0.55, y0: 0.9, y1: 2.2, w: 1.5}, shelf: [2.3, 0, 0.1] as V3,
  cam: [2.2, 1.32, -0.05] as V3, mirror: [2.47, 1.25, 1.45] as V3, desk: [1.6, 0, -1.85] as V3, door: [0.9, 0, 2.25] as V3};
/** Leo's room. open = window 0..1; lamp = nightstand lamp; day = daylight view + sun shaft; cash = money on the nightstand */
export const LeoRoom: React.FC<{open?: number; lamp?: number; day?: number; cash?: number; back?: number; moon?: number}> = ({open = 0, lamp = 0, day = 0, cash = 0, back = 0, moon = 1}) => {
  const {w, d, h, win} = LEO_R;
  return <group position={NSR.leo as unknown as V3}>
    <Shell w={w} d={d} h={h} wall={texM('lw', () => stripes('#5a7aa8', '#6688b4'), 3, 1.4, 0.95)} floor={texM('lf', () => boards('#a87448', 4), 1.6, 1.4, 0.6)}
      wins={[{wall: 'n', c: win.c, y0: win.y0, y1: win.y1, w: win.w, view: day ? 'day' : 'night', bars: false, frame: '#f4f2ec', curtain: '#2a3a6a', shut: 0}]} base="#f4f2ec" trim="#f4f2ec" />
    <mesh position={[win.c, (win.y0 + win.y1) / 2, -d / 2 - 1.2]} material={viewM(day ? 'day' : 'night')}><planeGeometry args={[4.2, 3.2]} /></mesh>
    <Casement c={win.c} y0={win.y0} y1={win.y1} w={win.w} z0={-d / 2} open={open} />
    <Bed p={LEO_R.bed} back={back} />
    <Nightstand p={LEO_R.stand} on={lamp} cash={cash} />
    <Table p={LEO_R.desk} w={1.2} d={0.6} h={0.74} top="#e8e2d4" /><Chair p={[LEO_R.desk[0], 0, LEO_R.desk[2] + 0.6]} ry={PI} col="#d84a3a" />
    <Bx s={[0.42, 0.28, 0.03]} p={[LEO_R.desk[0] + 0.1, 0.92, LEO_R.desk[2] - 0.2]} m={std('#1a1a1e', 0.3, 0.2)} rx={-0.1} />
    <Shelf p={LEO_R.shelf} ry={-PI / 2} w={1.3} h={1.9} />
    {/* the tall mirror on the east wall */}
    <group position={LEO_R.mirror} rotation-y={-PI / 2}><Bx s={[0.62, 1.5, 0.04]} p={[0, 0, -0.01]} m={std('#c8a050', 0.4, 0.6)} cast={false} />
      <mesh position={[0, 0, 0.012]} material={std('#dfe8f0', 0.04, 1)}><planeGeometry args={[0.54, 1.42]} /></mesh></group>
    <group position={[-1.2, 1.6, d / 2 - 0.02]} rotation-y={PI}><mesh material={mat('ps0', () => new THREE.MeshStandardMaterial({map: ctex('ps0', () => posterTex(0)), roughness: 0.6}))}><planeGeometry args={[0.55, 0.73]} /></mesh></group>
    <group position={[-w / 2 + 0.02, 1.7, 0.9]} rotation-y={PI / 2}><mesh material={mat('ps1', () => new THREE.MeshStandardMaterial({map: ctex('ps1', () => posterTex(1)), roughness: 0.6}))}><planeGeometry args={[0.55, 0.73]} /></mesh></group>
    <Rug p={[0.3, 0, 0.4]} w={2.0} d={1.4} col="#d8a040" col2="#f4e8c0" />
    <Bx s={[0.9, 2.1, 0.03]} p={[LEO_R.door[0], 1.05, d / 2 - 0.02]} m={std('#f4f2ec', 0.6)} cast={false} />
    <Cy r={0.03} h={0.08} p={[LEO_R.door[0] - 0.34, 1.0, d / 2 - 0.06]} m={std('#c8a050', 0.3, 0.7)} rx={PI / 2} />
    {/* moonlight through the window (night) or a sun shaft (day) */}
    {!day && moon > 0 && <><pointLight position={[win.c, 1.9, -d / 2 + 0.6]} intensity={5 * moon} distance={6} decay={1.3} color="#7a9aff" />
      <Spot p={[win.c, 2.4, -d / 2 - 1.5]} to={[win.c - 0.4, 0, 0.4]} angle={0.45} penumbra={0.7} intensity={30 * moon} distance={10} decay={1.2} color="#8aa8ff" /></>}
    {day > 0 && <><Spot p={[win.c, 3.2, -d / 2 - 2.5]} to={[win.c - 0.6, 0, 0.6]} angle={0.5} penumbra={0.6} intensity={70 * day} distance={12} decay={1.1} color="#fff0d0" />
      <pointLight position={[0, 2.3, 0.5]} intensity={6 * day} distance={8} decay={1.2} color="#fff4e4" /></>}
    <pointLight position={[0, 2.4, 1.2]} intensity={1.6} distance={7} decay={1.3} color={day ? '#fff4e4' : '#6a7ac8'} />
  </group>; };

export const GRAN_R = {w: 5.5, d: 4.5, h: 2.7, rocker: [-0.5, 0, -0.2] as V3, case: [2.5, 0, -0.2] as V3, table: [0.35, 0, -0.55] as V3, win: {c: -0.9, y0: 0.9, y1: 2.1, w: 1.6}};
/** Gran's room: the rocking chair (rock = angle), 42 trophies in a glass cabinet (shine 0..1), record player, photos, lace curtains */
export const GranRoom: React.FC<{rock?: number; shine?: number; day?: number}> = ({rock = 0, shine = 1, day = 1}) => {
  const {w, d, h, win} = GRAN_R, cs = GRAN_R.case;
  const cups = useMemo(() => { const o: {p: V3; s: number; col: string}[] = []; for (let r = 0; r < 6; r++) for (let k = 0; k < 7; k++) o.push({p: [0, 0.32 + r * 0.32, -1.05 + k * 0.35 + (r % 2) * 0.06], s: 0.62 + ((r * 7 + k) % 3) * 0.12, col: (r * 7 + k) % 5 === 0 ? '#c8ccd2' : (r * 7 + k) % 7 === 3 ? '#c8804a' : '#e8b830'}); return o; }, []);
  return <group position={NSR.gran as unknown as V3}>
    <Shell w={w} d={d} h={h} wall={texM('gw', floral, 3, 1.4, 0.95)} floor={texM('gf', () => carpet('#8a4a5a', '#5a2a3a'), 4, 3.5, 1)}
      wins={[{wall: 'n', c: win.c, y0: win.y0, y1: win.y1, w: win.w, view: day ? 'day' : 'night', curtain: '#f6f0e4', shut: 0.15, frame: '#f4f2ec'}]} base="#f4ece0" trim="#f4ece0" />
    <mesh position={[win.c, (win.y0 + win.y1) / 2, -d / 2 - 1.2]} material={viewM(day ? 'day' : 'night')}><planeGeometry args={[4.2, 3.2]} /></mesh>
    <Rocker p={GRAN_R.rocker} ry={0.35} rock={rock} col="#7a4a2a" />
    <Bx s={[0.46, 0.1, 0.44]} p={[GRAN_R.rocker[0], 0.53, GRAN_R.rocker[2]]} m={std('#c84a6a', 0.95)} ry={0.35} />
    <Rug p={[-0.3, 0, 0.2]} w={2.4} d={1.8} col="#e8d8b0" col2="#c8a070" />
    {/* the trophy cabinet against the east wall: 42 cups behind glass */}
    <group position={cs} rotation-y={-PI / 2}>
      {/* open-fronted: back panel, two sides, top and plinth (a solid box hid the cups) */}
      <Bx s={[2.6, 2.2, 0.04]} p={[0, 1.1, -0.19]} m={std('#5a3a22', 0.5)} /><Bx s={[2.66, 0.08, 0.66]} p={[0, 2.2, 0.12]} m={std('#5a3a22', 0.5)} /><Bx s={[2.66, 0.14, 0.66]} p={[0, 0.07, 0.12]} m={std('#5a3a22', 0.5)} />
      {[-1, 1].map((k) => <Bx key={k} s={[0.06, 2.2, 0.66]} p={[k * 1.3, 1.1, 0.12]} m={std('#5a3a22', 0.5)} />)}
      {Array.from({length: 6}, (_, r) => <Bx key={r} s={[2.5, 0.025, 0.36]} p={[0, 0.3 + r * 0.32, 0.03]} m={std('#6a4a2a', 0.5)} cast={false} />)}
    </group>
    {cups.map((c, i) => <Trophy key={i} p={[cs[0] - 0.12, c.p[1], cs[2] + c.p[2]]} s={c.s} col={c.col} ry={-PI / 2} />)}
    <mesh position={[cs[0] - 0.43, 1.1, cs[2]]} rotation-y={-PI / 2} material={mat('cglass', () => new THREE.MeshStandardMaterial({color: '#dfeeff', transparent: true, opacity: 0.1, roughness: 0.02, metalness: 0.4, depthWrite: false}))}><planeGeometry args={[2.5, 2.1]} /></mesh>
    {shine > 0 && <><pointLight position={[cs[0] - 0.9, 1.5, cs[2]]} intensity={5 * shine} distance={3.5} decay={1.4} color="#ffe0a0" /><Glow p={[cs[0] - 0.3, 1.3, cs[2]]} s={2.8} col="#ffd888" op={0.18 * shine} /></>}
    {/* tea table, record player cabinet, photos, a lamp, a plant */}
    <Table p={GRAN_R.table} w={0.6} d={0.6} h={0.55} top="#7a4a2a" />
    <Cy r={0.045} r2={0.04} h={0.07} p={[GRAN_R.table[0] + 0.1, 0.62, GRAN_R.table[2]]} m={std('#f4f0e8', 0.3)} />
    <Bx s={[0.9, 0.7, 0.45]} p={[-w / 2 + 0.3, 0.35, 0.9]} m={std('#6a4022', 0.5)} ry={PI / 2} />
    <Cy r={0.17} h={0.015} p={[-w / 2 + 0.3, 0.72, 0.9]} m={std('#141414', 0.3)} seg={28} /><Bx s={[0.4, 0.06, 0.4]} p={[-w / 2 + 0.3, 0.71, 0.9]} m={std('#c8a050', 0.4, 0.4)} cast={false} />
    <Frame p={[-w / 2 + 0.02, 1.6, 0.6]} ry={PI / 2} w={0.32} h={0.4} seed={2} /><Frame p={[-w / 2 + 0.02, 1.7, 1.15]} ry={PI / 2} w={0.28} h={0.34} seed={3} />
    <Frame p={[1.2, 1.65, -d / 2 + 0.02]} ry={0} w={0.4} h={0.32} seed={4} /><Frame p={[1.8, 1.5, -d / 2 + 0.02]} ry={0} w={0.26} h={0.32} seed={5} />
    <Lamp p={[-1.6, 0, -1.6]} on={0.8} h={1.4} col="#f6d8a8" />
    <group position={[1.6, 0, 1.7]}><Cy r={0.2} r2={0.16} h={0.35} p={[0, 0.175, 0]} m={std('#c8582a', 0.7)} />{[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[Math.cos(k * 1.3) * 0.12, 0.6, Math.sin(k * 1.3) * 0.12]} rotation={[Math.sin(k) * 0.5, k, Math.cos(k) * 0.5]} material={std('#3a7a3a', 0.7)} castShadow><sphereGeometry args={[0.2, 10, 8]} /></mesh>)}</group>
    {day > 0 && <Spot p={[win.c, 3.0, -d / 2 - 2.5]} to={[win.c + 0.4, 0, 0.5]} angle={0.5} penumbra={0.6} intensity={60 * day} distance={12} decay={1.1} color="#fff0d0" />}
    <pointLight position={[0, 2.35, 0.6]} intensity={4} distance={8} decay={1.3} color="#ffe8cc" />
  </group>; };

export const OFFICE_R = {w: 8, d: 6, h: 3, counter: [0, 0, -0.6] as V3, board: [0, 1.85, -2.97] as V3, cabinets: [3.6, 0, 0.5] as V3, door: [-2.6, 0, 3]};
/** the rental office at night: dark, the board glowing on the north wall, the green exit light. hi = highlighted board row */
export const Office: React.FC<{hi?: number; glow?: number}> = ({hi = 4, glow = 1}) => {
  const {w, d, h} = OFFICE_R, c = OFFICE_R.counter;
  return <group position={NSR.office as unknown as V3}>
    <Shell w={w} d={d} h={h} wall={texM('ow', () => stripes('#b8c4c8', '#aebabe'), 4, 1.5, 0.9)} floor={texM('of', () => tiles('#c8ccc8', '#a8aca8'), 6, 4.5, 0.4)} base="#4a5a60" trim="#e8ece8" />
    <BoardScreen p={OFFICE_R.board} w={3.2} hi={hi} glow={glow} />
    {/* the counter: front panel, top, a bell, a terminal, a stack of forms */}
    <Bx s={[4.2, 1.05, 0.6]} p={[c[0], 0.525, c[2]]} m={std('#3a5a7a', 0.5)} /><Bx s={[4.3, 0.06, 0.72]} p={[c[0], 1.08, c[2]]} m={std('#e8e4dc', 0.3)} />
    <Bx s={[4.2, 0.08, 0.02]} p={[c[0], 0.85, c[2] + 0.31]} m={glowM('#7fd0ff', 1.2)} cast={false} />
    <group position={[c[0] + 1.2, 1.11, c[2] + 0.05]}><Cy r={0.06} r2={0.012} h={0.05} p={[0, 0.03, 0]} m={std('#c8ccd0', 0.2, 0.9)} /><Cy r={0.08} h={0.01} p={[0, 0.005, 0]} m={std('#1a1a1a', 0.4)} /></group>
    <group position={[c[0] - 0.9, 1.11, c[2] - 0.1]}><Bx s={[0.55, 0.36, 0.05]} p={[0, 0.3, 0]} m={std('#1a1a1e', 0.3)} rx={-0.08} /><mesh position={[0, 0.3, 0.03]} rotation-x={-0.08} material={glowM('#3a7ac8', 0.8)}><planeGeometry args={[0.5, 0.3]} /></mesh>
      <Bx s={[0.08, 0.12, 0.08]} p={[0, 0.06, -0.02]} m={std('#2a2a2e', 0.4)} /></group>
    <Bx s={[0.3, 0.06, 0.22]} p={[c[0] + 0.3, 1.14, c[2]]} m={std('#f6f4ee', 0.9)} ry={0.2} />
    {/* filing cabinets on the east wall */}
    {[0, 1, 2].map((k) => <group key={k} position={[OFFICE_R.cabinets[0], 0, OFFICE_R.cabinets[2] - 0.8 + k * 0.62]}><Bx s={[0.6, 1.35, 0.58]} p={[0, 0.675, 0]} m={std('#8a949a', 0.4, 0.5)} />
      {[0, 1, 2].map((j) => <group key={j}><Bx s={[0.02, 0.36, 0.5]} p={[-0.31, 0.25 + j * 0.42, 0]} m={std('#9aa4aa', 0.35, 0.5)} cast={false} /><Bx s={[0.03, 0.03, 0.16]} p={[-0.33, 0.36 + j * 0.42, 0]} m={std('#d0d4d8', 0.2, 0.9)} cast={false} /></group>)}</group>)}
    {/* waiting chairs on the west */}
    {[0, 1, 2].map((k) => <Chair key={k} p={[-3.4, 0, 0.2 + k * 0.6]} ry={PI / 2} col="#3a7a8a" />)}
    <group position={[-3.5, 0, -2.4]}><Cy r={0.22} r2={0.17} h={0.4} p={[0, 0.2, 0]} m={std('#f4f2ec', 0.6)} />{[0, 1, 2, 3, 4, 5].map((k) => <mesh key={k} position={[Math.cos(k) * 0.12, 0.75, Math.sin(k) * 0.12]} rotation={[Math.sin(k), k, Math.cos(k)]} material={std('#2a6a3a', 0.7)} castShadow><boxGeometry args={[0.06, 0.7, 0.02]} /></mesh>)}</group>
    {/* exit sign over the door + a wall clock */}
    <group position={[OFFICE_R.door[0], 2.55, d / 2 - 0.03]} rotation-y={PI}><Bx s={[0.5, 0.2, 0.04]} p={[0, 0, 0]} m={glowM('#3af07a', 2.2)} cast={false} /></group>
    <pointLight position={[OFFICE_R.door[0], 2.3, d / 2 - 0.4]} intensity={1.6} distance={4} decay={1.5} color="#3af07a" />
    <Bx s={[0.9, 2.2, 0.04]} p={[OFFICE_R.door[0], 1.1, d / 2 - 0.02]} m={std('#5a6a70', 0.5)} cast={false} />
    <pointLight position={[0, 2.6, 1.5]} intensity={1.2} distance={9} decay={1.3} color="#5a7ab8" />
  </group>; };

export const TOWN_R = {w: 5, d: 4.5, h: 2.7, bed: [-0.3, 0, -1.0] as V3};
/** a townsperson's bedroom (a_bed / a_out / a_back): double bed, nightstands, the window to the street */
export const TownRoom: React.FC<{lamp?: number; day?: number; back?: number; cash?: number}> = ({lamp = 0, day = 0, back = 0, cash = 0}) => {
  const {w, d, h} = TOWN_R;
  return <group position={NSR.town as unknown as V3}>
    <Shell w={w} d={d} h={h} wall={texM('tw', () => stripes('#c8b49a', '#d2bea4'), 3, 1.4, 0.95)} floor={texM('tf', () => boards('#8a5a38', 9), 1.6, 1.4, 0.6)}
      wins={[{wall: 'w', c: -0.6, y0: 0.9, y1: 2.15, w: 1.3, view: day ? 'day' : 'night', curtain: '#8a3a3a', shut: 0.2, frame: '#f4f2ec'}]} base="#f4f2ec" trim="#f4f2ec" />
    <mesh position={[-w / 2 - 1.2, 1.5, -0.6]} rotation-y={PI / 2} material={viewM(day ? 'day' : 'night')}><planeGeometry args={[4.2, 3.2]} /></mesh>
    <Bed p={TOWN_R.bed} w={1.6} L={2.1} col="#5a3a22" q={['#8a3a5a', '#a84a6a']} back={back} />
    <Nightstand p={[TOWN_R.bed[0] - 1.15, 0, -1.85]} on={lamp} cash={cash} /><Nightstand p={[TOWN_R.bed[0] + 1.15, 0, -1.85]} on={lamp * 0.6} />
    <Frame p={[TOWN_R.bed[0], 1.65, -d / 2 + 0.02]} ry={0} w={0.8} h={0.55} seed={7} />
    <Rug p={[0, 0, 0.9]} w={2.2} d={1.2} col="#3a5a7a" col2="#c8b070" />
    <Bx s={[1.1, 1.9, 0.55]} p={[w / 2 - 0.35, 0.95, 0.9]} m={std('#7a5232', 0.6)} ry={PI / 2} />
    {!day && <pointLight position={[-w / 2 + 0.6, 1.8, -0.6]} intensity={4} distance={6} decay={1.3} color="#7a9aff" />}
    {day > 0 && <><Spot p={[-w / 2 - 2.5, 3.0, -0.6]} to={[0.4, 0, -0.8]} angle={0.85} penumbra={1} intensity={45 * day} distance={12} decay={1.1} color="#fff0d0" />
      <pointLight position={[0.6, 2.3, 0.2]} intensity={5 * day} distance={8} decay={1.2} color="#fff4e4" /></>}
    <pointLight position={[0, 2.4, 1.0]} intensity={1.6} distance={7} decay={1.3} color={day ? '#fff4e4' : '#6a7ac8'} />
  </group>; };
