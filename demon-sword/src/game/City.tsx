// The town of "The Game Town" (our own design): a lively small city, bigger than the earlier towns.
//   Main Street   a two-lane road along x at z 0 (|z| < 5: lanes + parking strips), wide sidewalks (5..8.5) with trees in
//                 grates, benches, bins and lamps; three- and four-storey shop buildings on both sides (fronts at |z| 8.5)
//                 with big shop windows, striped awnings and signs: a bakery, PIZZA, BOOKS, the CINEMA (marquee), ICE CREAM,
//                 a TOY shop, a burger bar, flowers, a bank, a pharmacy; and the old arcade PIXEL PALACE (south side,
//                 x ARC_X), boarded up, its dead neon sign
//   the crossing  a cross street along z at x 34 with zebra crossings and traffic lights
//   the school    Maple Hill School beyond the crossing on the north side: a big three-storey red-brick school with a
//                 white entrance block, columns, the name in big letters, two long wings, a flagpole, a front lawn, a
//                 path, yellow school buses along the curb, a bike rack, trees
//   all round     more blocks and a skyline of taller buildings, then green hills
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic, rbox } from "../blocky/mat";
import { hash } from "../blocky/motion";
import type { V3 } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { Glow } from "../goodbye/Fog";
import { groundTex } from "../sword/Sets";
import { B } from "../text/Sets";
import { Car } from "../stones/Sets";
import { brickTex } from "../stones/Town2";
import { Tree3 } from "../run/Town3";

export const MS = { half: 5, walk: 3.5, front: 8.5, x0: -70, x1: 28 };
export const CROSS_X = 34;
export const ARC_X = 6; // the arcade's door (south side, front at z +8.5)
export const ARC_DOOR: V3 = [ARC_X, 0, MS.front];
export const SCH = { x0: 46, x1: 104, front: -16, back: -34, h: 11.5, door: 75 };
export const SCH_DOOR: V3 = [SCH.door, 0, SCH.front];
export const BUS_Z = -MS.half + 1.3;

// ------------------------------------------------------------------ textures
const asphalt = () => {
  const t = canvasTexture("asphaltG", 512, 512, (g, W, H) => {
    g.fillStyle = "#3a3c40";
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) {
      const v = 46 + Math.floor(48 * hash(i * 1.37));
      g.fillStyle = `rgb(${v},${v + 1},${v + 4})`;
      g.fillRect(hash(i * 2.1) * W, hash(i * 3.7) * H, 2, 2);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(40, 3);
  return t;
};
const pavers = () => {
  const t = canvasTexture("paversG", 256, 256, (g, W, H) => {
    g.fillStyle = "#b8b2a8";
    g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 32)
      for (let x = 0; x < W; x += 64) {
        const v = 170 + Math.floor(34 * hash(x * 3 + y * 7));
        g.fillStyle = `rgb(${v},${v - 4},${v - 12})`;
        g.fillRect(x + ((y / 32) % 2) * 32 + 2, y + 2, 60, 28);
      }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(60, 2);
  return t;
};
const stucco = (key: string, base: string) =>
  canvasTexture(`stuccoG|${key}`, 256, 256, (g, W, H) => {
    g.fillStyle = base;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) {
      const v = hash(i * 1.9);
      g.fillStyle = v > 0.5 ? `rgba(255,255,255,${0.06 * v})` : `rgba(0,0,0,${0.06 * (1 - v)})`;
      g.fillRect(hash(i * 3.3) * W, hash(i * 5.1) * H, 2, 2);
    }
  });
const winG = (lit: boolean) =>
  canvasTexture(`winG|${lit}`, 128, 160, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, W, H);
    if (lit) {
      gr.addColorStop(0, "#ffe8b8");
      gr.addColorStop(1, "#e0a050");
    } else {
      gr.addColorStop(0, "#d0e6f8");
      gr.addColorStop(0.45, "#7094b4");
      gr.addColorStop(1, "#33465a");
    }
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(255,255,255,0.28)";
    g.beginPath();
    g.moveTo(8, H - 8);
    g.lineTo(W * 0.5, 8);
    g.lineTo(W * 0.7, 8);
    g.lineTo(26, H - 8);
    g.fill();
    g.fillStyle = "#f0ece4";
    g.fillRect(W / 2 - 3, 0, 6, H);
  });
/** a shop window: the inside (shelves of colour), glass glare */
const shopWin = (key: string, c: string) =>
  canvasTexture(`shopWin|${key}`, 256, 160, (g, W, H) => {
    g.fillStyle = "#3a3430";
    g.fillRect(0, 0, W, H);
    for (let r = 0; r < 3; r++)
      for (let k = 0; k < 10; k++) {
        g.fillStyle = [c, "#f0e8d8", "#e86a4a", "#4a8ad8", "#f0c040"][(r * 3 + k) % 5];
        g.fillRect(8 + k * 24, 18 + r * 46, 18, 26);
      }
    g.fillStyle = "#6a5a4a";
    for (let r = 0; r < 3; r++) g.fillRect(0, 46 + r * 46, W, 5);
    const gr = g.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, "rgba(255,255,255,0.35)");
    gr.addColorStop(0.4, "rgba(255,255,255,0.05)");
    gr.addColorStop(1, "rgba(255,255,255,0.2)");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
  });
const signTex = (text: string, bg: string, fg: string, font = 64) =>
  canvasTexture(`signG|${text}|${bg}|${fg}`, 512, 128, (g, W, H) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(255,255,255,0.35)";
    g.lineWidth = 6;
    g.strokeRect(6, 6, W - 12, H - 12);
    g.fillStyle = fg;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `bold ${font}px Poppins, sans-serif`;
    g.fillText(text, W / 2, H / 2 + 4);
  });
const awningTex = (a: string, b: string) => {
  const t = canvasTexture(`awnG|${a}|${b}`, 128, 32, (g, W, H) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? a : b;
      g.fillRect(i * 16, 0, 16, H);
    }
  });
  return t;
};

// ------------------------------------------------------------------ a shop building
type Shop = { x: number; side: 1 | -1; w: number; floors: number; name: string; sign: [string, string]; awn?: [string, string]; wall: string; brick?: boolean; seed: number; boarded?: boolean };
const WALLS = ["#c86a4a", "#e8d8b8", "#8aa8b8", "#d8b070", "#a8584a", "#e0c8a8", "#7a9a7a", "#c8a0a0"];
export const SHOPS: Shop[] = (() => {
  const names: [string, string, string, [string, string]][] = [
    ["BAKERY", "#f4e4c0", "#7a3a1a", ["#f4f0e8", "#d84a4a"]], ["PIZZA", "#d83a2a", "#fff4e0", ["#f4f0e8", "#2a8a3a"]], ["BOOKS", "#2a4a6a", "#f4e8c8", ["#2a4a6a", "#f4f0e8"]],
    ["ICE CREAM", "#f8b8d0", "#8a2a5a", ["#f8b8d0", "#f4f0e8"]], ["TOYS", "#f0c030", "#2a3a8a", ["#f0c030", "#3a6ad8"]], ["BURGERS", "#2a2a2a", "#f0c030", ["#d83a2a", "#f0c030"]],
    ["FLOWERS", "#5a9a4a", "#ffffff", ["#5a9a4a", "#f4f0e8"]], ["BANK", "#e8e4dc", "#2a3a5a", ["#2a3a5a", "#e8e4dc"]], ["PHARMACY", "#2aa87a", "#ffffff", ["#2aa87a", "#f4f0e8"]],
    ["CINEMA", "#1a1a2a", "#f8d860", ["#8a1a2a", "#f0c040"]], ["DINER", "#3ac0c8", "#ffffff", ["#3ac0c8", "#f4f0e8"]], ["SHOES", "#6a4a8a", "#ffffff", ["#6a4a8a", "#f4f0e8"]],
  ];
  const out: Shop[] = [];
  let k = 0, seed = 1;
  for (const side of [1, -1] as const) {
    let x = MS.x0;
    while (x < MS.x1) {
      const w = 9 + Math.round(hash(seed * 3.1) * 4);
      const cx = x + w / 2;
      const isArc = side === 1 && Math.abs(cx - ARC_X) < w / 2 + 0.01;
      const n = names[k % names.length];
      out.push({
        x: isArc ? ARC_X : cx, side, w: isArc ? 10 : w, floors: 3 + (hash(seed * 7.7) > 0.55 ? 1 : 0), name: isArc ? "PIXEL PALACE" : n[0], sign: isArc ? ["#1a1020", "#5a3a6a"] : [n[1], n[2]],
        awn: isArc ? undefined : n[3], wall: WALLS[seed % WALLS.length], brick: hash(seed * 5.3) > 0.5, seed, boarded: isArc,
      });
      if (!isArc) k++;
      x = isArc ? ARC_X + 5 : x + w;
      seed++;
    }
  }
  return out;
})();
const Building: React.FC<{ s: Shop; night: boolean }> = ({ s, night }) => {
  const fh = 3.4, h = s.floors * fh + 0.6, d = 12;
  const wallM = s.brick ? plastic("#ffffff", { rough: 0.9, map: brickTex(s.wall, s.wall) }) : plastic("#ffffff", { rough: 0.9, map: stucco(s.wall, s.wall) });
  const zf = s.side * MS.front; // the front face
  const rot = s.side > 0 ? Math.PI : 0; // the front looks at the street (toward z 0)
  const wins: React.ReactNode[] = [];
  const cols = Math.max(2, Math.floor(s.w / 2.6));
  for (let f = 1; f < s.floors; f++)
    for (let c = 0; c < cols; c++) {
      const lx = -s.w / 2 + (s.w / cols) * (c + 0.5);
      const lit = night && hash(s.seed * 13 + f * 7 + c) > 0.35;
      wins.push(
        <group key={`${f}-${c}`} position={[lx, f * fh + 1.7, 0.04]}>
          <mesh geometry={rbox(1.4, 1.9, 0.1, 0.02)} material={plastic("#f2ede4", { rough: 0.5 })} />
          <mesh geometry={geoOf("winG", () => new THREE.PlaneGeometry(1.2, 1.7))} position={[0, 0, 0.06]}>
            <meshStandardMaterial map={winG(lit)} emissive={lit ? "#ffb868" : "#000000"} emissiveMap={winG(lit)} emissiveIntensity={lit ? 1.2 : 0} roughness={0.1} />
          </mesh>
          <B s={[1.6, 0.1, 0.25]} p={[0, -1.0, 0.1]} c="#e8e2d6" />
        </group>,
      );
    }
  return (
    <group position={[s.x, 0, zf + s.side * (d / 2)]} rotation={[0, rot, 0]}>
      <group position={[0, 0, -d / 2]}>
        <mesh geometry={rbox(s.w - 0.1, h, d, 0.04)} material={wallM} position={[0, h / 2, -d / 2]} castShadow receiveShadow />
        {/* cornice, floor bands */}
        <B s={[s.w + 0.1, 0.45, 0.5]} p={[0, h - 0.1, 0.1]} c="#e8e2d6" />
        <B s={[s.w, 0.18, 0.25]} p={[0, fh, 0.08]} c="#e8e2d6" />
        {/* the shop front: big windows, a door, the sign board, the awning */}
        {s.boarded ? (
          <>
            <B s={[s.w - 1, 2.6, 0.08]} p={[0, 1.5, 0.05]} c="#6a5038" />
            {[-2.6, -0.4, 1.8, 3.4].map((x, i) => (
              <B key={i} s={[1.5, 0.22, 0.1]} p={[x, 0.9 + i * 0.45, 0.12]} r={[0, 0, (i % 2 ? 1 : -1) * 0.35]} c="#8a6a48" />
            ))}
            <mesh geometry={rbox(1.4, 2.4, 0.08, 0.02)} material={plastic("#3a2a22", { rough: 0.6 })} position={[0, 1.2, 0.09]} />
          </>
        ) : (
          <>
            {[-1, 1].map((k) => (
              <mesh key={k} geometry={geoOf(`shopWin${s.w}`, () => new THREE.PlaneGeometry(s.w / 2 - 1.3, 2.0))} position={[k * (s.w / 4 + 0.35), 1.45, 0.05]}>
                <meshStandardMaterial map={shopWin(s.name, s.sign[0])} emissive={night ? "#ffd8a0" : "#000000"} emissiveMap={shopWin(s.name, s.sign[0])} emissiveIntensity={night ? 0.8 : 0.15} roughness={0.08} />
              </mesh>
            ))}
            <mesh geometry={rbox(1.3, 2.4, 0.08, 0.02)} material={plastic(s.sign[0], { rough: 0.4 })} position={[0, 1.2, 0.05]} />
            {s.awn ? (
              <mesh geometry={geoOf(`awn${s.w}`, () => new THREE.BoxGeometry(s.w - 0.6, 0.06, 1.5))} position={[0, 2.85, 0.7]} rotation={[0.32, 0, 0]} castShadow>
                <meshStandardMaterial map={awningTex(s.awn[0], s.awn[1])} roughness={0.8} />
              </mesh>
            ) : null}
          </>
        )}
        <mesh geometry={geoOf(`signG${s.w}`, () => new THREE.PlaneGeometry(Math.min(s.w - 1.5, 7), 1.1))} position={[0, 3.6, 0.12]}>
          <meshStandardMaterial map={signTex(s.name, s.sign[0], s.sign[1], s.name.length > 9 ? 52 : 64)} roughness={0.5} emissive={night && !s.boarded ? "#ffffff" : "#000000"} emissiveMap={signTex(s.name, s.sign[0], s.sign[1], s.name.length > 9 ? 52 : 64)} emissiveIntensity={night ? 0.6 : 0} />
        </mesh>
        {s.name === "CINEMA" ? (
          <group position={[0, 3.0, 1.2]}>
            <B s={[s.w - 1, 0.9, 2.2]} p={[0, 0, 0]} c="#1a1a2a" />
            {Array.from({ length: 14 }, (_, i) => (
              <mesh key={i} geometry={geoOf("bulb", () => new THREE.SphereGeometry(0.06, 8, 6))} material={plastic("#fff0b0", { rough: 0.3, emissive: "#ffd870", ei: 2 })} position={[-s.w / 2 + 0.8 + i * ((s.w - 1.6) / 13), -0.5, 1.12]} />
            ))}
          </group>
        ) : null}
        {wins}
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ the school
const schoolSign = () =>
  canvasTexture("schoolSign", 1024, 160, (g, W, H) => {
    g.fillStyle = "rgba(0,0,0,0)";
    g.clearRect(0, 0, W, H);
    g.fillStyle = "#f4f0e4";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "bold 92px Poppins, sans-serif";
    g.fillText("MAPLE HILL SCHOOL", W / 2, H / 2 + 6);
  });
const School: React.FC<{ night: boolean }> = ({ night }) => {
  const { x0, x1, front, back, h, door } = SCH;
  const w = x1 - x0, d = front - back;
  const brick = plastic("#ffffff", { rough: 0.9, map: brickTex("schoolG", "#b0503a") });
  const wins: React.ReactNode[] = [];
  for (let f = 0; f < 3; f++)
    for (let i = 0; i < 18; i++) {
      const x = x0 + 1.8 + i * ((w - 3.6) / 17);
      if (Math.abs(x - door) < 4.5) continue;
      const lit = night && hash(i * 3 + f) > 0.6;
      wins.push(
        <group key={`${f}-${i}`} position={[x, 1.9 + f * 3.6, front + 0.05]}>
          <mesh geometry={rbox(2.0, 2.3, 0.1, 0.02)} material={plastic("#f2ede4", { rough: 0.5 })} />
          <mesh geometry={geoOf("schWinG", () => new THREE.PlaneGeometry(1.8, 2.1))} position={[0, 0, 0.06]}>
            <meshStandardMaterial map={winG(lit)} emissive={lit ? "#ffb868" : "#000000"} emissiveMap={winG(lit)} emissiveIntensity={lit ? 1 : 0} roughness={0.1} />
          </mesh>
        </group>,
      );
    }
  return (
    <group>
      <mesh geometry={rbox(w, h, d, 0.05)} material={brick} position={[(x0 + x1) / 2, h / 2, (front + back) / 2]} castShadow receiveShadow />
      <B s={[w + 0.3, 0.6, d + 0.3]} p={[(x0 + x1) / 2, h + 0.1, (front + back) / 2]} c="#e8e2d6" />
      {[1, 2].map((f) => (
        <B key={f} s={[w + 0.1, 0.2, 0.25]} p={[(x0 + x1) / 2, f * 3.6 + 0.2, front + 0.08]} c="#e8e2d6" />
      ))}
      {/* the white entrance block with columns, steps, double doors and the name */}
      <group position={[door, 0, front]}>
        <B s={[9, h + 2.2, 2.0]} p={[0, (h + 2.2) / 2, 0.6]} c="#f0ece2" />
        <B s={[10, 0.5, 2.4]} p={[0, h + 2.3, 0.6]} c="#e0dace" />
        {[-3.4, -1.15, 1.15, 3.4].map((x) => (
          <mesh key={x} geometry={geoOf("colG", () => new THREE.CylinderGeometry(0.32, 0.36, 6.4, 16))} material={plastic("#f8f6f0", { rough: 0.5 })} position={[x, 3.4, 2.2]} castShadow />
        ))}
        <B s={[8.4, 0.4, 2.6]} p={[0, 6.8, 2.2]} c="#f0ece2" />
        <mesh geometry={rbox(2.6, 3.0, 0.1, 0.02)} material={plastic("#2a4a7a", { rough: 0.35 })} position={[0, 1.95, 1.62]} />
        <mesh geometry={rbox(0.05, 3.0, 0.12, 0.01)} material={plastic("#d8c060", { rough: 0.3 })} position={[0, 1.95, 1.66]} />
        {Array.from({ length: 4 }, (_, i) => (
          <B key={i} s={[7 - i * 0.6, 0.15, 0.6]} p={[0, 0.075 + i * 0.15, 4.0 - i * 0.5]} c="#d8d2c8" />
        ))}
        <mesh geometry={geoOf("schSignG", () => new THREE.PlaneGeometry(8.6, 1.35))} position={[0, 8.0, 1.62]}>
          <meshStandardMaterial map={schoolSign()} transparent roughness={0.5} emissive={night ? "#ffffff" : "#000000"} emissiveMap={schoolSign()} emissiveIntensity={night ? 0.5 : 0} />
        </mesh>
        {/* a clock over the name */}
        <mesh geometry={geoOf("schClock", () => new THREE.CircleGeometry(0.9, 32))} material={plastic("#f8f6f0", { rough: 0.4 })} position={[0, 11.2, 1.63]} />
        <mesh geometry={rbox(0.08, 0.7, 0.04, 0.01)} material={plastic("#1a1a1e")} position={[0, 11.4, 1.66]} />
        <mesh geometry={rbox(0.06, 0.5, 0.04, 0.01)} material={plastic("#1a1a1e")} position={[0.2, 11.15, 1.67]} rotation={[0, 0, -1.2]} />
      </group>
      {wins}
      {/* the flagpole, the lawn, the path, a bike rack */}
      <mesh geometry={geoOf("flagpole", () => new THREE.CylinderGeometry(0.07, 0.09, 12, 10))} material={plastic("#d8dce4", { rough: 0.25 })} position={[door - 9, 6, front + 7]} castShadow />
      <mesh geometry={geoOf("flag", () => new THREE.PlaneGeometry(2.2, 1.3, 8, 2))} material={plastic("#2a5ad8", { rough: 0.7, side: THREE.DoubleSide })} position={[door - 7.85, 11.2, front + 7]} />
      <mesh geometry={geoOf("flagStar", () => new THREE.CircleGeometry(0.32, 5))} material={plastic("#f8d040", { rough: 0.6, side: THREE.DoubleSide })} position={[door - 7.85, 11.2, front + 7.01]} />
      <B s={[3.4, 0.05, (-MS.half - MS.walk) - front - 0.2]} p={[door, 0.03, (front + (-MS.half - MS.walk)) / 2]} c="#d8d2c8" cast={false} />
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} geometry={geoOf("rackHoop", () => new THREE.TorusGeometry(0.35, 0.03, 6, 16, Math.PI))} material={plastic("#3a6ad8", { rough: 0.3 })} position={[door + 6 + i * 0.6, 0, front + 3.5]} rotation={[0, Math.PI / 2, 0]} />
      ))}
      <Blob p={[(x0 + x1) / 2, 0, front + 0.6]} sx={w} sz={1.6} op={0.4} />
    </group>
  );
};
export const Bus: React.FC<{ p: V3; yaw?: number }> = ({ p, yaw = Math.PI / 2 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <mesh geometry={rbox(2.5, 2.4, 10.5, 0.25)} material={plastic("#f4b416", { rough: 0.35 })} position={[0, 1.65, 0]} castShadow receiveShadow />
    <mesh geometry={rbox(2.3, 1.2, 1.8, 0.2)} material={plastic("#f4b416", { rough: 0.35 })} position={[0, 1.1, 5.8]} castShadow />
    {[-1, 1].map((s) => (
      <group key={s}>
        <B s={[0.04, 0.12, 10.4]} p={[s * 1.26, 1.5, 0]} c="#1a1a1e" />
        <B s={[0.04, 0.12, 10.4]} p={[s * 1.26, 0.95, 0]} c="#1a1a1e" />
        {Array.from({ length: 7 }, (_, i) => (
          <mesh key={i} geometry={geoOf("busWin", () => new THREE.PlaneGeometry(1.15, 0.8))} position={[s * 1.27, 2.3, -4.2 + i * 1.35]} rotation={[0, (s * Math.PI) / 2, 0]}>
            <meshStandardMaterial color="#3a4a58" roughness={0.1} />
          </mesh>
        ))}
      </group>
    ))}
    <mesh geometry={geoOf("busFront", () => new THREE.PlaneGeometry(2.1, 0.9))} position={[0, 2.35, 5.26]}>
      <meshStandardMaterial color="#3a4a58" roughness={0.1} />
    </mesh>
    <mesh geometry={geoOf("busSign", () => new THREE.PlaneGeometry(1.8, 0.35))} material={plastic("#1a1a1e")} position={[0, 2.95, 5.27]} />
    {[[-1, 3.6], [1, 3.6], [-1, -3.4], [1, -3.4]].map(([s, z], i) => (
      <mesh key={i} geometry={geoOf("busWheel", () => new THREE.CylinderGeometry(0.5, 0.5, 0.35, 18))} material={plastic("#1a1a1e", { rough: 0.8 })} position={[s * 1.15, 0.5, z]} rotation={[0, 0, Math.PI / 2]} />
    ))}
  </group>
);

// ------------------------------------------------------------------ street furniture
const TrafficLight: React.FC<{ p: V3; yaw: number; t: number }> = ({ p, yaw, t }) => {
  const ph = Math.floor((t / 4) % 3);
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <mesh geometry={geoOf("tlPole", () => new THREE.CylinderGeometry(0.08, 0.1, 4.2, 10))} material={plastic("#2a2c30", { rough: 0.4 })} position={[0, 2.1, 0]} castShadow />
      <B s={[0.4, 1.2, 0.35]} p={[0, 4.4, 0]} c="#1a1a1e" />
      {["#e83a2a", "#f0c020", "#3ad06a"].map((c, i) => (
        <mesh key={i} geometry={geoOf("tlLamp", () => new THREE.CircleGeometry(0.11, 16))} material={plastic(c, { rough: 0.3, emissive: c, ei: ph === i ? 2.4 : 0.05 })} position={[0, 4.78 - i * 0.36, 0.18]} />
      ))}
    </group>
  );
};
const Bench: React.FC<{ p: V3; yaw: number }> = ({ p, yaw }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <B s={[1.8, 0.08, 0.45]} p={[0, 0.48, 0]} c="#7a5232" />
    <B s={[1.8, 0.4, 0.06]} p={[0, 0.75, -0.2]} c="#7a5232" />
    {[-0.75, 0.75].map((x) => (
      <B key={x} s={[0.08, 0.48, 0.45]} p={[x, 0.24, 0]} c="#2a2c30" />
    ))}
  </group>
);
const Lamp: React.FC<{ p: V3; night: boolean }> = ({ p, night }) => (
  <group position={p}>
    <mesh geometry={geoOf("lampGPole", () => new THREE.CylinderGeometry(0.07, 0.1, 4.4, 10))} material={plastic("#1e2a24", { rough: 0.4 })} position={[0, 2.2, 0]} castShadow />
    <mesh geometry={geoOf("lampGHead", () => new THREE.SphereGeometry(0.28, 14, 10))} material={plastic("#fff4d0", { rough: 0.3, emissive: "#ffd890", ei: night ? 2.4 : 0.15 })} position={[0, 4.55, 0]} />
    {night ? <Glow p={[0, 4.55, 0]} s={2.4} c="#ffd890" op={0.45} /> : null}
  </group>
);
const HillsG: React.FC<{ night: boolean }> = ({ night }) => {
  const geo = geoOf("hillsG", () => {
    const g = new THREE.CylinderGeometry(260, 300, 1, 96, 4, true);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const a = Math.atan2(pos.getZ(i), pos.getX(i));
      pos.setY(i, pos.getY(i) > 0 ? 20 + 12 * Math.sin(a * 4) + 7 * Math.sin(a * 9 + 1) : -2);
    }
    g.computeVertexNormals();
    return g;
  });
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial side={THREE.BackSide} roughness={1} color={night ? "#2a3a50" : "#5a9a52"} />
    </mesh>
  );
};
/** blocks of taller buildings behind the street rows: a skyline */
const Skyline: React.FC<{ night: boolean }> = ({ night }) => {
  const out: React.ReactNode[] = [];
  let i = 0;
  for (const side of [1, -1]) {
    for (let x = -80; x < 120; x += 11) {
      if (side < 0 && x > 40 && x < 110) continue; // the school stands there
      const h = 12 + 16 * hash(i * 3.3 + side);
      const z = side * (34 + 10 * hash(i * 1.7));
      const c = ["#b8a898", "#9aa8b8", "#c8b8a0", "#a89888", "#8a98a8"][i % 5];
      out.push(
        <mesh key={i} geometry={rbox(9, h, 9, 0.05)} material={plastic("#ffffff", { rough: 0.9, map: stucco(c, c) })} position={[x, h / 2, z]} castShadow={false} receiveShadow />,
      );
      i++;
    }
  }
  return <group>{out}</group>;
};

export const LAMPS_G: V3[] = [];
for (let x = MS.x0 + 4; x < MS.x1; x += 12) {
  LAMPS_G.push([x, 0.15, MS.half + 0.6]);
  LAMPS_G.push([x + 6, 0.15, -MS.half - 0.6]);
}
export const TREES_G: V3[] = [];
for (let x = MS.x0 + 10; x < MS.x1; x += 12) {
  if (Math.abs(x - ARC_X) > 4) TREES_G.push([x, 0.15, MS.half + 1.4]);
  TREES_G.push([x + 3, 0.15, -MS.half - 1.4]);
}
export const PARKED: [number, number, string][] = [[-40, 3.6, "#d8302a"], [-28, -3.6, "#2a5ad8"], [-14, 3.6, "#f4f2ee"], [-4, -3.6, "#2a2a2e"], [16, 3.6, "#3aa86a"], [22, -3.6, "#e8a030"]];

export const City: React.FC<{ night: boolean; t: number }> = ({ night, t }) => {
  const L = MS.x1 - MS.x0;
  const cx = (MS.x0 + MS.x1) / 2;
  return (
    <group>
      <mesh geometry={geoOf("groundG", () => new THREE.PlaneGeometry(600, 600))} material={plastic("#ffffff", { rough: 0.95, map: groundTex("lawnG", "#5c9a3e", "#78b24c", 14) })} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow />
      {/* Main Street (and on past the crossing to the school), the cross street */}
      <mesh geometry={geoOf("mainSt", () => new THREE.PlaneGeometry(220, MS.half * 2))} material={plastic("#ffffff", { rough: night ? 0.6 : 0.88, map: asphalt() })} rotation={[-Math.PI / 2, 0, 0]} position={[30, 0.006, 0]} receiveShadow />
      <mesh geometry={geoOf("crossSt", () => new THREE.PlaneGeometry(9, 120))} material={plastic("#ffffff", { rough: night ? 0.6 : 0.88, map: asphalt() })} rotation={[-Math.PI / 2, 0, 0]} position={[CROSS_X, 0.007, 0]} receiveShadow />
      {Array.from({ length: 50 }, (_, i) => (
        <mesh key={i} geometry={geoOf("dashG", () => new THREE.PlaneGeometry(2.2, 0.14))} material={plastic("#f0c830", { rough: 0.6 })} rotation={[-Math.PI / 2, 0, 0]} position={[-78 + i * 4.4, 0.012, 0]} />
      ))}
      {[CROSS_X - 6, CROSS_X + 6].map((x) =>
        Array.from({ length: 8 }, (_, i) => (
          <mesh key={`${x}-${i}`} geometry={geoOf("zebraG", () => new THREE.PlaneGeometry(2.8, 0.55))} material={plastic("#f4f4f0", { rough: 0.6 })} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.013, -4.2 + i * 1.2]} />
        )),
      )}
      {/* sidewalks: kerb-high pavers both sides of Main Street, and on along the school */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={geoOf("walkG", () => new THREE.PlaneGeometry(L, MS.walk))} material={plastic("#ffffff", { rough: 0.9, map: pavers() })} rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.15, s * (MS.half + MS.walk / 2)]} receiveShadow />
          <B s={[L, 0.15, MS.walk]} p={[cx, 0.07, s * (MS.half + MS.walk / 2)]} c="#a8a49c" cast={false} />
          <B s={[L, 0.15, 0.18]} p={[cx, 0.075, s * (MS.half + 0.09)]} c="#d8d6d0" cast={false} />
        </group>
      ))}
      <mesh geometry={geoOf("walkSchool", () => new THREE.PlaneGeometry(70, MS.walk))} material={plastic("#ffffff", { rough: 0.9, map: pavers() })} rotation={[-Math.PI / 2, 0, 0]} position={[75, 0.15, -(MS.half + MS.walk / 2)]} receiveShadow />
      <B s={[70, 0.15, MS.walk]} p={[75, 0.07, -(MS.half + MS.walk / 2)]} c="#a8a49c" cast={false} />
      {SHOPS.map((s, i) => (
        <Building key={i} s={s} night={night} />
      ))}
      <School night={night} />
      {[52, 64, 92].map((x, i) => (
        <Bus key={i} p={[x, 0, BUS_Z]} yaw={Math.PI / 2} />
      ))}
      {[[CROSS_X - 5.2, 5.6, Math.PI], [CROSS_X + 5.2, -5.6, 0], [CROSS_X + 5.2, 5.6, Math.PI], [CROSS_X - 5.2, -5.6, 0]].map(([x, z, yaw], i) => (
        <TrafficLight key={i} p={[x, 0.15, z]} yaw={yaw} t={t + i * 2} />
      ))}
      {LAMPS_G.map((p, i) => (
        <Lamp key={i} p={p} night={night} />
      ))}
      {TREES_G.map((p, i) => (
        <Tree3 key={i} p={p} seed={i * 3 + 7} s={0.85 + 0.2 * hash(i * 5)} />
      ))}
      {[[54, -20], [96, -20], [48, -12], [102, -12]].map(([x, z], i) => (
        <Tree3 key={`s${i}`} p={[x, 0, z]} seed={i * 11 + 2} s={1.15} />
      ))}
      {PARKED.map(([x, z, c], i) => (
        <Car key={i} p={[x, 0, z]} yaw={z > 0 ? -Math.PI / 2 : Math.PI / 2} c={c} />
      ))}
      {[[-34, 7.5, Math.PI], [-10, -7.5, 0], [12, 7.5, Math.PI], [20, -7.5, 0]].map(([x, z, yaw], i) => (
        <Bench key={i} p={[x, 0.15, z]} yaw={yaw} />
      ))}
      <Skyline night={night} />
      <HillsG night={night} />
    </group>
  );
};
