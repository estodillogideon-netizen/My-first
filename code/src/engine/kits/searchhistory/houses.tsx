// ENGINE kit searchhistory/houses (2026-12-19, 21_searchhistory): PLEASANT HILLS house designs, on top of the rectangle house parts
// (real window openings, sashes, shutters, porches). New here:
//   colonial - the American two-storey centre-hall colonial: five bays, black shutters, a pedimented portico on two columns, a side-gable
//              roof with a chimney, and a two-car garage wing (white panel doors) on one side;
//   ranch    - the long one-storey ranch: brick wainscot under siding, a big picture window, a low roof, a garage at one end;
//   school   - PLEASANT HILLS MIDDLE SCHOOL: a long two-storey red-brick block with white trim, rows of tall windows, an entrance bay
//              with a pediment + the name, the flagpole (in town.tsx), glass doors.
// Same frame as rectangle: x across the front, front wall at z = -d/2 facing -z.
import * as THREE from 'three';
import {Bag, wbox} from '../suburb/suburb';
import {cv} from '../suburb/matlib';
import type {Label} from '../sky/sky';
import {DESIGNS, mapleMats, frameOf, sub, wallH, win, roofP, gableFill, pitchProf, porch, door, chimney, shrubs, litOf, SID, lotW, R, signTex, type MLot, type B, type V3} from '../rectangle/houses';

const PI = Math.PI;
export type SKind = 'colonial' | 'ranch' | 'cape' | 'gambrel' | 'craft' | 'school';
export type SLot = Omit<MLot, 'kind'> & {kind: SKind; garage: 1 | -1; pool: boolean; hoop: boolean; flag: boolean; leo?: boolean};

/** a white sectional garage door (4 panel rows), w wide, at x, front face z */
function garageDoor(put: (k: string, g: THREE.BufferGeometry, x: number, y: number, z: number) => void, x: number, w: number, zf: number, T: string) {
  put('garage', wbox(w, 2.25, 0.06), x, 1.125, zf + 0.06);
  for (const s of [-1, 1]) put(T, wbox(0.16, 2.45, 0.12), x + s * (w / 2 + 0.08), 1.22, zf - 0.02); put(T, wbox(w + 0.32, 0.18, 0.12), x, 2.36, zf - 0.02);
  put('lampS', wbox(0.14, 0.24, 0.12), x - w / 2 - 0.45, 2.15, zf - 0.08); put('lampS', wbox(0.14, 0.24, 0.12), x + w / 2 + 0.45, 2.15, zf - 0.08);
}
/** the two-storey colonial: main block (10 x 8) + a garage wing (6.6 x 7.2) on the `garage` side. L.w = 16.6 */
const colonial: B = (put, L0) => {
  const L = L0 as unknown as SLot, gs = L.garage ?? 1, MW = 10, hd = L.d / 2, F = 0.5, U = F + 2.9, top = F + 5.7, t = 0.16, lit = litOf(L as unknown as MLot), T = L.trim, zf = -hd;
  const P = sub(put, -gs * (L.w - MW) / 2, 0, 0), hw = MW / 2;   // the main block's own frame
  const lowX = [-3.4, -1.75, 1.75, 3.4], upX = [-3.4, -1.75, 0, 1.75, 3.4];
  const holes: [number, number, number, number][] = [[-0.6, 0.6, F, F + 2.4], ...lowX.map((x) => [x - 0.5, x + 0.5, F + 0.9, F + 2.55] as [number, number, number, number]),
    ...upX.map((x) => [x - 0.48, x + 0.48, U + 0.75, U + 2.25] as [number, number, number, number])];
  wallH(P, SID(L as unknown as MLot), -hw, hw, F, top, zf + t / 2, t, holes); P('stone', wbox(MW + 0.2, F, L.d + 0.2), 0, F / 2, 0);
  lowX.forEach((x) => win(P, x, F + 0.9, 1.0, 1.65, zf, t, {lit: lit(), cur: true, grid: 'dh', trim: T, shut: L.accent}));
  upX.forEach((x) => win(P, x, U + 0.75, 0.96, 1.5, zf, t, {lit: lit(), cur: true, grid: 'dh', trim: T, shut: L.accent}));
  door(P, 0, F, zf, T, L.door, true, 1.1, true);
  porch(P, {x0: -1.45, x1: 1.45, zf, dp: 1.7, F, H: 2.75, post: 'round', roof: 'roof:' + L.roof, trim: T, gable: true, rail: false, stepsX: 0});
  for (const s of [-1, 1]) { const S = sub(P, s * hw, 0, -s * PI / 2); const hs: [number, number, number, number][] = [[-1.5, -0.5, F + 0.9, F + 2.55], [0.8, 1.8, U + 0.75, U + 2.25]];
    wallH(S, SID(L as unknown as MLot), -hd + t, hd - t, F, top, t / 2, t, s === gs ? [hs[1]] : hs); (s === gs ? [hs[1]] : hs).forEach((h) => win(S, (h[0] + h[1]) / 2, h[2], 1.0, h[3] - h[2], 0, t, {lit: lit(), cur: true, grid: 'dh', trim: T})); }
  P(SID(L as unknown as MLot), wbox(MW, top - F, t), 0, (top + F) / 2, hd - t / 2);
  P(T, wbox(MW + 0.16, 0.3, 0.16), 0, top - 0.12, zf - 0.05); P(T, wbox(MW + 0.06, 0.1, 0.08), 0, U - 0.02, zf - 0.03);
  for (const [x, z] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) P(T, wbox(0.22, top - F, 0.22), x, (top + F) / 2, z);
  const prof = pitchProf(hd, 0.45, top, hd * 0.82); roofP(P, 'roof:' + L.roof, MW, 0.3, prof, 0.16, T);
  for (const s of [-1, 1]) gableFill(P, SID(L as unknown as MLot), prof, top, s * hw, t, hd, [[0, 0.32, top + 0.7, top + 1.5]]);
  chimney(P, -gs * (hw - 0.7), 0.6, top + 0.5, 3.2, 'brick:#8a3e30');
  shrubs(P, -hw, hw, zf, L.seed, [[-1.7, 1.7]]);
  // the garage wing: lower box, gable roof (ridge along z), two doors, a window over them in the gable
  const GW = L.w - MW, gx = gs * (L.w / 2 - GW / 2), G = sub(put, gx, 0.4, 0), gd = L.d - 0.8, ghd = gd / 2, gtop = 3.1, gzf = -ghd;
  const gholes: [number, number, number, number][] = [[-GW / 2 + 0.55, -0.25, 0, 2.25], [0.25, GW / 2 - 0.55, 0, 2.25]];
  wallH(G, SID(L as unknown as MLot), -GW / 2, GW / 2, 0, gtop, gzf + t / 2, t, gholes);
  for (const c of [-1, 1]) garageDoor(G, c * (GW / 4 + 0.07), GW / 2 - 0.85, gzf, T);
  for (const s of [-1, 1]) G(SID(L as unknown as MLot), wbox(t, gtop, gd), s * (GW / 2 - t / 2), gtop / 2, 0); G(SID(L as unknown as MLot), wbox(GW, gtop, t), 0, gtop / 2, ghd - t / 2);
  G('slab', wbox(GW, 0.08, gd), 0, 0.04, 0);
  const GP = sub(G, 0, 0, PI / 2), gprof = pitchProf(GW / 2, 0.35, gtop, GW * 0.33); roofP(GP, 'roof:' + L.roof, gd, 0.3, gprof, 0.15, T);
  gableFill(GP, SID(L as unknown as MLot), gprof, gtop, -ghd, t, GW / 2, [[0, 0.5, gtop + 0.3, gtop + 1.2]]); gableFill(GP, SID(L as unknown as MLot), gprof, gtop, ghd, t, GW / 2);
  win(G, 0, gtop + 0.3, 1.0, 0.9, gzf, t, {lit: false, grid: 'none', trim: T});
  G(T, wbox(GW + 0.1, 0.22, 0.1), 0, gtop - 0.1, gzf - 0.04);
};
/** the one-storey ranch: long, low; brick wainscot, picture window, garage at the `garage` end. L.w ~ 18 */
const ranch: B = (put, L0) => {
  const L = L0 as unknown as SLot, gs = L.garage ?? 1, w = L.w, hw = w / 2, hd = L.d / 2, F = 0.3, top = F + 2.75, t = 0.16, lit = litOf(L as unknown as MLot), T = L.trim, zf = -hd;
  const gx = gs * (hw - 3.2), dx = -gs * 0.8, pic = -gs * 3.6, w2 = -gs * (hw - 1.4);
  const holes: [number, number, number, number][] = [[gx - 2.6, gx + 2.6, -0.3, 2.25], [dx - 0.5, dx + 0.5, F, F + 2.25], [pic - 1.6, pic + 1.6, F + 0.8, F + 2.35], [w2 - 0.55, w2 + 0.55, F + 0.95, F + 2.35]];
  wallH(put, SID(L as unknown as MLot), -hw, hw, F + 0.9, top, zf + t / 2, t, holes);
  wallH(put, 'brick:#9a5a44', -hw, hw, 0, F + 0.9, zf + t / 2, t + 0.04, holes);
  win(put, pic, F + 0.8, 3.2, 1.55, zf, t, {lit: lit(), cur: true, grid: 'none', trim: T}); for (const k of [-1, 1]) put(T, wbox(0.07, 1.55, 0.06), pic + k * 1.07, F + 1.58, zf + 0.06);
  win(put, w2, F + 0.95, 1.1, 1.4, zf, t, {lit: lit(), cur: true, grid: 'dh', trim: T, shut: L.accent});
  door(put, dx, F, zf, T, L.door, true, 1.0);
  for (let k = 0; k < 2; k++) put('stone', wbox(1.6, 0.15, 0.4), dx, 0.075 + k * 0.15, zf - 0.35 + k * 0.15 - 0.15);
  garageDoor(put, gx, 5.0, zf, T); put('slab', wbox(5.4, 0.06, L.d - 0.5), gx, 0.03, 0.2);
  for (const s of [-1, 1]) { const S = sub(put, s * hw, 0, -s * PI / 2); wallH(S, SID(L as unknown as MLot), -hd + t, hd - t, 0, top, t / 2, t, []); }
  put(SID(L as unknown as MLot), wbox(w, top, t), 0, top / 2, hd - t / 2);
  put(T, wbox(w + 0.1, 0.24, 0.1), 0, top - 0.12, zf - 0.04);
  const prof = pitchProf(hd, 0.75, top, hd * 0.45); roofP(put, 'roof:' + L.roof, w, 0.5, prof, 0.15, T);
  for (const s of [-1, 1]) gableFill(put, SID(L as unknown as MLot), prof, top, s * hw, t, hd);
  chimney(put, -gs * (hw - 4.5), 1.0, top + 0.6, 2.2, 'brick:#8a3e30');
  shrubs(put, -hw, hw, zf, L.seed, [[gx - 3, gx + 3], [dx - 1.1, dx + 1.1]]);
};

// ------------------------------------------------------------------ the school
function schoolSign() { const [c, g] = cv(2048, 256); g.fillStyle = '#f4f0e6'; g.fillRect(0, 0, 2048, 256); g.fillStyle = '#1e2a4a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'bold 132px Georgia, serif'; let s = 1; while (g.measureText('PLEASANT HILLS MIDDLE SCHOOL').width * s > 1960) s *= 0.96;
  g.save(); g.translate(1024, 136); g.scale(s, s); g.fillText('PLEASANT HILLS MIDDLE SCHOOL', 0, 0); g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
/** PLEASANT HILLS MIDDLE SCHOOL: L.w ~ 56, L.d ~ 16 */
const school: B = (put, L, labels, world) => {
  const {w, d} = L, hw = w / 2, hd = d / 2, F = 0.45, U = F + 3.8, top = F + 7.6, t = 0.3, zf = -hd, T = 'paint:#f4f0e6';
  const xs: number[] = []; for (let x = -hw + 2.2; x < hw - 1.5; x += 2.6) if (Math.abs(x) > 5.2) xs.push(x);
  const holes: [number, number, number, number][] = [...xs.flatMap((x) => [[x - 0.8, x + 0.8, F + 1.0, F + 3.2], [x - 0.8, x + 0.8, U + 0.9, U + 3.1]] as [number, number, number, number][]), [-4.6, 4.6, 0, top]];
  wallH(put, 'brick:#9a4632', -hw, hw, F, top, zf + t / 2, t, holes); put('stone', wbox(w + 0.3, F, d + 0.3), 0, F / 2, 0);
  for (const x of xs) for (const y of [F + 1.0, U + 0.9]) win(put, x, y, 1.6, 2.2, zf, t, {lit: false, grid: 'dh', trim: T, deep: 1.2, head: 'stone'});
  put(T, wbox(w + 0.3, 0.4, 0.3), 0, top - 0.2, zf - 0.1); put(T, wbox(w + 0.1, 0.16, 0.2), 0, U, zf - 0.06);
  put('brick:#9a4632', wbox(w, top - F, t), 0, (top + F) / 2, hd - t / 2); for (const s of [-1, 1]) put('brick:#9a4632', wbox(t, top - F, d), s * (hw - t / 2), (top + F) / 2, 0);
  put('tar', wbox(w, 0.3, d), 0, top + 0.15, 0); put(T, wbox(w + 0.4, 0.5, 0.4), 0, top + 0.25, zf - 0.05);
  // the entrance bay: projecting brick, tall white pilasters, a pediment, glass doors, the name band
  const E = sub(put, 0, zf - 0.9, 0), ew = 9.2, eh = top + 1.6;
  E('brick:#8e3e2c', wbox(ew, eh - F, 1.8), 0, (eh + F) / 2, 0);
  for (const x of [-3.9, -1.3, 1.3, 3.9]) E(T, wbox(0.5, eh - F - 1.2, 0.3), x, (eh + F - 1.2) / 2 + 0.0, -0.95);
  E('doorGlass', wbox(4.6, 2.6, 0.06), 0, F + 1.3, -0.92); for (const x of [-2.3, -0.8, 0.8, 2.3]) E('metalD', wbox(0.1, 2.7, 0.1), x, F + 1.35, -0.96); E('metalD', wbox(4.8, 0.12, 0.1), 0, F + 2.68, -0.96);
  E('wglass', wbox(4.6, 2.6, 0.04), 0, F + 4.5, -0.92); for (const x of [-1.15, 0, 1.15]) E(T, wbox(0.1, 2.6, 0.1), x, F + 4.5, -0.96);
  const sh = new THREE.Shape([new THREE.Vector2(-ew / 2 - 0.3, 0), new THREE.Vector2(ew / 2 + 0.3, 0), new THREE.Vector2(0, 2.0)]), pg = new THREE.ExtrudeGeometry(sh, {depth: 0.5, bevelEnabled: false}); pg.translate(0, 0, -0.25);
  E(T, pg, 0, eh, -0.7);
  for (let k = 0; k < 3; k++) E('stone', wbox(6.5, 0.15, 0.4), 0, F - 0.075 - k * 0.15, -1.1 - k * 0.4);
  labels.push({tex: schoolSign(), w: 8.6, h: 1.07, p: world(0, F + 6.55, zf - 1.83), ry: L.ry + PI});
  // roof units, a gym block behind
  for (const x of [-18, -6, 10, 20]) put('metalD', wbox(2.2, 1.1, 1.6), x, top + 0.85, 1.5);
  put('brick:#8a4030', wbox(22, 9.5, 18), hw - 13, 4.75, hd + 9); put('tar', wbox(22.2, 0.3, 18.2), hw - 13, 9.6, hd + 9);
};

export const SDESIGNS: Record<SKind, B> = {colonial, ranch, school, cape: DESIGNS.cape, gambrel: DESIGNS.gambrel, craft: DESIGNS.craft};
export function sBuilding(bag: Bag, labels: Label[], L: SLot) {
  const put = frameOf(bag, L.x, L.z, L.ry); SDESIGNS[L.kind](put, L as unknown as MLot, labels, (lx, y, lz) => lotW(L, lx, y, lz));
}

// ------------------------------------------------------------------ materials: the rectangle set + sunny-day interiors behind the glass
function garageTex() { const [c, g] = cv(512, 256); g.fillStyle = '#f2f0ea'; g.fillRect(0, 0, 512, 256);
  for (let r = 0; r < 4; r++) { g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(0, r * 64, 512, 3); for (let k = 0; k < 4; k++) { g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 3; g.strokeRect(k * 128 + 10, r * 64 + 12, 108, 42); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
let _sm: ((k: string) => THREE.Material) | null = null;
export function shMats() {
  if (_sm) return _sm; const base = mapleMats(), M: Record<string, THREE.Material> = {}, std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...o});
  const X: Record<string, () => THREE.Material> = {
    roomDark: () => std({color: '#4a4038', roughness: 1}), roomLit: () => std({color: '#6a5a48', emissive: '#ffd8a8', emissiveIntensity: 0.12, roughness: 1}), floorIn: () => std({color: '#6a4e36', roughness: 0.9}),
    curtLit: () => std({color: '#f2ece0', roughness: 1}), curtDark: () => std({color: '#e8e0d0', roughness: 1}), room0: () => std({color: '#3a322c', roughness: 1}),
    wglass: () => new THREE.MeshPhysicalMaterial({color: '#9ab4cc', roughness: 0.04, metalness: 0.2, transparent: true, opacity: 0.32, depthWrite: false, envMapIntensity: 1.0}),
    garage: () => std({map: garageTex(), roughness: 0.6}), lampS: () => std({color: '#2a2a2a', roughness: 0.4, metalness: 0.5}), slab: () => std({color: '#b8b4ac', roughness: 0.9}),
    doorGlass: () => new THREE.MeshPhysicalMaterial({color: '#6a8aa4', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.55}), metalD: () => std({color: '#5a5e64', roughness: 0.4, metalness: 0.6}),
  };
  return (_sm = (key: string) => (M[key] ??= X[key]?.() ?? base(key)));
}
export {wbox, R, lotW, signTex, type V3};
