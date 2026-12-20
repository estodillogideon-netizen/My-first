// 22 HAUNTED HOUSEWARES block V-ZZ (109.95 - 136.6 s): the toilet, Harold, the dishwasher.
// v_toilet (in DinnerQ): "...So why does the toilet flush by itself?" - every head turns to the bathroom door.
// w_flush: inside the bathroom, the toilet flushes by itself; a face on the tank wakes up.  w_champ: "...Hey, champ."
// x_dad: Dad in the bathroom doorway: "...Dad?"
// y_six: a morning (sun through the little window): Dad shuffles in with the paper, Harold's eyes go wide - Dad sits on him and reads;
//        the toilet trembles, the wall calendar flies; Dad leaves, Harold is wrecked.  "For six years."
// y_say: Dad yells at the toilet.  y_diet: Harold: "Son... I've seen your diet. I was in SHOCK." (the lid flaps like a jaw; it flushes on SHOCK)
// z_quiet: Dad, Mom and Leo in the bathroom, frozen.  z_told (in DinnerQ): the toaster: "I TOLD you he was a disappointment, Harold."
// zz_dish: Leo at the dishwasher: "Mom... then who's the dishwasher?"  zz_dont: Mom: "...Don't." The dishwasher door creaks open by itself - two eyes.
import React from 'react';
import {type RobloxP, robloxPoint} from '../../engine/chars/roblox';
import {hAt} from '../../engine/kits/haunted/house';
import {Smoke, type FaceP} from '../../engine/kits/haunted/objects';
import {Toilet} from '../../engine/kits/haunted/objects2';
import {Bath, BS, bAt, Calendar, Panel} from '../../engine/kits/haunted/sets2';
import {DAD, MOM, LEO} from './cast';
import {SHOT_REAL as R} from './timeline';
import {Roblox, lip} from './common';
import {DinnerQ} from './beats_q';
type V3 = [number, number, number];
const PI = Math.PI;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const bell = (t: number, t0: number, a: number, b: number) => sm((t - t0) / a) * (1 - sm((t - t0 - a) / b));
const lerp = (a: number, b: number, u: number) => a + (b - a) * cl(u);
const lipF = (t: number, t0: number, t1: number) => (t >= t0 && t <= t1 ? lip(t) : {talk: 0} as ReturnType<typeof lip>);

/** Harold, Dad's dad: grey bushy brows, a grey mustache, wrinkles */
export const HAROLD: Partial<FaceP> = {iris: '#5a7a9a', browCol: '#b8b8bc', brows: 'bushy', mustache: '#c8c8cc', wrinkles: true};
const TOILET: V3 = bAt(BS.toilet[0], 0, BS.toilet[2]);
const SEAT: V3 = bAt(0, 0.43 - 0.45, BS.toilet[2] + 0.12 + 0.12);
const STAND: V3 = bAt(0.32, 0, 0.22);   // where Dad stands to yell at the toilet
const STAND_RY = Math.atan2(TOILET[0] - STAND[0], TOILET[2] - STAND[2]);

export const BathV: React.FC<{t: number; shot: string}> = ({t, shot}) => {
  const six = shot === 'y_six', morning = six ? 1 : 0;
  // ---- Harold's face + the toilet over the block
  let face: FaceP = {...HAROLD, t, mood: 0.1};
  let flush = 0, lid = 0, squash = 0;
  if (shot === 'w_flush') { const wake = sm((t - 113.3) / 1.0); flush = bell(t, 112.5, 0.4, 1.6);
    face = {...face, sleepy: 1 - 0.75 * wake, blink: wake > 0.9, mood: 0.2 * wake, brow: 0.3 * wake, look: [0, 0.15]}; }
  if (shot === 'w_champ') { const L = lipF(t, 114.8, 115.15); lid = 0.18 * L.talk;
    face = {...face, talk: L.talk, shape: L.mouthShape, mood: 0.7, smirk: 0.4, brow: 0.45, look: [0, 0.2], blink: true}; }
  if (shot === 'x_dad') face = {...face, mood: 0.6, brow: 0.5, look: [0.5, 0.45], blink: true};
  let dad: RobloxP | null = null, paper: {p: V3; ry: number} | null = null;
  if (six) {
    // A: shuffles in (116.34-117.5), turns (117.5-117.85) and sits (117.8-118.15). B: reads. C (120.2+): gone; Harold wrecked.
    const walk = sm((t - 116.34) / 1.15), turn = sm((t - 117.5) / 0.35), sit = sm((t - 117.8) / 0.35), gone = t >= 120.2;
    const from = bAt(0.62, 0, 1.0), to = bAt(0.05, 0, -0.38);
    const p: V3 = sit > 0 ? [lerp(to[0], SEAT[0], sit), lerp(0, SEAT[1], sit), lerp(to[2], SEAT[2], sit)] : [lerp(from[0], to[0], walk), 0, lerp(from[2], to[2], walk)];
    const seated = sit > 0.5;
    if (!gone) { dad = {who: DAD, p, ry: lerp(PI + 0.42, 2 * PI, turn), t, blink: !seated, expr: seated ? 'neutral' : 'sleep', walk: walk * 1.35 / 0.5, stride: t < 117.45 ? 1 : 0,
      sit: sit, sitFix: true, nod: seated ? 0.25 : 0.12, look: seated ? 0.1 * Math.sin(t * 0.7) : 0, idle: 0.4,
      hands: seated ? {l: [0.2, 1.05, 0.36], r: [-0.2, 1.05, 0.36], k: 1, space: 'local'} : {r: [-0.2, 0.95, 0.12], k: 0.7, space: 'local'}};
      const hl = robloxPoint(dad, 'handL'), hr = robloxPoint(dad, 'handR');
      paper = seated ? {p: [(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2 + 0.12, (hl[2] + hr[2]) / 2 + 0.03], ry: 0} : {p: [hr[0], hr[1] - 0.05, hr[2]], ry: dad.ry}; }
    const dread = sm((t - 116.6) / 0.3), squish = seated && !gone ? 1 : 0;
    squash = squish * (0.6 + 0.15 * Math.sin(t * 23));
    face = gone ? {...face, sleepy: 0.55, mood: -0.7, brow: -0.6, open: 0.7, look: [0, -0.2], blink: false, gape: 0.15, shape: 'o'}
      : {...face, open: 1 + 0.45 * dread, brow: 0.9 * dread, mood: -0.5 * dread, gape: 0.6 * dread, shape: 'o', look: [0.55 * (1 - walk), 0.35], blink: false};
    flush = gone ? bell(t, 120.0, 0.3, 1.0) : 0;
  }
  if (shot === 'y_say' || shot === 'y_diet' || shot === 'z_quiet') {
    const yell = lipF(t, 121.58, 122.4), shock = shot === 'y_diet' ? sm((t - 124.7) / 0.12) : 0, recoil = shock * (1 - sm((t - 125.4) / 0.3));
    dad = {who: DAD, p: shot === 'z_quiet' ? bAt(0.62, 0, 0.45) : STAND, ry: shot === 'z_quiet' ? Math.atan2(-0.62, -1.48) : STAND_RY, t, blink: true, talk: yell.talk, mouthShape: yell.mouthShape,
      expr: shot === 'y_say' ? 'angry' : shot === 'z_quiet' ? 'blank' : shock > 0.5 ? 'scared' : 'worried', lean: shot === 'y_say' ? 0.2 : -0.15 * recoil, nod: 0.3,
      hands: shot === 'y_say' ? {l: [0.42, 1.25 + 0.1 * yell.talk, 0.25], r: [-0.42, 1.25 + 0.1 * yell.talk, 0.25], k: 1, space: 'local'} : shot === 'z_quiet' ? undefined : {l: [0.14, 1.1, 0.28], r: [-0.14, 1.1, 0.28], k: 0.8, space: 'local'}};
    if (shot === 'y_say') face = {...face, mood: -0.3, brow: -0.2, open: 1.2, look: [0.3, 0.5], blink: false};
    if (shot === 'y_diet') { const L = lipF(t, 123.0, 125.15); lid = 0.22 * L.talk + 0.12 * recoil; flush = bell(t, 124.75, 0.2, 0.9); squash = 0.3 * recoil;
      face = {...face, talk: L.talk, shape: L.mouthShape, mood: -0.25 - 0.3 * shock, brow: -0.3 + 1.3 * shock, open: 0.9 + 0.5 * shock, look: [0.3, 0.5], blink: !shock}; }
    if (shot === 'z_quiet') face = {...face, mood: -0.2, brow: 0.2, open: 1.05, look: [0.6 * Math.sin((t - 125.8) * 1.6), 0.45], blink: false};
  }
  if (shot === 'x_dad') { const L = lipF(t, 115.82, 116.3);
    dad = {who: DAD, p: bAt(0.6, 0, 0.98), ry: PI - 0.25, t, blink: false, expr: 'scared', talk: L.talk, mouthShape: L.mouthShape, lean: -0.08, nod: 0.15,
      hands: {l: [0.25, 1.0, 0.2], r: [-0.25, 1.0, 0.2], k: 0.7, space: 'local'}}; }
  const quiet = shot === 'z_quiet';
  const mom: RobloxP | null = quiet ? {who: MOM, p: bAt(-0.25, 0, 1.0), ry: PI - 0.05, t, blink: false, expr: 'worried', look: 0.15} : null;
  const leo: RobloxP | null = quiet ? {who: LEO, p: bAt(0.2, 0, 1.0), ry: PI + 0.25, t, blink: false, expr: 'scared', look: -0.1} : null;
  const page = six ? Math.floor((t - 116.34) * 9) % 29 : 3, flip = six ? ((t - 116.34) * 9) % 1 : 0;
  return <>
    <Bath t={t} light={six ? 0.55 : 0.72} morning={morning} />
    <Toilet p={TOILET} t={t} face={face} lid={lid} flush={flush} squash={squash} />
    {/* the wall calendar by the door (west wall): six years of mornings flying past */}
    <Calendar p={bAt(-BS.w / 2 + 0.02, 1.55, 0.7)} ry={PI / 2} page={page} flip={flip} />
    {dad && <Roblox c={dad} />}
    {paper && <Panel p={paper.p} ry={paper.ry} lines={['DAILY NEWS', 'TOASTER WINS', 'BAKE-OFF']} bg="#efeadc" fg="#1a1a1a" w={0.42} h={0.3} />}
    {mom && <Roblox c={mom} />}{leo && <Roblox c={leo} />}
    {shot === 'y_six' && t > 119.0 && t < 120.2 && <Smoke t={t} k={0.25} p={[TOILET[0] + 0.15, 0.95, TOILET[2] - 0.05]} n={3} col="#b8c890" />}
  </>;
};

/** zz_dish / zz_dont: Leo and Mom by the dishwasher (the feast table behind them); the dishwasher door creaks open by itself */
export const KitchenZ: React.FC<{t: number; shot: string}> = ({t, shot}) => {
  const dont = shot === 'zz_dont', leoL = lipF(t, 131.2, 132.4), momL = lipF(t, 134.95, 135.4);
  const open = dont ? 0.5 * sm((t - 135.55) / 0.8) : 0, eyes = dont ? sm((t - 136.0) / 0.25) : 0;
  const leoP = hAt(-1.3, 0, -2.2), momP = hAt(-0.5, 0, -2.25), dw = hAt(-1.7, 0, -2.9);
  const face = (p: V3) => Math.atan2(dw[0] - p[0], dw[2] - p[2]);
  const toMom = Math.atan2(momP[0] - leoP[0], momP[2] - leoP[2]);
  const turnL = shot === 'zz_dish' ? bell(t, 131.0, 0.35, 99) : 0;
  const dAng = ((toMom - face(leoP) + 3 * PI) % (2 * PI)) - PI;   // shortest turn
  const leo: RobloxP = {who: LEO, p: leoP, ry: face(leoP) + dAng * 0.12 * turnL, t, blink: true, talk: leoL.talk, mouthShape: leoL.mouthShape,
    expr: dont && t > 135.6 ? 'scared' : 'worried', look: dont ? -0.2 : 0.45 * turnL, nod: 0.1};
  const mom: RobloxP = {who: MOM, p: momP, ry: face(momP), t, blink: !dont, talk: momL.talk * 0.6, mouthShape: momL.mouthShape,
    expr: dont ? 'scared' : 'worried', look: shot === 'zz_dish' ? -0.35 : 0, nod: dont ? 0.05 : 0.12, lean: dont ? -0.05 : 0};
  return <DinnerQ t={t} shot={shot} dish={{open, eyes}} extra={<>
    <Roblox c={leo} /><Roblox c={mom} />
    {open > 0.02 && <Smoke t={t} k={0.5 * open / 0.5} p={[dw[0], 0.75, dw[2] + 0.1]} n={5} col="#e8eef2" />}
  </>} />;
};
