// ENGINE chars/crowd (2026-12-09, 10_sleepwalk): hundreds of Roblox-proportioned people in ONE draw call per body part
// (InstancedMesh): legs, torso, arms, head (with a face decal on the front), hair cap. Each person: position, heading, gait phase,
// size, colours. Gaits: 'sleep' (slow shuffle, arms floating forward, head tilted, eyes closed), 'walk', 'stand', 'work' (hammer arm).
// Use it for the far crowd; put full <Roblox> characters in front of the lens.
import React, {useMemo} from 'react';
import * as THREE from 'three';

export type CrowdGait = 'sleep' | 'walk' | 'stand' | 'work' | 'lie';
export type CrowdP = {p: [number, number, number]; ry: number; walk?: number; gait?: CrowdGait; s?: number; top: string; pants: string; skin: string; hair: string;
  /** 0 = eyes closed (sleep face), 1 = open */ eyes?: number; seed?: number; /** stable identity (pjPerson index) */ id?: number};
const STUD = 0.33;   // metres per stud (Roblox adult ~ 1.8 m)
// part sizes in metres for s = 1 (adult)
const LEG = {w: 0.33, h: 0.7, d: 0.33}, TOR = {w: 0.68, h: 0.7, d: 0.34}, ARM = {w: 0.32, h: 0.68, d: 0.32}, HEAD = {w: 0.42, h: 0.42, d: 0.4}, HAIR = {w: 0.45, h: 0.14, d: 0.43};
void STUD;

function faceTex(open: boolean) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#2a201c'; g.lineWidth = 6; g.lineCap = 'round';
  if (open) { g.fillStyle = '#2a201c'; for (const x of [44, 84]) { g.beginPath(); g.ellipse(x, 56, 6, 9, 0, 0, Math.PI * 2); g.fill(); } }
  else for (const x of [44, 84]) { g.beginPath(); g.arc(x, 52, 10, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  g.lineWidth = 4; g.beginPath(); g.moveTo(54, 88); g.quadraticCurveTo(64, open ? 94 : 91, 74, 88); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const box = (w: number, h: number, d: number, py: number) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, py, 0); return g; };   // pivot at the joint

type Parts = {legL: THREE.InstancedMesh; legR: THREE.InstancedMesh; tor: THREE.InstancedMesh; armL: THREE.InstancedMesh; armR: THREE.InstancedMesh; head: THREE.InstancedMesh; hair: THREE.InstancedMesh};
function build(n: number, open: boolean): Parts {
  const mat = () => new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.75});
  const faceM = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.7, map: faceTex(open)});
  const mk = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[]) => { const im = new THREE.InstancedMesh(g, m, n); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
    im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); return im; };
  const sk = mat();
  // head: box faces order +x -x +y -y +z -z; the face decal on +z (front)
  return {legL: mk(box(LEG.w, LEG.h, LEG.d, -LEG.h / 2), mat()), legR: mk(box(LEG.w, LEG.h, LEG.d, -LEG.h / 2), mat()), tor: mk(box(TOR.w, TOR.h, TOR.d, TOR.h / 2), mat()),
    armL: mk(box(ARM.w, ARM.h, ARM.d, -ARM.h / 2 + 0.06), mat()), armR: mk(box(ARM.w, ARM.h, ARM.d, -ARM.h / 2 + 0.06), mat()),
    head: mk(box(HEAD.w, HEAD.h, HEAD.d, HEAD.h / 2), [sk, sk, sk, sk, faceM, sk]), hair: mk(box(HAIR.w, HAIR.h, HAIR.d, 0), mat())};
}
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), C = new THREE.Color();
/** world matrix of a part: body frame (pos, ry, scale) * joint offset (local) * joint rotation */
function put(im: THREE.InstancedMesh, i: number, base: THREE.Matrix4, off: [number, number, number], rx: number, rz = 0, ry = 0) {
  E.set(rx, ry, rz, 'YXZ'); Q.setFromEuler(E); V.set(...off); M.compose(V, Q, S1); M.premultiply(base); im.setMatrixAt(i, M);
}
const B = new THREE.Matrix4(), BQ = new THREE.Quaternion(), BE = new THREE.Euler(), BS = new THREE.Vector3(), BP = new THREE.Vector3();
export const Crowd: React.FC<{people: CrowdP[]; t: number; open?: boolean}> = ({people, t, open = false}) => {
  const P = useMemo(() => build(Math.max(1, people.length), open), [people.length, open]);
  const all = Object.values(P) as THREE.InstancedMesh[];
  people.forEach((c, i) => {
    const s = c.s ?? 1, g = c.gait ?? 'sleep', ph = (c.walk ?? 0) * Math.PI, sd = c.seed ?? i * 0.37, moving = g === 'sleep' || g === 'walk';
    const amp = g === 'walk' ? 0.5 : g === 'sleep' ? 0.32 : 0, sw = Math.sin(ph) * amp, bob = moving ? Math.abs(Math.cos(ph)) * 0.025 * s : 0;
    const lie = g === 'lie';
    BE.set(lie ? -Math.PI / 2 : (g === 'sleep' ? 0.05 : 0), c.ry, 0, 'YXZ'); BQ.setFromEuler(BE); BS.set(s, s, s);
    BP.set(c.p[0], c.p[1] + (lie ? 0.2 * s : bob), c.p[2]); B.compose(BP, BQ, BS);
    const hip = LEG.h, sh = hip + TOR.h - 0.08;
    put(P.legL, i, B, [TOR.w / 4, hip, 0], lie ? 0 : sw); put(P.legR, i, B, [-TOR.w / 4, hip, 0], lie ? 0 : -sw);
    put(P.tor, i, B, [0, hip, 0], 0);
    // arms: sleepwalk float forward (+ a slow drift); walk swing; work = right arm hammering
    const fl = g === 'sleep' ? -1.35 + 0.08 * Math.sin(t * 1.3 + sd) : 0;
    const aL = g === 'sleep' ? fl : g === 'work' ? -0.6 : g === 'walk' ? -sw * 0.9 : -0.05;
    const aR = g === 'sleep' ? fl + 0.06 * Math.sin(t * 1.7 + sd * 2) : g === 'work' ? -1.2 - 0.9 * Math.max(0, Math.sin(t * 6 + sd * 3)) : g === 'walk' ? sw * 0.9 : -0.05;
    put(P.armL, i, B, [TOR.w / 2 + ARM.w / 2, sh, 0], lie ? 0 : aL, g === 'sleep' ? 0.05 : 0); put(P.armR, i, B, [-TOR.w / 2 - ARM.w / 2, sh, 0], lie ? 0 : aR, g === 'sleep' ? -0.05 : 0);
    const nod = g === 'sleep' ? 0.18 : g === 'work' ? 0.35 : 0, tilt = g === 'sleep' ? 0.16 * Math.sin(sd * 5) : 0;
    put(P.head, i, B, [0, hip + TOR.h, 0], nod, tilt);
    put(P.hair, i, B, [0, hip + TOR.h + HEAD.h - 0.02 + 0.02 * Math.cos(nod), -0.02 - 0.03 * Math.sin(nod)], nod, tilt);
    P.legL.setColorAt(i, C.set(c.pants)); P.legR.setColorAt(i, C.set(c.pants)); P.tor.setColorAt(i, C.set(c.top));
    P.armL.setColorAt(i, C.set(c.top)); P.armR.setColorAt(i, C.set(c.top)); P.head.setColorAt(i, C.set(c.skin)); P.hair.setColorAt(i, C.set(c.hair));
  });
  for (const im of all) { im.count = people.length; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
  return <>{all.map((o, i) => <primitive key={i} object={o} />)}</>;
};

// ---- palettes for pajama crowds
export const PJ_TOPS = ['#7a9cc6', '#c6a0d8', '#9fc8a8', '#e8d6a8', '#f0b8c0', '#a8b8d8', '#d8d0c8', '#8ab0b8', '#c8b0a0', '#b0c8e8', '#e0c0e0', '#98a8c0'];
export const PJ_PANTS = ['#5a6e94', '#8a70a0', '#6a9478', '#a89870', '#c08890', '#7888a8', '#a8a098', '#5a8088', '#8a7868', '#7890b0'];
export const SKINS = ['#f2c8a8', '#e2ae88', '#c98e68', '#a8704c', '#8a5a3a', '#f6d8c0', '#d8a078'];
export const HAIRS = ['#2a1a10', '#3a2416', '#6a4a2a', '#a8742a', '#1a1008', '#d8d0c8', '#5a3a20', '#c89048'];
/** a deterministic random pajama person */
export function pjPerson(i: number, p: [number, number, number], ry: number, o: Partial<CrowdP> = {}): CrowdP {
  let s = (i * 9301 + 49297) % 233280; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const kid = r() < 0.22;
  return {p, ry, top: PJ_TOPS[Math.floor(r() * PJ_TOPS.length)], pants: PJ_PANTS[Math.floor(r() * PJ_PANTS.length)], skin: SKINS[Math.floor(r() * SKINS.length)],
    hair: HAIRS[Math.floor(r() * HAIRS.length)], s: kid ? 0.68 + r() * 0.1 : 0.92 + r() * 0.12, seed: r() * 10, id: i, ...o};
}
