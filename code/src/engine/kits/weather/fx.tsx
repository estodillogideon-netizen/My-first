// ENGINE kit weather/fx (2026-12-22, 23_weather): the weather, made real.
//  Wave      - a plunging breaker (body + curling lip) rolling down -x: concave face, white crest + lip foam, foam streaks on the back, the
//              flood behind it at height hb; Spray = crest spindrift + mist billows at the foot. All deterministic in t.
//  Snow/Rain - particle boxes round the camera (never closer than minD to the lens).  Rainbow - a soft arc.  Lightning - a forked bolt.
//  StormDeck - a ceiling of dark cloud puffs.  Cloud - one cumulus (the cloud bride is made of these).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {ripple} from './town';
type V3 = [number, number, number];
const PI = Math.PI;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
export const hash = (i: number) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
let _soft: THREE.Texture | null = null;
/** a soft round puff (sprites: mist, spray, cloud fill) */
export const softTex = () => (_soft ??= (() => { const [c, g] = cv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return ctex(c); })());
let _puff: THREE.Texture | null = null;
/** a lumpy cloud puff (several soft blobs) */
export const puffTex = () => (_puff ??= (() => { const [c, g] = cv(256, 256); let s = 9; const r = () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
  for (let k = 0; k < 26; k++) { const x = 70 + r() * 116, y = 80 + r() * 100, rr = Math.min(30 + r() * 46, x - 4, 252 - x, y - 4, 252 - y), gr = g.createRadialGradient(x, y - rr * 0.3, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.6, 'rgba(250,250,255,0.5)'); gr.addColorStop(1, 'rgba(240,244,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  return ctex(c); })());

// ------------------------------------------------------------------ the wave
export type WaveP = {t: number; xf: number; h: number; hb?: number; z0?: number; z1?: number; curl?: number; col?: string};
/** the profile of the body (foot -> face -> crest -> back -> flood), dx from the front xf (+ = behind), y in units of h (hb in metres added after) */
const BODY: [number, number][] = [[-0.6, -0.02], [-0.2, 0.18], [-0.6, 0.42], [-1.7, 0.66], [-2.9, 0.86], [-2.6, 0.98], [-1.0, 1.04], [0.8, 1.02], [3.0, 0.92], [6.5, 0.72], [11, 0.5], [17, 0.32], [25, 0.2], [36, 0.12], [55, 0.06], [90, 0.02], [400, 0.0]];
/** the lip: from the crest forward and down (curl scales its reach) */
const LIP: [number, number][] = [[-1.2, 1.04], [-2.8, 1.03], [-4.2, 0.97], [-5.3, 0.86], [-5.9, 0.72], [-6.0, 0.58], [-5.7, 0.47]];
function strip(prof: [number, number][], nz: number) { const ns = prof.length, g = new THREE.BufferGeometry(), N = ns * nz;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(N * 2), 2)); const idx: number[] = [];
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < ns - 1; i++) { const a = j * ns + i, b = a + 1, c = a + ns, d = c + 1; idx.push(a, c, b, b, c, d); }
  g.setIndex(idx); return g; }
const DEEP = new THREE.Color('#0b4a5c'), MID = new THREE.Color('#1e8a9a'), BRIGHT = new THREE.Color('#4cc8cc'), FOAM = new THREE.Color('#f4fbff'), FLOOD = new THREE.Color('#3a7a78');
let _wm: THREE.MeshPhysicalMaterial | null = null;
const waveMat = () => (_wm ??= (() => { const n = ripple().clone(); n.needsUpdate = true; n.repeat.set(10, 4);
  return new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.1, metalness: 0.0, clearcoat: 0.6, clearcoatRoughness: 0.12, normalMap: n, normalScale: new THREE.Vector2(0.35, 0.35), side: THREE.DoubleSide, emissive: new THREE.Color('#0a3a44'), emissiveIntensity: 0.25}); })());
/** the wave: deterministic in t; xf = where the foot is now (moving toward -x); h = crest height; hb = flood level behind */
export const Wave: React.FC<WaveP> = ({t, xf, h, hb = 3.2, z0 = -150, z1 = 150, curl = 1}) => {
  const nz = 120, o = useMemo(() => ({body: strip(BODY, nz), lip: strip(LIP, nz)}), []);
  const zAt = (j: number) => z0 + (z1 - z0) * j / (nz - 1);
  const amp = (z: number) => 1 + 0.12 * Math.sin(z * 0.06 + t * 1.3) + 0.06 * Math.sin(z * 0.21 - t * 2.1) + 0.03 * Math.sin(z * 0.53 + t * 3.7);
  const lag = (z: number) => 2.4 * Math.sin(z * 0.045 + t * 0.6) + 0.8 * Math.sin(z * 0.15 - t * 1.1);
  const edge = (z: number) => sm((z - z0) / 25) * sm((z1 - z) / 25);
  const fill = (g: THREE.BufferGeometry, prof: [number, number][], isLip: boolean) => {
    const P = g.attributes.position as THREE.BufferAttribute, C = g.attributes.color as THREE.BufferAttribute, U = g.attributes.uv as THREE.BufferAttribute, ns = prof.length;
    for (let j = 0; j < nz; j++) { const z = zAt(j), H = h * amp(z) * edge(z), x0 = xf + lag(z), k = isLip ? curl * (0.85 + 0.15 * Math.sin(z * 0.11 + t * 2.4)) : 1;
      for (let i = 0; i < ns; i++) { const [dx, yy] = prof[i], q = j * ns + i, back = !isLip && dx > 4;
        const X = x0 + (isLip ? dx * k : dx), Y = back ? hb * sm((dx - 4) / 24) + yy * H + 0.04 * Math.sin(X * 0.4 + t * 2 + z * 0.3) : yy * H + (isLip ? 0 : hb * sm((dx + 0.6) / 3) * 0.0);
        P.setXYZ(q, X, Math.max(-0.05, Y), z);
        // colour: deep at the foot, bright turquoise up the face (light through it), white on the crest + lip, foam streaks on the back, flood green-grey far back
        let c: THREE.Color; const streak = 0.5 + 0.5 * Math.sin(z * 0.9 + dx * 0.35 + Math.sin(z * 0.2) * 3);
        if (isLip) { const e = i / (ns - 1); c = (i < 2 ? FOAM.clone().lerp(BRIGHT, 0.4 * i) : MID.clone().lerp(BRIGHT, 0.6)).lerp(FOAM, sm((e - 0.7) / 0.3) * (0.6 + 0.3 * Math.sin(z * 0.7 + t * 5))); }
        else if (dx < -0.1 || (dx < 0.9 && yy > 0.9)) { const u = cl(yy); c = DEEP.clone().lerp(MID, sm(u / 0.5)).lerp(BRIGHT, sm((u - 0.45) / 0.4)).lerp(FOAM, sm((u - 0.97) / 0.06) * 0.8); if (yy < 0.1) c.lerp(FOAM, 0.35 * (1 - yy / 0.1)); }
        else { const u = cl(dx / 30); c = FOAM.clone().lerp(MID, sm(u * 3)).lerp(FLOOD, sm((dx - 12) / 40)); c.lerp(FOAM, 0.45 * Math.pow(streak, 6) * (1 - sm((dx - 30) / 40))); }
        C.setXYZ(q, c.r, c.g, c.b); U.setXY(q, z * 0.05, dx * 0.05); } }
    P.needsUpdate = true; C.needsUpdate = true; U.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); };
  fill(o.body, BODY, false); fill(o.lip, LIP, true);
  const m = waveMat(); (m.normalMap as THREE.Texture).offset.set(t * 0.05, -t * 0.4);
  return <group><mesh geometry={o.body} material={m} castShadow receiveShadow frustumCulled={false} /><mesh geometry={o.lip} material={m} castShadow frustumCulled={false} /></group>;
};
/** spray: spindrift off the crest + mist billows where the lip lands at the foot. n particles each */
export const Spray: React.FC<WaveP & {n?: number}> = ({t, xf, h, z0 = -150, z1 = 150, n = 900}) => {
  const o = useMemo(() => { const mk = (sz: number, op: number) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      const p = new THREE.Points(g, new THREE.PointsMaterial({size: sz, map: softTex(), transparent: true, depthWrite: false, opacity: op, color: '#ffffff', sizeAttenuation: true})); p.frustumCulled = false; return p; };
    return {crest: mk(0.7, 0.55), foot: mk(2.2, 0.28)}; }, [n]);
  const A = o.crest.geometry.attributes.position as THREE.BufferAttribute, B = o.foot.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < n; i++) { const life = 1.4, ph = ((t / life + hash(i)) % 1), z = z0 + (z1 - z0) * hash(i + 7), H = h * (1 + 0.12 * Math.sin(z * 0.06 + t * 1.3));
    const birth = t - ph * life, lagz = 2.4 * Math.sin(z * 0.045 + birth * 0.6), x0 = xf + lagz + (t - birth) * 0;   // born on the crest, blown back + up
    A.setXYZ(i, x0 - 1.5 + ph * (5 + 6 * hash(i + 3)), H * 1.0 + ph * (3 + 4 * hash(i + 5)) - ph * ph * 2.5, z + (hash(i + 9) - 0.5) * 2);
    const ph2 = ((t / 2.2 + hash(i + 11)) % 1), zz = z0 + (z1 - z0) * hash(i + 13);
    B.setXYZ(i, xf - 4 - ph2 * 7 + 2.4 * Math.sin(zz * 0.045 + t * 0.6), 0.8 + ph2 * h * 0.55 * (0.6 + hash(i + 15)), zz); }
  A.needsUpdate = true; B.needsUpdate = true;
  return <><primitive object={o.crest} /><primitive object={o.foot} /></>;
};

// ------------------------------------------------------------------ snow / rain round the camera
export const Snow: React.FC<{t: number; cam: THREE.Vector3; n?: number; box?: number; size?: number; fall?: number; wind?: number; minD?: number; op?: number; col?: string}> =
  ({t, cam, n = 2500, box = 30, size = 0.09, fall = 1.2, wind = 0.4, minD = 1.2, op = 0.95, col = '#ffffff'}) => {
  const o = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({size, map: softTex(), transparent: true, depthWrite: false, opacity: op, color: col, sizeAttenuation: true})); p.frustumCulled = false; return p; }, [n, size, op, col]);
  const a = o.geometry.attributes.position as THREE.BufferAttribute, wrap = (v: number, c: number) => c + ((((v - c) % box) + box * 1.5) % box) - box / 2;
  for (let i = 0; i < n; i++) { const f = fall * (0.7 + 0.6 * hash(i + 3)), sw = Math.sin(t * (0.8 + hash(i) * 0.9) + i) * 0.5;
    let X = wrap(hash(i) * 900 + wind * t + sw, cam.x), Z = wrap(hash(i + 2) * 900 + Math.cos(t * 0.7 + i) * 0.5 + wind * 0.4 * t, cam.z), Y = cam.y - box / 2 + ((((hash(i + 1) * 900 - f * t) % box) + box) % box);
    const dx = X - cam.x, dy = Y - cam.y, dz = Z - cam.z, d = Math.hypot(dx, dy, dz); if (d < minD) { const q = minD / Math.max(0.01, d); X = cam.x + dx * q; Y = cam.y + dy * q; Z = cam.z + dz * q; }
    a.setXYZ(i, X, Math.max(0.05, Y), Z); }
  a.needsUpdate = true; return <primitive object={o} />;
};
/** rain streaks (short lines, falling fast, slanted by wind) */
export const Rain: React.FC<{t: number; cam: THREE.Vector3; n?: number; box?: number; fall?: number; len?: number; wind?: number; op?: number; minD?: number}> = ({t, cam, n = 2200, box = 26, fall = 14, len = 0.55, wind = 1.5, op = 0.45, minD = 1.5}) => {
  const o = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({color: '#dfe8f4', transparent: true, opacity: op, depthWrite: false})); l.frustumCulled = false; return l; }, [n, op]);
  const a = o.geometry.attributes.position as THREE.BufferAttribute, wrap = (v: number, c: number) => c + ((((v - c) % box) + box * 1.5) % box) - box / 2;
  for (let i = 0; i < n; i++) { const f = fall * (0.85 + 0.3 * hash(i + 3)); let X = wrap(hash(i) * 900 + wind * t, cam.x), Z = wrap(hash(i + 2) * 900, cam.z), Y = cam.y - box / 2 + ((((hash(i + 1) * 900 - f * t) % box) + box) % box);
    const d = Math.hypot(X - cam.x, Y - cam.y, Z - cam.z); if (d < minD) Y += box * 0.5 * (Y > cam.y ? 1 : -1);
    a.setXYZ(i * 2, X, Y, Z); a.setXYZ(i * 2 + 1, X - wind / f * len, Y - len, Z); }
  a.needsUpdate = true; return <primitive object={o} />;
};

// ------------------------------------------------------------------ rainbow, lightning, clouds
let _rb: THREE.Texture | null = null;
const rainbowTex = () => (_rb ??= (() => { const [c, g] = cv(8, 256); const C = ['#ff2a2a', '#ff8a1a', '#ffe82a', '#3ad84a', '#2a8aff', '#5a3ad8', '#a03ad8'];
  for (let y = 0; y < 256; y++) { const u = y / 255; let col = 'rgba(0,0,0,0)'; if (u > 0.15 && u < 0.85) { const k = (u - 0.15) / 0.7 * (C.length - 1), i = Math.floor(k); const a = new THREE.Color(C[i]), b = new THREE.Color(C[Math.min(C.length - 1, i + 1)]); a.lerp(b, k - i); const e = Math.min(1, Math.min(u - 0.15, 0.85 - u) / 0.08);
    col = `rgba(${a.r * 255 | 0},${a.g * 255 | 0},${a.b * 255 | 0},${e})`; } g.fillStyle = col; g.fillRect(0, y, 8, 1); } return ctex(c); })());
/** a rainbow arc (centre p, radius r, band width w, facing ry); op 0..1; grow 0..1 = how much of the arc is drawn (it sweeps in from the left) */
export const Rainbow: React.FC<{p: V3; r: number; w?: number; ry?: number; op?: number; grow?: number}> = ({p, r, w = r * 0.12, ry = 0, op = 0.8, grow = 1}) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({map: rainbowTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: THREE.AdditiveBlending}), []);
  m.opacity = op; const g = useMemo(() => new THREE.RingGeometry(r - w / 2, r + w / 2, 96, 1, 0, PI), [r, w]);
  useMemo(() => { const uv = g.attributes.uv as THREE.BufferAttribute, P = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) { const d = Math.hypot(P.getX(i), P.getY(i)); uv.setXY(i, 0.5, (d - (r - w / 2)) / w); } uv.needsUpdate = true; }, [g, r, w]);
  const th = PI * cl(grow); return <group position={p} rotation-y={ry}><mesh geometry={g} material={m} rotation-z={PI - th} visible={grow > 0.001} /></group>;
};
/** a forked lightning bolt from a to b (jagged, deterministic per seed), bright core + glow; k = brightness 0..1 */
export const Lightning: React.FC<{a: V3; b: V3; seed?: number; k?: number; w?: number; forks?: number}> = ({a, b, seed = 1, k = 1, w = 0.35, forks = 3}) => {
  const segs = useMemo(() => { const out: [THREE.Vector3, THREE.Vector3, number][] = [], A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const bolt = (p: THREE.Vector3, q: THREE.Vector3, n: number, s: number, wd: number, depth: number) => { let prev = p.clone(); const L = p.distanceTo(q);
      for (let i = 1; i <= n; i++) { const u = i / n, nx = p.clone().lerp(q, u); if (i < n) nx.add(new THREE.Vector3((hash(s + i) - 0.5), (hash(s + i + 50) - 0.5) * 0.3, (hash(s + i + 99) - 0.5)).multiplyScalar(L / n * 1.3));
        out.push([prev.clone(), nx.clone(), wd * (1 - u * 0.5)]);
        if (depth > 0 && hash(s + i * 7) < forks / n && i < n - 1) { const dir = q.clone().sub(p).normalize(), side = new THREE.Vector3(hash(s + i + 3) - 0.5, -0.4, hash(s + i + 5) - 0.5).normalize();
          bolt(nx, nx.clone().add(dir.multiplyScalar(L * 0.25)).add(side.multiplyScalar(L * 0.2)), Math.max(3, Math.round(n / 3)), s + i * 31, wd * 0.5, depth - 1); }
        prev = nx; } };
    bolt(A, B, 16, seed * 101, w, 2); return out; }, [a, b, seed, w, forks]);
  const core = useMemo(() => new THREE.MeshBasicMaterial({color: '#ffffff', toneMapped: false, transparent: true}), []), glow = useMemo(() => new THREE.MeshBasicMaterial({color: '#9ac8ff', toneMapped: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}), []);
  core.opacity = cl(k); glow.opacity = 0.35 * cl(k); if (k <= 0.001) return null;
  return <group>{segs.map(([p, q, wd], i) => { const L = p.distanceTo(q), mid = p.clone().add(q).multiplyScalar(0.5), dir = q.clone().sub(p).normalize(), Q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    return <group key={i} position={mid} quaternion={Q}><mesh material={core}><cylinderGeometry args={[wd * 0.35, wd * 0.35, L, 5]} /></mesh><mesh material={glow}><cylinderGeometry args={[wd * 1.8, wd * 1.8, L, 6]} /></mesh></group>; })}
    <pointLight position={b} intensity={600 * k} distance={140} decay={1.4} color="#cfe2ff" /></group>;
};
/** one cumulus: a cluster of lit spheres + soft sprites (col = colour, dark = storm tint 0..1) */
export const Cloud: React.FC<{p: V3; s?: number; seed?: number; col?: string; op?: number; t?: number}> = ({p, s = 10, seed = 1, col = '#f6f8fc', op = 1, t = 0}) => {
  const parts = useMemo(() => Array.from({length: 14}, (_, i) => { const a = hash(seed * 13 + i) * 2 * PI, r = (0.2 + 0.8 * hash(seed * 7 + i)) * s * 0.9; return {x: Math.cos(a) * r, y: (hash(seed + i * 3) - 0.3) * s * 0.35, z: Math.sin(a) * r * 0.6, r: s * (0.35 + 0.35 * hash(seed * 5 + i))}; }), [s, seed]);
  const m = useMemo(() => new THREE.MeshStandardMaterial({color: col, roughness: 1, transparent: op < 1, opacity: op, emissive: col, emissiveIntensity: 0.18}), [col, op]);
  return <group position={p}>{parts.map((q, i) => <mesh key={i} material={m} position={[q.x + Math.sin(t * 0.3 + i) * 0.2, q.y, q.z]} scale={[1, 0.82, 1]}><sphereGeometry args={[q.r, 18, 12]} /></mesh>)}</group>;
};
/** a deck of storm clouds over [x0..x1] x [z0..z1] at height y (instanced puffs, slowly churning) */
export const StormDeck: React.FC<{t: number; c: V3; r?: number; y?: number; n?: number; col?: string; op?: number}> = ({t, c, r = 260, y = 70, n = 340, col = '#646c7a', op = 0.95}) => {
  const o = useMemo(() => { const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({color: col, roughness: 1, flatShading: false, transparent: op < 1, opacity: op}), n); im.frustumCulled = false; im.castShadow = false; return im; }, [n, col, op]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
  for (let i = 0; i < n; i++) { const a = hash(i) * 2 * PI + t * 0.02 * (hash(i + 4) - 0.5), d = Math.sqrt(hash(i + 1)) * r, s = 14 + hash(i + 2) * 22;
    P.set(c[0] + Math.cos(a) * d, y + hash(i + 3) * 10 + Math.sin(t * 0.2 + i) * 1.2, c[2] + Math.sin(a) * d); S.set(s * 1.6, s * 0.55, s * 1.3); M.compose(P, Q, S); o.setMatrixAt(i, M); }
  o.instanceMatrix.needsUpdate = true; return <primitive object={o} />;
};
