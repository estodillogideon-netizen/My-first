// ENGINE kit tuesday/props4 (2026-12-16, 19_tuesday blocks H-I): Wednesday - everything undone comes back at once.
// The forward shockwave, the white-out flash, ten thousand burnt pancakes from the sky, every vase since 1985 (and its shards),
// forty years of dog pee in one second (the torrent + the flood), the mayor's worst haircut (twice), a handkerchief.
// Everything is a pure function of time (no state); every random number is seeded (chunk workers must match frame for frame).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {mat, std, tex} from './props2';
import {FWD_COL} from './props';
import {R} from './town';

export type V3 = [number, number, number];
const PI = Math.PI;
const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// ---------------------------------------------------------------- the forward shockwave: a bright ring runs out over the ground with a glowing wall
const wallTex = () => tex('shockwall', () => { const [c, g] = cv(8, 128), gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(90,40,8,1)'); gr.addColorStop(0.92, 'rgba(255,200,120,1)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, 8, 128); return c; });
const ringTex = () => tex('shockring', () => { const [c, g] = cv(256, 256), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.78, 'rgba(0,0,0,1)'); gr.addColorStop(0.93, 'rgba(255,170,80,1)'); gr.addColorStop(0.975, 'rgba(255,255,240,1)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return c; });
/** u 0..1 (outside = nothing): the ring grows from p to radius `far` (fast, then slows), the wall shrinks as it goes */
export const Shock: React.FC<{p: V3; u: number; far?: number; h?: number; col?: string}> = ({p, u, far = 120, h = 7, col = FWD_COL}) => {
  const ms = useMemo(() => ({w: new THREE.MeshBasicMaterial({map: wallTex(), color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, side: THREE.DoubleSide}),
    g: new THREE.MeshBasicMaterial({map: ringTex(), color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false})}), [col]);
  if (u <= 0 || u >= 1) return null; const r = 0.6 + far * (1 - (1 - u) ** 2.4), o = (1 - u) ** 1.4;
  ms.w.opacity = o; ms.g.opacity = o;
  return <group position={p}>
    <mesh position={[0, 0.06, 0]} rotation-x={-PI / 2} material={ms.g} scale={[r, r, 1]} renderOrder={6}><planeGeometry args={[2, 2]} /></mesh>
    <mesh position={[0, h * (1 - u * 0.6) / 2, 0]} material={ms.w} scale={[r, h * (1 - u * 0.6), r]} renderOrder={6}><cylinderGeometry args={[1, 1, 1, 96, 1, true]} /></mesh>
  </group>; };

// ---------------------------------------------------------------- a full-screen flash (normal blending: it can go fully white)
export const Flash: React.FC<{cam: THREE.Vector3; k: number; col?: string}> = ({cam, k, col = '#fff2dc'}) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({color: col, transparent: true, depthTest: false, depthWrite: false, side: THREE.BackSide, toneMapped: false, fog: false}), [col]);
  if (k <= 0.001) return null; m.opacity = Math.min(1, k);
  return <mesh position={[cam.x, cam.y, cam.z]} material={m} renderOrder={1000}><sphereGeometry args={[0.25, 16, 12]} /></mesh>; };

// ---------------------------------------------------------------- burnt pancakes (charcoal top, scorched rim)
const burntTex = () => tex('burnt', () => { const S = 256, [c, g] = cv(S, S), r = R(31); g.fillStyle = '#3a2412'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.6 ? `rgba(14,9,6,${0.5 + r() * 0.5})` : `rgba(96,58,26,${0.4 + r() * 0.4})`; g.beginPath(); g.ellipse(r() * S, r() * S, 4 + r() * 20, 3 + r() * 14, r() * PI, 0, 7); g.fill(); }
  const gr = g.createRadialGradient(S / 2, S / 2, S * 0.3, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(8,5,3,0.9)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); return c; });
const burntM = () => mat('burntM', () => new THREE.MeshStandardMaterial({map: burntTex(), roughness: 0.92}));
let _pg: THREE.BufferGeometry | null = null;
const pancakeGeo = () => _pg ??= (() => { const g = new THREE.CylinderGeometry(1, 0.96, 1, 22); return g; })();
export const PANCAKE_R = 0.13, PANCAKE_H = 0.022;
/** one burnt pancake (for the ones that land on heads) */
export const Pancake: React.FC<{p: V3; rot?: [number, number, number]; s?: number}> = ({p, rot = [0, 0, 0], s = 1}) => {
  return <mesh position={p} rotation={rot} scale={[PANCAKE_R * s, PANCAKE_H * s, PANCAKE_R * s]} geometry={pancakeGeo()} material={burntM()} castShadow />; };
export type Fall = {x: number; z: number; y: number; tl: number; H: number; ax: V3; spin: number; yaw: number; s: number};
/** the rain: each pancake falls straight down (16 m/s, tumbling) and lands flat at (x, y, z) at time tl, with a small bounce. Before it starts: not drawn. */
export const PancakeRain: React.FC<{t: number; falls: Fall[]; v?: number}> = ({t, falls, v = 16}) => {
  const m = useMemo(() => { const im = new THREE.InstancedMesh(pancakeGeo(), burntM(), falls.length); im.frustumCulled = false; im.castShadow = true; im.receiveShadow = true; return im; }, [falls]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), A = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  falls.forEach((f, i) => { const dt = f.tl - t, t0 = f.tl - f.H / v;
    if (t < t0) { S.set(0, 0, 0); P.set(f.x, -50, f.z); Q.identity(); }
    else if (dt > 0) { const g = sm((t - t0) / 0.35); P.set(f.x, f.y + dt * v, f.z); A.set(...f.ax); Q.setFromAxisAngle(A, dt * f.spin); Q2.setFromAxisAngle(Y, f.yaw); Q.premultiply(Q2); S.set(PANCAKE_R * f.s * g, PANCAKE_H * f.s * g, PANCAKE_R * f.s * g); }
    else { const a = -dt, b = Math.abs(Math.sin(a * 22)) * 0.05 * Math.exp(-a * 14); P.set(f.x, f.y + PANCAKE_H * f.s / 2 + b, f.z); A.set(...f.ax);
      Q.setFromAxisAngle(A, Math.sin(a * 30) * 0.25 * Math.exp(-a * 12)); Q2.setFromAxisAngle(Y, f.yaw); Q.premultiply(Q2); S.set(PANCAKE_R * f.s, PANCAKE_H * f.s, PANCAKE_R * f.s); }
    M.compose(P, Q, S); m.setMatrixAt(i, M); });
  m.instanceMatrix.needsUpdate = true; return <primitive object={m} />; };
/** seeded fall list over an area: land times between t0 and t1 (front-loaded), clear of the `avoid` test */
export const makeFalls = (n: number, area: [number, number, number, number], t0: number, t1: number, seed: number, avoid: (x: number, z: number) => boolean, y = 0.08): Fall[] => {
  const r = R(seed), o: Fall[] = []; let guard = 0;
  while (o.length < n && guard++ < n * 20) { const x = area[0] + r() * (area[1] - area[0]), z = area[2] + r() * (area[3] - area[2]); const a = r(), b = r(), c = r(), d = r(), e = r(), f = r();
    if (avoid(x, z)) continue; const v = new THREE.Vector3(a - 0.5, 0.2, b - 0.5).normalize();
    o.push({x, z, y: y + (o.length % 7) * 0.0006, tl: t0 + (t1 - t0) * Math.pow(c, 1.35), H: 24 + d * 14, ax: [v.x, v.y, v.z], spin: 5 + e * 9, yaw: f * 6.28, s: 0.85 + ((a * 7) % 1) * 0.35}); }
  return o; };

// ---------------------------------------------------------------- every vase since 1985: they pop back in, then all break at once
let _vg: THREE.BufferGeometry | null = null;
const vaseGeo = () => _vg ??= new THREE.LatheGeometry([[0.001, 0], [0.07, 0], [0.11, 0.06], [0.12, 0.13], [0.09, 0.22], [0.05, 0.28], [0.045, 0.32], [0.065, 0.36], [0.06, 0.365]].map(([x, y]) => new THREE.Vector2(x, y)), 18);
const VASE_COLS = ['#2a5ad8', '#f4f2ec', '#c8643a', '#3aa87a', '#e8c040', '#d84a6a', '#5ab8d8'];
export type Vase = {p: V3; s: number; col: number; d: number; floor: (x: number, z: number) => number};
const SH = 12;
type Shard = {v: V3; spin: V3; sz: V3; y0: number};
const shards = (i: number): Shard[] => { const r = R(500 + i * 13), o: Shard[] = [];
  for (let k = 0; k < SH; k++) { const a = r() * PI * 2, sp = 0.9 + r() * 2.2; o.push({v: [Math.cos(a) * sp, 1.0 + r() * 2.4, Math.sin(a) * sp], spin: [r() * 14 - 7, r() * 14 - 7, r() * 14 - 7], sz: [0.04 + r() * 0.06, 0.03 + r() * 0.05, 0.006], y0: 0.05 + r() * 0.28}); }
  return o; };
/** tPop = when they start coming back (each vase + its d), tBreak = all at once */
export const VaseField: React.FC<{t: number; vases: Vase[]; tPop: number; tBreak: number}> = ({t, vases, tPop, tBreak}) => {
  const ms = useMemo(() => { const vm = new THREE.MeshStandardMaterial({roughness: 0.2, metalness: 0.05}), v = new THREE.InstancedMesh(vaseGeo(), vm, vases.length);
    const sg = new THREE.BoxGeometry(1, 1, 1), s = new THREE.InstancedMesh(sg, new THREE.MeshStandardMaterial({roughness: 0.25, side: THREE.DoubleSide}), vases.length * SH);
    const c = new THREE.Color(); vases.forEach((q, i) => { c.set(VASE_COLS[q.col % VASE_COLS.length]); v.setColorAt(i, c); for (let k = 0; k < SH; k++) s.setColorAt(i * SH + k, c); });
    v.frustumCulled = false; s.frustumCulled = false; v.castShadow = true; s.castShadow = true; return {v, s, sh: vases.map((_, i) => shards(i))}; }, [vases]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), P = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 0);
  vases.forEach((q, i) => { const tb = tBreak + ((i * 37) % 10) * 0.004, a = t - (tPop + q.d), k = a <= 0 ? 0 : a >= 0.3 ? 1 : 1 + Math.sin(a / 0.3 * PI) * 0.25 * (a / 0.3) - (1 - sm(a / 0.12)) * 1;
    const shown = t < tb && a > 0; P.set(...q.p); Q.setFromEuler(E.set(0, i * 1.7, 0)); S.set(q.s * Math.max(0, k), q.s * Math.max(0, k), q.s * Math.max(0, k));
    M.compose(shown ? P : P.set(0, -60, 0), Q, shown ? S : Z); ms.v.setMatrixAt(i, M);
    const b = t - tb; ms.sh[i].forEach((d, j) => { if (b < 0 || a <= 0) { M.compose(P.set(0, -60, 0), Q.identity(), Z); ms.s.setMatrixAt(i * SH + j, M); return; }
      const fl = q.floor(q.p[0] + d.v[0] * 0.4 * q.s, q.p[2] + d.v[2] * 0.4 * q.s), y0 = q.p[1] + d.y0 * q.s;
      // time to the floor (y0 + vy t - 4.9 t^2 = floor), then it lies there (slid a little)
      const vy = d.v[1], tf = (vy + Math.sqrt(Math.max(0, vy * vy + 19.6 * (y0 - fl - 0.004)))) / 9.8, tt = Math.min(b, tf);
      const x = q.p[0] + d.v[0] * (tt + 0.15 * sm((b - tf) / 0.3)) * q.s * 0.55, z = q.p[2] + d.v[2] * (tt + 0.15 * sm((b - tf) / 0.3)) * q.s * 0.55, y = b < tf ? y0 + vy * tt - 4.9 * tt * tt : fl + 0.004;
      const sp = b < tf ? tt : tf; E.set(b < tf ? d.spin[0] * sp : PI / 2, d.spin[1] * sp, b < tf ? d.spin[2] * sp : 0); Q.setFromEuler(E);
      S.set(d.sz[0] * q.s, d.sz[1] * q.s, d.sz[2] * q.s); M.compose(P.set(x, y, z), Q, S); ms.s.setMatrixAt(i * SH + j, M); }); });
  ms.v.instanceMatrix.needsUpdate = true; ms.s.instanceMatrix.needsUpdate = true;
  return <><primitive object={ms.v} /><primitive object={ms.s} /></>; };

// ---------------------------------------------------------------- forty years of pee: the torrent (a stream tube with running streaks) + the flood
const streakTex = () => tex('streak', () => { const [c, g] = cv(64, 256), r = R(44); g.fillStyle = '#f2d24a'; g.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 70; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,248,200,0.75)' : 'rgba(200,160,30,0.6)'; g.fillRect(r() * 64, r() * 256, 2 + r() * 5, 20 + r() * 60); } return c; });
/** a stream from a to b, arcing up by `arc`; w = thickness; t scrolls the streaks */
export const Torrent: React.FC<{a: V3; b: V3; arc: number; w: number; t: number}> = ({a, b, arc, w, t}) => {
  const m = useMemo(() => { const tx = new THREE.CanvasTexture(streakTex().image as HTMLCanvasElement); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({map: tx, transparent: true, opacity: 0.95, roughness: 0.15, emissive: '#8a7010', emissiveIntensity: 0.55}); }, []);
  const geo = useMemo(() => { const pts = Array.from({length: 24}, (_, i) => { const u = i / 23; return new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * PI) * arc, a[2] + (b[2] - a[2]) * u); });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 1, 12, false); }, [a[0], a[1], a[2], b[0], b[1], b[2], arc]);
  if (w <= 0.001) return null; (m.map as THREE.Texture).offset.set(0, -t * 3.2); (m.map as THREE.Texture).repeat.set(1, 3);
  return <TubeW geo={geo} m={m} w={w} />; };
const TubeW: React.FC<{geo: THREE.TubeGeometry; m: THREE.Material; w: number}> = ({geo, m, w}) => {
  // radius-w copy of the radius-1 tube: move every vertex toward its centre line (cached centre per vertex)
  const d = useMemo(() => { const pos = geo.attributes.position as THREE.BufferAttribute, n = pos.count, c = new Float32Array(n * 3), path = geo.parameters.path, segs = geo.parameters.tubularSegments, rs = geo.parameters.radialSegments;
    for (let i = 0; i <= segs; i++) { const p = path.getPointAt(i / segs); for (let j = 0; j <= rs; j++) { const k = i * (rs + 1) + j; c[k * 3] = p.x; c[k * 3 + 1] = p.y; c[k * 3 + 2] = p.z; } }
    const g = geo.clone(); return {g, c, base: (geo.attributes.position.array as Float32Array).slice()}; }, [geo]);
  const arr = d.g.attributes.position.array as Float32Array;
  for (let k = 0; k < arr.length; k++) arr[k] = d.c[k] + (d.base[k] - d.c[k]) * w;
  d.g.attributes.position.needsUpdate = true; return <mesh geometry={d.g} material={m} />; };
const floodTex = () => tex('flood', () => { const S = 512, [c, g] = cv(S, S), r = R(47); const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  gr.addColorStop(0, 'rgba(236,204,70,0.92)'); gr.addColorStop(0.86, 'rgba(240,212,90,0.85)'); gr.addColorStop(0.95, 'rgba(255,246,200,0.9)'); gr.addColorStop(1, 'rgba(255,246,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 160; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,250,215,0.35)' : 'rgba(190,150,30,0.25)'; g.beginPath(); g.ellipse(r() * S, r() * S, 6 + r() * 30, 2 + r() * 8, r() * PI, 0, 7); g.fill(); }
  return c; });
/** a shallow yellow flood: a disc of radius R round c (y = the water surface), with a foamy front */
export const Flood: React.FC<{c: V3; R: number; o?: number}> = ({c, R: rad, o = 1}) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({map: floodTex(), transparent: true, roughness: 0.06, metalness: 0.15, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}), []);
  if (rad <= 0.01 || o <= 0.01) return null; m.opacity = o;
  return <mesh position={c} rotation-x={-PI / 2} material={m} scale={[rad, rad, 1]} renderOrder={4} receiveShadow><circleGeometry args={[1, 96]} /></mesh>; };

// ---------------------------------------------------------------- the worst haircut: a huge curly afro that pops on (k with an overshoot)
type Curl = {p: V3; r: number};
const curls = (seed: number): Curl[] => { const r = R(seed), o: Curl[] = [];
  // a shell round the head (origin = head centre): bulges up and back, open in front of the face
  for (let i = 0; i < 170; i++) { const u = r() * 2 - 1, a = r() * PI * 2, s = Math.sqrt(1 - u * u), k = 0.85 + r() * 0.15;
    const p: V3 = [Math.sin(a) * s * 0.44 * k, 0.2 + u * 0.4 * k, -0.06 + Math.cos(a) * s * 0.42 * k]; if (p[1] < -0.02 || (p[2] > 0.1 && p[1] < 0.27)) continue;
    o.push({p, r: 0.07 + r() * 0.055}); }
  return o; };
export const BigHair: React.FC<{p: V3; ry?: number; k: number; s?: number; col?: string; seed?: number}> = ({p, ry = 0, k, s = 1, col = '#b8b2a8', seed = 5}) => {
  const im = useMemo(() => { const cs = curls(seed), m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), std(col, 0.95), cs.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion();
    cs.forEach((c, i) => { M.compose(new THREE.Vector3(...c.p), Q, new THREE.Vector3(c.r, c.r, c.r)); m.setMatrixAt(i, M); }); m.castShadow = true; return m; }, [seed, col]);
  if (k <= 0.001) return null; const e = k >= 1 ? 1 : k + Math.sin(k * PI) * 0.35;
  return <group position={p} rotation-y={ry} scale={s * e}><primitive object={im} /></group>; };

// ---------------------------------------------------------------- a handkerchief (soft folded cloth)
export const Hankie: React.FC<{p: V3; rot?: [number, number, number]; s?: number}> = ({p, rot = [0, 0, 0], s = 1}) => {
  const g = useMemo(() => { const g = new THREE.PlaneGeometry(0.26, 0.26, 8, 8), a = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i); a.setZ(i, Math.sin(x * 22) * 0.012 + Math.cos(y * 17) * 0.01 - (x * x + y * y) * 0.6); } g.computeVertexNormals(); return g; }, []);
  return <mesh position={p} rotation={rot} scale={s} geometry={g} material={mat('hankie', () => new THREE.MeshStandardMaterial({color: '#f6f6f2', roughness: 0.85, side: THREE.DoubleSide}))} castShadow />; };

export {clamp};
