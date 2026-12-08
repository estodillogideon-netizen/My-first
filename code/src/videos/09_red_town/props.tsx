// 09 RED TOWN story props (2026-12-08): the crate of yellow apples.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {V3} from './places';

const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
/** a wooden crate heaped with yellow apples (p = crate bottom centre) */
export const AppleCrate: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => {
  const o = useMemo(() => { const g = new THREE.Group(), r = R(5), wood = new THREE.MeshStandardMaterial({color: '#8a6a44', roughness: 0.85});
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0, ryy = 0, rz = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ryy, rz); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
    const W = 0.6, D = 0.42, H = 0.32;
    for (const y of [0.05, 0.16, 0.27]) { for (const s of [-1, 1]) { add(new THREE.BoxGeometry(W, 0.08, 0.02), wood, 0, y, s * D / 2); add(new THREE.BoxGeometry(0.02, 0.08, D), wood, s * W / 2, y, 0); } }
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(new THREE.BoxGeometry(0.035, H, 0.035), wood, sx * (W / 2 - 0.01), H / 2, sz * (D / 2 - 0.01));
    add(new THREE.BoxGeometry(W, 0.02, D), wood, 0, 0.01, 0);
    const ag = new THREE.SphereGeometry(0.045, 14, 10); ag.scale(1, 0.88, 1); const sg = new THREE.CylinderGeometry(0.004, 0.005, 0.03, 5);
    const am = [new THREE.MeshPhysicalMaterial({color: '#f2cf3a', roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.45}), new THREE.MeshPhysicalMaterial({color: '#e8c030', roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.45}), new THREE.MeshPhysicalMaterial({color: '#d8c84a', roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.45})];
    const stem = new THREE.MeshStandardMaterial({color: '#4a3a20', roughness: 0.8});
    for (let k = 0; k < 46; k++) { const x = (r() - 0.5) * (W - 0.1), z = (r() - 0.5) * (D - 0.1), y = 0.27 + 0.05 * Math.cos(x * 4) * Math.cos(z * 5) + (k > 30 ? 0.07 : 0) + r() * 0.02;
      const a = add(ag, am[k % 3], x, y, z, r(), r() * 6, r()); const st = new THREE.Mesh(sg, stem); st.position.set(0, 0.045, 0); a.add(st); }
    return g; }, []);
  return <primitive object={o} position={p} rotation={[0, ry, 0]} />;
};

// ---------------------------------------------------------------- the blood handprint (his mark): a long-fingered hand, smeared, dripping
let _hand: THREE.Texture | null = null;
/** a real-looking print: the hand shape is drawn as a MASK, then filled with uneven blood (thick at the edges and the finger pads,
 *  thin and broken in the middle of the palm where the skin did not touch), soft smeared edges, tiny skin-ridge gaps, a few runs */
function handTex() {
  if (_hand) return _hand; const W = 512, H = 768, r = R(21);
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')!] as const; };
  // 1. the hand mask (white on clear): long bony fingers with knuckle creases, a narrow palm, the heel of the hand
  const [mc, m] = mk(); m.fillStyle = '#fff'; m.strokeStyle = '#fff'; m.lineCap = 'round'; m.lineJoin = 'round';
  m.beginPath(); m.moveTo(176, 420); m.bezierCurveTo(150, 520, 190, 600, 256, 610); m.bezierCurveTo(330, 606, 360, 520, 342, 410); m.bezierCurveTo(320, 380, 200, 380, 176, 420); m.fill();
  const F: [number, number, number, number, number][] = [[186, 400, -0.30, 250, 26], [234, 388, -0.08, 300, 27], [282, 390, 0.08, 310, 26], [326, 405, 0.27, 255, 23], [168, 500, -1.0, 175, 27]];
  for (const [x0, y0, a, L, w] of F) { const segs = [0.42, 0.32, 0.26]; let x = x0, y = y0, d = 0;
    for (let k = 0; k < 3; k++) { const l = L * segs[k], aa = a + (k - 1) * 0.06, x1 = x + Math.sin(aa) * l, y1 = y - Math.cos(aa) * l;
      m.lineWidth = w * (1 - k * 0.12); m.beginPath(); m.moveTo(x + Math.sin(aa) * 6, y - Math.cos(aa) * 6); m.lineTo(x1 - Math.sin(aa) * 5, y1 + Math.cos(aa) * 5); m.stroke(); x = x1; y = y1; d += l; } }
  // 2. the blood: dark base, wetter thick rims, pale broken centre of the palm, pooled finger pads
  const [bc, g] = mk(); g.drawImage(mc, 0, 0); g.globalCompositeOperation = 'source-in';
  const base = g.createRadialGradient(256, 470, 30, 256, 420, 330); base.addColorStop(0, '#6a0306'); base.addColorStop(0.5, '#7e0508'); base.addColorStop(1, '#5a0204'); g.fillStyle = base; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-atop';
  for (let k = 0; k < 900; k++) { const x = 150 + r() * 220, y = 100 + r() * 520, rr = 1 + r() * 7; g.fillStyle = `rgba(${150 + r() * 60},${10 + r() * 20},${12 + r() * 16},${0.08 + r() * 0.2})`; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }   // uneven wet blotches
  for (let k = 0; k < 260; k++) { const x = 190 + r() * 140, y = 430 + r() * 150; g.fillStyle = `rgba(230,200,120,${0.12 + r() * 0.35})`; g.beginPath(); g.ellipse(x, y, 2 + r() * 9, 1 + r() * 4, r() * 3, 0, 7); g.fill(); }   // skin that barely touched
  g.strokeStyle = 'rgba(230,200,120,0.35)'; g.lineWidth = 1.2; for (let k = 0; k < 120; k++) { const x = 150 + r() * 220, y = 120 + r() * 480; g.beginPath(); g.arc(x, y, 6 + r() * 10, r() * 6, r() * 6 + 1.2); g.stroke(); }   // ridge gaps
  g.globalCompositeOperation = 'source-over';
  // 3. final: soft smear round the edge (blurred copy, offset down = it was dragged), then the sharp print on top, then runs + spatter
  const [fc, f] = mk(); f.filter = 'blur(6px)'; f.globalAlpha = 0.45; f.drawImage(bc, 0, 10); f.drawImage(bc, 4, 22); f.filter = 'blur(1.2px)'; f.globalAlpha = 1; f.drawImage(bc, 0, 0); f.filter = 'none';
  for (let k = 0; k < 9; k++) { const x = 190 + r() * 140, y = 560 + r() * 40, len = 60 + r() * 150, w = 3 + r() * 5;
    const gr = f.createLinearGradient(0, y, 0, y + len); gr.addColorStop(0, 'rgba(110,4,7,0.95)'); gr.addColorStop(0.8, 'rgba(95,3,6,0.85)'); gr.addColorStop(1, 'rgba(80,2,4,0.6)');
    f.fillStyle = gr; f.beginPath(); f.moveTo(x - w / 2, y); f.lineTo(x + w / 2, y); f.lineTo(x + w * 0.35, y + len); f.lineTo(x - w * 0.35, y + len); f.fill(); f.beginPath(); f.ellipse(x, y + len, w * 0.7, w * 0.9, 0, 0, 7); f.fill(); }
  for (let k = 0; k < 70; k++) { const a = r() * 7, d = 170 + r() * 120; f.fillStyle = `rgba(110,4,7,${0.4 + r() * 0.5})`; f.beginPath(); f.arc(256 + Math.cos(a) * d * 0.7, 380 + Math.sin(a) * d, 0.8 + r() * 2.6, 0, 7); f.fill(); }
  _hand = new THREE.CanvasTexture(fc); _hand.colorSpace = THREE.SRGBColorSpace; _hand.anisotropy = 8; return _hand;
}
/** a handprint decal on a wall / trunk: p = centre (just off the surface), ry / rx = facing, s = size (m, height of the print) */
export const HandPrint: React.FC<{p: V3; ry?: number; rx?: number; rz?: number; s?: number; op?: number}> = ({p, ry = 0, rx = 0, rz = 0, s = 0.5, op = 1}) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({map: handTex(), transparent: true, roughness: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4}), []);
  m.opacity = op; return <mesh position={p} rotation={[rx, ry, rz, 'YXZ']} material={m} receiveShadow><planeGeometry args={[s * 0.667, s]} /></mesh>;
};
/** fresh blood running down from a print: thin wet runs (round, tapered, glossy) that crawl down from the print's bottom, each with a
 *  heavier drop at its head; u = seconds since they started */
export const Drips: React.FC<{p: V3; ry: number; u: number; s?: number}> = ({p, ry, u, s = 0.5}) => {
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#5c0205', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.3, sheenColor: new THREE.Color('#ff3a3a')}), []);
  const geo = useMemo(() => { const g = new THREE.CylinderGeometry(0.45, 1, 1, 10, 1, true); g.translate(0, -0.5, 0); g.scale(1, 1, 0.45); return g; }, []);
  const drop = useMemo(() => { const g = new THREE.SphereGeometry(1, 12, 10); g.scale(1, 1.35, 0.55); return g; }, []);
  const runs: [number, number, number, number][] = [[-0.04, 0.0, 0.9, 0.0022], [-0.012, 0.15, 1.3, 0.0017], [0.018, 0.05, 0.7, 0.0026], [0.042, 0.3, 1.1, 0.0015], [0.0, 0.45, 0.6, 0.0014]];
  return <group position={p} rotation={[0, ry, 0]}>{runs.map(([x, d, v, w], i) => { const t = Math.max(0, u - d), L = 0.3 * (1 - Math.exp(-t * 0.5 * v)); if (L < 0.004) return null;
    const y0 = -s * 0.36, wob = 0.004 * Math.sin(i * 3.1 + L * 20);
    return <group key={i}><mesh material={m} geometry={geo} position={[x * s, y0, 0.002]} scale={[w, L, w]} rotation={[0, 0, wob]} />
      <mesh material={m} geometry={drop} position={[x * s + wob * L, y0 - L, 0.003]} scale={w * 2.3} /></group>; })}</group>;
};

// ---------------------------------------------------------------- Kai's bedroom: Mom's low stool, the bedroom door with its thumb-turn lock
/** a low round wooden stool (p = floor centre, h = seat height) */
export const Stool: React.FC<{p: V3; h?: number}> = ({p, h = 0.33}) => {
  const o = useMemo(() => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({color: '#7a5a3a', roughness: 0.7});
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 24), m); seat.position.y = h - 0.02; g.add(seat);
    for (let k = 0; k < 3; k++) { const a = k * 2.094, leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, h - 0.04, 8), m); leg.position.set(0.12 * Math.cos(a), (h - 0.04) / 2, 0.12 * Math.sin(a)); leg.rotation.set(0.12 * Math.sin(a), 0, -0.12 * Math.cos(a)); g.add(leg); }
    g.traverse((q) => { q.castShadow = q.receiveShadow = true; }); return g; }, [h]);
  return <primitive object={o} position={p} />;
};
/** the bedroom door, closed in its doorway (wall at x = -0.4, opening z 15.6 .. 16.6, floor y 3.5), a brass thumb-turn on the bedroom side.
 *  turn = 0..1 (the lock turned) */
export const BedroomDoor: React.FC<{turn?: number}> = ({turn = 0}) => {
  const o = useMemo(() => { const g = new THREE.Group(), leaf = new THREE.MeshStandardMaterial({color: '#e8dcc4', roughness: 0.6}), brass = new THREE.MeshStandardMaterial({color: '#c8a050', metalness: 0.8, roughness: 0.3});
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.08, 0.98), leaf); d.position.set(-0.4, 3.5 + 1.04, 16.1); g.add(d);
    for (const [y, h] of [[4.95, 0.8], [3.95, 0.9]]) for (const z of [15.85, 16.35]) { const pnl = new THREE.Mesh(new THREE.BoxGeometry(0.012, h, 0.36), new THREE.MeshStandardMaterial({color: '#ddd0b6', roughness: 0.65})); pnl.position.set(-0.426, y, z); g.add(pnl); }
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), brass); knob.position.set(-0.45, 3.5 + 0.95, 16.48); g.add(knob);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.14, 0.07), brass); plate.position.set(-0.425, 3.5 + 1.15, 16.45); g.add(plate);
    const turnG = new THREE.Group(); turnG.position.set(-0.44, 3.5 + 1.15, 16.45); const tab = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.06, 0.016), brass); turnG.add(tab);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 14), brass); hub.rotation.z = Math.PI / 2; hub.position.x = 0.01; turnG.add(hub); g.add(turnG);
    g.traverse((q) => { q.castShadow = q.receiveShadow = true; }); return {g, turnG}; }, []);
  o.turnG.rotation.x = turn * Math.PI / 2;
  return <primitive object={o.g} />;
};

// ---------------------------------------------------------------- the woods: the fallen log, a field of handprints (one instanced mesh), the drop on his knee
/** a fallen mossy log (p = centre, ry = its axis heading, L = length, r = radius) */
export const Log: React.FC<{p: V3; ry: number; L: number; r: number}> = ({p, ry, L, r}) => {
  const o = useMemo(() => { const g = new THREE.Group(), bark = new THREE.MeshStandardMaterial({color: '#2e241c', roughness: 1, flatShading: true}), moss = new THREE.MeshStandardMaterial({color: '#28361e', roughness: 1, flatShading: true}), end = new THREE.MeshStandardMaterial({color: '#6a5238', roughness: 0.9});
    const geo = new THREE.CylinderGeometry(r * 0.92, r, L, 9, 4); const pa = geo.attributes.position as THREE.BufferAttribute, rr = R(9); for (let i = 0; i < pa.count; i++) { const k = 1 + (rr() - 0.5) * 0.12; pa.setX(i, pa.getX(i) * k); pa.setZ(i, pa.getZ(i) * k); } geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, bark); m.rotation.z = Math.PI / 2; g.add(m);
    const ms = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r * 1.02, L * 0.7, 9, 1, true, -0.9, 1.8), moss); ms.rotation.z = Math.PI / 2; ms.position.y = 0.01; g.add(ms);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(r * 0.9, 9), end); e.position.x = s * L / 2; e.rotation.y = s * Math.PI / 2; g.add(e); }
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.05, 0.7, 5), bark); br.position.set(L * 0.2, r + 0.2, 0); br.rotation.set(0.4, 0, -0.6); g.add(br);
    g.traverse((q) => { q.castShadow = q.receiveShadow = true; }); return g; }, [L, r]);
  return <primitive object={o} position={p} rotation={[0, ry, 0]} />;
};
/** many handprints at once (one InstancedMesh): spots = [{p, ry, rz, s}] (op fades them all) */
export const PrintField: React.FC<{spots: {p: V3; ry: number; rz: number; s: number}[]; op?: number}> = ({spots, op = 1}) => {
  const o = useMemo(() => { const m = new THREE.MeshStandardMaterial({map: handTex(), emissiveMap: handTex(), emissive: '#ffffff', emissiveIntensity: 0.45, transparent: true, roughness: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4});
    const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.667, 1), m, spots.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
    spots.forEach((q, i) => { E.set(0, q.ry, q.rz, 'YXZ'); Q.setFromEuler(E); M.compose(new THREE.Vector3(...q.p), Q, new THREE.Vector3(q.s, q.s, q.s)); im.setMatrixAt(i, M); });
    im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; im.receiveShadow = true; return {im, m}; }, [spots]);
  o.m.opacity = op; return <primitive object={o.im} />;
};
/** a drop of blood rolling down from the cut (p = start, u = seconds since it started, dir = down the shin, len = how far it goes) */
export const BloodDrop: React.FC<{p: V3; u: number; len?: number; col?: string}> = ({p, u, len = 0.16, col = '#6a0205'}) => {
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({color: col, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, emissive: col, emissiveIntensity: col === '#6a0205' ? 0 : 0.12}), [col]);
  if (u < 0) return null; const k = Math.min(1, u / 1.6), y = -len * (k * k * (3 - 2 * k));
  return <group position={p}><mesh material={m} position={[0, y / 2, 0]} scale={[0.014, Math.max(0.002, -y), 0.01]}><cylinderGeometry args={[1, 1, 1, 8]} /></mesh>
    <mesh material={m} position={[0, y, 0]} scale={[0.024, 0.032, 0.02]}><sphereGeometry args={[1, 12, 10]} /></mesh></group>;
};

// ---------------------------------------------------------------- the ending props
/** the hall bench (p = floor centre, long along z) */
export const Bench: React.FC<{p: V3; L?: number; h?: number}> = ({p, L = 1.0, h = 0.33}) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({color: '#6a4a30', roughness: 0.7}), []);
  return <group position={p}><mesh material={m} position={[0, h - 0.025, 0]} castShadow receiveShadow><boxGeometry args={[0.38, 0.05, L]} /></mesh>
    {[-1, 1].map((sz) => [-1, 1].map((sx) => <mesh key={sz + '_' + sx} material={m} position={[sx * 0.15, (h - 0.05) / 2, sz * (L / 2 - 0.06)]} castShadow><boxGeometry args={[0.05, h - 0.05, 0.05]} /></mesh>))}</group>;
};
/** dead leaves caught in hair: p = head centre, ry = facing */
export const HairLeaves: React.FC<{p: V3; ry: number; s?: number}> = ({p, ry, s = 1}) => {
  const L = useMemo(() => { const cols = ['#7a4a1e', '#9a6a26', '#5a3a1a', '#8a5a20', '#6a5020'];
    const sp: [number, number, number, number, number, number][] = [[0.1, 0.2, 0.02, 0.5, 0.3, 0], [-0.13, 0.17, -0.05, -0.4, 1.2, 1], [0.02, 0.23, -0.1, 0.9, 2.1, 2], [0.17, 0.06, -0.08, 0.2, -0.7, 3], [-0.18, 0.04, 0.03, -1.1, 0.4, 4], [-0.06, 0.21, 0.08, 0.3, -1.9, 1]];
    return sp.map(([x, y, z, rx, rz, c]) => ({x, y, z, rx, rz, m: new THREE.MeshStandardMaterial({color: cols[c], roughness: 0.85, side: THREE.DoubleSide})})); }, []);
  return <group position={p} rotation={[0, ry, 0]} scale={s}>{L.map((q, i) => <mesh key={i} material={q.m} position={[q.x, q.y, q.z]} rotation={[q.rx, q.rz, q.rz * 0.5]} scale={[0.045, 0.075, 1]} castShadow><circleGeometry args={[1, 7]} /></mesh>)}
    {L.slice(0, 4).map((q, i) => <mesh key={'t' + i} material={q.m} position={[q.x * 0.9, q.y + 0.01, q.z]} rotation={[q.rx, 0, 0.6]} scale={[0.004, 0.05, 0.004]}><cylinderGeometry args={[1, 1, 1, 4]} /></mesh>)}</group>;
};
/** a strip between two points (the peeled bandage, a scratch line) */
export const Strip: React.FC<{a: V3; b: V3; w?: number; col?: string; gloss?: boolean}> = ({a, b, w = 0.035, col = '#efe8da', gloss = false}) => {
  const m = useMemo(() => gloss ? new THREE.MeshPhysicalMaterial({color: col, roughness: 0.12, clearcoat: 1, emissive: col, emissiveIntensity: 0.7}) : new THREE.MeshStandardMaterial({color: col, roughness: 0.9, side: THREE.DoubleSide}), [col, gloss]);
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B); if (L < 1e-4) return null;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return <mesh material={m} position={A.clone().add(B).multiplyScalar(0.5).toArray() as V3} quaternion={q} castShadow><boxGeometry args={[w, L, w * 0.25]} /></mesh>;
};
/** a small glossy blob (blood on a fingertip, a puddle when flat) */
export const Blob: React.FC<{p: V3; r: number; col?: string; flat?: number}> = ({p, r, col = '#6a0205', flat = 1}) => {
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({color: col, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05}), [col]);
  return <mesh material={m} position={p} scale={[r, r * flat, r]}><sphereGeometry args={[1, 14, 10]} /></mesh>;
};
/** drops falling from a hem every `every` s (p = the hem point, floor = y where they land) */
export const DripFall: React.FC<{p: V3; t: number; floor: number; every?: number; off?: number}> = ({p, t, floor, every = 0.9, off = 0}) => {
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#6a0205', roughness: 0.08, clearcoat: 1}), []);
  const u = ((t + off) % every + every) % every, grow = Math.min(1, u / 0.5), fall = Math.max(0, u - 0.5), y = p[1] - 0.5 * 9.8 * fall * fall;
  return <>{y > floor && <mesh material={m} position={[p[0], y - 0.012 * grow, p[2]]} scale={[0.012 * grow, 0.018 * grow, 0.012 * grow]}><sphereGeometry args={[1, 10, 8]} /></mesh>}</>;
};
