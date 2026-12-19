// ENGINE kit rectangle/houses (2026-12-15, 18_rectangle): MAPLE FALLS building designs, all new (none of the earlier towns' houses).
// Every building is built into a Bag in a local frame: x across the front, front wall at z = -d/2 facing -z, y up from the ground.
// Kinds: craft (Craftsman bungalow: low wide roof, deep eaves, rafter tails, gabled porch on stone piers, shed dormer),
//        queen (Victorian Queen Anne: steep front gable, octagonal corner turret with a spire, wraparound porch, fish-scale gable),
//        cape (Cape Cod: steep roof, two gabled dormers, centre door with sidelights, shutters, centre chimney),
//        tudor (brick + stucco half-timber cross gable, tall front chimney, leaded windows),
//        gambrel (Dutch colonial barn roof, two dormers on the steep lower slope),
//        shop (Main Street two-storey brick: storefront glass, recessed door, striped awning, sign band, cornice, parapet),
//        hall (brick town hall: white portico, clock tower + cupola), church (white clapboard, steeple + spire, coloured glass).
// Windows are real openings: glass, sashes + muntins, casing, sill, shutters, curtains, and a small lit (or dark) room box behind.
import * as THREE from 'three';
import {Bag, wbox} from '../suburb/suburb';
import {busTownMats} from '../bustown/town';
import {cv} from '../suburb/matlib';
import type {Label} from '../sky/sky';

export type V3 = [number, number, number];
const PI = Math.PI;
export const R = (s: number) => { s = Math.abs(s) || 1; return () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647); };
const ctex = (c: HTMLCanvasElement, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

export type Kind = 'craft' | 'queen' | 'cape' | 'tudor' | 'gambrel' | 'shop' | 'hall' | 'church';
export type MLot = {id: string; kind: Kind; row: 'mn' | 'ms' | 'bn' | 'fn' | 'bs' | 'fs'; idx: number; x: number; z: number; ry: number; side: 1 | -1; fz: number; yard: number;
  w: number; d: number; wall: string; roof: string; trim: string; door: string; accent: string; litP: number; seed: number; sign?: string; signCol?: [string, string]; awn?: [string, string];
  fence: boolean; drive: 1 | -1; car: string | null; tree: boolean; pumpkins: number};
/** local -> world for a lot */
export const lotW = (L: {x: number; z: number; ry: number}, lx: number, y: number, lz: number): V3 => { const cs = Math.cos(L.ry), sn = Math.sin(L.ry); return [L.x + lx * cs + lz * sn, y, L.z - lx * sn + lz * cs]; };

// ------------------------------------------------------------------ frames
/** put(key, geo, lx, ly, lz, ry, rx): rx is applied to the geometry first (pitch), then ry, then the frame */
export type Put = (k: string, g: THREE.BufferGeometry, lx: number, ly: number, lz: number, ry?: number, rx?: number) => void;
export const frameOf = (bag: Bag, X: number, Z: number, RY: number): Put => { const cs = Math.cos(RY), sn = Math.sin(RY);
  return (k, g, lx, ly, lz, ry = 0, rx = 0) => { let gg = g; if (rx) { gg = g.clone(); gg.rotateX(rx); } bag.add(k, gg, X + lx * cs + lz * sn, ly, Z - lx * sn + lz * cs, RY + ry); }; };
/** a sub-frame inside a frame: origin (ox, oz), turned by a */
export const sub = (put: Put, ox: number, oz: number, a: number): Put => { const cs = Math.cos(a), sn = Math.sin(a);
  return (k, g, lx, ly, lz, ry = 0, rx = 0) => put(k, g, ox + lx * cs + lz * sn, ly, oz - lx * sn + lz * cs, a + ry, rx); };

// ------------------------------------------------------------------ parts
/** a wall slab in the frame's x/y plane centred at depth z, thickness t, with rectangular holes [x0, x1, y0, y1] */
export function wallH(put: Put, key: string, x0: number, x1: number, y0: number, y1: number, z: number, t: number, holes: [number, number, number, number][]) {
  const ys = [...new Set([y0, y1, ...holes.flatMap((h) => [h[2], h[3]])].filter((y) => y >= y0 && y <= y1))].sort((a, b) => a - b);
  for (let i = 0; i + 1 < ys.length; i++) { const a = ys[i], b = ys[i + 1], cut = holes.filter((h) => h[2] <= a + 1e-6 && h[3] >= b - 1e-6).map((h) => [h[0], h[1]] as [number, number]).sort((p, q) => p[0] - q[0]);
    let x = x0; for (const [c0, c1] of [...cut, [x1, x1] as [number, number]]) { if (c0 - x > 0.01) put(key, wbox(c0 - x, b - a, t), (x + c0) / 2, (a + b) / 2, z); x = Math.max(x, c1); } }
}
export type WOpt = {lit: boolean; cur?: boolean; grid?: 'dh' | 'craft' | 'lead' | 'none' | 'store'; shut?: string | null; trim: string; deep?: number; room?: number; head?: string};
/** one window unit in a wall whose outer face is at z = zf (outside is -z), wall thickness t. Hole = [lx - ww/2, lx + ww/2] x [y0, y0 + wh] */
export function win(put: Put, lx: number, y0: number, ww: number, wh: number, zf: number, t: number, o: WOpt) {
  const y1 = y0 + wh, ym = (y0 + y1) / 2, zi = zf + t, dz = o.deep ?? 1.5, bw = ww + 1.3, fl = y0 - (o.room ?? 0.85), ce = y1 + 0.4, key = o.lit ? 'roomLit' : 'roomDark';
  // the room behind (back, sides, floor, ceiling)
  put(key, wbox(bw, ce - fl, 0.05), lx, (fl + ce) / 2, zi + dz); for (const s of [-1, 1]) put(key, wbox(0.05, ce - fl, dz), lx + s * bw / 2, (fl + ce) / 2, zi + dz / 2);
  put('floorIn', wbox(bw, 0.04, dz), lx, fl + 0.02, zi + dz / 2); put(key, wbox(bw, 0.04, dz), lx, ce, zi + dz / 2);
  if (o.cur) for (const s of [-1, 1]) put(o.lit ? 'curtLit' : 'curtDark', wbox(ww * 0.3, wh + 0.3, 0.04), lx + s * (ww / 2 - ww * 0.12), ym + 0.05, zi + 0.1);
  put('wglass', wbox(ww, wh, 0.02), lx, ym, zf + t * 0.5);
  // casing, head, sill
  const T = o.trim, zc = zf - 0.035;
  put(o.head ?? T, wbox(ww + 0.34, 0.16, 0.11), lx, y1 + 0.08, zc - 0.01); put(T, wbox(ww + 0.4, 0.07, 0.2), lx, y0 - 0.035, zf - 0.07);
  for (const s of [-1, 1]) put(T, wbox(0.12, wh, 0.08), lx + s * (ww / 2 + 0.06), ym, zc);
  // sashes + muntins (just in front of the glass)
  const zm = zf + t * 0.5 - 0.025, g = o.grid ?? 'dh';
  if (g !== 'store') put(T, wbox(ww, 0.07, 0.05), lx, ym, zm);
  if (g === 'dh') for (const yy of [(y0 + ym) / 2, (ym + y1) / 2]) { put(T, wbox(ww, 0.03, 0.025), lx, yy, zm); for (const k of [-1, 1]) put(T, wbox(0.03, wh / 2, 0.025), lx + k * ww / 6, k ? (yy) : yy, zm); }
  if (g === 'craft') for (const k of [-1, 0, 1]) put(T, wbox(0.03, wh / 2, 0.025), lx + k * ww / 4, (ym + y1) / 2, zm);
  if (g === 'lead') { for (let k = 1; k < 4; k++) put('lead', wbox(ww, 0.015, 0.015), lx, y0 + k * wh / 4, zm); for (let k = 1; k < 3; k++) put('lead', wbox(0.015, wh, 0.015), lx - ww / 2 + k * ww / 3, ym, zm); }
  if (o.shut) for (const s of [-1, 1]) put('shutter:' + o.shut, wbox(ww * 0.48, wh + 0.08, 0.05), lx + s * (ww / 2 + 0.13 + ww * 0.24), ym, zf - 0.05);
}
/** roof from a profile: points (z, y) from the ridge (z = 0) out to the eave on the +z side; mirrored to -z. Ridge along x, length len + 2 * og. */
export function roofP(put: Put, key: string, len: number, og: number, prof: [number, number][], th = 0.16, rake = 'trim', tails = false) {
  for (const s of [-1, 1]) for (let i = 0; i + 1 < prof.length; i++) {
    const [z0, y0] = prof[i], [z1, y1] = prof[i + 1], dz = (z1 - z0) * s, dy = y1 - y0, L = Math.hypot(dz, dy), th0 = s > 0 ? Math.atan2(-dy, dz) : -Math.atan2(-dy, -dz);
    const n = new THREE.Vector3(0, Math.cos(th0), Math.sin(th0)), cz = (z0 + z1) / 2 * s + n.z * th / 2, cy = (y0 + y1) / 2 + n.y * th / 2;
    put(key, wbox(len + 2 * og, th, L + th * 0.7), 0, cy, cz, 0, th0);
    for (const e of [-1, 1]) put(rake, wbox(0.08, 0.24, L + 0.1), e * (len / 2 + og - 0.03), cy - n.y * 0.05, cz - n.z * 0.05, 0, th0);
    if (i === prof.length - 2) { put(rake, wbox(len + 2 * og, 0.22, 0.06), 0, y1 - 0.06, z1 * s + s * 0.03);   // fascia
      if (tails) for (let x = -len / 2 - og + 0.3; x < len / 2 + og - 0.2; x += 0.6) put('rafter', wbox(0.08, 0.12, 0.35), x, y1 + 0.02, z1 * s - s * 0.12, 0, th0); }
  }
  const [, ry] = prof[0]; put(key === 'roof:#2a2a2a' ? key : 'ridge', wbox(len + 2 * og + 0.05, 0.12, 0.34), 0, ry + th + 0.03, 0);
}
/** the gable-end wall fill under a profile (clipped to the wall half-width zl), at x = xs (outer face), thickness t; holes [u-centre, half-width, y0, y1] */
export function gableFill(put: Put, key: string, prof: [number, number][], y0: number, xs: number, t: number, zl: number, holes: [number, number, number, number][] = []) {
  const V = (x: number, y: number) => new THREE.Vector2(x, y), yAt = (z: number) => { z = Math.abs(z); for (let i = 0; i + 1 < prof.length; i++) { const [z0, a] = prof[i], [z1, b] = prof[i + 1]; if (z >= z0 - 1e-6 && z <= z1 + 1e-6) return a + (b - a) * (z - z0) / (z1 - z0); } return prof[prof.length - 1][1]; };
  const ye = yAt(zl), pts = [V(-zl, y0), V(zl, y0)]; if (ye - y0 > 1e-3) pts.push(V(zl, ye));
  for (let i = prof.length - 1; i >= 0; i--) if (prof[i][0] < zl - 1e-3) pts.push(V(prof[i][0], prof[i][1]));
  for (let i = 1; i < prof.length; i++) if (prof[i][0] < zl - 1e-3) pts.push(V(-prof[i][0], prof[i][1]));
  if (ye - y0 > 1e-3) pts.push(V(-zl, ye));
  const sh = new THREE.Shape(pts); for (const [c, h, a, b] of holes) sh.holes.push(new THREE.Path([V(c - h, a), V(c + h, a), V(c + h, b), V(c - h, b)]));
  const g = new THREE.ExtrudeGeometry(sh, {depth: t, bevelEnabled: false}); g.translate(0, 0, -t / 2); g.rotateY(PI / 2);   // shape u -> -z
  put(key, g, xs - Math.sign(xs) * t / 2, 0, 0);
}
/** clip a profile so its eave ends at wall half-depth hd + over, starting at y = top (the wall plate) */
export const pitchProf = (hd: number, over: number, top: number, rise: number): [number, number][] => [[0, top + rise], [hd + over, top - over * rise / hd]];
/** porch: deck, steps, posts (round or tapered on piers), railing, a roof (shed or gable). Frame: front wall at z = zf. */
export function porch(put: Put, o: {x0: number; x1: number; zf: number; dp: number; F: number; H: number; post: 'round' | 'craft' | 'turned'; roof: string; trim: string; gable?: boolean; rail?: boolean; stepsX?: number}) {
  const {x0, x1, zf, dp, F, H, trim} = o, cx = (x0 + x1) / 2, pw = x1 - x0, ze = zf - dp, sx = o.stepsX ?? cx;
  put('deck', wbox(pw, 0.12, dp), cx, F - 0.06, zf - dp / 2); put('stone', wbox(pw, F - 0.12, dp - 0.1), cx, (F - 0.12) / 2, zf - dp / 2);
  for (let k = 0; k < 3; k++) put('deck', wbox(1.7, 0.16, 0.32), sx, F - 0.14 - k * (F - 0.1) / 3, ze - 0.16 - k * 0.3);
  const posts = [x0 + 0.2, x1 - 0.2]; if (pw > 6) posts.splice(1, 0, cx + (cx - sx > 0 ? -1 : 1) * 0.01 + (sx < cx ? 1.3 : -1.3));
  for (const px of posts) { if (Math.abs(px - sx) < 1.1) continue;
    if (o.post === 'craft') { put('stone', wbox(0.62, 1.0, 0.62), px, F + 0.5, ze + 0.3); put(trim, new THREE.CylinderGeometry(0.15, 0.24, H - 1.0, 4, 1, false, PI / 4), px, F + 1.0 + (H - 1.0) / 2, ze + 0.3); }
    else if (o.post === 'turned') { put(trim, new THREE.CylinderGeometry(0.08, 0.08, H, 10), px, F + H / 2, ze + 0.2); for (const y of [0.3, H - 0.4]) put(trim, new THREE.SphereGeometry(0.12, 10, 8), px, F + y, ze + 0.2); }
    else put(trim, new THREE.CylinderGeometry(0.12, 0.13, H, 14), px, F + H / 2, ze + 0.2); }
  if (o.rail !== false) { const rails: [number, number][] = [[x0 + 0.2, sx - 0.9], [sx + 0.9, x1 - 0.2]];
    for (const [a, b] of rails) { if (b - a < 0.3) continue; put(trim, wbox(b - a, 0.07, 0.09), (a + b) / 2, F + 0.86, ze + 0.2); put(trim, wbox(b - a, 0.05, 0.07), (a + b) / 2, F + 0.1, ze + 0.2);
      for (let x = a + 0.12; x < b; x += 0.16) put(trim, wbox(0.035, 0.76, 0.035), x, F + 0.48, ze + 0.2); } }
  put(trim, wbox(pw + 0.2, 0.24, 0.16), cx, F + H + 0.12, ze + 0.2);   // beam
  if (o.gable) { const S = sub(put, cx, zf - dp / 2, PI / 2), half = pw / 2, prof = pitchProf(half, 0.35, F + H + 0.24, half * 0.55);
    roofP(S, o.roof, dp + 0.1, 0.25, prof, 0.14, trim); gableFill(S, 'gableP', prof, F + H + 0.24, dp / 2 - 0.12, 0.08, half); }
  else { const rise = 0.7, L = Math.hypot(dp + 0.4, rise), a = Math.atan2(rise, dp + 0.4); put(o.roof, wbox(pw + 0.4, 0.13, L), cx, F + H + 0.24 + rise / 2 + 0.07, zf - (dp + 0.4) / 2, 0, a); }
  put('lamp', wbox(0.16, 0.26, 0.12, 0.02), sx + 1.1, F + 2.0, zf - 0.08);
  put('ceilP', wbox(pw, 0.03, dp), cx, F + H + 0.03, zf - dp / 2);
}
/** front door: frame, transom; the leaf itself is drawn by <MapleDoors> (it opens) unless `leaf` */
export function door(put: Put, lx: number, F: number, zf: number, trim: string, col: string, leaf = true, w = 1.05, side = false) {
  if (leaf) put('door:' + col, wbox(w, 2.2, 0.06), lx, F + 1.1, zf + 0.08);
  for (const s of [-1, 1]) put(trim, wbox(0.14, 2.42, 0.1), lx + s * (w / 2 + 0.07), F + 1.21, zf - 0.03); put(trim, wbox(w + 0.5, 0.2, 0.14), lx, F + 2.52, zf - 0.04);
  if (side) { for (const s of [-1, 1]) { put('wglassD', wbox(0.32, 1.9, 0.03), lx + s * (w / 2 + 0.36), F + 1.15, zf + 0.1); put(trim, wbox(0.1, 2.42, 0.1), lx + s * (w / 2 + 0.58), F + 1.21, zf - 0.03); }
    put(trim, wbox(w + 1.3, 2.3, 0.04), lx, F + 1.15, zf + 0.14); }
  put('brass', new THREE.SphereGeometry(0.035, 8, 6), lx + w * 0.38, F + 1.0, zf + 0.02);
  put('room0', wbox(w + 0.1, 2.3, 0.04), lx, F + 1.15, zf + 1.3);
}
export const chimney = (put: Put, lx: number, lz: number, y0: number, h: number, brick = 'brick:#7a3e30') => { put(brick, wbox(0.95, h, 0.85), lx, y0 + h / 2, lz); put('stone', wbox(1.1, 0.16, 1.0), lx, y0 + h + 0.08, lz);
  for (const s of [-1, 1]) put('clay', new THREE.CylinderGeometry(0.11, 0.13, 0.35, 10), lx + s * 0.22, y0 + h + 0.33, lz); };
/** foundation shrubs along the front */
export function shrubs(put: Put, x0: number, x1: number, zf: number, seed: number, skip: [number, number][] = []) {
  const r = R(seed); for (let x = x0 + 0.4; x < x1 - 0.3; x += 0.75 + r() * 0.35) { if (skip.some(([a, b]) => x > a && x < b)) continue; const s = 0.42 + r() * 0.25;
    const g = new THREE.IcosahedronGeometry(s, 1); g.scale(1.25, 0.85, 1); put(r() < 0.25 ? 'shrubR' : 'shrub', g, x, s * 0.6, zf - 0.55 - r() * 0.2); }
}
// ------------------------------------------------------------------ the designs
export type B = (put: Put, L: MLot, labels: Label[], world: (lx: number, y: number, lz: number) => V3) => void;
export const litOf = (L: MLot) => { const r = R(L.seed * 13 + 7); return () => r() < L.litP; };
export const SID = (L: MLot) => 'siding:' + L.wall;

/** Craftsman bungalow */
const craft: B = (put, L) => {
  const {w, d} = L, hw = w / 2, hd = d / 2, F = 0.6, top = F + 3.1, t = 0.16, lit = litOf(L), T = L.trim, zf = -hd;
  const dx = -hw + 2.3, tri = [hw - 3.6, hw - 2.6, hw - 1.6];
  const holes: [number, number, number, number][] = [[dx - 0.55, dx + 0.55, F, F + 2.2], [tri[0] - 0.45, tri[2] + 0.45, F + 0.95, F + 2.5]];
  wallH(put, SID(L), -hw, hw, F, top, zf + t / 2, t, holes); put('stone', wbox(w + 0.24, F, d + 0.24), 0, F / 2, 0);
  const l3 = lit(); tri.forEach((x) => win(put, x, F + 0.95, 0.9, 1.55, zf, t, {lit: l3, cur: true, grid: 'craft', trim: T, room: 0.9}));
  for (const k of [0, 1]) put(T, wbox(0.08, 1.55, 0.08), tri[k] + 0.5, F + 1.72, zf - 0.03);
  door(put, dx, F, zf, T, L.door, true);
  for (const s of [-1, 1]) { const S = sub(put, s * hw, 0, -s * PI / 2); wallH(S, SID(L), -hd + t, hd - t, F, top, t / 2, t, [[-1.6, -0.6, F + 1.0, F + 2.3], [1.4, 2.4, F + 1.0, F + 2.3]]);
    win(S, -1.1, F + 1.0, 1.0, 1.3, 0, t, {lit: lit(), cur: true, grid: 'craft', trim: T}); win(S, 1.9, F + 1.0, 1.0, 1.3, 0, t, {lit: lit(), grid: 'craft', trim: T}); }
  put(SID(L), wbox(w, top - F, t), 0, (top + F) / 2, hd - t / 2);
  put(T, wbox(w + 0.1, 0.2, 0.1), 0, top - 0.1, zf - 0.04); for (const [x, z] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) put(T, wbox(0.2, top - F, 0.2), x, (top + F) / 2, z);
  const prof = pitchProf(hd, 1.0, top, 2.5); roofP(put, 'roof:' + L.roof, w, 0.85, prof, 0.16, T, true);
  for (const s of [-1, 1]) { gableFill(put, 'shingleW:' + L.accent, prof, top, s * hw, t, hd); for (const y of [0.6, 1.3]) put(T, wbox(0.12, 0.12, 0.5), s * (hw + 0.45), top + y, 0); }   // knee braces
  // shed dormer centred on the front slope
  { const dw = 4.2, z0 = -hd + 2.6, y0 = top + 2.5 * (1 - 2.6 / hd) - 0.1, dh = 1.35; put(SID(L), wbox(dw, dh, t), 0, y0 + dh / 2, z0); for (const s of [-1, 1]) put(SID(L), wbox(t, dh, 1.6), s * dw / 2, y0 + dh / 2, z0 + 0.8);
    const dl = lit(); for (const k of [-1, 0, 1]) { put('wglass', wbox(1.0, 0.75, 0.02), k * 1.25, y0 + 0.65, z0); put(dl ? 'roomLit' : 'roomDark', wbox(1.1, 0.85, 0.04), k * 1.25, y0 + 0.65, z0 + 0.9);
      put(T, wbox(1.2, 0.08, 0.06), k * 1.25, y0 + 0.24, z0 - 0.05); put(T, wbox(1.2, 0.1, 0.06), k * 1.25, y0 + 1.06, z0 - 0.05); put(T, wbox(0.04, 0.75, 0.04), k * 1.25, y0 + 0.65, z0 - 0.03); }
    put('roof:' + L.roof, wbox(dw + 0.6, 0.14, 2.6), 0, y0 + dh + 0.18, z0 + 0.85, 0, 0.22); }
  porch(put, {x0: -hw + 0.4, x1: -hw + 0.4 + 5.6, zf, dp: 2.7, F, H: 2.55, post: 'craft', roof: 'roof:' + L.roof, trim: T, gable: true, stepsX: dx});
  chimney(put, hw - 0.6, 1.2, top - 0.5, 4.0, 'stoneC'); shrubs(put, -hw + 6.1, hw, zf, L.seed, []);
};
/** Victorian Queen Anne with a corner turret */
const queen: B = (put, L) => {
  const {w, d} = L, hw = w / 2, hd = d / 2, F = 0.75, U = F + 3.1, top = F + 6.0, t = 0.16, lit = litOf(L), T = L.trim, zf = -hd, A = L.accent;
  const dx = 1.3, ws: [number, number][] = [[3.4, F + 1.0], [-0.6, U + 0.9], [3.0, U + 0.9]];
  const holes: [number, number, number, number][] = [[dx - 0.55, dx + 0.55, F, F + 2.3], ...ws.map(([x, y]) => [x - 0.5, x + 0.5, y, y + 1.85] as [number, number, number, number])];
  wallH(put, SID(L), -hw + 1.2, hw, F, top, zf + t / 2, t, holes); put('stone', wbox(w + 0.2, F, d + 0.2), 0, F / 2, 0);
  ws.forEach(([x, y]) => win(put, x, y, 1.0, 1.85, zf, t, {lit: lit(), cur: true, grid: 'dh', trim: T, head: 'accent:' + A}));
  door(put, dx, F, zf, T, L.door, true, 1.1);
  for (const s of [-1, 1]) { const S = sub(put, s * hw, 0, -s * PI / 2); const hs: [number, number, number, number][] = [[-2.0, -1.0, F + 1.0, F + 2.85], [1.0, 2.0, F + 1.0, F + 2.85], [-2.0, -1.0, U + 0.9, U + 2.75], [1.0, 2.0, U + 0.9, U + 2.75]];
    wallH(S, SID(L), -hd + t, hd - t - (s < 0 ? 1.2 : 0), F, top, t / 2, t, hs); hs.forEach((h) => win(S, (h[0] + h[1]) / 2, h[2], 1.0, 1.85, 0, t, {lit: lit(), cur: true, grid: 'dh', trim: T})); }
  put(SID(L), wbox(w, top - F, t), 0, (top + F) / 2, hd - t / 2);
  put('accent:' + A, wbox(w + 0.1, 0.22, 0.1), 0, U - 0.12, zf - 0.04); put(T, wbox(w + 0.1, 0.26, 0.1), 0, top - 0.13, zf - 0.04);
  // steep front-gable main roof (ridge along z) + fish-scale gable
  const S = sub(put, 0, 0, PI / 2), prof = pitchProf(hw, 0.5, top, 4.2); roofP(S, 'roof:' + L.roof, d, 0.45, prof, 0.16, T);
  gableFill(S, 'scale:' + A, prof, top, hd, t, hw, [[0, 0.4, top + 1.0, top + 2.3]]); gableFill(S, SID(L), prof, top, -hd, t, hw);
  win(put, 0, top + 1.0, 0.8, 1.3, zf, t, {lit: lit(), grid: 'none', trim: T}); put(T, wbox(1.2, 0.1, 0.08), 0, top + 0.4, zf - 0.03);
  for (const [x, z] of [[hw, -hd], [-hw, hd], [hw, hd]]) put(T, wbox(0.2, top - F, 0.2), x, (top + F) / 2, z);
  // the octagonal corner turret (front-left), with a spire + finial
  { const r = 1.75, cx = -hw + 0.9, cz = zf + 0.3, side = 2 * r * Math.tan(PI / 8), ap = r * Math.cos(PI / 8), H = top + 1.4;
    for (let k = 0; k < 8; k++) { const a = PI + k * PI / 4, Sx = sub(put, cx + Math.sin(a) * ap, cz + Math.cos(a) * ap, k * PI / 4);
      const has = k <= 2 || k === 7, hs: [number, number, number, number][] = has ? [[-0.3, 0.3, F + 1.05, F + 2.7], [-0.3, 0.3, U + 0.95, U + 2.6]] : [];
      wallH(Sx, 'scale:' + L.wall, -side / 2 - 0.01, side / 2 + 0.01, F, H, 0, 0.14, hs); if (has) hs.forEach((h) => win(Sx, 0, h[2], 0.6, h[3] - h[2], -0.07, 0.14, {lit: lit(), grid: 'none', trim: T, deep: 0.8, room: 0.8}));
      Sx(T, wbox(side + 0.05, 0.2, 0.08), 0, U - 0.1, -0.1); Sx(T, wbox(side + 0.05, 0.24, 0.08), 0, H - 0.12, -0.1); }
    const cone = new THREE.ConeGeometry(r * 1.18, 4.4, 8, 1); cone.rotateY(PI / 8); put('roof:' + L.roof, cone, cx, H + 2.2, cz);
    put('metal', new THREE.CylinderGeometry(0.03, 0.05, 1.2, 6), cx, H + 4.9, cz); put('brass', new THREE.SphereGeometry(0.09, 10, 8), cx, H + 5.1, cz);
    put('stone', new THREE.CylinderGeometry(r + 0.1, r + 0.1, F, 8, 1, false, PI / 8), cx, F / 2, cz); }
  porch(put, {x0: -hw + 2.7, x1: hw + 0.2, zf, dp: 2.5, F, H: 2.7, post: 'turned', roof: 'roof:' + L.roof, trim: T, stepsX: dx});
  for (let x = -hw + 2.8; x < hw; x += 0.22) put(T, wbox(0.03, 0.22, 0.03), x, F + 2.55, zf - 2.3);   // spindle frieze
  chimney(put, -hw + 3.2, 2.0, top + 1.0, 4.4); shrubs(put, -hw + 2.2, hw, zf - 2.5, L.seed, [[dx - 1.2, dx + 1.2]]);
};
/** Cape Cod */
const cape: B = (put, L) => {
  const {w, d} = L, hw = w / 2, hd = d / 2, F = 0.5, top = F + 2.8, t = 0.16, lit = litOf(L), T = L.trim, zf = -hd, sh = L.accent;
  const xs = [-hw + 1.5, -hw + 3.2, hw - 3.2, hw - 1.5], l = [lit(), lit()];
  const holes: [number, number, number, number][] = [[-1.08, 1.08, F, F + 2.2], ...xs.map((x) => [x - 0.5, x + 0.5, F + 0.9, F + 2.45] as [number, number, number, number])];
  wallH(put, SID(L), -hw, hw, F, top, zf + t / 2, t, holes); put('stone', wbox(w + 0.2, F, d + 0.2), 0, F / 2, 0);
  xs.forEach((x, i) => win(put, x, F + 0.9, 1.0, 1.55, zf, t, {lit: l[i < 2 ? 0 : 1], cur: true, grid: 'dh', shut: sh, trim: T}));
  door(put, 0, F, zf, T, L.door, true, 1.05, true); put(T, wbox(2.3, 0.3, 0.2), 0, F + 2.75, zf - 0.08);
  for (let k = 0; k < 3; k++) put('brick:#8a4a3a', wbox(1.8, 0.16, 0.34), 0, F - 0.1 - k * 0.15, zf - 0.17 - k * 0.33);
  for (const s of [-1, 1]) { const S = sub(put, s * hw, 0, -s * PI / 2); wallH(S, SID(L), -hd + t, hd - t, F, top, t / 2, t, [[-0.5, 0.5, F + 0.9, F + 2.45]]); win(S, 0, F + 0.9, 1.0, 1.55, 0, t, {lit: lit(), grid: 'dh', trim: T}); }
  put(SID(L), wbox(w, top - F, t), 0, (top + F) / 2, hd - t / 2); for (const [x, z] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) put(T, wbox(0.18, top - F, 0.18), x, (top + F) / 2, z);
  const prof = pitchProf(hd, 0.4, top, hd * 1.0); roofP(put, 'roof:' + L.roof, w, 0.3, prof, 0.16, T);
  for (const s of [-1, 1]) { gableFill(put, SID(L), prof, top, s * hw, t, hd, [[0, 0.45, top + 1.0, top + 2.3]]); const S = sub(put, s * hw, 0, -s * PI / 2); win(S, 0, top + 1.0, 0.9, 1.3, 0, t, {lit: lit(), grid: 'dh', trim: T}); }
  // two gabled dormers
  for (const x of [-hw * 0.45, hw * 0.45]) { const z0 = -hd + 1.5, y0 = top + 1.5 - 0.15, dw = 1.7, dh = 1.6, dl = lit();
    put(SID(L), wbox(dw, dh, t), x, y0 + dh / 2, z0); for (const s of [-1, 1]) put(SID(L), wbox(t, dh, 1.8), x + s * dw / 2, y0 + dh / 2, z0 + 0.9);
    put('wglass', wbox(0.9, 1.1, 0.02), x, y0 + 0.75, z0 - 0.01); put(dl ? 'roomLit' : 'roomDark', wbox(1.0, 1.2, 0.04), x, y0 + 0.75, z0 + 1.1);
    put(T, wbox(1.1, 0.08, 0.08), x, y0 + 0.18, z0 - 0.06); put(T, wbox(0.06, 1.1, 0.04), x, y0 + 0.75, z0 - 0.04); put(T, wbox(0.9, 0.05, 0.04), x, y0 + 0.75, z0 - 0.04);
    const D = sub(put, x, z0 + 0.7, PI / 2), dp = pitchProf(dw / 2, 0.15, y0 + dh, 0.9); roofP(D, 'roof:' + L.roof, 1.7, 0.2, dp, 0.12, T); gableFill(D, SID(L), dp, y0 + dh, 0.92, 0.1, dw / 2, [[0, 0.45, y0 + 0.2, y0 + 1.3]]); }
  chimney(put, 0, 0.8, top + hd * 0.6, 2.6); shrubs(put, -hw, hw, zf, L.seed, [[-1.2, 1.2]]);
};
/** brick Tudor with a half-timbered cross gable */
const tudor: B = (put, L) => {
  const {w, d} = L, hw = w / 2, hd = d / 2, F = 0.45, U = F + 3.0, top = F + 5.6, t = 0.18, lit = litOf(L), T = L.trim, zf = -hd, B = 'brick:' + L.wall;
  const gx = -hw + 3.0, gw = 4.4, gz = zf - 1.2;   // cross gable block projecting 1.2
  const holes: [number, number, number, number][] = [[0.8, 2.8, F + 1.0, F + 2.6], [1.1, 2.5, U + 0.8, U + 2.2]];
  wallH(put, B, gx + gw / 2, hw, F, top, zf + t / 2, t, holes); put('stone', wbox(w + 0.2, F, d + 0.2), 0, F / 2, 0);
  win(put, 1.8, F + 1.0, 2.0, 1.6, zf, t, {lit: lit(), cur: true, grid: 'lead', trim: 'trimD', head: 'stone'}); win(put, 1.8, U + 0.8, 1.4, 1.4, zf, t, {lit: lit(), cur: true, grid: 'lead', trim: 'trimD'});
  wallH(put, B, -hw, gx - gw / 2, F, top, zf + t / 2, t, []);
  // the projecting block
  { const S = sub(put, gx, gz, 0), hd2 = (zf - gz) / 2 + 0.0; void hd2; const hs: [number, number, number, number][] = [[-0.55, 0.55, F, F + 2.3], [-1.0, 1.0, U + 0.6, U + 2.0]];
    wallH(S, B, -gw / 2, gw / 2, F, U, t / 2, t, hs.slice(0, 1)); wallH(S, 'stucco', -gw / 2, gw / 2, U, top, t / 2, t, hs.slice(1));
    win(S, 0, U + 0.6, 2.0, 1.4, 0, t, {lit: lit(), cur: true, grid: 'lead', trim: 'trimD'}); door(S, 0, F, 0, 'stone', L.door, true, 1.0);
    S('stone', wbox(1.6, 0.35, 0.2), 0, F + 2.45, -0.06);
    for (const s of [-1, 1]) { S(B, wbox(t, U - F, 1.2), s * (gw / 2 - t / 2), (U + F) / 2, 0.6); S('stucco', wbox(t, top - U, 1.2), s * (gw / 2 - t / 2), (U + top) / 2, 0.6); }
    for (const x of [-gw / 2 + 0.1, -1.4, 1.4, gw / 2 - 0.1]) S('timber', wbox(0.14, top - U, 0.06), x, (U + top) / 2, -0.03);
    S('timber', wbox(gw, 0.16, 0.07), 0, U + 0.05, -0.035); S('timber', wbox(gw, 0.14, 0.07), 0, top - 0.07, -0.035);
    const zF = gz - 0.3, zB = -1.0, gc = (zF + zB) / 2, G = sub(put, gx, gc, PI / 2), gp = pitchProf(gw / 2, 0.35, top, 3.6); roofP(G, 'roof:' + L.roof, zB - zF, 0, gp, 0.16, 'timber');
    gableFill(G, 'stucco', gp, top, gc - gz, t, gw / 2);
    for (const s of [-1, 1]) S('timber', wbox(0.12, 2.6, 0.06), s * 0.55, top + 1.2, -0.07, 0); }
  for (const s of [-1, 1]) { const S = sub(put, s * hw, 0, -s * PI / 2); wallH(S, B, -hd + t, hd - t, F, top, t / 2, t, [[-0.6, 0.6, F + 1.0, F + 2.4], [-0.6, 0.6, U + 0.8, U + 2.1]]);
    win(S, 0, F + 1.0, 1.2, 1.4, 0, t, {lit: lit(), grid: 'lead', trim: 'trimD'}); win(S, 0, U + 0.8, 1.2, 1.3, 0, t, {lit: lit(), grid: 'lead', trim: 'trimD'}); }
  put(B, wbox(w, top - F, t), 0, (top + F) / 2, hd - t / 2);
  const prof = pitchProf(hd, 0.45, top, 4.6); roofP(put, 'roof:' + L.roof, w, 0.35, prof, 0.16, 'timber');
  for (const s of [-1, 1]) gableFill(put, B, prof, top, s * hw, t, hd);
  chimney(put, hw - 1.6, zf - 0.3, 0, top + 4.4, B); shrubs(put, gx + gw / 2, hw, zf, L.seed, [[hw - 2.3, hw - 0.9]]);
};
/** Dutch colonial (gambrel) */
const gambrel: B = (put, L) => {
  const {w, d} = L, hw = w / 2, hd = d / 2, F = 0.5, top = F + 3.1, t = 0.16, lit = litOf(L), T = L.trim, zf = -hd;
  const xs = [-hw + 1.6, -hw + 3.3, hw - 1.6];
  const holes: [number, number, number, number][] = [[hw - 4.1, hw - 3.0, F, F + 2.2], ...xs.map((x) => [x - 0.5, x + 0.5, F + 0.9, F + 2.4] as [number, number, number, number])];
  wallH(put, SID(L), -hw, hw, F, top, zf + t / 2, t, holes); put('stone', wbox(w + 0.2, F, d + 0.2), 0, F / 2, 0);
  xs.forEach((x) => win(put, x, F + 0.9, 1.0, 1.5, zf, t, {lit: lit(), cur: true, grid: 'dh', shut: L.accent, trim: T}));
  door(put, hw - 3.55, F, zf, T, L.door, true); put(T, wbox(2.0, 0.12, 1.0), hw - 3.55, F + 2.75, zf - 0.5); for (const s of [-1, 1]) put(T, wbox(0.1, 0.5, 0.1), hw - 3.55 + s * 0.85, F + 2.5, zf - 0.85, 0, s * 0.6);
  for (let k = 0; k < 3; k++) put('brick:#8a4a3a', wbox(1.7, 0.16, 0.34), hw - 3.55, F - 0.1 - k * 0.15, zf - 0.17 - k * 0.33);
  for (const s of [-1, 1]) { const S = sub(put, s * hw, 0, -s * PI / 2); wallH(S, SID(L), -hd + t, hd - t, F, top, t / 2, t, [[-1.6, -0.6, F + 0.9, F + 2.4], [1.0, 2.0, F + 0.9, F + 2.4]]);
    win(S, -1.1, F + 0.9, 1.0, 1.5, 0, t, {lit: lit(), grid: 'dh', trim: T}); win(S, 1.5, F + 0.9, 1.0, 1.5, 0, t, {lit: lit(), grid: 'dh', trim: T}); }
  put(SID(L), wbox(w, top - F, t), 0, (top + F) / 2, hd - t / 2);
  const brk = hd - 1.2, prof: [number, number][] = [[0, top + 4.3], [brk, top + 3.2], [hd + 0.15, top - 3.2 * 0.15 / 1.2]];
  for (const [x, z] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) put(T, wbox(0.18, top - F, 0.18), x, (top + F) / 2, z); roofP(put, 'roof:' + L.roof, w, 0.35, prof, 0.16, T);
  for (const s of [-1, 1]) { gableFill(put, SID(L), prof, top, s * hw, t, hd, [[-1.0, 0.45, top + 1.0, top + 2.4], [1.0, 0.45, top + 1.0, top + 2.4]]); const S = sub(put, s * hw, 0, -s * PI / 2); win(S, -1.0, top + 1.0, 0.9, 1.4, 0, t, {lit: lit(), grid: 'dh', trim: T}); win(S, 1.0, top + 1.0, 0.9, 1.4, 0, t, {lit: lit(), grid: 'dh', trim: T}); }
  for (const x of [-hw * 0.5, hw * 0.5]) { const z0 = -hd + 1.0, y0 = top + 0.85, dw = 1.8, dh = 1.6, dl = lit();
    put(SID(L), wbox(dw, dh, t), x, y0 + dh / 2, z0); for (const s of [-1, 1]) put(SID(L), wbox(t, dh, 1.0), x + s * dw / 2, y0 + dh / 2, z0 + 0.5);
    put('wglass', wbox(1.0, 1.1, 0.02), x, y0 + 0.75, z0 - 0.01); put(dl ? 'roomLit' : 'roomDark', wbox(1.1, 1.2, 0.04), x, y0 + 0.75, z0 + 0.9);
    put(T, wbox(1.2, 0.08, 0.08), x, y0 + 0.18, z0 - 0.06); put(T, wbox(0.06, 1.1, 0.04), x, y0 + 0.75, z0 - 0.04);
    put('roof:' + L.roof, wbox(dw + 0.4, 0.13, 1.5), x, y0 + dh + 0.12, z0 + 0.5, 0, 0.12); }
  chimney(put, -hw + 0.7, 1.5, top + 2.5, 2.8); shrubs(put, -hw, hw, zf, L.seed, [[hw - 4.6, hw - 2.5]]);
};
// ---- Main Street
const SIGN_FONT = 'bold 120px Georgia, serif';
export function signTex(txt: string, bg: string, fg: string, w = 1024, h = 200, font = SIGN_FONT) {
  const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 1; while (g.measureText(txt).width * s > w - 90) s *= 0.92;
  g.save(); g.translate(w / 2, h / 2 + 6); g.scale(s, 1); g.fillText(txt, 0, 0); g.restore(); return ctex(c); }
const shop: B = (put, L, labels, W) => {
  const {w, d} = L, hw = w / 2, hd = d / 2, F = 0.15, U = F + 4.2, top = F + 7.6, t = 0.3, T = L.trim, zf = -hd, B = 'brick:' + L.wall, lit = litOf(L);
  const sx0 = -hw + 0.6, sx1 = hw - 0.6, dX = hw - 2.2;   // storefront hole
  wallH(put, B, -hw, hw, F, top, zf + t / 2, t, [[sx0, sx1, F, F + 3.3], [-3.6, -2.0, U + 0.7, U + 2.6], [-0.8, 0.8, U + 0.7, U + 2.6], [2.0, 3.6, U + 0.7, U + 2.6]]);
  for (const x of [-2.8, 0, 2.8]) { win(put, x, U + 0.7, 1.6, 1.9, zf, t, {lit: lit(), cur: true, grid: 'dh', trim: T, head: 'stone', room: 1.0}); }
  // the storefront: kick plate, big panes, mullions, transom, the lit shop inside (deep), recessed door
  put('paint:' + L.accent, wbox(sx1 - sx0, 0.55, 0.1), 0, F + 0.28, zf + 0.15); put('wglass', wbox(dX - 0.6 - sx0, 2.2, 0.02), (sx0 + dX - 0.6) / 2, F + 1.65, zf + 0.18); put('wglass', wbox(sx1 - dX - 0.6, 2.2, 0.02), (sx1 + dX + 0.6) / 2, F + 1.65, zf + 0.18);
  for (const s of [-1, 1]) put('paint:' + L.accent, wbox(0.08, 2.75, 0.8), dX + s * 0.6, F + 1.37, zf + 0.55);
  for (const x of [sx0, -2.0, dX - 0.6, dX + 0.6, sx1]) put('paint:' + L.accent, wbox(0.12, 3.15, 0.14), x, F + 1.6, zf + 0.14); put('paint:' + L.accent, wbox(sx1 - sx0, 0.12, 0.14), 0, F + 2.78, zf + 0.14);
  for (let k = 0; k < 6; k++) put('transom', wbox((sx1 - sx0) / 6 - 0.08, 0.42, 0.02), sx0 + (k + 0.5) * (sx1 - sx0) / 6, F + 3.05, zf + 0.18);
  const inner = 'shopLit:' + (L.signCol?.[1] ?? '#ffd8a0'); put(inner, wbox(w - 0.8, 3.2, 0.05), 0, F + 1.7, zf + 5.0); for (const s of [-1, 1]) put(inner, wbox(0.05, 3.2, 4.9), s * (hw - 0.4), F + 1.7, zf + 2.5);
  put('floorShop', wbox(w - 0.8, 0.04, 5), 0, F + 0.02, zf + 2.5); put('ceilShop', wbox(w - 0.8, 0.04, 5), 0, F + 3.3, zf + 2.5);
  // counter + shelves (silhouettes)
  put('wood', wbox(w * 0.5, 1.0, 0.6), -hw * 0.2, F + 0.5, zf + 3.0); for (let k = 0; k < 3; k++) put('wood', wbox(w * 0.7, 0.05, 0.4), 0, F + 1.1 + k * 0.55, zf + 4.7);
  put('door:' + L.door, wbox(1.0, 2.3, 0.06), dX, F + 1.15, zf + 0.9);
  // awning (striped canvas, sloped)
  if (L.awn) { const a = 0.42, Ln = 2.0; put('awn:' + L.awn[0] + ':' + L.awn[1], wbox(w - 0.6, 0.04, Ln), 0, F + 3.25 - Math.sin(a) * Ln / 2, zf - Math.cos(a) * Ln / 2, 0, a);
    put('awn:' + L.awn[0] + ':' + L.awn[1], wbox(w - 0.6, 0.35, 0.03), 0, F + 3.1 - Math.sin(a) * Ln, zf - Math.cos(a) * Ln); }
  // sign band, cornice, parapet
  put('paint:' + (L.signCol?.[0] ?? '#2a2a2a'), wbox(w - 1.0, 0.75, 0.08), 0, U - 0.42, zf - 0.04);
  if (L.sign) { const p = W(0, U - 0.42, zf - 0.1); labels.push({tex: signTex(L.sign, L.signCol?.[0] ?? '#2a2a2a', '#f4ead0'), w: w - 1.3, h: 0.62, p, ry: L.ry + PI}); }
  put('cornice', wbox(w + 0.3, 0.3, 0.5), 0, top - 0.5, zf - 0.1); put('cornice', wbox(w + 0.2, 0.12, 0.3), 0, top - 0.75, zf - 0.05); for (let x = -hw + 0.3; x < hw; x += 0.55) put('cornice', wbox(0.14, 0.22, 0.3), x, top - 0.78, zf - 0.1);
  put('cornice', wbox(w, 0.2, 0.3), 0, U + 0.15, zf - 0.08);
  for (const s of [-1, 1]) put(B, wbox(t, top - F, d - 2 * t), s * (hw - t / 2), (top + F) / 2, 0); put(B, wbox(w, top - F, t), 0, (top + F) / 2, hd - t / 2);
  put('tar', wbox(w - 0.2, 0.1, d - 0.2), 0, top - 0.95, 0); put('stone', wbox(w + 0.1, 0.12, 0.35), 0, top + 0.06, zf + 0.1);
  put('metal', wbox(1.4, 1.0, 1.0), -hw * 0.4, top - 0.4, hd * 0.3);   // a rooftop unit
};
/** town hall: brick, white portico with 4 columns + pediment, a clock tower with an open cupola */
const hall: B = (put, L, labels, W) => {
  const {w, d} = L, hw = w / 2, hd = d / 2, F = 1.0, U = F + 4.0, top = F + 8.2, t = 0.3, T = L.trim, zf = -hd, B = 'brick:' + L.wall, lit = litOf(L);
  const xs = [-7.5, -4.8, 4.8, 7.5], hs: [number, number, number, number][] = [[-0.9, 0.9, F, F + 3.0], ...xs.flatMap((x) => [[x - 0.65, x + 0.65, F + 0.9, F + 3.2], [x - 0.65, x + 0.65, U + 0.8, U + 3.0]] as [number, number, number, number][])];
  wallH(put, B, -hw, hw, F, top, zf + t / 2, t, hs); put('stone', wbox(w + 0.4, F, d + 0.4), 0, F / 2, 0);
  xs.forEach((x) => { win(put, x, F + 0.9, 1.3, 2.3, zf, t, {lit: lit(), cur: true, grid: 'dh', trim: T, head: 'stone'}); win(put, x, U + 0.8, 1.3, 2.2, zf, t, {lit: lit(), grid: 'dh', trim: T, head: 'stone'}); });
  put('door:' + L.door, wbox(1.8, 3.0, 0.08), 0, F + 1.5, zf + 0.12); put('hallLit', wbox(1.6, 0.6, 0.03), 0, F + 3.4, zf + 0.12);
  for (const s of [-1, 1]) put(B, wbox(t, top - F, d - 2 * t), s * (hw - t / 2), (top + F) / 2, 0); put(B, wbox(w, top - F, t), 0, (top + F) / 2, hd - t / 2);
  put('cornice', wbox(w + 0.4, 0.4, 0.6), 0, top - 0.2, zf - 0.1); put('stone', wbox(w + 0.2, 0.25, 0.2), 0, U, zf - 0.08);
  // portico
  const pw = 7.6, pz = zf - 3.0; put('stone', wbox(pw + 1.0, F, 3.2), 0, F / 2, zf - 1.6); for (let k = 0; k < 4; k++) put('stone', wbox(pw - 1 + k * 0.0, 0.2, 0.4), 0, F - 0.2 * k - 0.1, pz - 0.3 - k * 0.4);
  for (const x of [-3.3, -1.1, 1.1, 3.3]) { put(T, new THREE.CylinderGeometry(0.3, 0.34, 6.2, 20), x, F + 3.1, pz + 0.4); put(T, wbox(0.8, 0.3, 0.8), x, F + 0.15, pz + 0.4); put(T, wbox(0.8, 0.3, 0.8), x, F + 6.3, pz + 0.4); }
  put(T, wbox(pw + 0.6, 0.6, 3.6), 0, F + 6.75, zf - 1.6); const S = sub(put, 0, zf - 1.6, PI / 2), pp = pitchProf(pw / 2 + 0.3, 0.1, F + 7.05, 1.8);
  roofP(S, 'roof:' + L.roof, 3.6, 0.1, pp, 0.14, T); gableFill(S, T, pp, F + 7.05, 1.85, 0.15, pw / 2 + 0.3);
  // hip-ish roof (low gable) + clock tower
  const prof = pitchProf(hd, 0.3, top, 2.6); roofP(put, 'roof:' + L.roof, w, 0.3, prof, 0.16, T); for (const s of [-1, 1]) gableFill(put, B, prof, top, s * hw, t, hd);
  const ty = top + 1.6; put(T, wbox(3.4, 4.2, 3.4), 0, ty + 2.1, 0); put('cornice', wbox(3.8, 0.3, 3.8), 0, ty + 4.3, 0);
  for (let k = 0; k < 4; k++) { const a = k * PI / 2, p = W(Math.sin(a) * 1.73, ty + 2.3, -Math.cos(a) * 1.73); labels.push({tex: clockTex(), w: 2.4, h: 2.4, p, ry: L.ry + PI - a}); }
  for (const [x, z] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) put(T, new THREE.CylinderGeometry(0.12, 0.12, 2.2, 10), x, ty + 5.55, z);
  put(T, wbox(3.4, 0.3, 3.4), 0, ty + 6.75, 0); const dome = new THREE.ConeGeometry(2.0, 2.4, 4, 1); dome.rotateY(PI / 4); put('roof:#3a4a44', dome, 0, ty + 8.1, 0);
  put('brass', new THREE.SphereGeometry(0.15, 10, 8), 0, ty + 9.4, 0); put('metal', new THREE.CylinderGeometry(0.025, 0.025, 1.4, 6), 0, ty + 10.0, 0);
  put('bell', new THREE.CylinderGeometry(0.35, 0.6, 0.8, 16), 0, ty + 5.4, 0);
  // the flag pole
  put('metal', new THREE.CylinderGeometry(0.05, 0.07, 9.0, 8), -hw + 1.5, 4.5, zf - 6.0); put('flagUS', wbox(1.8, 1.0, 0.02), -hw + 1.5 + 0.95, 8.3, zf - 6.0);
};
let _clock: THREE.Texture | null = null;
export function clockTex() { if (_clock) return _clock; const [c, g] = cv(256, 256); g.fillStyle = '#f2ead4'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#2a2420'; g.stroke();
  g.fillStyle = '#2a2420'; for (let k = 0; k < 12; k++) { const a = k * PI / 6; g.fillRect(128 + Math.sin(a) * 96 - 4, 128 - Math.cos(a) * 96 - 10, 8, 20); }
  g.lineCap = 'round'; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(-0.5) * 60, 128 - Math.cos(-0.5) * 60); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(0.1) * 90, 128 - Math.cos(0.1) * 90); g.stroke();
  return (_clock = ctex(c)); }
/** white clapboard church: steep front gable, a square tower in front with louvres, the spire; tall coloured windows down the sides */
const church: B = (put, L) => {
  const {w, d} = L, hw = w / 2, hd = d / 2, F = 0.8, top = F + 6.0, t = 0.2, T = L.trim, zf = -hd, SD = SID(L);
  for (const s of [-1, 1]) { const S = sub(put, s * hw, 0, -s * PI / 2); const hs: [number, number, number, number][] = [-4, -1, 2, 5].map((x) => [x - 0.6, x + 0.6, F + 1.2, F + 4.8] as [number, number, number, number]);
    wallH(S, SD, -hd + t, hd - t, F, top, t / 2, t, hs); hs.forEach((h, k) => { const x = (h[0] + h[1]) / 2; S('stained' + (k % 3), wbox(1.2, 3.6, 0.03), x, F + 3.0, t * 0.5); S(T, wbox(1.5, 0.18, 0.12), x, F + 4.9, -0.05); S(T, wbox(1.5, 0.08, 0.2), x, F + 1.16, -0.08);
      for (const k of [-1, 1]) S(T, wbox(0.12, 3.6, 0.08), x + k * 0.66, F + 3.0, -0.03); S('lead', wbox(0.02, 3.6, 0.02), x, F + 3.0, -0.0); }); }
  wallH(put, SD, -hw, hw, F, top, zf + t / 2, t, [[-0.9, 0.9, F, F + 3.0]]); put(SD, wbox(w, top - F, t), 0, (top + F) / 2, hd - t / 2); put('stone', wbox(w + 0.3, F, d + 0.3), 0, F / 2, 0);
  put('door:' + L.door, wbox(1.8, 3.0, 0.08), 0, F + 1.5, zf + 0.12); put(T, wbox(2.3, 0.3, 0.2), 0, F + 3.1, zf - 0.06);
  for (let k = 0; k < 4; k++) put('stone', wbox(3.2, 0.2, 0.4), 0, F - 0.1 - k * 0.2, zf - 0.25 - k * 0.4);
  const S = sub(put, 0, 0, PI / 2), prof = pitchProf(hw, 0.5, top, hw * 1.25); roofP(S, 'roof:' + L.roof, d, 0.4, prof, 0.16, T); gableFill(S, SD, prof, top, -hd, t, hw); gableFill(S, SD, prof, top, hd, t, hw);
  put('stained1', new THREE.CircleGeometry(0.9, 24), 0, top + 2.0, zf - 0.05, PI); put(T, new THREE.TorusGeometry(0.95, 0.09, 8, 28), 0, top + 2.0, zf - 0.07);
  // the tower + spire, rising from the front roof
  const tz = zf + 1.8, tw = 3.0, T0 = top + hw * 1.25 - 1.0; put(SD, wbox(tw, 4.0, tw), 0, T0 + 2.0, tz); put(T, wbox(tw + 0.3, 0.3, tw + 0.3), 0, T0 + 4.15, tz);
  put(T, wbox(tw - 0.6, 2.6, tw - 0.6), 0, T0 + 5.6, tz); for (let k = 0; k < 4; k++) { const a = k * PI / 2; put('louvre', wbox(1.2, 1.7, 0.05), Math.sin(a) * (tw / 2 - 0.29), T0 + 5.6, tz - Math.cos(a) * (tw / 2 - 0.29), a); }
  put(T, wbox(tw, 0.25, tw), 0, T0 + 7.0, tz); const sp = new THREE.ConeGeometry(1.5, 9.5, 8); sp.rotateY(PI / 8); put('roof:' + L.roof, sp, 0, T0 + 11.85, tz);
  put('brass', wbox(0.08, 1.4, 0.08), 0, T0 + 17.2, tz); put('brass', wbox(0.7, 0.08, 0.08), 0, T0 + 17.5, tz);
};
export const DESIGNS: Record<Kind, B> = {craft, queen, cape, tudor, gambrel, shop, hall, church};
/** build one lot into the bag */
export function building(bag: Bag, labels: Label[], L: MLot) {
  const put = frameOf(bag, L.x, L.z, L.ry); DESIGNS[L.kind](put, L, labels, (lx, y, lz) => lotW(L, lx, y, lz));
}
/** where the front door leaf hangs (hinge point, world) and its width, per kind (the leaf is drawn by <MapleDoors>) */
export const doorOf = (L: MLot): {hinge: V3; w: number; F: number} | null => {
  const hw = L.w / 2, hd = L.d / 2;
  switch (L.kind) {
    case 'craft': return {hinge: lotW(L, -hw + 2.3 - 0.525, 0.6, -hd + 0.08), w: 1.05, F: 0.6};
    case 'queen': return {hinge: lotW(L, 1.3 - 0.55, 0.75, -hd + 0.08), w: 1.1, F: 0.75};
    case 'cape': return {hinge: lotW(L, -0.525, 0.5, -hd + 0.08), w: 1.05, F: 0.5};
    case 'tudor': return {hinge: lotW(L, -hw + 3.0 - 0.5, 0.45, -hd - 1.2 + 0.08), w: 1.0, F: 0.45};
    case 'gambrel': return {hinge: lotW(L, hw - 3.55 - 0.525, 0.5, -hd + 0.08), w: 1.05, F: 0.5};
    default: return null;
  }
};
/** the front step (world) of a lot: where a person stands at the door */
export const stepOf = (L: MLot): V3 => { const d = doorOf(L); if (!d) return lotW(L, 0, 0.15, -L.d / 2 - 0.6); const c = lotW(L, 0, 0, 0); void c;
  const cs = Math.cos(L.ry), sn = Math.sin(L.ry), ax = d.hinge[0] + d.w / 2 * cs, az = d.hinge[2] - d.w / 2 * sn; return [ax - sn * 0.7, d.F, az - cs * 0.7]; };

// ------------------------------------------------------------------ extra materials (canvas)
function scaleTex(col: string) { const [c, g] = cv(256, 256), r = R(3); g.fillStyle = col; g.fillRect(0, 0, 256, 256); const base = new THREE.Color(col);
  for (let row = 0; row < 9; row++) for (let k = -1; k < 9; k++) { const x = k * 32 + (row % 2) * 16 + 16, y = row * 32 - 4, v = 0.82 + r() * 0.3, cc = base.clone().multiplyScalar(v);
    g.fillStyle = `rgb(${cc.r * 255 | 0},${cc.g * 255 | 0},${cc.b * 255 | 0})`; g.beginPath(); g.arc(x, y + 14, 16, 0, PI); g.lineTo(x - 16, y); g.lineTo(x + 16, y); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y + 14, 16, 0, PI); g.stroke(); }
  const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 1.1, 1 / 1.1); return t; }
function shingleWTex(col: string) { const [c, g] = cv(256, 256), r = R(8), base = new THREE.Color(col); for (let row = 0; row < 8; row++) { let x = -r() * 30; while (x < 256) { const w = 18 + r() * 26, v = 0.8 + r() * 0.35, cc = base.clone().multiplyScalar(v);
    g.fillStyle = `rgb(${cc.r * 255 | 0},${cc.g * 255 | 0},${cc.b * 255 | 0})`; g.fillRect(x, row * 32, w - 2, 32); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(x, row * 32 + 29, w, 3); x += w; } }
  const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 1.6, 1 / 1.6); return t; }
function stuccoTex() { const [c, g] = cv(256, 256), r = R(11); g.fillStyle = '#e6dcc4'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4000; i++) { const v = 200 + r() * 40; g.fillStyle = `rgba(${v},${v * 0.95},${v * 0.82},0.5)`; g.fillRect(r() * 256, r() * 256, 2, 2); }
  const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.4, 0.4); return t; }
function awnTex(a: string, b: string) { const [c, g] = cv(256, 64); for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? b : a; g.fillRect(k * 32, 0, 32, 64); } const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 2.0, 1); return t; }
function flagTex() { const [c, g] = cv(380, 200); for (let k = 0; k < 13; k++) { g.fillStyle = k % 2 ? '#f4f0e8' : '#b22234'; g.fillRect(0, k * 200 / 13, 380, 200 / 13 + 1); } g.fillStyle = '#3c3b6e'; g.fillRect(0, 0, 152, 108);
  g.fillStyle = '#ffffff'; for (let y = 0; y < 9; y++) for (let x = 0; x < (y % 2 ? 5 : 6); x++) { g.beginPath(); g.arc(13 + x * 25 + (y % 2) * 12, 10 + y * 11, 3, 0, 7); g.fill(); } const t = ctex(c); t.repeat.set(1 / 1.8, 1); return t; }
let _mm: ((k: string) => THREE.Material) | null = null;
export function mapleMats() {
  if (_mm) return _mm;
  const base = busTownMats(), M: Record<string, THREE.Material> = {}, std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...o});
  const X: Record<string, () => THREE.Material> = {
    ridge: () => std({color: '#2a2a2c', roughness: 0.8}), rafter: () => std({color: '#4a3a2c', roughness: 0.9}), stoneC: () => base('stone'), clay: () => std({color: '#9a5a3a', roughness: 0.8}),
    shrub: () => { const m = base('leafDark').clone() as THREE.MeshStandardMaterial; m.color.set('#2e4a2a'); return m; }, shrubR: () => { const m = base('leafDark').clone() as THREE.MeshStandardMaterial; m.color.set('#8a2a1e'); return m; },
    deck: () => std({color: '#6a4e38', roughness: 0.85}), ceilP: () => std({color: '#cfc8b8', roughness: 0.9}), lamp: () => std({color: '#fff1c8', emissive: '#ffd58a', emissiveIntensity: 3.0, roughness: 0.3}),
    gableP: () => std({color: '#e8e0cc', roughness: 0.9}), lead: () => std({color: '#2a2a2a', roughness: 0.5, metalness: 0.5}), trimD: () => std({color: '#3a2e24', roughness: 0.7}), timber: () => std({color: '#3a2a1e', roughness: 0.85}),
    stucco: () => std({map: stuccoTex(), roughness: 0.95}), tar: () => std({color: '#2a2a2c', roughness: 0.95}), cornice: () => std({color: '#d8d0c0', roughness: 0.6}),
    transom: () => std({color: '#3a3020', emissive: '#ffcf8a', emissiveIntensity: 0.6, roughness: 0.3}), floorShop: () => std({color: '#6a5444', roughness: 0.6}), ceilShop: () => std({color: '#8a8478', emissive: '#fff0d0', emissiveIntensity: 0.3}),
    hallLit: () => std({color: '#4a3424', emissive: '#ffb468', emissiveIntensity: 1.2, roughness: 0.95}), bell: () => std({color: '#8a6a2a', roughness: 0.35, metalness: 0.8}),
    louvre: () => std({color: '#2a2a2a', roughness: 0.9}), flagUS: () => std({map: flagTex(), roughness: 0.8, side: THREE.DoubleSide}),
    stained0: () => std({color: '#2a1a3a', emissive: '#8a4ab8', emissiveIntensity: 0.9, roughness: 0.3}), stained1: () => std({color: '#3a1a1a', emissive: '#d8603a', emissiveIntensity: 0.9, roughness: 0.3}),
    stained2: () => std({color: '#1a2a3a', emissive: '#3a8ad8', emissiveIntensity: 0.9, roughness: 0.3}), wglassD: () => std({color: '#ffd8a0', emissive: '#ffb468', emissiveIntensity: 0.6, roughness: 0.3}),
  };
  return (_mm = (key: string) => {
    if (M[key]) return M[key];
    const [k, a, b] = key.split(':');
    if (k === 'scale') return (M[key] = std({map: scaleTex(a), roughness: 0.85}));
    if (k === 'shingleW') return (M[key] = std({map: shingleWTex(a), roughness: 0.9}));
    if (k === 'accent') return (M[key] = std({color: a, roughness: 0.55}));
    if (k === 'awn') return (M[key] = std({map: awnTex(a, b), roughness: 0.9, side: THREE.DoubleSide}));
    if (k === 'shopLit') return (M[key] = std({color: '#3a2e24', emissive: a, emissiveIntensity: 0.28, roughness: 0.9}));
    return (M[key] = X[k]?.() ?? base(key));
  });
}
