// ENGINE kit glasstown/sea (2026-12-13, 16_glasstown): the living sea under Clearwater's glass.
// A sunlit sand plain at ~-34 m (dunes, rock ridges, caustics dancing on the sand). Under the town (|z| < 145, Old Gray's road) only
// low reefs, small rocks and seagrass (nothing above -30 m); further out kelp forests and coral reefs that rise to ~-10 m.
// In the water: fish schools (silver sardines, blue snappers, yellow tangs), big solitary fish, car-sized glowing jellyfish,
// light shafts under the glass, drifting plankton. All materials carry the underwater term (water.ts).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {UW, patchUW} from './water';
import {MOTE, R, rnd, type V3} from './town';

const PI = Math.PI;
const sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const MOUNDS: [number, number, number, number][] = (() => { const r = R(321), o: [number, number, number, number][] = [];   // x, z, radius, top
  for (let i = 0; i < 40; i++) { const s = r() < 0.5 ? -1 : 1; o.push([-300 + r() * 600, s * (150 + r() * 110), 10 + r() * 16, -10 - r() * 8]); }
  for (let i = 0; i < 26; i++) o.push([-260 + r() * 520, -120 + r() * 240, 6 + r() * 9, -29 - r() * 3]);   // low reefs under the town (Old Gray's belly clears -30)
  return o; })();
/** the sea floor: a sunlit sand plain at ~-34 m (dunes, rock ridges), low reefs under the town, tall reefs further out */
export const seaY = (x: number, z: number) => {
  const shelf = -34 + 1.8 * Math.sin(x * 0.05 + z * 0.03) + 1.2 * Math.sin(x * 0.13 - z * 0.09) + 0.5 * Math.sin(x * 0.4 + z * 0.33) + 2.2 * Math.max(0, Math.sin(x * 0.021 - z * 0.017) - 0.6) * 3;
  let y = Math.min(shelf, -31);
  for (const [mx, mz, mr, top] of MOUNDS) { const q = Math.hypot(x - mx, z - mz) / mr; if (q < 1.6) y = Math.max(y, top + (y - top) * sm(0.15, 1.6, q) + 0.6 * Math.sin(x * 1.3 + z * 0.9)); }
  return y; };
/** inside Old Gray's road (under the town): nothing taller than -30 m */
export const lowZone = (z: number) => Math.abs(z) < 145;

// ------------------------------------------------------------------ caustics
function causticTex() {
  const N = 256, [c, g] = cv(N, N), img = g.createImageData(N, N), r = R(17), P: [number, number][] = [];
  for (let i = 0; i < 28; i++) P.push([r(), r()]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N; let f1 = 9, f2 = 9;
    for (const [px, py] of P) for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) { const d = Math.hypot(u - px - ox, v - py - oy); if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d; }
    const e = Math.pow(1 - Math.min(1, (f2 - f1) / 0.07), 3), k = (y * N + x) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = Math.round(e * 255); img.data[k + 3] = 255; }
  g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; return t; }
let _ct: THREE.Texture | null = null; const CAUS = () => (_ct ??= causticTex());
export const CAUS_U = {cK: {value: 1.6}};
/** add moving caustic light (sun through the rippled glass) to a material that sits under water. The pattern is cast along the
 *  sun ray (it slides across slopes and bodies like real light), split into red / green / blue (a rainbow rim on every line),
 *  and two layers cross so the bright net keeps re-forming. ripple = sand ripples (bump + shade in the troughs). Chains any
 *  onBeforeCompile the material already has (Old Gray's skin, the fish). */
export function withCaustics<T extends THREE.MeshStandardMaterial>(m: T, k = 1, ripple = false): T {
  const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey.call(m);
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r);
    sh.uniforms.uwTime = UW.uwTime; sh.uniforms.cTex = {value: CAUS()}; sh.uniforms.cK = CAUS_U.cK; sh.uniforms.uwDark2 = UW.uwDark;
    sh.vertexShader = 'varying vec3 vCW;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
{ vec4 cp = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  cp = instanceMatrix * cp;
#endif
  vCW = (modelMatrix * cp).xyz; }`);
    let f = 'varying vec3 vCW; uniform sampler2D cTex; uniform float uwTime; uniform float cK; uniform float uwDark2;\n' + `
float cLay(vec2 q) { float a = texture2D(cTex, q + vec2(uwTime * 0.021, uwTime * 0.013)).r, b = texture2D(cTex, q * 1.31 + vec2(-uwTime * 0.017, uwTime * 0.019) + 0.37).r;
  return min(a, b) * 2.6 + 0.18 * (a + b); }
` + sh.fragmentShader;
    if (ripple) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float rf = 1.0 - smoothstep(0.08, 0.5, length(fwidth(vCW.xz)));
  vec2 rd = normalize(vec2(1.0, 0.35)); float ph = dot(vCW.xz, rd) * 5.2 + 2.2 * sin(vCW.x * 0.37 + vCW.z * 0.21) + 1.4 * sin(vCW.z * 0.61 - vCW.x * 0.13);
  float sl = cos(ph) * 0.22 * rf; vec3 gw = vec3(rd.x, 0.0, rd.y) * sl;
  normal = normalize(normal - (viewMatrix * vec4(gw, 0.0)).xyz); diffuseColor.rgb *= 1.0 - 0.07 * rf * (0.5 - 0.5 * sin(ph)); }`);
    f = f.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ vec2 q = (vCW.xz - vCW.y * vec2(-0.417, 0.375)) * 0.11, dq = vec2(0.0035, 0.0021) * (1.0 + max(0.0, -vCW.y) * 0.04);
  vec3 cz = vec3(cLay(q - dq), cLay(q), cLay(q + dq));
  float cv = smoothstep(0.25, 0.75, texture2D(cTex, q * 0.13 + vec2(uwTime * 0.004, 0.0)).r * 0.7 + 0.3);
  float up = clamp(dot(normalize(cross(dFdx(vCW), dFdy(vCW))), normalize(vec3(-0.38, 0.91, 0.17))), 0.0, 1.0);
  reflectedLight.directDiffuse += diffuseColor.rgb * cz * (0.55 + 0.45 * cv) * cK * ${k.toFixed(2)} * (0.25 + 0.75 * up) * exp(-max(0.0, -vCW.y) * 0.028) * (1.0 - uwDark2); }`);
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => prevKey + '|caus' + k + (ripple ? 'r' : '');
  return patchUW(m);
}

// ------------------------------------------------------------------ the floor
export const SeaFloor: React.FC = () => { const o = useMemo(() => {
  const N = 300, S = 1400, g = new THREE.PlaneGeometry(S, S, N, N); g.rotateX(-PI / 2); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setY(i, seaY(p.getX(i), p.getZ(i)));
  g.computeVertexNormals(); const n = g.attributes.normal as THREE.BufferAttribute, col = new Float32Array(p.count * 3);
  const SAND = new THREE.Color('#f2e4c0'), SAND2 = new THREE.Color('#d8c49a'), ROCK = new THREE.Color('#4a4a48'), DEEP = new THREE.Color('#2a2c30');
  for (let i = 0; i < p.count; i++) { const up = n.getY(i), y = p.getY(i), c = SAND.clone().lerp(SAND2, rnd(i) * 0.5 + 0.25 * Math.sin(p.getX(i) * 0.3));
    c.lerp(ROCK, 1 - sm(0.55, 0.85, up)); c.lerp(DEEP, sm(-40, -80, y)); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, withCaustics(new THREE.MeshStandardMaterial({vertexColors: true, roughness: 1}), 1, true)); m.receiveShadow = false; m.frustumCulled = false; return m; }, []);
  return <primitive object={o} />; };

/** rocks, kelp and corals (instanced, placed on the floor) */
function rockGeo() { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const f = 0.75 + rnd(i * 7 + 3) * 0.45; p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.7, p.getZ(i) * f); } g.computeVertexNormals(); return g; }
function kelpGeo() { const g = new THREE.PlaneGeometry(1, 1, 1, 18); g.translate(0, 0.5, 0); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const v = p.getY(i); p.setX(i, p.getX(i) * (0.35 + 0.65 * Math.sin(Math.min(1, v * 1.4) * PI * 0.5)) * (1 - 0.5 * v)); } g.computeVertexNormals(); return g; }
export const SeaLife: React.FC = () => { const o = useMemo(() => {
  const grp = new THREE.Group(), r = R(55), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
  // rocks
  const rocks: THREE.Matrix4[] = [];
  for (let i = 0; i < 900; i++) { const x = -500 + r() * 1000, z = -400 + r() * 800, y = seaY(x, z), s = (1 + r() * r() * 7) * (lowZone(z) ? 0.45 : 1); Q.setFromEuler(E.set(r() * 0.4, r() * 6, r() * 0.4));
    rocks.push(new THREE.Matrix4().compose(V.set(x, y + s * 0.2, z), Q.clone(), S.set(s, s * (0.6 + r() * 0.6), s * (0.7 + r() * 0.5)))); }
  const rm = withCaustics(new THREE.MeshStandardMaterial({color: '#6a665c', roughness: 1, flatShading: true}), 0.8), ri = new THREE.InstancedMesh(rockGeo(), rm, rocks.length);
  rocks.forEach((m, i) => ri.setMatrixAt(i, m)); ri.frustumCulled = false; grp.add(ri);
  // kelp forests: on the shelf, in bands
  const kelp: THREE.Matrix4[] = [], kc: THREE.Color[] = [];
  for (let i = 0; i < 4200; i++) { const s = r() < 0.5 ? -1 : 1, x = -500 + r() * 1000, z = s * (r() * 300), y = seaY(x, z);
    if (Math.sin(x * 0.03 + s) + Math.sin(z * 0.05) < -0.1) continue; const h = lowZone(z) ? Math.min(-30 - y, 1.2 + r() * 2.5) : Math.min(-y - 3, 9 + r() * 20); if (h < 0.6) continue;
    Q.setFromEuler(E.set(0, r() * 6, 0)); kelp.push(new THREE.Matrix4().compose(V.set(x, y, z), Q.clone(), S.set(0.6 + r() * 0.6, h, 1)));
    kc.push(new THREE.Color().setHSL(0.15 + r() * 0.07, 0.55, 0.28 + r() * 0.12)); }
  const km = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.7, side: THREE.DoubleSide});
  km.onBeforeCompile = (sh) => { sh.uniforms.uwTime = UW.uwTime;
    sh.vertexShader = 'uniform float uwTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
{ float ph = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.21; float v = position.y;
  transformed.x += sin(uwTime * 0.7 + ph + v * 3.0) * 0.25 * v * v + sin(uwTime * 0.31 + ph) * 0.18 * v;
  transformed.z += cos(uwTime * 0.5 + ph * 1.3 + v * 2.0) * 0.08 * v; }`); };
  km.customProgramCacheKey = () => 'kelp';
  const ki = new THREE.InstancedMesh(kelpGeo(), patchUW(km), kelp.length); kelp.forEach((m, i) => { ki.setMatrixAt(i, m); ki.setColorAt(i, kc[i]); }); ki.frustumCulled = false; grp.add(ki);
  // corals on the reef mounds: round brain corals, plate corals, branch fans
  const COL = ['#e86a4a', '#f0a040', '#c84a8a', '#8a5ac8', '#f2d050', '#4ac0b0', '#f28aa8', '#e8e0c8'];
  const cor: THREE.Matrix4[] = [], cc: THREE.Color[] = [];
  for (const [mx, mz, mr, top] of MOUNDS) for (let i = 0; i < 70; i++) { const a = r() * 2 * PI, d = Math.sqrt(r()) * mr * 1.2, x = mx + Math.cos(a) * d, z = mz + Math.sin(a) * d, y = seaY(x, z);
    if (y > top + 6) continue; const s = 0.4 + r() * 1.6; Q.setFromEuler(E.set(0, r() * 6, 0)); cor.push(new THREE.Matrix4().compose(V.set(x, y, z), Q.clone(), S.set(s, s * (0.5 + r() * 0.9), s)));
    cc.push(new THREE.Color(COL[Math.floor(r() * COL.length)])); }
  const cg = new THREE.SphereGeometry(1, 14, 10, 0, 2 * PI, 0, PI / 2), cp = cg.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), z = cp.getZ(i), f = 1 + 0.08 * Math.sin(x * 14) * Math.sin(z * 14); cp.setXYZ(i, x * f, cp.getY(i) * f, z * f); } cg.computeVertexNormals();
  const ci = new THREE.InstancedMesh(cg, withCaustics(new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.85}), 0.9), cor.length); cor.forEach((m, i) => { ci.setMatrixAt(i, m); ci.setColorAt(i, cc[i]); }); ci.frustumCulled = false; grp.add(ci);
  return grp; }, []); return <primitive object={o} />; };

// ------------------------------------------------------------------ fish
export type School = {kind: 'sardine' | 'snapper' | 'tang' | 'big'; n: number; c: V3; rx: number; rz: number; speed: number; spread: number; seed: number; dir?: 1 | -1; line?: [V3, V3, number]};
export const SCHOOLS: School[] = [
  {kind: 'sardine', n: 260, c: [10, -7, -2], rx: 34, rz: 9, speed: 0.11, spread: 3.2, seed: 1},
  {kind: 'snapper', n: 70, c: [-40, -11, 8], rx: 26, rz: 12, speed: -0.07, spread: 4.5, seed: 2},
  {kind: 'tang', n: 60, c: [40, -5, -1], rx: 18, rz: 6, speed: 0.09, spread: 2.6, seed: 3},
  {kind: 'sardine', n: 200, c: [-70, -9, 2], rx: 30, rz: 10, speed: -0.1, spread: 3.5, seed: 4},
  {kind: 'big', n: 14, c: [0, -16, 0], rx: 120, rz: 20, speed: 0.025, spread: 8, seed: 5},
  {kind: 'tang', n: 50, c: [-24, -6, -66], rx: 14, rz: 10, speed: 0.08, spread: 3, seed: 6},
  {kind: 'snapper', n: 60, c: [30, -7, 70], rx: 16, rz: 10, speed: -0.06, spread: 4, seed: 7},
];
const FISH: Record<School['kind'], {len: number; col: string; col2: string; metal: number}> = {
  sardine: {len: 0.32, col: '#c8d4dc', col2: '#3a5a7a', metal: 0.7}, snapper: {len: 0.8, col: '#5a8ac8', col2: '#2a4a8a', metal: 0.3},
  tang: {len: 0.45, col: '#f2d030', col2: '#f2d030', metal: 0.1}, big: {len: 2.6, col: '#7a8a94', col2: '#3a4650', metal: 0.25}};
function fishGeo() { // unit fish, nose at +x: body (squashed sphere) + forked tail + dorsal fin; colour: dark back, light belly
  const body = new THREE.SphereGeometry(0.5, 16, 10); body.scale(1, 0.36, 0.16);
  const tail = new THREE.BufferGeometry(); tail.setAttribute('position', new THREE.Float32BufferAttribute([-0.42, 0, 0, -0.72, 0.2, 0, -0.62, 0, 0, -0.42, 0, 0, -0.62, 0, 0, -0.72, -0.2, 0], 3));
  const fin = new THREE.BufferGeometry(); fin.setAttribute('position', new THREE.Float32BufferAttribute([0.12, 0.16, 0, -0.18, 0.16, 0, -0.1, 0.3, 0], 3));
  const parts = [body.toNonIndexed(), tail, fin]; parts.forEach((q) => { for (const a of Object.keys(q.attributes)) if (a !== 'position') q.deleteAttribute(a); });
  const pos: number[] = []; for (const q of parts) pos.push(...(q.attributes.position.array as Float32Array));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const p = g.attributes.position as THREE.BufferAttribute, sh = new Float32Array(p.count); for (let i = 0; i < p.count; i++) sh[i] = p.getY(i) > 0.02 ? 1 : 0;
  g.setAttribute('back', new THREE.BufferAttribute(sh, 1)); return g; }
let _fg: THREE.BufferGeometry | null = null; const FISHG = () => (_fg ??= fishGeo());
function fishMat(k: School['kind']) { const F = FISH[k], m = new THREE.MeshStandardMaterial({color: F.col, roughness: 0.35, metalness: F.metal, side: THREE.DoubleSide});
  m.onBeforeCompile = (sh) => { sh.uniforms.uwTime = UW.uwTime; sh.uniforms.fBack = {value: new THREE.Color(F.col2)};
    sh.vertexShader = 'attribute float back; varying float vBack; uniform float uwTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
vBack = back; { float ph = instanceMatrix[3].x * 3.1 + instanceMatrix[3].z * 1.7; transformed.z += sin(uwTime * 9.0 + ph - position.x * 4.0) * 0.07 * max(0.0, 0.3 - position.x); }`);
    sh.fragmentShader = 'varying float vBack; uniform vec3 fBack;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, fBack, vBack * 0.75);'); };
  m.customProgramCacheKey = () => 'fish' + k; return withCaustics(patchUW(m), 0.6); }
/** where fish i of a school is at time t (and its heading) */
export function fishAt(S: School, i: number, t: number): {p: V3; yaw: number; pitch: number} {
  const j = S.seed * 1000 + i, ph = rnd(j) * 2 * PI, off: V3 = [(rnd(j + 1) - 0.5) * 2, (rnd(j + 2) - 0.5) * 0.8, (rnd(j + 3) - 0.5) * 2];
  const wob = (k: number) => Math.sin(t * (0.6 + rnd(j + k) * 0.5) + rnd(j + k + 7) * 6);
  if (S.line) { const [a, b, T0] = S.line, L = Math.hypot(b[0] - a[0], b[2] - a[2]), u = ((t - T0) * Math.abs(S.speed) * 6 + rnd(j + 5) * 0.12 * L) / L;
    const x = a[0] + (b[0] - a[0]) * u + off[0] * S.spread + wob(1) * 0.3, z = a[2] + (b[2] - a[2]) * u + off[2] * S.spread + wob(2) * 0.3, y = a[1] + (b[1] - a[1]) * u + off[1] * S.spread + wob(3) * 0.2;
    return {p: [x, y, z], yaw: Math.atan2(-(b[2] - a[2]), b[0] - a[0]) + wob(4) * 0.12, pitch: 0}; }
  const a = t * S.speed + (rnd(j + 4) - 0.5) * 0.9 + ph * 0.0, rr = 1 + off[0] * S.spread / Math.max(S.rx, 1);
  const x = S.c[0] + Math.cos(a) * S.rx * rr + off[2] * S.spread * 0.5 + wob(1) * 0.25, z = S.c[2] + Math.sin(a) * S.rz * rr + off[2] * S.spread * 0.3 + wob(2) * 0.25, y = S.c[1] + off[1] * S.spread + wob(3) * 0.3;
  const dx = -Math.sin(a) * S.rx * Math.sign(S.speed), dz = Math.cos(a) * S.rz * Math.sign(S.speed);
  return {p: [x, y, z], yaw: Math.atan2(-dz, dx) + wob(4) * 0.15, pitch: wob(5) * 0.08}; }
export const Fish: React.FC<{t: number; schools?: School[]}> = ({t, schools = SCHOOLS}) => {
  const o = useMemo(() => schools.map((S) => { const im = new THREE.InstancedMesh(FISHG(), fishMat(S.kind), S.n); im.frustumCulled = false; im.renderOrder = -2; return im; }), [schools]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YZX'), V = new THREE.Vector3(), Sc = new THREE.Vector3();
  schools.forEach((S, k) => { const L = FISH[S.kind].len; for (let i = 0; i < S.n; i++) { const f = fishAt(S, i, t), s = L * (0.8 + rnd(S.seed * 77 + i) * 0.4);
    Q.setFromEuler(E.set(0, f.yaw, f.pitch)); M.compose(V.set(...f.p), Q, Sc.set(s, s, s)); o[k].setMatrixAt(i, M); } o[k].instanceMatrix.needsUpdate = true; });
  return <>{o.map((m, i) => <primitive key={i} object={m} />)}</>;
};

// ------------------------------------------------------------------ jellyfish (car-sized, glowing)
export type Jelly = {p: V3; s: number; col: string; seed: number};
export const JELLIES: Jelly[] = (() => { const r = R(808), o: Jelly[] = []; const COL = ['#ff8ad8', '#8ae8ff', '#c8a0ff', '#ffb0a0', '#a0ffd8'];
  for (let i = 0; i < 46; i++) o.push({p: [-160 + r() * 320, -3.6 - r() * 9, -30 + r() * 60], s: 1.3 + r() * 0.9, col: COL[Math.floor(r() * COL.length)], seed: i});
  return o; })();
function jellyParts() {
  const bell = new THREE.SphereGeometry(1, 32, 14, 0, 2 * PI, 0, PI * 0.52); const bp = bell.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < bp.count; i++) { const y = bp.getY(i), a = Math.atan2(bp.getZ(i), bp.getX(i)), rim = 1 + 0.05 * Math.sin(a * 16) * (1 - y); bp.setXYZ(i, bp.getX(i) * rim, y * 0.7, bp.getZ(i) * rim); } bell.computeVertexNormals();
  const inner = new THREE.SphereGeometry(0.55, 20, 10, 0, 2 * PI, 0, PI * 0.5); inner.scale(1, 0.8, 1); inner.translate(0, 0.05, 0);
  const tent: THREE.BufferGeometry[] = []; for (let k = 0; k < 18; k++) { const a = k / 18 * 2 * PI, g = new THREE.PlaneGeometry(0.035, 1, 1, 24); g.translate(0, -0.5, 0);
    g.scale(1, 5 + rnd(k) * 3, 1); g.rotateY(a); g.translate(Math.cos(a) * 0.92, 0.02, Math.sin(a) * 0.92); tent.push(g); }
  for (let k = 0; k < 4; k++) { const a = k / 4 * 2 * PI + 0.4, g = new THREE.PlaneGeometry(0.3, 1, 2, 30); g.translate(0, -0.5, 0); g.scale(1, 3.2, 1); g.rotateY(a); g.translate(Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15); tent.push(g); }
  const pos: number[] = [], vv: number[] = []; for (const g of tent) { const q = g.toNonIndexed(), p = q.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); vv.push(-p.getY(i)); } }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tg.setAttribute('dn', new THREE.Float32BufferAttribute(vv, 1)); tg.computeVertexNormals();
  return {bell, inner, tg}; }
export const Jellies: React.FC<{t: number; list?: Jelly[]; near?: THREE.Vector3; range?: number; glow?: number}> = ({t, list = JELLIES, near, range = 90, glow = 1}) => {
  const o = useMemo(() => { const P = jellyParts(); return list.map((J) => {
    const g = new THREE.Group(), c = new THREE.Color(J.col);
    const bm = patchUW(new THREE.MeshStandardMaterial({color: c.clone().lerp(new THREE.Color('#ffffff'), 0.5), emissive: c, emissiveIntensity: 0.55, transparent: true, opacity: 0.42, roughness: 0.15, depthWrite: false, side: THREE.DoubleSide}));
    const im = patchUW(new THREE.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: 1.6, transparent: true, opacity: 0.55, depthWrite: false}));
    const tm = new THREE.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: 0.9, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide});
    tm.onBeforeCompile = (sh) => { sh.uniforms.uwTime = UW.uwTime; sh.uniforms.jPh = {value: J.seed * 1.7};
      sh.vertexShader = 'attribute float dn; uniform float uwTime; uniform float jPh;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
{ float d = dn; transformed.x += sin(uwTime * 1.3 + jPh + d * 0.9) * 0.12 * d; transformed.z += cos(uwTime * 1.1 + jPh + d * 0.7) * 0.12 * d; transformed.y += d * 0.06 * sin(uwTime * 2.0 + jPh); }`); };
    tm.customProgramCacheKey = () => 'jtent'; patchUW(tm);
    const b = new THREE.Mesh(P.bell, bm), i = new THREE.Mesh(P.inner, im), tt = new THREE.Mesh(P.tg, tm); [b, i, tt].forEach((q) => { q.renderOrder = -3; q.frustumCulled = false; g.add(q); });
    return {g, bell: b, bm, im, tm}; }); }, [list]);
  return <>{o.map((q, k) => { const J = list[k]; if (near && Math.hypot(J.p[0] - near.x, J.p[2] - near.z) > range) return null;
    const ph = t * 1.4 + J.seed * 1.9, pulse = Math.sin(ph), dy = Math.sin(t * 0.4 + J.seed) * 0.6 + Math.max(0, -Math.cos(ph)) * 0.08;
    q.bell.scale.set(1 + 0.08 * pulse, 1 - 0.12 * pulse, 1 + 0.08 * pulse); q.bm.emissiveIntensity = 0.55 * glow; q.im.emissiveIntensity = 1.6 * glow; q.tm.emissiveIntensity = 0.9 * glow;
    return <primitive key={k} object={q.g} position={[J.p[0] + Math.sin(t * 0.13 + J.seed) * 1.5, J.p[1] + dy, J.p[2] + Math.cos(t * 0.11 + J.seed) * 1.5]} scale={J.s} rotation={[0.1 * Math.sin(t * 0.3 + J.seed), J.seed, 0.1 * Math.cos(t * 0.27 + J.seed)]} />; })}</>;
};

// ------------------------------------------------------------------ light shafts + plankton under the glass
function shaftTex() { const [c, g] = cv(64, 256), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 256); const h = g.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(0.5, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = h; g.fillRect(0, 0, 64, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export const Shafts: React.FC<{t: number; cam: THREE.Vector3; n?: number; op?: number; sun?: V3}> = ({t, cam, n = 40, op = 0.07, sun = [-0.45, 1, 0.4]}) => {
  const o = useMemo(() => { const m = new THREE.MeshBasicMaterial({map: shaftTex(), color: '#bff0ff', transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false});
    m.userData.noUW = true; const g = new THREE.PlaneGeometry(1, 1); g.translate(0, -0.5, 0); return {m, g}; }, []);
  const B = 70, wrap = (v: number, c: number) => c + ((((v - c) % B) + B * 1.5) % B) - B / 2;  void sun;
  o.m.opacity = op;
  return <>{Array.from({length: n}, (_, i) => { const x = wrap(rnd(i) * 900 + Math.sin(t * 0.05 + i) * 2, cam.x), z = wrap(rnd(i + 50) * 900, cam.z), w = 1.5 + rnd(i + 9) * 5, L = 22 + rnd(i + 3) * 24;
    const fl = 0.55 + 0.45 * Math.sin(t * (0.4 + rnd(i + 2) * 0.5) + i * 3), fade = Math.min(1, Math.hypot(x - cam.x, z - cam.z) / 8);
    return <mesh key={i} geometry={o.g} material={o.m} renderOrder={-3} position={[x, -0.7, z]} rotation={[0, Math.atan2(cam.x - x, cam.z - z), 0]} scale={[w * fl * fade + 1e-3, L, 1]} />; })}</>;
};
export const Plankton: React.FC<{t: number; cam: THREE.Vector3; n?: number; box?: number; y0?: number; y1?: number; op?: number; size?: number}> = ({t, cam, n = 1600, box = 40, y0 = -26, y1 = -0.9, op = 0.55, size = 0.07}) => {
  const pts = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const o = new THREE.Points(g, patchUW(new THREE.PointsMaterial({size, map: MOTE(), transparent: true, depthWrite: false, color: '#dff6ff', opacity: op, sizeAttenuation: true, alphaTest: 0.01}))); o.frustumCulled = false; o.renderOrder = -3; return o; }, [n, size, op]);
  const a = pts.geometry.attributes.position as THREE.BufferAttribute, wrap = (v: number, c: number) => c + ((((v - c) % box) + box * 1.5) % box) - box / 2, H = y1 - y0;
  for (let i = 0; i < n; i++) { const ang = t * (0.1 + rnd(i + 9) * 0.15) + i;
    a.setXYZ(i, wrap(rnd(i) * 500 + 0.15 * t + Math.sin(ang) * 0.5, cam.x), y0 + ((((rnd(i + 1) * 500 + Math.sin(ang * 0.7) * 0.4 + 0.04 * t) % H) + H) % H), wrap(rnd(i + 2) * 500 + Math.cos(ang) * 0.5, cam.z)); }
  a.needsUpdate = true; return <primitive object={pts} />;
};
