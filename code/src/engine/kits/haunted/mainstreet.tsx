// ENGINE kit haunted/mainstreet (2026-12-20, 22_haunted): MAPLE FALLS - the downtown of the new town (the user picked "Main Street town").
// MAIN STREET runs along z at x = WC.ms.x (-60) and meets JUNIPER LANE (Leo's street, along x at z = 0) in a T: the drone flies down
// Main Street and turns right onto Juniper Lane to Leo's house. A small American downtown in Thanksgiving week:
//   two- and three-storey brick shops (cornices, sash windows, lit display windows, striped awnings, painted sign bands),
//   the ROXY movie theater facing the T (a bulb marquee + a vertical blade sign), a stainless 1950s diner on the corner,
//   a stone bank, a white church with a steeple closing the north end, the MAPLE FALLS water tower behind the west shops,
//   a town green with a gazebo at the south end, black lamp posts with harvest banners and corn stalks, a HAPPY THANKSGIVING
//   banner across the street, mums in barrels, pumpkins + hay bales at the doors, benches, parked cars.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Bag, wbox, gableRoof} from '../suburb/suburb';
import {meshesOf} from '../hollow/town';
import {cv} from '../suburb/matlib';
import {R} from '../searchhistory/houses';
import {WC, wcMats, vehicle, CARS} from './town';
const PI = Math.PI;
type Put = (k: string, g: THREE.BufferGeometry, lx: number, ly: number, lz: number, ry?: number) => void;
const fr = (bag: Bag, x: number, z: number, ry: number): Put => { const cs = Math.cos(ry), sn = Math.sin(ry); return (k, g, lx, ly, lz, r2 = 0) => bag.add(k, g, x + lx * cs + lz * sn, ly, z - lx * sn + lz * cs, ry + r2); };
const cyl = (r: number, h: number, s = 12, r2?: number) => new THREE.CylinderGeometry(r2 ?? r, r, h, s);
/** a box whose every face maps the whole texture once (signs, windows, displays) */
const ubox = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const MS = WC.ms;
/** shop fronts are this far from the street centre line */
export const MS_FRONT = MS.road + MS.walk;
/** the MAPLE FALLS water tower (x, z): behind the church, left of the steeple as seen down Main Street */
export const MS_TOWER: [number, number] = [-84, -104];

// ------------------------------------------------------------------ textures
const ctex = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
/** running-bond brick, 2 m x 2 m per tile (wbox uv = metres) */
function brickTex(base: string, seed: number) { const S = 512, [c, g] = cv(S, S), r = R(seed), bw = 51.2, bh = 17.07;
  g.fillStyle = '#b8ab98'; g.fillRect(0, 0, S, S); const b = new THREE.Color(base);
  for (let row = 0; row < 30; row++) for (let k = -1; k < 11; k++) { const x = k * bw + (row % 2 ? bw / 2 : 0), y = row * bh, v = 0.82 + r() * 0.3, c2 = b.clone().multiplyScalar(v);
    if (r() < 0.08) c2.lerp(new THREE.Color('#3a2a22'), 0.35); g.fillStyle = '#' + c2.getHexString(); g.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3);
    g.fillStyle = `rgba(0,0,0,${r() * 0.08})`; g.fillRect(x + 1.5, y + bh - 4, bw - 3, 2.5); }
  for (let i = 0; i < 3000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)'; g.fillRect(r() * S, r() * S, 2, 2); }
  return ctex(c, 0.5, 0.5); }
function stoneTex(base: string) { const S = 512, [c, g] = cv(S, S), r = R(44); g.fillStyle = base; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 9000; i++) { const v = r(); g.fillStyle = v < 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(60,50,40,0.07)'; g.fillRect(r() * S, r() * S, 2, 2); }
  g.strokeStyle = 'rgba(80,70,60,0.35)'; g.lineWidth = 2; for (let y = 0; y < S; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke(); for (let x = (y / 64) % 2 ? 0 : 64; x < S; x += 128) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); } }
  return ctex(c, 0.5, 0.5); }
function paverTex() { const S = 512, [c, g] = cv(S, S), r = R(17); g.fillStyle = '#7a5040'; g.fillRect(0, 0, S, S);
  for (let row = 0; row < 16; row++) for (let k = -1; k < 9; k++) { const x = k * 64 + (row % 2 ? 32 : 0), y = row * 32, v = 0.8 + r() * 0.35; const col = new THREE.Color('#a8604a').multiplyScalar(v); g.fillStyle = '#' + col.getHexString(); g.fillRect(x + 2, y + 2, 60, 28); }
  const LC = ['#d8641e', '#e8a020', '#b8321e', '#8a4a1e']; for (let i = 0; i < 70; i++) { g.fillStyle = LC[i % 4]; g.beginPath(); g.ellipse(r() * S, r() * S, 6, 3.5, r() * 3, 0, 7); g.fill(); }   // a few fallen leaves
  return ctex(c, 0.5, 0.5); }
/** an upper sash window (1.1 x 1.7 m): white frame, 2-over-2 panes, sometimes blinds / curtains / a lamp inside */
function winTex(v: number) { const W = 128, H = 196, [c, g] = cv(W, H), r = R(v * 7 + 3); g.fillStyle = '#f2efe6'; g.fillRect(0, 0, W, H);
  const lit = v % 3 === 0, gg = g.createLinearGradient(0, 0, W, H); gg.addColorStop(0, lit ? '#e8c890' : '#3a4450'); gg.addColorStop(0.5, lit ? '#b88a58' : '#1e252e'); gg.addColorStop(1, lit ? '#7a5a3a' : '#2a323c');
  g.fillStyle = gg; g.fillRect(10, 10, W - 20, H - 20);
  if (v % 4 === 1) { g.fillStyle = '#e8e0cc'; g.fillRect(10, 10, W - 20, 40 + r() * 50); g.fillStyle = 'rgba(0,0,0,0.15)'; for (let y = 12; y < 90; y += 6) g.fillRect(10, y, W - 20, 1); }
  if (v % 4 === 2) { g.fillStyle = ['#8a2a2a', '#3a5a3a', '#c8a860'][v % 3]; g.fillRect(10, 10, 26, H - 20); g.fillRect(W - 36, 10, 26, H - 20); }
  g.fillStyle = 'rgba(255,255,255,0.14)'; g.beginPath(); g.moveTo(10, 10); g.lineTo(60, 10); g.lineTo(10, 90); g.fill();   // sky glint
  g.fillStyle = '#f2efe6'; g.fillRect(W / 2 - 3, 10, 6, H - 20); g.fillRect(10, H / 2 - 5, W - 20, 10); g.fillRect(10, H / 4 - 2, W - 20, 4); g.fillRect(10, H * 3 / 4 - 2, W - 20, 4);
  return ctex(c); }
type Kind = 'bakery' | 'books' | 'hardware' | 'tv' | 'flowers' | 'coffee' | 'pharmacy' | 'antiques' | 'barber' | 'shoes' | 'dime' | 'toys';
/** a lit display window (shop interior seen through the glass) */
function displayTex(kind: Kind, seed: number) { const W = 512, H = 256, [c, g] = cv(W, H), r = R(seed);
  const wall = g.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, '#f2dcb0'); wall.addColorStop(1, '#b88a58'); g.fillStyle = wall; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,240,200,0.5)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(64 + k * 128, 18, 40, 10, 0, 0, 7); g.fill(); }   // ceiling lights
  g.fillStyle = '#6a4a2a'; for (const y of [96, 160, 224]) g.fillRect(10, y, W - 20, 6);   // shelves
  const pal: Record<Kind, string[]> = {bakery: ['#e8c080', '#c87a3a', '#f4e8d8', '#e86a8a'], books: ['#8a2a2a', '#2a4a7a', '#3a6a3a', '#c8a040', '#5a3a6a'], hardware: ['#c83a2a', '#e8b020', '#5a5a5e', '#3a6ad8'],
    tv: ['#1a1a1e', '#2a2a30'], flowers: ['#e84a6a', '#f2c230', '#e8762a', '#3a8a3a', '#f4f0e8'], coffee: ['#5a3a24', '#e8dcc8', '#a8603a'], pharmacy: ['#f4f4f4', '#3a8ad8', '#e84a4a', '#3aa86a'],
    antiques: ['#8a6a3a', '#c8a060', '#4a3a2a', '#a8a8a0'], barber: ['#e8e8e8', '#c83a3a', '#3a5ab8'], shoes: ['#3a2418', '#8a5a3a', '#1e1e22', '#c8402a'], dime: ['#e84a4a', '#f2c230', '#3a8ad8', '#3aa86a', '#e8762a'], toys: ['#e84a4a', '#f2c230', '#3a8ad8', '#3aa86a']};
  const P = pal[kind];
  if (kind === 'tv') { for (const y of [40, 104, 168]) for (let x = 20; x < W - 70; x += 80) { g.fillStyle = '#121214'; g.fillRect(x, y, 68, 48); const sc = g.createLinearGradient(x, y, x + 60, y + 44); sc.addColorStop(0, ['#3a8ad8', '#e8a040', '#4ac87a'][Math.floor(r() * 3)]); sc.addColorStop(1, '#1a2a4a'); g.fillStyle = sc; g.fillRect(x + 4, y + 4, 60, 38); } }
  else for (const y of [96, 160, 224]) for (let x = 14; x < W - 20;) { const w = kind === 'books' ? 6 + r() * 6 : 14 + r() * 26, h = kind === 'books' ? 30 + r() * 20 : 16 + r() * 34; g.fillStyle = P[Math.floor(r() * P.length)]; g.fillRect(x, y - h, w, h); x += w + (kind === 'books' ? 1 : 4 + r() * 8); }
  // the window display up front: big goods on a riser
  g.fillStyle = 'rgba(80,50,30,0.8)'; g.fillRect(0, H - 34, W, 34);
  for (let k = 0; k < 7; k++) { const x = 30 + k * 68 + r() * 10; g.fillStyle = P[(k + 1) % P.length]; if (kind === 'flowers' || kind === 'bakery') { g.beginPath(); g.arc(x + 18, H - 52, 20 + r() * 8, 0, 7); g.fill(); } else g.fillRect(x, H - 34 - 30 - r() * 30, 36, 40 + r() * 20); }
  // autumn window paint: leaves in the corners
  const LC = ['#d8641e', '#e8a020', '#b8321e']; for (let i = 0; i < 26; i++) { const x = r() < 0.5 ? r() * 90 : W - r() * 90, y = r() * 70; g.fillStyle = LC[i % 3]; g.beginPath(); g.ellipse(x, y, 9, 5, r() * 3, 0, 7); g.fill(); }
  const gl = g.createLinearGradient(0, 0, W, H); gl.addColorStop(0, 'rgba(255,255,255,0.22)'); gl.addColorStop(0.35, 'rgba(255,255,255,0)'); gl.addColorStop(0.6, 'rgba(255,255,255,0.1)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);   // reflection
  return ctex(c); }
function awningTex(a: string, b: string) { const W = 256, H = 128, [c, g] = cv(W, H); for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? b : a; g.fillRect(k * 32, 0, 32, H); } g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, H - 10, W, 10); return ctex(c); }
function signTex2(text: string, bg: string, fg: string, font = 'bold 76px Georgia', W = 1024, H = 128) { const [c, g] = cv(W, H); g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(8, 8, W - 16, H - 16);
  g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H / 2 + 4); return ctex(c); }
function marqueeTex() { const W = 1024, H = 256, [c, g] = cv(W, H); g.fillStyle = '#f4f0e0'; g.fillRect(0, 0, W, H); g.fillStyle = '#c81e1e'; g.fillRect(0, 0, W, 26); g.fillRect(0, H - 26, W, 26);
  for (let x = 13; x < W; x += 26) { g.fillStyle = '#fff2b0'; g.beginPath(); g.arc(x, 13, 7, 0, 7); g.fill(); g.beginPath(); g.arc(x, H - 13, 7, 0, 7); g.fill(); }
  g.fillStyle = '#141414'; g.font = 'bold 68px Arial'; g.textAlign = 'center'; g.fillText('NOW SHOWING', W / 2, 100); g.font = 'bold 52px Arial'; g.fillText('TURKEY TROT 5K SAT  -  PIE CONTEST', W / 2, 180); return ctex(c); }
function bladeTex() { const W = 128, H = 640, [c, g] = cv(W, H); g.fillStyle = '#b81818'; g.fillRect(0, 0, W, H); g.strokeStyle = '#f2d060'; g.lineWidth = 8; g.strokeRect(6, 6, W - 12, H - 12);
  for (let y = 20; y < H; y += 24) for (const x of [16, W - 16]) { g.fillStyle = '#fff2b0'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
  g.fillStyle = '#fff6d0'; g.font = 'bold 110px Georgia'; g.textAlign = 'center'; 'ROXY'.split('').forEach((ch, i) => g.fillText(ch, W / 2, 140 + i * 130)); return ctex(c); }
function bannerTex(i: number) { const W = 128, H = 320, [c, g] = cv(W, H), col = ['#b83a1e', '#d8801a', '#7a2a1e'][i % 3]; g.fillStyle = col; g.fillRect(0, 0, W, H);
  g.fillStyle = '#f2e0b0'; g.font = 'bold 26px Georgia'; g.textAlign = 'center'; g.fillText('MAPLE', W / 2, 52); g.fillText('FALLS', W / 2, 84);
  g.fillStyle = '#f2c23a'; g.beginPath(); const cx = W / 2, cy = 175; for (let k = 0; k <= 10; k++) { const a = -PI / 2 + k / 10 * 2 * PI, rr = k % 2 ? 22 : 52; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.fill();   // a maple leaf (star-ish)
  g.fillStyle = '#f2e0b0'; g.font = 'bold 22px Georgia'; g.fillText('HARVEST', W / 2, 262); g.fillText('FESTIVAL', W / 2, 290); return ctex(c); }
function ghostTex() { const W = 1024, H = 256, [c, g] = cv(W, H), r = R(1889); g.fillStyle = '#7a3a2a'; g.fillRect(0, 0, W, H);
  g.globalAlpha = 0.75; g.fillStyle = '#e8dcc0'; g.fillRect(20, 20, W - 40, H - 40); g.fillStyle = '#7a3a2a'; g.font = 'bold 84px Georgia'; g.textAlign = 'center'; g.fillText('MAPLE FALLS', W / 2, 110);
  g.font = 'bold 48px Georgia'; g.fillText('GENERAL STORE  -  EST. 1889', W / 2, 190); g.globalAlpha = 1;
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.6 ? 'rgba(122,58,42,0.35)' : 'rgba(255,255,255,0.08)'; g.fillRect(r() * W, r() * H, 3 + r() * 6, 2 + r() * 4); }   // weathered
  const t = ctex(c); t.repeat.set(1, 1); return t; }
function streetBannerTex() { const W = 1024, H = 128, [c, g] = cv(W, H); g.fillStyle = '#8a2a1a'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8a020'; g.fillRect(0, 0, W, 10); g.fillRect(0, H - 10, W, 10);
  g.fillStyle = '#fbeccc'; g.font = 'bold 72px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HAPPY THANKSGIVING', W / 2, H / 2 + 4); return ctex(c); }
function towerTex() { const W = 1024, H = 256, [c, g] = cv(W, H); g.fillStyle = '#c8ccd0'; g.fillRect(0, 0, W, H); const r = R(3); for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(90,80,70,0.15)'; g.fillRect(r() * W, r() * H, 2, 6 + r() * 20); }
  g.fillStyle = '#1e3a6a'; g.font = 'bold 70px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MAPLE FALLS', W / 4, H / 2); g.fillText('MAPLE FALLS', W * 3 / 4, H / 2); return ctex(c); }
function dinerTex() { const W = 1024, H = 256, [c, g] = cv(W, H); const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f0f2f4'); gr.addColorStop(0.5, '#a8acb0'); gr.addColorStop(1, '#e0e4e8'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 8) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, y, W, 2); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, y + 4, W, 1); }   // fluted steel
  g.fillStyle = '#1e5ab0'; g.fillRect(0, H * 0.68, W, 22); g.fillStyle = '#c81e1e'; g.fillRect(0, H * 0.68 + 22, W, 6); return ctex(c, 1, 1); }

// ------------------------------------------------------------------ materials
let _mm: ((k: string) => THREE.Material) | null = null;
const BRICKS = ['#8a3e2e', '#a8583a', '#6e3428', '#b8784e', '#7a4a3a', '#c8a07a'];
const AWN: [string, string][] = [['#2a5a3a', '#f2ecdc'], ['#8a1e1e', '#f2ecdc'], ['#1e3a6a', '#f2ecdc'], ['#c86a1a', '#f6eedc'], ['#3a3a3a', '#e8e0c8'], ['#6a1e4a', '#f2ecdc']];
const SHOPS: [string, Kind, string, string][] = [['HARDWARE', 'hardware', '#1e3a2a', '#f2d070'], ['BAKERY', 'bakery', '#f2e8d8', '#8a2a2a'], ['BOOKS', 'books', '#2a1e1a', '#e8c070'], ['TV & RADIO', 'tv', '#1e2a4a', '#f2f2f2'],
  ['FLOWERS', 'flowers', '#f4f0e8', '#3a6a3a'], ['COFFEE', 'coffee', '#3a2418', '#f2e0b0'], ['PHARMACY', 'pharmacy', '#f4f4f4', '#1e5ab0'], ['ANTIQUES', 'antiques', '#3a1e1a', '#e8c070'],
  ['BARBER', 'barber', '#f4f4f4', '#c81e1e'], ['SHOES', 'shoes', '#1e1e22', '#e8c070'], ['FIVE & DIME', 'dime', '#c81e1e', '#f2d070'], ['TOYS', 'toys', '#1e5ab0', '#f2d070']];
export function msMats() {
  if (_mm) return _mm; const M: Record<string, THREE.Material> = {}, W = wcMats(), std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...o});
  const X: Record<string, () => THREE.Material> = {
    paver: () => std({map: paverTex(), roughness: 0.9}), stone: () => std({map: stoneTex('#d8d0c0'), roughness: 0.8}), stoneD: () => std({color: '#b8ae9c', roughness: 0.8}),
    trim: () => std({color: '#f2efe6', roughness: 0.6}), trimD: () => std({color: '#2a3a2e', roughness: 0.6}), cornice: () => std({color: '#4a3a30', roughness: 0.7}), roofT: () => std({color: '#3a3836', roughness: 0.95}),
    hvac: () => std({color: '#9a9ea2', roughness: 0.5, metalness: 0.4}), glassD: () => std({color: '#1a2228', roughness: 0.08, metalness: 0.6}), kick: () => std({color: '#2a2a2a', roughness: 0.5}),
    doorG: () => std({color: '#2a3a2e', roughness: 0.4}), brass: () => std({color: '#c8a048', roughness: 0.3, metalness: 0.9}),
    marquee: () => std({map: marqueeTex(), emissive: '#ffffff', emissiveMap: marqueeTex(), emissiveIntensity: 0.25, roughness: 0.6}), marqueeU: () => std({color: '#f2d060', emissive: '#ffe090', emissiveIntensity: 0.6, roughness: 0.4}),
    blade: () => std({map: bladeTex(), emissive: '#ffffff', emissiveMap: bladeTex(), emissiveIntensity: 0.25, roughness: 0.5}), theaterW: () => std({color: '#e8dcc0', roughness: 0.7}), theaterR: () => std({color: '#8a1e1e', roughness: 0.6}),
    diner: () => std({map: dinerTex(), roughness: 0.25, metalness: 0.85}), dinerR: () => std({color: '#c81e1e', roughness: 0.4}), neon: () => std({color: '#ff4a5a', emissive: '#ff2a3a', emissiveIntensity: 1.6, roughness: 0.4}),
    dinerWin: () => std({map: displayTex('coffee', 9), emissive: '#ffffff', emissiveMap: displayTex('coffee', 9), emissiveIntensity: 0.35, roughness: 0.2}),
    churchW: () => std({color: '#f4f2ec', roughness: 0.7}), churchR: () => std({color: '#3a3a40', roughness: 0.8}), churchD: () => std({color: '#8a1e1e', roughness: 0.5}), stained: () => std({color: '#4a6aa8', emissive: '#c8a040', emissiveIntensity: 0.25, roughness: 0.2}),
    towerT: () => std({map: towerTex(), roughness: 0.5, metalness: 0.3}), towerL: () => std({color: '#a8acb0', roughness: 0.5, metalness: 0.5}),
    bannerX: () => std({map: streetBannerTex(), roughness: 0.9, side: THREE.DoubleSide}), ghost: () => std({map: ghostTex(), roughness: 0.95}), cable: () => std({color: '#2a2a2a', roughness: 0.6}),
    barrel: () => std({color: '#6a4a2a', roughness: 0.9}), mumO: () => std({color: '#e8761a', roughness: 0.9}), mumY: () => std({color: '#f2b62a', roughness: 0.9}), mumR: () => std({color: '#a8281e', roughness: 0.9}),
    corn: () => std({color: '#c8a860', roughness: 1}), bench: () => std({color: '#2a3a2a', roughness: 0.6, metalness: 0.3}), benchW: () => std({color: '#8a6a4a', roughness: 0.8}),
    gazebo: () => std({color: '#f4f2ec', roughness: 0.6}), grass: () => std({color: '#7a7c3c', roughness: 0.95}), parkLine: () => std({color: '#f2f2ee', roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}),
    barberPole: () => { const [c, g] = cv(64, 256); for (let k = -4; k < 16; k++) { g.fillStyle = ['#c81e1e', '#f4f4f4', '#1e3ab0', '#f4f4f4'][((k % 4) + 4) % 4]; g.beginPath(); g.moveTo(0, k * 20); g.lineTo(64, k * 20 + 40); g.lineTo(64, k * 20 + 60); g.lineTo(0, k * 20 + 20); g.fill(); } return std({map: ctex(c), roughness: 0.3}); },
  };
  for (let i = 0; i < BRICKS.length; i++) X['brick' + i] = () => std({map: brickTex(BRICKS[i], i * 13 + 5), roughness: 0.9});
  for (let i = 0; i < 6; i++) X['win' + i] = () => std({map: winTex(i), roughness: 0.3, emissive: i % 3 === 0 ? '#ffffff' : '#000000', emissiveMap: i % 3 === 0 ? winTex(i) : null, emissiveIntensity: i % 3 === 0 ? 0.25 : 0});
  AWN.forEach(([a, b], i) => { X['awn' + i] = () => std({map: awningTex(a, b), roughness: 0.85, side: THREE.DoubleSide}); });
  SHOPS.forEach(([name, kind, bg, fg], i) => { X['sign' + i] = () => std({map: signTex2(name, bg, fg), roughness: 0.6}); X['disp' + i] = () => { const t = displayTex(kind, i * 31 + 7); return std({map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.32, roughness: 0.15}); }; });
  X['signBank'] = () => std({map: signTex2('FIRST NATIONAL BANK', '#d8d0c0', '#2a2a2a', 'bold 64px Georgia'), roughness: 0.7});
  X['signDiner'] = () => std({map: signTex2("MABEL'S DINER", '#f4f0e8', '#c81e1e', 'italic bold 80px Georgia'), emissive: '#ffffff', emissiveIntensity: 0.15, roughness: 0.5});
  for (let i = 0; i < 3; i++) X['banner' + i] = () => std({map: bannerTex(i), roughness: 0.9, side: THREE.DoubleSide});
  return (_mm = (key: string) => (M[key] ??= X[key]?.() ?? W(key)));
}

// ------------------------------------------------------------------ pieces (local frame: the front is at z = 0 facing +z, x across, the body goes to -z)
/** a downtown block building: w wide, h tall, d deep; brick i; shop s (index into SHOPS) or 'bank' */
function shop(P: Put, w: number, h: number, d: number, bi: number, s: number | 'bank', seed: number, side = 0) {
  const r = R(seed), wall = s === 'bank' ? 'stone' : 'brick' + bi, floors = Math.round((h - 4.2) / 3.2);
  P(wall, wbox(w, h, d), 0, h / 2, -d / 2);
  // roof: tar, a parapet cap, HVAC boxes, a chimney
  P('roofT', wbox(w - 0.4, 0.05, d - 0.4), 0, h + 0.03, -d / 2); P('stoneD', wbox(w + 0.1, 0.18, 0.4), 0, h + 0.09, -0.2);
  for (const e of [-1, 1]) P('stoneD', wbox(0.3, 0.18, d), e * (w / 2 - 0.15), h + 0.09, -d / 2);
  if (r() < 0.8) P('hvac', wbox(1.4, 0.9, 1.1), (r() - 0.5) * (w - 3), h + 0.45, -d * (0.4 + r() * 0.3));
  if (r() < 0.5) P(wall, wbox(0.8, 1.6, 0.8), (r() - 0.5) * (w - 2), h + 0.8, -d + 1.2);
  if (side) { // the exposed side wall: sash windows along it, a faded painted ad, a side door
    for (let f = 0; f < floors; f++) for (let z = -2.2; z > -d + 1.5; z -= 2.8) { const y = 4.6 + f * 3.2 + 0.9; const g = ubox(0.06, 1.7, 1.1); P('win' + Math.floor(r() * 6), g, side * (w / 2 + 0.01), y, z); P('stone', wbox(0.16, 0.24, 1.45), side * (w / 2 + 0.06), y + 0.98, z); }
    P('ghost', ubox(0.03, 2.4, d * 0.7), side * (w / 2 + 0.02), 2.4, -d * 0.5); P('doorG', wbox(0.06, 2.2, 1.0), side * (w / 2 + 0.02), 1.1, -d + 2.2); }
  // cornice: a stepped projecting band with brackets
  P('cornice', wbox(w + 0.3, 0.35, 0.45), 0, h - 0.25, 0.1); P('cornice', wbox(w + 0.1, 0.18, 0.25), 0, h - 0.6, 0.02);
  for (let x = -w / 2 + 0.5; x <= w / 2 - 0.4; x += 1.0) P('cornice', wbox(0.14, 0.4, 0.3), x, h - 0.62, 0.08);
  // upper floors: sash windows with stone lintels + sills
  const nw = Math.max(2, Math.round(w / 2.6)), sp = w / nw;
  for (let f = 0; f < floors; f++) { const y = 4.6 + f * 3.2 + 0.9;
    for (let k = 0; k < nw; k++) { const x = -w / 2 + sp * (k + 0.5), v = Math.floor(r() * 6);
      P('win' + v, ubox(1.1, 1.7, 0.06), x, y, 0.0); P(s === 'bank' ? 'stoneD' : 'stone', wbox(1.45, 0.24, 0.16), x, y + 0.98, 0.06); P('stone', wbox(1.35, 0.1, 0.22), x, y - 0.9, 0.08); } }
  // the shop front: pilasters, sign band, display windows over a kick plate, a recessed door with transom, an awning
  if (s === 'bank') { // columns + a pediment-ish lintel, bronze doors
    for (let k = 0; k < 4; k++) P('stone', cyl(0.32, 3.8, 16), -w / 2 + 1.4 + k * (w - 2.8) / 3, 1.95, 0.5);
    P('stone', wbox(w, 0.6, 1.0), 0, 4.15, 0.4); P('signBank', ubox(w * 0.8, 0.45, 0.04), 0, 4.15, 0.92); P('stoneD', wbox(w, 0.3, 1.6), 0, 0.15, 0.6);
    P('brass', wbox(1.8, 2.6, 0.08), 0, 1.6, 0.02); P('glassD', wbox(1.4, 2.0, 0.06), -w / 2 + 2.3, 1.8, 0.02); P('glassD', wbox(1.4, 2.0, 0.06), w / 2 - 2.3, 1.8, 0.02); return; }
  const si = s, bandY = 3.65;
  P('trimD', wbox(w, 0.9, 0.22), 0, bandY, 0.11); P('sign' + si, ubox(w * 0.78, 0.6, 0.04), 0, bandY, 0.24);
  for (const e of [-1, 1]) P('trimD', wbox(0.4, 3.2, 0.3), e * (w / 2 - 0.2), 1.6, 0.1);
  const dx = (r() < 0.5 ? -1 : 1) * Math.min(w / 2 - 1.8, 1.6 + r() * 0.6), dw = 1.1;
  // display windows either side of the door
  const segs: [number, number][] = [[-w / 2 + 0.4, dx - dw / 2 - 0.15], [dx + dw / 2 + 0.15, w / 2 - 0.4]];
  for (const [a, b] of segs) { if (b - a < 0.6) continue; const cx = (a + b) / 2, ww = b - a;
    P('kick', wbox(ww, 0.55, 0.18), cx, 0.28, 0.02); P('disp' + si, ubox(ww - 0.1, 2.15, 0.05), cx, 1.68, -0.02); P('trimD', wbox(ww, 0.1, 0.12), cx, 2.8, 0.02); P('trimD', wbox(ww, 0.08, 0.1), cx, 0.6, 0.04);
    if (ww > 2.4) P('trimD', wbox(0.08, 2.2, 0.1), cx, 1.7, 0.03); }
  P('doorG', wbox(dw, 2.3, 0.08), dx, 1.15, -0.6); P('glassD', wbox(dw * 0.6, 1.3, 0.04), dx, 1.45, -0.55); P('brass', wbox(0.06, 0.25, 0.06), dx + dw * 0.35, 1.1, -0.5);
  P('disp' + si, ubox(dw, 0.45, 0.05), dx, 2.6, -0.6);
  for (const e of [-1, 1]) P('trimD', wbox(0.08, 2.9, 0.6), dx + e * (dw / 2 + 0.04), 1.45, -0.3);
  P('stoneD', wbox(dw + 0.3, 0.12, 0.7), dx, 0.06, -0.3);
  // awning: a sloped striped canvas + valance, on two iron arms
  const aw = w - 0.8, ad = 1.5, ag = new THREE.PlaneGeometry(aw, Math.hypot(ad, 0.7)); ag.rotateX(-PI / 2 + Math.atan2(0.7, ad));
  const ai = seed % AWN.length; P('awn' + ai, ag, 0, 3.0, ad / 2); P('awn' + ai, ubox(aw, 0.3, 0.02), 0, 2.5, ad);
  for (const e of [-1, 1]) { const g = cyl(0.02, 1.7, 5); g.rotateX(PI / 2 - 0.42); P('cable', g, e * (aw / 2 - 0.2), 2.95, ad / 2); }
  // dressing at the door: a mum barrel, pumpkins, sometimes a hay bale with corn stalks, a sandwich board, a barber pole
  const sx = dx > 0 ? dx - 1.3 : dx + 1.3;
  P('barrel', cyl(0.32, 0.5, 12, 0.28), sx, 0.25, 0.5); P(['mumO', 'mumY', 'mumR'][seed % 3], new THREE.IcosahedronGeometry(0.42, 1), sx, 0.72, 0.5);
  for (let k = 0; k < 3; k++) { const pg = new THREE.SphereGeometry(0.2 + r() * 0.08, 12, 8); pg.scale(1, 0.78, 1); P('pumpkin', pg, dx + (dx > 0 ? 1 : -1) * (0.9 + k * 0.45), 0.18, 0.4 + r() * 0.3); }
  if (r() < 0.45) { P('hay', wbox(1.0, 0.45, 0.5, 0.06), -dx * 0.6, 0.23, 0.45); for (let k = 0; k < 5; k++) { const g = cyl(0.03, 1.8, 5); g.rotateZ((k - 2) * 0.08); P('corn', g, -dx * 0.6 - 0.6 + k * 0.05, 0.9, 0.2); } }
  if (SHOPS[si][1] === 'barber') P('barberPole', cyl(0.11, 0.9, 16), w / 2 - 0.3, 2.4, 0.35);
  if (r() < 0.4) { const b = wbox(0.6, 0.9, 0.04); b.rotateX(0.2); P('trimD', b, dx * 0.2, 0.45, 1.2); }
}
/** the ROXY: a tall cream facade, the triangular bulb marquee over the doors, the vertical blade sign */
function theater(P: Put, w: number, h: number, d: number) {
  P('theaterW', wbox(w, h, d), 0, h / 2, -d / 2); P('roofT', wbox(w - 0.4, 0.05, d - 0.4), 0, h + 0.03, -d / 2);
  P('theaterR', wbox(w + 0.3, 0.5, 0.5), 0, h - 0.25, 0.1); for (let x = -w / 2 + 1; x < w / 2; x += 2) P('theaterR', wbox(0.4, h - 5, 0.18), x, (h + 5) / 2 - 0.5, 0.05);
  for (let k = 0; k < 3; k++) { P('stained', wbox(1.6, 3.2, 0.06), -2.4 + k * 2.4, h - 3.6, 0.03); P('theaterR', wbox(1.9, 0.25, 0.2), -2.4 + k * 2.4, h - 1.85, 0.08); }
  // the marquee: a wedge-shaped box with lit letter boards on both slanted faces + the underside bulbs
  const mw = w - 1.0, mh = 1.4, md = 2.4;
  P('theaterR', wbox(mw, mh + 0.3, 0.3), 0, 4.0, 0.15);
  P('marquee', ubox(mw * 0.98, mh, 0.08), 0, 4.0, md - 0.04);
  P('marquee', ubox(0.08, mh, md), -mw / 2, 4.0, md / 2); P('marquee', ubox(0.08, mh, md), mw / 2, 4.0, md / 2);
  P('theaterR', wbox(mw + 0.1, 0.2, md + 0.1), 0, 4.0 + mh / 2 + 0.1, md / 2); P('marqueeU', ubox(mw, 0.06, md), 0, 4.0 - mh / 2 - 0.03, md / 2);
  for (let x = -mw / 2 + 0.3; x < mw / 2; x += 0.5) P('marqueeU', new THREE.SphereGeometry(0.07, 8, 6), x, 4.0 - mh / 2 - 0.1, md - 0.1);
  // the blade sign above the marquee, sticking out from the facade centre
  P('blade', ubox(0.3, 6.5, 1.3), 0, 4.0 + mh / 2 + 3.6, 0.8);
  // the doors + the ticket booth + poster cases
  for (let k = 0; k < 4; k++) P('glassD', wbox(1.0, 2.3, 0.06), -1.8 + k * 1.2, 1.15, 0.02);
  P('brass', wbox(1.4, 2.2, 1.2), 0, 1.1, 1.2); P('glassD', wbox(1.2, 0.9, 1.0), 0, 1.75, 1.22);
  for (const e of [-1, 1]) P('disp3', ubox(1.0, 1.5, 0.08), e * (w / 2 - 1.0), 1.5, 0.05);
}
/** the stainless 1950s diner: a long rounded car with a window band, a red roof edge, a neon sign on top */
function diner(P: Put, L: number) {
  const W = 5.2, H = 3.4, r = 1.2, body = new THREE.CapsuleGeometry(r, L - 2 * r, 8, 24); body.rotateZ(PI / 2); body.scale(1, H / (2 * r), W / (2 * r));
  P('stoneD', wbox(L + 0.6, 0.6, W + 0.6), 0, 0.3, -W / 2 - 0.3);
  P('diner', body, 0, 0.6 + H / 2, -W / 2 - 0.3);
  P('dinerWin', ubox(L - 2.6, 1.1, 0.06), 0, 2.45, -0.25); for (let x = -(L - 2.6) / 2; x <= (L - 2.6) / 2; x += 1.2) P('trim', wbox(0.06, 1.1, 0.08), x, 2.45, -0.22);
  P('dinerR', wbox(L - 1, 0.25, W + 0.2), 0, 0.6 + H + 0.05, -W / 2 - 0.3);
  P('glassD', wbox(1.1, 2.1, 0.08), -L / 2 + 2.4, 1.65, -0.3); P('stoneD', wbox(1.8, 0.5, 1.4), -L / 2 + 2.4, 0.25, 0.5);
  P('signDiner', ubox(5.0, 1.0, 0.12), 0, 0.6 + H + 0.8, -W / 2 - 0.3); P('neon', wbox(5.2, 0.06, 0.16), 0, 0.6 + H + 1.32, -W / 2 - 0.3);
  for (const e of [-1, 1]) P('cable', cyl(0.04, 0.6, 6), e * 2.2, 0.6 + H + 0.3, -W / 2 - 0.3);
}
/** the white church with a square tower + belfry + spire (front faces +z), w x d */
function church(P: Put, w: number, d: number) {
  const h = 7.5; P('churchW', wbox(w, h, d), 0, h / 2, -d / 2); P('churchR', gableRoof(d, w, 4.2, 0.4).rotateY(PI / 2), 0, h, -d / 2);
  for (const e of [-1, 1]) for (let k = 0; k < 3; k++) P('stained', wbox(0.08, 3.2, 1.2), e * (w / 2 + 0.02), 3.8, -4 - k * 4);
  const T = 4.2; P('churchW', wbox(T, 13, T), 0, 6.5, T / 2 - 0.3);   // the tower in front
  P('churchD', wbox(2.0, 3.0, 0.1), 0, 1.5, T - 0.25); P('trim', wbox(2.4, 0.3, 0.2), 0, 3.15, T - 0.25); P('stained', wbox(1.2, 2.2, 0.08), 0, 7.5, T - 0.26);
  P('churchW', wbox(T - 0.8, 3.0, T - 0.8), 0, 14.5, T / 2 - 0.3); for (const [ax, az] of [[1, 0], [0, 1], [-1, 0]]) P('roofT', wbox(az ? 1.4 : 0.1, 2.2, az ? 0.1 : 1.4), ax * (T / 2 - 0.36), 14.4, T / 2 - 0.3 + az * (T / 2 - 0.36));
  P('trim', wbox(T, 0.3, T), 0, 13.1, T / 2 - 0.3); P('trim', wbox(T - 0.6, 0.3, T - 0.6), 0, 16.1, T / 2 - 0.3);
  P('churchR', new THREE.ConeGeometry((T - 0.8) / 2 * 1.3, 9, 8).rotateY(PI / 8), 0, 20.7, T / 2 - 0.3);
  P('brass', wbox(0.12, 1.4, 0.12), 0, 25.9, T / 2 - 0.3); P('brass', wbox(0.8, 0.12, 0.12), 0, 26.1, T / 2 - 0.3);
  P('stoneD', wbox(3.2, 0.3, 1.4), 0, 0.15, T + 0.4); P('stoneD', wbox(3.6, 0.15, 2.0), 0, 0.07, T + 0.6);
}
function waterTower(bag: Bag, x: number, z: number) {
  const H = 24, R0 = 4.6; for (let k = 0; k < 4; k++) { const a = k / 4 * 2 * PI + PI / 4, g = cyl(0.22, H + 0.6, 8); g.rotateZ(Math.cos(a) * 0.07); g.rotateX(-Math.sin(a) * 0.07); bag.add('towerL', g, x + Math.cos(a) * 3.4, H / 2, z + Math.sin(a) * 3.4); }
  for (const y of [7, 15]) for (let k = 0; k < 4; k++) { const a0 = k / 4 * 2 * PI + PI / 4, a1 = a0 + PI / 2, rr = 3.4 - y * 0.035;
    const x0 = x + Math.cos(a0) * rr, z0 = z + Math.sin(a0) * rr, x1 = x + Math.cos(a1) * rr, z1 = z + Math.sin(a1) * rr, len = Math.hypot(x1 - x0, z1 - z0);
    const g = wbox(len, 0.12, 0.12); bag.add('towerL', g, (x0 + x1) / 2, y, (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0)); }
  bag.add('towerL', cyl(0.5, H, 10), x, H / 2, z);
  bag.add('towerT', new THREE.CylinderGeometry(R0, R0, 5.2, 40, 1, true), x, H + 2.6, z); bag.add('towerL', new THREE.CylinderGeometry(R0, R0 * 0.45, 1.6, 40), x, H - 0.8, z);
  bag.add('towerL', new THREE.ConeGeometry(R0 + 0.3, 2.6, 40), x, H + 6.5, z); bag.add('towerL', new THREE.SphereGeometry(0.35, 10, 8), x, H + 7.9, z);
  const ring = new THREE.TorusGeometry(R0 + 0.6, 0.06, 4, 48); ring.rotateX(PI / 2); bag.add('cable', ring, x, H + 1.1, z); bag.add('towerL', new THREE.CylinderGeometry(R0 + 0.6, R0 + 0.6, 0.08, 40), x, H + 0.1, z);
}
function lampPost(bag: Bag, x: number, z: number, out: number, i: number) {
  bag.add('lantK', cyl(0.09, 4.6, 10, 0.07), x, 2.3, z); bag.add('lantK', cyl(0.2, 0.4, 10), x, 0.2, z); bag.add('lantK', wbox(0.5, 0.06, 0.5), x, 4.62, z);
  bag.add('lantG', wbox(0.4, 0.6, 0.4), x, 4.95, z); bag.add('lantK', new THREE.ConeGeometry(0.38, 0.3, 4).rotateY(PI / 4), x, 5.4, z);
  // two harvest banners on an arm toward the street + corn stalks tied round the foot
  bag.add('lantK', wbox(0.9, 0.05, 0.05), x + out * 0.45, 4.1, z); const b = new THREE.PlaneGeometry(0.62, 1.55); bag.add('banner' + (i % 3), b, x + out * 0.55, 3.25, z);
  for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI, g = cyl(0.025, 1.5, 4); g.rotateZ(Math.cos(a) * 0.12); g.rotateX(Math.sin(a) * 0.12); bag.add('corn', g, x + Math.cos(a) * 0.18, 0.75, z + Math.sin(a) * 0.18); }
}
function bench(P: Put, lx: number, lz: number) { P('benchW', wbox(1.6, 0.06, 0.45), lx, 0.45, lz); P('benchW', wbox(1.6, 0.4, 0.05), lx, 0.75, lz - 0.22); for (const e of [-1, 1]) P('bench', wbox(0.06, 0.45, 0.5), lx + e * 0.7, 0.22, lz); }

// ------------------------------------------------------------------ the block plan (the drone needs these)
type Plot = {side: -1 | 1; z0: number; z1: number; kind: 'shop' | 'bank' | 'theater' | 'diner'; h: number; d: number; bi: number; s: number};
let _plots: Plot[] | null = null;
/** plots along Main Street: side -1 = west (x < MS.x, fronts face +x), 1 = east. z0..z1 along the street. */
export function msPlots(): Plot[] {
  if (_plots) return _plots; const o: Plot[] = [], r = R(1987); let si = 0;
  const run = (side: -1 | 1, za: number, zb: number, special: Record<number, Plot['kind']> = {}) => { let z = za, n = 0;
    while (z < zb - 4) { const sp = special[n], w = sp === 'theater' ? 13 : sp === 'diner' ? 15 : sp === 'bank' ? 11 : Math.min(zb - z, 7 + Math.floor(r() * 4));
      o.push({side, z0: z, z1: z + w, kind: sp ?? 'shop', h: sp === 'theater' ? 11.5 : sp === 'bank' ? 8.6 : [7.8, 8.4, 10.8, 11.4][Math.floor(r() * 4)], d: sp === 'diner' ? 8 : 16, bi: Math.floor(r() * BRICKS.length), s: si++ % SHOPS.length}); if (side > 0 && sp !== 'diner') o[o.length - 1].d = 14; z += w; n++; } };
  // west: shops, the theater facing the T (centred on z = 0), more shops, the bank on the north corner
  run(-1, -44, -6.5, {0: 'bank'}); o.push({side: -1, z0: -6.5, z1: 6.5, kind: 'theater', h: 11.5, d: 18, bi: 0, s: 0}); run(-1, 6.5, 44);
  // east: shops north of Juniper Lane, the diner on the south-east corner, shops to the south
  run(1, -40, -7.5); run(1, 8.5, 40, {0: 'diner'});
  return (_plots = o);
}

function build() {
  const bag = new Bag(), X = MS.x, RD = MS.road, FR = MS_FRONT, Z0 = MS.z0, Z1 = MS.z1, LEN = Z1 - Z0;
  // the street: asphalt, double yellow, parking stalls, curbs; brick-paver sidewalks (the east one opens for Juniper Lane)
  bag.add('asphalt', wbox(RD * 2, 0.04, LEN), X, 0.02, (Z0 + Z1) / 2);
  for (const dx of [-0.1, 0.1]) bag.add('paintY', wbox(0.1, 0.01, LEN - 2), X + dx, 0.045, (Z0 + Z1) / 2);
  for (const s of [-1, 1]) for (let z = Z0 + 6; z < Z1 - 4; z += 6) { if (s > 0 && Math.abs(z) < 9) continue; bag.add('parkLine', wbox(2.3, 0.01, 0.1), X + s * (RD - 1.15), 0.045, z); }
  for (const s of [-1, 1]) for (const [a, b] of (s > 0 ? [[-53.8, -4.2], [4.2, 53.8]] : [[Z0, Z1]]) as [number, number][]) {
    bag.add('curbW', wbox(0.2, 0.15, b - a), X + s * (RD + 0.1), 0.075, (a + b) / 2); bag.add('paver', wbox(MS.walk, 0.09, b - a), X + s * (RD + MS.walk / 2 + 0.2), 0.045, (a + b) / 2); }
  // buildings
  for (const p of msPlots()) { const w = p.z1 - p.z0, zc = (p.z0 + p.z1) / 2, x = X + p.side * FR, P = fr(bag, x, zc, p.side < 0 ? PI / 2 : -PI / 2);
    if (p.kind === 'theater') theater(P, w, p.h, p.d); else if (p.kind === 'diner') diner(P, w - 1); else shop(P, w, p.h, p.d, p.bi, p.kind === 'bank' ? 'bank' : p.s, Math.round(zc * 7 + p.side * 3 + 400), p.side > 0 && Math.abs(p.z1 + 7.5) < 0.01 ? 1 : 0); }
  // the side walls / backs between plots are covered by the boxes; alleys behind: a parking lot west, lawn east
  bag.add('asphalt', wbox(16, 0.03, 70), X - FR - 26, 0.015, 0); for (let z = -30; z <= 30; z += 3) bag.add('parkLine', wbox(5, 0.01, 0.1), X - FR - 26 + 5.5, 0.035, z);
  for (let z = -28; z <= 28; z += 9) vehicle(bag, X - FR - 26 + 5.5, z + 1.5, PI / 2, CARS[Math.abs(Math.round(z)) % CARS.length], (['sedan', 'suv', 'van'] as const)[Math.abs(Math.round(z / 9)) % 3]);
  // the church closes the north end; the green + gazebo the south end
  church(fr(bag, X, Z0 - 5, 0), 11, 18);
  bag.add('paver', wbox(16, 0.09, 6), X, 0.045, Z0 - 2.8);
  { const gz = Z1 + 14; bag.add('grass', wbox(30, 0.06, 22), X, 0.03, gz); const P = fr(bag, X, gz, 0), Rg = 3.6;
    P('stoneD', new THREE.CylinderGeometry(Rg + 0.4, Rg + 0.5, 0.6, 8), 0, 0.3, 0); for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI; P('gazebo', cyl(0.12, 2.8, 8), Math.cos(a) * Rg, 2.0, Math.sin(a) * Rg); }
    P('churchR', new THREE.ConeGeometry(Rg + 0.9, 2.2, 8), 0, 4.5, 0); P('gazebo', new THREE.TorusGeometry(Rg, 0.08, 4, 8).rotateX(PI / 2), 0, 1.4, 0);
    P('lantK', cyl(0.06, 9, 8), 9, 4.5, -5); const f = new THREE.PlaneGeometry(1.8, 1.0); P('flagUS', f, 9.9, 8.3, -5); for (const bx of [-8, 8]) bench(P, bx, 6); }
  // lamp posts with banners, mums, benches, a HAPPY THANKSGIVING banner across the street, parked cars
  let li = 0; for (const s of [-1, 1]) for (let z = Z0 + 8; z < Z1 - 4; z += 12) { if (s > 0 && (Math.abs(z) < 8 || Math.abs(z) > 52)) continue; lampPost(bag, X + s * (RD + 0.8), z, -s, li++); }
  { const zb = 16, y = 7.4, span = (RD + 1.0) * 2; for (const s of [-1, 1]) bag.add('lantK', cyl(0.1, y + 0.6, 8), X + s * (RD + 1.0), (y + 0.6) / 2, zb);
    bag.add('cable', wbox(span, 0.03, 0.03), X, y + 0.55, zb); const g = new THREE.PlaneGeometry(span - 2, 1.1, 8, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - 0.25 * Math.cos(p.getX(i) / (span - 2) * PI));
    bag.add('bannerX', g, X, y - 0.2, zb); }
  for (const s of [-1, 1]) for (let z = Z0 + 14; z < Z1 - 6; z += 24) { if (s > 0 && Math.abs(z) < 10) continue; bench(fr(bag, X + s * (RD + 2.8), z + 4, s < 0 ? PI / 2 : -PI / 2), 0, 0); }
  { const r = R(64); for (const s of [-1, 1]) for (let z = Z0 + 9; z < Z1 - 6; z += 7.5 + r() * 5) { if (Math.abs(z) < 9 || r() < 0.3) continue;
    vehicle(bag, X + s * (RD - 1.15), z, s < 0 ? 0 : PI, CARS[Math.floor(r() * CARS.length)], (['sedan', 'suv', 'van'] as const)[Math.floor(r() * 3)]); } }
  waterTower(bag, MS_TOWER[0], MS_TOWER[1]);
  return bag;
}
let _mobjs: THREE.Object3D[] | null = null;
/** downtown Maple Falls (static) */
export const MainStreet: React.FC = () => { const o = useMemo(() => (_mobjs ??= meshesOf(build(), [], msMats())), []);
  return <>{o.map((m, i) => <primitive key={i} object={m} />)}</>; };
