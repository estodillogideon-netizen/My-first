// ENGINE kit hollow/houses (2026-12-06, 08_giant_town): the two story houses on Elm Street, built in local coords
// (origin = house centre on the ground, FRONT at local z = -d/2, ry turns it).
//  <KaiHouse>    cream two-storey with a porch. Real interior: the HALL (front door that opens inward, stairs, photo wall with the
//                missing baby photos, console + lamp, coats) and Kai's BEDROOM upstairs front-left (window over the street, bed,
//                nightstand with the red 3:00 clock, desk, posters). Lights: hall / bedroom / porch (0..1), door angle, shake.
//  <PorterHouse> blue two-storey across the street, hollow inside (people can stand at the windows), standing on the ground chunk the
//                giant tears out (lawn patch + dirt clod + roots + pipes). Props: lift (m), tilt, shake, lights. Children are drawn in
//                the house's local frame (so the family rises with it).
//  <PorterHole>  the hole it leaves (always there, under the patch). <Leash> the dog's leash on the front fence.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Bag, wbox, gableRoof} from '../suburb/suburb';
import {hollowMats, meshesOf, porch, KAI_H, PORTER_H, HOLE_OUTLINE, HOLE_C, GLOW} from './town';
import type {Label} from '../sky/sky';

type V3 = [number, number, number];
type SBox = [number, number, number, number, number, number, string];
const PI = Math.PI;
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const ctex = (c: HTMLCanvasElement, rep = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t; };

// ------------------------------------------------------------------ wall builder (local coords)
type Hole = [number, number, number, number];   // a0, a1 (along the wall), y0, y1
/** a wall slab: along x (alongX) at thickness c0..c1 in z, or along z at c0..c1 in x; spans a0..a1, y0..y1, with rectangular holes */
function wall(bag: Bag, key: string, alongX: boolean, c0: number, c1: number, a0: number, a1: number, y0: number, y1: number, holes: Hole[] = []) {
  const cuts = [...new Set([a0, a1, ...holes.flatMap((h) => [h[0], h[1]]).filter((u) => u > a0 && u < a1)])].sort((p, q) => p - q);
  for (let i = 0; i < cuts.length - 1; i++) { const u = cuts[i], v = cuts[i + 1]; if (v - u < 1e-3) continue;
    const hs = holes.filter((h) => h[0] <= u + 1e-4 && h[1] >= v - 1e-4).map((h) => [h[2], h[3]] as [number, number]).sort((p, q) => p[0] - q[0]);
    let y = y0; const spans: [number, number][] = []; for (const [ha, hb] of hs) { if (ha > y) spans.push([y, ha]); y = Math.max(y, hb); } if (y < y1) spans.push([y, y1]);
    for (const [ya, yb] of spans) { if (yb - ya < 1e-3) continue; const L = v - u, H = yb - ya, T = c1 - c0;
      if (alongX) bag.add(key, wbox(L, H, T), (u + v) / 2, (ya + yb) / 2, (c0 + c1) / 2); else bag.add(key, wbox(T, H, L), (c0 + c1) / 2, (ya + yb) / 2, (u + v) / 2); } }
}
/** a window in a wall: outside trim + sill + glass + muntins (+ shutters). n = outward normal sign (+1 = +z / +x side) */
function windowAt(bag: Bag, alongX: boolean, c: number, n: number, a0: number, a1: number, y0: number, y1: number, glassKey: string, shutter?: string) {
  const P = (a: number, y: number, off: number, key: string, g: THREE.BufferGeometry) => alongX ? bag.add(key, g, a, y, c + n * off) : bag.add(key, g, c + n * off, y, a, PI / 2);
  const w = a1 - a0, h = y1 - y0, m = (a0 + a1) / 2, ym = (y0 + y1) / 2;
  P(m, y1 + 0.07, 0.03, 'trim', wbox(w + 0.3, 0.14, 0.08)); P(m, y0 - 0.06, 0.06, 'trim', wbox(w + 0.36, 0.1, 0.18));
  for (const s of [-1, 1]) P(m + s * (w / 2 + 0.07), ym, 0.03, 'trim', wbox(0.14, h + 0.1, 0.08));
  P(m, ym, -0.02, glassKey, wbox(w, h, 0.03)); P(m, ym, 0.0, 'trim', wbox(0.05, h, 0.05)); P(m, y0 + h * 0.55, 0.0, 'trim', wbox(w, 0.05, 0.05));
  if (shutter) for (const s of [-1, 1]) P(m + s * (w / 2 + 0.38), ym, 0.04, 'shutter:' + shutter, wbox(0.44, h + 0.1, 0.05));
}

// ------------------------------------------------------------------ textures
function planks(base: string, seed: number) { const [c, g] = cv(512, 512), r = R(seed); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { const y = i * 64, sh = (r() - 0.5) * 30; g.fillStyle = `rgba(${sh > 0 ? 255 : 0},${sh > 0 ? 230 : 0},${sh > 0 ? 200 : 0},${Math.abs(sh) / 200})`; g.fillRect(0, y, 512, 64);
    for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(60,35,15,${0.05 + r() * 0.08})`; g.fillRect(r() * 512, y + r() * 60, 40 + r() * 160, 1.5); }
    g.fillStyle = 'rgba(30,18,8,0.55)'; g.fillRect(0, y, 512, 2); const x = r() * 512; g.fillRect(x, y, 2, 64); }
  return ctex(c, 1 / 1.6); }
function wallpaper(base: string, ink: string, seed: number) { const [c, g] = cv(256, 256), r = R(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  g.fillStyle = ink; for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 ? 16 : 0; x < 256; x += 32) { g.beginPath(); g.arc(x + 8, y + 8, 2.4, 0, 7); g.fill(); }
  for (let k = 0; k < 600; k++) { g.fillStyle = `rgba(0,0,0,${r() * 0.03})`; g.fillRect(r() * 256, r() * 256, 2, 2); } return ctex(c, 1 / 0.8); }
function quiltTex() { const [c, g] = cv(256, 256); g.fillStyle = '#2a4a8a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f2d36a';
  for (let k = 0; k < 18; k++) { const x = (k * 53) % 256, y = (k * 97) % 256; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI - PI / 2, rr = i % 2 ? 5 : 12; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }
  return ctex(c, 1 / 0.9); }
const _clk: Record<string, THREE.Texture> = {};
export function clockTex(txt: string) { if (_clk[txt]) return _clk[txt]; const [c, g] = cv(256, 128); g.fillStyle = '#0a0606'; g.fillRect(0, 0, 256, 128);
  g.fillStyle = '#ff2a1a'; g.shadowColor = '#ff2a1a'; g.shadowBlur = 14; g.font = '400 92px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 68);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (_clk[txt] = t); }
/** a family photo: blocky figures on a coloured backdrop. kind: 0 parents, 1 wedding, 2 family of three (kid ~8), 3 Kai with a bike */
function photoTex(kind: number) { const [c, g] = cv(160, 200), r = R(kind + 3); const bg = ['#8ab0c8', '#e8dcc8', '#9ac08a', '#d8b890'][kind]; g.fillStyle = bg; g.fillRect(0, 0, 160, 200);
  g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(0, 120, 160, 80);
  const fig = (x: number, s: number, top: string, skin: string, hair: string) => { g.fillStyle = '#2a2a3a'; g.fillRect(x - 10 * s, 150 - 30 * s, 8 * s, 30 * s); g.fillRect(x + 2 * s, 150 - 30 * s, 8 * s, 30 * s);
    g.fillStyle = top; g.fillRect(x - 13 * s, 150 - 62 * s, 26 * s, 34 * s); g.fillStyle = skin; g.fillRect(x - 10 * s, 150 - 84 * s, 20 * s, 20 * s); g.fillStyle = hair; g.fillRect(x - 10 * s, 150 - 86 * s, 20 * s, 6 * s);
    g.fillStyle = '#1a1a1a'; g.fillRect(x - 5 * s, 150 - 77 * s, 2 * s, 3 * s); g.fillRect(x + 3 * s, 150 - 77 * s, 2 * s, 3 * s); };
  if (kind === 0) { fig(55, 1, '#c84a4a', '#e8b896', '#4a2a1a'); fig(105, 1.05, '#3a5a8a', '#d8a07a', '#2a1a10'); }
  if (kind === 1) { fig(55, 1, '#f4f4f4', '#e8b896', '#4a2a1a'); fig(105, 1.05, '#2a2a30', '#d8a07a', '#2a1a10'); }
  if (kind === 2) { fig(42, 1, '#c84a4a', '#e8b896', '#4a2a1a'); fig(118, 1.05, '#3a5a8a', '#d8a07a', '#2a1a10'); fig(80, 0.7, '#e8862a', '#d9a07a', '#4a2c18'); }
  if (kind === 3) { fig(80, 0.75, '#e8862a', '#d9a07a', '#4a2c18'); g.strokeStyle = '#c83a3a'; g.lineWidth = 5; g.beginPath(); g.arc(50, 160, 16, 0, 7); g.stroke(); g.beginPath(); g.arc(112, 160, 16, 0, 7); g.stroke(); }
  for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(255,240,220,${r() * 0.05})`; g.fillRect(r() * 160, r() * 200, 2, 2); }
  return ctex(c); }
function posterTex(kind: number) { const [c, g] = cv(200, 280); if (kind === 0) { g.fillStyle = '#1a2348'; g.fillRect(0, 0, 200, 280); g.fillStyle = '#f2d36a'; g.beginPath(); g.arc(140, 70, 30, 0, 7); g.fill(); g.fillStyle = '#e8e8e8';
    g.beginPath(); g.moveTo(90, 90); g.quadraticCurveTo(122, 150, 112, 220); g.lineTo(66, 220); g.quadraticCurveTo(58, 150, 90, 90); g.fill(); g.fillStyle = '#e0453a'; g.fillRect(66, 208, 46, 12); g.fillStyle = '#fff'; g.font = '900 26px Arial'; g.textAlign = 'center'; g.fillText('SPACE', 100, 260); }
  else { g.fillStyle = '#5aa04a'; g.fillRect(0, 0, 200, 280); g.fillStyle = '#2f6a2a'; g.beginPath(); g.ellipse(100, 150, 70, 40, 0, 0, 7); g.fill(); g.fillRect(140, 80, 22, 70); g.beginPath(); g.arc(160, 80, 20, 0, 7); g.fill();
    for (const x of [60, 85, 115, 140]) g.fillRect(x, 175, 14, 40); g.fillStyle = '#fff'; g.font = '900 26px Arial'; g.textAlign = 'center'; g.fillText('DINO!', 100, 260); }
  return ctex(c); }

// ------------------------------------------------------------------ KAI'S HOUSE
export const KH = {w: 12, d: 10, F: 0.5, C1: 3.3, U: 3.5, C2: 6.3, top: 6.5,
  door: [-0.55, 0.55] as [number, number], doorTop: 2.75,
  /** local points (story staging): hall floor, foot of the stairs, bedroom window, bed, clock */
  hall: [0, 0.5, -3.2] as V3, stairFoot: [0.9, 0.5, -0.9] as V3, bedWin: [-3.3, 3.5, -4.3] as V3, bed: [-5.15, 3.5, -1.2] as V3, clock: [-4.2, 4.17, -0.05] as V3, nightstand: [-4.2, 3.5, -0.05] as V3,
  win: {x0: -4.2, x1: -2.4, y0: 4.3, y1: 5.7}, hallLamp: [0, 2.95, -2.2] as V3, bedLamp: [-4.3, 4.45, 0.0] as V3};
/** local -> world for Kai's house (ry = 0) */
export const kai = (p: V3): V3 => [KAI_H.x + p[0], p[1], KAI_H.z + p[2]];
function buildKai(clearWin = false) {
  const bag = new Bag(), labels: Label[] = [], {w, d, F, C1, U, C2, top} = KH, hw = w / 2, hd = d / 2, t = 0.12, ti = 0.08;
  const SID = 'siding:#efe2c4', ROOF = 'roof:#3a3f4a', SH = '#2f5a4a';
  // foundation + floors + ceilings
  bag.add('stone', wbox(w + 0.2, F, d + 0.2), 0, F / 2, 0);
  bag.add('kfloor', wbox(w - 0.4, 0.04, d - 0.4), 0, F + 0.02, 0);
  // slab between floors with the stair hole (x 0.3..1.6, z -0.2..4.6)
  for (const [x0, x1, z0, z1] of [[-hw + 0.2, 0.3, -hd + 0.2, hd - 0.2], [1.6, hw - 0.2, -hd + 0.2, hd - 0.2], [0.3, 1.6, -hd + 0.2, -0.2], [0.3, 1.6, 4.6, hd - 0.2]])
    { bag.add('kceil', wbox(x1 - x0, 0.2, z1 - z0), (x0 + x1) / 2, C1 + 0.1, (z0 + z1) / 2); bag.add('kfloor', wbox(x1 - x0, 0.04, z1 - z0), (x0 + x1) / 2, U - 0.0, (z0 + z1) / 2); }
  bag.add('kceil', wbox(w - 0.4, 0.2, d - 0.4), 0, C2 + 0.1, 0);
  // ---- exterior walls (siding outside, paint inside)
  const FRONT: Hole[] = [[KH.door[0], KH.door[1], F, KH.doorTop], [-4.4, -2.4, 1.4, 2.8], [2.4, 4.4, 1.4, 2.8], [KH.win.x0, KH.win.x1, KH.win.y0, KH.win.y1], [2.4, 4.2, 4.3, 5.7]];
  const BACK: Hole[] = [[-3.5, -1.8, 1.4, 2.8], [2.2, 4.0, 1.4, 2.8], [-3.2, -1.8, 4.3, 5.6], [2.4, 3.8, 4.3, 5.6]];
  const LEFT: Hole[] = [[1.0, 2.6, 1.4, 2.8]], RIGHT: Hole[] = [[-2.5, -1.0, 1.4, 2.8], [1.5, 2.8, 4.3, 5.6]];
  wall(bag, SID, true, -hd, -hd + t, -hw, hw, F, top, FRONT); wall(bag, 'kpaintH', true, -hd + t, -hd + t + ti, -hw + 0.2, -1.6, F, C1, FRONT); wall(bag, 'kpaintH', true, -hd + t, -hd + t + ti, -1.6, hw - 0.2, F, C1, FRONT);
  wall(bag, 'kpaintB', true, -hd + t, -hd + t + ti, -hw + 0.2, -0.4, U, C2, FRONT); wall(bag, 'kpaintH', true, -hd + t, -hd + t + ti, -0.4, hw - 0.2, U, C2, FRONT);
  wall(bag, SID, true, hd - t, hd, -hw, hw, F, top, BACK); wall(bag, 'kpaintH', true, hd - t - ti, hd - t, -hw + 0.2, hw - 0.2, F, C2, BACK);
  wall(bag, SID, false, -hw, -hw + t, -hd, hd, F, top, LEFT); wall(bag, 'kpaintH', false, -hw + t, -hw + t + ti, -hd + 0.2, hd - 0.2, F, C1, LEFT); wall(bag, 'kpaintB', false, -hw + t, -hw + t + ti, -hd + 0.2, 0.2, U, C2, []); wall(bag, 'kpaintH', false, -hw + t, -hw + t + ti, 0.2, hd - 0.2, U, C2, []);
  wall(bag, SID, false, hw - t, hw, -hd, hd, F, top, RIGHT); wall(bag, 'kpaintH', false, hw - t - ti, hw - t, -hd + 0.2, hd - 0.2, F, C2, RIGHT);
  // corner boards, frieze, roof, chimney
  for (const [x, z] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) bag.add('trim', wbox(0.22, top - F, 0.22), x, (top + F) / 2, z);
  bag.add('trim', wbox(w + 0.2, 0.25, 0.1), 0, top - 0.12, -hd - 0.04); bag.add('trim', wbox(w + 0.2, 0.2, 0.1), 0, U - 0.15, -hd - 0.04);
  bag.add(ROOF, gableRoof(w, d, 3.2, 0.55), 0, top, 0); bag.add('trim', wbox(w + 1.2, 0.12, 0.12), 0, top + 3.15, 0);
  bag.add('brick:#8a4a3a', wbox(1.0, 4.4, 1.0), 4.0, top + 1.9, 2.0); bag.add('stone', wbox(1.15, 0.2, 1.15), 4.0, top + 4.1, 2.0);
  // windows: bedroom (clear glass), the rest lit (warm, curtains drawn)
  windowAt(bag, true, -hd, -1, -4.4, -2.4, 1.4, 2.8, 'glass', SH); windowAt(bag, true, -hd, -1, 2.4, 4.4, 1.4, 2.8, clearWin ? 'kglass' : 'glass', SH);
  windowAt(bag, true, -hd, -1, KH.win.x0, KH.win.x1, KH.win.y0, KH.win.y1, 'kglass', SH); windowAt(bag, true, -hd, -1, 2.4, 4.2, 4.3, 5.7, 'glass', SH);
  for (const [a0, a1, y0, y1] of BACK) windowAt(bag, true, hd, 1, a0, a1, y0, y1, 'glass');
  for (const [a0, a1, y0, y1] of LEFT) windowAt(bag, false, -hw, -1, a0, a1, y0, y1, 'glass'); for (const [a0, a1, y0, y1] of RIGHT) windowAt(bag, false, hw, 1, a0, a1, y0, y1, 'glass');
  // front door frame (outside + inside casing), threshold
  for (const s of [-1, 1]) { bag.add('trim', wbox(0.16, KH.doorTop - F + 0.1, 0.1), s * 0.63, (KH.doorTop + F) / 2, -hd - 0.04); bag.add('trim', wbox(0.12, KH.doorTop - F + 0.08, 0.04), s * 0.61, (KH.doorTop + F) / 2, -hd + t + ti + 0.02);
    bag.add('trim', wbox(0.08, KH.doorTop - F, t + ti), s * 0.59, (KH.doorTop + F) / 2, -hd + (t + ti) / 2); }
  bag.add('trim', wbox(1.5, 0.2, 0.12), 0, KH.doorTop + 0.12, -hd - 0.05); bag.add('trim', wbox(1.4, 0.12, 0.04), 0, KH.doorTop + 0.07, -hd + t + ti + 0.02); bag.add('trim', wbox(1.1, 0.06, t + ti), 0, KH.doorTop + 0.03, -hd + (t + ti) / 2);
  bag.add('stone', wbox(1.3, 0.05, 0.4), 0, F + 0.01, -hd - 0.05);
  porch(bag, {x: 0, z: 0, ry: 0, w, d}, 5.4, 2.4, F, ROOF);
  // ---- HALL: walls x = -1.6 (opening to the living room) and x = +1.6, runner, console + lamp, coat hooks, ceiling lamp, photo wall
  wall(bag, 'kpaintH', false, -1.66, -1.54, -hd + 0.2, hd - 0.2, F, C1, [[-3.4, -1.2, F, F + 2.35]]);
  wall(bag, 'kpaintH', false, 1.54, 1.66, -hd + 0.2, hd - 0.2, F, C1, []);
  for (const x of [-1.52, 1.52]) for (const [a, b] of x < 0 ? [[-hd + 0.2, -3.4], [-1.2, hd - 0.2]] : [[-hd + 0.2, hd - 0.2]]) bag.add('kwain', wbox(0.04, 0.95, b - a), x + (x < 0 ? 0.02 : -0.02), F + 0.48, (a + b) / 2);
  for (const x of [-1.5, 1.5]) for (const [a, b] of x < 0 ? [[-hd + 0.2, -3.4], [-1.2, hd - 0.2]] : [[-hd + 0.2, hd - 0.2]]) bag.add('trim', wbox(0.05, 0.06, b - a), x, F + 0.97, (a + b) / 2);
  bag.add('krug', wbox(1.1, 0.012, 4.2), -0.35, F + 0.045, -2.6);
  bag.add('kwood', wbox(0.4, 0.05, 1.0), -1.3, F + 0.85, -4.1); for (const [dx, dz] of [[-0.15, -0.45], [0.15, -0.45], [-0.15, 0.45], [0.15, 0.45]]) bag.add('kwood', wbox(0.04, 0.83, 0.04), -1.3 + dx, F + 0.42, -4.1 + dz);
  bag.add('brass', new THREE.CylinderGeometry(0.06, 0.09, 0.3, 10), -1.3, F + 1.02, -3.85); bag.add('kshade', new THREE.CylinderGeometry(0.14, 0.2, 0.22, 14, 1, true), -1.3, F + 1.25, -3.85);
  bag.add('kbowl', new THREE.SphereGeometry(0.1, 12, 6, 0, 2 * PI, PI / 2, PI / 2), -1.3, F + 0.98, -4.3);
  bag.add('kwood', wbox(0.03, 0.08, 1.0), 1.5, F + 1.65, -4.1); for (let k = 0; k < 4; k++) bag.add('brass', new THREE.CylinderGeometry(0.012, 0.012, 0.08, 6), 1.46, F + 1.63, -4.5 + k * 0.27, 0, 0, PI / 2);
  for (const [z, c, L] of [[-4.5, '#b5543c', 0.8], [-4.23, '#2f4e6e', 0.95], [-3.96, '#e8862a', 0.6]] as [number, string, number][]) bag.add('paint:' + c, wbox(0.12, L, 0.24), 1.4, F + 1.62 - L / 2, z);   // coats (Kai's orange hoodie too)
  bag.add('kglobe', new THREE.SphereGeometry(0.2, 16, 8, 0, 2 * PI, 0, PI / 2), KH.hallLamp[0], C1 - 0.02, KH.hallLamp[2], 0, PI);
  // photo wall (left wall, behind the opening): frames, two EMPTY spots (pale rectangles + nails) = Kai's baby photos are missing
  const PH: [number, number, number, number, number][] = [[-0.7, F + 1.75, 0.42, 0.52, 1], [0.1, F + 1.95, 0.36, 0.44, 0], [0.75, F + 1.6, 0.36, 0.44, -1], [1.4, F + 1.9, 0.3, 0.38, -1], [2.05, F + 1.7, 0.42, 0.52, 2], [2.8, F + 1.95, 0.36, 0.44, 3], [3.45, F + 1.6, 0.3, 0.38, -1]];
  PH.forEach(([z, y, fw, fh, k]) => { if (k < 0) { bag.add('kpale', wbox(0.006, fh, fw), -1.535, y, z); bag.add('brass', new THREE.SphereGeometry(0.012, 6, 4), -1.53, y + fh / 2 - 0.04, z); return; }
    bag.add('kframe', wbox(0.03, fh, fw), -1.52, y, z); labels.push({tex: photoTex(k), w: fw - 0.08, h: fh - 0.08, p: [-1.502, y, z], ry: PI / 2}); });
  // stairs (rising toward +z along x 0.35..1.5): 16 treads, stringer, handrail + balusters
  for (let k = 0; k < 16; k++) { const y = F + (k + 1) * 0.1875, z = -0.6 + k * 0.3; bag.add('kwood', wbox(1.15, 0.05, 0.32), 0.93, y, z + 0.15); bag.add('kpaintH', wbox(1.15, 0.1875, 0.03), 0.93, y - 0.09, z + 0.0); }
  { const L = Math.hypot(4.8, 3.0), a = Math.atan2(3.0, 4.8); const st = wbox(0.06, 0.3, L); bag.add('trim', st, 0.32, F + 1.5 + 0.0, -0.6 + 2.4, 0, -a);
    const rail = new THREE.CylinderGeometry(0.03, 0.03, L, 8); bag.add('kwood', rail, 0.32, F + 1.5 + 0.9, -0.6 + 2.4, 0, PI / 2 - a);
    for (let k = 0; k < 16; k += 1) { const y = F + (k + 1) * 0.1875, z = -0.6 + k * 0.3 + 0.15; bag.add('trim', wbox(0.03, 0.9, 0.03), 0.32, y + 0.45, z); }
    bag.add('kwood', wbox(0.12, 1.2, 0.12), 0.32, F + 0.6, -0.65); bag.add('kwood', new THREE.SphereGeometry(0.08, 10, 8), 0.32, F + 1.25, -0.65); }
  // ---- KAI'S BEDROOM (upstairs, x -5.8..-0.4, z -4.8..0.2): walls, bed, nightstand + clock + lamp, desk + chair, rug, posters, wardrobe, toy box
  wall(bag, 'kpaintB', true, 0.14, 0.26, -hw + 0.2, -0.4, U, C2, []); wall(bag, 'kpaintH', true, 0.26, 0.3, -hw + 0.2, -0.4, U, C2, []);
  wall(bag, 'kpaintB', false, -0.46, -0.34, -hd + 0.2, 0.2, U, C2, [[-1.4, -0.4, U, U + 2.1]]);
  bag.add('kfloorB', wbox(5.3, 0.012, 4.9), -3.1, U + 0.03, -2.3);
  bag.add('krugB', new THREE.CylinderGeometry(1.0, 1.0, 0.012, 32), -2.8, U + 0.045, -2.4);
  { const x = -5.15, z0 = -2.75, z1 = 0.05; bag.add('kwood', wbox(1.3, 0.3, z1 - z0 + 0.1), x, U + 0.2, (z0 + z1) / 2); bag.add('kwood', wbox(1.3, 0.9, 0.08), x, U + 0.55, z1 + 0.05);
    bag.add('kmatt', wbox(1.2, 0.2, z1 - z0), x, U + 0.45, (z0 + z1) / 2); bag.add('kquilt', wbox(1.26, 0.08, (z1 - z0) * 0.7), x, U + 0.58, z0 + (z1 - z0) * 0.35); bag.add('kpillow', wbox(0.8, 0.14, 0.42, 0.05), x, U + 0.62, z1 - 0.3); }
  bag.add('kwood', wbox(0.5, 0.55, 0.42), KH.nightstand[0], U + 0.28, KH.nightstand[2] - 0.05); bag.add('kclockbox', wbox(0.24, 0.12, 0.1, 0.01), KH.clock[0], KH.clock[1] - 0.06, KH.clock[2]);
  bag.add('brass', new THREE.CylinderGeometry(0.04, 0.06, 0.2, 10), KH.bedLamp[0] - 0.12, U + 0.66, KH.bedLamp[2] - 0.12); bag.add('kshade', new THREE.CylinderGeometry(0.09, 0.14, 0.16, 14, 1, true), KH.bedLamp[0] - 0.12, U + 0.82, KH.bedLamp[2] - 0.12);
  bag.add('kwood', wbox(1.2, 0.05, 0.55), -1.2, U + 0.74, -4.45); for (const [dx, dz] of [[-0.55, -0.22], [0.55, -0.22], [-0.55, 0.22], [0.55, 0.22]]) bag.add('kwood', wbox(0.04, 0.72, 0.04), -1.2 + dx, U + 0.37, -4.45 + dz);
  bag.add('paint:#e0453a', wbox(0.42, 0.06, 0.42), -1.2, U + 0.45, -3.85); bag.add('paint:#e0453a', wbox(0.42, 0.5, 0.05), -1.2, U + 0.72, -3.62);
  bag.add('paint:#3a7bd5', wbox(0.34, 0.24, 0.03), -1.0, U + 0.9, -4.6, 0, -0.2);   // a book / tablet on the desk
  bag.add('kwood', wbox(1.0, 2.0, 0.6), -1.0, U + 1.0, -3.0, PI / 2); bag.add('brass', new THREE.SphereGeometry(0.025, 8, 6), -0.68, U + 1.0, -2.9);
  bag.add('paint:#f2c230', wbox(0.8, 0.45, 0.45, 0.04), -3.3, U + 0.23, -0.2); bag.add('paint:#3aa592', wbox(0.3, 0.3, 0.3, 0.05), -3.0, U + 0.6, -0.25, 0.4);
  labels.push({tex: posterTex(0), w: 0.55, h: 0.77, p: [-5.68, U + 1.75, -3.6], ry: PI / 2}); labels.push({tex: posterTex(1), w: 0.55, h: 0.77, p: [-2.4, U + 1.7, 0.135], ry: PI});
  // curtains at the bedroom window (inside, both sides) + rod
  for (const s of [-1, 1]) bag.add('kcurtain', wbox(0.36, 1.9, 0.06), (KH.win.x0 + KH.win.x1) / 2 + s * 1.2, (KH.win.y0 + KH.win.y1) / 2 + 0.05, -hd + t + ti + 0.08);
  bag.add('brass', new THREE.CylinderGeometry(0.015, 0.015, 3.0, 8), (KH.win.x0 + KH.win.x1) / 2, KH.win.y1 + 0.2, -hd + t + ti + 0.08, 0, 0, PI / 2);
  // landing balustrade upstairs (stair hole edge)
  bag.add('trim', wbox(0.05, 0.9, 4.8), 0.27, U + 0.45, 2.2); bag.add('kwood', wbox(0.08, 0.06, 4.8), 0.27, U + 0.92, 2.2);
  return {bag, labels};
}
function kaiMats() {
  const base = hollowMats(), M: Record<string, THREE.Material> = {}, std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...o});
  const X: Record<string, () => THREE.Material> = {
    kfloor: () => std({map: planks('#9a6a42', 3), roughness: 0.6}), kfloorB: () => std({map: planks('#b88a5a', 5), roughness: 0.65}), kceil: () => std({color: '#f4efe4', roughness: 0.95}),
    kpaintH: () => std({map: wallpaper('#e8dcc4', '#c8b48e', 2), roughness: 0.9}), kpaintB: () => std({map: wallpaper('#9ab8d0', '#7a9ab8', 4), roughness: 0.9}),
    kwain: () => std({color: '#f6f2ea', roughness: 0.5}), krug: () => std({color: '#8a3a32', roughness: 1}), krugB: () => std({color: '#e8c25a', roughness: 1}),
    kwood: () => std({map: planks('#7a5232', 8), roughness: 0.55}), kshade: () => std({color: '#fff2d4', emissive: '#ffcf8a', emissiveIntensity: 1.2, side: THREE.DoubleSide, roughness: 0.8}),
    kglobe: () => std({color: '#fff4dc', emissive: '#ffd9a0', emissiveIntensity: 2.0, roughness: 0.3}), kbowl: () => std({color: '#3a6a8a', roughness: 0.3, side: THREE.DoubleSide}),
    kframe: () => std({color: '#2a1e16', roughness: 0.5}), kpale: () => std({color: '#f4ecd8', roughness: 0.9}), kmatt: () => std({color: '#f4f2ee', roughness: 0.9}),
    kquilt: () => std({map: quiltTex(), roughness: 0.95}), kpillow: () => std({color: '#f6f6f2', roughness: 0.95}), kclockbox: () => std({color: '#1a1a1e', roughness: 0.4}),
    kcurtain: () => std({color: '#d8a83a', roughness: 1}),
    kglass: () => new THREE.MeshPhysicalMaterial({color: '#b8c8e0', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false}),
  };
  return (k: string) => (M[k] ??= X[k]?.() ?? base(k));
}
export type KaiHouseP = {/** the downstairs front-right window clear (no lit curtain): someone inside can be seen */ clearWin?: boolean; door?: number; hall?: number; bed?: number; porchL?: number; shake?: number; t?: number; clock?: string; doorShake?: number; claw?: boolean;
  /** 09 (2026-12-08): recolour materials by key (e.g. {'paint:#b5543c': '#5a6a3a', krug: '#b8902a'}), door = the door leaf colour */
  tint?: Record<string, string>};
/** Kai's house at KAI_H (world). door = open angle (rad, inward); hall / bed / porchL = lights 0..1; shake = whole house tremble (m); doorShake = the door rattles (rad) */
export const KaiHouse: React.FC<KaiHouseP> = ({door = 0, hall = 1, bed = 0.6, porchL = 1, shake = 0, t = 0, clock = '3:00', doorShake = 0, tint, clearWin = false}) => {
  const o = useMemo(() => { const {bag, labels} = buildKai(clearWin), mats = kaiMats(), g = new THREE.Group(); for (const m of meshesOf(bag, labels, mats)) { const k = m.userData.key as string;
      if (tint && k && tint[k] && (m as THREE.Mesh).material) { const mm = ((m as THREE.Mesh).material as THREE.MeshStandardMaterial).clone(); mm.map = null; mm.color.set(tint[k]); (m as THREE.Mesh).material = mm; } g.add(m); }
    // front door leaf (hinge at x = +0.55): panels, half-moon window, brass knob both sides
    const leaf = new THREE.Group(), dm = new THREE.MeshStandardMaterial({color: tint?.door ?? '#2f5a4a', roughness: 0.5}), br = mats('brass'), gl = new THREE.MeshStandardMaterial({color: '#fff2c8', emissive: '#ffcf80', emissiveIntensity: 0.6, roughness: 0.2});
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; leaf.add(q); return q; };
    const W = 1.08, H = KH.doorTop - KH.F - 0.02; add(new THREE.BoxGeometry(W, H, 0.06), dm, -W / 2, H / 2, 0);
    for (const s of [-1, 1]) for (const [y, h] of [[0.5, 0.65], [1.25, 0.55]]) add(new THREE.BoxGeometry(0.36, h, 0.02), dm, -W / 2 + s * 0.22, y, s * 0 - 0.035).position.z = -0.035;
    for (const [y, h] of [[0.5, 0.65], [1.25, 0.55]]) for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.36, h, 0.02), dm, -W / 2 + s * 0.22, y, 0.035);
    { const half = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20, 0, PI), gl); half.position.set(-W / 2, H - 0.42, -0.032); half.rotation.y = PI; leaf.add(half); const h2 = half.clone(); h2.position.z = 0.032; h2.rotation.y = 0; leaf.add(h2); }
    for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.04, 12, 8), br, -W + 0.12, 1.0, s * 0.06);
    add(new THREE.BoxGeometry(0.22, 0.05, 0.012), br, -W / 2, 0.85, -0.037);
    const pivot = new THREE.Group(); pivot.position.set(0.55, KH.F + 0.01, -KH.d / 2 + 0.1); pivot.add(leaf); g.add(pivot);
    // the red clock face
    const clk = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.1), new THREE.MeshBasicMaterial({map: clockTex('3:00'), toneMapped: false})); clk.position.set(KH.clock[0], KH.clock[1] - 0.06, KH.clock[2] - 0.051); clk.rotation.y = PI; g.add(clk);
    const hallL = new THREE.PointLight('#ffcf8a', 0, 9, 1.5), bedL = new THREE.PointLight('#ffb870', 0, 6, 1.6), porchP = new THREE.PointLight('#ffd08a', 0, 9, 1.6);
    hallL.position.set(...KH.hallLamp); bedL.position.set(...KH.bedLamp); porchP.position.set(1.0, KH.F + 1.9, -KH.d / 2 - 0.6); g.add(hallL, bedL, porchP);
    const glowM = new THREE.SpriteMaterial({map: GLOW(), color: '#ffcf80', transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending}); const sp = new THREE.Sprite(glowM); sp.scale.set(1.4, 1.4, 1); sp.position.set(1.0, KH.F + 2.0, -KH.d / 2 - 0.25); g.add(sp);
    g.position.set(KAI_H.x, 0, KAI_H.z); return {g, pivot, clk, hallL, bedL, porchP, glowM}; }, [clearWin]);
  o.pivot.rotation.y = -door + doorShake * Math.sin(t * 61); (o.clk.material as THREE.MeshBasicMaterial).map = clockTex(clock);
  o.hallL.intensity = 9 * hall; o.bedL.intensity = 3.5 * bed; o.porchP.intensity = 6 * porchL; o.glowM.opacity = 0.8 * porchL;
  o.g.position.set(KAI_H.x + shake * Math.sin(t * 47), shake * 0.4 * Math.abs(Math.sin(t * 31)), KAI_H.z + shake * Math.sin(t * 53 + 1));
  return <primitive object={o.g} />;
};
export function kaiSolids(): SBox[] { const x = KAI_H.x, z = KAI_H.z, hw = KH.w / 2, hd = KH.d / 2;
  return [[x - hw, x + hw, 0, KH.F, z - hd, z + hd, 'kai floor'], [x - hw, x - 0.55, 0, 9.5, z - hd, z - hd + 0.2, 'kai front L'], [x + 0.55, x + hw, 0, 9.5, z - hd, z - hd + 0.2, 'kai front R'],
    [x - hw, x + hw, 0, 9.5, z + hd - 0.2, z + hd, 'kai back'], [x - hw, x - hw + 0.2, 0, 9.5, z - hd, z + hd, 'kai left'], [x + hw - 0.2, x + hw, 0, 9.5, z - hd, z + hd, 'kai right'],
    [x - hw, x + hw, KH.C1, KH.U, z - hd, z - 0.2 - 17 + 17, 'kai slab'], [x - hw, x + hw, KH.C2, 9.6, z - hd, z + hd, 'kai roof']]; }

// ------------------------------------------------------------------ THE PORTERS' HOUSE (liftable, with its ground chunk)
export const PH = {w: 11, d: 9.6, F: 0.5, C1: 3.3, U: 3.5, C2: 6.3, top: 6.5,
  /** local stand points at the windows (people inside, facing out = local -z) */
  winL: [-3.3, 0.5, -4.2] as V3, winR: [3.3, 0.5, -4.2] as V3, winUL: [-3.2, 3.5, -4.2] as V3, winUR: [3.2, 3.5, -4.2] as V3, door: [0, 0.5, -4.0] as V3};
/** local -> world for the Porter house at rest (ry = PI: local -z faces world +z) */
export const porterW = (p: V3): V3 => [PORTER_H.x - p[0], p[1], PORTER_H.z - p[2]];
function buildPorter() {
  const bag = new Bag(), labels: Label[] = [], {w, d, F, C1, U, C2, top} = PH, hw = w / 2, hd = d / 2, t = 0.12;
  const SID = 'siding:#a9c6dc', ROOF = 'roof:#5a3a30', SH = '#f4f1ea';
  bag.add('stone', wbox(w + 0.2, F, d + 0.2), 0, F / 2, 0); bag.add('pfloor', wbox(w - 0.3, 0.04, d - 0.3), 0, F + 0.02, 0);
  bag.add('pceil', wbox(w - 0.3, 0.2, d - 0.3), 0, C1 + 0.1, 0); bag.add('pfloor', wbox(w - 0.3, 0.04, d - 0.3), 0, U, 0); bag.add('pceil', wbox(w - 0.3, 0.2, d - 0.3), 0, C2 + 0.1, 0);
  const FRONT: Hole[] = [[-0.55, 0.55, F, 2.75], [-4.2, -2.4, 1.3, 2.8], [2.4, 4.2, 1.3, 2.8], [-4.0, -2.4, 4.3, 5.7], [2.4, 4.0, 4.3, 5.7]];
  const BACK: Hole[] = [[-3.4, -1.9, 1.4, 2.8], [2.0, 3.6, 1.4, 2.8], [-3.0, -1.8, 4.3, 5.6]], SIDE: Hole[] = [[-1.0, 0.6, 1.4, 2.8], [-1.0, 0.4, 4.3, 5.6]];
  wall(bag, SID, true, -hd, -hd + t, -hw, hw, F, top, FRONT); wall(bag, 'ppaint', true, -hd + t, -hd + t + 0.06, -hw + 0.15, hw - 0.15, F, C2, FRONT);
  wall(bag, SID, true, hd - t, hd, -hw, hw, F, top, BACK); wall(bag, 'ppaint', true, hd - t - 0.06, hd - t, -hw + 0.15, hw - 0.15, F, C2, BACK);
  for (const s of [-1, 1]) { wall(bag, SID, false, s < 0 ? -hw : hw - t, s < 0 ? -hw + t : hw, -hd, hd, F, top, SIDE); wall(bag, 'ppaint', false, s < 0 ? -hw + t : hw - t - 0.06, s < 0 ? -hw + t + 0.06 : hw - t, -hd + 0.15, hd - 0.15, F, C2, SIDE); }
  wall(bag, 'ppaint2', false, -0.06, 0.06, -hd + 0.2, hd - 0.2, U, C2, [[1.0, 2.0, U, U + 2.1]]);   // upstairs: two rooms
  wall(bag, 'ppaint2', true, 1.5, 1.6, -hw + 0.2, hw - 0.2, F, C1, [[-1.0, 1.0, F, F + 2.3]]);    // ground: front rooms | kitchen
  for (const [x, z] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) bag.add('trim', wbox(0.22, top - F, 0.22), x, (top + F) / 2, z);
  bag.add(ROOF, gableRoof(w, d, 3.0, 0.5), 0, top, 0); bag.add('brick:#7a3a2e', wbox(0.9, 4, 0.9), -3.6, top + 1.7, 1.6);
  for (const [a0, a1, y0, y1] of FRONT.slice(1)) windowAt(bag, true, -hd, -1, a0, a1, y0, y1, 'pglass', SH);
  for (const [a0, a1, y0, y1] of BACK) windowAt(bag, true, hd, 1, a0, a1, y0, y1, 'pglass');
  for (const s of [-1, 1]) for (const [a0, a1, y0, y1] of SIDE) windowAt(bag, false, s * hw, s, a0, a1, y0, y1, 'pglass');
  for (const s of [-1, 1]) bag.add('trim', wbox(0.16, 2.35, 0.1), s * 0.63, F + 1.12, -hd - 0.04); bag.add('trim', wbox(1.5, 0.2, 0.12), 0, 2.85, -hd - 0.05);
  porch(bag, {x: 0, z: 0, ry: 0, w, d}, 5.0, 2.4, F, ROOF);
  // a little furniture (seen through the windows): sofa, lamp table, bunk bed upstairs, shelves
  bag.add('paint:#6a4a6a', wbox(2.2, 0.5, 0.8, 0.08), -3.0, F + 0.3, 0.6); bag.add('paint:#6a4a6a', wbox(2.2, 0.6, 0.2, 0.06), -3.0, F + 0.75, 0.95);
  bag.add('kwood', wbox(1.4, 0.06, 0.8), 3.0, F + 0.75, -0.4); bag.add('kwood', wbox(0.4, 2.2, 1.4), 5.1, F + 1.1, -2.6);
  bag.add('kwood', wbox(0.9, 1.7, 2.0), 4.4, U + 0.85, -1.4); bag.add('paint:#e0453a', wbox(0.85, 0.12, 1.9), 4.4, U + 0.45, -1.4); bag.add('paint:#3a7bd5', wbox(0.85, 0.12, 1.9), 4.4, U + 1.45, -1.4);
  // inside of the front door: chain + deadbolt (Mr. Porter locks it)
  bag.add('pdoor', wbox(1.08, 2.22, 0.06), 0, F + 1.11, -hd + 0.06); bag.add('brass', wbox(0.08, 0.14, 0.04), -0.38, F + 1.45, -hd + 0.11); bag.add('brass', new THREE.SphereGeometry(0.04, 10, 8), -0.4, F + 1.0, -hd + 0.12);
  bag.add('pdoor', wbox(1.08, 2.22, 0.06), 0, F + 1.11, -hd - 0.02);
  for (let k = 0; k < 6; k++) bag.add('brass', new THREE.TorusGeometry(0.018, 0.005, 5, 8), -0.32 + k * 0.035, F + 1.62 - Math.sin(k / 5 * PI) * 0.05, -hd + 0.12);
  // ---- the ground chunk: lawn patch (same outline as the hole) + dirt clod + roots + pipes
  const loc = HOLE_OUTLINE.map(([x, z]) => [-(x - PORTER_H.x), -(z - PORTER_H.z)] as [number, number]);   // world -> local (ry = PI)
  { const sh = new THREE.Shape(loc.map(([x, z]) => new THREE.Vector2(x, -z))); const g = new THREE.ShapeGeometry(sh, 1); g.rotateX(-PI / 2); const p = g.attributes.position as THREE.BufferAttribute, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * 0.5; uv[i * 2 + 1] = p.getZ(i) * 0.5; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); bag.add('lawn', g, 0, -0.02, 0);
    const r = R(9), N = loc.length, ring = (y: number, k: number, j: number) => loc.map(([x, z]) => [x * k * (1 + (r() - 0.5) * j), y + (r() - 0.5) * j * 3, z * k * (1 + (r() - 0.5) * j)] as V3);
    const band = (A: V3[], B: V3[], key: string) => { const pos: number[] = []; for (let i = 0; i < N; i++) { const j = (i + 1) % N; for (const q of [A[i], B[i], B[j], A[i], B[j], A[j]]) pos.push(...q); }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.computeVertexNormals(); bag.add(key, gg, 0, 0, 0); };
    const r0 = loc.map(([x, z]) => [x, -0.02, z] as V3), r1 = ring(-0.5, 1.0, 0.02), r2 = ring(-1.8, 0.86, 0.08), r3 = ring(-3.2, 0.55, 0.12), r4 = ring(-4.2, 0.16, 0.1);
    band(r0, r1, 'dirtTop'); band(r1, r2, 'dirt'); band(r2, r3, 'dirtD'); band(r3, r4, 'dirtD'); const tip: V3 = [0, -4.6, 0]; band(r4, r4.map(() => tip), 'dirtD');
    for (let k = 0; k < 60; k++) { const i = Math.floor(r() * N), u = 0.2 + r() * 0.7, a = r1[i], b = r3[i], p0: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], L = 0.6 + r() * 1.8;
      bag.add('root', new THREE.CylinderGeometry(0.01, 0.05, L, 4), p0[0] * 1.02, p0[1] - L / 2, p0[2] * 1.02, r() * 3, (r() - 0.5) * 0.6, (r() - 0.5) * 0.6); }
    for (let k = 0; k < 14; k++) { const i = Math.floor(r() * N), a = r2[i]; bag.add('rock', new THREE.IcosahedronGeometry(0.2 + r() * 0.35, 0), a[0], a[1] - r() * 1.2, a[2], r() * 3, r() * 3); }
    bag.add('pipe', new THREE.CylinderGeometry(0.09, 0.09, 2.2, 10), 2.0, -1.6, 2.8, 0, 0.3, 0.4); bag.add('pipe', new THREE.CylinderGeometry(0.06, 0.06, 1.6, 8), -1.5, -1.4, 3.6, 0, -0.5, -0.3);
    bag.add('pipe', new THREE.CylinderGeometry(0.03, 0.03, 2.6, 6), 0.6, -1.2, -1.0, 0, 0, 0.9); }
  return {bag, labels};
}
function porterMats(lights: {m: THREE.MeshStandardMaterial[]}) {
  const base = hollowMats(), kai = kaiMats(), M: Record<string, THREE.Material> = {}, std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.9, metalness: 0, ...o});
  const X: Record<string, () => THREE.Material> = {
    pfloor: () => std({map: planks('#8a6a4a', 11), roughness: 0.6}), pceil: () => std({color: '#f2ede2'}), ppaint: () => std({map: wallpaper('#e8d8b8', '#cbb48a', 6)}), ppaint2: () => std({map: wallpaper('#c8d8b0', '#a8b890', 8)}),
    pdoor: () => std({color: '#9a2a24', roughness: 0.5}),
    pglass: () => { const m = new THREE.MeshPhysicalMaterial({color: '#20283a', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.35, emissive: '#ffb060', emissiveIntensity: 0, depthWrite: false}); lights.m.push(m); return m; },
    dirtTop: () => std({color: '#3a2a1c', roughness: 1, flatShading: true, side: THREE.DoubleSide}), dirt: () => std({color: '#4a3424', roughness: 1, flatShading: true, side: THREE.DoubleSide}),
    dirtD: () => std({color: '#3a281a', roughness: 1, flatShading: true, side: THREE.DoubleSide}), root: () => std({color: '#2a1c12', roughness: 1}), rock: () => std({color: '#6a645c', roughness: 1, flatShading: true}),
    pipe: () => std({color: '#8a8e94', roughness: 0.4, metalness: 0.6}),
  };
  return (k: string) => (M[k] ??= X[k]?.() ?? (k.startsWith('k') ? kai(k) : base(k)));
}
export type PorterP = {lift?: number; tilt?: [number, number]; swing?: number; shake?: number; lights?: number; t?: number; children?: React.ReactNode; drift?: V3};
/** the Porters' house. lift = metres up, tilt = [pitch, roll] (rad), swing = extra yaw, drift = world offset while carried, lights 0..1 */
export const PorterHouse: React.FC<PorterP> = ({lift = 0, tilt = [0, 0], swing = 0, shake = 0, lights = 1, t = 0, children, drift = [0, 0, 0]}) => {
  const o = useMemo(() => { const L = {m: [] as THREE.MeshStandardMaterial[]}, {bag, labels} = buildPorter(), mats = porterMats(L), g = new THREE.Group(); for (const m of meshesOf(bag, labels, mats)) g.add(m);
    const pl = [new THREE.PointLight('#ffc070', 0, 8, 1.5), new THREE.PointLight('#ffc070', 0, 8, 1.5), new THREE.PointLight('#ffd090', 0, 7, 1.6)];
    pl[0].position.set(-2.8, 2.6, -1.5); pl[1].position.set(2.8, 2.6, -1.5); pl[2].position.set(0, 5.6, -1.5); g.add(...pl);
    const porchP = new THREE.PointLight('#ffd08a', 0, 8, 1.6); porchP.position.set(1.0, PH.F + 1.9, -PH.d / 2 - 0.6); g.add(porchP);
    const glowM = new THREE.SpriteMaterial({map: GLOW(), color: '#ffcf80', transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending}); const sp = new THREE.Sprite(glowM); sp.scale.set(1.4, 1.4, 1); sp.position.set(1.0, PH.F + 2.0, -PH.d / 2 - 0.25); g.add(sp);
    return {g, L, pl, porchP, glowM}; }, []);
  for (const m of o.L.m) m.emissiveIntensity = 0.55 * lights; o.pl[0].intensity = o.pl[1].intensity = 7 * lights; o.pl[2].intensity = 5 * lights; o.porchP.intensity = 6 * lights; o.glowM.opacity = 0.8 * lights;
  const sx = shake * Math.sin(t * 43), sz = shake * Math.sin(t * 51 + 2);
  return <group position={[PORTER_H.x + drift[0] + sx, lift + drift[1], PORTER_H.z + drift[2] + sz]} rotation={[tilt[0], PI + swing, tilt[1]]}><primitive object={o.g} />{children}</group>;
};
export function porterSolids(): SBox[] { const x = PORTER_H.x, z = PORTER_H.z, hw = PH.w / 2, hd = PH.d / 2; return [[x - hw, x + hw, 0, 9.5, z - hd, z + hd, 'porter house']]; }

/** the hole left in the ground (a dark dirt pit under the lawn's cut-out) + snapped pipes, roots */
export const PorterHole: React.FC<{fog?: number}> = () => {
  const out = useMemo(() => { const bag = new Bag(), r = R(21), N = HOLE_OUTLINE.length, [cx, cz] = HOLE_C;
    const ring = (y: number, k: number, j: number) => HOLE_OUTLINE.map(([x, z]) => [cx + (x - cx) * k * (1 + (r() - 0.5) * j), y + (r() - 0.5) * j * 4, cz + (z - cz) * k * (1 + (r() - 0.5) * j)] as V3);
    const band = (A: V3[], B: V3[], key: string) => { const pos: number[] = []; for (let i = 0; i < N; i++) { const j = (i + 1) % N; for (const q of [A[i], A[j], B[j], A[i], B[j], B[i]]) pos.push(...q); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); bag.add(key, g, 0, 0, 0); };
    const r0 = HOLE_OUTLINE.map(([x, z]) => [x, -0.02, z] as V3), r1 = ring(-0.6, 0.99, 0.02), r2 = ring(-2.0, 0.84, 0.08), r3 = ring(-3.4, 0.5, 0.12), r4 = ring(-4.4, 0.12, 0.1);
    band(r0, r1, 'dirtTop'); band(r1, r2, 'dirt'); band(r2, r3, 'dirtD'); band(r3, r4, 'dirtD'); const tip: V3 = [cx, -4.8, cz]; band(r4, r4.map(() => tip), 'dirtD');
    // torn turf lip round the edge + clods thrown on the lawn
    for (let i = 0; i < N; i++) { const [x, z] = HOLE_OUTLINE[i], a = Math.atan2(z - cz, x - cx); bag.add('dirtTop', new THREE.IcosahedronGeometry(0.25 + r() * 0.3, 0), x + Math.cos(a) * 0.3, 0.02, z + Math.sin(a) * 0.3, r() * 3, r() * 3); }
    for (let k = 0; k < 30; k++) { const a = r() * 2 * PI, d = 9 + r() * 6; bag.add('dirt', new THREE.IcosahedronGeometry(0.12 + r() * 0.25, 0), cx + Math.cos(a) * d, 0.05, cz + Math.sin(a) * d * 0.9, r() * 3, r() * 3); }
    for (let k = 0; k < 40; k++) { const i = Math.floor(r() * N), u = 0.1 + r() * 0.6, a = r1[i], b = r3[i]; bag.add('root', new THREE.CylinderGeometry(0.01, 0.04, 0.5 + r() * 1.2, 4), a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r() * 3, r() * 3, r() * 3); }
    bag.add('pipe', new THREE.CylinderGeometry(0.09, 0.09, 1.2, 10), cx - 2.0, -1.9, cz + 7.1, PI / 2, 0, 0); bag.add('pipe', new THREE.CylinderGeometry(0.06, 0.06, 0.9, 8), cx + 1.6, -1.5, cz + 7.4, PI / 2, 0.3, 0);
    bag.add('water', new THREE.CircleGeometry(1.4, 20), cx + 0.3, -4.2, cz + 0.2, 0, -PI / 2);
    const L = {m: [] as THREE.MeshStandardMaterial[]}, mats = porterMats(L), get = (k: string) => k === 'water' ? new THREE.MeshStandardMaterial({color: '#1a2230', roughness: 0.05, metalness: 0.6}) : mats(k);
    return meshesOf(bag, [], get); }, []);
  return <>{out.map((m, i) => <primitive key={i} object={m} />)}</>;
};
/** the dog's red leash, hanging from the Porters' front fence (the morning after) */
export const Leash: React.FC<{p?: V3; t?: number}> = ({p = [2.6, 0.82, -6.9], t = 0}) => {
  const pts = Array.from({length: 14}, (_, i) => { const u = i / 13; return new THREE.Vector3(p[0] + 0.05 * Math.sin(u * 5 + t * 0.6), p[1] - u * 0.72 + 0.12 * Math.sin(u * PI), p[2] + 0.06 + u * 0.05); });
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.018, 6), [t]);
  return <group><mesh geometry={g} castShadow><meshStandardMaterial color="#c8282c" roughness={0.6} /></mesh>
    <mesh position={[p[0], p[1] + 0.02, p[2] + 0.05]} rotation={[PI / 2, 0, 0]}><torusGeometry args={[0.05, 0.012, 6, 14]} /><meshStandardMaterial color="#c8c8cc" metalness={0.8} roughness={0.3} /></mesh>
    <mesh position={[pts[13].x, pts[13].y - 0.05, pts[13].z]}><torusGeometry args={[0.035, 0.01, 6, 12]} /><meshStandardMaterial color="#c8c8cc" metalness={0.8} roughness={0.3} /></mesh></group>;
};
