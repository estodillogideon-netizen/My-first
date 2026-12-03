// ENGINE kit lightsout (2026-12-03, story 05_lights_out): props for a "lights go out at nine" town.
// TownClock (street clock on a post + LIGHTS OUT 9:00 sign), LampHeads (per-lamp glow heads + lights that can die one by one),
// ShadowHand (giant blocky Roblox-style hand made of darkness, rim-lit so it reads against black), Beanie, MissingPoster (flaps).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three-stdlib';
import {SUBURB} from '../suburb/suburb';

type V3 = [number, number, number];
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const sm = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

// ------------------------------------------------------------------ town clock
function faceTex() {
  const [c, g] = cv(512, 512);
  const grd = g.createRadialGradient(256, 230, 20, 256, 256, 250); grd.addColorStop(0, '#fbf6e6'); grd.addColorStop(1, '#e6dcc0');
  g.fillStyle = grd; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
  g.strokeStyle = '#2a2622'; g.lineWidth = 10; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.stroke();
  g.fillStyle = '#1f1c19'; g.font = 'bold 54px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const N = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.save(); g.translate(256 + Math.sin(a) * 188, 256 - Math.cos(a) * 188); g.fillText(N[i], 0, 0); g.restore(); }
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r0 = i % 5 ? 222 : 212; g.lineWidth = i % 5 ? 3 : 7;
    g.beginPath(); g.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); g.lineTo(256 + Math.sin(a) * 232, 256 - Math.cos(a) * 232); g.stroke(); }
  // age: soft grime ring
  const gr = g.createRadialGradient(256, 256, 150, 256, 256, 250); gr.addColorStop(0, 'rgba(80,60,30,0)'); gr.addColorStop(1, 'rgba(80,60,30,0.22)'); g.fillStyle = gr; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.fill();
  return ctex(c);
}
function signTex(lines: [string, number, string][], w = 512, h = 256, bg = '#f1ead8', border = '#b3261e') {
  const [c, g] = cv(w, h), r = R(5);
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = border; g.lineWidth = 14; g.strokeRect(14, 14, w - 28, h - 28);
  let y = h * 0.5 - (lines.length - 1) * h * 0.17;
  for (const [t, size, col] of lines) { g.fillStyle = col; g.font = `900 ${size}px Arial Black, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, y); y += h * 0.34; }
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(60,45,30,${r() * 0.07})`; g.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4); }   // weathering
  return ctex(c);
}
/** Victorian street clock on a post (faces +z in its own frame, two faces), with the LIGHTS OUT sign hanging under it.
 *  hour/minute = the time shown (minute hand ticks in whole minutes unless smooth). glow = face back-light 0..1. */
export const TownClock: React.FC<{p: V3; ry?: number; hour: number; minute: number; glow?: number}> = ({p, ry = 0, hour, minute, glow = 0}) => {
  const rig = useMemo(() => {
    const g = new THREE.Group();
    const iron = new THREE.MeshStandardMaterial({color: '#1d2a24', roughness: 0.45, metalness: 0.6});
    const brass = new THREE.MeshStandardMaterial({color: '#b08a3e', roughness: 0.35, metalness: 0.8});
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry2 = 0, rz = 0, par: THREE.Object3D = g) => {
      const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry2, rz); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
    add(new THREE.CylinderGeometry(0.32, 0.4, 0.5, 16), iron, 0, 0.25, 0);   // base
    add(new THREE.CylinderGeometry(0.11, 0.14, 3.0, 16), iron, 0, 1.9, 0);    // post
    for (const y of [0.55, 1.2, 3.25]) add(new THREE.TorusGeometry(0.15, 0.03, 8, 20), brass, 0, y, 0, Math.PI / 2);
    // clock head: a drum with two faces (+z and -z)
    add(new THREE.CylinderGeometry(0.62, 0.62, 0.34, 40), iron, 0, 4.0, 0, Math.PI / 2);
    add(new THREE.TorusGeometry(0.6, 0.05, 10, 40), brass, 0, 4.0, 0.18); add(new THREE.TorusGeometry(0.6, 0.05, 10, 40), brass, 0, 4.0, -0.18);
    add(new THREE.SphereGeometry(0.12, 16, 12), brass, 0, 4.72, 0); add(new THREE.ConeGeometry(0.06, 0.2, 12), brass, 0, 4.9, 0);
    const faceM = new THREE.MeshStandardMaterial({map: faceTex(), roughness: 0.5, emissive: '#fff1cc', emissiveMap: null, emissiveIntensity: 0});
    const hands: {h: THREE.Group; m: THREE.Group}[] = [];
    for (const s of [1, -1]) {
      const face = add(new THREE.CircleGeometry(0.56, 48), faceM, 0, 4.0, s * 0.172, 0, s > 0 ? 0 : Math.PI); face.castShadow = false;
      const hand = (len: number, w: number) => { const pv = new THREE.Group(); pv.position.set(0, 4.0, s * 0.185); pv.rotation.y = s > 0 ? 0 : Math.PI; g.add(pv);
        const piv = new THREE.Group(); pv.add(piv); const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.015), new THREE.MeshStandardMaterial({color: '#141210', roughness: 0.4, metalness: 0.4}));
        m.position.set(0, len / 2 - 0.05, 0); piv.add(m); return piv; };
      hands.push({h: hand(0.3, 0.045), m: hand(0.45, 0.03)});
      add(new THREE.SphereGeometry(0.03, 10, 8), brass, 0, 4.0, s * 0.2);
    }
    // the sign: hangs from two chains under a bracket arm
    add(new THREE.BoxGeometry(1.5, 0.05, 0.05), iron, 0, 3.05, 0);
    for (const x of [-0.62, 0.62]) add(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 4), iron, x, 2.9, 0);
    // v1b: the sign hangs IN FRONT of the post (+z), so the post never covers the words
    add(new THREE.BoxGeometry(0.05, 0.05, 0.42), iron, 0, 3.05, 0.2);
    for (const x of [-0.62, 0.62]) add(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 4), iron, x, 2.9, 0.4);
    add(new THREE.BoxGeometry(1.5, 0.04, 0.04), iron, 0, 3.05, 0.4);
    add(new RoundedBoxGeometry(1.4, 0.7, 0.04, 2, 0.01), new THREE.MeshStandardMaterial({color: '#f1ead8', roughness: 0.8}), 0, 2.42, 0.4);
    const st = signTex([['LIGHTS OUT', 74, '#b3261e'], ['9:00 PM', 66, '#1d1b18']]);
    { const f = add(new THREE.PlaneGeometry(1.32, 0.62), new THREE.MeshStandardMaterial({map: st, roughness: 0.8, emissive: '#ffffff', emissiveMap: st, emissiveIntensity: 0.12}), 0, 2.42, 0.422); f.castShadow = false; }
    return {g, hands, faceM};
  }, []);
  for (const {h, m} of rig.hands) { h.rotation.z = -((hour % 12) + minute / 60) / 12 * Math.PI * 2; m.rotation.z = -(minute / 60) * Math.PI * 2; }
  rig.faceM.emissiveIntensity = 0.35 * glow; rig.faceM.emissiveMap = rig.faceM.map;
  return <primitive object={rig.g} position={p} rotation={[0, ry, 0]} />;
};

// ------------------------------------------------------------------ street lamps that die one by one
/** draws a glowing head over every street lamp (the Suburb's own heads should be dimmed with glow={{lamp: 0, ...}}).
 *  on(x, z) = 0..1 for that lamp. Point lights only for lamps within `near` m of `focus` (performance). */
export const LampHeads: React.FC<{on: (x: number, z: number) => number; focus: V3; near?: number; flick?: number}> = ({on, focus, near = 40, flick = 0}) => {
  const mats = useMemo(() => [] as THREE.MeshStandardMaterial[], []);
  const geo = useMemo(() => new THREE.CylinderGeometry(0.17, 0.27, 0.29, 12), []);
  const L: {x: number; z: number; hz: number}[] = [];
  for (const x of SUBURB.lampsAll) for (const z of [8.0, 17.0]) L.push({x, z, hz: z + (z < 12 ? -0.8 : 0.8)});
  // every head is always drawn (slightly bigger than the Suburb's own head, so it covers it): lit = warm glass, dead = dark frosted glass
  return (<>{L.map((l, i) => { const k = on(l.x, l.z);
    const fl = flick > 0 ? 1 - flick * (0.5 + 0.5 * Math.sin(i * 7.3 + flick * 40)) : 1;
    const m = mats[i] ?? (mats[i] = new THREE.MeshStandardMaterial({color: '#fff4d6', emissive: '#ffd79a', roughness: 0.3}));
    m.emissiveIntensity = 3.2 * k * fl; m.color.set(k > 0.01 ? '#fff4d6' : '#4a505a');
    const d = Math.hypot(l.x - focus[0], l.z - focus[2]);
    return <group key={i}>
      <mesh geometry={geo} material={m} position={[l.x, 4.06, l.hz]} />
      {d < near && k > 0.001 && <pointLight position={[l.x, 3.9, l.hz]} intensity={26 * k * fl} distance={16} decay={1.6} color="#ffcf88" />}
    </group>; })}</>);
};

// ------------------------------------------------------------------ the hands
/** darkness material: near-black, with a cold fresnel rim so the shape reads against a black room (and a little moon sheen) */
export function darkMat(rim = '#3b4766', rimPow = 2.2, rimK = 1) {
  const m = new THREE.MeshStandardMaterial({color: '#050608', roughness: 0.55, metalness: 0.0});
  const u = {uRim: {value: new THREE.Color(rim).multiplyScalar(rimK)}, uPow: {value: rimPow}};
  m.onBeforeCompile = (s) => {
    s.uniforms.uRim = u.uRim; s.uniforms.uPow = u.uPow;
    s.fragmentShader = 'uniform vec3 uRim;\nuniform float uPow;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n{ float fr = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), uPow); totalEmissiveRadiance += uRim * fr; }');
  };
  m.customProgramCacheKey = () => 'darkMat' + rim + rimPow;
  (m.userData as any).u = u;
  return m;
}
export type HandP = {
  p: V3;          // wrist position on the floor (y = palm height above the floor)
  ry: number;     // direction the fingers point (0 = +z)
  s?: number;     // scale (1 = palm 0.34 m wide: about two kid heads)
  curl?: number;  // 0 flat .. 1 fist (grab)
  crawl?: number; // finger-walking phase (0 = still); fingers lift + curl in a ripple
  lift?: number;  // fingertips raised (0 = flat on the floor .. 1 = hand rearing up like a spider)
  spread?: number;
  arm?: number;   // length of forearm drawn behind the wrist (m, it disappears into the dark)
  rimK?: number;
  curls?: number[]; // v2 (2026-12-03): per-finger extra curl [index, middle, ring, little] added to curl (e.g. [-1, 1, 1, 1] = pointing)
  thumbCurl?: number;
  rx?: number; rz?: number;   // v2: tilt (rx, + = fingers down) and roll (rz = PI: palm up, cupping) — rotation order YXZ
};
/** a giant hand made of darkness, palm down, blocky Roblox proportions, fingers with 3 joints. Children use local space: +z = fingers. */
export const ShadowHand: React.FC<{h: HandP}> = ({h}) => {
  const rig = useMemo(() => {
    const mat = darkMat('#262b36', 3.0, h.rimK ?? 1), g = new THREE.Group(), wrist = new THREE.Group(); g.add(wrist);
    const rb = (w: number, hh: number, d: number, r = 0.02) => new RoundedBoxGeometry(w, hh, d, 3, Math.min(r, w / 2 - 0.001, hh / 2 - 0.001, d / 2 - 0.001));
    const M = (geo: THREE.BufferGeometry, x: number, y: number, z: number, par: THREE.Object3D) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; };
    const palm = new THREE.Group(); wrist.add(palm);
    M(rb(0.34, 0.085, 0.36, 0.035), 0, 0, 0.18, palm);
    const arm = M(rb(0.26, 0.09, 1, 0.04), 0, -0.005, -0.5, wrist);   // forearm, scaled in z per frame
    const fingers: THREE.Group[][] = [];
    const FX = [-0.12, -0.04, 0.04, 0.12], FL = [[0.12, 0.09, 0.07], [0.15, 0.11, 0.09], [0.145, 0.105, 0.085], [0.11, 0.08, 0.065]];
    for (let i = 0; i < 4; i++) { const segs: THREE.Group[] = []; let par: THREE.Object3D = palm, z0 = 0.36;
      for (let k = 0; k < 3; k++) { const j = new THREE.Group(); j.position.set(k === 0 ? FX[i] : 0, 0, z0); par.add(j);
        const L = FL[i][k]; M(rb(0.068 - k * 0.006, 0.07 - k * 0.006, L + 0.012, 0.025), 0, 0, L / 2, j); segs.push(j); par = j; z0 = L; }
      fingers.push(segs); }
    // thumb (on the -x side, pointing forward-out)
    const th: THREE.Group[] = []; { let par: THREE.Object3D = palm, z0 = 0.12; const base = new THREE.Group(); base.position.set(-0.17, -0.005, z0); base.rotation.y = -0.7; palm.add(base); par = base; z0 = 0;
      for (let k = 0; k < 2; k++) { const j = new THREE.Group(); j.position.set(0, 0, z0); par.add(j); const L = k ? 0.08 : 0.11; M(rb(0.075, 0.07, L + 0.012, 0.025), 0, 0, L / 2, j); th.push(j); par = j; z0 = L; } }
    return {g, wrist, palm, arm, fingers, th, mat};
  }, []);
  const s = h.s ?? 1, curl = h.curl ?? 0, cr = h.crawl ?? 0, lift = h.lift ?? 0, sp = h.spread ?? 0.3;
  rig.arm.scale.z = Math.max(0.01, h.arm ?? 1.2); rig.arm.position.z = -(h.arm ?? 1.2) / 2 + 0.02;
  rig.palm.rotation.x = -0.18 * lift;
  rig.fingers.forEach((segs, i) => { const ph = cr * Math.PI * 2 + i * 1.3, walk = cr > 0 ? Math.max(0, Math.sin(ph)) : 0;
    segs[0].rotation.y = (i - 1.5) * 0.09 * sp * 2;
    const fc = Math.max(-0.2, Math.min(1.1, curl + (h.curls?.[i] ?? 0)));   // i 0 = index (next to the thumb) .. 3 = little
    segs[0].rotation.x = -0.35 * lift - 0.35 * walk + 0.55 * fc;   // + = curl down (toward the floor / into a fist)
    segs[1].rotation.x = 0.35 * lift + 0.55 * walk + 1.1 * fc;
    segs[2].rotation.x = 0.25 * lift + 0.35 * walk + 1.0 * fc; });
  const tc = h.thumbCurl ?? curl; rig.th[0].rotation.x = 0.6 * tc; rig.th[1].rotation.x = 0.8 * tc; rig.th[0].parent!.rotation.y = -0.7 + 0.6 * tc;
  ((rig.mat.userData as any).u.uRim.value as THREE.Color).set('#262b36').multiplyScalar(h.rimK ?? 1);
  return <group position={h.p} rotation={new THREE.Euler(h.rx ?? 0, h.ry, h.rz ?? 0, 'YXZ')} scale={s}><primitive object={rig.g} /></group>;
};

// ------------------------------------------------------------------ nina's beanie (dropped on the floor)
export const Beanie: React.FC<{p: V3; ry?: number; tiltX?: number}> = ({p, ry = 0, tiltX = 0}) => {
  const g = useMemo(() => {
    const k = new THREE.MeshStandardMaterial({color: '#e2a52c', roughness: 0.95}), c = new THREE.MeshStandardMaterial({color: '#d29622', roughness: 0.95});
    const o = new THREE.Group();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), k); dome.scale.set(1, 0.95, 0.92); o.add(dome);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.137, 0.137, 0.05, 28, 1, true), c); cuff.position.y = 0.02; (cuff.material as THREE.Material).side = THREE.DoubleSide; o.add(cuff);
    const pom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 3), new THREE.MeshStandardMaterial({color: '#f6ecd8', roughness: 1})); pom.position.y = 0.135; o.add(pom);
    o.traverse((m) => { (m as THREE.Mesh).castShadow = true; (m as THREE.Mesh).receiveShadow = true; });
    return o; }, []);
  return <group position={p} rotation={[tiltX, ry, 0]}><primitive object={g} /></group>;
};

// ------------------------------------------------------------------ MISSING poster
function posterTex(name: string) {
  const W = 512, H = 720, [c, g] = cv(W, H), r = R(13);
  g.fillStyle = '#f4f0e4'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#c8241c'; g.font = '900 104px Arial Black, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MISSING', W / 2, 78);
  // photo: a Roblox girl head with nina's beanie (simple drawing, like a printed photo)
  g.fillStyle = '#8a9bb5'; g.fillRect(96, 140, 320, 300);
  g.fillStyle = '#ecc6a2'; g.fillRect(166, 236, 180, 170);   // head
  g.fillStyle = '#e2a52c'; g.fillRect(150, 178, 212, 82); g.fillStyle = '#d29622'; g.fillRect(146, 246, 220, 26);   // beanie + cuff
  g.fillStyle = '#f6ecd8'; g.beginPath(); g.arc(256, 168, 22, 0, 7); g.fill();
  g.fillStyle = '#17121a'; g.fillRect(200, 300, 22, 34); g.fillRect(290, 300, 22, 34);   // eyes
  g.strokeStyle = '#17121a'; g.lineWidth = 6; g.beginPath(); g.arc(256, 350, 26, 0.2, Math.PI - 0.2); g.stroke();   // smile
  g.fillStyle = '#2f7f7a'; g.fillRect(130, 406, 252, 34);   // teal jacket collar
  g.fillStyle = '#1d1b18'; g.font = '900 46px Arial Black, Arial, sans-serif'; g.fillText(`HAVE YOU SEEN ${name}?`, W / 2, 492);
  g.font = 'bold 30px Arial, sans-serif'; g.fillText('Age 11 · yellow beanie', W / 2, 548); g.fillText('Last seen: out of bed, 9:01 PM', W / 2, 590);
  g.fillStyle = '#c8241c'; g.font = '900 34px Arial Black, Arial, sans-serif'; g.fillText('PLEASE CALL 555-0199', W / 2, 652);
  for (let i = 0; i < 2200; i++) { g.fillStyle = `rgba(70,55,35,${r() * 0.06})`; g.fillRect(r() * W, r() * H, 2 + r() * 5, 2 + r() * 5); }   // weather + dirt
  const gr = g.createLinearGradient(0, H * 0.6, 0, H); gr.addColorStop(0, 'rgba(120,95,50,0)'); gr.addColorStop(1, 'rgba(120,95,50,0.25)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);   // rain stain
  g.fillStyle = 'rgba(235,228,200,0.85)'; g.fillRect(W / 2 - 60, 0, 120, 26);   // tape
  return ctex(c);
}
/** paper poster taped at the top edge, the rest flaps in the wind. Faces +z in its own frame. */
export const MissingPoster: React.FC<{p: V3; ry?: number; t: number; wind?: number; name?: string}> = ({p, ry = 0, t, wind = 1, name = 'NINA'}) => {
  const rig = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.5, 0.7, 10, 14), base = (geo.attributes.position.array as Float32Array).slice();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: posterTex(name), roughness: 0.85, side: THREE.DoubleSide}));
    m.castShadow = true; m.receiveShadow = true; return {m, base};
  }, [name]);
  const pos = rig.m.geometry.attributes.position as THREE.BufferAttribute, b = rig.base;
  for (let i = 0; i < pos.count; i++) { const x = b[i * 3], y = b[i * 3 + 1], hang = (0.35 - y) / 0.7;   // 0 at the taped top .. 1 at the bottom
    const z = wind * hang * hang * (0.06 + 0.05 * Math.sin(t * 5.1 + x * 6 + y * 3) + 0.03 * Math.sin(t * 11.7 + x * 13));
    pos.setXYZ(i, x, y + wind * hang * 0.01 * Math.sin(t * 7 + x * 9), z); }
  pos.needsUpdate = true; rig.m.geometry.computeVertexNormals();
  return <primitive object={rig.m} position={p} rotation={[0, ry, 0]} />;
};
export {sm as smooth01};
