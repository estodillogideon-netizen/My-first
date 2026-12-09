// ENGINE kit bustown/bus (2026-12-09, 11_bus): a realistic, old, rusted conventional SCHOOL BUS (12.2 m) with lights off.
// Local frame: +x = forward, y up, origin on the ground under the middle of the body; right side (the entry door) = -z, driver = +z.
// The body is built from panels so the windows are REAL openings (fogged glass): kids inside can press their hands on the glass.
// Props: door 0..1 (the folding door opens), roll (m driven: wheels turn), tail 0..1 (red tail lights), inside 0..1 (dim ceiling lights),
// aisle = interior length in metres (10.2 = the real bus; more = the impossible bus that holds 200 kids: inside shots only),
// shell = draw the outside body (false for shots from deep inside the stretched aisle).
// busW(p, ry, local) -> world. Seats: SEATS(aisle) = local seat points. WIN_X = window centres (both sides).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {pjPerson, type CrowdP} from '../../chars/crowd';

export type V3 = [number, number, number];
const PI = Math.PI;
const R = (s: number) => { s = Math.abs(s) || 1; return () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647); };
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

export const BUS = {rear: -5.6, front: 4.6, nose: 6.25, hw: 1.225, floor: 0.95, belt: 1.72, winTop: 2.55, roof: 2.95, crown: 3.18, door: [3.55, 4.35] as [number, number], wheelR: 0.5, axleF: 5.0, axleR: -2.7};
/** window centres along x (both sides) */
export const WIN_X = Array.from({length: 9}, (_, i) => -4.95 + i * 0.95);
export const WIN = {w: 0.8, y0: 1.78, y1: 2.5};
/** local -> world */
export const busW = (p: V3, ry: number, L: V3): V3 => { const c = Math.cos(ry), s = Math.sin(ry); return [p[0] + L[0] * c + L[2] * s, p[1] + L[1], p[2] - L[0] * s + L[2] * c]; };
/** seat rows (local): bench centres on both sides, from the front row back to the end of the aisle */
export const SEAT_PITCH = 0.86;
export const seatRows = (aisle = 10.2) => { const o: {x: number; z: number}[] = []; for (let x = BUS.front - 1.45; x > BUS.front - aisle + 0.4; x -= SEAT_PITCH) for (const z of [-0.66, 0.66]) o.push({x, z}); return o; };

// ------------------------------------------------------------------ the kids at the windows
/** a kid's hand pressed flat (palm in the local x/y plane, fingers up, thickness along z), ~0.15 m tall */
function handGeo() {
  const parts: THREE.BufferGeometry[] = [];
  const palm = new RoundedBoxGeometry(0.075, 0.08, 0.014, 2, 0.006); parts.push(palm);
  [[-0.027, 0.058], [-0.009, 0.064], [0.009, 0.062], [0.027, 0.052]].forEach(([x, L], i) => { const f = new THREE.CapsuleGeometry(0.0085, L - 0.017, 3, 6); f.translate(x, 0.04 + L / 2, 0); f.rotateZ((i - 1.5) * 0.06); parts.push(f); });
  const th = new THREE.CapsuleGeometry(0.009, 0.035, 3, 6); th.rotateZ(0.95); th.translate(0.05, 0.005, 0); parts.push(th);
  return mergeGeometries(parts.map((g) => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); return q; }), false)!;
}
/** kids standing on the seats behind every window (local): x, y (feet), side (+1 driver / -1 door), scale; and their hands on the glass */
export type BusKid = {x: number; y: number; side: 1 | -1; s: number; seed: number};
export const BUS_KIDS: BusKid[] = (() => { const r = R(4242), o: BusKid[] = [];
  for (const side of [1, -1] as const) WIN_X.forEach((x) => { const n = 1 + (r() < 0.55 ? 1 : 0); for (let k = 0; k < n; k++) o.push({x: x + (n > 1 ? (k - 0.5) * 0.34 : (r() - 0.5) * 0.15), y: BUS.floor + 0.47, side, s: 0.6 + r() * 0.08, seed: Math.floor(r() * 1e6)}); });
  return o.filter((k) => !(k.side < 0 && k.x > BUS.door[0] - 0.4)); })();
export type BusHand = {x: number; y: number; side: 1 | -1; rz: number; s: number; t0: number};
export const BUS_HANDS: BusHand[] = (() => { const r = R(777), o: BusHand[] = [];
  for (const side of [1, -1] as const) WIN_X.forEach((x) => { if (side < 0 && x > BUS.door[0] - 0.4) return; const n = 3 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) o.push({x: x + (r() - 0.5) * (WIN.w - 0.18), y: WIN.y0 + 0.12 + r() * (WIN.y1 - WIN.y0 - 0.3), side, rz: (r() - 0.5) * 0.7, s: 0.85 + r() * 0.3, t0: r()}); });
  return o; })();
/** the 200 kids in the impossible long bus (world): on every seat + standing in the aisle from xFrom back, all facing the front (local +x) */
export function aisleKids(p: V3, ry: number, aisle: number, xFrom = 0.4): CrowdP[] {
  const o: CrowdP[] = [], face = Math.atan2(Math.cos(ry), -Math.sin(ry)), r = R(31); let i = 0;
  for (const s of seatRows(aisle)) { if (s.x > xFrom) continue; for (const z of [s.z * 0.72, s.z * 1.3]) o.push(pjPerson(7000 + i++, busW(p, ry, [s.x + 0.05, BUS.floor + 0.47, z]), face + (r() - 0.5) * 0.5, {gait: 'stand', s: 0.58 + r() * 0.1, eyes: 1}));
    if (r() < 0.75) o.push(pjPerson(7000 + i++, busW(p, ry, [s.x - 0.3, BUS.floor + 0.02, (r() - 0.5) * 0.3]), face + (r() - 0.5) * 0.4, {gait: 'stand', s: 0.66 + r() * 0.12, eyes: 1})); }
  return o;
}
/** the kids as instanced crowd people (world), facing out of their window */
export function busKids(p: V3, ry: number, eyes = 1, skip: (k: BusKid) => boolean = () => false): CrowdP[] {
  return BUS_KIDS.filter((k) => !skip(k)).map((k, i) => pjPerson(9000 + k.seed % 977, busW(p, ry, [k.x, k.y, k.side * 0.95]), ry + (k.side > 0 ? 0 : PI), {gait: 'stand', s: k.s, eyes, id: 9000 + i}));
}

// ------------------------------------------------------------------ textures
function sideTex(flip: boolean) {
  const W = 2048, H = 200, [c, g] = cv(W, H), r = R(flip ? 7 : 3);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#b07a18'); gr.addColorStop(0.7, '#9e6c14'); gr.addColorStop(1, '#5e3e10'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // panel seams + rivet lines
  g.strokeStyle = 'rgba(60,40,10,0.35)'; g.lineWidth = 2; for (let x = 0; x < W; x += 160) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  g.fillStyle = 'rgba(70,50,20,0.5)'; for (let x = 6; x < W; x += 12) { g.fillRect(x, 8, 3, 3); g.fillRect(x, H - 14, 3, 3); }
  // lettering
  g.save();   // (box faces are not mirrored: the lettering reads correctly on both sides without flipping)
  g.fillStyle = '#16140f'; g.font = '900 64px "Arial Black", "Archivo Black", sans-serif'; g.textAlign = 'center'; { const tw = g.measureText('PINE HOLLOW SCHOOL DIST.').width, k = Math.min(1, W * 0.62 / tw); g.font = `900 ${Math.floor(64 * k)}px "Arial Black", "Archivo Black", sans-serif`; } g.fillText('PINE HOLLOW SCHOOL DIST.', W * 0.47, 92);
  g.font = '900 54px "Arial Black", sans-serif'; g.fillText('13', W * 0.9, 92); g.restore();
  // grime: dirt from the bottom, rust streaks under rivets, scratches, rust blooms round the wheel arches
  const dg = g.createLinearGradient(0, H * 0.5, 0, H); dg.addColorStop(0, 'rgba(50,35,15,0)'); dg.addColorStop(1, 'rgba(50,35,15,0.55)'); g.fillStyle = dg; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 70; k++) { const x = r() * W, y = r() * H * 0.4, L = 20 + r() * 90; const sg = g.createLinearGradient(x, y, x, y + L); sg.addColorStop(0, 'rgba(120,55,20,0.5)'); sg.addColorStop(1, 'rgba(120,55,20,0)'); g.fillStyle = sg; g.fillRect(x, y, 3 + r() * 4, L); }
  for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(110,50,20,${0.2 + r() * 0.4})`; g.beginPath(); g.ellipse(r() * W, H * (0.6 + r() * 0.4), 6 + r() * 26, 4 + r() * 12, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(240,220,170,0.25)'; g.lineWidth = 1; for (let k = 0; k < 30; k++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + r() * 60, y + (r() - 0.5) * 10); g.stroke(); }
  // wheel arches (dark, rusted rims)
  for (const ax of [BUS.axleR]) { const u = flip ? (ax - BUS.rear) / (BUS.front - BUS.rear) : 1 - (ax - BUS.rear) / (BUS.front - BUS.rear); const cx = u * W;
    g.fillStyle = '#1a140e'; g.beginPath(); g.ellipse(cx, H + 10, 70, 95, 0, PI, 2 * PI); g.fill(); g.strokeStyle = 'rgba(120,60,20,0.8)'; g.lineWidth = 8; g.stroke(); }
  return ctex(c);
}
function signTex(txt: string, w = 512, h = 96) { const [c, g] = cv(w, h); g.fillStyle = '#a87616'; g.fillRect(0, 0, w, h); g.fillStyle = '#121010'; g.font = `900 ${h * 0.62}px "Arial Black", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 3);
  g.fillStyle = 'rgba(60,40,10,0.3)'; for (let k = 0; k < 20; k++) g.fillRect(Math.random() * w, Math.random() * h, 6, 2); return ctex(c); }
function stopTex() { const [c, g] = cv(256, 256); g.fillStyle = '#b81e1e'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = PI / 8 + k * PI / 4; g.lineTo(128 + 124 * Math.cos(a), 128 + 124 * Math.sin(a)); } g.fill();
  g.strokeStyle = '#f0f0f0'; g.lineWidth = 8; g.stroke(); g.fillStyle = '#f4f4f4'; g.font = '900 78px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STOP', 128, 132); return ctex(c); }
/** fogged glass: condensation, drips, a few wiped streaks */
function fogTex(seed: number) { const [c, g] = cv(256, 256), r = R(seed); g.fillStyle = 'rgba(176,186,198,0.86)'; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 220; k++) { g.fillStyle = `rgba(230,236,240,${0.1 + r() * 0.2})`; g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 3, 0, 7); g.fill(); }
  for (let k = 0; k < 9; k++) { const x = r() * 256, y = r() * 120; g.clearRect(x, y, 2 + r() * 2, 60 + r() * 120); }
  return ctex(c); }

// ------------------------------------------------------------------ the bus
export type BusP = {p: V3; ry: number; door?: number; roll?: number; tail?: number; inside?: number; aisle?: number; shell?: boolean; t?: number; shake?: number; /** 0..1: the kids' hands on the glass (each one presses in at its own moment) */ hands?: number; /** a door-side window (index) whose glass is wiped almost clear: a face behind it reads */ clear?: number};
export const SchoolBus: React.FC<BusP> = ({p, ry, door = 0, roll = 0, tail = 0, inside = 0, aisle = 10.2, shell = true, t = 0, shake = 0, hands = 0, clear = -1}) => {
  const o = useMemo(() => {
    const g = new THREE.Group(), M = (c: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.6, metalness: 0.1, ...o});
    const yellow = M('#a87616', {roughness: 0.7, metalness: 0.12}), black = M('#141414', {roughness: 0.5}), chrome = M('#8a8e94', {roughness: 0.25, metalness: 0.85}), rubber = M('#151515', {roughness: 0.9}), rust = M('#7a4a22', {roughness: 0.9});
    const sideR = new THREE.MeshStandardMaterial({map: sideTex(false), roughness: 0.7, metalness: 0.1}), sideL = new THREE.MeshStandardMaterial({map: sideTex(true), roughness: 0.7, metalness: 0.1});
    const glass = (seed: number) => new THREE.MeshPhysicalMaterial({map: fogTex(seed), color: '#aab4be', roughness: 0.5, metalness: 0.0, transparent: true, opacity: 0.9, depthWrite: false});
    const wiped = new THREE.MeshPhysicalMaterial({map: fogTex(99), color: '#aab4be', roughness: 0.3, metalness: 0.0, transparent: true, opacity: 0.28, depthWrite: false});
    const glassClear = new THREE.MeshPhysicalMaterial({color: '#4a5560', roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.35, depthWrite: false});
    const tailM = M('#5a0a0a', {emissive: '#ff2010', emissiveIntensity: 0, roughness: 0.3}), inLamp = M('#e8e8e0', {emissive: '#dfe6ff', emissiveIntensity: 0, roughness: 0.4});
    const seatM = M('#2f4a3a', {roughness: 0.55}), floorM = M('#1c1c1e', {roughness: 0.9}), wallIn = M('#c8c4b8', {roughness: 0.8}), ceilM = M('#77736a', {roughness: 0.9});
    const add = (geo: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x: number, y: number, z: number, par: THREE.Object3D = g, cast = true) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = cast; q.receiveShadow = true; par.add(q); return q; };
    const B = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
    const {rear, front, nose, hw, floor, belt, winTop, roof, crown} = BUS, L = front - rear, cx = (front + rear) / 2;
    const shellG = new THREE.Group(); g.add(shellG);
    // lower side panels (textured), black rub rails, the skirt
    const lower = (sgn: number) => { add(B(L, belt - floor + 0.2, 0.05), [yellow, yellow, yellow, yellow, sgn > 0 ? sideL : yellow, sgn < 0 ? sideR : yellow], cx, (belt + floor - 0.2) / 2, sgn * hw, shellG);
      for (const y of [1.05, 1.42, belt - 0.02]) add(B(L + 0.02, 0.07, 0.07), black, cx, y, sgn * (hw + 0.02), shellG); add(B(L, 0.18, 0.06), black, cx, floor - 0.25, sgn * (hw - 0.02), shellG); };
    lower(-1); lower(1);
    // window band: pillars between the windows + the strip above
    for (const sgn of [-1, 1]) { const xs = [rear, ...WIN_X.flatMap((x) => [x - WIN.w / 2, x + WIN.w / 2]), front];
      for (let i = 0; i + 1 < xs.length; i += 2) { const a = xs[i], b = xs[i + 1]; if (b - a < 0.01) continue; if (sgn < 0 && a < BUS.door[1] && b > BUS.door[0]) { /* door gap */ if (BUS.door[0] - a > 0.02) add(B(BUS.door[0] - a, winTop - belt, 0.05), yellow, (a + BUS.door[0]) / 2, (belt + winTop) / 2, sgn * hw, shellG); continue; }
        add(B(b - a, winTop - belt, 0.05), yellow, (a + b) / 2, (belt + winTop) / 2, sgn * hw, shellG); }
      add(B(L, roof - winTop, 0.05), yellow, cx, (winTop + roof) / 2, sgn * hw, shellG);
      WIN_X.forEach((x, i) => { add(new THREE.PlaneGeometry(WIN.w, WIN.y1 - WIN.y0), (sgn < 0 && i === clear ? wiped : glass(i * 2 + (sgn > 0 ? 1 : 0) + 11)), x, (WIN.y0 + WIN.y1) / 2, sgn * (hw + 0.03), shellG, false).rotation.y = sgn > 0 ? 0 : PI;
        add(B(WIN.w + 0.06, 0.05, 0.06), chrome, x, WIN.y0 - 0.02, sgn * (hw + 0.02), shellG); add(B(WIN.w + 0.06, 0.04, 0.06), chrome, x, (WIN.y0 + WIN.y1) / 2 + 0.06, sgn * (hw + 0.02), shellG); }); }
    // the door (right front): two folding glass leaves + a black frame; the step well
    const doorG = new THREE.Group(); doorG.position.set(BUS.door[0], floor - 0.55, -hw); shellG.add(doorG);
    const leaves = [0, 1].map((k) => { const pv = new THREE.Group(); pv.position.set(k === 0 ? 0 : BUS.door[1] - BUS.door[0], 0, 0); doorG.add(pv);
      const lf = new THREE.Group(); pv.add(lf); const w = (BUS.door[1] - BUS.door[0]) / 2, sx = k === 0 ? 1 : -1;
      const H = winTop - floor + 0.55;   // a thin black frame (stiles, rails, a kick panel) round two glass lights
      for (const ex of [0.025, w - 0.025]) add(B(0.05, H, 0.04), black, sx * ex, H / 2, 0, lf);
      for (const y of [0.025, 0.55, H * 0.55, H - 0.025]) add(B(w, 0.05, 0.04), black, sx * w / 2, y, 0, lf);
      add(B(w - 0.06, 0.5, 0.03), black, sx * w / 2, 0.29, 0, lf);
      add(new THREE.PlaneGeometry(w - 0.1, H - 0.62), glassClear, sx * w / 2, 0.58 + (H - 0.62) / 2, -0.03, lf, false).rotation.y = PI;
      return pv; });
    add(B(BUS.door[1] - BUS.door[0], 0.06, 0.6), rubber, (BUS.door[0] + BUS.door[1]) / 2, floor - 0.55, -hw + 0.3, shellG); add(B(BUS.door[1] - BUS.door[0], 0.06, 0.45), rubber, (BUS.door[0] + BUS.door[1]) / 2, floor - 0.25, -hw + 0.4, shellG);
    // roof: a curved crown (a squashed half cylinder) + 4 warning lights per end, the roof hatch
    { const c = new THREE.CylinderGeometry(1, 1, L, 28, 1, false, 0, PI); c.rotateZ(PI / 2); /* theta 0..PI: after the turn the half-dome is on TOP, full width */ c.scale(1, (crown - roof) / 1, hw); add(c, yellow, cx, roof, 0, shellG); }
    for (const [x, sgn] of [[front - 0.12, 1], [rear + 0.12, -1]] as [number, number][]) for (const z of [-0.85, -0.45, 0.45, 0.85]) add(new THREE.CylinderGeometry(0.09, 0.1, 0.12, 12), Math.abs(z) > 0.6 ? M('#5a3a0a', {roughness: 0.3}) : M('#4a0a0a', {roughness: 0.3}), x, roof + 0.02, z, shellG).rotation.z = sgn * PI / 2;
    add(B(0.8, 0.08, 0.8), M('#b88a20'), cx - 1, crown + 0.02, 0, shellG);
    // front wall with the windshield, the SCHOOL BUS sign; rear wall with the emergency door + window, tail lights, sign
    for (const sgnX of [1, -1]) { const x = sgnX > 0 ? front : rear;
      add(B(0.05, winTop - floor + 0.2, 0.25), yellow, x, (winTop + floor - 0.2) / 2, hw - 0.12, shellG); add(B(0.05, winTop - floor + 0.2, 0.25), yellow, x, (winTop + floor - 0.2) / 2, -hw + 0.12, shellG);
      add(B(0.05, roof - winTop + 0.25, 2 * hw), yellow, x, (winTop + roof) / 2 - 0.1, 0, shellG); add(B(0.05, belt - floor + 0.2, 2 * hw), yellow, x, (belt + floor - 0.2) / 2, 0, shellG);
      add(B(0.03, 0.32, 1.5), new THREE.MeshStandardMaterial({map: signTex('SCHOOL BUS'), roughness: 0.5}), x + sgnX * 0.04, roof - 0.12, 0, shellG).rotation.y = sgnX > 0 ? 0 : PI; }
    for (const z of [-0.55, 0.55]) add(new THREE.PlaneGeometry(1.0, winTop - belt + 0.15), glassClear, front + 0.035, (belt + winTop) / 2 + 0.05, z, shellG, false).rotation.y = PI / 2;
    add(B(0.06, winTop - belt + 0.2, 0.08), black, front + 0.02, (belt + winTop) / 2, 0, shellG);
    add(new THREE.PlaneGeometry(1.3, winTop - belt + 0.05), glassClear, rear - 0.035, (belt + winTop) / 2 + 0.05, 0, shellG, false).rotation.y = -PI / 2;
    add(B(0.06, 0.05, 1.5), black, rear - 0.03, belt - 0.02, 0, shellG); add(B(0.06, 1.9, 0.05), black, rear - 0.03, floor + 0.7, 0.66, shellG); add(B(0.06, 1.9, 0.05), black, rear - 0.03, floor + 0.7, -0.66, shellG);
    const tails = [-0.95, 0.95].map((z) => add(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 14), tailM, rear - 0.04, 1.3, z, shellG)); tails.forEach((q) => (q.rotation.z = PI / 2));
    add(B(0.18, 0.2, 2 * hw + 0.1), black, rear - 0.1, 0.7, 0, shellG);
    // the hood (engine), fenders, grille, headlights (off), bumper, crossview mirrors, the stop arm
    { const h = new RoundedBoxGeometry(nose - front, 1.15, 1.9, 2, 0.07); add(h, yellow, (front + nose) / 2, 1.32, 0, shellG); add(B(nose - front - 0.2, 0.04, 0.05), black, (front + nose) / 2, 1.9, 0.0, shellG); }
    for (const sgn of [-1, 1]) { const f = new RoundedBoxGeometry(1.6, 0.55, 0.42, 3, 0.15); add(f, yellow, front + 0.85, 1.0, sgn * 1.0, shellG); add(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 16), M('#3a3a36', {roughness: 0.2, metalness: 0.4}), nose - 0.02, 1.32, sgn * 0.75, shellG).rotation.z = PI / 2;
      add(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 6), chrome, nose - 0.2, 1.9, sgn * 1.05, shellG).rotation.x = sgn * 0.4; { const mr = add(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 16), black, nose - 0.1, 2.22, sgn * 1.2, shellG); mr.rotation.x = PI / 2; mr.rotation.y = sgn * 0.5; } }
    add(B(0.05, 0.75, 1.1), M('#1e1e1e', {roughness: 0.4, metalness: 0.4}), nose + 0.005, 1.25, 0, shellG); for (let k = 0; k < 7; k++) add(B(0.03, 0.04, 1.1), chrome, nose + 0.03, 0.95 + k * 0.1, 0, shellG);
    add(B(0.2, 0.25, 2.5), black, nose + 0.08, 0.72, 0, shellG);
    { const s = add(new THREE.CircleGeometry(0.28, 8), new THREE.MeshStandardMaterial({map: stopTex(), roughness: 0.4, side: THREE.DoubleSide}), front - 1.2, 1.55, hw + 0.06, shellG); s.rotation.y = 0; }
    // wheels: tyre + rusty hub (front single, rear dual)
    const wheels: THREE.Group[] = [];
    for (const [x, dual] of [[BUS.axleF, false], [BUS.axleR, true]] as [number, boolean][]) for (const sgn of [-1, 1]) { const w = new THREE.Group(); w.position.set(x, BUS.wheelR, sgn * (hw - 0.16)); shellG.add(w); wheels.push(w);
      const tyre = new THREE.CylinderGeometry(BUS.wheelR, BUS.wheelR, dual ? 0.5 : 0.3, 24); tyre.rotateX(PI / 2); add(tyre, rubber, 0, 0, 0, w);
      const hub = new THREE.CylinderGeometry(0.26, 0.26, (dual ? 0.5 : 0.3) + 0.02, 16); hub.rotateX(PI / 2); add(hub, rust, 0, 0, 0, w); for (let k = 0; k < 6; k++) { const n = new THREE.CylinderGeometry(0.03, 0.03, (dual ? 0.5 : 0.3) + 0.05, 6); n.rotateX(PI / 2); add(n, chrome, Math.cos(k) * 0.17, Math.sin(k) * 0.17, 0, w); } }
    // under-body darkness (so the gap under the floor isn't see-through)
    add(B(L, 0.3, 2 * hw - 0.1), M('#0a0a0a', {roughness: 1}), cx, floor - 0.4, 0, shellG);
    // ---- INTERIOR (length = aisle): floor, inner walls under the windows, ceiling, seats, dim dome lights
    // the hands on the glass: drawn AFTER the fogged glass (transparent pass, renderOrder) so where a hand presses the condensation is wiped clear
    const handM = new THREE.MeshStandardMaterial({color: '#cdbcae', roughness: 0.75, emissive: '#3a3430', emissiveIntensity: 0.9, transparent: true, opacity: 1});
    const handIM = new THREE.InstancedMesh(handGeo(), handM, BUS_HANDS.length); handIM.renderOrder = 6; handIM.frustumCulled = false; shellG.add(handIM);
    const inG = new THREE.Group(); g.add(inG);
    return {g, shellG, inG, handIM, leaves, wheels, tailM, inLamp, seatM, floorM, wallIn, ceilM, glass, M, add, B, builtAisle: -1};
  }, [clear]);
  // (re)build the interior when the aisle length changes
  if (o.builtAisle !== aisle) { o.inG.clear(); const {add, B} = o, {front, hw, floor, belt, winTop, roof} = BUS, x0 = front - aisle, cx = (front + x0) / 2;
    add(B(aisle, 0.04, 2 * hw - 0.1), o.floorM, cx, floor, 0, o.inG); add(B(aisle, 0.05, 0.5), new THREE.MeshStandardMaterial({color: '#2a2a2a', roughness: 0.95}), cx, floor + 0.025, 0, o.inG);
    for (const sgn of [-1, 1]) { add(B(aisle, belt - floor, 0.04), o.wallIn, cx, (belt + floor) / 2, sgn * (hw - 0.06), o.inG); add(B(aisle, roof - winTop, 0.04), o.wallIn, cx, (winTop + roof) / 2, sgn * (hw - 0.06), o.inG); }
    add(B(aisle, 0.04, 2 * hw - 0.1), o.ceilM, cx, roof - 0.02, 0, o.inG);
    if (aisle > 10.3) { // the impossible bus (draw with shell=false): inner windows + pillars along the whole length + a far rear wall
      for (let x = WIN_X[WIN_X.length - 1]; x > x0 + 0.5; x -= 0.95) for (const sgn of [-1, 1]) { add(new THREE.PlaneGeometry(WIN.w, WIN.y1 - WIN.y0), o.glass(Math.round(-x * 3) + (sgn > 0 ? 1 : 0)), x, (WIN.y0 + WIN.y1) / 2, sgn * (hw - 0.07), o.inG, false).rotation.y = sgn > 0 ? PI : 0;
        add(B(0.15, winTop - belt, 0.04), o.wallIn, x - 0.475, (belt + winTop) / 2, sgn * (hw - 0.06), o.inG); }
      add(B(0.05, roof - floor, 2 * hw), o.wallIn, x0, (roof + floor) / 2, 0, o.inG); }
    for (const s of seatRows(aisle)) { add(B(0.42, 0.12, 0.95), o.seatM, s.x, floor + 0.42, s.z, o.inG); add(B(0.1, 0.62, 0.95), o.seatM, s.x - 0.22, floor + 0.72, s.z, o.inG);
      add(B(0.06, 0.4, 0.06), new THREE.MeshStandardMaterial({color: '#555', metalness: 0.6, roughness: 0.4}), s.x, floor + 0.2, s.z * 0.4, o.inG, false); }
    for (let x = front - 1.0; x > x0 + 0.5; x -= 2.6) add(new THREE.BoxGeometry(0.5, 0.04, 0.22), o.inLamp, x, roof - 0.05, 0, o.inG, false);
    // driver's seat + wheel (front left)
    add(B(0.5, 0.1, 0.5), o.seatM, front - 0.75, floor + 0.45, 0.6, o.inG); add(B(0.1, 0.7, 0.5), o.seatM, front - 1.0, floor + 0.8, 0.6, o.inG);
    { const w = new THREE.TorusGeometry(0.22, 0.025, 8, 20); w.rotateY(PI / 2); w.rotateZ(0.5); add(w, new THREE.MeshStandardMaterial({color: '#1a1a1a', roughness: 0.6}), front - 0.32, floor + 1.0, 0.6, o.inG); }
    o.builtAisle = aisle; }
  { const Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), V = new THREE.Vector3();
    BUS_HANDS.forEach((h, i) => { const k = Math.min(1, Math.max(0, (hands * 1.6 - h.t0 * 0.6) / 0.4)), press = k * k * (3 - 2 * k);
      V.set(h.x, h.y, h.side * (BUS.hw + 0.012 - 0.12 * (1 - press))); E.set(0, h.side > 0 ? 0 : PI, h.rz); Q.setFromEuler(E); S.setScalar(press > 0.001 ? h.s : 1e-4); Mx.compose(V, Q, S); o.handIM.setMatrixAt(i, Mx); });
    o.handIM.instanceMatrix.needsUpdate = true; }
  o.shellG.visible = shell;
  o.leaves.forEach((pv, k) => { pv.rotation.y = (k === 0 ? -1 : 1) * door * 1.45; });   // the leaves fold INTO the stairwell
  o.wheels.forEach((w) => { w.rotation.z = -roll / BUS.wheelR; });
  o.tailM.emissiveIntensity = 3.2 * tail; o.inLamp.emissiveIntensity = 0.8 * inside;
  o.g.position.set(p[0], p[1] + shake * 0.02 * Math.sin(t * 23), p[2]); o.g.rotation.set(shake * 0.004 * Math.sin(t * 17), ry, 0);
  return <>{<primitive object={o.g} />}{tail > 0 && <pointLight position={busW(p, ry, [BUS.rear - 2.2, 0.5, 0])} intensity={5 * tail} distance={9} decay={1.6} color="#ff2a18" />}
    {inside > 0 && [BUS.front - 2.6, -0.6, -4.2].map((x) => <pointLight key={x} position={busW(p, ry, [x, 2.55, 0])} intensity={4 * inside} distance={4.5} decay={1.6} color="#c4d0e8" />)}
    {door > 0.01 && <pointLight position={busW(p, ry, [(BUS.door[0] + BUS.door[1]) / 2, 1.5, -0.7])} intensity={3.5 * door} distance={3.5} decay={1.6} color="#c8d4ec" />}</>;
};
