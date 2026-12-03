// The interiors of "The Game Town" (our own designs):
//   Hall     the Maple Hill hallway: a long corridor along x (-22..22, |z| < 2.3, 3.3 high), rows of blue lockers both
//            sides, classroom doors with windows, notice boards, a trophy case, panel lights, a glossy tiled floor,
//            windows at the east end, double doors at the west end (x -22) where Brick comes in
//   Class    a classroom (x -5.5..5.5, z -4.5..4.5): the whiteboard at the front (z -4.5), the teacher's desk, four rows
//            of student desks with chairs (DESKS), big windows on the east wall, posters, a clock
//   Arcade   the old arcade (x -6..6, z -9..2): dark, dusty, rows of dead cabinets down both walls, light through the
//            boarded windows at the front, and at the back the one machine still on (MACHINE), its screen showing `screen`
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic, rbox } from "../blocky/mat";
import { hash } from "../blocky/motion";
import type { V3 } from "../blocky/motion";
import { Glow } from "../goodbye/Fog";
import { B } from "../text/Sets";

// ------------------------------------------------------------------ the hallway
export const HALL = { x0: -22, x1: 22, half: 2.3, h: 3.3 };
const tiles = () => {
  const t = canvasTexture("hallTiles", 256, 256, (g, W, H) => {
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 4; x++) {
        g.fillStyle = (x + y) % 2 ? "#e8e4dc" : "#c8d4dc";
        g.fillRect(x * 64, y * 64, 64, 64);
        g.fillStyle = "rgba(0,0,0,0.08)";
        g.fillRect(x * 64, y * 64, 64, 2);
        g.fillRect(x * 64, y * 64, 2, 64);
      }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(22, 2.3);
  return t;
};
const lockerTex = (c: string) =>
  canvasTexture(`locker|${c}`, 64, 256, (g, W, H) => {
    g.fillStyle = c;
    g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(0,0,0,0.25)";
    for (let k = 0; k < 4; k++) g.fillRect(14, 18 + k * 8, 36, 3);
    g.fillStyle = "rgba(0,0,0,0.3)";
    g.fillRect(0, 0, 2, H);
    g.fillStyle = "#d8dce4";
    g.fillRect(46, 120, 8, 22);
    g.fillStyle = "rgba(255,255,255,0.12)";
    g.fillRect(4, 0, 6, H);
  });
const posterTex = (k: number) =>
  canvasTexture(`poster|${k}`, 128, 160, (g, W, H) => {
    const cs = [["#f0c040", "#d83a2a"], ["#3a8ad8", "#f4f0e8"], ["#5ab04a", "#f4f0e8"], ["#d84a8a", "#f8e8a0"]][k % 4];
    g.fillStyle = cs[0];
    g.fillRect(0, 0, W, H);
    g.fillStyle = cs[1];
    g.beginPath();
    g.arc(W / 2, H * 0.42, 34, 0, Math.PI * 2);
    g.fill();
    g.font = "bold 20px Poppins, sans-serif";
    g.textAlign = "center";
    g.fillText(["READ!", "SCIENCE", "BE KIND", "MATH"][k % 4], W / 2, H * 0.85);
  });
export const Hall: React.FC<{ t: number }> = ({ t }) => {
  const { x0, x1, half, h } = HALL;
  const L = x1 - x0;
  const wall = plastic("#f2ead8", { rough: 0.85, side: THREE.BackSide });
  const lockers: React.ReactNode[] = [];
  const cols = ["#2a5ab8", "#2a5ab8", "#2a5ab8", "#c83a3a"];
  for (const s of [-1, 1]) {
    let x = x0 + 1;
    let k = 0;
    while (x < x1 - 1) {
      const isDoor = Math.abs(((x - x0) % 7.5) - 4.5) < 0.9;
      if (!isDoor) {
        lockers.push(
          <mesh key={`${s}-${k}`} geometry={geoOf("lockerG", () => new THREE.BoxGeometry(0.48, 1.9, 0.45))} position={[x, 0.95 + 0.15, s * (half - 0.25)]} castShadow receiveShadow>
            <meshStandardMaterial map={lockerTex(cols[Math.floor(x + s * 3) % 4 === 0 ? 3 : 0])} roughness={0.35} metalness={0.1} />
          </mesh>,
        );
      }
      x += 0.5;
      k++;
    }
    // classroom doors (wood, a window) and notice boards above the lockers
    for (let i = 0; i < 6; i++) {
      const xd = x0 + 4.5 + i * 7.5;
      lockers.push(
        <group key={`d${s}-${i}`} position={[xd, 0, s * (half - 0.02)]} rotation={[0, s > 0 ? Math.PI : 0, 0]}>
          <mesh geometry={rbox(1.1, 2.3, 0.08, 0.02)} material={plastic("#a8743e", { rough: 0.5 })} position={[0, 1.15, 0]} />
          <mesh geometry={geoOf("doorWin", () => new THREE.PlaneGeometry(0.4, 0.6))} material={plastic("#cde4f4", { rough: 0.1, emissive: "#a8c8e0", ei: 0.4 })} position={[0, 1.6, 0.05]} />
          <mesh geometry={geoOf("doorKnobG", () => new THREE.SphereGeometry(0.04, 10, 8))} material={plastic("#d8c060", { rough: 0.3 })} position={[0.42, 1.05, 0.06]} />
          <mesh geometry={geoOf("roomNum", () => new THREE.PlaneGeometry(0.3, 0.2))} material={plastic("#2a3a5a")} position={[0, 2.45, 0.05]} />
        </group>,
      );
      lockers.push(
        <mesh key={`p${s}-${i}`} geometry={geoOf("posterG", () => new THREE.PlaneGeometry(0.6, 0.75))} position={[xd + 2.4, 2.55, s * (half - 0.03)]} rotation={[0, s > 0 ? Math.PI : 0, 0]}>
          <meshStandardMaterial map={posterTex(i + (s > 0 ? 2 : 0))} roughness={0.7} />
        </mesh>,
      );
    }
  }
  return (
    <group>
      <mesh geometry={geoOf("hallBox", () => new THREE.BoxGeometry(L, h, half * 2))} material={wall} position={[(x0 + x1) / 2, h / 2, 0]} receiveShadow />
      <mesh geometry={geoOf("hallFloor", () => new THREE.PlaneGeometry(L - 0.02, half * 2 - 0.02))} material={plastic("#ffffff", { rough: 0.18, map: tiles() })} rotation={[-Math.PI / 2, 0, 0]} position={[(x0 + x1) / 2, 0.005, 0]} receiveShadow />
      {/* a skirting of the locker colour, ceiling light panels */}
      {Array.from({ length: 11 }, (_, i) => (
        <group key={i} position={[x0 + 2 + i * 4, h - 0.02, 0]}>
          <mesh geometry={geoOf("ceilPanel", () => new THREE.PlaneGeometry(1.2, 0.6))} material={plastic("#ffffff", { emissive: "#fff8ec", ei: 1.6 })} rotation={[Math.PI / 2, 0, 0]} />
          <pointLight position={[0, -0.4, 0]} color="#fff4e0" intensity={4} distance={6} decay={2} />
        </group>
      ))}
      {lockers}
      {/* the trophy case */}
      <group position={[2.5, 0, -half + 0.3]}>
        <B s={[2.2, 1.8, 0.5]} p={[0, 1.1, 0]} c="#6a4a2a" />
        <mesh geometry={geoOf("trophyGlass", () => new THREE.PlaneGeometry(2.0, 1.4))} material={plastic("#d8ecf8", { rough: 0.05, emissive: "#a8c8e0", ei: 0.25 })} position={[0, 1.2, 0.26]} />
        {[-0.6, 0, 0.6].map((x) => (
          <mesh key={x} geometry={geoOf("trophy", () => new THREE.CylinderGeometry(0.12, 0.06, 0.35, 12))} material={plastic("#e8b840", { rough: 0.2 })} position={[x, 1.25, 0.1]} />
        ))}
      </group>
      {/* the bright windows at the east end, the double doors at the west end */}
      <mesh geometry={geoOf("hallEndWin", () => new THREE.PlaneGeometry(3.8, 2.2))} material={plastic("#e8f4ff", { emissive: "#dceeff", ei: 1.8 })} position={[x1 - 0.03, 1.8, 0]} rotation={[0, -Math.PI / 2, 0]} />
      {[-0.7, 0.7].map((z) => (
        <group key={z} position={[x0 + 0.04, 0, z]} rotation={[0, Math.PI / 2, 0]}>
          <mesh geometry={rbox(1.35, 2.6, 0.08, 0.02)} material={plastic("#3a5a8a", { rough: 0.4 })} position={[0, 1.3, 0]} />
          <mesh geometry={geoOf("dDoorWin", () => new THREE.PlaneGeometry(0.5, 0.9))} material={plastic("#e8f4ff", { emissive: "#dceeff", ei: 1.2 })} position={[0, 1.8, 0.05]} />
        </group>
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ the classroom
export const CLS = { x0: -5.5, x1: 5.5, z0: -4.5, z1: 4.5, h: 3.2 };
/** student desks (x, z): the student sits behind (+z of) the desk, facing -z (the board) */
export const DESKS: [number, number][] = [];
for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) DESKS.push([-3.3 + c * 2.2, -1.6 + r * 1.55]);
const boardTex = () =>
  canvasTexture("whiteboard", 512, 192, (g, W, H) => {
    g.fillStyle = "#f6f8f8";
    g.fillRect(0, 0, W, H);
    g.strokeStyle = "#2a5ab8";
    g.lineWidth = 4;
    g.font = "bold 36px Poppins, sans-serif";
    g.fillStyle = "#2a5ab8";
    g.fillText("12 + 8 = 20", 40, 70);
    g.fillStyle = "#d83a2a";
    g.fillText("HOMEWORK: p. 42", 40, 140);
  });
const Desk: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <B s={[1.0, 0.05, 0.6]} p={[0, 0.72, 0]} c="#c89a62" />
    {[-0.45, 0.45].map((x) => (
      <B key={x} s={[0.05, 0.72, 0.5]} p={[x, 0.36, 0]} c="#7a7c84" />
    ))}
    <group position={[0, 0, 0.62]}>
      <B s={[0.45, 0.05, 0.42]} p={[0, 0.46, 0]} c="#3a6ad8" />
      <B s={[0.45, 0.45, 0.05]} p={[0, 0.7, 0.2]} c="#3a6ad8" />
      {[-0.18, 0.18].map((x) => (
        <B key={x} s={[0.04, 0.46, 0.04]} p={[x, 0.23, 0]} c="#7a7c84" />
      ))}
    </group>
    <B s={[0.3, 0.02, 0.22]} p={[0.15, 0.755, -0.05]} c="#f4f0e8" />
  </group>
);
export const Class: React.FC = () => {
  const { x0, x1, z0, z1, h } = CLS;
  return (
    <group>
      <mesh geometry={geoOf("clsBox", () => new THREE.BoxGeometry(x1 - x0, h, z1 - z0))} material={plastic("#f2e6d0", { rough: 0.85, side: THREE.BackSide })} position={[0, h / 2, 0]} receiveShadow />
      <mesh geometry={geoOf("clsFloor", () => new THREE.PlaneGeometry(x1 - x0 - 0.02, z1 - z0 - 0.02))} material={plastic("#b88a5a", { rough: 0.45 })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow />
      <mesh geometry={geoOf("board", () => new THREE.PlaneGeometry(5, 1.8))} position={[-0.5, 1.75, z0 + 0.03]}>
        <meshStandardMaterial map={boardTex()} roughness={0.25} />
      </mesh>
      <B s={[5.2, 0.08, 0.1]} p={[-0.5, 0.82, z0 + 0.08]} c="#9aa0a8" />
      <B s={[1.6, 0.78, 0.8]} p={[2.8, 0.39, z0 + 1.2]} c="#8a5a32" />
      {DESKS.map(([x, z], i) => (
        <Desk key={i} p={[x, 0, z]} />
      ))}
      {/* tall windows on the east wall, the sunny day outside */}
      {[-2.6, 0, 2.6].map((z) => (
        <group key={z} position={[x1 - 0.03, 1.75, z]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh geometry={rbox(2.0, 2.0, 0.08, 0.02)} material={plastic("#ffffff", { rough: 0.5 })} position={[0, 0, -0.02]} />
          <mesh geometry={geoOf("clsWin", () => new THREE.PlaneGeometry(1.8, 1.8))} material={plastic("#dceeff", { emissive: "#d4ecff", ei: 1.7 })} />
        </group>
      ))}
      {[[-3.5, 0], [-1.2, 1], [3.6, 2]].map(([x, k]) => (
        <mesh key={x} geometry={geoOf("clsPoster", () => new THREE.PlaneGeometry(0.7, 0.9))} position={[x, 2.2, z1 - 0.03]} rotation={[0, Math.PI, 0]}>
          <meshStandardMaterial map={posterTex(k)} roughness={0.7} />
        </mesh>
      ))}
      <mesh geometry={geoOf("clsClock", () => new THREE.CircleGeometry(0.28, 24))} material={plastic("#f8f6f0", { rough: 0.4 })} position={[3.5, 2.75, z0 + 0.03]} />
      <pointLight position={[0, 2.9, 0]} color="#fff4e0" intensity={10} distance={10} decay={2} />
    </group>
  );
};

// ------------------------------------------------------------------ the arcade
export const ARC = { x0: -6, x1: 6, z0: -9, z1: 2, h: 3.4 };
export const MACHINE: V3 = [0, 0, -8.2];
/** the screen of the machine: kind of text */
export type Screen = "title" | "mode" | "x2" | "x4" | "flash";
const screenTex = (s: Screen) =>
  canvasTexture(`screen|${s}`, 384, 288, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, s === "flash" ? "#fff8e0" : "#0a1a3a");
    gr.addColorStop(1, s === "flash" ? "#ffd860" : "#1a0a3a");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    g.textAlign = "center";
    g.textBaseline = "middle";
    if (s === "title") {
      g.fillStyle = "#3ae0ff";
      g.font = "bold 46px Poppins, sans-serif";
      g.fillText("TOWN HERO", W / 2, H * 0.38);
      g.fillStyle = "#f0e040";
      g.font = "bold 26px Poppins, sans-serif";
      g.fillText("PRESS START", W / 2, H * 0.68);
    } else if (s === "mode") {
      g.fillStyle = "#ff8a30";
      g.font = "bold 46px Poppins, sans-serif";
      g.fillText("COMBO MODE", W / 2, H * 0.34);
      g.fillStyle = "#7af08a";
      g.font = "bold 32px Poppins, sans-serif";
      g.fillText("GIVE, DON'T TAKE", W / 2, H * 0.64);
    } else if (s === "x2" || s === "x4") {
      g.fillStyle = "#ff5ad8";
      g.font = "bold 60px Poppins, sans-serif";
      g.fillText("COMBO", W / 2, H * 0.36);
      g.fillStyle = "#f0e040";
      g.font = "bold 84px Poppins, sans-serif";
      g.fillText(s === "x2" ? "x2" : "x4", W / 2, H * 0.68);
    }
    for (let y = 0; y < H; y += 4) {
      g.fillStyle = "rgba(0,0,0,0.12)";
      g.fillRect(0, y, W, 2);
    }
  });
const Cabinet: React.FC<{ p: V3; yaw: number; c: string; screen?: Screen; on?: boolean; t?: number }> = ({ p, yaw, c, screen = "title", on = false, t = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <mesh geometry={rbox(0.9, 1.9, 0.85, 0.04)} material={plastic(c, { rough: 0.5 })} position={[0, 0.95, 0]} castShadow receiveShadow />
    <mesh geometry={rbox(0.92, 0.3, 0.9, 0.04)} material={plastic("#1a1a22", { rough: 0.4 })} position={[0, 2.0, 0.02]} castShadow />
    <mesh geometry={rbox(0.86, 0.18, 0.4, 0.03)} material={plastic("#24242c", { rough: 0.4 })} position={[0, 1.05, 0.5]} rotation={[0.25, 0, 0]} />
    {[-0.2, 0.12, 0.26].map((x, i) => (
      <mesh key={i} geometry={geoOf("btn", () => new THREE.SphereGeometry(0.035, 10, 8))} material={plastic(["#e83a3a", "#3a8ae8", "#f0d030"][i], { rough: 0.3, emissive: on ? ["#e83a3a", "#3a8ae8", "#f0d030"][i] : undefined, ei: on ? 0.8 : undefined })} position={[x, 1.16, 0.55]} />
    ))}
    <mesh geometry={geoOf("cabScreen", () => new THREE.PlaneGeometry(0.72, 0.56))} position={[0, 1.5, 0.49]} rotation={[-0.12, 0, 0]}>
      {on ? <meshStandardMaterial map={screenTex(screen)} emissive="#ffffff" emissiveMap={screenTex(screen)} emissiveIntensity={screen === "flash" ? 2.6 : 0.7 + 0.08 * Math.sin(t * 9)} /> : <meshStandardMaterial color="#0c0e12" roughness={0.15} />}
    </mesh>
    {on ? (
      <>
        {screen === "flash" ? <Glow p={[0, 1.5, 0.75]} s={2.4} c="#ffd860" op={0.5} /> : null}
        <pointLight position={[0, 1.5, 1.2]} color={screen === "mode" ? "#8ad8ff" : "#ffd870"} intensity={screen === "flash" ? 22 : 8} distance={6} decay={2} />
      </>
    ) : null}
  </group>
);
export const Arcade: React.FC<{ t: number; screen: Screen }> = ({ t, screen }) => {
  const { x0, x1, z0, z1, h } = ARC;
  const cabs: React.ReactNode[] = [];
  const C = ["#2a3a8a", "#8a2a3a", "#2a6a3a", "#6a2a8a", "#8a6a2a"];
  for (let i = 0; i < 6; i++) {
    cabs.push(<Cabinet key={`l${i}`} p={[x0 + 0.6, 0, z1 - 2 - i * 1.15]} yaw={Math.PI / 2} c={C[i % 5]} />);
    cabs.push(<Cabinet key={`r${i}`} p={[x1 - 0.6, 0, z1 - 2 - i * 1.15]} yaw={-Math.PI / 2} c={C[(i + 2) % 5]} />);
  }
  return (
    <group>
      <mesh geometry={geoOf("arcBox", () => new THREE.BoxGeometry(x1 - x0, h, z1 - z0))} material={plastic("#2a2230", { rough: 0.9, side: THREE.BackSide })} position={[0, h / 2, (z0 + z1) / 2]} receiveShadow />
      <mesh geometry={geoOf("arcFloor", () => new THREE.PlaneGeometry(x1 - x0 - 0.02, z1 - z0 - 0.02))} material={plastic("#3a2a3a", { rough: 0.7 })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, (z0 + z1) / 2]} receiveShadow />
      {/* a carpet with a faded pattern down the middle */}
      <mesh geometry={geoOf("arcRug", () => new THREE.PlaneGeometry(3.2, 9))} material={plastic("#4a2a5a", { rough: 0.95 })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, (z0 + z1) / 2]} />
      {cabs}
      <Cabinet p={MACHINE} yaw={0} c="#1a1a3a" on screen={screen} t={t} />
      {/* a dead neon tube along the top of the walls, light leaking through the boarded front windows */}
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={rbox(0.06, 0.06, z1 - z0 - 1, 0.02)} material={plastic("#5a3a6a", { rough: 0.3 })} position={[s * (x1 - 0.1), h - 0.35, (z0 + z1) / 2]} />
      ))}
      {[-3, 0, 3].map((x, i) => (
        <group key={x}>
          <mesh geometry={geoOf("arcCrack", () => new THREE.PlaneGeometry(1.6, 0.12))} material={plastic("#ffe8c0", { emissive: "#ffd8a0", ei: 2.2 })} position={[x, 1.6 + 0.3 * i, z1 - 0.03]} rotation={[0, Math.PI, 0.1 * (i - 1)]} />
          <Glow p={[x, 1.6 + 0.3 * i, z1 - 0.5]} s={1.6} c="#ffd8a0" op={0.3} />
        </group>
      ))}
      {/* dust drifting in the light */}
      {Array.from({ length: 40 }, (_, i) => (
        <Glow key={i} p={[(hash(i) - 0.5) * 10, 0.5 + hash(i * 3) * 2.6 + 0.1 * Math.sin(t * 0.7 + i), z1 - 1 - hash(i * 7) * 9 + 0.15 * Math.sin(t * 0.5 + i * 2)]} s={0.04} c="#fff0d0" op={0.5} />
      ))}
      <pointLight position={[0, 3.0, -2]} color="#8a7aa8" intensity={3} distance={9} decay={2} />
    </group>
  );
};
