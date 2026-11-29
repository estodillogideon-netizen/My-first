// Effects of "I Can See Everyone's Last Words":
//   WordCloud  a person's last words, floating above their head like a little cloud: a soft rounded bubble with two
//              trailing puffs toward the head, turned to face the lens (about the vertical). Styles: plain (white),
//              gold (love: a warm glow), red (danger: dark red, the text shivering), break (the red words shattering
//              into sparks as they turn back to gold). mirror = drawn back-to-front (for the mirror, which is flipped).
//   Light      the man dissolving into golden light: his materials turn warm and see-through (k 0..1), sparks rise.
import { useFrame } from "@react-three/fiber";
import React from "react";
import * as THREE from "three";
import { CastCtx } from "../blocky/Blocky";
import { canvasTexture, geoOf } from "../blocky/mat";
import { hash } from "../blocky/motion";
import type { V3 } from "../blocky/motion";
import { Glow, LensCtx } from "../goodbye/Fog";

export type WordStyle = "plain" | "gold" | "red";
const STY: Record<WordStyle, { bg: string; edge: string; ink: string; glow?: string }> = {
  plain: { bg: "rgba(255,255,255,0.93)", edge: "rgba(160,190,230,0.9)", ink: "#1c1e2c" },
  gold: { bg: "rgba(255,246,222,0.96)", edge: "rgba(255,196,90,1)", ink: "#7a4a10", glow: "#ffc860" },
  red: { bg: "rgba(110,10,18,0.94)", edge: "rgba(255,70,70,1)", ink: "#fff2f2", glow: "#ff3030" },
};
const split = (text: string): string[] => {
  if (text.length <= 14) return [text];
  const w = text.split(" ");
  let best = [text], bd = 1e9;
  for (let i = 1; i < w.length; i++) {
    const a = w.slice(0, i).join(" "), b = w.slice(i).join(" ");
    const d = Math.abs(a.length - b.length);
    if (d < bd) {
      bd = d;
      best = [a, b];
    }
  }
  return best;
};
export const wordsTex = (text: string, style: WordStyle, mirror = false) =>
  canvasTexture(`words|${text}|${style}|${mirror}`, 1024, 512, (g, W, H) => {
    const s = STY[style];
    g.clearRect(0, 0, W, H);
    if (mirror) {
      g.translate(W, 0);
      g.scale(-1, 1);
    }
    const lines = split(text);
    const bw = W * 0.9, bh = H * (lines.length > 1 ? 0.62 : 0.46);
    const x0 = (W - bw) / 2, y0 = H * 0.08;
    // a soft glow round the bubble
    g.shadowColor = s.glow ?? "rgba(120,160,220,0.6)";
    g.shadowBlur = 40;
    g.fillStyle = s.bg;
    g.beginPath();
    g.roundRect(x0, y0, bw, bh, bh * 0.45);
    g.fill();
    // cloud bumps along the top
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.arc(x0 + bw * (0.18 + 0.16 * i), y0 + bh * 0.08, bh * (0.2 + 0.06 * Math.sin(i * 2.1)), 0, Math.PI * 2);
      g.fill();
    }
    // two puffs trailing down toward the head
    g.beginPath();
    g.arc(W * 0.5, y0 + bh + H * 0.09, H * 0.055, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(W * 0.5, y0 + bh + H * 0.2, H * 0.03, 0, Math.PI * 2);
    g.fill();
    g.shadowBlur = 0;
    g.strokeStyle = s.edge;
    g.lineWidth = 6;
    g.beginPath();
    g.roundRect(x0 + 6, y0 + 6, bw - 12, bh - 12, bh * 0.4);
    g.stroke();
    g.fillStyle = s.ink;
    g.textAlign = "center";
    g.textBaseline = "middle";
    let px = lines.length > 1 ? 104 : 120;
    g.font = `800 ${px}px Poppins`;
    const widest = Math.max(...lines.map((l) => g.measureText(l).width));
    if (widest > bw * 0.86) {
      px *= (bw * 0.86) / widest;
      g.font = `800 ${px}px Poppins`;
    }
    lines.forEach((l, i) => g.fillText(l, W / 2, y0 + bh / 2 + (i - (lines.length - 1) / 2) * px * 1.12 + px * 0.04));
  });

/** p = the bubble's centre; w = its width (m); op = opacity; t = time (bob, shiver) */
export const WordCloud: React.FC<{ p: V3; text: string; style?: WordStyle; w?: number; op?: number; t: number; seed?: number; mirror?: boolean; shiver?: number }> = ({ p, text, style = "plain", w = 1.0, op = 1, t, seed = 0, mirror = false, shiver = 0 }) => {
  const lens = React.useContext(LensCtx);
  if (op <= 0.01) return null;
  const bob = 0.04 * Math.sin(t * 1.6 + seed * 2.3);
  const jx = shiver > 0 ? (hash(Math.floor(t * 24) + seed) - 0.5) * 0.05 * shiver : 0;
  const jy = shiver > 0 ? (hash(Math.floor(t * 24) * 1.7 + seed) - 0.5) * 0.04 * shiver : 0;
  const q: V3 = [p[0] + jx, p[1] + bob + jy, p[2]];
  const yaw = lens ? Math.atan2(lens[0] - q[0], lens[2] - q[2]) : 0;
  const tex = wordsTex(text, style, mirror);
  const sty = STY[style];
  return (
    <group position={q} rotation={[0, yaw, 0]}>
      <mesh geometry={geoOf("wordPlane", () => new THREE.PlaneGeometry(1, 0.5))} scale={[w, w, 1]} renderOrder={5}>
        <meshBasicMaterial map={tex} transparent opacity={op} depthWrite={false} toneMapped={false} />
      </mesh>
      {sty.glow ? <Glow p={[0, 0.02 * w, -0.02]} s={1.3 * w} c={sty.glow} op={0.35 * op} /> : null}
      {shiver > 0.3 && style === "red" ? (
        // a red ghost copy, offset: the words glitching
        <mesh geometry={geoOf("wordPlane", () => new THREE.PlaneGeometry(1, 0.5))} scale={[w, w, 1]} position={[0.03 * w * Math.sin(t * 40), 0.01, -0.005]} renderOrder={4}>
          <meshBasicMaterial map={tex} transparent opacity={0.35 * op * shiver} depthWrite={false} color="#ff4040" toneMapped={false} />
        </mesh>
      ) : null}
    </group>
  );
};

/** red words breaking up into sparks (u 0..1) */
export const WordSparks: React.FC<{ p: V3; u: number; w?: number; c?: string; n?: number }> = ({ p, u, w = 1.2, c = "#ff6050", n = 40 }) => {
  if (u <= 0 || u >= 1) return null;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a = hash(i * 3.3) * Math.PI * 2;
    const r = (0.15 + 0.6 * hash(i * 1.9)) * u * w;
    out.push(<Glow key={i} p={[p[0] + Math.cos(a) * r + (hash(i * 7) - 0.5) * w * 0.8, p[1] + Math.sin(a) * r * 0.6 + u * 0.3, p[2] + (hash(i * 5) - 0.5) * 0.2]} s={0.06 + 0.06 * hash(i)} c={i % 3 ? c : "#ffe0a0"} op={(1 - u) * 0.9} />);
  }
  return <>{out}</>;
};

// ------------------------------------------------------------------ the man turning into light
const LIGHT_C = new THREE.Color("#ffe2a0");
const LIGHT_E = new THREE.Color("#ffb850");
const lit = new Map<string, THREE.Material>();
const litOf = (orig: THREE.Material, k: number): THREE.Material => {
  const key = `${orig.uuid}|${k}`;
  let m = lit.get(key);
  if (m) return m;
  if (lit.size > 600) {
    let n = 150;
    for (const [kk, old] of lit) {
      if (n-- <= 0) break;
      lit.delete(kk);
      old.dispose();
    }
  }
  const c = orig.clone();
  c.userData = { litOf: orig };
  const s = c as THREE.MeshStandardMaterial;
  if (s.color) s.color = s.color.clone().lerp(LIGHT_C, 0.7 * k);
  if (s.emissive) {
    s.emissive = s.emissive.clone().lerp(LIGHT_E, Math.min(1, k * 1.3));
    s.emissiveIntensity = Math.max(s.emissiveIntensity ?? 0, 1.4 * k);
  }
  c.transparent = true;
  c.opacity = (orig.opacity ?? 1) * Math.max(0, 1 - k * k);
  c.depthWrite = k < 0.5;
  m = c;
  lit.set(key, m);
  return m;
};
export const Light: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => {
  const ref = React.useRef<THREE.Group>(null);
  const q = Math.round(Math.min(1, Math.max(0, k)) * 16) / 16;
  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    g.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const cur = mesh.material as THREE.Material;
      if (Array.isArray(cur)) return;
      const orig = (cur.userData?.litOf as THREE.Material | undefined) ?? cur;
      mesh.material = q < 0.03 ? orig : litOf(orig, q);
      mesh.castShadow = q < 0.3;
    });
  });
  return (
    <CastCtx.Provider value={q < 0.3}>
      <group ref={ref}>{children}</group>
    </CastCtx.Provider>
  );
};
/** golden motes rising off the body (c = the chest, u 0..1) */
export const Motes: React.FC<{ c: V3; u: number; n?: number; h?: number }> = ({ c, u, n = 60, h = 3 }) => {
  if (u <= 0) return null;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const v = (u * 1.3 + hash(i * 2.7)) % 1.0;
    const a = hash(i * 4.1) * Math.PI * 2;
    const r = 0.15 + 0.45 * hash(i * 6.3) + v * 0.4;
    const op = Math.sin(Math.PI * v) * Math.min(1, u * 3) * (u > 0.85 ? (1 - u) / 0.15 : 1);
    out.push(<Glow key={i} p={[c[0] + Math.cos(a) * r, c[1] - 0.6 + v * h, c[2] + Math.sin(a) * r]} s={0.08 + 0.1 * hash(i * 9)} c={i % 4 ? "#ffe0a0" : "#ffffff"} op={op * 0.9} />);
  }
  return <>{out}</>;
};
