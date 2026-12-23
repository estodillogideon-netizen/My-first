// ENGINE kit weather/rooms (2026-12-23, 23_weather): the small sets far from town.
//  BARB (7000) the barber shop - checker floor, mint walls, two red chairs, a barber pole, posters, bright ceiling panels.
//  YOGA (7100) the yoga studio - pale wood floor, big bright windows, plants, a row of mats.
//  DMV  (7200) the D.M.V. - beige walls, three service windows, NOW SERVING sign, ticket machine, queue ropes, plastic chairs (it is under water:
//              bubbles, drifting papers, fish, god rays - the light/fog comes from the 'wmwater' look).
//  BINGO(7300) the senior centre bingo hall - wood panels, long tables, a stage with the ball cage, a TV on the wall.
//  CAN  (9000) CANADA - a snowy field, snowy pines, WELCOME TO CANADA sign, a moose, a red mailbox, one deep snowdrift.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {std, glowM, mat, Bx, Cy} from '../searchhistory/rooms';
import {SalonChair, QueueRope} from '../tuesday/props2';
import {softTex, hash} from './fx';
import {Board, FlatTV, Moose, wtex} from './props';
type V3 = [number, number, number];
const PI = Math.PI;
export const BARB: V3 = [7000, 0, 0], YOGA: V3 = [7100, 0, 0], DMV: V3 = [7200, 0, 0], BINGO: V3 = [7300, 0, 0], CAN: V3 = [9000, 0, 0];
export const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
const ctex = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };
const tm = (k: string, f: () => HTMLCanvasElement, rx: number, ry: number, rough = 0.7) => mat('wr:' + k + rx + ry, () => new THREE.MeshStandardMaterial({map: ctex(f(), rx, ry), roughness: rough}));
function checker() { const [c, g] = cv(256, 256); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#1e1e22' : '#f2f0ea'; g.fillRect(x * 64, y * 64, 64, 64); } return c; }
function planks(base: string, line: string) { const [c, g] = cv(512, 512); g.fillStyle = base; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 32) { g.fillStyle = line; g.fillRect(0, y, 512, 2); for (let x = (y / 32) % 2 * 96; x < 512; x += 192) g.fillRect(x, y, 2, 32);
    for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(0,0,0,0.05)'; g.fillRect((k * 83 + y * 3) % 512, y + 8 + (k % 3) * 6, 70, 2); } } return c; }
function lino() { const [c, g] = cv(256, 256); g.fillStyle = '#9aa4ac'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${k % 2 ? 255 : 40},${k % 2 ? 255 : 50},${k % 2 ? 255 : 60},0.08)`; g.fillRect((k * 97) % 256, (k * 53) % 256, 3, 2); }
  g.strokeStyle = 'rgba(60,70,80,0.35)'; g.lineWidth = 2; g.strokeRect(0, 0, 256, 256); return c; }
function panels() { const [c, g] = cv(512, 256); g.fillStyle = '#8a5a34'; g.fillRect(0, 0, 512, 256); for (let x = 0; x < 512; x += 64) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, 0, 3, 256); g.fillStyle = 'rgba(255,220,170,0.08)'; g.fillRect(x + 8, 0, 20, 256); } return c; }
/** a box room: floor (w x d), walls h tall, open nothing (camera lives inside). wall/floor/ceiling materials */
const Shell: React.FC<{o: V3; w: number; d: number; h: number; floor: THREE.Material; wall: THREE.Material; ceil?: THREE.Material; skip?: ('n' | 's' | 'e' | 'w')[]}> = ({o, w, d, h, floor, wall, ceil, skip = []}) => <group position={o}>
  <mesh rotation-x={-PI / 2} material={floor} receiveShadow><planeGeometry args={[w, d]} /></mesh>
  <mesh rotation-x={PI / 2} position={[0, h, 0]} material={ceil ?? std('#f2f0ea', 0.9)}><planeGeometry args={[w, d]} /></mesh>
  {!skip.includes('n') && <mesh position={[0, h / 2, -d / 2]} material={wall} receiveShadow><planeGeometry args={[w, h]} /></mesh>}
  {!skip.includes('s') && <mesh position={[0, h / 2, d / 2]} rotation-y={PI} material={wall} receiveShadow><planeGeometry args={[w, h]} /></mesh>}
  {!skip.includes('w') && <mesh position={[-w / 2, h / 2, 0]} rotation-y={PI / 2} material={wall} receiveShadow><planeGeometry args={[d, h]} /></mesh>}
  {!skip.includes('e') && <mesh position={[w / 2, h / 2, 0]} rotation-y={-PI / 2} material={wall} receiveShadow><planeGeometry args={[d, h]} /></mesh>}</group>;
const Panel: React.FC<{p: V3; w?: number; d?: number; k?: number}> = ({p, w = 1.2, d = 0.6, k = 1.6}) => <mesh position={p} rotation-x={PI / 2} material={glowM('#fff8ec', k)}><planeGeometry args={[w, d]} /></mesh>;

// ------------------------------------------------------------------ barber shop
export const BarberShop: React.FC<{t?: number; shake?: number}> = ({t = 0, shake = 0}) => { const o = BARB, W = 8, D = 6, Hh = 3, jit = (i: number) => shake * 0.025 * Math.sin(t * 37 + i * 1.7);
  const wall = useMemo(() => mat('barbWall', () => { const [c, g] = cv(256, 256); g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#7ac8b0'; g.fillRect(0, 150, 256, 106); g.fillStyle = '#1e1e22'; g.fillRect(0, 146, 256, 6); return new THREE.MeshStandardMaterial({map: ctex(c, 4, 1), roughness: 0.8}); }), []);
  const poleM = useMemo(() => mat('barbPole', () => { const [c, g] = cv(128, 256); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 256); for (let k = -4; k < 8; k++) { g.fillStyle = k % 2 ? '#d8262a' : '#2a4ad8'; g.beginPath(); g.moveTo(0, k * 40); g.lineTo(128, k * 40 + 60); g.lineTo(128, k * 40 + 80); g.lineTo(0, k * 40 + 20); g.fill(); }
    return new THREE.MeshStandardMaterial({map: ctex(c, 1, 1), roughness: 0.3, emissive: '#ffffff', emissiveMap: ctex(c, 1, 1), emissiveIntensity: 0.25}); }), []);
  return <group>
    <Shell o={o} w={W} d={D} h={Hh} floor={tm('checker', checker, 4, 3, 0.35)} wall={wall} />
    {/* mirror wall (north): a long mirror over a counter, bottles, combs in blue jars */}
    <group position={at(o, 0, 0, -D / 2 + 0.3)}><Bx s={[6, 0.9, 0.5]} p={[0, 0.45, 0]} m={std('#f4f4f0', 0.4)} /><Bx s={[6.1, 0.05, 0.55]} p={[0, 0.92, 0]} m={std('#1e1e22', 0.3)} />
      <mesh position={[0, 1.8, -0.24]} material={mat('mirror', () => new THREE.MeshStandardMaterial({color: '#cfe0e8', roughness: 0.05, metalness: 0.95}))}><planeGeometry args={[5.6, 1.4]} /></mesh>
      {Array.from({length: 10}, (_, i) => <Cy key={i} r={0.04} h={0.18 + (i % 3) * 0.05} p={[-2.6 + i * 0.55 + jit(i), 1.03 + (i % 3) * 0.025 + Math.abs(jit(i + 5)), 0.05 + jit(i + 9)]} rz={jit(i + 3) * 6} m={std(['#2a8ac8', '#e8c040', '#3aa87a', '#c83a4a'][i % 4], 0.2)} />)}</group>
    <SalonChair p={at(o, 1.4, 0, -1.2)} ry={PI} />
    {/* waiting bench + magazines, the pole by the window, framed haircut posters */}
    <Bx s={[2.4, 0.45, 0.5]} p={at(o, 0, 0.225, D / 2 - 0.5)} m={std('#c8283a', 0.5)} />
    <group position={at(o, W / 2 - 0.25, 1.6, D / 2 - 0.6)}><Cy r={0.09} h={1.0} p={[0, 0, 0]} m={poleM} seg={20} /><Cy r={0.11} h={0.1} p={[0, 0.55, 0]} m={std('#d8dce0', 0.2, 0.9)} /><Cy r={0.11} h={0.1} p={[0, -0.55, 0]} m={std('#d8dce0', 0.2, 0.9)} /></group>
    {[-2.5, -0.8, 0.9, 2.6].map((x, i) => <Board key={x} p={at(o, x + jit(i + 20), 2.1, D / 2 - 0.02)} ry={PI} w={0.7} h={0.5} lines={[['FLAT TOP', 'THE FADE', 'BUZZ CUT', 'CLASSIC'][i], '$' + (12 + i * 3)]} bg={['#f4e8c8', '#e8f4f0', '#f4e0e0', '#e0e8f4'][i]} border="#1e1e22" />)}
    <Board p={at(o, -W / 2 + 0.02, 2.2, 0)} ry={PI / 2} w={1.6} h={0.5} lines={['SUNNY SHORES BARBER']} bg="#1e1e22" fg="#f2c230" />
    {[-2, 0, 2].map((x) => <Panel key={x} p={at(o, x, Hh - 0.01, -0.5)} w={1.4} d={0.5} />)}
    <pointLight position={at(o, 0, 2.6, -0.5)} intensity={10} distance={9} decay={1.3} color="#fff6ea" /><pointLight position={at(o, 0, 2.4, 2)} intensity={6} distance={8} decay={1.3} color="#fff2e4" />
  </group>; };

// ------------------------------------------------------------------ yoga studio
export const YogaStudio: React.FC = () => { const o = YOGA, W = 12, D = 10.4, Hh = 3.8;
  const winM = useMemo(() => mat('yogaWin', () => { const [c, g] = cv(256, 256), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#9ac8f0'); gr.addColorStop(1, '#e8f4fc'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#6aa84a'; g.beginPath(); g.moveTo(0, 200); for (let x = 0; x <= 256; x += 32) g.lineTo(x, 180 + Math.sin(x * 0.05) * 14); g.lineTo(256, 256); g.lineTo(0, 256); g.fill(); const t = ctex(c, 1, 1); return new THREE.MeshStandardMaterial({map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 1.1}); }), []);
  return <group>
    <Shell o={o} w={W} d={D} h={Hh} floor={tm('ywood', () => planks('#d8b48a', '#b8946a'), 3, 3, 0.45)} wall={std('#f4efe6', 0.9)} />
    {/* windows along the north wall */}
    {[-4.2, -1.4, 1.4, 4.2].map((x) => <group key={x} position={at(o, x, 1.85, -D / 2 + 0.02)}><mesh material={winM}><planeGeometry args={[1.9, 2.2]} /></mesh><Bx s={[2.0, 0.08, 0.06]} p={[0, 1.12, 0.02]} m={std('#f4f4f0', 0.5)} /><Bx s={[2.0, 0.08, 0.06]} p={[0, -1.12, 0.02]} m={std('#f4f4f0', 0.5)} /><Bx s={[0.06, 2.2, 0.06]} p={[0, 0, 0.02]} m={std('#f4f4f0', 0.5)} /></group>)}
    {/* plants in pots, a mirror on the west wall, a sign */}
    {[[-5.4, -4.6], [5.4, -4.6], [-5.4, 4.6], [5.4, 4.6], [-5.4, 0], [5.4, 0]].map(([x, z], i) => <group key={i} position={at(o, x, 0, z)}><Cy r={0.22} r2={0.17} h={0.4} p={[0, 0.2, 0]} m={std('#f4f0e8', 0.6)} />
      {Array.from({length: 9}, (_, k) => <mesh key={k} position={[Math.cos(k * 2.4) * 0.12, 0.7 + (k % 3) * 0.15, Math.sin(k * 2.4) * 0.12]} rotation={[Math.cos(k) * 0.5, k, Math.sin(k) * 0.5]} material={std('#3a8a3a', 0.6)}><sphereGeometry args={[0.16, 8, 6]} /></mesh>)}</group>)}
    <Board p={at(o, 0, 3.0, -D / 2 + 0.03)} w={2.6} h={0.42} lines={['NAMASTE, SUNNY SHORES']} bg="#f4efe6" fg="#6a8a5a" />
    {[-3, 0, 3].map((x) => [-2.5, 1.5].map((z) => <Panel key={x + ',' + z} p={at(o, x, Hh - 0.01, z)} w={1.6} d={0.6} k={1.3} />))}
    <pointLight position={at(o, 0, 3.3, -1.5)} intensity={12} distance={14} decay={1.2} color="#fff8f0" /><pointLight position={at(o, 0, 3.0, 3)} intensity={8} distance={12} decay={1.3} color="#f4f8ff" />
  </group>; };
/** a yoga mat (origin centre), colour */
export const Mat: React.FC<{p: V3; ry?: number; col: string}> = ({p, ry = 0, col}) => <Bx s={[0.62, 0.012, 1.75]} p={[p[0], p[1] + 0.006, p[2]]} ry={ry} m={std(col, 0.7)} />;

// ------------------------------------------------------------------ the DMV (under water)
export const Dmv: React.FC<{t: number; serving?: string}> = ({t, serving = '001'}) => { const o = DMV, W = 12, D = 9, Hh = 3.2;
  const wall = useMemo(() => mat('dmvWall', () => { const [c, g] = cv(256, 256); g.fillStyle = '#e4dcc4'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#8a9aa8'; g.fillRect(0, 180, 256, 76); g.fillStyle = '#5a6a78'; g.fillRect(0, 176, 256, 6); return new THREE.MeshStandardMaterial({map: ctex(c, 5, 1), roughness: 0.85}); }), []);
  const sign = useMemo(() => mat('dmvServe' + serving, () => { const [c, g] = cv(512, 160); g.fillStyle = '#0a0a0a'; g.fillRect(0, 0, 512, 160); g.fillStyle = '#ff3a1a'; g.font = 'bold 48px monospace'; g.textAlign = 'center'; g.fillText('NOW SERVING', 256, 60); g.font = 'bold 76px monospace'; g.fillText(serving, 256, 138); const tx = ctex(c, 1, 1);
    return new THREE.MeshStandardMaterial({map: tx, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 1.4}); }), [serving]);
  return <group>
    <Shell o={o} w={W} d={D} h={Hh} floor={tm('lino', lino, 8, 6, 0.4)} wall={wall} />
    {/* the counter with three windows */}
    <group position={at(o, 0, 0, -D / 2 + 1.2)}><Bx s={[10, 1.1, 0.8]} p={[0, 0.55, 0]} m={std('#c8bca0', 0.6)} /><Bx s={[10.1, 0.05, 0.9]} p={[0, 1.12, 0]} m={std('#8a7a5a', 0.4)} />
      {[-3.3, 0, 3.3].map((x, i) => <group key={x} position={[x, 0, 0]}><mesh position={[0, 1.75, 0.2]} material={mat('dmvGlass', () => new THREE.MeshPhysicalMaterial({color: '#cfe4ea', roughness: 0.05, transparent: true, opacity: 0.25}))}><planeGeometry args={[1.6, 1.2]} /></mesh>
        <Board p={[0, 2.55, 0.22]} w={1.1} h={0.28} lines={['WINDOW ' + (i + 1)]} bg="#2a4a8a" fg="#ffffff" /><Bx s={[0.08, 1.4, 0.1]} p={[0.84, 1.8, 0.2]} m={std('#8a7a5a', 0.5)} /></group>)}
    </group>
    <group position={at(o, 0, 2.5, -D / 2 + 0.05)}><mesh material={sign}><planeGeometry args={[1.6, 0.5]} /></mesh></group>
    <group position={at(o, 2.8, 2.45, D / 2 - 0.05)} rotation-y={PI}><Bx s={[1.7, 0.6, 0.06]} p={[0, 0, -0.04]} m={std('#1a1a1e', 0.4)} /><mesh material={sign}><planeGeometry args={[1.6, 0.5]} /></mesh></group>
    <group position={at(o, -5.2, 0, 1.2)}><Bx s={[0.35, 1.1, 0.3]} p={[0, 0.55, 0]} m={std('#c8283a', 0.4)} /><Board p={[0, 1.3, 0.16]} w={0.32} h={0.22} lines={['TAKE A', 'NUMBER']} bg="#f4f4f0" fg="#c8283a" /></group>
    <QueueRope pts={[at(o, -4.4, 0, 2.6), at(o, -1.5, 0, 2.6), at(o, 1.5, 0, 2.6), at(o, 4.2, 0, 2.6), at(o, 4.2, 0, 1.2), at(o, -4.4, 0, 1.2)]} />
    {/* plastic chairs at the back */}
    {Array.from({length: 8}, (_, i) => <group key={i} position={at(o, -3.5 + i * 1.0, 0, D / 2 - 0.8)} rotation-y={PI}><Bx s={[0.45, 0.04, 0.42]} p={[0, 0.45, 0]} m={std('#e8762a', 0.5)} /><Bx s={[0.45, 0.45, 0.04]} p={[0, 0.7, -0.2]} m={std('#e8762a', 0.5)} />
      {[-0.2, 0.2].map((x) => <Cy key={x} r={0.015} h={0.45} p={[x, 0.22, 0]} m={std('#8a8a90', 0.4, 0.7)} />)}</group>)}
    <Board p={at(o, 4.5, 2.0, -D / 2 + 0.03)} w={1.3} h={0.9} lines={['PLEASE', 'WAIT TO BE', 'CALLED']} bg="#f4f0e4" fg="#2a2a2a" border="#2a4a8a" />
    <Board p={at(o, -W / 2 + 0.03, 2.1, -1)} ry={PI / 2} w={1.4} h={0.5} lines={['D.M.V.']} bg="#2a4a8a" fg="#ffffff" />
    {[-3.5, 0, 3.5].map((x) => [-2, 1.5].map((z) => <Panel key={x + ',' + z} p={at(o, x, Hh - 0.01, z)} w={1.2} d={0.6} k={1.1} />))}
    <pointLight position={at(o, 0, 2.8, 0)} intensity={9} distance={14} decay={1.2} color="#bfe8f0" />
    <UnderWater t={t} c={at(o, 0, 0, 0)} w={W} d={D} h={Hh} />
  </group>; };
/** water life in a room: bubbles rising, papers drifting, two fish, slow god-ray planes */
export const UnderWater: React.FC<{t: number; c: V3; w: number; d: number; h: number}> = ({t, c, w, d, h}) => {
  const bub = useMemo(() => { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshPhysicalMaterial({color: '#e8f8ff', roughness: 0.05, transparent: true, opacity: 0.45, depthWrite: false}), 220); im.frustumCulled = false; return im; }, []);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();
  for (let i = 0; i < 220; i++) { const ph = (t * (0.12 + 0.1 * hash(i)) + hash(i + 1)) % 1, s = 0.01 + 0.025 * hash(i + 2);
    M.compose(P.set(c[0] + (hash(i + 3) - 0.5) * w + Math.sin(t * 2 + i) * 0.05, c[1] + ph * h, c[2] + (hash(i + 4) - 0.5) * d), Q, S.set(s, s * (ph > 0.97 ? 0 : 1), s)); bub.setMatrixAt(i, M); }
  bub.instanceMatrix.needsUpdate = true;
  const ray = useMemo(() => new THREE.MeshBasicMaterial({color: '#bff0ff', transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending}), []);
  return <group><primitive object={bub} />
    {Array.from({length: 6}, (_, i) => <mesh key={'r' + i} material={ray} position={[c[0] - w / 2 + 1 + i * (w - 2) / 5 + Math.sin(t * 0.3 + i) * 0.3, c[1] + h / 2, c[2] - d * 0.1]} rotation={[0, 0.3, 0.35]}><planeGeometry args={[0.6, h * 1.4]} /></mesh>)}
    {Array.from({length: 7}, (_, i) => { const x = c[0] + (hash(i + 30) - 0.5) * w, z = c[2] + (hash(i + 31) - 0.5) * d, y = c[1] + 1.2 + hash(i + 32) * 1.6 + Math.sin(t * 0.7 + i) * 0.15;
      return <mesh key={'p' + i} position={[x + Math.sin(t * 0.4 + i) * 0.4, y, z]} rotation={[Math.sin(t * 0.6 + i) * 0.6, t * 0.3 + i, Math.cos(t * 0.5 + i) * 0.5]} material={std('#f4f4ee', 0.8)}><planeGeometry args={[0.21, 0.28]} /></mesh>; })}
    {[0, 1, 2].map((i) => { const a = t * (0.35 + i * 0.1) + i * 2, r = 2.2 + i * 0.9, x = c[0] + Math.cos(a) * r, z = c[2] + Math.sin(a) * r * 0.6, y = c[1] + 1.6 + i * 0.35;
      return <group key={'f' + i} position={[x, y, z]} rotation-y={-a + (i % 2 ? PI : 0)}><mesh scale={[0.06, 0.1, 0.22]} material={std(['#f2a030', '#3ab8d8', '#e8402a'][i], 0.4)}><sphereGeometry args={[1, 12, 8]} /></mesh>
        <mesh position={[0, 0, -0.24]} rotation-y={Math.sin(t * 8 + i) * 0.4} material={std(['#f2a030', '#3ab8d8', '#e8402a'][i], 0.4)}><coneGeometry args={[0.07, 0.1, 4]} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[s * 0.05, 0.03, 0.12]} material={std('#0a0a0a', 0.3)}><sphereGeometry args={[0.012, 6, 4]} /></mesh>)}</group>; })}</group>;
};

// ------------------------------------------------------------------ bingo hall
export const BingoHall: React.FC = () => { const o = BINGO, W = 12, D = 9, Hh = 3.4;
  return <group>
    <Shell o={o} w={W} d={D} h={Hh} floor={tm('bwood', () => planks('#b8885a', '#8a6038'), 4, 3, 0.5)} wall={tm('panels', panels, 4, 1, 0.7)} />
    {[-2.2, 0.6, 3.4].map((z) => <group key={z} position={at(o, 0, 0, z)}><Bx s={[8, 0.05, 1.0]} p={[0, 0.76, 0]} m={std('#f4f4f0', 0.8)} /><Bx s={[8.1, 0.25, 1.05]} p={[0, 0.64, 0]} m={std('#f4f4f0', 0.9)} />
      {[-3.6, 3.6].map((x) => <Cy key={x} r={0.03} h={0.7} p={[x, 0.36, 0]} m={std('#5a5a60', 0.4, 0.6)} />)}</group>)}
    <Bx s={[5, 0.4, 1.8]} p={at(o, 0, 0.2, -D / 2 + 0.9)} m={std('#6a3a2a', 0.6)} />
    <group position={at(o, -1.2, 0.4, -D / 2 + 0.9)}><mesh position={[0, 0.5, 0]} material={mat('cage', () => new THREE.MeshStandardMaterial({color: '#e8c040', wireframe: true, metalness: 0.8, roughness: 0.3}))}><sphereGeometry args={[0.35, 10, 8]} /></mesh>
      {Array.from({length: 12}, (_, i) => <mesh key={i} position={[(hash(i) - 0.5) * 0.4, 0.38 + hash(i + 1) * 0.2, (hash(i + 2) - 0.5) * 0.4]} material={std(['#e83a4a', '#3a8ad8', '#f2c230', '#3aa87a'][i % 4], 0.3)}><sphereGeometry args={[0.04, 8, 6]} /></mesh>)}<Cy r={0.05} h={0.2} p={[0, 0.1, 0]} m={std('#8a8a90', 0.4, 0.7)} /></group>
    <Board p={at(o, 0, 2.6, -D / 2 + 0.03)} w={3} h={0.7} lines={['B I N G O']} bg="#c8283a" fg="#f2c230" emissive={0.4} />
    <FlatTV p={at(o, W / 2 - 0.05, 2.0, -1)} ry={-PI / 2} w={1.5} />
    {[-3, 0, 3].map((x) => [-2, 1.8].map((z) => <Panel key={x + ',' + z} p={at(o, x, Hh - 0.01, z)} w={1.2} d={0.6} k={1.2} />))}
    <pointLight position={at(o, 0, 3, 0)} intensity={10} distance={14} decay={1.2} color="#fff2dc" /><pointLight position={at(o, 4, 2.4, -1)} intensity={4} distance={6} decay={1.4} color="#c8a0ff" />
  </group>; };

// ------------------------------------------------------------------ Canada
function snowTex() { const [c, g] = cv(512, 512); g.fillStyle = '#eef3fa'; g.fillRect(0, 0, 512, 512); for (let k = 0; k < 2600; k++) { g.fillStyle = k % 3 ? 'rgba(255,255,255,0.6)' : 'rgba(170,190,215,0.18)'; g.beginPath(); g.arc((k * 197) % 512, (k * 331) % 512, 1 + (k % 4), 0, 7); g.fill(); } return c; }
function mapleSign() { const W = 768, H = 384, [c, g] = cv(W, H); g.fillStyle = '#f4f2ea'; g.fillRect(0, 0, W, H); g.fillStyle = '#d8262a'; g.fillRect(0, 0, 120, H); g.fillRect(W - 120, 0, 120, H);
  const leaf = (x: number, y: number, s: number) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); const P = [[0, -50], [10, -30], [24, -36], [18, -10], [40, -18], [34, -4], [50, 4], [16, 14], [20, 30], [4, 24], [4, 50], [-4, 50], [-4, 24], [-20, 30], [-16, 14], [-50, 4], [-34, -4], [-40, -18], [-18, -10], [-24, -36], [-10, -30]];
    P.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); g.fill(); g.restore(); };
  g.fillStyle = '#d8262a'; leaf(W / 2, 110, 1.4); g.font = 'bold 64px Arial'; g.textAlign = 'center'; g.fillText('WELCOME TO', W / 2, 250); g.font = 'bold 84px Arial'; g.fillText('CANADA', W / 2, 340); return c; }
export const CanadaField: React.FC<{t: number}> = ({t}) => { const o = CAN;
  const ground = useMemo(() => { const g = new THREE.PlaneGeometry(400, 400, 80, 80); g.rotateX(-PI / 2); const P = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), d = Math.hypot(x, z); P.setY(i, d < 14 ? 0 : (Math.sin(x * 0.05) * Math.cos(z * 0.04) * 1.5 + Math.sin(x * 0.13 + z * 0.1) * 0.5) * Math.min(1, (d - 14) / 20)); } g.computeVertexNormals(); return g; }, []);
  const snowM = useMemo(() => mat('canSnow', () => new THREE.MeshStandardMaterial({map: ctex(snowTex(), 40, 40), roughness: 0.9})), []);
  const pine = useMemo(() => { const g = new THREE.ConeGeometry(1, 1, 9); return g; }, []);
  const trees = useMemo(() => { const out: {x: number; z: number; h: number}[] = []; for (let i = 0; i < 90; i++) { const a = hash(i + 50) * 2 * PI, r = 22 + hash(i + 51) * 90; out.push({x: Math.cos(a) * r, z: Math.sin(a) * r - 20, h: 6 + hash(i + 52) * 9}); } return out.filter((q) => q.z < 8 || Math.abs(q.x) > 30); }, []);
  const signM = useMemo(() => mat('mapleSign', () => new THREE.MeshStandardMaterial({map: wtex('mapleSign', mapleSign), roughness: 0.7})), []);
  return <group>
    <mesh geometry={ground} material={snowM} position={o} receiveShadow />
    {trees.map((q, i) => <group key={i} position={at(o, q.x, 0, q.z)}><Cy r={0.18} h={q.h * 0.25} p={[0, q.h * 0.12, 0]} m={std('#4a3020', 0.9)} />
      {[0, 1, 2].map((k) => <group key={k}><mesh geometry={pine} material={std('#2a5a3a', 0.85)} position={[0, q.h * (0.35 + k * 0.2), 0]} scale={[q.h * (0.28 - k * 0.07), q.h * 0.36, q.h * (0.28 - k * 0.07)]} castShadow />
        <mesh geometry={pine} material={std('#f4f8ff', 0.8)} position={[0, q.h * (0.4 + k * 0.2), 0]} scale={[q.h * (0.22 - k * 0.06), q.h * 0.22, q.h * (0.22 - k * 0.06)]} /></group>)}</group>)}
    {/* the sign */}
    <group position={at(o, -4, 0, -6)} rotation-y={0.35}><mesh position={[0, 2.1, 0]} material={signM}><planeGeometry args={[4, 2]} /></mesh><Bx s={[4.1, 2.1, 0.08]} p={[0, 2.1, -0.05]} m={std('#5a3a24', 0.8)} />
      {[-1.7, 1.7].map((x) => <Cy key={x} r={0.08} h={2.1} p={[x, 0.55, -0.06]} m={std('#5a3a24', 0.8)} />)}<Bx s={[4.2, 0.12, 0.3]} p={[0, 3.2, -0.02]} m={std('#f8fbff', 0.8)} /></group>
    <Moose p={at(o, 8, 0, -10)} ry={-0.6} t={t} />
    {/* the mailbox (blue/red post box) */}
    <group position={at(o, 3.2, 0, -2.5)}><Cy r={0.05} h={1.0} p={[0, 0.5, 0]} m={std('#2a2a2e', 0.5)} /><Bx s={[0.42, 0.5, 0.35]} p={[0, 1.25, 0]} m={std('#c8262a', 0.45)} /><Bx s={[0.44, 0.06, 0.37]} p={[0, 1.52, 0]} m={std('#f8fbff', 0.8)} />
      <Bx s={[0.26, 0.03, 0.01]} p={[0, 1.38, 0.176]} m={std('#1a1a1a', 0.4)} /><Board p={[0, 1.15, 0.177]} w={0.3} h={0.1} lines={['POSTES CANADA']} bg="#c8262a" fg="#ffffff" /></group>
    {/* the snowdrift Brittany lands in */}
    <mesh position={at(o, 0, 0, 0)} scale={[2.6, 1.2, 2.2]} material={snowM} receiveShadow castShadow><sphereGeometry args={[1, 24, 16, 0, 2 * PI, 0, PI / 2]} /></mesh>
  </group>; };
