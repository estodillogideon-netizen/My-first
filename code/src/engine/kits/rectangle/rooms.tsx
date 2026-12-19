// ENGINE kit rectangle/rooms (2026-12-15, 18_rectangle): the indoor sets of Maple Falls, each standing on its own far east of town
// (x >= 3000, nothing else is drawn in those shots), plus small story props.
// Rooms: STUDIO (channel 7 weather), CLASS (rectangle drill), DINER (umbrellas indoors), HALLROOM (Mrs. Hall, curtains shut 4 years),
// HOME (Leo's family: dining table + living corner + window to the south sky), RETRO (grandpa's 1960s living room, the TV),
// BEDROOM (Leo's tally wall), BASEMENT (Mia; the rectangle comes through the ceiling).
// Walls are planes facing INTO the room (a camera outside a wall sees straight through it, like a sitcom set). Windows are real holes with
// a painted view behind them. Everything is in room-local metres: x across, z depth (+z = toward the usual camera), y up.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {GLOW} from '../hollow/town';

export type V3 = [number, number, number];
const PI = Math.PI;
const ctex = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const TX = new Map<string, THREE.Texture>();
const cached = (k: string, f: () => THREE.Texture) => { if (!TX.has(k)) TX.set(k, f()); return TX.get(k)!; };
const MT = new Map<string, THREE.Material>();
/** cached standard material: colour or texture key */
const mat = (k: string, f: () => THREE.Material) => { if (!MT.has(k)) MT.set(k, f()); return MT.get(k)!; };
const std = (col: string, rough = 0.8, metal = 0) => mat(`s:${col}:${rough}:${metal}`, () => new THREE.MeshStandardMaterial({color: col, roughness: rough, metalness: metal}));
const glowM = (col: string, k = 1) => mat(`g:${col}:${k}`, () => new THREE.MeshStandardMaterial({color: col, emissive: col, emissiveIntensity: k, roughness: 0.5}));

export const ROOMS = {studio: [3000, 0, 0], cls: [3040, 0, 0], diner: [3080, 0, 0], hallroom: [3120, 0, 0], home: [3160, 0, 0], retro: [3200, 0, 0], bedroom: [3240, 0, 0], basement: [3280, 0, 0]} as const;
export type RoomId = keyof typeof ROOMS;
/** room-local -> world */
export const rAt = (r: RoomId, x: number, y: number, z: number): V3 => [ROOMS[r][0] + x, y, ROOMS[r][2] + z];

// ------------------------------------------------------------------ textures
function planks(base: string, line: string, seed = 3) { const [c, g] = cv(512, 512), r = R(seed); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) { const off = r() * 512; for (let x = -512; x < 512; x += 256) { const v = (r() - 0.5) * 0.16; g.fillStyle = v > 0 ? `rgba(255,240,220,${v})` : `rgba(40,20,10,${-v})`; g.fillRect(x + off, y, 256, 32);
      g.fillStyle = line; g.fillRect(x + off, y, 2, 32); }
    g.fillStyle = line; g.fillRect(0, y, 512, 2); for (let k = 0; k < 30; k++) { g.fillStyle = 'rgba(60,30,10,0.08)'; g.fillRect(r() * 512, y + 4 + r() * 24, 30 + r() * 80, 1); } }
  return ctex(c); }
function paper(a: string, b: string, kind: 'stripe' | 'dots' | 'flower' | 'plain') { const [c, g] = cv(256, 256), r = R(5); g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b;
  if (kind === 'stripe') for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 12, 256);
  if (kind === 'dots') for (let y = 16; y < 256; y += 32) for (let x = (y / 32) % 2 ? 16 : 0; x < 256; x += 32) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  if (kind === 'flower') for (let y = 20; y < 256; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < 256; x += 64) for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + Math.cos(k * 1.26) * 7, y + Math.sin(k * 1.26) * 7, 5, 3, k * 1.26, 0, 7); g.fill(); }
  for (let k = 0; k < 2500; k++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'; g.fillRect(r() * 256, r() * 256, 2, 2); }
  return ctex(c); }
function checks(a: string, b: string, n = 8) { const [c, g] = cv(256, 256), s = 256 / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * s, y * s, s, s); } return ctex(c); }
function carpetTex(a: string, b: string) { const [c, g] = cv(256, 256), r = R(9); g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.strokeStyle = b; g.lineWidth = 6;
  for (let k = 0; k < 256; k += 32) { g.strokeRect(k % 64 ? 4 : 12, k + 4, 232, 24); } for (let k = 0; k < 9000; k++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)'; g.fillRect(r() * 256, r() * 256, 1, 2); } return ctex(c); }
function concrete(base: string, seed = 11) { const [c, g] = cv(512, 512), r = R(seed); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 160; k++) { const x = r() * 512, y = r() * 512, rr = 20 + r() * 70, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, r() < 0.5 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.05)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); }
  for (let k = 0; k < 20000; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},0.06)`; g.fillRect(r() * 512, r() * 512, 1, 1); }
  g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2; for (let y = 0; y < 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); } return ctex(c); }
/** text panel: lines drawn in a font on a coloured board */
function board(lines: string[], bg: string, fg: string, w = 1024, h = 512, font = 'bold 64px Arial', chalk = false) { const [c, g] = cv(w, h), r = R(3); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (chalk) for (let k = 0; k < 60; k++) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.beginPath(); g.ellipse(r() * w, r() * h, 60 + r() * 120, 20 + r() * 40, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = fg; g.font = font; g.textBaseline = 'middle'; const lh = h / (lines.length + 1); lines.forEach((s, i) => g.fillText(s, w * 0.06, lh * (i + 1))); return ctex(c); }
/** the painted view out of a window: night street with lit windows (+ the rectangle's blue glow on the sky when glow) */
function viewTex(kind: 'night' | 'day' | 'nightRect') { const [c, g] = cv(512, 512), r = R(kind.length * 7);
  const sky = g.createLinearGradient(0, 0, 0, 512); if (kind === 'day') { sky.addColorStop(0, '#8ab4e8'); sky.addColorStop(1, '#dce8f4'); } else { sky.addColorStop(0, '#0a1430'); sky.addColorStop(1, '#2a3a68'); }
  g.fillStyle = sky; g.fillRect(0, 0, 512, 512);
  if (kind === 'nightRect') { const gr = g.createRadialGradient(300, 110, 10, 300, 110, 220); gr.addColorStop(0, 'rgba(200,225,255,0.9)'); gr.addColorStop(0.3, 'rgba(120,160,240,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    g.fillStyle = '#f2f6ff'; g.fillRect(262, 40, 76, 135); }
  if (kind !== 'day') for (let k = 0; k < 60; k++) { g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(r() * 512, r() * 220, 1.5, 1.5); }
  // houses across the street
  for (let x = -20; x < 512; x += 110 + r() * 40) { const w = 80 + r() * 40, h = 90 + r() * 50, y = 380 - h; g.fillStyle = kind === 'day' ? '#8a7a6a' : '#141a2a'; g.fillRect(x, y, w, h + 140);
    g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x + w / 2, y - 50); g.lineTo(x + w + 8, y); g.fill();
    for (const wx of [x + 14, x + w - 34]) { g.fillStyle = kind === 'day' ? '#4a5a6a' : r() < 0.7 ? '#ffb85a' : '#2a3044'; g.fillRect(wx, y + 26, 20, 26); } }
  g.fillStyle = kind === 'day' ? '#5a7a3a' : '#0c1018'; g.fillRect(0, 430, 512, 82); return ctex(c); }
/** tally marks: n groups of five, written in marker, filling the wall */
function tallyTex() { const [c, g] = cv(1024, 512), r = R(21); g.clearRect(0, 0, 1024, 512); g.strokeStyle = 'rgba(30,30,40,0.92)'; g.lineCap = 'round';
  let i = 0; for (let y = 30; y < 500; y += 52) for (let x = 20; x < 1000; x += 62, i++) { g.lineWidth = 4 + r() * 1.5; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x + k * 10 + r() * 2, y + r() * 3); g.lineTo(x + k * 10 + r() * 3, y + 38 + r() * 3); g.stroke(); }
    g.beginPath(); g.moveTo(x - 4, y + 30); g.lineTo(x + 40, y + 6); g.stroke(); }
  return ctex(c); }
/** the weather map: Maple Falls tonight - 0% RAIN, 40% RECTANGLE */
function wxTex() { const W = 1024, H = 576, [c, g] = cv(W, H); const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1a4a8a'); bg.addColorStop(1, '#0a2a5a'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = '#4a8a4a'; g.beginPath(); g.moveTo(80, 150); g.bezierCurveTo(250, 90, 420, 170, 560, 120); g.lineTo(600, 470); g.bezierCurveTo(420, 500, 200, 450, 60, 480); g.closePath(); g.fill();
  g.strokeStyle = '#2a6a3a'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#ffffff'; g.font = 'bold 30px Arial'; g.fillText('MAPLE FALLS', 230, 300); g.beginPath(); g.arc(330, 330, 9, 0, 7); g.fill();
  g.fillStyle = '#f2c230'; g.fillRect(0, 0, W, 76); g.fillStyle = '#0a2a5a'; g.font = 'bold 46px Arial'; g.fillText('TONIGHT\'S FORECAST', 30, 54); g.fillText('7', W - 70, 54);
  // rain: a cloud with a big 0%
  g.fillStyle = '#dfe6ee'; for (const [x, y, rr] of [[700, 190, 34], [740, 170, 44], [785, 192, 32]]) { g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
  g.fillStyle = '#ffffff'; g.font = 'bold 40px Arial'; g.fillText('RAIN', 840, 170); g.font = 'bold 64px Arial'; g.fillText('0%', 840, 230);
  // rectangle: a little glowing white rectangle with a big 40%
  const gr = g.createRadialGradient(742, 380, 5, 742, 380, 90); gr.addColorStop(0, 'rgba(220,235,255,0.9)'); gr.addColorStop(1, 'rgba(120,160,255,0)'); g.fillStyle = gr; g.fillRect(650, 280, 190, 200);
  g.fillStyle = '#f6f9ff'; g.fillRect(714, 330, 56, 100); g.fillStyle = '#ffffff'; g.font = 'bold 40px Arial'; g.fillText('RECTANGLE', 800, 360); g.font = 'bold 64px Arial'; g.fillStyle = '#ff5a4a'; g.fillText('40%', 840, 420);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, H - 60, W, 60); g.fillStyle = '#ffffff'; g.font = 'bold 30px Arial'; g.fillText('DON\'T LOOK UP  •  KEEP UMBRELLAS OPEN  •  STAY INSIDE', 30, H - 20);
  return ctex(c); }
function calTex() { const [c, g] = cv(256, 320); g.fillStyle = '#f4f0e4'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#b8262a'; g.fillRect(0, 0, 256, 70); g.fillStyle = '#fff'; g.font = 'bold 40px Arial'; g.fillText('OCT 2022', 26, 50);
  g.strokeStyle = '#8a8a8a'; g.lineWidth = 1; for (let y = 90; y < 320; y += 38) for (let x = 10; x < 250; x += 34) g.strokeRect(x, y, 34, 38); return ctex(c); }
function photoTex(seed: number) { const [c, g] = cv(128, 160), r = R(seed); g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, 128, 160); g.fillStyle = ['#8ab4d8', '#c8a878', '#9ab88a'][seed % 3]; g.fillRect(10, 10, 108, 140);
  for (let k = 0; k < 3; k++) { const x = 30 + k * 32 + r() * 6; g.fillStyle = '#e8b890'; g.beginPath(); g.arc(x, 70, 12, 0, 7); g.fill(); g.fillStyle = ['#b8322a', '#3a5a8a', '#f2c230'][k]; g.fillRect(x - 13, 84, 26, 46); } return ctex(c); }
function posterTex(kind: number) { const [c, g] = cv(256, 360); const cols = [['#1a2a5a', '#f2c230'], ['#2a5a3a', '#f4f0e4'], ['#5a1a2a', '#f4d0a0']][kind % 3]; g.fillStyle = cols[0]; g.fillRect(0, 0, 256, 360);
  g.fillStyle = cols[1]; g.font = 'bold 44px Arial'; g.fillText(['SPACE', 'DINOS', 'GO!'][kind % 3], 24, 70); g.beginPath(); g.arc(128, 210, 70, 0, 7); g.fill(); return ctex(c); }

// ------------------------------------------------------------------ building blocks
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
type M = THREE.Material;
/** one mesh */
const Bx: React.FC<{s: V3; p: V3; m: M; ry?: number; rx?: number; rz?: number; cast?: boolean}> = ({s, p, m, ry = 0, rx = 0, rz = 0, cast = true}) =>
  <mesh position={p} rotation={[rx, ry, rz]} material={m} castShadow={cast} receiveShadow><boxGeometry args={s} /></mesh>;
const Cy: React.FC<{r: number; r2?: number; h: number; p: V3; m: M; seg?: number; rx?: number; rz?: number}> = ({r, r2, h, p, m, seg = 16, rx = 0, rz = 0}) =>
  <mesh position={p} rotation={[rx, 0, rz]} material={m} castShadow receiveShadow><cylinderGeometry args={[r, r2 ?? r, h, seg]} /></mesh>;
/** a flat textured plane (facing +z unless rotated) */
const Pl: React.FC<{w: number; h: number; p: V3; m: M; ry?: number; rx?: number}> = ({w, h, p, m, ry = 0, rx = 0}) => <mesh position={p} rotation={[rx, ry, 0]} material={m} receiveShadow><planeGeometry args={[w, h]} /></mesh>;
const texM = (key: string, f: () => THREE.Texture, rough = 0.85, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => mat('t:' + key, () => new THREE.MeshStandardMaterial({map: cached(key, f), roughness: rough, ...extra}));
const basicM = (key: string, f: () => THREE.Texture) => mat('b:' + key, () => new THREE.MeshBasicMaterial({map: cached(key, f), fog: false, toneMapped: true}));

export type Win = {wall: 'n' | 's' | 'e' | 'w'; c: number; y0: number; y1: number; w: number; view?: 'night' | 'day' | 'nightRect'; blinds?: number; curtain?: string; shut?: number; frame?: string; bars?: boolean};   // bars false (20_nightshift): no sash cross (an opening casement is drawn by the caller)
/** the shell: floor, ceiling, four walls (planes facing in) with window holes, baseboards, window frames, the painted views */
export const Shell: React.FC<{w: number; d: number; h: number; wall: M; floor: M; ceil?: M; wins?: Win[]; base?: string; noCeil?: boolean; trim?: string}> = ({w, d, h, wall, floor, ceil, wins = [], base = '#f2eee4', noCeil = false, trim = '#f2eee4'}) => {
  const walls = useMemo(() => {
    const out: {p: V3; ry: number; w: number; h: number}[] = [];
    const sides: {id: Win['wall']; len: number; at: (u: number, y: number) => V3; ry: number}[] = [
      {id: 'n', len: w, at: (u, y) => [u, y, -d / 2], ry: 0}, {id: 's', len: w, at: (u, y) => [-u, y, d / 2], ry: PI},
      {id: 'w', len: d, at: (u, y) => [-w / 2, y, -u], ry: PI / 2}, {id: 'e', len: d, at: (u, y) => [w / 2, y, u], ry: -PI / 2}];
    for (const S of sides) { const ws = wins.filter((q) => q.wall === S.id).sort((a, b) => a.c - b.c); let u0 = -S.len / 2;
      for (const W of ws) { const a = W.c - W.w / 2, b = W.c + W.w / 2; if (a > u0) out.push({p: S.at((u0 + a) / 2, h / 2), ry: S.ry, w: a - u0, h});
        out.push({p: S.at(W.c, W.y0 / 2), ry: S.ry, w: W.w, h: W.y0}); out.push({p: S.at(W.c, (W.y1 + h) / 2), ry: S.ry, w: W.w, h: h - W.y1}); u0 = b; }
      out.push({p: S.at((u0 + S.len / 2) / 2, h / 2), ry: S.ry, w: S.len / 2 - u0, h}); }
    return out; }, [w, d, h, wins.length]);
  const bm = std(base, 0.6); wall.side = THREE.DoubleSide;
  const winAt = (W: Win): {p: (u: number, y: number, o: number) => V3; ry: number} => {
    const o = (W.wall === 'n' ? {p: (u: number, y: number, k: number) => [u, y, -d / 2 - k] as V3, ry: 0} : W.wall === 's' ? {p: (u: number, y: number, k: number) => [-u, y, d / 2 + k] as V3, ry: PI}
      : W.wall === 'w' ? {p: (u: number, y: number, k: number) => [-w / 2 - k, y, -u] as V3, ry: PI / 2} : {p: (u: number, y: number, k: number) => [w / 2 + k, y, u] as V3, ry: -PI / 2}); return o; };
  // floor / ceiling / walls are tessellated (~40 cm cells): one giant 2-triangle quad with a corner near the camera plane
  // projects wrong for a frame in the software GL (Tuesday d_party, 2026-12-16)
  return <>
    <mesh rotation-x={-PI / 2} material={floor} receiveShadow><planeGeometry args={[w, d, Math.ceil(w / 0.4), Math.ceil(d / 0.4)]} /></mesh>
    {!noCeil && <mesh rotation-x={PI / 2} position={[0, h, 0]} material={ceil ?? std('#ece8de', 0.95)}><planeGeometry args={[w, d, Math.ceil(w / 0.4), Math.ceil(d / 0.4)]} /></mesh>}
    {walls.map((q, i) => q.w > 0.001 && q.h > 0.001 && <mesh key={i} position={q.p} rotation-y={q.ry} material={wall} receiveShadow><planeGeometry args={[q.w, q.h, Math.ceil(q.w / 0.4), Math.ceil(q.h / 0.4)]} /></mesh>)}
    {/* outside skin: each wall also has a back face 8 cm out so light can't leak, invisible to a camera inside */}
    {[[0, -d / 2 - 0.08, 0, w], [0, d / 2 + 0.08, PI, w], [-w / 2 - 0.08, 0, PI / 2, d], [w / 2 + 0.08, 0, -PI / 2, d]].map(([x, z, ry, L], i) =>
      <mesh key={'o' + i} position={[x, h / 2, z]} rotation-y={ry + PI} castShadow><planeGeometry args={[L, h]} /><meshBasicMaterial colorWrite={false} depthWrite={false} side={THREE.DoubleSide} /></mesh>)}
    {/* baseboards */}
    <Bx s={[w, 0.12, 0.03]} p={[0, 0.06, -d / 2 + 0.015]} m={bm} cast={false} /><Bx s={[w, 0.12, 0.03]} p={[0, 0.06, d / 2 - 0.015]} m={bm} cast={false} />
    <Bx s={[0.03, 0.12, d]} p={[-w / 2 + 0.015, 0.06, 0]} m={bm} cast={false} /><Bx s={[0.03, 0.12, d]} p={[w / 2 - 0.015, 0.06, 0]} m={bm} cast={false} />
    {wins.map((W, i) => { const A = winAt(W), cy = (W.y0 + W.y1) / 2, hh = W.y1 - W.y0, fr = std(W.frame ?? trim, 0.6);
      return <group key={'w' + i}>
        {/* reveal (wall thickness) */}
        {[[-1, 0], [1, 0]].map(([s]) => <Bx key={'r' + s} s={[0.04, hh, 0.16]} p={A.p(W.c + s * W.w / 2, cy, 0.06)} ry={A.ry} m={fr} cast={false} />)}
        <Bx s={[W.w, 0.04, 0.16]} p={A.p(W.c, W.y1, 0.06)} ry={A.ry} m={fr} cast={false} /><Bx s={[W.w + 0.12, 0.05, 0.22]} p={A.p(W.c, W.y0, 0.02)} ry={A.ry} m={fr} cast={false} />
        {/* casing */}
        {[-1, 1].map((s) => <Bx key={'c' + s} s={[0.08, hh + 0.16, 0.03]} p={A.p(W.c + s * (W.w / 2 + 0.04), cy, -0.015)} ry={A.ry} m={fr} cast={false} />)}
        <Bx s={[W.w + 0.24, 0.08, 0.03]} p={A.p(W.c, W.y1 + 0.04, -0.015)} ry={A.ry} m={fr} cast={false} />
        {/* sash bars */}
        {W.bars !== false && <><Bx s={[W.w, 0.04, 0.04]} p={A.p(W.c, cy, 0.1)} ry={A.ry} m={fr} cast={false} /><Bx s={[0.04, hh, 0.04]} p={A.p(W.c, cy, 0.1)} ry={A.ry} m={fr} cast={false} /></>}
        {/* the view */}
        <Pl w={W.w * 2.4} h={hh * 2.0} p={A.p(W.c, cy, 1.4)} ry={A.ry} m={basicM('view:' + (W.view ?? 'night'), () => viewTex(W.view ?? 'night'))} />
        {/* blinds: slats across the top part */}
        {(W.blinds ?? 0) > 0 && Array.from({length: Math.round(hh * (W.blinds ?? 0) / 0.06)}, (_, k) => <Bx key={'b' + k} s={[W.w - 0.04, 0.045, 0.004]} rx={0.5} p={A.p(W.c, W.y1 - 0.03 - k * 0.06, 0.03)} ry={A.ry} m={std('#f0ece0', 0.6)} cast={false} />)}
        {/* curtains (shut 0 = open to the sides, 1 = closed) */}
        {W.curtain && [-1, 1].map((s) => { const cw = 0.3 + (W.w / 2 + 0.1 - 0.3) * (W.shut ?? 0); return <group key={'cu' + s}>
          {Array.from({length: 6}, (_, k) => <Cy key={k} r={cw / 10} h={hh + 0.5} p={A.p(W.c + s * (W.w / 2 + 0.25 - cw / 2 - cw / 2 + (k + 0.5) * cw / 6), cy + 0.05, -0.1 - (k % 2) * 0.03)} m={std(W.curtain!, 0.95)} seg={8} />)}
          <Bx s={[cw, hh + 0.5, 0.02]} p={A.p(W.c + s * (W.w / 2 + 0.25 - cw / 2), cy + 0.05, -0.1)} ry={A.ry} m={std(W.curtain!, 0.95)} /></group>; })}
        {W.curtain && <Cy r={0.02} h={W.w + 0.8} p={A.p(W.c, W.y1 + 0.3, -0.1)} rz={PI / 2} m={std('#8a6a3a', 0.4, 0.4)} seg={8} />}
      </group>; })}
  </>;
};

/** a spot light aimed at a point in the same (room-local) frame */
export const SpotAt: React.FC<{p: V3; at: V3; i: number; angle?: number; pen?: number; dist?: number; col?: string}> = ({p, at, i, angle = 0.7, pen = 0.8, dist = 14, col = '#fff4e8'}) => {
  const tg = useMemo(() => new THREE.Object3D(), []); return <><primitive object={tg} position={at} /><spotLight position={p} target={tg} angle={angle} penumbra={pen} intensity={i} distance={dist} decay={1.3} color={col} /></>; };
// ------------------------------------------------------------------ furniture
export const Table: React.FC<{p: V3; w: number; d: number; h?: number; top?: string; leg?: string; cloth?: string}> = ({p, w, d, h = 0.76, top = '#8a5a34', leg = '#6a4428', cloth}) => <group position={p}>
  <Bx s={[w, 0.05, d]} p={[0, h, 0]} m={cloth ? std(cloth, 0.95) : texM('plank:' + top, () => planks(top, 'rgba(40,20,10,0.35)', 7), 0.55)} />
  {cloth && <Bx s={[w + 0.06, 0.22, d + 0.06]} p={[0, h - 0.1, 0]} m={std(cloth, 0.95)} />}
  {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Bx key={i} s={[0.06, h, 0.06]} p={[a * (w / 2 - 0.08), h / 2, b * (d / 2 - 0.08)]} m={std(leg, 0.6)} />)}</group>;
export const Chair: React.FC<{p: V3; ry: number; col?: string}> = ({p, ry, col = '#6a4428'}) => <group position={p} rotation-y={ry}>
  <Bx s={[0.44, 0.05, 0.42]} p={[0, 0.46, 0]} m={std(col, 0.6)} /><Bx s={[0.44, 0.5, 0.04]} p={[0, 0.74, -0.2]} m={std(col, 0.6)} />
  {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Bx key={i} s={[0.04, 0.46, 0.04]} p={[a * 0.19, 0.23, b * 0.18]} m={std(col, 0.6)} />)}</group>;
export const Sofa: React.FC<{p: V3; ry: number; w?: number; col?: string}> = ({p, ry, w = 2.0, col = '#5a6a8a'}) => { const m = std(col, 0.95); return <group position={p} rotation-y={ry}>
  <Bx s={[w, 0.42, 0.9]} p={[0, 0.21, 0]} m={m} /><Bx s={[w, 0.55, 0.22]} p={[0, 0.62, -0.34]} m={m} />
  {[-1, 1].map((s) => <Bx key={s} s={[0.22, 0.62, 0.9]} p={[s * (w / 2 - 0.11), 0.31, 0]} m={m} />)}
  {[-1, 1].map((s) => <Bx key={'c' + s} s={[w / 2 - 0.24, 0.14, 0.66]} p={[s * (w / 4 - 0.06), 0.48, 0.06]} m={std(col, 0.9)} />)}</group>; };
export const Armchair: React.FC<{p: V3; ry: number; col?: string}> = ({p, ry, col = '#8a4a3a'}) => <Sofa p={p} ry={ry} w={1.0} col={col} />;
/** a rocking chair; rock = angle (rad) */
export const Rocker: React.FC<{p: V3; ry: number; rock?: number; col?: string}> = ({p, ry, rock = 0, col = '#7a5232'}) => { const m = std(col, 0.6);
  return <group position={p} rotation-y={ry}><group rotation-x={rock}>
    <Bx s={[0.5, 0.05, 0.48]} p={[0, 0.46, 0]} m={m} /><Bx s={[0.5, 0.7, 0.04]} p={[0, 0.84, -0.24]} m={m} rx={-0.15} />
    {[-1, 1].map((s) => <group key={s}><Bx s={[0.04, 0.04, 1.0]} p={[s * 0.22, 0.04, 0]} m={m} /><Bx s={[0.04, 0.42, 0.04]} p={[s * 0.22, 0.25, 0.18]} m={m} /><Bx s={[0.04, 0.46, 0.04]} p={[s * 0.22, 0.25, -0.2]} m={m} />
      <Bx s={[0.05, 0.04, 0.46]} p={[s * 0.24, 0.66, 0]} m={m} /></group>)}</group></group>; };
export const Lamp: React.FC<{p: V3; on?: number; h?: number; col?: string}> = ({p, on = 1, h = 1.5, col = '#f4e0b8'}) => <group position={p}>
  <Cy r={0.16} h={0.03} p={[0, 0.015, 0]} m={std('#3a3a3a', 0.4, 0.5)} /><Cy r={0.015} h={h} p={[0, h / 2, 0]} m={std('#3a3a3a', 0.4, 0.5)} seg={8} />
  <Cy r={0.14} r2={0.22} h={0.28} p={[0, h, 0]} m={on > 0 ? glowM(col, 0.9 * on) : std(col, 0.9)} />
  {on > 0 && <pointLight position={[0, h - 0.1, 0]} intensity={4.5 * on} distance={7} decay={1.5} color="#ffcf8a" />}</group>;
export const Shelf: React.FC<{p: V3; ry: number; w?: number; h?: number; books?: boolean; jars?: boolean}> = ({p, ry, w = 1.2, h = 1.9, books = true, jars = false}) => {
  const r = R(Math.abs(Math.round(p[0] * 7 + p[2] * 3)) + 5), items: React.ReactNode[] = [];
  for (let s = 0; s < 4; s++) { const y = 0.12 + s * (h - 0.1) / 4; let x = -w / 2 + 0.06;
    while (x < w / 2 - 0.12) { if (jars) { const rr = 0.04 + r() * 0.03, hh = 0.1 + r() * 0.12; items.push(<Cy key={items.length} r={rr} h={hh} p={[x + rr, y + hh / 2, 0]} m={std(['#c8a050', '#8a3a2a', '#e8dcc0', '#5a7a3a', '#b8b8c0'][Math.floor(Math.abs(r()) * 5) % 5], 0.4, 0.2)} seg={10} />); x += rr * 2 + 0.03; }
      else if (books) { const bw = 0.03 + r() * 0.04, bh = 0.2 + r() * 0.12; items.push(<Bx key={items.length} s={[bw, bh, 0.2]} p={[x + bw / 2, y + bh / 2, 0]} m={std(['#8a2a2a', '#2a4a6a', '#3a5a3a', '#c8a050', '#5a3a6a', '#e8dcc0'][Math.floor(Math.abs(r()) * 6) % 6], 0.8)} />); x += bw + 0.005; } else break; } }
  return <group position={p} rotation-y={ry}><Bx s={[w, h, 0.04]} p={[0, h / 2, -0.14]} m={std('#6a4428', 0.7)} />{[-1, 1].map((s) => <Bx key={s} s={[0.04, h, 0.3]} p={[s * w / 2, h / 2, 0]} m={std('#6a4428', 0.7)} />)}
    {[0, 1, 2, 3, 4].map((s) => <Bx key={'s' + s} s={[w, 0.03, 0.3]} p={[0, 0.1 + s * (h - 0.1) / 4, 0]} m={std('#6a4428', 0.7)} />)}{items}</group>; };
export const Rug: React.FC<{p: V3; w: number; d: number; col: string; col2: string}> = ({p, w, d, col, col2}) =>
  <mesh position={[p[0], p[1] + 0.006, p[2]]} rotation-x={-PI / 2} receiveShadow material={texM('rug:' + col, () => carpetTex(col, col2), 1)}><planeGeometry args={[w, d]} /></mesh>;
export const Frame: React.FC<{p: V3; ry: number; w?: number; h?: number; seed?: number; tex?: 'photo' | 'poster'}> = ({p, ry, w = 0.3, h = 0.38, seed = 1, tex = 'photo'}) => <group position={p} rotation-y={ry}>
  <Bx s={[w + 0.05, h + 0.05, 0.02]} p={[0, 0, 0]} m={std('#3a2a1a', 0.5)} cast={false} />
  <Pl w={w} h={h} p={[0, 0, 0.012]} m={texM((tex === 'photo' ? 'photo' : 'poster') + seed, () => tex === 'photo' ? photoTex(seed) : posterTex(seed), 0.6)} /></group>;
/** a big old CRT television in a wooden console; on = screen light 0..1 */
export const CRT: React.FC<{p: V3; ry: number; on?: number; s?: number}> = ({p, ry, on = 1, s = 1}) => <group position={p} rotation-y={ry} scale={s}>
  <Bx s={[1.1, 0.75, 0.55]} p={[0, 0.55, 0]} m={texM('plank:#6a4024', () => planks('#6a4024', 'rgba(30,15,5,0.4)', 9), 0.5)} />
  {[-1, 1].map((a) => [-1, 1].map((b) => <Cy key={`${a}${b}`} r={0.025} r2={0.015} h={0.22} p={[a * 0.45, 0.11, b * 0.2]} m={std('#3a2414', 0.5)} seg={8} />))}
  <Bx s={[0.66, 0.5, 0.02]} p={[-0.12, 0.57, 0.28]} m={std('#141414', 0.3)} />
  <mesh position={[-0.12, 0.57, 0.292]}><planeGeometry args={[0.6, 0.44]} /><meshStandardMaterial color="#c8dcff" emissive="#c8dcff" emissiveIntensity={1.4 * on} roughness={0.2} /></mesh>
  {[0, 1].map((k) => <Cy key={k} r={0.04} h={0.03} p={[0.36, 0.68 - k * 0.14, 0.29]} rx={PI / 2} m={std('#c8b890', 0.4, 0.5)} seg={12} />)}
  {[-1, 1].map((k) => <Cy key={'a' + k} r={0.006} h={0.5} p={[k * 0.12, 1.12, -0.1]} rz={-k * 0.5} m={std('#b8b8c0', 0.3, 0.8)} seg={6} />)}
  {on > 0 && <pointLight position={[-0.12, 0.6, 0.8]} intensity={5 * on} distance={6} decay={1.4} color="#a8c4ff" />}</group>;

// ------------------------------------------------------------------ props
/** an open umbrella; p = the hand (handle), canopy above. open 0..1 */
export const Umbrella: React.FC<{p: V3; col?: string; tilt?: number; ry?: number; open?: number}> = ({p, col = '#2a3a6a', tilt = 0, ry = 0, open = 1}) => {
  const g = useMemo(() => { const n = 8, geo = new THREE.ConeGeometry(0.62, 0.32, n, 1, true); geo.translate(0, 0.16, 0); return geo; }, []);
  return <group position={p} rotation={[tilt, ry, 0, 'YXZ']}>
    <Cy r={0.012} h={0.9} p={[0, 0.45, 0]} m={std('#2a2a2a', 0.4, 0.6)} seg={6} />
    <mesh position={[0.03, -0.04, 0]} rotation-z={PI / 2}><torusGeometry args={[0.04, 0.012, 6, 12, PI]} /><meshStandardMaterial color="#3a2414" roughness={0.5} /></mesh>
    <mesh geometry={g} position={[0, 0.72, 0]} scale={[0.25 + 0.75 * open, 1, 0.25 + 0.75 * open]} castShadow material={mat('umb:' + col, () => new THREE.MeshStandardMaterial({color: col, roughness: 0.55, side: THREE.DoubleSide, flatShading: true}))} />
    <Cy r={0.015} h={0.06} p={[0, 1.05, 0]} m={std('#2a2a2a', 0.4, 0.6)} seg={6} /></group>;
};
/** a wooden baseball bat: from = knob, along local +y; len */
export const Bat: React.FC<{p: V3; rot: [number, number, number]; len?: number; fog?: boolean}> = ({p, rot, len = 0.84, fog = true}) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({color: '#c89a5a', roughness: 0.45, fog}), [fog]);
  return <group position={p} rotation={[rot[0], rot[1], rot[2], 'YXZ']}>
    <mesh material={m} position={[0, len * 0.5, 0]} castShadow><cylinderGeometry args={[len * 0.04, len * 0.016, len * 0.9, 14]} /></mesh>
    <mesh material={m} position={[0, 0.01, 0]}><cylinderGeometry args={[len * 0.026, len * 0.026, len * 0.03, 14]} /></mesh>
    <mesh material={m} position={[0, len * 0.95, 0]}><sphereGeometry args={[len * 0.04, 14, 8]} /></mesh></group>;
};
/** a plate of spaghetti (+ meatballs) */
export const Spaghetti: React.FC<{p: V3; eaten?: number}> = ({p}) => <group position={p}>
  <Cy r={0.13} r2={0.1} h={0.02} p={[0, 0.01, 0]} m={std('#f4f2ec', 0.3)} seg={24} />
  <mesh position={[0, 0.03, 0]} scale={[1, 0.35, 1]}><sphereGeometry args={[0.085, 16, 10]} /><meshStandardMaterial color="#e8c878" roughness={0.7} /></mesh>
  <mesh position={[0, 0.055, 0]} scale={[1, 0.3, 1]}><sphereGeometry args={[0.06, 14, 8]} /><meshStandardMaterial color="#b8361e" roughness={0.6} /></mesh>
  {[[0.02, 0.07, 0.02], [-0.03, 0.065, -0.01]].map((q, i) => <mesh key={i} position={q as V3}><sphereGeometry args={[0.018, 10, 8]} /><meshStandardMaterial color="#6a2a1a" roughness={0.8} /></mesh>)}</group>;
/** a fork with spaghetti wound round it, spinning about its own axis (spin = angle) */
export const Fork: React.FC<{p: V3; spin: number; tilt?: number; ry?: number}> = ({p, spin, tilt = 0.5, ry = 0}) => <group position={p} rotation={[0, ry, tilt, 'YXZ']}><group rotation-y={spin}>
  <Cy r={0.006} h={0.2} p={[0, 0.1, 0]} m={std('#c8ccd4', 0.25, 0.9)} seg={8} />
  {[-1, 0, 1].map((k) => <Cy key={k} r={0.002} h={0.04} p={[k * 0.006, -0.015, 0]} m={std('#c8ccd4', 0.25, 0.9)} seg={4} />)}
  <mesh position={[0, -0.01, 0]} scale={[1, 1.2, 1]}><torusGeometry args={[0.018, 0.009, 6, 16]} /><meshStandardMaterial color="#e8c878" roughness={0.7} /></mesh>
  <mesh position={[0, -0.03, 0]} rotation-x={PI / 2}><torusGeometry args={[0.016, 0.008, 6, 16]} /><meshStandardMaterial color="#e8c070" roughness={0.7} /></mesh>
  <mesh position={[0.01, -0.06, 0]}><cylinderGeometry args={[0.003, 0.003, 0.05, 4]} /><meshStandardMaterial color="#e8c878" roughness={0.7} /></mesh></group></group>;
export const Mug: React.FC<{p: V3; col?: string}> = ({p, col = '#f4f2ec'}) => <group position={p}><Cy r={0.04} h={0.09} p={[0, 0.045, 0]} m={std(col, 0.4)} seg={12} />
  <mesh position={[0.045, 0.045, 0]}><torusGeometry args={[0.022, 0.007, 6, 10]} /><meshStandardMaterial color={col} roughness={0.4} /></mesh></group>;
export const Notebook: React.FC<{p: V3; ry?: number; rx?: number}> = ({p, ry = 0, rx = 0}) => <group position={p} rotation={[rx, ry, 0, 'YXZ']}>
  <Bx s={[0.15, 0.012, 0.21]} p={[0, 0, 0]} m={std('#2a5a9a', 0.7)} /><Bx s={[0.14, 0.004, 0.2]} p={[0, 0.008, 0]} m={std('#f8f6ee', 0.9)} cast={false} /></group>;
export const Clipboard: React.FC<{p: V3; ry?: number; rx?: number}> = ({p, ry = 0, rx = 0}) => <group position={p} rotation={[rx, ry, 0, 'YXZ']}>
  <Bx s={[0.23, 0.31, 0.01]} p={[0, 0, 0]} m={std('#a8784a', 0.6)} /><Bx s={[0.2, 0.26, 0.004]} p={[0, -0.01, 0.007]} m={std('#f8f6ee', 0.9)} cast={false} />
  <Bx s={[0.08, 0.03, 0.02]} p={[0, 0.14, 0.01]} m={std('#b8b8c0', 0.3, 0.8)} /></group>;
export const Teddy: React.FC<{p: V3; ry?: number; s?: number}> = ({p, ry = 0, s = 1}) => { const m = std('#a8743a', 0.95); return <group position={p} rotation-y={ry} scale={s}>
  <mesh material={m} position={[0, 0.1, 0]} scale={[1, 1.15, 0.9]}><sphereGeometry args={[0.09, 14, 10]} /></mesh><mesh material={m} position={[0, 0.25, 0.01]}><sphereGeometry args={[0.07, 14, 10]} /></mesh>
  {[-1, 1].map((k) => <mesh key={k} material={m} position={[k * 0.05, 0.31, 0]}><sphereGeometry args={[0.025, 10, 8]} /></mesh>)}
  {[-1, 1].map((k) => <mesh key={'a' + k} material={m} position={[k * 0.09, 0.12, 0.02]}><sphereGeometry args={[0.035, 10, 8]} /></mesh>)}
  {[-1, 1].map((k) => <mesh key={'l' + k} material={m} position={[k * 0.05, 0.02, 0.05]}><sphereGeometry args={[0.035, 10, 8]} /></mesh>)}
  <mesh position={[0, 0.24, 0.065]}><sphereGeometry args={[0.025, 10, 8]} /><meshStandardMaterial color="#e8c898" roughness={0.9} /></mesh>
  {[-1, 1].map((k) => <mesh key={'e' + k} position={[k * 0.025, 0.27, 0.06]}><sphereGeometry args={[0.008, 8, 6]} /><meshStandardMaterial color="#141414" /></mesh>)}</group>; };
export const Podium: React.FC<{p: V3; ry: number}> = ({p, ry}) => <group position={p} rotation-y={ry}>
  <Bx s={[0.7, 1.1, 0.5]} p={[0, 0.55, 0]} m={texM('plank:#5a3a22', () => planks('#5a3a22', 'rgba(20,10,5,0.4)', 4), 0.5)} /><Bx s={[0.78, 0.05, 0.6]} p={[0, 1.12, 0.02]} m={std('#4a2e1a', 0.5)} rx={0.2} />
  <mesh position={[0, 0.65, 0.252]}><circleGeometry args={[0.18, 24]} /><meshStandardMaterial color="#d8b850" roughness={0.4} metalness={0.6} /></mesh>
  <Cy r={0.008} h={0.3} p={[0.15, 1.3, 0.1]} rz={0.3} m={std('#2a2a2a', 0.4, 0.6)} seg={6} /><mesh position={[0.2, 1.45, 0.1]}><sphereGeometry args={[0.03, 10, 8]} /><meshStandardMaterial color="#2a2a2a" /></mesh></group>;
export const Cat: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => { const m = std('#e8a050', 0.95); return <group position={p} rotation-y={ry}>
  <mesh material={m} scale={[1, 0.6, 1.6]} position={[0, 0.07, 0]}><sphereGeometry args={[0.1, 14, 10]} /></mesh><mesh material={m} position={[0, 0.13, 0.16]}><sphereGeometry args={[0.065, 14, 10]} /></mesh>
  {[-1, 1].map((k) => <mesh key={k} material={m} position={[k * 0.035, 0.2, 0.16]}><coneGeometry args={[0.022, 0.05, 6]} /></mesh>)}
  <mesh material={m} position={[0.08, 0.05, -0.16]} rotation-x={1.2}><cylinderGeometry args={[0.015, 0.012, 0.22, 6]} /></mesh></group>; };

// ------------------------------------------------------------------ the rooms
/** STUDIO: the channel 7 weather set. The map screen on the back wall (n), weatherman stands left of it. */
export const Studio: React.FC = () => <group position={ROOMS.studio as unknown as V3}>
  <Shell w={9} d={7} h={4} wall={std('#1a1e2a', 0.9)} floor={texM('stud', () => checks('#2a2e3a', '#22262f', 6), 0.4)} noCeil base="#101218" />
  <mesh position={[0.4, 2.0, -3.45]}><planeGeometry args={[4.8, 2.7]} /><meshBasicMaterial map={cached('wx', wxTex)} toneMapped /></mesh>
  <Bx s={[5.0, 2.9, 0.08]} p={[0.4, 2.0, -3.52]} m={std('#0a0a0e', 0.4)} />
  <Bx s={[9, 0.5, 0.2]} p={[0, 3.8, -3.4]} m={std('#f2c230', 0.6)} cast={false} />
  {[-3.6, 4.2].map((x) => <group key={x}><Cy r={0.03} h={3.4} p={[x, 1.7, -2.6]} m={std('#2a2a2a', 0.4, 0.6)} seg={8} /><Bx s={[0.5, 0.4, 0.4]} p={[x, 3.3, -2.5]} m={std('#1a1a1a', 0.4, 0.5)} rx={-0.4} />
    <SpotAt p={[x, 3.3, -2.2]} at={[0, 1.4, -1.8]} i={30} /></group>)}
  <pointLight position={[0.4, 2.2, 1.5]} intensity={10} distance={10} decay={1.2} color="#f4f0ff" />
</group>;
/** CLASS: the rectangle drill. Carpet floor (maroon checks), desks shoved to the walls, chalkboard on the back wall (n), windows east. */
export const Classroom: React.FC = () => <group position={ROOMS.cls as unknown as V3}>
  <Shell w={9} d={8} h={3.2} wall={texM('clsw', () => paper('#e8dcc0', '#e0d4b6', 'plain'), 0.95)} floor={texM('clsf', () => checks('#7a3a3a', '#8a4a3a', 10), 1)}
    wins={[{wall: 'e', c: -1.6, y0: 0.9, y1: 2.6, w: 2.0, view: 'day', blinds: 0.35}, {wall: 'e', c: 1.6, y0: 0.9, y1: 2.6, w: 2.0, view: 'day', blinds: 0.35}]} />
  <Bx s={[4.4, 1.4, 0.04]} p={[0, 1.65, -3.97]} m={std('#5a3a22', 0.6)} cast={false} />
  <Pl w={4.2} h={1.25} p={[0, 1.65, -3.94]} m={texM('chalk', () => board(['RECTANGLE DRILL', '1. Lie flat', '2. Be a carpet', '3. DON\'T LOOK UP'], '#2a4a3a', '#f0f0e8', 1024, 320, 'bold 52px Comic Sans MS, Arial', true), 0.9)} />
  <Pl w={1.0} h={0.32} p={[-3.2, 2.5, -3.98]} m={texM('cls_clock', () => board(['ROOM 4B'], '#f4f0e4', '#2a2a2a', 256, 96, 'bold 48px Arial'), 0.9)} />
  {[-3.4, -2.2, -1.0, 1.0, 2.2, 3.4].map((x, i) => <group key={i}><Table p={[x, 0, 3.4]} w={0.9} d={0.55} h={0.68} top="#c8a070" leg="#6a6a6a" /><Chair p={[x, 0, 2.8 + (i % 2) * 0.1]} ry={PI * (i % 2 ? 0.95 : 1.05)} col="#3a6a8a" /></group>)}
  {[-3.9, 3.9].map((x) => [-2, 0, 2].map((z) => <Table key={`${x}${z}`} p={[x, 0, z]} w={0.55} d={0.9} h={0.68} top="#c8a070" leg="#6a6a6a" />))}
  {Array.from({length: 4}, (_, i) => <mesh key={i} position={[-2.2 + (i % 2) * 4.4, 3.18, -1.8 + Math.floor(i / 2) * 3.6]} rotation-x={PI / 2}><planeGeometry args={[1.2, 0.6]} /><meshStandardMaterial color="#fff" emissive="#f4f8ff" emissiveIntensity={1.2} /></mesh>)}
  {[[-2.2, -1.8], [2.2, -1.8], [-2.2, 1.8], [2.2, 1.8]].map(([x, z], i) => <pointLight key={i} position={[x, 2.9, z]} intensity={5} distance={7} decay={1.4} color="#f4f6ff" />)}
  <Frame p={[-4.47, 1.8, 1.0]} ry={PI / 2} w={0.6} h={0.84} seed={0} tex="poster" /><Frame p={[-4.47, 1.8, -1.0]} ry={PI / 2} w={0.6} h={0.84} seed={1} tex="poster" />
</group>;
/** DINER: counter along the back wall (n) with stools, booths at the window (w), menu board, pie case. */
export const Diner: React.FC = () => <group position={ROOMS.diner as unknown as V3}>
  <Shell w={10} d={7} h={3.2} wall={texM('dinw', () => paper('#e8e0c8', '#d84a3a', 'plain'), 0.9)} floor={texM('dinf', () => checks('#f2eee4', '#1a1a1e', 12), 0.35)}
    wins={[{wall: 'w', c: -1.2, y0: 0.9, y1: 2.4, w: 2.2, view: 'night'}, {wall: 'w', c: 1.6, y0: 0.9, y1: 2.4, w: 2.2, view: 'night'}]} />
  <Bx s={[10, 0.25, 0.02]} p={[0, 1.0, -3.48]} m={std('#d84a3a', 0.5)} cast={false} />
  <Bx s={[7, 1.05, 0.7]} p={[0.8, 0.525, -1.9]} m={std('#c83a2a', 0.5)} /><Bx s={[7.1, 0.06, 0.8]} p={[0.8, 1.08, -1.9]} m={std('#e8e4dc', 0.25, 0.1)} />
  <Bx s={[7, 0.06, 0.02]} p={[0.8, 0.95, -1.54]} m={std('#c8ccd4', 0.3, 0.9)} cast={false} />
  {Array.from({length: 7}, (_, i) => { const x = -2.2 + i * 1.0; return <group key={i}><Cy r={0.03} h={0.7} p={[x, 0.35, -1.1]} m={std('#c8ccd4', 0.3, 0.9)} seg={8} /><Cy r={0.2} h={0.08} p={[x, 0.72, -1.1]} m={std('#c83a2a', 0.4)} seg={20} /></group>; })}
  <Bx s={[7, 0.06, 0.5]} p={[0.8, 1.6, -3.2]} m={std('#8a5a34', 0.6)} /><Bx s={[7, 0.06, 0.5]} p={[0.8, 2.05, -3.2]} m={std('#8a5a34', 0.6)} />
  {Array.from({length: 18}, (_, i) => <Mug key={i} p={[-2.4 + i * 0.4, 1.63, -3.2]} col={i % 3 ? '#f4f2ec' : '#e8d8b0'} />)}
  <Pl w={3.2} h={0.9} p={[0.8, 2.65, -3.48]} m={texM('menu', () => board(['PIE .......... $3', 'COFFEE ....... $1', 'UMBRELLA RENTAL $2'], '#1a1a1e', '#f4f0e4', 1024, 300, 'bold 56px Arial'), 0.9)} />
  <Bx s={[1.0, 0.5, 0.6]} p={[3.6, 1.36, -1.9]} m={mat('glass', () => new THREE.MeshStandardMaterial({color: '#dfefff', transparent: true, opacity: 0.25, roughness: 0.05}))} />
  {[0, 1, 2].map((k) => <mesh key={k} position={[3.4 + k * 0.22, 1.2, -1.9]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.1, 14, 8, 0, PI * 1.6]} /><meshStandardMaterial color="#d8963a" roughness={0.7} /></mesh>)}
  {[-1.2, 1.6].map((z) => <group key={z}><Table p={[-4.4, 0, z]} w={0.8} d={1.2} h={0.74} top="#e8e4dc" leg="#c8ccd4" />
    {[-0.85, 0.85].map((s) => <group key={s}><Bx s={[0.8, 0.45, 0.5]} p={[-4.4, 0.23, z + s]} m={std('#c83a2a', 0.5)} /><Bx s={[0.8, 0.6, 0.15]} p={[-4.4, 0.75, z + s * 1.3]} m={std('#c83a2a', 0.5)} /></group>)}</group>)}
  <mesh position={[4.98, 2.2, 1.6]} rotation-y={-PI / 2}><planeGeometry args={[1.4, 0.45]} /><meshBasicMaterial map={cached('open', () => board(['OPEN'], '#100808', '#ff4a6a', 512, 160, 'bold 110px Arial'))} toneMapped={false} /></mesh>
  {[-2, 0.8, 3.6].map((x) => <group key={x}><Cy r={0.18} r2={0.05} h={0.22} p={[x, 2.7, -0.6]} m={glowM('#ffd8a0', 1.0)} seg={14} /><pointLight position={[x, 2.5, -0.6]} intensity={5} distance={7} decay={1.4} color="#ffd8a8" /></group>)}
</group>;
/** HALLROOM: Mrs. Hall's front room - curtains shut and taped, one dim lamp, soup cans, calendar stuck in 2022. Window on the back wall (n). */
export const HallRoom: React.FC<{edge?: number}> = ({edge = 1}) => <group position={ROOMS.hallroom as unknown as V3}>
  <Shell w={5.5} d={5} h={2.7} wall={texM('hallw', () => paper('#5a6a4a', '#6a7a5a', 'flower'), 0.95)} floor={texM('plank:#5a3a22', () => planks('#5a3a22', 'rgba(20,10,5,0.4)', 4), 0.6)}
    wins={[{wall: 'n', c: 0.2, y0: 0.8, y1: 2.2, w: 1.8, view: 'nightRect', curtain: '#6a2a2a', shut: 1}]} />
  {/* duct tape X over the closed curtains, and the blue edge light leaking round them */}
  {[-1, 1].map((s) => <Bx key={s} s={[2.2, 0.06, 0.01]} p={[0.2, 1.5, -2.32]} rz={s * 0.6} m={std('#a8a8a8', 0.5, 0.3)} cast={false} />)}
  <mesh position={[0.2, 1.5, -2.3]}><planeGeometry args={[2.5, 1.9]} /><meshBasicMaterial map={GLOW()} color="#6a9aff" transparent opacity={0.22 * edge} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
  <Armchair p={[0.2, 0, -1.25]} ry={0} col="#6a4a3a" /><Lamp p={[-1.2, 0, -1.6]} on={0.5} h={1.35} col="#e8c888" />
  <Table p={[1.25, 0, -1.1]} w={0.5} d={0.5} h={0.55} top="#6a4428" />
  {Array.from({length: 14}, (_, i) => <Cy key={i} r={0.04} h={0.11} p={[1.7 + (i % 4) * 0.09, 0.055 + Math.floor(i / 4) * 0.11, -1.9 + (i % 2) * 0.01]} m={texM('soup', () => board(['SOUP'], '#c8261e', '#f4f0e4', 128, 128, 'bold 34px Arial'), 0.4)} seg={12} />)}
  <Pl w={0.34} h={0.42} p={[-1.8, 1.7, -2.48]} m={texM('cal', calTex, 0.9)} /><Frame p={[1.4, 1.75, -2.48]} ry={0} seed={2} />
  <Rug p={[-0.4, 0, 0.6]} w={2.6} d={1.8} col="#5a2a2a" col2="#8a6a3a" />
  <pointLight position={[0.2, 1.5, -1.2]} intensity={2.5 * edge} distance={4} decay={1.6} color="#7aa0ff" />
</group>;
/** HOME: Leo's family. Dining table centre-left (6 seats), living corner right (sofa, armchair, rocker, fireplace on e), window (n) to the sky. */
export const HOME = {table: [-1.2, 0, 0] as V3, seats: [[-2.1, 0, -0.55, 0], [-1.2, 0, -0.55, 0], [-0.3, 0, -0.55, 0], [-2.1, 0, 0.55, PI], [-1.2, 0, 0.55, PI], [-0.3, 0, 0.55, PI]] as [number, number, number, number][],
  rocker: [2.6, 0, -1.9] as V3, arm: [3.2, 0, 0.6] as V3, sofa: [1.6, 0, 1.7] as V3, win: [0.4, 0, -3.5] as V3};
export const Home: React.FC<{blue?: number; lamp?: number}> = ({blue = 0, lamp = 1}) => <group position={ROOMS.home as unknown as V3}>
  <Shell w={9} d={7} h={2.8} wall={texM('homew', () => paper('#d8c8a8', '#cbb894', 'stripe'), 0.95)} floor={texM('plank:#8a5a34', () => planks('#8a5a34', 'rgba(40,20,10,0.35)', 2), 0.6)}
    wins={[{wall: 'n', c: -1.2, y0: 0.9, y1: 2.3, w: 1.6, view: 'nightRect', curtain: '#8a3a2a', shut: 0}, {wall: 'n', c: 1.8, y0: 0.9, y1: 2.3, w: 1.6, view: 'nightRect', curtain: '#8a3a2a', shut: 0}]} />
  <Table p={HOME.table} w={2.4} d={1.1} cloth="#e8e0d0" />
  {HOME.seats.map(([x, y, z, ry], i) => <Chair key={i} p={[x, y, z + (z < 0 ? -0.15 : 0.15)]} ry={ry} />)}
  <Cy r={0.005} h={0.7} p={[-1.2, 2.45, 0]} m={std('#2a2a2a', 0.4)} seg={4} /><Cy r={0.3} r2={0.08} h={0.25} p={[-1.2, 2.0, 0]} m={glowM('#ffd8a0', 0.9 * lamp)} seg={18} />
  <pointLight position={[-1.2, 1.8, 0]} intensity={7 * lamp} distance={7} decay={1.4} color="#ffcf8a" />
  <Sofa p={HOME.sofa} ry={PI} w={2.2} col="#5a6a4a" /><Armchair p={HOME.arm} ry={-PI / 2 + 0.3} col="#8a4a3a" /><Rocker p={HOME.rocker} ry={-0.5} />
  <Rug p={[2.2, 0, 0.2]} w={3.2} d={2.4} col="#7a3a2a" col2="#d8b870" />
  {/* fireplace on the east wall */}
  <Bx s={[0.5, 1.2, 1.8]} p={[4.25, 0.6, -0.4]} m={std('#8a4a3a', 0.9)} /><Bx s={[0.6, 0.1, 2.0]} p={[4.2, 1.25, -0.4]} m={std('#5a3a22', 0.6)} />
  <Bx s={[0.1, 0.6, 0.9]} p={[4.0, 0.42, -0.4]} m={std('#141010', 0.9)} cast={false} />
  <mesh position={[3.94, 0.3, -0.4]} rotation-y={-PI / 2}><planeGeometry args={[0.7, 0.4]} /><meshBasicMaterial map={GLOW()} color="#ff8a2a" transparent opacity={0.9 * lamp} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
  <pointLight position={[3.6, 0.5, -0.4]} intensity={4 * lamp} distance={5} decay={1.5} color="#ff9a4a" />
  {[0, 1, 2].map((k) => <Frame key={k} p={[4.45, 1.75, -1.0 + k * 0.6]} ry={-PI / 2} seed={k} />)}
  <Shelf p={[-4.3, 0, 1.6]} ry={PI / 2} /><Lamp p={[3.9, 0, 1.9]} on={0.8 * lamp} />
  {/* the blue: the south sky outside both windows lights the room */}
  {blue > 0 && <><pointLight position={[0.4, 2.0, -2.6]} intensity={30 * blue} distance={12} decay={1.2} color="#7aa4ff" />
    <mesh position={[0.4, 1.6, -3.47]}><planeGeometry args={[7, 2.4]} /><meshBasicMaterial map={GLOW()} color="#8ab4ff" transparent opacity={0.5 * blue} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh></>}
</group>;
/** RETRO: grandpa's 1960s living room - wood panels, the big console TV glowing. Sepia-warm. */
export const Retro: React.FC<{on?: number}> = ({on = 1}) => <group position={ROOMS.retro as unknown as V3}>
  <Shell w={6} d={5} h={2.6} wall={texM('plank:#7a4a2a', () => planks('#7a4a2a', 'rgba(20,10,5,0.5)', 12), 0.7)} floor={texM('rug:#a8783a', () => carpetTex('#a8783a', '#8a5a2a'), 1)}
    wins={[{wall: 'w', c: 0, y0: 0.9, y1: 2.1, w: 1.4, view: 'night', curtain: '#c8a050', shut: 0.6}]} />
  <CRT p={[0, 0, -1.9]} ry={0} on={on} s={1.25} />
  <Sofa p={[0, 0, 1.4]} ry={PI} w={2.4} col="#c88a3a" /><Lamp p={[-2.3, 0, 1.6]} on={0.4} col="#f4d8a0" />
  <Frame p={[1.6, 1.7, -2.48]} ry={0} seed={4} /><Frame p={[-1.6, 1.7, -2.48]} ry={0} seed={5} />
</group>;
/** BEDROOM: Leo's room. Window on the back wall (n) to the sky with the rectangle; the tally wall (e) fills with marks (tally 0..1). */
export const Bedroom: React.FC<{tally?: number; blue?: number; lamp?: number}> = ({tally = 0, blue = 0, lamp = 1}) => {
  const tm = useMemo(() => { const t = cached('tally', tallyTex).clone(); t.needsUpdate = true; return new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false}); }, []);
  const u = Math.max(0.001, Math.min(1, tally)); tm.map!.repeat.set(u, 1); tm.map!.offset.set(0, 0);
  return <group position={ROOMS.bedroom as unknown as V3}>
    <Shell w={5} d={4.5} h={2.7} wall={texM('bedw', () => paper('#8aa0c8', '#9ab0d6', 'dots'), 0.95)} floor={texM('plank:#9a6a40', () => planks('#9a6a40', 'rgba(40,20,10,0.35)', 6), 0.6)}
      wins={[{wall: 'n', c: -0.4, y0: 0.85, y1: 2.15, w: 1.5, view: 'nightRect', curtain: '#3a4a7a', shut: 0}]} />
    <Bx s={[1.0, 0.4, 2.0]} p={[-1.85, 0.2, 0.9]} m={std('#6a4a30', 0.8)} /><Bx s={[0.96, 0.18, 1.9]} p={[-1.85, 0.49, 0.9]} m={std('#c8402a', 0.95)} />
    <Bx s={[0.7, 0.12, 0.38]} p={[-1.85, 0.62, 1.65]} m={std('#f4f2ec', 1)} />
    <Table p={[1.7, 0, -1.6]} w={1.2} d={0.6} h={0.74} top="#c8a070" /><Chair p={[1.7, 0, -1.0]} ry={PI} col="#3a6a8a" />
    <Notebook p={[1.6, 0.78, -1.6]} ry={0.2} /><Lamp p={[2.15, 0.76, -1.75]} on={lamp} h={0.4} />
    <Frame p={[-1.85, 1.6, 2.23]} ry={PI} w={0.5} h={0.7} seed={0} tex="poster" /><Frame p={[-2.47, 1.6, -0.6]} ry={PI / 2} w={0.5} h={0.7} seed={1} tex="poster" />
    <Rug p={[0, 0, 0.6]} w={1.8} d={1.2} col="#3a6a5a" col2="#e8d8a0" />
    {/* the tally wall: marks revealed left to right */}
    <mesh position={[2.47, 1.5, 0.6 - (1 - u) * 1.5]} rotation-y={-PI / 2} material={tm}><planeGeometry args={[3.0 * u, 1.5]} /></mesh>
    {blue > 0 && <><pointLight position={[-0.4, 1.6, -1.6]} intensity={20 * blue} distance={8} decay={1.3} color="#7aa4ff" />
      <mesh position={[-0.4, 1.5, -2.22]}><planeGeometry args={[3.2, 2.2]} /><meshBasicMaterial map={GLOW()} color="#8ab4ff" transparent opacity={0.45 * blue} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh></>}
  </group>; };
/** BASEMENT: no windows. Concrete, one bulb, shelves of jars, the stairs (w), a mattress with Mia's blanket. hole 0..1 = the rectangle of light
 *  opening in the ceiling over the mattress. */
export const BASE = {mattress: [0.6, 0, 0.4] as V3, hole: [0.6, 2.3, 0.2] as V3, holeW: 1.3, holeH: 2.0};
export const Basement: React.FC<{hole?: number; bulb?: number; t?: number}> = ({hole = 0, bulb = 1, t = 0}) => {
  const hm = useMemo(() => new THREE.MeshBasicMaterial({color: '#eef4ff', transparent: true, fog: false, toneMapped: true, depthWrite: false, side: THREE.DoubleSide}), []);
  const gm = useMemo(() => new THREE.MeshBasicMaterial({map: GLOW(), color: '#7aa4ff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}), []);
  const k = Math.max(0, Math.min(1, hole)), br = 1 + 0.04 * Math.sin(t * 1.3); hm.opacity = k; gm.opacity = 0.55 * k * br;
  return <group position={ROOMS.basement as unknown as V3}>
    <Shell w={6} d={5} h={2.35} wall={texM('bsw', () => concrete('#8a8a84', 5), 0.95)} floor={texM('bsf', () => concrete('#6a6a66', 9), 0.9)} ceil={texM('plank:#7a6a50', () => planks('#7a6a50', 'rgba(20,10,5,0.35)', 3), 0.9)} base="#6a6a66" />
    {[-2, -1, 0, 1, 2].map((x) => <Bx key={x} s={[0.08, 0.16, 5]} p={[x, 2.27, 0]} m={std('#6a5a40', 0.9)} cast={false} />)}
    {/* stairs up along the west wall */}
    {Array.from({length: 10}, (_, i) => <Bx key={i} s={[0.9, 0.05, 0.28]} p={[-2.5, 0.2 + i * 0.22, 2.2 - i * 0.26]} m={std('#7a6a50', 0.8)} />)}
    <Bx s={[0.05, 2.4, 2.9]} p={[-2.04, 1.2, 1.0]} m={std('#7a6a50', 0.8)} />
    <Shelf p={[2.2, 0, -2.3]} ry={0} w={1.4} jars /><Shelf p={[0.6, 0, -2.3]} ry={0} w={1.4} jars />
    <Cy r={0.28} h={1.5} p={[-1.4, 0.75, -2.0]} m={std('#c8ccc8', 0.5, 0.3)} seg={20} />
    {/* mattress + blanket + pillow */}
    <Bx s={[1.0, 0.2, 1.9]} p={[BASE.mattress[0], 0.1, BASE.mattress[2]]} m={std('#e8e4dc', 0.95)} /><Bx s={[1.02, 0.06, 1.2]} p={[BASE.mattress[0], 0.22, BASE.mattress[2] + 0.35]} m={texM('quilt', () => checks('#c84a6a', '#f2c230', 6), 0.95)} />
    <Bx s={[0.6, 0.1, 0.35]} p={[BASE.mattress[0], 0.25, BASE.mattress[2] - 0.7]} m={std('#f4f2ec', 1)} />
    <Rug p={[-0.6, 0, 0.6]} w={1.6} d={1.2} col="#3a5a7a" col2="#c8b070" />
    {/* the bulb */}
    <Cy r={0.005} h={0.35} p={[-0.6, 2.17, -0.2]} m={std('#1a1a1a', 0.5)} seg={4} /><mesh position={[-0.6, 1.95, -0.2]}><sphereGeometry args={[0.06, 14, 10]} /><meshStandardMaterial color="#fff4d8" emissive="#ffd890" emissiveIntensity={2.2 * bulb} /></mesh>
    <pointLight position={[-0.6, 1.85, -0.2]} intensity={6 * bulb} distance={7} decay={1.4} color="#ffcf8a" castShadow={false} />
    {/* the rectangle through the ceiling */}
    {k > 0 && <><mesh position={[BASE.hole[0], 2.33, BASE.hole[2]]} rotation-x={PI / 2} material={hm}><planeGeometry args={[BASE.holeW * (0.3 + 0.7 * k), BASE.holeH * (0.3 + 0.7 * k)]} /></mesh>
      <mesh position={[BASE.hole[0], 2.31, BASE.hole[2]]} rotation-x={PI / 2} material={gm}><planeGeometry args={[BASE.holeW * 4, BASE.holeH * 3.2]} /></mesh>
      <pointLight position={[BASE.hole[0], 2.0, BASE.hole[2]]} intensity={24 * k * br} distance={9} decay={1.3} color="#8ab0ff" />
      <SpotAt p={[BASE.hole[0], 2.3, BASE.hole[2]]} at={[BASE.hole[0], 0, BASE.hole[2]]} angle={0.75} pen={0.7} i={40 * k} dist={6} col="#b8d0ff" /></>}
  </group>; };
/** a sky-high giant tarp over the whole town, on poles at the edges. glow 0..1 = the rectangle shining through it (a bright patch) */
export const Tarp: React.FC<{y?: number; glow?: number; cut?: number}> = ({y = 42, glow = 0}) => {
  const o = useMemo(() => { const W = 380, D = 220, nx = 96, nz = 56, g = new THREE.PlaneGeometry(W, D, nx, nz); g.rotateX(-PI / 2); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), sx = ((x / (W / 2)) * 6) % 1, sz = ((z / (D / 2)) * 4) % 1, cell = Math.sin(Math.abs(sx) * PI) * Math.sin(Math.abs(sz) * PI);
      p.setY(i, -cell * 6.5 + Math.sin(x * 0.21 + z * 0.13) * 0.6 + Math.sin(x * 0.05 - z * 0.31) * 0.5); }
    g.computeVertexNormals();
    const [c, gg] = cv(512, 512), r = R(4); gg.fillStyle = '#2a5ab8'; gg.fillRect(0, 0, 512, 512); for (let k = 0; k < 4000; k++) { gg.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'; gg.fillRect(r() * 512, r() * 512, 3, 3); }
    gg.strokeStyle = 'rgba(255,255,255,0.25)'; gg.lineWidth = 4; for (let k = 0; k < 512; k += 64) { gg.beginPath(); gg.moveTo(k, 0); gg.lineTo(k, 512); gg.stroke(); gg.beginPath(); gg.moveTo(0, k); gg.lineTo(512, k); gg.stroke(); }
    const t = ctex(c, 12, 7); const m = new THREE.MeshStandardMaterial({map: t, roughness: 0.55, side: THREE.DoubleSide, emissive: '#9ab8ff', emissiveIntensity: 0});
    const poles: V3[] = []; for (let i = 0; i <= 6; i++) for (let j = 0; j <= 4; j++) if (i === 0 || i === 6 || j === 0 || j === 4) poles.push([-W / 2 + i * W / 6, 0, -D / 2 + j * D / 4]);
    return {g, m, poles}; }, []);
  o.m.emissiveIntensity = 0.0 + 0.9 * glow;
  return <group position={[0, y, 10]}><mesh geometry={o.g} material={o.m} castShadow receiveShadow />
    {o.poles.map((p, i) => <mesh key={i} position={[p[0], -y / 2, p[2]]} castShadow><cylinderGeometry args={[0.6, 0.8, y, 10]} /><meshStandardMaterial color="#8a8a8a" roughness={0.5} metalness={0.5} /></mesh>)}
  </group>;
};
