// ENGINE kit nightshift/sets2 (2026-12-18, 20_nightshift): the second batch of NIGHT SHIFT pieces.
// THE STAIRS (Leo is scared of stairs): a stairwell standing alone at x 4160 - the upper landing at y 0, twelve steps down toward +z, a banister
//   with balusters on the open side, family photos on the wall, morning light from a window below.
// A phone playing the NIGHT LEO video, fan signs on sticks, the office's RULE #1 plaque, a folding lawn chair (Grandma sleeps in it at the final),
// a mic on a stand, the camcorder's night-vision overlay (REC, the time), the giant winner's cup.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {mat, std, glowM, tex} from '../tuesday/props2';
import {Frame} from '../rectangle/rooms';
export type V3 = [number, number, number];
const PI = Math.PI;
const Bx: React.FC<{s: V3; p: V3; m: THREE.Material; ry?: number; rx?: number; rz?: number; cast?: boolean}> = ({s, p, m, ry = 0, rx = 0, rz = 0, cast = true}) =>
  <mesh position={p} rotation={[rx, ry, rz]} material={m} castShadow={cast} receiveShadow><boxGeometry args={s} /></mesh>;
const Spot: React.FC<{p: V3; to: V3} & Record<string, any>> = ({p, to, ...rest}) => { const tg = useMemo(() => new THREE.Object3D(), []); tg.position.set(...to);
  return <><primitive object={tg} /><spotLight position={p} target={tg} {...rest} /></>; };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);

// ------------------------------------------------------------------ the stairs
export const STAIRS = {at: [4160, 0, 0] as V3, n: 12, rise: 0.225, run: 0.3, w: 1.1, top: [4160, 0, -0.5] as V3};
const stepsTex = () => { const S = 256, [c, g] = cv(S, S), r = R(4); g.fillStyle = '#9a6a40'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 900; k++) { g.fillStyle = r() < 0.5 ? 'rgba(60,30,10,0.07)' : 'rgba(255,230,200,0.06)'; g.fillRect(r() * S, r() * S, 20 + r() * 60, 1); } return c; };
const wallTex = () => { const S = 256, [c, g] = cv(S, S), r = R(8); g.fillStyle = '#e8dcc4'; g.fillRect(0, 0, S, S);
  for (let x = 0; x < S; x += 32) { g.fillStyle = 'rgba(160,120,80,0.08)'; g.fillRect(x, 0, 3, S); } for (let k = 0; k < 1500; k++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)'; g.fillRect(r() * S, r() * S, 2, 2); } return c; };
export const Stairs: React.FC<{day?: number}> = ({day = 1}) => {
  const {n, rise, run, w} = STAIRS, wood = mat('stw', () => { const t = tex('stwT', stepsTex); return new THREE.MeshStandardMaterial({map: t, roughness: 0.55}); });
  const wall = mat('stwall', () => { const t = tex('stwallT', wallTex); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); return new THREE.MeshStandardMaterial({map: t, roughness: 0.9}); });
  const white = std('#f4f2ec', 0.5), rail = std('#6a3a1e', 0.4), runner = std('#8a2a3a', 0.9), H = n * rise, L = n * run;
  return <group position={STAIRS.at}>
    {/* the upper landing + the floor below */}
    <Bx s={[3.4, 0.2, 2.6]} p={[0.6, -0.1, -1.3]} m={wood} /><Bx s={[4.4, 0.2, 5]} p={[0.6, -H - 0.1, L + 2.2]} m={wood} />
    {/* the steps: tread + riser + the red runner */}
    {Array.from({length: n}, (_, i) => { const y = -(i + 1) * rise, z = i * run + run / 2;
      return <group key={i}><Bx s={[w, 0.05, run + 0.03]} p={[0, y + 0.025 - 0.0, z]} m={wood} /><Bx s={[w, rise, 0.03]} p={[0, y + rise / 2, i * run]} m={white} cast={false} />
        <Bx s={[w * 0.62, 0.012, run]} p={[0, y + 0.056, z]} m={runner} cast={false} /><Bx s={[w * 0.62, rise, 0.012]} p={[0, y + rise / 2, i * run + 0.02]} m={runner} cast={false} /></group>; })}
    {/* the stringer under the open side + the solid wall on the other */}
    <mesh position={[w / 2 + 0.04, -H / 2 - 0.15, L / 2]} rotation-x={Math.atan2(H, L)} material={white} castShadow><boxGeometry args={[0.08, 0.32, Math.hypot(H, L) + 0.1]} /></mesh>
    <mesh position={[-w / 2 - 0.05, -H / 2 + 0.6, L / 2 + 0.2]} rotation-y={PI / 2} material={wall} receiveShadow><planeGeometry args={[L + 6, H + 4.4]} /></mesh>
    <mesh position={[0.6, 0.6, -2.55]} material={wall} receiveShadow><planeGeometry args={[3.4, 3]} /></mesh>
    {/* the banister: posts, a sloping handrail, balusters; the landing rail */}
    {[[0, 0], [n, -H]].map(([i, y], k) => <Bx key={k} s={[0.11, 1.15, 0.11]} p={[w / 2 + 0.02, y + 0.58, i * run - (k ? 0 : 0.05)]} m={rail} />)}
    <mesh position={[w / 2 + 0.02, -H / 2 + 0.95, L / 2]} rotation-x={Math.atan2(H, L)} material={rail} castShadow><boxGeometry args={[0.07, 0.06, Math.hypot(H, L)]} /></mesh>
    {Array.from({length: n * 2}, (_, i) => { const u = (i + 0.5) / (n * 2), z = u * L, y = -u * H; return <Bx key={i} s={[0.03, 0.9, 0.03]} p={[w / 2 + 0.02, y + 0.5, z]} m={white} cast={false} />; })}
    <Bx s={[0.07, 0.06, 1.4]} p={[w / 2 + 0.02, 0.95, -0.75]} m={rail} />{Array.from({length: 7}, (_, i) => <Bx key={i} s={[0.03, 0.9, 0.03]} p={[w / 2 + 0.02, 0.5, -0.2 * i - 0.15]} m={white} cast={false} />)}
    {/* family photos up the wall */}
    {[0, 1, 2, 3].map((k) => <Frame key={k} p={[-w / 2 - 0.04, 0.9 - k * 0.65, 0.3 + k * 0.8]} ry={PI / 2} w={0.34} h={0.42} seed={11 + k} />)}
    {/* light: morning sun from below-right, a landing lamp */}
    {day > 0 && <Spot p={[3.5, -H + 3.5, L + 2.5]} to={[0, -H / 2, L / 2]} angle={0.7} penumbra={0.8} intensity={55 * day} distance={14} decay={1.1} color="#fff0d4" />}
    <pointLight position={[0.4, 2.2, -0.8]} intensity={5} distance={7} decay={1.3} color="#ffe8c8" />
    <pointLight position={[0.8, -H + 2.0, L + 1.0]} intensity={4} distance={8} decay={1.3} color="#fff4e4" />
  </group>; };

// ------------------------------------------------------------------ the phone: the NIGHT LEO video
function phoneTex() { const W = 360, H = 720, [c, g] = cv(W, H); const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1a0a3a'); bg.addColorStop(1, '#0a0a14'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // stage beams + a crowd silhouette + the dancer in shades mid-pose
  for (const [x, col] of [[60, 'rgba(255,60,200,0.35)'], [300, 'rgba(60,200,255,0.35)'], [180, 'rgba(255,220,90,0.3)']] as [number, string][]) { g.fillStyle = col; g.beginPath(); g.moveTo(x, 120); g.lineTo(x - 110, 560); g.lineTo(x + 110, 560); g.fill(); }
  g.fillStyle = '#050508'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(i * 28, 600, 24, 0, 7); g.fill(); } g.fillRect(0, 600, W, 120);
  g.fillStyle = '#3a5ab8'; g.fillRect(160, 330, 44, 70); g.fillRect(150, 330, 14, 60); g.save(); g.translate(204, 336); g.rotate(-0.9); g.fillRect(0, 0, 14, 64); g.restore();   // body + arms
  g.fillRect(162, 400, 18, 70); g.save(); g.translate(204, 400); g.rotate(-0.5); g.fillRect(-16, 0, 18, 70); g.restore();   // legs
  g.fillStyle = '#e2ae88'; g.fillRect(162, 286, 40, 40); g.fillStyle = '#3a2414'; g.fillRect(160, 280, 44, 12); g.fillStyle = '#101010'; g.fillRect(164, 300, 36, 9); g.fillStyle = '#f2d060'; g.fillRect(166, 302, 32, 2);
  g.fillStyle = '#f6f0e0'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(168 + i * 6, 334 + Math.sin(i / 5 * PI) * 6, 3, 0, 7); g.fill(); }   // pearls
  // the title + the views + a play bar
  g.textAlign = 'center'; g.shadowColor = '#ff3ad0'; g.shadowBlur = 22; g.fillStyle = '#ffe6fa'; g.font = 'bold 62px "Arial Black", Arial'; g.fillText('NIGHT LEO', W / 2, 92); g.shadowBlur = 0;
  g.fillStyle = '#f4f4f4'; g.font = 'bold 26px Arial'; g.fillText('3:00 AM  BATTLE #41', W / 2, 136);
  g.fillStyle = '#ffffff'; g.font = 'bold 24px Arial'; g.textAlign = 'left'; g.fillText('\u2665 2.4M', 24, 670); g.fillText('\u25B6', W - 50, 670);
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(24, 690, W - 48, 6); g.fillStyle = '#ff3a6a'; g.fillRect(24, 690, (W - 48) * 0.62, 6);
  return c; }
/** a phone (screen toward local +z) playing the NIGHT LEO clip. on = screen brightness */
export const Phone: React.FC<{p: V3; rot?: V3; s?: number; on?: number}> = ({p, rot = [0, 0, 0], s = 1, on = 1}) => <group position={p} rotation={rot} scale={s}>
  <Bx s={[0.078, 0.158, 0.009]} p={[0, 0, 0]} m={std('#16161a', 0.3, 0.4)} />
  <mesh position={[0, 0, 0.0047]} material={mat('phoneS', () => new THREE.MeshBasicMaterial({map: tex('phoneT', phoneTex), toneMapped: false}))}><planeGeometry args={[0.072, 0.15]} /></mesh>
  {on > 0 && <pointLight position={[0, 0, 0.12]} intensity={0.5 * on} distance={0.7} decay={1.5} color="#c88aff" />}
</group>;

// ------------------------------------------------------------------ signs
function fanTex(text: string, bg: string, fg: string) { const W = 512, H = 320, [c, g] = cv(W, H); g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 12; g.strokeRect(12, 12, W - 24, H - 24);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = text.split('|'); L.forEach((l, i) => { g.font = `bold ${L.length > 1 ? 92 : 120}px "Arial Black", Arial`; let s = 1; while (g.measureText(l).width * s > W - 50) s *= 0.95;
    g.save(); g.translate(W / 2, H * (L.length === 1 ? 0.5 : 0.3 + i * 0.4)); g.scale(s, s); g.fillText(l, 0, 0); g.restore(); }); return c; }
/** a fan sign held up on a stick (text: lines split by |) */
export const FanSign: React.FC<{p: V3; ry?: number; tilt?: number; text: string; bg?: string; fg?: string; s?: number}> = ({p, ry = 0, tilt = 0, text, bg = '#f4f2ec', fg = '#d82a6a', s = 1}) =>
  <group position={p} rotation={[0, ry, tilt]} scale={s}>
    <mesh position={[0, 0.3, 0]} material={mat(`fan:${text}:${bg}:${fg}`, () => new THREE.MeshStandardMaterial({map: tex(`fanT:${text}:${bg}:${fg}`, () => fanTex(text, bg, fg)), roughness: 0.85, side: THREE.DoubleSide}))} castShadow><planeGeometry args={[0.8, 0.5]} /></mesh>
    <Bx s={[0.025, 0.7, 0.025]} p={[0, -0.1, -0.015]} m={std('#c8a070', 0.8)} /></group>;
function ruleTex() { const W = 768, H = 384, [c, g] = cv(W, H); g.fillStyle = '#1a2a3a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d8b850'; g.lineWidth = 10; g.strokeRect(14, 14, W - 28, H - 28);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#d8b850'; g.font = 'bold 64px Georgia, serif'; g.fillText('RULE #1', W / 2, 92);
  g.fillStyle = '#f4f2ec'; g.font = 'bold 58px Georgia, serif'; g.fillText('NEVER ASK', W / 2, 196); g.fillText('WHO RENTED YOU', W / 2, 282); return c; }
/** the brass-framed RULE #1 plaque (faces +z) */
export const RulePlaque: React.FC<{p: V3; ry?: number; w?: number; glow?: number}> = ({p, ry = 0, w = 1.3, glow = 0}) => <group position={p} rotation-y={ry}>
  <Bx s={[w + 0.08, w / 2 + 0.08, 0.04]} p={[0, 0, -0.02]} m={std('#b8902a', 0.3, 0.8)} cast={false} />
  <mesh position={[0, 0, 0.002]} material={mat('rule', () => new THREE.MeshStandardMaterial({map: tex('ruleT', ruleTex), roughness: 0.5, emissive: '#ffffff', emissiveMap: tex('ruleT', ruleTex), emissiveIntensity: 0.25}))}><planeGeometry args={[w, w / 2]} /></mesh>
  {glow > 0 && <pointLight position={[0, 0, 0.6]} intensity={1.6 * glow} distance={2.5} decay={1.5} color="#ffe2a0" />}</group>;

// ------------------------------------------------------------------ the final
/** a folding lawn chair (faces +z): aluminium frame, striped webbing. Seat 0.42 m */
export const LawnChair: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => { const al = std('#c8ccd0', 0.3, 0.8);
  const web = mat('lweb', () => { const [c, g] = cv(64, 64); for (let i = 0; i < 8; i++) { g.fillStyle = ['#3aa87a', '#f4f2ec', '#f2c230', '#f4f2ec'][i % 4]; g.fillRect(0, i * 8, 64, 8); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({map: t, roughness: 0.8, side: THREE.DoubleSide}); });
  return <group position={p} rotation-y={ry}>
    {[-1, 1].map((s) => <group key={s}><Bx s={[0.03, 0.03, 0.55]} p={[s * 0.27, 0.42, 0]} m={al} /><Bx s={[0.03, 0.44, 0.03]} p={[s * 0.27, 0.21, 0.25]} m={al} /><Bx s={[0.03, 0.44, 0.03]} p={[s * 0.27, 0.21, -0.25]} m={al} />
      <Bx s={[0.03, 0.62, 0.03]} p={[s * 0.27, 0.72, -0.33]} m={al} rx={-0.25} /><Bx s={[0.04, 0.03, 0.4]} p={[s * 0.3, 0.62, -0.02]} m={std('#e8e2d2', 0.6)} /></group>)}
    <mesh position={[0, 0.43, 0]} rotation-x={-PI / 2} material={web} receiveShadow><planeGeometry args={[0.52, 0.52]} /></mesh>
    <mesh position={[0, 0.74, -0.31]} rotation-x={-0.25} material={web} castShadow><planeGeometry args={[0.52, 0.6]} /></mesh></group>; };
/** a microphone on a stand (mic at y 1.55) */
export const MicStand: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => { const k = std('#1a1a1e', 0.35, 0.6);
  return <group position={p} rotation-y={ry}><mesh position={[0, 0.02, 0]} material={k}><cylinderGeometry args={[0.16, 0.18, 0.04, 20]} /></mesh>
    <Bx s={[0.025, 1.5, 0.025]} p={[0, 0.77, 0]} m={k} /><Bx s={[0.02, 0.02, 0.2]} p={[0, 1.5, 0.08]} m={k} rx={-0.5} />
    <mesh position={[0, 1.56, 0.17]} rotation-x={-0.5 + PI / 2} material={k}><cylinderGeometry args={[0.022, 0.016, 0.13, 12]} /></mesh>
    <mesh position={[0, 1.6, 0.2]} material={std('#9a9ea4', 0.4, 0.8)}><sphereGeometry args={[0.03, 12, 10]} /></mesh></group>; };
/** the giant winner's cup (h ~0.9 m at s 1) */
export const BigCup: React.FC<{p: V3; rot?: V3; s?: number; shine?: number}> = ({p, rot = [0, 0, 0], s = 1, shine = 0}) => { const gold = std('#e8b830', 0.2, 0.9);
  const cup = useMemo(() => new THREE.LatheGeometry([[0.001, 0.0], [0.16, 0.0], [0.16, 0.06], [0.05, 0.1], [0.04, 0.3], [0.08, 0.36], [0.2, 0.46], [0.24, 0.66], [0.25, 0.8], [0.22, 0.8], [0.2, 0.66], [0.001, 0.5]].map(([x, y]) => new THREE.Vector2(x, y)), 32), []);
  return <group position={p} rotation={rot} scale={s}><mesh geometry={cup} material={gold} castShadow />
    {[-1, 1].map((k) => <mesh key={k} position={[k * 0.27, 0.62, 0]} rotation-z={k * 0.2} material={gold}><torusGeometry args={[0.08, 0.018, 8, 18, PI]} /></mesh>)}
    <Bx s={[0.36, 0.08, 0.36]} p={[0, -0.04, 0]} m={std('#2a1a10', 0.5)} />
    {shine > 0 && <pointLight position={[0, 0.6, 0.4]} intensity={2 * shine} distance={2} decay={1.5} color="#ffe090" />}</group>; };

// ------------------------------------------------------------------ the camcorder's eye
function hudTex(time: string) { const W = 540, H = 960, [c, g] = cv(W, H); g.clearRect(0, 0, W, H); g.strokeStyle = 'rgba(230,255,230,0.85)'; g.lineWidth = 5;
  for (const [x, y, sx, sy] of [[30, 30, 1, 1], [W - 30, 30, -1, 1], [30, H - 30, 1, -1], [W - 30, H - 30, -1, -1]]) { g.beginPath(); g.moveTo(x, y + sy * 60); g.lineTo(x, y); g.lineTo(x + sx * 60, y); g.stroke(); }
  g.fillStyle = '#ff2a2a'; g.beginPath(); g.arc(70, 92, 14, 0, 7); g.fill(); g.fillStyle = 'rgba(235,255,235,0.95)'; g.font = 'bold 40px "Courier New", monospace'; g.fillText('REC', 96, 106);
  g.font = 'bold 44px "Courier New", monospace'; g.fillText(time, 54, H - 70); g.font = 'bold 30px "Courier New", monospace'; g.fillText('NIGHT', W - 160, 106);
  g.strokeRect(W - 120, H - 108, 66, 30); g.fillRect(W - 54, H - 100, 7, 14); g.fillRect(W - 114, H - 102, 40, 18);
  g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2 - 24, H / 2); g.lineTo(W / 2 + 24, H / 2); g.moveTo(W / 2, H / 2 - 24); g.lineTo(W / 2, H / 2 + 24); g.stroke(); return c; }
/** the night-vision camcorder look, glued in front of the lens: a green multiply wash, a soft green lift, the REC / time overlay.
 *  cam / look / fov / roll = the camera this frame; rec = the REC dot blinking (0/1); time = the clock text */
export const NightVision: React.FC<{cam: V3; look: V3; fov: number; aspect: number; time: string; rec: boolean; k?: number}> = ({cam, look, fov, aspect, time, rec, k = 1}) => {
  const q = useMemo(() => new THREE.Quaternion(), []), m = new THREE.Matrix4().lookAt(new THREE.Vector3(...cam), new THREE.Vector3(...look), new THREE.Vector3(0, 1, 0)); q.setFromRotationMatrix(m);
  const d = 0.2, h = 2 * d * Math.tan(fov * PI / 360), w = h * aspect;
  const mul = mat('nvMul', () => new THREE.MeshBasicMaterial({color: '#4cff66', blending: THREE.MultiplyBlending, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false, premultipliedAlpha: true}));
  const add = mat('nvAdd', () => new THREE.MeshBasicMaterial({color: '#0e3a14', blending: THREE.AdditiveBlending, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false}));
  const hud = mat('nvHud:' + time + rec, () => { const t = tex('nvHudT:' + time + ':' + rec, () => { const c = hudTex(time); if (!rec) { const g = c.getContext('2d')!; g.clearRect(50, 72, 40, 40); } return c; });
    return new THREE.MeshBasicMaterial({map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false}); });
  if (k <= 0) return null;
  return <group position={cam} quaternion={q}>
    <mesh position={[0, 0, -d]} material={mul} renderOrder={1000}><planeGeometry args={[w * 1.2, h * 1.2]} /></mesh>
    <mesh position={[0, 0, -d]} material={add} renderOrder={1001}><planeGeometry args={[w * 1.2, h * 1.2]} /></mesh>
    <mesh position={[0, 0, -d]} material={hud} renderOrder={1002}><planeGeometry args={[w, h]} /></mesh></group>; };
export {glowM};
