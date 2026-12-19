// ENGINE kit searchhistory/brow (2026-12-19, 21_searchhistory): SEARCH HISTORY - what you searched yesterday shows up on your forehead.
// Drawn in the head's own frame (studs; <Roblox onHead={...}>): the patch follows the head's superellipse surface, 14 mm out (over the face
// decal, polygon offset, no depth write: no z-fight). Styles:
//   bar    - one search in a search-box pill (magnifier, dark text)          list - search-history rows (clock icon + text; red rows in red)
//   incog  - the dark INCOGNITO badge (hat + glasses)                         every style can glow (makeup makes it glow) and type live
// <BrowRing>: the Times Square LED band round the whole head (2 rows scrolling opposite ways, the red search in the middle of the front).
// <BrowLoad>: a spinning loading wheel on the forehead.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {specOf} from '../../chars/roblox';

const PI = Math.PI, N = 2.7, BT = 0.3;
const sePow = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);
/** the head surface radius scale at height y (head-local), from the head's capsRings profile (top bevel BT) */
const shrink = (Hh: number, y: number) => { const y0 = Hh - BT; if (y <= y0) return 0; const a = Math.asin(Math.min(1, (y - y0) / BT)); return BT - Math.cos(a) * BT; };
/** a band patch on the head: angle -T..T (0 = front), heights y0..y1, `out` studs off the surface. u follows the arc length. */
function bandGeo(rx: number, rz: number, Hh: number, T: number, y0: number, y1: number, out: number, follow = true, seg = 48, rows = 8) {
  const e = 2 / N, P: number[] = [], U: number[] = [], I: number[] = [];
  const at = (th: number, r: number): [number, number] => [(rx - r + out) * sePow(Math.sin(th), e), (rz - r + out) * sePow(Math.cos(th), e)];
  const ym = (y0 + y1) / 2, len: number[] = [0];
  for (let i = 1; i <= seg; i++) { const a = at(-T + 2 * T * (i - 1) / seg, follow ? shrink(Hh, ym) : 0), b = at(-T + 2 * T * i / seg, follow ? shrink(Hh, ym) : 0); len.push(len[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const L = len[seg];
  for (let j = 0; j <= rows; j++) { const y = y0 + (y1 - y0) * j / rows, r = follow ? shrink(Hh, y) : 0;
    for (let i = 0; i <= seg; i++) { const [x, z] = at(-T + 2 * T * i / seg, r); P.push(x, y, z); U.push(len[i] / L, j / rows); } }
  for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + 1, c = a + seg + 1, d = c + 1; I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  return {g, L};
}
type Dims = {rx: number; rz: number; Hh: number};
const dims = (who: string): Dims => { const s = specOf(who); return {rx: s.headW / 2, rz: s.headD / 2, Hh: s.headH / 2}; };
/** the forehead patch of a character: angle +-1.0 rad, from just over the brows to under the hairline */
const FH = {T: 1.02, y0: 0.36, y1: 0.84};

// ------------------------------------------------------------------ drawing
const FONT = '"Helvetica Neue", Helvetica, Arial, "Liberation Sans", sans-serif';
const fit = (g: CanvasRenderingContext2D, txt: string, maxW: number, px: number, wt = 'bold') => { let s = px; g.font = `${wt} ${s}px ${FONT}`; while (g.measureText(txt).width > maxW && s > 8) { s *= 0.94; g.font = `${wt} ${s}px ${FONT}`; } return s; };
function glass(g: CanvasRenderingContext2D, x: number, y: number, r: number, col: string) { g.strokeStyle = col; g.lineWidth = r * 0.34; g.beginPath(); g.arc(x - r * 0.15, y - r * 0.15, r * 0.6, 0, 7); g.stroke();
  g.lineCap = 'round'; g.beginPath(); g.moveTo(x + r * 0.28, y + r * 0.28); g.lineTo(x + r * 0.8, y + r * 0.8); g.stroke(); }
function clock(g: CanvasRenderingContext2D, x: number, y: number, r: number, col: string) { g.strokeStyle = col; g.lineWidth = r * 0.2; g.beginPath(); g.arc(x, y, r * 0.75, -PI * 0.75, PI * 1.1); g.stroke();
  g.beginPath(); g.moveTo(x - r * 0.95, y - r * 0.75); g.lineTo(x - r * 0.55, y - r * 0.42); g.lineTo(x - r * 0.95, y - r * 0.25); g.fillStyle = col; g.fill();
  g.beginPath(); g.moveTo(x, y - r * 0.42); g.lineTo(x, y); g.lineTo(x + r * 0.3, y + r * 0.22); g.stroke(); }
const pill = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => { const r = h / 2; g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.arc(x + w - r, y + r, r, -PI / 2, PI / 2); g.lineTo(x + r, y + h); g.arc(x + r, y + r, r, PI / 2, PI * 1.5); g.closePath(); };
export type BrowStyle = 'bar' | 'list' | 'incog';
/** draw the forehead content onto a canvas of aspect `asp` (w / h). typed: characters of the LAST line shown (live typing), cur: the cursor on */
function drawBrow(style: BrowStyle, lines: string[], red: number[], asp: number, typed: number | undefined, cur: boolean, big: number) {
  const W = 2048, H = Math.round(W / asp), [c, g] = cv(W, H); g.clearRect(0, 0, W, H); g.textBaseline = 'middle'; g.lineJoin = 'round';
  // the visible middle of the patch (the sides curve away): keep text inside |u - 0.5| < 0.36
  const X0 = W * 0.14, X1 = W * 0.86, MW = X1 - X0;
  const show = (i: number) => (typed !== undefined && i === lines.length - 1 ? lines[i].slice(0, Math.max(0, Math.floor(typed))) : lines[i]);
  if (style === 'incog') { const h = H * 0.62, w = MW * 0.92, x = W / 2 - w / 2, y = H / 2 - h / 2;
    g.fillStyle = '#26282e'; pill(g, x, y, w, h); g.fill(); g.lineWidth = h * 0.06; g.strokeStyle = '#4a4e58'; g.stroke();
    // the hat + glasses icon
    const ix = x + h * 0.62, iy = H / 2; g.fillStyle = '#e8eaf0'; g.fillRect(ix - h * 0.32, iy - h * 0.1, h * 0.64, h * 0.07); g.beginPath(); g.moveTo(ix - h * 0.2, iy - h * 0.1); g.lineTo(ix - h * 0.14, iy - h * 0.32); g.lineTo(ix + h * 0.14, iy - h * 0.32); g.lineTo(ix + h * 0.2, iy - h * 0.1); g.fill();
    g.lineWidth = h * 0.05; g.strokeStyle = '#e8eaf0'; for (const s of [-1, 1]) { g.beginPath(); g.arc(ix + s * h * 0.15, iy + h * 0.13, h * 0.1, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(ix - h * 0.05, iy + h * 0.13); g.lineTo(ix + h * 0.05, iy + h * 0.13); g.stroke();
    const s = fit(g, 'INCOGNITO', w - h * 1.5, h * 0.5); g.fillStyle = '#ffffff'; g.fillText('INCOGNITO', x + h * 1.15, H / 2 + s * 0.04); return c; }
  if (style === 'bar') { const n = lines.length, gap = H * 0.05, h = Math.min(H * 0.86 * big, (H - gap * (n + 1)) / n);
    lines.forEach((ln, i) => { const y = gap + i * (h + gap) + (H - n * h - (n + 1) * gap) / 2, x = X0 - h * 0.12, w = MW + h * 0.24, isRed = red.includes(i), txt = show(i);
      g.fillStyle = '#ffffff'; pill(g, x, y, w, h); g.fill(); g.lineWidth = h * 0.05; g.strokeStyle = isRed ? '#e0262a' : '#9aa2b4'; g.stroke();
      const gr = Math.min(h * 0.3, H * 0.16); glass(g, x + gr * 1.6, y + h / 2, gr, isRed ? '#d8202a' : '#4a5060');
      // one line when it fits big, else two lines (wrapped at the space nearest the middle): big letters read on a phone
      const tx = x + gr * 3.0, tw = w - (tx - x) - h * 0.2, one = (() => { g.font = `bold ${h * 0.5}px ${FONT}`; return g.measureText(ln).width <= tw; })();
      let parts = [ln]; if (!one && n === 1 && ln.includes(' ')) { const sp = [...ln].map((ch, k) => (ch === ' ' ? k : -1)).filter((k) => k > 0), mid = sp.reduce((m, k) => (Math.abs(k - ln.length / 2) < Math.abs(m - ln.length / 2) ? k : m), sp[0]); parts = [ln.slice(0, mid), ln.slice(mid + 1)]; }
      const lh = parts.length > 1 ? h * 0.4 : h * 0.5; let s = lh; for (const q of parts) s = Math.min(s, fit(g, q, tw, lh));
      g.font = `bold ${s}px ${FONT}`; g.fillStyle = isRed ? '#c8141a' : '#0e1118';
      // live typing: reveal characters across the parts in order; the cursor sits after the last typed character
      let left = txt.length; const vis = parts.map((q) => { const v = q.slice(0, Math.max(0, Math.min(q.length, left))); left -= q.length + 1; return v; });
      const ck = Math.max(0, vis.reduce((m, v, k) => (v.length > 0 ? k : m), 0));
      g.strokeStyle = g.fillStyle as string; g.lineWidth = s * 0.07;   // thicker letters: they stay black under bright light and bloom
      vis.forEach((v, k) => { const yy = y + h / 2 + (k - (parts.length - 1) / 2) * s * 1.12 + s * 0.04; g.strokeText(v, tx, yy); g.fillText(v, tx, yy);
        if (cur && i === n - 1 && k === ck) { const vw = g.measureText(v).width; g.fillStyle = '#2a6ae8'; g.fillRect(tx + vw + s * 0.06, yy - s * 0.5, s * 0.08, s); g.fillStyle = isRed ? '#c8141a' : '#0e1118'; } }); });
    return c; }
  // list: rows, clock icons, auto-sized to fill the patch
  const n = lines.length, rh = Math.min(H * 0.34 * big, H / (n + 0.4)), top = (H - rh * n) / 2;
  lines.forEach((ln, i) => { const y = top + rh * (i + 0.5), isRed = red.includes(i), txt = show(i), s = fit(g, ln, MW - rh * 1.1, rh * 0.62);
    g.fillStyle = isRed ? 'rgba(255,236,236,0.92)' : 'rgba(255,255,255,0.86)'; pill(g, X0 - rh * 0.3, y - rh * 0.44, MW + rh * 0.5, rh * 0.88); g.fill();
    clock(g, X0 + rh * 0.22, y, rh * 0.3, isRed ? '#d8202a' : '#7a808e');
    g.fillStyle = isRed ? '#d01e24' : '#1e222c'; g.font = `bold ${s}px ${FONT}`; g.fillText(txt, X0 + rh * 0.66, y + s * 0.04); });
  return c;
}
const TEX = new Map<string, THREE.CanvasTexture>();
const texOf = (key: string, f: () => HTMLCanvasElement) => { let t = TEX.get(key); if (!t) { t = new THREE.CanvasTexture(f()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; TEX.set(key, t); } return t; };

export type BrowP = {who: string; lines: string[]; style?: BrowStyle; red?: number[]; k?: number; glow?: number; typed?: number; cursor?: boolean; big?: number; y0?: number; y1?: number; T?: number; pop?: boolean};
/** the forehead text. k = how much it shows (0..1, fades in), glow = emissive (makeup), typed/cursor = live typing of the last line */
export const Brow: React.FC<BrowP> = ({who, lines, style = 'bar', red = [], k = 1, glow = 0, typed, cursor = false, big = 1, y0, y1, T, pop = false}) => {
  const d = dims(who), tt = T ?? FH.T, a = (y0 ?? FH.y0) * d.Hh, b = (y1 ?? FH.y1) * d.Hh;
  const geo = useMemo(() => bandGeo(d.rx, d.rz, d.Hh, tt, a, b, 0.014), [who, tt, a, b]);
  const asp = geo.L / (b - a), key = [style, lines.join('|'), red.join(','), asp.toFixed(2), typed === undefined ? '' : Math.floor(typed), cursor ? 1 : 0, big].join('#');
  const tex = texOf(key, () => drawBrow(style, lines, red, asp, typed, cursor, big));
  const m = useMemo(() => new THREE.MeshLambertMaterial({transparent: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, depthWrite: false, emissive: '#ffffff'}), []);
  m.map = tex; m.emissiveMap = tex; m.emissiveIntensity = 0.32 + glow * 1.2; m.opacity = Math.min(1, Math.max(0, k)); m.needsUpdate = m.userData.k !== key; m.userData.k = key;
  if (k <= 0.001) return null;
  // pop: the patch springs out of the forehead (ease-out-back), scaled about a point just in front of the face so it never sinks into the head
  const u = Math.min(1, Math.max(0, k)), c1 = 1.9, sc = pop ? Math.max(0.05, 1 + (c1 + 1) * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2)) : 1, fz = d.rz + 0.02, fy = (a + b) / 2;
  if (pop) m.opacity = Math.min(1, u * 3);
  return <><group position={[0, fy, fz]} scale={sc}><mesh geometry={geo.g} material={m} renderOrder={5} position={[0, -fy, -fz]} /></group>
    {glow > 0.5 && <pointLight position={[0, (a + b) / 2, d.rz + 0.5]} intensity={1.2 * glow} distance={1.6} decay={1.5} color="#bfe0ff" />}</>;
};

/** the loading wheel on the forehead (12 dots, a bright head chasing round). t seconds */
export const BrowLoad: React.FC<{who: string; t: number; k?: number; s?: number}> = ({who, t, k = 1, s = 1}) => {
  const d = dims(who), y = 0.58 * d.Hh, z = d.rz - shrink(d.Hh, y) + 0.02;
  const tex = texOf('spin', () => { const W = 256, [c, g] = cv(W, W); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, v = (i + 1) / 12; g.fillStyle = `rgba(40,48,64,${0.15 + 0.85 * v})`;
    g.beginPath(); g.arc(W / 2 + Math.sin(a) * 92, W / 2 - Math.cos(a) * 92, 15 + 9 * v, 0, 7); g.fill(); } return c; });
  const m = useMemo(() => new THREE.MeshStandardMaterial({map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, roughness: 0.5, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.1}), [tex]);
  m.opacity = Math.min(1, Math.max(0, k)); if (k <= 0.001) return null;
  const step = Math.floor(t * 12) / 12;   // a real spinner ticks dot to dot
  return <group position={[0, y, z]} rotation-x={-0.25}><mesh rotation-z={-step * 2 * PI} material={m} renderOrder={6}><planeGeometry args={[0.32 * s, 0.32 * s]} /></mesh></group>;
};

// ------------------------------------------------------------------ the Times Square band
function ledTex(items: string[], col: string, redItem: string | undefined, bg: string) {
  const H = 160, [, mg] = cv(10, 10), sep = '   \u2022   ', BIG = `bold 104px ${FONT}`, RED = `bold 66px ${FONT}`;
  /** the red search is set on two lines (smaller) so the whole of it fits across the front of the head */
  const redLines = (it: string) => { const w = it.split(' '); let best = 1, bd = 1e9; for (let i = 1; i < w.length; i++) { mg.font = RED;
    const d = Math.abs(mg.measureText(w.slice(0, i).join(' ')).width - mg.measureText(w.slice(i).join(' ')).width); if (d < bd) { bd = d; best = i; } }
    return [w.slice(0, best).join(' '), w.slice(best).join(' ')]; };
  const widthOf = (it: string) => { if (it === redItem) { mg.font = RED; return Math.max(...redLines(it).map((l) => mg.measureText(l).width)); } mg.font = BIG; return mg.measureText(it).width; };
  mg.font = BIG; const sw = mg.measureText(sep).width, w = Math.ceil(items.reduce((a, it) => a + widthOf(it) + sw, 0)), W = Math.min(16384, Math.max(2048, w)), [c, g] = cv(W, H);
  g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,0.05)'; for (let y = 6; y < H; y += 12) for (let x = 6; x < W; x += 12) g.fillRect(x, y, 3, 3);
  g.textBaseline = 'middle'; let x = (W - w) / 2, redX = W / 2;
  for (const it of items) { const isRed = it === redItem, iw = widthOf(it);
    if (isRed) { redX = x + iw / 2; g.font = RED; g.shadowColor = '#ff2a2a'; g.shadowBlur = 16; g.fillStyle = '#ff3a30'; g.textAlign = 'center';
      const [a, b] = redLines(it); g.fillText(a, x + iw / 2, H / 2 - 33); g.fillText(b, x + iw / 2, H / 2 + 39); g.textAlign = 'left'; }
    else { g.font = BIG; g.shadowColor = col; g.shadowBlur = 18; g.fillStyle = col; g.fillText(it, x, H / 2 + 4); }
    x += iw; g.font = BIG; g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillText(sep, x, H / 2 + 4); x += sw; }
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, 0, W, 5); g.fillRect(0, H - 5, W, 5);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 16; return {t, W, redX};
}
const LED = new Map<string, {t: THREE.CanvasTexture; W: number; redX: number}>(), RG = new Map<string, {g: THREE.BufferGeometry; L: number}>();
const RING = {out: 0.17, rowH: 0.27, step: 0.29, top: 0.97};
/** the LED band round the head: rows of searches scrolling opposite ways (t seconds). k = how far round the head it has grown (0..1, from the
 *  front out both ways); hold 0..1 = the row holding `red` slides it to the front (or, with back, to the back of the head) and stops there.
 *  The text repeats a whole number of times round the closed loop, so there is no seam at the back. */
export const BrowRing: React.FC<{who: string; t: number; rows: string[][]; red?: string; k?: number; speed?: number; hold?: number; back?: boolean}> = ({who, t, rows, red, k = 1, speed = 0.35, hold = 0, back = false}) => {
  const d = dims(who), kq = Math.max(0.05, Math.min(1, Math.round(k * 40) / 40));
  const mats = useMemo(() => rows.map((items, i) => { const key = items.join('|') + red + i;
    if (!LED.has(key)) LED.set(key, ledTex(items, i % 2 ? '#ffd23a' : '#f4f6ff', red, '#0a0c14')); const L = LED.get(key)!, map = L.t.clone(); map.needsUpdate = true;
    return {L, m: new THREE.MeshStandardMaterial({map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: 0.9, roughness: 0.4, side: THREE.DoubleSide, transparent: true}), has: items.includes(red ?? '\u0000')}; }),
    [who, rows.map((r) => r.join('|')).join('/'), red]);
  if (k <= 0.001) return null;
  return <>{mats.map((p, i) => { const y1 = (RING.top - i * RING.step) * d.Hh, y0 = y1 - RING.rowH * d.Hh, gk = `${who}:${i}:${kq}`;
    if (!RG.has(gk)) RG.set(gk, bandGeo(d.rx, d.rz, d.Hh, PI * kq, y0, y1, RING.out, false, Math.max(8, Math.round(96 * kq)), 2));
    const fk = `${who}:${i}:1`; if (!RG.has(fk)) RG.set(fk, bandGeo(d.rx, d.rz, d.Hh, PI, y0, y1, RING.out, false, 96, 2));
    const G = RG.get(gk)!, map = p.m.map!, Lf = RG.get(fk)!.L, repFull = Math.max(1, Math.round(Lf / ((y1 - y0) * p.L.W / 160))), rep = repFull * G.L / Lf, dir = i % 2 ? -1 : 1;
    const still = p.L.redX / p.L.W - (back ? 0 : 0.5) * rep, r0 = dir * t * speed * 2048 / p.L.W, dr = r0 - still, run = still + dr - Math.round(dr), hk = p.has ? Math.min(1, Math.max(0, hold)) : 0;
    map.repeat.set(rep, 1); map.offset.x = run + (still - run) * hk; p.m.opacity = Math.min(1, k * 4);
    return <mesh key={i} geometry={G.g} material={p.m} renderOrder={5} />; })}</>;
};
