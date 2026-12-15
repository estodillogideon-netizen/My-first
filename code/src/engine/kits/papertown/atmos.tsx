// ENGINE kit papertown/atmos (2026-12-15, 17_papertown): the sky over the paper town - a gradient dome with a sun / moon glow,
// soft volumetric-looking cloud billboards (lit tops, dark bellies) that thicken into the storm and roll in from the hills (north, +z),
// the RAIN (camera-centred streaks, no popping: every drop wraps inside a box that moves with the camera) and ground splashes.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {R} from './paper';

const PI = Math.PI;
export type SkyLook = {top: string; hor: string; bot: string; glow: string; glowDir: [number, number, number]; glowI: number; cloud: string; belly: string; cover: number; stars: number};
export const SKIES: Record<string, SkyLook> = {
  day:   {top: '#5f93cf', hor: '#cfe1ee', bot: '#a9bfcc', glow: '#fff3d8', glowDir: [-0.4, 0.75, -0.5], glowI: 0.5, cloud: '#ffffff', belly: '#b6c2d0', cover: 0.25, stars: 0},
  dusk:  {top: '#2c3e6e', hor: '#f0a878', bot: '#4a4058', glow: '#ffb070', glowDir: [-0.9, 0.08, -0.4], glowI: 1.2, cloud: '#f3c2a0', belly: '#4a4660', cover: 0.55, stars: 0.1},
  night: {top: '#0a1230', hor: '#2c3c66', bot: '#141a30', glow: '#c8d8ff', glowDir: [0.4, 0.5, -0.75], glowI: 0.5, cloud: '#6a7898', belly: '#1c2238', cover: 0.35, stars: 1},
  storm: {top: '#141a26', hor: '#3c4656', bot: '#1a1e28', glow: '#8a9ab8', glowDir: [0.4, 0.4, -0.8], glowI: 0.25, cloud: '#5a6272', belly: '#1a1d26', cover: 1, stars: 0},
  room:  {top: '#141a26', hor: '#3c4656', bot: '#1a1e28', glow: '#8a9ab8', glowDir: [0.4, 0.4, -0.8], glowI: 0.25, cloud: '#5a6272', belly: '#1a1d26', cover: 1, stars: 0},
  morn:  {top: '#6a9ed8', hor: '#ffe2bc', bot: '#c8c8c0', glow: '#fff0c8', glowDir: [0.85, 0.22, -0.45], glowI: 1.3, cloud: '#fff4e6', belly: '#c8b8b0', cover: 0.3, stars: 0},
};
const mixC = (a: string, b: string, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), k);

let _dome: THREE.ShaderMaterial | null = null;
function dome() {
  return (_dome ??= new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {top: {value: new THREE.Color()}, hor: {value: new THREE.Color()}, bot: {value: new THREE.Color()}, glow: {value: new THREE.Color()}, gdir: {value: new THREE.Vector3(0, 1, 0)}, gI: {value: 0}, stars: {value: 0}},
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w * 0.99999; }',
    fragmentShader: `uniform vec3 top, hor, bot, glow, gdir; uniform float gI, stars; varying vec3 vD;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453); }
      void main(){ float y = vD.y; vec3 c = y > 0.0 ? mix(hor, top, pow(clamp(y, 0.0, 1.0), 0.55)) : mix(hor, bot, clamp(-y * 4.0, 0.0, 1.0));
        float g = max(0.0, dot(normalize(vD), normalize(gdir))); c += glow * gI * (pow(g, 12.0) * 0.6 + pow(g, 400.0) * 2.0 + pow(g, 3.0) * 0.12);
        if (stars > 0.0 && y > 0.05) { vec3 q = floor(vD * 420.0); float s = step(0.9965, h(q)); c += vec3(s) * stars * (0.5 + 0.5 * h(q + 3.1)) * smoothstep(0.05, 0.3, y); }
        gl_FragColor = vec4(c, 1.0); }`}));
}
let _cloudT: THREE.Texture[] | null = null;
/** 4 CUT-PAPER clouds: a crisp scalloped silhouette cut from card (hard, clean edge), a flat-ish bottom, the lower part a little
 *  shaded (the card curls), paper fibre speckle, and a soft contact shadow under the edge as if it is pinned a little off the sky. */
function cloudTex() {
  if (_cloudT) return _cloudT; const out: THREE.Texture[] = [];
  for (let s = 0; s < 4; s++) { const W = 512, H = 320, [c, g] = cv(W, H), r = R(31 + s * 17), base = H * 0.78;
    const puffs: [number, number, number][] = []; let x = W * 0.12;
    while (x < W * 0.88) { const rad = H * (0.13 + r() * 0.13) * (1 - Math.abs(x / W - 0.5) * 0.9); puffs.push([x, base - rad * (0.55 + r() * 0.5), rad]); x += rad * (0.9 + r() * 0.5); }
    for (let k = 0; k < 3; k++) { const px = W * (0.32 + r() * 0.36), rad = H * (0.2 + r() * 0.1); puffs.push([px, base - rad * (1.0 + r() * 0.4), rad]); }
    const path = () => { g.beginPath(); for (const [px, py, pr] of puffs) { g.moveTo(px + pr, py); g.arc(px, py, pr, 0, PI * 2); } g.rect(W * 0.12, base - H * 0.12, W * 0.76, H * 0.12); };
    g.save(); g.translate(5, 7); g.filter = 'blur(6px)'; g.fillStyle = 'rgba(40,40,60,0.28)'; path(); g.fill(); g.restore();   // contact shadow
    g.save(); g.fillStyle = '#ffffff'; path(); g.fill(); g.globalCompositeOperation = 'source-atop';
    const gr = g.createLinearGradient(0, base - H * 0.55, 0, base); gr.addColorStop(0, 'rgb(255,255,255)'); gr.addColorStop(0.6, 'rgb(236,236,240)'); gr.addColorStop(1, 'rgb(196,198,210)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 1600; i++) { const v = r() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${0.03 + r() * 0.04})`; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1); }   // fibre speckle
    g.restore();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; out.push(t); }
  return (_cloudT = out);
}
type Cl = {x: number; y: number; z: number; s: number; k: number; tex: number; storm: boolean};
let _cl: Cl[] | null = null;
const clouds = () => (_cl ??= (() => { const r = R(55), o: Cl[] = [];
  for (let i = 0; i < 30; i++) { const a = r() * PI * 2, d = 800 + r() * 1300; o.push({x: Math.cos(a) * d, y: 260 + r() * 220, z: Math.sin(a) * d, s: 170 + r() * 220, k: r(), tex: Math.floor(r() * 4), storm: false}); }
  // the storm bank: z = offset behind its moving front (see Sky)
  for (let i = 0; i < 120; i++) o.push({x: (r() - 0.5) * 2600, y: 120 + r() * 150, z: r() * 1000, s: 240 + r() * 260, k: r(), tex: Math.floor(r() * 4), storm: true});
  return o; })());
/** the sky. look = a SKIES key; storm 0..1 = how far the storm clouds have rolled in (they come from the north hills, over the town, and past) */
export const Sky: React.FC<{look: string; t: number; storm?: number; cam: THREE.Vector3; to?: string; k?: number}> = ({look, t, storm = 0, cam, to, k = 0}) => {
  const A = SKIES[look], B = to ? SKIES[to] : A, m = dome();
  m.uniforms.top.value.copy(mixC(A.top, B.top, k)); m.uniforms.hor.value.copy(mixC(A.hor, B.hor, k)); m.uniforms.bot.value.copy(mixC(A.bot, B.bot, k)); m.uniforms.glow.value.copy(mixC(A.glow, B.glow, k));
  m.uniforms.gdir.value.set(...A.glowDir).lerp(new THREE.Vector3(...B.glowDir), k).normalize(); m.uniforms.gI.value = A.glowI + (B.glowI - A.glowI) * k; m.uniforms.stars.value = A.stars + (B.stars - A.stars) * k;
  const mats = useMemo(() => cloudTex().map((tx) => new THREE.SpriteMaterial({map: tx, transparent: true, depthWrite: false, fog: true})), []);
  const cl = clouds(), cover = A.cover + (B.cover - A.cover) * k, cTop = mixC(A.cloud, B.cloud, k), cBel = mixC(A.belly, B.belly, k);
  return <><mesh material={m} position={[cam.x, cam.y, cam.z]} renderOrder={-10}><sphereGeometry args={[2400, 32, 16]} /></mesh>
    {cl.map((c, i) => { const show = c.storm ? storm : (c.k < cover ? 1 : 0); if (show <= 0.01) return null;
      // storm clouds roll south: their z runs from far north (+z) to over the town as storm goes 0 -> 1
      const front = 1300 - 1900 * storm, z = c.storm ? front + c.z - t * 1.5 : c.z + t * 1.2, x = c.x + t * 0.8 * (c.storm ? 0.5 : 1), dark = c.storm ? 0.85 : 0.2;
      const col = cTop.clone().lerp(cBel, dark * (0.5 + 0.5 * c.k)), op = c.storm ? Math.min(1, storm * 3) * 0.97 : 0.9;
      return <sprite key={i} position={[x, c.y, z]} scale={[c.s * 1.6, c.s, 1]} renderOrder={-9}><spriteMaterial attach="material" map={mats[c.tex].map} color={col} transparent depthWrite={false} opacity={op} fog={false} /></sprite>; })}</>;
};

// ------------------------------------------------------------------ rain
let _rainG: THREE.InstancedBufferGeometry | null = null, _rainM: THREE.ShaderMaterial | null = null;
const RAIN = {n: 6000, box: [36, 22, 36] as [number, number, number], v: 11};
function rainObj() {
  if (!_rainG) { const base = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.getAttribute('position')); g.setAttribute('uv', base.getAttribute('uv'));
    const r = R(123), seed = new Float32Array(RAIN.n * 4); for (let i = 0; i < RAIN.n; i++) { seed[i * 4] = r(); seed[i * 4 + 1] = r(); seed[i * 4 + 2] = r(); seed[i * 4 + 3] = r(); }
    g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 4)); g.instanceCount = RAIN.n; _rainG = g; }
  _rainM ??= new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.NormalBlending, fog: false,
    uniforms: {uT: {value: 0}, uCam: {value: new THREE.Vector3()}, uK: {value: 0}, uCol: {value: new THREE.Color('#c8d4e4')}, uBox: {value: new THREE.Vector3(...RAIN.box)}, uWind: {value: new THREE.Vector2(0.9, -1.6)}},
    vertexShader: `attribute vec4 aSeed; uniform float uT, uK; uniform vec3 uCam, uBox; uniform vec2 uWind; varying vec2 vUv; varying float vA;
      void main(){ vUv = uv; vec3 b = uBox; float fall = ${RAIN.v.toFixed(1)} * (0.85 + 0.3 * aSeed.w);
        vec3 p = vec3(aSeed.x * b.x, aSeed.y * b.y - uT * fall, aSeed.z * b.z) + vec3(uWind.x, 0.0, uWind.y) * uT;
        p = mod(p - (uCam - b * 0.5), b) + (uCam - b * 0.5);   // wrap inside the camera's box (every drop always somewhere)
        if (p.y < 0.0) p.y += b.y;
        vec3 dir = normalize(vec3(uWind.x / fall, -1.0, uWind.y / fall));
        vec3 toCam = normalize(cameraPosition - p); vec3 side = normalize(cross(dir, toCam));
        float L = 0.55 + 0.35 * aSeed.w, W = 0.012 + 0.006 * aSeed.z; vec3 q = p + dir * (position.y * L) + side * (position.x * W);
        float d = length(cameraPosition - p); vA = uK * smoothstep(0.4, 1.6, d) * (1.0 - smoothstep(10.0, 18.0, d)) * step(aSeed.x * 0.999, uK + 0.001 + 0.0 * aSeed.x);
        gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0); }`,
    fragmentShader: `uniform vec3 uCol; varying vec2 vUv; varying float vA; void main(){ float a = (1.0 - abs(vUv.x - 0.5) * 2.0) * smoothstep(0.0, 0.4, vUv.y) * (1.0 - smoothstep(0.7, 1.0, vUv.y)); gl_FragColor = vec4(uCol, a * vA * 0.38); }`});
  return {g: _rainG, m: _rainM};
}
/** rain around the camera. k 0..1 = how hard (also how many drops) */
export const Rain: React.FC<{t: number; cam: THREE.Vector3; k: number; col?: string}> = ({t, cam, k, col = '#c8d4e4'}) => {
  const o = useMemo(() => { const {g, m} = rainObj(); const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5; return mesh; }, []);
  if (k <= 0.001) return null; const m = o.material as THREE.ShaderMaterial; m.uniforms.uT.value = t; m.uniforms.uCam.value.copy(cam); m.uniforms.uK.value = k; m.uniforms.uCol.value.set(col);
  return <primitive object={o} />;
};
