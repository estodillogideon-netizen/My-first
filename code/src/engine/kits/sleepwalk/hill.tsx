// ENGINE kit sleepwalk/hill (2026-12-09, 10_sleepwalk): the end of the suburb street (+x) rises into a wooded hill with an old
// brick FACTORY on top (sawtooth roof, two chimneys with smoke, tall lit windows, a big glowing gate). The street's road runs on up
// the hill to the gate. Plus: front doors that swing open (2.5D: the leaf narrows toward its hinge over a dim lit doorway), so a
// whole street of doors can open at once over the merged suburb houses.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Bag, wbox, materials, houseDoors, tree} from '../suburb/suburb';

type V3 = [number, number, number];
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const sm = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
// ---------------------------------------------------------------- layout
export const HILL = {c: [266, 12.5] as [number, number], r: 66, top: 22, plat: 24};
/** ground height of the hill (0 in the town) */
export const hillY = (x: number, z: number) => { const d = Math.hypot(x - HILL.c[0], (z - HILL.c[1]) * 1.15);
  if (d <= HILL.plat) return HILL.top; if (d >= HILL.r) return 0; const u = (HILL.r - d) / (HILL.r - HILL.plat); return HILL.top * (u * u * (3 - 2 * u)); };
/** the road up: along z = 12.5 from the end of the street to the gate */
export const ROAD_Z = 12.5, GATE_X = 247;
export const FACT = {x0: 249, x1: 291, z0: -8, z1: 33, h: 14, y: HILL.top};
/** a point on the road at x (y = the hill) */
export const roadAt = (x: number, dz = 0): V3 => [x, hillY(x, ROAD_Z + dz) + 0.04, ROAD_Z + dz];

function textTex(lines: string[], w = 1024, h = 256, bg = '#2a2420', fg = '#e8d8b0') {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!;
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => { g.font = `${i === 0 ? 900 : 600} ${i === 0 ? 120 : 64}px "Archivo Black", "Arial Black", sans-serif`; g.fillText(l, w / 2, h * (lines.length === 1 ? 0.5 : 0.36 + i * 0.4)); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function smokeTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!, r = R(5);
  for (let k = 0; k < 14; k++) { const x = 64 + (r() - 0.5) * 50, y = 64 + (r() - 0.5) * 50, rr = 18 + r() * 26, gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  const t = new THREE.CanvasTexture(c); return t;
}

function buildHill() {
  const bag = new Bag(), r = R(91);
  // ground beyond the street's end + the hill (one displaced grid)
  const N = 120, S = 260, g = new THREE.PlaneGeometry(S, S, N, N); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 300, z = p.getZ(i) + 12.5; p.setY(i, hillY(x, z) + 0.035 * Math.sin(x * 0.7) * Math.sin(z * 0.6)); }
  g.computeVertexNormals(); bag.add('hill', g, 300, 0.02, 12.5);
  // the road up the hill: a ribbon following the ground
  const ribbon = (x0: number, x1: number, w: number, dy: number) => { const pos: number[] = [], uv: number[] = [], n = Math.ceil((x1 - x0) / 1.5);
    for (let k = 0; k < n; k++) { const a = x0 + (x1 - x0) * k / n, b = x0 + (x1 - x0) * (k + 1) / n;
      const q = [[a, -w / 2], [b, -w / 2], [b, w / 2], [a, w / 2]].map(([x, dz]) => [x, hillY(x, ROAD_Z + dz) + dy, ROAD_Z + dz]);
      for (const i of [0, 3, 2, 0, 2, 1]) { pos.push(...q[i]); uv.push(q[i][0], q[i][2]); } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.computeVertexNormals(); return G; };
  bag.add('asphalt', ribbon(199.5, GATE_X + 2, 8.4, 0.05), 0, 0, 0);
  bag.add('concrete', ribbon(199.5, 230, 12.4, 0.035), 0, 0, 0);
  // lamps along the hill road (both sides) + the woods on the slope
  for (let x = 206; x < GATE_X; x += 13) for (const dz of [-5.2, 5.2]) { const [, y] = roadAt(x, dz);
    bag.add('metal', new THREE.CylinderGeometry(0.07, 0.1, 4.2, 10), x, y + 2.1, ROAD_Z + dz);
    bag.add('lamp', new THREE.CylinderGeometry(0.16, 0.26, 0.28, 12), x, y + 4.05, ROAD_Z + dz * 0.88); }
  for (let k = 0; k < 260; k++) { const x = 196 + r() * 110, z = -80 + r() * 185; const d = Math.hypot(x - HILL.c[0], (z - HILL.c[1]) * 1.15);
    if (Math.abs(z - ROAD_Z) < 8 && x < GATE_X + 4) continue; if (x > FACT.x0 - 6 && x < FACT.x1 + 6 && z > FACT.z0 - 6 && z < FACT.z1 + 6) continue; if (d < HILL.plat - 2 && x < FACT.x0) continue;
    const y = hillY(x, z), s = 1.4 + r() * 1.3, leaf = r() > 0.5 ? 'leafDark' : 'leaf'; const tb = new Bag(); tree(tb, 0, 0, s, leaf, r);
    for (const [key, list] of tb.parts) for (const gg of list) bag.add(key, gg, x, y - 0.2, z); }
  // ---- the factory
  const {x0, x1, z0, z1, h, y} = FACT, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, D = z1 - z0;
  bag.add('stone', wbox(W + 1, 0.8, D + 1), cx, y + 0.2, cz);
  bag.add('brick:#7a3a2c', wbox(W, h, D), cx, y + h / 2 + 0.5, cz);
  for (let k = 0; k < 7; k++) { const zz = z0 + (k + 0.5) * D / 7;   // sawtooth roof: 7 teeth, glass on the steep side
    const tooth = new THREE.BufferGeometry(), hw = W / 2 + 0.3, tz = D / 14, th = 3.2;
    const v = [[-hw, 0, -tz], [hw, 0, -tz], [hw, th, tz], [-hw, th, tz], [-hw, 0, tz], [hw, 0, tz]];
    const tri = [0, 2, 1, 0, 3, 2, 4, 5, 2, 4, 2, 3, 0, 4, 3, 1, 2, 5, 0, 1, 5, 0, 5, 4];
    tooth.setAttribute('position', new THREE.Float32BufferAttribute(tri.flatMap((i) => v[i]), 3)); tooth.computeVertexNormals();
    tooth.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(tri.length * 2), 2));
    bag.add('roof:#3a3d44', tooth, cx, y + h + 0.5, zz); bag.add('winLit', wbox(W - 1, 2.4, 0.08), cx, y + h + 0.5 + 1.5, zz + tz - 0.06); }
  for (const [chx, chz] of [[x1 - 7, z0 + 7], [x1 - 7, z1 - 9]] as [number, number][]) {
    bag.add('brick:#6a3226', new THREE.CylinderGeometry(1.6, 2.4, 34, 20), chx, y + 17, chz);
    bag.add('stone', new THREE.CylinderGeometry(1.9, 1.9, 0.8, 20), chx, y + 34, chz); }
  // tall arched windows on every wall (lit from inside), pilasters
  const wins = (along: 'x' | 'z', fixed: number, a0: number, a1: number, n: number, out: number) => {
    for (let k = 0; k < n; k++) { const a = a0 + (k + 0.5) * (a1 - a0) / n; const px = along === 'x' ? a : fixed, pz = along === 'x' ? fixed : a, ry = along === 'x' ? 0 : Math.PI / 2;
      bag.add('stone', wbox(2.6, 6.6, 0.3), px, y + 6, pz, ry); bag.add('winLit', wbox(2.1, 6.0, 0.36), px, y + 6, pz, ry);
      for (const yy of [4.5, 6.5]) bag.add('frame', wbox(2.15, 0.1, 0.42), px, y + yy, pz, ry);
      bag.add('frame', wbox(0.1, 6, 0.42), px, y + 6, pz, ry); void out; } };
  wins('x', z0, x0, x1, 8, -1); wins('x', z1, x0, x1, 8, 1); wins('z', x1, z0, z1, 8, 1);
  wins('z', x0, z0, cz - 6, 3, -1); wins('z', x0, cz + 6, z1, 3, -1);
  // the gate (faces the town, -x): glowing doorway, steel frame, the sign over it
  bag.add('gateGlow', wbox(0.2, 8, 10), x0 - 0.06, y + 4.5, cz); bag.add('frame', wbox(0.6, 8.8, 0.6), x0 - 0.2, y + 4.9, cz - 5.3); bag.add('frame', wbox(0.6, 8.8, 0.6), x0 - 0.2, y + 4.9, cz + 5.3);
  bag.add('frame', wbox(0.6, 0.6, 11.2), x0 - 0.2, y + 9.2, cz);
  bag.add('sign', wbox(0.3, 2.4, 13), x0 - 0.3, y + 11.4, cz);
  // fence round the yard with the open gate on the road
  for (const zz of [z0 - 8, z1 + 8]) for (let x = x0 - 8; x < x1 + 8; x += 2.6) bag.add('metal', wbox(0.08, 2.2, 0.08), x, hillY(x, zz) + 1.1, zz);
  for (let zz = z0 - 8; zz < z1 + 8; zz += 2.6) if (Math.abs(zz - ROAD_Z) > 5) bag.add('metal', wbox(0.08, 2.2, 0.08), x0 - 8, hillY(x0 - 8, zz) + 1.1, zz);
  return bag;
}

/** the hill, the road up, its lamps, the woods and the factory (night). t drives the chimney smoke. */
export const FactoryHill: React.FC<{t: number; night?: boolean}> = ({t, night = true}) => {
  const objs = useMemo(() => {
    const bag = buildHill(), get = materials(night), out: THREE.Object3D[] = [];
    const extra: Record<string, () => THREE.Material> = {
      winLit: () => new THREE.MeshStandardMaterial({color: '#3a2a18', emissive: '#ffb45a', emissiveIntensity: 1.6, roughness: 0.3, fog: false}),
      gateGlow: () => new THREE.MeshStandardMaterial({color: '#3a2a18', emissive: '#ffc070', emissiveIntensity: 2.4, roughness: 0.3, fog: false}),
      frame: () => new THREE.MeshStandardMaterial({color: '#2a2c30', roughness: 0.5, metalness: 0.6}),
      sign: () => new THREE.MeshStandardMaterial({map: textTex(['HOLLOWAY MILL', 'NIGHT SHIFT']), emissive: '#ffffff', emissiveMap: textTex(['HOLLOWAY MILL', 'NIGHT SHIFT']), emissiveIntensity: 0.35, roughness: 0.6}),
    };
    for (const [key, list] of bag.parts) { const g = mergeGeometries(list, false); if (!g) continue; g.computeBoundingSphere();
      let mat = extra[key] ? extra[key]() : get(key);
      if (key === 'lamp' && night) { mat = (mat as THREE.MeshStandardMaterial).clone(); (mat as THREE.MeshStandardMaterial).emissive.set('#ffd79a'); (mat as THREE.MeshStandardMaterial).emissiveIntensity = 3.2; }
      if (key === 'sign') { const st = mat as THREE.MeshStandardMaterial; st.map!.rotation = 0; }
      const m = new THREE.Mesh(g, mat); m.castShadow = !['hill', 'asphalt', 'concrete'].includes(key); m.receiveShadow = true; out.push(m); }
    const smoke: THREE.Sprite[] = [], sTex = smokeTex();
    for (const [chx, chz] of [[FACT.x1 - 7, FACT.z0 + 7], [FACT.x1 - 7, FACT.z1 - 9]]) for (let k = 0; k < 14; k++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({map: sTex, color: '#8a90a8', transparent: true, opacity: 0.5, depthWrite: false, fog: false}));
      sp.userData = {chx, chz, k}; smoke.push(sp); out.push(sp); }
    return {out, smoke};
  }, [night]);
  for (const sp of objs.smoke) { const {chx, chz, k} = sp.userData as {chx: number; chz: number; k: number}; const u = ((t * 0.12 + k / 14) % 1);
    sp.position.set(chx - u * 18 + Math.sin(k * 2.1) * 2, FACT.y + 35 + u * 26, chz + u * 6 + Math.cos(k * 1.7) * 2); const s = 4 + u * 16; sp.scale.set(s, s, 1);
    (sp.material as THREE.SpriteMaterial).opacity = 0.42 * Math.sin(Math.PI * u); }
  return <>{objs.out.map((o, i) => <primitive key={i} object={o} />)}
    {/* floodlights on the gate front + the yard, so the brick and the road reads from the town */}
    <pointLight position={[FACT.x0 - 9, FACT.y + 7, (FACT.z0 + FACT.z1) / 2 - 9]} intensity={60} distance={30} decay={1.3} color="#ffc890" />
    <pointLight position={[FACT.x0 - 9, FACT.y + 7, (FACT.z0 + FACT.z1) / 2 + 9]} intensity={60} distance={30} decay={1.3} color="#ffc890" />
    <pointLight position={[FACT.x0 - 14, FACT.y + 3, ROAD_Z]} intensity={40} distance={26} decay={1.3} color="#ffb870" /></>;
};

// ---------------------------------------------------------------- doors that open
export const DOORS = houseDoors();
function hallTex() {   // the dim warm hallway seen through an open front door at night
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#2a1e16'); gr.addColorStop(0.5, '#5a3a22'); gr.addColorStop(1, '#1a120c'); g.fillStyle = gr; g.fillRect(0, 0, 64, 128);
  const rg = g.createRadialGradient(32, 30, 2, 32, 30, 40); rg.addColorStop(0, 'rgba(255,200,130,0.8)'); rg.addColorStop(1, 'rgba(255,200,130,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 128);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 96, 64, 32);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** open: 0..1 per door index (DOORS[i]); the leaf narrows toward its hinge as it swings in, over a lit doorway */
function spillTex() {   // warm light falling out of an open door onto the porch (a soft trapezoid)
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,190,110,0.95)'); gr.addColorStop(1, 'rgba(255,170,90,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(18, 0); g.lineTo(46, 0); g.lineTo(62, 128); g.lineTo(2, 128); g.closePath(); g.filter = 'blur(4px)'; g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const OpenDoors: React.FC<{open: (i: number) => number; only?: number[]; skip?: number[]}> = ({open, only, skip = []}) => {
  const rig = useMemo(() => {
    const hall = new THREE.MeshStandardMaterial({map: hallTex(), emissive: '#ffffff', emissiveMap: hallTex(), emissiveIntensity: 1.5, roughness: 1}), spill = spillTex();
    const list = DOORS.map((d, i) => {
      if ((only && !only.includes(i)) || skip.includes(i)) return null;
      const g = new THREE.Group(), s = d.side, ry = s > 0 ? 0 : Math.PI;
      g.position.set(d.x, 0, d.face); g.rotation.y = ry;
      // the hole sits in front of the merged door + its knob; the leaf in front of the hole. Local +x = world +x on the near row, -x on the far
      // row: the hinge goes on the side away from the original knob (world -x), so the knob ends up where the old one was.
      const hs = s > 0 ? -1 : 1;
      const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.25), hall); hole.position.set(0, 0.125 + 1.125, 0.1); hole.visible = false; g.add(hole);
      // a deep door frame (v2): jambs + head + threshold 0.62 deep, the leaf at its front, so a sleepwalker can stand INSIDE the doorway
      const trim = new THREE.MeshStandardMaterial({color: '#ece6da', roughness: 0.7}), sill = new THREE.MeshStandardMaterial({color: '#7a5a3e', roughness: 0.8});
      for (const x of [-0.62, 0.62]) { const j = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.52, 0.64), trim); j.position.set(x, 0.125 + 1.26, 0.42); j.castShadow = true; j.receiveShadow = true; g.add(j); }
      { const h = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.16, 0.64), trim); h.position.set(0, 0.125 + 2.33, 0.42); h.castShadow = true; g.add(h);
        const th = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.03, 0.64), sill); th.position.set(0, 0.14, 0.42); th.receiveShadow = true; g.add(th); }
      const piv = new THREE.Group(); piv.position.set(hs * 0.55, 0, 0.76); g.add(piv);
      const leafM = new THREE.MeshStandardMaterial({color: d.col, roughness: 0.55});
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.25, 0.05), leafM); leaf.geometry.translate(-hs * 0.55, 0.125 + 1.125, 0); leaf.castShadow = true; piv.add(leaf);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshStandardMaterial({color: '#d9b04a', metalness: 0.8, roughness: 0.3})); knob.position.set(-hs * 0.95, 1.2, 0.05); piv.add(knob);
      const spillM = new THREE.MeshBasicMaterial({map: spill, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false, toneMapped: false});
      const sp = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.4), spillM); sp.rotation.x = -Math.PI / 2; sp.position.set(0, 0.315, 1.3); sp.renderOrder = 2; g.add(sp);
      return {g, hole, piv, leafM, spillM, base: new THREE.Color(d.col)};
    });
    return list;
  }, [only?.join(','), skip.join(',')]);
  rig.forEach((r, i) => { if (!r) return; const a = Math.min(1, Math.max(0, open(i))) * 1.35;
    r.hole.visible = a > 0.01; r.piv.scale.x = Math.max(0.02, Math.cos(a)); r.leafM.color.copy(r.base).multiplyScalar(1 - 0.55 * Math.sin(a)); r.piv.visible = true; r.spillM.opacity = 0.55 * Math.sin(a / 1.35 * Math.PI / 2); });
  return <>{rig.map((r, i) => r && <primitive key={i} object={r.g} />)}</>;
};
void sm;
