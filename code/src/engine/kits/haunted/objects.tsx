// ENGINE kit haunted/objects v2 (2026-12-20, 22_haunted): the dead relatives of WILLOW CREEK, back as household things.
// v2 = REALISTIC (the user: "the object make it realistic"); v1 (flat sticker faces) is kept in objects_v1.tsx.
// Each thing looks its age: the year its person died sets the model (the user: "make the object old when their old").
//   TOASTER  Grandma (d. 2019): a stainless 2-slot toaster (reflections, black bakelite ends, dial, lever, crumb tray, cord), cat-eye glasses.
//   ROOMBA   Grandpa (early 2000s): a first-generation silver robot vacuum (bumper, CLEAN button, dust bin, side brush); real googly eyes, walrus mustache, tweed cap.
//   FRIDGE   Aunt Sue (1970s): a glossy avocado enamel fridge, chrome bar handles, gaskets, kick grille, liner + door bins inside; curlers.
//   COUCH    Uncle Rick (1998): an overstuffed floral sofa (velvet sheen, piping, tufted buttons, turned feet), a cola can.
//   REMOTE   Mr. Nibbles the hamster: a glossy black 90s TV remote, rubber buttons, IR window; fuzzy ears, whiskers.
// The FACE (v2): real 3D features - glossy eyeballs with an iris texture that turn to `look`, eyelids made of the thing itself
// (chrome lids on the toaster, enamel on the fridge, fabric on the couch) that blink / wink / droop, 3D brows, 3D lips around a dark
// mouth with teeth + tongue, 3D cat-eye glasses, a 3D mustache. Same FaceP API as v1. Units: metres; a face looks +z.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {cv} from '../suburb/matlib';
import {std, Bx, Cy} from '../searchhistory/rooms';

export type V3 = [number, number, number];
const PI = Math.PI;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const MT = new Map<string, THREE.Material>();
const mat = <T extends THREE.Material>(k: string, f: () => T) => { if (!MT.has(k)) MT.set(k, f()); return MT.get(k)! as T; };
const TX = new Map<string, THREE.Texture>();
const ctex = (k: string, f: () => HTMLCanvasElement, rx = 1, ry = 1, srgb = true) => { if (!TX.has(k)) { const t = new THREE.CanvasTexture(f()); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); TX.set(k, t); } return TX.get(k)!; };
const GEO = new Map<string, THREE.BufferGeometry>();
let nMouth = 0;
const geo = (k: string, f: () => THREE.BufferGeometry) => { let g = GEO.get(k); if (!g) { if (k.startsWith('m:') && ++nMouth > 900) { for (const [q, h] of GEO) if (q.startsWith('m:')) { h.dispose(); GEO.delete(q); } nMouth = 1; } g = f(); GEO.set(k, g); } return g; };
const q = (x: number, k = 250) => Math.round(x * k) / k;

// ------------------------------------------------------------------ reflections: one PMREM'd studio-room environment per renderer
const ENVS = new WeakMap<object, THREE.Texture>();
const ENVM: THREE.MeshStandardMaterial[] = [];
let ENV_K = 1;
export const useEnv = () => { const gl = useThree((s) => s.gl); let e = ENVS.get(gl);
  if (!e) { const pm = new THREE.PMREMGenerator(gl), room = new RoomEnvironment(); e = pm.fromScene(room, 0.035).texture; pm.dispose(); ENVS.set(gl, e); }
  return e; };
/** a material that reflects the room (its reflection strength follows envLevel) */
export const emat = <T extends THREE.MeshStandardMaterial>(k: string, env: THREE.Texture, f: () => T, ei = 1) => mat(k, () => { const m = f(); m.envMap = env; m.userData.ei = ei; m.envMapIntensity = ei * ENV_K; ENVM.push(m); return m; });
/** reflection strength for every object material: 1 by day, low at night (call once per frame before the objects render) */
export const envLevel = (k: number) => { if (k === ENV_K) return; ENV_K = k; for (const m of ENVM) m.envMapIntensity = (m.userData.ei as number) * k; };
export const phys = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o);

/** a box with rounded edges (all 12), w x h x d, radius r */
export const rbox = (w: number, h: number, d: number, r: number) => geo(`rb:${w}:${h}:${d}:${r}`, () => {
  const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -y); s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, h / 2, x, h / 2);
  s.lineTo(-x, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
  const g = new THREE.ExtrudeGeometry(s, {depth: Math.max(0.001, d - 2 * r), bevelEnabled: true, bevelSize: r * 0.999, bevelThickness: r, bevelSegments: 8, curveSegments: 12});
  g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return g; });
/** the same rounded box with welded, smooth normals (no facets in sharp reflections) and a planar xy uv (0..1 over w x h): for metal + enamel */
export const rboxS = (w: number, h: number, d: number, r: number) => geo(`rbs:${w}:${h}:${d}:${r}`, () => {
  const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.absarc(x, -y, r, -PI / 2, 0, false); s.lineTo(w / 2, y); s.absarc(x, y, r, 0, PI / 2, false);
  s.lineTo(-x, h / 2); s.absarc(-x, y, r, PI / 2, PI, false); s.lineTo(-w / 2, -y); s.absarc(-x, -y, r, PI, PI * 1.5, false);
  let g: THREE.BufferGeometry = new THREE.ExtrudeGeometry(s, {depth: Math.max(0.001, d - 2 * r), bevelEnabled: true, bevelSize: r * 0.999, bevelThickness: r, bevelSegments: 12, curveSegments: 14});
  g.translate(0, 0, -(d - 2 * r) / 2); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-5); g.computeVertexNormals();
  const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / w + 0.5; uv[i * 2 + 1] = p.getY(i) / h + 0.5; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; });
export const RBox: React.FC<{s: V3; r: number; p?: V3; m: THREE.Material; ry?: number; rx?: number; rz?: number; cast?: boolean; smooth?: boolean}> = ({s, r, p = [0, 0, 0], m, ry = 0, rx = 0, rz = 0, cast = true, smooth = false}) =>
  <mesh geometry={(smooth ? rboxS : rbox)(s[0], s[1], s[2], r)} position={p} rotation={[rx, ry, rz]} material={m} castShadow={cast} receiveShadow />;
/** a flat rounded-rectangle frame (w x d outside, wall t, corner r), height h, lying in xz, top at y = h */
const frameGeo = (w: number, d: number, r: number, t: number, h: number) => geo(`fr:${w}:${d}:${r}:${t}:${h}`, () => {
  const rr = (s: THREE.Path, W: number, D: number, R0: number) => { const x = W / 2 - R0, y = D / 2 - R0; s.moveTo(-x, -D / 2); s.lineTo(x, -D / 2); s.quadraticCurveTo(W / 2, -D / 2, W / 2, -y); s.lineTo(W / 2, y);
    s.quadraticCurveTo(W / 2, D / 2, x, D / 2); s.lineTo(-x, D / 2); s.quadraticCurveTo(-W / 2, D / 2, -W / 2, y); s.lineTo(-W / 2, -y); s.quadraticCurveTo(-W / 2, -D / 2, -x, -D / 2); };
  const s = new THREE.Shape(); rr(s, w, d, r); const hole = new THREE.Path(); rr(hole, w - 2 * t, d - 2 * t, Math.max(0.0005, r - t)); s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, {depth: h * 0.4, bevelEnabled: true, bevelSize: t * 0.3, bevelThickness: h * 0.3, bevelSegments: 4, curveSegments: 8});
  g.rotateX(-PI / 2); g.translate(0, h * 0.3, 0); g.computeVertexNormals(); return g; });
/** a turned / lathed solid from a profile [[radius, y], ...] */
const lathe = (k: string, pts: [number, number][], seg = 48) => geo('la:' + k, () => { const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg); g.computeVertexNormals(); return g; });

// ------------------------------------------------------------------ textures
function brushed(base: string, seed: number) { const S = 512, [c, g] = cv(S, S), r = R(seed); g.fillStyle = base; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 1400; i++) { const v = r(); g.fillStyle = v < 0.5 ? `rgba(255,255,255,${0.02 + r() * 0.05})` : `rgba(0,0,0,${0.012 + r() * 0.03})`; g.fillRect(0, r() * S, S, 0.6 + r()); }
  for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(90,90,90,${0.06 + r() * 0.1})`; g.lineWidth = 0.6; g.beginPath(); const x = r() * S, y = r() * S; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 50, y + (r() - 0.5) * 8); g.stroke(); }   // 7 years of toast
  return c; }
/** roughness map for the steel: brushed streaks (green channel is what three reads) */
function brushedRough(seed: number) { const S = 512, [c, g] = cv(S, S), r = R(seed); g.fillStyle = '#4a4a4a'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 900; i++) { const v = 60 + r() * 40; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, r() * S, S, 0.5 + r() * 1.2); }
  for (let i = 0; i < 18; i++) { g.fillStyle = 'rgba(150,150,150,0.35)'; g.beginPath(); g.ellipse(r() * S, r() * S, 6 + r() * 16, 4 + r() * 10, r() * 3, 0, 7); g.fill(); }   // fingerprints
  return c; }
function floral() { const S = 1024, [c, g] = cv(S, S), r = R(1998); g.fillStyle = '#c89aa0'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 14000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(60,20,30,0.06)'; g.fillRect(r() * S, r() * S, 2, 2); }
  for (let i = 0; i < 30; i++) { const x = r() * S, y = r() * S, k = 40 + r() * 34;
    for (let q2 = 0; q2 < 3; q2++) { g.save(); g.translate(x, y); g.rotate(r() * 7); const lg = g.createLinearGradient(0, 0, k * 1.8, 0); lg.addColorStop(0, '#1e5e5c'); lg.addColorStop(1, '#3a8a86'); g.fillStyle = lg;
      g.beginPath(); g.ellipse(k * 1.1, 0, k * 0.7, k * 0.28, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(10,40,40,0.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(k * 0.4, 0); g.lineTo(k * 1.8, 0); g.stroke(); g.restore(); }
    const pc = ['#8a2a4a', '#a83a5a', '#e8c0b0', '#6a1a3a'][Math.floor(r() * 4)];
    for (let q2 = 0; q2 < 6; q2++) { const a = q2 / 6 * PI * 2, px = x + Math.cos(a) * k * 0.5, py = y + Math.sin(a) * k * 0.5, rg = g.createRadialGradient(px, py, 0, px, py, k * 0.5);
      rg.addColorStop(0, pc); rg.addColorStop(1, 'rgba(40,10,20,0.9)'); g.fillStyle = rg; g.beginPath(); g.ellipse(px, py, k * 0.45, k * 0.3, a, 0, 7); g.fill(); }
    g.fillStyle = '#f2d8a0'; g.beginPath(); g.arc(x, y, k * 0.28, 0, 7); g.fill(); g.fillStyle = 'rgba(120,70,20,0.6)'; for (let d = 0; d < 9; d++) { g.beginPath(); g.arc(x + (r() - 0.5) * k * 0.3, y + (r() - 0.5) * k * 0.3, 2, 0, 7); g.fill(); } }
  g.fillStyle = 'rgba(80,50,40,0.1)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(r() * S, r() * S, 40 + r() * 80, 20 + r() * 40, r() * 3, 0, 7); g.fill(); }   // 26 years of sitting
  return c; }
/** woven fabric bump (a fine basket weave) */
function weave() { const S = 256, [c, g] = cv(S, S); g.fillStyle = '#808080'; g.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 4) for (let x = 0; x < S; x += 4) { const odd = ((x + y) / 4) % 2; g.fillStyle = odd ? '#b0b0b0' : '#5a5a5a'; g.fillRect(x, y, odd ? 4 : 3, odd ? 3 : 4); }
  return c; }
function doilyTex() { const S = 512, [c, g] = cv(S, S); g.clearRect(0, 0, S, S); g.fillStyle = '#fbf8f0'; g.beginPath();
  for (let a = 0; a <= 144; a++) { const th = a / 144 * PI * 2, rr = 236 + 16 * Math.cos(th * 18); g.lineTo(S / 2 + Math.cos(th) * rr, S / 2 + Math.sin(th) * rr); } g.fill();
  g.strokeStyle = 'rgba(200,190,170,0.8)'; g.lineWidth = 2; for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(S / 2, S / 2, 30 + k * 24, 0, 7); g.stroke(); }
  for (let k = 0; k < 4; k++) for (let a = 0; a < 24 + k * 6; a++) { const th = a / (24 + k * 6) * PI * 2, rr = 60 + k * 48; g.fillStyle = '#ddd4bc'; g.beginPath(); g.arc(S / 2 + Math.cos(th) * rr, S / 2 + Math.sin(th) * rr, 8 + k * 2, 0, 7); g.fill(); }
  return c; }
function magnetsTex() { const W = 256, H = 512, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  g.fillStyle = '#f4f0e0'; g.save(); g.translate(60, 150); g.rotate(-0.08); g.fillRect(-46, -60, 92, 120); g.fillStyle = '#c83a2a'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.fillText('1978', 0, -32);
  g.strokeStyle = '#8a8a8a'; g.lineWidth = 1; for (let y = -20; y < 56; y += 13) for (let x = -40; x < 40; x += 13) g.strokeRect(x, y, 13, 13); g.restore();
  g.save(); g.translate(180, 120); g.rotate(0.1); g.fillStyle = '#fff'; g.fillRect(-40, -50, 80, 100); g.fillStyle = '#3a6ad8'; g.font = 'bold 15px Arial'; g.textAlign = 'center'; g.fillText('DIET', 0, -20); g.fillText('STARTS', 0, 0); g.fillText('MONDAY', 0, 20); g.restore();
  const L = 'SUE', C = ['#e84a4a', '#f2c230', '#3a8ac8']; for (let i = 0; i < 3; i++) { g.fillStyle = C[i]; g.font = 'bold 54px Arial'; g.fillText(L[i], 70 + i * 46, 330 + (i % 2) * 10); }
  g.fillStyle = '#e8a0b0'; g.beginPath(); g.arc(80, 420, 22, 0, 7); g.fill(); g.fillStyle = '#3aa87a'; g.beginPath(); g.arc(190, 430, 18, 0, 7); g.fill(); return c; }
/** an iris: limbal ring, radial fibres, a lighter collarette, the pupil; planar uv (0..1 across the cap) */
function irisTex(col: string) { const S = 256, [c, g] = cv(S, S), r = R(col.length * 31 + col.charCodeAt(2)), m = S / 2;
  g.fillStyle = '#f6f4f0'; g.fillRect(0, 0, S, S);
  const base = new THREE.Color(col), lite = base.clone().lerp(new THREE.Color('#f0e0b0'), 0.35), dark = base.clone().multiplyScalar(0.45);
  const rg = g.createRadialGradient(m, m, 0, m, m, m * 0.96); rg.addColorStop(0, '#' + lite.getHexString()); rg.addColorStop(0.55, '#' + base.getHexString()); rg.addColorStop(0.86, '#' + dark.getHexString()); rg.addColorStop(0.93, '#18120e'); rg.addColorStop(1, 'rgba(24,18,14,0)');
  g.fillStyle = rg; g.beginPath(); g.arc(m, m, m * 0.98, 0, 7); g.fill();
  for (let i = 0; i < 160; i++) { const a = r() * PI * 2, r0 = m * (0.36 + r() * 0.1), r1 = m * (0.7 + r() * 0.2); g.strokeStyle = r() < 0.5 ? `rgba(255,240,210,${0.1 + r() * 0.15})` : `rgba(0,0,0,${0.1 + r() * 0.15})`; g.lineWidth = 1 + r();
    g.beginPath(); g.moveTo(m + Math.cos(a) * r0, m + Math.sin(a) * r0); g.lineTo(m + Math.cos(a + 0.05) * r1, m + Math.sin(a + 0.05) * r1); g.stroke(); }
  g.fillStyle = '#060404'; g.beginPath(); g.arc(m, m, m * 0.36, 0, 7); g.fill();
  return c; }
function poresTex() { const S = 256, [c, g] = cv(S, S), r = R(77); g.fillStyle = '#e8e0d0'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 1600; i++) { const v = 150 + r() * 70; g.fillStyle = `rgba(${v},${v * 0.92},${v * 0.8},0.6)`; g.beginPath(); g.ellipse(r() * S, r() * S, 1 + r() * 3, 1 + r() * 2, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(90,70,50,${0.25 + r() * 0.3})`; g.beginPath(); g.ellipse(r() * S, r() * S, 1 + r() * 2.5, 0.8 + r() * 1.6, r() * 3, 0, 7); g.fill(); }
  return c; }
function tweedTex() { const S = 256, [c, g] = cv(S, S), r = R(1953); g.fillStyle = '#6a5a44'; g.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 8) for (let x = 0; x < S; x += 2) { const up = Math.floor(x / 16) % 2, yy = y + ((x % 16) * (up ? 0.5 : -0.5)); g.fillStyle = r() < 0.5 ? 'rgba(40,30,20,0.35)' : 'rgba(200,180,140,0.25)'; g.fillRect(x, yy, 2, 3); }
  for (let i = 0; i < 300; i++) { g.fillStyle = ['rgba(160,60,40,0.4)', 'rgba(60,90,60,0.35)', 'rgba(230,210,170,0.4)'][i % 3]; g.fillRect(r() * S, r() * S, 2, 1); }
  return c; }
function furTex(seed: number) { const S = 256, [c, g] = cv(S, S), r = R(seed); g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) { const x = r() * S, y = r() * S, v = 150 + r() * 105; g.strokeStyle = `rgba(${v},${v},${v},0.7)`; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y + 6 + r() * 10); g.stroke(); }
  return c; }
function softTex() { const S = 128, [c, g] = cv(S, S), rg = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  rg.addColorStop(0, 'rgba(255,255,255,0.9)'); rg.addColorStop(0.4, 'rgba(255,255,255,0.45)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, S, S); return c; }
function grilleTex() { const W = 256, H = 64, [c, g] = cv(W, H); g.fillStyle = '#1a1a18'; g.fillRect(0, 0, W, H); g.fillStyle = '#4a4a44'; for (let y = 4; y < H; y += 8) g.fillRect(4, y, W - 8, 3); return c; }
function plateTex(word: string, col: string, bg: string) { const W = 256, H = 64, [c, g] = cv(W, H); g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = col; g.font = 'italic bold 40px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, W / 2, H / 2 + 2); return c; }
function canTex() { const W = 256, H = 128, [c, g] = cv(W, H); g.fillStyle = '#c8202a'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.fillRect(0, 70, W, 6); g.font = 'italic bold 44px Georgia'; g.textAlign = 'center'; g.fillText('COLA', 64, 58); g.fillText('COLA', 192, 58); return c; }

// ------------------------------------------------------------------ the FACE (v2, 3D)
export type FaceP = {
  t: number; talk?: number; shape?: 'o' | 'e' | 'm'; blink?: boolean; seed?: number;
  look?: [number, number];   // eyes -1..1 (x right, y up)
  brow?: number;             // -1 angry .. 0 .. 1 raised (surprise / worry)
  mood?: number;             // -1 frown .. 0 flat .. 1 big smile
  smirk?: number;            // 0..1 the right corner up, the left flat (Grandma)
  open?: number;             // eyes 0 shut .. 1 open .. 1.4 wide (shock)
  wink?: number;             // 0..1 the face's left eye (its x < 0 side as seen) shuts
  sleepy?: number;           // 0..1 heavy upper lids (Uncle Rick)
  gape?: number;             // 0..1 the mouth forced open (shock / eating)
  col?: string;              // eye white
  iris?: string;             // iris colour
  browCol?: string; brows?: 'thin' | 'bushy' | 'none';
  lashes?: boolean; lip?: string; shadow?: string;   // eyeshadow colour (paints the upper lids)
  glasses?: string; catEye?: boolean; mustache?: string; blush?: string; wrinkles?: boolean; teeth?: 'buck' | 'row';
};
/** blink: a quick shut every few seconds (deterministic) */
export const blinkAt = (t: number, seed = 0) => { const P = 3.1 + (seed % 5) * 0.37, u = ((t + seed * 1.37) % P) / P * P; return u < 0.14 ? 1 - Math.abs(u - 0.07) / 0.07 : 0; };

// unit-face layout (face width 1)
const EX = 0.21, EY = 0.12, ER = 0.125, EZ = -0.35 * ER;   // eye centre, radius, sunk 35% of a radius into the surface
const sphere = (r: number, ws: number, hs: number, t0 = 0, tl = PI) => geo(`sp:${r}:${ws}:${hs}:${t0}:${tl}`, () => new THREE.SphereGeometry(r, ws, hs, 0, PI * 2, t0, tl));
/** the iris cap on the eyeball, its pole on +z, planar uv over the cap */
const irisGeo = () => geo('iris', () => { const th = 0.5, g = new THREE.SphereGeometry(ER * 1.004, 40, 10, 0, PI * 2, 0, th); g.rotateX(PI / 2);
  const p = g.attributes.position, uv = g.attributes.uv, rr = ER * 1.004 * Math.sin(th); for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / (2 * rr), 0.5 + p.getY(i) / (2 * rr)); uv.needsUpdate = true; return g; });
const torusArc = (R0: number, tube: number, arc: number) => geo(`ta:${R0}:${tube}:${arc}`, () => new THREE.TorusGeometry(R0, tube, 8, 36, arc));
const capsule = (r: number, len: number) => geo(`cap:${r}:${len}`, () => { const g = new THREE.CapsuleGeometry(r, len, 6, 12); g.rotateZ(PI / 2); return g; });
const catShape = () => { const s = new THREE.Shape(); s.moveTo(-0.17, -0.06); s.bezierCurveTo(-0.2, 0.12, -0.12, 0.17, 0.02, 0.15); s.lineTo(0.22, 0.2); s.bezierCurveTo(0.2, 0.06, 0.16, -0.12, 0.0, -0.13); s.bezierCurveTo(-0.1, -0.13, -0.16, -0.1, -0.17, -0.06); return s; };
const lensPath = () => { const h = new THREE.Path(); h.absellipse(0.01, 0.015, 0.135, 0.12, 0, PI * 2, true, 0); return h; };
const catFrameGeo = () => geo('catf', () => { const s = catShape(); s.holes.push(lensPath());
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.012, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 3, curveSegments: 24}); g.computeVertexNormals(); return g; });
const roundFrameGeo = () => geo('rndf', () => new THREE.TorusGeometry(0.16, 0.014, 10, 48));
const lensGeo = (cat: boolean) => geo('lens' + cat, () => { if (cat) { const s = new THREE.Shape(); s.absellipse(0.01, 0.015, 0.135, 0.12, 0, PI * 2, false, 0); return new THREE.ShapeGeometry(s, 24); } return new THREE.CircleGeometry(0.155, 40); });
const stacheGeo = () => geo('stache3', () => { const s = new THREE.Shape(); s.moveTo(0, 0.02); s.bezierCurveTo(0.06, 0.07, 0.16, 0.06, 0.22, -0.04); s.bezierCurveTo(0.17, -0.02, 0.12, -0.06, 0.06, -0.04); s.bezierCurveTo(0.03, -0.03, 0.01, -0.02, 0, -0.01);
  s.bezierCurveTo(-0.01, -0.02, -0.03, -0.03, -0.06, -0.04); s.bezierCurveTo(-0.12, -0.06, -0.17, -0.02, -0.22, -0.04); s.bezierCurveTo(-0.16, 0.06, -0.06, 0.07, 0, 0.02);
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.01, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.012, bevelSegments: 5, curveSegments: 20}); g.computeVertexNormals();
  const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * 3 + 0.5, p.getY(i) * 3 + 0.5); return g; });

/** the mouth: upper + lower 3D lips around a dark inside, teeth along the top edge, a tongue on the bottom (all in unit-face space) */
type Bz = [number, number, number, number];   // cubic bezier in x from -a..a: [corner y left, control y, control y, corner y right] (symmetric x)
function mouthParts(hw: number, cy: number, smL: number, smR: number, o: number, round: number) {
  const mid = (smL + smR) / 2, L = cy + smL, Rr = cy + smR;
  const seam = cy - mid * 0.85;
  const iTop = seam + o * 0.42 + round * o * 0.3, iBot = seam - o * 1.05 - round * o * 0.3;
  const oTop = iTop + 0.05, oBot = iBot - 0.068;
  const ih = hw - 0.012;   // the inner corners sit just inside the outer ones (no knife-edge lips)
  const bez = (s: THREE.Path, a: number, y0: number, c: number, y1: number, rev = false, k = 0.5) => { if (!rev) s.bezierCurveTo(-a * k, c, a * k, c, a, y1); else s.bezierCurveTo(a * k, c, -a * k, c, -a, y0); };
  const key = `m:${q(hw)}:${q(cy)}:${q(smL)}:${q(smR)}:${q(o)}:${round}`;
  const upper = geo(key + ':u', () => { const s = new THREE.Shape(); s.moveTo(-hw, L);
    s.bezierCurveTo(-hw * 0.55, oTop, -hw * 0.18, oTop + 0.006, 0, oTop - 0.012); s.bezierCurveTo(hw * 0.18, oTop + 0.006, hw * 0.55, oTop, hw, Rr);   // cupid's bow
    s.lineTo(ih, Rr - 0.004); bez(s, ih, L - 0.004, iTop, Rr - 0.004, true); s.lineTo(-hw, L); return lipX(s); });
  const lower = geo(key + ':l', () => { const s = new THREE.Shape(); s.moveTo(-ih, L - 0.006); bez(s, ih, L - 0.006, iBot, Rr - 0.006, false, 0.55); s.lineTo(hw, Rr);
    s.bezierCurveTo(hw * 0.6, oBot, -hw * 0.6, oBot, -hw, L); s.lineTo(-ih, L - 0.006); return lipX(s); });
  const open = iTop - iBot;
  const inside = open > 0.006 ? geo(key + ':i', () => { const s = new THREE.Shape(); s.moveTo(-ih, L - 0.004); bez(s, ih, L, iTop, Rr - 0.004); bez(s, ih, L - 0.006, iBot, Rr - 0.006, true, 0.55); return new THREE.ShapeGeometry(s, 16); }) : null;
  const tH = Math.min(0.04, open * 0.42), gH = Math.min(0.06, open * 0.45);
  const teeth = open > 0.02 ? geo(key + ':t', () => { const s = new THREE.Shape(), a = ih * 0.86; s.moveTo(-a, L - 0.01); s.bezierCurveTo(-a * 0.5, iTop - 0.004, a * 0.5, iTop - 0.004, a, Rr - 0.01);
    s.bezierCurveTo(a * 0.5, iTop - 0.004 - tH * 1.3, -a * 0.5, iTop - 0.004 - tH * 1.3, -a, L - 0.01); return new THREE.ShapeGeometry(s, 12); }) : null;
  const tongue = open > 0.03 ? geo(key + ':g', () => { const s = new THREE.Shape(), a = ih * 0.6, b = iBot + 0.006; s.moveTo(-a, (L + b) / 2); s.bezierCurveTo(-a * 0.6, b + gH * 1.6, a * 0.6, b + gH * 1.6, a, (Rr + b) / 2);
    s.bezierCurveTo(a * 0.6, b - 0.01, -a * 0.6, b - 0.01, -a, (L + b) / 2); return new THREE.ShapeGeometry(s, 12); }) : null;
  const seamG = open <= 0.006 ? geo(key + ':s', () => { const s = new THREE.Shape(); s.moveTo(-ih, L - 0.004); bez(s, ih, L, iTop + 0.004, Rr - 0.004); bez(s, ih, L - 0.004, iTop - 0.006, Rr - 0.004, true); return new THREE.ShapeGeometry(s, 16); }) : null;
  return {upper, lower, inside, teeth, tongue, seamG, iTop, iBot};
}
function lipX(s: THREE.Shape) { const g = new THREE.ExtrudeGeometry(s, {depth: 0.002, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.006, bevelSegments: 4, curveSegments: 18}); g.translate(0, 0, 0.016); g.computeVertexNormals(); return g; }

/** a 3D face, `w` metres across, centred at the origin, looking +z. lidM: what the eyelids are made of (the thing's own surface). */
export const Face: React.FC<{f: FaceP; w: number; p?: V3; rx?: number; ry?: number; rz?: number; lidM?: THREE.Material}> = ({f, w, p = [0, 0, 0], rx = 0, ry = 0, rz = 0, lidM}) => {
  const env = useEnv();
  const talk = cl(f.talk ?? 0), sh = f.shape, seed = f.seed ?? 0;
  const bl = f.blink === false ? 0 : blinkAt(f.t, seed), open = (f.open ?? 1) * (1 - bl), sleepy = f.sleepy ?? 0;
  const lx = cl(f.look?.[0] ?? 0, -1, 1), ly = cl(f.look?.[1] ?? 0, -1, 1), brow = cl(f.brow ?? 0, -1, 1), mood = cl(f.mood ?? 0, -1, 1), smirk = f.smirk ?? 0;
  const gape = cl(f.gape ?? 0), o = Math.max(sh === 'm' ? 0 : talk * 0.15, gape * 0.28), round = sh === 'o' ? 1 : 0;
  const hw = (sh === 'o' ? 0.12 : sh === 'e' ? 0.19 : 0.165) * (1 + 0.15 * Math.max(0, mood)) * (1 - 0.25 * gape * round), cy = -0.21;
  const smL = mood * 0.06, smR = mood * 0.06 + smirk * 0.065;
  const white = emat(`eyeW:${f.col ?? 'w'}`, env, () => phys({color: f.col ?? '#f4f2ec', roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.04}), 0.9);
  const irisM = emat(`iris:${f.iris ?? 'b'}`, env, () => phys({map: ctex('iris' + (f.iris ?? '#6a4424'), () => irisTex(f.iris ?? '#6a4424')), roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.03, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1}), 0.9);
  const lid = f.shadow ? emat('shadow2:' + f.shadow, env, () => phys({color: f.shadow, roughness: 0.5, metalness: 0.15, clearcoat: 0.35, side: THREE.DoubleSide}), 0.35)
    : lidM ?? std('#9a8a7a', 0.5);
  const lidLo = lidM ?? std('#9a8a7a', 0.5);
  const browM = mat('brow:' + (f.browCol ?? '#2a1a10'), () => new THREE.MeshStandardMaterial({color: f.browCol ?? '#2a1a10', roughness: 0.95, map: ctex('fur1', () => furTex(3))}));
  const lipM = emat('lip:' + (f.lip ?? 'n'), env, () => phys({color: f.lip ?? '#8a4a48', roughness: f.lip ? 0.3 : 0.55, clearcoat: f.lip ? 0.8 : 0.2, clearcoatRoughness: 0.15}), 0.6);
  const darkM = std('#1e0608', 0.8), tongueM = std('#c8485e', 0.45), teethM = emat('teeth', env, () => phys({color: '#f2eee2', roughness: 0.25, clearcoat: 0.7}), 0.6);
  const bushy = f.brows === 'bushy';
  const eyes = [-1, 1].map((sx) => {
    const op = sx < 0 ? open * (1 - cl(f.wink ?? 0)) : open;
    // lids pivot on the eye's horizontal axis: upper opens upward (negative x-rotation), lower downward; meet just under the middle when shut
    const aU = 0.06 - Math.min(op, 1.45) * 0.74 + sleepy * 0.62 - ly * 0.14 * cl(op) + Math.max(0, -brow) * 0.12;
    const aL = 0.02 + Math.min(op, 1.3) * 0.5 - Math.max(0, mood) * 0.16 - (sx > 0 ? smirk * 0.08 : 0);
    const tilt = sx * (-brow * 0.18);   // angry: the inner lid corners drop
    return <group key={sx} position={[sx * EX, EY, EZ]}>
      <mesh geometry={sphere(ER, 40, 28)} material={white} />
      <group rotation={[-ly * 0.38, lx * 0.5, 0]}><mesh geometry={irisGeo()} material={irisM} /></group>
      <group rotation-z={tilt}>
        <group rotation-x={aU}>
          <mesh geometry={sphere(ER * 1.07, 40, 14, 0, PI / 2)} material={lid} />
          <mesh geometry={torusArc(ER * 1.07, ER * 0.06, PI * 2)} rotation-x={PI / 2} material={lid} />
          {f.lashes && [0.15, 0.45, 0.75, 1.02].map((a, i) => <group key={i} position={[sx * Math.sin(a) * ER * 1.1, 0, Math.cos(a) * ER * 1.1]} rotation-y={sx * a}>
            <group rotation-x={0.75 + i * 0.05}><mesh position={[0, ER * 0.24, 0]} material={std('#0a080a', 0.5)}><cylinderGeometry args={[0.003, 0.008, ER * 0.5, 6]} /></mesh></group></group>)}
        </group>
        <group rotation-x={aL}>
          <mesh geometry={sphere(ER * 1.06, 40, 14, PI / 2, PI / 2)} material={lidLo} />
          <mesh geometry={torusArc(ER * 1.06, ER * 0.05, PI * 2)} rotation-x={PI / 2} material={lidLo} />
        </group>
      </group>
      {f.wrinkles && <><mesh geometry={torusArc(ER * 1.3, 0.006, PI * 0.42)} position={[0, -0.01, -EZ + 0.002]} rotation-z={PI * 1.29} material={std('#6a6a70', 0.55, 0.4)} />
        <mesh geometry={torusArc(ER * 1.45, 0.006, PI * 0.16)} position={[0, 0, -EZ + 0.002]} rotation-z={sx < 0 ? PI * 0.92 : -PI * 0.08} material={std('#6a6a70', 0.55, 0.4)} /></>}
    </group>; });
  const brows = f.brows === 'none' ? null : [-1, 1].map((sx) => { const tilt = -sx * brow * 0.4 + (brow > 0 ? sx * brow * 0.1 : 0) + sx * 0.06;
    const y = EY + ER * 1.07 + 0.075 + Math.max(0, brow) * 0.055 - Math.max(0, -brow) * 0.02 + Math.max(0, open - 1) * 0.12 - sleepy * 0.02;
    return <mesh key={'b' + sx} geometry={capsule(bushy ? 0.034 : 0.022, bushy ? 0.17 : 0.18)} position={[sx * EX, y, 0.012]} rotation-z={tilt} scale={[1, 1, 0.55]} material={browM} />; });
  const M = mouthParts(hw, cy, smL, smR, o, round);
  return <group position={p} rotation={[rx, ry, rz]} scale={[w, w, w]}>
    {f.blush && [-1, 1].map((sx) => <mesh key={'c' + sx} position={[sx * 0.32, -0.07, 0.003]} scale={[0.1, 0.06, 1]} material={mat('blush:' + f.blush, () => new THREE.MeshBasicMaterial({color: f.blush, map: ctex('soft', softTex), transparent: true, opacity: 0.55, depthWrite: false}))}><planeGeometry args={[2, 2]} /></mesh>)}
    {eyes}{brows}
    {M.inside && <mesh geometry={M.inside} position={[0, 0, 0.004]} material={darkM} />}
    {M.tongue && <mesh geometry={M.tongue} position={[0, 0, 0.008]} material={tongueM} />}
    {M.teeth && f.teeth !== 'buck' && <mesh geometry={M.teeth} position={[0, 0, 0.012]} material={teethM} />}
    <mesh geometry={M.upper} material={lipM} />
    <mesh geometry={M.lower} material={lipM} />
    {M.seamG && <mesh geometry={M.seamG} position={[0, 0, 0.036]} material={darkM} />}
    {f.teeth === 'buck' && [-1, 1].map((sx) => <RBox key={'t' + sx} s={[0.052, 0.085, 0.02]} r={0.008} p={[sx * 0.028, M.iTop - 0.03 - o * 0.15, 0.03]} m={teethM} cast={false} />)}
    {f.mustache && <mesh geometry={stacheGeo()} position={[0, -0.095 + talk * 0.025, 0.03]} scale={[1.25, 1.3 + talk * 0.25, 1]} material={mat('stache:' + f.mustache, () => new THREE.MeshStandardMaterial({color: f.mustache, roughness: 0.95, map: ctex('fur2', () => furTex(9))}))} />}
    {f.glasses && <Glasses col={f.glasses} cat={!!f.catEye} env={env} />}
  </group>;
};
/** glasses in front of the eyes, with little arms back into the surface */
const Glasses: React.FC<{col: string; cat: boolean; env: THREE.Texture}> = ({col, cat, env}) => {
  const fm = emat('frame:' + col, env, () => phys({color: col, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05}), 0.8);
  const lens = emat('lens2', env, () => phys({color: '#dfe8ee', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.07, depthWrite: false, clearcoat: 1}), 0.8);
  const z = EZ + ER + 0.05;
  return <group>
    {[-1, 1].map((sx) => <group key={sx} position={[sx * EX, EY, z]} scale={[sx, 1, 1]}>
      <mesh geometry={cat ? catFrameGeo() : roundFrameGeo()} material={fm} />
      <mesh geometry={lensGeo(cat)} position={[0, 0, 0.006]} material={lens} />
      <mesh position={[cat ? 0.215 : 0.17, cat ? 0.1 : 0.02, -z / 2]} rotation-x={PI / 2} material={fm}><cylinderGeometry args={[0.012, 0.012, z, 8]} /></mesh></group>)}
    <mesh geometry={capsule(0.012, 0.06)} position={[0, EY + 0.05, z + 0.006]} material={fm} />
  </group>;
};

// ------------------------------------------------------------------ TOAST (shared: in the toaster, in the air, on the plate)
const toastGeo = () => geo('toast', () => { const s = new THREE.Shape();
  s.moveTo(-0.05, -0.06); s.lineTo(0.05, -0.06); s.quadraticCurveTo(0.057, -0.06, 0.057, -0.052); s.lineTo(0.057, 0.03);
  s.bezierCurveTo(0.072, 0.036, 0.074, 0.07, 0.05, 0.08); s.bezierCurveTo(0.03, 0.09, -0.03, 0.09, -0.05, 0.08); s.bezierCurveTo(-0.074, 0.07, -0.072, 0.036, -0.057, 0.03);
  s.lineTo(-0.057, -0.052); s.quadraticCurveTo(-0.057, -0.06, -0.05, -0.06);
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.003, bevelSegments: 3, curveSegments: 14}); g.translate(0, 0, -0.004); g.computeVertexNormals(); return g; });
export const toastCol = (burnt: number) => new THREE.Color('#ecc488').lerp(new THREE.Color('#c07a34'), cl(burnt * 2)).lerp(new THREE.Color('#1c1410'), cl(burnt * 1.4 - 0.4));
/** one slice: centred, standing in the xy plane (bottom at y -0.06); burnt 0 bread .. 0.5 golden .. 1 coal */
export const Toast: React.FC<{p?: V3; rot?: [number, number, number]; burnt: number}> = ({p = [0, 0, 0], rot = [0, 0, 0], burnt}) => {
  const c = toastCol(burnt), key = c.getHexString();
  const face = mat('toastF:' + key, () => { const t = ctex('pores', poresTex, 9, 9); return new THREE.MeshStandardMaterial({color: c, map: t, roughness: 0.92, bumpMap: t, bumpScale: 1.5}); });
  const crust = mat('toastC:' + key, () => new THREE.MeshStandardMaterial({color: c.clone().multiplyScalar(0.62), roughness: 0.8}));
  return <mesh geometry={toastGeo()} position={p} rotation={rot} material={[face, crust]} castShadow receiveShadow />;
};

// ------------------------------------------------------------------ TOASTER (Grandma, d. 2019)
export type ToasterP = {p: V3; ry?: number; t: number; face: FaceP; pop?: number; lever?: number; burnt?: number; smoke?: number; hop?: number; squash?: number; doily?: boolean; turn?: number; toast?: boolean; steel?: string};
/** pop 0 = toast down .. 1 = up and out; burnt 0 golden .. 1 coal. hop: a little jump (m). turn: extra spin (rad). lever 1 up .. 0 pressed (heats) */
export const Toaster: React.FC<ToasterP> = ({p, ry = 0, t, face, pop = 0, lever = 1, burnt = 0, smoke = 0, hop = 0, squash = 0, doily = true, turn = 0, toast = true, steel = '#dfe3e8'}) => {
  const env = useEnv();
  const body = emat('toaster2:' + steel, env, () => new THREE.MeshStandardMaterial({color: '#ffffff', map: ctex('brush2' + steel, () => brushed(steel, 7)), roughnessMap: ctex('brushR', () => brushedRough(8), 1, 1, false), roughness: 0.55, metalness: 1}), 1.15);
  const bake = emat('bakelite', env, () => phys({color: '#141416', roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2}), 0.6);
  const rubber = std('#0c0c0e', 0.9), slotM = std('#050505', 0.95), chrome = emat('chrome', env, () => new THREE.MeshStandardMaterial({color: '#f2f4f6', roughness: 0.08, metalness: 1}), 1.2);
  const W = 0.3, H = 0.19, D = 0.17, B = 0.012, sq = 1 - squash * 0.12, st = 1 + squash * 0.06, heat = toast ? cl((1 - lever) * 1.2) : 0;
  const py = pop * 0.13;
  const dm = useMemo(() => mat('doily2', () => new THREE.MeshStandardMaterial({map: ctex('doily2', doilyTex), transparent: true, alphaTest: 0.4, roughness: 0.95})), []);
  const cord = useMemo(() => geo('cord', () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.1, 0.03, -D / 2), new THREE.Vector3(0.11, 0.015, -D / 2 - 0.05), new THREE.Vector3(0.06, 0.005, -D / 2 - 0.12), new THREE.Vector3(-0.08, 0.005, -D / 2 - 0.16), new THREE.Vector3(-0.25, 0.005, -D / 2 - 0.15)]), 40, 0.0035, 8)), []);
  const glowM = mat('slotGlow', () => new THREE.MeshStandardMaterial({color: '#050505', emissive: '#ff4a10', emissiveIntensity: 0, roughness: 0.95}));
  glowM.emissiveIntensity = 1.4 * heat;
  const dial = mat('dialTex', () => { const [c, g] = cv(128, 128); g.fillStyle = '#141416'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#d8d8d8'; g.lineWidth = 3; for (let i = 0; i < 7; i++) { const a = PI * 0.75 + i / 6 * PI * 1.5; g.beginPath(); g.moveTo(64 + Math.cos(a) * 48, 64 + Math.sin(a) * 48); g.lineTo(64 + Math.cos(a) * 60, 64 + Math.sin(a) * 60); g.stroke(); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({map: tx, roughness: 0.5}); });
  return <group position={p} rotation-y={ry}>
    {doily && <mesh rotation-x={-PI / 2} position={[0, 0.002, 0]} material={dm} receiveShadow><planeGeometry args={[0.44, 0.44]} /></mesh>}
    <mesh geometry={cord} material={rubber} castShadow />
    <group position={[0, hop, 0]} rotation-y={turn} scale={[st, sq, st]}>
      {/* rubber feet + the black base plinth + the crumb tray tab */}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <Cy key={i} r={0.011} h={0.008} p={[x * (W / 2 - 0.03), 0.004, z * (D / 2 - 0.03)]} m={rubber} />)}
      <RBox smooth s={[W + 0.004, 0.02, D + 0.004]} r={0.008} p={[0, 0.008 + 0.01, 0]} m={bake} />
      <RBox s={[0.05, 0.008, 0.03]} r={0.003} p={[W / 2 - 0.06, 0.016, D / 2 + 0.012]} m={chrome} />
      {/* the stainless body */}
      <RBox smooth s={[W - 0.03, H - 0.012, D]} r={0.04} p={[0, B + 0.02 + (H - 0.032) / 2, 0]} m={body} />
      {/* black bakelite end caps, rounded */}
      {[-1, 1].map((x) => <RBox smooth key={x} s={[0.032, H - 0.016, D + 0.002]} r={0.014} p={[x * (W / 2 - 0.016), B + 0.02 + (H - 0.036) / 2, 0]} m={bake} />)}
      {/* the two slots: chrome trim, black throat, glowing coils when the lever is down */}
      {[-0.035, 0.035].map((z) => <group key={z} position={[0, B + H - 0.004, z]}>
        <mesh geometry={frameGeo(W * 0.66, 0.036, 0.012, 0.006, 0.006)} material={chrome} castShadow />
        <Bx s={[W * 0.62, 0.004, 0.025]} p={[0, 0.003, 0]} m={glowM} cast={false} />
      </group>)}
      {heat > 0.02 && <pointLight position={[0, B + H + 0.03, 0]} intensity={0.25 * heat} distance={0.45} decay={2} color="#ff6a20" />}
      {/* lever on the left end in its slot (1 = up, 0 = pressed down) */}
      <Bx s={[0.004, H * 0.62, 0.012]} p={[-W / 2 - 0.0005, B + H * 0.52, 0.03]} m={slotM} cast={false} />
      <RBox smooth s={[0.026, 0.018, 0.05]} r={0.007} p={[-W / 2 - 0.014, B + H * (0.3 + 0.5 * lever), 0.03]} m={bake} />
      {/* browning dial, bagel + defrost + cancel buttons (cancel glows red while toasting) on the right end */}
      <group position={[W / 2 + 0.001, B + H * 0.66, 0.035]} rotation-z={-PI / 2}>
        <mesh position={[0, 0.0005, 0]} material={dial}><cylinderGeometry args={[0.03, 0.03, 0.001, 32]} /></mesh>
        <mesh position={[0, 0.008, 0]} geometry={lathe('knob', [[0, 0], [0.019, 0], [0.019, 0.004], [0.017, 0.012], [0.012, 0.016], [0, 0.017]], 32)} material={chrome} castShadow />
        <Bx s={[0.003, 0.004, 0.014]} p={[0, 0.026, -0.006]} m={bake} cast={false} />
      </group>
      {[['#2a2a2c', 0.36], ['#2a2a2c', 0.24], ['#c81818', 0.12]].map(([c, y], i) => <RBox key={i} s={[0.008, 0.012, 0.022]} r={0.003} p={[W / 2 + 0.003, B + H * (y as number) + 0.01, 0.035]} m={i === 2 ? mat('cancel', () => new THREE.MeshStandardMaterial({color: '#c81818', emissive: '#ff2a1a', emissiveIntensity: 0, roughness: 0.3})) : std(c as string, 0.4)} cast={false} />)}
      {(() => { const m = MT.get('cancel') as THREE.MeshStandardMaterial | undefined; if (m) m.emissiveIntensity = 1.6 * heat; return null; })()}
      {/* toast */}
      {toast && [-0.035, 0.035].map((z, i) => <Toast key={i} p={[i ? 0.004 : -0.004, B + 0.03 + 0.06 + py, z]} rot={[0, 0, (i - 0.5) * 0.04 * pop]} burnt={burnt} />)}
      {/* Grandma */}
      <Face f={{...face, seed: face.seed ?? 3}} w={0.17} p={[0, B + H * 0.52, D / 2 + 0.0005]} lidM={emat('lidSteel', env, () => new THREE.MeshStandardMaterial({color: '#8c9098', roughness: 0.42, metalness: 1}), 0.8)} />
    </group>
    {smoke > 0 && <Smoke t={t} k={smoke} p={[0, B + H + 0.04 + hop, 0]} />}
  </group>;
};
/** smoke: soft billboard puffs rising and spreading from a point */
export const Smoke: React.FC<{t: number; k: number; p: V3; n?: number; col?: string}> = ({t, k, p, n = 7, col = '#5a5a5e'}) => {
  const sp = mat('smokeM:' + col, () => new THREE.SpriteMaterial({map: ctex('soft', softTex), color: col, transparent: true, depthWrite: false, opacity: 0}));
  const n2 = n * 2;
  return <group position={p}>{Array.from({length: n2}, (_, i) => { const u = ((t * 0.55 + i / n2) % 1), s = 0.05 + u * 0.22, a = 0.5 * k * (1 - u) * sm(u * 5);
    const m = mat(`smk:${col}:${n2}:${i}`, () => sp.clone()) as THREE.SpriteMaterial; m.opacity = a; m.rotation = i * 1.3 + u * 0.8;
    return <sprite key={i} material={m} position={[Math.sin(i * 2.3 + t * 0.8) * 0.05 * u + (i % 2 ? 0.025 : -0.025), u * 0.5, Math.cos(i * 1.7 + t * 0.6) * 0.04 * u]} scale={[s, s, s]} />; })}</group>;
};

// ------------------------------------------------------------------ ROOMBA (Grandpa, early 2000s)
export type RoombaP = {p: V3; ry?: number; t: number; talk?: number; look?: [number, number]; brow?: number; open?: number; bump?: number; tilt?: number; cap?: boolean};
/** bump 0..1: the front bumper hit (squash back), tilt: rocks when stuck (rad). Front = +z. */
export const Roomba: React.FC<RoombaP> = ({p, ry = 0, t, talk = 0, look = [0, 0], brow = 0, open = 1, bump = 0, tilt = 0, cap = true}) => {
  const env = useEnv();
  const silver = emat('roombaTop', env, () => phys({color: '#b4b8bc', metalness: 0.75, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.2}), 0.9);
  const charcoal = emat('roombaBody', env, () => phys({color: '#2c2e32', roughness: 0.5, clearcoat: 0.3}), 0.5);
  const bumper = std('#1c1d20', 0.6), r = 0.17, bl = blinkAt(t, 5), op = open * (1 - bl);
  const brush = t * 7;
  return <group position={p} rotation-y={ry}>
    <group rotation-x={tilt}>
      {/* lower shell: a lathed puck with a rounded edge; the silver top plate; the centre ring + the big CLEAN button */}
      <mesh geometry={lathe('rbody', [[0, 0.012], [r - 0.01, 0.012], [r, 0.02], [r + 0.002, 0.05], [r - 0.004, 0.072], [0, 0.072]])} material={charcoal} castShadow receiveShadow />
      <mesh geometry={lathe('rtop2', [[0, 0.07], [r - 0.006, 0.07], [r - 0.006, 0.073], [r - 0.016, 0.079], [0.075, 0.084], [0.06, 0.086], [0, 0.086]])} material={silver} castShadow receiveShadow />
      <mesh position={[0, 0.0862, 0]} rotation-x={-PI / 2} material={std('#3a3c40', 0.5)}><ringGeometry args={[0.052, 0.06, 48]} /></mesh>
      <mesh geometry={lathe('rbtn', [[0, 0.086], [0.045, 0.086], [0.046, 0.089], [0.04, 0.092], [0, 0.093]], 40)} material={emat('rbtn', env, () => phys({color: '#5a5e62', roughness: 0.3, clearcoat: 1}), 0.7)} />
      <mesh position={[0, 0.0935, 0.022]} rotation-x={-PI / 2} material={mat('rled', () => new THREE.MeshStandardMaterial({color: '#4ae04a', emissive: '#3aff4a', emissiveIntensity: 1.4}))}><circleGeometry args={[0.004, 12]} /></mesh>
      {/* carry handle (a recessed arc), the dust bin at the back (its seam + latch) */}
      <mesh position={[0, 0.087, -0.03]} rotation-x={PI / 2} material={std('#2a2c30', 0.5)}><torusGeometry args={[0.075, 0.005, 6, 40, PI * 0.7]} /></mesh>
      <mesh position={[0, 0.0805, 0]} rotation-x={-PI / 2} rotation-z={0} material={std('#4a4c50', 0.6)}><ringGeometry args={[r - 0.03, r - 0.027, 48, 1, PI * 1.22, PI * 0.56]} /></mesh>
      <RBox s={[0.05, 0.012, 0.016]} r={0.004} p={[0, 0.06, -r + 0.003]} m={std('#5a5c60', 0.4)} cast={false} />
      {/* the front bumper: a dark band round the front half with a seam gap; the black IR window on top of it */}
      <group scale={[1, 1, 1 - bump * 0.05]}>
        <mesh position={[0, 0.045, 0]}><cylinderGeometry args={[r + 0.007, r + 0.009, 0.05, 64, 1, true, -PI * 0.47, PI * 0.94]} /><primitive object={bumper} attach="material" /></mesh>
        <mesh position={[0, 0.071, 0]} rotation-x={-PI / 2}><ringGeometry args={[r - 0.004, r + 0.007, 64, 1, PI * 0.03, PI * 0.94]} /><primitive object={bumper} attach="material" /></mesh>
        <mesh position={[0, 0.072, r - 0.002]} material={emat('ir', env, () => phys({color: '#0a0a0c', roughness: 0.1, clearcoat: 1}), 1)}><boxGeometry args={[0.07, 0.006, 0.01]} /></mesh>
      </group>
      {/* scuffs on the silver: twenty years of table legs */}
      {[[0.08, 0.05, 0.6], [-0.1, -0.04, 2.1], [0.04, -0.11, 1.0], [-0.06, 0.1, 0.3]].map(([x, z, a], i) => <mesh key={i} position={[x, 0.0805 + 0.0002 * i, z]} rotation={[-PI / 2, 0, a]} material={mat('scuff', () => new THREE.MeshStandardMaterial({color: '#7a7268', roughness: 1, transparent: true, opacity: 0.55, depthWrite: false}))}><planeGeometry args={[0.035, 0.004]} /></mesh>)}
      {/* the side brush at the front right (three bristle tufts, spinning) */}
      <group position={[-r * 0.62, 0.012, r * 0.62]} rotation-y={brush}>
        <Cy r={0.012} h={0.006} p={[0, 0, 0]} m={std('#1a1a1a', 0.6)} />
        {[0, 1, 2].map((i) => <group key={i} rotation-y={i * PI * 2 / 3}><mesh position={[0, 0, 0.045]} rotation-x={PI / 2 - 0.12} material={std('#202020', 0.9)}><cylinderGeometry args={[0.002, 0.004, 0.08, 5]} /></mesh></group>)}
      </group>
      {/* googly eyes (a white disc, a clear dome, the loose black disc rolls to look), stuck on the top at the front, tilted to face forward */}
      {[-1, 1].map((sx) => <group key={sx} position={[sx * 0.046, 0.086, r * 0.58]} rotation-x={-0.55}>
        <mesh position={[0, 0.002, 0]} material={std('#fbfaf6', 0.35)}><cylinderGeometry args={[0.03, 0.03, 0.004, 32]} /></mesh>
        <mesh position={[look[0] * 0.012, 0.0045, -look[1] * 0.012]} material={std('#0c0c0e', 0.35)}><cylinderGeometry args={[0.014, 0.014, 0.002, 24]} /></mesh>
        <mesh position={[0, 0.004, 0]} scale={[1, 0.45, 1]} material={emat('googly', env, () => phys({color: '#ffffff', roughness: 0.04, transparent: true, opacity: 0.22, clearcoat: 1, depthWrite: false}), 1.6)}><sphereGeometry args={[0.031, 28, 12, 0, PI * 2, 0, PI / 2]} /></mesh>
        {/* the white old-man brow over it */}
        <mesh position={[0, 0.006 + (op < 1 ? (1 - op) * -0.002 : 0), -0.038 - Math.max(0, brow) * 0.006 + (1 - Math.min(1, op)) * 0.01]} rotation={[PI / 2, 0, -sx * brow * 0.45]} scale={[1, 1, 0.6]} geometry={capsule(0.008, 0.04)} material={mat('wbrow', () => new THREE.MeshStandardMaterial({color: '#f0eee8', roughness: 1, map: ctex('fur1', () => furTex(3))}))} />
      </group>)}
      {/* the walrus mustache drooping over the front edge: it flaps when he talks; a dark mouth slot under it */}
      <group position={[0, 0.074, r + 0.006]} rotation-x={-0.35 - talk * 0.45}>
        <mesh geometry={stacheGeo()} position={[0, -0.014, 0]} scale={[0.42, 0.5, 0.45]} material={mat('stache:#f2f0ea', () => new THREE.MeshStandardMaterial({color: '#f2f0ea', roughness: 0.95, map: ctex('fur2', () => furTex(9))}))} />
      </group>
      {talk > 0.05 && <mesh position={[0, 0.05, r + 0.009]}><boxGeometry args={[0.05, 0.012 * talk + 0.002, 0.004]} /><meshStandardMaterial color="#1a0608" roughness={0.7} /></mesh>}
      {/* the tweed flat cap */}
      {cap && <group position={[0, 0.09, -0.02]}>
        <mesh scale={[1, 0.34, 1.08]} material={mat('tweed', () => new THREE.MeshStandardMaterial({map: ctex('tweed', tweedTex, 2, 2), roughness: 1, bumpMap: ctex('tweed', tweedTex, 2, 2), bumpScale: 1}))} castShadow><sphereGeometry args={[0.072, 28, 14, 0, PI * 2, 0, PI / 2]} /></mesh>
        <mesh position={[0, 0.006, 0.072]} rotation-x={-0.1} scale={[1, 0.1, 0.62]} material={MT.get('tweed')!} castShadow><cylinderGeometry args={[0.062, 0.062, 0.05, 24, 1, false, -PI / 2, PI]} /></mesh>
        <mesh position={[0, 0.0245, 0]} material={MT.get('tweed')!}><sphereGeometry args={[0.006, 10, 8]} /></mesh></group>}
    </group>
  </group>;
};

// ------------------------------------------------------------------ FRIDGE (Aunt Sue, 1970s)
export type FridgeP = {p: V3; ry?: number; t: number; face: FaceP; door?: number; freezer?: number; lock?: number; lean?: number; curlers?: boolean};
/** door 0 shut .. 1 open (lower door, hinged on the right); freezer: the top door; lock 0..1 the chain + padlock appear */
export const Fridge: React.FC<FridgeP> = ({p, ry = 0, t, face, door = 0, freezer = 0, lock = 0, lean = 0, curlers = true}) => {
  const env = useEnv();
  const avo = emat('avocado2', env, () => phys({color: '#56611c', roughness: 0.45, clearcoat: 1, clearcoatRoughness: 0.08}), 0.55);
  const chrome = emat('chrome', env, () => new THREE.MeshStandardMaterial({color: '#f2f4f6', roughness: 0.08, metalness: 1}), 1.2);
  const gasket = std('#2a2a28', 0.85), liner = emat('liner', env, () => phys({color: '#f2efe4', roughness: 0.35, clearcoat: 0.5}), 0.5);
  const W = 0.8, H = 1.72, D = 0.7, dT = 0.06, splitY = 1.18;
  const mg = useMemo(() => mat('magnets', () => new THREE.MeshStandardMaterial({map: ctex('magnets', magnetsTex), transparent: true, alphaTest: 0.3, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2})), []);
  const lit = door > 0.02;
  const handle = (y0: number, y1: number) => { const L = y1 - y0, x = -W / 2 + 0.075;
    return <group position={[x, (y0 + y1) / 2, dT]}>
      <mesh geometry={capsule(0.016, L - 0.032)} rotation-z={PI / 2} position={[0, 0, 0.045]} material={chrome} castShadow />
      {[-1, 1].map((s) => <mesh key={s} position={[0, s * (L / 2 - 0.03), 0.022]} rotation-x={PI / 2} material={chrome}><cylinderGeometry args={[0.011, 0.016, 0.045, 16]} /></mesh>)}</group>; };
  const doorG = (y0: number, y1: number, a: number, kids: React.ReactNode, inner?: React.ReactNode) => <group position={[W / 2, 0, D / 2]} rotation-y={a * 1.9}>
    <group position={[-W / 2, 0, 0]}>
      <RBox smooth s={[W, y1 - y0 - 0.014, dT]} r={0.03} p={[0, (y0 + y1) / 2, dT / 2 + 0.006]} m={avo} />
      <RBox s={[W - 0.04, y1 - y0 - 0.05, 0.012]} r={0.005} p={[0, (y0 + y1) / 2, 0.005]} m={gasket} cast={false} />
      {handle(y0 + (y0 > 1 ? 0.06 : 0.25), y1 - (y0 > 1 ? 0.06 : 0.3))}
      {kids}
      {inner && <group position={[0, 0, -0.002]}>{inner}</group>}
    </group></group>;
  const bins = <>{/* the door's inner liner + two bins with bottles */}
    <RBox s={[W - 0.08, splitY - 0.16, 0.02]} r={0.01} p={[0, (splitY + 0.06) / 2, -0.004]} m={liner} cast={false} />
    {[0.35, 0.75].map((y) => <group key={y}><Bx s={[W - 0.14, 0.09, 0.006]} p={[0, y, -0.1]} m={liner} /><Bx s={[W - 0.14, 0.01, 0.09]} p={[0, y - 0.045, -0.055]} m={liner} /></group>)}
    {[[-0.22, 0.42, '#e8e0c8'], [-0.1, 0.43, '#c84a2a'], [0.05, 0.42, '#3a8a3a'], [0.2, 0.82, '#f2c230']].map(([x, y, c], i) => <Cy key={i} r={0.03} r2={0.022} h={0.15} p={[x as number, y as number, -0.055]} m={std(c as string, 0.35)} />)}</>;
  return <group position={p} rotation-y={ry}><group rotation-z={lean}>
    {/* cabinet: rounded crown, sides, the black kick grille */}
    <RBox smooth s={[W, H + 0.03 - splitY, D]} r={0.06} p={[0, (H + 0.03 + splitY) / 2, 0]} m={avo} />
    {[-1, 1].map((s) => <RBox smooth key={s} s={[0.045, splitY + 0.02, D]} r={0.02} p={[s * (W / 2 - 0.0225), (splitY + 0.02) / 2 + 0.02, 0]} m={avo} />)}
    <RBox s={[W, splitY, 0.045]} r={0.02} p={[0, splitY / 2 + 0.03, -D / 2 + 0.0225]} m={avo} />
    <RBox s={[W, 0.07, D]} r={0.02} p={[0, 0.065, 0]} m={avo} />
    <mesh position={[0, 0.045, D / 2 + 0.002]} material={mat('grille', () => new THREE.MeshStandardMaterial({map: ctex('grille', grilleTex), roughness: 0.7}))}><planeGeometry args={[W - 0.1, 0.07]} /></mesh>
    <Bx s={[W * 0.9, 0.03, D * 0.9]} p={[0, 0.015, 0]} m={std('#1a1a18', 0.7)} />
    {/* the inside (seen when the door opens): liner, glass shelves, leftovers, a warm glow */}
    {lit && <group>
      <mesh position={[0, (splitY + 0.1) / 2, -D / 2 + 0.046]}><planeGeometry args={[W - 0.09, splitY - 0.1]} /><meshStandardMaterial color="#fbfaf2" emissive="#fff4d8" emissiveIntensity={0.6 * door} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * (W / 2 - 0.046), (splitY + 0.1) / 2, 0]} rotation-y={-s * PI / 2} material={liner}><planeGeometry args={[D - 0.02, splitY - 0.1]} /></mesh>)}
      <mesh position={[0, splitY - 0.0, 0]} rotation-x={PI / 2} material={liner}><planeGeometry args={[W - 0.09, D - 0.02]} /></mesh>
      <mesh position={[0, 0.101, 0]} rotation-x={-PI / 2} material={liner}><planeGeometry args={[W - 0.09, D - 0.02]} /></mesh>
      {[0.35, 0.65, 0.95].map((y) => <Bx key={y} s={[W - 0.1, 0.008, D - 0.12]} p={[0, y, -0.02]} m={emat('glassShelf', env, () => phys({color: '#d8eef0', roughness: 0.05, transparent: true, opacity: 0.45, clearcoat: 1}), 1)} cast={false} />)}
      {[[-0.2, 0.42, '#e8e0c8'], [0.1, 0.43, '#c84a2a'], [0.22, 0.72, '#f2c230'], [-0.15, 0.72, '#3a8a3a'], [0.0, 1.02, '#e86aa8']].map(([x, y, c], i) => <Cy key={i} r={0.05} h={0.12} p={[x as number, y as number, -0.08]} m={std(c as string, 0.5)} />)}
      <pointLight position={[0, 0.8, D / 2]} intensity={1.6 * door} distance={2.2} decay={1.5} color="#fff2d8" /></group>}
    {doorG(0.06, splitY, door, <mesh position={[0.04, 0.62, dT + 0.007]} material={mg}><planeGeometry args={[0.5, 1.0]} /></mesh>, bins)}
    {doorG(splitY, H + 0.02, freezer, <Face f={{...face, seed: face.seed ?? 7}} w={0.5} p={[0.03, (splitY + H) / 2 + 0.005, dT + 0.006]} lidM={avo} />)}
    {/* the chrome script plate (a made-up 70s brand) */}
    <mesh position={[0.12, splitY - 0.07, D / 2 + dT + 0.008]} material={emat('plate', env, () => new THREE.MeshStandardMaterial({map: ctex('cmplate', () => plateTex('Coldmaster', '#2a2a2a', '#d8dce0')), metalness: 0.9, roughness: 0.2}), 1)}><planeGeometry args={[0.2, 0.05]} /></mesh>
    {/* pink + blue curlers on the crown (perforated tubes) */}
    {curlers && [[-0.2, -0.1], [0, -0.05], [0.2, -0.1], [-0.1, 0.12], [0.1, 0.12]].map(([x, z], i) => { const c = ['#f0a0c0', '#a0c8f0', '#f0a0c0', '#f2e0a0', '#a0c8f0'][i];
      return <group key={i} position={[x, H + 0.065, z]} rotation-z={PI / 2}>
        <mesh material={mat('curl:' + c, () => phys({color: c, roughness: 0.35, clearcoat: 0.6, side: THREE.DoubleSide}))} castShadow><cylinderGeometry args={[0.035, 0.035, 0.14, 20, 1, true]} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[0, s * 0.07, 0]} rotation-x={PI / 2} material={MT.get('curl:' + c)!}><torusGeometry args={[0.035, 0.004, 6, 20]} /></mesh>)}
        <mesh position={[0, 0, 0.038]} material={chrome}><boxGeometry args={[0.012, 0.15, 0.004]} /></mesh></group>; })}
    {/* lock: a chain across both doors + a brass padlock */}
    {lock > 0 && <group position={[0, splitY, D / 2 + dT + 0.05]} scale={[lock, lock, lock]}>
      {Array.from({length: 11}, (_, i) => <mesh key={i} position={[-0.35 + i * 0.07, Math.sin(i / 10 * PI) * -0.06, 0]} rotation={[i % 2 ? PI / 2 : 0, 0, 0]} material={chrome}><torusGeometry args={[0.028, 0.007, 8, 18]} /></mesh>)}
      <RBox smooth s={[0.1, 0.09, 0.04]} r={0.012} p={[0, -0.14, 0.01]} m={emat('brass', env, () => new THREE.MeshStandardMaterial({color: '#d0a848', metalness: 1, roughness: 0.25}), 1.1)} />
      <mesh position={[0, -0.08, 0.01]} material={chrome}><torusGeometry args={[0.03, 0.008, 8, 18, PI]} /></mesh></group>}
  </group></group>;
};

// ------------------------------------------------------------------ COUCH (Uncle Rick, 1998)
export type CouchP = {p: V3; ry?: number; t: number; face: FaceP; chew?: number; soda?: boolean; sag?: number};
/** chew: the middle seat cushion lifts like a jaw (it eats car keys) */
export const Couch: React.FC<CouchP> = ({p, ry = 0, t, face, chew = 0, soda = true, sag = 0}) => {
  const env = useEnv();
  const fl = mat('floral3', () => phys({map: ctex('floral3', floral, 2.4, 2.4), roughness: 0.9, bumpMap: ctex('weave', weave, 40, 40, false), bumpScale: 0.6, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color('#f0d0d8')}));
  const pipe = mat('piping', () => phys({color: '#2a6a68', roughness: 0.7, sheen: 0.5, sheenColor: new THREE.Color('#a0d0d0')}));
  const wood = emat('walnut', env, () => phys({color: '#4a2a18', roughness: 0.35, clearcoat: 0.8}), 0.5);
  const W = 2.2, D = 0.95;
  return <group position={p} rotation-y={ry}>
    {/* base + skirt */}
    <RBox s={[W, 0.34, D]} r={0.05} p={[0, 0.22, 0]} m={fl} />
    {/* rolled arms with piping round the scroll */}
    {[-1, 1].map((s) => <group key={s}><RBox s={[0.26, 0.4, D]} r={0.08} p={[s * (W / 2 - 0.13), 0.54, 0]} m={fl} />
      <mesh position={[s * (W / 2 - 0.13), 0.74, 0]} rotation-x={PI / 2} material={fl} castShadow><cylinderGeometry args={[0.155, 0.155, D, 32]} /></mesh>
      <mesh position={[s * (W / 2 - 0.13), 0.74, D / 2 + 0.002]} material={pipe}><torusGeometry args={[0.15, 0.009, 8, 32]} /></mesh></group>)}
    {/* back cushions, each tufted with three buttons (the middle one wears the face, so no buttons there) */}
    {[-1, 0, 1].map((i) => <group key={i} position={[i * 0.57, 0.7 + 0.02 * Math.cos(i), -D / 2 + 0.2]} rotation-x={-0.12}>
      <RBox s={[0.56, 0.52, 0.24]} r={0.1} m={fl} />
      {i !== 0 && [-0.15, 0, 0.15].map((x) => <mesh key={x} position={[x, 0.08 - Math.abs(x) * 0.3, 0.12]} material={pipe}><sphereGeometry args={[0.014, 12, 8]} /></mesh>)}</group>)}
    {/* seat cushions with piped front edges */}
    {[-1, 0, 1].map((i) => <group key={'s' + i} position={[i * 0.57, 0.46, 0.06]} rotation-x={i === 0 ? -chew * 0.5 : 0}>
      <RBox s={[0.56, 0.16 - (i === -1 ? sag * 0.05 : 0), 0.7]} r={0.06} p={[0, 0, 0.02]} m={fl} />
      {[1, -1].map((y) => <mesh key={y} position={[0, y * (0.0624 - (i === -1 ? sag * 0.025 : 0)) - (i === -1 ? sag * 0.0 : 0), 0.356]} geometry={capsule(0.006, 0.42)} material={pipe} />)}</group>)}
    {chew > 0.05 && <mesh position={[0, 0.42, -0.15]}><boxGeometry args={[0.5, 0.12 * chew, 0.5]} /><meshStandardMaterial color="#2a0a0e" roughness={0.8} /></mesh>}
    <Face f={{...face, seed: face.seed ?? 11}} w={0.42} p={[0, 0.72, -D / 2 + 0.325]} rx={-0.12} lidM={fl} />
    {/* a cola can on the right arm */}
    {soda && <group position={[W / 2 - 0.13, 0.895, 0.25]}>
      <mesh geometry={lathe('can', [[0, 0], [0.028, 0], [0.033, 0.008], [0.033, 0.105], [0.027, 0.118], [0.026, 0.121], [0, 0.121]], 32)} material={emat('alu', env, () => new THREE.MeshStandardMaterial({color: '#d8dadc', metalness: 1, roughness: 0.25}), 1)} castShadow />
      <mesh position={[0, 0.056, 0]} material={emat('canLabel', env, () => phys({map: ctex('can', canTex), roughness: 0.25, metalness: 0.4, clearcoat: 1}), 0.8)}><cylinderGeometry args={[0.0334, 0.0334, 0.094, 32, 1, true]} /></mesh></group>}
    {/* turned walnut feet */}
    {[-1, 1].map((s) => [-1, 1].map((z) => <mesh key={s + ':' + z} position={[s * (W / 2 - 0.09), 0, z * (D / 2 - 0.09)]} geometry={lathe('foot', [[0, 0], [0.018, 0], [0.022, 0.01], [0.016, 0.025], [0.026, 0.04], [0.026, 0.052], [0, 0.052]], 20)} material={wood} castShadow />))}
  </group>;
};

// ------------------------------------------------------------------ REMOTE (Mr. Nibbles the hamster)
export type RemoteP = {p: V3; ry?: number; rx?: number; t: number; face: FaceP; wiggle?: number};
export const Remote: React.FC<RemoteP> = ({p, ry = 0, rx = 0, t, face, wiggle = 0}) => {
  const env = useEnv();
  const body = emat('remoteBody', env, () => phys({color: '#18181c', roughness: 0.4, clearcoat: 0.9, clearcoatRoughness: 0.12}), 0.7);
  const rub = std('#4a4a52', 0.75), W = 0.06, L = 0.22, H = 0.024, T = H + 0.01;   // T: the real top (the RBox bevel adds r = 0.01)
  const BC = ['#c83a2a', '#3a9a3a', '#e8c030', '#3a6ad8'];
  const fur = mat('hamfur', () => new THREE.MeshStandardMaterial({color: '#d8a070', roughness: 1, map: ctex('fur1', () => furTex(3))}));
  return <group position={p} rotation={[rx, ry, 0]}>
    <RBox smooth s={[W, H, L]} r={0.01} p={[0, H / 2, 0]} m={body} />
    {/* the IR window at the ear end, rubber buttons: power, colour row, number pad, the round D-pad */}
    <RBox s={[0.03, 0.01, 0.004]} r={0.002} p={[0, H * 0.55, -L / 2 - 0.0005]} m={emat('irR', env, () => phys({color: '#3a0606', roughness: 0.1, clearcoat: 1}), 1)} cast={false} />
    <Cy r={0.006} h={0.004} p={[0.018, T + 0.001, -0.02]} m={std('#c82a2a', 0.5)} seg={16} />
    {BC.map((c, i) => <RBox key={c} s={[0.009, 0.004, 0.006]} r={0.0015} p={[-0.018 + i * 0.012, T + 0.001, -0.005]} m={std(c, 0.6)} cast={false} />)}
    {Array.from({length: 12}, (_, i) => <RBox key={i} s={[0.012, 0.0045, 0.008]} r={0.002} p={[-0.016 + (i % 3) * 0.016, T + 0.0012, 0.012 + Math.floor(i / 3) * 0.012]} m={rub} cast={false} />)}
    <mesh position={[0, T, 0.078]} geometry={lathe('dpad', [[0, 0], [0.015, 0], [0.015, 0.002], [0.012, 0.004], [0, 0.0035]], 24)} material={rub} />
    {/* hamster: fuzzy round ears with pink insides at the top end, whiskers, the face on top looking up */}
    {[-1, 1].map((s) => <group key={s} position={[s * 0.022, T + 0.012, -L / 2 + 0.012]} rotation={[-0.3, 0, s * (0.3 + 0.12 * Math.sin(t * 9) * wiggle)]}>
      <mesh scale={[1, 1, 0.55]} material={fur}><sphereGeometry args={[0.014, 16, 12]} /></mesh>
      <mesh position={[0, 0.001, 0.005]} scale={[0.7, 0.7, 0.3]} material={std('#e8a0a8', 0.8)}><sphereGeometry args={[0.014, 16, 12]} /></mesh></group>)}
    <group position={[0, T + 0.0005, -0.065]} rotation-x={-PI / 2} rotation-z={PI}>
      <Face f={{...face, teeth: 'buck', seed: face.seed ?? 13, col: face.col ?? '#fbfaf6'}} w={0.05} lidM={body} />
      {[-1, 1].map((s) => [0.15, -0.15].map((a) => <mesh key={s + ':' + a} position={[s * 0.03, -0.004, 0.002]} rotation-z={s * a + (s < 0 ? PI : 0) + Math.sin(t * 11) * 0.06 * wiggle + PI / 2} material={std('#f2f0ea', 0.6)}><cylinderGeometry args={[0.0004, 0.0004, 0.03, 4]} /></mesh>))}
      <mesh position={[0, -0.002, 0.002]} scale={[1, 0.8, 0.6]} material={std('#e86a8a', 0.4)}><sphereGeometry args={[0.004, 12, 8]} /></mesh>
    </group>
  </group>;
};
