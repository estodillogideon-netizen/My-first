// ENGINE kit papertown/paper (2026-12-15, 17_papertown): PAPER - every surface of the paper town.
// One neutral fibre map (tinted by each material's colour) + its bump, card edges, the GRANDFATHER'S LETTER (the handwriting on the inside
// of the whole town: one continuous letter laid over the flat sheet, 240 x 150 m), the town map painted on the sheet (streets, lawns, plaza),
// and global uniforms: WET (rain darkens paper and makes it a little shiny), SAG (wet roofs sag), NIGHT (lit window glow).
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {preloadFont} from './fonts';

export type V3 = [number, number, number];
const PI2 = Math.PI * 2;
export const R = (s: number) => { s = Math.abs(Math.floor(s)) % 2147483646 || 1; return () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647); };
export const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const ctex = (c: HTMLCanvasElement, srgb = true, rep = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };

/** the sheet: the whole town is one sheet of paper. Its corner (the dog-ear Ivy pulls) is under the clock tower, at (x0, z1) = the end of the letter. */
export const SHEET = {x0: -240, x1: 240, z0: -150, z1: 150};
export const SHEET_W = SHEET.x1 - SHEET.x0, SHEET_D = SHEET.z1 - SHEET.z0;
/** letter UV of a world point. Read from above with -z up the screen: the top of the letter is at z0 (south... the beach side), the last line at z1.
 *  (canvas row 0 = z0; CanvasTexture flipY: v = 1 at row 0) */
export const letterUV = (x: number, z: number): [number, number] => [(x - SHEET.x0) / SHEET_W, (SHEET.z1 - z) / SHEET_D];

// ------------------------------------------------------------------ global uniforms
export const PU = {wet: {value: 0}, sag: {value: 0}, night: {value: 0}, time: {value: 0}, inkRun: {value: 0},
  /** world direction TO the sun and its colour x strength: paper is thin, the sun shines THROUGH a sheet onto its shadow side (set per look in the set) */
  sunDir: {value: new THREE.Vector3(-0.4, 0.7, 0.4).normalize()}, sunCol: {value: new THREE.Color('#ffe8c8')}};

// ------------------------------------------------------------------ fonts
preloadFont('Homemade Apple', 'paper/homemade_apple.woff2');
preloadFont('Caveat', 'paper/caveat.woff2');
export const HAND = '"Homemade Apple", "Caveat", cursive', NOTE = '"Caveat", cursive';

// ------------------------------------------------------------------ fibre (neutral, tinted by colour)
let _fib: {map: THREE.Texture; bump: THREE.Texture} | null = null;
/** 1024 px tile = 1.2 m: long soft fibres, a faint cloudy formation, tiny specks. Near white (the material colour tints it). */
export function fibre() {
  if (_fib) return _fib;
  const N = 1024, [c, g] = cv(N, N), [b, bg] = cv(N, N), r = R(77);
  g.fillStyle = '#f4f2ee'; g.fillRect(0, 0, N, N); bg.fillStyle = '#808080'; bg.fillRect(0, 0, N, N);
  const wrapDo = (x: number, y: number, rad: number, fn: (dx: number, dy: number) => void) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) if (x + ox + rad > 0 && x + ox - rad < N && y + oy + rad > 0 && y + oy - rad < N) fn(ox, oy); };
  // formation: cloudy density (thicker / thinner pulp)
  for (let i = 0; i < 260; i++) { const x = r() * N, y = r() * N, rad = 30 + r() * 120, dark = r() < 0.5, a = 0.045 + r() * 0.05;
    wrapDo(x, y, rad, (ox, oy) => { for (const [ctx, col] of [[g, dark ? `rgba(150,140,125,${a})` : `rgba(255,255,255,${a})`], [bg, dark ? `rgba(40,40,40,${a * 1.4})` : `rgba(220,220,220,${a * 1.4})`]] as [CanvasRenderingContext2D, string][]) {
      const gr = ctx.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad); gr.addColorStop(0, col); gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); ctx.fillStyle = gr; ctx.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2); } }); }
  // fibres: short curved hairs, light and dark
  for (let i = 0; i < 9000; i++) { const x = r() * N, y = r() * N, L = 6 + r() * 30, a = r() * Math.PI * 2, bend = (r() - 0.5) * 0.8, lt = r() < 0.55;
    const x1 = x + Math.cos(a) * L, y1 = y + Math.sin(a) * L, mx = (x + x1) / 2 + Math.cos(a + 1.57) * bend * L * 0.3, my = (y + y1) / 2 + Math.sin(a + 1.57) * bend * L * 0.3;
    wrapDo(x, y, L + 4, (ox, oy) => { for (const [ctx, col] of [[g, lt ? 'rgba(255,255,255,0.3)' : 'rgba(120,110,95,0.1)'], [bg, lt ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.16)']] as [CanvasRenderingContext2D, string][]) {
      ctx.strokeStyle = col; ctx.lineWidth = 0.6 + r() * 0.7; ctx.beginPath(); ctx.moveTo(x + ox, y + oy); ctx.quadraticCurveTo(mx + ox, my + oy, x1 + ox, y1 + oy); ctx.stroke(); } }); }
  // specks (pulp inclusions)
  for (let i = 0; i < 900; i++) { const x = r() * N, y = r() * N, s = 0.5 + r() * 1.3; g.fillStyle = `rgba(110,100,85,${0.06 + r() * 0.1})`; g.fillRect(x, y, s, s); bg.fillStyle = 'rgba(30,30,30,0.15)'; bg.fillRect(x, y, s, s); }
  return (_fib = {map: ctex(c), bump: ctex(b, false)});
}
let _crease: THREE.Texture | null = null;
/** fold creases (the paper was folded flat once): long straight valley lines (dark) with a lit ridge beside them, a few soft crumple marks.
 *  Mid grey = no change (the shader multiplies by 0.55 + 0.9 * r). Tiles every ~7 m. */
export function creaseTex() {
  if (_crease) return _crease; const N = 1024, [c, g] = cv(N, N), r = R(303); const mid = 0.5 / 0.9 * 255 + 0; g.fillStyle = `rgb(${mid | 0},${mid | 0},${mid | 0})`; g.fillRect(0, 0, N, N);
  const base = 0.45 / 0.9;   // value giving x1.0
  const v = (k: number) => { const q = Math.round((base + k) * 255); return `rgba(${q},${q},${q},`; };
  g.fillStyle = `rgb(${Math.round(base * 255)},${Math.round(base * 255)},${Math.round(base * 255)})`; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 7; i++) { const a = r() < 0.5 ? (r() - 0.5) * 0.3 : Math.PI / 2 + (r() - 0.5) * 0.3, cx = r() * N, cy = r() * N, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, L = N * 1.5;
    for (const o of [-N, 0, N]) for (const p of [-N, 0, N]) { const x0 = cx + o - dx * L, y0 = cy + p - dy * L, x1 = cx + o + dx * L, y1 = cy + p + dy * L;
      for (const [off, col, wd] of [[0, v(-0.1) + '0.9)', 2.2], [2.5, v(0.07) + '0.8)', 2.5], [-2.2, v(-0.04) + '0.6)', 3.5], [6, v(0.03) + '0.5)', 7]] as [number, string, number][]) {
        g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); g.moveTo(x0 + nx * off, y0 + ny * off); g.lineTo(x1 + nx * off, y1 + ny * off); g.stroke(); } } }
  for (let i = 0; i < 40; i++) { const x = r() * N, y = r() * N, rad = 20 + r() * 60, gr = g.createRadialGradient(x, y, 0, x, y, rad), d = r() < 0.5; gr.addColorStop(0, v(d ? -0.03 : 0.025) + '0.8)'); gr.addColorStop(1, v(0) + '0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return (_crease = t);
}
let _flute: THREE.Texture | null = null;
/** the CUT EDGE of corrugated cardboard, 4 flutes per tile: a pale liner on each face, the wavy kraft flute between them, the
 *  tunnels of the flutes in shadow. u runs along the edge (4 flutes), v across the board's thickness. */
export function fluteTex() {
  if (_flute) return _flute; const W = 512, H = 128, [c, g] = cv(W, H), r = R(808), lin = 15, A = (H - 2 * lin) / 2 - 7, mid = H / 2;
  g.fillStyle = '#5e4a36'; g.fillRect(0, 0, W, H);
  // the tunnels: dark at the back, lighter toward the flute paper
  for (let x = 0; x < W; x++) { const y = mid + A * Math.sin(x / W * PI2 * 4);
    for (const [y0, y1] of [[lin, y], [y, H - lin]]) { const gr = g.createLinearGradient(0, y0, 0, y1); const up = y0 === lin;
      gr.addColorStop(0, up ? '#4a3a2a' : '#8a7152'); gr.addColorStop(1, up ? '#8a7152' : '#4a3a2a'); g.fillStyle = gr; g.fillRect(x, y0, 1, y1 - y0); } }
  // the flute: a wavy strip of kraft paper
  g.strokeStyle = '#d6bc90'; g.lineWidth = 9; g.beginPath(); for (let x = -4; x <= W + 4; x++) { const y = mid + A * Math.sin(x / W * PI2 * 4); x < -3 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
  g.strokeStyle = 'rgba(255,240,210,0.55)'; g.lineWidth = 2.5; g.beginPath(); for (let x = -4; x <= W + 4; x++) { const y = mid - 3 + A * Math.sin(x / W * PI2 * 4); x < -3 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
  // the two liners (the coloured faces of the board, cut: their white core)
  for (const y0 of [0, H - lin]) { g.fillStyle = '#f1ebdf'; g.fillRect(0, y0, W, lin); g.fillStyle = 'rgba(90,70,50,0.35)'; g.fillRect(0, y0 === 0 ? lin - 2 : y0, W, 2); }
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,250,235' : '70,55,40'},${0.05 + r() * 0.08})`; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1); }   // pulp grain
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 16; return (_flute = t);
}
/** corrugated board: flute pitch (m) at house scale, and the wall board's thickness */
export const FLUTE = {pitch: 0.16, th: 0.11};
/** metres per fibre tile */
export const FIB = 1.2;

// ------------------------------------------------------------------ material patch: wet + sag + detail fibre in world space
type MatO = {rib?: boolean; crease?: boolean; glow?: boolean; vc?: boolean; color: string; rough?: number; bump?: number; side?: THREE.Side; map?: THREE.Texture | null; emissive?: string; emI?: number; sag?: boolean; world?: boolean; tr?: number};
const MATS = new Map<string, THREE.MeshStandardMaterial>();
/** paper card. world = fibre mapped in world space (big pieces: ground, hills) instead of the UVs. sag = this is a roof (bends with PU.sag). */
export function paperMat(key: string, o: MatO): THREE.MeshStandardMaterial {
  const k = key + JSON.stringify({...o, map: o.map ? o.map.uuid : null}); if (MATS.has(k)) return MATS.get(k)!;
  const F = fibre(), m = new THREE.MeshStandardMaterial({color: o.color, roughness: o.rough ?? 0.93, metalness: 0, map: o.map ?? F.map, bumpMap: F.bump, bumpScale: o.bump ?? 0.35, side: o.side ?? THREE.FrontSide,
    emissive: o.emissive ?? '#000000', emissiveIntensity: o.emI ?? 0, vertexColors: !!o.vc});
  m.onBeforeCompile = (s) => {
    s.uniforms.uWet = PU.wet; s.uniforms.uSag = PU.sag; s.uniforms.uGlow = PU.night; s.uniforms.uSunDir = PU.sunDir; s.uniforms.uSunCol = PU.sunCol; s.uniforms.uCrease = {value: o.crease ? creaseTex() : null};
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uSag;\nvarying vec3 vPW;' + (o.sag ? '\nattribute vec2 aSag;' : ''))
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.sag ? '{ vec2 q = aSag; float b = sin(3.14159 * clamp(q.x, 0.0, 1.0)) * sin(3.14159 * clamp(q.y, 0.0, 1.0)); transformed.z -= uSag * 0.55 * b; }' : ''}`)
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvPW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uWet;\nuniform vec3 uSunDir; uniform vec3 uSunCol;\nvarying vec3 vPW;')
      // translucency: the sun through the paper lights its shadow side with the paper's own colour (a soft glow, as real card does)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 nW = normalize(inverseTransformDirection(normal, viewMatrix)); float bt = max(0.0, -dot(nW, uSunDir));
          totalEmissiveRadiance += diffuseColor.rgb * uSunCol * (bt * 0.75 + 0.25) * bt * ${(o.tr ?? 0.1).toFixed(3)} * (1.0 - uWet * 0.5); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.42, uWet * 0.8);')
      .replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb *= mix(1.0, 0.62, uWet);`);
    if (o.crease) s.fragmentShader = s.fragmentShader.replace('uniform float uWet;', 'uniform float uWet; uniform sampler2D uCrease;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n#ifdef USE_MAP\n{ vec3 cr = texture2D(uCrease, vMapUv * 0.17).rgb; diffuseColor.rgb *= (0.78 + cr.r * 0.44); }\n#endif');
    // corrugated board: the flutes behind the liner show as very faint vertical ribs (faded out before they could alias)
    if (o.rib) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      #ifdef USE_MAP
      { float cx = vMapUv.x * ${(FIB / 0.16).toFixed(4)}; float fw = fwidth(cx); float rb = 0.5 + 0.5 * cos(6.28318 * cx);
        diffuseColor.rgb *= 1.0 - 0.05 * rb * (1.0 - smoothstep(0.18, 0.45, fw)); }
      #endif`);
    if (o.glow) s.fragmentShader = s.fragmentShader.replace('uniform float uWet;', 'uniform float uWet; uniform float uGlow;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance += vColor.rgb * vec3(1.0, 0.62, 0.3) * uGlow * 0.09;\n#endif');
    if (o.world) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#ifdef USE_MAP\n vec4 sampledDiffuseColor = texture2D(map, vPW.xz / ${FIB.toFixed(2)});\n diffuseColor *= sampledDiffuseColor;\n#endif`)
      .replace('#include <bumpmap_pars_fragment>', '#include <bumpmap_pars_fragment>');
  };
  m.customProgramCacheKey = () => 'paper' + (o.sag ? 's' : '') + (o.world ? 'w' : '') + (o.vc ? 'c' : '') + (o.glow ? 'g' : '') + (o.crease ? 'k' : '') + (o.rib ? 'r' : '') + 't' + (o.tr ?? 0.1);
  MATS.set(k, m); return m;
}

// ------------------------------------------------------------------ the letter
/** the grandfather's letter. It is written on the inside of the whole town. The last line is at the bottom, by the clock-tower corner. */
export const LETTER = `My dearest Ivy, I am writing down everything, so that nothing is ever lost again. The bakery on Mill Street with the blue door and the bell that always stuck. Mrs. Abernathy's roses, red and white, and her cat that slept on the post box. The bridge where you dropped your shoe and laughed so hard you hiccuped for an hour. Mr. Hobbs and his terrible sneezes. The clock tower that was always four minutes late, and nobody minded. The school with the crooked weather vane. Your mother humming in the kitchen. The lamp lighter, the milk cart, the swings by the river, the smell of rain on warm stones. Every house, every neighbor, every street, every window, every door. And your laugh, Ivy, the sound of it, like a little bell running down the stairs. The storm came in the night and the sea took all of it away, and I was the only one left. So I am folding it back together, crease by crease, as carefully as I can. I will keep it dry. I will mend every tear. I will walk the streets every night until the sun comes up. And I will fold myself in too, so that I can stay with you and keep you safe forever. `;
export const LAST_LINE = 'If it ever rains again, lie flat and wait for the sun.  - Grandpa';
export const LT = {W: 4096, H: 2560, line: 3.6, size: 58};   // line in LETTER metres (u = W / 240): the letter is written big, to be read from the air
type Sk = {id: string; x0: number; z0: number; x1: number; z1: number; draw: (g: CanvasRenderingContext2D, w: number, h: number, pxm: number) => void};
const line = (g: CanvasRenderingContext2D, pts: number[][], wdt: number) => { g.lineWidth = wdt; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const jit = (r: () => number, a: number) => (r() - 0.5) * a;
/** ink sketches on the letter, drawn by a careful old hand: slightly wobbly double strokes, hatching for shade */
export const SKETCHES: Sk[] = [
  {id: 'town', x0: -132, z0: -102, x1: -60, z1: -70, draw: (g, w, h) => { const r = R(41), base = h * 0.86, lw = 4;
    line(g, [[0, base], [w, base]], lw);
    let x = w * 0.02; while (x < w * 0.95) { const hw = w * (0.07 + r() * 0.05), hh = h * (0.28 + r() * 0.2), roof = hh * (0.35 + r() * 0.2);
      if (x > w * 0.42 && x < w * 0.5) { const tw = w * 0.06, th = h * 0.72;   // the clock tower
        line(g, [[x, base], [x, base - th], [x + tw / 2, base - th - h * 0.14], [x + tw, base - th], [x + tw, base]], lw); g.lineWidth = 3; g.beginPath(); g.arc(x + tw / 2, base - th * 0.8, tw * 0.3, 0, 7); g.stroke(); x += tw + w * 0.015; continue; }
      for (let k = 0; k < 2; k++) line(g, [[x + jit(r, 3), base], [x + jit(r, 3), base - hh], [x + hw / 2 + jit(r, 3), base - hh - roof], [x + hw + jit(r, 3), base - hh], [x + hw + jit(r, 3), base]], lw - k * 1.5);
      for (let k = 0; k < 2; k++) { const wx = x + hw * (0.2 + k * 0.45), wy = base - hh * 0.75; g.lineWidth = 2.5; g.strokeRect(wx, wy, hw * 0.22, hh * 0.24); }
      line(g, [[x + hw * 0.4, base], [x + hw * 0.4, base - hh * 0.38], [x + hw * 0.6, base - hh * 0.38], [x + hw * 0.6, base]], 2.5);
      x += hw + w * (0.012 + r() * 0.02); }
    g.lineWidth = 2; for (let i = 0; i < 40; i++) { const sx = r() * w, sy = h * 0.05 + r() * h * 0.15; g.beginPath(); g.arc(sx, sy, 2, 0, 7); g.stroke(); } }},
  {id: 'girl', x0: -48, z0: -106, x1: -20, z1: -68, draw: (g, w, h) => { const cx = w * 0.5, r = R(7), lw = 4.5;
    g.lineWidth = lw; g.beginPath(); g.arc(cx, h * 0.2, w * 0.13, 0, 7); g.stroke();                                    // head
    line(g, [[cx + w * 0.12, h * 0.14], [cx + w * 0.3, h * 0.1], [cx + w * 0.36, h * 0.22], [cx + w * 0.3, h * 0.34]], lw);   // ponytail
    g.lineWidth = 3; g.beginPath(); g.arc(cx, h * 0.215, w * 0.06, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();             // laughing mouth
    g.beginPath(); g.arc(cx - w * 0.05, h * 0.18, 3, 0, 7); g.arc(cx + w * 0.05, h * 0.18, 3, 0, 7); g.fill();
    line(g, [[cx - w * 0.06, h * 0.33], [cx - w * 0.22, h * 0.7], [cx + w * 0.22, h * 0.7], [cx + w * 0.06, h * 0.33]], lw);   // dress
    for (let i = 0; i < 9; i++) line(g, [[cx - w * 0.18 + i * w * 0.045, h * 0.66], [cx - w * 0.1 + i * w * 0.03, h * 0.45]], 1.5);   // hatching
    line(g, [[cx - w * 0.08, h * 0.38], [cx - w * 0.32, h * 0.26]], lw); line(g, [[cx + w * 0.08, h * 0.38], [cx + w * 0.34, h * 0.24]], lw);   // arms up (laughing)
    line(g, [[cx - w * 0.08, h * 0.7], [cx - w * 0.1, h * 0.92]], lw); line(g, [[cx + w * 0.08, h * 0.7], [cx + w * 0.1, h * 0.92]], lw);
    for (let i = 0; i < 5; i++) { const a = -1.1 + i * 0.25; line(g, [[cx + Math.cos(a) * w * 0.3, h * 0.2 + Math.sin(a) * w * 0.3], [cx + Math.cos(a) * w * 0.38, h * 0.2 + Math.sin(a) * w * 0.38]], 2.5); }   // laugh marks
    void r; }},
  {id: 'storm', x0: -8, z0: -104, x1: 60, z1: -68, draw: (g, w, h) => { const r = R(13), lw = 4.5;
    // the great wave curling over a row of tiny houses, rain slashing
    g.lineWidth = lw; g.beginPath(); g.moveTo(0, h * 0.9); g.bezierCurveTo(w * 0.2, h * 0.85, w * 0.35, h * 0.1, w * 0.62, h * 0.12); g.bezierCurveTo(w * 0.82, h * 0.14, w * 0.84, h * 0.42, w * 0.68, h * 0.4);
    g.bezierCurveTo(w * 0.6, h * 0.38, w * 0.62, h * 0.28, w * 0.7, h * 0.3); g.stroke();
    for (let k = 1; k < 6; k++) { g.lineWidth = 2; g.beginPath(); g.moveTo(w * 0.05 * k, h * 0.9); g.bezierCurveTo(w * (0.2 + 0.03 * k), h * (0.8 - 0.02 * k), w * (0.32 + 0.02 * k), h * (0.22 + 0.05 * k), w * (0.55 + 0.01 * k), h * (0.2 + 0.04 * k)); g.stroke(); }
    let x = w * 0.62; while (x < w * 0.98) { const hw = w * 0.05, hh = h * 0.12; line(g, [[x, h * 0.9], [x, h * 0.9 - hh], [x + hw / 2, h * 0.9 - hh * 1.6], [x + hw, h * 0.9 - hh], [x + hw, h * 0.9]], 3); x += hw * 1.3; }
    line(g, [[0, h * 0.9], [w, h * 0.9]], 3);
    for (let i = 0; i < 70; i++) { const rx = r() * w, ry = r() * h * 0.7; line(g, [[rx, ry], [rx - w * 0.02, ry + h * 0.08]], 1.6); } }},
  {id: 'grandpa', x0: 76, z0: -106, x1: 104, z1: -68, draw: (g, w, h) => { const cx = w * 0.45, lw = 4.5;
    line(g, [[cx - w * 0.16, h * 0.13], [cx + w * 0.16, h * 0.13], [cx + w * 0.12, h * 0.07], [cx - w * 0.12, h * 0.07], [cx - w * 0.16, h * 0.13]], lw);   // cap
    g.lineWidth = lw; g.beginPath(); g.arc(cx, h * 0.2, w * 0.12, 0, 7); g.stroke();
    line(g, [[cx - w * 0.1, h * 0.24], [cx - w * 0.06, h * 0.36], [cx + w * 0.06, h * 0.36], [cx + w * 0.1, h * 0.24]], 3);   // beard
    g.beginPath(); g.arc(cx - w * 0.045, h * 0.19, w * 0.03, 0, 7); g.arc(cx + w * 0.045, h * 0.19, w * 0.03, 0, 7); g.lineWidth = 2; g.stroke();   // round glasses
    line(g, [[cx - w * 0.12, h * 0.34], [cx - w * 0.2, h * 0.88], [cx + w * 0.2, h * 0.88], [cx + w * 0.12, h * 0.34]], lw);   // long coat
    for (let i = 0; i < 10; i++) line(g, [[cx - w * 0.16 + i * w * 0.03, h * 0.86], [cx - w * 0.1 + i * w * 0.02, h * 0.55]], 1.4);
    line(g, [[cx + w * 0.12, h * 0.4], [cx + w * 0.3, h * 0.55]], lw); line(g, [[cx + w * 0.3, h * 0.55], [cx + w * 0.3, h * 0.6]], 3);   // arm + lantern
    g.lineWidth = 3; g.strokeRect(cx + w * 0.25, h * 0.6, w * 0.1, h * 0.1); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; line(g, [[cx + w * 0.3 + Math.cos(a) * w * 0.09, h * 0.65 + Math.sin(a) * w * 0.09], [cx + w * 0.3 + Math.cos(a) * w * 0.14, h * 0.65 + Math.sin(a) * w * 0.14]], 1.6); }
    line(g, [[cx - w * 0.08, h * 0.88], [cx - w * 0.08, h * 0.96]], lw); line(g, [[cx + w * 0.08, h * 0.88], [cx + w * 0.08, h * 0.96]], lw); line(g, [[0, h * 0.97], [w, h * 0.97]], 2.5); }},
  {id: 'hands', x0: 116, z0: -100, x1: 160, z1: -70, draw: (g, w, h) => { const lw = 4;
    // a little paper house half folded up between two hands
    line(g, [[w * 0.32, h * 0.8], [w * 0.68, h * 0.8], [w * 0.68, h * 0.5], [w * 0.5, h * 0.3], [w * 0.32, h * 0.5], [w * 0.32, h * 0.8]], lw);
    line(g, [[w * 0.68, h * 0.8], [w * 0.9, h * 0.92], [w * 0.68, h * 0.5]], 3); line(g, [[w * 0.32, h * 0.8], [w * 0.1, h * 0.92], [w * 0.32, h * 0.5]], 3);   // flaps still opening
    g.setLineDash([8, 8]); line(g, [[w * 0.32, h * 0.5], [w * 0.68, h * 0.5]], 2); g.setLineDash([]);
    const hand = (x: number, s: number) => { line(g, [[x, h], [x + s * w * 0.04, h * 0.62], [x + s * w * 0.1, h * 0.42], [x + s * w * 0.12, h * 0.34]], lw);
      for (let k = 0; k < 4; k++) line(g, [[x + s * w * (0.1 + k * 0.012), h * (0.42 + k * 0.04)], [x + s * w * (0.2 + k * 0.01), h * (0.36 + k * 0.06)]], 3); };
    hand(w * 0.06, 1); hand(w * 0.94, -1); }},
];   // px, metres between lines, px font size
let _letter: THREE.Texture | null = null;
/** the letter over the whole sheet (4096 x 2560 = 240 x 150 m): cream laid paper, faint ruled lines, blue-black ink, a few blots */
export function letterTex() {
  if (_letter) return _letter;
  const {W, H} = LT, [c, g] = cv(W, H), r = R(5), wpx = W / SHEET_W, pxm = W / 240, lh = LT.line * pxm;   // wpx: world m -> px; pxm: letter units
  g.fillStyle = '#f3ecdc'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 1400; i++) { const x = r() * W, y = r() * H, rad = 40 + r() * 220, gr = g.createRadialGradient(x, y, 0, x, y, rad), a = 0.02 + r() * 0.03, dk = r() < 0.6;
    gr.addColorStop(0, dk ? `rgba(170,140,95,${a})` : `rgba(255,252,240,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  // ruled lines + a red margin
  const top = 3.0 * pxm, left = 6 * pxm, right = W - 4 * pxm, bottom = H - 2.4 * pxm;
  g.strokeStyle = 'rgba(110,140,190,0.35)'; g.lineWidth = 2.2; for (let y = top + lh; y < H - 1.2 * pxm; y += lh) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = 'rgba(200,80,80,0.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(left - 1.4 * pxm, 0); g.lineTo(left - 1.4 * pxm, H); g.stroke();
  // the ink sketches (the camera reads them in h_): boxes in world metres; words flow around them
  const boxes = SKETCHES.map((k) => ({...k, X0: (k.x0 - SHEET.x0) * wpx, X1: (k.x1 - SHEET.x0) * wpx, Y0: (k.z0 - SHEET.z0) * wpx, Y1: (k.z1 - SHEET.z0) * wpx}));
  for (const b of boxes) { g.save(); g.translate(b.X0, b.Y0); g.strokeStyle = 'rgba(22,28,76,0.92)'; g.fillStyle = 'rgba(22,28,76,0.92)'; g.lineCap = 'round'; g.lineJoin = 'round';
    b.draw(g, b.X1 - b.X0, b.Y1 - b.Y0, pxm); g.restore(); }
  const hit = (x0: number, x1: number, y: number) => boxes.find((b) => x1 > b.X0 - 0.6 * pxm && x0 < b.X1 + 0.6 * pxm && y > b.Y0 - 0.4 * pxm && y - lh * 0.7 < b.Y1 + 0.4 * pxm);
  // the writing: words flow line by line; small drift, size wobble and ink pressure per word
  g.textBaseline = 'alphabetic'; const words = LETTER.split(/\s+/).filter(Boolean); let wi = 0, y = top + lh - 0.7 * pxm;
  const lastY = bottom - 0.2 * pxm;
  while (y < lastY - lh * 0.9) {
    let x = left + (wi === 0 ? 0 : r() * 0.6 * pxm); const dy = (r() - 0.5) * 6;
    while (x < right - 2 * pxm) { const w = words[wi % words.length]; wi++; const sz = LT.size * (0.94 + r() * 0.12); g.font = `${sz.toFixed(0)}px ${HAND}`;
      const ww = g.measureText(w + ' ').width; if (x + ww > right) { wi--; break; }
      const hb = hit(x, x + ww, y); if (hb) { x = hb.X1 + 0.8 * pxm; wi--; continue; }
      const ink = 0.78 + r() * 0.2; g.fillStyle = `rgba(${(18 + r() * 14) | 0},${(28 + r() * 14) | 0},${(70 + r() * 30) | 0},${ink})`;
      g.save(); g.translate(x, y + dy + (r() - 0.5) * 4); g.rotate((r() - 0.5) * 0.02); g.fillText(w, 0, 0); g.restore(); x += ww; }
    y += lh; }
  // the last line: bottom left, by the clock-tower corner, a little bigger
  g.font = `${(LT.size * 1.12).toFixed(0)}px ${HAND}`; g.fillStyle = 'rgba(20,26,80,0.92)'; g.fillText(LAST_LINE, left + 4 * pxm, lastY);
  // ink blots
  for (let i = 0; i < 22; i++) { const x = r() * W, yy = r() * H, rad = 4 + r() * 12; g.fillStyle = 'rgba(20,28,80,0.7)'; g.beginPath(); g.ellipse(x, yy, rad, rad * (0.6 + r() * 0.5), r() * 3, 0, 7); g.fill(); }
  const t = ctex(c, true, false); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return (_letter = t);
}
/** the inside of a card: the letter, laid at the card's flat (unfolded) place - set per geometry via its UVs */
export function letterMat(sag = false): THREE.MeshStandardMaterial {
  const k = 'letter' + (sag ? 's' : ''); if (MATS.has(k)) return MATS.get(k)!;
  const F = fibre(), m = new THREE.MeshStandardMaterial({color: '#ffffff', map: letterTex(), bumpMap: F.bump, bumpScale: 0.3, roughness: 0.92, metalness: 0});
  m.onBeforeCompile = (s) => { s.uniforms.uWet = PU.wet; s.uniforms.uRun = PU.inkRun;
    s.uniforms.uSag = PU.sag;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uSag;\nvarying vec3 vPW;' + (sag ? '\nattribute vec2 aSag;' : '')).replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvPW = (modelMatrix * vec4(transformed, 1.0)).xyz;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${sag ? '{ vec2 q = aSag; float b = sin(3.14159 * clamp(q.x, 0.0, 1.0)) * sin(3.14159 * clamp(q.y, 0.0, 1.0)); transformed.z -= uSag * 0.55 * b; }' : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uWet; uniform float uRun;\nvarying vec3 vPW;')
      .replace('#include <bumpmap_pars_fragment>', '#include <bumpmap_pars_fragment>')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.45, uWet * 0.8);')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(1.0, 0.78, uWet);'); };
  m.customProgramCacheKey = () => 'letter' + (sag ? 's' : '');
  MATS.set(k, m); return m;
}

// ------------------------------------------------------------------ the town map painted on the sheet (what the ground looks like before it opens)
export const PLAZA: [number, number] = [SHEET.x0 + 17, SHEET.z1 - 15];
export const STREETS = {main: 4.2, walk: 2.4, cross: [-172, -122, -72, -22, 28, 78, 128, 178] as number[], crossW: 3.6, back: [38, 76, 114] as number[], backW: 3.4};
let _town: THREE.Texture | null = null;
/** 8192 x 5120 over the sheet: cut-paper collage - grey-blue streets with paper lane dashes, cream sidewalks, green lawns
 *  (each piece with a soft shadow line under its edge, like layered card), a round plaza at the clock tower */
export function townTex() {
  if (_town) return _town;
  const W = 8192, H = 5120, [c, g] = cv(W, H), r = R(11), pxm = W / SHEET_W, X = (x: number) => (x - SHEET.x0) * pxm, Z = (z: number) => (z - SHEET.z0) * pxm;
  const piece = (fill: string, path: () => void, sh = 0.18) => { g.save(); g.shadowColor = `rgba(40,30,20,${sh})`; g.shadowBlur = 10; g.shadowOffsetY = 4; g.shadowOffsetX = 2; g.fillStyle = fill; g.beginPath(); path(); g.fill(); g.restore(); };
  const rect = (x0: number, z0: number, x1: number, z1: number) => () => g.rect(X(x0), Z(z0), (x1 - x0) * pxm, (z1 - z0) * pxm);
  g.fillStyle = '#e9e2d0'; g.fillRect(0, 0, W, H);   // the sheet itself (seen at the edges)
  // lawns: one green card per block, slightly varied greens, ragged hand-cut edges
  const GR = ['#9fbf86', '#a8c48c', '#94b77e', '#adc994'];
  const xs = [SHEET.x0 + 1.2, ...STREETS.cross.flatMap((x) => [x - STREETS.crossW / 2 - STREETS.walk, x + STREETS.crossW / 2 + STREETS.walk]), SHEET.x1 - 1.2];
  // lawn bands between the street bands (each street + its sidewalks)
  const bands = [[-STREETS.main, STREETS.main], ...STREETS.back.flatMap((b) => [[b - STREETS.backW / 2, b + STREETS.backW / 2], [-b - STREETS.backW / 2, -b + STREETS.backW / 2]])].sort((a, b) => a[0] - b[0]);
  const zs = [SHEET.z0 + 1.2, ...bands.flatMap(([a, b]) => [a - STREETS.walk, b + STREETS.walk]), SHEET.z1 - 1.2];
  // sidewalks first (cream band under everything), then lawns cut inside them
  g.fillStyle = '#efe6d2'; g.fillRect(X(SHEET.x0 + 0.6), Z(SHEET.z0 + 0.6), (SHEET_W - 1.2) * pxm, (SHEET_D - 1.2) * pxm);
  for (let i = 0; i + 1 < xs.length; i += 2) for (let j = 0; j + 1 < zs.length; j += 2) {
    const zA = zs[j] + (j === 0 ? 0 : 0), zB = zs[j + 1]; if (zB - zA < 2) continue;
    const xa = xs[i], xb = xs[i + 1], col = GR[Math.floor(r() * GR.length)];
    piece(col, () => { const n = 40; g.moveTo(X(xa), Z(zA)); for (let k = 1; k <= n; k++) g.lineTo(X(xa + (xb - xa) * k / n) + (r() - 0.5) * 2, Z(zA) + (r() - 0.5) * 2);
      for (let k = 1; k <= n; k++) g.lineTo(X(xb) + (r() - 0.5) * 2, Z(zA + (zB - zA) * k / n)); for (let k = n - 1; k >= 0; k--) g.lineTo(X(xa + (xb - xa) * k / n) + (r() - 0.5) * 2, Z(zB));
      for (let k = n - 1; k > 0; k--) g.lineTo(X(xa) + (r() - 0.5) * 2, Z(zA + (zB - zA) * k / n)); g.closePath(); }, 0.22); }
  // streets: grey-blue card strips
  const road = '#8d97a3';
  piece(road, rect(SHEET.x0 + 0.6, -STREETS.main, SHEET.x1 - 0.6, STREETS.main), 0.25);
  for (const z of STREETS.back) for (const s of [-1, 1]) piece(road, rect(SHEET.x0 + 0.6, s * z - STREETS.backW / 2, SHEET.x1 - 0.6, s * z + STREETS.backW / 2), 0.25);
  for (const x of STREETS.cross) piece(road, rect(x - STREETS.crossW / 2, SHEET.z0 + 0.6, x + STREETS.crossW / 2, SHEET.z1 - 0.6), 0.25);
  // lane dashes (little white paper slips)
  g.fillStyle = '#f6f2e8'; for (let x = SHEET.x0 + 3; x < SHEET.x1 - 3; x += 4.5) { g.save(); g.translate(X(x), Z(0)); g.rotate((r() - 0.5) * 0.04); g.fillRect(0, -0.09 * pxm, 2.1 * pxm, 0.18 * pxm); g.restore(); }
  // the plaza by the clock tower (round cream card with a ring of darker tiles)
  const pc = PLAZA;
  piece('#e6d8bc', () => g.arc(X(pc[0]), Z(pc[1]), 13 * pxm, 0, 7), 0.25); g.strokeStyle = 'rgba(150,120,80,0.35)'; g.lineWidth = 3;
  for (let k = 3; k <= 12; k += 3) { g.beginPath(); g.arc(X(pc[0]), Z(pc[1]), k * pxm, 0, 7); g.stroke(); }
  // pencil guide marks: the town was drawn before it was folded (fold lines along every street edge, faint)
  g.strokeStyle = 'rgba(80,70,60,0.12)'; g.lineWidth = 1.5; g.setLineDash([12, 10]);
  for (const z of [STREETS.main, -STREETS.main]) { g.beginPath(); g.moveTo(0, Z(z)); g.lineTo(W, Z(z)); g.stroke(); } g.setLineDash([]);
  const t = ctex(c, true, false); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return (_town = t);
}

// ------------------------------------------------------------------ geometry: a card (a flat polygon with thickness)
/** a card in its own frame: polygon pts in x-y (metres), thickness th along z (outside = +z). Material groups: 0 = outside + edge (vertex colours), 1 = inside (the letter).
 *  UVs: outside = x, y in fibre tiles; inside = filled later (letterUVs) so the letter lines up when the town is flat; edge = along the rim. */
export function cardGeo(pts: [number, number][], th: number, cOut = '#ffffff', cEdge = '#fbf8f2', edgeMat = 0, holes: [number, number][][] = []): THREE.BufferGeometry {
  const co = new THREE.Color(cOut), ce = new THREE.Color(cEdge), col: number[] = [];
  const all = [...pts, ...holes.flat()], tri = THREE.ShapeUtils.triangulateShape(pts.map(([x, y]) => new THREE.Vector2(x, y)), holes.map((h) => h.map(([x, y]) => new THREE.Vector2(x, y))));
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], groups: [number, number, number][] = [];
  let cc = co; const push = (x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number) => { pos.push(x, y, z); nor.push(nx, ny, nz); uv.push(u, v); col.push(cc.r, cc.g, cc.b); };
  // every triangle wound to face +z (outside) / -z (inside), whatever the triangulator returns
  const up = tri.map(([a, b, c]) => { const A = all[a], B = all[b], C = all[c]; return (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) >= 0 ? [a, b, c] : [a, c, b]; });
  let s = pos.length / 3;
  for (const t of up) for (const i of t) push(all[i][0], all[i][1], th / 2, 0, 0, 1, all[i][0] / FIB, all[i][1] / FIB);
  groups.push([s, pos.length / 3 - s, 0]); s = pos.length / 3;
  for (const [a, b, c] of up) for (const i of [a, c, b]) push(all[i][0], all[i][1], -th / 2, 0, 0, -1, 0, 0);
  groups.push([s, pos.length / 3 - s, 1]); s = pos.length / 3; cc = ce;
  // the cut rims (outline and every hole): each face points AWAY from the card's material
  const rim = (L: [number, number][], hole: boolean) => {
    let area = 0; for (let i = 0; i < L.length; i++) { const p = L[i], q = L[(i + 1) % L.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const flip = (area < 0) !== hole; let run = 0;
    for (let i = 0; i < L.length; i++) { const p = L[i], q = L[(i + 1) % L.length], dx = q[0] - p[0], dy = q[1] - p[1], Ln = Math.hypot(dx, dy) || 1;
      let nx = dy / Ln, ny = -dx / Ln; if (flip) { nx = -nx; ny = -ny; }
      const A: V3 = [p[0], p[1], th / 2], B: V3 = [q[0], q[1], th / 2], C: V3 = [q[0], q[1], -th / 2], D: V3 = [p[0], p[1], -th / 2];
      const quad = flip ? [A, C, B, A, D, C] : [A, B, C, A, C, D];
      for (const v of quad) push(v[0], v[1], v[2], nx, ny, 0, (run + (v === B || v === C ? Ln : 0)) / (edgeMat ? FLUTE.pitch * 4 : FIB), edgeMat ? (v[2] > 0 ? 0.985 : 0.015) : v[2] > 0 ? 0.02 : 0); run += Ln; } };
  rim(pts, false); for (const h of holes) rim(h, true);
  groups.push([s, pos.length / 3 - s, edgeMat]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); for (const [st, n, m] of groups) g.addGroup(st, n, m); g.computeBoundingSphere(); return g;
}
/** a card subdivided (roofs that sag): a rectangle w x h (x from -w/2, y from 0) with nx x ny quads on both faces; aSag 0..1 across it (the sag bulge) */
export function sagCardGeo(w: number, h: number, th: number, nx = 10, ny = 8, cOut = '#ffffff', cEdge = '#fbf8f2', y0 = 0): THREE.BufferGeometry {
  const Y = (j: number) => y0 < 0 ? (j === 0 ? y0 : h * (j - 1) / (ny - 1)) : h * j / ny;
  const co = new THREE.Color(cOut), ce = new THREE.Color(cEdge), col: number[] = [];
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], sg: number[] = [], idx: number[] = [], groups: [number, number, number][] = [];
  const grid = (z: number, nz: number, flip: boolean) => { const b = pos.length / 3;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = -w / 2 + w * i / nx, y = Y(j); pos.push(x, y, z); nor.push(0, 0, nz); uv.push(x / FIB, y / FIB); sg.push(i / nx, Math.max(0, y) / h); col.push(co.r, co.g, co.b); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = b + j * (nx + 1) + i, c = a + 1, d = a + nx + 1, e = d + 1; if (flip) idx.push(a, d, c, c, d, e); else idx.push(a, c, d, c, e, d); } };
  let s = 0; grid(th / 2, 1, false); groups.push([s, idx.length - s, 0]); s = idx.length; grid(-th / 2, -1, true); groups.push([s, idx.length - s, 1]); s = idx.length;
  // rim (4 sides, unsubdivided: the sag is small and the rim is thin)
  const yb = Math.min(0, y0), rim: [V3, V3, V3][] = [[[-w / 2, yb, 0], [w / 2, yb, 0], [0, -1, 0]], [[w / 2, yb, 0], [w / 2, h, 0], [1, 0, 0]], [[w / 2, h, 0], [-w / 2, h, 0], [0, 1, 0]], [[-w / 2, h, 0], [-w / 2, yb, 0], [-1, 0, 0]]];
  for (const [p, q, n] of rim) { const b = pos.length / 3; for (const v of [[p[0], p[1], th / 2], [q[0], q[1], th / 2], [q[0], q[1], -th / 2], [p[0], p[1], -th / 2]]) { pos.push(v[0], v[1], v[2]); nor.push(...n); uv.push(0.5, 0.5); sg.push(0, 0); col.push(ce.r, ce.g, ce.b); }
    idx.push(b, b + 2, b + 1, b, b + 3, b + 2); }
  groups.push([s, idx.length - s, 0]);
  const g = new THREE.BufferGeometry(); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aSag', new THREE.Float32BufferAttribute(sg, 2)); g.setIndex(idx); for (const [st, n, m] of groups) g.addGroup(st, n, m); g.computeBoundingSphere(); return g;
}
