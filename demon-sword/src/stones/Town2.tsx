// The town of "The Lie Stones" (our own design): an old river town in the hills. A cobblestone street along x at z 14
// (10.8..17.2, pavements either side), two- and three-storey plaster and stone houses with gabled tile roofs, wooden
// shutters, flower boxes and chimneys (lit windows at night) facing it from the south (fronts at z 19.5) and from the
// north beside the school; the red-brick school with its gravel yard round the origin (front at z -12, the yard wall
// and gate at z 9.5); a stone clock tower closing the street to the east; oaks along the north pavement; iron lamps;
// mountains all round. Dad's garage (x 15) and their front steps (x -3) are drawn by Sets.tsx in front of houses here.
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic, rbox } from "../blocky/mat";
import { hash } from "../blocky/motion";
import type { V3 } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { MountainRing } from "../comet/World";
import { Glow } from "../goodbye/Fog";
import { groundTex } from "../sword/Sets";
import { B } from "../text/Sets";

export const ST2 = { z: 14, w: 6.4, x0: -70, x1: 70, south: 19.5, north: 8.6 };
export const SCH2 = { x0: -14, x1: 14, front: -12, back: -21, h: 7.8, yardZ: 9.5, gateX: 3.2 };
export const TOWER2: V3 = [56, 0, 14];

// ------------------------------------------------------------------ textures
const cobbleTex = () => {
  const t = canvasTexture("cobble2", 512, 512, (g, W, H) => {
    g.fillStyle = "#4a4640";
    g.fillRect(0, 0, W, H);
    const rows = 16;
    for (let r = 0; r < rows; r++) {
      const y = (r + 0.5) * (H / rows);
      let x = (r % 2) * 14;
      let k = 0;
      while (x < W + 30) {
        const w = 22 + 14 * hash(r * 31 + k * 7);
        const v = 120 + Math.floor(50 * hash(r * 13 + k * 3));
        g.fillStyle = `rgb(${v},${v - 6},${v - 14})`;
        g.beginPath();
        g.ellipse(x + w / 2, y, w / 2 - 2, H / rows / 2 - 2, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "rgba(255,255,255,0.08)";
        g.beginPath();
        g.ellipse(x + w / 2 - 3, y - 3, w / 3, H / rows / 4, 0, 0, Math.PI * 2);
        g.fill();
        x += w;
        k++;
      }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(28, 3);
  return t;
};
const paveTex = () => {
  const t = canvasTexture("pave2", 256, 256, (g, W, H) => {
    g.fillStyle = "#a8a49a";
    g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 64)
      for (let x = 0; x < W; x += 64) {
        const v = 160 + Math.floor(30 * hash(x * 3 + y));
        g.fillStyle = `rgb(${v},${v - 3},${v - 10})`;
        g.fillRect(x + 2, y + 2, 60, 60);
      }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(40, 1);
  return t;
};
export const brickTex = (key: string, base: string) =>
  canvasTexture(`brick2|${key}`, 256, 256, (g, W, H) => {
    g.fillStyle = "#d8d0c4";
    g.fillRect(0, 0, W, H);
    const bh = 16, bw = 40;
    const c = new THREE.Color(base);
    for (let r = 0; r < H / bh; r++)
      for (let k = -1; k < W / bw + 1; k++) {
        const x = k * bw + (r % 2) * (bw / 2);
        const j = 0.85 + 0.3 * hash(r * 17 + k * 5);
        g.fillStyle = `rgb(${Math.min(255, c.r * 255 * j)},${Math.min(255, c.g * 255 * j)},${Math.min(255, c.b * 255 * j)})`;
        g.fillRect(x + 1, r * bh + 1, bw - 2, bh - 2);
      }
  });
const plaster2 = (key: string, base: string) =>
  canvasTexture(`plaster2|${key}`, 256, 256, (g, W, H) => {
    g.fillStyle = base;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 3000; i++) {
      const v = hash(i * 1.7);
      g.fillStyle = v > 0.5 ? `rgba(255,255,255,${0.05 * v})` : `rgba(0,0,0,${0.06 * (1 - v)})`;
      g.fillRect(hash(i * 3.1) * W, hash(i * 5.3) * H, 2, 2);
    }
    // weathering at the foot
    const gr = g.createLinearGradient(0, H * 0.75, 0, H);
    gr.addColorStop(0, "rgba(60,50,40,0)");
    gr.addColorStop(1, "rgba(60,50,40,0.18)");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
  });
const stoneWallTex = () =>
  canvasTexture("stoneWall2", 256, 256, (g, W, H) => {
    g.fillStyle = "#8a8478";
    g.fillRect(0, 0, W, H);
    let y = 0, r = 0;
    while (y < H) {
      const h = 18 + 10 * hash(r * 3.3);
      let x = -10 * hash(r);
      let k = 0;
      while (x < W) {
        const w = 24 + 26 * hash(r * 11 + k * 7);
        const v = 130 + Math.floor(60 * hash(r * 13 + k * 5));
        g.fillStyle = `rgb(${v},${v - 6},${v - 16})`;
        g.beginPath();
        g.roundRect(x + 1.5, y + 1.5, w - 3, h - 3, 5);
        g.fill();
        x += w;
        k++;
      }
      y += h;
      r++;
    }
  });
const roofTex = (key: string, base: string) =>
  canvasTexture(`roof2|${key}`, 256, 256, (g, W, H) => {
    g.fillStyle = base;
    g.fillRect(0, 0, W, H);
    const c = new THREE.Color(base);
    for (let r = 0; r < 16; r++)
      for (let k = 0; k < 10; k++) {
        const j = 0.8 + 0.35 * hash(r * 7 + k * 13);
        g.fillStyle = `rgb(${Math.min(255, c.r * 255 * j)},${Math.min(255, c.g * 255 * j)},${Math.min(255, c.b * 255 * j)})`;
        g.beginPath();
        g.roundRect(k * 26 + (r % 2) * 13 - 13, r * 16, 24, 15, [0, 0, 8, 8]);
        g.fill();
        g.fillStyle = "rgba(0,0,0,0.25)";
        g.fillRect(k * 26 + (r % 2) * 13 - 13, r * 16 + 13, 24, 2);
      }
  });
const winTex = (lit: boolean) =>
  canvasTexture(`win2|${lit}`, 128, 160, (g, W, H) => {
    if (lit) {
      const gr = g.createRadialGradient(W / 2, H * 0.6, 10, W / 2, H * 0.6, H);
      gr.addColorStop(0, "#ffe2a8");
      gr.addColorStop(1, "#d8903a");
      g.fillStyle = gr;
    } else {
      const gr = g.createLinearGradient(0, 0, W, H);
      gr.addColorStop(0, "#9ab8d0");
      gr.addColorStop(0.5, "#4a6278");
      gr.addColorStop(1, "#2a3a4a");
      g.fillStyle = gr;
    }
    g.fillRect(0, 0, W, H);
    // a curtain at each side, the glazing bars
    g.fillStyle = lit ? "rgba(255,240,220,0.55)" : "rgba(240,236,226,0.75)";
    g.fillRect(4, 4, 22, H - 8);
    g.fillRect(W - 26, 4, 22, H - 8);
    g.fillStyle = "#f4f0e6";
    g.fillRect(W / 2 - 3, 0, 6, H);
    g.fillRect(0, H / 2 - 3, W, 6);
  });

// ------------------------------------------------------------------ a town house
const WALLS = ["#ece2cc", "#e4c890", "#c8d4b8", "#e8b8a0", "#f2ece0", "#d8c8b0", "#b8c8d4"];
const ROOFS = ["#8a3a2a", "#6a3a30", "#4a4a52", "#9a4a32", "#5a3a30"];
const SHUT = ["#3a5a3a", "#2a4a6a", "#6a3a2a", "#4a6a7a", "#7a5a3a"];
const FLOWERS = ["#e83a4a", "#f4c040", "#e86aa8", "#f4f0f0", "#a85ad8"];
export const roofGeo = (w: number, d: number, rh: number) =>
  geoOf(`roof2|${w.toFixed(1)}|${d.toFixed(1)}|${rh.toFixed(1)}`, () => {
    const sh = new THREE.Shape();
    sh.moveTo(-d / 2 - 0.45, -0.05);
    sh.lineTo(0, rh);
    sh.lineTo(d / 2 + 0.45, -0.05);
    sh.lineTo(d / 2 + 0.45, -0.2);
    sh.lineTo(0, rh - 0.16);
    sh.lineTo(-d / 2 - 0.45, -0.2);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: w + 0.5, bevelEnabled: false });
    g.translate(0, 0, -(w + 0.5) / 2);
    g.rotateY(Math.PI / 2);
    return g;
  });
const gableGeo = (d: number, rh: number) =>
  geoOf(`gable2|${d.toFixed(1)}|${rh.toFixed(1)}`, () => {
    const sh = new THREE.Shape();
    sh.moveTo(-d / 2, 0);
    sh.lineTo(0, rh);
    sh.lineTo(d / 2, 0);
    sh.closePath();
    const g = new THREE.ShapeGeometry(sh);
    return g;
  });
/** a town house: x, the front at z (face = +1: the front looks +z), w wide; floors 2 or 3 */
export const TownHouse: React.FC<{ x: number; z: number; face: 1 | -1; seed: number; night: boolean; w?: number; floors?: number; door?: boolean; stone?: boolean }> = ({ x, z, face, seed, night, w = 6.2, floors = 2, door = true, stone }) => {
  const d = 6.5, fh = 2.9, h = floors * fh + 0.4, rh = 2.1 + 0.6 * hash(seed * 2.3);
  const isStone = stone ?? hash(seed * 5.1) > 0.72;
  const wallCol = WALLS[seed % WALLS.length];
  const wall = isStone ? plastic("#ffffff", { rough: 0.95, map: stoneWallTex() }) : plastic("#ffffff", { rough: 0.92, map: plaster2(wallCol, wallCol) });
  const roofC = ROOFS[(seed * 3) % ROOFS.length];
  const shut = SHUT[(seed * 7) % SHUT.length];
  const cols = w > 6.6 ? 3 : 2;
  const wins: React.ReactNode[] = [];
  for (let f = 0; f < floors; f++)
    for (let c = 0; c < cols; c++) {
      const wx = -w / 2 + (w / (cols + 1)) * (c + 1) + (f === 0 && door && c === 0 ? -0.35 : 0);
      if (f === 0 && door && c === Math.floor(cols / 2) && cols === 3) continue;
      if (f === 0 && door && cols === 2 && c === 0) continue;
      const wy = f * fh + 1.55;
      const lit = night && hash(seed * 11 + f * 5 + c * 3) > 0.35;
      wins.push(
        <group key={`${f}-${c}`} position={[wx, wy, d / 2 + 0.03]}>
          <mesh geometry={rbox(1.06, 1.42, 0.08, 0.02)} material={plastic("#f2ede2", { rough: 0.6 })} position={[0, 0, -0.01]} />
          <mesh geometry={geoOf("win2", () => new THREE.PlaneGeometry(0.88, 1.24))} position={[0, 0, 0.035]}>
            <meshStandardMaterial map={winTex(lit)} emissive={lit ? "#ffb060" : "#000000"} emissiveMap={winTex(lit)} emissiveIntensity={lit ? 1.25 : 0} roughness={lit ? 0.6 : 0.15} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} geometry={rbox(0.46, 1.38, 0.05, 0.02)} material={plastic(shut, { rough: 0.7 })} position={[s * 0.78, 0, 0.02]} />
          ))}
          <B s={[1.2, 0.08, 0.22]} p={[0, -0.74, 0.08]} c="#e8e2d4" />
          {f > 0 || !door ? (
            <group position={[0, -0.66, 0.18]}>
              <B s={[1.0, 0.16, 0.2]} p={[0, 0, 0]} c="#7a4a2a" />
              {Array.from({ length: 5 }, (_, k) => (
                <mesh key={k} geometry={geoOf("box2bloom", () => new THREE.IcosahedronGeometry(0.075, 1))} material={plastic(FLOWERS[(seed + k + f) % FLOWERS.length], { rough: 0.7 })} position={[-0.36 + k * 0.18, 0.14 + 0.04 * hash(seed + k), 0]} />
              ))}
            </group>
          ) : null}
          {lit ? <Glow p={[0, 0, 0.25]} s={1.3} c="#ffb060" op={0.22} /> : null}
        </group>,
      );
    }
  const doorX = cols === 3 ? 0 : -w / 2 + w / 3;
  return (
    <group position={[x, 0, z - (face * d) / 2]} rotation={[0, face > 0 ? 0 : Math.PI, 0]}>
      <mesh geometry={rbox(w, h, d, 0.04)} material={wall} position={[0, h / 2, 0]} castShadow receiveShadow />
      {/* a stone plinth, a string course between the floors, the eaves */}
      <B s={[w + 0.06, 0.5, d + 0.06]} p={[0, 0.25, 0]} c="#8a847a" rough={0.95} />
      {Array.from({ length: floors - 1 }, (_, f) => (
        <B key={f} s={[w + 0.06, 0.12, d + 0.06]} p={[0, (f + 1) * fh + 0.2, 0]} c="#d8d0c0" />
      ))}
      <mesh geometry={roofGeo(w, d, rh)} material={plastic("#ffffff", { rough: 0.7, map: roofTex(roofC, roofC) })} position={[0, h, 0]} castShadow receiveShadow />
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={gableGeo(d, rh)} material={wall} position={[s * (w / 2 - 0.01), h, 0]} rotation={[0, (s * Math.PI) / 2, 0]} />
      ))}
      <B s={[0.7, 1.5, 0.7]} p={[w / 2 - 1.0, h + rh * 0.55, -d / 4]} c="#8a6a5a" />
      <B s={[0.82, 0.14, 0.82]} p={[w / 2 - 1.0, h + rh * 0.55 + 0.78, -d / 4]} c="#5a4a40" />
      {door ? (
        <group position={[doorX, 0, d / 2 + 0.03]}>
          <mesh geometry={rbox(1.1, 2.2, 0.08, 0.02)} material={plastic("#5a3a22", { rough: 0.6 })} position={[0, 1.6, 0]} />
          <mesh geometry={rbox(1.3, 0.12, 0.5, 0.02)} material={plastic("#3a3a40", { rough: 0.5 })} position={[0, 2.85, 0.2]} />
          <mesh geometry={geoOf("knob2", () => new THREE.SphereGeometry(0.04, 10, 8))} material={plastic("#d8b040", { rough: 0.3 })} position={[0.38, 1.55, 0.06]} />
          {night ? <Glow p={[0, 2.7, 0.35]} s={0.8} c="#ffc070" op={0.5} /> : null}
        </group>
      ) : null}
      {wins}
      <Blob p={[0, 0, d / 2 + 0.2]} sx={w} sz={0.9} op={0.45} />
    </group>
  );
};

// ------------------------------------------------------------------ the school, the tower, trees
const School: React.FC<{ night: boolean }> = ({ night }) => {
  const { x0, x1, front, back, h } = SCH2;
  const w = x1 - x0, d = front - back;
  const brick = plastic("#ffffff", { rough: 0.9, map: brickTex("school", "#a84a34") });
  const wins: React.ReactNode[] = [];
  for (let f = 0; f < 2; f++)
    for (let i = 0; i < 9; i++) {
      const x = x0 + 1.6 + i * ((w - 3.2) / 8);
      if (f === 0 && Math.abs(x) < 1.5) continue;
      const lit = night && hash(i * 3 + f) > 0.6;
      wins.push(
        <group key={`${f}-${i}`} position={[x, 1.9 + f * 3.4, front + 0.04]}>
          <mesh geometry={rbox(1.5, 2.1, 0.08, 0.02)} material={plastic("#f0ece2", { rough: 0.6 })} />
          <mesh geometry={geoOf("schWin", () => new THREE.PlaneGeometry(1.3, 1.9))} position={[0, 0, 0.05]}>
            <meshStandardMaterial map={winTex(lit)} emissive={lit ? "#ffb060" : "#000000"} emissiveMap={winTex(lit)} emissiveIntensity={lit ? 1 : 0} roughness={0.2} />
          </mesh>
        </group>,
      );
    }
  return (
    <group>
      <mesh geometry={rbox(w, h, d, 0.05)} material={brick} position={[(x0 + x1) / 2, h / 2, (front + back) / 2]} castShadow receiveShadow />
      <mesh geometry={roofGeo(w, d, 3.2)} material={plastic("#ffffff", { rough: 0.7, map: roofTex("school", "#4a4a52") })} position={[(x0 + x1) / 2, h, (front + back) / 2]} castShadow />
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={gableGeo(d, 3.2)} material={brick} position={[(x0 + x1) / 2 + s * (w / 2 - 0.01), h, (front + back) / 2]} rotation={[0, (s * Math.PI) / 2, 0]} />
      ))}
      {/* the entrance with steps and a pediment, a little bell turret */}
      <B s={[3.2, 3.4, 0.6]} p={[0, 1.7, front + 0.3]} c="#e8e0d0" />
      <B s={[2.0, 2.6, 0.1]} p={[0, 1.3, front + 0.62]} c="#4a3220" />
      <B s={[4.0, 0.3, 1.4]} p={[0, 0.15, front + 0.9]} c="#b8b0a4" />
      <B s={[1.6, 2.4, 1.6]} p={[0, h + 3.4, (front + back) / 2]} c="#e8e0d0" />
      <mesh geometry={geoOf("turretCap", () => new THREE.ConeGeometry(1.3, 1.8, 4))} material={plastic("#4a4a52", { rough: 0.6 })} position={[0, h + 5.5, (front + back) / 2]} rotation={[0, Math.PI / 4, 0]} castShadow />
      {wins}
    </group>
  );
};
const yardTex = () => groundTex("yard2", "#c8b89a", "#b4a486", 18);
const grassTex2 = () => groundTex("grass2", "#5a8a3e", "#74a04c", 16);
const Yard: React.FC = () => {
  const { yardZ, gateX } = SCH2;
  return (
    <group>
      <mesh geometry={geoOf("yard2", () => new THREE.PlaneGeometry(34, yardZ - SCH2.front))} material={plastic("#ffffff", { rough: 0.95, map: yardTex() })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, (yardZ + SCH2.front) / 2]} receiveShadow />
      {/* the low brick wall along the street with the gate, iron railings on top */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={rbox(17 - gateX, 0.9, 0.4, 0.03)} material={plastic("#ffffff", { rough: 0.9, map: brickTex("yardwall", "#9a4a34") })} position={[s * (gateX + (17 - gateX) / 2), 0.45, yardZ]} castShadow receiveShadow />
          <B s={[0.7, 2.0, 0.7]} p={[s * gateX, 1.0, yardZ]} c="#b8b0a4" />
          {Array.from({ length: 14 }, (_, i) => (
            <mesh key={i} geometry={geoOf("rail2", () => new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6))} material={plastic("#222428", { rough: 0.4 })} position={[s * (gateX + 0.6 + i * 0.95), 1.3, yardZ]} />
          ))}
        </group>
      ))}
    </group>
  );
};
const ClockTower: React.FC<{ night: boolean }> = ({ night }) => {
  const [x, , z] = TOWER2;
  const stone = plastic("#ffffff", { rough: 0.95, map: stoneWallTex() });
  return (
    <group position={[x, 0, z]}>
      <mesh geometry={rbox(5, 16, 5, 0.06)} material={stone} position={[0, 8, 0]} castShadow receiveShadow />
      <B s={[5.4, 0.4, 5.4]} p={[0, 16.2, 0]} c="#b8b0a4" />
      <mesh geometry={geoOf("towerSpire", () => new THREE.ConeGeometry(3.6, 6, 4))} material={plastic("#3a4a52", { rough: 0.5 })} position={[0, 19.4, 0]} rotation={[0, Math.PI / 4, 0]} castShadow />
      {[0, 1, 2, 3].map((k) => (
        <group key={k} rotation={[0, (k * Math.PI) / 2, 0]}>
          <mesh geometry={geoOf("clockFace", () => new THREE.CircleGeometry(1.3, 32))} material={plastic("#f4f0e4", { rough: 0.4, emissive: night ? "#ffe0a0" : undefined, ei: night ? 0.8 : undefined })} position={[0, 13.4, 2.52]} />
          <mesh geometry={rbox(0.08, 0.9, 0.04, 0.02)} material={plastic("#1a1a1e", { rough: 0.5 })} position={[0.15, 13.6, 2.56]} rotation={[0, 0, -0.5]} />
          <mesh geometry={rbox(0.07, 0.65, 0.04, 0.02)} material={plastic("#1a1a1e", { rough: 0.5 })} position={[-0.2, 13.35, 2.57]} rotation={[0, 0, 2.2]} />
          <B s={[1.2, 2.2, 0.1]} p={[0, 4, 2.52]} c="#3a2a1e" />
        </group>
      ))}
    </group>
  );
};
const Oak2: React.FC<{ p: V3; s?: number; seed: number }> = ({ p, s = 1, seed }) => (
  <group position={p} scale={s}>
    <mesh geometry={geoOf("oak2Trunk", () => new THREE.CylinderGeometry(0.2, 0.32, 3.0, 8))} material={plastic("#4e3a28", { rough: 0.9 })} position={[0, 1.5, 0]} castShadow />
    {Array.from({ length: 6 }, (_, k) => (
      <mesh key={k} geometry={geoOf("oak2Blob", () => new THREE.IcosahedronGeometry(1.2, 1))} material={plastic(k % 2 ? "#4a7a36" : "#3e6c2e", { rough: 0.85, flat: true })} position={[(hash(seed + k) - 0.5) * 2.0, 3.6 + hash(seed * 3 + k) * 1.2, (hash(seed * 5 + k) - 0.5) * 2.0]} scale={0.85 + 0.45 * hash(seed + k * 7)} castShadow />
    ))}
  </group>
);

// ------------------------------------------------------------------ lots
type Lot2 = { x: number; z: number; face: 1 | -1; seed: number; w: number; floors: number; door: boolean };
let LOTS2: Lot2[] | null = null;
export const lots2 = (): Lot2[] => {
  if (LOTS2) return LOTS2;
  const out: Lot2[] = [];
  let s = 1;
  // the south side of the street: one continuous row (the garage's house at x 15, their house at x -3)
  for (const x of [-51, -44.5, -38, -31.5, -25, -18.5, -12, -3, 4.2, 9.6, 15, 21.8, 28.4, 35, 41.6, 48]) out.push({ x, z: ST2.south, face: -1, seed: s++, w: x === -3 ? 7.0 : x === 9.6 ? 4.2 : 6.2 + 0.4 * hash(x), floors: hash(x * 1.7) > 0.6 ? 3 : 2, door: true });
  // the north side, beside the school yard
  for (const x of [-52, -45.5, -39, -32.5, -26, -19.5, 19.5, 26, 32.5, 39, 45.5]) out.push({ x, z: ST2.north, face: 1, seed: s++, w: 6.2 + 0.4 * hash(x * 3), floors: hash(x * 2.3) > 0.55 ? 3 : 2, door: true });
  // a second row behind, seen over the roofs
  for (let x = -54; x <= 54; x += 7.5) out.push({ x, z: ST2.south + 9, face: -1, seed: s++, w: 6.6, floors: 3, door: false });
  LOTS2 = out;
  return out;
};
export const OAKS2: V3[] = [-34, -24, 18, 30, 42].map((x) => [x, 0, 10.0] as V3);

export const Town2: React.FC<{ night: boolean }> = ({ night }) => {
  const W = ST2.x1 - ST2.x0;
  return (
    <group>
      <mesh geometry={geoOf("town2Ground", () => new THREE.PlaneGeometry(400, 400))} material={plastic("#ffffff", { rough: 0.95, map: grassTex2() })} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow />
      <mesh geometry={geoOf("street2", () => new THREE.PlaneGeometry(W, ST2.w))} material={plastic("#ffffff", { rough: night ? 0.55 : 0.85, map: cobbleTex() })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, ST2.z]} receiveShadow />
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={geoOf("pave2", () => new THREE.PlaneGeometry(W, 2.3))} material={plastic("#ffffff", { rough: 0.9, map: paveTex() })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, ST2.z + s * (ST2.w / 2 + 1.15)]} receiveShadow />
          <B s={[W, 0.12, 0.18]} p={[0, 0.02, ST2.z + s * (ST2.w / 2 + 0.05)]} c="#b8b4ac" cast={false} />
        </group>
      ))}
      <School night={night} />
      <Yard />
      <ClockTower night={night} />
      {lots2().map((l, i) => (
        <TownHouse key={i} x={l.x} z={l.z} face={l.face} seed={l.seed} night={night} w={l.w} floors={l.floors} door={l.door} />
      ))}
      {OAKS2.map((p, i) => (
        <Oak2 key={i} p={p} seed={i * 7 + 3} s={0.95 + 0.2 * hash(i)} />
      ))}
      <MountainRing night={night} />
    </group>
  );
};
