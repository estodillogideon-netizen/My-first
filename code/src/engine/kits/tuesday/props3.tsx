// ENGINE kit tuesday/props3 (2026-12-16, 19_tuesday blocks E-G): the same-Tuesday clues (torn calendar pages, the newspaper, the weather sign),
// Leo growing old (gray tuft, cane, kid backpack, lunch box), the dinner (jug), the dark kitchen (Dim) and the bubble of every undone mistake.
// Everything driven by plain numbers (no state); textures are deterministic (no Math.random: chunk workers must match).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {mat, std, glowM, tex, texM} from './props2';
import {calTex} from './rooms';
import {UNDO_COL} from './props';
import {R} from './town';

export type V3 = [number, number, number];
const PI = Math.PI;
const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

// ---------------------------------------------------------------- the calendar: a page torn off flutters down to the floor
const calPageM = (day: string, n: number) => mat(`calp:${day}:${n}`, () => new THREE.MeshStandardMaterial({map: tex(`calp:${day}:${n}`, () => calTex(day, n)), roughness: 0.85, side: THREE.DoubleSide}));
/** a page on the wall (u < 0) or torn at u = 0 and falling (u = seconds since the tear). wall = page centre on the wall, out = the wall normal (x/z) */
export const CalPage: React.FC<{wall: V3; ry: number; u: number; seed?: number; day?: string; n?: number; floor?: number}> = ({wall, ry, u, seed = 1, day = 'TUESDAY', n = 14, floor = 0.002}) => {
  const m = calPageM(day, n);
  if (u < 0) return <mesh position={wall} rotation-y={ry} material={m}><planeGeometry args={[0.5, 0.62]} /></mesh>;
  // the yank (0.18 s): the page is thrown out from the wall and a little up, swinging round its top edge; then it flutters down and lands flat
  const ox = Math.sin(ry), oz = Math.cos(ry), sx = Math.cos(ry), sz = -Math.sin(ry), j = sm(u / 0.18), T = 0.85, k = Math.min(1, Math.max(0, u - 0.18) / T);
  const out = 0.5 * j + 0.25 * k, side = (0.25 * j + 0.3 * k) * Math.sign(Math.sin(seed * 5.1) + 0.3), land = sm((k - 0.85) / 0.15);
  const y = wall[1] + 0.12 * Math.sin(j * PI * 0.8) * (1 - k) - (wall[1] - floor) * k * k, flut = Math.sin(u * 11 + seed) * (1 - land) * Math.min(1, u / 0.2);
  const p: V3 = [wall[0] + ox * out + sx * side, Math.max(floor, y), wall[2] + oz * out + sz * side];
  return <group position={p} rotation-y={ry + Math.sin(seed) * 0.8 * k}><mesh rotation={[-1.1 * j * (1 - land) - land * PI / 2 + flut * 0.5, 0, flut * 0.35]} material={m}><planeGeometry args={[0.5, 0.62]} /></mesh></group>;
};

// ---------------------------------------------------------------- the newspaper: SOL VISTA DAILY - TUESDAY (every day)
function paperTex() { const W = 768, H = 1024, [c, g] = cv(W, H), r = R(41); g.fillStyle = '#f2eee2'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#1a1a1a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 74px Georgia, serif'; g.fillText('SOL VISTA DAILY', W / 2, 70);
  g.fillRect(30, 118, W - 60, 4); g.font = '24px Georgia, serif'; g.fillText('TUESDAY  ·  EDITION No. 14,610  ·  50¢', W / 2, 140); g.fillRect(30, 158, W - 60, 2);
  g.font = 'bold 150px "Arial Black", Arial, sans-serif'; let s = 1; while (g.measureText('TUESDAY').width * s > W - 70) s *= 0.96; g.save(); g.translate(W / 2, 260); g.scale(s, s); g.fillText('TUESDAY', 0, 0); g.restore();
  g.font = 'bold 46px Georgia, serif'; g.fillText('SUNNY AGAIN. NOTHING HAPPENED.', W / 2, 368);
  // a photo of the sun over the plaza
  g.fillStyle = '#8a8a86'; g.fillRect(40, 410, 380, 300); g.fillStyle = '#c8c8c2'; g.beginPath(); g.arc(320, 480, 44, 0, 7); g.fill(); g.fillStyle = '#5a5a56'; g.fillRect(40, 610, 380, 100);
  for (let k = 0; k < 6; k++) { g.fillStyle = '#4a4a46'; g.fillRect(70 + k * 58, 560 - (k % 3) * 18, 40, 60 + (k % 3) * 18); }
  // body columns (grey lines)
  g.fillStyle = '#6a6a66'; for (let col = 0; col < 3; col++) for (let ln = 0; ln < 22; ln++) { const x0 = col === 0 ? 450 : 40 + (col - 1) * 360, y0 = col === 0 ? 420 + ln * 13 : 740 + ln * 12; if (col === 0 && ln > 21) continue; if (col > 0 && ln > 20) continue;
    g.fillRect(x0, y0, (col === 0 ? 270 : 330) * (0.7 + r() * 0.3), 5); }
  return c; }
const paperM = () => mat('paper', () => new THREE.MeshStandardMaterial({map: tex('paper', paperTex), roughness: 0.9, side: THREE.DoubleSide}));
/** an open newspaper held up (two pages bent in a shallow V); centre p, facing ry */
export const Newspaper: React.FC<{p: V3; ry?: number; tilt?: number; s?: number}> = ({p, ry = 0, tilt = 0, s = 1}) => { const m = paperM(), b = std('#e8e2d2', 0.9);
  return <group position={p} rotation={[tilt, ry, 0]} scale={s}>
    <mesh position={[-0.19, 0, 0.03]} rotation-y={0.22} material={m}><planeGeometry args={[0.4, 0.55]} /></mesh>
    <mesh position={[0.19, 0, 0.03]} rotation-y={-0.22} material={b}><planeGeometry args={[0.4, 0.55]} /></mesh></group>; };
/** a stack of the same folded newspaper on a table: top page shows the headline */
export const NewsStack: React.FC<{p: V3; n?: number; ry?: number}> = ({p, n = 14, ry = 0}) => { const m = paperM(), side = std('#e2dccb', 0.9);
  return <group position={p} rotation-y={ry}>{Array.from({length: n}, (_, i) => <group key={i} position={[Math.sin(i * 2.7) * 0.012, i * 0.012 + 0.006, Math.cos(i * 1.9) * 0.012]} rotation-y={Math.sin(i * 3.1) * 0.06}>
    <mesh material={side}><boxGeometry args={[0.3, 0.011, 0.4]} /></mesh>
    {i === n - 1 && <mesh position={[0, 0.0065, 0]} rotation-x={-PI / 2} material={m}><planeGeometry args={[0.3, 0.4]} /></mesh>}</group>)}</group>; };

// ---------------------------------------------------------------- the plaza weather sign: an LED panel on a post (always TUESDAY, SUNNY 24°)
function ledTex(lines: string[]) { const W = 1024, H = 640, [c, g] = cv(W, H); g.fillStyle = '#0c0c10'; g.fillRect(0, 0, W, H);
  // dot-matrix look: the text drawn, then masked by a dot grid
  const [c2, g2] = cv(W, H); g2.fillStyle = '#ffb21e'; g2.textAlign = 'center'; g2.textBaseline = 'middle';
  lines.forEach((ln, i) => { g2.font = i === 0 ? 'bold 170px "Arial Black", Arial, sans-serif' : 'bold 120px Arial, sans-serif'; const room = i === 1 ? W - 300 : W - 80; let s = 1; while (g2.measureText(ln).width * s > room) s *= 0.95;
    g2.save(); g2.translate(i === 1 ? 250 + room / 2 : W / 2, 150 + i * 250); g2.scale(s, s); g2.fillText(ln, 0, 0); g2.restore(); });
  // a sun, left of the second line
  g2.beginPath(); g2.arc(130, 400, 52, 0, 7); g2.fill(); for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; g2.fillRect(130 + Math.cos(a) * 80 - 9, 400 + Math.sin(a) * 80 - 9, 18, 18); }
  const d = g2.getImageData(0, 0, W, H).data; for (let y = 4; y < H; y += 10) for (let x = 4; x < W; x += 10) { const i = (y * W + x) * 4; g.fillStyle = d[i + 3] > 80 ? '#ffb21e' : '#1e1a14'; g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill(); }
  return c; }
export const WeatherSign: React.FC<{p: V3; ry?: number; lines?: string[]; blink?: number}> = ({p, ry = 0, lines = ['TUESDAY', '24°C SUNNY'], blink = 1}) => {
  const m = useMemo(() => mat('led:' + lines.join('|'), () => { const t = tex('led:' + lines.join('|'), () => ledTex(lines)); return new THREE.MeshStandardMaterial({map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 1.4, roughness: 0.5}); }), [lines.join('|')]) as THREE.MeshStandardMaterial;
  m.emissiveIntensity = 1.4 * blink; const iron = std('#2a2c30', 0.4, 0.6);
  return <group position={p} rotation-y={ry}>
    <mesh position={[0, 1.4, 0]} material={iron} castShadow><cylinderGeometry args={[0.07, 0.09, 2.8, 10]} /></mesh>
    <mesh position={[0, 3.25, -0.06]} material={iron} castShadow><boxGeometry args={[1.95, 1.3, 0.12]} /></mesh>
    <mesh position={[0, 3.25, 0.002]} material={m}><planeGeometry args={[1.8, 1.125]} /></mesh>
    <mesh position={[0, 3.95, -0.06]} material={iron}><boxGeometry args={[2.05, 0.08, 0.2]} /></mesh></group>; };

// ---------------------------------------------------------------- Leo grows old: a gray tuft, a cane, a little kid's backpack, his lunch box
/** one gray curl springing up out of the hair (k 0..1, overshoot allowed) */
export const GrayTuft: React.FC<{p: V3; k: number; ry?: number; s?: number}> = ({p, k, ry = 0, s = 1}) => { const geo = useMemo(() => {
    const pts: THREE.Vector3[] = []; for (let i = 0; i <= 24; i++) { const u = i / 24, a = u * PI * 2.6; pts.push(new THREE.Vector3(Math.sin(a) * 0.035 * u, u * 0.16, Math.cos(a) * 0.035 * u - 0.035 * u)); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.011, 8, false); }, []);
  if (k <= 0.01) return null;
  return <group position={p} rotation-y={ry} scale={[s, s * k, s]}><mesh geometry={geo} material={std('#eeeeea', 0.45)} castShadow /></group>; };
export const Cane: React.FC<{p: V3; rot?: [number, number, number]}> = ({p, rot = [0, 0, 0]}) => { const w = std('#5a3a20', 0.5);
  return <group position={p} rotation={rot}><mesh position={[0, -0.45, 0]} material={w}><cylinderGeometry args={[0.016, 0.016, 0.9, 10]} /></mesh>
    <mesh position={[0.06, 0, 0]} rotation-z={PI / 2} material={w}><torusGeometry args={[0.06, 0.016, 8, 16, PI]} /></mesh>
    <mesh position={[0, -0.9, 0]} material={std('#1a1a1a', 0.7)}><cylinderGeometry args={[0.02, 0.02, 0.03, 10]} /></mesh></group>; };
/** a small kid's backpack (dinosaur green, orange straps): at the back of a character - p = chest point, ry = the character's facing */
export const KidPack: React.FC<{p: V3; ry: number; s?: number}> = ({p, ry, s = 1}) => <group position={p} rotation-y={ry} scale={s}>
  <mesh position={[0, 0.04, -0.2]} material={std('#3aa87a', 0.6)} castShadow><boxGeometry args={[0.3, 0.34, 0.14]} /></mesh>
  <mesh position={[0, -0.04, -0.28]} material={std('#2a8a5a', 0.6)}><boxGeometry args={[0.22, 0.16, 0.04]} /></mesh>
  {[-0.07, -0.02, 0.03, 0.08].map((x, i) => <mesh key={i} position={[x, 0.22 - (i % 2) * 0.02, -0.2]} rotation-z={0.6} material={std('#f2c230', 0.6)}><coneGeometry args={[0.025, 0.06, 4]} /></mesh>)}
  {[-0.1, 0.1].map((x) => <mesh key={x} position={[x, 0.08, -0.12]} material={std('#f08a24', 0.6)}><boxGeometry args={[0.04, 0.3, 0.02]} /></mesh>)}</group>;
function lunchTex() { const [c, g] = cv(256, 160); g.fillStyle = '#e84a4a'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(128, 80, 92, 52, 0, 0, 7); g.fill();
  g.fillStyle = '#e84a4a'; g.font = 'bold 64px "Arial Black", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LEO', 128, 84);
  g.fillStyle = '#f2c230'; for (const [x, y] of [[28, 24], [228, 24], [28, 136], [228, 136]]) { g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); } return c; }
/** the lunch box: red, LEO on the front, a handle on top. p = the handle grip */
export const LunchBox: React.FC<{p: V3; ry?: number; s?: number}> = ({p, ry = 0, s = 1}) => { const red = std('#e84a4a', 0.4), f = texM('lunch', lunchTex, 0.4);
  return <group position={p} rotation-y={ry} scale={s}>
    <mesh position={[0, -0.14, 0]} material={red} castShadow><boxGeometry args={[0.26, 0.18, 0.12]} /></mesh>
    <mesh position={[0, -0.14, 0.0605]} material={f}><planeGeometry args={[0.25, 0.16]} /></mesh>
    <mesh position={[0, -0.14, -0.0605]} rotation-y={PI} material={f}><planeGeometry args={[0.25, 0.16]} /></mesh>
    <mesh position={[0, -0.03, 0]} rotation-x={0} material={std('#2a2a2a', 0.5)}><torusGeometry args={[0.05, 0.012, 8, 16, PI]} /></mesh></group>; };
/** Dad's lemonade jug */
export const Jug: React.FC<{p: V3; ry?: number; tip?: number}> = ({p, ry = 0, tip = 0}) => <group position={p} rotation={[0, ry, tip]}>
  <mesh position={[0, 0.11, 0]} material={mat('jugglass', () => new THREE.MeshPhysicalMaterial({color: '#f4f8f8', roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.5, thickness: 0.05}))}><cylinderGeometry args={[0.08, 0.09, 0.24, 20, 1, true]} /></mesh>
  <mesh position={[0, 0.09, 0]} material={std('#f6e26a', 0.2)}><cylinderGeometry args={[0.075, 0.085, 0.17, 20]} /></mesh>
  <mesh position={[0.1, 0.12, 0]} rotation-z={PI / 2} material={std('#e8eeee', 0.2)}><torusGeometry args={[0.05, 0.01, 8, 14, PI]} /></mesh></group>;

// ---------------------------------------------------------------- the room goes dark: a black veil round the camera (normal blending)
export const Dim: React.FC<{cam: THREE.Vector3; k: number}> = ({cam, k}) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({color: '#000000', transparent: true, depthTest: false, depthWrite: false, side: THREE.BackSide, fog: false, toneMapped: false}), []);
  if (k <= 0.001) return null; m.opacity = Math.min(0.9, k);
  return <mesh position={[cam.x, cam.y, cam.z]} material={m} renderOrder={998}><sphereGeometry args={[0.28, 16, 12]} /></mesh>; };

// ---------------------------------------------------------------- a soft glow halo (additive sprite): Leo's orange aura
const haloTex = () => tex('halo', () => { const [c, g] = cv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.35)');
  gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c; });
export const Halo: React.FC<{p: V3; col: string; s: number; o?: number}> = ({p, col, s, o = 1}) => { const m = useMemo(() => new THREE.SpriteMaterial({map: haloTex(), color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false}), [col]);
  m.opacity = o; if (o <= 0.001) return null; return <sprite material={m} position={p} scale={[s, s, s]} />; };
/** a blue undo burst seen from far away (its own materials, so many can fade separately): u 0..1 */
export const Burst: React.FC<{p: V3; u: number; s?: number; col?: string; cam: THREE.Vector3}> = ({p, u, s = 1, col = UNDO_COL, cam}) => {
  const ms = useMemo(() => ({g: new THREE.SpriteMaterial({map: haloTex(), color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false}),
    r: new THREE.MeshBasicMaterial({color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, side: THREE.DoubleSide})}), [col]);
  if (u <= 0 || u >= 1) return null; const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(cam, new THREE.Vector3(...p), new THREE.Vector3(0, 1, 0)));
  const r = s * (0.15 + 1.5 * (1 - (1 - u) ** 3)); ms.g.opacity = Math.sin(Math.min(1, u / 0.7) * PI) * 0.8; ms.r.opacity = 0.4 * (1 - u) ** 1.6;
  return <group position={p}><sprite material={ms.g} scale={[s * 2.4, s * 2.4, 1]} /><mesh quaternion={q} material={ms.r}><ringGeometry args={[r * 0.86, r, 48]} /></mesh></group>; };

// ---------------------------------------------------------------- the bubble of every undone mistake: a huge blue bubble over the town
const BUB_V = `varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-w.xyz); gl_Position = projectionMatrix * w; }`;
const BUB_F = `uniform vec3 col; uniform float k; uniform float t; varying vec3 vN; varying vec3 vV;
void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); float rim = pow(f, 2.2); float band = 0.5 + 0.5 * sin(vN.y * 9.0 + t * 1.3 + vN.x * 5.0);
  vec3 c = col * (0.18 + 1.25 * rim) + vec3(0.55, 0.85, 1.0) * pow(f, 6.0) * 0.8 + col * band * 0.05; gl_FragColor = vec4(c * k, (0.12 + 0.75 * rim) * k); }`;
type Item = {kind: number; p: V3; s: number; sp: number; ax: V3; a0: number};
// what floats inside: 0 burnt pancake, 1 vase, 2 dentures, 3 coffee cup, 4 ice cream, 5 hair clump, 6 snot blob, 7 broccoli, 8 newspaper
const KINDS = 9, PER = [34, 20, 24, 16, 14, 14, 14, 10, 12];
const items = (() => { let _it: Item[] | null = null; return () => _it ??= (() => { const r = R(77), o: Item[] = [];
  PER.forEach((n, kind) => { for (let i = 0; i < n; i++) { let x = 0, y = 0, z = 0; do { x = r() * 2 - 1; y = r() * 2 - 1; z = r() * 2 - 1; } while (x * x + y * y + z * z > 1);
    const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); o.push({kind, p: [x * 0.82, y * 0.8, z * 0.82], s: 0.75 + r() * 0.6, sp: 0.4 + r() * 1.4, ax: [v.x, v.y, v.z], a0: r() * 6.3}); } });
  return o; })(); })();
const itemGeo = (k: number): THREE.BufferGeometry => { switch (k) {
  case 0: return new THREE.CylinderGeometry(0.5, 0.5, 0.1, 18);
  case 1: return new THREE.LatheGeometry([[0, 0], [0.22, 0], [0.32, 0.25], [0.26, 0.55], [0.13, 0.75], [0.17, 0.9]].map(([x, y]) => new THREE.Vector2(x, y)), 16);
  case 2: return new THREE.TorusGeometry(0.28, 0.1, 8, 18, PI);
  case 3: return new THREE.CylinderGeometry(0.17, 0.13, 0.3, 16);
  case 4: return new THREE.ConeGeometry(0.14, 0.45, 10);
  case 5: return new THREE.IcosahedronGeometry(0.3, 0);
  case 6: return new THREE.SphereGeometry(0.2, 10, 8);
  case 7: return new THREE.IcosahedronGeometry(0.26, 1);
  default: return new THREE.BoxGeometry(0.6, 0.02, 0.8); } };
const itemMat = (k: number) => [std('#2a1a10', 0.8), std('#3a6ad8', 0.25), std('#f4f2ec', 0.3), std('#ffffff', 0.3), std('#f4a8c8', 0.5), std('#3a2414', 0.9), glowM('#9ad84a', 0.25), std('#3a8a2a', 0.8), paperM()][k];
/** the bubble at c with radius r; strain 0..1 makes it wobble and bulge; k fades it in */
/** burst = seconds since it popped (< 0 = whole): the skin flashes away, everything inside flies out and falls on the town */
export const MistakeBubble: React.FC<{c: V3; r: number; t: number; k?: number; strain?: number; light?: number; burst?: number}> = ({c, r, t, k = 1, strain = 0, light = 1, burst = -1}) => {
  const fl = useMemo(() => new THREE.SpriteMaterial({map: haloTex(), color: '#cfeeff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false}), []);
  const sh = useMemo(() => new THREE.ShaderMaterial({vertexShader: BUB_V, fragmentShader: BUB_F, uniforms: {col: {value: new THREE.Color(UNDO_COL)}, k: {value: 1}, t: {value: 0}}, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide}), []);
  const inner = useMemo(() => new THREE.MeshBasicMaterial({color: '#0a2a5a', transparent: true, opacity: 0.25, depthWrite: false, side: THREE.BackSide}), []);
  const meshes = useMemo(() => { const it = items(); return Array.from({length: KINDS}, (_, kind) => { const n = it.filter((q) => q.kind === kind).length, m = new THREE.InstancedMesh(itemGeo(kind), itemMat(kind), n);
    m.frustumCulled = false; m.castShadow = false; return m; }); }, []);
  // the contents swirl slowly round the vertical axis, each item tumbling on its own axis
  const it = items(), cnt = new Array(KINDS).fill(0), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), A = new THREE.Vector3();
  const b = Math.max(0, burst), out = burst >= 0;
  for (const q of it) { const sw = t * 0.12 * (0.6 + 0.4 * q.sp), x = q.p[0] * Math.cos(sw) - q.p[2] * Math.sin(sw), z = q.p[0] * Math.sin(sw) + q.p[2] * Math.cos(sw), bob = Math.sin(t * 0.7 + q.a0) * 0.03;
    P.set(x * r, (q.p[1] + bob) * r, z * r);
    if (out) { const L = Math.hypot(x, q.p[1] + 0.25, z) || 1, v = r * (0.55 + 0.35 * q.sp / 1.8); P.x += x / L * v * b; P.y += (q.p[1] + 0.25) / L * v * b - 4.9 * b * b * r / 34 * 3; P.z += z / L * v * b; }
    A.set(...q.ax); Q.setFromAxisAngle(A, q.a0 + t * q.sp + (out ? b * q.sp * 4 : 0)); const sc = q.s * r * 0.13; S.set(sc, sc, sc); M.compose(P, Q, S); meshes[q.kind].setMatrixAt(cnt[q.kind]++, M); }
  meshes.forEach((m) => { m.instanceMatrix.needsUpdate = true; });
  const skin = out ? 1 - sm(b / 0.16) : 1, grow = out ? 1 + 0.3 * sm(b / 0.16) : 1, pop = out ? Math.sin(Math.min(1, b / 0.9) * PI) * (1 - sm((b - 0.2) / 0.7)) : 0;
  sh.uniforms.k.value = k * skin; sh.uniforms.t.value = t; inner.opacity = 0.25 * k * skin; fl.opacity = Math.min(1, pop * 1.4);
  // strain: the skin wobbles (each axis out of phase) and bulges downward
  const w = strain * 0.045, sx = 1 + Math.sin(t * 7.1) * w, sy = 1 + Math.sin(t * 8.3 + 1.7) * w * 1.3 - strain * 0.03, sz = 1 + Math.sin(t * 6.4 + 3.1) * w;
  if (k <= 0.01) return null;
  return <group position={c}>
    <group scale={[sx, sy, sz]}>{skin > 0.005 && <group scale={grow}><mesh material={sh}><sphereGeometry args={[r, 96, 64]} /></mesh><mesh material={inner}><sphereGeometry args={[r * 0.995, 64, 48]} /></mesh></group>}
      {k > 0.3 && meshes.map((m, i) => <primitive key={i} object={m} />)}</group>
    {pop > 0.002 && <sprite material={fl} scale={[r * 5.5, r * 5.5, 1]} />}
    <pointLight position={[0, -r * 0.6, 0]} intensity={900 * light * k * (out ? Math.max(0.15 * (1 - sm(b / 1.5)), skin) + pop * 3 : 1)} distance={r * 6} decay={1.6} color={UNDO_COL} />
  </group>; };
