// ENGINE kit papertown/town (2026-12-15, 17_papertown): THE PAPER TOWN - a whole town folded from one giant sheet of paper (240 x 150 m).
// Every house is a box of card HINGED at the ground: four walls (the side walls carry the gables) and two roof leaves. unfold u 0..1 lays
// every leaf flat (walls fall outward, roofs open on) and the INSIDE of every card carries the grandfather's letter at the exact place it
// lands, so the flattened town reads as one letter from above. Trees are pleated paper; they fall and flatten. The ground: the town map
// painted on the sheet; when it opens a wave of 3 m paper tiles flips over from the clock-tower corner and the letter is underneath.
// Around the sheet: paper meadows, folded hills, a sand beach and the real sea (the one thing in town that is not paper).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {SHEET, SHEET_W, SHEET_D, PLAZA, STREETS, PU, R, rnd, FIB, paperMat, letterMat, letterTex, townTex, fibre, cardGeo, sagCardGeo, letterUV, fluteTex, FLUTE, type V3} from './paper';
import {cv} from '../suburb/matlib';

const PI = Math.PI;
export const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

// ------------------------------------------------------------------ merging (one mesh per hinge, few materials)
type Part = {g: THREE.BufferGeometry; m?: number; M?: THREE.Matrix4};
/** merge parts into one non-indexed geometry with one group per material index (0 paper, 1 letter, 2 pane, 3 lit pane) */
export function mergeParts(parts: Part[], nMat = 4): THREE.BufferGeometry {
  const buck: {p: number[]; n: number[]; uv: number[]; c: number[]; s: number[]}[] = Array.from({length: nMat}, () => ({p: [], n: [], uv: [], c: [], s: []}));
  const v = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const pt of parts) {
    const g = pt.g.index ? pt.g.toNonIndexed() : pt.g, P = g.getAttribute('position'), N = g.getAttribute('normal'), U = g.getAttribute('uv'), C = g.getAttribute('color'), S = g.getAttribute('aSag');
    if (pt.M) nm.getNormalMatrix(pt.M);
    const groups = g.groups.length ? g.groups : [{start: 0, count: P.count, materialIndex: 0}];
    for (const gr of groups) { const b = buck[pt.m ?? gr.materialIndex ?? 0];
      for (let i = gr.start; i < gr.start + gr.count; i++) {
        v.fromBufferAttribute(P, i); if (pt.M) v.applyMatrix4(pt.M); b.p.push(v.x, v.y, v.z);
        v.fromBufferAttribute(N, i); if (pt.M) v.applyMatrix3(nm).normalize(); b.n.push(v.x, v.y, v.z);
        b.uv.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); b.c.push(C ? C.getX(i) : 1, C ? C.getY(i) : 1, C ? C.getZ(i) : 1); b.s.push(S ? S.getX(i) : 0, S ? S.getY(i) : 0); } } }
  const o = new THREE.BufferGeometry(), all = {p: [] as number[], n: [] as number[], uv: [] as number[], c: [] as number[], s: [] as number[]};
  let st = 0; buck.forEach((b, m) => { const cnt = b.p.length / 3; if (!cnt) return; all.p.push(...b.p); all.n.push(...b.n); all.uv.push(...b.uv); all.c.push(...b.c); all.s.push(...b.s); o.addGroup(st, cnt, m); st += cnt; });
  o.setAttribute('position', new THREE.Float32BufferAttribute(all.p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(all.n, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(all.uv, 2));
  o.setAttribute('color', new THREE.Float32BufferAttribute(all.c, 3)); o.setAttribute('aSag', new THREE.Float32BufferAttribute(all.s, 2)); o.computeBoundingSphere(); return o;
}
const CORE = new THREE.Color('#f7f3ea');
/** a coloured box (deco: frames, sills, shutters, doors) */
export function boxG(w: number, h: number, d: number, col: string, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0): Part {
  const g = new THREE.BoxGeometry(w, h, d), c = new THREE.Color(col), n = g.getAttribute('position').count, a = new Float32Array(n * 3);
  // thin card (one side under 0.2 m): the faces across its thickness are CUT EDGES and show the paler core of the card
  const dims = [w, h, d], sd = [...dims].sort((p, q) => p - q), thin = sd[0] < 0.2 && sd[0] <= 0.6 * sd[1] ? dims.indexOf(sd[0]) : -1, e = c.clone().lerp(CORE, 0.55), N = g.getAttribute('normal');
  for (let i = 0; i < n; i++) { const nv = [Math.abs(N.getX(i)), Math.abs(N.getY(i)), Math.abs(N.getZ(i))], ax = nv.indexOf(Math.max(...nv)), q = thin >= 0 && ax !== thin ? e : c, top = N.getY(i) > 0.5 ? 1.04 : 1;
    a[i * 3] = q.r * top; a[i * 3 + 1] = q.g * top; a[i * 3 + 2] = q.b * top; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); const uv = g.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(w, d) / FIB, uv.getY(i) * h / FIB);
  g.clearGroups(); return {g, m: 0, M: new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1))};
}
/** a flat quad (window pane) facing +z */
const paneG = (w: number, h: number, x: number, y: number, z: number, lit: boolean): Part => { const g = new THREE.PlaneGeometry(w, h); g.clearGroups();
  return {g, m: lit ? 3 : 2, M: new THREE.Matrix4().makeTranslation(x, y, z)}; };

// ------------------------------------------------------------------ materials of the town
let _hm: THREE.Material[] | null = null, _rm: THREE.Material[] | null = null;
export const PANE = {dark: null as THREE.MeshStandardMaterial | null, lit: null as THREE.MeshStandardMaterial | null};
/** house materials: [paper (vertex colours), letter, pane, lit pane] */
export function houseMats() {
  if (_hm) return _hm;
  // windows are VELLUM (tracing paper): matte, fibrous, a little light coming through them even by day
  const vel = (c: string, e: string) => { const m = new THREE.MeshStandardMaterial({color: c, map: fibre().map, roughness: 0.94, metalness: 0, emissive: e, emissiveIntensity: 0.05,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}); return m; };
  PANE.dark = vel('#d9d2c2', '#ffd9a0'); PANE.lit = vel('#f3e4bc', '#ffbe6a');
  return (_hm = [paperMat('house', {vc: true, color: '#ffffff', glow: true, bump: 0.6, crease: true, rib: true}), letterMat(), PANE.dark, PANE.lit,
    paperMat('flute', {vc: true, color: '#ffffff', map: fluteTex(), bump: 0.25})]);
}
export function roofMats() { return (_rm ??= [paperMat('roof', {vc: true, color: '#ffffff', sag: true, bump: 0.6, crease: true}), letterMat(true), houseMats()[2], houseMats()[3]]); }
/** the lit windows glow at night (n 0..1) */
export function setNight(n: number) { houseMats(); PANE.lit!.emissiveIntensity = 0.15 + 1.9 * n; PANE.dark!.emissiveIntensity = 0.05 * (1 - n); PU.night.value = n; if (LANTERN) LANTERN.emissiveIntensity = 0.2 + 2.6 * n; }

// ------------------------------------------------------------------ house layout
export type HouseSpec = {id: string; idx: number; x: number; z: number; ry: number; w: number; d: number; h: number; rh: number; floors: number;
  wall: string; roof: string; trim: string; door: string; shutter: string; lit: number[]; chimney: boolean; north: boolean};
// paper-model colours: mostly cream and white card, soft pastel papers, muted coloured card for the roofs (no saturated plastic tones)
const WALLS = ['#f4efe4', '#ebe2d0', '#f7f3ea', '#e4d8c2', '#dce4e6', '#f0ddd0', '#e0e8d4', '#f2e6c6', '#e4dce8', '#f5ece0', '#d9e2e6', '#eedfcc'];
const ROOFS = ['#8794a6', '#b78a7a', '#8a9e8c', '#a092a0', '#7b889c', '#b39b7e', '#c2ae96', '#96a3ac'];
const DOORS = ['#6f88a6', '#b97a6a', '#6f9484', '#d8b670', '#8f80a2', '#a4846a'];
const SHUT = ['#7f98ae', '#93aa86', '#c0948a', '#8a8a9a', '#d6b880', '#8ea2b8'];
export const ROWS: {zf: number; dir: 1 | -1}[] = [   // front edge z and which way the front faces (+1 = +z). Main Street rows first (ids h0_, h1_)
  {zf: STREETS.main + STREETS.walk + 1.8, dir: -1}, {zf: -(STREETS.main + STREETS.walk + 1.8), dir: 1},
  ...STREETS.back.flatMap((b) => { const a = b - STREETS.backW / 2 - STREETS.walk - 1.6, c = b + STREETS.backW / 2 + STREETS.walk + 1.6;
    return [{zf: a, dir: 1 as const}, {zf: -a, dir: -1 as const}, {zf: c, dir: -1 as const}, {zf: -c, dir: 1 as const}]; })];
export const TOWER = {x: SHEET.x0 + 4.6, z: SHEET.z1 - 4.6, base: 9.2, h: 24};
let _houses: HouseSpec[] | null = null;
export function houseSpecs(): HouseSpec[] {
  if (_houses) return _houses; const o: HouseSpec[] = []; let idx = 0;
  const X0 = -111 - 12.6 * Math.floor((-111 - (SHEET.x0 + 8)) / 12.6);   // keep the Main Street grid where the staging expects it (x = -111 + 12.6 k)
  ROWS.forEach((row, ri) => { for (let x = X0; x <= SHEET.x1 - 8; x += 12.6) {
    let qn = 0; const r = () => rnd(idx * 31.7 + (qn++) * 7.31 + 0.5);
    const w = 8.2 + r() * 2.2, d = 7.6 + r() * 1.6, f3 = r(), floors = ri < 2 && f3 < 0.4 ? 3 : r() < 0.72 ? 2 : 1, h = floors === 3 ? 8.6 + r() * 0.4 : floors === 2 ? 5.9 + r() * 0.5 : 3.4 + r() * 0.3, rh = 2.4 + r() * 1.4;
    const zc = row.zf - row.dir * d / 2;
    if (STREETS.cross.some((cx) => Math.abs(x - cx) < STREETS.crossW / 2 + STREETS.walk + w / 2 + 0.6)) { idx++; continue; }
    if (Math.hypot(x - PLAZA[0], zc - PLAZA[1]) < 18 || Math.hypot(x - TOWER.x, zc - TOWER.z) < 16) { idx++; continue; }
    if (Math.abs(zc) + d / 2 > SHEET.z1 - 1.5) { idx++; continue; }
    o.push({id: `h${ri}_${Math.round(x)}`, idx, x, z: zc, ry: row.dir > 0 ? 0 : PI, w, d, h, rh, floors, north: zc > 0,
      wall: WALLS[Math.floor(r() * WALLS.length)], roof: ROOFS[Math.floor(r() * ROOFS.length)], trim: '#fbf7ee', door: DOORS[Math.floor(r() * DOORS.length)], shutter: SHUT[Math.floor(r() * SHUT.length)],
      lit: Array.from({length: 24}, () => (r() < 0.55 ? 1 : 0)), chimney: r() < 0.6}); idx++; } });
  return (_houses = o);
}
export const houseById = (id: string) => houseSpecs().find((h) => h.id === id)!;
/** a world point on a house: lx across the front (+ = its left looking out), y up, lz out from the front wall */
export const houseW = (H: HouseSpec, lx: number, y: number, lz: number): V3 => { const c = Math.cos(H.ry), s = Math.sin(H.ry), px = -lx, pz = H.d / 2 + lz;
  return [H.x + px * c + pz * s, y, H.z - px * s + pz * c]; };

// ------------------------------------------------------------------ one house (imperative: rebuilt once, posed per frame)
type Leaf = {base: THREE.Group; hinge: THREE.Group; kind: 'wall' | 'roof'; a: number; mesh: THREE.Mesh};
export type HouseObj = {root: THREE.Group; leaves: Leaf[]; spec: HouseSpec; set: (u: number) => void};
const TH = 0.045, TW = FLUTE.th;   // roof card / wall board (corrugated)
/** the window holes of the wall being built: every window is CUT through the corrugated board (its reveal shows the flutes) */
let HOLES: [number, number][][] | null = null;
function windowParts(parts: Part[], cx: number, cy: number, ww: number, wh: number, trim: string, shut: string, lit: boolean, shutters: boolean) {
  const fd = 0.035, z = fd / 2, f = 0.085, zp = -TW + 0.004;   // zp: the vellum is glued behind the hole, on the inside of the board
  if (HOLES) HOLES.push([[cx - ww / 2, cy - wh / 2], [cx + ww / 2, cy - wh / 2], [cx + ww / 2, cy + wh / 2], [cx - ww / 2, cy + wh / 2]]);
  parts.push(boxG(ww + 2 * f, f, fd, trim, cx, cy + wh / 2 + f / 2, z), boxG(ww + 2 * f, f, fd, trim, cx, cy - wh / 2 - f / 2, z));
  parts.push(boxG(f, wh, fd, trim, cx - ww / 2 - f / 2, cy, z), boxG(f, wh, fd, trim, cx + ww / 2 + f / 2, cy, z));
  parts.push(boxG(0.045, wh - 0.004, 0.03, trim, cx, cy, zp + 0.017), boxG(ww - 0.004, 0.045, 0.03, trim, cx, cy + wh * 0.08, zp + 0.017));   // muntins (paper strips on the vellum)
  parts.push(boxG(ww + 0.34, 0.035, 0.16, trim, cx, cy - wh / 2 - f - 0.02, 0.08));                                                // sill
  if (shutters) for (const s of [-1, 1]) { parts.push(boxG(ww * 0.42, wh + 0.1, 0.03, shut, cx + s * (ww / 2 + f + ww * 0.23), cy, 0.025));
    for (let k = -2; k <= 2; k++) parts.push(boxG(ww * 0.36, 0.03, 0.02, shut, cx + s * (ww / 2 + f + ww * 0.23), cy + k * wh * 0.18, 0.05, -0.35)); }   // louvres
  parts.push(paneG(ww, wh, cx, cy, zp, lit));
  { const g = new THREE.PlaneGeometry(ww, wh); g.rotateY(PI); g.clearGroups(); parts.push({g, m: 1, M: new THREE.Matrix4().makeTranslation(cx, cy, -TW)}); }   // the letter goes on behind it
}
export function buildHouse(H: HouseSpec): HouseObj {
  const root = new THREE.Group(); root.position.set(H.x, 0, H.z); root.rotation.y = H.ry;
  const mats = houseMats(), rmats = roofMats(), leaves: Leaf[] = [], edge = '#fbf6ea';
  const hb = (k: number) => 0.012 + 0.032 * ((H.idx + k) % 3) + (H.north ? 0 : 0.016);
  const wallLeaf = (name: string, W: number, at: V3, yaw: number, k: number, gable: boolean, deco: (p: Part[]) => void) => {
    const base = new THREE.Group(), hinge = new THREE.Group(), y0 = hb(k); base.position.set(at[0], y0, at[2]); base.rotation.y = yaw; base.add(hinge); root.add(base);
    const pts: [number, number][] = gable ? [[-W / 2, -y0], [W / 2, -y0], [W / 2, H.h], [0, H.h + H.rh * (W / 2 + 0.05) / (W / 2)], [-W / 2, H.h]] : [[-W / 2, -y0], [W / 2, -y0], [W / 2, H.h], [-W / 2, H.h]];
    const parts: Part[] = [], holes: [number, number][][] = []; HOLES = holes; deco(parts); HOLES = null;
    parts.unshift({g: cardGeo(pts, TW, H.wall, edge, 4, holes), M: new THREE.Matrix4().makeTranslation(0, 0, -TW / 2)});
    const mesh = new THREE.Mesh(mergeParts(parts, 5), mats); mesh.castShadow = mesh.receiveShadow = true; mesh.name = name; hinge.add(mesh);
    const L: Leaf = {base, hinge, kind: 'wall', a: 0, mesh}; leaves.push(L); return L; };
  // front: door + windows; floors 1..2
  const nCol = Math.max(2, Math.floor((H.w - 1.2) / 2.7)), colX = (i: number) => -H.w / 2 + (H.w / nCol) * (i + 0.5), fy = (f: number) => 1.55 + f * 2.75;
  const doorCol = Math.floor(nCol / 2) - (nCol % 2 ? 0 : 1) * (H.idx % 2);
  const front = wallLeaf('front', H.w, [0, 0, H.d / 2], 0, 0, false, (p) => {
    for (let f = 0; f < H.floors; f++) for (let i = 0; i < nCol; i++) { if (f === 0 && i === doorCol) continue; windowParts(p, colX(i), fy(f), 1.05, 1.35, H.trim, H.shutter, !!H.lit[f * 6 + i], H.idx % 3 !== 1); }
    const dx = colX(doorCol); p.push(boxG(1.15, 2.2, 0.06, H.door, dx, 1.1, 0.03), boxG(1.45, 0.12, 0.09, H.trim, dx, 2.27, 0.045), boxG(0.12, 2.25, 0.09, H.trim, dx - 0.64, 1.12, 0.045), boxG(0.12, 2.25, 0.09, H.trim, dx + 0.64, 1.12, 0.045));
    p.push(boxG(0.1, 0.1, 0.08, '#d8b45a', dx + 0.4, 1.05, 0.08), boxG(1.0, 0.04, 0.03, H.trim, dx, 1.75, 0.07), boxG(1.6, 0.18, 0.5, '#d9cdb8', dx, 0.09, 0.25));   // knob, panel line, step
    p.push(boxG(1.8, 0.035, 0.75, H.roof, dx, 2.42, 0.37, 0.25), boxG(0.04, 0.3, 0.5, H.trim, dx - 0.8, 2.26, 0.25, 0.25), boxG(0.04, 0.3, 0.5, H.trim, dx + 0.8, 2.26, 0.25, 0.25));   // little card awning over the door, on two brackets
    if (H.floors === 2) p.push(boxG(H.w, 0.1, 0.08, H.trim, 0, 2.95, 0.04));   // floor band
    p.push(boxG(H.w + 0.02, 0.22, 0.06, '#d9cdb8', 0, 0.11 - hb(0), 0.03));   // plinth strip
  });
  const back = wallLeaf('back', H.w, [0, 0, -H.d / 2], PI, 1, false, (p) => { for (let f = 0; f < H.floors; f++) for (let i = 0; i < nCol; i++) if ((i + f) % 2 === 0) windowParts(p, colX(i), fy(f), 1.0, 1.25, H.trim, H.shutter, !!H.lit[12 + f * 6 + i], false); });
  wallLeaf('left', H.d - 2 * TW, [-H.w / 2 + 0.004, 0, 0], -PI / 2, 1, true, (p) => { for (let f = 0; f < H.floors; f++) windowParts(p, 0, fy(f), 0.95, 1.2, H.trim, H.shutter, !!H.lit[20 + f], false); p.push(boxG(0.7, 0.7, 0.06, H.trim, 0, H.h + H.rh * 0.45, 0.03, 0, 0, PI / 4)); });
  wallLeaf('right', H.d - 2 * TW, [H.w / 2 - 0.004, 0, 0], PI / 2, 2, true, (p) => { for (let f = 0; f < H.floors; f++) if (f === H.floors - 1) windowParts(p, 0, fy(f), 0.95, 1.2, H.trim, H.shutter, !!H.lit[22 + f], false); });
  // roofs: on the front and back walls' top edges
  const ov = 0.45, rl = Math.hypot(H.rh, H.d / 2) + 0.08, rw = H.w + 2 * ov, a = Math.atan2(H.d / 2, H.rh);
  for (const [w, nm] of [[front, 'roofF'], [back, 'roofB']] as [Leaf, string][]) {
    const base = new THREE.Group(), hinge = new THREE.Group(); base.position.set(0, H.h, 0); base.add(hinge); w.hinge.add(base);
    const parts: Part[] = [{g: sagCardGeo(rw, rl, TH, 12, 9, H.roof, edge, -ov), M: new THREE.Matrix4().makeTranslation(0, 0, TH / 2)}];
    { const nR = 8, ph = (rl + ov) / nR, rc = new THREE.Color(H.roof);   // overlapping rows of folded paper tabs, lower edge lifted
      for (let k = 0; k < nR; k++) { const tint = '#' + rc.clone().multiplyScalar(0.95 + 0.1 * rnd(H.idx * 13 + k + (nm === 'roofB' ? 50 : 0))).getHexString(), y0 = -ov + ph * k, tl = -0.07;
        parts.push(boxG(rw - 0.02, ph * 0.98, 0.012, tint, 0, y0 + ph * 0.49, TH + 0.008 + ph * 0.49 * Math.sin(-tl), tl)); } }
    if (nm === 'roofB') { parts.push(boxG(rw, 0.05, 0.36, H.roof, 0, rl - 0.03, TH / 2 + 0.02, -0.5)); if (H.chimney) parts.push(boxG(0.9, 2.2, 0.9, '#c49a88', H.w * 0.22, rl * 0.72, 0.6, a));
      if (H.chimney) parts.push(boxG(1.1, 0.16, 1.1, H.trim, H.w * 0.22, rl * 0.72 + Math.cos(a) * 1.1, 0.6 + Math.sin(a) * 1.1, a)); }
    const mesh = new THREE.Mesh(mergeParts(parts), rmats); mesh.castShadow = mesh.receiveShadow = true; mesh.name = nm; hinge.add(mesh);
    leaves.push({base, hinge, kind: 'roof', a, mesh}); }
  // lay the letter on every inside face where it lands when the house is flat
  const pose = (u: number) => { for (const L of leaves) { if (L.kind === 'wall') L.hinge.rotation.x = sm(u * 1.15) * PI / 2; else L.hinge.rotation.x = -(1 - sm(u * 1.15 - 0.15)) * L.a; } };
  pose(1); root.updateMatrixWorld(true); const v = new THREE.Vector3();
  for (const L of leaves) { const g = L.mesh.geometry, P = g.getAttribute('position'), U = g.getAttribute('uv'); for (const gr of g.groups) if (gr.materialIndex === 1)
    for (let i = gr.start; i < gr.start + gr.count; i++) { const ly = P.getY(i); v.fromBufferAttribute(P, i).applyMatrix4(L.mesh.matrixWorld); const [uu, vv] = letterUV(v.x, v.z);
      if (L.kind === 'roof' && ly < -0.01) U.setXY(i, 0.012, 0.996); else U.setXY(i, uu, vv); } U.needsUpdate = true; }
  pose(0);
  return {root, leaves, spec: H, set: (u: number) => pose(u)};
}

// ------------------------------------------------------------------ trees: pleated paper
export type TreeSpec = {x: number; z: number; s: number; seed: number; kind: 0 | 1};
let _trees: TreeSpec[] | null = null;
export function treeSpecs(): TreeSpec[] {
  if (_trees) return _trees; const o: TreeSpec[] = [], hs = houseSpecs(); let i = 0;
  const free = (x: number, z: number, r: number) => !hs.some((h) => Math.abs(x - h.x) < h.w / 2 + r && Math.abs(z - h.z) < h.d / 2 + r) && Math.hypot(x - TOWER.x, z - TOWER.z) > 9 && Math.hypot(x - PLAZA[0], z - PLAZA[1]) > 12.5;
  // street trees on the lawns between houses, back gardens, and the rim of the sheet
  for (let x = SHEET.x0 + 4; x < SHEET.x1 - 3; x += 3.1) for (let z = SHEET.z0 + 3; z < SHEET.z1 - 2; z += 3.1) { const r = rnd(i++ * 3.7);
    const jx = x + (rnd(i * 1.3) - 0.5) * 2.4, jz = z + (rnd(i * 2.1) - 0.5) * 2.4, onRoad = Math.abs(jz) < STREETS.main + STREETS.walk + 0.6 || STREETS.back.some((b) => Math.abs(Math.abs(jz) - b) < STREETS.backW / 2 + STREETS.walk + 0.6) || STREETS.cross.some((c) => Math.abs(jx - c) < STREETS.crossW / 2 + STREETS.walk + 0.6);
    if (onRoad || r > 0.16 || !free(jx, jz, 1.6)) continue; o.push({x: jx, z: jz, s: 0.75 + rnd(i * 5.1) * 0.6, seed: i, kind: rnd(i * 7.7) < 0.7 ? 0 : 1}); }
  // a tree in every gap between Main Street houses (just behind the sidewalk), alternating kinds
  hs.filter((h) => Math.abs(h.z) < 20).forEach((h, k) => { const x = h.x + 6.3, z = Math.sign(h.z) * 9.4; if (free(x, z, 0.8) && !STREETS.cross.some((c) => Math.abs(x - c) < 5)) o.push({x, z, s: 0.8 + rnd(k * 3.3) * 0.35, seed: k * 5 + 1, kind: (k % 3 === 0 ? 1 : 0)}); });
  return (_trees = o);
}
let _treeG: THREE.BufferGeometry[] | null = null;
/** paper-model trees: two card cut-outs slotted together in a cross (the classic paper diorama tree). Every cut edge shows the lighter
 *  core of the card. 2 kinds x 3 greens: kind 0 = round scalloped crown, kind 1 = tiered fir. */
function treeGeos() {
  if (_treeG) return _treeG; const out: THREE.BufferGeometry[] = [], GREENS = ['#7fa66e', '#6c9a72', '#93ad6a'], TR = '#b0916c', EDGE = new THREE.Color('#f4f0e2'), TH2 = 0.07;
  const cut = (sh: THREE.Shape, col: string, ry: number, sd = 1): Part => {   // extrude a cut-out, centre it on its thickness, colour face + edge
    const g = new THREE.ExtrudeGeometry(sh, {depth: TH2, bevelEnabled: false, curveSegments: 10, steps: 1}); g.translate(0, 0, -TH2 / 2);
    const P = g.getAttribute('position'), cs = new Float32Array(P.count * 3), c = new THREE.Color(col).multiplyScalar(sd), e = new THREE.Color(col).lerp(EDGE, 0.6);
    for (const gr of g.groups) for (let i = gr.start; i < gr.start + gr.count; i++) { const q = gr.materialIndex === 1 ? e : c; cs[i * 3] = q.r; cs[i * 3 + 1] = q.g; cs[i * 3 + 2] = q.b; }
    g.setAttribute('color', new THREE.BufferAttribute(cs, 3)); g.clearGroups();
    const uv = g.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setXY(i, (P.getX(i) + P.getZ(i)) / FIB, P.getY(i) / FIB);
    return {g, m: 0, M: new THREE.Matrix4().makeRotationY(ry)}; };
  const trunk = () => { const sh = new THREE.Shape(); sh.moveTo(-0.2, 0); sh.lineTo(0.2, 0); sh.lineTo(0.13, 2.1); sh.lineTo(-0.13, 2.1); sh.lineTo(-0.2, 0); return sh; };
  const round = (seed: number) => { const r = R(seed), sh = new THREE.Shape(), n = 11, cy = 3.25, rx = 1.75, ry = 1.65;   // a scalloped cloud of a crown
    for (let i = 0; i <= n; i++) { const a0 = -PI / 2 + (i / n) * PI * 2, a1 = -PI / 2 + ((i + 1) / n) * PI * 2, k = 0.92 + r() * 0.1;
      const p0 = [Math.cos(a0) * rx * k, cy + Math.sin(a0) * ry * k], am = (a0 + a1) / 2, bulge = 1.16 + r() * 0.06, pm = [Math.cos(am) * rx * bulge, cy + Math.sin(am) * ry * bulge];
      if (i === 0) sh.moveTo(p0[0], p0[1]); if (i < n) { const a2 = a1, p1 = [Math.cos(a2) * rx * (0.92 + r() * 0.1), cy + Math.sin(a2) * ry * (0.92 + r() * 0.1)]; sh.quadraticCurveTo(pm[0], pm[1], p1[0], p1[1]); } }
    return sh; };
  const fir = (seed: number) => { const r = R(seed), sh = new THREE.Shape(), tiers = 4, y0 = 1.1, y1 = 5.9, w0 = 2.0;   // stacked zig-zag tiers
    const L: [number, number][] = [], Rt: [number, number][] = [];
    for (let k = 0; k < tiers; k++) { const t = k / tiers, yb = y0 + (y1 - y0) * t * 0.92, w = w0 * (1 - t * 0.68) * (0.95 + r() * 0.08), yt = y0 + (y1 - y0) * (k + 1) / tiers * 0.92;
      L.push([-w, yb], [-w * 0.42, yt - (k + 1 < tiers ? 0.15 : 0)]); Rt.push([w, yb], [w * 0.42, yt - (k + 1 < tiers ? 0.15 : 0)]); }
    sh.moveTo(0, y1); for (let i = L.length - 1; i >= 0; i--) sh.lineTo(L[i][0], L[i][1]); sh.lineTo(-0.15, y0 - 0.02); sh.lineTo(0.15, y0 - 0.02);
    for (const p of Rt) sh.lineTo(p[0], p[1]); sh.lineTo(0, y1); return sh; };
  GREENS.forEach((gc, gi) => {
    out.push(mergeParts([cut(trunk(), TR, 0), cut(trunk(), TR, PI / 2, 0.9), cut(round(gi * 7 + 1), gc, 0), cut(round(gi * 7 + 1), gc, PI / 2, 0.88)], 1));
    out.push(mergeParts([cut(trunk(), TR, 0), cut(trunk(), TR, PI / 2, 0.9), cut(fir(gi * 5 + 2), gc, 0), cut(fir(gi * 5 + 2), gc, PI / 2, 0.88)], 1)); });
  return (_treeG = out);
}
/** a tree; fall 0..1 = it tips over away from `from` and flattens to a paper silhouette on the ground */
export const Tree: React.FC<{T: TreeSpec; fall?: number; from?: [number, number]; wet?: number}> = ({T, fall = 0, from = [TOWER.x, TOWER.z]}) => {
  const geo = treeGeos()[(T.seed % 3) * 2 + T.kind], mat = useMemo(() => paperMat('tree', {vc: true, color: '#ffffff', rough: 0.9, side: THREE.DoubleSide, crease: true, tr: 0.3}), []);
  const dx = T.x - from[0], dz = T.z - from[1], L = Math.hypot(dx, dz) || 1, ax = new THREE.Vector3(dz / L, 0, -dx / L), f = sm(fall);
  const q = new THREE.Quaternion().setFromAxisAngle(ax, f * PI / 2 * 0.98);
  return <group position={[T.x, 0.06 + f * 0.1, T.z]} quaternion={q}><group scale={[T.s * (1 - 0.0 * f), T.s, T.s]} rotation={[0, (T.seed * 0.73) % PI, 0]}>
    <mesh geometry={geo} material={mat} castShadow receiveShadow scale={[1, 1, 1]} /></group></group>;
};

// ------------------------------------------------------------------ the ground: the sheet + the flipping tiles
export const WAVE = {S: 3, v: 17, jit: 0.9, flip: 0.85};
export const NX = Math.round(SHEET_W / WAVE.S), NZ = Math.round(SHEET_D / WAVE.S);
/** the corner the wave starts from (under the clock tower) */
export const CORNER: [number, number] = [SHEET.x0, SHEET.z1];
const jitOf = (i: number, k: number) => ((i * 7 + k * 13) % 10) / 10;
/** wave progress of tile (i, k) at wave time w (s since the pull): 0 = not yet, 1 = flipped */
export const tileP = (i: number, k: number, w: number) => { const cx = SHEET.x0 + (i + 0.5) * WAVE.S, cz = SHEET.z0 + (k + 0.5) * WAVE.S, d = Math.hypot(cx - CORNER[0], cz - CORNER[1]);
  return Math.min(1, Math.max(0, (w - d / WAVE.v - jitOf(i, k) * WAVE.jit) / WAVE.flip)); };
/** wave time at a world point when its tile starts flipping (for houses / trees / people: same timing as the ground) */
export const waveAt = (x: number, z: number) => Math.hypot(x - CORNER[0], z - CORNER[1]) / WAVE.v;
const SU = {wave: {value: -100}, town: {value: null as THREE.Texture | null}, letter: {value: null as THREE.Texture | null}};
let _sheetM: THREE.MeshStandardMaterial | null = null;
function sheetMat() {
  if (_sheetM) return _sheetM; const F = fibre(); SU.town.value = townTex(); SU.letter.value = letterTex();
  const m = new THREE.MeshStandardMaterial({color: '#ffffff', map: F.map, bumpMap: F.bump, bumpScale: 0.3, roughness: 0.93, metalness: 0});
  m.onBeforeCompile = (s) => { s.uniforms.uWave = SU.wave; s.uniforms.uTown = SU.town; s.uniforms.uLetter = SU.letter; s.uniforms.uWet = PU.wet;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPW;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvPW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vPW; uniform float uWave; uniform float uWet; uniform sampler2D uTown; uniform sampler2D uLetter;`)
      .replace('#include <map_fragment>', `
        vec2 suv = vec2((vPW.x - (${SHEET.x0.toFixed(1)})) / ${SHEET_W.toFixed(1)}, (${SHEET.z1.toFixed(1)} - vPW.z) / ${SHEET_D.toFixed(1)});
        vec2 ij = floor(vec2((vPW.x - (${SHEET.x0.toFixed(1)})) / ${WAVE.S.toFixed(1)}, (vPW.z - (${SHEET.z0.toFixed(1)})) / ${WAVE.S.toFixed(1)}));
        vec2 cc = vec2(${SHEET.x0.toFixed(1)}, ${SHEET.z0.toFixed(1)}) + (ij + 0.5) * ${WAVE.S.toFixed(1)};
        float jt = mod(ij.x * 7.0 + ij.y * 13.0, 10.0) / 10.0;
        float started = step(0.0, uWave - length(cc - vec2(${CORNER[0].toFixed(1)}, ${CORNER[1].toFixed(1)})) / ${WAVE.v.toFixed(1)} - jt * ${WAVE.jit.toFixed(2)});
        vec4 tc = texture2D(uTown, suv), lc = texture2D(uLetter, suv);
        vec4 fib = texture2D(map, vPW.xz / ${FIB.toFixed(2)});
        diffuseColor *= mix(tc, lc, started) * fib;
        diffuseColor.rgb *= mix(1.0, 0.68, uWet);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.45, uWet * 0.8);'); };
  m.customProgramCacheKey = () => 'sheet'; return (_sheetM = m);
}
function tileMats() {
  const F = fibre(), mk = (kind: 'town' | 'letter') => { const m = new THREE.MeshStandardMaterial({color: '#ffffff', map: kind === 'town' ? townTex() : letterTex(), bumpMap: F.bump, bumpScale: 0.3, roughness: 0.93, metalness: 0});
    m.onBeforeCompile = (s) => { s.uniforms.uWet = PU.wet;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aTile;')
        .replace('#include <uv_vertex>', `#include <uv_vertex>
          { vec2 l = position.xz; vec2 a = aTile.zw; vec2 w = ${kind === 'town' ? 'aTile.xy + l' : 'aTile.xy + 2.0 * dot(a, l) * a - l'};
            vMapUv = vec2((w.x - (${SHEET.x0.toFixed(1)})) / ${SHEET_W.toFixed(1)}, (${SHEET.z1.toFixed(1)} - w.y) / ${SHEET_D.toFixed(1)}); }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uWet;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(1.0, 0.68, uWet);'); };
    m.customProgramCacheKey = () => 'tile' + kind; return m; };
  const edge = paperMat('tileedge', {color: '#f4efe2'});
  return [edge, edge, mk('town'), mk('letter'), edge, edge];
}
/** the whole sheet. wave = seconds since Ivy pulled the corner (< 0 = folded town). The tiles only exist while they turn. */
export const Sheet: React.FC<{wave: number}> = ({wave}) => {
  const {geo, tiles, tileG} = useMemo(() => {
    // subdivided (48 x 30): one huge quad loses depth precision in the rasterizer
    const geo = new THREE.PlaneGeometry(SHEET_W, SHEET_D, 48, 30); geo.rotateX(-PI / 2); geo.translate((SHEET.x0 + SHEET.x1) / 2, 0, (SHEET.z0 + SHEET.z1) / 2);
    const S = WAVE.S, tileG = new THREE.BoxGeometry(S, 0.03, S), n = NX * NZ, at = new Float32Array(n * 4);
    for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) { const j = i * NZ + k, cx = SHEET.x0 + (i + 0.5) * S, cz = SHEET.z0 + (k + 0.5) * S, dx = cx - CORNER[0], dz = cz - CORNER[1], L = Math.hypot(dx, dz) || 1;
      at[j * 4] = cx; at[j * 4 + 1] = cz; at[j * 4 + 2] = -dz / L; at[j * 4 + 3] = dx / L; }
    tileG.setAttribute('aTile', new THREE.InstancedBufferAttribute(at, 4));
    const tiles = new THREE.InstancedMesh(tileG, tileMats(), n); tiles.castShadow = true; tiles.receiveShadow = true; tiles.frustumCulled = false;
    return {geo, tiles, tileG}; }, []);
  SU.wave.value = wave;
  { const M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 0), ax = new THREE.Vector3(), at = tileG.getAttribute('aTile') as THREE.InstancedBufferAttribute;
    let any = 0;
    for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) { const j = i * NZ + k, pr = tileP(i, k, wave);
      if (pr <= 0 || pr >= 1) { M.compose(p.set(0, -50, 0), q.identity(), Z); tiles.setMatrixAt(j, M); continue; }
      const e = sm(pr), lift = Math.abs(Math.sin(e * PI)) * WAVE.S / 2 + 0.035 + 0.02 * (1 - Math.abs(Math.cos(e * PI)));
      ax.set(at.getZ(j), 0, at.getW(j)); q.setFromAxisAngle(ax, e * PI); M.compose(p.set(at.getX(j), lift, at.getY(j)), q, s.set(1, 1, 1)); tiles.setMatrixAt(j, M); any++; }
    tiles.instanceMatrix.needsUpdate = true; tiles.visible = any > 0; }
  return <><mesh geometry={geo} material={sheetMat()} receiveShadow position={[0, 0.012, 0]} />
    {/* the sheet's cut edge (a thin rim, the paper's thickness) */}
    <mesh position={[(SHEET.x0 + SHEET.x1) / 2, -0.032, SHEET.z0]} material={paperMat('rim', {color: '#efe8d8'})}><boxGeometry args={[SHEET_W, 0.1, 0.04, 48, 1, 1]} /></mesh>
    <mesh position={[(SHEET.x0 + SHEET.x1) / 2, -0.032, SHEET.z1]} material={paperMat('rim', {color: '#efe8d8'})}><boxGeometry args={[SHEET_W, 0.1, 0.04, 48, 1, 1]} /></mesh>
    <mesh position={[SHEET.x0, -0.032, 0]} material={paperMat('rim', {color: '#efe8d8'})}><boxGeometry args={[0.04, 0.1, SHEET_D, 1, 1, 30]} /></mesh>
    <mesh position={[SHEET.x1, -0.032, 0]} material={paperMat('rim', {color: '#efe8d8'})}><boxGeometry args={[0.04, 0.1, SHEET_D, 1, 1, 30]} /></mesh>
    <primitive object={tiles} /></>;
};

// ------------------------------------------------------------------ the land around the sheet: meadow, beach, sea, folded hills
export const BEACH = {z0: SHEET.z0 - 4, z1: SHEET.z0 - 34, sea: SHEET.z0 - 30};
let _seaN: THREE.Texture | null = null;
function seaNormal() {
  if (_seaN) return _seaN; const N = 512, [c, g] = cv(N, N), id = g.createImageData(N, N), r = R(9), H = new Float32Array(N * N);
  const waves = Array.from({length: 28}, () => ({kx: Math.round((r() - 0.5) * 16), ky: Math.round((r() - 0.5) * 16) || 1, a: 0.3 + r(), p: r() * 7}));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let h = 0; for (const w of waves) h += w.a / Math.hypot(w.kx, w.ky) * Math.sin((w.kx * x + w.ky * y) / N * PI * 2 + w.p); H[y * N + x] = h; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = H[y * N + (x + 1) % N] - H[y * N + (x + N - 1) % N], dy = H[((y + 1) % N) * N + x] - H[((y + N - 1) % N) * N + x], k = 40;
    let nx = -dx * k, ny = -dy * k, nz = 1; const L = Math.hypot(nx, ny, nz); nx /= L; ny /= L; nz /= L; const o = (y * N + x) * 4;
    id.data[o] = (nx * 0.5 + 0.5) * 255; id.data[o + 1] = (ny * 0.5 + 0.5) * 255; id.data[o + 2] = (nz * 0.5 + 0.5) * 255; id.data[o + 3] = 255; }
  g.putImageData(id, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 30); return (_seaN = t);
}
/** cut-paper hills: one smooth rolling silhouette cut from a sheet of card (thickness = depth), its cut edge lighter.
 *  Layers stand one behind another like a paper diorama; farther layers are paler and bluer. */
function hillGeo(seed: number, z: number, x0: number, x1: number, hMax: number, col: string, depth: number): THREE.BufferGeometry {
  const r = R(seed), W = Array.from({length: 5}, (_, k) => ({f: (0.0025 + r() * 0.006) * (1 + k * 0.6), p: r() * 7, a: (0.4 + r() * 0.6) / (1 + k * 0.8)})), A = W.reduce((a, w) => a + w.a, 0);
  const sh = new THREE.Shape(), n = 160; sh.moveTo(x0, -2);
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; let h = 0; for (const w of W) h += w.a * (0.5 + 0.5 * Math.sin(x * w.f + w.p)); sh.lineTo(x, (0.12 + 0.88 * h / A) * hMax); }
  sh.lineTo(x1, -2); sh.lineTo(x0, -2);
  const g = new THREE.ExtrudeGeometry(sh, {depth: depth, bevelEnabled: false, curveSegments: 1, steps: 1}); g.translate(0, 0, z - depth / 2);
  const P = g.getAttribute('position'), cols = new Float32Array(P.count * 3), c = new THREE.Color(col), e = c.clone().lerp(new THREE.Color('#f6f1e6'), 0.55);
  for (const gr of g.groups) for (let i = gr.start; i < gr.start + gr.count; i++) { const q = gr.materialIndex === 1 ? e : c; cols[i * 3] = q.r; cols[i * 3 + 1] = q.g; cols[i * 3 + 2] = q.b; }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); g.clearGroups();
  const uv = g.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setXY(i, P.getX(i) / 9 + P.getZ(i) / 9, P.getY(i) / 9); return g;
}
export const Land: React.FC<{t: number}> = ({t}) => {
  const L = useMemo(() => {
    const meadow = paperMat('meadow', {color: '#93ae7c', world: true}), sand = paperMat('sand', {color: '#e6d3a6', world: true}), hm = paperMat('hill', {vc: true, color: '#ffffff', side: THREE.DoubleSide, crease: true, tr: 0.25});
    // five cut-paper layers behind the town (north), paler with distance; two low layers at the sides
    const hills = [hillGeo(3, 230, -900, 900, 22, '#9cb98a', 2.5), hillGeo(5, 320, -1100, 1100, 38, '#8fae88', 3), hillGeo(7, 440, -1300, 1300, 60, '#94ad99', 4),
      hillGeo(11, 600, -1600, 1600, 92, '#a2b4b0', 5), hillGeo(13, 820, -2100, 2100, 135, '#b3bfc6', 6)];
    const side = [hillGeo(21, 0, -600, 600, 26, '#98b488', 2.5).rotateY(PI / 2).translate(-400, 0, 0), hillGeo(23, 0, -600, 600, 30, '#93b089', 2.5).rotateY(-PI / 2).translate(420, 0, 0)];
    const sea = new THREE.MeshStandardMaterial({color: '#28485a', roughness: 0.12, metalness: 0.0, normalMap: seaNormal(), normalScale: new THREE.Vector2(0.6, 0.6)});
    return {meadow, sand, hm, hills: [...hills, ...side], sea}; }, []);
  (L.sea.normalMap as THREE.Texture).offset.set(t * 0.004, t * 0.011);
  return <>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.08, (BEACH.z0 + 900) / 2]} material={L.meadow} receiveShadow><planeGeometry args={[4000, 900 - BEACH.z0, 80, 24]} /></mesh>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.09, (BEACH.z0 + BEACH.sea - 6) / 2]} material={L.sand} receiveShadow><planeGeometry args={[4000, BEACH.z0 - BEACH.sea + 6, 80, 2]} /></mesh>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.35, BEACH.sea - 1200]} material={L.sea}><planeGeometry args={[4000, 2400, 40, 24]} /></mesh>
    {L.hills.map((g, i) => <mesh key={i} geometry={g} material={L.hm} receiveShadow castShadow={i < 2} />)}</>;
};

// ------------------------------------------------------------------ the clock tower (on the sheet's corner) + the dog-ear tab
let _clock: THREE.Texture | null = null;
function clockTex() {
  if (_clock) return _clock; const N = 512, [c, g] = cv(N, N); g.fillStyle = '#f6efdc'; g.beginPath(); g.arc(N / 2, N / 2, N * 0.48, 0, 7); g.fill();
  g.strokeStyle = '#2a2a3a'; g.lineWidth = 8; g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(N / 2, N / 2, N * 0.42, 0, 7); g.stroke();
  g.fillStyle = '#20202c'; g.font = 'bold 54px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const RN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  RN.forEach((s, i) => { const a = i / 12 * PI * 2 - PI / 2; g.save(); g.translate(N / 2 + Math.cos(a) * N * 0.34, N / 2 + Math.sin(a) * N * 0.34); g.rotate(a + PI / 2); g.fillText(s, 0, 0); g.restore(); });
  for (let i = 0; i < 60; i++) { const a = i / 60 * PI * 2; g.lineWidth = i % 5 ? 2 : 5; g.beginPath(); g.moveTo(N / 2 + Math.cos(a) * N * 0.43, N / 2 + Math.sin(a) * N * 0.43); g.lineTo(N / 2 + Math.cos(a) * N * 0.46, N / 2 + Math.sin(a) * N * 0.46); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return (_clock = t);
}
/** clock: hours h (0..12) */
export const ClockTower: React.FC<{hour: number; tab?: number}> = ({hour, tab = 0}) => {
  const G = useMemo(() => {
    const B = TOWER.base, parts: Part[] = [], stone = '#d9ccb2', stone2 = '#cbbd9f', trim = '#f6f0e2', roof = '#5a6578';
    parts.push(boxG(B, 4.2, B, stone, 0, 2.1, 0));
    for (let k = 0; k < 6; k++) parts.push(boxG(B + 0.04, 0.05, B + 0.04, stone2, 0, 0.7 * k + 0.35, 0));   // scored courses
    parts.push(boxG(B + 0.4, 0.35, B + 0.4, trim, 0, 4.3, 0), boxG(6.4, 13, 6.4, '#e3d6bb', 0, 10.8, 0), boxG(6.9, 0.4, 6.9, trim, 0, 17.4, 0), boxG(5.6, 3.4, 5.6, '#e3d6bb', 0, 19.3, 0), boxG(6.1, 0.3, 6.1, trim, 0, 21.1, 0));
    for (const s of [-1, 1]) for (const ax of [0, 1]) { for (let k = 0; k < 3; k++) { const y = 6.2 + k * 3.4, px = ax ? s * 3.22 : 0, pz = ax ? 0 : s * 3.22;   // tall arched windows
      parts.push(boxG(ax ? 0.1 : 1.2, 2.2, ax ? 1.2 : 0.1, '#3a4250', px, y, pz)); parts.push(boxG(ax ? 0.14 : 1.5, 0.14, ax ? 1.5 : 0.14, trim, px, y + 1.15, pz), boxG(ax ? 0.14 : 1.5, 0.14, ax ? 1.5 : 0.14, trim, px, y - 1.15, pz)); }
      // arched door on the plaza sides
      if (ax === 0 && s > 0) parts.push(boxG(2.4, 3.2, 0.12, '#6a4a32', 0, 1.6, B / 2 + 0.02), boxG(2.9, 0.2, 0.2, trim, 0, 3.3, B / 2 + 0.06)); }
    // pyramid roof: 4 triangular cards
    const roofG: Part[] = [], rh = 7, rb = 3.2;
    for (let i = 0; i < 4; i++) { const g = cardGeo([[-rb, 0], [rb, 0], [0, Math.hypot(rh, rb)]], 0.06, roof, '#f3eee2'), M = new THREE.Matrix4().makeRotationY(i * PI / 2).multiply(new THREE.Matrix4().makeTranslation(0, 21.25, rb)).multiply(new THREE.Matrix4().makeRotationX(-Math.atan2(rb, rh)));
      roofG.push({g, m: 0, M}); }
    parts.push(...roofG, boxG(0.12, 3.0, 0.12, '#3a3a44', 0, 28.6, 0), boxG(1.2, 0.7, 0.04, '#c84a3a', 0.62, 29.6, 0));   // spire + flag
    const g = mergeParts(parts, 2); return {g, m: paperMat('tower', {vc: true, color: '#ffffff'}), face: new THREE.MeshStandardMaterial({map: clockTex(), roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2})};
  }, []);
  const hA = -(hour % 12) / 12 * PI * 2, mA = -(hour % 1) * PI * 2, hand = paperMat('hand', {color: '#20222c'});
  return <group position={[TOWER.x, 0.02, TOWER.z]}>
    <mesh geometry={G.g} material={G.m} castShadow receiveShadow />
    {[0, 1, 2, 3].map((i) => <group key={i} rotation={[0, i * PI / 2, 0]}><mesh position={[0, 19.3, 2.81]} material={G.face}><circleGeometry args={[1.45, 48]} /></mesh>
      <mesh position={[0, 19.3, 2.86]} rotation={[0, 0, hA]} material={hand}><boxGeometry args={[0.1, 1.6, 0.03]} /></mesh>
      <mesh position={[0, 19.3, 2.88]} rotation={[0, 0, mA]} material={hand}><boxGeometry args={[0.07, 2.4, 0.03]} /></mesh></group>)}
    {/* the dog-ear: the sheet's corner tab sticking out from under the tower on the plaza side (+x+... facing the plaza), lifted by `tab` */}
    <group position={[TOWER.base / 2 - 0.2, 0.03, -TOWER.base / 2 + 0.2]} rotation={[0, PI / 4, 0]}><group rotation={[0, 0, -tab * 1.1]}>
      <mesh material={paperMat('tab', {color: '#efe6d0', side: THREE.DoubleSide})} castShadow position={[0.55, 0, 0]} rotation={[-PI / 2, 0, 0]}>
        <shapeGeometry args={[new THREE.Shape([new THREE.Vector2(-0.6, -0.9), new THREE.Vector2(-0.6, 0.9), new THREE.Vector2(0.75, 0)])]} /></mesh></group></group>
  </group>;
};

// ------------------------------------------------------------------ street furniture: paper lanterns on posts, picket fences, benches
let LANTERN: THREE.MeshStandardMaterial | null = null;
export const LAMPS: V3[] = (() => { const o: V3[] = []; for (let x = SHEET.x0 + 8; x < SHEET.x1 - 4; x += 15) for (const s of [-1, 1]) { if (STREETS.cross.some((c) => Math.abs(x - c) < 4)) continue; o.push([x + (s > 0 ? 0 : 7.5), 0, s * (STREETS.main + STREETS.walk - 0.5)]); } return o; })();
let _lampG: THREE.BufferGeometry | null = null;
export const Lamps: React.FC<{near?: THREE.Vector3; range?: number}> = ({near, range = 1e9}) => {
  const G = useMemo(() => { LANTERN ??= new THREE.MeshStandardMaterial({color: '#f6e6c2', map: fibre().map, roughness: 0.94, metalness: 0, emissive: '#ffb860', emissiveIntensity: 0.2});
    _lampG ??= mergeParts([boxG(0.14, 3.4, 0.14, '#3b3d47', 0, 1.7, 0), boxG(0.5, 0.12, 0.5, '#3b3d47', 0, 0.06, 0), boxG(0.62, 0.08, 0.62, '#3b3d47', 0, 3.42, 0), boxG(0.7, 0.1, 0.7, '#3b3d47', 0, 4.3, 0),
      boxG(0.08, 0.9, 0.08, '#3b3d47', 0.28, 3.9, 0.28), boxG(0.08, 0.9, 0.08, '#3b3d47', -0.28, 3.9, 0.28), boxG(0.08, 0.9, 0.08, '#3b3d47', 0.28, 3.9, -0.28), boxG(0.08, 0.9, 0.08, '#3b3d47', -0.28, 3.9, -0.28)], 1);
    return {post: paperMat('post', {vc: true, color: '#ffffff', crease: true})}; }, []);
  return <>{LAMPS.map((p, i) => { if (near && Math.hypot(p[0] - near.x, p[2] - near.z) > range) return null;
    return <group key={i} position={p}><mesh geometry={_lampG!} material={G.post} castShadow /><mesh position={[0, 3.88, 0]} material={LANTERN!}><boxGeometry args={[0.5, 0.78, 0.5]} /></mesh></group>; })}</>;
};
/** lantern point lights near the camera (night) */
export const LampLights: React.FC<{cam: THREE.Vector3; n: number; k: number}> = ({cam, n, k}) => { if (k < 0.02) return null;
  const near = [...LAMPS].sort((a, b) => Math.hypot(a[0] - cam.x, a[2] - cam.z) - Math.hypot(b[0] - cam.x, b[2] - cam.z)).slice(0, n);
  return <>{near.map((p, i) => <pointLight key={i} position={[p[0], 3.9, p[2]]} intensity={7 * k} distance={16} decay={1.5} color="#ffbd70" />)}</>; };

// ------------------------------------------------------------------ the houses, the trees (all of them, posed by the wave)
export type TownP = {wave: number; cam: THREE.Vector3; range?: number; fold?: number; skipHouse?: string[]};
/** u of a house at wave time w (falls flat as the ground under it turns) */
export const houseU = (H: HouseSpec, w: number) => sm((w - waveAt(H.x, H.z) + 0.2) / 1.7);
export const treeFall = (T: TreeSpec, w: number) => sm((w - waveAt(T.x, T.z) + 0.1) / 1.1);
const HOUSE_OBJ = new Map<string, HouseObj>();
export const houseObj = (H: HouseSpec) => { let o = HOUSE_OBJ.get(H.id); if (!o) { o = buildHouse(H); HOUSE_OBJ.set(H.id, o); } return o; };
export const Houses: React.FC<TownP> = ({wave, cam, range = 1e9, skipHouse = []}) => <>{houseSpecs().map((H) => {
  if (skipHouse.includes(H.id) || Math.hypot(H.x - cam.x, H.z - cam.z) > range) return null; const o = houseObj(H); o.set(houseU(H, wave));
  return <primitive key={H.id} object={o.root} />; })}</>;
export const Trees: React.FC<TownP> = ({wave, cam, range = 1e9}) => <>{treeSpecs().map((T, i) => Math.hypot(T.x - cam.x, T.z - cam.z) > range ? null : <Tree key={i} T={T} fall={treeFall(T, wave)} />)}</>;
