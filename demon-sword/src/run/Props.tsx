// The props and effects of "The Running Town" (our own designs):
//   Stroller   a jogging stroller (three big wheels, a canopy, a baby inside)
//   Walker     a grandpa's aluminium walking frame with tennis-ball feet
//   Treadmill  a home treadmill (the belt scrolls with t; console with handles); Bowl: a cereal bowl
//   Basement   the mayor's basement (stone walls, wood beams, gold lamps), physically under the mansion behind the
//              basement window; the giant HOURGLASS in its middle (gold frame, glass bulbs, glowing sand that drains
//              and grows, a falling stream, a tap at the bottom); a golden funnel in the ceiling where the years pour in
//   Goblet     the mayor's crystal glass (fills with glowing sand); Shards: the shattered hourglass
//   GoldStream a ribbon of glowing sand along a curve (from a person who stopped to the mansion / back home)
//   Aura       gold sparkles swirling up round someone who stops (they are losing years)
//   Fireworks  bursts of gold sand high over the town at sunrise
import React from "react";
import * as THREE from "three";
import { geoOf, plastic, rbox } from "../blocky/mat";
import { clamp, hash } from "../blocky/motion";
import type { V3 } from "../blocky/motion";
import { Glow } from "../goodbye/Fog";
import { B } from "../text/Sets";
import { MAN } from "./Town3";

const GOLD = "#f0c040";
const gold = () => plastic("#e8b840", { rough: 0.25 });
const glowGold = (k = 1.6) => plastic("#ffd060", { rough: 0.5, emissive: "#ffb020", ei: k });

// ------------------------------------------------------------------ stroller, walker, treadmill
export const Stroller: React.FC<{ p: V3; yaw: number; t: number; c?: string }> = ({ p, yaw, t, c = "#2a8a8a" }) => {
  const wheel = geoOf("strWheel", () => new THREE.TorusGeometry(0.22, 0.05, 8, 20));
  const dark = plastic("#1a1a1e", { rough: 0.6 });
  const spin = -t * 9;
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      {/* frame: two side bars from the front wheel to the handle */}
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={rbox(0.04, 0.04, 1.3, 0.01)} material={plastic("#c8ccd4", { rough: 0.3 })} position={[s * 0.3, 0.55, -0.1]} rotation={[0.45, 0, 0]} />
      ))}
      <mesh geometry={rbox(0.7, 0.05, 0.05, 0.02)} material={dark} position={[0, 0.98, -0.62]} />
      {/* the seat tub and the canopy */}
      <mesh geometry={rbox(0.56, 0.32, 0.6, 0.12)} material={plastic(c, { rough: 0.7 })} position={[0, 0.55, 0.05]} castShadow />
      <mesh geometry={geoOf("strCanopy", () => new THREE.SphereGeometry(0.36, 16, 10, 0, Math.PI, 0, Math.PI / 2))} material={plastic(c, { rough: 0.7, side: THREE.DoubleSide })} position={[0, 0.72, -0.1]} rotation={[0, Math.PI / 2, -0.3]} scale={[1, 1, 0.85]} castShadow />
      {/* the baby: a little head and a blanket */}
      <mesh geometry={rbox(0.2, 0.2, 0.2, 0.06)} material={plastic("#f4caa4", { rough: 0.45 })} position={[0, 0.8, 0.0]} />
      <mesh geometry={geoOf("babyHat", () => new THREE.SphereGeometry(0.11, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2))} material={plastic("#f8d84a", { rough: 0.7 })} position={[0, 0.88, 0]} />
      <mesh geometry={rbox(0.4, 0.06, 0.3, 0.03)} material={plastic("#f4f0e8", { rough: 0.8 })} position={[0, 0.72, 0.15]} />
      {/* wheels: one in front, two behind */}
      <mesh geometry={wheel} material={dark} position={[0, 0.22, 0.62]} rotation={[spin, Math.PI / 2, 0]} />
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={wheel} material={dark} position={[s * 0.34, 0.22, -0.45]} rotation={[spin, Math.PI / 2, 0]} />
      ))}
    </group>
  );
};
export const Walker: React.FC<{ p: V3; yaw: number; lift?: number }> = ({ p, yaw, lift = 0 }) => {
  const al = plastic("#c8ccd4", { rough: 0.25 });
  const leg = geoOf("walkLeg", () => new THREE.CylinderGeometry(0.02, 0.02, 0.82, 8));
  return (
    <group position={[p[0], p[1] + lift, p[2]]} rotation={[0, yaw, 0]}>
      {[-1, 1].map((s) => (
        <group key={s}>
          {[-0.2, 0.2].map((z) => (
            <group key={z}>
              <mesh geometry={leg} material={al} position={[s * 0.28, 0.41, z]} />
              <mesh geometry={geoOf("tball", () => new THREE.SphereGeometry(0.045, 10, 8))} material={plastic("#d8f040", { rough: 0.9 })} position={[s * 0.28, 0.03, z]} />
            </group>
          ))}
          <mesh geometry={rbox(0.04, 0.04, 0.44, 0.01)} material={al} position={[s * 0.28, 0.82, 0]} />
          <mesh geometry={rbox(0.05, 0.05, 0.26, 0.02)} material={plastic("#2a2a2e", { rough: 0.6 })} position={[s * 0.28, 0.85, -0.08]} />
        </group>
      ))}
      <mesh geometry={rbox(0.58, 0.03, 0.03, 0.01)} material={al} position={[0, 0.55, 0.2]} />
    </group>
  );
};
const beltTex = () => {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#222226";
  g.fillRect(0, 0, 64, 256);
  g.fillStyle = "#34343a";
  for (let y = 0; y < 256; y += 16) g.fillRect(0, y, 64, 3);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
let BELT: THREE.Texture | null = null;
export const Treadmill: React.FC<{ p: V3; yaw: number; t: number; v?: number }> = ({ p, yaw, t, v = 1 }) => {
  if (!BELT) BELT = beltTex();
  const belt = BELT;
  const off = (t * v * 0.9) % 1;
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <mesh geometry={rbox(0.8, 0.16, 1.9, 0.05)} material={plastic("#3a3c44", { rough: 0.4 })} position={[0, 0.08, 0]} castShadow receiveShadow />
      <mesh geometry={geoOf("tmBelt", () => new THREE.PlaneGeometry(0.6, 1.8))} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.165, 0]}>
        <meshStandardMaterial map={belt} roughness={0.8} map-offset={new THREE.Vector2(0, off)} />
      </mesh>
      {/* the uprights, the console, the handles */}
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={rbox(0.06, 0.8, 0.06, 0.02)} material={plastic("#2a2c32", { rough: 0.4 })} position={[s * 0.36, 0.5, 0.86]} rotation={[-0.15, 0, 0]} castShadow />
      ))}
      <mesh geometry={rbox(0.8, 0.22, 0.12, 0.04)} material={plastic("#2a2c32", { rough: 0.35 })} position={[0, 0.92, 0.94]} rotation={[-0.5, 0, 0]} castShadow />
      <mesh geometry={geoOf("tmScreen", () => new THREE.PlaneGeometry(0.4, 0.12))} material={plastic("#40e0ff", { rough: 0.3, emissive: "#20a0d0", ei: 1.2 })} position={[0, 0.94, 0.87]} rotation={[-0.5 + Math.PI, 0, Math.PI]} />
      <mesh geometry={rbox(0.86, 0.04, 0.04, 0.02)} material={plastic("#2a2c32", { rough: 0.4 })} position={[0, 0.82, 0.78]} />
    </group>
  );
};
export const Bowl: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh geometry={geoOf("bowl", () => new THREE.SphereGeometry(0.11, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2))} material={plastic("#f4f0e8", { rough: 0.3, side: THREE.DoubleSide })} position={[0, 0.11, 0]} />
    <mesh geometry={geoOf("milk", () => new THREE.CircleGeometry(0.1, 16))} material={plastic("#fbf8f0", { rough: 0.3 })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} />
    {Array.from({ length: 6 }, (_, i) => (
      <mesh key={i} geometry={geoOf("cereal", () => new THREE.TorusGeometry(0.014, 0.007, 6, 10))} material={plastic(["#f0a030", "#e84a3a", "#f0d040"][i % 3], { rough: 0.6 })} position={[Math.cos(i) * 0.05, 0.085, Math.sin(i * 1.7) * 0.05]} rotation={[-Math.PI / 2, 0, 0]} />
    ))}
  </group>
);
export const Pillow: React.FC<{ p: V3; yaw: number }> = ({ p, yaw }) => <mesh geometry={rbox(0.5, 0.3, 0.16, 0.08)} material={plastic("#f4f2ee", { rough: 0.85 })} position={p} rotation={[0.2, yaw, 0]} castShadow />;

// ------------------------------------------------------------------ the basement and the hourglass
/** the basement room, inside the raised lawn under the mansion: x from the front wall (the window) back, y floor .. ceiling */
export const BSM = { x0: MAN.x - MAN.d / 2 + 0.25, x1: MAN.x + MAN.d / 2 - 0.4, z0: MAN.z - 7.5, z1: MAN.z + 7.5, y0: -1.7, y1: 1.95 };
/** the hourglass stands here (the middle of the room), H tall */
export const HG = { x: MAN.x + 0.4, z: MAN.z + 2.6, h: 3.1, r: 0.72 };
/** the tap at the foot of the hourglass, where the mayor fills his glass */
export const TAP: V3 = [HG.x - HG.r - 0.25, BSM.y0 + 0.75, HG.z];
/** the funnel in the ceiling (the years pour in here) */
export const FUNNEL: V3 = [HG.x, BSM.y1 - 0.2, HG.z];
const stoneTex = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#4a4038";
  g.fillRect(0, 0, 256, 256);
  let y = 0, r = 0;
  while (y < 256) {
    const h = 26 + 12 * hash(r * 3.1);
    let x = -14 * hash(r * 1.3), k = 0;
    while (x < 256) {
      const w = 34 + 30 * hash(r * 7 + k * 3);
      const v = 90 + Math.floor(45 * hash(r * 11 + k * 5));
      g.fillStyle = `rgb(${v},${v - 10},${v - 22})`;
      g.beginPath();
      g.roundRect(x + 2, y + 2, w - 4, h - 4, 6);
      g.fill();
      x += w;
      k++;
    }
    y += h;
    r++;
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 1);
  return t;
};
let STONE: THREE.Texture | null = null;
/** u: 0..1 how far the hourglass has tipped over (P04..P05); shattered: the glass is gone, shards and sand on the floor */
export const Basement: React.FC<{ t: number; tip?: number; shattered?: boolean }> = ({ t, tip = 0, shattered = false }) => {
  if (!STONE) STONE = stoneTex();
  const { x0, x1, z0, z1, y0, y1 } = BSM;
  const W = x1 - x0, D = z1 - z0, H = y1 - y0;
  const wallM = new THREE.MeshStandardMaterial({ map: STONE, roughness: 0.92, side: THREE.BackSide });
  return (
    <group>
      {/* the room: a box seen from inside */}
      <mesh geometry={geoOf(`bsmRoom|${W.toFixed(2)}`, () => new THREE.BoxGeometry(W, H, D))} material={wallM} position={[(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]} receiveShadow />
      <mesh geometry={geoOf("bsmFloor", () => new THREE.PlaneGeometry(W - 0.02, D - 0.02))} material={plastic("#5a4636", { rough: 0.8 })} rotation={[-Math.PI / 2, 0, 0]} position={[(x0 + x1) / 2, y0 + 0.005, (z0 + z1) / 2]} receiveShadow />
      {/* a red carpet to the hourglass */}
      <mesh geometry={geoOf("bsmRug", () => new THREE.PlaneGeometry(4.5, 1.6))} material={plastic("#8a1a22", { rough: 0.9 })} rotation={[-Math.PI / 2, 0, 0]} position={[HG.x - 2.6, y0 + 0.01, HG.z]} receiveShadow />
      {/* ceiling beams */}
      {Array.from({ length: 6 }, (_, i) => (
        <B key={i} s={[W, 0.22, 0.3]} p={[(x0 + x1) / 2, y1 - 0.11, z0 + 1.2 + i * (D - 2.4) / 5]} c="#4a3020" />
      ))}
      {/* gold wall lamps */}
      {[[x1 - 0.1, z0 + 2.5], [x1 - 0.1, z1 - 2.5], [(x0 + x1) / 2, z0 + 0.1], [(x0 + x1) / 2, z1 - 0.1]].map(([x, z], i) => (
        <group key={i} position={[x, 0.9, z]}>
          <mesh geometry={geoOf("bsmLamp", () => new THREE.SphereGeometry(0.14, 12, 10))} material={glowGold(2.2)} />
          <Glow p={[0, 0, 0]} s={1.4} c="#ffb040" op={0.6} />
        </group>
      ))}
      {/* shelves of jars of sand (bottled years) on the back wall */}
      {[-3.6, 3.6].map((dz) => (
        <group key={dz} position={[x1 - 0.35, 0, HG.z + dz]}>
          {[-0.6, 0.3].map((y) => (
            <group key={y}>
              <B s={[0.5, 0.06, 1.8]} p={[0, y, 0]} c="#5a3a22" />
              {Array.from({ length: 5 }, (_, k) => (
                <mesh key={k} geometry={geoOf("jar", () => new THREE.CylinderGeometry(0.1, 0.1, 0.3, 12))} material={plastic("#ffd060", { rough: 0.3, emissive: "#d08010", ei: 0.9 + 0.3 * hash(k + y) })} position={[0, y + 0.18, -0.7 + k * 0.35]} />
              ))}
            </group>
          ))}
        </group>
      ))}
      {/* the funnel in the ceiling */}
      <mesh geometry={geoOf("funnel", () => new THREE.CylinderGeometry(0.6, 0.12, 0.6, 20, 1, true))} material={plastic("#e8b840", { rough: 0.25, side: THREE.DoubleSide })} position={[FUNNEL[0], FUNNEL[1], FUNNEL[2]]} />
      {shattered ? <Shards /> : <Hourglass t={t} tip={tip} />}
    </group>
  );
};
/** the giant hourglass (frame, two glass bulbs, glowing sand); tip 0..1 tips it over toward -x (the window side) */
export const Hourglass: React.FC<{ t: number; tip?: number }> = ({ t, tip = 0 }) => {
  const { x, z, h, r } = HG;
  const g = gold();
  const sandTop = 0.55, sandBot = 0.6;
  const fall = (k: number) => ((t * 1.3 + k * 0.17) % 1);
  return (
    <group position={[x - h * 0.0, BSM.y0, z]} rotation={[0, 0, tip * 1.5]}>
      {/* the frame: a base, a top, four columns */}
      <mesh geometry={geoOf("hgCap", () => new THREE.CylinderGeometry(1.0, 1.05, 0.22, 24))} material={g} position={[0, 0.11, 0]} castShadow />
      <mesh geometry={geoOf("hgCap", () => new THREE.CylinderGeometry(1.0, 1.05, 0.22, 24))} material={g} position={[0, h - 0.11, 0]} castShadow />
      {[0, 1, 2, 3].map((k) => (
        <mesh key={k} geometry={geoOf("hgCol", () => new THREE.CylinderGeometry(0.06, 0.06, h - 0.2, 10))} material={g} position={[Math.cos(k * Math.PI / 2 + 0.78) * 0.88, h / 2, Math.sin(k * Math.PI / 2 + 0.78) * 0.88]} />
      ))}
      {/* the glass: two bulbs and the neck */}
      {[1, -1].map((s) => (
        <mesh key={s} geometry={geoOf("hgBulb", () => new THREE.SphereGeometry(r, 28, 20))} position={[0, h / 2 + s * (h / 4 - 0.02), 0]} scale={[1, 1.12, 1]}>
          <meshPhysicalMaterial color="#e8f4ff" transparent opacity={0.22} roughness={0.05} metalness={0} clearcoat={1} depthWrite={false} />
        </mesh>
      ))}
      {/* the sand: a cone draining in the top bulb, a pile growing in the bottom one, the stream between */}
      <mesh geometry={geoOf("hgSandTop", () => new THREE.ConeGeometry(r * 0.88, r * 0.9, 24))} material={glowGold(1.5)} position={[0, h / 2 + 0.12 + sandTop * 0.3, 0]} rotation={[Math.PI, 0, 0]} />
      <mesh geometry={geoOf("hgSandBot", () => new THREE.ConeGeometry(r * 0.92, r * 0.85, 24))} material={glowGold(1.5)} position={[0, h / 4 - 0.12 + sandBot * 0.2, 0]} />
      <mesh geometry={geoOf("hgStream", () => new THREE.CylinderGeometry(0.025, 0.025, h / 2 - 0.3, 8))} material={glowGold(2.4)} position={[0, h / 2 - 0.1, 0]} />
      {Array.from({ length: 6 }, (_, k) => (
        <Glow key={k} p={[0, h / 2 - 0.05 - fall(k) * 0.7, 0]} s={0.18} c="#ffd060" op={0.8} />
      ))}
      <Glow p={[0, h / 2, 0]} s={3.6} c="#ffb030" op={0.35} />
      {/* the tap at the foot */}
      <mesh geometry={geoOf("hgTap", () => new THREE.CylinderGeometry(0.06, 0.06, 0.5, 10))} material={g} position={[-r - 0.05, 0.75, 0]} rotation={[0, 0, Math.PI / 2]} />
      <mesh geometry={geoOf("hgTapEnd", () => new THREE.CylinderGeometry(0.05, 0.08, 0.12, 10))} material={g} position={[-r - 0.28, 0.68, 0]} />
    </group>
  );
};
/** the shattered hourglass: the frame on its side, glass shards and spilled glowing sand */
export const Shards: React.FC = () => (
  <group position={[HG.x - 1.2, BSM.y0, HG.z]}>
    <group rotation={[0, 0, Math.PI / 2]} position={[0, 1.0, 0]}>
      <mesh geometry={geoOf("hgCap", () => new THREE.CylinderGeometry(1.0, 1.05, 0.22, 24))} material={gold()} position={[0, 1.4, 0]} />
    </group>
    <mesh geometry={geoOf("spill", () => new THREE.CylinderGeometry(1.8, 2.2, 0.12, 24))} material={glowGold(1.2)} position={[-0.6, 0.06, 0]} scale={[1.3, 1, 0.9]} />
    {Array.from({ length: 16 }, (_, i) => (
      <mesh key={i} geometry={geoOf("shard", () => new THREE.TetrahedronGeometry(0.18, 0))} position={[(hash(i) - 0.5) * 3.4, 0.08, (hash(i * 3) - 0.5) * 2.6]} rotation={[hash(i * 5) * 3, hash(i * 7) * 3, 0]}>
        <meshPhysicalMaterial color="#e8f4ff" transparent opacity={0.45} roughness={0.05} clearcoat={1} />
      </mesh>
    ))}
  </group>
);
/** the mayor's crystal glass: fill 0..1 of glowing sand */
export const Goblet: React.FC<{ fill: number }> = ({ fill }) => (
  <group>
    <mesh geometry={geoOf("gobBowl", () => new THREE.CylinderGeometry(0.075, 0.05, 0.16, 16, 1, true))} position={[0, 0.2, 0]}>
      <meshPhysicalMaterial color="#f0f8ff" transparent opacity={0.35} roughness={0.05} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
    <mesh geometry={geoOf("gobStem", () => new THREE.CylinderGeometry(0.012, 0.012, 0.1, 8))} position={[0, 0.08, 0]}>
      <meshPhysicalMaterial color="#f0f8ff" transparent opacity={0.5} roughness={0.05} />
    </mesh>
    <mesh geometry={geoOf("gobFoot", () => new THREE.CylinderGeometry(0.05, 0.05, 0.012, 16))} position={[0, 0.03, 0]}>
      <meshPhysicalMaterial color="#f0f8ff" transparent opacity={0.5} roughness={0.05} />
    </mesh>
    {fill > 0.02 ? <mesh geometry={geoOf("gobSand", () => new THREE.CylinderGeometry(0.068, 0.05, 1, 16))} material={glowGold(1.8)} position={[0, 0.125 + 0.07 * clamp(fill), 0]} scale={[1, 0.14 * clamp(fill), 1]} /> : null}
    {fill > 0.02 ? <Glow p={[0, 0.2, 0]} s={0.5} c="#ffc040" op={0.5 * clamp(fill)} /> : null}
  </group>
);

// ------------------------------------------------------------------ gold effects
/** a ribbon of glowing sand flowing along a curve from a to b (u 0..1: how far the head of the ribbon has got) */
export const GoldStream: React.FC<{ a: V3; b: V3; u: number; arc?: number; n?: number; t: number; seed?: number; w?: number }> = ({ a, b, u, arc = 3, n = 40, t, seed = 1, w = 0.25 }) => {
  if (u <= 0) return null;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const s0 = i / n;
    const s = s0 * Math.min(1, u) + (u > 1 ? (u - 1) : 0) * 0;
    if (s > u) continue;
    const k = clamp(s);
    const wob = Math.sin(t * 6 + i * 0.9 + seed) * w;
    const p: V3 = [a[0] + (b[0] - a[0]) * k + wob * 0.5, a[1] + (b[1] - a[1]) * k + Math.sin(Math.PI * k) * arc + Math.cos(t * 5 + i) * w * 0.4, a[2] + (b[2] - a[2]) * k + wob];
    out.push(<Glow key={i} p={p} s={0.16 + 0.14 * hash(i * 3 + seed)} c={i % 4 ? "#ffd060" : "#fff4c0"} op={0.85} />);
  }
  return <>{out}</>;
};
/** gold sparkles swirling up round someone who is losing (or getting back) years; k 0..1 strength */
export const Aura: React.FC<{ c: V3; t: number; k: number; h?: number; n?: number }> = ({ c, t, k, h = 1.9, n = 34 }) => {
  if (k <= 0.01) return null;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const ph = (t * 0.7 + hash(i * 1.9)) % 1;
    const a = t * 2.6 + i * 2.4;
    const r = 0.45 + 0.25 * Math.sin(i + t);
    out.push(<Glow key={i} p={[c[0] + Math.cos(a) * r, c[1] + ph * h, c[2] + Math.sin(a) * r]} s={0.12 + 0.12 * hash(i * 5)} c={i % 3 ? GOLD : "#fff6d0"} op={k * Math.sin(Math.PI * ph)} />);
  }
  out.push(<Glow key="core" p={[c[0], c[1] + h * 0.5, c[2]]} s={2.6} c="#ffc040" op={0.35 * k} />);
  return <>{out}</>;
};
/** bursts of gold high over the town: u 0..1 over the shot */
export const Fireworks: React.FC<{ c: V3; u: number; n?: number; seed?: number; R?: number }> = ({ c, u, n = 6, seed = 3, R = 9 }) => {
  const out: React.ReactNode[] = [];
  for (let b = 0; b < n; b++) {
    const t0 = hash(b * 3.3 + seed) * 0.5;
    const k = clamp((u - t0) / 0.5);
    if (k <= 0 || k >= 1) continue;
    const ctr: V3 = [c[0] + (hash(b * 5 + seed) - 0.5) * 28, c[1] + hash(b * 7 + seed) * 10, c[2] + (hash(b * 9 + seed) - 0.5) * 16];
    const e = 1 - Math.pow(1 - k, 2.4);
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2, el = (hash(i * 3 + b) - 0.5) * 2.4;
      const r = R * 0.5 * e * (0.7 + 0.3 * hash(i + b * 11));
      out.push(<Glow key={`${b}-${i}`} p={[ctr[0] + Math.cos(a) * Math.cos(el) * r, ctr[1] + Math.sin(el) * r - 3 * k * k, ctr[2] + Math.sin(a) * Math.cos(el) * r]} s={1.1 + 0.9 * (1 - k)} c={i % 3 ? "#ffd060" : "#fff4c8"} op={Math.min(1, (1 - k) * 1.3)} />);
    }
    out.push(<Glow key={`c${b}`} p={ctr} s={6 * (1 - k)} c="#ffc040" op={0.6 * (1 - k)} />);
  }
  return <>{out}</>;
};

// ------------------------------------------------------------------ Leo's kitchen
/** the kitchen: a bright room (x -3.5..3.5, z -3..3); the breakfast bar along x at BAR_Z; treadmills behind it facing -z */
export const KIT = { x0: -3.5, x1: 3.5, z0: -3, z1: 3, h: 2.7, barZ: -0.05, tmZ: 1.35 };
export const Kitchen: React.FC<{ t: number; treadmills?: boolean }> = ({ t, treadmills = true }) => {
  const { x0, x1, z0, z1, h, barZ } = KIT;
  const W = x1 - x0, D = z1 - z0;
  const wallM = plastic("#f6efe2", { rough: 0.9, side: THREE.BackSide });
  return (
    <group>
      <mesh geometry={geoOf("kitRoom", () => new THREE.BoxGeometry(W, h, D))} material={wallM} position={[0, h / 2, 0]} receiveShadow />
      <mesh geometry={geoOf("kitFloor", () => new THREE.PlaneGeometry(W - 0.02, D - 0.02))} material={plastic("#c8a478", { rough: 0.5 })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow />
      {/* the big window in the back wall, the morning sun outside */}
      <group position={[0.4, 1.55, z1 - 0.02]} rotation={[0, Math.PI, 0]}>
        <mesh geometry={rbox(2.6, 1.5, 0.08, 0.02)} material={plastic("#ffffff", { rough: 0.5 })} position={[0, 0, 0.01]} />
        <mesh geometry={geoOf("kitGlass", () => new THREE.PlaneGeometry(2.4, 1.3))} material={plastic("#d8ecff", { rough: 0.2, emissive: "#c8e4ff", ei: 1.6 })} position={[0, 0, -0.04]} />
        <mesh geometry={rbox(0.06, 1.3, 0.06, 0.01)} material={plastic("#ffffff", { rough: 0.5 })} position={[0, 0, -0.06]} />
      </group>
      {/* back counter with cabinets and a fridge along the back wall */}
      <B s={[2.0, 0.9, 0.6]} p={[-2.3, 0.45, z1 - 0.32]} c="#4a7a9a" />
      <B s={[2.1, 0.05, 0.66]} p={[-2.3, 0.92, z1 - 0.32]} c="#f2f0ea" />
      <B s={[2.0, 0.8, 0.4]} p={[-2.3, 2.1, z1 - 0.22]} c="#4a7a9a" />
      <B s={[0.9, 2.0, 0.7]} p={[2.9, 1.0, z1 - 0.38]} c="#e8eaec" />
      <B s={[0.04, 0.5, 0.04]} p={[2.5, 1.35, z1 - 0.75]} c="#8a8c90" />
      {/* the breakfast bar: white top on blue panels, three bowls and a cereal box */}
      <B s={[4.6, 1.0, 0.56]} p={[0.2, 0.5, barZ]} c="#5a8aaa" />
      <B s={[4.8, 0.06, 0.66]} p={[0.2, 1.03, barZ]} c="#f6f4ee" />
      {[-0.75, 1.15].map((x) => (
        <Bowl key={x} p={[x, 1.06, barZ + 0.1]} />
      ))}
      <B s={[0.24, 0.36, 0.08]} p={[-0.5, 1.24, barZ - 0.1]} c="#e8402a" />
      <mesh geometry={geoOf("juice", () => new THREE.CylinderGeometry(0.05, 0.05, 0.2, 12))} material={plastic("#f4a020", { rough: 0.3 })} position={[0.9, 1.16, barZ]} />
      {/* a hanging lamp, a plant */}
      <mesh geometry={geoOf("kitLamp", () => new THREE.ConeGeometry(0.3, 0.3, 20, 1, true))} material={plastic("#2a2a30", { rough: 0.4, side: THREE.DoubleSide })} position={[-2.4, 2.4, barZ]} />
      <mesh geometry={geoOf("pot", () => new THREE.CylinderGeometry(0.18, 0.14, 0.32, 12))} material={plastic("#c86a3a", { rough: 0.7 })} position={[-3.1, 0.16, -2.6]} />
      <mesh geometry={geoOf("plant", () => new THREE.IcosahedronGeometry(0.42, 1))} material={plastic("#4a9a3a", { rough: 0.85, flat: true })} position={[-3.1, 0.62, -2.6]} />
      <pointLight position={[0.2, 2.0, -1.2]} color="#fff0d8" intensity={6} distance={7} decay={2} />
      {/* the treadmills */}
      {treadmills
        ? [-0.75, 0.2, 1.1].map((x) => (
        <Treadmill key={x} p={[x, 0, KIT.tmZ]} yaw={Math.PI} t={t} v={1.2} />
      ))
        : null}
    </group>
  );
};
