// The sets of "I Can See Everyone's Last Words" (our own designs), added to the town of the mask film (mask/Town.tsx:
// the school yard at the origin, the school to the north, the street along x at z 14, old houses facing it from the
// south with their fronts at z 19.5, the plaza at x 42):
//   on the south pavement (z ~18.4): the bus stop (x -18), Mister Pak's bakery (x -9), Kai's house (x -3, its door),
//   Grandma's bench (x 3), Mom's flower shop (x 21); street lamps along both pavements; the market stalls on the plaza;
//   the bus, the dark truck (no lights).
//   bedroom  Kai's room (BR): the bed along -x, the window at -z, the mirror on the +x wall, the door at +z.
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic, rbox } from "../blocky/mat";
import { hash } from "../blocky/motion";
import type { V3 } from "../blocky/motion";
import { Glow } from "../goodbye/Fog";
import { textTex } from "../library/props";
import { Stall } from "../mask/Town";
import { StreetLamp } from "../mirror/Town";
import { B } from "../text/Sets";

export const PAVE = 18.35; // the south pavement (between the street edge at 17.2 and the house fronts at 19.5)
export const NPAVE = 10.15; // the north pavement
export const LANE = { n: 12.3, s: 15.7 }; // the two lanes of the street
export const BUS_STOP: V3 = [-18, 0, PAVE + 0.2];
export const BAKERY: V3 = [-9, 0, PAVE + 0.35];
export const HOME_DOOR: V3 = [-3.6, 0, 19.5];
export const BENCH: V3 = [3.4, 0, PAVE + 0.5];
export const FLOWERS: V3 = [21, 0, PAVE + 0.35];
export const MARKET: V3 = [36, 0, 23.5];
export const LAMPS: V3[] = [-26, -14, -2, 10, 22, 34].map((x, i) => [x, 0, i % 2 ? PAVE - 0.9 : NPAVE + 0.3] as V3);

const signTex = (key: string, text: string, bg: string, fg: string) => textTex(`wsign|${key}`, [text], { w: 768, h: 192, bg, fg, border: fg });

// ------------------------------------------------------------------ the pavement shops
const Awning: React.FC<{ w: number; c1: string; c2: string; y: number; z: number }> = ({ w, c1, c2, y, z }) => (
  <group position={[0, y, z]} rotation={[0.32, 0, 0]}>
    {Array.from({ length: Math.round(w / 0.4) }, (_, i) => (
      <mesh key={i} geometry={rbox(0.4, 0.05, 1.3, 0.02)} material={plastic(i % 2 ? c1 : c2, { rough: 0.7 })} position={[-w / 2 + 0.2 + i * 0.4, 0, 0]} castShadow />
    ))}
  </group>
);
/** Mister Pak's bakery: a timber booth with a striped awning, a counter of bread and cookies, a sign */
export const Bakery: React.FC<{ night: boolean }> = ({ night }) => (
  <group position={BAKERY} rotation={[0, Math.PI, 0]}>
    <B s={[3.0, 1.0, 0.8]} p={[0, 0.5, 0.0]} c="#b07a4a" />
    <B s={[3.1, 0.06, 0.9]} p={[0, 1.03, 0.0]} c="#e8d8b8" />
    {[-1.45, 1.45].map((x) => (
      <B key={x} s={[0.12, 2.6, 0.12]} p={[x, 1.3, -0.35]} c="#7a5232" />
    ))}
    <Awning w={3.2} c1="#c8383a" c2="#f8f0e4" y={2.55} z={0.25} />
    <mesh geometry={geoOf("bakSign", () => new THREE.PlaneGeometry(2.2, 0.55))} position={[0, 3.0, -0.3]}>
      <meshStandardMaterial map={signTex("bakery", "PAK'S BAKERY", "#5a3018", "#f8e8c8")} roughness={0.7} />
    </mesh>
    {/* bread: loaves, round buns, a tray of cookies */}
    {Array.from({ length: 5 }, (_, i) => (
      <mesh key={`l${i}`} geometry={geoOf("loaf", () => new THREE.CapsuleGeometry(0.08, 0.22, 6, 10))} material={plastic(i % 2 ? "#c88a48" : "#d89a58", { rough: 0.6 })} position={[-1.2 + i * 0.26, 1.13, -0.15]} rotation={[0, 0, Math.PI / 2]} castShadow />
    ))}
    {Array.from({ length: 4 }, (_, i) => (
      <mesh key={`b${i}`} geometry={geoOf("bun", () => new THREE.SphereGeometry(0.09, 12, 8))} material={plastic("#d8a060", { rough: 0.55 })} position={[0.15 + i * 0.22, 1.12, -0.2]} scale={[1, 0.7, 1]} castShadow />
    ))}
    <B s={[0.6, 0.03, 0.4]} p={[1.15, 1.08, 0.1]} c="#c8ccd0" rough={0.3} />
    {Array.from({ length: 6 }, (_, i) => (
      <mesh key={`c${i}`} geometry={geoOf("cookie", () => new THREE.CylinderGeometry(0.05, 0.05, 0.02, 14))} material={plastic("#c88a4a", { rough: 0.7 })} position={[0.95 + (i % 3) * 0.18, 1.11, 0.0 + Math.floor(i / 3) * 0.16]} />
    ))}
    {night ? <pointLight position={[0, 2.2, 0.6]} color="#ffc070" intensity={4} distance={6} decay={2} /> : null}
  </group>
);
/** Mom's flower shop: a green booth, buckets of flowers in rows, a sign */
export const FlowerShop: React.FC<{ night: boolean }> = ({ night }) => (
  <group position={FLOWERS} rotation={[0, Math.PI, 0]}>
    <B s={[3.2, 0.9, 0.7]} p={[0, 0.45, -0.1]} c="#4a7a52" />
    <B s={[3.3, 0.06, 0.8]} p={[0, 0.93, -0.1]} c="#e8e2d0" />
    {[-1.55, 1.55].map((x) => (
      <B key={x} s={[0.12, 2.6, 0.12]} p={[x, 1.3, -0.4]} c="#3a5a3e" />
    ))}
    <Awning w={3.4} c1="#4a8a5a" c2="#f4f0e2" y={2.55} z={0.2} />
    <mesh geometry={geoOf("flSign", () => new THREE.PlaneGeometry(2.0, 0.5))} position={[0, 3.0, -0.35]}>
      <meshStandardMaterial map={signTex("flowers", "FLOWERS", "#f4f0e2", "#3a6a44")} roughness={0.7} />
    </mesh>
    {Array.from({ length: 10 }, (_, i) => {
      const x = -1.35 + (i % 5) * 0.68, z = 0.35 + Math.floor(i / 5) * 0.42;
      const c = ["#e84a6a", "#f8d040", "#f4f0f4", "#b86ad8", "#ff8a4a"][i % 5];
      return (
        <group key={i} position={[x, 0, z]}>
          <mesh geometry={geoOf("bucket", () => new THREE.CylinderGeometry(0.16, 0.12, 0.34, 12))} material={plastic("#8a9aa8", { rough: 0.35 })} position={[0, 0.17 + (i < 5 ? 0 : 0.0), 0]} castShadow />
          {Array.from({ length: 6 }, (_, k) => (
            <group key={k} position={[(hash(i * 7 + k) - 0.5) * 0.22, 0, (hash(i * 3 + k * 5) - 0.5) * 0.22]}>
              <mesh geometry={geoOf("stem", () => new THREE.CylinderGeometry(0.008, 0.008, 0.5, 5))} material={plastic("#3a7a3a", { rough: 0.7 })} position={[0, 0.5, 0]} />
              <mesh geometry={geoOf("bloom", () => new THREE.IcosahedronGeometry(0.06, 1))} material={plastic(c, { rough: 0.6 })} position={[0, 0.76 + hash(i + k * 3) * 0.08, 0]} castShadow />
            </group>
          ))}
        </group>
      );
    })}
    {night ? <pointLight position={[0, 2.2, 0.6]} color="#ffc070" intensity={4} distance={6} decay={2} /> : null}
  </group>
);
/** a bench and two flower pots in front of Grandma's house */
export const Bench: React.FC = () => (
  <group position={BENCH} rotation={[0, Math.PI, 0]}>
    <B s={[1.6, 0.06, 0.45]} p={[0, 0.46, 0]} c="#8a5a32" />
    <B s={[1.6, 0.4, 0.05]} p={[0, 0.72, -0.22]} c="#8a5a32" r={[-0.12, 0, 0]} />
    {[-0.7, 0.7].map((x) => (
      <B key={x} s={[0.08, 0.46, 0.4]} p={[x, 0.23, 0]} c="#3a3a3e" />
    ))}
    {[-1.25, 1.25].map((x, i) => (
      <group key={x} position={[x, 0, -0.1]}>
        <mesh geometry={geoOf("pot", () => new THREE.CylinderGeometry(0.2, 0.15, 0.36, 14))} material={plastic("#b8603a", { rough: 0.7 })} position={[0, 0.18, 0]} castShadow />
        {Array.from({ length: 5 }, (_, k) => (
          <mesh key={k} geometry={geoOf("potBloom", () => new THREE.IcosahedronGeometry(0.08, 1))} material={plastic(i ? "#f4d040" : "#e84a8a", { rough: 0.6 })} position={[(hash(k + i * 9) - 0.5) * 0.25, 0.45 + hash(k * 3) * 0.1, (hash(k * 5 + i) - 0.5) * 0.25]} castShadow />
        ))}
      </group>
    ))}
  </group>
);
/** the bus stop: a glass shelter with a bench and a sign */
export const BusStop: React.FC = () => (
  <group position={BUS_STOP} rotation={[0, Math.PI, 0]}>
    <B s={[2.6, 0.08, 1.2]} p={[0, 2.4, 0.1]} c="#3a4a5a" />
    {[-1.25, 1.25].map((x) => (
      <B key={x} s={[0.08, 2.4, 0.08]} p={[x, 1.2, -0.4]} c="#3a4a5a" />
    ))}
    <mesh geometry={rbox(2.5, 1.9, 0.04, 0.01)} material={plastic("#cfe4f0", { rough: 0.05, transparent: true, opacity: 0.25 })} position={[0, 1.25, -0.45]} />
    <B s={[1.8, 0.06, 0.36]} p={[0, 0.48, -0.2]} c="#8a6a4a" />
    <B s={[0.08, 2.8, 0.08]} p={[1.6, 1.4, 0.4]} c="#5a5a60" />
    <mesh geometry={geoOf("busSign", () => new THREE.CircleGeometry(0.32, 24))} position={[1.6, 2.8, 0.45]}>
      <meshStandardMaterial map={textTex("busSignT", ["BUS"], { w: 256, h: 256, bg: "#2a6ad8", fg: "#ffffff" })} roughness={0.5} />
    </mesh>
  </group>
);
/** the bus (a city bus, cream and teal, windows down both sides) pointing +x, origin at the ground centre */
export const Bus: React.FC<{ p: V3; night?: boolean }> = ({ p, night = false }) => (
  <group position={p}>
    <B s={[9.0, 2.6, 2.5]} p={[0, 1.65, 0]} c="#f0ead8" />
    <B s={[9.04, 0.5, 2.54]} p={[0, 0.65, 0]} c="#2a8a8a" />
    {[-1, 1].map((s) => (
      <mesh key={s} geometry={rbox(8.0, 0.95, 0.04, 0.02)} material={plastic("#203040", { rough: 0.1, emissive: night ? "#ffd8a0" : undefined, ei: night ? 0.5 : undefined })} position={[-0.3, 2.15, s * 1.26]} />
    ))}
    <mesh geometry={rbox(0.04, 1.3, 2.2, 0.02)} material={plastic("#203040", { rough: 0.1 })} position={[4.51, 2.0, 0]} />
    {[-3.2, 3.0].map((x) =>
      [-1, 1].map((s) => (
        <mesh key={`${x}${s}`} geometry={geoOf("busWheel", () => new THREE.CylinderGeometry(0.48, 0.48, 0.3, 18))} material={plastic("#1a1a1e", { rough: 0.8 })} position={[x, 0.48, s * 1.12]} rotation={[Math.PI / 2, 0, 0]} />
      )),
    )}
  </group>
);
/** the truck: a dark box truck, every light off, pointing +x */
export const Truck: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <B s={[4.6, 2.7, 2.4]} p={[-1.1, 1.75, 0]} c="#262a34" />
    <B s={[1.9, 2.0, 2.3]} p={[2.25, 1.4, 0]} c="#1e222a" />
    <mesh geometry={rbox(0.04, 0.9, 2.0, 0.02)} material={plastic("#0a0c10", { rough: 0.08 })} position={[3.21, 1.85, 0]} />
    <B s={[0.1, 0.35, 2.3]} p={[3.22, 0.7, 0]} c="#3a3e46" />
    {[-1, 1].map((s) => (
      <B key={s} s={[0.06, 0.22, 0.32]} p={[3.22, 1.0, s * 0.9]} c="#4a4e56" />
    ))}
    {[-2.6, -1.4, 2.2].map((x) =>
      [-1, 1].map((s) => (
        <mesh key={`${x}${s}`} geometry={geoOf("truckWheel", () => new THREE.CylinderGeometry(0.5, 0.5, 0.34, 18))} material={plastic("#141416", { rough: 0.8 })} position={[x, 0.5, s * 1.1]} rotation={[Math.PI / 2, 0, 0]} />
      )),
    )}
  </group>
);
export const Lamps: React.FC<{ night: boolean }> = ({ night }) => (
  <>
    {LAMPS.map((p, i) => (
      <StreetLamp key={i} p={p} night={night} />
    ))}
  </>
);
/** the market on the plaza: four stalls (fruit, bread, fish, cloth) */
export const Market: React.FC<{ night: boolean }> = ({ night }) => (
  <>
    {[[MARKET[0] - 3, 0], [MARKET[0] + 3, 1], [MARKET[0] - 3, 2], [MARKET[0] + 3, 3]].map(([x, i]) => (
      <Stall key={i} p={[x, 0, MARKET[2] + (i >= 2 ? 4.5 : 0)]} yaw={Math.PI} c={["#d02a2a", "#2a6ad8", "#e8a020", "#3a9a5a"][i]} night={night} seed={i} />
    ))}
    {/* apples on the first stall */}
    {Array.from({ length: 9 }, (_, i) => (
      <mesh key={i} geometry={geoOf("apple", () => new THREE.SphereGeometry(0.07, 12, 8))} material={plastic(i % 3 ? "#c8282a" : "#8ab83a", { rough: 0.35 })} position={[MARKET[0] - 3.8 + (i % 5) * 0.2, 1.0, MARKET[2] - 0.15 - Math.floor(i / 5) * 0.16]} />
    ))}
  </>
);

// ------------------------------------------------------------------ Kai's bedroom
export const BR = { x0: -2.3, x1: 2.3, z0: -2.3, z1: 2.3, h: 2.6, bed: [-1.45, -0.7] as [number, number], bedH: 0.55, mirror: [2.27, 1.45, 0.55] as V3, mirrorW: 0.62, mirrorH: 1.25, door: [0.9, 2.3] as [number, number] };
const wallpaperTex = (mom: boolean) =>
  canvasTexture(`wallpaper|${mom}`, 256, 256, (g, W, H) => {
    g.fillStyle = mom ? "#e8dcd0" : "#c8d8e4";
    g.fillRect(0, 0, W, H);
    g.fillStyle = mom ? "rgba(200,150,140,0.35)" : "rgba(255,255,255,0.4)";
    for (let y = 0; y < H; y += 32)
      for (let x = (y / 32) % 2 ? 16 : 0; x < W; x += 32) {
        g.beginPath();
        g.arc(x, y, 3, 0, Math.PI * 2);
        g.fill();
      }
  });
const nightWinTex = () =>
  canvasTexture("brNightWin", 256, 256, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, "#060a1e");
    gr.addColorStop(1, "#1a2a5a");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(255,255,255,${0.4 + 0.6 * hash(i * 3)})`;
      g.fillRect(hash(i) * W, hash(i * 7) * H * 0.7, 2, 2);
    }
    g.fillStyle = "#f8f0d0";
    g.beginPath();
    g.arc(W * 0.7, H * 0.28, 20, 0, Math.PI * 2);
    g.fill();
  });
const posterTex = (k: number) =>
  canvasTexture(`poster${k}`, 256, 360, (g, W, H) => {
    g.fillStyle = ["#2a3a7a", "#e8a03a", "#3a8a6a"][k];
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#ffffff";
    if (k === 0) {
      for (let i = 0; i < 30; i++) g.fillRect(hash(i * 5) * W, hash(i * 9) * H, 3, 3);
      g.fillStyle = "#e8c040";
      g.beginPath();
      g.arc(W / 2, H * 0.55, 60, 0, Math.PI * 2);
      g.fill();
    } else if (k === 1) {
      g.beginPath();
      g.moveTo(W * 0.2, H * 0.8);
      g.lineTo(W * 0.5, H * 0.2);
      g.lineTo(W * 0.8, H * 0.8);
      g.fill();
    } else {
      g.fillRect(W * 0.2, H * 0.3, W * 0.6, H * 0.4);
    }
  });
export const Bedroom: React.FC<{ lamp?: number; mom?: boolean; noMirror?: boolean }> = ({ lamp = 1, mom = false, noMirror = false }) => {
  const { x0, x1, z0, z1, h } = BR;
  const wall = plastic("#ffffff", { rough: 0.9, map: wallpaperTex(mom) });
  const blanket = mom ? "#c88a8a" : "#3a5a9a";
  return (
    <group>
      {/* floor, walls, ceiling */}
      <mesh geometry={geoOf("brFloor", () => new THREE.PlaneGeometry(x1 - x0, z1 - z0))} material={plastic("#9a6a42", { rough: 0.7 })} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      <mesh geometry={geoOf("brWallZ", () => new THREE.PlaneGeometry(x1 - x0, h))} material={wall} position={[0, h / 2, z0]} receiveShadow />
      <mesh geometry={geoOf("brWallZ", () => new THREE.PlaneGeometry(x1 - x0, h))} material={wall} position={[0, h / 2, z1]} rotation={[0, Math.PI, 0]} receiveShadow />
      <mesh geometry={geoOf("brWallX", () => new THREE.PlaneGeometry(z1 - z0, h))} material={wall} position={[x0, h / 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow />
      <mesh geometry={geoOf("brWallX", () => new THREE.PlaneGeometry(z1 - z0, h))} material={wall} position={[x1, h / 2, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow />
      <mesh geometry={geoOf("brCeil", () => new THREE.PlaneGeometry(x1 - x0, z1 - z0))} material={plastic("#f4f0e8", { rough: 0.9 })} position={[0, h, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <B s={[x1 - x0, 0.1, 0.03]} p={[0, 0.05, z0 + 0.02]} c="#f4f0e8" />
      <B s={[0.03, 0.1, z1 - z0]} p={[x1 - 0.02, 0.05, 0]} c="#f4f0e8" />
      <B s={[0.03, 0.1, z1 - z0]} p={[x0 + 0.02, 0.05, 0]} c="#f4f0e8" />
      {/* a rug */}
      <mesh geometry={geoOf("rug", () => new THREE.CircleGeometry(0.9, 32))} material={plastic(mom ? "#d8c0a8" : "#e8c860", { rough: 0.95 })} rotation={[-Math.PI / 2, 0, 0]} position={[0.3, 0.005, 0.2]} receiveShadow />
      {/* the window at -z, the night outside, curtains */}
      <mesh geometry={geoOf("brWin", () => new THREE.PlaneGeometry(1.1, 1.0))} position={[0.4, 1.55, z0 + 0.012]}>
        <meshStandardMaterial map={nightWinTex()} emissive="#ffffff" emissiveMap={nightWinTex()} emissiveIntensity={0.55} roughness={0.3} />
      </mesh>
      <B s={[1.24, 0.08, 0.08]} p={[0.4, 2.08, z0 + 0.05]} c="#f4f0e8" />
      <B s={[1.24, 0.08, 0.08]} p={[0.4, 1.02, z0 + 0.05]} c="#f4f0e8" />
      <B s={[0.05, 1.0, 0.05]} p={[0.4, 1.55, z0 + 0.04]} c="#f4f0e8" />
      {[-1, 1].map((s) => (
        <B key={s} s={[0.32, 1.5, 0.06]} p={[0.4 + s * 0.78, 1.45, z0 + 0.09]} c={mom ? "#c8a0a0" : "#5a7ab8"} rough={0.9} />
      ))}
      {/* the bed */}
      <group position={[BR.bed[0], 0, BR.bed[1]]}>
        <B s={[1.1, 0.34, 2.05]} p={[0, 0.17, 0]} c="#7a5232" />
        <B s={[1.04, 0.16, 1.98]} p={[0, 0.42, 0]} c="#f4f2ee" />
        <B s={[1.08, 0.1, 1.4]} p={[0, 0.52, 0.3]} c={blanket} rough={0.95} />
        <B s={[0.7, 0.14, 0.38]} p={[0, 0.57, -0.72]} c="#ffffff" rough={0.95} />
        <B s={[1.1, 0.9, 0.08]} p={[0, 0.45, -1.0]} c="#6a4228" />
      </group>
      {/* the nightstand and its lamp */}
      <group position={[x0 + 0.3, 0, BR.bed[1] - 1.2]}>
        <B s={[0.45, 0.55, 0.4]} p={[0, 0.27, 0]} c="#8a5a32" />
        <mesh geometry={geoOf("lampBase", () => new THREE.CylinderGeometry(0.05, 0.08, 0.3, 12))} material={plastic("#e8d8b8", { rough: 0.5 })} position={[0, 0.7, 0]} />
        <mesh geometry={geoOf("lampShade", () => new THREE.CylinderGeometry(0.12, 0.18, 0.2, 16, 1, true))} material={plastic("#fff0d0", { rough: 0.6, emissive: "#ffc070", ei: 1.6 * lamp, side: THREE.DoubleSide })} position={[0, 0.92, 0]} />
        {lamp > 0.02 ? <pointLight position={[0, 0.95, 0.15]} color="#ffb868" intensity={3.2 * lamp} distance={6} decay={2} castShadow={false} /> : null}
        {lamp > 0.02 ? <Glow p={[0, 0.92, 0]} s={0.9} c="#ffb860" op={0.5 * lamp} /> : null}
      </group>
      {/* the desk, the chair, posters (Kai's room only) */}
      {mom ? null : (
        <>
          <group position={[1.4, 0, z0 + 0.4]}>
            <B s={[1.2, 0.05, 0.6]} p={[0, 0.74, 0]} c="#c89a6a" />
            {[-0.55, 0.55].map((x) => (
              <B key={x} s={[0.05, 0.74, 0.55]} p={[x, 0.37, 0]} c="#c89a6a" />
            ))}
            <B s={[0.3, 0.22, 0.2]} p={[-0.3, 0.88, 0]} c="#3a6ad8" />
            <B s={[0.24, 0.04, 0.32]} p={[0.25, 0.79, 0.05]} c="#e8e8e8" />
          </group>
          {[0, 1, 2].map((k) => (
            <mesh key={k} geometry={geoOf("poster", () => new THREE.PlaneGeometry(0.42, 0.6))} position={[x0 + 0.012, 1.65, -0.2 + k * 0.62]} rotation={[0, Math.PI / 2, 0]}>
              <meshStandardMaterial map={posterTex(k)} roughness={0.8} />
            </mesh>
          ))}
        </>
      )}
      {/* the mirror on the +x wall: a wooden frame round a silvery glass */}
      <group position={BR.mirror} rotation={[0, -Math.PI / 2, 0]} visible={!noMirror}>
        <B s={[BR.mirrorW + 0.12, BR.mirrorH + 0.12, 0.05]} p={[0, 0, 0.0]} c="#8a5a32" />
        <mesh geometry={geoOf("mirGlass", () => new THREE.PlaneGeometry(BR.mirrorW, BR.mirrorH))} material={plastic("#b8c8d8", { rough: 0.05, emissive: "#20283a", ei: 0.4 })} position={[0, 0, 0.03]} />
      </group>
      {/* the door at +z */}
      <B s={[0.9, 2.05, 0.05]} p={[BR.door[0], 1.03, z1 - 0.03]} c="#f0e8d8" />
      <mesh geometry={geoOf("knob", () => new THREE.SphereGeometry(0.04, 10, 8))} material={plastic("#d8b040", { rough: 0.3 })} position={[BR.door[0] - 0.33, 1.0, z1 - 0.07]} />
    </group>
  );
};
