// 20 NIGHT SHIFT block D-E (26.5 - 46.4 s): the school buzzes about NIGHT LEO (the phone clip); the 3 AM battle on the plaza; he vanishes at
// dawn; "he looks exactly like me". The hidden camcorder: 2 A.M., the body sits up, shades, a stretch, the window - and a backflip off the roof.
// Leo is scared of stairs.
import React from 'react';
import * as THREE from 'three';
import {Roblox, robloxPoint, type RobloxP} from '../../engine/chars/roblox';
import {Camcorder, Shades, Swirl, Glow, Beam, sm} from '../../engine/kits/nightshift/props';
import {LeoRoom, LEO_R} from '../../engine/kits/nightshift/rooms';
import {Phone, Stairs, STAIRS, NightVision} from '../../engine/kits/nightshift/sets2';
import {School} from '../../engine/kits/tuesday/rooms';
import {STAGE} from '../../engine/kits/nightshift/town';
import {LEO, LEO_DAY, NIGHT_LEO, FOLK} from './cast';
import {SHOT_REAL as R} from './timeline';
import {inBed, chat} from './common';
import {toprock, backflip, stretch, mix} from './moves';
import {PlazaCrowd, type Mood} from './crowd';
import {LR} from './beats_b';
import {CAMPATH} from './takes';
type V3 = [number, number, number];
const PI = Math.PI;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const SC = (x: number, y: number, z: number): V3 => [3200 + x, y, z];
export const ST = (x: number, y: number, z: number): V3 => [STAIRS.at[0] + x, y, z];

// ================================================================ D: school - the kids around a phone
const KIDS = [FOLK[0], FOLK[1], FOLK[2], FOLK[5], FOLK[7], FOLK[13], FOLK[14]];
/** the holder at the front of the class (by the windows) with the kids in an arc behind + beside him, all leaning in over the phone */
export const GRP: V3 = SC(2.2, 0, -1.6);
const RING: {p: V3; ry: number}[] = [[0, 0.25], [0.5, 0.13], [-0.5, 0.13], [0.95, -0.15], [-0.95, -0.15], [-0.62, -0.42]].map(([x, z], i) => {
  const p = add(GRP, [x, 0, z]), ph = add(GRP, [0, 0, 0.62]); return {p, ry: i === 0 ? 0 : Math.atan2(ph[0] - p[0], ph[2] - p[2])}; });
export const LEO_SCH: V3 = SC(-2.5, 0, -1.0);
export const SchoolD: React.FC<{t: number}> = ({t}) => {
  const n = t < R.d_like ? 0 : sm((t - R.d_like - 0.15) / 0.35), lp: V3 = LEO_SCH;
  const kids = RING.map((q, i) => { const toLeo = Math.atan2(lp[0] - q.p[0], lp[2] - q.p[2]), turn = n * (0.9 + 0.1 * Math.sin(i));
    let d = toLeo - q.ry; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI;
    const c: RobloxP = {who: KIDS[i], p: q.p, ry: q.ry + d * turn * 0.6, t: t + i, blink: true,
      expr: n > 0.5 ? 'wow' : i % 3 ? 'laugh' : 'grin', talk: n > 0.5 ? 0.45 : chat(t, i) * 1.1, mouthShape: n > 0.5 ? 'o' : undefined, lean: i ? 0.32 * (1 - n) : 0.1,
      nod: i ? 0.4 * (1 - n) : 0.5, look: i ? d * turn * 0.4 : 0};
    if (i === 0) c.hands = {l: [0.06, 1.08, 0.36], r: [-0.06, 1.08, 0.36], k: 1, space: 'local'};
    return c; });
  const ph = kids[0], hl = robloxPoint(ph, 'handL'), hr = robloxPoint(ph, 'handR'), pm: V3 = [(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2 + 0.06, (hl[2] + hr[2]) / 2 + 0.02];
  const leo: RobloxP = {who: LEO_DAY, p: lp, ry: 1.2, t, blink: true, expr: n > 0.5 ? 'grin' : 'neutral', look: -0.1, wave: sm((t - R.d_like - 0.55) / 0.25) * 0.8, waveT: t,
    talk: 0, nod: 0.05};
  return <><School board={['NIGHT LEO??', '3:00 AM']} clock={8.7} />
    {kids.map((c, i) => <Roblox key={i} c={c} />)}
    <Phone p={pm} rot={[0.55, PI, 0]} s={1.5} />
    {t > R.d_school + 1.2 && <Roblox c={leo} />}
    <pointLight position={SC(0, 2.6, 1.0)} intensity={4} distance={6} decay={1.3} color="#fff4e4" />
  </>; };

// ================================================================ D: the 3 AM battle on the plaza stage + the dawn vanish
const ON: V3 = [STAGE[0], 1.0, STAGE[2] + 1.6];
const RIVAL: V3 = [STAGE[0] + 2.7, 1.0, STAGE[2] + 0.9];
/** the beams from the truss, swinging */
const Beams: React.FC<{t: number; k?: number}> = ({t, k = 1}) => <>{[[-4.6, '#ff3ad0'], [-1.6, '#3ad0ff'], [1.6, '#ffd040'], [4.6, '#7a5aff']].map(([x, col], i) => {
  const a = t * (0.9 + i * 0.2) + i * 1.7, to: V3 = [ON[0] + Math.sin(a) * 3.2, 1.0, ON[2] + Math.cos(a * 0.7) * 1.6 - 0.5];
  return <group key={i}><Beam p={[x as number, 7.4, STAGE[2] - 3.3]} to={to} col={col as string} w={0.8} op={0.1 * k} />
    <pointLight position={[to[0], 2.5, to[2]]} intensity={10 * k} distance={7} decay={1.4} color={col as string} /></group>; })}</>;
export const Battle: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const lt = t - R.d_battle, top = sm(lt / 0.2), flip = lt > 1.15 && lt < 1.95 ? backflip((lt - 1.15) / 0.8, 1.05, 0) : null, fr = sm((lt - 2.0) / 0.25);
  const nl: RobloxP = {who: NIGHT_LEO, p: ON, ry: 0, t, idle: 0, blink: false, expr: 'grin',
    ...(flip ?? (lt < 1.15 ? toprock(lt, 128, top) : {lean: -0.12 * fr, tilt: 0.15 * fr, look: 0.2 * fr, body: {ry: -0.35 * fr},
      hands: {l: [-0.12, 1.12, 0.2], r: [0.12, 1.08, 0.24], k: fr, space: 'local'}, legs: {l: [0.25 * fr, 0.25 * fr, 0.1], r: [-0.1, 0.15, 0.05], k: 1}}))};
  const won = sm((lt - 2.1) / 0.25);
  const rv: RobloxP = {who: FOLK[12], p: RIVAL, ry: -0.75, t, blink: true, expr: won > 0.5 ? 'scared' : 'neutral', mouthShape: won > 0.5 ? 'o' : undefined, talk: won * 0.6,
    hands: won > 0.01 ? {l: [0.24, 1.75, 0.05], r: [-0.24, 1.75, 0.05], k: won, space: 'local'} : {l: [0.12, 1.0, 0.18], r: [-0.12, 1.02, 0.2], k: 1, space: 'local'}, lean: -0.1 * won};
  const mood = (): Mood => (lt > 1.5 ? 'cheer' : 'bounce');
  return <><Roblox c={nl} /><Roblox c={rv} /><Beams t={t} />
    <PlazaCrowd t={t} cam={cam} mood={mood} near={40} />
    <pointLight position={[ON[0], 4.5, ON[2] + 3]} intensity={14} distance={10} decay={1.4} color="#ffe8d0" /></>; };
export const Vanish: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const lt = t - R.d_vanish, bow = sm(lt / 0.25) * (1 - sm((lt - 0.45) / 0.2)), snap = sm((lt - 0.62) / 0.12), gone = lt > 0.9;
  const nl: RobloxP = {who: NIGHT_LEO, p: ON, ry: 0, t, blink: false, expr: 'grin', lean: 0.7 * bow, wave: snap * (1 - sm((lt - 0.85) / 0.05)), waveT: t,
    arms: bow > 0.01 ? {flex: -0.3, abd: 0.25 + 0.8 * bow, elbow: 0.2, k: bow} : undefined};
  const u = (lt - 0.8) / 0.75, fall = Math.max(0, lt - 0.9), sh: V3 = [ON[0] + 0.05, Math.max(1.03, 2.32 + 0.6 * fall - 5.5 * fall * fall), ON[2] + 0.12];
  const mood = (): Mood => (lt < 0.95 ? 'cheer' : 'wow');
  return <>{!gone && <Roblox c={nl} />}
    <Swirl p={[ON[0], ON[1], ON[2]]} u={u} s={1.3} col="#ffd8a0" />{lt > 0.82 && lt < 1.2 && <Glow p={[ON[0], 2.0, ON[2]]} s={3.2 * (1 - (lt - 0.82) / 0.38)} col="#fff0c8" op={0.8} />}
    {gone && <Shades p={sh} rot={[sh[1] > 1.04 ? fall * 9 : -PI / 2, fall * 6, 0]} s={1.15} />}
    <PlazaCrowd t={t} cam={cam} mood={mood} near={34} /></>; };

// ================================================================ E: the hidden camcorder (night, Leo's room)
export const CAM_AT: V3 = LR(LEO_R.cam[0], LEO_R.cam[1], LEO_R.cam[2]);
/** e_cam: he sets the camcorder on the shelf, hides it behind a book, presses REC, backs off with a sneaky look */
export const HideCam: React.FC<{t: number}> = ({t}) => {
  const lt = t - R.e_cam, put = sm(lt / 0.5), press = sm((lt - 0.55) / 0.12) * (1 - sm((lt - 0.8) / 0.15)), back = sm((lt - 0.85) / 0.5);
  const held: V3 = [CAM_AT[0] - 0.55 + 0.55 * put, CAM_AT[1] - 0.25 + 0.25 * put, CAM_AT[2]];
  const c: RobloxP = {who: LEO, p: LR(1.55 - 0.5 * back, 0, -0.02), ry: PI / 2 - 0.15 * back, t, walk: -back * 1.1, stride: 0.4 * back * (1 - back) * 4, blink: true, expr: back > 0.3 ? 'grin' : 'neutral',
    look: back > 0.3 ? 0.7 * Math.sin((lt - 0.9) * 5) * (1 - sm((lt - 1.45) / 0.15)) : 0, nod: 0.12,
    hands: back < 0.5 ? {l: lt < 0.55 ? add(held, [0.02, 0.06, 0.1]) : add(CAM_AT, [-0.05, 0.22 + 0.03 * (1 - press), 0.06]), r: lt < 0.55 ? add(held, [0.02, 0.06, -0.1]) : undefined,
      kl: 1 - sm((lt - 0.8) / 0.2), kr: 1 - sm((lt - 0.5) / 0.1), space: 'world'} : undefined};
  return <><LeoRoom day={0} lamp={1} moon={1} /><pointLight position={LR(1.3, 1.9, 0.4)} intensity={4} distance={3} decay={1.4} color="#ffe2b8" />
    <Roblox c={c} /><Camcorder p={lt < 0.5 ? [held[0], held[1] - 0.14, held[2]] : CAM_AT} ry={-PI / 2} on={lt > 0.7 ? 1 : 0} t={t} />
  </>; };
/** the camcorder's footage: e_two .. e_window (one set; the time jumps between cuts) */
const NV_TIME: Record<string, string> = {e_two: '02:00:04 AM', e_sit: '02:00:09 AM', e_shades: '02:00:31 AM', e_stretch: '02:01:12 AM', e_window: '02:01:40 AM'};
export const Footage: React.FC<{t: number; shot: string}> = ({t, shot}) => {
  const L = LEO_R.bed, lie: V3 = LR(L[0], 0.06, -0.85);
  let c: RobloxP, open = 0, shadesAt: V3 | null = null;
  if (shot === 'e_two') c = inBed(LEO, lie, t, 0, {expr: 'sleep', blink: false, idle: 0.5});
  else if (shot === 'e_sit') { const lt = t - R.e_sit, up = sm((lt - 0.4) / 0.2), turn = sm((lt - 0.65) / 0.3);
    c = inBed(LEO, lie, t, up, {expr: lt < 0.4 ? 'sleep' : 'neutral', blink: false, idle: 0, look: 0.9 * turn, nod: 0.05}); }
  else if (shot === 'e_shades') { const lt = t - R.e_shades, take = sm((lt - 0.1) / 0.25), on = sm((lt - 0.4) / 0.3), worn = lt > 0.72;
    const tgt: V3 = [0.0, 1.12 + 0.3 * on, 0.25 - 0.12 * on];
    c = inBed(worn ? NIGHT_LEO : LEO, lie, t, 1, {expr: worn ? 'grin' : 'neutral', blink: false, idle: 0, look: 0.9, nod: -0.08 * on,
      hands: {l: [tgt[0] + 0.1, tgt[1], tgt[2]], r: [tgt[0] - 0.1, tgt[1], tgt[2]], k: take * (1 - sm((lt - 0.75) / 0.2)), space: 'local'}});
    if (!worn && take > 0.3) { const hl = robloxPoint(c, 'handL'), hr = robloxPoint(c, 'handR'); shadesAt = [(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2 + 0.04, (hl[2] + hr[2]) / 2 + 0.03]; } }
  else if (shot === 'e_stretch') { const lt = t - R.e_stretch; c = {who: NIGHT_LEO, p: LR(-1.0, 0, -0.35), ry: 1.05, t, blink: false, expr: 'grin', idle: 0, ...stretch(sm(lt / 0.3) * (1 - sm((lt - 0.7) / 0.2)), t)}; }
  else { const lt = t - R.e_window, wk = sm(lt / 0.55), turn = sm((lt - 0.55) / 0.15), look = sm((lt - 0.85) / 0.2); open = sm((lt - 0.6) / 0.3);
    const a = LR(-1.0, 0, -0.35), b = LR(0.5, 0, -1.6);
    c = {who: NIGHT_LEO, p: [mix(a[0], b[0], wk), 0, mix(a[2], b[2], wk)], ry: mix(Math.atan2(b[0] - a[0], b[2] - a[2]), PI, turn), t, walk: wk * 3.6, stride: wk < 1 ? 1 : 0, blink: false, expr: 'grin',
      look: -1.1 * look, hands: open > 0.01 && look < 0.5 ? {l: LR(0.25, 1.55, -2.15), r: LR(0.85, 1.55, -2.15), k: open * (1 - look), space: 'world'} : undefined}; }
  return <><LeoRoom day={0} lamp={0} moon={1.3} open={open} />
    <Roblox c={c} />{shadesAt && <Shades p={shadesAt} rot={[0, 0.2, 0]} s={1.1} />}
    <pointLight position={LR(1.6, 1.9, -0.2)} intensity={6} distance={6} decay={1.3} color="#e8f0ff" />
  </>; };
/** the night-vision overlay for the footage shots (glued to the camera) */
export const NVOverlay: React.FC<{t: number; shot: string}> = ({t, shot}) => { const cp = CAMPATH(t);
  return <NightVision cam={cp.p} look={cp.l} fov={cp.fov} aspect={540 / 960} time={NV_TIME[shot] ?? '02:00:00 AM'} rec={Math.floor(t * 1.6) % 2 === 0} />; };

// ================================================================ e_flip: off the roof - on the cornice under the attic window, back to the canal
export const FLIP0: V3 = [-36.2, 9.12, 11.86];
export const RoofFlip: React.FC<{t: number}> = ({t}) => {
  const lt = t - R.e_flip, u = Math.min(1, Math.max(0, (lt - 0.35) / 0.8)), land = sm((lt - 1.15) / 0.08) * (1 - sm((lt - 1.3) / 0.25)), crouch = sm(lt / 0.25) * (1 - sm((lt - 0.33) / 0.05));
  const y = lt < 0.35 ? FLIP0[1] : lt < 1.15 ? FLIP0[1] + 2.4 * u - 11.47 * u * u : 0.05, z = lt < 0.35 ? FLIP0[2] : FLIP0[2] - 2.6 * sm(u * 1.15);
  const rot = -2 * PI * sm((lt - 0.38) / 0.6), air = lt > 0.35 && lt < 1.15, tuck = air ? Math.sin(Math.min(1, (lt - 0.38) / 0.6) * PI) : 0;
  const c: RobloxP = {who: NIGHT_LEO, p: [FLIP0[0], y, z], ry: lt < 1.2 ? 0 : mix(0, PI, sm((lt - 1.25) / 0.25)), t, idle: 0, blink: false, expr: 'grin',
    body: {rx: rot, y: -0.2 * (crouch + land)}, lean: 0.3 * (crouch + land),
    legs: {l: [0.7 * (crouch + land) + 1.4 * tuck, 0.1, 1.3 * (crouch + land) + 1.9 * tuck], r: [0.7 * (crouch + land) + 1.4 * tuck, 0.1, 1.3 * (crouch + land) + 1.9 * tuck], k: 1},
    arms: {flex: lt < 0.35 ? -0.7 * crouch : air ? 2.7 - tuck : 0.6 * land + 2.6 * sm((lt - 1.35) / 0.15) * 0, abd: 0.3, elbow: 0.3 + tuck, k: lt > 1.45 ? 1 - sm((lt - 1.45) / 0.15) : 1}};
  return <><Roblox c={c} />{lt > 1.12 && lt < 1.5 && <Swirl p={[FLIP0[0], 0.05, FLIP0[2] - 2.6]} u={(lt - 1.12) / 0.38} s={0.8} col="#cfe0ff" />}</>; };

// ================================================================ e_stairs: at the top of the stairs, gripping the rail, legs shaking
export const StairsE: React.FC<{t: number}> = ({t}) => {
  const lt = t - R.e_stairs, shake = Math.sin(t * 38), tryStep = sm((lt - 1.25) / 0.25) * (1 - sm((lt - 1.55) / 0.12));
  const c: RobloxP = {who: LEO, p: ST(-0.05, 0, -0.3), ry: 0.1, t, blink: true, expr: 'scared', mouthShape: 'o', talk: 0.3 + 0.15 * Math.abs(shake), nod: 0.35, look: 0.05 * shake,
    lean: -0.12, body: {x: 0.01 * shake},
    legs: {l: [0.08, 0.06, 0.25 + 0.08 * shake], r: [0.08 + 0.55 * tryStep, 0.04, 0.25 + 0.6 * tryStep - 0.08 * shake], k: 1},
    hands: {l: ST(0.57, 0.99, -0.2), r: ST(0.5, 0.97, -0.02), k: 1, space: 'world'}};
  return <><Stairs day={1} /><Roblox c={c} /></>; };
