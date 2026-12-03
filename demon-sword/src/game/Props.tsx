// Small props of "The Game Town": a kid's bike, a Lego brick, broccoli on a fork.
import React from "react";
import * as THREE from "three";
import { geoOf, plastic, rbox } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { B } from "../text/Sets";

/** a kid's bike; tip: 0 upright .. 1 lying on its side; t turns the wheels */
export const Bike: React.FC<{ p: V3; yaw: number; tip?: number; t: number; c?: string }> = ({ p, yaw, tip = 0, t, c = "#2a8ad8" }) => {
  const wheel = geoOf("bikeWheel", () => new THREE.TorusGeometry(0.3, 0.035, 8, 24));
  const tyre = plastic("#1a1a1e", { rough: 0.7 });
  const frame = plastic(c, { rough: 0.3 });
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <group rotation={[0, 0, tip * 1.45]}>
        {[-0.5, 0.5].map((z) => (
          <group key={z} position={[0, 0.33, z]}>
            <mesh geometry={wheel} material={tyre} rotation={[t * -8, Math.PI / 2, 0]} />
            <mesh geometry={geoOf("bikeHub", () => new THREE.CylinderGeometry(0.03, 0.03, 0.08, 8))} material={plastic("#c8ccd4", { rough: 0.3 })} rotation={[0, 0, Math.PI / 2]} />
          </group>
        ))}
        <mesh geometry={rbox(0.05, 0.05, 1.0, 0.02)} material={frame} position={[0, 0.62, 0]} rotation={[0.18, 0, 0]} />
        <mesh geometry={rbox(0.05, 0.5, 0.05, 0.02)} material={frame} position={[0, 0.55, -0.42]} rotation={[-0.3, 0, 0]} />
        <mesh geometry={rbox(0.05, 0.45, 0.05, 0.02)} material={frame} position={[0, 0.55, 0.4]} rotation={[0.2, 0, 0]} />
        <B s={[0.22, 0.05, 0.3]} p={[0, 0.84, -0.32]} c="#1a1a1e" />
        <B s={[0.55, 0.04, 0.04]} p={[0, 0.82, 0.48]} c="#2a2a2e" />
      </group>
    </group>
  );
};
export const Lego: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh geometry={rbox(0.08, 0.04, 0.04, 0.005)} material={plastic("#d82a2a", { rough: 0.3 })} position={[0, 0.02, 0]} />
    {[-0.02, 0.02].map((x) => (
      <mesh key={x} geometry={geoOf("legoStud", () => new THREE.CylinderGeometry(0.008, 0.008, 0.01, 10))} material={plastic("#d82a2a", { rough: 0.3 })} position={[x, 0.045, 0]} />
    ))}
  </group>
);
export const Broccoli: React.FC = () => (
  <group position={[0, 0.02, 0.06]} rotation={[0.9, 0, 0]}>
    <mesh geometry={geoOf("forkG", () => new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6))} material={plastic("#c8ccd4", { rough: 0.3 })} />
    <mesh geometry={geoOf("brocStem", () => new THREE.CylinderGeometry(0.012, 0.016, 0.04, 8))} material={plastic("#8ac060", { rough: 0.7 })} position={[0, 0.1, 0]} />
    <mesh geometry={geoOf("brocHead", () => new THREE.IcosahedronGeometry(0.035, 1))} material={plastic("#3a8a2a", { rough: 0.9, flat: true })} position={[0, 0.14, 0]} />
  </group>
);
