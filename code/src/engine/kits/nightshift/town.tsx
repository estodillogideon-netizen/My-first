// ENGINE kit nightshift/town (2026-12-18, 20_nightshift): SLUMBERG - a canal town that rents itself out at night.
// Layout (world metres, y up). The CANAL runs along x through the middle (water |z| < 6, surface y = -1.1, stone quay walls with a white coping).
// QUAYS (cobbles, gas lamps, lindens) at 6 < |z| < 12. Tall narrow brick CANAL HOUSES face the water on both sides (fronts at z = -12 / +12):
// stepped, bell, neck and point gables, white window frames, hoist beams, stoops; at night about half the windows glow. Behind each canal row
// a LANE (|z| 22..28) and a second row of houses facing it (fronts at |z| = 28), then a low skyline row. Three arched stone BRIDGES (x = -84, 0, 84).
// HET PLEIN, the dance square, opens north of the canal at x -24..24 (z -12..-52): paving, string lights, the battle STAGE (0, 0, -44) and the
// TOWN HALL (front z = -52) with its CLOCK TOWER. BODY RENTALS (the rental office, neon sign) is on the north quay at x = 44.
// LEO'S HOUSE is the mint canal house on the south quay at x = -36 (his room: the attic window under the gable). Hills with windmills all round.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Bag, wbox, gableRoof} from '../suburb/suburb';
import {meshesOf, GLOW} from '../hollow/town';
import {cv} from '../suburb/matlib';
import type {Label} from '../sky/sky';

export type V3 = [number, number, number];
const PI = Math.PI;
export const R = (s: number) => { s = Math.abs(Math.floor(s)) || 1; return () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647); };
export const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const ctex = (c: HTMLCanvasElement, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

// ------------------------------------------------------------------ layout
export const SL = {water: -1.1, canalHW: 6, quay: 12, lane: [22, 28] as [number, number], row2: 28, row3: 46, x0: -170, x1: 170,
  plaza: {x0: -24, x1: 24, z0: -12, z1: -52}, hall: {z: -52, w: 34, d: 14, h: 13}, tower: [0, 0, -60] as V3, towerW: 6.5, towerH: 34,
  bridges: [-84, 0, 84], bridgeW: 9, office: 44, leo: -36};
export const STAGE: V3 = [0, 0, -42];
export const CLOCK: V3 = [0, 25, -60 + 6.5 / 2 + 0.06];
/** ground height: the canal bed below the water, 0 elsewhere */
export const groundY = (_x: number, z: number) => (Math.abs(z) < SL.canalHW ? SL.water : 0);

// ------------------------------------------------------------------ textures
function brickTex(base: string, seed: number) { const S = 512, [c, g] = cv(S, S), r = R(seed), B = new THREE.Color(base); g.fillStyle = '#c8c0b4'; g.fillRect(0, 0, S, S);
  const bw = 56, bh = 18; for (let y = 0, j = 0; y < S; y += bh, j++) for (let x = -(j % 2) * bw / 2; x < S; x += bw) { const q = B.clone().offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.08, (r() - 0.5) * 0.12);
    g.fillStyle = '#' + q.getHexString(); g.fillRect(x + 2, y + 2, bw - 3, bh - 3); if (r() < 0.2) { g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(x + 2, y + 2, bw - 3, bh - 3); } }
  for (let i = 0; i < 3000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'; g.fillRect(r() * S, r() * S, 2, 2); }
  const t = ctex(c); t.repeat.set(1 / 1.6, 1 / 1.6); return t; }   // 512 px = 1.6 m: bricks 17.5 x 5.6 cm
function plasterTex() { const S = 256, [c, g] = cv(S, S), r = R(5); g.fillStyle = '#ffffff'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 5000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.4)'; g.fillRect(r() * S, r() * S, 1 + r() * 3, 1 + r() * 3); }
  const t = ctex(c); t.repeat.set(1 / 2, 1 / 2); return t; }
function slateTex() { const S = 512, [c, g] = cv(S, S), r = R(17); g.fillStyle = '#2a2e36'; g.fillRect(0, 0, S, S);
  for (let y = 0, j = 0; y < S; y += 32, j++) for (let x = -(j % 2) * 24; x < S; x += 48) { const v = Math.round((r() - 0.5) * 22); g.fillStyle = `rgb(${52 + v},${56 + v},${66 + v})`; g.fillRect(x + 1, y + 1, 46, 30);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x + 1, y + 27, 46, 4); }
  const t = ctex(c); t.repeat.set(1 / 2, 1 / 2); return t; }
function cobbleTex(a: string, seed: number) { const S = 1024, [c, g] = cv(S, S), r = R(seed), B = new THREE.Color(a); g.fillStyle = '#2a2a2c'; g.fillRect(0, 0, S, S);
  for (let y = 0, j = 0; y < S; y += 26, j++) for (let x = -(j % 2) * 16; x < S; x += 32) { const q = B.clone().offsetHSL(0, 0, (r() - 0.5) * 0.12); g.fillStyle = '#' + q.getHexString();
    g.beginPath(); g.ellipse(x + 16, y + 13, 14, 11, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.ellipse(x + 13, y + 9, 7, 4, 0, 0, 7); g.fill(); }
  const t = ctex(c); t.repeat.set(1 / 5, 1 / 5); return t; }
function flagTex() { const S = 1024, [c, g] = cv(S, S), r = R(23); g.fillStyle = '#5a5650'; g.fillRect(0, 0, S, S); const n = 8, s = S / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = (r() - 0.5) * 22, dk = (i + j) % 2 === 0; g.fillStyle = dk ? `rgb(${120 + v},${114 + v},${106 + v})` : `rgb(${168 + v},${160 + v},${148 + v})`; g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); }
  const t = ctex(c); t.repeat.set(1 / 10, 1 / 10); return t; }
function grassTex() { const S = 512, [c, g] = cv(S, S), r = R(61); g.fillStyle = '#3a5a2a'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 12000; i++) { g.fillStyle = `rgba(${50 + r() * 40},${90 + r() * 50},${30 + r() * 20},0.5)`; g.fillRect(r() * S, r() * S, 1.5, 3 + r() * 4); }
  const t = ctex(c); t.repeat.set(1 / 5, 1 / 5); return t; }
function waterNormal() { const S = 256, [c, g] = cv(S, S), r = R(77), img = g.createImageData(S, S), W: [number, number, number, number][] = [];
  for (let k = 0; k < 14; k++) W.push([1 + Math.floor(r() * 5), Math.floor(r() * 7) - 3, r() * 7, 0.6 + r()]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let dx = 0, dy = 0; for (const [a, b, ph, amp] of W) { const f = 2 * PI * (a * x + b * y) / S + ph, cs = Math.cos(f) * amp; dx += cs * a; dy += cs * b; }
    const i = (y * S + x) * 4; img.data[i] = 128 + dx * 4; img.data[i + 1] = 128 + dy * 4; img.data[i + 2] = 255; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0); const t = ctex(c, false); t.repeat.set(1 / 6, 1 / 6); return t; }
/** the inside of a lit window: warm room light, curtains at the sides, a lamp glow, sometimes a TV-blue room or a plant silhouette */
function winTex(kind: number) { const W = 128, H = 192, [c, g] = cv(W, H), r = R(kind * 9 + 3);
  const base = [['#ffcf7a', '#c8782e'], ['#ffe2a8', '#d89a4a'], ['#9ac8ff', '#3a5a9a'], ['#ffb870', '#a85a2a'], ['#1c2430', '#0c1018']][kind];
  const gr = g.createRadialGradient(W * (0.3 + r() * 0.4), H * 0.45, 4, W / 2, H / 2, H * 0.75); gr.addColorStop(0, base[0]); gr.addColorStop(1, base[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (kind < 4) { const cc = ['#c84a3a', '#e8d8b8', '#3a6a8a', '#e8b84a'][kind]; g.fillStyle = cc; g.globalAlpha = 0.85; g.fillRect(0, 0, W * 0.22, H); g.fillRect(W * 0.78, 0, W * 0.22, H); g.fillRect(0, 0, W, H * 0.08); g.globalAlpha = 1;
    if (kind === 1) { g.fillStyle = 'rgba(30,40,20,0.7)'; for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(W * 0.32 + k * 3, H * 0.8 - k * 6, 10, 5, k, 0, 7); g.fill(); } g.fillRect(W * 0.26, H * 0.84, 22, 30); }
    if (kind === 0) { g.fillStyle = 'rgba(255,240,200,0.9)'; g.beginPath(); g.arc(W * 0.62, H * 0.62, 9, 0, 7); g.fill(); } }
  else { g.fillStyle = 'rgba(160,180,220,0.18)'; g.beginPath(); g.moveTo(W * 0.1, H); g.lineTo(W * 0.6, 0); g.lineTo(W * 0.8, 0); g.lineTo(W * 0.3, H); g.fill(); }
  // glazing bars
  g.fillStyle = kind < 4 ? 'rgba(40,24,12,0.55)' : 'rgba(10,12,16,0.8)'; g.fillRect(W / 2 - 3, 0, 6, H); g.fillRect(0, H * 0.36, W, 6);
  return ctex(c); }
/** text on a dark plate (shop signs) */
export function signTex(text: string, bg: string, fg: string, w = 1024, h = 192, font = 'bold 120px Georgia, serif') { const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = fg; g.globalAlpha = 0.6; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.globalAlpha = 1; g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  let s = 1; while (g.measureText(text).width * s > w - 70) s *= 0.95; g.save(); g.translate(w / 2, h / 2 + 6); g.scale(s, s); g.fillText(text, 0, 0); g.restore(); return ctex(c); }
/** a neon sign: glowing tube letters on black (emissive map) */
export function neonTex(text: string, col: string, sub?: string) { const [c, g] = cv(1024, 320); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 320); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [blur, a] of [[28, 0.6], [12, 0.8], [0, 1]] as [number, number][]) { g.shadowColor = col; g.shadowBlur = blur; g.globalAlpha = a; g.fillStyle = blur ? col : '#ffffff';
    g.font = 'bold 150px "Arial Black", Arial, sans-serif'; g.fillText(text, 512, sub ? 130 : 160); if (sub) { g.font = 'bold 64px Arial, sans-serif'; g.fillText(sub, 512, 262); } }
  return ctex(c); }

// ------------------------------------------------------------------ materials
const BRICKS = ['#8a3a2a', '#7a2e22', '#9a4a32', '#6a3024', '#a85a3a', '#5a2a22', '#8a4a3a'];
const PAINTS = ['#e8dcc0', '#2a3a4a', '#3a4a3a', '#d8c8a0', '#f2ece0', '#4a5a6a', '#c8a060', '#7a8a7a', '#e0d0b8', '#2e3a2e'];
let _m: ((k: string) => THREE.Material) | null = null;
export function slMats() {
  if (_m) return _m; const M: Record<string, THREE.Material> = {}, std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...o});
  const PL = plasterTex();
  const X: Record<string, () => THREE.Material> = {
    cobble: () => std({map: cobbleTex('#6e6a64', 3), roughness: 0.75}), lane: () => std({map: cobbleTex('#5e5650', 4), roughness: 0.8}), plaza: () => std({map: flagTex(), roughness: 0.7}),
    grass: () => std({map: grassTex(), roughness: 1}), quayW: () => std({map: brickTex('#6a645c', 11), roughness: 0.95}), coping: () => std({color: '#d8d2c4', roughness: 0.7}),
    stone: () => std({color: '#a8a090', roughness: 0.9}), stoneD: () => std({color: '#7a7468', roughness: 0.95}), slate: () => std({map: slateTex(), roughness: 0.6, metalness: 0.15}),
    trimW: () => std({color: '#f4f0e6', roughness: 0.55}), iron: () => std({color: '#16181a', roughness: 0.45, metalness: 0.6}), wood: () => std({color: '#5a3a22', roughness: 0.8}),
    woodG: () => std({color: '#2a4a3a', roughness: 0.6}), doorR: () => std({color: '#7a1e22', roughness: 0.5}), doorB: () => std({color: '#1e2e4a', roughness: 0.5}), doorG: () => std({color: '#1e3a2a', roughness: 0.5}),
    brass: () => std({color: '#c8a050', roughness: 0.3, metalness: 0.9}), leaf: () => std({color: '#2e4a26', roughness: 0.9, flatShading: true}), bark: () => std({color: '#4a3a2a', roughness: 1}),
    hill: () => std({color: '#1e2a22', roughness: 1}), hill2: () => std({color: '#26302a', roughness: 1}), mill: () => std({color: '#3a3430', roughness: 0.9}), sail: () => std({color: '#d8d0c0', roughness: 0.9, side: THREE.DoubleSide}),
    boat: () => std({color: '#2a4a6a', roughness: 0.6}), boatR: () => std({color: '#a83a2a', roughness: 0.6}), boatW: () => std({color: '#e8e2d4', roughness: 0.6}),
    water: () => { const n = waterNormal(); n.repeat.set(1 / 5, 1 / 5); return std({color: '#10203a', roughness: 0.1, metalness: 0.3, normalMap: n, normalScale: new THREE.Vector2(0.25, 0.25), transparent: true, opacity: 0.5}); },
    lampG: () => std({color: '#fff0c8', emissive: '#ffcf78', emissiveIntensity: 3.2, roughness: 0.3}), bulb: () => std({color: '#fff4d8', emissive: '#ffd890', emissiveIntensity: 3.5, roughness: 0.4}),
    clockF: () => std({color: '#f4ecd8', emissive: '#ffe8b8', emissiveIntensity: 0.9, roughness: 0.5}), gold: () => std({color: '#d8a84a', roughness: 0.3, metalness: 0.85}),
    stageT: () => std({color: '#5a4230', roughness: 0.55, metalness: 0.05}), truss: () => std({color: '#b8bcc0', roughness: 0.35, metalness: 0.8}), speaker: () => std({color: '#141416', roughness: 0.6}),
    shopIn: () => std({color: '#4a3a2a', emissive: '#ffd8a0', emissiveIntensity: 0.8, roughness: 0.9}), officeIn: () => std({color: '#1a2a3a', emissive: '#7fd8ff', emissiveIntensity: 0.9, roughness: 0.9}),
  };
  for (let k = 0; k < 5; k++) X['win' + k] = () => std({map: winTex(k), emissiveMap: winTex(k), emissive: '#ffffff', emissiveIntensity: k === 4 ? 0.05 : 1.1, roughness: 0.15, metalness: 0.1});
  return (_m = (key: string) => {
    if (M[key]) return M[key];
    const [k, a] = key.split(':');
    if (k === 'brick') return (M[key] = std({map: brickTex(a, a.length * 7 + a.charCodeAt(3)), roughness: 0.92}));
    if (k === 'paint') return (M[key] = std({color: a, map: PL, roughness: 0.9}));
    return (M[key] = X[k]?.() ?? std({color: '#ff00ff'}));
  });
}

// ------------------------------------------------------------------ helpers
type Put = (k: string, g: THREE.BufferGeometry, lx: number, ly: number, lz: number, ry?: number, rx?: number, rz?: number) => void;
/** put into a lot frame: local x across the front, front wall at z = -d/2 facing -z (lot ry turns it) */
const frame = (bag: Bag, X: number, Y: number, Z: number, RY: number): Put => { const cs = Math.cos(RY), sn = Math.sin(RY);
  return (k, g, lx, ly, lz, ry = 0, rx = 0, rz = 0) => { let gg = g; if (rx || rz) { gg = g.clone(); if (rz) gg.rotateZ(rz); if (rx) gg.rotateX(rx); } bag.add(k, gg, X + lx * cs + lz * sn, Y + ly, Z - lx * sn + lz * cs, RY + ry); }; };
export const lotW = (L: {x: number; z: number; ry: number}, lx: number, y: number, lz: number): V3 => { const cs = Math.cos(L.ry), sn = Math.sin(L.ry); return [L.x + lx * cs + lz * sn, y, L.z - lx * sn + lz * cs]; };
const shapeGeo = (s: THREE.Shape, depth: number) => { const g = new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: false, curveSegments: 10}); return g; };
/** a front gable outline: base width w at y = 0, height h */
type Gable = 'step' | 'bell' | 'neck' | 'point';
function gableShape(kind: Gable, w: number, h: number) { const s = new THREE.Shape(), hw = w / 2;
  if (kind === 'point') { s.moveTo(-hw, 0); s.lineTo(hw, 0); s.lineTo(0, h); s.lineTo(-hw, 0); }
  else if (kind === 'step') { const n = 4, top = 0.9, dx = (hw - top / 2) / n, dy = h / (n + 0.6); s.moveTo(-hw, 0); s.lineTo(hw, 0);
    for (let i = 0; i < n; i++) { s.lineTo(hw - i * dx, (i + 1) * dy); s.lineTo(hw - (i + 1) * dx, (i + 1) * dy); }
    s.lineTo(top / 2, h); s.lineTo(-top / 2, h); for (let i = n - 1; i >= 0; i--) { s.lineTo(-hw + (i + 1) * dx, (i + 1) * dy); s.lineTo(-hw + i * dx, (i + 1) * dy); } s.lineTo(-hw, 0); }
  else if (kind === 'bell') { s.moveTo(-hw, 0); s.lineTo(hw, 0); s.bezierCurveTo(hw + 0.2, h * 0.35, 0.75, h * 0.45, 0.7, h * 0.82); s.quadraticCurveTo(0.6, h, 0, h); s.quadraticCurveTo(-0.6, h, -0.7, h * 0.82);
    s.bezierCurveTo(-0.75, h * 0.45, -hw - 0.2, h * 0.35, -hw, 0); }
  else { s.moveTo(-hw, 0); s.lineTo(hw, 0); s.lineTo(hw, 0.5); s.quadraticCurveTo(hw - 0.2, h * 0.45, 0.9, h * 0.5); s.lineTo(0.9, h * 0.86); s.lineTo(0, h); s.lineTo(-0.9, h * 0.86); s.lineTo(-0.9, h * 0.5);
    s.quadraticCurveTo(-hw + 0.2, h * 0.45, -hw, 0.5); s.lineTo(-hw, 0); }
  return s; }

// ------------------------------------------------------------------ the lots
export type Lot = {id: string; x: number; z: number; ry: number; w: number; d: number; floors: number; gable: Gable; mat: string; door: string; seed: number; lo?: boolean; shop?: [string, string, string]; leo?: boolean; office?: boolean};
export type Win = {p: V3; lit: boolean; ry: number; lot: string; floor: number};
const SHOPS: [string, string, string][] = [['BAKKERIJ', '#2a3a2a', '#f2d890'], ['CAFE MAAN', '#3a1e22', '#ffd8a8'], ['BLOEMEN', '#1e2e4a', '#f4e8d0'], ['KAAS', '#4a3a1a', '#f8e0a0'], ['FIETSEN', '#1a1a1e', '#e8e8e8'], ['APOTHEEK', '#1e3a2a', '#d8f0d8']];
let _lots: Lot[] | null = null;
export function slLots(): Lot[] {
  if (_lots) return _lots; const o: Lot[] = []; let k = 0;
  const row = (tag: string, front: number, facePlus: boolean, lo: boolean, skip: (x: number, w: number) => boolean) => {
    let x = SL.x0; while (x < SL.x1) { const r = R(k * 31 + front * 7 + 5), w = lo ? 7 + r() * 4 : 5.2 + r() * 2.4, d = lo ? 9 : 10, cx = x + w / 2;
      if (!skip(cx, w)) { const brick = r() < 0.62, gk = (['step', 'bell', 'neck', 'point'] as Gable[])[Math.floor(r() * 4)];
        o.push({id: `${tag}-${k}`, x: cx, z: facePlus ? front - d / 2 : front + d / 2, ry: facePlus ? PI : 0, w, d, floors: lo ? 2 + Math.floor(r() * 2) : 3 + Math.floor(r() * 2), gable: gk,
          mat: brick ? 'brick:' + BRICKS[Math.floor(r() * BRICKS.length)] : 'paint:' + PAINTS[Math.floor(r() * PAINTS.length)], door: ['doorR', 'doorB', 'doorG', 'wood'][Math.floor(r() * 4)], seed: k * 5 + 1, lo,
          shop: !lo && r() < 0.16 ? SHOPS[k % SHOPS.length] : undefined}); }
      x += w; k++; } };
  const plaza = (cx: number, w: number) => cx + w / 2 > SL.plaza.x0 - 0.5 && cx - w / 2 < SL.plaza.x1 + 0.5;
  // north rows face +z (toward the canal / their lane), south rows face -z
  row('n1', -SL.quay, true, false, plaza);
  row('s1', SL.quay, false, false, () => false);
  row('n2', -SL.row2, true, false, plaza);
  row('s2', SL.row2, false, false, () => false);
  row('n3', -SL.row3, true, true, (cx, w) => Math.abs(cx) < 30 + w / 2);
  row('s3', SL.row3, false, true, () => false);
  // Leo's house (south quay, x ~ -36): mint plaster, bell gable, 4 floors; the rental office (north quay, x ~ 44)
  const near = (id: string, x: number) => o.filter((L) => L.id.startsWith(id)).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
  const leo = near('s1', SL.leo); Object.assign(leo, {mat: 'paint:#9ad0b8', gable: 'bell', floors: 3, leo: true, shop: undefined, door: 'doorR'});
  const off = near('n1', SL.office); Object.assign(off, {mat: 'paint:#22263a', gable: 'point', floors: 3, office: true, shop: undefined, door: 'doorB'});
  return (_lots = o);
}
export const lotById = (id: string) => slLots().find((L) => L.id === id)!;
export const leoLot = () => slLots().find((L) => L.leo)!;
export const officeLot = () => slLots().find((L) => L.office)!;
const FH = 3.0;
/** the gable height of a lot */
export const gableH = (L: Lot) => L.w * (L.gable === 'point' ? 0.75 : 0.95);
/** Leo's attic window (centre, on the gable, world) + which way it faces */
export const leoWindow = () => { const L = leoLot(), H = L.floors * FH; return {p: lotW(L, 0, H + gableH(L) * 0.3, -L.d / 2 - 0.05), ry: L.ry + PI}; };

let _wins: Win[] | null = null;
export const slWindows = () => { built(); return _wins!; };
/** a window in a lot front: glass (lit/dark), white frame, sill, a lintel */
function win(put: Put, wins: Win[], L: Lot, lx: number, y0: number, w: number, h: number, lit: number, floor: number) {
  const zf = -L.d / 2, ym = y0 + h / 2, isLit = lit < 4;
  const g = new THREE.PlaneGeometry(w, h); g.rotateY(PI);   // faces -z
  put('win' + lit, g, lx, ym, zf - 0.02);
  for (const s of [-1, 1]) put('trimW', wbox(0.08, h + 0.08, 0.1), lx + s * (w / 2 + 0.02), ym, zf - 0.04);
  put('trimW', wbox(w + 0.12, 0.08, 0.1), lx, y0 + h + 0.02, zf - 0.04); put('trimW', wbox(w + 0.2, 0.07, 0.2), lx, y0 - 0.03, zf - 0.08);   // head, sill
  if (!L.lo) put('trimW', wbox(w + 0.3, 0.16, 0.06), lx, y0 + h + 0.17, zf - 0.03);   // lintel
  wins.push({p: lotW(L, lx, ym, zf - 0.05), lit: isLit, ry: L.ry + PI, lot: L.id, floor});
}
function house(bag: Bag, labels: Label[], wins: Win[], L: Lot) {
  const put = frame(bag, L.x, 0, L.z, L.ry), r = R(L.seed * 13 + 7), H = L.floors * FH, gh = gableH(L), zf = -L.d / 2, M = L.mat;
  // body + the front gable + the roof behind it (ridge front to back)
  put(M, wbox(L.w - 0.02, H, L.d), 0, H / 2, 0);
  const gs = gableShape(L.gable, L.w - 0.02, gh), gg = shapeGeo(gs, 0.4); gg.translate(0, 0, -0.4); gg.rotateY(PI); put(M, gg, 0, H, zf + 0.4 - 0.4);
  if (L.gable !== 'point') { const rim = gableShape(L.gable, L.w + 0.12, gh + 0.14), rg = shapeGeo(rim, 0.3); rg.rotateY(PI); put('trimW', rg, 0, H - 0.02, zf + 0.42); }
  else { const sl = Math.hypot(L.w / 2, gh), a = Math.atan2(gh, L.w / 2); for (const s of [-1, 1]) put('trimW', wbox(sl + 0.1, 0.14, 0.46), s * L.w / 4, H + gh / 2 + 0.05, zf + 0.18, 0, 0, s * -a); }
  put('slate', gableRoof(L.d - 0.3, L.w + 0.1, gh * 0.82, 0.12), 0, H, 0.15, PI / 2);
  put('trimW', wbox(L.w + 0.06, 0.16, 0.2), 0, H + 0.02, zf - 0.05);   // cornice band
  if (!L.lo) put('stoneD', wbox(L.w, 0.45, 0.08), 0, 0.22, zf - 0.04);   // plinth
  // windows: upper floors 2 per floor (3 when wide), the attic window in the gable, the hoist beam
  const n = L.w > 6.8 ? 3 : 2, ww = L.lo ? 1.0 : 1.05, wh = L.lo ? 1.4 : 1.75;
  const litK = (f: number, i: number) => { const v = r(); return v < 0.5 ? Math.floor(r() * 4) : 4; };
  for (let f = 1; f < L.floors; f++) for (let i = 0; i < n; i++) win(put, wins, L, (i - (n - 1) / 2) * (L.w / n), f * FH + 0.7, ww, wh, L.leo && f === L.floors - 1 && i === 0 ? 4 : litK(f, i), f);
  win(put, wins, L, 0, H + gh * 0.3 - 0.55, 0.9, 1.1, L.leo ? 4 : litK(9, 0), L.floors);
  if (!L.lo) { put('wood', wbox(0.18, 0.18, 0.9), 0, H + gh * 0.74, zf - 0.4); put('iron', wbox(0.03, 0.3, 0.03), 0, H + gh * 0.74 - 0.2, zf - 0.8); }
  // ground floor: a shop front, or a door up a stoop + a window, a lantern by the door
  if (L.shop) { const sw = L.w - 1.0; const g = new THREE.PlaneGeometry(sw, 2.3); g.rotateY(PI); put('shopIn', g, 0, 1.55, zf - 0.02);
    put('wood', wbox(sw + 0.3, 0.12, 0.12), 0, 2.76, zf - 0.06); for (const s of [-1, 0, 1]) put('wood', wbox(0.08, 2.3, 0.1), s * sw / 2, 1.55, zf - 0.05);
    labels.push({tex: signTex(L.shop[0], L.shop[1], L.shop[2]), w: Math.min(sw, 3.6), h: 0.62, p: lotW(L, 0, 3.15, zf - 0.08), ry: L.ry + PI}); }
  else { const dx = L.w > 6 ? -L.w * 0.22 : -L.w * 0.2; const dy = L.lo ? 0 : 0.55; put(L.door, wbox(1.0, 2.2, 0.06), dx, dy + 1.1, zf - 0.02);
    put('trimW', wbox(1.2, 0.12, 0.1), dx, dy + 2.27, zf - 0.04); for (const s of [-1, 1]) put('trimW', wbox(0.1, 2.3, 0.1), dx + s * 0.55, dy + 1.15, zf - 0.04);
    put('brass', wbox(0.06, 0.06, 0.06), dx + 0.32, dy + 1.05, zf - 0.08);
    if (!L.lo) { for (let s = 0; s < 3; s++) put('stone', wbox(1.4, 0.18, 0.36 - 0.0), dx, 0.09 + s * 0.18, zf - 0.2 - (2 - s) * 0.3);   // the stoop
      put('iron', wbox(0.04, 0.9, 0.04), dx - 0.7, 0.9, zf - 0.6); put('iron', wbox(0.04, 0.9, 0.04), dx + 0.7, 0.9, zf - 0.6);
      put('iron', wbox(0.05, 0.4, 0.05), dx + 0.75, 2.45, zf - 0.12); put('lampG', wbox(0.18, 0.26, 0.18), dx + 0.75, 2.2, zf - 0.22); }
    win(put, wins, L, L.w * 0.2, 0.95, ww, wh * 0.9, litK(0, 0), 0); }
  // back wall: a few dark windows
  if (!L.lo) for (let f = 1; f < L.floors; f++) { const g = new THREE.PlaneGeometry(1.0, 1.5); put(r() < 0.3 ? 'win' + Math.floor(r() * 4) : 'win4', g, 0, f * FH + 1.5, L.d / 2 + 0.02); }
}

// ------------------------------------------------------------------ street furniture
export type Lamp = {p: V3; h: number};
let _lamps: Lamp[] | null = null;
export const slLamps = () => { built(); return _lamps!; };
function lampPost(bag: Bag, lamps: Lamp[], x: number, z: number, h = 3.8) {
  bag.add('iron', wbox(0.34, 0.3, 0.34), x, 0.15, z); bag.add('iron', new THREE.CylinderGeometry(0.06, 0.09, h, 8), x, h / 2, z);
  bag.add('iron', new THREE.CylinderGeometry(0.2, 0.12, 0.12, 8), x, h + 0.06, z); bag.add('lampG', new THREE.CylinderGeometry(0.17, 0.12, 0.42, 6), x, h + 0.33, z);
  bag.add('iron', new THREE.ConeGeometry(0.26, 0.24, 6), x, h + 0.66, z); bag.add('iron', new THREE.SphereGeometry(0.05, 6, 4), x, h + 0.8, z);
  lamps.push({p: [x, h + 0.33, z], h}); }
function tree(bag: Bag, x: number, z: number, s: number, seed: number) { const r = R(seed);
  bag.add('bark', new THREE.CylinderGeometry(0.14 * s, 0.22 * s, 3.2 * s, 7), x, 1.6 * s, z);
  for (let i = 0; i < 6; i++) { const a = r() * 7, d = r() * 1.2 * s; bag.add('leaf', new THREE.IcosahedronGeometry((1.2 + r() * 0.8) * s, 1), x + Math.cos(a) * d, (3.6 + r() * 1.6) * s, z + Math.sin(a) * d); } }
function boat(bag: Bag, x: number, z: number, L: number, col: string) { const y = SL.water;
  bag.add(col, wbox(L, 0.5, 1.6), x, y + 0.15, z); bag.add('boatW', wbox(L - 0.1, 0.08, 1.62), x, y + 0.42, z);
  bag.add(col, wbox(1.13, 0.5, 1.13), x + L / 2, y + 0.15, z, PI / 4);
  bag.add('wood', wbox(L * 0.5, 0.06, 1.3), x - L * 0.1, y + 0.35, z); }
function bridge(bag: Bag, lamps: Lamp[], x: number) { const W = SL.bridgeW, hw = SL.canalHW, rise = 1.2;
  // the arch: a slab whose underside is an arc from quay to quay, deck humped
  const sp = -0.6, crown = 0.7, half = hw, rr = (half * half + (crown - sp) ** 2) / (2 * (crown - sp)), cy = crown - rr, a0 = Math.atan2(sp - cy, half);
  const s = new THREE.Shape(); s.moveTo(-hw - 1.5, sp); s.lineTo(-hw - 1.5, 0.15); s.quadraticCurveTo(0, rise * 2 + 0.15, hw + 1.5, 0.15); s.lineTo(hw + 1.5, sp); s.lineTo(hw, sp);
  s.absarc(0, cy, rr, a0, PI - a0, false); s.lineTo(-hw - 1.5, sp);
  const g = new THREE.ExtrudeGeometry(s, {depth: W, bevelEnabled: false, curveSegments: 20}); g.translate(0, 0, -W / 2); g.rotateY(PI / 2);
  bag.add('stone', g, x, 0, 0);
  // the deck surface (cobbles) + parapets with a white coping
  for (const sd of [-1, 1]) { const p = new THREE.Shape(); p.moveTo(-hw - 1.5, 0.15); p.quadraticCurveTo(0, rise * 2 + 0.15, hw + 1.5, 0.15); p.lineTo(hw + 1.5, 1.05); p.quadraticCurveTo(0, rise * 2 + 1.05, -hw - 1.5, 1.05); p.lineTo(-hw - 1.5, 0.15);
    const pg = new THREE.ExtrudeGeometry(p, {depth: 0.4, bevelEnabled: false, curveSegments: 16}); pg.translate(0, 0, -0.2); pg.rotateY(PI / 2); bag.add('stoneD', pg, x + sd * (W / 2 - 0.2), 0, 0);
    const cp = new THREE.Shape(); cp.moveTo(-hw - 1.5, 1.05); cp.quadraticCurveTo(0, rise * 2 + 1.05, hw + 1.5, 1.05); cp.lineTo(hw + 1.5, 1.17); cp.quadraticCurveTo(0, rise * 2 + 1.17, -hw - 1.5, 1.17);
    const cg = new THREE.ExtrudeGeometry(cp, {depth: 0.5, bevelEnabled: false, curveSegments: 16}); cg.translate(0, 0, -0.25); cg.rotateY(PI / 2); bag.add('coping', cg, x + sd * (W / 2 - 0.2), 0, 0);
    for (const ez of [-hw - 1.2, hw + 1.2]) lampPost(bag, lamps, x + sd * (W / 2 - 0.2), ez, 3.2); }
}
/** a windmill on a hill: tapered tower, cap, four lattice sails (turned by `a`) */
function windmill(bag: Bag, x: number, y: number, z: number, s: number, a: number) {
  bag.add('mill', new THREE.CylinderGeometry(2.2 * s, 3.6 * s, 12 * s, 8), x, y + 6 * s, z); bag.add('mill', new THREE.ConeGeometry(2.8 * s, 3 * s, 8), x, y + 13.5 * s, z);
  for (let k = 0; k < 4; k++) { const ang = a + k * PI / 2, g = wbox(1.6 * s, 9 * s, 0.1 * s); g.translate(0, 4.8 * s, 0); g.rotateZ(ang); bag.add('sail', g, x, y + 12.5 * s, z + 3.2 * s); } }

// ------------------------------------------------------------------ the whole town
function build() {
  const bag = new Bag(), labels: Label[] = [], wins: Win[] = [], lamps: Lamp[] = [], X0 = SL.x0 - 20, X1 = SL.x1 + 20, LEN = X1 - X0;
  // the canal: water, stone walls with a coping, the canal bed
  bag.add('water', new THREE.PlaneGeometry(LEN + 200, SL.canalHW * 2 + 0.2, 60, 4).rotateX(-PI / 2), 0, SL.water, 0);
  for (const s of [-1, 1]) { bag.add('quayW', wbox(LEN, 2.6, 0.6), 0, -1.3, s * (SL.canalHW + 0.3)); bag.add('coping', wbox(LEN, 0.16, 0.7), 0, 0.03, s * (SL.canalHW + 0.3));
    for (let x = X0 + 6; x < X1; x += 9) { if (SL.bridges.some((b) => Math.abs(x - b) < 6)) continue; bag.add('iron', new THREE.CylinderGeometry(0.12, 0.14, 0.45, 8), x, 0.3, s * (SL.canalHW + 0.35)); } }
  // quays, lanes, the back streets; the square
  for (const s of [-1, 1]) { bag.add('cobble', wbox(LEN, 0.1, SL.quay - SL.canalHW - 0.6), 0, 0.0, s * (SL.canalHW + 0.6 + (SL.quay - SL.canalHW - 0.6) / 2));
    bag.add('lane', wbox(LEN, 0.08, SL.lane[1] - SL.lane[0] + 0.4), 0, -0.01, s * (SL.lane[0] + SL.lane[1]) / 2);
    bag.add('lane', wbox(LEN, 0.08, 8.4), 0, -0.012, s * (SL.row3 - 4)); }
  bag.add('plaza', wbox(SL.plaza.x1 - SL.plaza.x0, 0.12, 48), 0, 0.01, SL.plaza.z0 - 24);
  // houses
  for (const L of slLots()) house(bag, labels, wins, L);
  // bridges, lamps along both quays (canal side), lindens (house side), lane lamps, boats moored along the walls
  for (const b of SL.bridges) bridge(bag, lamps, b);
  for (const s of [-1, 1]) { for (let x = SL.x0 + 4; x < SL.x1; x += 14) { if (SL.bridges.some((b) => Math.abs(x - b) < 7)) continue; lampPost(bag, lamps, x, s * (SL.canalHW + 1.0)); }
    for (let x = SL.x0 + 11; x < SL.x1; x += 16) { if (SL.bridges.some((b) => Math.abs(x - b) < 7) || (s < 0 && x > SL.plaza.x0 - 2 && x < SL.plaza.x1 + 2) || (s > 0 && Math.abs(x - SL.leo) < 7)) continue; tree(bag, x, s * (SL.quay - 2.2), 0.9 + rnd(x) * 0.3, Math.round(x * 3 + s * 7 + 300)); }
    for (let x = SL.x0 + 9; x < SL.x1; x += 22) if (!(s < 0 && Math.abs(x) < 26)) lampPost(bag, lamps, x, s * (SL.lane[0] + 1.0), 3.4); }
  [[-120, 4.6, 7, 'boat'], [-58, -4.6, 6, 'boatR'], [-12, 4.6, 5.5, 'boatR'], [30, -4.6, 7, 'boat'], [62, 4.6, 6, 'boat'], [118, -4.6, 6.5, 'boatR']].forEach(([x, z, L, c]) => boat(bag, x as number, z as number, L as number, c as string));
  // HET PLEIN: lamps round the square, benches, the stage, string lights from the corners to a mast in the middle
  for (const [x, z] of [[-22, -16], [22, -16], [-22, -30], [22, -30], [-22, -48], [22, -48]]) lampPost(bag, lamps, x, z, 4.2);
  for (const x of [-18, 18]) for (const z of [-22, -36]) { bag.add('wood', wbox(2.0, 0.08, 0.5), x, 0.5, z); bag.add('iron', wbox(1.9, 0.44, 0.06), x, 0.25, z); }
  const [sx, , sz] = STAGE; bag.add('stageT', wbox(13, 1.0, 7.5), sx, 0.5, sz); bag.add('trimW', wbox(13.1, 0.08, 0.06), sx, 1.0, sz + 3.76);
  for (let k = 0; k < 4; k++) bag.add('stone', wbox(4, 0.25, 0.4), sx, 0.125 + k * 0.25 - 0.0, sz + 3.75 + (3 - k) * 0.4 + 0.2);
  for (const s of [-1, 1]) { bag.add('truss', wbox(0.4, 6.5, 0.4), sx + s * 6.2, 1 + 3.25, sz - 3.3); bag.add('speaker', wbox(1.2, 2.2, 1.0), sx + s * 5.4, 2.1, sz - 1.8); bag.add('speaker', wbox(1.0, 1.3, 0.9), sx + s * 5.4, 3.85, sz - 1.8); }
  bag.add('truss', wbox(12.8, 0.4, 0.4), sx, 7.6, sz - 3.3);
  const mast: V3 = [0, 9.5, -27]; bag.add('iron', new THREE.CylinderGeometry(0.1, 0.14, 9.5, 8), mast[0], 4.75, mast[2]);
  const ends: V3[] = [[-23.5, 6.5, -12.5], [23.5, 6.5, -12.5], [-23.5, 7.5, -51], [23.5, 7.5, -51], [-23.5, 6.5, -27], [23.5, 6.5, -27], [-10, 7, -51.5], [10, 7, -51.5], [0, 6, -12.5]];
  for (const e of ends) { const n = 34; for (let i = 1; i < n; i++) { const u = i / n, sag = Math.sin(u * PI) * 1.6; bag.add('bulb', new THREE.SphereGeometry(0.07, 6, 4), e[0] + (mast[0] - e[0]) * u, e[1] + (mast[1] - e[1]) * u - sag, e[2] + (mast[2] - e[2]) * u); }
    bag.add('iron', wbox(0.02, 0.02, 0.02), e[0], e[1], e[2]); }
  // the town hall + its clock tower (north of the square)
  const hz = SL.hall.z - SL.hall.d / 2; bag.add('brick:#7a3a2a', wbox(SL.hall.w, SL.hall.h, SL.hall.d), 0, SL.hall.h / 2, hz);
  bag.add('slate', gableRoof(SL.hall.w + 0.6, SL.hall.d + 0.6, 5, 0.2), 0, SL.hall.h, hz); bag.add('trimW', wbox(SL.hall.w + 0.4, 0.3, 0.4), 0, SL.hall.h, SL.hall.z - 0.1);
  for (let f = 0; f < 2; f++) for (let i = 0; i < 7; i++) { const x = -13.5 + i * 4.5; if (f === 0 && i === 3) continue; const g = new THREE.PlaneGeometry(1.6, 2.6); bag.add(f === 0 || i % 3 ? 'win1' : 'win4', g, x, 2.2 + f * 5.2 + 1.3, SL.hall.z + 0.02);
    bag.add('trimW', wbox(1.9, 0.14, 0.12), x, 2.2 + f * 5.2 + 2.68, SL.hall.z + 0.06); bag.add('trimW', wbox(1.9, 0.1, 0.2), x, 2.2 + f * 5.2 - 0.05, SL.hall.z + 0.08); }
  bag.add('doorB', wbox(2.4, 3.6, 0.1), 0, 1.8, SL.hall.z + 0.05); bag.add('trimW', wbox(3.0, 0.3, 0.2), 0, 3.75, SL.hall.z + 0.1);
  const [tx, , tz] = SL.tower, tw = SL.towerW; bag.add('brick:#6a3226', wbox(tw, SL.towerH - 6, tw), tx, (SL.towerH - 6) / 2, tz);
  bag.add('trimW', wbox(tw + 0.4, 0.4, tw + 0.4), tx, SL.towerH - 6, tz); bag.add('stone', wbox(tw - 1.2, 3, tw - 1.2), tx, SL.towerH - 4.5, tz);
  bag.add('slate', new THREE.ConeGeometry((tw - 1) * 0.72, 9, 8).rotateY(PI / 8), tx, SL.towerH + 1.5, tz); bag.add('gold', new THREE.SphereGeometry(0.3, 10, 8), tx, SL.towerH + 6.2, tz);
  for (let k = 0; k < 4; k++) { const a = k * PI / 2, cx = tx + Math.sin(a) * (tw / 2 + 0.04), cz = tz + Math.cos(a) * (tw / 2 + 0.04);
    bag.add('clockF', new THREE.CircleGeometry(2.1, 40).rotateY(a), cx, CLOCK[1], cz); bag.add('gold', new THREE.TorusGeometry(2.15, 0.1, 6, 40).rotateY(a), cx, CLOCK[1], cz); }
  // the rental office: a lit cyan shop front (the neon sign is <OfficeSign>)
  const O = officeLot(), op = frame(bag, O.x, 0, O.z, O.ry), og = new THREE.PlaneGeometry(O.w - 1.2, 2.5); og.rotateY(PI); op('officeIn', og, 0.3, 1.5, -O.d / 2 - 0.01);   // 1 cm behind the ground-floor window glass (both at -0.02 z-fought: the window flickered)
  // ground beyond the town, hills, windmills
  bag.add('grass', wbox(900, 0.1, 400), 0, -0.07, -SL.row3 - 200); bag.add('grass', wbox(900, 0.1, 400), 0, -0.07, SL.row3 + 200);
  const rh = R(71); for (let k = 0; k < 26; k++) { const a = (k / 26) * 2 * PI, d = 330 + rh() * 80, s = 60 + rh() * 70; bag.add(k % 2 ? 'hill' : 'hill2', new THREE.SphereGeometry(1, 16, 10).scale(s * 1.8, s * 0.42, s), Math.cos(a) * d * 1.3, -4, Math.sin(a) * d); }
  for (const [x, z, s, a] of [[-260, -300, 1.6, 0.3], [-120, -340, 1.3, 1.1], [190, -310, 1.5, 0.6], [300, 250, 1.4, 0.2], [-300, 280, 1.5, 0.9]]) windmill(bag, x, 12, z, s, a);
  _wins = wins; _lamps = lamps;
  return {bag, labels};
}
let _built: {bag: Bag; labels: Label[]} | null = null, _town: THREE.Object3D[] | null = null;
function built() { return (_built ??= build()); }
/** the whole static town (no sky) */
export const Slumberg: React.FC = () => { const o = useMemo(() => (_town ??= (() => { const {bag, labels} = built(); return meshesOf(bag, labels, slMats()); })()), []);
  // the reflection: the whole town mirrored in the water plane (seen only through the semi-transparent water; the ground hides the rest)
  const mir = useMemo(() => (_mir ??= o.filter((m) => !((m as THREE.Mesh).material === slMats()('water') || (m as THREE.Mesh).material === slMats()('hill') || (m as THREE.Mesh).material === slMats()('hill2') || (m as THREE.Mesh).material === slMats()('grass')))
    .map((m) => { const c = m.clone(); c.castShadow = false; c.receiveShadow = false; return c; })), [o]);
  return <>{o.map((m, i) => <primitive key={i} object={m} />)}<group position={[0, 2 * SL.water, 0]} scale={[1, -1, 1]}>{mir.map((m, i) => <primitive key={i} object={m} />)}</group></>; };
let _mir: THREE.Object3D[] | null = null;

// ------------------------------------------------------------------ live pieces (per frame)
const glowM = (col: string, op: number) => { const k = col + op; if (!GM.has(k)) GM.set(k, new THREE.SpriteMaterial({map: GLOW(), color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false})); return GM.get(k)!; };
const GM = new Map<string, THREE.SpriteMaterial>();
/** the lamp halos (sprites) + their streaks on the water (turned toward the camera) + real lights on the 8 lamps nearest the camera (fixed slots: no pops) */
export const LampGlow: React.FC<{cam: THREE.Vector3; k?: number; near?: number}> = ({cam, k = 1, near = 220}) => {
  const L = slLamps(), streak = useMemo(() => new THREE.MeshBasicMaterial({map: GLOW(), color: '#ffc070', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}), []);
  const SLOTS = 8, slot: (Lamp | null)[] = Array(SLOTS).fill(null), dist = (l: Lamp) => Math.hypot(l.p[0] - cam.x, l.p[1] - cam.y, l.p[2] - cam.z);
  L.forEach((l, i) => { const s = i % SLOTS; if (!slot[s] || dist(l) < dist(slot[s]!)) slot[s] = l; });
  if (k <= 0) return null;
  return <>{L.map((l, i) => { const d = dist(l); if (d > near) return null; const onWater = Math.abs(Math.abs(l.p[2]) - SL.canalHW - 1.0) < 0.2 || (Math.abs(l.p[2]) < SL.canalHW + 2 && SL.bridges.some((b) => Math.abs(l.p[0] - b) < 6));
    return <React.Fragment key={i}><sprite position={l.p} scale={[1.8, 1.8, 1]} material={glowM('#ffc878', 0.75 * k)} renderOrder={3} />
      {onWater && <sprite position={[l.p[0], 2 * SL.water - l.p[1], l.p[2]]} scale={[1.5, 1.5, 1]} material={glowM('#ffc878', 0.4 * k)} renderOrder={1} />}
      {onWater && <mesh position={[l.p[0], SL.water + 0.02, l.p[2] - Math.sign(l.p[2]) * 1.4]} rotation={[-PI / 2, 0, Math.atan2(cam.x - l.p[0], cam.z - l.p[2])]} material={streak} renderOrder={2}><planeGeometry args={[0.9, 4.2]} /></mesh>}</React.Fragment>; })}
    {slot.map((l, s) => l && <pointLight key={s} position={[l.p[0], l.p[1] - 0.1, l.p[2]]} intensity={dist(l) < 70 ? 9 * k : 0} distance={16} decay={1.6} color="#ffbf70" />)}</>;
};
/** the clock hands on all four faces (hours since midnight) */
export const SlClock: React.FC<{hours: number}> = ({hours}) => { const m = slMats()('iron'), hA = -(hours % 12) / 12 * 2 * PI, mA = -(hours % 1) * 2 * PI, [tx, , tz] = SL.tower, tw = SL.towerW;
  return <>{[0, 1, 2, 3].map((k) => { const a = k * PI / 2; return <group key={k} position={[tx + Math.sin(a) * (tw / 2 + 0.1), CLOCK[1], tz + Math.cos(a) * (tw / 2 + 0.1)]} rotation-y={a}>
    <group rotation-z={hA}><mesh position={[0, 0.55, 0.02]} material={m}><boxGeometry args={[0.16, 1.1, 0.05]} /></mesh></group>
    <group rotation-z={mA}><mesh position={[0, 0.8, 0.04]} material={m}><boxGeometry args={[0.1, 1.6, 0.05]} /></mesh></group></group>; })}</>; };
/** BODY RENTALS: the neon sign over the office door + its glow on the quay */
export const OfficeSign: React.FC<{k?: number; flick?: number}> = ({k = 1, flick = 0}) => { const O = officeLot(), p = lotW(O, 0, 3.6, -O.d / 2 - 0.12), q = lotW(O, 0, 3.6, -O.d / 2 - 2.5);
  const m = useMemo(() => new THREE.MeshStandardMaterial({map: neonTex('BODY RENTALS', '#c86aff', 'OPEN ALL NIGHT'), emissiveMap: neonTex('BODY RENTALS', '#c86aff', 'OPEN ALL NIGHT'), emissive: '#ffffff', emissiveIntensity: 2.2, roughness: 0.4, transparent: true}), []);
  m.emissiveIntensity = 2.2 * k * (1 - 0.7 * flick);
  return <><mesh position={p} rotation-y={O.ry + PI} material={m}><planeGeometry args={[Math.min(O.w - 0.6, 5.2), Math.min(O.w - 0.6, 5.2) * 0.31]} /></mesh>
    <pointLight position={q} intensity={10 * k * (1 - 0.7 * flick)} distance={12} decay={1.6} color="#b870ff" /></>; };
/** a slow drift on the water (the normal map) */
export const CanalWater: React.FC<{t: number}> = ({t}) => { const m = slMats()('water') as THREE.MeshStandardMaterial; if (m.normalMap) m.normalMap.offset.set(t * 0.01, t * 0.004); return null; };

// ------------------------------------------------------------------ the sky (seamless: clouds wrap round the seam)
function slSkyTex(day: boolean) { const W = 2048, H = 1024, [c, g] = cv(W, H), r = R(day ? 43 : 42), grd = g.createLinearGradient(0, 0, 0, H / 2);
  const C: [number, string][] = day ? [[0, '#2f6fc0'], [0.55, '#74a8e0'], [0.92, '#c4dcf2'], [1, '#e2eef8']] : [[0, '#050a1e'], [0.5, '#0e1a3c'], [0.85, '#24365e'], [1, '#33466c']];
  for (const [k, col] of C) grd.addColorStop(k, col); g.fillStyle = grd; g.fillRect(0, 0, W, H / 2); g.fillStyle = C[C.length - 1][1]; g.fillRect(0, H / 2, W, H / 2);
  if (!day) for (let k = 0; k < 1100; k++) { const x = r() * W, y = r() * H * 0.46, b = r(), a = 0.25 + 0.75 * b * b; g.fillStyle = `rgba(235,240,255,${a.toFixed(2)})`; g.beginPath(); g.arc(x, y, b > 0.97 ? 2.2 : 1.1, 0, 7); g.fill(); }
  const top = day ? '255,255,255' : '60,74,112', bel = day ? '196,210,232' : '26,36,66';
  for (let k = 0; k < (day ? 26 : 9); k++) { const cx = r() * W, cy = H * (0.2 + r() * 0.24), sc = 0.5 + r() * 1.1;
    for (let i = 0; i < 26; i++) { const x = cx + (r() - 0.5) * 220 * sc, y = cy + (r() - 0.6) * 50 * sc, s = (20 + r() * 46) * sc;
      for (const o of [-W, 0, W]) { if (x + o + s < 0 || x + o - s > W) continue; const gg = g.createRadialGradient(x + o, y - s * 0.3, s * 0.1, x + o, y, s);
        gg.addColorStop(0, `rgba(${top},${day ? 0.95 : 0.55})`); gg.addColorStop(0.6, `rgba(${bel},${day ? 0.7 : 0.4})`); gg.addColorStop(1, `rgba(${bel},0)`); g.fillStyle = gg; g.beginPath(); g.arc(x + o, y, s, 0, 7); g.fill(); } } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
/** the sky dome (follows the camera): night = stars + a big moon with a halo; day = blue + cumulus + the sun's glow */
export const SlSky: React.FC<{cam: THREE.Vector3; day?: boolean}> = ({cam, day = false}) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({map: slSkyTex(day), side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false}), [day]);
  return <group position={[cam.x, cam.y, cam.z]}><mesh material={m} renderOrder={-10}><sphereGeometry args={[1500, 48, 24]} /></mesh>
    {day ? <sprite position={[-500, 420, 900]} scale={[300, 300, 1]} material={glowM('#fff6e0', 0.85)} />
      : <><mesh position={[-380, 470, -1000]} rotation-y={0.36}><circleGeometry args={[40, 48]} /><meshBasicMaterial color="#f6f2e0" fog={false} toneMapped={false} /></mesh>
        <sprite position={[-380, 470, -999]} scale={[260, 260, 1]} material={glowM('#c8d8ff', 0.55)} /></>}</group>;
};
