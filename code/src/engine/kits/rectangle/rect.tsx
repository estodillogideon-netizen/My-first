// ENGINE kit rectangle/rect (2026-12-15, 18_rectangle): THE RECTANGLE - a giant glowing phone screen hanging in the sky over Maple Falls,
// and the way people disappear under it.
// <Rectangle> lives at RECT.c (south sky, ~40 deg up from Main Street), faces the town, lights it blue-white (its own directional light +
// a halo), and can show: a faint blurry face (face 0..1, the twist), a giant thumb swiping (thumb 0..1), hearts floating up out of it
// (hearts = seconds since each one spawned), a comment ("first"), a notification banner sliding down (ding 0..1).
// <Vanish> is the disappearing: a blue beam from the sky, a white-blue glow that swallows the person at u = 0.5 (draw the person only
// while u < 0.5), and square pixels that float up and fade. Smooth: no frame flicker, no pops (the glow covers the swap).
import React, {useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {GLOW} from '../hollow/town';

export type V3 = [number, number, number];
const PI = Math.PI;
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
export const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

/** where it hangs: centre, size (portrait, phone-shaped), the point it faces */
export const RECT = {c: [0, 300, -520] as V3, w: 190, h: 338, look: [0, 0, 30] as V3};
/** unit direction from the town to the rectangle (use for the key light / sun offset) */
export const RECT_DIR = new THREE.Vector3(...RECT.c).sub(new THREE.Vector3(...RECT.look)).normalize();

function rrect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function roundedRect(w: number, h: number, r: number) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ShapeGeometry(s, 24), p = g.attributes.position as THREE.BufferAttribute, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) - x) / w; uv[i * 2 + 1] = (p.getY(i) - y) / h; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; }
/** the plain light (what the town sees): a flat cold white-blue glow, a little brighter in the middle, fine grain - no corners, no frame, no UI */
function lightTex() { const W = 256, H = 456, [c, g] = cv(W, H), gr = g.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, H * 0.62), r = (() => { let q = 7; return () => ((q = (q * 16807) % 2147483647) / 2147483647); })();
  gr.addColorStop(0, '#f6f9ff'); gr.addColorStop(0.7, '#dce8ff'); gr.addColorStop(1, '#c4d8fa'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) { const v = r(); g.fillStyle = v < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(150,175,220,0.05)'; g.fillRect(r() * W, r() * H, 1, 1); } return ctex(c); }
/** the phone details (only at the twist): status bar, blurred app panels */
function uiTex() { const W = 512, H = 910, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  g.filter = 'blur(14px)'; g.fillStyle = 'rgba(120,150,200,0.22)'; rrect(g, 40, 120, W - 80, 340, 30); g.fill(); g.fillStyle = 'rgba(120,150,200,0.16)';
  for (let k = 0; k < 4; k++) { rrect(g, 40, 500 + k * 95, W - 80, 70, 20); g.fill(); } g.filter = 'none';
  g.fillStyle = 'rgba(40,60,100,0.45)'; g.font = 'bold 26px Arial'; g.fillText('9:41', 34, 46); g.fillRect(W - 90, 30, 50, 20); return ctex(c); }
/** the blurry face looking down into the screen (lit blue by it) */
function faceTex() { const W = 512, H = 1108, [c, g] = cv(W, H); g.clearRect(0, 0, W, H); g.filter = 'blur(26px)';
  g.fillStyle = 'rgba(40,40,60,0.85)'; g.beginPath(); g.ellipse(W / 2, H * 0.47, 250, 330, 0, 0, 7); g.fill();   // hair / head mass
  g.fillStyle = 'rgba(170,190,230,0.95)'; g.beginPath(); g.ellipse(W / 2, H * 0.53, 190, 250, 0, 0, 7); g.fill();   // the face, lit by the screen
  g.fillStyle = 'rgba(60,50,80,0.95)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(W / 2 + s * 78, H * 0.5, 42, 26, 0, 0, 7); g.fill(); }   // eyes
  g.fillStyle = 'rgba(90,80,110,0.6)'; g.beginPath(); g.ellipse(W / 2, H * 0.62, 70, 18, 0, 0, 7); g.fill();   // mouth
  g.fillStyle = 'rgba(40,40,60,0.8)'; g.fillRect(W / 2 - 260, H * 0.78, 520, 300);   // shoulders
  g.filter = 'none'; return ctex(c); }
function thumbTex() { const [c, g] = cv(256, 384); g.filter = 'blur(10px)'; const gr = g.createRadialGradient(128, 170, 10, 128, 190, 150); gr.addColorStop(0, 'rgba(210,150,130,1)'); gr.addColorStop(0.7, 'rgba(150,95,85,0.95)'); gr.addColorStop(1, 'rgba(90,60,60,0)');
  g.fillStyle = gr; g.beginPath(); g.ellipse(128, 200, 100, 170, 0, 0, 7); g.fill(); g.filter = 'blur(2px)'; g.strokeStyle = 'rgba(120,70,60,0.35)'; g.lineWidth = 3;
  for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(128, 160, 18 + k * 9, 26 + k * 11, 0, PI * 1.05, PI * 1.95); g.stroke(); } return ctex(c); }
function heartTex() { const [c, g] = cv(256, 256); g.translate(128, 136); g.fillStyle = '#ff2d55'; g.beginPath(); g.moveTo(0, 70); g.bezierCurveTo(-110, -10, -60, -100, 0, -45); g.bezierCurveTo(60, -100, 110, -10, 0, 70); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(-38, -40, 18, 10, -0.6, 0, 7); g.fill(); return ctex(c); }
function commentTex(txt: string) { const [c, g] = cv(512, 128); g.fillStyle = 'rgba(255,255,255,0.92)'; rrect(g, 6, 10, 500, 108, 30); g.fill(); g.fillStyle = '#7a8ab8'; g.beginPath(); g.arc(62, 64, 34, 0, 7); g.fill();
  g.fillStyle = '#1a1a22'; g.font = 'bold 30px Arial'; g.fillText('user_8812', 116, 52); g.font = '44px Arial'; g.fillText(txt, 116, 98); return ctex(c); }
/** a plain word written on the light (no bubble, no name: the town must not guess what it is) */
function wordTex(txt: string) { const [c, g] = cv(512, 160); g.clearRect(0, 0, 512, 160); g.filter = 'blur(1.5px)'; g.fillStyle = 'rgba(40,50,80,0.85)'; g.font = 'bold 96px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 84); return ctex(c); }
function bannerTex() { const [c, g] = cv(512, 128); g.fillStyle = 'rgba(250,250,252,0.95)'; rrect(g, 6, 8, 500, 112, 28); g.fill(); g.fillStyle = '#e8402a'; rrect(g, 24, 28, 72, 72, 18); g.fill();
  g.fillStyle = '#ffffff'; g.font = 'bold 48px Arial'; g.fillText('!', 52, 82); g.fillStyle = '#1a1a22'; g.font = 'bold 30px Arial'; g.fillText('New notification', 116, 58); g.fillStyle = '#555'; g.font = '26px Arial'; g.fillText('Tap to see more', 116, 96); return ctex(c); }

export type RectP = {k: number; phone?: number; t?: number; face?: number; thumb?: number; thumbK?: number; hearts?: number[]; text?: string | null; textK?: number; ding?: number; glow?: number; light?: number};
export const Rectangle: React.FC<RectP> = ({k, phone = 0, t = 0, face = 0, thumb = 0, thumbK = 0, hearts = [], text = null, textK = 0, ding = 0, glow = 1, light = 1}) => {
  const o = useMemo(() => {
    const {w, h} = RECT, scr = new THREE.MeshBasicMaterial({map: lightTex(), transparent: true, fog: false, toneMapped: true, depthWrite: false}), ui = new THREE.MeshBasicMaterial({map: uiTex(), transparent: true, fog: false, depthWrite: false});
    const bez = new THREE.MeshBasicMaterial({color: '#05060a', transparent: true, fog: false, depthWrite: false});
    const fc = new THREE.MeshBasicMaterial({map: faceTex(), transparent: true, fog: false, depthWrite: false});
    const th = new THREE.MeshBasicMaterial({map: thumbTex(), transparent: true, fog: false, depthWrite: false});
    const halo = new THREE.SpriteMaterial({map: GLOW(), color: '#8ab8ff', transparent: true, fog: false, depthWrite: false, blending: THREE.AdditiveBlending});
    const hm = new THREE.SpriteMaterial({map: heartTex(), transparent: true, fog: false, depthWrite: false});
    const bn = new THREE.MeshBasicMaterial({map: bannerTex(), transparent: true, fog: false, depthWrite: false});
    const lt = new THREE.DirectionalLight('#b8d2ff', 0), tg = new THREE.Object3D(); tg.position.set(...RECT.look); lt.position.set(...RECT.c); lt.target = tg;
    const q = new THREE.Object3D(); q.position.set(...RECT.c); q.lookAt(...RECT.look);
    return {scr, ui, bez, fc, th, halo, hm, bn, lt, tg, quat: q.quaternion.clone()}; }, []);
  // corners round off only as it turns into a phone (phone 0 = a hard-edged rectangle of light)
  const rq = Math.round(phone * 20) / 20, geo = useMemo(() => ({g1: roundedRect(RECT.w, RECT.h, 0.5 + rq * 24), g0: roundedRect(RECT.w + 10 * rq + 0.01, RECT.h + 10 * rq + 0.01, 0.5 + rq * 28)}), [rq]);
  const plain = phone < 0.5, cm = useMemo(() => text ? new THREE.MeshBasicMaterial({map: plain ? wordTex(text) : commentTex(text), transparent: true, fog: false, depthWrite: false}) : null, [text, plain]);
  const rip = useMemo(() => new THREE.SpriteMaterial({map: GLOW(), color: '#cfe0ff', transparent: true, fog: false, depthWrite: false, blending: THREE.AdditiveBlending}), []);
  const {w, h} = RECT; if (k <= 0.001) return null;
  // ding (plain mode) = seconds since the DING: one bright pulse + a ring of light swelling out of it
  const pulse = plain && ding > 0 ? Math.exp(-ding * 3.2) * sm(ding * 12) : 0;
  const breathe = (1 + 0.035 * Math.sin(t * 1.3) + 0.02 * Math.sin(t * 3.1 + 1)) * (1 + 0.9 * pulse);
  rip.opacity = plain && ding > 0 ? 0.55 * Math.exp(-ding * 2.0) * sm(ding * 10) : 0;
  o.scr.opacity = k; o.bez.opacity = k * phone; o.ui.opacity = k * phone; o.scr.color.setScalar(1.0 * glow * breathe); o.fc.opacity = k * face; o.th.opacity = k * thumbK; o.halo.opacity = 0.4 * k * glow * breathe; o.bn.opacity = plain ? 0 : k * sm(ding * 3);
  o.lt.intensity = 3.0 * k * light * (1 + 0.8 * pulse); if (cm) cm.opacity = k * textK;
  return <>
    <primitive object={o.lt} /><primitive object={o.tg} />
    <group position={RECT.c} quaternion={o.quat}>
      <sprite scale={[w * 3.2, h * 2.0, 1]} material={o.halo} renderOrder={-6} position={[0, 0, -8]} />
      {phone > 0 && <mesh geometry={geo.g0} material={o.bez} renderOrder={-5} position={[0, 0, -1]} />}
      <mesh geometry={geo.g1} material={o.scr} renderOrder={-4} />
      {phone > 0 && <mesh material={o.ui} renderOrder={-3} position={[0, 0, 0.3]}><planeGeometry args={[w, h]} /></mesh>}
      {face > 0 && <mesh material={o.fc} renderOrder={-3} position={[0, 0, 0.5]}><planeGeometry args={[w * 0.98, h * 0.98]} /></mesh>}
      {thumbK > 0 && <mesh material={o.th} renderOrder={-2} position={[w * 0.12 - thumb * w * 0.1, -h * 0.45 + thumb * h * 0.9, 1.5]} rotation-z={0.25}><planeGeometry args={[w * 0.55, w * 0.82]} /></mesh>}
      {cm && textK > 0 && <mesh material={cm} renderOrder={-2} position={plain ? [0, 0, 1.0] : [-w * 0.08, -h * 0.3, 1.0]}><planeGeometry args={plain ? [w * 0.8, w * 0.25] : [w * 0.78, w * 0.195]} /></mesh>}
      {plain && ding > 0 && <sprite material={rip} renderOrder={-7} position={[0, 0, -6]} scale={[w * (1.6 + ding * 2.2), h * (1.3 + ding * 1.6), 1]} />}
      {!plain && ding > 0 && <mesh material={o.bn} renderOrder={-2} position={[0, h * 0.5 - w * 0.16 - (1 - sm(ding * 2.5)) * -w * 0.2 + 0, 1.2]}><planeGeometry args={[w * 0.92, w * 0.23]} /></mesh>}
      {hearts.map((s, i) => { if (s < 0 || s > 3.2) return null; const u = s / 3.2, x = w * 0.32 + Math.sin(s * 2.2 + i) * w * 0.06, y = -h * 0.32 + u * h * 0.95, sc = w * 0.16 * (0.6 + 0.4 * sm(s * 4));
        return <sprite key={i} position={[x, y, 2 + u * 40]} scale={[sc, sc, 1]} renderOrder={-1}><primitive object={o.hm} attach="material" /></sprite>; })}
    </group></>;
};
// hearts share one material: fade by the oldest visible heart (simple + no per-frame material churn)

/** beam fade: bright at the bottom (the person), gone by ~25 m up */
let _beam: THREE.Texture | null = null;
function beamTex() { if (_beam) return _beam; const [c, g] = cv(64, 256), d = g.createImageData(64, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 64; x++) { const v = 1 - y / 255, h = Math.abs(x - 31.5) / 32, a = Math.exp(-h * h * 5) * (v < 0.08 ? 1 : Math.max(0, Math.exp(-(v - 0.08) * 7))), q = Math.round(255 * a), i = ((255 - y) * 64 + x) * 4;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = q; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); _beam = new THREE.CanvasTexture(c); return _beam; }
/** the disappearing: p = feet, u 0..1 (person drawn while u < 0.5), h = body height */
const PIX = 46;
export const Vanish: React.FC<{p: V3; u: number; h?: number; beam?: boolean; seed?: number}> = ({p, u, h = 1.7, beam = true, seed = 1}) => {
  const cam = useThree((s) => s.camera);
  const o = useMemo(() => { const core = new THREE.SpriteMaterial({map: GLOW(), color: '#eef6ff', transparent: true, depthWrite: false, fog: false});
    const halo = new THREE.SpriteMaterial({map: GLOW(), color: '#7aaaff', transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending});
    const bm = new THREE.MeshBasicMaterial({color: '#9cc4ff', alphaMap: beamTex(), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide});
    const px = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({color: '#d8ecff', transparent: true, depthWrite: false, fog: false, toneMapped: false}), PIX); px.frustumCulled = false;
    return {core, halo, bm, px}; }, []);
  if (u <= 0 || u >= 1) return null;
  const peak = Math.exp(-Math.pow((u - 0.5) / 0.13, 2)), on = sm(u / 0.35) * (1 - sm((u - 0.6) / 0.4));
  o.core.opacity = Math.min(1, peak * 1.25); o.halo.opacity = 0.45 * on; o.bm.opacity = 0.5 * on;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(); const up = sm((u - 0.42) / 0.58);
  for (let i = 0; i < PIX; i++) { const r0 = rnd(i * 3 + seed), r1 = rnd(i * 5 + seed + 1), r2 = rnd(i * 7 + seed + 2), y0 = 0.1 + r0 * h, rise = up * (2 + r1 * 6), a = r2 * 6.28;
    V.set(p[0] + Math.cos(a) * 0.25 * (1 + up), p[1] + y0 + rise, p[2] + Math.sin(a) * 0.25 * (1 + up)); const s = (0.05 + r1 * 0.07) * (u > 0.42 ? 1 - sm((u - 0.7 - r0 * 0.2) / 0.25) : 0);
    Q.setFromEuler(new THREE.Euler(r0 * 3, r1 * 3 + u * 2, r2 * 3)); S.set(s, s, s); M.compose(V, Q, S); o.px.setMatrixAt(i, M); }
  o.px.instanceMatrix.needsUpdate = true; (o.px.material as THREE.MeshBasicMaterial).opacity = 1;
  const cy = p[1] + h * 0.55, cs = h * 1.6 * (0.6 + 0.6 * peak);
  return <>
    <sprite position={[p[0], cy, p[2]]} scale={[cs, cs * 1.25, 1]} material={o.core} renderOrder={20} />
    <sprite position={[p[0], cy, p[2]]} scale={[h * 2.0, h * 2.4, 1]} material={o.halo} renderOrder={19} />
    {beam && <mesh position={[p[0], p[1] + 30, p[2]]} rotation-y={Math.atan2(cam.position.x - p[0], cam.position.z - p[2])} material={o.bm} renderOrder={18}><planeGeometry args={[1.6, 60]} /></mesh>}
    <primitive object={o.px} />
    <pointLight position={[p[0], cy, p[2]]} intensity={14 * on} distance={7} decay={1.6} color="#a8c8ff" />
  </>;
};
