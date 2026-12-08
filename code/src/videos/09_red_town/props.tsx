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
