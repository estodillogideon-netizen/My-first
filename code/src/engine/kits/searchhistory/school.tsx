// ENGINE kit searchhistory/school (2026-12-19, 21_searchhistory): Pleasant Hills Middle School inside.
// CLASS: the classroom - 4 x 4 student desks facing the whiteboard (north wall), the teacher's desk, the flag, the wall clock, the AC vent
//        right over Leo's desk, east windows onto the sunny field. Students face -z (ry = PI).
// HALL : the main hallway - a long corridor along x, blue + red lockers both sides, trophy case, GO HAWKS banner, ceiling panels, doors.
// NURSE: the nurse's office - two cots side by side (heads north) with a curtain rail, eye chart, scale, cabinet, a window.
// Room-local metres; the room origin comes from rooms.tsx SHR (sAt).
import React from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {Shell, Chair, Frame, SpotAt} from '../rectangle/rooms';
import {SHR, std, glowM, texM, mat, Bx, Cy, Sp, tiles, paint, type V3} from './rooms';

const PI = Math.PI;
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const TX = new Map<string, THREE.Texture>();
const ctx = (k: string, f: () => HTMLCanvasElement) => { if (!TX.has(k)) { const t = new THREE.CanvasTexture(f()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TX.set(k, t); } return TX.get(k)!; };
const picM = (k: string, f: () => HTMLCanvasElement, rough = 0.6) => mat('pic:' + k, () => new THREE.MeshStandardMaterial({map: ctx(k, f), roughness: rough}));
const Pic: React.FC<{k: string; f: () => HTMLCanvasElement; w: number; h: number; p: V3; ry?: number; rough?: number}> = ({k, f, w, h, p, ry = 0, rough}) =>
  <mesh position={p} rotation-y={ry} material={picM(k, f, rough)}><planeGeometry args={[w, h]} /></mesh>;

// ------------------------------------------------------------------ textures
function board() { const W = 1024, H = 384, [c, g] = cv(W, H); g.fillStyle = '#f8f8f6'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(0,0,0,0.04)'; for (let k = 0; k < 30; k++) g.fillRect(k * 37 % W, 0, 18, H);
  g.font = 'bold 54px "Comic Sans MS", "Chalkboard", Arial'; g.fillStyle = '#2a4ab8'; g.fillText('Mon. June 9', 40, 70);
  g.fillStyle = '#c8302a'; g.fillText('PHONES IN BAGS!', 560, 70); g.fillStyle = '#1e7a3a'; g.font = 'bold 46px Arial'; g.fillText('Ch. 7: Fractions', 40, 160);
  g.fillStyle = '#222'; g.font = '40px Arial'; g.fillText('3/4 + 1/8 = ?', 60, 240); g.fillText('2/3 of 27 = ?', 60, 300); return c; }
function flagTex() { const W = 380, H = 200, [c, g] = cv(W, H); for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#b8202a'; g.fillRect(0, i * H / 13, W, H / 13 + 1); }
  g.fillStyle = '#2a3a7a'; g.fillRect(0, 0, W * 0.42, H * 7 / 13); g.fillStyle = '#fff'; for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) g.fillRect(10 + x * 25 + (y % 2) * 12, 9 + y * 20, 4, 4); return c; }
function clockTex() { const S = 256, [c, g] = cv(S, S); g.fillStyle = '#fbfbf8'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#1e1e22'; g.stroke();
  g.fillStyle = '#1e1e22'; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; g.fillRect(128 + Math.sin(a) * 96 - 4, 128 - Math.cos(a) * 96 - 10, 8, 20); }
  g.lineCap = 'round'; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(0.15 * 2 * PI) * 55, 128 - Math.cos(0.15 * 2 * PI) * 55); g.stroke();
  g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(0.75 * 2 * PI) * 85, 128 - Math.cos(0.75 * 2 * PI) * 85); g.stroke(); return c; }
function poster(kind: number) { const W = 360, H = 480, [c, g] = cv(W, H), cols = ['#2a6ad8', '#e8a020', '#2a9a6a', '#c8302a', '#7a3ab8'];
  g.fillStyle = cols[kind % 5]; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = 'bold 50px Arial';
  const T = [['READ', 'EVERY', 'DAY'], ['BE', 'KIND'], ['MATH', 'IS', 'FUN?'], ['GO', 'HAWKS!'], ['THINK', 'BEFORE', 'YOU', 'SEARCH']][kind % 5];
  T.forEach((s, i) => g.fillText(s, W / 2, 110 + i * 70)); g.beginPath(); g.arc(W / 2, H - 90, 50, 0, 7); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill(); return c; }
function locker(col: string) { const W = 256, H = 512, [c, g] = cv(W, H); g.fillStyle = col; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(W - 6, 0, 6, H); g.fillRect(0, 0, 6, H);
  g.fillStyle = 'rgba(0,0,0,0.35)'; for (let k = 0; k < 6; k++) g.fillRect(70, 40 + k * 14, 116, 6); for (let k = 0; k < 6; k++) g.fillRect(70, H - 150 + k * 14, 116, 6);
  g.fillStyle = '#c8ccd0'; g.fillRect(W - 60, H * 0.45, 22, 50); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(12, 0, 10, H); return c; }
function banner() { const W = 1024, H = 200, [c, g] = cv(W, H); g.fillStyle = '#c8302a'; g.fillRect(0, 0, W, H); g.fillStyle = '#f2c230'; g.fillRect(0, 0, W, 16); g.fillRect(0, H - 16, W, 16);
  g.fillStyle = '#ffffff'; g.font = 'bold 120px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GO HAWKS!', W / 2, H / 2 + 6); return c; }
function eyeChart() { const W = 240, H = 400, [c, g] = cv(W, H); g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1e22'; g.textAlign = 'center';
  ['E', 'F P', 'T O Z', 'L P E D', 'P E C F D', 'E D F C Z P'].forEach((s, i) => { g.font = `bold ${90 - i * 14}px Arial`; g.fillText(s, W / 2, 80 + i * 58); }); return c; }
function fieldView() { const W = 512, H = 384, [c, g] = cv(W, H); const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#7ab4ea'); s.addColorStop(0.55, '#cfe6f6'); g.fillStyle = s; g.fillRect(0, 0, W, H);
  g.fillStyle = '#5a9a3a'; g.fillRect(0, H * 0.6, W, H * 0.4); g.fillStyle = '#ffffff'; g.fillRect(0, H * 0.75, W, 3); g.fillRect(W * 0.3, H * 0.6, 3, H * 0.4);
  g.fillStyle = '#2e6a2a'; for (let k = 0; k < 10; k++) { g.beginPath(); g.arc(k * 60 + 10, H * 0.58, 34, 0, 7); g.fill(); } return c; }
const viewM = (k: string, f: () => HTMLCanvasElement) => mat('sview:' + k, () => new THREE.MeshBasicMaterial({map: ctx('sview' + k, f), fog: false}));

// ------------------------------------------------------------------ CLASSROOM
/** desk grid: cols x, rows z; LEO = col 2, row 2; EMMA right in front of him */
export const CLASS = {w: 8.4, d: 7.4, h: 3.0, cols: [-2.7, -0.9, 0.9, 2.7], rows: [-1.6, -0.3, 1.0, 2.3], leo: [0.9, 0, 1.0] as V3, emma: [0.9, 0, -0.3] as V3,
  vent: [0.9, 3.0, 0.7] as V3, board: [0, 1.55, -3.68] as V3, teacher: [-2.6, 0, -2.75] as V3, door: [-4.2, 0, 2.6] as V3};
/** a student desk + chair: p = the seat, the desktop in front (toward -z for ry 0... the student faces -z: pass ry = PI for +z-facing frames) */
export const SchoolDesk: React.FC<{p: V3; col?: string; books?: number}> = ({p, col = '#3a6ad8', books = 0}) => <group position={p}>
  {/* chair (the sitter faces -z) */}
  <Bx s={[0.42, 0.04, 0.4]} p={[0, 0.44, 0.02]} m={std(col, 0.5)} /><Bx s={[0.42, 0.36, 0.035]} p={[0, 0.7, 0.22]} m={std(col, 0.5)} />
  {[[-0.18, -0.15], [0.18, -0.15], [-0.18, 0.2], [0.18, 0.2]].map(([x, z], i) => <Cy key={i} r={0.012} h={0.44} p={[x, 0.22, z]} m={std('#9aa0a8', 0.3, 0.8)} seg={8} />)}
  {/* desk */}
  <Bx s={[0.7, 0.03, 0.48]} p={[0, 0.72, -0.5]} m={std('#d8c8a8', 0.55)} /><Bx s={[0.66, 0.12, 0.42]} p={[0, 0.64, -0.5]} m={std('#6a6e76', 0.4, 0.5)} />
  {[[-0.31, -0.7], [0.31, -0.7], [-0.31, -0.3], [0.31, -0.3]].map(([x, z], i) => <Cy key={'d' + i} r={0.014} h={0.58} p={[x, 0.29, z]} m={std('#9aa0a8', 0.3, 0.8)} seg={8} />)}
  {books > 0 && <><Bx s={[0.22, 0.03, 0.3]} p={[-0.15, 0.75, -0.5]} m={std(['#c8302a', '#2a9a6a', '#e8a020'][books % 3], 0.6)} ry={0.2} /><Bx s={[0.18, 0.004, 0.24]} p={[0.15, 0.737, -0.48]} m={std('#fbfbf6', 0.8)} ry={-0.1} /></>}
</group>;
export const ClassRoom: React.FC<{vent?: number; t?: number}> = ({vent = 0, t = 0}) => { const {w, d, h} = CLASS;
  return <group position={SHR.cls as unknown as V3}>
    <Shell w={w} d={d} h={h} wall={texM('cw', () => paint('#e8e2cc', 11), 2, 1, 0.9)} floor={texM('cf', () => tiles('#d8d2c4', '#c8c0ae', 8, 'rgba(120,110,90,0.3)'), 4, 4, 0.5)}
      wins={[{wall: 'e', c: -1.6, y0: 1.0, y1: 2.5, w: 1.7, view: 'day', frame: '#f6f4ee', blinds: 0.15}, {wall: 'e', c: 1.0, y0: 1.0, y1: 2.5, w: 1.7, view: 'day', frame: '#f6f4ee', blinds: 0.15}]}
      base="#6a6e76" trim="#f6f4ee" />
    {[-1.6, 1.0].map((c) => <mesh key={c} position={[w / 2 + 1.6, 1.6, -c]} rotation-y={-PI / 2} material={viewM('field', fieldView)}><planeGeometry args={[4.4, 3.2]} /></mesh>)}
    {/* the whiteboard, the tray, markers; the clock; the flag; posters */}
    <Bx s={[4.2, 1.3, 0.04]} p={[0, 1.6, -d / 2 + 0.03]} m={std('#c8ccd0', 0.3, 0.7)} cast={false} />
    <Pic k="board" f={board} w={4.0} h={1.15} p={[0, 1.6, -d / 2 + 0.055]} rough={0.25} />
    <Bx s={[4.0, 0.04, 0.1]} p={[0, 0.93, -d / 2 + 0.08]} m={std('#c8ccd0', 0.3, 0.7)} />{['#c8302a', '#2a4ab8', '#1e7a3a'].map((c, i) => <Bx key={c} s={[0.12, 0.02, 0.02]} p={[-1.2 + i * 0.2, 0.96, -d / 2 + 0.08]} m={std(c, 0.5)} />)}
    <Cy r={0.2} h={0.05} p={[0, 2.62, -d / 2 + 0.03]} m={std('#1e1e22', 0.4)} rx={PI / 2} seg={28} /><mesh position={[0, 2.62, -d / 2 + 0.06]} material={picM('clock', clockTex, 0.4)}><circleGeometry args={[0.18, 32]} /></mesh>
    <group position={[3.4, 0, -d / 2 + 0.5]}><Cy r={0.015} h={2.2} p={[0, 1.1, 0]} m={std('#c8a050', 0.3, 0.8)} seg={8} /><Sp r={0.035} p={[0, 2.23, 0]} m={std('#c8a050', 0.3, 0.8)} />
      <mesh position={[-0.27, 1.9, 0]} material={picM('flag', flagTex, 0.85)}><planeGeometry args={[0.52, 0.3, 8, 1]} /></mesh>
      <Cy r={0.16} h={0.06} p={[0, 0.03, 0]} m={std('#2a2a2e', 0.5)} /></group>
    {[0, 1, 2, 4].map((k, i) => <Pic key={k} k={'post' + k} f={() => poster(k)} w={0.5} h={0.66} p={[-w / 2 + 0.02, 1.75, -2.2 + i * 1.3]} ry={PI / 2} />)}
    <Pic k="post3" f={() => poster(3)} w={0.6} h={0.8} p={[-3.0, 1.7, d / 2 - 0.02]} ry={PI} />
    {/* teacher's desk + chair, an apple, a mug, papers */}
    <group position={CLASS.teacher}><Bx s={[1.5, 0.05, 0.75]} p={[0, 0.76, 0]} m={std('#8a5a34', 0.55)} /><Bx s={[1.44, 0.7, 0.04]} p={[0, 0.38, 0.34]} m={std('#7a4a28', 0.6)} />
      {[-0.7, 0.7].map((x) => <Bx key={x} s={[0.05, 0.74, 0.7]} p={[x, 0.37, 0]} m={std('#7a4a28', 0.6)} />)}<Sp r={0.05} p={[0.4, 0.83, 0.1]} m={std('#c8202a', 0.35)} />
      <Cy r={0.04} h={0.1} p={[-0.4, 0.84, 0.05]} m={std('#f2f0ea', 0.3)} /><Bx s={[0.3, 0.03, 0.22]} p={[0, 0.8, 0.0]} m={std('#fbfbf6', 0.8)} ry={0.15} /><Chair p={[0, 0, -0.6]} ry={0} col="#2a2a30" /></group>
    {/* 16 desks */}
    {CLASS.cols.map((x, i) => CLASS.rows.map((z, j) => <SchoolDesk key={i + '-' + j} p={[x, 0, z]} col={['#3a6ad8', '#e8a020', '#2a9a6a', '#c8302a'][(i + j) % 4]} books={(i * 3 + j) % 4} />))}
    {/* the AC vent over Leo: louvres open with `vent` */}
    <group position={CLASS.vent}><Bx s={[0.62, 0.04, 0.62]} p={[0, -0.02, 0]} m={std('#e8e8e4', 0.5)} cast={false} /><Bx s={[0.5, 0.01, 0.5]} p={[0, -0.04, 0]} m={std('#2a2a2e', 0.8)} cast={false} />
      {[-0.18, -0.06, 0.06, 0.18].map((z) => <Bx key={z} s={[0.48, 0.012, 0.1]} p={[0, -0.05, z]} rx={0.2 + 0.9 * vent + 0.05 * Math.sin(t * 30) * vent} m={std('#f2f2ee', 0.5)} cast={false} />)}</group>
    {/* ceiling light panels + daylight */}
    {[[-2, -1.5], [2, -1.5], [-2, 1.5], [2, 1.5]].map(([x, z], i) => <Bx key={'l' + i} s={[1.2, 0.03, 0.6]} p={[x, h - 0.02, z]} m={glowM('#fbfaf2', 1.2)} cast={false} />)}
    <pointLight position={[-1.6, h - 0.4, -1.2]} intensity={5} distance={9} decay={1.2} color="#fffaf0" /><pointLight position={[1.6, h - 0.4, 1.6]} intensity={5} distance={9} decay={1.2} color="#fffaf0" />
    <SpotAt p={[w / 2 + 3, 3.6, -0.3]} at={[0.5, 0, 0.2]} i={60} angle={0.6} pen={0.6} dist={14} col="#fff2d8" />
  </group>; };

// ------------------------------------------------------------------ HALLWAY
export const HALL = {w: 18, d: 3.8, h: 3.0};
export const Hallway: React.FC = () => { const {w, d, h} = HALL, n = Math.floor((w - 2) / 0.42);
  return <group position={SHR.hall as unknown as V3}>
    <Shell w={w} d={d} h={h} wall={texM('hw', () => paint('#eef0ea', 13), 4, 1, 0.9)} floor={texM('hf', () => tiles('#f2f0ea', '#2a4a8a', 4, 'rgba(0,0,0,0.12)'), 9, 2, 0.35)} base="#3a3e46" trim="#f6f4ee" />
    {/* lockers both sides (blue north, red south), a door gap at x = -3 and 4 */}
    {[-1, 1].map((side) => Array.from({length: n}, (_, i) => { const x = -w / 2 + 1 + i * 0.42 + 0.21; if (Math.abs(x + 3) < 0.7 || Math.abs(x - 4) < 0.7) return null;
      return <group key={side + ':' + i} position={[x, 0, side * (d / 2 - 0.22)]} rotation-y={side < 0 ? 0 : PI}><Bx s={[0.4, 1.8, 0.4]} p={[0, 1.0, 0]} m={std('#5a5e66', 0.5, 0.4)} />
        <Pic k={'lk' + side} f={() => locker(side < 0 ? '#2a5ab8' : '#b83a32')} w={0.38} h={1.76} p={[0, 1.0, 0.205]} rough={0.4} /></group>; }))}
    {[-3, 4].map((x, i) => <group key={'d' + x}><Bx s={[1.0, 2.2, 0.05]} p={[x, 1.1, (i ? 1 : -1) * (d / 2 - 0.03)]} m={std('#8a5a34', 0.6)} />
      <Bx s={[0.3, 0.4, 0.06]} p={[x, 1.55, (i ? 1 : -1) * (d / 2 - 0.035)]} m={std('#cfe0ea', 0.1, 0.3)} /></group>)}
    <Pic k="banner" f={banner} w={3.2} h={0.62} p={[0.5, 2.55, -d / 2 + 0.02]} />
    {/* the trophy case at the west end */}
    <group position={[-w / 2 + 0.3, 0, 0]} rotation-y={PI / 2}><Bx s={[2.0, 1.9, 0.4]} p={[0, 1.05, 0]} m={std('#6a4428', 0.6)} /><Bx s={[1.9, 1.5, 0.02]} p={[0, 1.15, 0.21]} m={std('#d8e8f0', 0.05, 0.2)} />
      {[-0.6, -0.2, 0.2, 0.6].map((x, i) => <group key={x}><Cy r={0.06} r2={0.03} h={0.2} p={[x, 1.4 - (i % 2) * 0.5, 0.05]} m={std('#e8c040', 0.25, 0.9)} /><Bx s={[0.12, 0.06, 0.12]} p={[x, 1.27 - (i % 2) * 0.5, 0.05]} m={std('#2a2a2e', 0.5)} /></group>)}</group>
    {/* ceiling light panels */}
    {Array.from({length: 7}, (_, i) => <Bx key={'cl' + i} s={[1.1, 0.03, 0.55]} p={[-w / 2 + 1.6 + i * 2.5, h - 0.02, 0]} m={glowM('#fbfaf2', 1.3)} cast={false} />)}
    {[-6, 0, 6].map((x) => <pointLight key={x} position={[x, h - 0.4, 0]} intensity={6} distance={9} decay={1.2} color="#fffaf0" />)}
  </group>; };

// ------------------------------------------------------------------ NURSE
export const NURSE = {w: 5.2, d: 4.6, h: 2.7, cotL: [-1.0, 0, -0.9] as V3, cotR: [1.0, 0, -0.9] as V3};
/** a nurse's cot (head toward -z), mattress top at 0.62 */
export const Cot: React.FC<{p: V3}> = ({p}) => <group position={p}>
  <Bx s={[0.82, 0.08, 1.95]} p={[0, 0.5, 0]} m={std('#c8ccd0', 0.35, 0.6)} />{[[-0.38, -0.92], [0.38, -0.92], [-0.38, 0.92], [0.38, 0.92]].map(([x, z], i) => <Cy key={i} r={0.02} h={0.5} p={[x, 0.25, z]} m={std('#c8ccd0', 0.3, 0.7)} seg={8} />)}
  <Bx s={[0.8, 0.1, 1.9]} p={[0, 0.58, 0]} m={std('#eaf2f4', 0.9)} /><Bx s={[0.82, 0.02, 1.4]} p={[0, 0.635, 0.25]} m={std('#f6f6f2', 0.95)} />
  <Bx s={[0.6, 0.1, 0.32]} p={[0, 0.68, -0.72]} m={std('#ffffff', 1)} /><Bx s={[0.84, 0.6, 0.04]} p={[0, 0.8, -0.98]} m={std('#c8ccd0', 0.35, 0.6)} /></group>;
export const NurseRoom: React.FC = () => { const {w, d, h} = NURSE;
  return <group position={SHR.nurse as unknown as V3}>
    <Shell w={w} d={d} h={h} wall={texM('nw', () => paint('#dff0ee', 17), 2, 1, 0.9)} floor={texM('nf', () => tiles('#eef2f2', '#dfe6e8', 6, 'rgba(120,130,140,0.25)'), 3, 3, 0.4)}
      wins={[{wall: 'e', c: 0.2, y0: 1.0, y1: 2.2, w: 1.3, view: 'day', frame: '#f6f4ee', blinds: 0.3}]} base="#8aa8a8" trim="#f6f4ee" />
    <mesh position={[w / 2 + 1.25, 1.6, -0.2]} rotation-y={-PI / 2} material={viewM('field', fieldView)}><planeGeometry args={[4.0, 3.0]} /></mesh>
    <Cot p={NURSE.cotL} /><Cot p={NURSE.cotR} />
    {/* curtain rail + a half-drawn curtain between the cots */}
    <Cy r={0.012} h={2.2} p={[0, 2.25, -0.9]} m={std('#c8ccd0', 0.3, 0.8)} rx={PI / 2} seg={8} />
    <Bx s={[0.03, 1.6, 0.8]} p={[0, 1.45, -1.55]} m={std('#a8d8d0', 0.95)} />
    <Pic k="eye" f={eyeChart} w={0.42} h={0.7} p={[-w / 2 + 0.02, 1.6, 0.8]} ry={PI / 2} />
    {/* cabinet with a red cross, a desk, a scale, the jar of lollipops */}
    <group position={[-1.6, 0, d / 2 - 0.4]} rotation-y={PI}><Bx s={[1.1, 0.8, 0.45]} p={[0, 0.4, 0]} m={std('#f2f2ee', 0.5)} /><Bx s={[0.9, 0.9, 0.3]} p={[0, 1.65, -0.06]} m={std('#f2f2ee', 0.5)} />
      <Bx s={[0.22, 0.06, 0.01]} p={[0, 1.7, 0.095]} m={std('#d8202a', 0.5)} /><Bx s={[0.06, 0.22, 0.01]} p={[0, 1.7, 0.096]} m={std('#d8202a', 0.5)} />
      <Cy r={0.08} h={0.18} p={[0.3, 0.89, 0]} m={std('#e8f2f8', 0.05)} />{[0, 1, 2, 3, 4].map((k) => <Sp key={k} r={0.025} p={[0.27 + (k % 3) * 0.03, 0.96 + Math.floor(k / 3) * 0.03, -0.02 + (k % 2) * 0.03]} m={std(['#e84a4a', '#f2c230', '#3ab84a', '#3a8ae8', '#e84ab8'][k], 0.3)} />)}</group>
    <group position={[1.9, 0, 1.4]}><Bx s={[0.36, 0.06, 0.36]} p={[0, 0.03, 0]} m={std('#e8e8e4', 0.4)} /><Cy r={0.02} h={1.3} p={[0, 0.7, -0.15]} m={std('#c8ccd0', 0.3, 0.8)} seg={8} /><Bx s={[0.2, 0.12, 0.04]} p={[0, 1.35, -0.15]} m={std('#2a2a2e', 0.4)} /></group>
    <Frame p={[w / 2 - 0.02, 1.7, 1.3]} ry={-PI / 2} w={0.4} h={0.5} seed={8} tex="poster" />
    <Bx s={[1.0, 0.03, 0.5]} p={[0, h - 0.02, 0.3]} m={glowM('#fbfaf2', 1.2)} cast={false} />
    <pointLight position={[0, h - 0.4, 0.3]} intensity={5} distance={8} decay={1.2} color="#fffaf0" />
    <SpotAt p={[w / 2 + 3, 3.2, -0.2]} at={[0, 0, -0.6]} i={45} angle={0.6} pen={0.6} dist={12} col="#fff2d8" />
  </group>; };
