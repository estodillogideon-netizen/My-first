// ENGINE kit snowglobe/story (2026-12-11, 14_snowglobe): the story pieces that go with the globe town.
// - GiantKid: the giant kid behind the glass (a Roblox boy scaled x700, his body hidden under the desk, his face above the globe).
// - handFrame / fingerTop / wristFor: where things are on the giant's pointing finger (to stand tiny people on it).
// - FlyingGnomes: Mrs. Pike's gnomes thrown up off her lawn by the Shake.
// - NoticeBoard: the town board in the square - SHAKE RULE: GET INSIDE, and the MISSING posters (one of them is Sam).
// - Office: the mayor's office (a small room set, used alone: the mayor and the grown-ups hide under the desks).
// - BigSnowman: Sam's giant snowman with a wooden ladder.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Bag, wbox} from '../suburb/suburb';
import {meshesOf} from '../hollow/town';
import {cv} from '../suburb/matlib';
import {snowMats, snowmanGeo, gnomeGeo, pikeGnomes, type V3} from './globe';
import {Roblox, registerLook, type RExpr} from '../../chars/roblox';

const PI = Math.PI;
const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ------------------------------------------------------------------ the giant kid
export const KID = registerLook('giant_kid_sg', {body: 'boy', skin: '#f0c4a4', face: {freckles: true, blush: true, brow: '#5a3418'}, hair: {color: '#5a3418', style: 'curly'},
  top: {kind: 'sweater', col: '#3a5a9a', col2: '#e8e0d0', col3: '#2a4a8a'}, pants: {col: '#34405a', weave: 'denim'}, shoes: {col: '#3a3a3a'}});
/** S = scale; at = where he is (x, z); head = head centre height (world). He faces +z (the globe is in front of him). */
export const GIANT = {S: 700, at: [0, 0, -430] as V3, head: 140};
export const GiantKid: React.FC<{t: number; expr?: RExpr; look?: number; nod?: number; tilt?: number; talk?: number; x?: number; z?: number; head?: number; blink?: boolean}> =
  ({t, expr = 'smile', look = 0, nod = 0, tilt = 0, talk = 0, x = GIANT.at[0], z = GIANT.at[2], head = GIANT.head, blink = true}) =>
  <group position={[x, head - 1.304 * GIANT.S, z]} scale={GIANT.S}>
    <Roblox c={{who: KID, p: [0, 0, 0], ry: 0, t, expr, look, nod, tilt, talk, blink, idle: 0.35}} /></group>;

// ------------------------------------------------------------------ the giant's pointing finger
const C1 = 0.05, C2 = 0.045, L1 = 44, TIPZ = 33;   // GiantHand (point = 1): index knuckle curl, tip curl, first segment length, tip length
const rotX = (v: V3, a: number): V3 => [v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)];
/** the height of the finger's top surface above its centre line at u (0 knuckle .. 1 tip end) and x (across): the rounded boxes
 *  (radius 9) of GiantHand, and the nail on the tip */
export function fingerTop(u: number, x: number): number {
  const zz = u * (L1 + TIPZ);
  if (zz <= L1) { const dx = Math.max(0, Math.abs(x) - 1.5); return 2.5 + Math.sqrt(Math.max(0, 81 - dx * dx)); }
  const zt = zz - L1, dx = Math.max(0, Math.abs(x) - 0.5), dz = Math.max(0, zt - 24, 8 - zt), top = 1.5 + Math.sqrt(Math.max(0, 81 - dx * dx - dz * dz));
  const nail = Math.abs(x) <= 6.6 && zt >= 20.3 && zt <= 31.7 ? 12.5 : -1e9;
  return Math.max(top, nail);
}
/** a point on the pointing finger in the hand's local frame: u 0 = knuckle .. 1 = tip end; up = height above the finger's centre line
 *  (default: standing on its top surface); x = across the finger (-10..10) */
export function fingerLocal(u: number, up?: number, x = 0): V3 {
  const zz = u * (L1 + TIPZ), h = up ?? fingerTop(u, x); let q: V3;
  if (zz <= L1) q = rotX([x, h, zz], C1);
  else { const a = rotX([x, h, zz - L1], C2); q = rotX([a[0], a[1], a[2] + L1], C1); }
  return [q[0] + 11, q[1], q[2] + 40];
}
/** local -> world for a GiantHand placed at p with yaw/pitch/roll (same Euler as GiantHand) */
export function handFrame(p: V3, yaw: number, pitch: number, roll: number, s = 1) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ')), new THREE.Vector3(s, s, s));
  return (l: V3): V3 => { const v = new THREE.Vector3(...l).applyMatrix4(m); return [v.x, v.y, v.z]; };
}
/** where the wrist must be so that the pointing fingertip (centre of the tip end) is at `tip` */
export function wristFor(tip: V3, yaw: number, pitch: number, roll: number, s = 1): V3 {
  const f = handFrame([0, 0, 0], yaw, pitch, roll, s)(fingerLocal(1, 0)); return [tip[0] - f[0], tip[1] - f[1], tip[2] - f[2]];
}

// ------------------------------------------------------------------ Mrs. Pike's gnomes, flying (u = seconds since they took off)
export const FlyingGnomes: React.FC<{u: number; wind?: V3}> = ({u, wind = [2.5, 0, 1.2]}) => {
  const list = useMemo(() => pikeGnomes(), []);
  const one = useMemo(() => { const bag = new Bag(); gnomeGeo(bag, 0, 0, 0, 1.4); return meshesOf(bag, [], snowMats()); }, []);
  const kids = useMemo(() => list.map(() => one.map((m) => m.clone())), [list, one]);
  return <>{list.map((g, k) => { const i = g.i, d = Math.max(0, u - 0.25 * rnd(i + 3)), vy = 6 + 5 * rnd(i), vx = (rnd(i + 1) - 0.5) * 6 + wind[0], vz = (rnd(i + 2) - 0.5) * 6 + wind[2];
    const y = Math.max(0, vy * d - 2.2 * d * d), sp = d * (4 + 6 * rnd(i + 4));
    return <group key={k} position={[g.x + vx * d, y + 0.02, g.z + vz * d]} rotation={[sp * (rnd(i + 5) - 0.5) * 2, g.ry + sp, sp * 0.7]}>
      <group position={[0, -0.35, 0]}>{kids[k].map((m, j) => <primitive key={j} object={m} />)}</group></group>; })}</>;
};

// ------------------------------------------------------------------ the notice board in the square
function boardTex(lily = false) {
  const W = 1600, H = 1100, [c, g] = cv(W, H), r = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647), q = r(77);
  g.fillStyle = '#8a6a48'; g.fillRect(0, 0, W, H); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${60 + q() * 40},${40 + q() * 30},${20 + q() * 20},0.25)`; g.fillRect(q() * W, q() * H, 2 + q() * 4, 1 + q() * 2); }
  g.fillStyle = '#c83a32'; g.fillRect(60, 40, W - 120, 190); g.fillStyle = '#fff6e8'; g.font = 'bold 110px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('SHAKE RULE:  GET INSIDE!', W / 2, 140);
  const names = ['SAM  13', lily ? 'LILY  11' : 'ROSA  9', 'TOBY  12', 'MAE  8', 'OWEN  15', 'IVY  10', 'JUNE  11', 'LEO  7', 'NORA  14', 'FINN  9'];
  for (let i = 0; i < 10; i++) { const col = i % 5, row = Math.floor(i / 5), x = 90 + col * 292 + (q() - 0.5) * 20, y = 290 + row * 400 + (q() - 0.5) * 20, w = 250, h = 350, a = (q() - 0.5) * 0.12;
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(a); g.fillStyle = i === 0 ? '#fffaf0' : '#f4ecd8'; g.fillRect(-w / 2, -h / 2, w, h);
    g.fillStyle = '#b82a2a'; g.font = 'bold 50px Arial, sans-serif'; g.fillText('MISSING', 0, -h / 2 + 42);
    // a little drawn face in a beanie (Sam: green beanie)
    const sk = ['#f0c4a4', '#c98e68', '#e2ae88', '#8a5a3a'][i % 4], hat = i === 0 ? '#2a5a3a' : (lily && i === 1) ? '#efe6d4' : ['#c83a32', '#2a5a8a', '#e8b040', '#7a4a8a'][i % 4];
    g.fillStyle = '#dfe6ee'; g.fillRect(-85, -h / 2 + 75, 170, 170); g.fillStyle = sk; g.beginPath(); g.arc(0, -h / 2 + 175, 55, 0, 7); g.fill();
    g.fillStyle = hat; g.beginPath(); g.arc(0, -h / 2 + 160, 58, PI, 0); g.fill(); g.fillRect(-60, -h / 2 + 152, 120, 16);
    g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(-20, -h / 2 + 178, 6, 0, 7); g.arc(20, -h / 2 + 178, 6, 0, 7); g.fill();
    g.strokeStyle = '#6a3a2a'; g.lineWidth = 4; g.beginPath(); g.arc(0, -h / 2 + 192, 16, 0.2, PI - 0.2); g.stroke();
    g.fillStyle = '#2a2a2a'; g.font = 'bold 40px Arial, sans-serif'; g.fillText(names[i], 0, h / 2 - 78);
    g.font = '24px Arial, sans-serif'; g.fillStyle = '#5a5a5a'; g.fillText(lily && i === 1 ? 'last seen: the square' : `last seen: the Shake, ${1924 + ((i * 37) % 99)}`, 0, h / 2 - 36);
    g.fillStyle = '#c8302a'; g.beginPath(); g.arc(0, -h / 2 + 8, 9, 0, 7); g.fill(); g.restore(); }
  return ctex(c);
}
/** the board (front faces local -z; at p, turned ry). 4.0 m wide, 2.75 m tall panel on two posts, a little snowy roof */
export const NoticeBoard: React.FC<{p: V3; ry: number; lily?: boolean}> = ({p, ry, lily = false}) => { const o = useMemo(() => {
  const bag = new Bag(); bag.add('stake', wbox(0.16, 3.9, 0.16), -2.1, 1.95, 0.05); bag.add('stake', wbox(0.16, 3.9, 0.16), 2.1, 1.95, 0.05);
  bag.add('stake', wbox(4.4, 3.0, 0.1), 0, 2.4, 0.1); bag.add('stake', wbox(4.8, 0.08, 0.9), 0, 4.0, 0.05, 0); bag.add('snow', wbox(4.8, 0.14, 0.9, 0.05), 0, 4.1, 0.05);
  bag.add('snow', wbox(4.0, 0.06, 0.12, 0.02), 0, 0.95, -0.05);
  const ms = meshesOf(bag, [], snowMats()); const face = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 2.75), new THREE.MeshStandardMaterial({map: boardTex(lily), roughness: 0.85}));
  face.position.set(0, 2.45, 0.04); face.rotation.y = PI; face.receiveShadow = true; ms.push(face); return ms; }, [lily]);
  return <group position={p} rotation={[0, ry, 0]}>{o.map((m, i) => <primitive key={i} object={m} />)}</group>; };

// ------------------------------------------------------------------ the mayor's office (a room set on its own, origin = room floor centre)
function winTex(night = false) {
  const W = 512, H = 640, [c, g] = cv(W, H), gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, night ? '#1a2440' : '#cfd9e6'); gr.addColorStop(1, night ? '#3a4660' : '#eef2f6'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.filter = 'blur(5px)'; for (let i = 0; i < 9; i++) { const x = i * 60 - 20, w = 50 + (i % 3) * 14, h = 120 + (i * 37) % 80; g.fillStyle = ['#9a3a32', '#2f4a6a', '#c9a24a', '#3e6a5a', '#e8dcc4'][i % 5]; g.fillRect(x, H - 160 - h, w, h);
    g.fillStyle = '#f6f8fb'; g.beginPath(); g.moveTo(x - 8, H - 160 - h); g.lineTo(x + w / 2, H - 200 - h); g.lineTo(x + w + 8, H - 160 - h); g.fill(); g.fillStyle = '#ffd890'; g.fillRect(x + 12, H - 130 - h, 14, 18); }
  g.fillStyle = '#f4f6fa'; g.fillRect(0, H - 165, W, 165); g.filter = 'none'; g.fillStyle = '#ffffff'; for (let i = 0; i < 160; i++) { g.globalAlpha = 0.7; g.beginPath(); g.arc((i * 97) % W, (i * 61) % H, 1.5 + (i % 3), 0, 7); g.fill(); }
  return ctex(c);
}
function plateTex(txt: string) { const [c, g] = cv(512, 128); g.fillStyle = '#2a2016'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#d8b060'; g.lineWidth = 8; g.strokeRect(8, 8, 496, 112);
  g.fillStyle = '#e8c870'; g.font = 'bold 64px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 66); return ctex(c); }
/** a 7 x 6 m office: back wall with a tall snowy window, wood floor + rug, the big desk (open underneath), shelves, a flag; desks = extra small desks */
export const Office: React.FC<{desks?: [number, number, number][]}> = ({desks = []}) => { const o = useMemo(() => {
  const g = new THREE.Group(), std = (c: string, r = 0.8, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({color: c, roughness: r, ...extra});
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.rotation.y = ry; q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  const wood = std('#6a4428', 0.55), dark = std('#3e2616', 0.5), wall = std('#b8a888', 0.9), trim = std('#e8e0cc', 0.6), rug = std('#7a2a2a', 1), floor = std('#8a5a36', 0.6);
  box(7.2, 0.1, 6.2, floor, 0, -0.05, 0); box(3.6, 0.02, 2.6, rug, 0, 0.01, 0.2);
  box(7.2, 3.4, 0.2, wall, 0, 1.7, -3.1); box(0.2, 3.4, 6.2, wall, -3.6, 1.7, 0); box(0.2, 3.4, 6.2, wall, 3.6, 1.7, 0); box(7.2, 0.15, 0.25, trim, 0, 0.07, -3.0);
  box(7.2, 0.1, 6.2, std('#ece4d4', 0.9), 0, 3.45, 0);
  // the window (behind the desk): frame + painted snowy street
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.0), new THREE.MeshBasicMaterial({map: winTex(), toneMapped: true})); win.position.set(1.8, 1.75, -2.99); g.add(win);
  box(1.8, 0.1, 0.12, trim, 1.8, 0.72, -2.95); box(1.8, 0.1, 0.12, trim, 1.8, 2.78, -2.95); box(0.1, 2.1, 0.12, trim, 0.9, 1.75, -2.95); box(0.1, 2.1, 0.12, trim, 2.7, 1.75, -2.95); box(0.05, 2.0, 0.08, trim, 1.8, 1.75, -2.95);
  // the big desk: top + two side panels, open underneath (the mayor sleeps there)
  box(2.2, 0.08, 1.0, wood, 0, 0.78, -1.2); box(0.08, 0.74, 0.96, dark, -1.06, 0.37, -1.2); box(0.08, 0.74, 0.96, dark, 1.06, 0.37, -1.2); box(2.1, 0.45, 0.05, dark, 0, 0.55, -1.68);
  box(0.5, 0.3, 0.04, std('#2a2a2a', 0.4), -0.5, 0.97, -1.45); box(0.26, 0.03, 0.34, std('#f4f0e6', 0.9), 0.3, 0.83, -1.1);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.15), new THREE.MeshStandardMaterial({map: plateTex('MAYOR'), roughness: 0.4})); pl.position.set(0, 0.9, -0.69); pl.rotation.x = -0.3; g.add(pl);
  box(0.6, 0.12, 0.18, std('#2a2016', 0.5), 0, 0.84, -0.76);
  // a desk lamp (green shade)
  box(0.06, 0.4, 0.06, std('#c8a050', 0.3, {metalness: 0.8}), 0.8, 1.0, -1.45); const sh = box(0.36, 0.14, 0.2, std('#2a6a3a', 0.4, {emissive: '#ffd890', emissiveIntensity: 0.15}), 0.8, 1.22, -1.4); void sh;
  // a chair pushed back, shelves with books, a flag, a portrait
  box(0.6, 0.08, 0.6, dark, 0.2, 0.48, -2.2); box(0.6, 0.8, 0.08, dark, 0.2, 0.9, -2.5);
  for (const sx of [-1, 1]) { box(1.6, 2.6, 0.4, wood, sx * 2.6, 1.3, -2.8); for (let k = 0; k < 4; k++) { box(1.5, 0.04, 0.36, dark, sx * 2.6, 0.4 + k * 0.6, -2.78);
    for (let b = 0; b < 9; b++) box(0.11, 0.4 + rnd(k * 9 + b + sx) * 0.12, 0.26, std(['#7a2a2a', '#2a4a6a', '#3a5a3a', '#8a6a2a', '#4a3a5a'][(b + k) % 5], 0.8), sx * 2.6 - 0.62 + b * 0.15, 0.64 + k * 0.6, -2.76); } }
  box(0.04, 2.2, 0.04, std('#c8a050', 0.3, {metalness: 0.8}), -1.6, 1.1, -2.6); box(0.6, 0.4, 0.01, std('#2a4a8a', 0.9), -1.3, 1.95, -2.6);
  box(0.8, 1.0, 0.05, std('#5a3a1a', 0.5), -1.8, 2.3, -2.98);
  for (const d of desks) { box(1.4, 0.06, 0.7, wood, d[0], 0.74, d[1], d[2]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.06, 0.72, 0.06, dark, d[0] + Math.cos(d[2]) * sx * 0.62 + Math.sin(d[2]) * sz * 0.28, 0.36, d[1] - Math.sin(d[2]) * sx * 0.62 + Math.cos(d[2]) * sz * 0.28); }
  return g; }, [desks.map((d) => d.join(',')).join(';')]);   // eslint-disable-line
  return <><primitive object={o} /><pointLight position={[0.2, 3.0, 0.6]} intensity={14} distance={12} decay={1.6} color="#ffe2b8" castShadow={false} />
    <pointLight position={[0.8, 1.2, -1.3]} intensity={2.2} distance={4} decay={1.5} color="#ffd890" /><pointLight position={[1.8, 1.8, -2.4]} intensity={4} distance={7} decay={1.4} color="#dfe8f6" /></>;
};

// ------------------------------------------------------------------ Sam's giant snowman (s = scale: 3.2 -> 6.8 m tall) + a ladder leaning on it
export const BigSnowman: React.FC<{p: V3; ry: number; s?: number; ladder?: boolean; head?: number}> = ({p, ry, s = 3.2, ladder = true, head = 1}) => { const o = useMemo(() => {
  const bag = new Bag(); snowmanGeo(bag, 0, 0, 0, s);
  if (ladder) { const a = 0.3, h = 1.4 * s / Math.cos(a), xb = -0.42 * s - h * Math.sin(a);
    for (const sz of [-0.28, 0.28]) bag.add('stake', wbox(0.07, h, 0.07).rotateZ(-a), xb + h / 2 * Math.sin(a), h / 2 * Math.cos(a), sz);
    for (let k = 1; k < 14; k++) { const u = k / 14; bag.add('stake', wbox(0.05, 0.05, 0.56), xb + u * h * Math.sin(a), u * h * Math.cos(a), 0); } }
  return meshesOf(bag, [], snowMats()); }, [s, ladder]);
  void head; return <group position={p} rotation={[0, ry, 0]}>{o.map((m, i) => <primitive key={i} object={m} />)}</group>; };
