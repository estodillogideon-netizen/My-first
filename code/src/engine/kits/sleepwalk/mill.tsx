// ENGINE kit sleepwalk/mill (2026-12-09, 10_sleepwalk): INSIDE Holloway Mill at night. One huge brick hall (local x 0..64, z -20..20,
// y 0..16; MILL_O = world offset), sawtooth skylights, steel columns + trusses, hanging sodium lamps with light cones and haze.
// Zones (local):
//   TOWN    x 3..27   a life-size copy of the town being built: a strip of street (asphalt, kerbs, a lamp), finished house fronts on
//                     the -z side (one of them is Kai's: cream, green door), stud frames + scaffolding on the +z side
//   SCHOOL  x 29..37, z -19   a brick school front (sign, clock, double doors) ;  KITCHEN x 29..35, z 12..17 (a dressed kitchen on a platform)
//   LINE    x 27..44, z 0     the conveyor (belt, rollers, rails); blank grey bodies ride it into
//   MACHINE x 44..54          the copier: drum with a glowing porthole, rings, pipes to the roof, the DREAM SCAN screen, the scanner EYE on an arm
//   OUT     x 54..63          the platform where the copies step out; rows of copies stand at z 5..18; the real people sleep on cots at z -18..-8
// <MillHall t lamps/> the static hall. <Machine t glow eye beam screen boom/> the copier (animated). Screen text via the `screen` prop.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Bag, wbox, gableRoof, materials} from '../suburb/suburb';
import {kitchenProps} from '../suburb/roomprops';

type V3 = [number, number, number];
const PI = Math.PI;
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
/** where the hall stands in the world (far from the street; it is only ever seen from inside) */
export const MILL_O: V3 = [0, 0, -300];
export const mw = (p: V3): V3 => [p[0] + MILL_O[0], p[1] + MILL_O[1], p[2] + MILL_O[2]];
export const MILL = {L: 64, Wz: 20, H: 16, belt: {x0: 27, x1: 44.5, y: 0.95, w: 1.5}, eye: [49, 10.2, -1.5] as V3, screen: [45.5, 3.4, -6.2] as V3,
  drum: {x0: 44.5, x1: 52.5, y: 4.4, r: 3.0}, out: {x: 55, y: 1.0}, gate: {x: 0.3, z0: -5, z1: 5, h: 8}, lever: [42.0, 0, -5.0] as V3,
  kai: {h: [12.5, 0, 9.0] as V3}};
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
function signTex(lines: string[], bg: string, fg: string, w = 1024, h = 256) {
  const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => { g.font = `900 ${i === 0 ? Math.round(h * 0.42) : Math.round(h * 0.22)}px "Archivo Black", "Arial Black", sans-serif`; g.fillText(l, w / 2, h * (lines.length === 1 ? 0.52 : 0.4 + i * 0.36)); });
  return ctex(c);
}
function glowTex() { const [c, g] = cv(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return ctex(c); }
let _glow: THREE.Texture | null = null; export const GLOW = () => (_glow ??= glowTex());
function coneTex() { const [c, g] = cv(64, 256); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); return ctex(c); }
function hazeTex() { const [c, g] = cv(256, 256), r = R(11); for (let k = 0; k < 40; k++) { const x = r() * 256, y = r() * 256, rr = 30 + r() * 60, gr = g.createRadialGradient(x, y, 0, x, y, rr);
  gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } return ctex(c); }

/** lamp grid (local): sodium pendants over the aisles */
export const MILL_LAMPS: V3[] = (() => { const o: V3[] = []; for (let x = 5; x < 64; x += 9) for (const z of [-12.5, -2.5, 8.5]) o.push([x, 11.2, z]); return o; })();

function buildHall() {
  const bag = new Bag(), {L, Wz, H} = MILL, r = R(77);
  // floor + painted aisles
  bag.add('concrete', wbox(L, 0.2, 2 * Wz), L / 2, -0.1, 0);
  for (const z of [-6.2, 5.8]) bag.add('paintY', wbox(L - 4, 0.012, 0.12), L / 2, 0.006, z);
  for (const z of [-7.0, 6.6]) bag.add('paintY', wbox(L - 4, 0.012, 0.12), L / 2, 0.006, z);
  // walls (brick inside), tall arched windows (night glass), a brick pier between each
  bag.add('brick:#7a3a2c', wbox(L, H, 0.6), L / 2, H / 2, -Wz - 0.3); bag.add('brick:#7a3a2c', wbox(L, H, 0.6), L / 2, H / 2, Wz + 0.3);
  bag.add('brick:#7a3a2c', wbox(0.6, H, 2 * Wz + 1.2), L + 0.3, H / 2, 0);
  for (const [z0, z1] of [[-Wz, MILL.gate.z0], [MILL.gate.z1, Wz]]) bag.add('brick:#7a3a2c', wbox(0.6, H, z1 - z0), -0.3, H / 2, (z0 + z1) / 2);
  bag.add('brick:#7a3a2c', wbox(0.6, H - MILL.gate.h, MILL.gate.z1 - MILL.gate.z0), -0.3, MILL.gate.h + (H - MILL.gate.h) / 2, 0);
  for (let x = 4; x < L; x += 8) for (const z of [-Wz + 0.02, Wz - 0.02]) { bag.add('winNight', wbox(2.4, 6.4, 0.08), x, 7.6, z); bag.add('frame', wbox(2.6, 0.12, 0.2), x, 4.4, z); bag.add('frame', wbox(2.6, 0.12, 0.2), x, 10.8, z);
    for (const xx of [-0.6, 0.6]) bag.add('frame', wbox(0.08, 6.4, 0.16), x + xx, 7.6, z); bag.add('frame', wbox(2.4, 0.08, 0.16), x, 7.6, z); }
  // steel columns + trusses + roof + sawtooth skylights
  for (let x = 8; x < L; x += 8) for (const z of [-11, 11]) { bag.add('steel', wbox(0.36, 12.4, 0.12), x, 6.2, z); bag.add('steel', wbox(0.12, 12.4, 0.36), x, 6.2, z); bag.add('steel', wbox(0.6, 0.3, 0.6), x, 0.15, z); }
  for (let x = 8; x < L; x += 8) { bag.add('steel', wbox(0.3, 0.5, 2 * Wz), x, 12.6, 0); bag.add('steel', wbox(0.2, 0.2, 2 * Wz), x, 14.6, 0);
    for (let k = -5; k < 5; k++) { const z0 = k * 4, z1 = z0 + 4, mid = (z0 + z1) / 2, len = Math.hypot(4, 2), a = Math.atan2(2, 4) * (k % 2 ? 1 : -1);
      bag.add('steel', wbox(0.12, 0.14, len), x, 13.6, mid, a); } }
  for (let x = 4; x < L; x += 8) bag.add('steel', wbox(0.2, 0.3, 2 * Wz), x, 14.8, 0);
  for (let k = 0; k < 8; k++) { const z = -Wz + (k + 0.5) * (2 * Wz / 8); bag.add('roofIn', wbox(L, 0.3, 2 * Wz / 8 - 1.6), L / 2, H + 0.15, z); bag.add('sky', wbox(L, 1.6, 0.1), L / 2, H - 0.6, z + Wz / 8 - 0.8); }
  bag.add('roofIn', wbox(L, 0.4, 2 * Wz + 1), L / 2, H + 1.6, 0);
  // lamp pendants: cord + shade + bulb
  for (const [x, y, z] of MILL_LAMPS) { bag.add('steel', new THREE.CylinderGeometry(0.015, 0.015, H - y, 6), x, (H + y) / 2, z);
    bag.add('shade', new THREE.ConeGeometry(0.55, 0.45, 18, 1, true), x, y, z); bag.add('bulb', new THREE.SphereGeometry(0.16, 12, 8), x, y - 0.18, z); }
  // ---- TOWN: the street strip
  bag.add('asphalt', wbox(24, 0.06, 6), 15, 0.03, 0); bag.add('paintY', wbox(22, 0.01, 0.12), 15, 0.065, 0);
  for (const z of [-3.3, 3.3]) { bag.add('curb', wbox(24, 0.16, 0.25), 15, 0.08, z); bag.add('concrete', wbox(24, 0.14, 2.2), 15, 0.07, z + Math.sign(z) * 1.35); }
  bag.add('metal', new THREE.CylinderGeometry(0.07, 0.1, 4.2, 10), 18, 2.1, -4.6); bag.add('lamp', new THREE.CylinderGeometry(0.16, 0.26, 0.28, 12), 18, 4.05, -4.1);
  // finished house fronts (-z side, facing +z): a box house with a gable roof, door, windows, porch light
  const house = (x: number, w: number, wall: string, roof: string, door: string, floors: number) => { const z = -9.5, d = 4, h = floors === 2 ? 5.6 : 3.2;
    bag.add(wall, wbox(w, h, d), x, h / 2, z); bag.add(roof, gableRoof(w + 0.4, d + 0.6, 1.8, 0.3), x, h, z);
    bag.add('trim', wbox(1.3, 2.4, 0.1), x - w * 0.15, 1.2, z + d / 2 + 0.03); bag.add('door:' + door, wbox(1.05, 2.2, 0.08), x - w * 0.15, 1.12, z + d / 2 + 0.06);
    for (const wx of [-w * 0.36, w * 0.22]) for (let fl = 0; fl < floors; fl++) { if (fl === 0 && wx < 0 && Math.abs(wx + w * 0.15) < 1) continue;
      bag.add('trim', wbox(1.4, 1.5, 0.1), x + wx, 1.75 + fl * 2.6, z + d / 2 + 0.03); bag.add('glass', wbox(1.2, 1.3, 0.08), x + wx, 1.75 + fl * 2.6, z + d / 2 + 0.06); }
    bag.add('stone', wbox(w * 0.5, 0.25, 1.4), x - w * 0.15, 0.12, z + d / 2 + 0.7); };
  house(7, 7.0, 'siding:#9cc6e0', 'roof:#3c6d9e', '#b8382a', 1);
  house(15, 7.6, 'siding:#efe2c4', 'roof:#3a3f4a', '#2f5a4a', 2);     // Kai's house, copied
  house(23, 7.0, 'brick:#b8553f', 'roof:#4a4f5c', '#2f63a8', 2);
  // the +z side: stud frames, half-sided walls, scaffolding, stacked planks
  const frame = (x: number, w: number, h: number, sided: number) => { const z = 9.5, d = 4;
    for (let k = 0; k <= Math.round(w / 0.6); k++) { const xx = x - w / 2 + k * (w / Math.round(w / 0.6)); bag.add('stud', wbox(0.06, h, 0.12), xx, h / 2, z - d / 2); bag.add('stud', wbox(0.06, h, 0.12), xx, h / 2, z + d / 2); }
    for (const zz of [z - d / 2, z + d / 2]) for (const yy of [0.04, h]) bag.add('stud', wbox(w, 0.08, 0.14), x, yy, zz);
    for (let k = 0; k <= 6; k++) { const zz = z - d / 2 + k * d / 6; for (const xx of [x - w / 2, x + w / 2]) bag.add('stud', wbox(0.12, h, 0.06), xx, h / 2, zz); }
    for (let k = 0; k <= Math.round(w / 0.6); k++) { const xx = x - w / 2 + k * (w / Math.round(w / 0.6)); bag.add('stud', wbox(0.05, 0.1, d + 1.2), xx, h + 0.9, z, 0, 0, 0); }
    if (sided > 0) bag.add('siding:#f3b7a6', wbox(w * sided, h * 0.55, 0.06), x - w * (1 - sided) / 2, h * 0.275, z - d / 2 - 0.05);
    // scaffold on the street side
    for (const xx of [x - w / 2 - 0.3, x, x + w / 2 + 0.3]) for (const zz of [z - d / 2 - 1.5, z - d / 2 - 0.4]) bag.add('steel', new THREE.CylinderGeometry(0.04, 0.04, h + 1.5, 8), xx, (h + 1.5) / 2, zz);
    for (const yy of [1.6, 3.4]) { bag.add('stud', wbox(w + 0.9, 0.05, 1.2), x, yy, z - d / 2 - 0.95); bag.add('steel', new THREE.CylinderGeometry(0.03, 0.03, w + 0.9, 6), x, yy + 1.0, z - d / 2 - 1.5, 0, 0, PI / 2); } };
  frame(8, 7, 5.2, 0.7); frame(18.5, 8, 5.2, 0.25);
  for (let k = 0; k < 9; k++) bag.add('stud', wbox(3.6, 0.08, 0.2), 13.2 + (r() - 0.5) * 0.1, 0.06 + k * 0.085, 6.3 + (k % 3) * 0.22);
  // ---- SCHOOL front (x 29..37, against the -z wall, facing +z)
  { const x = 33, z = -17.5; bag.add('brick:#a9483a', wbox(9, 6.4, 3), x, 3.2, z); bag.add('stone', wbox(9.4, 0.5, 3.3), x, 6.6, z); bag.add('schoolSign', wbox(5.6, 1.0, 0.08), x, 5.6, z + 1.55);
    bag.add('trim', wbox(2.6, 2.7, 0.1), x, 1.35, z + 1.53); for (const s of [-1, 1]) bag.add('door:#2f63a8', wbox(1.1, 2.4, 0.08), x + s * 0.6, 1.2, z + 1.58);
    for (const wx of [-3.3, 2.9]) { bag.add('trim', wbox(1.8, 1.8, 0.1), x + wx, 2.6, z + 1.53); bag.add('glass', wbox(1.6, 1.6, 0.08), x + wx, 2.6, z + 1.56); }
    bag.add('clockFace', new THREE.CylinderGeometry(0.55, 0.55, 0.08, 28), x, 7.6, z + 1.2, PI / 2); bag.add('brick:#a9483a', wbox(2, 2, 1), x, 7.6, z + 0.6);
    bag.add('metal', new THREE.CylinderGeometry(0.05, 0.06, 8, 8), x + 6, 4, z + 2.5); }
  // ---- KITCHEN platform (x 28.5..35.5, z 11.5..17.5) — dressed by kitchenProps in MillHall
  bag.add('stone', wbox(7.4, 0.2, 6.6), 32, 0.1, 14.6);
  bag.add('wallK', wbox(7.4, 3.0, 0.12), 32, 1.7, 17.95); bag.add('wallK', wbox(0.12, 3.0, 6.6), 28.3, 1.7, 14.6);
  // ---- LINE: conveyor
  { const {x0, x1, y, w} = MILL.belt, L2 = x1 - x0, cx = (x0 + x1) / 2;
    bag.add('rubber', wbox(L2, 0.12, w), cx, y, 0); for (const s of [-1, 1]) { bag.add('steel', wbox(L2, 0.3, 0.1), cx, y + 0.05, s * (w / 2 + 0.06)); bag.add('rail', wbox(L2, 0.06, 0.06), cx, y + 0.55, s * (w / 2 + 0.3)); }
    for (let x = x0 + 0.5; x < x1; x += 2.2) for (const s of [-1, 1]) { bag.add('steel', wbox(0.1, y, 0.1), x, y / 2, s * (w / 2 - 0.05)); bag.add('rail', wbox(0.05, 0.55, 0.05), x, y + 0.3, s * (w / 2 + 0.3)); }
    for (let x = x0 + 0.2; x < x1; x += 0.5) bag.add('steel', new THREE.CylinderGeometry(0.07, 0.07, w, 10), x, y - 0.1, 0, PI / 2); }
  // ---- OUT platform + steps
  bag.add('steel', wbox(5, MILL.out.y, 5), 55.5, MILL.out.y / 2, 0); bag.add('rail', wbox(5, 0.06, 0.06), 55.5, MILL.out.y + 1.0, -2.5); bag.add('rail', wbox(5, 0.06, 0.06), 55.5, MILL.out.y + 1.0, 2.5);
  for (let k = 0; k < 4; k++) bag.add('steel', wbox(1.2, 0.08, 2.4), 58.6 + k * 0.32, MILL.out.y - (k + 1) * 0.25, 0);
  // ---- cots for the real people (z -18..-9, x 40..62)
  for (let x = 40; x < 63; x += 2.4) for (const z of [-17.2, -14.6, -12.0, -9.4]) { bag.add('cot', wbox(0.8, 0.08, 2.0), x, 0.45, z); for (const dx of [-0.35, 0.35]) for (const dz of [-0.9, 0.9]) bag.add('steel', wbox(0.04, 0.45, 0.04), x + dx, 0.22, z + dz);
    bag.add('pillow', wbox(0.6, 0.1, 0.3), x, 0.54, z - 0.78); }
  // crates + barrels around the walls (dressing)
  for (let k = 0; k < 26; k++) { const x = 2 + r() * 60, z = (r() > 0.5 ? 1 : -1) * (18.6 - r() * 0.6); if (x > 28 && x < 38 && z < 0) continue; if (x > 27 && x < 36 && z > 0) continue;
    if (r() > 0.5) bag.add('crate', wbox(1.1, 1.1, 1.1), x, 0.55, z, r() * 0.3); else bag.add('barrel', new THREE.CylinderGeometry(0.4, 0.4, 1.1, 14), x, 0.55, z); }
  // the gate opening: night outside, the town far below (a painted backdrop just outside)
  bag.add('outside', wbox(0.1, MILL.gate.h, MILL.gate.z1 - MILL.gate.z0 + 2), -4, MILL.gate.h / 2, 0);
  return bag;
}
function townNightTex() {   // what you see out of the gate: the night sky, the woods, the street lights of the town far below
  const [c, g] = cv(512, 512), r = R(3); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#0a1024'); gr.addColorStop(0.55, '#1a2448'); gr.addColorStop(0.62, '#141a30'); gr.addColorStop(1, '#0a0c14');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff'; for (let k = 0; k < 80; k++) g.fillRect(r() * 512, r() * 260, 1.5, 1.5);
  g.fillStyle = '#070a12'; for (let x = 0; x < 512; x += 6) { const h = 20 + r() * 30; g.fillRect(x, 300 - h, 7, h + 220); }
  for (let k = 0; k < 120; k++) { const x = r() * 512, y = 340 + r() * 90; g.fillStyle = r() > 0.4 ? 'rgba(255,200,120,0.9)' : 'rgba(255,170,90,0.7)'; g.fillRect(x, y, 2.2, 2.2); }
  return ctex(c);
}
function hallMats(night = true) {
  const base = materials(night), M: Record<string, THREE.Material> = {}, std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.7, metalness: 0, ...o});
  const X: Record<string, () => THREE.Material> = {
    steel: () => std({color: '#3a3e46', roughness: 0.45, metalness: 0.7}), frame: () => std({color: '#22252a', roughness: 0.5, metalness: 0.6}),
    rail: () => std({color: '#d8b02a', roughness: 0.45, metalness: 0.2}), rubber: () => std({color: '#1a1b1e', roughness: 0.85}),
    roofIn: () => std({color: '#2a2a30', roughness: 0.9}), sky: () => std({color: '#0c1430', emissive: '#22346a', emissiveIntensity: 0.55, roughness: 0.2, fog: false}),
    winNight: () => std({color: '#0c1430', emissive: '#1e2c5a', emissiveIntensity: 0.6, roughness: 0.15, metalness: 0.2}),
    shade: () => std({color: '#2c3a34', roughness: 0.5, metalness: 0.5, side: THREE.DoubleSide}), bulb: () => std({color: '#fff2c8', emissive: '#ffc060', emissiveIntensity: 6, toneMapped: false}),
    stud: () => std({color: '#c8a070', roughness: 0.8}), wallK: () => std({color: '#e8dcc4', roughness: 0.9}), cot: () => std({color: '#6a6e5a', roughness: 0.95}), pillow: () => std({color: '#e8e4dc', roughness: 0.95}),
    crate: () => std({color: '#8a6a44', roughness: 0.85}), barrel: () => std({color: '#4a5a6a', roughness: 0.5, metalness: 0.4}),
    clockFace: () => std({color: '#f4f0e4', roughness: 0.4}),
    schoolSign: () => std({map: signTex(['MAPLE SCHOOL'], '#1e3a6a', '#f4efe2'), roughness: 0.6}),
    outside: () => new THREE.MeshBasicMaterial({map: townNightTex(), fog: false}),
  };
  return (k: string) => (M[k] ??= X[k]?.() ?? base(k));
}

/** the hall (static) + the dressed kitchen + light cones and haze. lamps 0..1 (the lights die in the explosion) */
export const MillHall: React.FC<{t: number; lamps?: number; haze?: number}> = ({t, lamps = 1, haze = 1}) => {
  const o = useMemo(() => {
    const bag = buildHall(), get = hallMats(true), g = new THREE.Group(), bulbs: THREE.MeshStandardMaterial[] = [];
    for (const [key, list] of bag.parts) { const geo = mergeGeometries(list, false); if (!geo) continue; geo.computeBoundingSphere();
      const mat = get(key); if (key === 'bulb') bulbs.push(mat as THREE.MeshStandardMaterial);
      const m = new THREE.Mesh(geo, mat); m.castShadow = !['concrete', 'asphalt', 'paintY', 'roofIn', 'sky', 'outside', 'winNight'].includes(key); m.receiveShadow = true; g.add(m); }
    // the kitchen (roomprops), on the platform, back wall at z 17.9
    const kg = new THREE.Group(); kg.position.set(32, 0.2, 15.7); kg.rotation.y = PI;
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, par?: THREE.Object3D) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.castShadow = q.receiveShadow = true; (par ?? kg).add(q); return q; };
    const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.6, ...p});
    try { kitchenProps({add, std, g: kg, W: 5.2, D: 4.4, H: 2.9, win: {x: -0.9, y0: 0.95, y1: 2.35, w: 1.3}, seats: {back: [0, 0.18, 0], left: [-1.2, 0.9, PI / 2], right: [1.2, 0.9, -PI / 2], front: [0, 1.62, PI]}, seat: 0.46, table: {x: 0, z: 0.9, top: 0.78}}); } catch { /* dressing only */ }
    g.add(kg);
    // light cones under every lamp (additive, soft) + haze sheets
    const coneM = new THREE.MeshBasicMaterial({map: coneTex(), color: '#ffb860', transparent: true, opacity: 0.11, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false});
    for (const [x, y, z] of MILL_LAMPS) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 3.6, y - 0.2, 24, 1, true), coneM); c.position.set(x, y / 2 - 0.1, z); c.renderOrder = 3; g.add(c); }
    const hz = new THREE.MeshBasicMaterial({map: hazeTex(), color: '#c8a070', transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false});
    const hazes: THREE.Mesh[] = []; for (let k = 0; k < 10; k++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(30, 9), hz); p.position.set(6 + k * 6, 5 + (k % 3), (k % 2 ? 1 : -1) * (4 + (k % 4) * 3)); p.rotation.y = PI / 2 + (k % 3 - 1) * 0.4; p.renderOrder = 4; hazes.push(p); g.add(p); }
    g.position.set(...MILL_O); return {g, bulbs, coneM, hz, hazes};
  }, []);
  for (const b of o.bulbs) b.emissiveIntensity = 6 * lamps; o.coneM.opacity = 0.11 * lamps; (o.hz as THREE.MeshBasicMaterial).opacity = 0.22 * haze;
  o.hazes.forEach((p, k) => { p.position.x = 6 + k * 6 + Math.sin(t * 0.13 + k) * 1.5; });
  return <><primitive object={o.g} />
    {/* real light: a few sodium lamps over the zones the shots use + the machine glow is in <Machine> */}
    {[[9, -2.5], [18, 8.5], [27, -2.5], [36, 8.5], [36, -12.5], [54, -12.5], [54, 8.5], [18, -12.5]].map(([x, z], i) =>
      <pointLight key={i} position={mw([x, 10.6, z])} intensity={70 * lamps} distance={24} decay={1.3} color="#ffb868" />)}
  </>;
};

// ---------------------------------------------------------------- the machine
function screenTex(lines: string[], col: string, t: number, wave: number) {
  const [c, g] = cv(512, 300); g.fillStyle = '#04100c'; g.fillRect(0, 0, 512, 300);
  g.strokeStyle = 'rgba(90,255,200,0.08)'; for (let y = 0; y < 300; y += 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => { g.font = `900 ${i === 0 ? 40 : 66}px "Archivo Black", "Arial Black", monospace`; g.fillText(l, 256, 46 + i * 86); });
  if (wave > 0) { g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); for (let x = 20; x < 492; x += 3) { const y = 250 + wave * 26 * Math.sin(x * 0.06 + t * 9) * Math.sin(x * 0.013 + t * 2); x === 20 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  else { g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.moveTo(20, 250); g.lineTo(492, 250); g.stroke(); }
  g.strokeStyle = col; g.lineWidth = 6; g.strokeRect(6, 6, 500, 288); return ctex(c);
}
export type MachineP = {t: number; glow?: number; /** eye aim: world point it looks at */ aim?: V3; beam?: number; screen?: {lines: string[]; col?: string; wave?: number}; boom?: number; alarm?: number};
export const Machine: React.FC<MachineP> = ({t, glow = 1, aim, beam = 0, screen = {lines: ['DREAM SCAN', 'READY'], wave: 0.4}, boom = 0, alarm = 0}) => {
  const o = useMemo(() => {
    const g = new THREE.Group(), {x0, x1, y, r} = MILL.drum, L = x1 - x0, cx = (x0 + x1) / 2;
    const steel = new THREE.MeshStandardMaterial({color: '#4a5058', roughness: 0.4, metalness: 0.75}), dark = new THREE.MeshStandardMaterial({color: '#2a2d33', roughness: 0.5, metalness: 0.6});
    const copper = new THREE.MeshStandardMaterial({color: '#b0703a', roughness: 0.35, metalness: 0.8}), ringM = new THREE.MeshStandardMaterial({color: '#103a3a', emissive: '#40ffd8', emissiveIntensity: 2.2, roughness: 0.3});
    const portM = new THREE.MeshStandardMaterial({color: '#0a2a2a', emissive: '#7affe8', emissiveIntensity: 1.6, roughness: 0.1, metalness: 0.2});
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, yy: number, z: number, rx = 0, ry = 0, rz = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, yy, z); q.rotation.set(rx, ry, rz); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
    add(new THREE.BoxGeometry(L + 2, 1.2, 8.5), dark, cx, 0.6, 0);
    add(new THREE.CylinderGeometry(r, r, L, 40), steel, cx, y, 0, 0, 0, PI / 2);
    for (let k = 0; k <= 4; k++) add(new THREE.TorusGeometry(r + 0.05, 0.12, 10, 48), k % 2 ? ringM : dark, x0 + k * L / 4, y, 0, 0, PI / 2, 0);
    for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(r * 0.9, r * 0.9, 0.5, 40), dark, cx + s * (L / 2 + 0.2), y, 0, 0, 0, PI / 2); }
    add(new THREE.CircleGeometry(1.1, 40), portM, cx, y + 0.2, -r - 0.02, 0, PI, 0); add(new THREE.TorusGeometry(1.15, 0.12, 10, 40), copper, cx, y + 0.2, -r - 0.05);
    // the mouth where the belt goes in (x0 side) and comes out (x1 side): glowing slots
    for (const xx of [x0 - 0.46, x1 + 0.46]) add(new THREE.BoxGeometry(0.08, 1.1, 2.0), portM, xx, 1.7, 0);
    add(new THREE.BoxGeometry(2.4, 3.0, 3.2), dark, x0 - 1.2, 2.7, 0);   // the feeder hood over the belt end
    // pipes to the roof
    for (const [px, pz, pr] of [[x0 + 1, 2.2, 0.35], [cx - 1.6, 2.9, 0.45], [x1 - 1, 1.8, 0.3], [cx + 1.5, 2.6, 0.25]] as [number, number, number][]) {
      add(new THREE.CylinderGeometry(pr, pr, 16 - y - r * 0.6, 16), copper, px, (16 + y + r * 0.6) / 2, pz); add(new THREE.TorusGeometry(pr + 0.06, 0.06, 8, 20), dark, px, y + r * 0.9, pz, PI / 2); }
    // gauges + lights on the front
    const lights: THREE.MeshStandardMaterial[] = [];
    for (let k = 0; k < 6; k++) { const m = new THREE.MeshStandardMaterial({color: '#401010', emissive: '#ff3020', emissiveIntensity: 0, roughness: 0.3}); lights.push(m); add(new THREE.SphereGeometry(0.16, 12, 8), m, x0 + 0.8 + k * 1.3, 1.45, -4.3); }
    for (let k = 0; k < 3; k++) { add(new THREE.CylinderGeometry(0.35, 0.35, 0.1, 24), new THREE.MeshStandardMaterial({color: '#f4f0e4', roughness: 0.4}), x0 + 1.5 + k * 2.2, 2.4, -3.05, PI / 2); }
    // screen on a stand
    const scrM = new THREE.MeshBasicMaterial({toneMapped: false}); const [sx, sy, sz] = MILL.screen;
    add(new THREE.BoxGeometry(4.4, 2.8, 0.25), dark, sx, sy, sz + 0.15); add(new THREE.PlaneGeometry(4.1, 2.45), scrM, sx, sy, sz, 0, PI, 0).castShadow = false;
    add(new THREE.BoxGeometry(0.2, sy - 1.4, 0.2), dark, sx, (sy - 1.4) / 2, sz + 0.3);
    // the EYE: arm from the drum top + a head with a lens (pivot at MILL.eye)
    const [ex, ey, ez] = MILL.eye; add(new THREE.CylinderGeometry(0.22, 0.3, ey - y - r + 0.6, 12), dark, ex, (ey + y + r) / 2 - 0.3, ez);
    const eye = new THREE.Group(); eye.position.set(ex, ey, ez); g.add(eye);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.85, 1.6, 24), steel); head.rotation.x = PI / 2; head.castShadow = true; eye.add(head);
    const lensM = new THREE.MeshStandardMaterial({color: '#0a2a2a', emissive: '#7affe8', emissiveIntensity: 3, roughness: 0.05});
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.55, 32), lensM); lens.position.z = 0.81; eye.add(lens);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.08, 8, 32), copper); ring.position.z = 0.8; eye.add(ring);
    const beamM = new THREE.MeshBasicMaterial({map: coneTex(), color: '#7affe8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false});
    const beamG = new THREE.CylinderGeometry(0.5, 2.6, 1, 32, 1, true); beamG.translate(0, -0.5, 0); beamG.rotateX(-PI / 2);   // along +z, length 1 (scaled)
    const beamMesh = new THREE.Mesh(beamG, beamM); beamMesh.position.z = 0.8; beamMesh.renderOrder = 5; eye.add(beamMesh);
    // explosion: a flash sphere + sparks
    const flashM = new THREE.MeshBasicMaterial({map: GLOW(), color: '#ffd8a0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false});
    const flash = new THREE.Sprite(flashM as unknown as THREE.SpriteMaterial); flash.position.set(cx, y, -1); flash.scale.set(1, 1, 1); g.add(flash);
    const N = 260, sp = new Float32Array(N * 3), rr = R(9), vel: V3[] = []; for (let k = 0; k < N; k++) { const a = rr() * PI * 2, e = rr() * 1.3 - 0.2, v = 5 + rr() * 11; vel.push([Math.cos(a) * Math.cos(e) * v, Math.sin(e) * v + 3, Math.sin(a) * Math.cos(e) * v]); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const sparkM = new THREE.PointsMaterial({map: GLOW(), color: '#ffc870', size: 0.35, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false});
    const sparks = new THREE.Points(sg, sparkM); sparks.frustumCulled = false; g.add(sparks);
    const glowL = new THREE.PointLight('#5affd8', 0, 22, 1.4); glowL.position.set(cx, y, -5); g.add(glowL);
    const beamL = new THREE.SpotLight('#7affe8', 0, 40, 0.18, 0.6, 1.2); beamL.position.set(0, 0, 0.9); eye.add(beamL); const bt = new THREE.Object3D(); bt.position.set(0, 0, 10); eye.add(bt); beamL.target = bt;
    const boomL = new THREE.PointLight('#ffb060', 0, 50, 1.2); boomL.position.set(cx, y + 1, -4); g.add(boomL);
    g.position.set(...MILL_O); return {g, ringM, portM, lights, scrM, eye, lensM, beamM, beamMesh, flash, flashM, sparks, sp, vel, sparkM, glowL, beamL, boomL, lastKey: ''};
  }, []);
  const red = alarm > 0 || beam > 0.5;
  o.ringM.emissive.set(red ? '#ff4030' : '#40ffd8'); o.ringM.emissiveIntensity = 2.2 * glow * (alarm > 0 ? 0.6 + 0.4 * Math.sin(t * 14) : 1) * (1 - boom * 0.9);
  o.portM.emissive.set(red ? '#ff7a60' : '#7affe8'); o.portM.emissiveIntensity = 1.6 * glow * (1 - boom * 0.9) * (1 + 0.15 * Math.sin(t * 3));
  o.lensM.emissive.set(beam > 0 || alarm > 0 ? '#ff4a3a' : '#7affe8'); o.lensM.emissiveIntensity = 3 * glow * (1 - boom);
  o.lights.forEach((m, k) => { m.emissiveIntensity = alarm > 0 ? (Math.sin(t * 10 + k * 1.1) > 0 ? 3 : 0.2) : (k % 2 ? 1.2 : 0.3) * glow; });
  o.glowL.color.set(red ? '#ff5040' : '#5affd8'); o.glowL.intensity = 40 * glow * (1 - boom);
  // eye aim
  if (aim) { const e = new THREE.Vector3(...mw(MILL.eye)), a = new THREE.Vector3(...aim); const d = a.sub(e); o.eye.rotation.set(-Math.atan2(d.y, Math.hypot(d.x, d.z)), Math.atan2(d.x, d.z), 0, 'YXZ');
    o.beamMesh.scale.set(1, 1, Math.max(0.1, new THREE.Vector3(...aim).distanceTo(e) - 0.8)); }
  o.beamM.opacity = 0.32 * beam * (0.85 + 0.15 * Math.sin(t * 23)); o.beamL.intensity = 260 * beam;
  // screen
  const sc = {col: '#5affc8', wave: 0.4, ...screen}, key = sc.lines.join('|') + sc.col + (sc.wave ? Math.floor(t * 15) : 0);
  if (key !== o.lastKey) { o.scrM.map?.dispose(); o.scrM.map = screenTex(sc.lines, sc.col, t, sc.wave ?? 0); o.scrM.needsUpdate = true; o.lastKey = key; }
  // explosion
  const b = Math.max(0, boom); o.flashM.opacity = b > 0 ? Math.max(0, 1 - b * 1.4) : 0; const fs = 4 + b * 26; o.flash.scale.set(fs, fs, 1);
  o.sparkM.opacity = b > 0 ? Math.max(0, 1 - b * 0.8) : 0; const {x0, x1, y} = MILL.drum, cx = (x0 + x1) / 2, tt = b * 2.2;
  for (let k = 0; k < o.vel.length; k++) { const v = o.vel[k]; o.sp[k * 3] = cx + v[0] * tt; o.sp[k * 3 + 1] = Math.max(0.05, y + v[1] * tt - 4.9 * tt * tt); o.sp[k * 3 + 2] = -1 + v[2] * tt; }
  (o.sparks.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  o.boomL.intensity = b > 0 ? 900 * Math.max(0, 1 - b * 1.2) : 0;
  return <primitive object={o.g} />;
};
/** a big lever on a post (c_stop): pull 0..1 */
export const Lever: React.FC<{pull: number}> = ({pull}) => {
  const p = mw(MILL.lever);
  return <group position={p}>
    <mesh position={[0, 0.6, 0]} castShadow><boxGeometry args={[0.5, 1.2, 0.5]} /><meshStandardMaterial color="#3a3e46" metalness={0.6} roughness={0.45} /></mesh>
    <mesh position={[0, 1.22, -0.26]}><boxGeometry args={[0.3, 0.16, 0.02]} /><meshStandardMaterial color="#d8b02a" /></mesh>
    <group position={[0, 1.2, 0]} rotation-z={0.7 - pull * 1.4}><mesh position={[0, 0.45, 0]} castShadow><cylinderGeometry args={[0.04, 0.04, 0.9, 10]} /><meshStandardMaterial color="#9a9ea6" metalness={0.8} roughness={0.3} /></mesh>
      <mesh position={[0, 0.92, 0]} castShadow><sphereGeometry args={[0.11, 14, 10]} /><meshStandardMaterial color="#d02a20" roughness={0.35} /></mesh></group>
  </group>;
};
/** the countdown board on the wall over the machine (f_last): NIGHTS LEFT n */
export const NightsBoard: React.FC<{n: number; glow?: number}> = ({n, glow = 1}) => {
  const tex = useMemo(() => { const [c, g] = cv(600, 360); g.fillStyle = '#1a0a08'; g.fillRect(0, 0, 600, 360); g.fillStyle = '#ff5a3a'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 64px "Archivo Black", "Arial Black", sans-serif'; g.fillText('NIGHTS LEFT', 300, 72); g.font = '900 210px "Archivo Black", "Arial Black", sans-serif'; g.fillText(`${n}`, 300, 238);
    g.strokeStyle = '#ff5a3a'; g.lineWidth = 8; g.strokeRect(14, 14, 572, 332); return ctex(c); }, [n]);
  const p = mw([44, 12.4, -19.6]);
  return <group position={p}><mesh position={[0, 0, -0.08]}><boxGeometry args={[6.4, 4.0, 0.2]} /><meshStandardMaterial color="#202226" metalness={0.5} roughness={0.5} /></mesh>
    <mesh position={[0, 0, 0.03]}><planeGeometry args={[6.0, 3.6]} /><meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color(glow, glow, glow)} /></mesh></group>;
};
