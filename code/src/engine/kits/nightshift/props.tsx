// ENGINE kit nightshift/props (2026-12-18, 20_nightshift): story props for NIGHT SHIFT - in this town you can rent out your body while you sleep.
// The renter spirit (a glowing see-through Roblox that slides into a sleeper), sunglasses in a hand, the hidden camcorder, Grandma's 42 trophies,
// the skateboard, the boombox, a worn-out sneaker, grass in the hair, cash on the nightstand, the wedding veil, a baguette, the rental office board
// and the renter card, stage speakers + light beams, confetti, a small plane. Everything is driven by plain numbers (no state, no randomness).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {GLOW} from '../hollow/town';
import {mat, std, glowM, tex} from '../tuesday/props2';
import {buildRoblox, poseRoblox, type RobloxP} from '../../chars/roblox';

export type V3 = [number, number, number];
const PI = Math.PI;
export const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
const h1 = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ------------------------------------------------------------------ the renter spirit
const ghostM = (col: string, op: number) => mat(`ghost:${col}:${op.toFixed(2)}`, () => new THREE.MeshBasicMaterial({color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}));
/** a renter's spirit: the person drawn as glowing see-through light (additive, no shadow). k = 0..1 fades it in/out. */
export const Ghost: React.FC<{c: RobloxP; k?: number; col?: string; op?: number; halo?: number}> = ({c, k = 1, col = '#7fd0ff', op: op0 = 0.42, halo = 1}) => {
  const rig = useMemo(() => buildRoblox(c.who, c.expr ?? 'smile'), [c.who, c.expr]);
  const op = Math.round(Math.max(0, Math.min(1, k)) * 20) / 20 * op0, m = ghostM(col, op);
  poseRoblox(rig, c);
  rig.root.traverse((o: any) => { if (o.isMesh) { o.material = m; o.castShadow = false; o.receiveShadow = false; o.renderOrder = 5; } });
  if (op <= 0) return null;
  return <group><primitive object={rig.root} position={c.p} rotation={[0, c.ry, 0]} />
    {halo > 0 && <sprite position={[c.p[0], c.p[1] + 0.9, c.p[2]]} scale={[2.6 * halo, 3.2 * halo, 1]} renderOrder={4}
      material={mat(`ghalo:${col}:${op.toFixed(2)}`, () => new THREE.SpriteMaterial({map: GLOW(), color: col, transparent: true, opacity: op * 0.9, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}))} />}</group>;
};
/** sparkles swirling into (u 0..1) a body at p: the moment a renter moves in */
export const Swirl: React.FC<{p: V3; u: number; col?: string; s?: number}> = ({p, u, col = '#9fe0ff', s = 1}) => {
  if (u <= 0 || u >= 1) return null; const env = Math.sin(PI * u);
  return <group position={p}>{Array.from({length: 26}, (_, i) => { const a = i * 2.39 + u * 9, r = (0.9 - 0.75 * u) * s * (0.6 + 0.5 * h1(i)), y = (0.2 + h1(i + 7) * 1.4) * s;
    const sc = (0.07 + 0.08 * h1(i + 3)) * s * env;
    return <sprite key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r]} scale={[sc, sc, 1]}
      material={mat(`sw:${col}`, () => new THREE.SpriteMaterial({map: GLOW(), color: col, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}))} />; })}
    <pointLight position={[0, 0.9 * s, 0]} intensity={6 * env} distance={4} decay={1.5} color={col} /></group>;
};

// ------------------------------------------------------------------ small props
/** sunglasses held (or lying): two dark lenses, a black frame. Local: lenses along x, facing +z */
export const Shades: React.FC<{p: V3; rot?: V3; s?: number}> = ({p, rot = [0, 0, 0], s = 1}) => <group position={p} rotation={rot} scale={s}>
  {[-1, 1].map((k) => <group key={k} position={[k * 0.052, 0, 0]}>
    <mesh material={std('#0c0f14', 0.08, 0.7)}><circleGeometry args={[0.04, 24]} /></mesh>
    <mesh material={std('#141414', 0.3, 0.6)}><torusGeometry args={[0.04, 0.006, 8, 24]} /></mesh>
    <mesh position={[k * 0.045, 0.008, -0.05]} rotation-y={k * 0.1} material={std('#141414', 0.3, 0.6)}><boxGeometry args={[0.006, 0.008, 0.1]} /></mesh></group>)}
  <mesh position={[0, 0.012, 0]} material={std('#141414', 0.3, 0.6)}><boxGeometry args={[0.03, 0.006, 0.006]} /></mesh></group>;

/** the hidden camcorder on a little tripod, red REC light blinking (on = 0..1) */
export const Camcorder: React.FC<{p: V3; ry?: number; on?: number; t?: number}> = ({p, ry = 0, on = 1, t = 0}) => { const blink = on > 0 && Math.sin(t * 6) > -0.2;
  return <group position={p} rotation-y={ry}>
    {[0, 2.1, 4.2].map((a) => <mesh key={a} position={[Math.sin(a) * 0.05, 0.05, Math.cos(a) * 0.05]} rotation={[Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5]} material={std('#2a2a2e', 0.4, 0.5)}><cylinderGeometry args={[0.006, 0.006, 0.12, 6]} /></mesh>)}
    <mesh position={[0, 0.14, 0]} material={std('#1c1c20', 0.35, 0.3)} castShadow><boxGeometry args={[0.09, 0.08, 0.16]} /></mesh>
    <mesh position={[0, 0.14, 0.09]} rotation-x={PI / 2} material={std('#101012', 0.3, 0.4)}><cylinderGeometry args={[0.032, 0.035, 0.05, 20]} /></mesh>
    <mesh position={[0, 0.14, 0.116]} material={std('#2a4a7a', 0.05, 0.8)}><circleGeometry args={[0.024, 20]} /></mesh>
    <mesh position={[0.05, 0.15, -0.02]} rotation-y={0.4} material={std('#26262a', 0.4, 0.3)}><boxGeometry args={[0.006, 0.05, 0.07]} /></mesh>
    <mesh position={[-0.03, 0.185, 0.06]} material={blink ? glowM('#ff2a2a', 4) : std('#4a1010', 0.4)}><sphereGeometry args={[0.008, 10, 8]} /></mesh>
    {blink && <pointLight position={[-0.03, 0.2, 0.08]} intensity={0.25} distance={0.8} color="#ff3030" />}
  </group>; };

/** a gold trophy: cup, handles, stem, black base. s ~ height in metres / 0.36 */
export const Trophy: React.FC<{p: V3; s?: number; col?: string; ry?: number}> = ({p, s = 1, col = '#e8b830', ry = 0}) => { const g = std(col, 0.22, 0.85);
  return <group position={p} scale={s} rotation-y={ry}>
    <mesh position={[0, 0.03, 0]} material={std('#1a1a1c', 0.4, 0.2)} castShadow><boxGeometry args={[0.12, 0.06, 0.12]} /></mesh>
    <mesh position={[0, 0.1, 0]} material={g}><cylinderGeometry args={[0.012, 0.03, 0.08, 14]} /></mesh>
    <mesh position={[0, 0.14, 0]} material={g} castShadow><latheGeometry args={[[[0.001, 0], [0.03, 0.005], [0.06, 0.03], [0.072, 0.075], [0.076, 0.13], [0.07, 0.13]].map(([x, y]) => new THREE.Vector2(x, y)), 24]} /></mesh>
    {[-1, 1].map((k) => <mesh key={k} position={[k * 0.075, 0.21, 0]} rotation-z={-k * PI / 2} material={g}><torusGeometry args={[0.03, 0.007, 8, 16, PI]} /></mesh>)}</group>; };

/** a skateboard: deck (curved tail + nose), trucks, 4 wheels. Local: long axis = z, deck top at y = 0.1 */
export const Skateboard: React.FC<{p: V3; rot?: V3; s?: number; spin?: number}> = ({p, rot = [0, 0, 0], s = 1, spin = 0}) => <group position={p} rotation={rot} scale={s}>
  <mesh position={[0, 0.085, 0]} material={std('#e84a8a', 0.5)} castShadow><boxGeometry args={[0.2, 0.014, 0.6]} /></mesh>
  {[-1, 1].map((k) => <mesh key={k} position={[0, 0.1, k * 0.35]} rotation-x={-k * 0.35} material={std('#e84a8a', 0.5)} castShadow><boxGeometry args={[0.2, 0.014, 0.14]} /></mesh>)}
  <mesh position={[0, 0.093, 0]} material={std('#1a1a1a', 0.95)}><boxGeometry args={[0.19, 0.003, 0.58]} /></mesh>
  {[-1, 1].map((k) => <group key={k} position={[0, 0.045, k * 0.21]}><mesh material={std('#b8bcc0', 0.3, 0.8)}><boxGeometry args={[0.16, 0.03, 0.03]} /></mesh>
    {[-1, 1].map((j) => <mesh key={j} position={[j * 0.09, -0.015, 0]} rotation={[spin, 0, PI / 2]} material={std('#f2e8c8', 0.5)}><cylinderGeometry args={[0.027, 0.027, 0.03, 16]} /></mesh>)}</group>)}
</group>;

/** a boombox: body, two speakers, handle, glowing equaliser (beat = 0..1) */
export const Boombox: React.FC<{p: V3; ry?: number; s?: number; beat?: number}> = ({p, ry = 0, s = 1, beat = 0}) => <group position={p} rotation-y={ry} scale={s}>
  <mesh position={[0, 0.15, 0]} material={std('#202024', 0.4, 0.4)} castShadow><boxGeometry args={[0.6, 0.3, 0.16]} /></mesh>
  {[-1, 1].map((k) => <group key={k} position={[k * 0.19, 0.14, 0.082]}><mesh material={std('#3a3a40', 0.5, 0.3)}><circleGeometry args={[0.1 + 0.006 * beat, 28]} /></mesh>
    <mesh position={[0, 0, 0.003]} material={std('#0e0e10', 0.6)}><circleGeometry args={[0.06, 24]} /></mesh></group>)}
  {Array.from({length: 7}, (_, i) => { const h = 0.02 + 0.05 * Math.abs(Math.sin(i * 1.7 + beat * 3)); return <mesh key={i} position={[-0.045 + i * 0.015, 0.2 + h / 2, 0.082]} material={glowM(i < 4 ? '#3af0a0' : '#f0d040', 2)}><planeGeometry args={[0.01, h]} /></mesh>; })}
  <mesh position={[0, 0.33, 0]} rotation-z={PI / 2} material={std('#a8acb0', 0.3, 0.8)}><cylinderGeometry args={[0.012, 0.012, 0.4, 8]} /></mesh>
  {[-1, 1].map((k) => <mesh key={k} position={[k * 0.2, 0.31, 0]} material={std('#a8acb0', 0.3, 0.8)}><cylinderGeometry args={[0.012, 0.012, 0.05, 8]} /></mesh>)}
</group>;

/** a worn-out sneaker: torn toe (the sock shows), frayed laces, a hole in the sole; smoke = 0..1 a wisp of dust */
export const WornShoe: React.FC<{p: V3; ry?: number; s?: number}> = ({p, ry = 0, s = 1}) => <group position={p} rotation-y={ry} scale={s}>
  <mesh position={[0, 0.02, 0]} material={std('#c8c0b0', 0.9)} castShadow><boxGeometry args={[0.1, 0.03, 0.28]} /></mesh>
  <mesh position={[0, 0.07, -0.02]} material={std('#e8e4dc', 0.85)} castShadow><boxGeometry args={[0.1, 0.08, 0.22]} /></mesh>
  <mesh position={[0, 0.06, 0.1]} rotation-x={-0.4} material={std('#e8e4dc', 0.85)}><boxGeometry args={[0.1, 0.05, 0.08]} /></mesh>
  <mesh position={[0.012, 0.07, 0.135]} material={std('#3a6ad8', 0.9)}><sphereGeometry args={[0.028, 12, 10]} /></mesh>
  <mesh position={[-0.01, 0.075, 0.137]} material={std('#e8b8a0', 0.7)}><sphereGeometry args={[0.014, 10, 8]} /></mesh>
  {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.115, -0.07 + i * 0.04]} rotation-z={0.3 * (i % 2 ? 1 : -1)} material={std('#f4f2ec', 0.9)}><boxGeometry args={[0.08, 0.006, 0.008]} /></mesh>)}
  <mesh position={[0.04, 0.118, -0.04]} rotation={[0.3, 0, 0.9]} material={std('#f4f2ec', 0.9)}><boxGeometry args={[0.1, 0.005, 0.006]} /></mesh>
  {[[-0.03, 0.06, 0.03], [0.035, 0.09, -0.07], [0.0, 0.1, 0.02]].map((q, i) => <mesh key={i} position={[q[0] * 1.6 + (i === 1 ? 0.012 : -0.012), q[1], q[2]]} rotation-y={PI / 2} material={std('#7a7470', 0.95)}><circleGeometry args={[0.012 + i * 0.003, 10]} /></mesh>)}
</group>;

/** grass + a leaf caught in hair: little blades at the head point (world), facing the camera side */
export const GrassBits: React.FC<{p: V3; s?: number; ry?: number}> = ({p, s = 1, ry = 0}) => <group position={p} rotation-y={ry} scale={s}>
  {Array.from({length: 11}, (_, i) => { const a = i * 2.3, r = 0.08 + h1(i) * 0.1; return <mesh key={i} position={[Math.cos(a) * r, 0.14 + h1(i + 4) * 0.06, Math.sin(a) * r * 0.8 + 0.02]} rotation={[0.5 * Math.sin(a), a, 0.6 * Math.cos(a)]} material={std(i % 3 ? '#4a8a2a' : '#6aa83a', 0.8)}><boxGeometry args={[0.012, 0.09 + h1(i + 2) * 0.05, 0.004]} /></mesh>; })}
  <mesh position={[0.05, 0.2, 0.06]} rotation={[0.6, 0.3, 0.4]} material={std('#8a6a2a', 0.8)}><sphereGeometry args={[0.035, 8, 6]} /></mesh>
  <mesh position={[-0.06, 0.18, 0.08]} rotation={[0.9, -0.4, 0.2]} scale={[1, 0.15, 0.6]} material={std('#5a9a3a', 0.7)}><sphereGeometry args={[0.05, 10, 8]} /></mesh>
</group>;

/** a stack of cash: bills with a paper band; n stacks in a little pile */
export const Cash: React.FC<{p: V3; n?: number; ry?: number; s?: number}> = ({p, n = 3, ry = 0, s = 1}) => <group position={p} rotation-y={ry} scale={s}>
  {Array.from({length: n}, (_, i) => <group key={i} position={[(i % 2) * 0.09 - 0.04, Math.floor(i / 2) * 0.03, (i % 3) * 0.02]} rotation-y={(h1(i) - 0.5) * 0.5}>
    <mesh position={[0, 0.013, 0]} material={mat('bill', () => new THREE.MeshStandardMaterial({map: tex('billT', billTex), roughness: 0.85}))} castShadow><boxGeometry args={[0.16, 0.026, 0.07]} /></mesh>
    <mesh position={[0, 0.013, 0]} material={std('#f4ead0', 0.8)}><boxGeometry args={[0.03, 0.028, 0.072]} /></mesh></group>)}</group>;
function billTex() { const [c, g] = cv(256, 128); g.fillStyle = '#9ac88a'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#4a7a3a'; g.lineWidth = 6; g.strokeRect(8, 8, 240, 112);
  g.fillStyle = '#5a8a4a'; g.beginPath(); g.ellipse(128, 64, 30, 36, 0, 0, 7); g.fill(); g.fillStyle = '#4a7a3a'; g.font = 'bold 34px Georgia'; g.fillText('100', 24, 50); g.fillText('100', 180, 110); return c; }

/** a wedding veil on a head (p = head point world), tulle falling back, a little flower crown */
export const Veil: React.FC<{p: V3; ry: number; s?: number}> = ({p, ry, s = 1}) => <group position={p} rotation-y={ry} scale={s}>
  <mesh position={[0, 0.02, -0.2]} rotation-x={0.18} material={mat('tulle', () => new THREE.MeshStandardMaterial({color: '#ffffff', transparent: true, opacity: 0.55, roughness: 0.9, side: THREE.DoubleSide, depthWrite: false}))}>
    <cylinderGeometry args={[0.3, 0.52, 0.95, 24, 1, true, PI * 0.15, PI * 1.7]} /></mesh>
  {Array.from({length: 9}, (_, i) => { const a = (i / 8 - 0.5) * PI * 0.95; return <mesh key={i} position={[Math.sin(a) * 0.3, 0.42, -Math.cos(a) * 0.2]} material={std(i % 2 ? '#f6f0f4' : '#f0b8c8', 0.6)}><sphereGeometry args={[0.04, 10, 8]} /></mesh>; })}
</group>;

/** a baguette (long axis = x) */
export const Baguette: React.FC<{p: V3; rot?: V3; s?: number}> = ({p, rot = [0, 0, 0], s = 1}) => <group position={p} rotation={rot} scale={s}>
  <mesh rotation-z={PI / 2} scale={[1, 1, 0.9]} material={std('#d8a050', 0.7)} castShadow><capsuleGeometry args={[0.045, 0.55, 6, 14]} /></mesh>
  {[-0.2, -0.07, 0.06, 0.19].map((x) => <mesh key={x} position={[x, 0.04, 0]} rotation={[0, 0, 0.5]} material={std('#f0d8a0', 0.8)}><boxGeometry args={[0.07, 0.01, 0.03]} /></mesh>)}</group>;

/** a gold wedding ring (local up = y) */
export const Ring: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => <mesh position={p} scale={s} rotation-x={PI / 2} material={std('#f0c040', 0.15, 0.9)}><torusGeometry args={[0.012, 0.004, 8, 20]} /></mesh>;

// ------------------------------------------------------------------ the rental office
/** the board on the office wall: renters' list (photo, name, body, renter). hi = highlighted row (Leo's), k = 0..1 the highlight */
export function boardTex(hi: number) { const W = 1024, H = 640, [c, g] = cv(W, H); g.fillStyle = '#0e1a24'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#7fd0ff'; g.font = 'bold 54px "Arial Black", Arial'; g.textAlign = 'left'; g.fillText('BODY RENTALS', 40, 72); g.font = 'bold 28px Arial'; g.fillStyle = '#6a8aa0';
  g.fillText('BODY', 150, 124); g.fillText('RENTED BY', 600, 124);
  const names = [['DAD (TOMAS)', 'PIERRE'], ['MOM (ANA)', 'JACQUES'], ['NEIGHBOR (PACO)', 'LOLA'], ['MAYOR', 'SECRET'], ['LEO', 'MARGARET'], ['BAKER', 'NIGHT OWL'], ['MR. RUIZ', 'TOMMY']];
  names.forEach(([a, b], i) => { const y = 150 + i * 66, me = i === hi;
    g.fillStyle = me ? 'rgba(255,200,60,0.25)' : i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.06)'; g.fillRect(30, y, W - 60, 60);
    if (me) { g.strokeStyle = '#ffc83c'; g.lineWidth = 5; g.strokeRect(30, y, W - 60, 60); }
    g.fillStyle = ['#e2ae88', '#d9a47c', '#c98e68', '#f0c8a8', '#e2ae88', '#8a5a3a', '#f2c8a8'][i]; g.fillRect(44, y + 8, 44, 44); g.fillStyle = '#1a1210'; g.fillRect(52, y + 22, 6, 6); g.fillRect(74, y + 22, 6, 6);
    g.font = 'bold 34px Arial'; g.fillStyle = me ? '#ffe08a' : '#dfe8f0'; g.fillText(a, 150, y + 42); g.fillStyle = me ? '#ffe08a' : '#9ab8cc'; g.fillText(b, 600, y + 42); });
  return c; }
/** the renter card: Grandma's photo (a drawn Roblox face, white bun, round glasses, pearls), MARGARET, AGE 92 */
export function cardTex() { const W = 768, H = 480, [c, g] = cv(W, H); g.fillStyle = '#f6f2e8'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e3a5a'; g.fillRect(0, 0, W, 86);
  g.fillStyle = '#ffffff'; g.font = 'bold 46px "Arial Black", Arial'; g.fillText('RENTER CARD', 30, 60);
  g.fillStyle = '#cfe0ec'; g.fillRect(40, 120, 250, 310);
  g.fillStyle = '#f0f0f0'; g.beginPath(); g.ellipse(165, 190, 70, 50, 0, 0, 7); g.fill(); g.beginPath(); g.arc(165, 150, 38, 0, 7); g.fill();
  g.fillStyle = '#e8c4a2'; g.fillRect(95, 200, 140, 140); g.fillStyle = '#1a1210'; g.beginPath(); g.arc(138, 260, 8, 0, 7); g.arc(192, 260, 8, 0, 7); g.fill();
  g.strokeStyle = '#8a3a5a'; g.lineWidth = 5; g.beginPath(); g.arc(138, 260, 20, 0, 7); g.stroke(); g.beginPath(); g.arc(192, 260, 20, 0, 7); g.stroke();
  g.strokeStyle = '#1a1210'; g.lineWidth = 5; g.beginPath(); g.moveTo(140, 305); g.quadraticCurveTo(165, 322, 190, 305); g.stroke();
  g.fillStyle = '#e86a8a'; g.fillRect(85, 340, 160, 90); g.fillStyle = '#f6f0e6'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(115 + i * 12.5, 352 + Math.sin(i / 8 * PI) * 16, 6, 0, 7); g.fill(); }
  g.fillStyle = '#1a2a3a'; g.font = 'bold 30px Arial'; g.fillText('NAME', 330, 160); g.fillText('AGE', 330, 290);
  g.font = 'bold 70px "Arial Black", Arial'; g.fillText('MARGARET', 320, 235); g.font = 'bold 96px "Arial Black", Arial'; g.fillStyle = '#c8282a'; g.fillText('92', 330, 390);
  g.strokeStyle = '#c8282a'; g.lineWidth = 6; g.strokeRect(320, 310, 150, 100); return c; }
export const BoardScreen: React.FC<{p: V3; ry?: number; w?: number; hi?: number; glow?: number}> = ({p, ry = 0, w = 2.4, hi = 4, glow = 1}) =>
  <group position={p} rotation-y={ry}><mesh position={[0, 0, -0.03]} material={std('#121214', 0.4, 0.3)}><boxGeometry args={[w + 0.12, w * 0.625 + 0.12, 0.05]} /></mesh>
    <mesh material={mat('board:' + hi, () => new THREE.MeshBasicMaterial({map: tex('boardT' + hi, () => boardTex(hi)), toneMapped: true}))}><planeGeometry args={[w, w * 0.625]} /></mesh>
    <pointLight position={[0, 0, 0.8]} intensity={2.5 * glow} distance={5} decay={1.4} color="#7fc8ff" /></group>;
export const RenterCard: React.FC<{p: V3; rot?: V3; s?: number}> = ({p, rot = [0, 0, 0], s = 1}) => <mesh position={p} rotation={rot} scale={s}
  material={mat('rcard', () => new THREE.MeshStandardMaterial({map: tex('rcardT', cardTex), roughness: 0.4}))} castShadow><boxGeometry args={[0.24, 0.15, 0.003]} /></mesh>;
/** a flashlight in a hand, beam along +z (local). on = 0..1 */
export const Flashlight: React.FC<{p: V3; rot?: V3; on?: number}> = ({p, rot = [0, 0, 0], on = 1}) => <group position={p} rotation={rot}>
  <mesh rotation-x={PI / 2} material={std('#2a2a30', 0.4, 0.5)}><cylinderGeometry args={[0.022, 0.018, 0.16, 12]} /></mesh>
  <mesh position={[0, 0, 0.085]} material={glowM('#fff6d8', 3 * on)}><circleGeometry args={[0.021, 16]} /></mesh>
  {on > 0 && <spotLight position={[0, 0, 0.09]} target-position={[0, 0, 5]} angle={0.32} penumbra={0.6} intensity={24 * on} distance={9} decay={1.3} color="#fff2d0" castShadow={false} />}
  {on > 0 && <mesh position={[0, 0, 1.6]} rotation-x={-PI / 2} material={mat('beam', () => new THREE.MeshBasicMaterial({color: '#fff4d8', transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false}))}>
    <coneGeometry args={[0.55, 3.1, 24, 1, true]} /></mesh>}
</group>;

// ------------------------------------------------------------------ stage, party
/** a big PA speaker on the floor (front = +z), pulse = 0..1 woofer kick */
export const Speaker: React.FC<{p: V3; ry?: number; s?: number; pulse?: number}> = ({p, ry = 0, s = 1, pulse = 0}) => <group position={p} rotation-y={ry} scale={s}>
  <mesh position={[0, 0.6, 0]} material={std('#18181a', 0.7)} castShadow><boxGeometry args={[0.7, 1.2, 0.55]} /></mesh>
  {[[0.36, 0.22], [0.86, 0.12]].map(([y, r], i) => <group key={i} position={[0, y, 0.276]}><mesh material={std('#2a2a2e', 0.5, 0.2)}><circleGeometry args={[r * 1.05, 28]} /></mesh>
    <mesh position={[0, 0, 0.005 + (i === 0 ? pulse * 0.03 : 0)]} material={std('#0c0c0e', 0.7)}><circleGeometry args={[r * 0.75, 28]} /></mesh></group>)}
</group>;
/** a light beam (additive cone) from p toward `to` */
export const Beam: React.FC<{p: V3; to: V3; col: string; w?: number; op?: number}> = ({p, to, col, w = 0.9, op = 0.12}) => { const d = new THREE.Vector3(to[0] - p[0], to[1] - p[1], to[2] - p[2]), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize()), e = new THREE.Euler().setFromQuaternion(q);
  return <mesh position={[(p[0] + to[0]) / 2, (p[1] + to[1]) / 2, (p[2] + to[2]) / 2]} rotation={e} renderOrder={6}
    material={mat(`bm:${col}:${op}`, () => new THREE.MeshBasicMaterial({color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false}))}>
    <cylinderGeometry args={[w, 0.06, L, 24, 1, true]} /></mesh>; };
/** confetti burst: falls from height h over area r around p; u = seconds since the burst */
export const Confetti: React.FC<{p: V3; u: number; r?: number; h?: number; n?: number}> = ({p, u, r = 6, h = 7, n = 260}) => {
  const ref = React.useRef<THREE.InstancedMesh>(null!); const cols = ['#e84a8a', '#3a8ac8', '#f2c230', '#3aa87a', '#a86ad8', '#f08a24', '#ffffff'];
  const geo = useMemo(() => new THREE.PlaneGeometry(0.06, 0.035), []), m = useMemo(() => new THREE.MeshStandardMaterial({roughness: 0.6, side: THREE.DoubleSide}), []);
  React.useLayoutEffect(() => { const M = ref.current; if (!M) return; const o = new THREE.Object3D(), c = new THREE.Color();
    for (let i = 0; i < n; i++) { const a = h1(i) * 2 * PI, rr = Math.sqrt(h1(i + 1)) * r, v = 0.7 + h1(i + 2) * 0.6, t = Math.max(0, u - h1(i + 3) * 0.4);
      const y = Math.max(0.01, h * (0.85 + h1(i + 4) * 0.3) - v * 1.2 * t - 0.6 * t * t * 0.1);
      o.position.set(p[0] + Math.cos(a) * rr + Math.sin(t * 2 + i) * 0.3, p[1] + y, p[2] + Math.sin(a) * rr + Math.cos(t * 1.7 + i) * 0.3);
      o.rotation.set(t * (3 + h1(i + 5) * 4) + i, t * 2 + i * 0.7, y > 0.02 ? t * 3 : 0); o.scale.setScalar(u > 0 ? 1 : 0); o.updateMatrix(); M.setMatrixAt(i, o.matrix);
      M.setColorAt(i, c.set(cols[i % cols.length])); }
    M.instanceMatrix.needsUpdate = true; if (M.instanceColor) M.instanceColor.needsUpdate = true; });
  return <instancedMesh ref={ref} args={[geo, m, n]} castShadow={false} />;
};
/** a small high-wing plane flying along +x (local), propeller spinning */
export const Plane: React.FC<{p: V3; ry?: number; s?: number; t?: number}> = ({p, ry = 0, s = 1, t = 0}) => <group position={p} rotation-y={ry} scale={s}>
  <mesh rotation-z={PI / 2} material={std('#f4f2ec', 0.4)} castShadow><capsuleGeometry args={[0.5, 3.2, 8, 18]} /></mesh>
  <mesh position={[0.2, 0.55, 0]} material={std('#d8282a', 0.5)} castShadow><boxGeometry args={[1.2, 0.12, 8]} /></mesh>
  <mesh position={[-2.1, 0.5, 0]} material={std('#d8282a', 0.5)}><boxGeometry args={[0.6, 0.9, 0.08]} /></mesh>
  <mesh position={[-2.1, 0.1, 0]} material={std('#d8282a', 0.5)}><boxGeometry args={[0.5, 0.06, 2.4]} /></mesh>
  <mesh position={[1.0, 0.2, 0]} material={std('#3a6a9a', 0.1, 0.6)}><boxGeometry args={[0.9, 0.36, 0.9]} /></mesh>
  <group position={[2.15, 0, 0]} rotation-x={t * 40}><mesh material={std('#2a2a2a', 0.5)}><boxGeometry args={[0.05, 1.8, 0.12]} /></mesh></group>
  {[-0.8, 0.8].map((z) => <mesh key={z} position={[0.6, -0.75, z]} material={std('#1a1a1a', 0.7)}><cylinderGeometry args={[0.18, 0.18, 0.1, 16]} /></mesh>)}
</group>;
/** a soft round glow sprite (street lamp halos, neon bloom) */
export const Glow: React.FC<{p: V3; s: number; col: string; op?: number}> = ({p, s, col, op = 0.6}) => <sprite position={p} scale={[s, s, 1]} renderOrder={3}
  material={mat(`gl:${col}:${op}`, () => new THREE.SpriteMaterial({map: GLOW(), color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}))} />;
/** a neon tube line between a and b */
export const Neon: React.FC<{a: V3; b: V3; col: string; r?: number}> = ({a, b, col, r = 0.035}) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), e = new THREE.Euler().setFromQuaternion(q);
  return <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rotation={e} material={glowM(col, 4)}><cylinderGeometry args={[r, r, L, 10]} /></mesh>; };
