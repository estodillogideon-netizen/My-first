// ENGINE kit walkhouses/land (2026-12-10, 13_houses): CROOKED CREEK, the valley town where the houses walk, and THE HILL.
// Town on flat ground round the origin: Main St along x (z = 0), North St (z = +44), South St (z = -44), Hill Road north along x = 0
// out of town and up the hill. The creek winds past the south edge (z ~ -84) under a wooden bridge. The town square has a stone
// CLOCK TOWER (the only thing in town without legs). THE HILL: a huge smooth grassy dome north of town (summit (0, 56.5, 232)),
// moonlit, wildflowers, a wooden fence along the path, mist at its foot. Its top is two grassy LIDS: they lift apart like jaws on
// both sides (left / right of the path), wet pink gums and rows of teeth underneath, and a ribbed throat going down into the dark.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Bag, wbox, materials} from '../suburb/suburb';
import {meshesOf, townTree, TLEAF, GLOW, nightDomeTex, moonTex, mistTex} from '../hollow/town';
import {walkMats} from './houses';
import type {V3, V2} from './gait';

const PI = Math.PI;
const R = (s: number) => { s = Math.abs(s) || 1; return () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647); };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ------------------------------------------------------------------ layout + height
export const HILL = {x: 0, z: 232, r: 150, h: 58, mouth: 15.5};
export const STREETS = {main: 0, north: 44, south: -44, half: 4, x0: -150, x1: 150};
export const CREEK = (x: number) => -84 + 7 * Math.sin(x / 37) + 3 * Math.sin(x / 13 + 1);
export const CREEK_W = 5;
export const CLOCK: V3 = [-16, 0, -13];
const hillU = (x: number, z: number) => Math.hypot(x - HILL.x, (z - HILL.z) * 1.05) / HILL.r;
/** the hill alone (0 outside it) */
export const hillY = (x: number, z: number) => { const u = hillU(x, z); if (u >= 1) return 0; const a = 1 - u * u;
  return HILL.h * a * a * (1 + 0.035 * Math.sin(x * 0.07 + 1) * Math.sin(z * 0.05) * (1 - a)); };
/** ground height anywhere: flat town, the hill, low rolling fields far out, the creek bed */
export const groundY = (x: number, z: number) => {
  const town = Math.hypot(x / 170, (z + 10) / 115), far = sm((town - 1) / 0.6);
  const roll = far * (5 * Math.sin(x / 61 + 0.5) * Math.sin(z / 53) + 3 * Math.sin(x / 23 + z / 31) ) * (1 - sm((1.15 - hillU(x, z)) / 0.3));
  const cr = Math.abs(z - CREEK(x)), bed = cr < CREEK_W + 3 ? -0.9 * sm(1 - (cr - CREEK_W + 1) / 4) : 0;
  return hillY(x, z) + Math.max(0, roll) + bed;
};
/** a point on the hill path (Hill Road goes straight north from town, then winds gently up to the lip of the mouth) */
export const HILL_PATH: V2[] = [[0, 44], [0, 70], [1, 96], [-3, 122], [3, 150], [-2, 175], [1.5, 197], [0, 210]];

// ------------------------------------------------------------------ textures
function flowerTex() { const [c, g] = cv(64, 64); g.fillStyle = '#fff'; for (let k = 0; k < 5; k++) { const a = k / 5 * 2 * PI; g.beginPath(); g.ellipse(32 + Math.cos(a) * 12, 32 + Math.sin(a) * 12, 10, 6, a, 0, 7); g.fill(); }
  g.fillStyle = '#f0c040'; g.beginPath(); g.arc(32, 32, 7, 0, 7); g.fill(); return ctex(c); }
function gumTex() { const [c, g] = cv(256, 256), r = R(9); g.fillStyle = '#8a2a36'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? `rgba(200,80,96,${0.1 + r() * 0.2})` : `rgba(60,10,20,${0.1 + r() * 0.3})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 4 + r() * 18, 2 + r() * 6, r() * PI, 0, 7); g.fill(); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(90,10,30,${0.3 + r() * 0.3})`; g.lineWidth = 1 + r() * 2; g.beginPath(); let x = r() * 256, y = r() * 256; g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 30; y += (r() - 0.5) * 30; g.lineTo(x, y); } g.stroke(); }
  const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }

// ------------------------------------------------------------------ ground (polar grid round the summit: fine near the mouth, coarse far)
const LM: Record<string, THREE.Material> = {};
export function landMats() {
  const base = materials(true), W = walkMats(), std = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial({roughness: 0.85, metalness: 0, ...o});
  const X: Record<string, () => THREE.Material> = {
    ground: () => { const m = (base('grass') as THREE.MeshStandardMaterial).clone(); m.vertexColors = true; m.color.set('#ffffff'); return m; },
    gum: () => std({color: '#ffffff', map: gumTex(), roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.4, sheenColor: new THREE.Color('#ff8090'), side: THREE.DoubleSide}),
    throat: () => std({color: '#3a0a12', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15, side: THREE.DoubleSide}),
    tooth: () => std({color: '#e8e0c8', roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.3}),
    water: () => std({color: '#2a3c52', roughness: 0.06, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: 0.92}),
    dirt: () => std({color: '#5a4a3a', roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}),
    road: () => { const m = (base('asphalt') as THREE.MeshStandardMaterial).clone(); m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -1; return m; },
    walk: () => { const m = (base('concrete') as THREE.MeshStandardMaterial).clone(); return m; },
    fpost: () => std({color: '#6a5642', roughness: 0.95}), rock: () => std({color: '#6a6a66', roughness: 0.9, flatShading: true}),
    blade: () => std({color: '#ffffff', roughness: 0.9, vertexColors: true, side: THREE.DoubleSide}),
    flower: () => new THREE.MeshStandardMaterial({map: flowerTex(), transparent: true, alphaTest: 0.4, roughness: 0.8, side: THREE.DoubleSide, vertexColors: true}),
  };
  TLEAF.forEach((c, i) => { X['tleaf' + i] = () => { const m = (base('leaf') as THREE.MeshStandardMaterial).clone(); m.color.set(c).multiplyScalar(1.5); return m; }; });
  return (k: string) => (LM[k] ??= X[k]?.() ?? W(k));
}
/** ground colour: lush green on the hill, darker meadow, dirt where a house sat, dry path */
function groundCol(x: number, z: number, y: number, c: THREE.Color) {
  const n = 0.5 + 0.5 * Math.sin(x * 0.11 + Math.sin(z * 0.07) * 2) * Math.sin(z * 0.13 + x * 0.03), hill = cl(y / 20);
  c.setRGB(0.42 + 0.12 * n, 0.56 + 0.18 * n + 0.12 * hill, 0.36 + 0.06 * n);
  const cr = Math.abs(z - CREEK(x)); if (cr < CREEK_W + 2.5) c.lerp(new THREE.Color(0.38, 0.34, 0.28), sm(1 - (cr - CREEK_W) / 2.5));
}
function groundGeo() {
  const rings: number[] = []; for (let r = HILL.mouth; r < 900; r += Math.min(14, 0.9 + (r - HILL.mouth) * 0.03)) rings.push(r);
  const NA = 420, pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [], c = new THREE.Color();
  rings.forEach((r) => { for (let a = 0; a <= NA; a++) { const th = a / NA * 2 * PI, x = HILL.x + Math.cos(th) * r, z = HILL.z + Math.sin(th) * r, y = groundY(x, z);
    pos.push(x, y, z); uv.push(x / 2.2, z / 2.2); groundCol(x, z, y, c); col.push(c.r, c.g, c.b); } });
  for (let i = 0; i + 1 < rings.length; i++) for (let a = 0; a < NA; a++) { const p = i * (NA + 1) + a, q = p + NA + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** a flat ribbon draped on the ground along a polyline */
function ribbon(pts: V2[], w: number, lift = 0.04, step = 2): THREE.BufferGeometry {
  const P: V2[] = []; for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 0; k < n; k++) P.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
  P.push(pts[pts.length - 1]); const pos: number[] = [], uv: number[] = [], idx: number[] = []; let s = 0;
  P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
    if (i > 0) s += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]);
    for (const sx of [-1, 1]) { const x = p[0] + nx * sx * w / 2, z = p[1] + nz * sx * w / 2; pos.push(x, groundY(x, z) + lift, z); uv.push(sx * w / 2, s); } });
  for (let i = 0; i + 1 < P.length; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// ------------------------------------------------------------------ the static valley
function build() {
  const bag = new Bag(), r = R(11);
  // streets + sidewalks
  for (const z of [STREETS.main, STREETS.north, STREETS.south]) { bag.add('road', wbox(STREETS.x1 - STREETS.x0, 0.04, STREETS.half * 2), 0, 0.02, z);
    for (const sx of [-1, 1]) { bag.add('curb', wbox(STREETS.x1 - STREETS.x0, 0.16, 0.3, 0.03), 0, 0.08, z + sx * (STREETS.half + 0.15)); bag.add('walk', wbox(STREETS.x1 - STREETS.x0, 0.12, 2.2), 0, 0.06, z + sx * (STREETS.half + 1.4)); } }
  for (const x of [-96, 0, 96]) bag.add('road', wbox(STREETS.half * 2, 0.04, 88 + 8), x, 0.025, 0);
  // the clock tower on the town square
  { const [x, , z] = CLOCK; bag.add('stone', wbox(14, 0.3, 14), x, 0.15, z); bag.add('stone', wbox(4.6, 17, 4.6), x, 8.5, z); bag.add('trim', wbox(5.2, 0.6, 5.2), x, 17.2, z);
    bag.add('roof:#3a3f4a', new THREE.ConeGeometry(3.9, 6, 4), x, 20.5, z, PI / 4); bag.add('gold', new THREE.ConeGeometry(0.1, 1.4, 6), x, 24.1, z);
    for (const [dx, dz, ry] of [[0, 2.32, 0], [0, -2.32, PI], [2.32, 0, PI / 2], [-2.32, 0, -PI / 2]] as [number, number, number][]) bag.add('clock', new THREE.CircleGeometry(1.5, 32), x + dx, 14, z + dz, ry); }
  // street lamps
  for (const z of [STREETS.main, STREETS.north, STREETS.south]) for (let x = -140; x <= 140; x += 22) for (const sx of [-1, 1]) {
    const lz = z + sx * (STREETS.half + 1.0), lx = x + (sx > 0 ? 11 : 0); bag.add('iron', new THREE.CylinderGeometry(0.07, 0.11, 4.3, 8), lx, 2.15, lz); bag.add('lampG', new THREE.CylinderGeometry(0.2, 0.15, 0.42, 6), lx, 4.5, lz); bag.add('iron', new THREE.ConeGeometry(0.34, 0.3, 6), lx, 4.85, lz); }
  // the creek bridge + rocks on the banks
  { const z = CREEK(0); bag.add('deck', wbox(6, 0.3, CREEK_W * 2 + 8), 0, 0.35, z); for (const sx of [-1, 1]) { bag.add('fpost', wbox(0.2, 1.0, CREEK_W * 2 + 8), sx * 3, 1.0, z); for (let k = -6; k <= 6; k += 2) bag.add('fpost', wbox(0.2, 1.2, 0.2), sx * 3, 0.8, z + k); } }
  for (let k = 0; k < 160; k++) { const x = -300 + r() * 600, sx = r() < 0.5 ? -1 : 1, z = CREEK(x) + sx * (CREEK_W + 0.5 + r() * 2), s = 0.3 + r() * 0.8; bag.add('rock', new THREE.DodecahedronGeometry(s, 0), x, groundY(x, z) + s * 0.3, z, r() * 3, r() * 3); }
  // the fence along the hill path
  { const pts = HILL_PATH; for (let i = 1; i + 1 < pts.length; i++) for (let k = 0; k < 6; k++) { const a = pts[i], b = pts[i + 1], u = k / 6, x = a[0] + (b[0] - a[0]) * u - 4.5, z = a[1] + (b[1] - a[1]) * u, y = groundY(x, z);
      bag.add('fpost', wbox(0.16, 1.3, 0.16), x, y + 0.6, z); bag.add('fpost', wbox(0.08, 0.1, Math.hypot(b[0] - a[0], b[1] - a[1]) / 6 + 0.2), x, y + 1.0, z + (b[1] - a[1]) / 12, Math.atan2(b[0] - a[0], b[1] - a[1])); } }
  // trees: a ring of woods round the valley + a few big trees on the hill's lower slopes + town trees
  for (let k = 0; k < 900; k++) { const a = r() * 2 * PI, d = 0.75 + r() * 0.6, x = Math.cos(a) * 260 * d, z = -10 + Math.sin(a) * 200 * d;
    if (hillU(x, z) < 1.08 || Math.abs(z - CREEK(x)) < CREEK_W + 4) continue; townTree(bag, x, groundY(x, z) - 0.2, z, 1.6 + r() * 1.6, Math.floor(r() * TLEAF.length), r); }
  for (let k = 0; k < 60; k++) { const a = r() * 2 * PI, u = 0.55 + r() * 0.4, x = HILL.x + Math.cos(a) * HILL.r * u, z = HILL.z + Math.sin(a) * HILL.r * u / 1.05;
    if (Math.abs(x) < 14 && z < HILL.z) continue; townTree(bag, x, groundY(x, z) - 0.2, z, 1.8 + r() * 1.4, Math.floor(r() * TLEAF.length), r); }
  for (let k = 0; k < 70; k++) { const x = -140 + r() * 280, zs = [22, -22, 66, -66], z = zs[Math.floor(r() * 4)] + (r() - 0.5) * 6; if (Math.abs(x) < 10 || Math.abs(x - 96) < 10 || Math.abs(x + 96) < 10) continue;
    townTree(bag, x, 0, z, 1.1 + r() * 0.5, Math.floor(r() * TLEAF.length), r); }
  return bag;
}
const SOLID_KEYS = ['ground'];
/** the whole static valley: ground, streets, creek, clock tower, lamps, fence, woods (+ the hill's ground; the lids are <Mouth>) */
export const Valley: React.FC<{lamps?: number}> = ({lamps = 1}) => {
  const o = useMemo(() => { const M = landMats(), bag = build(), objs = meshesOf(bag, [], M);
    const g = new THREE.Mesh(groundGeo(), M('ground')); g.receiveShadow = true; objs.push(g);
    // the creek: a water ribbon
    const cp: V2[] = []; for (let x = -420; x <= 420; x += 6) cp.push([x, CREEK(x)]); const wg = ribbon(cp, CREEK_W * 2 + 1, 0, 3);
    { const p = wg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setY(i, -0.35); } const w = new THREE.Mesh(wg, M('water')); w.receiveShadow = true; objs.push(w);
    // the hill path (packed dirt)
    const hp = new THREE.Mesh(ribbon(HILL_PATH, 3.2, 0.06, 1.5), M('dirt')); hp.receiveShadow = true; objs.push(hp);
    return {objs, M}; }, []);
  (o.M('lampG') as THREE.MeshStandardMaterial).emissiveIntensity = 3.4 * lamps;
  return <>{o.objs.map((m, i) => <primitive key={i} object={m} />)}</>;
};

// ------------------------------------------------------------------ grass + flowers on the hill (instanced, wind)
const WIND = {value: 0};
/** one grass blade: 3 segments, bent tip (local, tip = +y) */
function bladeGeo() { const g = new THREE.BufferGeometry(), P = [-0.05, 0, 0, 0.05, 0, 0, -0.035, 0.3, 0.02, 0.035, 0.3, 0.02, -0.015, 0.55, 0.07, 0.015, 0.55, 0.07, 0, 0.72, 0.14];
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6]); g.computeVertexNormals(); return g; }
export const HillGrass: React.FC<{t: number; n?: number; c?: V2; r0?: number; r1?: number}> = ({t, n = 60000, c = [HILL.x, HILL.z], r0 = HILL.mouth + 1.2, r1 = 80}) => {
  const o = useMemo(() => {
    const M = landMats(), rr = R(n + 3), g = bladeGeo();
    const im = new THREE.InstancedMesh(g, M('blade'), n), fm = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.22, 0.22).translate(0, 0.45, 0), M('flower'), Math.floor(n / 25));
    const ob = new THREE.Object3D(), col = new THREE.Color(); let nf = 0;
    for (let i = 0; i < n; i++) { const a = rr() * 2 * PI, d = Math.sqrt(r0 * r0 + rr() * (r1 * r1 - r0 * r0)), x = c[0] + Math.cos(a) * d, z = c[1] + Math.sin(a) * d, y = groundY(x, z), s = 0.7 + rr() * 0.9;
      ob.position.set(x, y - 0.03, z); ob.rotation.set((rr() - 0.5) * 0.3, rr() * 2 * PI, (rr() - 0.5) * 0.3); ob.scale.set(s * 1.2, s, s); ob.updateMatrix(); im.setMatrixAt(i, ob.matrix);
      col.setRGB(0.34 + rr() * 0.14, 0.5 + rr() * 0.2, 0.24 + rr() * 0.08); im.setColorAt(i, col);
      if (i % 25 === 0 && nf < fm.count) { ob.scale.setScalar(0.8 + rr() * 0.6); ob.rotation.set(0, rr() * PI, 0); ob.updateMatrix(); fm.setMatrixAt(nf, ob.matrix);
        fm.setColorAt(nf++, col.set(['#ffffff', '#f4e08a', '#c8b0f0', '#f0b0c8'][Math.floor(rr() * 4)])); } }
    fm.count = nf;
    for (const m of [im.material as THREE.Material]) m.onBeforeCompile = (sh) => { sh.uniforms.uWind = WIND;
      sh.vertexShader = 'uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec4 wp = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float k = position.y * position.y * 1.6; transformed.x += k * (0.08 * sin(uWind * 1.7 + wp.x * 0.21 + wp.z * 0.13) + 0.04 * sin(uWind * 3.1 + wp.z * 0.5)); transformed.z += k * 0.05 * sin(uWind * 1.3 + wp.x * 0.3); }`); };
    im.receiveShadow = true; im.castShadow = false; im.frustumCulled = false; fm.frustumCulled = false;
    return {im, fm}; }, [n]);
  WIND.value = t;
  return <><primitive object={o.im} /><primitive object={o.fm} /></>;
};

// ------------------------------------------------------------------ THE MOUTH: two grassy lids, gums, teeth, the throat
/** open 0..1: lids lift apart (1 = wide open, each lid ~78 deg). snap: extra closing speed is the caller's (open goes 1 -> 0 fast = CRUNCH) */
export const MOUTH = {lid: HILL.mouth + 1.2, top: hillY(HILL.x, HILL.z), rim: hillY(HILL.x + HILL.mouth, HILL.z)};
function lidGeo(side: 1 | -1) {
  // half disc x*side in [0, lid] following the dome, in coordinates relative to the hinge line (x = side*lid, y = top-ish)
  const N = 22, NA = 36, pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [], c = new THREE.Color(), L = MOUTH.lid, hy = hillY(HILL.x + side * L, HILL.z) + 0.1;
  for (let i = 0; i <= N; i++) { const r = L * i / N; for (let a = 0; a <= NA; a++) { const th = -PI / 2 + a / NA * PI, lx = Math.cos(th) * r * side, lz = Math.sin(th) * r, x = HILL.x + lx, z = HILL.z + lz, y = hillY(x, z) + 0.12;
    pos.push(lx - side * L, y - hy, lz); uv.push(x / 2.2, z / 2.2); groundCol(x, z, y, c); col.push(c.r, c.g, c.b); } }
  for (let i = 0; i < N; i++) for (let a = 0; a < NA; a++) { const p = i * (NA + 1) + a, q = p + NA + 1; if (side < 0) idx.push(p, q, p + 1, p + 1, q, q + 1); else idx.push(p, p + 1, q, p + 1, q + 1, q); }
  const top = new THREE.BufferGeometry(); top.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); top.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  top.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); top.setIndex(idx); top.computeVertexNormals();
  const under = top.clone(); { const p = under.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - 1.6 - 1.2 * (1 - Math.hypot(p.getX(i) + side * L, p.getZ(i)) / L)); }
  under.setIndex(idx.slice().reverse()); under.computeVertexNormals();
  // the slab's edges (the straight lip + the curved rim): quads between the top and the underside
  const seq: number[] = []; for (let i = N; i >= 0; i--) seq.push(i * (NA + 1)); for (let i = 1; i <= N; i++) seq.push(i * (NA + 1) + NA); for (let a = NA - 1; a >= 0; a--) seq.push(N * (NA + 1) + a);
  const tp = top.attributes.position as THREE.BufferAttribute, up = under.attributes.position as THREE.BufferAttribute, sp: number[] = [];
  for (let k = 0; k + 1 < seq.length; k++) { const a = seq[k], b = seq[k + 1], A = [tp.getX(a), tp.getY(a), tp.getZ(a)], B = [tp.getX(b), tp.getY(b), tp.getZ(b)], C = [up.getX(b), up.getY(b), up.getZ(b)], D = [up.getX(a), up.getY(a), up.getZ(a)];
    sp.push(...A, ...B, ...C, ...A, ...C, ...D); }
  const edge = new THREE.BufferGeometry(); edge.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); edge.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(sp.length / 3 * 2), 2)); edge.computeVertexNormals();
  return {top, under, edge, hy};
}
/** a curved fang: a bent cone */
function toothGeo(h: number, r: number) { const g = new THREE.ConeGeometry(r, h, 8, 4); g.rotateX(PI); g.translate(0, -h / 2, 0); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / -h; p.setZ(i, p.getZ(i) + 0.35 * r * y * y * 4); } g.computeVertexNormals(); return g; }
export const Mouth: React.FC<{open: number; t: number; chew?: number}> = ({open, t, chew = 0}) => {
  const o = useMemo(() => {
    const M = landMats(), G = new THREE.Group(), rr = R(4), L = MOUTH.lid;
    const lids = ([-1, 1] as (1 | -1)[]).map((side) => { const {top, under, edge, hy} = lidGeo(side), pivot = new THREE.Group(); pivot.position.set(HILL.x + side * L, hy, HILL.z);
      const a = new THREE.Mesh(top, M('ground')), b = new THREE.Mesh(under, M('gum')); a.receiveShadow = b.receiveShadow = true; a.castShadow = b.castShadow = true; const e = new THREE.Mesh(edge, M('gum')); e.castShadow = true; pivot.add(a, b, e);
      // a row of fangs along the lid's straight edge (the lip), pointing down when shut; smaller teeth behind
      for (let k = -1; k <= 1.001; k += 2 / 26) { const z = k * L * 0.97, len = 2.4 + 1.6 * (1 - k * k) + rr() * 0.8, tt = new THREE.Mesh(toothGeo(len, 0.42 + rr() * 0.16), M('tooth'));
        tt.position.set(-side * L + side * 0.5, -1.2, z); tt.rotation.set(0, side > 0 ? PI : 0, side * 0.12); tt.castShadow = true; pivot.add(tt);
        if (Math.abs(k) < 0.9) { const t2 = new THREE.Mesh(toothGeo(len * 0.6, 0.3), M('tooth')); t2.position.set(-side * L + side * 2.2, -1.6, z + 0.6); t2.rotation.set(0, 0, side * 0.2); pivot.add(t2); } }
      // grass on the lid (so the shut mouth is just more hillside)
      { const bg = bladeGeo(), n = 1800, im = new THREE.InstancedMesh(bg, M('blade'), n), ob = new THREE.Object3D(), col = new THREE.Color(), hy = pivot.position.y;
        for (let i = 0; i < n; i++) { const a = -PI / 2 + rr() * PI, d = Math.sqrt(rr()) * (L - 0.4), lx = Math.cos(a) * d * side, lz = Math.sin(a) * d, s = 0.7 + rr() * 0.9;
          ob.position.set(lx - side * L, hillY(HILL.x + lx, HILL.z + lz) + 0.09 - hy, lz); ob.rotation.set((rr() - 0.5) * 0.3, rr() * 2 * PI, (rr() - 0.5) * 0.3); ob.scale.set(s * 1.2, s, s); ob.updateMatrix(); im.setMatrixAt(i, ob.matrix);
          im.setColorAt(i, col.setRGB(0.34 + rr() * 0.14, 0.5 + rr() * 0.2, 0.24 + rr() * 0.08)); }
        im.receiveShadow = true; pivot.add(im); }
      G.add(pivot); return pivot; });
    // the throat: a ribbed funnel down from the rim + a gum lip round it + lower teeth pointing up
    const tg = new THREE.LatheGeometry(Array.from({length: 26}, (_, i) => new THREE.Vector2(MOUTH.lid * (1 - 0.55 * sm(i / 25)) + 0.6 * Math.sin(i * 1.7), -i * 2.2)), 48);
    const th = new THREE.Mesh(tg, M('throat')); th.position.set(HILL.x, MOUTH.rim - 0.5, HILL.z); th.receiveShadow = true; G.add(th);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(HILL.mouth + 0.3, 1.0, 10, 64), M('gum')); lip.rotation.x = PI / 2; lip.position.set(HILL.x, MOUTH.rim - 1.1, HILL.z); G.add(lip);
    const inside: THREE.Object3D[] = [];
    for (let k = 0; k < 44; k++) { const a = k / 44 * 2 * PI, x = HILL.x + Math.cos(a) * (HILL.mouth - 0.3), z = HILL.z + Math.sin(a) * (HILL.mouth - 0.3), len = 1.3 + rr() * 1.0;
      const tt = new THREE.Mesh(toothGeo(len, 0.38), M('tooth')); tt.position.set(x, MOUTH.rim - 1.3, z); tt.rotation.set(PI, -a + PI / 2, 0.25); tt.castShadow = true; G.add(tt); inside.push(tt); }
    const dark = new THREE.Mesh(new THREE.CircleGeometry(MOUTH.lid * 0.5, 32), new THREE.MeshBasicMaterial({color: '#050102'})); dark.rotation.x = -PI / 2; dark.position.set(HILL.x, MOUTH.rim - 52, HILL.z); G.add(dark);
    return {G, lids, inside: [th, lip, ...inside]}; }, []);
  const a = open * 1.36 + chew * 0.08 * Math.sin(t * 9);
  o.lids[0].rotation.z = a; o.lids[1].rotation.z = -a;
  for (const m of o.inside) m.visible = open > 0.002;
  return <primitive object={o.G} />;
};

// ------------------------------------------------------------------ sky, moon, mist
/** the moon hangs over the hill (north), low and huge */
export const MOON_AT = new THREE.Vector3(-0.22, 0.2, 0.95).normalize();
export const HillSky: React.FC<{cam: THREE.Vector3; moon?: number; dawn?: number}> = ({cam, moon = 1, dawn = 0}) => {
  const o = useMemo(() => { const g = new THREE.Group();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1450, 64, 32), new THREE.MeshBasicMaterial({map: nightDomeTex(), side: THREE.BackSide, fog: false, depthWrite: false})); dome.renderOrder = -10; g.add(dome);
    const dawnM = new THREE.Mesh(new THREE.SphereGeometry(1440, 48, 24), new THREE.MeshBasicMaterial({map: dawnTex(), side: THREE.BackSide, fog: false, depthWrite: false, transparent: true, opacity: 0})); dawnM.renderOrder = -10; g.add(dawnM);
    const mm = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshBasicMaterial({map: moonTex(), fog: false, depthWrite: false, transparent: true, color: new THREE.Color(1.3, 1.3, 1.25)})); mm.renderOrder = -9;
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), new THREE.MeshBasicMaterial({map: GLOW(), color: '#9ab0e8', transparent: true, opacity: 0.6, depthWrite: false, fog: false, blending: THREE.AdditiveBlending})); halo.renderOrder = -9;
    const halo2 = new THREE.Mesh(new THREE.PlaneGeometry(190, 190), new THREE.MeshBasicMaterial({map: GLOW(), color: '#e4ecff', transparent: true, opacity: 0.65, depthWrite: false, fog: false, blending: THREE.AdditiveBlending})); halo2.renderOrder = -9;
    const mg = new THREE.Group(); mg.add(halo, halo2, mm); mm.position.z = 1; halo2.position.z = 0.5; mg.position.copy(MOON_AT.clone().multiplyScalar(1300)); mg.lookAt(0, 0, 0); g.add(mg);
    return {g, mm, halo, halo2, dawnM}; }, []);
  o.g.position.copy(cam); (o.mm.material as THREE.MeshBasicMaterial).opacity = moon; (o.halo.material as THREE.MeshBasicMaterial).opacity = 0.6 * moon; (o.halo2.material as THREE.MeshBasicMaterial).opacity = 0.65 * moon;
  (o.dawnM.material as THREE.MeshBasicMaterial).opacity = dawn; o.dawnM.visible = dawn > 0;
  return <primitive object={o.g} />;
};
function dawnTex() { const [c, g] = cv(1024, 512), grd = g.createLinearGradient(0, 0, 0, 512);
  for (const [k, col] of [[0, '#5a78a8'], [0.32, '#9ab0cc'], [0.46, '#f0c8a8'], [0.5, '#ffd8a8'], [0.53, '#c8b0a0'], [1, '#6a6a70']] as [number, string][]) grd.addColorStop(k, col);
  g.fillStyle = grd; g.fillRect(0, 0, 1024, 512); const t = ctex(c); t.wrapS = THREE.RepeatWrapping; return t; }
/** low mist: soft billboards drifting round a centre, hugging the ground */
export const LowMist: React.FC<{cam: THREE.Vector3; t: number; c?: V3; r?: number; n?: number; op?: number; col?: string; y?: number; s?: number}> = ({cam, t, c = [0, 0, 120], r = 120, n = 200, op = 0.14, col = '#9aacd0', y = 1.5, s = 1}) => {
  const o = useMemo(() => { const rr = R(31 + n), im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: mistTex(), color: col, transparent: true, opacity: op, depthWrite: false}), n);
    const seeds = Array.from({length: n}, () => ({a: rr() * 2 * PI, d: Math.sqrt(rr()) * r, s: (10 + rr() * 18) * s, h: rr() * 3, v: 0.3 + rr() * 0.6})); im.frustumCulled = false; im.renderOrder = 3; return {im, seeds}; }, [n, r, op, col, s]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  o.seeds.forEach((q, i) => { const x = c[0] + Math.cos(q.a) * q.d + ((t * q.v + i * 7) % 40) - 20, z = c[2] + Math.sin(q.a) * q.d; V.set(x, groundY(x, z) + y + q.h, z);
    Q.setFromAxisAngle(Y, Math.atan2(cam.x - V.x, cam.z - V.z)); S.set(q.s * 1.8, q.s * 0.55, 1); M.compose(V, Q, S); o.im.setMatrixAt(i, M); });
  o.im.instanceMatrix.needsUpdate = true; return <primitive object={o.im} />;
};
/** a bare dirt patch where a house sat (left behind when it walks off) */
export const DirtPatch: React.FC<{x: number; z: number; ry: number; w: number; d: number; k?: number}> = ({x, z, ry, w, d, k = 1}) => k <= 0 ? null :
  <mesh position={[x, 0.07, z]} rotation={[-PI / 2, 0, ry]} scale={[w + 0.4, d + 0.4, 1]} receiveShadow><planeGeometry args={[1, 1]} /><primitive object={landMats()('dirt')} attach="material" /></mesh>;
export {wbox};
