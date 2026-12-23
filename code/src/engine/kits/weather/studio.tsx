// ENGINE kit weather/studio (2026-12-22, 23_weather): the CHANNEL 4 NEWS studio (a separate set at STU = [6000, 0, 0]).
// Looking down -z from the cameras: the curved blue NEWS DESK with the 4 logo (two anchor chairs), behind it a wide LED backdrop of
// Sunny Shores' skyline over the lake; to camera-left the WEATHER WALL (a 6 m screen whose picture changes per forecast); a glossy
// dark floor with a big inlaid 4; a lighting grid with fresnel lamps overhead; three pedestal TV cameras (red tally lights, a teleprompter
// glass on the centre one); an ON AIR sign; black curtains round the sides. Everything you need for live TV going very wrong.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {std, glowM, mat, Bx, Cy} from '../searchhistory/rooms';
type V3 = [number, number, number];
const PI = Math.PI;
export const STU: V3 = [6000, 0, 0];
export const sAt = (x: number, y: number, z: number): V3 => [STU[0] + x, y, STU[2] + z];
/** studio places (local metres) */
export const SP = {desk: [0, 0, -3.2] as V3, garyDesk: [-0.62, 0.14, -4.25] as V3, britDesk: [0.62, 0.14, -4.25] as V3, deskY: 1.08, deskZ: -3.7, garySeat: [-1.1, 0, -4.0] as V3, britSeat: [1.1, 0, -4.0] as V3, wall: [-6.4, 0, -5.4] as V3, wallRy: 0.55, wallW: 6, wallH: 3.4, wallY: 2.3,
  garyWall: [-4.9, 0, -3.9] as V3, cams: [[-3.6, 0, 5.2], [0, 0, 6.0], [3.6, 0, 5.2]] as V3[], prompter: [0, 1.55, 5.5] as V3, back: -7.6};
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const TX = new Map<string, THREE.Texture>();
const tex = (k: string, f: () => HTMLCanvasElement) => { if (!TX.has(k)) TX.set(k, ctex(f())); return TX.get(k)!; };

// ------------------------------------------------------------------ the weather wall pictures
export type Screen = 'logo' | 'tsunami' | 'sunny' | 'nippy' | 'flurry' | 'hail' | 'shower' | 'quake' | 'heart' | 'end' | 'breaking' | 'perfect' | 'yes' | 'snow4th';
function drawSun(g: CanvasRenderingContext2D, x: number, y: number, r: number) { g.fillStyle = '#ffd030'; for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI; g.beginPath(); g.moveTo(x + Math.cos(a - 0.12) * r * 1.15, y + Math.sin(a - 0.12) * r * 1.15); g.lineTo(x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6); g.lineTo(x + Math.cos(a + 0.12) * r * 1.15, y + Math.sin(a + 0.12) * r * 1.15); g.fill(); }
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r); gr.addColorStop(0, '#fff6a0'); gr.addColorStop(1, '#ffb800'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function drawCloud(g: CanvasRenderingContext2D, x: number, y: number, s: number, col = '#f4f8ff') { g.fillStyle = col; for (const [dx, dy, r] of [[-0.6, 0.1, 0.45], [0, -0.2, 0.6], [0.6, 0.1, 0.45], [0.2, 0.25, 0.4], [-0.25, 0.25, 0.4]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, 7); g.fill(); } }
function drawFlake(g: CanvasRenderingContext2D, x: number, y: number, s: number) { g.strokeStyle = '#ffffff'; g.lineWidth = s * 0.12; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { const a = k / 3 * PI; g.beginPath(); g.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s); g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); g.stroke();
  for (const e of [-1, 1]) { const bx = x + e * Math.cos(a) * s * 0.6, by = y + e * Math.sin(a) * s * 0.6; for (const f of [-1, 1]) { g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a + e * f * 0.0 + (e > 0 ? 0 : PI) + f * 0.7) * s * 0.35, by + Math.sin(a + (e > 0 ? 0 : PI) + f * 0.7) * s * 0.35); g.stroke(); } } } }
/** the map of Sunny Shores (lake on the right, the town, roads) under every forecast */
function mapBase(g: CanvasRenderingContext2D, W: number, H: number) {
  const sea = g.createLinearGradient(0, 0, W, H); sea.addColorStop(0, '#5aa8d8'); sea.addColorStop(1, '#2a6aa8'); g.fillStyle = sea; g.fillRect(0, 0, W, H);
  g.fillStyle = '#7ab85a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W * 0.66, 0); g.bezierCurveTo(W * 0.62, H * 0.3, W * 0.72, H * 0.55, W * 0.64, H); g.lineTo(0, H); g.fill();
  g.fillStyle = '#9ac86a'; for (let k = 0; k < 16; k++) { g.beginPath(); g.arc((k * 197) % (W * 0.6), (k * 113) % H, 40 + (k % 5) * 12, 0, 7); g.fill(); }
  g.strokeStyle = '#f4f0e4'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, H * 0.55); g.lineTo(W * 0.64, H * 0.55); g.stroke(); g.lineWidth = 3; for (const x of [0.2, 0.35, 0.5]) { g.beginPath(); g.moveTo(W * x, H * 0.1); g.lineTo(W * x, H * 0.95); g.stroke(); }
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(W * 0.42, H * 0.55, 10, 0, 7); g.fill(); g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillStyle = '#1a2a3a'; g.fillText('SUNNY SHORES', W * 0.42, H * 0.55 - 22);
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.font = 'italic bold 26px Arial'; g.fillText('LAKE', W * 0.82, H * 0.5);
}
function screenTex(kind: Screen) { const W = 1536, H = 870, [c, g] = cv(W, H);
  const bar = (title: string, temp: string, col = '#c8261e') => { g.fillStyle = 'rgba(10,20,50,0.85)'; g.fillRect(0, H - 150, W, 150); g.fillStyle = col; g.fillRect(0, H - 150, 22, 150);
    g.fillStyle = '#ffffff'; g.font = 'bold 74px Arial'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(title, 60, H - 75); g.textAlign = 'right'; g.font = 'bold 96px Arial'; g.fillStyle = '#ffd040'; g.fillText(temp, W - 50, H - 75);
    g.fillStyle = '#1a3a8a'; g.fillRect(W - 300, 20, 280, 90); g.fillStyle = '#fff'; g.beginPath(); g.arc(W - 250, 65, 36, 0, 7); g.fill(); g.fillStyle = '#c8261e'; g.font = 'bold 60px Arial'; g.textAlign = 'center'; g.fillText('4', W - 250, 70); g.fillStyle = '#fff'; g.font = 'bold 36px Arial'; g.fillText('WEATHER', W - 125, 68); };
  if (kind === 'logo' || kind === 'breaking') { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, kind === 'logo' ? '#1a3a9a' : '#8a0a0a'); gr.addColorStop(1, kind === 'logo' ? '#0a1a4a' : '#2a0000'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let k = 0; k < 18; k++) { g.strokeStyle = `rgba(255,255,255,${0.04 + (k % 3) * 0.02})`; g.lineWidth = 30; g.beginPath(); g.arc(W * 0.3, H * 0.5, 120 + k * 60, 0, 7); g.stroke(); }
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(W * 0.3, H * 0.5, 190, 0, 7); g.fill(); g.fillStyle = '#c8261e'; g.font = 'bold 300px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('4', W * 0.3, H * 0.52);
    g.fillStyle = '#ffffff'; g.font = 'bold 130px Arial'; g.textAlign = 'left'; g.fillText(kind === 'logo' ? 'NEWS' : 'BREAKING', W * 0.48, H * 0.42); g.font = 'bold 70px Arial'; g.fillStyle = '#ffd040'; g.fillText(kind === 'logo' ? 'SUNNY SHORES' : 'LIVE: STUDIO TAKEN OVER', W * 0.48, H * 0.62);
    return ctex(c); }
  if (kind === 'end') { g.fillStyle = '#2a0000'; g.fillRect(0, 0, W, H); const gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.6); gr.addColorStop(0, '#c81a0a'); gr.addColorStop(1, '#2a0000'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = '#ffffff'; g.font = 'bold 120px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TONIGHT', W / 2, 160); g.font = 'bold 230px Arial'; g.fillStyle = '#ffd040'; g.fillText('100%', W / 2, 380);
    g.fillStyle = '#ffffff'; g.font = 'bold 92px Arial'; g.fillText('CHANCE OF', W / 2, 540); g.font = 'bold 110px Arial'; g.fillText('THE END OF THE WORLD', W / 2, 690); return ctex(c); }
  if (kind === 'heart') { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ff8ab8'); gr.addColorStop(1, '#c83a7a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = '#ffffff'; g.beginPath(); const x = W / 2, y = H / 2 - 40, s = 260; g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.6, y - s * 1.2, x, y - s * 0.4); g.bezierCurveTo(x + s * 0.6, y - s * 1.2, x + s * 1.6, y - s * 0.2, x, y + s * 0.9); g.fill();
    bar('100% CHANCE OF LOVE', '98°', '#ff4a8a'); return ctex(c); }
  if (kind === 'yes') { g.fillStyle = '#0a1030'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.font = 'bold 380px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('YES', W / 2, H / 2); return ctex(c); }
  mapBase(g, W, H);
  if (kind === 'tsunami') { g.fillStyle = 'rgba(20,60,160,0.5)'; g.fillRect(W * 0.3, 0, W * 0.7, H - 150); for (let k = 0; k < 3; k++) { g.strokeStyle = '#ffffff'; g.lineWidth = 18; g.beginPath(); const y = 200 + k * 160; g.moveTo(W * 0.35, y); for (let x = W * 0.35; x < W * 0.95; x += 40) g.lineTo(x, y + Math.sin(x * 0.02) * 30); g.stroke(); }
    bar('TSUNAMI WARNING', '!!!', '#ff3a1a'); }
  if (kind === 'sunny' || kind === 'perfect') { drawSun(g, W * 0.3, 280, 110); drawSun(g, W * 0.75, 220, 70); bar(kind === 'perfect' ? 'PERFECT. FOREVER.' : 'SUNNY & PERFECT', '78°', '#ffb020');
    if (kind === 'perfect') { g.fillStyle = 'rgba(255,255,255,0.9)'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; ['MON', 'TUE', 'WED', 'THU', 'FRI'].forEach((d, i) => g.fillText(d + ' 78°', 180 + i * 260, 560)); } }
  if (kind === 'nippy') { drawCloud(g, W * 0.3, 260, 130); for (let k = 0; k < 7; k++) drawFlake(g, 200 + k * 170, 470 + (k % 2) * 80, 34); bar('A LITTLE NIPPY', '31°', '#3a9ae8'); }
  if (kind === 'flurry') { drawCloud(g, W * 0.45, 230, 150); for (let k = 0; k < 9; k++) drawFlake(g, 160 + k * 140, 450 + (k % 3) * 60, 28); bar('A FEW FLURRIES', '33°', '#3a9ae8'); }
  if (kind === 'hail') { drawCloud(g, W * 0.4, 230, 150, '#c8ccd8'); g.fillStyle = '#ffffff'; for (let k = 0; k < 30; k++) { g.beginPath(); g.arc(150 + (k * 97) % (W * 0.7), 400 + (k * 53) % 260, 12, 0, 7); g.fill(); } bar('HAIL', '45°', '#8a9ab8'); }
  if (kind === 'shower') { drawCloud(g, W * 0.25, 230, 120, '#d8dce8'); drawCloud(g, W * 0.6, 280, 100, '#d8dce8'); g.strokeStyle = '#3a8ae8'; g.lineWidth = 8; for (let k = 0; k < 40; k++) { const x = 100 + (k * 71) % (W * 0.8), y = 380 + (k * 37) % 260; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 14, y + 40); g.stroke(); } bar('SCATTERED SHOWERS', '64°', '#3a8ae8'); }
  if (kind === 'quake') { g.strokeStyle = '#2a1a0a'; g.lineWidth = 14; g.beginPath(); g.moveTo(W * 0.1, H * 0.3); for (let k = 0; k < 10; k++) g.lineTo(W * (0.1 + k * 0.06), H * (0.3 + (k % 2 ? 0.12 : -0.05) + k * 0.03)); g.stroke(); bar('...SHAKY WEEKEND?', '72°', '#c8761e'); }
  if (kind === 'snow4th') { for (let k = 0; k < 40; k++) drawFlake(g, (k * 131) % W, (k * 79) % (H - 160), 22); bar('4TH OF JULY: BLIZZARD', '-12°', '#3a9ae8'); }
  return ctex(c); }
export const screenMat = (kind: Screen) => mat('wscreen:' + kind, () => new THREE.MeshStandardMaterial({map: tex('screen:' + kind, () => screenTex(kind).image as HTMLCanvasElement), emissive: '#ffffff', emissiveMap: tex('screen:' + kind, () => screenTex(kind).image as HTMLCanvasElement), emissiveIntensity: 0.95, roughness: 0.4}));

// ------------------------------------------------------------------ textures
function skylineTex() { const W = 2048, H = 640, [c, g] = cv(W, H), gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1a2a6a'); gr.addColorStop(0.55, '#c86a8a'); gr.addColorStop(0.78, '#f8b878'); gr.addColorStop(1, '#2a3a6a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  let s = 5; const r = () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
  g.fillStyle = '#ffd890'; g.beginPath(); g.arc(W * 0.72, H * 0.6, 60, 0, 7); g.fill();
  g.fillStyle = '#1a1e3a'; g.beginPath(); g.moveTo(0, H * 0.66); for (let x = 0; x <= W; x += 64) g.lineTo(x, H * (0.6 + 0.05 * Math.sin(x * 0.004))); g.lineTo(W, H); g.lineTo(0, H); g.fill();
  for (let x = 20; x < W * 0.62; x += 40 + r() * 50) { const h = 60 + r() * 150, w = 30 + r() * 50; g.fillStyle = '#20264a'; g.fillRect(x, H * 0.7 - h, w, h + 40); g.fillStyle = 'rgba(255,220,140,0.85)'; for (let y = H * 0.7 - h + 10; y < H * 0.7; y += 16) for (let xx = x + 5; xx < x + w - 6; xx += 12) if (r() < 0.45) g.fillRect(xx, y, 6, 8); }
  g.fillStyle = 'rgba(255,200,150,0.35)'; g.fillRect(W * 0.62, H * 0.72, W * 0.38, H * 0.04); g.fillStyle = '#c8261e'; g.fillRect(W * 0.48, H * 0.18, 8, H * 0.52); return c; }
function floorTex() { const S = 1024, [c, g] = cv(S, S); g.fillStyle = '#34466e'; g.fillRect(0, 0, S, S); g.strokeStyle = 'rgba(150,185,255,0.45)'; g.lineWidth = 3; for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(k * S / 8, 0); g.lineTo(k * S / 8, S); g.stroke(); g.beginPath(); g.moveTo(0, k * S / 8); g.lineTo(S, k * S / 8); g.stroke(); }
  g.strokeStyle = 'rgba(80,140,255,0.55)'; g.lineWidth = 16; g.beginPath(); g.arc(S / 2, S / 2, 300, 0, 7); g.stroke(); g.fillStyle = 'rgba(80,140,255,0.35)'; g.font = 'bold 420px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('4', S / 2, S / 2 + 20); return c; }
function deskTex() { const W = 1024, H = 256, [c, g] = cv(W, H), gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a5ad8'); gr.addColorStop(1, '#0e2a7a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,0.12)'; for (let k = 0; k < 10; k++) g.fillRect(k * 110, 0, 40, H); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(W / 2 - 150, H / 2, 80, 0, 7); g.fill(); g.fillStyle = '#c8261e'; g.font = 'bold 130px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('4', W / 2 - 150, H / 2 + 6);
  g.fillStyle = '#ffffff'; g.font = 'bold 96px Arial'; g.textAlign = 'left'; g.fillText('NEWS', W / 2 - 40, H / 2 + 6); g.fillStyle = '#9ac8ff'; g.fillRect(0, H - 14, W, 6); return c; }
function onAirTex() { const [c, g] = cv(512, 160); g.fillStyle = '#c8100a'; g.fillRect(0, 0, 512, 160); g.fillStyle = '#ffffff'; g.font = 'bold 100px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ON AIR', 256, 84); return c; }
/** teleprompter text (white on black, mirrored back by the glass, so drawn normally here) */
function promptTex(kind: 'end' | 'news') { const [c, g] = cv(1024, 640); g.fillStyle = '#05060a'; g.fillRect(0, 0, 1024, 640); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = 'bold 76px Arial';
  const L = kind === 'end' ? ['TONIGHT:', 'ONE HUNDRED PERCENT', 'CHANCE OF', 'THE END OF THE WORLD.'] : ['GOOD EVENING,', 'SUNNY SHORES!', "HERE'S YOUR", 'FORECAST...']; L.forEach((s, i) => { g.fillStyle = kind === 'end' && i === 3 ? '#ff4a3a' : '#ffffff'; g.fillText(s, 512, 150 + i * 120); });
  g.fillStyle = '#ffd040'; g.beginPath(); g.moveTo(40, 300); g.lineTo(80, 330); g.lineTo(40, 360); g.fill(); return c; }
export const promptMat = (kind: 'end' | 'news') => mat('prompt:' + kind, () => new THREE.MeshBasicMaterial({map: tex('prompt:' + kind, () => promptTex(kind)), toneMapped: false}));

// ------------------------------------------------------------------ pieces
/** the desk top: a ring segment (outer 3.52, inner 2.95) facing the cameras, 0.06 thick */
let _dtg: THREE.BufferGeometry | null = null;
const deskTopGeo = () => (_dtg ??= (() => { const sh = new THREE.Shape(), a0 = -PI / 2 - 0.52, a1 = -PI / 2 + 0.52;
  sh.absarc(0, 0, 3.52, a0, a1, false); sh.absarc(0, 0, 2.95, a1, a0, true); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, {depth: 0.06, bevelEnabled: false, curveSegments: 40}); g.rotateX(-PI / 2); return g; })());
const M = {
  floor: () => mat('stuFloor', () => { const t = ctex(floorTex()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.4, 1.4); return new THREE.MeshPhysicalMaterial({map: t, roughness: 0.18, metalness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.12}); }),
  desk: () => mat('stuDesk', () => new THREE.MeshStandardMaterial({map: tex('desk', deskTex), roughness: 0.25, metalness: 0.2, emissive: '#ffffff', emissiveMap: tex('desk', deskTex), emissiveIntensity: 0.18})),
  deskTop: () => mat('stuDeskTop', () => new THREE.MeshPhysicalMaterial({color: '#f4f6fa', roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05})),
  sky: () => mat('stuSky', () => new THREE.MeshStandardMaterial({map: tex('sky', skylineTex), emissive: '#ffffff', emissiveMap: tex('sky', skylineTex), emissiveIntensity: 0.85, roughness: 0.6})),
  curtain: () => mat('stuCurtain', () => new THREE.MeshStandardMaterial({color: '#2c3a78', roughness: 0.92})),
  truss: () => std('#2a2c32', 0.4, 0.7), lens: () => glowM('#fff6e0', 2.4), cam: () => std('#1e2024', 0.45, 0.5), camGrey: () => std('#5a5e66', 0.4, 0.6), tally: () => glowM('#ff2010', 3),
  glass: () => mat('stuGlass', () => new THREE.MeshPhysicalMaterial({color: '#9aa8b8', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.25})),
  onAir: () => mat('stuOnAir', () => new THREE.MeshStandardMaterial({map: tex('onair', onAirTex), emissive: '#ffffff', emissiveMap: tex('onair', onAirTex), emissiveIntensity: 1.6})),
  chair: () => std('#1a1c22', 0.5, 0.2), chairSeat: () => std('#2a2e3a', 0.6), frame: () => std('#0c0e12', 0.35, 0.6),
};
/** one LED panel of the backdrop: its slice of the skyline */
const skyPanel = (i: number) => mat('stuSkyP' + i, () => { const t = tex('sky', skylineTex).clone(); t.needsUpdate = true; t.repeat.set(1 / 9, 1); t.offset.set(i / 9, 0);
  return new THREE.MeshStandardMaterial({map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.85, roughness: 0.6}); });
/** a pedestal TV camera facing -z (its local frame) with a lit red tally; prompter = a hood + angled glass showing text */
const TvCam: React.FC<{p: V3; ry?: number; prompter?: 'end' | 'news' | null; tally?: boolean}> = ({p, ry = 0, prompter = null, tally = true}) => <group position={p} rotation-y={ry}>
  <Cy r={0.45} r2={0.35} h={0.12} p={[0, 0.06, 0]} m={M.camGrey()} seg={20} /><Cy r={0.08} h={1.2} p={[0, 0.7, 0]} m={M.camGrey()} />
  {[0, 1, 2].map((k) => <Bx key={k} s={[0.06, 0.06, 0.55]} p={[Math.sin(k * 2.1) * 0.28, 0.08, Math.cos(k * 2.1) * 0.28]} ry={k * 2.1} m={M.cam()} />)}
  <Bx s={[0.34, 0.34, 0.7]} p={[0, 1.45, 0]} m={M.cam()} /><Cy r={0.11} h={0.4} p={[0, 1.45, -0.5]} rx={PI / 2} m={M.cam()} /><Cy r={0.09} h={0.02} p={[0, 1.45, -0.71]} rx={PI / 2} m={M.frame()} />
  <Bx s={[0.22, 0.16, 0.2]} p={[0.05, 1.7, 0.2]} m={M.frame()} />{tally && <Bx s={[0.06, 0.03, 0.03]} p={[0, 1.65, -0.36]} m={M.tally()} />}
  {[-1, 1].map((s) => <Cy key={s} r={0.02} h={0.6} p={[s * 0.25, 1.32, 0.55]} rx={1.2} m={M.camGrey()} />)}
  {prompter && <><Bx s={[0.7, 0.55, 0.06]} p={[0, 1.5, -0.95]} m={M.frame()} cast={false} />
    <mesh position={[0, 1.5, -0.99]} rotation-y={PI} material={promptMat(prompter)}><planeGeometry args={[0.6, 0.38]} /></mesh>
    <mesh position={[0, 1.5, -1.0]} material={M.glass()}><planeGeometry args={[0.62, 0.42]} /></mesh></>}
</group>;
/** an anchor chair (tall back, chrome base) */
const Chair: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => <group position={p} rotation-y={ry}><Cy r={0.32} h={0.04} p={[0, 0.02, 0]} m={M.camGrey()} seg={5} /><Cy r={0.04} h={0.55} p={[0, 0.3, 0]} m={M.camGrey()} />
  <Bx s={[0.56, 0.1, 0.52]} p={[0, 0.62, 0]} m={M.chairSeat()} /><Bx s={[0.54, 0.7, 0.08]} p={[0, 1.0, 0.24]} m={M.chair()} /></group>;

/** a soft key spot aimed at a point (its target lives in the scene, inside the studio group, so it aims in studio space) */
const KeySpot: React.FC<{p: [number, number, number]; at: [number, number, number]}> = ({p, at}) => {
  const t = useMemo(() => new THREE.Object3D(), []);
  return <><primitive object={t} position={at} /><spotLight position={p} target={t} angle={0.5} penumbra={0.9} intensity={18} distance={14} decay={1.3} color="#fff2e4" /></>;
};
/** the studio. screen = what the weather wall shows; prompter = text on the centre camera; onAir = the sign lit; sky = the backdrop lit */
export const Studio: React.FC<{screen?: Screen; prompter?: 'end' | 'news' | null; onAir?: boolean; chairs?: boolean}> = ({screen = 'logo', prompter = 'news', onAir = true, chairs = false}) => {
  const fl = useMemo(() => M.floor(), []), W = 26, D = 20;
  return <group position={STU}>
    <mesh rotation-x={-PI / 2} position={[0, 0, 0]} material={fl} receiveShadow><planeGeometry args={[W, D]} /></mesh>
    <Bx s={[W, 0.1, D]} p={[0, 7.5, 0]} m={M.curtain()} cast={false} />
    {/* curtains: sides + behind the cameras (folds) */}
    {[-1, 1].map((s) => <group key={s}>{Array.from({length: 22}, (_, i) => <Bx key={i} s={[0.3, 7.5, 0.95]} p={[s * (W / 2 - 0.2 - (i % 2) * 0.12), 3.75, -D / 2 + 0.5 + i * 0.9]} m={M.curtain()} cast={false} />)}</group>)}
    {Array.from({length: 28}, (_, i) => <Bx key={i} s={[0.95, 7.5, 0.3]} p={[-W / 2 + 0.5 + i * 0.93, 3.75, D / 2 - 0.2 - (i % 2) * 0.12]} m={M.curtain()} cast={false} />)}
    {/* the LED backdrop (curved), its black frame, the sky screen */}
    {Array.from({length: 9}, (_, i) => { const a = (i - 4) * 0.13, r = 12, x = Math.sin(a) * r, z = SP.back + (1 - Math.cos(a)) * r * 0.9;
      return <group key={i} position={[x, 0, z]} rotation-y={-a}><mesh position={[0, 3.3, 0]} material={skyPanel(i)}><planeGeometry args={[1.58, 4.6]} /></mesh><Bx s={[1.6, 0.25, 0.2]} p={[0, 0.9, -0.05]} m={M.frame()} /><Bx s={[1.6, 0.25, 0.2]} p={[0, 5.7, -0.05]} m={M.frame()} /></group>; })}
    {/* news desk: a curved front panel (logo), the white top, the riser */}
    <group position={SP.desk}><Bx s={[6.8, 0.14, 3.6]} p={[0, 0.07, -0.6]} m={M.chair()} />
      <mesh position={[0, 0.6, -3.65]} material={M.desk()} castShadow receiveShadow><cylinderGeometry args={[3.45, 3.35, 0.92, 48, 1, true, -0.5, 1.0]} /></mesh>
      <mesh position={[0, 1.02, -3.65]} geometry={deskTopGeo()} material={M.deskTop()} castShadow receiveShadow />
      <mesh position={[0, 0.16, -3.65]} geometry={deskTopGeo()} material={M.frame()} />
      {[-0.62, 0.62].map((x) => <group key={x}><Bx s={[0.3, 0.008, 0.22]} p={[x * 1.05, 1.085, -0.48]} ry={x * -0.15} m={std('#f4f4f0', 0.8)} /><Bx s={[0.34, 0.012, 0.24]} p={[x * 1.45, 1.087, -0.42]} ry={x * 0.2} m={M.frame()} /></group>)}
      {/* a glowing strip along the top edge of the front panel */}
      <mesh position={[0, 0.98, -3.65]} material={glowM('#5a9aff', 1.6)}><cylinderGeometry args={[3.462, 3.462, 0.03, 48, 1, true, -0.5, 1.0]} /></mesh></group>
    {chairs && <><Chair p={SP.garySeat} ry={PI} /><Chair p={SP.britSeat} ry={PI} /></>}
    {/* the weather wall */}
    <group position={SP.wall} rotation-y={SP.wallRy}><mesh position={[0, SP.wallY, 0]} material={screenMat(screen)}><planeGeometry args={[SP.wallW, SP.wallH]} /></mesh>
      <Bx s={[SP.wallW + 0.3, SP.wallH + 0.3, 0.2]} p={[0, SP.wallY, -0.12]} m={M.frame()} /><Bx s={[1.5, 0.6, 0.6]} p={[0, 0.3, -0.2]} m={M.frame()} /></group>
    {/* lighting grid + fresnels */}
    {[-4, 0, 4].map((z) => <Bx key={z} s={[W - 2, 0.25, 0.25]} p={[0, 6.4, z]} m={M.truss()} cast={false} />)}
    {[-8, -4, 0, 4, 8].map((x) => [-4, 0, 4].map((z) => <group key={x + ',' + z} position={[x, 6.1, z]} rotation-x={z > 0 ? -0.6 : 0.6}><Cy r={0.22} r2={0.18} h={0.5} p={[0, 0, 0]} m={M.truss()} /><mesh position={[0, -0.26, 0]} rotation-x={PI / 2} material={M.lens()}><circleGeometry args={[0.17, 16]} /></mesh></group>))}
    <pointLight position={[0, 5.5, 2]} intensity={24} distance={24} decay={1.3} color="#fff4e8" /><pointLight position={[-5, 5, -2]} intensity={13} distance={16} decay={1.3} color="#e8f0ff" />
    <pointLight position={[4, 5, -3]} intensity={16} distance={16} decay={1.3} color="#fff0e0" /><pointLight position={[0, 3.2, -6.4]} intensity={9} distance={10} decay={1.5} color="#ff9ab8" />
    {/* key + fill on the weather-wall spot (Gary's face), a cool back rim, and light on the curtains so nothing goes black */}
    <KeySpot p={[SP.garyWall[0] + 2.6, 4.2, SP.garyWall[2] + 3.4]} at={[SP.garyWall[0], 1.6, SP.garyWall[2]]} />
    <pointLight position={[SP.garyWall[0] - 2.2, 2.2, SP.garyWall[2] + 2.4]} intensity={4} distance={8} decay={1.4} color="#e8f0ff" />
    <pointLight position={[SP.garyWall[0] - 0.6, 3.6, SP.garyWall[2] - 1.4]} intensity={7} distance={6} decay={1.5} color="#bcd4ff" />
    {[-1, 1].map((s) => <pointLight key={'c' + s} position={[s * 9, 4.5, 0]} intensity={14} distance={14} decay={1.3} color="#9ab4ff" />)}
    <pointLight position={[0, 4.5, 7.5]} intensity={14} distance={14} decay={1.3} color="#9ab4ff" />
    {/* LED strips round the floor edge */}
    {[-1, 1].map((s) => <mesh key={'l' + s} position={[s * (W / 2 - 0.9), 0.03, 0]} material={glowM('#5a9aff', 2.2)}><boxGeometry args={[0.06, 0.04, D - 2]} /></mesh>)}
    <mesh position={[0, 0.03, D / 2 - 0.9]} material={glowM('#5a9aff', 2.2)}><boxGeometry args={[W - 2, 0.04, 0.06]} /></mesh>
    {/* cameras */}
    {SP.cams.map((p, i) => <TvCam key={i} p={p} ry={i === 0 ? -0.35 : i === 2 ? 0.35 : 0} prompter={i === 1 ? prompter : null} tally={i === 1} />)}
    {/* ON AIR sign over the back-left curtain */}
    <group position={[-9.5, 5.6, -6]} rotation-y={0.5}><Bx s={[1.6, 0.55, 0.12]} p={[0, 0, -0.07]} m={M.frame()} /><mesh material={onAir ? M.onAir() : M.frame()}><planeGeometry args={[1.5, 0.47]} /></mesh></group>
    {/* floor monitors, cable runs */}
    {[[-2.6, 4.0], [2.6, 4.0]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Bx s={[0.7, 0.5, 0.3]} p={[0, 0.25, 0]} ry={i ? -0.3 : 0.3} m={M.frame()} /></group>)}
  </group>;
};
