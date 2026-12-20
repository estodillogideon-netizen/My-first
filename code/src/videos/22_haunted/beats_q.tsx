// 22 HAUNTED HOUSEWARES block Q-U (84.72 - 109.95 s): Thanksgiving dinner (dusk).
// The feast table stands in the kitchen between the island and the south wall, long along x.
// North side (backs to the island, facing +z): Leo (x -3.15, sits), Dad (x -2.4, stands and carves, pilgrim hat), Mom (x -1.65, sits).
// South side (facing -z, toward the family): Grandma the toaster on Leo's side of the table (x -3.15), Mr. Nibbles the remote at Mom's (x -1.65).
// West end: Aunt Sue the fridge, wheeled over (faces +x). East end: Uncle Rick the couch (faces -x). Grandpa the Roomba under the table,
// bumping the south-west leg over and over ("forty times") - the whole table jiggles.
// q_thanks: the establishing push-in.  q_family: the family wide, then a cut per guest at each name.
// r_bump: Grandpa vs the table leg.  r_calories: Aunt Sue counting everyone's plate, out loud.
// s_carve: Grandma pops and roasts Dad's carving; Dad's face.  t_count: Leo starts counting.  t_c1..t_c5: one close-up per guest.
// u_wait: Dad, knife frozen: "Wait. That's everybody. Nobody else in this family died..."
import React from 'react';
import {type RobloxP, robloxPoint} from '../../engine/chars/roblox';
import {LeoHouse, HS, hAt} from '../../engine/kits/haunted/house';
import {Toaster, Roomba, Fridge, Couch, Remote, Toast, type FaceP} from '../../engine/kits/haunted/objects';
import {Feast} from '../../engine/kits/haunted/objects2';
import {DinChair, PilgrimHat, Carver, Cutlery, BathDoor} from '../../engine/kits/haunted/sets2';
import {DAD, MOM, LEO} from './cast';
import {SHOT_REAL as R} from './timeline';
import {Roblox, lip, chat} from './common';
import {GRAN, SUE, RICK, NIB} from './beats_l';
type V3 = [number, number, number];
const PI = Math.PI;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const bell = (t: number, t0: number, a: number, b: number) => sm((t - t0) / a) * (1 - sm((t - t0 - a) / b));
const lipF = (t: number, t0: number, t1: number) => (t >= t0 && t <= t1 ? lip(t) : {talk: 0} as ReturnType<typeof lip>);

export const TABLE: V3 = hAt(-2.4, 0, 1.7);
const TOP = 0.762;
export const Q_TOASTER: V3 = hAt(-3.3, TOP + 0.016, 2.12);
export const Q_NIB: V3 = hAt(-1.62, TOP + 0.05, 2.1);
export const Q_FRIDGE: V3 = hAt(-4.4, 0, 1.7);
export const Q_COUCH: V3 = hAt(-0.5, 0, 1.7);
const LEG: V3 = hAt(-3.4, 0, 2.1);
const HAT_Y = 0.2;
const seat = (x: number): V3 => hAt(x, 0.46 - 0.45, 0.95 + 0.12);

export const DinnerQ: React.FC<{t: number; shot: string; dish?: {open: number; eyes: number}; extra?: React.ReactNode}> = ({t, shot, dish, extra}) => {
  // ---- Grandpa vs the table leg: a contact four times a second from q_family on
  const bumping = t >= R.q_family;
  const ph = bumping ? Math.abs(Math.sin((t - R.q_family) * PI * 4)) : 1;
  // a smooth ~60 ms pulse at each contact (a 1-frame spike read as a glitch at 120 fps)
  const cyc = ((t - R.q_family) * 4) % 1, dHit = Math.min(cyc, 1 - cyc) * 0.25, contact = bumping ? Math.exp(-((dHit / 0.035) ** 2)) : 0;
  const rbP: V3 = bumping ? [LEG[0] + 0.035 + 0.17 + 0.1 * ph, 0, LEG[2]] : [LEG[0] + 0.6, 0, LEG[2] + 0.3];
  const jig = contact * (shot === 'r_bump' ? 1 : 0.5);

  // ---- Grandma (the toaster)
  const pop = bell(t, 95.4, 0.08, 0.45), gL = lipF(t, 96.43, 98.0), roast = sm((t - 96.4) / 0.3) * (1 - sm((t - 98.2) / 0.4));
  const told = shot === 'z_told', tL = lipF(t, 128.64, 130.1), harold = bell(t, 130.0, 0.12, 0.4);
  const gFace: FaceP = told ? {...GRAN, t, talk: tL.talk, shape: tL.mouthShape, mood: -0.55 + 0.9 * harold, smirk: 0.9 * harold, brow: -1 + 1.4 * harold, open: 1.2, look: [0.1, 0.25 + 0.2 * harold], blink: false}
    : {...GRAN, t, talk: gL.talk, shape: gL.mouthShape, mood: 0.45 + 0.3 * roast, smirk: 0.5 + 0.5 * roast, brow: 0.1 + 0.5 * bell(t, 97.6, 0.15, 0.4),
    look: shot === 't_c1' ? [0, 0.15] : shot === 'v_toilet' ? [-0.8 * sm((t - 111.75) / 0.25), 0.1] : [0.35, 0.25], open: shot === 'u_wait' || shot === 'v_toilet' ? 1.25 : 1};
  const rant = told ? 0.025 * Math.abs(Math.sin(t * 13)) * (tL.talk > 0.1 ? 1 : 0) : 0;
  // ---- Aunt Sue (the fridge): counting plates out loud in r_calories, eyes darting plate to plate
  const sueTalk = shot === 'r_calories' ? chat(t, 3) * 1.3 : 0, sueLook = shot === 'r_calories' ? 0.6 * Math.sin((t - R.r_calories) * 2.3) : 0.2;
  const sFace: FaceP = {...SUE, t, talk: sueTalk, mood: 0.35, brow: shot === 'r_calories' ? 0.5 + 0.3 * bell(t, 94.57, 0.12, 0.4) : 0.1, look: [sueLook, -0.15], open: shot === 'u_wait' ? 1.3 : 1.05};
  // ---- Uncle Rick (the couch): dozing, a yawn at his name
  const yawn = bell(t, R.t_c4 + 0.35, 0.35, 0.5) + bell(t, 89.75, 0.3, 0.4);
  const rFace: FaceP = {...RICK, t, sleepy: shot === 'u_wait' ? 0.1 : 0.6 + 0.4 * yawn, gape: 0.8 * yawn, shape: 'o', mood: 0.15, look: [0.2, 0]};
  const nFace: FaceP = {...NIB, t, open: 1.1 + 0.25 * bell(t, R.t_c5 + 0.3, 0.15, 0.5), brow: 0.4, mood: 0.5, look: [0.4 * Math.sin(t * 1.7), 0.2]};

  // ---- Dad: standing behind his place, carving; frozen in u_wait
  const carving = t >= R.q_family && t < R.t_count;
  const saw = carving ? 0.06 * Math.sin(t * 9) : 0, wait = shot === 'u_wait' || shot === 'v_toilet', dL = t < 109.8 ? lipF(t, 106.57, 109.45) : lipF(t, 110.07, 111.7);
  const door = shot === 'v_toilet' ? sm((t - 111.75) / 0.3) : 0;   // the toilet flushes by itself: every head turns to the bathroom door
  const gone = shot === 'z_told' || shot.startsWith('zz_');   // the family left the table (bathroom / dishwasher)
  const dadP = hAt(-2.4, 0, 0.92);
  const offended = sm((t - 96.9) / 0.25) * (t < R.t_count ? 1 : 0);
  const dad: RobloxP = {who: DAD, p: dadP, ry: 0, t, blink: true, talk: dL.talk, mouthShape: dL.mouthShape,
    expr: wait ? (t < 108.4 ? 'worried' : 'scared') : offended > 0.5 ? 'angry' : 'smile', lean: carving ? 0.28 : wait ? 0.05 : 0.1,
    look: door > 0 ? -1.1 * door : wait ? 0.25 * Math.sin((t - 106.5) * 1.6) : offended > 0.3 ? -0.45 * offended : 0, nod: wait ? -0.05 : 0.15,
    hands: {r: hAt(-2.53, carving ? 0.98 + saw : 1.05, carving ? 1.42 - saw * 0.5 : 1.2), l: hAt(-2.27, carving ? 0.94 : 1.0, carving ? 1.48 : 1.18), k: 1, space: 'world'}};
  const knife = robloxPoint(dad, 'handR'), fork = robloxPoint(dad, 'handL'), hd = robloxPoint(dad, 'head');
  // ---- Leo: counting the guests on his fingers from t_count, looking at each one in turn
  const counting = t >= R.t_count;
  const lookAt = shot === 't_c1' ? 0.25 : shot === 't_c2' ? 0.1 : shot === 't_c3' ? 0.75 : shot === 't_c4' ? -0.6 : shot === 't_c5' ? -0.5 : shot === 'u_wait' ? -0.5 : 0.15;
  const tap = counting ? bell(t, [R.t_c1, R.t_c2, R.t_c3, R.t_c4, R.t_c5].filter((s) => t >= s).pop() ?? 999, 0.12, 0.3) : 0;
  const leo: RobloxP = {who: LEO, p: seat(-3.15), ry: 0, t, sit: 1, sitFix: true, blink: true, idle: 0.6,
    expr: door > 0.5 ? 'scared' : wait ? 'worried' : counting ? 'neutral' : 'smile', look: door > 0 ? -1.2 * door : lookAt, nod: counting ? -0.05 : 0.08,
    hands: counting ? {l: [0.12, 0.95 + 0.06 * tap, 0.3], r: [-0.14, 0.82, 0.32], k: 1, space: 'local'} : {l: [0.15, 0.8, 0.32], r: [-0.15, 0.8, 0.32], k: 0.8, space: 'local'}};
  const momLook = door > 0 ? -1.2 * door : shot === 'r_calories' ? 1.0 : shot === 's_carve' ? -0.7 : wait ? -0.55 : -0.3;
  const mom: RobloxP = {who: MOM, p: seat(-1.65), ry: 0, t, sit: 1, sitFix: true, blink: true, idle: 0.6,
    expr: shot === 'r_calories' ? 'worried' : wait ? 'worried' : shot === 's_carve' && t > 97 ? 'grin' : 'smile', look: momLook,
    hands: {l: [0.15, 0.8, 0.34], r: [-0.15, 0.8, 0.34], k: 0.8, space: 'local'}};

  return <>
    <LeoHouse t={t} morning={0} lights={0.9} dish={dish} />
    {/* the bathroom door (west wall, south of the fridge): light under it */}
    <BathDoor p={hAt(-4.965, 0, 2.9)} glow={t >= R.v_toilet ? 1 : 0.4} />
    {/* warm candle glow over the feast + a low dusk fill from the window side */}
    <pointLight position={hAt(-2.4, 1.35, 1.7)} intensity={2.4} distance={4.5} decay={1.6} color="#ffbe70" />
    <Feast p={TABLE} t={t} carve={t < R.q_family ? 0 : t < R.t_count ? cl((t - R.q_family) / 11) : 1} jiggle={jig} />
    {/* chairs: the family's (north; Dad's pushed back as he stands), and an empty one for Grandpa (south-west) */}
    <DinChair p={hAt(-3.15, 0, 0.95)} ry={0} /><DinChair p={hAt(-1.65, 0, 0.95)} ry={0} /><DinChair p={hAt(-2.4, 0, 0.45)} ry={0.15} />
    <DinChair p={hAt(-2.4, 0, 2.5)} ry={PI} />
    {!gone && <><Roblox c={leo} /><Roblox c={mom} /><Roblox c={dad} />
    <PilgrimHat p={[hd[0], hd[1] + HAT_Y, hd[2]]} s={1.15} rot={[0.1 * (dad.lean ?? 0), 0, 0]} />
    <Carver p={knife} rot={[0.9, 0, 0]} />
    <Cutlery p={fork} rot={[0.7, 0, 0]} kind="fork" s={1.5} /></>}
    {extra}
    {/* the guests */}
    <Toaster p={[Q_TOASTER[0], Q_TOASTER[1] + 0.015 * contact + rant, Q_TOASTER[2]]} ry={PI - 0.3} t={t} face={gFace} pop={pop} toast={t > 95.3 && t < 96.2} burnt={0.7} hop={0.03 * pop} smoke={told ? 0.6 : 0.2 * pop} squash={told ? 0.5 * tL.talk : 0} doily={false} />
    <PilgrimHat p={[Q_TOASTER[0], Q_TOASTER[1] + 0.205 + 0.03 * pop + rant * 1.6, Q_TOASTER[2] + 0.02]} s={0.42} rot={[0.05, -0.3, 0.1]} />
    {t > 95.42 && t < 96.4 && <Toast p={[Q_TOASTER[0] + 0.1 * cl((t - 95.42) / 0.5), Q_TOASTER[1] + 0.25 + 0.35 * Math.sin(PI * cl((t - 95.42) / 0.9)), Q_TOASTER[2] - 0.25 * cl((t - 95.42) / 0.9)]} rot={[t * 9, 0.3, 0]} burnt={0.8} />}
    <Remote p={Q_NIB} ry={PI} rx={-1.05} t={t} face={nFace} wiggle={0.3} />
    <Fridge p={Q_FRIDGE} ry={PI / 2} t={t} face={sFace} lean={0.01 * contact} />
    <Couch p={Q_COUCH} ry={-PI / 2} t={t} face={rFace} soda={false} />
    <Roomba p={rbP} ry={-PI / 2 - 1.3} t={t} brow={-0.6 + 0.6 * contact} bump={contact} tilt={0.06 * contact} look={[0, 0.25]}
      talk={shot === 't_c2' ? 0.4 * bell(t, R.t_c2 + 0.5, 0.06, 0.2) : 0} />
  </>;
};
