// The sets of "The Lie Stones" (our own designs):
//   town     the town of the mask film (mask/Town.tsx), plus Dad's garage on the south pavement (x 15) with a car, the
//            front steps of their house (x -3) and the street lamps
//   valley   the river valley outside town (its own coordinates): the town's last houses to the south (+z), the creek
//            and its old wooden bridge (z 15), the hill rising to a ridge (z -6..-2, 5 m up), the stone wall along the
//            river side of the ridge (WALL.z), the river below (z -20), the far bank and hills beyond
// Rocks are displaced icosahedra (a handful of shapes, cached), textured and tinted; the wall is instanced. The water
// is a wave-animated plane (one geometry per surface, updated in place each frame, disposed on unmount).
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic, rbox } from "../blocky/mat";
import { hash } from "../blocky/motion";
import type { V3 } from "../blocky/motion";
import { Glow } from "../goodbye/Fog";
import { textTex } from "../library/props";
import { TownHouse } from "./Town2";
import { B } from "../text/Sets";

// a canvas weave for the backpack
const rockTexCanvas = () =>
  canvasTexture("canvasWeave", 128, 128, (g, W, H) => {
    g.fillStyle = "#c8c0b0";
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < W; i += 4) {
      g.fillStyle = "rgba(90,80,60,0.18)";
      g.fillRect(i, 0, 1, H);
      g.fillRect(0, i, W, 1);
    }
  });

// ------------------------------------------------------------------ rocks
const N_SHAPES = 6;
const noise3 = (x: number, y: number, z: number, seed: number) => {
  let v = 0;
  for (let k = 0; k < 5; k++) {
    const a = hash(seed * 7.1 + k * 3.3) * Math.PI * 2, b = hash(seed * 5.3 + k * 1.9) * Math.PI;
    const d = [Math.cos(a) * Math.sin(b), Math.cos(b), Math.sin(a) * Math.sin(b)];
    const f = 1.4 + k * 1.1;
    v += Math.sin((x * d[0] + y * d[1] + z * d[2]) * f + hash(seed + k) * 6) / (1 + k * 0.9);
  }
  return v;
};
export const rockGeo = (shape: number) =>
  geoOf(`rock|${shape}`, () => {
    const g = new THREE.IcosahedronGeometry(1, 3);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const r = 1 + 0.16 * noise3(x, y, z, shape + 1) + 0.05 * noise3(x * 3, y * 3, z * 3, shape + 9);
      // flatter on the bottom, a little squashed overall: river stones
      const yy = y < -0.35 ? -0.35 - (y + 0.35) * 0.35 : y;
      p.setXYZ(i, x * r, yy * r * 0.72, z * r * (0.85 + 0.15 * hash(shape)));
    }
    g.computeVertexNormals();
    return g;
  });
export const rockTex = () =>
  canvasTexture("rockTex", 256, 256, (g, W, H) => {
    g.fillStyle = "#9a958c";
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) {
      const v = 110 + Math.floor(110 * hash(i * 1.31));
      g.fillStyle = `rgba(${v},${v - 4},${v - 10},${0.25 + 0.4 * hash(i * 2.7)})`;
      const s = 1 + 3 * hash(i * 3.9);
      g.fillRect(hash(i * 5.1) * W, hash(i * 7.3) * H, s, s);
    }
    g.strokeStyle = "rgba(40,36,30,0.35)";
    for (let i = 0; i < 14; i++) {
      g.lineWidth = 1 + 2 * hash(i * 11);
      g.beginPath();
      let x = hash(i * 13) * W, y = hash(i * 17) * H;
      g.moveTo(x, y);
      for (let k = 0; k < 6; k++) {
        x += (hash(i * 19 + k) - 0.5) * 50;
        y += (hash(i * 23 + k) - 0.4) * 40;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    // a little moss in the cracks
    for (let i = 0; i < 160; i++) {
      g.fillStyle = `rgba(80,110,50,${0.15 + 0.2 * hash(i * 29)})`;
      g.fillRect(hash(i * 31) * W, hash(i * 37) * H, 3 + 5 * hash(i), 2 + 3 * hash(i * 2));
    }
  });
const ROCK_TINTS = ["#b0aaa0", "#9c958a", "#bcb6aa", "#8e8880", "#ac9c86", "#c4bcae"];
export const rockMat = (k: number, wet = false) => plastic(ROCK_TINTS[k % ROCK_TINTS.length], { rough: wet ? 0.35 : 0.92, map: rockTex() });
export const Rock: React.FC<{ p: V3; s: V3 | number; rot?: V3; seed: number; wet?: boolean; cast?: boolean }> = ({ p, s, rot = [0, 0, 0], seed, wet = false, cast = true }) => (
  <mesh geometry={rockGeo(seed % N_SHAPES)} material={rockMat(seed, wet)} position={p} rotation={rot} scale={typeof s === "number" ? [s, s, s] : s} castShadow={cast} receiveShadow />
);

// ------------------------------------------------------------------ the valley's ground
export const RIVER = { z: -20, half: 6.5, bank: -12.5 };
export const CREEK = { z: 15, half: 1.3 };
export const RIDGE = { z0: -6, z1: -2, y: 5.0 };
export const WALL = { z: -6.6, x0: -64, x1: 64, h: 2.9, thick: 1.15 };
export const WALL_GAP: [number, number] = [-0.4, 2.2];
const ss = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** the height of the valley ground at (x, z) */
export const valleyY = (x: number, z: number): number => {
  const n = 0.25 * Math.sin(x * 0.21 + z * 0.13) + 0.18 * Math.sin(x * 0.07 - z * 0.31) + 0.08 * Math.sin(x * 0.9 + z * 0.7);
  let y: number;
  if (z < RIVER.z - RIVER.half - 1) y = ss(RIVER.z - RIVER.half - 1, -60, z) * 11 + 0.3; // the far bank and hills
  else if (z < RIVER.bank) y = -1.3 + ss(RIVER.z + RIVER.half - 0.5, RIVER.bank, z) * 1.6 * (z > RIVER.z ? 1 : 0) + (z <= RIVER.z ? ss(RIVER.z - RIVER.half + 0.5, RIVER.z - RIVER.half - 1, z) * 1.6 : 0);
  else if (z < RIDGE.z0) y = 0.3 + ss(RIVER.bank, RIDGE.z0, z) * (RIDGE.y - 0.3);
  else if (z < RIDGE.z1) y = RIDGE.y;
  else if (z < CREEK.z - CREEK.half - 1.5) y = RIDGE.y * (1 - ss(RIDGE.z1, CREEK.z - 3, z));
  else if (z < CREEK.z + CREEK.half + 1.5) y = -0.7 * (1 - ss(CREEK.half - 0.2, CREEK.half + 1.4, Math.abs(z - CREEK.z)));
  else y = 0;
  const flat = z > RIVER.z - RIVER.half && z < RIVER.bank ? 0.25 : z > CREEK.z - 3 ? 0.3 : 1;
  return y + n * flat;
};
const groundTexV = () =>
  canvasTexture("valleyGrass", 256, 256, (g, W, H) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 5000; i++) {
      const v = 200 + Math.floor(55 * hash(i * 1.7));
      g.fillStyle = `rgba(${v},${v},${v},0.7)`;
      g.fillRect(hash(i * 3.1) * W, hash(i * 5.7) * H, 1, 2 + 3 * hash(i));
    }
  });
export const Valley: React.FC<{ night: boolean }> = ({ night }) => {
  const geo = geoOf("valleyGround", () => {
    const W = 220, D = 150, sx = 220, sz = 150;
    const g = new THREE.PlaneGeometry(W, D, sx, sz);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, -10);
    const p = g.attributes.position as THREE.BufferAttribute;
    const col: number[] = [];
    const grass = new THREE.Color("#5f8a3e"), dry = new THREE.Color("#8a8a4a"), mud = new THREE.Color("#6a5a44"), rock = new THREE.Color("#7a7468");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const y = valleyY(x, z);
      p.setY(i, y);
      const nearRiver = z > RIVER.z - RIVER.half - 1.5 && z < RIVER.bank + 0.5;
      const nearCreek = Math.abs(z - CREEK.z) < CREEK.half + 1;
      const steep = z > RIVER.bank && z < RIDGE.z0;
      const c = nearRiver || nearCreek ? mud.clone() : grass.clone().lerp(dry, 0.3 * hash(Math.floor(x * 0.3) * 7 + Math.floor(z * 0.3)));
      if (steep) c.lerp(rock, 0.35);
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  });
  return (
    <group>
      <mesh geometry={geo} receiveShadow>
        <meshStandardMaterial vertexColors map={groundTexV()} roughness={0.95} />
      </mesh>
      <Pebbles />
      <Trees />
      <Bridge />
      <Houses night={night} />
    </group>
  );
};
/** loose stones along the banks and the slope */
const Pebbles: React.FC = () => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 90; i++) {
    const x = -40 + 80 * hash(i * 1.9);
    const z = i % 3 === 0 ? RIVER.bank - 0.5 - 2 * hash(i * 3.1) : i % 3 === 1 ? RIVER.bank + 4.5 * hash(i * 5.3) : CREEK.z + (hash(i * 7) - 0.5) * 4;
    const s = 0.12 + 0.3 * hash(i * 2.3);
    out.push(<Rock key={i} p={[x, valleyY(x, z) + s * 0.25, z]} s={[s, s * 0.8, s]} rot={[0, hash(i) * 6, 0]} seed={i} cast={false} />);
  }
  return <>{out}</>;
};
const Pine: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh geometry={geoOf("pineTrunk", () => new THREE.CylinderGeometry(0.12, 0.18, 1.6, 8))} material={plastic("#4a3424", { rough: 0.9 })} position={[0, 0.8, 0]} castShadow />
    {[0, 1, 2].map((k) => (
      <mesh key={k} geometry={geoOf(`pineCone${k}`, () => new THREE.ConeGeometry(1.3 - k * 0.32, 1.8 - k * 0.2, 9))} material={plastic(k % 2 ? "#2e5a32" : "#264e2c", { rough: 0.85 })} position={[0, 1.6 + k * 1.05, 0]} castShadow />
    ))}
  </group>
);
const Oak: React.FC<{ p: V3; s?: number; seed: number }> = ({ p, s = 1, seed }) => (
  <group position={p} scale={s}>
    <mesh geometry={geoOf("oakTrunk", () => new THREE.CylinderGeometry(0.18, 0.28, 2.2, 8))} material={plastic("#4e3a28", { rough: 0.9 })} position={[0, 1.1, 0]} castShadow />
    {Array.from({ length: 5 }, (_, k) => (
      <mesh key={k} geometry={geoOf("oakBlob", () => new THREE.IcosahedronGeometry(1, 1))} material={plastic(k % 2 ? "#4a7a38" : "#3e6a30", { rough: 0.85, flat: true })} position={[(hash(seed + k) - 0.5) * 1.6, 2.6 + hash(seed * 3 + k) * 0.9, (hash(seed * 5 + k) - 0.5) * 1.6]} scale={0.9 + 0.5 * hash(seed + k * 7)} castShadow />
    ))}
  </group>
);
export const TREE_HIDE: V3 = [3.2, 0, -0.6]; // the oak the boy hides behind, below the ridge on the town side
const Trees: React.FC = () => {
  const out: React.ReactNode[] = [<Oak key="hide" p={[TREE_HIDE[0], valleyY(TREE_HIDE[0], TREE_HIDE[2]), TREE_HIDE[2]]} s={1.1} seed={3} />];
  for (let i = 0; i < 46; i++) {
    const x = -70 + 140 * hash(i * 2.9);
    const z = i % 2 ? -32 - 26 * hash(i * 4.1) : 3 + 9 * hash(i * 6.3);
    if (Math.abs(x - TREE_HIDE[0]) < 4 && z > -4 && z < 6) continue;
    if (Math.abs(x) < 4 && z > 8) continue;
    out.push(i % 3 ? <Pine key={i} p={[x, valleyY(x, z), z]} s={0.9 + 0.6 * hash(i * 7.7)} /> : <Oak key={i} p={[x, valleyY(x, z), z]} s={0.9 + 0.4 * hash(i * 8.3)} seed={i} />);
  }
  return <>{out}</>;
};
/** the old wooden bridge over the creek (along z at x 0) */
export const BRIDGE = { x: 0, z0: CREEK.z - 3.2, z1: CREEK.z + 3.2, y: 0.55, w: 1.8 };
const plankTex = () =>
  canvasTexture("plankTex", 128, 256, (g, W, H) => {
    g.fillStyle = "#7a5a3a";
    g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 21) {
      g.fillStyle = `rgba(30,18,8,${0.5})`;
      g.fillRect(0, y, W, 2);
      for (let k = 0; k < 6; k++) {
        g.fillStyle = `rgba(60,40,20,${0.25 * hash(y + k)})`;
        g.fillRect(hash(y * 3 + k) * W, y + 3 + k * 3, W * 0.5, 1);
      }
    }
  });
const Bridge: React.FC = () => {
  const { x, z0, z1, y, w } = BRIDGE;
  const L = z1 - z0;
  return (
    <group position={[x, 0, (z0 + z1) / 2]}>
      <B s={[w, 0.12, L]} p={[0, y, 0]} c="#ffffff" map={plankTex()} rough={0.85} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <B s={[0.1, 0.1, L]} p={[s * (w / 2 - 0.05), y + 0.95, 0]} c="#5a3e26" rough={0.9} />
          {Array.from({ length: 5 }, (_, i) => (
            <B key={i} s={[0.12, 1.4 + (i % 2) * 0.1, 0.12]} p={[s * (w / 2 - 0.05), y + 0.3, -L / 2 + 0.2 + (i * (L - 0.4)) / 4]} c="#4e3420" rough={0.9} />
          ))}
        </group>
      ))}
    </group>
  );
};
/** the last houses of the town, south of the creek (lit at night) */
export const HOUSES_V: [number, number, number][] = [[-14, 22, 1], [-7, 23, 2], [7, 22.5, 3], [14, 23, 4], [-20, 30, 5], [-9, 31, 6], [4, 31, 7], [16, 30.5, 8], [24, 24, 9], [-26, 24, 10]];
const Houses: React.FC<{ night: boolean }> = ({ night }) => (
  <>
    {HOUSES_V.map(([x, z, seed]) => (
      <TownHouse key={seed} x={x} z={z} face={-1} seed={seed} night={night} floors={seed % 3 === 0 ? 3 : 2} />
    ))}
  </>
);

// ------------------------------------------------------------------ the wall
type WallRock = { x: number; y: number; z: number; sx: number; sy: number; sz: number; ry: number; shape: number; tint: number };
let WALL_ROCKS: WallRock[] | null = null;
export const wallRocks = (): WallRock[] => {
  if (WALL_ROCKS) return WALL_ROCKS;
  const out: WallRock[] = [];
  let k = 0;
  for (let row = 0; row < 2; row++) {
    const z = WALL.z + (row - 0.5) * WALL.thick * 0.5;
    for (let c = 0; c < 14; c++) {
      let x = WALL.x0 + (c % 2) * 0.3 + hash(row * 5 + c) * 0.2;
      while (x < WALL.x1) {
        const w = 0.5 + 0.3 * hash(k * 1.3);
        const h = 0.36 + 0.12 * hash(k * 2.1);
        const base = Math.min(valleyY(x, WALL.z - 0.6), valleyY(x, WALL.z + 0.6)) - 0.15;
        // the section Dad is still building (x -0.4..2.2) is lower: chest height
        const xc = x + w / 2;
        const top = valleyY(xc, WALL.z + 0.6) + (xc > WALL_GAP[0] && xc < WALL_GAP[1] ? 1.75 : WALL.h);
        if (base + 0.2 + c * 0.35 > top) {
          x += w * 0.92;
          k++;
          continue;
        }
        out.push({ x: x + w / 2, y: base + 0.2 + c * 0.35, z: z + (hash(k * 3.7) - 0.5) * 0.08, sx: w / 2 + 0.13, sy: 0.27 + 0.06 * (h - 0.36) / 0.12, sz: WALL.thick * 0.36, ry: (hash(k * 4.9) - 0.5) * 0.25, shape: k % N_SHAPES, tint: k % 6 });
        x += w * 0.84;
        k++;
      }
    }
  }
  WALL_ROCKS = out;
  return out;
};
const wallMats = new Map<string, THREE.Material>();
/** the wall: one instanced mesh per rock shape; shake = a small shudder (the storm); wet = shiny */
export const StoneWall: React.FC<{ shake?: number; t?: number; wet?: boolean }> = ({ shake = 0, t = 0, wet = false }) => {
  const meshes = React.useMemo(() => {
    const rocks = wallRocks();
    const res: THREE.InstancedMesh[] = [];
    for (let sh = 0; sh < N_SHAPES; sh++) {
      const mine = rocks.filter((r) => r.shape === sh);
      const key = `${sh}|${wet}`;
      let mat = wallMats.get(key);
      if (!mat) {
        mat = new THREE.MeshStandardMaterial({ map: rockTex(), roughness: wet ? 0.38 : 0.92, color: "#ffffff" });
        wallMats.set(key, mat);
      }
      const im = new THREE.InstancedMesh(rockGeo(sh), mat, mine.length);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
      mine.forEach((r, i) => {
        e.set(0, r.ry, 0);
        q.setFromEuler(e);
        m.compose(new THREE.Vector3(r.x, r.y, r.z), q, new THREE.Vector3(r.sx, r.sy, r.sz));
        im.setMatrixAt(i, m);
        im.setColorAt(i, c.set(ROCK_TINTS[r.tint]));
      });
      im.castShadow = true;
      im.receiveShadow = true;
      res.push(im);
    }
    return res;
  }, [wet]);
  React.useEffect(() => () => meshes.forEach((m) => m.dispose()), [meshes]);
  const core = React.useMemo(() => {
    const segs: { x: number; y0: number; y1: number }[] = [];
    for (let x = WALL.x0; x < WALL.x1; x += 0.5) {
      const xm = x + 0.25;
      const base = Math.min(valleyY(xm, WALL.z - 0.6), valleyY(xm, WALL.z + 0.6)) - 0.2;
      const top = valleyY(xm, WALL.z + 0.6) + (xm > WALL_GAP[0] && xm < WALL_GAP[1] ? 1.75 : WALL.h) - 0.3;
      segs.push({ x: xm, y0: base, y1: top });
    }
    return segs;
  }, []);
  const dx = shake > 0 ? Math.sin(t * 37) * 0.012 * shake : 0;
  return (
    <group position={[dx, 0, 0]}>
      {meshes.map((m, i) => (
        <primitive key={i} object={m} />
      ))}
      {core.map((c, i) => (
        <mesh key={`c${i}`} geometry={geoOf("wallCore", () => new THREE.BoxGeometry(1, 1, 1))} material={plastic("#6e6960", { rough: wet ? 0.45 : 0.95, map: rockTex() })} position={[c.x, (c.y0 + c.y1) / 2, WALL.z]} scale={[0.52, c.y1 - c.y0, WALL.thick * 0.82]} receiveShadow castShadow />
      ))}
    </group>
  );
};
/** a crack across the wall's town face (u 0..1 = how far it has run), and jets of water through the gaps */
export const Crack: React.FC<{ x: number; u: number; t: number; jets?: number }> = ({ x, u, t, jets = 0 }) => {
  const zf = WALL.z + WALL.thick * 0.5 + 0.06;
  const y0 = valleyY(x, WALL.z + 0.6);
  const pts: V3[] = [];
  for (let i = 0; i <= 8; i++) pts.push([x + (hash(i * 3.3) - 0.5) * 0.5 + i * 0.05, y0 + 0.2 + i * 0.3, zf + 0.02]);
  const n = Math.max(1, Math.round(u * 8));
  const segs: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[i + 1];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segs.push(<mesh key={i} geometry={geoOf("crackSeg", () => new THREE.BoxGeometry(1, 1, 1))} material={plastic("#0c0a08", { rough: 1 })} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, zf + 0.03]} rotation={[0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])]} scale={[len, 0.05, 0.04]} />);
  }
  const jetsN: React.ReactNode[] = [];
  for (let j = 0; j < Math.round(jets * 3); j++) {
    const p = pts[2 + j * 2];
    for (let k = 0; k < 10; k++) {
      const v = (t * 2.5 + k / 10 + j * 0.3) % 1;
      jetsN.push(<Glow key={`${j}-${k}`} p={[p[0] + (hash(j * 7 + k) - 0.5) * 0.1, p[1] - v * v * 1.2, p[2] + v * 1.3]} s={0.12 + 0.12 * v} c="#e4eef8" op={0.6 * (1 - v) * jets} />);
    }
  }
  return (
    <>
      {segs}
      {jetsN}
    </>
  );
};

// ------------------------------------------------------------------ water
const foamTex = () =>
  canvasTexture("foamTex", 256, 256, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(255,255,255,${0.15 + 0.5 * hash(i * 1.7)})`;
      const x = hash(i * 2.3) * W, y = hash(i * 3.9) * H;
      g.beginPath();
      g.ellipse(x, y, 4 + 18 * hash(i * 5.1), 1 + 3 * hash(i * 6.7), 0, 0, Math.PI * 2);
      g.fill();
    }
  });
/** an animated water surface over [x0,x1] x [z0,z1] at height y: waves of amplitude amp flowing along +x at speed v */
export const Water: React.FC<{ x0: number; x1: number; z0: number; z1: number; y: number; t: number; amp?: number; v?: number; color?: string; foam?: number; seg?: number }> = ({ x0, x1, z0, z1, y, t, amp = 0.05, v = 0.6, color = "#244a56", foam = 0.25, seg = 90 }) => {
  const W = x1 - x0, D = z1 - z0;
  const geo = React.useMemo(() => {
    const g = new THREE.PlaneGeometry(W, D, seg, Math.max(8, Math.round((seg * D) / W)));
    g.rotateX(-Math.PI / 2);
    return g;
  }, [W, D, seg]);
  const foamMap = React.useMemo(() => {
    const t0 = foamTex().clone();
    t0.wrapS = t0.wrapT = THREE.RepeatWrapping;
    t0.repeat.set(W / 6, D / 6);
    t0.needsUpdate = true;
    return t0;
  }, [W, D]);
  React.useEffect(() => () => {
    geo.dispose();
    foamMap.dispose();
  }, [geo, foamMap]);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + (x0 + x1) / 2, z = p.getZ(i) + (z0 + z1) / 2;
    const h = amp * (Math.sin(x * 0.45 - t * v * 2.2) * 0.55 + Math.sin(z * 0.9 + x * 0.2 - t * 1.7) * 0.3 + Math.sin((x - z) * 1.6 - t * 3.1) * 0.15);
    p.setY(i, h);
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  foamMap.offset.set((-t * v * 0.12) % 1, (t * 0.01) % 1);
  return (
    <group position={[(x0 + x1) / 2, y, (z0 + z1) / 2]}>
      <mesh geometry={geo} receiveShadow>
        <meshPhysicalMaterial color={color} roughness={0.12} metalness={0.05} clearcoat={1} clearcoatRoughness={0.08} transparent opacity={0.93} />
      </mesh>
      {foam > 0.01 ? (
        <mesh geometry={geo} position={[0, 0.02, 0]}>
          <meshStandardMaterial map={foamMap} transparent opacity={foam} depthWrite={false} roughness={0.6} />
        </mesh>
      ) : null}
    </group>
  );
};
/** spray where the flood hits the hill/wall: white bursts along the wall's river face (k = strength) */
export const Spray: React.FC<{ y: number; t: number; k: number; x0?: number; x1?: number }> = ({ y, t, k, x0 = -14, x1 = 14 }) => {
  if (k < 0.02) return null;
  const out: React.ReactNode[] = [];
  const zf = WALL.z - WALL.thick * 0.5 - 0.3;
  for (let i = 0; i < 70; i++) {
    const ph = (t * 0.9 + hash(i * 1.3)) % 1;
    const x = x0 + (x1 - x0) * hash(i * 2.9);
    const h = Math.sin(Math.PI * ph) * (1.2 + 2.4 * hash(i * 4.1)) * k;
    out.push(<Glow key={i} p={[x, y + h, zf - ph * 0.8 * hash(i * 5.3)]} s={0.4 + 0.8 * ph} c="#eef4fa" op={0.55 * (1 - ph) * k} />);
  }
  return <>{out}</>;
};

// ------------------------------------------------------------------ town pieces: the garage, the car, the front steps
export const GARAGE = { x: 15, front: 19.5 };
export const CAR: V3 = [GARAGE.x - 0.3, 0, 17.2];
export const Car: React.FC<{ p: V3; yaw?: number; lift?: number; c?: string }> = ({ p, yaw = Math.PI / 2, lift = 0, c = "#b8302c" }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    {/* lift = the front raised (rotation about the rear axle) */}
    <group position={[0, 0, -1.25]} rotation={[-lift, 0, 0]}>
      <group position={[0, 0, 1.25]}>
        <mesh geometry={rbox(1.7, 0.62, 3.9, 0.16)} material={plastic(c, { rough: 0.25 })} position={[0, 0.62, 0]} castShadow receiveShadow />
        <mesh geometry={rbox(1.5, 0.52, 2.0, 0.18)} material={plastic(c, { rough: 0.25 })} position={[0, 1.16, -0.2]} castShadow />
        <mesh geometry={rbox(1.52, 0.4, 1.9, 0.12)} material={plastic("#1a2430", { rough: 0.05 })} position={[0, 1.18, -0.2]} />
        {[-1, 1].map((s) => (
          <mesh key={s} geometry={rbox(0.32, 0.12, 0.05, 0.03)} material={plastic("#fff4d8", { rough: 0.2 })} position={[s * 0.58, 0.72, 1.96]} />
        ))}
        <mesh geometry={rbox(1.4, 0.16, 0.06, 0.04)} material={plastic("#c8ccd0", { rough: 0.2 })} position={[0, 0.42, 1.96]} />
        {[-1.25, 1.25].map((z) =>
          [-1, 1].map((s) => (
            <mesh key={`${z}${s}`} geometry={geoOf("carWheel", () => new THREE.CylinderGeometry(0.34, 0.34, 0.24, 18))} material={plastic("#16161a", { rough: 0.8 })} position={[s * 0.8, 0.34, z]} rotation={[0, 0, Math.PI / 2]} castShadow />
          )),
        )}
      </group>
    </group>
  </group>
);
export const Garage: React.FC<{ night: boolean }> = ({ night }) => {
  const { x, front } = GARAGE;
  return (
    <group>
      {/* a concrete workshop front in front of the house at x 15: an open bay, a sign, tyres, a toolbox */}
      <B s={[5.6, 3.6, 0.3]} p={[x, 1.8, front - 0.2]} c="#c8c4bc" rough={0.9} />
      <B s={[3.4, 2.7, 0.32]} p={[x - 0.3, 1.36, front - 0.19]} c="#24262a" rough={0.9} />
      <B s={[3.6, 0.14, 0.5]} p={[x - 0.3, 2.76, front - 0.35]} c="#8a8e94" />
      <mesh geometry={geoOf("garSign", () => new THREE.PlaneGeometry(2.6, 0.55))} position={[x - 0.3, 3.2, front - 0.36]} rotation={[0, Math.PI, 0]}>
        <meshStandardMaterial map={textTex("garageSign", ["GARAGE"], { w: 768, h: 160, bg: "#2a4a7a", fg: "#f4f0e8", border: "#f4f0e8" })} roughness={0.6} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} geometry={geoOf("tyre", () => new THREE.TorusGeometry(0.34, 0.13, 10, 20))} material={plastic("#1a1a1c", { rough: 0.85 })} position={[x + 2.1, 0.14 + i * 0.26, front - 0.75]} rotation={[Math.PI / 2, 0, 0]} castShadow />
      ))}
      <B s={[0.7, 0.9, 0.45]} p={[x - 2.3, 0.45, front - 0.6]} c="#c8302a" />
      <mesh geometry={geoOf("oil", () => new THREE.CircleGeometry(0.6, 20))} material={plastic("#2a2826", { rough: 0.2, transparent: true, opacity: 0.5 })} rotation={[-Math.PI / 2, 0, 0]} position={[x - 0.6, 0.012, front - 1.6]} />
      {night ? null : null}
    </group>
  );
};
export const STEPS = { x: -3, z0: 17.6, z1: 19.5, h: 0.9, n: 5 };
/** the front steps up to their door (house at x -3): a stoop, five steps, a rail */
export const Steps: React.FC = () => {
  const { x, z0, z1, h, n } = STEPS;
  const dz = (z1 - z0 - 0.6) / n;
  return (
    <group>
      <B s={[1.8, h, 0.7]} p={[x, h / 2, z1 - 0.35]} c="#a8a49c" rough={0.9} />
      {Array.from({ length: n }, (_, i) => (
        <B key={i} s={[1.6, (h * (i + 1)) / (n + 1), dz]} p={[x, (h * (i + 1)) / (n + 1) / 2, z0 + dz * (i + 0.5)]} c="#b4b0a8" rough={0.9} />
      ))}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={geoOf("railPost", () => new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8))} material={plastic("#2a2a2e", { rough: 0.4 })} position={[x + s * 0.82, h * 0.2 + 0.45, z0 + 0.1]} />
          <mesh geometry={geoOf("railPost", () => new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8))} material={plastic("#2a2a2e", { rough: 0.4 })} position={[x + s * 0.82, h + 0.45, z1 - 0.6]} />
          <mesh geometry={geoOf("railBar", () => new THREE.CylinderGeometry(0.025, 0.025, 2.1, 8))} material={plastic("#2a2a2e", { rough: 0.4 })} position={[x + s * 0.82, h * 0.6 + 0.9, (z0 + z1 - 0.5) / 2]} rotation={[Math.atan2(z1 - 0.6 - z0 - 0.1, h * 0.8) - Math.PI / 2 + Math.PI, 0, 0]} />
        </group>
      ))}
    </group>
  );
};
/** the stone backpack on Dad's back (in the torso's frame: +z = his front); n = how full (0 empty .. 1 full) */
export const StonePack: React.FC<{ n: number; s?: number }> = ({ n, s = 1.55 }) => {
  const canvas = "#6a5a40";
  const full = n > 0.05;
  return (
    <group position={[0, -0.06, -0.02]} scale={s}>
      <mesh geometry={rbox(full ? 0.5 : 0.56, full ? 0.62 : 0.42, full ? 0.36 : 0.2, full ? 0.12 : 0.09)} material={plastic(canvas, { rough: 0.9, map: rockTexCanvas() })} position={[0, full ? 0.02 : -0.12, full ? -0.2 : -0.08]} scale={full ? 1 : [1, 1, 0.75]} castShadow />
      <mesh geometry={rbox(0.52, 0.12, 0.38, 0.05)} material={plastic("#4a3e2c", { rough: 0.9 })} position={[0, full ? 0.32 : 0.15, full ? -0.2 : -0.05]} castShadow />
      {full
        ? Array.from({ length: 6 }, (_, i) => (
            <Rock key={i} p={[(i % 3 - 1) * 0.13, 0.38 + (i < 3 ? 0 : 0.06), -0.2 + (i < 3 ? 0.06 : -0.06)]} s={[0.09, 0.07, 0.08]} rot={[0, i, 0]} seed={i + 3} />
          ))
        : null}
      {full
        ? [-1, 1].map((k) => <mesh key={k} geometry={rbox(0.06, 0.62, 0.05, 0.02)} material={plastic("#3a3024", { rough: 0.8 })} position={[k * 0.15, 0.05, 0.02]} />)
        : null}
    </group>
  );
};
/** a small cloth pouch of pebbles (kids' belts) */
export const Pouch: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh geometry={geoOf("pouch", () => new THREE.SphereGeometry(0.08, 12, 8))} material={plastic("#8a6a4a", { rough: 0.9 })} scale={[1, 1.15, 0.8]} castShadow />
  </group>
);
