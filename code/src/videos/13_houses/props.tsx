// 13 THE WALKING HOUSES props (2026-12-10): water spray (the Millers' wet-dog shake), cracked window glass, the tiny house's room
// (inside its walls, rides with the house), footprints up the hill, Dad's hammer, sidewalk people.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Roblox, type RExpr} from '../../engine/chars/roblox';
import {landMats, groundY} from '../../engine/kits/walkhouses/land';
import type {HouseState} from '../../engine/kits/walkhouses/gait';
import {MOM, DAD, ROSIE, FOLK_DAY} from './cast';
import {TINY, rnd, cl, sm} from './places';

const PI = Math.PI;
const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };

// ------------------------------------------------------------------ water spray: drops flung off a shaking house (world space)
const NS = 420;
export const Spray: React.FC<{c: [number, number, number]; w: number; d: number; ry: number; t: number; t0: number; dur?: number}> = ({c, w, d, ry, t, t0, dur = 1.4}) => {
  const o = useMemo(() => { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshStandardMaterial({color: '#cfe4ff', roughness: 0.1, metalness: 0, emissive: '#4a6a9a', emissiveIntensity: 0.5, transparent: true, opacity: 0.85}), NS);
    im.frustumCulled = false; const seeds = Array.from({length: NS}, (_, i) => ({u: rnd(i) - 0.5, v: rnd(i + 1), s: rnd(i + 2) - 0.5, e: rnd(i + 3) * dur * 0.8, sp: 3 + rnd(i + 4) * 5, up: 1 + rnd(i + 5) * 4, side: rnd(i + 6) < 0.5 ? -1 : 1})); return {im, seeds}; }, [dur]);
  const ob = new THREE.Object3D(), cs = Math.cos(ry), sn = Math.sin(ry);
  o.seeds.forEach((q, i) => { const u = t - t0 - q.e; if (u < 0 || u > 1.3) { ob.position.set(0, -999, 0); ob.scale.setScalar(0.001); }
    else { // leave the wall sideways (local x) or front/back, fly ballistic
      const lx = q.side * w / 2, lz = q.s * d, ly = q.v * 3.4, vx = q.side * q.sp, vz = q.u * 3, x = lx + vx * u, z = lz + vz * u, y = ly + q.up * u - 4.9 * u * u;
      const wx = c[0] + x * cs + z * sn, wz = c[2] - x * sn + z * cs, wy = c[1] + y; ob.position.set(wx, Math.max(groundY(wx, wz) + 0.03, wy), wz); ob.scale.set(0.6 + q.v, 1.4 + q.v, 0.6 + q.v); }
    ob.updateMatrix(); o.im.setMatrixAt(i, ob.matrix); });
  o.im.instanceMatrix.needsUpdate = true; return <primitive object={o.im} />;
};

// ------------------------------------------------------------------ cracked glass: a decal that grows from the impact point
let _crack: THREE.Texture | null = null;
function crackTex() { if (_crack) return _crack; const [c, g] = canvas(512, 512); g.clearRect(0, 0, 512, 512); g.strokeStyle = 'rgba(235,245,255,0.95)'; g.lineCap = 'round';
  let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const branch = (x: number, y: number, a: number, len: number, wd: number) => { if (len < 14 || wd < 0.4) return; g.lineWidth = wd; g.beginPath(); g.moveTo(x, y); let px = x, py = y;
    for (let k = 0; k < 5; k++) { a += (r() - 0.5) * 0.5; px += Math.cos(a) * len / 5; py += Math.sin(a) * len / 5; g.lineTo(px, py); } g.stroke(); if (r() < 0.7) branch(px, py, a + (r() - 0.5) * 1.4, len * 0.6, wd * 0.7); branch(px, py, a, len * 0.55, wd * 0.75); };
  for (let k = 0; k < 13; k++) branch(256, 256, k / 13 * 2 * PI + r() * 0.3, 150 + r() * 90, 3.2);
  for (let ring = 1; ring <= 3; ring++) { g.lineWidth = 1.4; g.beginPath(); for (let k = 0; k <= 13; k++) { const a = k / 13 * 2 * PI, rr = ring * 38 + r() * 14; const x = 256 + Math.cos(a) * rr, y = 256 + Math.sin(a) * rr; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(256, 256, 7, 0, 7); g.fill();
  _crack = new THREE.CanvasTexture(c); _crack.colorSpace = THREE.SRGBColorSpace; return _crack; }
/** in a parent's local frame: centre p, normal +z, size s, growth k 0..1 */
export const Crack: React.FC<{p: [number, number, number]; s: number; k: number; ry?: number}> = ({p, s, k, ry = 0}) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({map: crackTex(), transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(1.5, 1.6, 1.8)}), []);
  if (k <= 0.001) return null; return <mesh position={p} rotation={[0, ry, 0]} scale={[s * k, s * k, 1]} material={m} renderOrder={5}><planeGeometry args={[1, 1]} /></mesh>;
};

// ------------------------------------------------------------------ the tiny house's room (house-local: floor y 0.4, walls at ±w/2, ±d/2)
export const ROOMT = {F: 0.42, hw: TINY.w / 2 - 0.16, hd: TINY.d / 2 - 0.16, top: 3.06};
const PLATES = 6;
/** plates on the back-wall shelf slide off and fall from tFall (one after another) */
const plateAt = (i: number, t: number, tFall: number): {p: [number, number, number]; r: [number, number, number]} => {
  const x0 = -1.6 + i * 0.5, y0 = 2.06, z0 = -ROOMT.hd + 0.2, u = t - tFall - i * 0.16;
  if (u <= 0) return {p: [x0, y0 + 0.16, z0], r: [-0.25, 0, 0]};
  const slide = Math.min(u, 0.25), zs = z0 + slide * 1.6, fu = Math.max(0, u - 0.25), y = Math.max(ROOMT.F + 0.012, y0 + 0.16 - 4.9 * fu * fu), z = zs + fu * 1.1, land = y <= ROOMT.F + 0.013;
  return {p: [x0 + (rnd(i) - 0.5) * fu * 0.8, y, Math.min(z, 1.2)], r: land ? [-PI / 2 + 0.02, rnd(i) * 3, 0] : [-0.25 - fu * 9, fu * 4 * (rnd(i + 1) - 0.5), 0]};
};
export const TinyRoom: React.FC<{t: number; tFall?: number; tScream?: number; tHold?: number; swing?: number}> = ({t, tFall = 1e9, tScream = 1e9, tHold = 1e9, swing = 1}) => {
  const o = useMemo(() => {
    const g = new THREE.Group(), add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.rotation.set(rx, ry, rz); k.castShadow = k.receiveShadow = true; g.add(k); return k; };
    const [c, gg] = canvas(256, 256); gg.fillStyle = '#c8b48a'; gg.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 32) { gg.fillStyle = '#b8a078'; gg.fillRect(x, 0, 10, 256); gg.fillStyle = '#d8c49a'; gg.fillRect(x + 16, 0, 3, 256); }
    for (let k = 0; k < 40; k++) { gg.fillStyle = 'rgba(120,90,50,0.25)'; gg.beginPath(); gg.arc(rnd(k) * 256, rnd(k + 9) * 256, 3, 0, 7); gg.fill(); }
    const wt = new THREE.CanvasTexture(c); wt.colorSpace = THREE.SRGBColorSpace; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(3, 1.5);
    const wall = std({map: wt, roughness: 0.9}), floor = std({color: '#6a4a30', roughness: 0.7}), wood = std({color: '#8a5a34', roughness: 0.6}), cloth = std({color: '#b84a3a', roughness: 0.9}), white = std({color: '#f2ede2', roughness: 0.35});
    const {F, hw, hd, top} = ROOMT, H = top - F;
    add(new THREE.BoxGeometry(hw * 2, 0.04, hd * 2), floor, 0, F, 0);
    add(new THREE.BoxGeometry(hw * 2, 0.04, hd * 2), std({color: '#d8ccb0', roughness: 0.9}), 0, top, 0);
    add(new THREE.BoxGeometry(hw * 2, H, 0.04), wall, 0, F + H / 2, -hd);
    add(new THREE.BoxGeometry(0.04, H, hd * 2), wall, -hw, F + H / 2, 0); add(new THREE.BoxGeometry(0.04, H, hd * 2), wall, hw, F + H / 2, 0);
    // rug, table + cloth, chairs (one tipped), shelf on the back wall, a stove, pictures
    add(new THREE.BoxGeometry(2.6, 0.02, 1.8), std({color: '#5a6a8a', roughness: 1}), -0.2, F + 0.02, 0.1);
    add(new THREE.BoxGeometry(1.4, 0.06, 0.9), wood, -0.2, F + 0.76, -0.2); for (const [x, z] of [[-0.8, -0.55], [0.4, -0.55], [-0.8, 0.15], [0.4, 0.15]]) add(new THREE.BoxGeometry(0.07, 0.74, 0.07), wood, x, F + 0.37, z);
    add(new THREE.BoxGeometry(1.5, 0.02, 1.0), cloth, -0.2, F + 0.8, -0.2);
    const chair = (x: number, z: number, ry: number, rz = 0) => { const ch = new THREE.Group(); ch.position.set(x, F, z); ch.rotation.set(0, ry, rz); g.add(ch);
      const a = (geo: THREE.BufferGeometry, px: number, py: number, pz: number) => { const k = new THREE.Mesh(geo, wood); k.position.set(px, py, pz); k.castShadow = true; ch.add(k); };
      a(new THREE.BoxGeometry(0.44, 0.05, 0.44), 0, 0.46, 0); a(new THREE.BoxGeometry(0.44, 0.5, 0.05), 0, 0.72, -0.2); for (const [px, pz] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) a(new THREE.BoxGeometry(0.04, 0.46, 0.04), px, 0.23, pz); };
    chair(0.9, -0.25, -PI / 2); chair(-0.4, 0.75, PI * 0.9);
    add(new THREE.BoxGeometry(3.4, 0.05, 0.32), wood, -0.35, 2.04, -hd + 0.17); for (const x of [-1.9, 1.2]) add(new THREE.BoxGeometry(0.05, 0.25, 0.3), wood, x, 1.92, -hd + 0.16);
    add(new THREE.BoxGeometry(0.8, 0.9, 0.6), std({color: '#2a2a2e', roughness: 0.5, metalness: 0.4}), hw - 0.5, F + 0.45, -hd + 0.4);
    for (const [x, y, rz, col] of [[-2.2, 2.4, 0.12, '#4a6a8a'], [1.8, 2.5, -0.2, '#8a6a4a'], [-hw + 0.03, 2.2, 0.08, '#6a8a5a']] as [number, number, number, string][]) {
      const pic = add(new THREE.BoxGeometry(0.5, 0.4, 0.03), std({color: col, roughness: 0.6}), x, y, x === -hw + 0.03 ? 0.6 : -hd + 0.03, 0, x === -hw + 0.03 ? PI / 2 : 0, rz); pic.castShadow = false; }
    // the lamp: a cord + shade + bulb hanging from the ceiling (swings)
    const lamp = new THREE.Group(); lamp.position.set(-0.2, top - 0.02, -0.1); g.add(lamp);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.7), std({color: '#1a1a1a'})); cord.position.y = -0.35; lamp.add(cord);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.2, 18, 1, true), std({color: '#e8d8a8', roughness: 0.6, side: THREE.DoubleSide, emissive: '#ffb860', emissiveIntensity: 0.4})); shade.position.y = -0.78; lamp.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({color: '#fff2c8', toneMapped: false})); bulb.position.y = -0.86; lamp.add(bulb);
    const pl = new THREE.PointLight('#ffc47a', 6, 9, 1.4); pl.position.y = -0.95; pl.castShadow = false; lamp.add(pl);
    const plates = Array.from({length: PLATES}, () => { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.02, 20), white); k.castShadow = true; g.add(k); return k; });
    return {g, lamp, plates};
  }, []);
  const a = swing * (0.22 * Math.sin(t * 3.4) + 0.1 * Math.sin(t * 5.3 + 1));
  o.lamp.rotation.set(a * 0.6, 0, a);
  o.plates.forEach((m, i) => { const q = plateAt(i, t, tFall); m.position.set(...q.p); m.rotation.set(...q.r); });
  const sc = t > tScream && t < tScream + 1.1 ? 0.75 + 0.25 * Math.sin(t * 30) : 0, ho = t > tHold && t < tHold + 0.7 ? 0.8 + 0.2 * Math.sin(t * 22) : 0;
  const fear: RExpr = 'scared';
  return <><primitive object={o.g} />
    <Roblox c={{who: ROSIE, p: [-1.15, ROOMT.F, 0.35], ry: 0.5, t, expr: fear, talk: sc, blink: true, hands: {l: [0.25, 0.78, 0.25], r: [-0.1, 0.8, 0.35], k: 1}}} />
    <Roblox c={{who: MOM, p: [-1.7, ROOMT.F, -0.25], ry: 0.75, t, expr: fear, look: -0.3, blink: true, hands: {l: [0.35, 1.0, 0.5], r: [-0.1, 0.95, 0.55], k: 1}}} />
    <Roblox c={{who: DAD, p: [1.55, ROOMT.F, -0.95], ry: -0.35, t, expr: t > tHold - 0.2 ? 'angry' : 'scared', talk: ho, look: -0.35, blink: true, arms: {flex: 0.4, abd: 1.25, elbow: 0.5, k: 1}}} /></>;
};
void cl; void sm;

// ------------------------------------------------------------------ footprints: round dents in the grass, laid on the slope
export const Prints: React.FC<{pts: {x: number; z: number; r: number}[]}> = ({pts}) => {
  const im = useMemo(() => { const m = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 18), landMats()('dirt'), pts.length), ob = new THREE.Object3D(), n = new THREE.Vector3(), up = new THREE.Vector3(0, 0, 1);
    pts.forEach((q, i) => { const e = 0.6, y = groundY(q.x, q.z); n.set(-(groundY(q.x + e, q.z) - groundY(q.x - e, q.z)) / (2 * e), 1, -(groundY(q.x, q.z + e) - groundY(q.x, q.z - e)) / (2 * e)).normalize();
      ob.position.set(q.x, y + 0.06, q.z); ob.quaternion.setFromUnitVectors(up, n); ob.scale.set(q.r, q.r * 1.1, 1); ob.updateMatrix(); m.setMatrixAt(i, ob.matrix); });
    m.receiveShadow = true; return m; }, [pts]);
  return <primitive object={im} />;
};

// ------------------------------------------------------------------ Dad's hammer (world space, head at p, handle pointing along dir)
export const Hammer: React.FC<{p: [number, number, number]; ry: number; rx: number}> = ({p, ry, rx}) =>
  <group position={p} rotation={[rx, ry, 0, 'YXZ']}>
    <mesh position={[0, -0.16, 0]} castShadow><boxGeometry args={[0.035, 0.36, 0.035]} /><meshStandardMaterial color="#8a5a30" roughness={0.6} /></mesh>
    <mesh position={[0, 0.03, 0]} castShadow><boxGeometry args={[0.07, 0.07, 0.22]} /><meshStandardMaterial color="#5a5e66" metalness={0.8} roughness={0.35} /></mesh>
  </group>;

// ------------------------------------------------------------------ people on the sidewalks (day): walk back and forth along x
export const Walkers: React.FC<{t: number; n: number; x0: number; x1: number; z: number[]; seed?: number}> = ({t, n, x0, x1, z, seed = 0}) => {
  const o: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) { const k = i + seed, dir = rnd(k) < 0.5 ? 1 : -1, v = 0.95 + rnd(k + 1) * 0.35, L = x1 - x0, ph = rnd(k + 2) * L, d = v * t + ph, x = dir > 0 ? x0 + (d % L) : x1 - (d % L), sl = 0.55;
    const zz = z[i % z.length] + (rnd(k + 3) - 0.5) * 0.8;
    // fade in/out at the ends of the loop by hiding (ends are off camera)
    o.push(<Roblox key={i} c={{who: FOLK_DAY[(k * 5) % FOLK_DAY.length], p: [x, 0.12, zz], ry: dir * PI / 2, t, walk: d / sl, stepLen: sl, stride: 0.9, expr: (['smile', 'neutral', 'smile', 'grin'] as RExpr[])[k % 4], look: 0.3 * Math.sin(t * 0.5 + k), blink: true}} />); }
  return <>{o}</>;
};

// ------------------------------------------------------------------ three legs: the broken leg hangs, the house leans into the gap
export const threeLegs = (s: HouseState): HouseState => {
  const H = s.hips[0], c = Math.cos(s.ry), sn = Math.sin(s.ry), w = (lx: number, lz: number): [number, number] => [lx * c + lz * sn, -lx * sn + lz * c];
  const kO = w(-0.35, 0.55), fO = w(-0.15, 0.9);
  return {...s, rx: s.rx + 0.05, rz: s.rz - 0.045, y: s.y - 0.1, knees: s.knees.map((k, i) => i ? k : [H[0] + kO[0], H[1] - 1.1, H[2] + kO[1]]), feet: s.feet.map((f, i) => i ? f : [H[0] + fO[0], H[1] - 2.1, H[2] + fO[1]])};
};
