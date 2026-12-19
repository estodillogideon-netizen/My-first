// 21 SEARCH HISTORY block H (63.5 - 78.4 s): the halls are a war zone - kids reading each other's foreheads, pointing, crying at lockers;
// Leo in disguise slinks through. The teacher (coffee, "jobs for people who hate children"), the coach (a donut, panting: "is running bad
// for you"), the principal on the phone ("can I sell the school bus"), the lunch lady with a tray of grey meat ("is it still meat if it's
// gray"), Grandma on FaceTime ("how to block my grandson on Facebook") - "I'm her only grandson."
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {robloxPoint, type RobloxP} from '../../engine/chars/roblox';
import {sAt, std, glowM, mat, Bx, Cy, Sp} from '../../engine/kits/searchhistory/rooms';
import {Hallway, HALL} from '../../engine/kits/searchhistory/school';
import {GranRoom} from '../../engine/kits/nightshift/rooms';
import {cv} from '../../engine/kits/suburb/matlib';
import {Phone} from '../../engine/kits/searchhistory/props';
import {LEO_DIS, KIDS, TEACHER, COACH, PRINCIPAL, LUNCH, GRANDMA} from './cast';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';
import {Who, chat, lipIn, type RExpr} from './common';
import {KID_TXT} from './beats_c';
type V3 = [number, number, number];
const PI = Math.PI, sm = Q.sm;
export const HL = (x: number, y: number, z: number) => sAt('hall', x, y, z);

/** hallway kids: standing at the lockers in little groups, some walking. act: read (point + laugh at another's forehead), cry, walk, talk */
type Kid = {k: number; p: V3; ry: number; act: 'read' | 'cry' | 'walk' | 'talk' | 'hide'; v?: number};
const KIDS_H: Kid[] = [
  {k: 0, p: [-6.5, 0, -1.25], ry: 0.4, act: 'talk'}, {k: 1, p: [-5.8, 0, -1.3], ry: -0.5, act: 'read'}, {k: 2, p: [-4.6, 0, 1.3], ry: PI, act: 'cry'},
  {k: 3, p: [-2.0, 0, -1.3], ry: 0.2, act: 'hide'}, {k: 4, p: [-1.3, 0, -1.2], ry: -0.7, act: 'read'}, {k: 5, p: [-0.6, 0, -1.3], ry: -0.4, act: 'read'},
  {k: 6, p: [1.6, 0, 1.25], ry: PI + 0.3, act: 'talk'}, {k: 7, p: [2.3, 0, 1.3], ry: PI - 0.4, act: 'read'}, {k: 8, p: [5.2, 0, -1.2], ry: 0, act: 'cry'},
  {k: 9, p: [6.0, 0, 1.2], ry: PI, act: 'talk'}, {k: 10, p: [-8, 0, 0.4], ry: PI / 2, act: 'walk', v: 1.1}, {k: 11, p: [7.5, 0, -0.4], ry: -PI / 2, act: 'walk', v: 1.0},
  {k: 12, p: [-3.2, 0, -0.1], ry: PI / 2, act: 'walk', v: 0.9}, {k: 13, p: [3.4, 0, 0.3], ry: -PI / 2, act: 'walk', v: 1.2}];
export const HallKids: React.FC<{t: number}> = ({t}) => <>{KIDS_H.map((q, i) => {
  const lt = t - R.h_halls, walk = q.act === 'walk' ? (q.v ?? 1) * lt : 0, dir = q.ry;
  const p: V3 = HL(q.p[0] + Math.sin(dir) * walk, 0, q.p[2] + Math.cos(dir) * walk), laugh = q.act === 'read' ? Math.max(0, Math.sin(t * 3 + i)) : 0;
  const c: RobloxP = {who: KIDS[(q.k * 7 + 2) % KIDS.length], p, ry: q.ry, t: t + i, blink: true, walk: walk / 0.45, stride: q.act === 'walk' ? 1 : 0,
    expr: q.act === 'cry' ? 'sad' : q.act === 'read' ? (laugh > 0.3 ? 'laugh' : 'grin') : q.act === 'hide' ? 'worried' : 'smile',
    talk: q.act === 'talk' ? chat(t, i) : q.act === 'read' ? 0.6 * laugh : 0, lean: q.act === 'cry' ? 0.3 : q.act === 'read' ? -0.1 * laugh : 0, nod: q.act === 'cry' ? 0.3 : 0,
    hands: q.act === 'read' ? {r: [-0.15, 1.15, 0.45], k: 1, space: 'local'} : q.act === 'cry' ? {l: [0.08, 1.2, 0.25], r: [-0.08, 1.2, 0.25], k: 1, space: 'local'}
      : q.act === 'hide' ? {l: [0.1, 1.35, 0.2], r: [-0.1, 1.35, 0.2], k: 1, space: 'local'} : undefined};
  return <Who key={i} c={c} brow={{lines: [KID_TXT[(q.k + 3) % KID_TXT.length]], style: 'bar'}} />; })}</>;

/** Leo in disguise walking down the hall toward the camera (-x), hunched */
export const leoHall = (t: number): RobloxP => { const lt = t - R.h_halls, x = 5.5 - 0.85 * lt;
  return {who: LEO_DIS, p: HL(x, 0, 0.1), ry: -PI / 2, t, blink: true, walk: 0.85 * lt / 0.42, stride: 1, lean: 0.25, nod: 0.15, expr: 'worried', look: 0.35 * Math.sin(t * 1.7)}; };

// ---- the five adults: each in the hall in their own spot (x), forehead + gag
export const ADULTS = {
  h_teacher: {who: TEACHER, x: -3.0, z: -1.25, ry: 0.15, txt: 'jobs for people who hate children'},
  h_coach: {who: COACH, x: 2.5, z: 1.2, ry: PI - 0.15, txt: 'is running bad for you'},
  h_principal: {who: PRINCIPAL, x: 6.4, z: -1.2, ry: 0.1, txt: 'can I sell the school bus'},
  h_lunch: {who: LUNCH, x: -6.0, z: 0.9, ry: PI - 0.25, txt: 'is it still meat if it\'s gray'}} as const;
export const Adult: React.FC<{t: number; shot: keyof typeof ADULTS}> = ({t, shot}) => { const A = ADULTS[shot], lt = t - R[shot], p = HL(A.x, 0, A.z);
  let c: RobloxP = {who: A.who, p, ry: A.ry, t, blink: true, idle: 0.6, expr: 'neutral'}, prop: React.ReactNode = null;
  if (shot === 'h_teacher') { const sip = sm((lt - 1.2) / 0.3) * (1 - sm((lt - 1.9) / 0.3)); c = {...c, expr: 'neutral', nod: -0.1 * sip,
    hands: {r: [-0.12, 1.1 + 0.33 * sip, 0.3 + 0.05 * sip], l: [0.2, 1.0, 0.3], k: 1, space: 'local'}};
    const hr = robloxPoint(c, 'handR'); prop = <Mug p={hr} />; }
  if (shot === 'h_coach') { const bite = sm((lt - 0.9) / 0.25) * (1 - sm((lt - 1.4) / 0.25)); c = {...c, expr: 'worried', talk: 0.3 + 0.3 * Math.abs(Math.sin(t * 6)), lean: 0.2, nod: 0.05 * Math.sin(t * 6),
    hands: {r: [-0.1, 1.15 + 0.3 * bite, 0.32], l: [0.3, 0.95, 0.1], k: 1, space: 'local'}, body: {y: 0.01 * Math.sin(t * 6)}};
    prop = <Donut p={robloxPoint(c, 'handR')} />; }
  if (shot === 'h_principal') { c = {...c, expr: 'grin', talk: chat(t, 3) * 0.8, look: -0.2, hands: {r: 'ear', l: [0.2, 1.0, 0.3], k: 1, space: 'local'}};
    prop = <Phone p={Q.add3(robloxPoint(c, 'handR'), [0, 0.02, 0])} rot={[0, A.ry - PI / 2, 0]} screen={{q: 'school bus resale value', dark: false}} glow={0} />; }
  if (shot === 'h_lunch') { const plop = Math.max(0, Math.sin((lt - 0.6) * 5)) * sm((lt - 0.5) / 0.1) * (1 - sm((lt - 1.9) / 0.1)); c = {...c, expr: 'neutral', nod: 0.1,
    hands: {r: [-0.18, 1.1 + 0.12 * plop, 0.45], l: [0.18, 0.95, 0.45], k: 1, space: 'local'}};
    prop = <Tray p={Q.add3(p, [Math.sin(A.ry) * 0.62, 0.92, Math.cos(A.ry) * 0.62])} ry={A.ry} t={t} />; }
  return <><Who c={c} brow={{lines: [A.txt], style: 'bar'}} />{prop}</>; };
const Mug: React.FC<{p: V3}> = ({p}) => <group position={[p[0], p[1] + 0.04, p[2]]}><Cy r={0.045} h={0.11} p={[0, 0, 0]} m={std('#2a6ad8', 0.4)} /><Cy r={0.04} h={0.004} p={[0, 0.054, 0]} m={std('#3a2418', 0.3)} /></group>;
const Donut: React.FC<{p: V3}> = ({p}) => <group position={[p[0], p[1] + 0.05, p[2]]} rotation-x={PI / 2}><mesh material={std('#d8a050', 0.6)}><torusGeometry args={[0.05, 0.025, 10, 20]} /></mesh>
  <mesh position={[0, 0, -0.008]} material={std('#f28ab8', 0.4)}><torusGeometry args={[0.05, 0.02, 10, 20]} /></mesh></group>;
/** the lunch cart: a steel cart, trays of grey meat, a ladle */
const Tray: React.FC<{p: V3; ry: number; t: number}> = ({p, ry}) => <group position={[p[0], 0, p[2]]} rotation-y={ry}>
  <Bx s={[1.0, 0.04, 0.6]} p={[0, 0.88, 0.25]} m={std('#c8ccd0', 0.25, 0.85)} /><Bx s={[1.0, 0.04, 0.6]} p={[0, 0.3, 0.25]} m={std('#c8ccd0', 0.25, 0.85)} />
  {[[-0.47, -0.02], [0.47, -0.02], [-0.47, 0.52], [0.47, 0.52]].map(([x, z], i) => <Cy key={i} r={0.015} h={0.88} p={[x, 0.44, z]} m={std('#c8ccd0', 0.25, 0.85)} seg={8} />)}
  {[-0.25, 0.25].map((x) => <group key={x}><Bx s={[0.4, 0.06, 0.32]} p={[x, 0.93, 0.25]} m={std('#9aa0a8', 0.3, 0.8)} />
    {[0, 1, 2, 3, 4, 5].map((k) => <Sp key={k} r={0.05} s={[1.3, 0.55, 1]} p={[x - 0.12 + (k % 3) * 0.12, 0.97, 0.18 + Math.floor(k / 3) * 0.14]} m={std('#8a8a86', 0.7)} />)}</group>)}</group>;

export const HallH: React.FC<{t: number; shot: string}> = ({t, shot}) => <><Hallway /><HallKids t={t} />
  {shot === 'h_halls' && <Who c={leoHall(t)} brow={null} />}
  {shot === 'h_only' && <LeoOnly t={t} />}
  {shot in ADULTS && <Adult t={t} shot={shot as keyof typeof ADULTS} />}</>;

// ================================================================ h_grandma: FaceTime - Grandma in her armchair, the call UI over the camera
export const GRAN_TXT = 'how to block my grandson on Facebook';
export const GranCall: React.FC<{t: number}> = ({t}) => { const lt = t - R.h_grandma, rock = Math.sin(t * 1.4) * 0.5;
  const c: RobloxP = {who: GRANDMA, p: sAt('gran', -0.6, 0, -0.9), ry: 0.25, t, sit: 1, sitFix: true, blink: true, expr: lt > 1.6 ? 'grin' : 'smile', talk: chat(t, 7) * 0.6, nod: 0.06 * Math.sin(t * 2),
    hands: {r: [-0.1, 1.05, 0.38], l: [0.1, 1.05, 0.38], k: 1, space: 'local'}, wave: sm((lt - 0.2) / 0.2) * (1 - sm((lt - 1.1) / 0.2)), waveT: t};
  return <><group position={sAt('gran', 0, 0, 0)}><GranRoom rock={rock} shine={1} day={1} /></group><Who c={c} brow={{lines: [GRAN_TXT], style: 'bar'}} /></>; };
/** the phone call frame over the camera (FaceTime-style: name, the little self view, end-call button) */
export const CallUI: React.FC<{cam: V3; look: V3; fov: number; t: number}> = ({cam, look, fov, t}) => {
  const q = useMemo(() => new THREE.Quaternion(), []), m = new THREE.Matrix4().lookAt(new THREE.Vector3(...cam), new THREE.Vector3(...look), new THREE.Vector3(0, 1, 0)); q.setFromRotationMatrix(m);
  const d = 0.2, h = 2 * d * Math.tan(fov * PI / 360), w = h * 540 / 960;
  const ui = mat('callUI', () => { const W = 540, H = 960, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
    const top = g.createLinearGradient(0, 0, 0, 180); top.addColorStop(0, 'rgba(0,0,0,0.55)'); top.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = top; g.fillRect(0, 0, W, 180);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = 'bold 40px Helvetica, Arial'; g.fillText('Grandma \u2764', W / 2, 78); g.font = '26px Helvetica, Arial'; g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillText('FaceTime  0:47', W / 2, 116);
    const bot = g.createLinearGradient(0, H - 220, 0, H); bot.addColorStop(0, 'rgba(0,0,0,0)'); bot.addColorStop(1, 'rgba(0,0,0,0.6)'); g.fillStyle = bot; g.fillRect(0, H - 220, W, 220);
    [[W / 2 - 150, '#5a5e66'], [W / 2, '#e8302a'], [W / 2 + 150, '#5a5e66']].forEach(([x, col]) => { g.fillStyle = col as string; g.beginPath(); g.arc(x as number, H - 110, 44, 0, 7); g.fill(); });
    g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(W / 2 - 22, H - 104); g.quadraticCurveTo(W / 2, H - 124, W / 2 + 22, H - 104); g.stroke();
    // the self view (Leo's disguise, a little card)
    g.fillStyle = '#2a2e36'; g.beginPath(); g.roundRect(W - 160, 150, 130, 190, 18); g.fill(); g.fillStyle = '#e8b48c'; g.fillRect(W - 128, 215, 66, 70); g.fillStyle = '#2a4a3a'; g.fillRect(W - 140, 190, 90, 30);
    g.fillStyle = '#d8a840'; g.fillRect(W - 126, 235, 26, 12); g.fillRect(W - 92, 235, 26, 12); g.fillStyle = '#2a1a10'; g.fillRect(W - 116, 262, 46, 8); g.fillStyle = '#7a7e86'; g.fillRect(W - 150, 290, 110, 50);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({map: tx, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false}); });
  void t;
  return <group position={cam} quaternion={q}><mesh position={[0, 0, -d]} material={ui} renderOrder={1002}><planeGeometry args={[w, h]} /></mesh></group>; };
/** h_only "I'm her only grandson." - Leo alone in the middle of the hall, the call just ended, staring at the phone */
const LeoOnly: React.FC<{t: number}> = ({t}) => { const lt = t - R.h_only, look = sm((lt - 0.5) / 0.4);
  const c: RobloxP = {who: LEO_DIS, p: HL(-1.0, 0, 0.1), ry: -PI / 2 + 0.15, t, blink: true, idle: 0.3, expr: lt > 0.5 ? 'sad' : 'worried', nod: 0.35 - 0.3 * look, look: 0.1 * look,
    hands: {r: [-0.07, 1.0, 0.33], l: [0.07, 1.0, 0.33], k: 1, space: 'local'}};
  const hr = robloxPoint(c, 'handR'), hl = robloxPoint(c, 'handL'), ph: V3 = [(hr[0] + hl[0]) / 2, (hr[1] + hl[1]) / 2 + 0.05, (hr[2] + hl[2]) / 2];
  return <><Who c={c} brow={null} /><group position={ph} rotation-y={c.ry ?? 0}><Phone p={[0, 0, 0]} rot={[-0.7, PI, 0]} screen={{q: 'Call ended', dark: true}} glow={0.8} /></group></>; };
void glowM;
export type {RExpr};
export {HALL};
