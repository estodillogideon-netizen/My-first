// The game layer of "The Game Town": what only kids can see.
//   HealthBar  a floating bar over a kid's head (always facing the lens): a heart, the bar, the number. mode: norm (green
//              > 60, yellow > 30, red, flashing when low), gold (Brick's stolen hoard, x the number), rainbow (the combo),
//              reveal (Brick's gold turning see-through over his own tiny red sliver)
//   Pop        a damage / heal number rising from a head: "-30" red, "+20" green, "x8" pink
//   Zzz        Z's drifting up from a sleeping kid
//   Stream     a ribbon of health flowing from one kid to another (red when stolen, green/gold when given)
import React from "react";
import * as THREE from "three";
import { canvasTexture } from "../blocky/mat";
import { clamp, hash } from "../blocky/motion";
import type { V3 } from "../blocky/motion";
import { Glow } from "../goodbye/Fog";

export type BarMode = "norm" | "gold" | "rainbow" | "reveal";
const mats = new Map<string, THREE.SpriteMaterial>();
const spriteMat = (key: string, tex: THREE.Texture, op: number) => {
  const k = `${key}|${op.toFixed(2)}`;
  let m = mats.get(k);
  if (!m) {
    m = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false, depthTest: true });
    mats.set(k, m);
  }
  return m;
};
const q = (x: number, n = 20) => Math.round(clamp(x) * n) / n;

const barTex = (v: number, mode: BarMode, num: number, flash: boolean) =>
  canvasTexture(`hbar|${v.toFixed(2)}|${mode}|${num}|${flash ? 1 : 0}`, 320, 72, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    // the frame
    g.fillStyle = "rgba(14,16,24,0.85)";
    g.beginPath();
    g.roundRect(4, 8, W - 8, H - 16, 14);
    g.fill();
    g.strokeStyle = mode === "gold" || mode === "reveal" ? "#f8d860" : mode === "rainbow" ? "#ffffff" : "rgba(255,255,255,0.85)";
    g.lineWidth = 4;
    g.stroke();
    // the heart
    const hx = 30, hy = H / 2;
    g.fillStyle = mode === "gold" ? "#f8c830" : "#ff3a5a";
    g.beginPath();
    g.moveTo(hx, hy + 12);
    g.bezierCurveTo(hx - 22, hy - 2, hx - 10, hy - 20, hx, hy - 8);
    g.bezierCurveTo(hx + 10, hy - 20, hx + 22, hy - 2, hx, hy + 12);
    g.fill();
    // the bar
    const bx = 56, bw = 190, by = 22, bh = H - 44;
    g.fillStyle = "rgba(255,255,255,0.12)";
    g.beginPath();
    g.roundRect(bx, by, bw, bh, 8);
    g.fill();
    let fill: string | CanvasGradient;
    if (mode === "rainbow") {
      const gr = g.createLinearGradient(bx, 0, bx + bw, 0);
      ["#ff3a3a", "#ffa030", "#ffe040", "#40e060", "#40b0ff", "#a050ff"].forEach((c, i) => gr.addColorStop(i / 5, c));
      fill = gr;
    } else if (mode === "gold" || mode === "reveal") {
      const gr = g.createLinearGradient(0, by, 0, by + bh);
      gr.addColorStop(0, "#fff0a0");
      gr.addColorStop(0.5, "#f0c030");
      gr.addColorStop(1, "#c08010");
      fill = gr;
    } else {
      fill = v > 0.6 ? "#3ad860" : v > 0.3 ? "#f0d030" : flash ? "#ffffff" : "#ff3a3a";
    }
    if (mode === "reveal") {
      // the stolen gold, see-through; his own: a tiny red sliver
      g.globalAlpha = 0.28;
      g.fillStyle = fill;
      g.beginPath();
      g.roundRect(bx, by, bw, bh, 8);
      g.fill();
      g.globalAlpha = 1;
      g.fillStyle = "#ff3a3a";
      g.beginPath();
      g.roundRect(bx, by, Math.max(10, bw * v), bh, 6);
      g.fill();
    } else if (v > 0.001) {
      g.fillStyle = fill;
      g.beginPath();
      g.roundRect(bx, by, Math.max(10, bw * Math.min(1, v)), bh, 8);
      g.fill();
      g.fillStyle = "rgba(255,255,255,0.35)";
      g.fillRect(bx + 4, by + 3, Math.max(4, bw * Math.min(1, v) - 8), 5);
    }
    // the number
    g.fillStyle = mode === "gold" ? "#f8d860" : "#ffffff";
    g.font = "bold 30px Poppins, sans-serif";
    g.textAlign = "right";
    g.textBaseline = "middle";
    g.fillText(String(num), W - 14, H / 2 + 2);
  });

/** a health bar at p (world, over the head); v 0..1 of the bar shown; num the number written */
export const HealthBar: React.FC<{ p: V3; v: number; num: number; mode?: BarMode; op?: number; s?: number; flash?: boolean }> = ({ p, v, num, mode = "norm", op = 1, s = 1, flash = false }) => {
  const vv = q(v, 40);
  const tex = barTex(vv, mode, Math.round(num), flash && vv <= 0.3);
  const o = Math.round(op * 20) / 20;
  if (o <= 0.01) return null;
  return <sprite position={p} scale={[0.62 * s, 0.14 * s, 1]} material={spriteMat(`bar|${vv}|${mode}|${Math.round(num)}|${flash && vv <= 0.3}`, tex, o)} renderOrder={20} />;
};

const popTex = (text: string, c: string) =>
  canvasTexture(`pop|${text}|${c}`, 256, 128, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    g.font = "900 84px Poppins, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineWidth = 12;
    g.strokeStyle = "rgba(10,10,20,0.9)";
    g.strokeText(text, W / 2, H / 2 + 4);
    g.fillStyle = c;
    g.fillText(text, W / 2, H / 2 + 4);
  });
/** a number popping out of a head: u 0..1 over its life (rises 0.7 m, grows, fades) */
export const Pop: React.FC<{ p: V3; text: string; c?: string; u: number; s?: number }> = ({ p, text, c, u, s = 1 }) => {
  if (u <= 0 || u >= 1) return null;
  const col = c ?? (text.startsWith("-") ? "#ff4a4a" : text.startsWith("+") ? "#5af07a" : "#ff6ae0");
  const grow = Math.min(1, u / 0.15);
  const k = (0.55 + 0.45 * grow) * (1 + 0.25 * Math.sin(Math.PI * Math.min(1, u / 0.3)));
  const op = Math.round((u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3) * 20) / 20;
  return <sprite position={[p[0], p[1] + 0.75 * u, p[2]]} scale={[0.62 * k * s, 0.31 * k * s, 1]} material={spriteMat(`pop|${text}|${col}`, popTex(text, col), op)} renderOrder={22} />;
};

const zTex = () =>
  canvasTexture("zzz", 64, 64, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    g.font = "900 52px Poppins, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineWidth = 8;
    g.strokeStyle = "rgba(20,30,60,0.85)";
    g.strokeText("Z", W / 2, H / 2);
    g.fillStyle = "#cfe4ff";
    g.fillText("Z", W / 2, H / 2);
  });
export const Zzz: React.FC<{ p: V3; t: number; seed?: number }> = ({ p, t, seed = 0 }) => (
  <>
    {[0, 1, 2].map((i) => {
      const u = ((t * 0.55 + i / 3 + hash(seed) * 0.5) % 1 + 1) % 1;
      const op = Math.round(Math.sin(Math.PI * u) * 20) / 20;
      const s = 0.14 + 0.16 * u;
      return op > 0.01 ? <sprite key={i} position={[p[0] + 0.25 * u + 0.08 * Math.sin(t * 3 + i), p[1] + 0.7 * u, p[2]]} scale={[s, s, 1]} material={spriteMat("zzz", zTex(), op)} renderOrder={21} /> : null;
    })}
  </>
);

/** health flowing from a to b (u: how far the stream's head has got); c the colour */
export const Stream: React.FC<{ a: V3; b: V3; u: number; c: string; t: number; arc?: number; n?: number; seed?: number }> = ({ a, b, u, c, t, arc = 0.5, n = 22, seed = 1 }) => {
  if (u <= 0) return null;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const k = ((i / n + t * 1.2 + hash(seed)) % 1) * Math.min(1, u);
    const w = Math.sin(t * 7 + i * 1.3) * 0.06;
    out.push(<Glow key={i} p={[a[0] + (b[0] - a[0]) * k + w, a[1] + (b[1] - a[1]) * k + Math.sin(Math.PI * k) * arc, a[2] + (b[2] - a[2]) * k - w]} s={0.12 + 0.08 * hash(i * 3 + seed)} c={c} op={0.9} />);
  }
  return <>{out}</>;
};
