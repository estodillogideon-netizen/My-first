// ENGINE kit tuesday/town (2026-12-15, 19_tuesday): SOL VISTA - a sunny Spanish-style seaside town where it has been Tuesday for 40 years.
// Layout (world metres, y up). The PLAZA MAYOR is centred on x = 0 (x -22..22, z -20..25): paving, a tiered FOUNTAIN, palms, orange trees in
// planters, benches. The AYUNTAMIENTO (town hall, arcade + balcony) closes the north side (front z = -20) with the CLOCK TOWER (the DAY BOARD
// under the clock says TUESDAY). Arcaded shop rows close the west and east sides. AVENIDA DEL MAR runs along x at z = 30 (asphalt |z - 30| < 4.5).
// South of it a row of shops + cafes (front z = 38.5), the PROMENADE (z 48.5..56, palms, white railing), the BEACH (sand slopes into the
// sea, shoreline ~ z 74) and the PIER (x 60..74, deck y 2.4) out to the fun platform (x 40..100, z 150..235) with the SKY SCREAMER
// roller coaster and a ferris wheel. North of the hall: CALLE SOL (z = -50, Leo's street), then the hill: terraces every 20 m (4 m up each)
// with rows of stucco houses facing the sea. Every building: stucco walls, red barrel-tile hip roofs, deep-set windows with painted
// shutters, flower boxes, wrought-iron balconies, bougainvillea.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Bag, wbox} from '../suburb/suburb';
import {meshesOf, GLOW} from '../hollow/town';
import {cv} from '../suburb/matlib';
import type {Label} from '../sky/sky';

export type V3 = [number, number, number];
const PI = Math.PI;
export const R = (s: number) => { s = Math.abs(Math.floor(s)) || 1; return () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647); };
export const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const ctex = (c: HTMLCanvasElement, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

// ------------------------------------------------------------------ layout
export const SV = {plaza: {x0: -22, x1: 22, z0: -20, z1: 25.5}, road: {z: 30, hw: 4.5}, walkS: 38.5, shopS: 38.5, prom: [48.5, 56] as [number, number],
  sea: -0.3, shore: 74, pier: {x0: 60, x1: 74, y: 2.4, z0: 50, z1: 150}, fun: {x0: 40, x1: 100, z0: 150, z1: 235}, sol: -50, solHW: 3.5, hill0: -72, step: 20, rise: 4,
  x0: -200, x1: 200, hall: {z: -20, w: 32, d: 12, h: 9.5}, tower: [0, 0, -26] as V3, towerW: 5.6, towerH: 25};
/** ground height (terraces on the hill, the beach slope, 0 elsewhere) */
export const groundY = (x: number, z: number) => {
  if (z < SV.hill0) return Math.min(9, Math.ceil((SV.hill0 - z) / SV.step)) * SV.rise;
  if (z > SV.prom[1]) return -Math.min(1.4, (z - SV.prom[1]) * (0.6 / 36));
  return 0;
};
/** the fountain, the day board, the podium (mayor), leo's house front door */
export const FOUNTAIN: V3 = [0, 0, 4];
export const DAYBOARD: V3 = [0, 16.4, -26 + SV.towerW / 2 + 0.16];
export const CLOCK: V3 = [0, 20.2, -26 + SV.towerW / 2 + 0.08];
export const STAGE: V3 = [0, 0, -14];

// ------------------------------------------------------------------ textures
function stuccoTex() { const S = 512, [c, g] = cv(S, S), r = R(31); g.fillStyle = '#d8d0c4'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 9000; i++) { const v = r(); g.fillStyle = v < 0.5 ? `rgba(255,255,255,${0.04 + r() * 0.06})` : `rgba(90,70,50,${0.03 + r() * 0.05})`; const s = 1 + r() * 4; g.beginPath(); g.ellipse(r() * S, r() * S, s, s * (0.5 + r()), r() * 3, 0, 7); g.fill(); }
  g.filter = 'blur(10px)'; for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,250,240' : '120,100,80'},${0.05 + r() * 0.06})`; g.beginPath(); g.ellipse(r() * S, r() * S, 30 + r() * 80, 20 + r() * 60, r() * 3, 0, 7); g.fill(); }
  g.filter = 'none'; const t = ctex(c); t.repeat.set(1 / 3, 1 / 3); return t; }
function stuccoBump() { const S = 256, [c, g] = cv(S, S), r = R(32); g.fillStyle = '#808080'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 7000; i++) { const v = Math.floor(100 + r() * 60); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 2); }
  const t = ctex(c, false); t.repeat.set(1 / 1.5, 1 / 1.5); return t; }
/** barrel tiles: 2 m x 2 m tile, 8 columns (25 cm) x 5 rows (40 cm). v runs up the slope */
function tileTex(base: string, grey = false) { const S = 512, [c, g] = cv(S, S), r = R(grey ? 7 : 8), cols = 8, rows = 5, cw = S / cols, rh = S / rows, B = new THREE.Color(base);
  g.fillStyle = grey ? '#000' : base; g.fillRect(0, 0, S, S);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const vv = (r() - 0.5) * 0.16, off = (j % 2) * 0;
    for (let x = 0; x < cw; x++) { const u = x / cw, k = Math.sin(u * PI), lum = grey ? Math.round(40 + 200 * k) : 0;
      if (grey) g.fillStyle = `rgb(${lum},${lum},${lum})`; else { const q = B.clone().offsetHSL(0, 0.02 * vv, -0.13 + 0.2 * k + vv * 0.5); g.fillStyle = '#' + q.getHexString(); }
      g.fillRect(i * cw + x + off, j * rh, 1, rh); }
    // the lower lip of each tile (darker overlap shadow)
    g.fillStyle = grey ? 'rgba(0,0,0,0.6)' : 'rgba(40,14,6,0.35)'; g.fillRect(i * cw, j * rh + rh - 5, cw, 5);
    if (!grey && r() < 0.25) { g.fillStyle = `rgba(60,50,40,${0.08 + r() * 0.12})`; g.fillRect(i * cw + 4, j * rh + 4, cw - 8, rh - 12); } }
  const t = ctex(c, !grey); t.repeat.set(0.5, 0.5); return t; }
function paveTex(kind: 'plaza' | 'cobble' | 'prom') { const S = 1024, [c, g] = cv(S, S), r = R(kind.length * 13);
  if (kind === 'plaza') { g.fillStyle = '#c8b8a0'; g.fillRect(0, 0, S, S); const n = 8, s = S / n;   // big cream stone flags + terracotta border bands
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = (r() - 0.5) * 24; g.fillStyle = `rgb(${212 + v},${198 + v},${172 + v})`; g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
      for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '90,70,50'},0.06)`; g.fillRect(i * s + r() * s, j * s + r() * s, 2 + r() * 6, 1 + r() * 3); } }
    g.fillStyle = '#a8603e'; for (let k = 0; k < n; k += 4) { g.fillRect(k * s - 6, 0, 12, S); g.fillRect(0, k * s - 6, S, 12); } }
  else if (kind === 'cobble') { g.fillStyle = '#7a7268'; g.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 22) for (let x = -(y % 44 ? 18 : 0); x < S; x += 36) { const v = (r() - 0.5) * 40; g.fillStyle = `rgb(${130 + v},${122 + v},${110 + v})`; g.beginPath(); g.ellipse(x + 18, y + 11, 16, 9, 0, 0, 7); g.fill(); } }
  else { g.fillStyle = '#d8ccb8'; g.fillRect(0, 0, S, S); for (let y = 0; y < S; y += 64) for (let x = 0; x < S; x += 64) { const v = (r() - 0.5) * 16, red = ((x + y) / 64) % 2 === 0;
    g.fillStyle = red ? `rgb(${190 + v},${110 + v},${80 + v})` : `rgb(${226 + v},${216 + v},${196 + v})`; g.fillRect(x + 1, y + 1, 62, 62); } }
  const t = ctex(c); t.repeat.set(kind === 'plaza' ? 1 / 12 : kind === 'cobble' ? 1 / 6 : 1 / 4, kind === 'plaza' ? 1 / 12 : kind === 'cobble' ? 1 / 6 : 1 / 4); return t; }
function sandTex() { const S = 1024, [c, g] = cv(S, S), r = R(55); g.fillStyle = '#e8d4ac'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 40000; i++) { const v = (r() - 0.5) * 50; g.fillStyle = `rgba(${220 + v},${200 + v},${160 + v},0.5)`; g.fillRect(r() * S, r() * S, 2, 2); }
  for (let i = 0; i < 160; i++) { g.strokeStyle = 'rgba(160,130,90,0.12)'; g.lineWidth = 2; g.beginPath(); const y = r() * S; g.moveTo(0, y); for (let x = 0; x < S; x += 40) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 6); g.stroke(); }
  const t = ctex(c); t.repeat.set(1 / 8, 1 / 8); return t; }
function grassTex() { const S = 1024, [c, g] = cv(S, S), r = R(61); g.fillStyle = '#5a8a3a'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 30000; i++) { const v = r(); g.fillStyle = v < 0.5 ? `rgba(${70 + r() * 40},${120 + r() * 50},${40 + r() * 20},0.55)` : `rgba(${110 + r() * 40},${150 + r() * 40},${60},0.45)`; g.fillRect(r() * S, r() * S, 1.5, 3 + r() * 5); }
  const t = ctex(c); t.repeat.set(1 / 6, 1 / 6); return t; }
function waterNormal() { const S = 512, [c, g] = cv(S, S), r = R(77), img = g.createImageData(S, S), W: [number, number, number, number][] = [];
  for (let k = 0; k < 18; k++) W.push([1 + Math.floor(r() * 6), Math.floor(r() * 7) - 3, r() * 7, 0.6 + r()]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let dx = 0, dy = 0; for (const [a, b, ph, amp] of W) { const f = 2 * PI * (a * x + b * y) / S + ph, cs = Math.cos(f) * amp; dx += cs * a; dy += cs * b; }
    const i = (y * S + x) * 4; img.data[i] = 128 + dx * 4; img.data[i + 1] = 128 + dy * 4; img.data[i + 2] = 255; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0); const t = ctex(c, false); t.repeat.set(1 / 14, 1 / 14); return t; }
function frondTex() { const W = 128, H = 512, [c, g] = cv(W, H), r = R(91); g.clearRect(0, 0, W, H);
  g.strokeStyle = '#7a8a3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(W / 2, H); g.lineTo(W / 2, 0); g.stroke();
  for (let y = 8; y < H - 10; y += 7) { const L = (W / 2 - 4) * Math.sin(Math.min(1, (H - y) / H * 1.15) * PI * 0.92 + 0.1); for (const s of [-1, 1]) {
    const v = 0.85 + r() * 0.3; g.strokeStyle = `rgb(${Math.round(70 * v)},${Math.round(130 * v)},${Math.round(40 * v)})`; g.lineWidth = 3.2; g.beginPath(); g.moveTo(W / 2, y); g.quadraticCurveTo(W / 2 + s * L * 0.5, y + 8, W / 2 + s * L, y + 18 + r() * 6); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function bougTex() { const S = 256, [c, g] = cv(S, S), r = R(93); g.fillStyle = '#3a6a2a'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 1400; i++) { const v = r(); g.fillStyle = v < 0.62 ? `rgb(${210 + r() * 40},${40 + r() * 50},${130 + r() * 50})` : v < 0.8 ? `rgb(${60 + r() * 30},${110 + r() * 30},${40})` : `rgb(${240},${120 + r() * 60},${180})`;
    g.beginPath(); g.ellipse(r() * S, r() * S, 3 + r() * 5, 2 + r() * 4, r() * 3, 0, 7); g.fill(); }
  return ctex(c); }
type SkyMode = 'day' | 'gold' | 'dusk' | 'storm' | 'night';
export type {SkyMode};
function skyTex(mode: SkyMode) { const W = 2048, H = 1024, [c, g] = cv(W, H), r = R(41), grd = g.createLinearGradient(0, 0, 0, H / 2);
  const C: Record<SkyMode, [number, string][]> = {day: [[0, '#2f6fc0'], [0.55, '#74a8e0'], [0.92, '#c4dcf2'], [1, '#e2eef8']], gold: [[0, '#4a7cc0'], [0.6, '#a8c0dc'], [0.9, '#f4d8b0'], [1, '#fae6c8']],
    dusk: [[0, '#2a2a5a'], [0.5, '#6a4a7a'], [0.85, '#e08a6a'], [1, '#f6b47a']], night: [[0, '#04071a'], [0.5, '#0e1838'], [0.86, '#22345e'], [1, '#34466e']], storm: [[0, '#2a2a3a'], [0.6, '#4a4658'], [1, '#6a6474']]};
  for (const [k, col] of C[mode]) grd.addColorStop(k, col); g.fillStyle = grd; g.fillRect(0, 0, W, H / 2); g.fillStyle = C[mode][C[mode].length - 1][1]; g.fillRect(0, H / 2, W, H / 2);
  // night: stars (a few bright ones), then only a few thin dark clouds
  if (mode === 'night') for (let k = 0; k < 900; k++) { const x = r() * W, y = r() * H * 0.45, b = r(), a = 0.25 + 0.75 * b * b; g.fillStyle = `rgba(235,240,255,${a.toFixed(2)})`; g.beginPath(); g.arc(x, y, b > 0.96 ? 2.2 : 1.1, 0, 7); g.fill(); }
  // fluffy cumulus: clusters of soft blobs, bright tops, grey-blue bellies
  // storm: a low, even overcast - many wide flat soft streaks (no round blobs), darker bellies near the top
  if (mode === 'storm') for (let k = 0; k < 1700; k++) { const x = r() * W, y = H * (0.02 + Math.pow(r(), 0.8) * 0.5), s = 40 + r() * 170, d = r(), lt = y / (H * 0.5);
    const v = Math.round(78 + lt * 46 + d * 40), a = 0.1 + r() * 0.16; const sy = 0.2 + r() * 0.14;
    for (const o of [-W, 0, W]) { if (x + o + s < 0 || x + o - s > W) continue; g.save(); g.translate(x + o, y); g.scale(1, sy); const gg = g.createRadialGradient(0, 0, 0, 0, 0, s);
      gg.addColorStop(0, `rgba(${v},${v - 4},${v + 10},${a.toFixed(3)})`); gg.addColorStop(1, `rgba(${v},${v - 4},${v + 10},0)`); g.fillStyle = gg; g.beginPath(); g.arc(0, 0, s, 0, 7); g.fill(); g.restore(); } }
  for (let k = 0; k < (mode === 'storm' ? 0 : mode === 'night' ? 7 : 26); k++) { const cx = r() * W, cy = H * (0.18 + r() * 0.26), sc = 0.5 + r() * 1.1;
    for (let i = 0; i < 26; i++) { const x = cx + (r() - 0.5) * 220 * sc, y = cy + (r() - 0.6) * 50 * sc, s = (20 + r() * 46) * sc;
      const gg = g.createRadialGradient(x, y - s * 0.3, s * 0.1, x, y, s); const top = mode === 'storm' ? '120,116,130' : mode === 'dusk' ? '250,200,190' : mode === 'night' ? '44,56,92' : '255,255,255', bel = mode === 'storm' ? '70,66,80' : mode === 'dusk' ? '150,110,140' : mode === 'night' ? '22,30,58' : '196,210,232';
      gg.addColorStop(0, `rgba(${top},0.95)`); gg.addColorStop(0.6, `rgba(${bel},0.7)`); gg.addColorStop(1, `rgba(${bel},0)`); g.fillStyle = gg; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping; return t; }
/** shop / sign text on a band */
export function signTex(text: string, bg: string, fg: string, w = 1024, h = 192, font = 'bold 120px Georgia, serif') { const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = fg; g.globalAlpha = 0.5; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.globalAlpha = 1; g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  let s = 1; while (g.measureText(text).width * s > w - 70) s *= 0.95; g.save(); g.translate(w / 2, h / 2 + 6); g.scale(s, s); g.fillText(text, 0, 0); g.restore(); return ctex(c); }
/** awning stripes */
function awnTex(a: string, b: string) { const [c, g] = cv(256, 64); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 32, 0, 32, 64); } const t = ctex(c); return t; }
/** painted azulejo tile panel (house numbers, fountain band) */
function azulejoTex() { const S = 256, [c, g] = cv(S, S); g.fillStyle = '#f4f0e6'; g.fillRect(0, 0, S, S); g.strokeStyle = '#1e4a9a'; g.fillStyle = '#1e4a9a'; g.lineWidth = 3;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 64 + 32, y = j * 64 + 32; g.strokeRect(i * 64 + 2, j * 64 + 2, 60, 60); g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * PI / 4; g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.4) * 22, y + Math.sin(a + 0.4) * 22, x + Math.cos(a) * 26, y + Math.sin(a) * 26); } g.stroke();
    g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.fillStyle = '#e8a82a'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); g.fillStyle = '#1e4a9a'; }
  const t = ctex(c); t.repeat.set(2, 2); return t; }

// ------------------------------------------------------------------ materials
const WHITES = ['#fbf8f2', '#f6f1e6', '#fffdf8', '#f2ece0', '#f8f4ec'];
const WALLS = ['#f4ead8', '#f2d8b8', '#f0c8a8', '#f6e2a8', '#ffffff', '#cfe0e8', '#e8f0d8', '#f0b8a0', '#f8e8c8', '#e8c8c0', '#f4dcc0', '#d8e8e0'];
const SHUT = ['#2a6a8a', '#3a7a5a', '#1e4a7a', '#6a8a3a', '#b8682a', '#2a5a6a', '#8a3a2a', '#4a7aa0'];
const ROOF = ['#b8562e', '#c4622e', '#a84a2a', '#c87040', '#9a4428'];
let _m: ((k: string) => THREE.Material) | null = null;
export function svMats() {
  if (_m) return _m; const M: Record<string, THREE.Material> = {}, std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...o});
  const SB = stuccoBump(), ST = stuccoTex();
  const X: Record<string, () => THREE.Material> = {
    asphalt: () => std({color: '#4a4a4c', roughness: 0.9}), curb: () => std({color: '#d8d0c0', roughness: 0.8}), walk: () => std({map: paveTex('prom'), roughness: 0.85}),
    plaza: () => std({map: paveTex('plaza'), roughness: 0.8}), cobble: () => std({map: paveTex('cobble'), roughness: 0.9}), sand: () => std({map: sandTex(), roughness: 1}),
    grass: () => std({map: grassTex(), roughness: 0.95}), stoneW: () => std({color: '#b8a888', roughness: 0.95, map: ST}), paintW: () => std({color: '#f0f0ea', roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}),
    paintY: () => std({color: '#e8c040', roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}),
    trimW: () => std({color: '#f8f4ec', roughness: 0.6}), iron: () => std({color: '#1c1c1e', roughness: 0.45, metalness: 0.6}), wood: () => std({color: '#6a4628', roughness: 0.8}),
    woodD: () => std({color: '#4a2e1a', roughness: 0.8}), deck: () => std({color: '#8a6a4a', roughness: 0.9}), pile: () => std({color: '#5a4a3a', roughness: 0.95}),
    glass: () => std({color: '#2a3a48', roughness: 0.06, metalness: 0.6, envMapIntensity: 1.2}), inside: () => std({color: '#1a1410', roughness: 1}), insideLit: () => std({color: '#3a2a1e', emissive: '#ffd8a0', emissiveIntensity: 0.25, roughness: 1}),
    shopIn: () => std({color: '#6a5040', emissive: '#ffe0b0', emissiveIntensity: 0.35, roughness: 0.9}), ridge: () => std({color: '#9a4428', roughness: 0.8}),
    pot: () => std({color: '#b8603a', roughness: 0.85}), leaf: () => std({color: '#3a6a2a', roughness: 0.9, flatShading: true}), orange: () => std({color: '#f08a1a', roughness: 0.5}),
    boug: () => std({map: bougTex(), roughness: 0.9, flatShading: true}), water: () => { const n = waterNormal(); n.repeat.set(4000 / 14, 1700 / 14); return std({color: '#1f7c9c', roughness: 0.24, metalness: 0.05, normalMap: n, normalScale: new THREE.Vector2(0.28, 0.28)}); },
    fountainW: () => std({color: '#6ac0d8', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.85, normalMap: waterNormal(), normalScale: new THREE.Vector2(0.3, 0.3)}),
    azul: () => std({map: azulejoTex(), roughness: 0.3, side: THREE.DoubleSide}), bronze: () => std({color: '#6a5030', roughness: 0.35, metalness: 0.8}), gold: () => std({color: '#d8a84a', roughness: 0.3, metalness: 0.85}),
    clockFace: () => std({color: '#f8f2e0', roughness: 0.5}), rail: () => std({color: '#f4f4f0', roughness: 0.5}), steelR: () => std({color: '#d83a2a', roughness: 0.4, metalness: 0.5}),
    steelB: () => std({color: '#f4f2ea', roughness: 0.45, metalness: 0.4}), steelY: () => std({color: '#f0c020', roughness: 0.4, metalness: 0.3}), canvasW: () => std({color: '#f4f0e8', roughness: 0.9, side: THREE.DoubleSide}),
    bark: () => std({color: '#8a7458', roughness: 1}), hill: () => std({color: '#5f7a3e', roughness: 1}), hill2: () => std({color: '#7e8450', roughness: 1}), hill3: () => std({color: '#6a8098', roughness: 1}),
    rock: () => std({color: '#8a8070', roughness: 1, flatShading: true}), umb: () => std({color: '#e84a3a', roughness: 0.8, side: THREE.DoubleSide}), umb2: () => std({color: '#2a8ac0', roughness: 0.8, side: THREE.DoubleSide}),
    towel: () => std({color: '#f0c020', roughness: 0.95}), bulb: () => std({color: '#fff4d8', emissive: '#ffe0a0', emissiveIntensity: 1.2, roughness: 0.3}),
  };
  return (_m = (key: string) => {
    if (M[key]) return M[key];
    const [k, a, b] = key.split(':');
    if (k === 'wall') return (M[key] = std({color: a, map: ST, bumpMap: SB, bumpScale: 0.012, roughness: 0.95}));
    if (k === 'tile') return (M[key] = std({color: '#ffffff', map: tileTex(a), bumpMap: tileTex(a, true), bumpScale: 0.05, roughness: 0.75}));
    if (k === 'shut') return (M[key] = std({color: a, roughness: 0.6}));
    if (k === 'awn') return (M[key] = std({map: awnTex(a, b), roughness: 0.9, side: THREE.DoubleSide}));
    if (k === 'col') return (M[key] = std({color: a, roughness: 0.6}));
    return (M[key] = X[k]?.() ?? std({color: '#ff00ff'}));
  });
}

// ------------------------------------------------------------------ geometry helpers
/** a hip roof: eave rectangle w x d at y = 0 (centred), ridge along the longer axis, slope height h; UVs in metres (u along the eave, v up the slope) */
export function hipRoof(w: number, d: number, h: number) {
  const along = w >= d, L = along ? w : d, S = along ? d : w, r = (L - S) / 2, pos: number[] = [], uv: number[] = [];
  const P = (a: number, b: number, y: number): THREE.Vector3 => along ? new THREE.Vector3(a, y, b) : new THREE.Vector3(b, y, a);
  const slope = Math.hypot(S / 2, h);
  const tri = (A: THREE.Vector3, B: THREE.Vector3, C: THREE.Vector3, ua: [number, number], ub: [number, number], uc: [number, number]) => { if (new THREE.Vector3().crossVectors(B.clone().sub(A), C.clone().sub(A)).length() < 1e-6) return; pos.push(A.x, A.y, A.z, B.x, B.y, B.z, C.x, C.y, C.z); uv.push(...ua, ...ub, ...uc); };
  // long faces (trapezoids) at b = -S/2 and +S/2, short faces (triangles) at a = +-L/2
  for (const s of [-1, 1]) { const e0 = P(-L / 2, s * S / 2, 0), e1 = P(L / 2, s * S / 2, 0), r0 = P(-r, 0, h), r1 = P(r, 0, h);
    const u0: [number, number] = [0, 0], u1: [number, number] = [L, 0], ur0: [number, number] = [L / 2 - r, slope], ur1: [number, number] = [L / 2 + r, slope];
    if ((s > 0) === along) { tri(e0, e1, r1, u0, u1, ur1); tri(e0, r1, r0, u0, ur1, ur0); } else { tri(e1, e0, r0, u1, u0, ur0); tri(e1, r0, r1, u1, ur0, ur1); } }
  for (const s of [-1, 1]) { const a = P(s * L / 2, -S / 2, 0), b = P(s * L / 2, S / 2, 0), c = P(s * r, 0, h), sl = Math.hypot(L / 2 - r, h);
    if ((s > 0) === along) tri(a, b, c, [0, 0], [S, 0], [S / 2, sl]); else tri(b, a, c, [S, 0], [0, 0], [S / 2, sl]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  // the faces must face outward: flip any whose normal points down/in
  const p = g.attributes.position as THREE.BufferAttribute, n = g.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i += 3) { const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    if (n.getY(i) < 0 || n.getX(i) * cx + n.getZ(i) * cz < -1e-6) { for (const a of [p, g.attributes.uv as THREE.BufferAttribute]) { const sz = a.itemSize, t = [] as number[]; for (let k = 0; k < sz; k++) t.push(a.getComponent(i + 1, k)); for (let k = 0; k < sz; k++) { a.setComponent(i + 1, k, a.getComponent(i + 2, k)); a.setComponent(i + 2, k, t[k]); } } } }
  g.computeVertexNormals(); return g;
}
/** an arch (half-ring slab) in the x/y plane: inner radius ri, outer ro, thickness t */
function archGeo(ri: number, ro: number, t: number, seg = 12) { const s = new THREE.Shape(); s.moveTo(ro, 0); s.absarc(0, 0, ro, 0, PI, false); s.lineTo(-ri, 0); s.absarc(0, 0, ri, PI, 0, true); s.lineTo(ro, 0);
  const g = new THREE.ExtrudeGeometry(s, {depth: t, bevelEnabled: false, curveSegments: seg}); g.translate(0, 0, -t / 2); return g; }
/** put into a frame: local x across the front, front wall at z = -d/2 facing -z */
type Put = (k: string, g: THREE.BufferGeometry, lx: number, ly: number, lz: number, ry?: number, rx?: number, rz?: number) => void;
const frame = (bag: Bag, X: number, Y: number, Z: number, RY: number): Put => { const cs = Math.cos(RY), sn = Math.sin(RY);
  return (k, g, lx, ly, lz, ry = 0, rx = 0, rz = 0) => { let gg = g; if (rx || rz) { gg = g.clone(); if (rz) gg.rotateZ(rz); if (rx) gg.rotateX(rx); } bag.add(k, gg, X + lx * cs + lz * sn, Y + ly, Z - lx * sn + lz * cs, RY + ry); }; };
export const lotW = (L: {x: number; y?: number; z: number; ry: number}, lx: number, y: number, lz: number): V3 => { const cs = Math.cos(L.ry), sn = Math.sin(L.ry); return [L.x + lx * cs + lz * sn, (L.y ?? 0) + y, L.z - lx * sn + lz * cs]; };
/** a wall in the frame's x/y plane at depth z with rectangular holes [x0, x1, y0, y1] */
function wallH(put: Put, key: string, x0: number, x1: number, y0: number, y1: number, z: number, t: number, holes: [number, number, number, number][]) {
  const ys = [...new Set([y0, y1, ...holes.flatMap((h) => [h[2], h[3]])].filter((y) => y >= y0 && y <= y1))].sort((a, b) => a - b);
  for (let i = 0; i + 1 < ys.length; i++) { const a = ys[i], b = ys[i + 1], cut = holes.filter((h) => h[2] <= a + 1e-6 && h[3] >= b - 1e-6).map((h) => [h[0], h[1]] as [number, number]).sort((p, q) => p[0] - q[0]);
    let x = x0; for (const [c0, c1] of [...cut, [x1, x1] as [number, number]]) { if (c0 - x > 0.01) put(key, wbox(c0 - x, b - a, t), (x + c0) / 2, (a + b) / 2, z); x = Math.max(x, c1); } }
}
/** a deep-set window in a wall whose outer face is at z = zf (t thick): dark room behind, glass, painted shutters (open against the wall), sill,
 *  optional flower box or a little wrought-iron balcony */
function win(put: Put, lx: number, y0: number, w: number, h: number, zf: number, t: number, o: {shut: string; box?: boolean; balc?: boolean; lit?: boolean; arch?: boolean; trim?: string; lo?: boolean}) {
  const y1 = y0 + h, ym = (y0 + y1) / 2, zi = zf + t, K = o.lit ? 'insideLit' : 'inside';
  put(K, wbox(w + 0.6, h + 0.6, 0.05), lx, ym, zi + 0.9);
  if (!o.lo) { put(K, wbox(w + 0.6, 0.05, 0.9), lx, y0 - 0.3, zi + 0.45); put(K, wbox(w + 0.6, 0.05, 0.9), lx, y1 + 0.3, zi + 0.45); for (const s of [-1, 1]) put(K, wbox(0.05, h + 0.6, 0.9), lx + s * (w / 2 + 0.3), ym, zi + 0.45); }
  put('glass', wbox(w, h, 0.02), lx, ym, zf + t * 0.6);
  if (!o.lo) { put(o.trim ?? 'woodD', wbox(w, 0.05, 0.05), lx, ym + h * 0.18, zf + t * 0.55); put(o.trim ?? 'woodD', wbox(0.05, h, 0.05), lx, ym, zf + t * 0.55); }
  put(o.trim ?? 'trimW', wbox(w + 0.3, 0.08, 0.22), lx, y0 - 0.04, zf - 0.07);   // sill
  if (o.arch) put(o.trim ?? 'trimW', archGeo(w / 2, w / 2 + 0.14, 0.08), lx, y1, zf - 0.03);
  else put(o.trim ?? 'trimW', wbox(w + 0.24, 0.14, 0.08), lx, y1 + 0.07, zf - 0.03);
  // shutters: louvred slabs folded back against the wall
  for (const s of [-1, 1]) { const sx = lx + s * (w / 2 + w * 0.26 + 0.05); put('shut:' + o.shut, wbox(w * 0.5, h, 0.05), sx, ym, zf - 0.04);
    if (!o.lo) for (let k = 1; k < 7; k++) put('shut:' + o.shut, wbox(w * 0.46, 0.025, 0.04), sx, y0 + k * h / 7, zf - 0.075, 0, 0.5); }
  if (o.box) { put('pot', wbox(w + 0.1, 0.22, 0.26), lx, y0 - 0.2, zf - 0.2); put('boug', new THREE.SphereGeometry(0.22, 8, 6).scale(w * 2.4, 0.9, 1), lx, y0 + 0.02, zf - 0.22); }
  if (o.balc) { const bw = w + 0.8; put('stoneW', wbox(bw, 0.12, 0.7), lx, y0 - 0.06, zf - 0.35);
    put('iron', wbox(bw, 0.04, 0.04), lx, y0 + 0.9, zf - 0.68); for (const s of [-1, 1]) put('iron', wbox(0.04, 0.04, 0.66), lx + s * bw / 2, y0 + 0.9, zf - 0.36);
    for (let x = -bw / 2; x <= bw / 2 + 1e-3; x += o.lo ? 0.3 : 0.12) put('iron', wbox(0.018, 0.9, 0.018), lx + x, y0 + 0.45, zf - 0.68);
    if (!o.lo) for (const s of [-1, 1]) for (let z = 0.1; z < 0.66; z += 0.12) put('iron', wbox(0.018, 0.9, 0.018), lx + s * bw / 2, y0 + 0.45, zf - z);
    put('boug', new THREE.SphereGeometry(0.3, 8, 6).scale(1.2, 0.8, 0.8), lx + bw / 2 - 0.25, y0 + 1.0, zf - 0.55); }
}

// ------------------------------------------------------------------ buildings
export type Kind = 'casa' | 'villa' | 'shop' | 'tall';
export type Lot = {lo?: boolean; id: string; kind: Kind; x: number; y: number; z: number; ry: number; w: number; d: number; floors: number; wall: string; roof: string; shut: string; seed: number; sign?: string; signCol?: [string, string]; awn?: [string, string]; arcade?: boolean; door?: string};
/** one building into the bag (local frame: front wall at z = -d/2 facing -z) */
function building(bag: Bag, labels: Label[], L: Lot) {
  const put = frame(bag, L.x, L.y, L.z, L.ry), r = R(L.seed * 7 + 3), hw = L.w / 2, hd = L.d / 2, FH = L.kind === 'shop' ? 3.8 : 3.1, H = L.floors * FH + 0.5, t = 0.3, W = 'wall:' + L.wall;
  // windows / doors per floor along the front; the back + sides get fewer
  const nx = Math.max(2, Math.round(L.w / 3.2)), pitch = L.w / nx, holes: [number, number, number, number][] = [], items: (() => void)[] = [];
  const doorI = Math.floor(nx / 2) - (nx % 2 ? 0 : (r() < 0.5 ? 1 : 0));
  for (let f = 0; f < L.floors; f++) for (let i = 0; i < nx; i++) { const lx = -hw + pitch * (i + 0.5), y0 = f * FH;
    if (f === 0 && L.kind === 'shop') { const sw = pitch - 0.9; holes.push([lx - sw / 2, lx + sw / 2, 0.15, 2.95]);
      items.push(() => { put('glass', wbox(sw, 2.8, 0.03), lx, 1.55, -hd + t * 0.5); put('shopIn', wbox(sw + 0.4, 3.2, 0.05), lx, 1.6, -hd + t + 2.2); put('shopIn', wbox(sw + 0.4, 0.05, 2.2), lx, 0.1, -hd + t + 1.1);
        for (const s of [-1, 1]) put('shopIn', wbox(0.05, 3.2, 2.2), lx + s * (sw / 2 + 0.2), 1.6, -hd + t + 1.1);
        put('woodD', wbox(sw, 0.08, 0.1), lx, 2.95, -hd + t * 0.4); put('woodD', wbox(0.08, 2.8, 0.1), lx, 1.55, -hd + t * 0.4);
        if (L.awn) { const aw = put; aw('awn:' + L.awn[0] + ':' + L.awn[1], new THREE.PlaneGeometry(sw + 0.3, 1.5).rotateX(-PI / 2 - 0.42), lx, 3.15, -hd - 0.68); aw('iron', wbox(sw + 0.3, 0.04, 0.04), lx, 2.84, -hd - 1.36); } }); continue; }
    if (f === 0 && i === doorI && L.kind !== 'shop') { holes.push([lx - 0.6, lx + 0.6, 0, 2.4]);
      items.push(() => { put('inside', wbox(1.4, 2.6, 0.05), lx, 1.25, -hd + t + 0.6); put('col:' + (L.door ?? '#6a3a1e'), wbox(1.1, 2.3, 0.06), lx + 0.12, 1.18, -hd + t * 0.7, -0.25);
        put('trimW', archGeo(0.6, 0.78, 0.1), lx, 2.4, -hd - 0.04); for (const s of [-1, 1]) put('trimW', wbox(0.18, 2.4, 0.1), lx + s * 0.69, 1.2, -hd - 0.04);
        put('stoneW', wbox(1.8, 0.16, 0.8), lx, 0.08, -hd - 0.4); put('azul', wbox(0.4, 0.3, 0.02), lx + 1.0, 2.0, -hd - 0.01);
        put('pot', new THREE.CylinderGeometry(0.22, 0.16, 0.42, 10), lx - 1.15, 0.21, -hd - 0.35); put('leaf', new THREE.SphereGeometry(0.34, 8, 6), lx - 1.15, 0.62, -hd - 0.35); }); continue; }
    const ww = L.kind === 'villa' && f > 0 ? 1.1 : 1.0, wh = f === 0 ? 1.5 : 1.45, wy = y0 + (f === 0 ? 0.95 : 0.85), balc = f > 0 && (L.kind === 'villa' || L.kind === 'tall') && r() < 0.6, box = !balc && r() < 0.55;
    holes.push([lx - ww / 2, lx + ww / 2, wy, wy + wh]); const arch = L.kind === 'villa' && f === L.floors - 1;
    const lit = r() < 0.2; items.push(() => win(put, lx, wy, ww, wh, -hd, t, {shut: L.shut, box, balc, arch, lit, lo: L.lo})); }
  wallH(put, W, -hw, hw, 0, H, -hd + t / 2, t, holes);
  for (const s of [-1, 1]) { const sh: [number, number, number, number][] = []; const n2 = Math.max(1, Math.round(L.d / 4));
    for (let f = 0; f < L.floors; f++) for (let i = 0; i < n2; i++) { const lz = -hd + L.d / n2 * (i + 0.5), y0 = f * FH + 0.95; if (r() < (L.lo ? 0.3 : 0.6)) sh.push([lz - 0.45, lz + 0.45, y0, y0 + 1.3]); }
    // side wall: built in a frame turned 90 degrees
    const side: Put = (k, g, a, y, b, ry = 0, rx = 0) => put(k, g, s * hw - s * b, y, a, ry + s * PI / 2, rx);
    wallH(side, W, -hd, hd, 0, H, t / 2, t, sh);
    for (const [a0, a1, y0, y1] of sh) { const a = (a0 + a1) / 2; side('inside', wbox(a1 - a0 + 0.3, y1 - y0 + 0.3, 0.05), a, (y0 + y1) / 2, t + 0.6); side('glass', wbox(a1 - a0, y1 - y0, 0.02), a, (y0 + y1) / 2, t * 0.6);
      side('trimW', wbox(a1 - a0 + 0.24, 0.08, 0.2), a, y0 - 0.04, -0.06); for (const q of [-1, 1]) side('shut:' + L.shut, wbox(0.47, y1 - y0, 0.05), a + q * 0.72, (y0 + y1) / 2, -0.04); } }
  wallH(put, W, -hw, hw, 0, H, hd - t / 2, t, []);
  put(W, wbox(L.w, 0.3, L.d), 0, H - 0.15, 0);   // ceiling slab (top of the walls)
  // base band + cornice
  { const ground = holes.filter((q) => q[2] < 0.5).sort((a, b) => a[0] - b[0]); let x = -hw - 0.04;
    for (const [c0, c1] of [...ground.map((q) => [q[0], q[1]] as [number, number]), [hw + 0.04, hw + 0.04] as [number, number]]) { if (c0 - x > 0.02) put('stoneW', wbox(c0 - x, 0.5, 0.06), (x + c0) / 2, 0.25, -hd - 0.03); x = Math.max(x, c1); } } put('trimW', wbox(L.w + 0.3, 0.18, 0.3), 0, H - 0.05, -hd - 0.05);
  // roof: barrel-tile hip roof with eaves
  const ov = 0.55, rh = Math.min(L.w, L.d) * 0.22, RK = 'tile:' + L.roof;
  put(RK, hipRoof(L.w + ov * 2, L.d + ov * 2, rh), 0, H + 0.05, 0); put('ridge', wbox(Math.max(0.3, Math.abs(L.w - L.d)), 0.16, 0.24, 0.06), 0, H + 0.05 + rh + 0.02, 0, L.w >= L.d ? 0 : PI / 2);
  put('woodD', wbox(L.w + ov * 2, 0.12, L.d + ov * 2), 0, H, 0);   // eave board
  if (L.kind === 'villa' && r() < 0.6) { const cx = hw - 1.6, cz = 0; put('stoneW', wbox(1.0, 1.4, 1.0), cx, H + rh * 0.6 + 0.4, cz); put(RK, hipRoof(1.4, 1.4, 0.5), cx, H + rh * 0.6 + 1.1, cz); }   // chimney
  // the shop sign band
  if (L.kind === 'shop' && L.sign) labels.push({tex: signTex(L.sign, L.signCol?.[0] ?? '#1e4a7a', L.signCol?.[1] ?? '#f8f2e0'), w: Math.min(L.w - 1, 9), h: 0.9, p: lotW(L, 0, 4.15, -hd - 0.08), ry: L.ry + PI} as Label);
  for (const f2 of items) f2();
  // bougainvillea climbing a corner
  if (r() < 0.55) { const s = r() < 0.5 ? -1 : 1; for (let k = 0; k < 6; k++) put('boug', new THREE.SphereGeometry(0.5 + r() * 0.3, 8, 6), s * (hw - 0.3 - r() * 0.6), 0.6 + k * Math.min(1.1, H / 6), -hd - 0.3 - r() * 0.2); }
}
/** the town hall (arcade on the plaza, balcony with flags) + the clock tower */
function hall(bag: Bag, labels: Label[]) { const {z, w, d, h} = SV.hall, L: Lot = {id: 'hall', kind: 'tall', x: 0, y: 0, z: z - d / 2, ry: PI, w, d, floors: 2, wall: '#f4e6c8', roof: '#b8562e', shut: '#2a5a7a', seed: 99};
  const put = frame(bag, L.x, 0, L.z, L.ry), hw = w / 2, hd = d / 2, W = 'wall:' + L.wall, t = 0.4;
  // arcade: 7 arches across the front (ground floor set back 3 m behind the columns)
  const n = 7, p = w / n; for (let i = 0; i <= n; i++) { const x = -hw + i * p; put(W, wbox(0.8, 4.3, 0.8), x, 2.15, -hd - 0.4); put('stoneW', wbox(1.0, 0.4, 1.0), x, 0.2, -hd - 0.4); }
  for (let i = 0; i < n; i++) put(W, archGeo(p / 2 - 0.4, p / 2 + 0.2, 0.8), -hw + (i + 0.5) * p, 4.2 - p / 2 + 0.4 + 0.0, -hd - 0.4);
  { const up: [number, number, number, number][] = []; for (let i = 0; i < n; i++) { const x = -hw + (i + 0.5) * p; up.push([x - 0.6, x + 0.6, 5.6, 7.8]); }
    wallH(put, W, -hw - 0.4, hw + 0.4, 4.2, h, -hd - 0.4, 0.8, up); }
  put('plaza', wbox(w, 0.06, 3.2), 0, 0.03, -hd + 1.2); put('woodD', wbox(w, 0.2, 3.2), 0, 4.2, -hd + 1.2);
  // back wall of the arcade: doors + windows
  const back: [number, number, number, number][] = []; for (let i = 0; i < n; i++) { const x = -hw + (i + 0.5) * p; back.push(i === 3 ? [x - 1.1, x + 1.1, 0, 3.4] : [x - 0.6, x + 0.6, 1.0, 3.0]); }
  wallH(put, W, -hw, hw, 0, 4.6, -hd + 2.8, t, back);
  for (const [x0, x1, y0, y1] of back) { put('inside', wbox(x1 - x0 + 0.4, y1 - y0 + 0.4, 0.05), (x0 + x1) / 2, (y0 + y1) / 2, -hd + 3.8); put('glass', wbox(x1 - x0, y1 - y0, 0.02), (x0 + x1) / 2, (y0 + y1) / 2, -hd + 2.9); }
  // upper floor windows with a long balcony at the centre
  for (let i = 0; i < n; i++) { const x = -hw + (i + 0.5) * p; win(put, x, 5.6, 1.2, 2.2, -hd - 0.8, 0.4, {shut: L.shut, balc: i >= 2 && i <= 4, box: i < 2 || i > 4, arch: true}); }
  for (const s of [-1, 1]) wallH(frame(bag, s * hw, 0, L.z, L.ry + s * PI / 2), W, -hd, hd, 0, h, 0.2, t, []);
  wallH(put, W, -hw, hw, 0, h, hd - 0.2, t, []); put(W, wbox(w, 0.3, d), 0, h - 0.15, 0);
  put('trimW', wbox(w + 1.2, 0.3, d + 1.2), 0, h + 0.1, -0.4); put('tile:' + L.roof, hipRoof(w + 1.6, d + 2.4, 2.6), 0, h + 0.25, -0.4);
  labels.push({tex: signTex('AYUNTAMIENTO  ·  SOL VISTA', '#f4e6c8', '#6a3a1e', 2048, 160, 'bold 110px Georgia, serif'), w: 14, h: 1.0, p: [0, 8.65, z + 0.86], ry: 0} as Label);
  // flags on the balcony
  for (const x of [-2.8, 2.8]) { put('iron', new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6), x, 8.2, -hd - 1.3, 0, 0.5); }
  // CLOCK TOWER
  const [tx, , tz] = SV.tower, TW = SV.towerW, TH = SV.towerH, tp = frame(bag, tx, 0, tz, 0);
  tp(W, wbox(TW, TH, TW), 0, TH / 2, 0); for (const y of [9.8, 14.0, 22.2]) tp('trimW', wbox(TW + 0.3, 0.3, TW + 0.3), 0, y, 0);
  // belfry: open arches at the top, the bell, a tiled pyramid roof + a weather vane
  tp(W, wbox(TW + 0.4, 0.5, TW + 0.4), 0, TH + 0.25, 0);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tp(W, wbox(0.9, 3.4, 0.9), dx * (TW / 2 - 0.25), TH + 2.2, dz * (TW / 2 - 0.25));
  for (const ry of [0, PI / 2]) for (const s of [-1, 1]) tp(W, archGeo(1.5, 1.9, 0.5), 0, TH + 2.4, s * (TW / 2 - 0.25), ry);
  tp('bronze', new THREE.SphereGeometry(0.9, 16, 10, 0, 2 * PI, 0, PI * 0.55), 0, TH + 2.9, 0); tp('trimW', wbox(TW + 0.6, 0.4, TW + 0.6), 0, TH + 4.1, 0);
  tp('tile:' + L.roof, hipRoof(TW + 1.0, TW + 1.0, 3.4), 0, TH + 4.3, 0); tp('iron', new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), 0, TH + 8.6, 0);
  tp('iron', wbox(0.9, 0.06, 0.06), 0, TH + 8.9, 0); tp('gold', new THREE.SphereGeometry(0.16, 10, 8), 0, TH + 7.7, 0);
  // tower windows (slits) + the day board frame (the board itself is <DayBoard>)
  for (const y of [11.4, 23.4]) for (const s of [-1, 1]) { tp('inside', wbox(0.6, 1.4, 0.05), s * (TW / 2 + 0.01), y, 0, PI / 2); tp('inside', wbox(0.6, 1.4, 0.05), 0, y, s * (TW / 2 + 0.01)); }
  tp('woodD', wbox(TW - 0.2, 2.1, 0.12), 0, DAYBOARD[1], TW / 2 + 0.02);
}
/** palm tree (curved trunk, 12 fronds), into a Group */
function palmGeo(h: number, lean: number, seed: number) { const r = R(seed), parts: {g: THREE.BufferGeometry; m: string}[] = [], N = 14, pts: THREE.Vector3[] = [];
  const dir = r() * PI * 2; for (let i = 0; i <= N; i++) { const u = i / N, b = lean * u * u * h; pts.push(new THREE.Vector3(Math.cos(dir) * b, u * h, Math.sin(dir) * b)); }
  const curve = new THREE.CatmullRomCurve3(pts), trunk = new THREE.TubeGeometry(curve, 24, 0.2, 8, false), tp = trunk.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < tp.count; i++) { const y = tp.getY(i), k = 1.15 - 0.35 * (y / h) + 0.06 * Math.sin(y * 9); const c = curve.getPoint(Math.min(1, Math.max(0, y / h))); tp.setX(i, c.x + (tp.getX(i) - c.x) * k); tp.setZ(i, c.z + (tp.getZ(i) - c.z) * k); }
  trunk.computeVertexNormals(); parts.push({g: trunk, m: 'bark'});
  const top = pts[N]; const ball = new THREE.SphereGeometry(0.32, 8, 6); ball.translate(top.x, top.y, top.z); parts.push({g: ball, m: 'bark'});
  for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI + r() * 0.3, L = 3.2 + r() * 1.2, droop = 0.5 + r() * 0.5, up = k % 3 === 0 ? 0.5 : 0, seg = 8, w = 0.75;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= seg; i++) { const u = i / seg, x = u * L, y = up * u * 1.4 - droop * u * u * L * 0.6, ww = w * Math.sin(Math.min(1, u * 1.2 + 0.05) * PI * 0.95) + 0.05, fold = 0.18 * ww;
      pos.push(x, y + fold, -ww, x, y - fold * 0.2, 0, x, y + fold, ww); uv.push(0, u, 0.5, u, 1, u); if (i < seg) { const b = i * 3; idx.push(b, b + 3, b + 1, b + 1, b + 3, b + 4, b + 1, b + 4, b + 2, b + 2, b + 4, b + 5); } }
    const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); f.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); f.setIndex(idx);
    f.rotateY(-a); f.translate(top.x, top.y, top.z); f.computeVertexNormals(); parts.push({g: f, m: 'frond'}); }
  return parts; }

// ------------------------------------------------------------------ lots
const SHOP_NAMES: [string, [string, string], [string, string]][] = [
  ['PANCAKE PALACE', ['#c83a2a', '#fff4dc'], ['#c83a2a', '#f8f2e4']], ['PANADERIA', ['#6a3a1e', '#f8e8c8'], ['#e8a82a', '#f8f2e4']], ['HELADOS', ['#2a8ab8', '#ffffff'], ['#2a8ab8', '#ffffff']],
  ['DENTISTA', ['#2a7a6a', '#ffffff'], ['#2a7a6a', '#f4f4f0']], ['SALON BONITA', ['#d84a8a', '#fff0f6'], ['#d84a8a', '#ffffff']], ['FARMACIA', ['#2a8a3a', '#ffffff'], ['#2a8a3a', '#f4f4f0']],
  ['CAFE DEL MAR', ['#1e3a6a', '#f8e8c8'], ['#1e3a6a', '#f8f2e4']], ['SURF SHOP', ['#e87a2a', '#ffffff'], ['#2ab8c8', '#ffffff']], ['TACOS', ['#e8c040', '#6a2a1a'], ['#d83a2a', '#e8c040']],
  ['LIBRERIA', ['#5a2a4a', '#f8e8d8'], ['#5a2a4a', '#f8f2e4']], ['FLORES', ['#d84a6a', '#ffffff'], ['#5aa84a', '#ffffff']], ['PESCADERIA', ['#2a5a8a', '#ffffff'], ['#2a5a8a', '#e8f0f8']],
  ['RELOJERIA', ['#3a2a1a', '#e8c878'], ['#3a2a1a', '#e8c878']], ['JUGUETES', ['#e84a3a', '#ffe060'], ['#e84a3a', '#ffe060']], ['MERCADO', ['#6a8a2a', '#ffffff'], ['#6a8a2a', '#f8f2e4']],
];
export const LEO_HOUSE = 'sol-n-3';
let _lots: Lot[] | null = null;
export function svLots(): Lot[] {
  if (_lots) return _lots; const o: Lot[] = []; let k = 0;
  const mk = (id: string, kind: Kind, x: number, y: number, z: number, ry: number, w: number, d: number, floors: number, extra: Partial<Lot> = {}) => { const r = R(k * 13 + 7);
    o.push({id, kind, x, y, z, ry, w, d, floors, wall: WALLS[Math.floor(r() * WALLS.length)], roof: ROOF[Math.floor(r() * ROOF.length)], shut: SHUT[Math.floor(r() * SHUT.length)], seed: k * 5 + 1, ...extra}); k++; };
  // plaza flanks: arcaded shops (west faces +x, east faces -x)
  let s = 0; for (const side of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -14 + i * 10, N = SHOP_NAMES[s++ % SHOP_NAMES.length];
    mk(`plz-${side < 0 ? 'w' : 'e'}-${i}`, 'shop', side * 28, 0, z, side < 0 ? -PI / 2 : PI / 2, 9.6, 11, 2, {sign: N[0], signCol: N[1], awn: N[2]}); }
  // the avenida: shops both sides
  for (let x = -190; x <= 190; x += 11) { if (Math.abs(x) < 9) continue; const N = SHOP_NAMES[s++ % SHOP_NAMES.length];
    mk(`av-s-${x}`, rnd(x) < 0.7 ? 'shop' : 'tall', x, 0, SV.shopS + 5.5, 0, 10.4, 11, rnd(x + 3) < 0.5 ? 2 : 3, {sign: N[0], signCol: N[1], awn: N[2]});
    if (Math.abs(x) > 40) { const N2 = SHOP_NAMES[s++ % SHOP_NAMES.length]; mk(`av-n-${x}`, rnd(x + 9) < 0.6 ? 'shop' : 'tall', x, 0, 22 - 5.5, PI, 10.4, 11, rnd(x + 5) < 0.5 ? 2 : 3, {sign: N2[0], signCol: N2[1], awn: N2[2]}); } }
  // calle sol: houses both sides (Leo's on the north side, x -36)
  for (let i = 0; i < 26; i++) { const x = -190 + i * 15.2 + (rnd(i) - 0.5) * 1.5;
    mk(`sol-s-${i}`, rnd(i + 1) < 0.5 ? 'villa' : 'casa', x, 0, SV.sol + SV.solHW + 1.5 + 5.5, 0, 10 + rnd(i + 2) * 2, 10, rnd(i + 3) < 0.6 ? 2 : 1);
    mk(`sol-n-${i}`, rnd(i + 4) < 0.5 ? 'villa' : 'casa', x, 0, SV.sol - SV.solHW - 1.5 - 5.5, PI, 10 + rnd(i + 5) * 2, 10, rnd(i + 6) < 0.6 ? 2 : 1); }
  // the hill: terraces, houses facing the sea (+z)
  for (let b = 1; b <= 9; b++) { const zf = SV.hill0 - SV.step * (b - 1) - 4.5, y = b * SV.rise;
    for (let i = 0; i < 26; i++) { if (rnd(b * 57 + i * 3) < 0.13) continue;   // gaps (gardens) so the rows do not read as a grid
      const x = -205 + i * 16 + (rnd(b * 31 + i) - 0.5) * 5 + (b % 2) * 8; const w = 8 + rnd(b * 7 + i) * 5, d = 8.5 + rnd(b * 5 + i) * 3, back = rnd(b * 19 + i) * 3.2;
      const white = rnd(b * 23 + i * 7) < 0.62 ? {wall: WHITES[Math.floor(rnd(b * 29 + i) * WHITES.length)]} : {};
      mk(`hill-${b}-${i}`, rnd(b * 3 + i) < 0.45 ? 'villa' : rnd(b + i * 2) < 0.6 ? 'casa' : 'tall', x, y, zf - d / 2 - back, PI, w, d, rnd(b * 11 + i) < 0.45 ? 2 : rnd(i + b) < 0.5 ? 1 : 3, {lo: true, ...white}); } }
  return (_lots = o);
}
export const lotById = (id: string) => svLots().find((L) => L.id === id)!;
/** palm positions */
export const PALMS: {x: number; z: number; h: number; lean: number; s: number}[] = (() => { const o: {x: number; z: number; h: number; lean: number; s: number}[] = []; let s = 1;
  for (const [x, z] of [[-18, -16], [18, -16], [-20.8, 10.8], [18, 20], [-20.8, 20.8], [10, 20], [-18, 2], [18, 2]]) o.push({x, z, h: 9 + rnd(s) * 3, lean: 0.12, s: s++});
  for (let x = -190; x <= 190; x += 12) { if (Math.abs(x) < 24) continue; o.push({x: x + 3, z: 23.8, h: 8 + rnd(s) * 3, lean: 0.1, s: s++}); }
  for (let x = -190; x <= 190; x += 9) { if (x > 56 && x < 78) continue; o.push({x, z: 52 + (rnd(s) - 0.5) * 2, h: 9 + rnd(s + 1) * 5, lean: 0.25, s: s++}); }
  for (let i = 0; i < 26; i++) { const x = -180 + i * 15; o.push({x: x + 4, z: SV.sol + 4.2, h: 8 + rnd(s) * 3, lean: 0.14, s: s++}); }
  return o; })();

// ------------------------------------------------------------------ build
function build() {
  const bag = new Bag(), labels: Label[] = [], X0 = SV.x0 - 30, X1 = SV.x1 + 30, LEN = X1 - X0, rz = SV.road.z, hw = SV.road.hw;
  // avenida del mar
  bag.add('asphalt', wbox(LEN, 0.04, hw * 2), 0, 0.02, rz); for (let x = X0 + 2; x < X1; x += 7) bag.add('paintW', wbox(3.4, 0.01, 0.14), x, 0.045, rz);
  for (const s of [-1, 1]) bag.add('curb', wbox(LEN, 0.16, 0.24), 0, 0.08, rz + s * (hw + 0.12));
  bag.add('walk', wbox(LEN, 0.1, SV.shopS - rz - hw - 0.24), 0, 0.06, (SV.shopS + rz + hw + 0.24) / 2);
  bag.add('walk', wbox(LEN, 0.1, 3.0), 0, 0.06, rz - hw - 0.24 - 1.5);
  for (let k = 0; k < 7; k++) bag.add('paintW', wbox(0.5, 0.012, 3.2), (k - 3) * 1.2, 0.05, rz + 2.6);   // crosswalk to the beach stairs
  // plaza
  bag.add('plaza', wbox(SV.plaza.x1 - SV.plaza.x0 + 12, 0.08, SV.plaza.z1 - SV.plaza.z0 + 4), 0, 0.04, (SV.plaza.z0 + SV.plaza.z1) / 2 - 2);
  // fountain: three tiers
  { const [fx, , fz] = FOUNTAIN; bag.add('azul', new THREE.CylinderGeometry(4.6, 4.7, 0.7, 40, 1, true), fx, 0.35, fz); bag.add('stoneW', new THREE.TorusGeometry(4.65, 0.18, 6, 40).rotateX(PI / 2), fx, 0.72, fz);
    bag.add('fountainW', new THREE.CircleGeometry(4.55, 40).rotateX(-PI / 2), fx, 0.55, fz); bag.add('stoneW', new THREE.CylinderGeometry(0.5, 0.8, 2.2, 16), fx, 1.6, fz);
    bag.add('stoneW', new THREE.CylinderGeometry(1.9, 1.4, 0.35, 28), fx, 2.6, fz); bag.add('fountainW', new THREE.CircleGeometry(1.75, 28).rotateX(-PI / 2), fx, 2.72, fz);
    bag.add('stoneW', new THREE.CylinderGeometry(0.28, 0.4, 1.4, 12), fx, 3.4, fz); bag.add('stoneW', new THREE.CylinderGeometry(0.9, 0.6, 0.25, 20), fx, 4.15, fz); bag.add('fountainW', new THREE.CircleGeometry(0.8, 20).rotateX(-PI / 2), fx, 4.24, fz);
    bag.add('gold', new THREE.SphereGeometry(0.22, 12, 8), fx, 4.6, fz); }
  // orange trees in big pots + benches round the plaza
  for (const [x, z] of [[-9, -8], [9, -8], [-12, 10], [12, 10], [-4, 16], [4, 16]]) { bag.add('pot', new THREE.CylinderGeometry(0.7, 0.55, 0.8, 14), x, 0.4, z); bag.add('bark', new THREE.CylinderGeometry(0.1, 0.13, 1.4, 6), x, 1.4, z);
    bag.add('leaf', new THREE.IcosahedronGeometry(1.2, 1), x, 2.6, z); for (let k = 0; k < 9; k++) { const a = k * 2.4, yy = 2.2 + (k % 3) * 0.4; bag.add('orange', new THREE.SphereGeometry(0.09, 8, 6), x + Math.cos(a) * 1.05, yy, z + Math.sin(a) * 1.05); } }
  for (const [x, z, ry] of [[-14, -2, PI / 2], [14, -2, -PI / 2], [-14, 8, PI / 2], [14, 8, -PI / 2], [-6, -12, 0], [6, -12, 0]] as [number, number, number][]) { const p = frame(bag, x, 0, z, ry);
    p('wood', wbox(2.0, 0.08, 0.5), 0, 0.48, 0); p('wood', wbox(2.0, 0.45, 0.06), 0, 0.8, 0.24, 0, -0.15); for (const s of [-0.85, 0.85]) p('iron', wbox(0.08, 0.48, 0.5), s, 0.24, 0); }
  // lamp posts (ornate black)
  for (let x = -186; x <= 186; x += 16) for (const z of [rz - hw - 0.8, rz + hw + 0.8]) { bag.add('iron', new THREE.CylinderGeometry(0.07, 0.11, 4.2, 8), x, 2.1, z); bag.add('iron', wbox(0.9, 0.06, 0.06), x, 4.0, z);
    for (const s of [-1, 1]) { bag.add('bulb', new THREE.SphereGeometry(0.16, 10, 8), x + s * 0.45, 3.82, z); bag.add('iron', new THREE.ConeGeometry(0.2, 0.18, 8), x + s * 0.45, 4.05, z); } }
  // stage for the mayor (in front of the hall)
  { const [sx, , sz] = STAGE; bag.add('woodD', wbox(10, 0.8, 5), sx, 0.4, sz); for (let k = 0; k < 3; k++) bag.add('woodD', wbox(3, 0.27, 0.4), sx, 0.13 + k * 0.27, sz + 2.5 + 0.2 + (2 - k) * 0.4);
    bag.add('canvasW', wbox(10.2, 0.6, 0.04), sx, 0.5, sz + 2.52); }
  // promenade, railing, stairs down to the sand
  const [p0, p1] = SV.prom; bag.add('walk', wbox(LEN, 0.12, p1 - p0), 0, 0.06, (p0 + p1) / 2);
  for (let x = X0; x < X1; x += 2.4) { if (Math.abs(x) < 4 || (x > 58 && x < 76)) continue; bag.add('rail', new THREE.CylinderGeometry(0.05, 0.05, 1.0, 6), x, 0.6, p1 - 0.15); }
  for (const [a, b] of [[X0, -4], [4, 58], [76, X1]]) bag.add('rail', wbox(b - a, 0.08, 0.14), (a + b) / 2, 1.1, p1 - 0.15);
  for (let k = 0; k < 6; k++) bag.add('stoneW', wbox(7.6, 0.2, 0.45), 0, -0.1 - k * 0.2, p1 + 0.2 + k * 0.45);
  // sand (sloping into the sea) and the sea
  { const g = new THREE.PlaneGeometry(LEN + 400, 140, 1, 1); g.rotateX(-PI / 2); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const z = p.getZ(i) + (p1 + 70); p.setY(i, groundY(0, z)); } const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i)); g.computeVertexNormals(); bag.add('sand', g, 0, 0, p1 + 70); }
  // beach umbrellas + towels
  { const r = R(5); for (let i = 0; i < 26; i++) { const x = -180 + i * 14 + (r() - 0.5) * 6, z = 60 + r() * 9; if (x > 54 && x < 80) continue; const y = groundY(x, z);
    bag.add('iron', new THREE.CylinderGeometry(0.03, 0.03, 2.4, 6), x, y + 1.2, z); bag.add(r() < 0.5 ? 'umb' : 'umb2', new THREE.ConeGeometry(1.3, 0.5, 12, 1, true), x, y + 2.35, z);
    bag.add('towel', wbox(0.9, 0.02, 1.8), x + 1.2, y + 0.02, z + 0.6, r()); } }
  // the pier: deck, rails, piles + the fun platform
  { const {x0, x1, y, z0, z1} = SV.pier, cx = (x0 + x1) / 2; bag.add('deck', wbox(x1 - x0, 0.3, z1 - z0), cx, y, (z0 + z1) / 2);
    for (let z = z0 + 4; z < z1; z += 6) for (const x of [x0 + 0.6, x1 - 0.6]) bag.add('pile', new THREE.CylinderGeometry(0.3, 0.3, y + 4, 8), x, (y - 4) / 2, z);
    for (let z = z0; z < z1; z += 2) for (const x of [x0 + 0.1, x1 - 0.1]) bag.add('rail', new THREE.CylinderGeometry(0.04, 0.04, 1.0, 6), x, y + 0.65, z);
    for (const x of [x0 + 0.1, x1 - 0.1]) bag.add('rail', wbox(0.1, 0.08, z1 - z0), x, y + 1.15, (z0 + z1) / 2);
    const F = SV.fun; bag.add('deck', wbox(F.x1 - F.x0, 0.3, F.z1 - F.z0), (F.x0 + F.x1) / 2, y, (F.z0 + F.z1) / 2);
    for (let z = F.z0 + 3; z < F.z1; z += 7) for (let x = F.x0 + 3; x < F.x1; x += 8) bag.add('pile', new THREE.CylinderGeometry(0.35, 0.35, y + 4, 8), x, (y - 4) / 2, z);
    for (let x = F.x0; x <= F.x1; x += 2) for (const z of [F.z1 - 0.1]) bag.add('rail', new THREE.CylinderGeometry(0.04, 0.04, 1.0, 6), x, y + 0.65, z);
    for (let z = F.z0; z <= F.z1; z += 2) for (const x of [F.x0 + 0.1, F.x1 - 0.1]) bag.add('rail', new THREE.CylinderGeometry(0.04, 0.04, 1.0, 6), x, y + 0.65, z);
    // arch gate onto the pier
    for (const x of [x0 + 0.4, x1 - 0.4]) bag.add('steelB', wbox(0.5, 6, 0.5), x, 3, z0 + 1); bag.add('steelB', wbox(x1 - x0, 1.6, 0.4), cx, 6.6, z0 + 1);
    labels.push({tex: signTex('SOL VISTA PIER', '#d83a2a', '#ffffff', 1024, 160), w: 12, h: 1.4, p: [cx, 6.6, z0 + 0.78], ry: PI} as Label); }
  // calle sol (cobbles) + sidewalks; the hill terraces: retaining walls, terrace streets, grass
  bag.add('cobble', wbox(LEN, 0.05, SV.solHW * 2), 0, 0.025, SV.sol);
  for (const s of [-1, 1]) bag.add('walk', wbox(LEN, 0.1, 1.5), 0, 0.06, SV.sol + s * (SV.solHW + 0.75));
  bag.add('grass', wbox(LEN, 0.04, -SV.sol - SV.solHW - 1.5 - (-SV.hill0)), 0, 0.02, (SV.sol - SV.solHW - 1.5 + SV.hill0) / 2);   // north yards of calle sol up to the first terrace wall
  for (let b = 1; b <= 9; b++) { const zf = SV.hill0 - SV.step * (b - 1), y = b * SV.rise;
    bag.add('stoneW', wbox(LEN, SV.rise + 0.4, 0.8), 0, y - SV.rise / 2 + 0.2, zf - 0.4);
    bag.add('cobble', wbox(LEN, 0.1, 3.6), 0, y + 0.05, zf - 2.6); bag.add('grass', wbox(LEN, 0.08, SV.step - 4), 0, y + 0.02, zf - 4.4 - (SV.step - 4) / 2);
    for (let x = X0; x < X1; x += 2) bag.add('iron', new THREE.CylinderGeometry(0.025, 0.025, 0.9, 5), x, y + 0.5, zf - 0.85); bag.add('iron', wbox(LEN, 0.05, 0.05), 0, y + 0.95, zf - 0.85); }
  for (const L of svLots()) building(bag, labels, L);
  hall(bag, labels);
  return {bag, labels};
}

// ------------------------------------------------------------------ components
let _town: {objs: THREE.Object3D[]} | null = null;
/** the static town (merged per material) */
export const SolVista: React.FC = () => { const o = useMemo(() => (_town ??= (() => { const {bag, labels} = build(); return {objs: meshesOf(bag, labels, svMats())}; })()), []);
  return <>{o.objs.map((m, i) => <primitive key={i} object={m} />)}</>; };
/** grass under everything (below the town) */
export const SVGround: React.FC = () => { const m = useMemo(() => svMats()('grass'), []); return <mesh position={[0, -0.02, -226]} rotation-x={-PI / 2} material={m} receiveShadow><planeGeometry args={[1600, 548]} /></mesh>; };
/** the sea: big animated plane (t seconds) */
let _shallow: THREE.Material | null = null;
/** turquoise shallows: fades from the shore into the deep blue */
const shallowMat = () => _shallow ??= (() => { const [c, g] = cv(8, 256), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(70,214,214,0.85)'); gr.addColorStop(0.5, 'rgba(50,180,200,0.45)'); gr.addColorStop(1, 'rgba(40,150,190,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 8, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({map: t, transparent: true, depthWrite: false, roughness: 0.3}); })();
export const Sea: React.FC<{t: number}> = ({t}) => { const m = useMemo(() => svMats()('water') as THREE.MeshStandardMaterial, []);
  const nm = m.normalMap!; nm.offset.set(t * 0.004, t * 0.011);
  return <><mesh position={[0, SV.sea, 900]} rotation-x={-PI / 2} material={m} receiveShadow><planeGeometry args={[4000, 1700]} /></mesh>
    <mesh position={[0, SV.sea + 0.03, SV.shore + 22]} rotation-x={-PI / 2} material={shallowMat()}><planeGeometry args={[4000, 44]} /></mesh>
    <mesh position={[0, SV.sea + 0.06, SV.shore + 1.2 + 0.4 * Math.sin(t * 0.9)]} rotation-x={-PI / 2}><planeGeometry args={[4000, 2.2]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.55} roughness={0.6} /></mesh></>; };
/** palms (instanced per variant) */
export const Palms: React.FC = () => { const o = useMemo(() => { const m = svMats(), fm = new THREE.MeshStandardMaterial({map: frondTex(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8});
  const g = new THREE.Group(), VAR = 5, byV: {x: number; z: number; h: number}[][] = Array.from({length: VAR}, () => []);
  PALMS.forEach((p, i) => byV[i % VAR].push(p));
  for (let v = 0; v < VAR; v++) { const parts = palmGeo(10, 0.12 + v * 0.05, v * 17 + 3);
    for (const P of parts) { const im = new THREE.InstancedMesh(P.g, P.m === 'frond' ? fm : m(P.m), byV[v].length), M = new THREE.Matrix4(), Q = new THREE.Quaternion();
      byV[v].forEach((p, i) => { const s = p.h / 10; Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd(p.x * 3 + p.z) * 6); M.compose(new THREE.Vector3(p.x, groundY(p.x, p.z), p.z), Q, new THREE.Vector3(s, s, s)); im.setMatrixAt(i, M); });
      im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; g.add(im); } }
  return g; }, []); return <primitive object={o} />; };
/** far hills round the bay */
export const SVHills: React.FC = () => { const o = useMemo(() => { const g = new THREE.Group(), m = svMats(), r = R(9);
  for (let k = 0; k < 34; k++) { const a = PI + 0.08 + k / 33 * (PI - 0.16) + (r() - 0.5) * 0.04, d = 640 + r() * 320, h = 45 + r() * 75, wr = h * (2.6 + r() * 1.4);
    const c = new THREE.SphereGeometry(1, 28, 14, 0, PI * 2, 0, PI / 2), p = c.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.07 * Math.sin(x * 7 + k) * Math.cos(z * 5 + k * 2) + 0.04 * Math.sin(x * 17 + z * 13);
      p.setXYZ(i, x * wr * n, Math.pow(Math.max(0, y), 0.8) * h * n, z * wr * 0.7 * n); } c.computeVertexNormals();
    const q = new THREE.Mesh(c, r() < 0.7 ? m('hill') : m('hill2')); q.position.set(Math.cos(a) * d, -14, Math.sin(a) * d * 0.6 - 160); q.rotation.y = r() * PI; q.receiveShadow = true; g.add(q); }
  // a far range behind: taller, lost in the haze (the fog turns it pale blue) so the hills read as near and far
  for (let k = 0; k < 22; k++) { const a = PI + 0.12 + k / 21 * (PI - 0.24) + (r() - 0.5) * 0.05, d = 1150 + r() * 150, h = 150 + r() * 130, wr = h * (1.8 + r() * 0.8);
    const c = new THREE.SphereGeometry(1, 24, 12, 0, PI * 2, 0, PI / 2), p = c.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.1 * Math.sin(x * 5 + k * 3) * Math.cos(z * 4 + k);
      p.setXYZ(i, x * wr * n, Math.pow(Math.max(0, y), 0.7) * h * n, z * wr * 0.6 * n); } c.computeVertexNormals();
    const q = new THREE.Mesh(c, m('hill3')); q.position.set(Math.cos(a) * d, -20, Math.sin(a) * d * 0.55 - 160); q.rotation.y = r() * PI; g.add(q); }
  // two headlands into the sea at the ends of the bay
  for (const s of [-1, 1]) { const c = new THREE.SphereGeometry(1, 32, 14, 0, PI * 2, 0, PI / 2); c.scale(200, 75, 120); const q = new THREE.Mesh(c, m('hill')); q.position.set(s * 430, -6, 250); g.add(q);
    const cl = new THREE.CylinderGeometry(196, 202, 10, 32, 1, true); cl.scale(1, 1, 0.6); const rq = new THREE.Mesh(cl, m('rock')); rq.position.set(s * 430, -2, 250); g.add(rq); }
  return g; }, []); return <primitive object={o} />; };
/** the sky dome (follows the camera) + a sun glow */
export const SVSky: React.FC<{mode: SkyMode; cam: THREE.Vector3; sun?: V3}> = ({mode, cam, sun = [-500, 420, 900]}) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({map: skyTex(mode), side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false}), [mode]);
  const gm = useMemo(() => new THREE.SpriteMaterial({map: GLOW(), color: '#fff6e0', fog: false, depthWrite: false, toneMapped: false, opacity: 0.85}), []);
  return <group position={[cam.x, cam.y, cam.z]}><mesh material={m} renderOrder={-10}><sphereGeometry args={[1500, 48, 24]} /></mesh>
    {mode !== 'storm' && mode !== 'night' && <sprite position={sun} scale={[300, 300, 1]} material={gm} />}
    {mode === 'night' && <><mesh position={[-420, 520, -900]}><circleGeometry args={[34, 40]} /><meshBasicMaterial color="#f4f0dc" fog={false} toneMapped={false} /></mesh><sprite position={[-420, 520, -899]} scale={[140, 140, 1]} material={gm} /></>}</group>;
};
/** the DAY BOARD under the clock: TUESDAY -> WEDNESDAY. flip 0..1 = the split-flap turning over (top half falls) */
const DAY_TX = new Map<string, THREE.Texture>();
function dayTex(day: string, half: 'top' | 'bot') { const k = day + half; if (DAY_TX.has(k)) return DAY_TX.get(k)!; const [c, g] = cv(1024, 192);
  g.fillStyle = '#141414'; g.fillRect(0, 0, 1024, 192); g.fillStyle = '#f8f0d8'; g.font = 'bold 168px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let s = 1; while (g.measureText(day).width * s > 960) s *= 0.96; g.save(); g.translate(512, half === 'top' ? 192 : 0); g.scale(s, s); g.fillText(day, 0, 0); g.restore();
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(0, half === 'top' ? 186 : 0, 1024, 6); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; DAY_TX.set(k, t); return t; }
export const DayBoard: React.FC<{from?: string; to?: string; flip?: number; p?: V3; w?: number}> = ({from = 'TUESDAY', to = 'WEDNESDAY', flip = 0, p = DAYBOARD, w = SV.towerW - 0.5}) => {
  const h = 1.8, u = Math.min(1, Math.max(0, flip)), a = u * PI;   // the top flap of `from` falls forward, showing `to`'s top; its back is `to`'s bottom
  const M = (day: string, half: 'top' | 'bot') => new THREE.MeshStandardMaterial({map: dayTex(day, half), roughness: 0.5, emissive: '#ffffff', emissiveMap: dayTex(day, half), emissiveIntensity: 0.15});
  const mats = useMemo(() => ({ft: M(from, 'top'), fb: M(from, 'bot'), tt: M(to, 'top'), tb: M(to, 'bot')}), [from, to]);
  return <group position={p}>
    <mesh position={[0, h / 4, 0.01]} material={mats.tt}><planeGeometry args={[w, h / 2]} /></mesh>
    <mesh position={[0, -h / 4, 0.01]} material={u < 0.5 ? mats.fb : mats.tb}><planeGeometry args={[w, h / 2]} /></mesh>
    {u < 1 && <group position={[0, 0, 0.03]} rotation-x={a}><mesh position={[0, h / 4, 0]} material={mats.ft}><planeGeometry args={[w, h / 2]} /></mesh>
      <mesh position={[0, h / 4, -0.005]} rotation-x={PI} material={mats.tb}><planeGeometry args={[w, h / 2]} /></mesh></group>}
    <mesh position={[0, 0, 0.04]}><boxGeometry args={[w, 0.03, 0.02]} /><meshStandardMaterial color="#2a2a2a" /></mesh></group>;
};
/** clock faces on the 4 sides (hours/minutes in hours since midnight; spin for fast-forward) */
export const TowerClock: React.FC<{hours: number}> = ({hours}) => { const m = svMats(); const hA = -(hours % 12) / 12 * 2 * PI, mA = -(hours % 1) * 2 * PI;
  return <group position={[SV.tower[0], CLOCK[1], SV.tower[2]]}>{[0, PI / 2, PI, -PI / 2].map((ry) => <group key={ry} rotation-y={ry}><group position={[0, 0, SV.towerW / 2 + 0.06]}>
    <mesh material={m('gold')}><torusGeometry args={[1.85, 0.12, 8, 40]} /></mesh><mesh position={[0, 0, -0.02]} material={m('clockFace')}><circleGeometry args={[1.8, 40]} /></mesh>
    {Array.from({length: 12}, (_, k) => <mesh key={k} position={[Math.sin(k / 12 * 2 * PI) * 1.5, Math.cos(k / 12 * 2 * PI) * 1.5, 0.02]} rotation-z={-k / 12 * 2 * PI} material={m('iron')}><boxGeometry args={[0.08, 0.3, 0.02]} /></mesh>)}
    <group rotation-z={hA} position={[0, 0, 0.05]}><mesh position={[0, 0.5, 0]} material={m('iron')}><boxGeometry args={[0.12, 1.0, 0.03]} /></mesh></group>
    <group rotation-z={mA} position={[0, 0, 0.08]}><mesh position={[0, 0.7, 0]} material={m('iron')}><boxGeometry args={[0.07, 1.45, 0.03]} /></mesh></group>
    <mesh position={[0, 0, 0.1]} material={m('gold')}><sphereGeometry args={[0.1, 10, 8]} /></mesh></group></group>)}</group>; };
/** the fountain's water: falling sheets + sparkle (t seconds) */
export const FountainWater: React.FC<{t: number; k?: number}> = ({t, k = 1}) => { const [fx, , fz] = FOUNTAIN, m = useMemo(() => new THREE.MeshStandardMaterial({color: '#cfeefa', transparent: true, opacity: 0.45, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide}), []);
  return <group position={[fx, 0, fz]}>{[[1.85, 2.62, 1.9], [0.85, 4.15, 1.4]].map(([r0, y0, dh], i) => <mesh key={i} position={[0, y0 - dh / 2, 0]} material={m}><cylinderGeometry args={[r0 + 0.12, r0 + 0.45, dh * k, 32, 1, true]} /></mesh>)}
    {Array.from({length: 18}, (_, i) => { const a = i / 18 * 2 * PI, u = ((t * 0.9 + i * 0.37) % 1); return <mesh key={'d' + i} position={[Math.cos(a) * (0.2 + u * 0.9), 4.6 + 0.9 * u - 1.6 * u * u * 1.2, Math.sin(a) * (0.2 + u * 0.9)]} material={m}><sphereGeometry args={[0.05, 6, 4]} /></mesh>; })}</group>; };

// ------------------------------------------------------------------ the roller coaster (SKY SCREAMER) on the fun platform
/** the track centre-line (closed): a lift hill, a big drop, a loop, a turnaround. world metres. */
export const COASTER = (() => { const {x0, x1, z0, z1} = SV.fun, y = SV.pier.y + 0.3, P: V3[] = [];
  const pts: [number, number, number][] = [[x0 + 8, 2, z0 + 12], [x0 + 8, 6, z0 + 30], [x0 + 8, 18, z0 + 46], [x0 + 8, 30, z0 + 58], [x0 + 12, 31, z0 + 66], [x0 + 20, 22, z0 + 72],
    [x0 + 28, 4, z0 + 72], [x0 + 36, 3, z0 + 66], [x0 + 42, 10, z0 + 60], [x0 + 46, 18, z0 + 54], [x0 + 42, 26, z0 + 50], [x0 + 36, 18, z0 + 48], [x0 + 38, 8, z0 + 44], [x0 + 46, 4, z0 + 36],
    [x0 + 52, 9, z0 + 24], [x0 + 46, 12, z0 + 12], [x0 + 34, 6, z0 + 6], [x0 + 18, 2.5, z0 + 6]];
  for (const [x, yy, z] of pts) P.push([x, y + yy, z]);
  return new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p)), true, 'centripetal', 0.5); })();
let _coaster: THREE.Group | null = null;
export const Coaster: React.FC<{u?: number; cars?: number}> = ({u = 0, cars = 4}) => { const o = useMemo(() => _coaster ??= (() => { const m = svMats(), g = new THREE.Group(), C = COASTER, N = 900;
  const rails: THREE.Vector3[][] = [[], []]; let last = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i <= N; i++) { const p = C.getPointAt(i / N), c = new THREE.Vector3().crossVectors(C.getTangentAt(i / N), new THREE.Vector3(0, 1, 0)); const side = c.length() > 1e-3 ? (last = c.normalize()) : last;
    rails[0].push(p.clone().addScaledVector(side, 0.55)); rails[1].push(p.clone().addScaledVector(side, -0.55)); }
  for (const r of rails) g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(r, true), N, 0.09, 8, true), m('steelR')));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length: N}, (_, i) => C.getPointAt(i / N).clone().add(new THREE.Vector3(0, -0.35, 0))), true), N, 0.16, 8, true), m('steelR')));
  for (let i = 0; i < 300; i++) { const p = C.getPointAt(i / 300), tg = C.getTangentAt(i / 300), tie = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.14), m('steelB'));
    tie.position.copy(p).add(new THREE.Vector3(0, -0.12, 0)); tie.lookAt(p.clone().add(tg)); g.add(tie); }
  for (let i = 0; i < 70; i++) { const p = C.getPointAt(i / 70), h = p.y - SV.pier.y - 0.4; if (h < 1.2) continue; const s = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, h, 8), m('steelY')); s.position.set(p.x, SV.pier.y + 0.15 + h / 2, p.z); g.add(s); }
  g.traverse((q) => { if ((q as THREE.Mesh).isMesh) { q.castShadow = true; q.receiveShadow = true; } }); return g; })(), []);
  const m = svMats(), L = COASTER.getLength();
  return <><primitive object={o} />{Array.from({length: cars}, (_, i) => { const s = ((u - i * 2.6 / L) % 1 + 1) % 1, p = COASTER.getPointAt(s), tg = COASTER.getTangentAt(s), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tg);
    return <group key={i} position={[p.x, p.y + 0.35, p.z]} quaternion={q}><mesh material={m(i === 0 ? 'steelY' : 'umb')} castShadow><boxGeometry args={[1.3, 0.6, 2.2]} /></mesh>
      <mesh position={[0, 0.35, -0.6]} material={m('iron')}><boxGeometry args={[1.2, 0.3, 0.1]} /></mesh></group>; })}</>; };
/** the ferris wheel (turns with t) */
export const Wheel: React.FC<{t: number}> = ({t}) => { const m = svMats(), c: V3 = [SV.fun.x1 - 14, SV.pier.y + 19, SV.fun.z1 - 22], R0 = 16, a = t * 0.08;
  return <group position={c}><group rotation-z={a}>{Array.from({length: 16}, (_, i) => <mesh key={i} rotation-z={i / 16 * 2 * PI} material={m('steelB')}><boxGeometry args={[0.15, R0 * 2, 0.15]} /></mesh>)}
    {[-0.6, 0.6].map((z) => <mesh key={z} position={[0, 0, z]} material={m('steelB')}><torusGeometry args={[R0, 0.18, 8, 64]} /></mesh>)}</group>
    {Array.from({length: 16}, (_, i) => { const b = a + i / 16 * 2 * PI; return <group key={'g' + i} position={[Math.cos(b) * R0, Math.sin(b) * R0 - 1.2, 0]}><mesh material={m(['umb', 'umb2', 'steelY', 'towel'][i % 4])} castShadow><boxGeometry args={[1.6, 1.4, 1.4]} /></mesh></group>; })}
    {[-1, 1].map((s) => <mesh key={s} position={[s * 5, -R0 / 2 - 1.5, 0]} rotation-z={-s * 0.3} material={m('steelB')}><boxGeometry args={[0.5, R0 + 3, 0.5]} /></mesh>)}</group>; };
