// The town of "The Running Town" (our own design): a sunny little suburb in green hills, nothing like the earlier towns.
//   the street     an asphalt road along x at z 14 (10.5..17.5) with a dashed yellow centre line, white edge lines and a
//                  zebra crossing; concrete sidewalks either side (17.5..19.5 and 8.5..10.5) with a grass verge
//   the houses     painted clapboard houses (sky blue, butter yellow, mint, coral, white) with shingle roofs, white
//                  front porches on posts, picket fences, mailboxes, lawns; south fronts at z 24 (face -z), north fronts
//                  at z 4 (face +z); Leo's house is the blue one at x -3 (south)
//   the mansion    Mayor Grimwood's golden mansion closing the street to the east (x 52, facing -x) on a raised lawn:
//                  white walls, gold trim, a golden porch with gold columns and a gold rocking chair, a balcony, a dome;
//                  a tall black iron fence across the street end at x 41 with a gate and a gold plaque on the pillar;
//                  a basement window low on the front (glowing gold at night)
//   round green trees, hedges, fire hydrants, street lamps (lit at night), a ring of soft green hills
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic, rbox } from "../blocky/mat";
import { hash } from "../blocky/motion";
import type { V3 } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { Glow } from "../goodbye/Fog";
import { groundTex } from "../sword/Sets";
import { B } from "../text/Sets";
import { roofGeo } from "../stones/Town2";

export const RD = { z: 14, half: 3.5, x0: -80, x1: 38.5, walk: 2.0, southFront: 24, northFront: 4 };
export const MAN = { x: 52, z: 14, w: 17, d: 12, h: 8.4, base: 1.2, fenceX: 39.0, gateW: 4.4 };
/** the gold plaque on the gate pillar (south pillar, street side) */
export const PLAQUE: V3 = [MAN.fenceX - 0.42, 2.3, MAN.z + MAN.gateW / 2 + 0.55];
/** the porch of the mansion: the top step and the rocking chair */
export const PORCH = { x: MAN.x - MAN.d / 2 - 2.2, y: MAN.base, z: MAN.z };
export const CHAIR: V3 = [PORCH.x + 0.4, PORCH.y, MAN.z + 1.3];
/** the basement window, low on the front of the mansion (south of the porch) */
export const BWIN: V3 = [MAN.x - MAN.d / 2 - 0.02, MAN.base + 0.42, MAN.z + 5.4];
/** the house walls start above the basement window (the basement shows through it); a stone plinth band below */
export const PLINTH = 0.88;
export const LEO_HOUSE_X = -3;

// ------------------------------------------------------------------ textures
const asphaltTex = () => {
  const t = canvasTexture("asphalt3", 512, 512, (g, W, H) => {
    g.fillStyle = "#3e4044";
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) {
      const v = 50 + Math.floor(50 * hash(i * 1.37));
      g.fillStyle = `rgb(${v},${v + 1},${v + 4})`;
      g.fillRect(hash(i * 2.1) * W, hash(i * 3.7) * H, 2, 2);
    }
    // a few tar seams
    g.strokeStyle = "rgba(20,20,22,0.45)";
    g.lineWidth = 3;
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      g.moveTo(hash(k * 5) * W, 0);
      g.bezierCurveTo(hash(k * 7) * W, H * 0.3, hash(k * 9) * W, H * 0.6, hash(k * 11) * W, H);
      g.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(30, 2);
  return t;
};
const concreteTex = () => {
  const t = canvasTexture("concrete3", 256, 256, (g, W, H) => {
    g.fillStyle = "#c8c6c0";
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2500; i++) {
      const v = hash(i * 1.3);
      g.fillStyle = v > 0.5 ? `rgba(255,255,255,${0.12 * v})` : `rgba(0,0,0,${0.08 * (1 - v)})`;
      g.fillRect(hash(i * 2.9) * W, hash(i * 4.1) * H, 2, 2);
    }
    g.fillStyle = "rgba(60,60,60,0.35)";
    g.fillRect(0, 0, 3, H);
    g.fillRect(W / 2, 0, 2, H);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(60, 1);
  return t;
};
const sidingTex = (key: string, base: string) =>
  canvasTexture(`siding3|${key}`, 256, 256, (g, W, H) => {
    const c = new THREE.Color(base);
    g.fillStyle = base;
    g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 16) {
      // each board: lit on top, a shadow line under the lap
      const j = 0.96 + 0.06 * hash(y * 0.7);
      g.fillStyle = `rgb(${Math.min(255, c.r * 255 * j)},${Math.min(255, c.g * 255 * j)},${Math.min(255, c.b * 255 * j)})`;
      g.fillRect(0, y, W, 16);
      g.fillStyle = "rgba(255,255,255,0.18)";
      g.fillRect(0, y, W, 2);
      g.fillStyle = "rgba(0,0,0,0.22)";
      g.fillRect(0, y + 13, W, 3);
    }
  });
const shingleTex = (key: string, base: string) =>
  canvasTexture(`shingle3|${key}`, 256, 256, (g, W, H) => {
    g.fillStyle = base;
    g.fillRect(0, 0, W, H);
    const c = new THREE.Color(base);
    for (let r = 0; r < 20; r++)
      for (let k = 0; k < 12; k++) {
        const j = 0.82 + 0.3 * hash(r * 5 + k * 11);
        g.fillStyle = `rgb(${Math.min(255, c.r * 255 * j)},${Math.min(255, c.g * 255 * j)},${Math.min(255, c.b * 255 * j)})`;
        g.fillRect(k * 22 + (r % 2) * 11 - 11, r * 13, 21, 12);
        g.fillStyle = "rgba(0,0,0,0.3)";
        g.fillRect(k * 22 + (r % 2) * 11 - 11, r * 13 + 11, 21, 2);
      }
  });
const winTex3 = (lit: boolean) =>
  canvasTexture(`win3|${lit}`, 128, 160, (g, W, H) => {
    if (lit) {
      const gr = g.createRadialGradient(W / 2, H * 0.6, 10, W / 2, H * 0.6, H);
      gr.addColorStop(0, "#fff0c0");
      gr.addColorStop(1, "#e0a050");
      g.fillStyle = gr;
    } else {
      const gr = g.createLinearGradient(0, 0, W, H);
      gr.addColorStop(0, "#c8e0f4");
      gr.addColorStop(0.45, "#6a90b0");
      gr.addColorStop(1, "#34485c");
      g.fillStyle = gr;
    }
    g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(255,255,255,0.25)";
    g.beginPath();
    g.moveTo(10, H - 10);
    g.lineTo(W * 0.55, 10);
    g.lineTo(W * 0.75, 10);
    g.lineTo(30, H - 10);
    g.fill();
    g.fillStyle = "#ffffff";
    g.fillRect(W / 2 - 3, 0, 6, H);
    g.fillRect(0, H / 2 - 3, W, 6);
  });
const lawnTex = () => groundTex("lawn3", "#5c9a3e", "#78b24c", 14);
const plaqueTex = () =>
  canvasTexture("plaque3", 512, 256, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, "#f8d870");
    gr.addColorStop(0.5, "#c89428");
    gr.addColorStop(1, "#f0c850");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = "#7a5410";
    g.lineWidth = 10;
    g.strokeRect(12, 12, W - 24, H - 24);
    g.fillStyle = "#3a2608";
    g.textAlign = "center";
    g.font = "bold 48px Poppins, sans-serif";
    g.fillText("MAYOR GRIMWOOD", W / 2, H * 0.44);
    g.font = "bold 46px Poppins, sans-serif";
    g.fillText("BORN 1626", W / 2, H * 0.76);
  });

// ------------------------------------------------------------------ a suburban house
const SIDING = ["#8ab8e0", "#f2dc8a", "#a8dcc0", "#f0a890", "#f4f2ec", "#c8b8e8", "#f4c4a0"];
const SHINGLE = ["#4a4e5a", "#6a4a3e", "#3e4a5a", "#5a5a5e"];
const DOORS = ["#c83a3a", "#2a4a8a", "#2a6a4a", "#f4f2ec", "#e8a030"];
export const House3: React.FC<{ x: number; z: number; face: 1 | -1; seed: number; night: boolean; w?: number; col?: string }> = ({ x, z, face, seed, night, w = 8, col }) => {
  const d = 7.5, h = 5.6, rh = 2.6;
  const c = col ?? SIDING[seed % SIDING.length];
  const wall = plastic("#ffffff", { rough: 0.8, map: sidingTex(c, c) });
  const roofC = SHINGLE[seed % SHINGLE.length];
  const trim = "#ffffff";
  const wins: React.ReactNode[] = [];
  const winAt = (wx: number, wy: number, k: string) => {
    const lit = night && hash(seed * 13 + wx * 3 + wy) > 0.3;
    wins.push(
      <group key={k} position={[wx, wy, d / 2 + 0.03]}>
        <mesh geometry={rbox(1.3, 1.6, 0.08, 0.02)} material={plastic(trim, { rough: 0.5 })} position={[0, 0, -0.01]} />
        <mesh geometry={geoOf("win3", () => new THREE.PlaneGeometry(1.1, 1.4))} position={[0, 0, 0.035]}>
          <meshStandardMaterial map={winTex3(lit)} emissive={lit ? "#ffb868" : "#000000"} emissiveMap={winTex3(lit)} emissiveIntensity={lit ? 1.3 : 0} roughness={lit ? 0.6 : 0.12} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} geometry={rbox(0.4, 1.6, 0.05, 0.02)} material={plastic(mix3(c, "#203040", 0.55), { rough: 0.6 })} position={[s * 0.88, 0, 0.02]} />
        ))}
        {lit ? <Glow p={[0, 0, 0.3]} s={1.4} c="#ffb868" op={0.24} /> : null}
      </group>,
    );
  };
  winAt(-w / 2 + 1.6, 1.7, "a");
  winAt(w / 2 - 1.6, 1.7, "b");
  winAt(-w / 2 + 1.6, 4.3, "c");
  winAt(w / 2 - 1.6, 4.3, "d");
  winAt(0, 4.3, "e");
  const doorC = DOORS[(seed * 3) % DOORS.length];
  return (
    <group position={[x, 0, z - (face * d) / 2]} rotation={[0, face > 0 ? 0 : Math.PI, 0]}>
      <mesh geometry={rbox(w, h, d, 0.04)} material={wall} position={[0, h / 2, 0]} castShadow receiveShadow />
      <B s={[w + 0.1, 0.4, d + 0.1]} p={[0, 0.2, 0]} c="#9a9a96" rough={0.95} />
      {/* white corner boards, the roof and its gables */}
      {[-1, 1].map((s) => (
        <B key={s} s={[0.18, h, 0.18]} p={[s * (w / 2), h / 2, d / 2]} c={trim} />
      ))}
      <mesh geometry={roofGeo(w, d, rh)} material={plastic("#ffffff", { rough: 0.85, map: shingleTex(roofC, roofC) })} position={[0, h, 0]} castShadow receiveShadow />
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={gableGeo3(d, rh)} material={wall} position={[s * (w / 2 - 0.01), h, 0]} rotation={[0, (s * Math.PI) / 2, 0]} />
      ))}
      {/* the front porch: a deck, white posts, a little roof, steps */}
      <group position={[0, 0, d / 2]}>
        <B s={[3.6, 0.5, 2.0]} p={[0, 0.25, 1.0]} c="#e8e4dc" />
        <B s={[1.6, 0.25, 0.5]} p={[0, 0.12, 2.25]} c="#d8d4cc" />
        {[-1, 1].map((s) => (
          <B key={s} s={[0.16, 2.6, 0.16]} p={[s * 1.65, 1.8, 1.85]} c={trim} />
        ))}
        <B s={[3.9, 0.18, 2.3]} p={[0, 3.15, 1.05]} c={trim} />
        <mesh geometry={rbox(1.1, 2.2, 0.08, 0.02)} material={plastic(doorC, { rough: 0.45 })} position={[0, 1.6, 0.05]} />
        <mesh geometry={geoOf("knob3", () => new THREE.SphereGeometry(0.05, 10, 8))} material={plastic("#d8b040", { rough: 0.3 })} position={[0.38, 1.55, 0.12]} />
        {night ? <Glow p={[0, 2.85, 0.6]} s={0.9} c="#ffc878" op={0.55} /> : null}
      </group>
      {wins}
      <Blob p={[0, 0, d / 2 + 0.4]} sx={w} sz={1.2} op={0.4} />
    </group>
  );
};
const mix3 = (a: string, b: string, k: number) => {
  const c = new THREE.Color(a).lerp(new THREE.Color(b), k);
  return `#${c.getHexString()}`;
};
const gableGeo3 = (d: number, rh: number) =>
  geoOf(`gable3|${d.toFixed(1)}|${rh.toFixed(1)}`, () => {
    const sh = new THREE.Shape();
    sh.moveTo(-d / 2, 0);
    sh.lineTo(0, rh);
    sh.lineTo(d / 2, 0);
    sh.closePath();
    return new THREE.ShapeGeometry(sh);
  });

// ------------------------------------------------------------------ street furniture
const Picket: React.FC<{ x0: number; x1: number; z: number; gap?: [number, number] }> = ({ x0, x1, z, gap }) => {
  const n = Math.floor((x1 - x0) / 0.32);
  const white = plastic("#f6f4ee", { rough: 0.55 });
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + i * 0.32;
        if (gap && x > gap[0] && x < gap[1]) return null;
        return <mesh key={i} geometry={geoOf("picket3", () => new THREE.BoxGeometry(0.1, 0.9, 0.04))} material={white} position={[x, 0.45, z]} castShadow />;
      })}
      {[0.25, 0.68].map((y) => (
        <mesh key={y} geometry={rbox(x1 - x0, 0.07, 0.05, 0.01)} material={white} position={[(x0 + x1) / 2, y, z - 0.04]} />
      ))}
    </group>
  );
};
const Mailbox: React.FC<{ p: V3; c: string }> = ({ p, c }) => (
  <group position={p}>
    <B s={[0.1, 1.0, 0.1]} p={[0, 0.5, 0]} c="#6a4a32" />
    <mesh geometry={rbox(0.32, 0.3, 0.5, 0.12)} material={plastic(c, { rough: 0.35 })} position={[0, 1.12, 0]} castShadow />
    <B s={[0.04, 0.2, 0.06]} p={[0.18, 1.25, -0.1]} c="#d83a2a" />
  </group>
);
const Hydrant: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh geometry={geoOf("hyd3", () => new THREE.CylinderGeometry(0.16, 0.18, 0.7, 12))} material={plastic("#d8302a", { rough: 0.35 })} position={[0, 0.35, 0]} castShadow />
    <mesh geometry={geoOf("hyd3cap", () => new THREE.SphereGeometry(0.17, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2))} material={plastic("#d8302a", { rough: 0.35 })} position={[0, 0.7, 0]} />
    <mesh geometry={geoOf("hyd3arm", () => new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8))} material={plastic("#e8e4dc", { rough: 0.4 })} position={[0, 0.48, 0]} rotation={[0, 0, Math.PI / 2]} />
  </group>
);
export const Tree3: React.FC<{ p: V3; s?: number; seed: number }> = ({ p, s = 1, seed }) => (
  <group position={p} scale={s}>
    <mesh geometry={geoOf("tree3Trunk", () => new THREE.CylinderGeometry(0.18, 0.28, 2.8, 8))} material={plastic("#5a4232", { rough: 0.9 })} position={[0, 1.4, 0]} castShadow />
    <mesh geometry={geoOf("tree3Crown", () => new THREE.IcosahedronGeometry(1.9, 2))} material={plastic(hash(seed) > 0.5 ? "#4e9a3a" : "#5aa848", { rough: 0.85, flat: true })} position={[0, 4.1, 0]} castShadow />
    <mesh geometry={geoOf("tree3Crown2", () => new THREE.IcosahedronGeometry(1.3, 1))} material={plastic("#6ab854", { rough: 0.85, flat: true })} position={[0.6 * (hash(seed * 3) - 0.5), 5.2, 0.6 * (hash(seed * 5) - 0.5)]} castShadow />
  </group>
);
const Hedge: React.FC<{ p: V3; w: number }> = ({ p, w }) => <mesh geometry={rbox(w, 0.9, 0.8, 0.3)} material={plastic("#3e7a32", { rough: 0.9, flat: true })} position={[p[0], 0.45, p[2]]} castShadow receiveShadow />;
export const StreetLamp3: React.FC<{ p: V3; night: boolean; face: 1 | -1 }> = ({ p, night, face }) => (
  <group position={p}>
    <mesh geometry={geoOf("lamp3pole", () => new THREE.CylinderGeometry(0.07, 0.09, 4.6, 8))} material={plastic("#2a2c30", { rough: 0.4 })} position={[0, 2.3, 0]} castShadow />
    <B s={[0.12, 0.12, 1.1]} p={[0, 4.55, -face * 0.5]} c="#2a2c30" />
    <mesh geometry={rbox(0.36, 0.16, 0.6, 0.05)} material={plastic(night ? "#fff0c8" : "#e8e8e0", { rough: 0.3, emissive: night ? "#ffd890" : undefined, ei: night ? 2.2 : undefined })} position={[0, 4.42, -face * 1.0]} />
    {night ? <Glow p={[0, 4.2, -face * 1.0]} s={2.2} c="#ffd890" op={0.4} /> : null}
  </group>
);
export const LAMPS3: [number, number, 1 | -1][] = (() => {
  const out: [number, number, 1 | -1][] = [];
  for (let x = -60; x <= 36; x += 14) {
    if (x + 7 < 37) out.push([x + 7, RD.z + RD.half + 0.5, 1]);
    out.push([x, RD.z - RD.half - 0.5, -1]);
  }
  return out;
})();

// ------------------------------------------------------------------ the mansion
const gold = () => plastic("#e8b840", { rough: 0.22 });
const Mansion: React.FC<{ night: boolean }> = ({ night }) => {
  const { x, z, w, d, h, base } = MAN;
  const white = plastic("#ffffff", { rough: 0.6, map: sidingTex("mansion", "#f6f2e8") });
  const g = gold();
  const fx = x - d / 2; // the front face (looks -x)
  const wins: React.ReactNode[] = [];
  for (let f = 0; f < 2; f++)
    for (let i = 0; i < 6; i++) {
      const wz = z - w / 2 + 1.5 + i * ((w - 3) / 5);
      if (f === 0 && Math.abs(wz - z) < 2.2) continue;
      const lit = night && hash(i * 7 + f * 3) > 0.35;
      wins.push(
        <group key={`${f}-${i}`} position={[fx - 0.03, base + 2.0 + f * 3.6, wz]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh geometry={rbox(1.4, 2.2, 0.1, 0.02)} material={g} position={[0, 0, -0.01]} />
          <mesh geometry={geoOf("manWin", () => new THREE.PlaneGeometry(1.15, 1.95))} position={[0, 0, 0.06]}>
            <meshStandardMaterial map={winTex3(lit)} emissive={lit ? "#ffc060" : "#000000"} emissiveMap={winTex3(lit)} emissiveIntensity={lit ? 1.4 : 0} roughness={0.1} />
          </mesh>
          {lit ? <Glow p={[0, 0, 0.3]} s={1.8} c="#ffc060" op={0.25} /> : null}
        </group>,
      );
    }
  return (
    <group>
      {/* the raised lawn and the wide front steps */}
      {/* the raised lawn, in four blocks round the house (the basement under the house shows through its window) */}
      {[
        [42, fx, z - w / 2 - 8, z + w / 2 + 8],
        [x + d / 2, 66, z - w / 2 - 8, z + w / 2 + 8],
        [fx, x + d / 2, z - w / 2 - 8, z - w / 2],
        [fx, x + d / 2, z + w / 2, z + w / 2 + 8],
      ].map(([a0, a1, b0, b1], i) => (
        <mesh key={i} geometry={rbox(a1 - a0, base, b1 - b0, 0.05)} material={plastic("#ffffff", { rough: 0.95, map: lawnTex() })} position={[(a0 + a1) / 2, base / 2, (b0 + b1) / 2]} receiveShadow castShadow />
      ))}
      {Array.from({ length: 4 }, (_, i) => (
        <B key={i} s={[0.55, (base * (i + 1)) / 4, 5.2]} p={[fx - 6.0 + i * 0.55, (base * (i + 1)) / 8, z]} c="#e8e2d2" />
      ))}
      {/* the path to the porch */}
      <B s={[4.2, 0.04, 2.6]} p={[fx - 2.2, base + 0.02, z]} c="#e8e2d2" cast={false} />
      {/* the house */}
      <mesh geometry={rbox(d, h - PLINTH, w, 0.06)} material={white} position={[x, base + PLINTH + (h - PLINTH) / 2, z]} castShadow receiveShadow />
      {/* the stone plinth band, open at the basement window */}
      {(() => {
        const st = plastic("#9a9088", { rough: 0.95 });
        const wz0 = BWIN[2] - 0.98, wz1 = BWIN[2] + 0.98;
        const y = base + PLINTH / 2;
        return (
          <group>
            <mesh geometry={rbox(0.3, PLINTH, wz0 - (z - w / 2), 0.02)} material={st} position={[fx + 0.15, y, (z - w / 2 + wz0) / 2]} castShadow receiveShadow />
            <mesh geometry={rbox(0.3, PLINTH, z + w / 2 - wz1, 0.02)} material={st} position={[fx + 0.15, y, (wz1 + z + w / 2) / 2]} castShadow receiveShadow />
            <mesh geometry={rbox(d, PLINTH, 0.3, 0.02)} material={st} position={[x, y, z - w / 2 + 0.15]} castShadow />
            <mesh geometry={rbox(d, PLINTH, 0.3, 0.02)} material={st} position={[x, y, z + w / 2 - 0.15]} castShadow />
            <mesh geometry={rbox(0.3, PLINTH, w, 0.02)} material={st} position={[x + d / 2 - 0.15, y, z]} castShadow />
          </group>
        );
      })()}
      <mesh geometry={rbox(d + 0.3, 0.3, w + 0.3, 0.04)} material={g} position={[x, base + h, z]} />
      <mesh geometry={rbox(d + 0.2, 0.18, w + 0.2, 0.04)} material={g} position={[x, base + 3.6, z]} />
      {/* the roof and the golden dome */}
      <mesh geometry={roofGeo(d, w, 3.2)} material={plastic("#ffffff", { rough: 0.6, map: shingleTex("mansionRoof", "#3a3440") })} position={[x, base + h + 0.15, z]} rotation={[0, Math.PI / 2, 0]} castShadow />
      <mesh geometry={geoOf("manDome", () => new THREE.SphereGeometry(2.0, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2))} material={g} position={[x, base + h + 3.0, z]} castShadow />
      <mesh geometry={geoOf("manSpire", () => new THREE.ConeGeometry(0.25, 1.6, 12))} material={g} position={[x, base + h + 5.7, z]} />
      {/* the golden porch: a deck, six gold columns, a roof that is the balcony above with a gold rail */}
      <group position={[fx - 2.2, base, z]}>
        <B s={[4.4, 0.3, 9.0]} p={[0, 0.15, 0]} c="#f0e6c8" />
        {[-3.9, -2.3, 2.3, 3.9].map((zz) => (
          <mesh key={zz} geometry={geoOf("manCol", () => new THREE.CylinderGeometry(0.22, 0.26, 3.4, 16))} material={g} position={[-1.8, 2.0, zz]} castShadow />
        ))}
        <B s={[4.6, 0.3, 9.4]} p={[0, 3.75, 0]} c="#f6f2e8" />
        <mesh geometry={rbox(4.6, 0.12, 9.4, 0.02)} material={g} position={[0, 3.6, 0]} />
        {/* the balcony rail */}
        {Array.from({ length: 19 }, (_, i) => (
          <mesh key={i} geometry={geoOf("balPost", () => new THREE.CylinderGeometry(0.04, 0.04, 0.9, 8))} material={g} position={[-2.2, 4.35, -4.5 + i * 0.5]} />
        ))}
        <mesh geometry={rbox(0.1, 0.1, 9.2, 0.03)} material={g} position={[-2.2, 4.82, 0]} />
        {/* the front door: double, white with gold */}
        <mesh geometry={rbox(0.12, 2.8, 2.2, 0.02)} material={plastic("#f4ead0", { rough: 0.4 })} position={[2.17, 1.7, 0]} />
        <mesh geometry={rbox(0.14, 0.06, 2.3, 0.02)} material={g} position={[2.15, 3.12, 0]} />
        {[-0.3, 0.3].map((zz) => (
          <mesh key={zz} geometry={geoOf("manKnob", () => new THREE.SphereGeometry(0.07, 10, 8))} material={g} position={[2.06, 1.6, zz]} />
        ))}
        {night ? <Glow p={[-0.5, 3.2, 0]} s={2.4} c="#ffd070" op={0.5} /> : null}
      </group>
      {/* the basement window: a low half-sunk window in a gold frame beside the porch */}
      <group position={BWIN} rotation={[0, -Math.PI / 2, 0]}>
        {/* the frame: four gold bars round the opening */}
        <mesh geometry={rbox(1.9, 0.09, 0.12, 0.02)} material={g} position={[0, 0.43, 0]} />
        <mesh geometry={rbox(1.9, 0.09, 0.12, 0.02)} material={g} position={[0, -0.43, 0]} />
        <mesh geometry={rbox(0.09, 0.95, 0.12, 0.02)} material={g} position={[0.9, 0, 0]} />
        <mesh geometry={rbox(0.09, 0.95, 0.12, 0.02)} material={g} position={[-0.9, 0, 0]} />
        <mesh geometry={geoOf("bwinGlass", () => new THREE.PlaneGeometry(1.7, 0.78))} position={[0, 0, 0.06]}>
          <meshStandardMaterial color={night ? "#ffe0a0" : "#8aa0b0"} transparent opacity={0.12} roughness={0.05} depthWrite={false} />
        </mesh>
        {[-0.4, 0, 0.4].map((xx) => (
          <mesh key={xx} geometry={rbox(0.04, 0.8, 0.04, 0.01)} material={g} position={[xx, 0, 0.09]} />
        ))}
        {night ? <Glow p={[0, 0, 0.9]} s={2.2} c="#ffb040" op={0.25} /> : null}
      </group>
      {/* a light well dug in front of the basement window */}
      <B s={[0.9, 0.08, 2.3]} p={[BWIN[0] - 0.5, base + 0.01, BWIN[2]]} c="#8a8480" cast={false} />
      {wins}
      {/* the golden rocking chair and a little table with the lemonade jug */}
      <group position={CHAIR} rotation={[0, -Math.PI / 2, 0]}>
        <B s={[0.9, 0.12, 0.8]} p={[0, 0.55, 0]} c="#e8b840" />
        <B s={[0.9, 1.1, 0.12]} p={[0, 1.1, -0.38]} c="#e8b840" />
        {[-1, 1].map((s) => (
          <mesh key={s} geometry={geoOf("rocker", () => new THREE.TorusGeometry(0.7, 0.04, 6, 24, 1.2))} material={g} position={[s * 0.42, 0.72, 0]} rotation={[0, Math.PI / 2, -Math.PI / 2 - 0.6]} />
        ))}
      </group>
      <group position={[CHAIR[0], CHAIR[1], CHAIR[2] - 1.05]}>
        <mesh geometry={geoOf("lemTable", () => new THREE.CylinderGeometry(0.35, 0.35, 0.06, 20))} material={plastic("#f6f2e8", { rough: 0.4 })} position={[0, 0.75, 0]} />
        <mesh geometry={geoOf("lemLeg", () => new THREE.CylinderGeometry(0.04, 0.04, 0.75, 8))} material={g} position={[0, 0.37, 0]} />
        <mesh geometry={geoOf("lemJug", () => new THREE.CylinderGeometry(0.1, 0.12, 0.3, 16))} position={[0.08, 0.93, 0]}>
          <meshPhysicalMaterial color="#f8ec80" transmission={0.4} roughness={0.1} transparent opacity={0.85} />
        </mesh>
      </group>
      {/* the iron fence across the street end, the gate pillars and the plaque */}
      {[-1, 1].map((s) => {
        const zIn = z + s * (MAN.gateW / 2 + 0.55);
        const zOut = z + s * 22;
        const len = Math.abs(zOut - zIn);
        return (
          <group key={s}>
            <B s={[0.8, 3.0, 0.8]} p={[MAN.fenceX, 1.5, zIn]} c="#f0eadc" />
            <mesh geometry={geoOf("pillarBall", () => new THREE.SphereGeometry(0.4, 16, 12))} material={g} position={[MAN.fenceX, 3.4, zIn]} />
            {Array.from({ length: Math.floor(len / 0.35) }, (_, i) => (
              <mesh key={i} geometry={geoOf("fenceBar", () => new THREE.CylinderGeometry(0.03, 0.03, 2.4, 6))} material={plastic("#1a1a1e", { rough: 0.35 })} position={[MAN.fenceX, 1.2, zIn + s * (0.6 + i * 0.35)]} />
            ))}
            <mesh geometry={rbox(0.06, 0.08, len, 0.02)} material={plastic("#1a1a1e", { rough: 0.35 })} position={[MAN.fenceX, 2.3, (zIn + zOut) / 2]} />
            <mesh geometry={rbox(0.06, 0.08, len, 0.02)} material={plastic("#1a1a1e", { rough: 0.35 })} position={[MAN.fenceX, 0.35, (zIn + zOut) / 2]} />
          </group>
        );
      })}
      {/* the gate: two open iron leaves with gold tips */}
      {[-1, 1].map((s) => (
        <group key={s} position={[MAN.fenceX, 0, z + s * (MAN.gateW / 2)]} rotation={[0, -s * 1.2, 0]}>
          {Array.from({ length: 6 }, (_, i) => (
            <mesh key={i} geometry={geoOf("gateBar", () => new THREE.CylinderGeometry(0.035, 0.035, 2.7, 6))} material={plastic("#1a1a1e", { rough: 0.35 })} position={[0, 1.35, -s * (0.2 + i * 0.36)]} />
          ))}
          <mesh geometry={rbox(0.06, 0.1, 2.1, 0.02)} material={g} position={[0, 2.5, -s * 1.1]} />
        </group>
      ))}
      <mesh geometry={geoOf("plaque", () => new THREE.PlaneGeometry(1.4, 0.7))} position={PLAQUE} rotation={[0, -Math.PI / 2, 0]}>
        <meshStandardMaterial map={plaqueTex()} roughness={0.25} metalness={0.05} emissive="#806020" emissiveIntensity={night ? 0.6 : 0.2} emissiveMap={plaqueTex()} />
      </mesh>
      {/* trimmed cone bushes either side of the steps */}
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={geoOf("coneBush", () => new THREE.ConeGeometry(0.7, 2.4, 10))} material={plastic("#2e6a2a", { rough: 0.9, flat: true })} position={[fx - 3.4, base + 1.2, z + s * 3.6]} castShadow />
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ hills all round
const HillRing: React.FC<{ night: boolean }> = ({ night }) => {
  const geo = geoOf("hillRing3", () => {
    const g = new THREE.CylinderGeometry(190, 220, 1, 96, 6, true);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const col: number[] = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const a = Math.atan2(z, x);
      const top = y > 0;
      const hgt = top ? 14 + 10 * Math.sin(a * 5) + 6 * Math.sin(a * 11 + 1) + 4 * Math.sin(a * 17) : -2;
      pos.setY(i, hgt);
      const c = new THREE.Color(top ? "#5a9a4a" : "#3e7a34");
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  });
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial vertexColors side={THREE.BackSide} roughness={1} color={night ? "#3a4a6a" : "#ffffff"} />
    </mesh>
  );
};

// ------------------------------------------------------------------ lots
type Lot3 = { x: number; z: number; face: 1 | -1; seed: number; w: number; col?: string };
let LOTS3: Lot3[] | null = null;
export const lots3 = (): Lot3[] => {
  if (LOTS3) return LOTS3;
  const out: Lot3[] = [];
  let s = 1;
  for (const x of [-66, -55, -44, -33, -22, -12, LEO_HOUSE_X, 7, 17, 27]) out.push({ x, z: RD.southFront, face: -1, seed: s++, w: 8 + (x === LEO_HOUSE_X ? 1 : 0), col: x === LEO_HOUSE_X ? "#8ab8e0" : undefined });
  for (const x of [-64, -53, -42, -31, -20, -9, 2, 13, 24]) out.push({ x, z: RD.northFront, face: 1, seed: s++, w: 8 });
  LOTS3 = out;
  return out;
};
export const TREES3: V3[] = [-60, -38, -16, 12, 32].flatMap((x) => [[x, 0, RD.z + RD.half + 1.4] as V3, [x + 11, 0, RD.z - RD.half - 1.4] as V3]).filter((p) => p[0] < 36);

const GROUND3: [number, number, number, number][] = [
  [-210, 42.2, -210, 210],
  [65.8, 210, -210, 210],
  [42.2, 65.8, -210, -2.3],
  [42.2, 65.8, 30.3, 210],
];
export const Town3: React.FC<{ night: boolean }> = ({ night }) => {
  const L = RD.x1 - RD.x0;
  const cx = (RD.x0 + RD.x1) / 2;
  return (
    <group>
      {/* the ground, with a hole under the mansion's raised lawn (the basement lies under it) */}
      {GROUND3.map(([x0, x1, z0, z1], i) => (
        <mesh key={i} geometry={geoOf(`town3Ground${i}`, () => new THREE.PlaneGeometry(x1 - x0, z1 - z0))} material={plastic("#ffffff", { rough: 0.95, map: lawnTex() })} rotation={[-Math.PI / 2, 0, 0]} position={[(x0 + x1) / 2, -0.01, (z0 + z1) / 2]} receiveShadow />
      ))}
      <mesh geometry={geoOf("road3", () => new THREE.PlaneGeometry(L + 2, RD.half * 2))} material={plastic("#ffffff", { rough: night ? 0.6 : 0.88, map: asphaltTex() })} rotation={[-Math.PI / 2, 0, 0]} position={[cx + 1, 0.006, RD.z]} receiveShadow />
      {/* a turning circle of asphalt in front of the gate */}
      <mesh geometry={geoOf("road3end", () => new THREE.CircleGeometry(6, 32))} material={plastic("#ffffff", { rough: night ? 0.6 : 0.88, map: asphaltTex() })} rotation={[-Math.PI / 2, 0, 0]} position={[RD.x1 - 3, 0.005, RD.z]} receiveShadow />
      {/* the dashed yellow centre line, white edge lines, a zebra crossing in front of Leo's house */}
      {Array.from({ length: Math.floor(L / 4) }, (_, i) => (
        <mesh key={i} geometry={geoOf("dash3", () => new THREE.PlaneGeometry(2.2, 0.14))} material={plastic("#f0c830", { rough: 0.6 })} rotation={[-Math.PI / 2, 0, 0]} position={[RD.x0 + 1.5 + i * 4, 0.012, RD.z]} />
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={geoOf("edge3", () => new THREE.PlaneGeometry(L, 0.12))} material={plastic("#f0f0ec", { rough: 0.6 })} rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.012, RD.z + s * (RD.half - 0.3)]} />
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} geometry={geoOf("zebra3", () => new THREE.PlaneGeometry(0.5, 6.2))} material={plastic("#f4f4f0", { rough: 0.6 })} rotation={[-Math.PI / 2, 0, 0]} position={[8 + i * 0.9, 0.013, RD.z]} />
      ))}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={geoOf("walk3", () => new THREE.PlaneGeometry(L, RD.walk))} material={plastic("#ffffff", { rough: 0.9, map: concreteTex() })} rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.13, RD.z + s * (RD.half + RD.walk / 2)]} receiveShadow />
          <B s={[L, 0.13, 0.16]} p={[cx, 0.065, RD.z + s * (RD.half + 0.08)]} c="#d8d6d0" cast={false} />
          <B s={[L, 0.13, RD.walk]} p={[cx, 0.06, RD.z + s * (RD.half + RD.walk / 2)]} c="#c8c6c0" cast={false} />
        </group>
      ))}
      {lots3().map((l, i) => (
        <group key={i}>
          <House3 x={l.x} z={l.z} face={l.face} seed={l.seed} night={night} w={l.w} col={l.col} />
          {/* the front walk, the picket fence with a gap, the mailbox */}
          <B s={[1.4, 0.05, Math.abs(l.z - (RD.z + l.face * -1 * (RD.half + RD.walk))) - 2.3]} p={[l.x, 0.03, (l.z + l.face * 2.3 + RD.z - l.face * (RD.half + RD.walk)) / 2]} c="#d8d4cc" cast={false} />
          <Picket x0={l.x - 4.6} x1={l.x + 4.6} z={RD.z - l.face * (RD.half + RD.walk + 0.25)} gap={[l.x - 0.9, l.x + 0.9]} />
          <Mailbox p={[l.x + 1.4, 0, RD.z - l.face * (RD.half + RD.walk + 0.6)]} c={["#2a4a8a", "#c83a3a", "#1a1a1e", "#f4f2ec"][l.seed % 4]} />
          {l.seed % 3 === 0 ? <Hedge p={[l.x - 3.2, 0, l.z + l.face * 1.0]} w={2.2} /> : null}
        </group>
      ))}
      <Hydrant p={[9.5, 0.13, RD.z + RD.half + 0.5]} />
      <Hydrant p={[-30, 0.13, RD.z - RD.half - 0.5]} />
      {TREES3.map((p, i) => (
        <Tree3 key={i} p={p} seed={i * 5 + 1} s={0.95 + 0.2 * hash(i * 3)} />
      ))}
      {LAMPS3.map(([x, z, f], i) => (
        <StreetLamp3 key={i} p={[x, 0.13, z]} night={night} face={f} />
      ))}
      <Mansion night={night} />
      <HillRing night={night} />
    </group>
  );
};
