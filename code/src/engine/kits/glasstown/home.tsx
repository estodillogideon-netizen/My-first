// ENGINE kit glasstown/home (2026-12-13, 16_glasstown): the family kitchen with a GLASS FLOOR (the reef shows under it), and small props:
// skateboards, a cereal bowl. The kitchen stands on its own over the reef mound at KITCHEN (the sea floor there rises to ~-5 m).
// Room: 6 m (x) by 5 m (z), walls 2.9 m; the window wall is -z, the counter wall +z; the table in the middle.
import React, {useMemo, useLayoutEffect} from 'react';
import * as THREE from 'three';
import {wbox} from '../suburb/suburb';
import {glassMat, GLASS_U, type V3} from './town';

const PI = Math.PI;
export const KITCHEN: V3 = [8, 0, -150];
export const kAt = (x: number, y: number, z: number): V3 => [KITCHEN[0] + x, y, KITCHEN[2] + z];
export const TABLE: V3 = kAt(0.2, 0, 0.3), TABLE_H = 0.76;
const std = (c: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.75, ...o});

export const Kitchen: React.FC<{light?: number; night?: number}> = ({light = 1, night = 0}) => {
  const o = useMemo(() => {
    const g = new THREE.Group(), add = (geo: THREE.BufferGeometry, m: THREE.Material, p: V3, ry = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(...p); q.rotation.y = ry; q.castShadow = true; q.receiveShadow = true; g.add(q); return q; };
    const wall = std('#f4ecd8', {roughness: 0.9}), trim = std('#ffffff', {roughness: 0.5}), wood = std('#a8784a', {roughness: 0.6}), cab = std('#6a9ab0', {roughness: 0.55}), top = std('#e8e4dc', {roughness: 0.25}), steel = std('#c8ccd0', {roughness: 0.3, metalness: 0.8});
    const Wd = 6, D = 5, H = 2.9, x0 = -Wd / 2, z0 = -D / 2;
    GLASS_U.gHole.value.set(KITCHEN[0] - Wd / 2 + 0.02, KITCHEN[2] - D / 2 + 0.02, KITCHEN[0] + Wd / 2 - 0.02, KITCHEN[2] + D / 2 - 0.02);   // the town glass steps aside for the kitchen's own floor
    // glass floor + a steel frame round it
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(Wd, D).rotateX(-PI / 2), glassMat({room: true})); fl.position.set(...kAt(0, 0.0, 0)); fl.renderOrder = -1; g.add(fl);
    for (const s of [-1, 1]) { add(wbox(Wd, 0.1, 0.14), steel, kAt(0, 0.05, s * D / 2)); add(wbox(0.14, 0.1, D), steel, kAt(s * Wd / 2, 0.05, 0)); }
    // walls (the -z wall has a big window), skirting
    add(wbox(Wd, H, 0.12), wall, kAt(0, H / 2, D / 2 + 0.06)); add(wbox(0.12, H, D), wall, kAt(-Wd / 2 - 0.06, H / 2, 0)); add(wbox(0.12, H, D), wall, kAt(Wd / 2 + 0.06, H / 2, 0));
    add(wbox(Wd, 0.9, 0.12), wall, kAt(0, 0.45, z0 - 0.06)); add(wbox(Wd, 0.5, 0.12), wall, kAt(0, H - 0.25, z0 - 0.06));
    for (const x of [-Wd / 2 + 0.4, Wd / 2 - 0.4]) add(wbox(0.8, 1.5, 0.12), wall, kAt(x, 0.9 + 0.75, z0 - 0.06));
    add(wbox(Wd - 1.6, 0.06, 0.2), trim, kAt(0, 0.93, z0 - 0.02)); for (const x of [-1.15, 0, 1.15]) add(wbox(0.06, 1.5, 0.08), trim, kAt(x, 1.65, z0 - 0.04));
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(Wd - 0.8, 1.5), new THREE.MeshBasicMaterial({color: '#cfe8f8', toneMapped: false, fog: false})); pane.position.set(...kAt(0, 1.65, z0 - 0.1)); g.add(pane); g.userData.pane = pane.material;
    // counter + cabinets along +z, a fridge, upper cabinets, a sink
    add(wbox(4.4, 0.88, 0.62), cab, kAt(-0.6, 0.44, D / 2 - 0.31)); add(wbox(4.5, 0.05, 0.66), top, kAt(-0.6, 0.905, D / 2 - 0.33));
    add(wbox(4.4, 0.7, 0.36), cab, kAt(-0.6, 1.95, D / 2 - 0.18)); add(wbox(0.9, 1.95, 0.7), steel, kAt(2.2, 0.975, D / 2 - 0.36));
    add(wbox(0.6, 0.04, 0.4), steel, kAt(-1.0, 0.93, D / 2 - 0.33)); add(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 8), steel, kAt(-1.0, 1.08, D / 2 - 0.12));
    for (let k = 0; k < 6; k++) add(wbox(0.04, 0.12, 0.02), steel, kAt(-2.5 + k * 0.75, 0.8, D / 2 - 0.62));
    // table + chairs
    add(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 40), wood, [TABLE[0], TABLE_H - 0.025, TABLE[2]]); add(new THREE.CylinderGeometry(0.06, 0.08, TABLE_H - 0.05, 12), steel, [TABLE[0], (TABLE_H - 0.05) / 2, TABLE[2]]);
    add(new THREE.CylinderGeometry(0.3, 0.32, 0.03, 24), steel, [TABLE[0], 0.015, TABLE[2]]);
    for (const a of [0.3, 2.4, 4.4]) { const cx = TABLE[0] + Math.cos(a) * 0.9, cz = TABLE[2] + Math.sin(a) * 0.9, ry = -a - PI / 2;
      add(wbox(0.44, 0.05, 0.44), wood, [cx, 0.46, cz], ry); add(wbox(0.44, 0.5, 0.04), wood, [cx + Math.cos(a) * 0.2, 0.72, cz + Math.sin(a) * 0.2], ry);
      for (const [dx, dz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) add(wbox(0.035, 0.46, 0.035), wood, [cx + dx * Math.cos(ry) + dz * Math.sin(ry), 0.23, cz - dx * Math.sin(ry) + dz * Math.cos(ry)]); }
    // on the table: the cereal bowl, a juice glass, the cereal box; on the counter: a plant, a kettle
    add(new THREE.SphereGeometry(0.11, 24, 12, 0, 2 * PI, PI / 2, PI / 2).scale(1, 0.75, 1), std('#f2f0ea', {roughness: 0.3, side: THREE.DoubleSide}), [TABLE[0] - 0.2, TABLE_H + 0.085, TABLE[2] - 0.25]);
    add(new THREE.CylinderGeometry(0.1, 0.1, 0.01, 24), std('#fbfaf6', {roughness: 0.35}), [TABLE[0] - 0.2, TABLE_H + 0.06, TABLE[2] - 0.25]);
    const bits = new THREE.Group(); for (let k = 0; k < 26; k++) { const a = k * 2.4, r = 0.02 + (k % 7) * 0.011, q = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.006, 5, 8), std(['#e8a030', '#d87a2a', '#f0c050'][k % 3], {roughness: 0.8}));
      q.position.set(TABLE[0] - 0.2 + Math.cos(a) * r, TABLE_H + 0.068, TABLE[2] - 0.25 + Math.sin(a) * r); q.rotation.set(PI / 2 + Math.sin(k) * 0.4, 0, k); bits.add(q); } g.add(bits);
    add(new THREE.CylinderGeometry(0.035, 0.03, 0.12, 16), std('#f0a030', {roughness: 0.2, transparent: true, opacity: 0.85}), [TABLE[0] + 0.15, TABLE_H + 0.06, TABLE[2] - 0.3]);
    add(new THREE.CylinderGeometry(0.1, 0.08, 0.18, 16), std('#c8724a'), kAt(-2.4, 1.02, D / 2 - 0.3)); add(new THREE.IcosahedronGeometry(0.16, 1), std('#4a8a3a'), kAt(-2.4, 1.22, D / 2 - 0.3));
    add(new THREE.CylinderGeometry(0.09, 0.11, 0.2, 16), steel, kAt(0.6, 1.03, D / 2 - 0.3));
    // a ceiling (night shots only: the camera looks up at the room from under the floor)
    const ceil = add(wbox(Wd + 0.24, 0.1, D + 0.24), wall, kAt(0, H + 0.05, 0)); ceil.castShadow = false; g.userData.ceil = ceil;
    void x0;
    return g; }, []);
  (o.userData.ceil as THREE.Mesh).visible = night > 0.5;
  (o.userData.pane as THREE.MeshBasicMaterial).color.set('#cfe8f8').lerp(new THREE.Color('#0c1830'), night);   // night: the window goes dark blue
  useLayoutEffect(() => { const h = GLASS_U.gHole.value, k = h.clone(); return () => { if (h.equals(k)) h.set(1e6, 1e6, 1e6, 1e6); }; }, []);   // the hole closes when the kitchen leaves
  return <><primitive object={o} /><pointLight position={kAt(0, 2.6, 0)} intensity={6 * light} distance={8} decay={1.4} color="#fff2dc" /></>;
};
/** the spoon a kid holds (world hand point + down direction) */
export const Spoon: React.FC<{p: V3; ry?: number; rx?: number}> = ({p, ry = 0, rx = 0}) => <group position={p} rotation={[rx, ry, 0, 'YXZ']}>
  <mesh position={[0, 0, 0.07]} rotation-x={PI / 2}><cylinderGeometry args={[0.006, 0.006, 0.14, 6]} /><meshStandardMaterial color="#c8ccd0" metalness={0.8} roughness={0.3} /></mesh>
  <mesh position={[0, 0, 0.15]} scale={[1, 0.35, 1.4]}><sphereGeometry args={[0.022, 12, 8]} /><meshStandardMaterial color="#c8ccd0" metalness={0.8} roughness={0.3} /></mesh></group>;
/** a skateboard: deck along local x, nose +x; p = ground point under the middle */
export const Skateboard: React.FC<{p: V3; ry: number; col?: string; tilt?: number}> = ({p, ry, col = '#e84a3a', tilt = 0}) => {
  const o = useMemo(() => { const g = new THREE.Group(), deck = new THREE.Mesh(wbox(0.8, 0.025, 0.21, 0.01), new THREE.MeshStandardMaterial({color: col, roughness: 0.6}));
    deck.position.y = 0.1; deck.castShadow = true; g.add(deck); const grip = new THREE.Mesh(wbox(0.74, 0.004, 0.19), new THREE.MeshStandardMaterial({color: '#1a1a1a', roughness: 1})); grip.position.y = 0.114; g.add(grip);
    for (const sx of [-0.28, 0.28]) { const tr = new THREE.Mesh(wbox(0.05, 0.03, 0.16), new THREE.MeshStandardMaterial({color: '#b8bcc0', metalness: 0.8, roughness: 0.3})); tr.position.set(sx, 0.075, 0); g.add(tr);
      for (const sz of [-0.09, 0.09]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.035, 14).rotateX(PI / 2), new THREE.MeshStandardMaterial({color: '#f2f0e8', roughness: 0.5})); w.position.set(sx, 0.03, sz); g.add(w); } }
    return g; }, [col]);
  return <primitive object={o} position={p} rotation={[tilt, ry, 0, 'YXZ']} />;
};
