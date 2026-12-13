// ENGINE kit glasstown/gray (2026-12-13, 16_glasstown): OLD GRAY - the colossal, ancient ray-whale under Clearwater.
// A manta-like disc 260 m across and 240 m nose to tail-root (+ a 110 m tail), up to 17 m thick over the spine, the wings thin out to
// a blade. Slate-grey wet skin with pale whale-shark spots, old white scars, barnacle crusts on the head and the wing edges; a pale belly.
// A blunt head 85 m wide with a closed mouth seam along the front. Two eyes on top of the head (12 m across: bigger than a house),
// heavy lids that roll open, an amber-green iris with a slit pupil. Local frame: nose +z, up +y, origin at the body centre plane.
// Props: p, ry, t, swim (0..1 wing beat), eye (0..1 open), look (world point for the pupils), beat (0..1 heartbeat swell),
// glow (0..1: in the dark its pale spots glow a faint sea-blue, like deep-sea animals).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {UW, patchUW} from './water';
import {R, type V3} from './town';
import {withCaustics} from './sea';

const PI = Math.PI;
const sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
export const OG = {span: 260, len: 240, z0: -120, thick: 17, eyeQ: 0.86, eyeX: 24, eyeR: 6};
const QMAX = 0.96;
const W = (q: number) => 130 * Math.pow(Math.max(0, Math.sin(PI * Math.pow(q, 0.7))), 0.9) + 28 * sm(0.55, 0.9, q);
const T = (q: number) => OG.thick * Math.pow(Math.max(0, Math.sin(PI * Math.pow(q, 0.9))), 0.55);
const prof = (s: number, x: number) => Math.sqrt(Math.max(0, 1 - s * s)) * (0.12 + 0.88 / (1 + (x / 34) ** 2));
const zOf = (q: number) => OG.z0 + OG.len * q / QMAX;
const bump = (x: number, z: number) => { const ze = zOf(OG.eyeQ * QMAX); let b = 0; for (const s of [-1, 1]) b += 3.2 * Math.exp(-((x - s * OG.eyeX) ** 2 + (z - ze) ** 2) / 90); return b + 1.2 * Math.exp(-(x * x) / 30) * sm(0.2, 0.7, (z - OG.z0) / OG.len); };
/** the top-surface height of the body at local (x, z) (no animation) */
export function grayTop(x: number, z: number) { const q = Math.min(QMAX, Math.max(0, (z - OG.z0) / OG.len * QMAX)), w = W(q); if (Math.abs(x) >= w) return 0; return T(q) * prof(x / w, x) + bump(x, z); }
/** local eye centre (s = -1 left, +1 right) */
export const eyeLocal = (s: number): V3 => { const z = zOf(OG.eyeQ * QMAX), x = s * OG.eyeX; return [x, grayTop(x, z) - 3.4, z]; };

// ------------------------------------------------------------------ skin texture
function skinTex() {
  const N = 2048, [c, g] = cv(N, N), r = R(1313), [gc, gg] = cv(N / 2, N / 2); gg.fillStyle = '#000'; gg.fillRect(0, 0, N / 2, N / 2);
  // soft mottling: painted small, scaled up (bilinear = a free blur; canvas blur filters are far too slow here)
  { const [m, mg] = cv(128, 128); mg.fillStyle = '#30363c'; mg.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 160; i++) { mg.fillStyle = r() < 0.5 ? 'rgba(16,18,22,0.4)' : 'rgba(84,92,100,0.25)'; mg.beginPath(); mg.ellipse(r() * 128, r() * 128, 4 + r() * 14, 3 + r() * 10, r() * 3, 0, 7); mg.fill(); }
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, N, N); }
  // pale spots in loose rows across the back (whale shark), smaller toward the wing edges
  for (let row = 0; row < 90; row++) { const y = row / 90 * N; for (let x = 0; x < N; x += 26 + r() * 40) { const cx = Math.abs(x / N - 0.5) * 2, s = (1.6 + r() * 3) * (1.2 - cx * 0.7);
    const ex = x + (r() - 0.5) * 12, ey = y + (r() - 0.5) * 14, ry2 = s * (0.8 + r() * 0.4), a = 0.45 + r() * 0.3;
    g.fillStyle = `rgba(214,220,224,${a})`; g.beginPath(); g.ellipse(ex, ey, s, ry2, 0, 0, 7); g.fill();
    gg.fillStyle = `rgba(255,255,255,${a})`; gg.beginPath(); gg.ellipse(ex / 2, ey / 2, s * 0.8, ry2 * 0.8, 0, 0, 7); gg.fill(); } }
  // old scars: long pale scratches
  g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const x = r() * N, y = r() * N, a = r() * 6, L = 80 + r() * 380; g.strokeStyle = `rgba(214,220,224,${0.4 + r() * 0.4})`; g.lineWidth = 2 + r() * 5;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.5 + (r() - 0.5) * 60, y + Math.sin(a) * L * 0.5 + (r() - 0.5) * 60, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
    if (r() < 0.5) for (let k = 1; k < 3; k++) { g.lineWidth *= 0.7; g.beginPath(); g.moveTo(x + k * 9, y + k * 9); g.lineTo(x + k * 9 + Math.cos(a) * L * 0.8, y + k * 9 + Math.sin(a) * L * 0.8); g.stroke(); } }
  // barnacle crusts: clusters of little rings near the head (top of the texture = nose) and along the wing edges
  for (let cl = 0; cl < 140; cl++) { const head = r() < 0.6, cx = head ? N * (0.3 + r() * 0.4) : (r() < 0.5 ? r() * 0.2 : 0.8 + r() * 0.2) * N, cy = head ? N * (0.75 + r() * 0.25) : r() * N;
    for (let k = 0; k < 26; k++) { const x = cx + (r() - 0.5) * 90, y = cy + (r() - 0.5) * 70, s = 2 + r() * 6;
      g.fillStyle = 'rgba(200,196,182,0.9)'; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.fillStyle = 'rgba(54,50,46,0.9)'; g.beginPath(); g.arc(x, y, s * 0.4, 0, 7); g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const e = new THREE.CanvasTexture(gc); e.colorSpace = THREE.SRGBColorSpace; return {t, e}; }
function eyeTex() {
  const N = 1024, [c, g] = cv(N, N), r = R(77), cx = N / 2, cy = N / 2;
  g.fillStyle = '#1c1a16'; g.fillRect(0, 0, N, N);
  const ir = g.createRadialGradient(cx, cy, 40, cx, cy, 300); ir.addColorStop(0, '#f0c040'); ir.addColorStop(0.45, '#b8a030'); ir.addColorStop(0.8, '#5a7a3a'); ir.addColorStop(1, '#1a2414');
  g.fillStyle = ir; g.beginPath(); g.arc(cx, cy, 300, 0, 7); g.fill();
  for (let i = 0; i < 700; i++) { const a = r() * 2 * PI, a0 = 60 + r() * 60, a1 = 180 + r() * 120; g.strokeStyle = r() < 0.5 ? `rgba(255,230,140,${0.15 + r() * 0.3})` : `rgba(40,50,20,${0.15 + r() * 0.3})`; g.lineWidth = 1 + r() * 3;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * a0, cy + Math.sin(a) * a0); g.lineTo(cx + Math.cos(a + (r() - 0.5) * 0.1) * a1, cy + Math.sin(a + (r() - 0.5) * 0.1) * a1); g.stroke(); }
  g.strokeStyle = 'rgba(10,10,8,0.9)'; g.lineWidth = 26; g.beginPath(); g.arc(cx, cy, 300, 0, 7); g.stroke();
  // the slit pupil (horizontal)
  g.fillStyle = '#050504'; g.beginPath(); g.ellipse(cx, cy, 190, 46, 0, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// ------------------------------------------------------------------ geometry
function bodyGeo() {
  const NQ = 220, NS = 140, pos: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [];
  const top = new THREE.Color('#ffffff'), belly = new THREE.Color('#e4e8ea').multiplyScalar(2.6);
  const add = (x: number, y: number, z: number, b: number) => { pos.push(x, y, z); uv.push((x + 135) / 270, (z - OG.z0 + 5) / 250); const c = top.clone().lerp(belly, b); col.push(c.r, c.g, c.b); return pos.length / 3 - 1; };
  const grid = (sgn: 1 | -1) => { const base = pos.length / 3;
    for (let i = 0; i <= NQ; i++) { const q = i / NQ * QMAX, z = zOf(q), w = Math.max(W(q), 0.01), t = T(q);
      for (let j = 0; j <= NS; j++) { const s = -1 + 2 * j / NS, x = s * w, y = sgn > 0 ? t * prof(s, x) + bump(x, z) * Math.sqrt(Math.max(0, 1 - s * s)) : -0.62 * t * prof(s, x) * Math.pow(Math.max(0, 1 - s * s), 0.3);
        add(x, y, z, sgn > 0 ? 0 : 1); } }
    for (let i = 0; i < NQ; i++) for (let j = 0; j < NS; j++) { const a = base + i * (NS + 1) + j, b = a + 1, c = a + NS + 1, d = c + 1;
      if (sgn > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
    return base; };
  const tb = grid(1), bb = grid(-1);
  // the front (mouth face): top row q = QMAX to bottom row
  for (let j = 0; j < NS; j++) { const a = tb + NQ * (NS + 1) + j, b = a + 1, c = bb + NQ * (NS + 1) + j, d = c + 1; idx.push(a, b, c, b, d, c); }
  // mouth seam colour: darken the front band's middle
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  g.computeVertexNormals(); return g; }
function mouthGeo() { // a dark lip line along the blunt front
  const q = QMAX, z = zOf(q) + 0.15, w = W(q), t = T(q), pts: number[] = [], idx: number[] = [], N = 80;
  for (let j = 0; j <= N; j++) { const s = -0.97 + 1.94 * j / N, x = s * w, h = t * prof(s, x), ym = h * 0.05 - 0.2 * h; pts.push(x, ym + 0.45, z, x, ym - 0.45, z); }
  for (let j = 0; j < N; j++) { const a = j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function tailGeo() { const g = new THREE.CylinderGeometry(0.3, 3.6, 110, 16, 40); g.rotateX(-PI / 2); g.translate(0, 0, OG.z0 - 55 + 6); return g; }

/** skin material: wing beat (uniform gSwim, phase from uwTime) + a heartbeat swell */
function skinMat(map: THREE.Texture, glow: THREE.Texture, U: {gSwim: {value: number}; gBeat: {value: number}; gTime: {value: number}}) {
  const m = new THREE.MeshStandardMaterial({map, bumpMap: map, bumpScale: 0.6, emissiveMap: glow, emissive: '#7adcff', emissiveIntensity: 0, vertexColors: true, roughness: 0.42, metalness: 0, side: THREE.DoubleSide});
  m.onBeforeCompile = (sh) => { sh.uniforms.gSwim = U.gSwim; sh.uniforms.gBeat = U.gBeat; sh.uniforms.gTime = U.gTime;
    sh.vertexShader = 'uniform float gSwim; uniform float gBeat; uniform float gTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
{ float ax = clamp(abs(position.x) / 130.0, 0.0, 1.0);
  transformed.y += gSwim * 14.0 * sin(gTime * 0.9 - position.z * 0.018 + 0.6) * pow(ax, 1.7);
  transformed.y += gSwim * 4.0 * sin(gTime * 0.9 * 0.5 - position.z * 0.01) * smoothstep(-60.0, -120.0, position.z) * (1.0 - ax);
  if (position.z < -122.0) transformed.x += gSwim * 9.0 * sin(gTime * 0.7 + position.z * 0.03) * smoothstep(-122.0, -230.0, position.z);
  transformed *= 1.0 + gBeat * 0.012 * (1.0 - ax); }`); };
  m.customProgramCacheKey = () => 'grayskin'; return withCaustics(patchUW(m), 0.75); }

type Rigs = {skin: THREE.MeshStandardMaterial; g: THREE.Group; U: {gSwim: {value: number}; gBeat: {value: number}; gTime: {value: number}}; eyes: {g: THREE.Group; ball: THREE.Mesh; up: THREE.Mesh; lo: THREE.Mesh}[]};
function build(): Rigs {
  const g = new THREE.Group(), {t: map, e: glowT} = skinTex(), U = {gSwim: {value: 1}, gBeat: {value: 0}, gTime: {value: 0}}, skin = skinMat(map, glowT, U);
  const body = new THREE.Mesh(bodyGeo(), skin), tail = new THREE.Mesh(tailGeo(), skin), mouth = new THREE.Mesh(mouthGeo(), patchUW(new THREE.MeshStandardMaterial({color: '#141414', roughness: 0.8, side: THREE.DoubleSide})));
  for (const q of [body, tail, mouth]) { q.frustumCulled = false; q.castShadow = false; q.receiveShadow = false; g.add(q); }
  const lidM = patchUW(new THREE.MeshStandardMaterial({map, color: '#8a9298', roughness: 0.5, side: THREE.DoubleSide}));
  const ballM = patchUW(new THREE.MeshPhysicalMaterial({map: eyeTex(), roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.03, metalness: 0}));
  const ringM = patchUW(new THREE.MeshStandardMaterial({map, color: '#6a7076', roughness: 0.6}));
  const eyes = [-1, 1].map((s) => { const e = new THREE.Group(), [x, y, z] = eyeLocal(s); e.position.set(x, y, z); e.rotation.z = -s * 0.22;   // looks up and a little out
    const ballG = new THREE.SphereGeometry(OG.eyeR, 64, 32); ballG.rotateX(-PI / 2);   // texture centre (the iris) points +y
    const ball = new THREE.Mesh(ballG, ballM);
    const up = new THREE.Mesh(new THREE.SphereGeometry(OG.eyeR * 1.04, 48, 16, 0, PI, 0, PI / 2), lidM), lo = new THREE.Mesh(new THREE.SphereGeometry(OG.eyeR * 1.04, 48, 16, PI, PI, 0, PI / 2), lidM);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(OG.eyeR * 1.02, 1.6, 16, 64), ringM); ring.rotation.x = PI / 2; ring.position.y = 1.1;
    for (const q of [ball, up, lo, ring]) { q.frustumCulled = false; e.add(q); } g.add(e); return {g: e, ball, up, lo}; });
  return {skin, g, U, eyes};
}

export const OldGray: React.FC<{p: V3; ry?: number; t: number; swim?: number; eye?: number; look?: V3 | null; beat?: number; rx?: number; glow?: number}> = ({p, ry = 0, t, swim = 1, eye = 0, look = null, beat = 0, rx = 0, glow = 0}) => {
  const o = useMemo(build, []);
  o.skin.emissiveIntensity = glow * (0.85 + 0.15 * Math.sin(t * 1.3)); o.U.gSwim.value = swim; o.U.gTime.value = t; o.U.gBeat.value = beat;
  void UW;
  o.g.position.set(...p); o.g.rotation.set(rx, ry, 0, 'YXZ'); o.g.updateMatrixWorld(true);
  for (const e of o.eyes) { const open = Math.min(1, Math.max(0, eye)); e.up.rotation.x = 1.35 * open; e.lo.rotation.x = -1.2 * open;
    if (look) { const L = e.g.worldToLocal(new THREE.Vector3(...look)).normalize(); e.ball.rotation.set(Math.atan2(L.z, L.y) * 0.5, 0, -Math.atan2(L.x, L.y) * 0.5); } else e.ball.rotation.set(0, 0, 0); }
  return <primitive object={o.g} />;
};
