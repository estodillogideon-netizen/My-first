// ENGINE kit sleepwalk/home (2026-12-09, 10_sleepwalk): Kai's real two-storey house (hollow/KaiHouse: hall, stairs, bedroom upstairs
// with the window over the street) standing in the suburb street in place of suburb house #3 (near row, facing +z).
// Use <Suburb skip={[KAI_LOT]} /> + <KaiHome .../>. kw(L) turns a KaiHouse local point (KH.* staging points) into a world point;
// kry(r) turns a local heading. Slippers: a pair of house slippers (the last shot).
import React from 'react';
import * as THREE from 'three';
import {KaiHouse, KH, type KaiHouseP} from '../hollow/houses';
import {KAI_H} from '../hollow/town';
import {houseDoors} from '../suburb/suburb';

type V3 = [number, number, number];
export const KAI_LOT = 3;
const D = houseDoors()[KAI_LOT];
/** the house centre in the world (the front wall lands on the suburb's near-row front line) */
export const KX = D.x, KZ = D.face - 0.09 - 0.06 - KH.d / 2;
export const kw = (L: V3): V3 => [KX - L[0], L[1], KZ - L[2]];
export const kry = (r: number) => r + Math.PI;
export const KaiHome: React.FC<KaiHouseP> = (p) => <group position={[KX + KAI_H.x, 0, KZ + KAI_H.z]} rotation-y={Math.PI}><KaiHouse {...p} /></group>;

/** a pair of fluffy house slippers (local: toes toward +z), on the floor at p */
export const Slippers: React.FC<{p: V3; ry?: number; col?: string; sole?: string; s?: number; apart?: number; rot?: number}> = ({p, ry = 0, col = '#3a4a6a', sole = '#2a3040', s = 1, apart = 0.16, rot = 0.25}) => {
  const M = React.useMemo(() => ({up: new THREE.MeshStandardMaterial({color: col, roughness: 1}), so: new THREE.MeshStandardMaterial({color: sole, roughness: 0.9})}), [col, sole]);
  const one = (x: number, r: number, k: number) => <group key={k} position={[x, 0, 0]} rotation-y={r}>
    <mesh material={M.so} position={[0, 0.015, 0]} scale={[0.09, 0.03, 0.27]} castShadow receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>
    <mesh material={M.up} position={[0, 0.05, 0.06]} scale={[0.1, 0.07, 0.15]} castShadow><sphereGeometry args={[0.5, 14, 10]} /></mesh>
    <mesh material={M.up} position={[0, 0.045, -0.08]} scale={[0.1, 0.03, 0.12]} castShadow><boxGeometry args={[1, 1, 1]} /></mesh>
  </group>;
  return <group position={p} rotation-y={ry} scale={s}>{one(-apart / 2, -rot * 0.4, 0)}{one(apart / 2, rot, 1)}</group>;
};
