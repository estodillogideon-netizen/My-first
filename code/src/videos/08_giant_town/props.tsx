// 08 GIANT TOWN story props (2026-12-06): the red bead bracelet (Kai's, and the tiny one in the giant's claw), the baby bundle (twelve years ago).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {V3} from './places';

const BEAD = new THREE.SphereGeometry(1, 10, 8);
const RED = new THREE.MeshStandardMaterial({color: '#d0262c', roughness: 0.35, metalness: 0.05});
const GOLD = new THREE.MeshStandardMaterial({color: '#f2c230', roughness: 0.25, metalness: 0.6, emissive: '#6a4a00', emissiveIntensity: 0.3});
/** a ring of red beads with one gold bead; axis = the direction the ring is threaded on (wrist / forearm), r = ring radius (m) */
export const Bracelet: React.FC<{p: V3; axis?: V3; r?: number; spin?: number}> = ({p, axis = [0, 1, 0], r = 0.075, spin = 0}) => {
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...axis).normalize()), [axis[0], axis[1], axis[2]]);
  const n = 12, b = r * 0.32;
  return <group position={p} quaternion={q}><group rotation={[0, spin, 0]}>
    {Array.from({length: n}, (_, i) => { const a = (i / n) * Math.PI * 2; return <mesh key={i} geometry={BEAD} material={i === 0 ? GOLD : RED} position={[Math.cos(a) * r, 0, Math.sin(a) * r]} scale={i === 0 ? b * 1.3 : b} castShadow />; })}
  </group></group>;
};

/** a baby wrapped in a cream blanket, Roblox-style blocky head; held against the chest. p = bundle centre, ry = facing */
export const BabyBundle: React.FC<{p: V3; ry?: number; tilt?: number; glow?: number}> = ({p, ry = 0, tilt = 0.5, glow = 0}) => (
  <group position={p} rotation={[0, ry, 0]}><group rotation={[tilt, 0, 0]}>
    <mesh castShadow scale={[0.2, 0.17, 0.32]}><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#efe6d2" roughness={0.95} /></mesh>
    <mesh position={[0, 0.06, 0.24]} scale={[0.15, 0.13, 0.1]} castShadow><sphereGeometry args={[1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6]} /><meshStandardMaterial color="#e6dcc6" roughness={0.95} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.05, 0.27]} castShadow><boxGeometry args={[0.15, 0.14, 0.13]} /><meshStandardMaterial color="#d9a07a" roughness={0.7} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.035, 0.07, 0.336]}><circleGeometry args={[0.012, 10]} /><meshBasicMaterial color={glow > 0.5 ? '#ffe680' : '#1a1410'} toneMapped={glow < 0.5} /></mesh>)}
  </group></group>
);

/** clods of dirt dropping off the bottom of the lifted ground chunk (u = seconds since the pull started) */
const CLOD = new THREE.IcosahedronGeometry(1, 0), DIRT = new THREE.MeshStandardMaterial({color: '#3a281a', roughness: 1, flatShading: true});
const SEEDS = Array.from({length: 46}, (_, i) => { const a = (i * 2.399) % (Math.PI * 2), d = 1 + ((i * 0.618) % 1) * 6; return {x: Math.cos(a) * d, z: -16.2 + Math.sin(a) * d * 0.95, t0: (i % 23) * 0.045 + (i > 22 ? 0.35 : 0), s: 0.08 + ((i * 0.37) % 1) * 0.22}; });
export const DirtFall: React.FC<{t: number; lift: number}> = ({t, lift}) => <>{SEEDS.map((q, i) => { const dt = t - q.t0; if (dt <= 0) return null; const y = lift - 0.9 - 4.9 * dt * dt; if (y < -3.5) return null;
  return <mesh key={i} geometry={CLOD} material={DIRT} position={[q.x, y, q.z]} rotation={[dt * 4 + i, dt * 3, i]} scale={q.s} castShadow />; })}</>;
