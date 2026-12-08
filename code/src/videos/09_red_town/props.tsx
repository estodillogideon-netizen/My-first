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
    const am = [new THREE.MeshPhysicalMaterial({color: '#f2cf3a', roughness: 0.35, clearcoat: 0.6}), new THREE.MeshPhysicalMaterial({color: '#e8c030', roughness: 0.4, clearcoat: 0.5}), new THREE.MeshPhysicalMaterial({color: '#d8c84a', roughness: 0.4, clearcoat: 0.5})];
    const stem = new THREE.MeshStandardMaterial({color: '#4a3a20', roughness: 0.8});
    for (let k = 0; k < 46; k++) { const x = (r() - 0.5) * (W - 0.1), z = (r() - 0.5) * (D - 0.1), y = 0.27 + 0.05 * Math.cos(x * 4) * Math.cos(z * 5) + (k > 30 ? 0.07 : 0) + r() * 0.02;
      const a = add(ag, am[k % 3], x, y, z, r(), r() * 6, r()); const st = new THREE.Mesh(sg, stem); st.position.set(0, 0.045, 0); a.add(st); }
    return g; }, []);
  return <primitive object={o} position={p} rotation={[0, ry, 0]} />;
};

// ---------------------------------------------------------------- the blood handprint (his mark): a long-fingered hand, smeared, dripping
let _hand: THREE.Texture | null = null;
function handTex() {
  if (_hand) return _hand; const W = 256, H = 384, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!, r = R(21);
  const blood = (a: number) => `rgba(${120 + r() * 40},${4 + r() * 8},${8 + r() * 8},${a})`;
  g.fillStyle = blood(0.92); g.beginPath(); g.ellipse(128, 210, 52, 62, 0, 0, 7); g.fill();   // palm
  const F: [number, number, number, number][] = [[-48, 150, -0.35, 120], [-18, 140, -0.1, 150], [14, 140, 0.06, 158], [44, 150, 0.25, 140], [-68, 230, -1.05, 95]];   // long fingers (+ thumb)
  for (const [dx, y0, a, L] of F) { g.save(); g.translate(128 + dx, y0); g.rotate(a); g.fillStyle = blood(0.9);
    for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(0, -L * (k + 0.5) / 3, 11 - k * 1.5, L / 6 + 3, 0, 0, 7); g.fill(); } g.restore(); }
  for (let k = 0; k < 160; k++) { g.fillStyle = blood(0.15 + r() * 0.3); g.beginPath(); g.arc(128 + (r() - 0.5) * 150, 210 + (r() - 0.5) * 180 - 40, 1 + r() * 5, 0, 7); g.fill(); }   // smear + spatter
  for (let k = 0; k < 7; k++) { const x = 90 + r() * 80, y = 240 + r() * 30, len = 50 + r() * 100; const gr = g.createLinearGradient(0, y, 0, y + len); gr.addColorStop(0, 'rgba(130,8,10,0.9)'); gr.addColorStop(1, 'rgba(90,4,6,0.2)');
    g.fillStyle = gr; g.fillRect(x - 2.5, y, 5, len); g.beginPath(); g.arc(x, y + len, 4.5, 0, 7); g.fill(); }   // drips
  _hand = new THREE.CanvasTexture(c); _hand.colorSpace = THREE.SRGBColorSpace; _hand.anisotropy = 8; return _hand;
}
/** a handprint decal on a wall / trunk: p = centre (just off the surface), ry / rx = facing, s = size (m, height of the print) */
export const HandPrint: React.FC<{p: V3; ry?: number; rx?: number; rz?: number; s?: number; op?: number}> = ({p, ry = 0, rx = 0, rz = 0, s = 0.5, op = 1}) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({map: handTex(), transparent: true, roughness: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4}), []);
  m.opacity = op; return <mesh position={p} rotation={[rx, ry, rz, 'YXZ']} material={m} receiveShadow><planeGeometry args={[s * 0.667, s]} /></mesh>;
};
/** fresh blood running down from a print: n thin runs that grow from y0 (the print's bottom) at u = seconds since they started */
export const Drips: React.FC<{p: V3; ry: number; u: number; s?: number}> = ({p, ry, u, s = 0.5}) => {
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#7a0608', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1}), []);
  const runs = [[-0.09, 0.0, 0.9], [-0.02, 0.15, 1.3], [0.05, 0.05, 0.7], [0.11, 0.3, 1.1]];
  const cs = Math.cos(ry), sn = Math.sin(ry);
  return <group position={p} rotation={[0, ry, 0]}>{runs.map(([x, d, v], i) => { const L = Math.max(0, Math.min(0.6, (u - d) * 0.22 * v)); if (L < 0.005) return null;
    return <group key={i}><mesh material={m} position={[x * s * 2, -s * 0.35 - L / 2, 0.006]}><boxGeometry args={[0.012, L, 0.006]} /></mesh>
      <mesh material={m} position={[x * s * 2, -s * 0.35 - L, 0.008]}><sphereGeometry args={[0.011, 8, 6]} /></mesh></group>; })}</group>;
  void cs; void sn;
};
