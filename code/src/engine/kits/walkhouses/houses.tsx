// ENGINE kit walkhouses/houses (2026-12-10, 13_houses): realistic houses that stand up on long wooden legs and walk.
// Kinds: 'home' (the Pine Hollow two-storey house builder, repainted), 'tiny' (Toby's tiny old house, one broken splinted leg),
// 'bakery' (brick shop, lit display window, striped awning, a giant donut on the roof), 'fire' (red-brick fire station, hose tower, bell),
// 'school' (long brick school, clock, flag, 6 legs), 'mansion' (the mayor's dark Victorian mansion with a turret, 8 SPIDER legs).
// Every body is built ONCE per spec (merged per material) in local space: door side = local +z, body bottom at y 0.
// <WalkHouse spec move t /> poses it with gait.houseState: planted feet, IK knees, bob, lean, limp dip. Children ride inside the body.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Bag, wbox, gableRoof, hipRoof} from '../suburb/suburb';
import {meshesOf} from '../hollow/town';
import {house as pineHouse, busTownMats, type Lot} from '../bustown/town';
import type {Label} from '../sky/sky';
import {houseState, type Move, type Rig, type LegSpec, type HouseState, type V3} from './gait';

const PI = Math.PI;
const R = (s: number) => { s = Math.abs(s) || 1; return () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647); };
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const ctex = (c: HTMLCanvasElement, rep = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

export type HouseKind = 'home' | 'tiny' | 'bakery' | 'fire' | 'school' | 'mansion';
export type HouseSpec = {id: string; kind: HouseKind; w: number; d: number; wall: string; roof: string; door: string; trim?: string; gableFront?: boolean; porch?: boolean;
  lit?: boolean[]; curtain?: boolean[]; legH?: number; seed: number; broken?: boolean};

// ------------------------------------------------------------------ materials
let _wood: THREE.Texture | null = null;
/** weathered log grain for the legs: long dark streaks, knots, a few cracks (u = around the leg, v = along it) */
function woodTex() {
  if (_wood) return _wood; const [c, g] = cv(256, 512), r = R(5);
  g.fillStyle = '#7a5a3e'; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 260; i++) { const x = r() * 256, w = 1 + r() * 4, l = r() < 0.5; g.fillStyle = l ? `rgba(160,120,80,${0.15 + r() * 0.2})` : `rgba(40,26,16,${0.2 + r() * 0.35})`; g.fillRect(x, 0, w, 512); }
  for (let i = 0; i < 10; i++) { const x = r() * 256, y = r() * 512; g.fillStyle = 'rgba(40,24,12,0.8)'; g.beginPath(); g.ellipse(x, y, 5 + r() * 5, 10 + r() * 10, 0, 0, 2 * PI); g.fill();
    g.strokeStyle = 'rgba(30,18,10,0.5)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 10 + r() * 6, 20 + r() * 10, 0, 0, 2 * PI); g.stroke(); }
  for (let i = 0; i < 14; i++) { const x = r() * 256, y = r() * 512; g.strokeStyle = 'rgba(15,8,4,0.85)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo(x + (r() - 0.5) * 6, y + k * 14); g.stroke(); }
  return (_wood = ctex(c, true));
}
let _awn: THREE.Texture | null = null;
const awnTex = () => { if (_awn) return _awn; const [c, g] = cv(256, 64); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f2ead8' : '#c8384a'; g.fillRect(i * 32, 0, 32, 64); } return (_awn = ctex(c)); };
/** a lit window: warm room, a lamp glow, curtains half drawn, window bars */
const winTexs: THREE.Texture[] = [];
function winTex(i: number) {
  if (winTexs[i]) return winTexs[i]; const [c, g] = cv(128, 160), r = R(i * 31 + 7);
  const gr = g.createRadialGradient(64 + (r() - 0.5) * 50, 70, 5, 64, 80, 110); gr.addColorStop(0, '#ffe2a8'); gr.addColorStop(0.5, '#e8a05a'); gr.addColorStop(1, '#6a3a1e');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 160);
  if (r() < 0.6) { g.fillStyle = 'rgba(60,30,20,0.55)'; g.fillRect(20 + r() * 50, 90 + r() * 20, 40, 70); }   // furniture shadow
  const cc = ['#b84a3a', '#d8c8a0', '#4a6a8a', '#8a6a9a', '#c89a4a'][Math.floor(r() * 5)]; g.fillStyle = cc; g.globalAlpha = 0.85;
  g.fillRect(0, 0, 22 + r() * 18, 160); g.fillRect(128 - 22 - r() * 18, 0, 40, 160); g.globalAlpha = 1;
  g.fillStyle = '#e8e2d4'; g.fillRect(61, 0, 6, 160); g.fillRect(0, 74, 128, 6);
  return (winTexs[i] = ctex(c));
}
const MX: Record<string, THREE.Material> = {};
export function walkMats() {
  const base = busTownMats(), std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...o});
  const X: Record<string, () => THREE.Material> = {
    legwood: () => std({color: '#ffffff', map: woodTex(), roughness: 0.92}),
    legdark: () => std({color: '#3a2a1e', roughness: 0.9}),
    iron: () => std({color: '#2a2a2c', roughness: 0.5, metalness: 0.7}),
    rope: () => std({color: '#a89068', roughness: 1}),
    beam: () => std({color: '#4a3626', roughness: 0.95}),
    awn: () => std({color: '#ffffff', map: awnTex(), roughness: 0.8, side: THREE.DoubleSide}),
    donut: () => std({color: '#d8a060', roughness: 0.7}), icing: () => std({color: '#f07aa8', roughness: 0.35, emissive: '#f07aa8', emissiveIntensity: 0.12}),
    clock: () => std({color: '#ffffff', map: clockTex(), emissive: '#fff4d0', emissiveMap: clockTex(), emissiveIntensity: 0.55, roughness: 0.5}),
    garage: () => std({color: '#e8e4dc', roughness: 0.6}), redtrim: () => std({color: '#b8241c', roughness: 0.5}),
    gold: () => std({color: '#c8a040', roughness: 0.35, metalness: 0.8}),
    flag: () => std({color: '#2a4a8a', roughness: 0.8, side: THREE.DoubleSide}),
    // 2026-12-10: clear glass (the tiny house's front window: you can see who is inside)
    glassT: () => new THREE.MeshPhysicalMaterial({color: '#cfe0f0', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.18, depthWrite: false}),
  };
  return (key: string) => {
    if (MX[key]) return MX[key];
    const wl = /^win(\d+)$/.exec(key); if (wl) return (MX[key] = std({color: '#ffffff', map: winTex(+wl[1]), emissive: '#ffffff', emissiveMap: winTex(+wl[1]), emissiveIntensity: 0.95, roughness: 0.3}));
    return (MX[key] = X[key]?.() ?? base(key));
  };
}
/** lit-window brightness for every house window material (0 = the lights go out) */
export function setHouseLights(k: number) { const m = walkMats(); (m('roomLit') as THREE.MeshStandardMaterial).emissiveIntensity = 0.62 * k; (m('curtLit') as THREE.MeshStandardMaterial).emissiveIntensity = 0.4 * k;
  for (let i = 0; i < 8; i++) (m('win' + i) as THREE.MeshStandardMaterial).emissiveIntensity = 0.95 * k; }

// ------------------------------------------------------------------ signs
function signTex(text: string, bg: string, ink: string, w = 512, h = 128, font = 'bold 72px Georgia, serif') {
  const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = ink; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); return ctex(c);
}
let _clk: THREE.Texture | null = null;
function clockTex() { if (_clk) return _clk; const [c, g] = cv(256, 256); g.fillStyle = '#f4f0e0'; g.beginPath(); g.arc(128, 128, 124, 0, 2 * PI); g.fill(); g.strokeStyle = '#2a2a2a'; g.lineWidth = 8; g.stroke();
  g.fillStyle = '#2a2a2a'; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; g.fillRect(128 + Math.sin(a) * 100 - 4, 128 - Math.cos(a) * 100 - 10, 8, 20); }
  g.lineCap = 'round'; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(130, 36); g.stroke(); return (_clk = ctex(c)); }

// ------------------------------------------------------------------ body builders (local: front = +z, bottom y 0)
type Put = (k: string, g: THREE.BufferGeometry, x: number, y: number, z: number, ry?: number, rx?: number, rz?: number) => void;
/** a simple framed window on a wall facing +z (or -z / ±x by ry): pane with a lit texture or dark glass, trim, sill */
function win(put: Put, x: number, y: number, z: number, ww: number, wh: number, ry: number, lit: boolean, i: number, trim = 'trim', glass?: string) {
  const o = (dz: number): [number, number] => [x + Math.sin(ry) * dz, z + Math.cos(ry) * dz];
  let q = o(0.02); put(glass ?? (lit ? 'win' + (i % 8) : 'wglassD'), wbox(ww, wh, glass ? 0.01 : 0.04), q[0], y, q[1], ry);
  if (glass) { put(trim, wbox(0.06, wh, 0.05), q[0], y, q[1], ry); put(trim, wbox(ww, 0.06, 0.05), q[0], y, q[1], ry); }
  q = o(0.07); for (const sx of [-1, 1]) put(trim, wbox(0.12, wh + 0.2, 0.1), q[0] + Math.cos(ry) * sx * (ww / 2 + 0.05), y, q[1] - Math.sin(ry) * sx * (ww / 2 + 0.05), ry);
  put(trim, wbox(ww + 0.3, 0.12, 0.1), q[0], y + wh / 2 + 0.06, q[1], ry); q = o(0.12); put(trim, wbox(ww + 0.36, 0.09, 0.22), q[0], y - wh / 2 - 0.05, q[1], ry);
}
function undercarriage(put: Put, w: number, d: number) {
  for (const sx of [-1, 1]) put('beam', wbox(0.3, 0.3, d - 0.2), sx * (w / 2 - 0.5), -0.14, 0);
  for (let z = -d / 2 + 0.6; z <= d / 2 - 0.5; z += 1.6) put('beam', wbox(w - 0.4, 0.22, 0.22), 0, -0.1, z);
}
function home(bag: Bag, S: HouseSpec) {
  const r = R(S.seed * 7 + 3);
  const L: Lot = {idx: S.seed, row: 'bn', x: 0, z: 0, ry: PI, side: 1, fz: 0, yard: 0, w: S.w, d: S.d, wall: S.wall, roof: S.roof, door: S.door, trim: S.trim ?? 'trim',
    gableFront: S.gableFront ?? r() < 0.5, porch: S.porch ?? r() < 0.7, lit: S.lit ?? [r() < 0.7, r() < 0.6, r() < 0.7, r() < 0.6], curtain: S.curtain ?? [r() < 0.6, r() < 0.6, r() < 0.5, r() < 0.5]};
  pineHouse(bag, L);
  undercarriage((k, g, x, y, z, ry = 0) => bag.add(k, g, x, y, z, ry), S.w, S.d);
}
/** Toby's house: tiny, old, one storey + attic, faded paint, a patched roof, a crooked chimney, a shutter hanging off */
function tiny(bag: Bag, labels: Label[], S: HouseSpec) {
  const put: Put = (k, g, x, y, z, ry = 0, rx = 0, rz = 0) => bag.add(k, g, x, y, z, ry, rx, rz);
  const w = S.w, d = S.d, hw = w / 2, hd = d / 2, F = 0.4, top = 3.1, t = 0.14, SID = 'siding:' + S.wall;
  put('stone', wbox(w + 0.15, F, d + 0.15), 0, F / 2, 0);
  // front wall with a door (left) + a window (right): built from pieces around the holes
  const dx = -1.15, wx = 1.35;
  put(SID, wbox(hw + dx - 0.5, top - F, t), (-hw + dx - 0.5) / 2, (F + top) / 2, hd - t / 2);
  put(SID, wbox(wx - 0.7 - (dx + 0.5), top - F, t), (dx + 0.5 + wx - 0.7) / 2, (F + top) / 2, hd - t / 2);
  put(SID, wbox(hw - wx - 0.7, top - F, t), (wx + 0.7 + hw) / 2, (F + top) / 2, hd - t / 2);
  put(SID, wbox(1.0, top - 2.6, t), dx, (2.6 + top) / 2, hd - t / 2);
  put(SID, wbox(1.4, 1.25 - F, t), wx, (F + 1.25) / 2, hd - t / 2); put(SID, wbox(1.4, top - 2.45, t), wx, (2.45 + top) / 2, hd - t / 2);
  put(SID, wbox(w, top - F, t), 0, (F + top) / 2, -hd + t / 2);
  for (const sx of [-1, 1]) put(SID, wbox(t, top - F, d), sx * (hw - t / 2), (F + top) / 2, 0);
  // gables
  const tri = new THREE.Shape([new THREE.Vector2(-hw, 0), new THREE.Vector2(hw, 0), new THREE.Vector2(0, 2.2)]), tg = new THREE.ExtrudeGeometry(tri, {depth: t, bevelEnabled: false}); tg.translate(0, 0, -t / 2);
  put(SID, tg, 0, top, hd - t / 2); put(SID, tg.clone(), 0, top, -hd + t / 2);
  put('roof:' + S.roof, gableRoof(w, d, 2.25, 0.4), 0, top, 0, PI / 2);
  // roof patches + a crooked chimney
  put('plank', wbox(1.2, 0.04, 0.9), -0.9, top + 1.25, 0.9, 0, -0.62, 0); put('plank', wbox(0.8, 0.04, 1.1), 1.0, top + 0.9, -1.5, 0, 0.62, 0);
  put('brick:#6a3a30', wbox(0.6, 2.2, 0.6), hw * 0.45, top + 1.5, -hd * 0.35, 0, 0, 0.09); put('stone', wbox(0.72, 0.14, 0.72), hw * 0.45 - 0.1, top + 2.6, -hd * 0.35, 0, 0, 0.09);
  // door + frame, the window, side windows, the round attic window
  put('door:' + S.door, wbox(0.98, 2.15, 0.06), dx, F + 1.08, hd - 0.05);
  for (const sx of [-1, 1]) put('trim', wbox(0.12, 2.3, 0.1), dx + sx * 0.56, F + 1.13, hd + 0.02); put('trim', wbox(1.3, 0.14, 0.12), dx, F + 2.3, hd + 0.02);
  win(put, wx, 1.85, hd - 0.06, 1.3, 1.15, 0, true, 1, 'trim', 'glassT');
  put('shutter:#3a4a3e', wbox(0.4, 1.2, 0.05), wx - 0.92, 1.85, hd + 0.05); put('shutter:#3a4a3e', wbox(0.4, 1.2, 0.05), wx + 0.95, 1.6, hd + 0.08, 0, 0, -0.5);   // one hangs off
  win(put, -hw + 0.06, 1.85, -0.6, 1.1, 1.0, -PI / 2, true, 2); win(put, hw - 0.06, 1.85, 0.6, 1.1, 1.0, PI / 2, false, 3);
  put('win5', new THREE.CircleGeometry(0.42, 20), 0, top + 0.9, hd + 0.01); put('trim', new THREE.TorusGeometry(0.45, 0.06, 6, 20), 0, top + 0.9, hd + 0.03);
  // stoop, steps, a porch light, an old mailbox
  put('deck', wbox(1.8, 0.12, 1.0), dx, F - 0.06, hd + 0.5); for (let k = 0; k < 2; k++) put('deck', wbox(1.4, 0.14, 0.3), dx, F - 0.18 - k * 0.12, hd + 1.15 + k * 0.28);
  put('lamp', wbox(0.14, 0.22, 0.1, 0.02), dx + 0.85, F + 2.0, hd + 0.06);
  // boards nailed over a crack, corner boards, eave trim
  put('plank', wbox(0.9, 0.14, 0.03), -hw + 0.9, 1.0, hd + 0.02, 0, 0, 0.2); put('plank', wbox(0.8, 0.14, 0.03), -hw + 0.85, 1.25, hd + 0.02, 0, 0, -0.15);
  for (const [x, z] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) put('trim', wbox(0.16, top - F, 0.16), x, (top + F) / 2, z);
  put('trim', wbox(w + 0.1, 0.16, 0.1), 0, top - 0.08, hd + 0.03);
  undercarriage(put, w, d); void labels;
}
function bakery(bag: Bag, labels: Label[], S: HouseSpec) {
  const put: Put = (k, g, x, y, z, ry = 0, rx = 0, rz = 0) => bag.add(k, g, x, y, z, ry, rx, rz);
  const w = S.w, d = S.d, hw = w / 2, hd = d / 2, F = 0.4, top = 4.4, B = 'brick:' + S.wall;
  put('stone', wbox(w + 0.2, F, d + 0.2), 0, F / 2, 0);
  put(B, wbox(w, top - F, d - 0.2), 0, (F + top) / 2, -0.1);
  // shop front: a big lit display window + door, cream trim
  put('win0', wbox(w * 0.52, 2.0, 0.05), -hw * 0.3, F + 1.55, hd - 0.08); put('win4', wbox(1.1, 2.3, 0.05), hw * 0.55, F + 1.2, hd - 0.08);
  put('paint:#efe6d2', wbox(w + 0.2, 0.5, 0.2), 0, top - 0.25, hd); put('paint:#efe6d2', wbox(w * 0.56, 0.16, 0.25), -hw * 0.3, F + 0.5, hd);
  for (const x of [-hw * 0.3 - w * 0.26, -hw * 0.3 + w * 0.26, hw * 0.55 - 0.65, hw * 0.55 + 0.65]) put('paint:#efe6d2', wbox(0.18, 2.7, 0.16), x, F + 1.35, hd);
  // striped awning (sloped)
  put('awn', wbox(w * 0.9, 0.06, 1.7), 0, F + 3.05, hd + 0.8, 0, 0.42, 0);
  labels.push({tex: signTex('BAKERY', '#2a3a2e', '#f2d27a'), w: 4.4, h: 1.0, p: [0, top + 0.45, hd + 0.05], ry: 0});
  put('paint:#2a3a2e', wbox(4.6, 1.15, 0.1), 0, top + 0.45, hd - 0.02);
  put('roof:' + S.roof, hipRoof(w, d, 1.6, 0.3), 0, top, 0);
  put('brick:#6a3a30', wbox(0.8, 2.6, 0.8), hw * 0.6, top + 1.4, -hd * 0.4);
  // a giant donut on the roof
  put('donut', new THREE.TorusGeometry(1.2, 0.5, 14, 28), -hw * 0.35, top + 2.3, 0.3); put('icing', new THREE.TorusGeometry(1.2, 0.47, 10, 28, PI), -hw * 0.35, top + 2.36, 0.33);
  put('iron', wbox(0.12, 1.2, 0.12), -hw * 0.35, top + 0.9, 0.3);
  for (const sx of [-1, 1]) win(put, sx * (hw - 0.05), 2.2, -0.5, 1.3, 1.3, sx * PI / 2, true, 3 + sx);
  undercarriage(put, w, d);
}
function fire(bag: Bag, labels: Label[], S: HouseSpec) {
  const put: Put = (k, g, x, y, z, ry = 0, rx = 0, rz = 0) => bag.add(k, g, x, y, z, ry, rx, rz);
  const w = S.w, d = S.d, hw = w / 2, hd = d / 2, F = 0.4, top = 6.6, B = 'brick:' + S.wall;
  put('stone', wbox(w + 0.2, F, d + 0.2), 0, F / 2, 0); put(B, wbox(w, top - F, d), 0, (F + top) / 2, 0);
  for (const sx of [-1, 1]) { put('garage', wbox(3.6, 3.4, 0.08), sx * hw * 0.46, F + 1.7, hd + 0.02);
    for (let k = 1; k < 4; k++) put('trim', wbox(3.6, 0.05, 0.1), sx * hw * 0.46, F + k * 0.85, hd + 0.05);
    put('win6', wbox(3.2, 0.5, 0.05), sx * hw * 0.46, F + 2.6, hd + 0.07); put('paint:#efe6d2', wbox(4.0, 0.25, 0.2), sx * hw * 0.46, F + 3.55, hd + 0.05); }
  for (const x of [-hw * 0.7, -hw * 0.25, hw * 0.25, hw * 0.7]) win(put, x, 5.0, hd, 1.2, 1.4, 0, true, Math.floor(x + 9));
  labels.push({tex: signTex('FIRE STATION', '#efe6d2', '#9a1a14', 768, 128, 'bold 76px Georgia, serif'), w: 6.6, h: 1.1, p: [0, F + 4.1, hd + 0.13], ry: 0});
  put('paint:#efe6d2', wbox(w + 0.3, 0.35, 0.3), 0, top, 0.0); put('roof:#2a2a2e', wbox(w, 0.2, d), 0, top + 0.25, 0);
  // hose tower at the back corner, a bell on top
  put(B, wbox(3.2, 6.0, 3.2), -hw + 1.6, top + 3.0, -hd + 1.6); put('roof:#2a2a2e', new THREE.ConeGeometry(2.6, 2.2, 4), -hw + 1.6, top + 7.1, -hd + 1.6, PI / 4);
  for (const sx of [-1, 1]) put('wglassD', wbox(0.8, 1.6, 0.04), -hw + 1.6 + sx * 0.6, top + 4.5, -hd + 3.22);
  put('gold', new THREE.SphereGeometry(0.55, 14, 10, 0, 2 * PI, 0, PI * 0.6), -hw + 1.6, top + 6.2, -hd + 1.6);
  for (const sx of [-1, 1]) win(put, sx * (hw - 0.05), 3.0, 0, 1.2, 1.4, sx * PI / 2, true, 2);
  undercarriage(put, w, d);
}
function school(bag: Bag, labels: Label[], S: HouseSpec) {
  const put: Put = (k, g, x, y, z, ry = 0, rx = 0, rz = 0) => bag.add(k, g, x, y, z, ry, rx, rz);
  const w = S.w, d = S.d, hw = w / 2, hd = d / 2, F = 0.5, top = 7.6, B = 'brick:' + S.wall;
  put('stone', wbox(w + 0.2, F, d + 0.2), 0, F / 2, 0); put(B, wbox(w, top - F, d), 0, (F + top) / 2, 0);
  let i = 0; for (const y of [2.3, 5.6]) for (let x = -hw + 1.6; x <= hw - 1.5; x += 2.4) { if (Math.abs(x) < 2.2 && y < 3) continue; win(put, x, y, hd, 1.4, 1.8, 0, (i++ % 3) !== 1, i); }
  // entrance: steps, columns, pediment, the clock
  put('paint:#efe6d2', wbox(4.4, 0.25, 1.6), 0, F + 3.3, hd + 0.8); for (const sx of [-1.8, -0.6, 0.6, 1.8]) put('paint:#efe6d2', new THREE.CylinderGeometry(0.16, 0.18, 2.8, 10), sx, F + 1.9, hd + 1.4);
  put('door:#3a2a1e', wbox(2.0, 2.4, 0.06), 0, F + 1.2, hd + 0.03);
  for (let k = 0; k < 3; k++) put('stone', wbox(4.4, 0.16, 0.4), 0, F - 0.1 - k * 0.15, hd + 1.75 + k * 0.35);
  const tri = new THREE.Shape([new THREE.Vector2(-3, 0), new THREE.Vector2(3, 0), new THREE.Vector2(0, 1.8)]), tg = new THREE.ExtrudeGeometry(tri, {depth: 0.3, bevelEnabled: false});
  put('paint:#efe6d2', tg, 0, top, hd - 0.15);
  labels.push({tex: clockTex(), w: 1.6, h: 1.6, p: [0, top + 0.75, hd + 0.17], ry: 0, geo: new THREE.CircleGeometry(0.62, 28)});
  labels.push({tex: signTex('SCHOOL', '#efe6d2', '#3a2a1e'), w: 3.0, h: 0.6, p: [0, F + 2.95, hd + 0.03], ry: 0});
  put('roof:' + S.roof, hipRoof(w, d, 2.4, 0.4), 0, top, 0);
  put('iron', new THREE.CylinderGeometry(0.05, 0.06, 5, 6), hw - 1, top + 3.6, 0); put('flag', wbox(1.6, 1.0, 0.02), hw - 1 + 0.85, top + 5.5, 0);
  undercarriage(put, w, d);
}
function mansion(bag: Bag, labels: Label[], S: HouseSpec) {
  const put: Put = (k, g, x, y, z, ry = 0, rx = 0, rz = 0) => bag.add(k, g, x, y, z, ry, rx, rz);
  const w = S.w, d = S.d, hw = w / 2, hd = d / 2, F = 0.6, top = 10.2, SID = 'siding:' + S.wall;
  put('stone', wbox(w + 0.3, F, d + 0.3), 0, F / 2, 0); put(SID, wbox(w, top - F, d), 0, (F + top) / 2, 0);
  let i = 0; for (const y of [2.2, 5.5, 8.6]) for (const x of [-hw + 1.6, -hw + 4.2, hw - 4.2, hw - 1.6]) win(put, x, y, hd, 1.3, y > 8 ? 1.4 : 1.9, 0, (i++ % 4) !== 2, i, 'paint:#d8d0c0');
  for (const sx of [-1, 1]) for (const y of [2.2, 5.5, 8.6]) for (const z of [-hd + 2.5, hd - 3]) win(put, sx * (hw - 0.02), y, z, 1.2, 1.7, sx * PI / 2, (i++ % 3) !== 0, i, 'paint:#d8d0c0');
  for (const y of [F + 3.0, F + 6.3]) put('paint:#d8d0c0', wbox(w + 0.2, 0.2, d + 0.2), 0, y, 0);
  // the grand porch with columns and a balcony
  put('deck', wbox(7, 0.2, 2.6), 0, F, hd + 1.3); for (const x of [-3.2, -1.1, 1.1, 3.2]) put('paint:#d8d0c0', new THREE.CylinderGeometry(0.18, 0.2, 3.2, 10), x, F + 1.6, hd + 2.4);
  put('paint:#d8d0c0', wbox(7.4, 0.3, 2.8), 0, F + 3.3, hd + 1.3); put('door:' + S.door, wbox(1.8, 2.6, 0.08), 0, F + 1.3, hd + 0.02);
  for (let k = 0; k < 9; k++) put('iron', wbox(0.05, 0.8, 0.05), -3.4 + k * 0.85, F + 3.85, hd + 2.6);
  put('iron', wbox(7.2, 0.06, 0.06), 0, F + 4.25, hd + 2.6);
  // mansard roof, iron cresting, the corner turret
  put('roof:' + S.roof, hipRoof(w, d, 3.6, 0.5), 0, top, 0); put('iron', wbox(w * 0.3, 0.5, 0.08), 0, top + 3.7, 0);
  const tx = hw - 0.5, tz = hd - 0.5; put(SID, new THREE.CylinderGeometry(2.3, 2.3, top + 2.4, 16), tx, (top + 2.4) / 2, tz);
  for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; win(put, tx + Math.sin(a) * 2.28, 9.6, tz + Math.cos(a) * 2.28, 0.9, 1.6, a, true, k + 2, 'paint:#d8d0c0'); }
  put('roof:' + S.roof, new THREE.ConeGeometry(2.8, 5.4, 16), tx, top + 2.4 + 2.7, tz); put('gold', new THREE.ConeGeometry(0.08, 1.6, 6), tx, top + 2.4 + 6.1, tz);
  labels.length; undercarriage(put, w, d);
}

// ------------------------------------------------------------------ rigs (legs)
const leg = (hip: [number, number], foot: [number, number], H: number, k: number, pole: V3, r: number, broken = false): LegSpec => {
  const dd = Math.hypot(foot[0] - hip[0], foot[1] - hip[1], H), L = dd * k; return {hip, foot, a: L * 0.48 * (broken ? 0.86 : 1), b: L * 0.52 * (broken ? 0.86 : 1), pole, r, broken};
};
export function rigOf(S: HouseSpec): Rig {
  const hw = S.w / 2, hd = S.d / 2;
  if (S.kind === 'mansion') { const H = S.legH ?? 6.5, o: LegSpec[] = [];
    for (const zf of [0.78, 0.28, -0.25, -0.75]) for (const sx of [-1, 1]) o.push(leg([sx * hw * 0.95, zf * hd], [sx * (hw + 7.5), zf * (hd + 6) + zf * 2], H, 1.2, [sx * 0.55, 1.6, zf * 0.4], 0.32));
    return {legs: o, H}; }
  if (S.kind === 'school') { const H = S.legH ?? 3.8, o: LegSpec[] = [];
    for (const zf of [0.75, -0.75]) for (const xf of [-0.82, 0, 0.82]) o.push(leg([xf * hw, zf * hd], [xf * (hw + 0.5), zf * (hd + 0.6)], H, 1.12, [xf * 0.2, 0.15, -1], 0.33));
    // order by side so tripods alternate: (left/right) pairs
    return {legs: [o[0], o[2], o[1], o[4], o[3], o[5]], H}; }
  const H = S.legH ?? (S.kind === 'tiny' ? 2.7 : S.kind === 'fire' ? 4.8 : 3.8), r = S.kind === 'tiny' ? 0.19 : S.kind === 'fire' ? 0.3 : 0.26;
  const fx = hw * 0.78, fz = hd * 0.72, sp = S.kind === 'tiny' ? 0.35 : 0.55;
  const L = (sx: number, sz: number, br = false) => leg([sx * fx, sz * fz], [sx * (fx + sp), sz * (fz + 0.25)], H, 1.12, [sx * 0.35, 0.1, -1], r, br);
  return {legs: [L(-1, 1, !!S.broken), L(1, 1), L(-1, -1), L(1, -1)], H};
}

// ------------------------------------------------------------------ the component
const BODY = new Map<string, THREE.Object3D[]>();
function bodyOf(S: HouseSpec) {
  let o = BODY.get(S.id); if (o) return o;
  const bag = new Bag(), labels: Label[] = [];
  if (S.kind === 'home') home(bag, S); else if (S.kind === 'tiny') tiny(bag, labels, S); else if (S.kind === 'bakery') bakery(bag, labels, S);
  else if (S.kind === 'fire') fire(bag, labels, S); else if (S.kind === 'school') school(bag, labels, S); else mansion(bag, labels, S);
  o = meshesOf(bag, labels, walkMats()); BODY.set(S.id, o); return o;
}
const UP = new THREE.Vector3(0, 1, 0), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion();
const G = {cyl: new THREE.CylinderGeometry(0.82, 1, 1, 12, 1).translate(0, 0.5, 0), knee: new THREE.SphereGeometry(1, 14, 10), band: new THREE.CylinderGeometry(1, 1, 1, 14, 1, true),
  foot: new THREE.CylinderGeometry(0.9, 1.35, 1, 12).translate(0, 0.5, 0), sock: new THREE.BoxGeometry(1, 1, 1), splint: new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)};
/** place a unit (height 1, base at 0, along +y) mesh from A to B with radius r */
function seg(m: THREE.Object3D, A: V3, B: V3, r: number) {
  _a.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]); const l = _a.length(); m.position.set(...A); _q.setFromUnitVectors(UP, _b.copy(_a).normalize()); m.quaternion.copy(_q); m.scale.set(r, l, r);
}
type LegObjs = {thigh: THREE.Mesh; shin: THREE.Mesh; knee: THREE.Mesh; band: THREE.Mesh; foot: THREE.Mesh; sock: THREE.Mesh; extra: THREE.Mesh[]};
export type WalkHouseP = {spec: HouseSpec; move: Move; t: number; ground?: (x: number, z: number) => number; children?: React.ReactNode; shake?: number;
  /** override the pose (e.g. the house falls into the mouth) */ post?: (s: HouseState) => HouseState; hide?: boolean};
export const WalkHouse: React.FC<WalkHouseP> = ({spec, move, t, ground, children, shake = 0, post, hide}) => {
  const o = useMemo(() => {
    const M = walkMats(), body = new THREE.Group(); for (const m of bodyOf(spec)) body.add(m.clone());
    const mk = (g: THREE.BufferGeometry, k: string) => { const m = new THREE.Mesh(g, M(k)); m.castShadow = true; m.receiveShadow = true; return m; };
    const rig = rigOf(spec), legs: LegObjs[] = rig.legs.map((L) => ({thigh: mk(G.cyl, 'legwood'), shin: mk(G.cyl, 'legwood'), knee: mk(G.knee, 'legdark'), band: mk(G.band, 'iron'), foot: mk(G.foot, 'legdark'), sock: mk(G.sock, 'iron'),
      extra: L.broken ? [mk(G.splint, 'plank'), mk(G.splint, 'plank'), mk(G.band, 'rope'), mk(G.band, 'rope'), mk(G.band, 'rope')] : []}));
    const root = new THREE.Group(); root.add(body); for (const L of legs) { root.add(L.thigh, L.shin, L.knee, L.band, L.foot, L.sock, ...L.extra); }
    return {root, body, rig, legs};
  }, [spec]);
  let s = houseState(o.rig, move, t, spec.seed, ground); if (post) s = post(s);
  const sh = shake > 0 ? [Math.sin(t * 61) * 0.06 * shake, Math.sin(t * 47 + 1) * 0.04 * shake] : [0, 0];
  o.root.visible = !hide;
  o.body.position.set(s.x + sh[0], s.y, s.z); o.body.rotation.set(s.rx + sh[1] * 0.3, s.ry, s.rz + sh[0] * 0.2, 'YXZ');
  o.rig.legs.forEach((L, i) => { const g = o.legs[i], H = s.hips[i], K = s.knees[i], F = s.feet[i], r = L.r;
    seg(g.thigh, H, K, r); seg(g.shin, K, F, r * 0.85); g.knee.position.set(...K); g.knee.scale.setScalar(r * 1.3);
    g.band.position.set(H[0] + (K[0] - H[0]) * 0.85, H[1] + (K[1] - H[1]) * 0.85, H[2] + (K[2] - H[2]) * 0.85); g.band.quaternion.copy(g.thigh.quaternion); g.band.scale.set(r * 1.05, 0.16, r * 1.05);
    g.foot.position.set(F[0], F[1] - 0.02, F[2]); g.foot.rotation.set(0, s.ry, 0); g.foot.scale.set(r * 1.25, 0.34, r * 1.25);
    g.sock.position.set(H[0], H[1] + 0.12, H[2]); g.sock.rotation.set(s.rx, s.ry, s.rz, 'YXZ'); g.sock.scale.set(r * 2.6, 0.3, r * 2.6);
    if (g.extra.length) { // the broken leg: two planks splinted along the shin with rope
      const D: V3 = [F[0] - K[0], F[1] - K[1], F[2] - K[2]], q = g.shin.quaternion;
      [-1, 1].forEach((sx, j) => { const e = g.extra[j]; e.quaternion.copy(q); const off = new THREE.Vector3(sx * r * 0.95, 0, 0).applyQuaternion(q);
        e.position.set(K[0] + D[0] * 0.15 + off.x, K[1] + D[1] * 0.15 + off.y, K[2] + D[2] * 0.15 + off.z); e.scale.set(0.07, Math.hypot(...D) * 0.65, 0.16); });
      [0.25, 0.5, 0.72].forEach((u, j) => { const e = g.extra[2 + j]; e.quaternion.copy(q); e.position.set(K[0] + D[0] * u, K[1] + D[1] * u, K[2] + D[2] * u); e.scale.set(r * 1.25, 0.09, r * 1.25); }); }
  });
  return <><primitive object={o.root} />{children && <group position={[s.x + sh[0], s.y, s.z]} rotation={[s.rx, s.ry, s.rz, 'YXZ']}>{children}</group>}</>;
};
export {houseState, rigOf as rig};
