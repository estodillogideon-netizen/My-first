// ENGINE kit searchhistory/props (2026-12-19, 21_searchhistory): hand props. The PHONE (a generic search app on the screen: a search box that
// types, results rows, the keyboard; it lights the face), the rolled NEWSPAPER, a TABLET (video call), a sponge, a makeup compact.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {std, glowM, Bx, Cy} from './rooms';
type V3 = [number, number, number];
const PI = Math.PI;
const FONT = '"Helvetica Neue", Helvetica, Arial, "Liberation Sans", sans-serif';
export const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

const TEX = new Map<string, THREE.CanvasTexture>();
const texOf = (key: string, f: () => HTMLCanvasElement) => { let t = TEX.get(key); if (!t) { t = new THREE.CanvasTexture(f()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TEX.set(key, t); } return t; };
/** the search app: query (typed chars shown), results rows under it, the keyboard when typing. dark = night mode */
function screenTex(q: string, typed: number, rows: string[], kb: boolean, cur: boolean, dark: boolean) {
  const W = 540, H = 1080, [c, g] = cv(W, H), bg = dark ? '#17181c' : '#ffffff', fg = dark ? '#eceef2' : '#1e222c', sub = dark ? '#9aa0ac' : '#6a707e';
  g.fillStyle = bg; g.fillRect(0, 0, W, H); g.textBaseline = 'middle';
  g.fillStyle = fg; g.font = `600 26px ${FONT}`; g.fillText('2:00', 40, 36); g.fillRect(W - 90, 26, 44, 20); g.fillStyle = bg; g.fillRect(W - 87, 29, 20, 14);
  // the search box
  // the query wraps onto big lines (it is read on a phone in a phone); the box grows with it
  const bx = 30, by = 150, bw = W - 60, fs = 46, lh = 58; g.font = `600 ${fs}px ${FONT}`;
  const words = q.split(' '), lines: string[] = []; let ln = ''; for (const w of words) { const tt = ln ? ln + ' ' + w : w; if (g.measureText(tt).width > bw - 120 && ln) { lines.push(ln); ln = w; } else ln = tt; } lines.push(ln);
  const bh = 34 + lh * lines.length; g.fillStyle = dark ? '#2a2c32' : '#f1f3f6'; g.beginPath(); g.roundRect(bx, by, bw, bh, 43); g.fill();
  g.strokeStyle = '#3a7bea'; g.lineWidth = 5; g.beginPath(); g.roundRect(bx, by, bw, bh, 43); g.stroke();
  g.strokeStyle = sub; g.lineWidth = 6; g.beginPath(); g.arc(bx + 50, by + 40, 15, 0, 7); g.stroke(); g.beginPath(); g.moveTo(bx + 61, by + 52); g.lineTo(bx + 74, by + 65); g.stroke();
  let left = Math.max(0, Math.floor(typed)), cx = bx + 92, cy = by + 17 + lh / 2; g.fillStyle = fg; g.font = `600 ${fs}px ${FONT}`;
  lines.forEach((l, i) => { const v = l.slice(0, Math.max(0, Math.min(l.length, left))), y = by + 17 + lh * (i + 0.5); left -= l.length + 1; g.fillText(v, bx + 92, y + 2); if (v.length > 0 || i === 0) { cx = bx + 92 + g.measureText(v).width; cy = y; } });
  if (cur) { g.fillStyle = '#3a7bea'; g.fillRect(cx + 3, cy - fs * 0.5, 5, fs); }
  // suggestions / results
  rows.forEach((r, i) => { const y = 250 + 58 * lines.length + i * 86; g.strokeStyle = sub; g.lineWidth = 4; g.beginPath(); g.arc(70, y, 13, -PI * 0.75, PI * 1.1); g.stroke();
    g.fillStyle = fg; g.font = `400 30px ${FONT}`; let t = r; while (g.measureText(t).width > W - 150) t = t.slice(0, -2); g.fillText(t, 110, y); g.fillStyle = dark ? '#26282e' : '#eceef2'; g.fillRect(40, y + 42, W - 80, 2); });
  if (kb) { g.fillStyle = dark ? '#222428' : '#d4d8de'; g.fillRect(0, H - 400, W, 400); const keys = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
    keys.forEach((row, j) => { const kw = 46, gap = 6, x0 = (W - row.length * (kw + gap)) / 2; for (let k = 0; k < row.length; k++) { g.fillStyle = dark ? '#3a3c42' : '#ffffff'; g.beginPath(); g.roundRect(x0 + k * (kw + gap), H - 380 + j * 78, kw, 66, 8); g.fill();
      g.fillStyle = fg; g.font = `400 28px ${FONT}`; g.textAlign = 'center'; g.fillText(row[k], x0 + k * (kw + gap) + kw / 2, H - 346 + j * 78); g.textAlign = 'left'; } });
    g.fillStyle = dark ? '#3a3c42' : '#ffffff'; g.beginPath(); g.roundRect(130, H - 140, 280, 64, 8); g.fill(); g.fillStyle = '#3a7bea'; g.beginPath(); g.roundRect(420, H - 140, 90, 64, 8); g.fill(); }
  return c; }
export type ScreenP = {q: string; typed?: number; rows?: string[]; kb?: boolean; cur?: boolean; dark?: boolean};
/** a phone in a hand-friendly frame: p = centre, rot = euler. glow lights what is in front of the screen (a face) */
export const Phone: React.FC<{p: V3; rot?: [number, number, number]; s?: number; screen: ScreenP; glow?: number; col?: string}> = ({p, rot = [0, 0, 0], s = 1, screen, glow = 1, col = '#22252c'}) => {
  const typed = screen.typed ?? screen.q.length, key = [screen.q, Math.floor(typed), (screen.rows ?? []).join('|'), screen.kb ? 1 : 0, screen.cur ? 1 : 0, screen.dark ? 1 : 0].join('#');
  const tex = texOf(key, () => screenTex(screen.q, typed, screen.rows ?? [], !!screen.kb, !!screen.cur, !!screen.dark));
  const m = useMemo(() => new THREE.MeshBasicMaterial({toneMapped: true}), []); if (m.map !== tex) { m.map = tex; m.needsUpdate = true; } m.color.setScalar(Math.min(1, 0.85 * glow + 0.1));   // unlit: no specular hot spot on the glass
  return <group position={p} rotation={rot} scale={s}>
    <mesh material={std(col, 0.3, 0.4)} castShadow><boxGeometry args={[0.075, 0.155, 0.009]} /></mesh>
    <mesh position={[0, 0, 0.0047]} material={m}><planeGeometry args={[0.068, 0.146]} /></mesh>
    {glow > 0.02 && <pointLight position={[0, 0, 0.12]} intensity={0.9 * glow} distance={1.2} decay={0.8} color="#cfe0ff" />}
  </group>; };
/** the morning paper, rolled (open 0..1 = unrolled flat sheet held in two hands) */
export const Newspaper: React.FC<{p: V3; rot?: [number, number, number]; open?: number}> = ({p, rot = [0, 0, 0], open = 0}) => {
  const tex = useMemo(() => texOf('paper', () => { const [c, g] = cv(512, 360); g.fillStyle = '#ece8dc'; g.fillRect(0, 0, 512, 360); g.fillStyle = '#1a1a1a'; g.font = 'bold 44px Georgia, serif'; g.textAlign = 'center';
    g.fillText('The Pleasant Hills Post', 256, 50); g.fillRect(20, 64, 472, 3); g.font = 'bold 30px Georgia, serif'; g.fillText('FOREHEADS: STILL A THING', 256, 106); g.fillStyle = '#6a6a6a';
    for (let k = 0; k < 14; k++) for (const x of [24, 270]) g.fillRect(x, 130 + k * 15, 218 - (k % 4) * 12, 6); g.fillStyle = '#8a8a8a'; g.fillRect(270, 130, 218, 110); return c; }), []);
  if (open < 0.5) return <group position={p} rotation={rot}><Cy r={0.05} h={0.34} p={[0, 0, 0]} m={std('#e8e4d8', 0.9)} rz={PI / 2} />
    <Cy r={0.052} h={0.02} p={[0, 0, 0]} m={std('#2a5ad8', 0.5)} rz={PI / 2} /></group>;
  return <group position={p} rotation={rot}><mesh><planeGeometry args={[0.56, 0.4]} /><meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.9} /></mesh></group>;
};
/** a kitchen sponge (yellow + green scrub) */
export const Sponge: React.FC<{p: V3; rot?: [number, number, number]}> = ({p, rot = [0, 0, 0]}) => <group position={p} rotation={rot}>
  <Bx s={[0.1, 0.035, 0.065]} p={[0, 0, 0]} m={std('#f2d23a', 0.9)} /><Bx s={[0.1, 0.012, 0.065]} p={[0, 0.023, 0]} m={std('#2a8a3a', 0.9)} /></group>;
/** a makeup compact (open) */
export const Compact: React.FC<{p: V3; rot?: [number, number, number]}> = ({p, rot = [0, 0, 0]}) => <group position={p} rotation={rot}>
  <Cy r={0.04} h={0.012} p={[0, 0, 0]} m={std('#e8b0c0', 0.3, 0.3)} /><Cy r={0.032} h={0.004} p={[0, 0.007, 0]} m={std('#e8c0a0', 0.9)} />
  <group position={[0, 0.006, -0.04]} rotation-x={-1.9}><Cy r={0.04} h={0.01} p={[0, 0, 0.04]} m={std('#e8b0c0', 0.3, 0.3)} rx={0} /></group></group>;
/** a lens-flare-free sparkle burst (the glow of makeup): a few additive sprites */
export const Sparkle: React.FC<{p: V3; t: number; k?: number; s?: number}> = ({p, t, k = 1, s = 1}) => { if (k <= 0) return null;
  return <group position={p}>{[0, 1, 2, 3, 4, 5].map((i) => { const a = i * 1.047 + t * 1.5, r = (0.12 + 0.05 * Math.sin(t * 4 + i)) * s, b = 0.5 + 0.5 * Math.sin(t * 9 + i * 2);
    return <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r * 0.6, 0.05]} rotation-z={t * 2 + i} material={glowM('#fff6c8', 3)}><octahedronGeometry args={[0.012 * s * (0.6 + b) * Math.min(1, k), 0]} /></mesh>; })}</group>; };
