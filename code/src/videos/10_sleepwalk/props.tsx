// 10 SLEEPWALK TOWN props: the baker's bread tray, Mrs Kim's cane, the mailman's bag + letter, the town-rule sign, the classroom.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {V3} from './places';

const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const M = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.6, ...o});

/** a baking tray with six loaves (local: centre of the tray at p, long side along x) */
export const BreadTray: React.FC<{p: V3; ry?: number; rx?: number}> = ({p, ry = 0, rx = 0}) => {
  const m = useMemo(() => ({tray: M('#9aa0a8', {metalness: 0.7, roughness: 0.35}), crust: M('#c8843a', {roughness: 0.7}), top: M('#a8622a', {roughness: 0.7})}), []);
  return <group position={p} rotation={[rx, ry, 0]}>
    <mesh material={m.tray} castShadow receiveShadow><boxGeometry args={[0.62, 0.025, 0.42]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} material={m.tray} position={[0, 0.025, s * 0.205]}><boxGeometry args={[0.62, 0.05, 0.012]} /></mesh>)}
    {[0, 1, 2].flatMap((i) => [-1, 1].map((s) => <group key={i + '' + s} position={[-0.2 + i * 0.2, 0.06, s * 0.1]} rotation-y={0.15 * s}>
      <mesh material={m.crust} scale={[0.085, 0.055, 0.075]} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>
      {[-0.04, 0, 0.04].map((dx) => <mesh key={dx} material={m.top} position={[dx, 0.048, 0]} rotation-z={0.5}><boxGeometry args={[0.008, 0.012, 0.09]} /></mesh>)}</group>))}
  </group>;
};
/** a wooden cane leaning (hook at the top) */
export const Cane: React.FC<{p: V3; ry?: number; lean?: number}> = ({p, ry = 0, lean = 0.22}) => {
  const m = useMemo(() => M('#5a3a22', {roughness: 0.45}), []);
  return <group position={p} rotation={[0, ry, 0]}><group rotation-z={lean}>
    <mesh material={m} position={[0, 0.44, 0]} castShadow><cylinderGeometry args={[0.014, 0.016, 0.88, 10]} /></mesh>
    <mesh material={m} position={[0.055, 0.88, 0]} rotation-x={Math.PI / 2} castShadow><torusGeometry args={[0.055, 0.014, 8, 16, Math.PI]} /></mesh>
    <mesh position={[0, 0.01, 0]}><cylinderGeometry args={[0.018, 0.018, 0.02, 10]} /><meshStandardMaterial color="#1a1a1a" /></mesh></group></group>;
};
function letterTex() {
  const [c, g] = cv(256, 160); g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, 256, 160); g.strokeStyle = '#c8b89a'; g.lineWidth = 4; g.strokeRect(2, 2, 252, 156);
  g.fillStyle = '#c8402a'; g.fillRect(200, 14, 40, 46); g.fillStyle = '#2a2a3a'; g.font = '700 30px "Patrick Hand", "Comic Sans MS", cursive'; g.fillText('TO:', 34, 100);
  g.strokeStyle = '#6a6a7a'; g.lineWidth = 2; g.beginPath(); g.moveTo(90, 102); g.lineTo(220, 102); g.moveTo(90, 132); g.lineTo(220, 132); g.stroke(); return ctex(c);
}
/** an envelope (no name on it) */
export const Letter: React.FC<{p: V3; rot?: V3; s?: number}> = ({p, rot = [0, 0, 0], s = 1}) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({map: letterTex(), roughness: 0.8}), []);
  return <mesh position={p} rotation={rot} scale={s} material={m} castShadow><boxGeometry args={[0.22, 0.12, 0.004]} /></mesh>;
};
/** the mailman's bag on his hip (strap is implied): a leather satchel full of letters */
export const MailBag: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => {
  const m = useMemo(() => ({bag: M('#6a4a2a', {roughness: 0.7}), flap: M('#5a3a1e', {roughness: 0.7}), paper: M('#f4ecd8', {roughness: 0.9})}), []);
  return <group position={p} rotation-y={ry}><mesh material={m.bag} castShadow><boxGeometry args={[0.38, 0.3, 0.14]} /></mesh>
    {[-0.1, -0.03, 0.05, 0.11].map((x, i) => <mesh key={i} material={m.paper} position={[x, 0.17 + (i % 2) * 0.02, 0.0]} rotation-z={(i - 1.5) * 0.12}><boxGeometry args={[0.1, 0.07, 0.004]} /></mesh>)}
    <mesh material={m.flap} position={[0, 0.08, 0.075]} rotation-x={-0.2}><boxGeometry args={[0.39, 0.16, 0.02]} /></mesh></group>;
};
function ruleTex() {
  const [c, g] = cv(768, 512); g.fillStyle = '#f2ead2'; g.fillRect(0, 0, 768, 512); g.strokeStyle = '#1e3a2a'; g.lineWidth = 18; g.strokeRect(14, 14, 740, 484);
  g.fillStyle = '#1e3a2a'; g.textAlign = 'center'; g.font = '900 54px "Archivo Black", "Arial Black", sans-serif'; g.fillText('TOWN OF HOLLOWAY', 384, 100);
  g.font = '700 40px "Archivo Black", "Arial Black", sans-serif'; g.fillText('THE ONLY RULE:', 384, 190);
  g.fillStyle = '#b0261c'; g.font = '900 72px "Archivo Black", "Arial Black", sans-serif'; g.fillText('NEVER WAKE', 384, 300); g.fillText('A SLEEPWALKER', 384, 390);
  g.fillStyle = '#1e3a2a'; g.font = '600 30px sans-serif'; g.fillText('BY ORDER OF THE TOWN COUNCIL', 384, 460); return ctex(c);
}
/** the town-rule sign on two posts (faces +z at ry 0) */
export const RuleSign: React.FC<{p: V3; ry?: number; light?: number}> = ({p, ry = 0, light = 1}) => {
  const m = useMemo(() => ({face: new THREE.MeshStandardMaterial({map: ruleTex(), roughness: 0.55}), post: M('#3a2a1a', {roughness: 0.8}), frame: M('#1e3a2a', {roughness: 0.5})}), []);
  return <group position={p} rotation-y={ry}>
    {[-0.85, 0.85].map((x) => <mesh key={x} material={m.post} position={[x, 1.1, -0.03]} castShadow><boxGeometry args={[0.1, 2.2, 0.1]} /></mesh>)}
    <mesh material={m.frame} position={[0, 1.65, -0.02]} castShadow><boxGeometry args={[1.95, 1.32, 0.06]} /></mesh>
    <mesh material={m.face} position={[0, 1.65, 0.015]}><planeGeometry args={[1.8, 1.2]} /></mesh>
    <pointLight position={[0, 2.6, 0.9]} intensity={4 * light} distance={4} decay={1.6} color="#ffe0b0" />
  </group>;
};

// ---------------------------------------------------------------- the classroom (day): CLASS_O = world origin of the room
export const CLASS_O: V3 = [0, 0, 320];
export const cw = (p: V3): V3 => [p[0] + CLASS_O[0], p[1] + CLASS_O[1], p[2] + CLASS_O[2]];
/** desks (local): 3 columns x 3 rows facing the board at -z; seat points (chair) */
export const DESKS: V3[] = (() => { const o: V3[] = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push([-2.4 + c * 2.4, 0, -1.2 + r * 1.9]); return o; })();
function boardTex() {
  const [c, g] = cv(1024, 384); g.fillStyle = '#23412e'; g.fillRect(0, 0, 1024, 384); g.fillStyle = 'rgba(255,255,255,0.06)'; for (let k = 0; k < 40; k++) g.fillRect(Math.random() * 1024, Math.random() * 384, 80, 2);
  g.fillStyle = '#f4f2e8'; g.font = '600 46px "Patrick Hand", "Comic Sans MS", cursive'; g.fillText('Spelling test - Friday', 40, 70); g.fillText('7 x 8 = 56', 40, 140);
  g.save(); g.translate(560, 120); g.rotate(-0.08); g.fillStyle = '#f2d24a'; g.font = '700 76px "Patrick Hand", "Comic Sans MS", cursive'; g.fillText('ZOMBIE KAI', 0, 60); g.restore();
  g.strokeStyle = '#f2d24a'; g.lineWidth = 6; g.beginPath(); g.arc(760, 270, 60, 0, 7); g.stroke();   // a zombie doodle: round face, X eyes, bags, zigzag mouth
  for (const x of [735, 785]) { g.beginPath(); g.moveTo(x - 12, 250); g.lineTo(x + 12, 270); g.moveTo(x + 12, 250); g.lineTo(x - 12, 270); g.stroke(); g.beginPath(); g.arc(x, 285, 12, 0, Math.PI); g.stroke(); }
  g.beginPath(); g.moveTo(730, 305); for (let k = 0; k < 6; k++) g.lineTo(740 + k * 10, k % 2 ? 300 : 312); g.stroke();
  g.fillStyle = '#f4f2e8'; g.font = '600 36px "Patrick Hand", "Comic Sans MS", cursive'; g.fillText('zzz? never!', 860, 220); return ctex(c);
}
export const Classroom: React.FC = () => {
  const o = useMemo(() => {
    const g = new THREE.Group(), add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, ry = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.rotation.y = ry; q.castShadow = q.receiveShadow = true; g.add(q); return q; };
    const B = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
    const floor = M('#c8a070', {roughness: 0.5}), wall = M('#e8e0c8', {roughness: 0.9}), low = M('#7a9ab0', {roughness: 0.8}), wood = M('#b07a48', {roughness: 0.55}), metal = M('#4a5058', {metalness: 0.6, roughness: 0.4});
    const sky = new THREE.MeshStandardMaterial({color: '#cfe6ff', emissive: '#bfe0ff', emissiveIntensity: 1.1, roughness: 0.1});
    add(B(10, 0.1, 9), floor, 0, -0.05, 0.5); add(B(10, 0.1, 9), M('#f4f2ea'), 0, 3.25, 0.5);
    add(B(10, 3.2, 0.15), wall, 0, 1.6, -3.9); add(B(10, 3.2, 0.15), wall, 0, 1.6, 4.9); add(B(0.15, 3.2, 9), wall, -5, 1.6, 0.5);
    add(B(0.15, 1.0, 9), low, -4.92, 0.5, 0.5);
    // windows on the +x wall (bright day)
    for (const z of [-2.2, 0.6, 3.4]) { add(B(0.1, 1.7, 2.0), sky, 5.0, 1.9, z); add(B(0.16, 0.1, 2.1), wall, 5.0, 1.0, z); }
    for (const [z0, z1] of [[-3.9, -3.2], [-1.2, -0.4], [1.6, 2.4], [4.4, 4.9]]) add(B(0.15, 3.2, z1 - z0), wall, 5.0, 1.6, (z0 + z1) / 2);
    add(B(0.15, 1.05, 9), wall, 5.0, 0.42, 0.5); add(B(0.15, 0.5, 9), wall, 5.0, 3.0, 0.5);
    // the board + teacher's desk
    add(B(5.2, 1.9, 0.06), new THREE.MeshStandardMaterial({map: boardTex(), roughness: 0.85}), 0, 1.75, -3.8); add(B(5.4, 0.08, 0.14), wood, 0, 0.78, -3.76);
    add(B(1.6, 0.75, 0.7), wood, 3.2, 0.375, -2.9);
    // pupils' desks + chairs
    for (const [x, , z] of DESKS) { add(B(0.9, 0.05, 0.55), wood, x, 0.72, z - 0.45); for (const dx of [-0.4, 0.4]) for (const dz of [-0.2, 0.2]) add(B(0.04, 0.7, 0.04), metal, x + dx, 0.35, z - 0.45 + dz);
      add(B(0.44, 0.04, 0.42), wood, x, 0.45, z + 0.1); add(B(0.44, 0.4, 0.04), wood, x, 0.68, z + 0.32); for (const dx of [-0.19, 0.19]) for (const dz of [-0.08, 0.28]) add(B(0.03, 0.45, 0.03), metal, x + dx, 0.22, z + dz); }
    // posters + a clock
    for (const [x, c] of [[-3.8, '#e0a030'], [-2.6, '#4aa870'], [3.4, '#e05a8a']] as [number, string][]) add(B(0.8, 1.0, 0.02), M(c), x, 2.0, -3.82);
    add(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 24), M('#f4f0e4'), -4.9, 2.6, 0.5).rotation.z = Math.PI / 2;
    g.position.set(...CLASS_O); return g;
  }, []);
  return <><primitive object={o} />
    <pointLight position={cw([1, 2.9, 0])} intensity={18} distance={12} decay={1.3} color="#fff4e0" />
    <pointLight position={cw([4.2, 2.0, 0.6])} intensity={22} distance={9} decay={1.3} color="#dcecff" /></>;
};
