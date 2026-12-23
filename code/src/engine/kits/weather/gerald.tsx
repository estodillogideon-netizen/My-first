// ENGINE kit weather/gerald (2026-12-23, 23_weather): GERALD, a friendly 300-foot iguana (the narrator).
// Built at height 1 (head top ~1) and scaled by H. Upright kaiju stance, big round eyes with gold irises, a soft smile, an orange dewlap,
// a teal crest down the back and the long tail, a cream belly, scaly green skin (canvas texture). Jaw talks (talk 0..1); head nods / turns;
// arms pose (flex, abd, elbow); a foot can lift for a step (stepL / stepR); lean bends him forward (biting); hold = a ring pillow or a tiny phone.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {cv} from '../suburb/matlib';
import {std, mat} from '../searchhistory/rooms';
import {hash} from './fx';
type V3 = [number, number, number];
const PI = Math.PI;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
function scaleTex(base: string, dark: string) { const S = 512, [c, g] = cv(S, S); g.fillStyle = base; g.fillRect(0, 0, S, S);
  for (let y = 0; y < S + 16; y += 14) for (let x = 0; x < S + 16; x += 16) { const ox = (y / 14) % 2 ? 8 : 0, gr = g.createRadialGradient(x + ox - 2, y - 3, 1, x + ox, y, 9); gr.addColorStop(0, 'rgba(255,255,255,0.18)'); gr.addColorStop(0.7, 'rgba(0,0,0,0)'); gr.addColorStop(1, dark);
    g.fillStyle = gr; g.beginPath(); g.ellipse(x + ox, y, 8, 7, 0, 0, 7); g.fill(); }
  for (let k = 0; k < 7; k++) { g.fillStyle = 'rgba(20,60,30,0.18)'; g.fillRect(0, k * 74 + 20, S, 18); } return c; }
const T = new Map<string, THREE.Texture>();
const stex = (k: string, base: string, dark: string, rep: number) => { if (!T.has(k + rep)) { const t = new THREE.CanvasTexture(scaleTex(base, dark)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; T.set(k + rep, t); } return T.get(k + rep)!; };
const skin = (rep = 3) => mat('gerSkin' + rep, () => new THREE.MeshStandardMaterial({map: stex('g', '#4caa4a', 'rgba(20,70,30,0.55)', rep), roughness: 0.6, metalness: 0.0}));
const belly = () => mat('gerBelly', () => new THREE.MeshStandardMaterial({map: stex('b', '#d8e4a4', 'rgba(120,140,60,0.4)', 4), roughness: 0.65}));
const dew = () => std('#f2a43a', 0.55), crest = () => std('#2a8a6a', 0.5), claw = () => std('#f4efe0', 0.4);
export type GeraldP = {p: V3; ry: number; H: number; t: number; talk?: number; nod?: number; yaw?: number; tilt?: number; lean?: number; blink?: boolean; smile?: number;
  armL?: [number, number, number]; armR?: [number, number, number]; stepL?: number; stepR?: number; hold?: 'pillow' | 'phone' | null; eyes?: number; tailSway?: number};
const E = ({p, r, m, rot = [0, 0, 0], cast = true}: {p: V3; r: V3; m: THREE.Material; rot?: V3; cast?: boolean}) => <mesh position={p} rotation={rot} scale={r} material={m} castShadow={cast} receiveShadow><sphereGeometry args={[1, 28, 20]} /></mesh>;
/** a capsule limb between two points (radius r) */
const Limb: React.FC<{a: V3; b: V3; r: number; m: THREE.Material}> = ({a, b, r, m}) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), mid = A.clone().add(B).multiplyScalar(0.5);
  const Q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return <mesh position={mid} quaternion={Q} material={m} castShadow><capsuleGeometry args={[r, L, 8, 16]} /></mesh>; };
/** an arm from the shoulder s, posed by [flex (forward raise), abd (out), elbow]; returns hand position too */
const armPts = (s: V3, side: number, pose: [number, number, number]): [V3, V3, V3] => { const [f, ab, el] = pose, L1 = 0.13, L2 = 0.12;
  const d1 = new THREE.Vector3(0, -1, 0).applyEuler(new THREE.Euler(-f, 0, side * ab, 'YXZ')), e: V3 = [s[0] + d1.x * L1, s[1] + d1.y * L1, s[2] + d1.z * L1];
  const d2 = new THREE.Vector3(0, -1, 0).applyEuler(new THREE.Euler(-f - el, 0, side * ab * 0.6, 'YXZ')), h: V3 = [e[0] + d2.x * L2, e[1] + d2.y * L2, e[2] + d2.z * L2]; return [s, e, h]; };
export const geraldHand = (g: GeraldP, side: 'L' | 'R'): V3 => { const sd = side === 'L' ? 1 : -1, [, , h] = armPts([sd * 0.125, 0.64, 0.07], sd, (side === 'L' ? g.armL : g.armR) ?? [0.2, 0.15, 0.6]);
  const lean = g.lean ?? 0, v = new THREE.Vector3(...h).sub(new THREE.Vector3(0, 0.32, 0)).applyAxisAngle(new THREE.Vector3(1, 0, 0), lean).add(new THREE.Vector3(0, 0.32, 0)).multiplyScalar(g.H).applyAxisAngle(new THREE.Vector3(0, 1, 0), g.ry);
  return [g.p[0] + v.x, g.p[1] + v.y, g.p[2] + v.z]; };
/** the head centre in world space (for framing) */
export const geraldHead = (g: GeraldP): V3 => { const lean = g.lean ?? 0, v = new THREE.Vector3(0, 0.87, 0.1).sub(new THREE.Vector3(0, 0.32, 0)).applyAxisAngle(new THREE.Vector3(1, 0, 0), lean).add(new THREE.Vector3(0, 0.32, 0)).multiplyScalar(g.H).applyAxisAngle(new THREE.Vector3(0, 1, 0), g.ry);
  return [g.p[0] + v.x, g.p[1] + v.y, g.p[2] + v.z]; };
export const Gerald: React.FC<GeraldP> = (g) => {
  const {p, ry, H, t, talk = 0, nod = 0, yaw = 0, tilt = 0, lean = 0, blink = true, smile = 1, stepL = 0, stepR = 0, hold = null, eyes = 1, tailSway = 1} = g;
  const sk = skin(3), sk2 = skin(6), bl = belly(), breathe = 1 + Math.sin(t * 1.4) * 0.012;
  const bk = blink ? (((t * 0.5 + 0.7) % 3.7) < 0.14 ? 0.08 : 1) : 1;
  const tail = useMemo(() => Array.from({length: 11}, (_, i) => i / 10), []);
  const tailPt = (u: number): V3 => [Math.sin(t * 0.9 - u * 3) * 0.06 * u * tailSway, 0.34 - 0.32 * Math.min(1, u * 1.4) + 0.015, -0.14 - u * 0.95];
  const leg = (sd: number, st: number): React.ReactNode => { const lift = Math.sin(cl(st) * PI) * 0.12, fwd = cl(st) * 0.16 - 0.04 * (1 - Math.abs(st)), hip: V3 = [sd * 0.12, 0.33, -0.02], knee: V3 = [sd * 0.145, 0.18 + lift * 0.7, 0.07 + fwd * 0.6], ank: V3 = [sd * 0.135, 0.05 + lift, -0.01 + fwd];
    return <group key={sd}><Limb a={hip} b={knee} r={0.07} m={sk} /><Limb a={knee} b={ank} r={0.05} m={sk} /><E p={[ank[0], ank[1] - 0.025, ank[2] + 0.06]} r={[0.06, 0.028, 0.1]} m={sk} />
      {[-1, 0, 1].map((k) => <mesh key={k} position={[ank[0] + k * 0.035, ank[1] - 0.035, ank[2] + 0.17]} rotation-x={PI / 2} material={claw()}><coneGeometry args={[0.012, 0.04, 8]} /></mesh>)}</group>; };
  const arm = (sd: number, pose: [number, number, number]) => { const [s, e, h] = armPts([sd * 0.125, 0.64, 0.07], sd, pose);
    return <group key={'a' + sd}><Limb a={s} b={e} r={0.038} m={sk} /><Limb a={e} b={h} r={0.032} m={sk} /><E p={h} r={[0.04, 0.03, 0.045]} m={sk} />
      {[-1, 0, 1, 2].map((k) => <mesh key={k} position={[h[0] + (k - 0.5) * 0.02, h[1] - 0.035, h[2] + 0.03]} rotation-x={PI * 0.85} material={claw()}><coneGeometry args={[0.007, 0.03, 6]} /></mesh>)}</group>; };
  const aL = g.armL ?? [0.2, 0.15, 0.6], aR = g.armR ?? [0.2, 0.15, 0.6];
  const [, , hL] = armPts([0.125, 0.64, 0.07], 1, aL), [, , hR] = armPts([-0.125, 0.64, 0.07], -1, aR);
  const jaw = cl(talk) * 0.42;
  return <group position={p} rotation-y={ry} scale={H}>
    {leg(1, stepL)}{leg(-1, stepR)}
    <group position={[0, 0.32, 0]} rotation-x={lean}><group position={[0, -0.32, 0]}>
      {/* torso + belly + chest */}
      <E p={[0, 0.48, -0.01]} r={[0.17 * breathe, 0.24, 0.16 * breathe]} m={sk} rot={[0.12, 0, 0]} />
      <E p={[0, 0.47, 0.06]} r={[0.135 * breathe, 0.2, 0.115 * breathe]} m={bl} rot={[0.12, 0, 0]} />
      <E p={[0, 0.69, 0.05]} r={[0.12, 0.12, 0.115]} m={sk} />
      {/* tail */}
      {tail.map((u, i) => { const q = tailPt(u), r = 0.11 * (1 - u) ** 1.2 + 0.012; return <E key={i} p={q} r={[r, r * 0.9, r * 1.4]} m={sk2} />; })}
      {/* crest down the back and tail */}
      {Array.from({length: 16}, (_, i) => { const u = i / 15, y = 0.82 - u * 0.36, z = 0.0 - u * 0.17 - Math.max(0, u - 0.6) * 0.05; return <mesh key={'c' + i} position={[0, y, z - 0.12 - (u > 0.3 ? 0.03 : 0)]} rotation-x={-0.5 - u * 0.4} material={crest()}><coneGeometry args={[0.018, 0.05 + 0.03 * Math.sin(u * PI), 6]} /></mesh>; })}
      {tail.slice(0, 8).map((u, i) => { const q = tailPt(u), r = 0.11 * (1 - u) ** 1.2 + 0.012; return <mesh key={'tc' + i} position={[q[0], q[1] + r * 0.85, q[2]]} rotation-x={-0.9} material={crest()}><coneGeometry args={[r * 0.18, r * 0.55, 6]} /></mesh>; })}
      {arm(1, aL)}{arm(-1, aR)}
      {/* held props */}
      {hold === 'pillow' && <group position={[(hL[0] + hR[0]) / 2, (hL[1] + hR[1]) / 2 + 0.02, (hL[2] + hR[2]) / 2 + 0.02]}>
        <mesh scale={[0.05, 0.014, 0.05]} material={std('#f4e8f0', 0.8)}><sphereGeometry args={[1, 16, 10]} /></mesh><mesh position={[0, 0.016, 0]} material={std('#f0c040', 0.15, 0.9)} rotation-x={PI / 2}><torusGeometry args={[0.007, 0.0022, 8, 16]} /></mesh></group>}
      {hold === 'phone' && <group position={[hR[0], hR[1] + 0.035, hR[2] + 0.03]} rotation-x={-0.25}><mesh material={std('#1a1a1e', 0.3, 0.4)}><boxGeometry args={[0.022, 0.044, 0.003]} /></mesh>
        <mesh position={[0, 0, 0.0017]} material={mat('gphone', () => new THREE.MeshStandardMaterial({color: '#bfe4ff', emissive: '#8ac8ff', emissiveIntensity: 1.2}))}><planeGeometry args={[0.019, 0.04]} /></mesh></group>}
      {/* neck + head */}
      <group position={[0, 0.8, 0.05]} rotation={[nod, yaw, tilt, 'YXZ']}>
        <E p={[0, -0.02, 0.0]} r={[0.085, 0.07, 0.08]} m={sk} />
        <group position={[0, 0.065, 0.05]}>
          <E p={[0, 0, 0]} r={[0.1, 0.08, 0.14]} m={sk} rot={[-0.08, 0, 0]} />
          <E p={[0, 0.005, 0.1]} r={[0.07, 0.055, 0.08]} m={sk} />
          {/* brow ridges + eyes */}
          {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.072, 0.035, 0.04]}>
            <E p={[0, 0, 0]} r={[0.044 * eyes, 0.046 * eyes * bk, 0.044 * eyes]} m={std('#fbfbf6', 0.25)} />
            {bk > 0.5 && <><E p={[sd * 0.012, 0.0, 0.03]} r={[0.026 * eyes, 0.028 * eyes, 0.018]} m={std('#e8b020', 0.3)} /><E p={[sd * 0.016, 0.0, 0.043]} r={[0.013 * eyes, 0.02 * eyes, 0.008]} m={std('#0a0a0a', 0.2)} />
              <E p={[sd * 0.008, 0.012, 0.05]} r={[0.006, 0.006, 0.004]} m={std('#ffffff', 0.1)} /></>}
            <E p={[0, 0.032, 0.005]} r={[0.05, 0.016, 0.046]} m={sk} rot={[0, 0, -sd * 0.15]} /></group>)}
          {/* nostrils */}
          {[-1, 1].map((sd) => <E key={'n' + sd} p={[sd * 0.022, 0.03, 0.175]} r={[0.007, 0.005, 0.005]} m={std('#1a2a1a', 0.5)} cast={false} />)}
          {/* smile line on the upper lip */}
          <mesh position={[0, -0.025, 0.12]} rotation={[0.25, 0, PI]} material={std('#1e3a1e', 0.5)}><torusGeometry args={[0.055, 0.004, 6, 20, PI * (0.5 + 0.3 * smile)]} /></mesh>
          {/* mouth inside + lower jaw (hinged at the back) */}
          {jaw > 0.02 && <E p={[0, -0.04, 0.07]} r={[0.065, 0.03 * (jaw / 0.42), 0.085]} m={std('#8a2a3a', 0.6)} cast={false} />}
          <group position={[0, -0.035, -0.04]} rotation-x={jaw}>
            <E p={[0, -0.012, 0.11]} r={[0.078, 0.026, 0.115]} m={sk} />
            {jaw > 0.08 && <E p={[0, 0.006, 0.12]} r={[0.05, 0.01, 0.07]} m={std('#e8707a', 0.5)} cast={false} />}
            {/* dewlap */}
            <E p={[0, -0.075, 0.07]} r={[0.014, 0.065, 0.075]} m={dew()} />
          </group>
          {/* little spikes on the head top */}
          {[0, 1, 2].map((k) => <mesh key={'h' + k} position={[0, 0.082 - k * 0.006, -0.02 - k * 0.04]} rotation-x={-0.4} material={crest()}><coneGeometry args={[0.012, 0.035, 6]} /></mesh>)}
        </group>
      </group>
    </group></group>
  </group>;
};
/** foam where something big meets the lake (a ring of white puffs on the water, slowly spreading) */
export const WaterFoam: React.FC<{c: V3; r: number; t: number; k?: number; n?: number}> = ({c, r, t, k = 1, n = 60}) => {
  const pts = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const m = new THREE.PointsMaterial({size: r * 0.5, color: '#ffffff', transparent: true, opacity: 0.7, depthWrite: false, sizeAttenuation: true});
    const loader = new THREE.CanvasTexture((() => { const [cc, gg] = cv(64, 64), gr = gg.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, 64, 64); return cc; })());
    m.map = loader; const P = new THREE.Points(g, m); P.frustumCulled = false; return P; }, [n, r]);
  const A = pts.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < n; i++) { const a = hash(i + 1) * 2 * PI + t * 0.1, ph = (t * 0.25 + hash(i + 3)) % 1, rr = r * (0.8 + 0.5 * ph); A.setXYZ(i, c[0] + Math.cos(a) * rr, c[1] + 0.3 + ph * 1.5, c[2] + Math.sin(a) * rr); }
  A.needsUpdate = true; (pts.material as THREE.PointsMaterial).opacity = 0.7 * k; return <primitive object={pts} />;
};
