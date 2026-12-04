// 06 FIVE RULES v1 (2026-12-04) — the whole story (75.7 s, 59 shots) in MAPLE HOLLOW, the autumn lake town. One set per shot:
//   the town (autumn kit) at golden hour / dusk / night, the kitchen (Bedroom kit), and the HALL behind the red door (KidsHall, black).
// Leo (90s clothes) never casts a shadow (noShadow): the clue. Danger is red: the red door, the poster's MISSING, the BROKEN stamps.
// HUD: the RULE n/5 counter, a red BROKEN stamp when Leo breaks it, and the five crossed boxes at the twist.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {AutumnTown, autShops, FallingLeaves, AUT_LAMPS, type ASky} from '../../engine/kits/autumn/autumn';
import {Bedroom} from '../../engine/kits/suburb/bedroom';
import {IceCreamTruck} from '../../engine/kits/suburb/icecream';
import {Roblox, ShadowOnly, robloxPoint, sitHeight, type RobloxP} from '../../engine/chars/roblox';
import {Glow, Dust} from '../../engine/kits/lightsout/props';
import {WallShadow, WallEyes, Shutters, CrackMouth, RedDoor, doorKnob, RulesBoard, PosterWall, Poster, LEO_KID, KidsHall, Notes, PhotoFrame} from '../../engine/kits/fiverules/props';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {SW, PATH, PIER, SQ, ROOM_P, KH, BOARD, PWALL, WALL_Z, CRACK, DOOR, LEO_DOOR, TRUCK_Z, ICE_P, LEO4, HOME, TABLE, LEO5, LAMP_T, POSTER_T} from './places';
import {LEO, MOM6, ICE_MAN, WAVE_GIRL, TOWNS, STUDENTS, SCHOOL_KIDS, LOST_KIDS} from './cast';
import {WORDS, SHOT_STAGE} from './timeline';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'five_rules/voice_v3.wav', bed: 'five_rules/bed_v3.wav'};
export const useSetData = () => useMats();
type V3 = [number, number, number];
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const R0 = (n: string) => SHOT_STAGE[n];   // staging seconds (v2: real time skips the pauses, the staging does not)
const PI = Math.PI;
/** lip flap from the voice words between a and b (seconds) */
/** v3: a mouth for a NEW line (no v1 words there): open/close at a talking rate, small dips between words */
const talkNew = (t: number, a: number, b: number) => t < a || t > b ? 0 : 0.25 + 0.45 * Math.abs(Math.sin((t - a) * 17)) * (0.6 + 0.4 * Math.abs(Math.sin((t - a) * 4.3)));
const talkAt = (t: number, a: number, b: number) => { if (t < a || t > b) return 0; const w = WORDS.find((q) => t >= q[1] && t <= q[2] + 0.02); return w ? 0.25 + 0.45 * Math.abs(Math.sin((t - w[1]) * 17)) : 0; };
/** yaw (relative to ry) to look from p toward q, clamped */
const lookTo = (p: V3, ry: number, q: V3, lim = 1.0) => { let a = Math.atan2(q[0] - p[0], q[2] - p[2]) - ry; while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return cl(a, -lim, lim); };

// ---------------------------------------------------------------- people helpers
type Walk = {who: string; a: [number, number]; b: [number, number]; t0: number; v: number; run?: boolean; expr?: RobloxP['expr']; y?: number; look?: number; nod?: number};
/** walking from a to b starting at t0 at v m/s; stands at b afterwards (facing the walk direction) */
function walker(w: Walk, t: number): RobloxP {
  const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], L = Math.hypot(dx, dz), d = cl((t - w.t0) * w.v, 0, L), u = L > 0 ? d / L : 0;
  const step = w.run ? 0.95 : 0.5, gait = sm(d / 0.45) * sm((L - d) / 0.45);
  return {who: w.who, p: [w.a[0] + dx * u, w.y ?? 0, w.a[1] + dz * u], ry: Math.atan2(dx, dz), walk: d / step, stepLen: step, stride: gait * (w.run ? 1.45 : 1), run: w.run ? gait : 0,
    expr: w.expr ?? 'neutral', look: w.look ?? 0, nod: w.nod ?? 0, t, blink: true};
}
/** Leo never casts a shadow */
const Folk: React.FC<{c: RobloxP[]}> = ({c}) => <>{c.map((q, i) => <Roblox key={i + q.who} c={q.who === LEO ? {...q, noShadow: true} : q} />)}</>;
const sitOn = (who: string, x: number, z: number, y: number, ry: number, o: Partial<RobloxP> = {}): RobloxP => ({who, p: [x, y + 0.05 - sitHeight(who), z], ry, sit: 1, sitFix: true, expr: 'neutral', blink: true, ...o});
const leo = (p: V3, ry: number, t: number, o: Partial<RobloxP> = {}): RobloxP => ({who: LEO, p, ry, t, blink: true, expr: 'neutral', ...o});

// ---------------------------------------------------------------- the town
/** warm pools under the lamps near the focus (heads glow via the kit) */
const AutLamps: React.FC<{on: (x: number, z: number) => number; focus: V3; near?: number}> = ({on, focus, near = 30}) => <>{AUT_LAMPS.map((l, i) => { const k = on(l[0], l[2]), d = Math.hypot(l[0] - focus[0], l[2] - focus[2]);
  return d < near && k > 0.01 ? <pointLight key={i} position={[l[0], l[1] - 0.3, l[2]]} intensity={18 * k} distance={13} decay={1.6} color="#ffcf88" /> : null; })}</>;
const Town: React.FC<{sky: ASky; t: number; lamp?: number; win?: number; lampOn?: (x: number, z: number) => number; focus?: V3; near?: number; leaves?: number}> =
  ({sky, t, lamp = 0, win = 0, lampOn, focus = [0, 0, 0], near = 30, leaves = 0}) => (<>
    <AutumnTown sky={sky} t={t} glow={{lamp: lampOn ? 1 : lamp, win}} />
    <AutLamps on={lampOn ?? (() => lamp)} focus={focus} near={near} />
    {leaves > 0 && <FallingLeaves c={[focus[0], 0, focus[2]]} t={t} n={Math.round(160 * leaves)} r={9} h={8} wind={0.6} />}
  </>);
const Golden: React.FC<{t: number; focus: V3; leaves?: number}> = ({t, focus, leaves = 1}) => <Town sky="golden" t={t} win={0.15} focus={focus} leaves={leaves} />;
const Dusk: React.FC<{t: number; focus: V3; leaves?: number}> = ({t, focus, leaves = 0.6}) => <Town sky="dusk" t={t} lamp={1} win={0.75} focus={focus} leaves={leaves} />;
const Night: React.FC<{t: number; focus: V3; leaves?: number; near?: number}> = ({t, focus, leaves = 0.4, near = 30}) => <Town sky="night" t={t} lamp={1} win={1} focus={focus} leaves={leaves} near={near} />;

// ---------------------------------------------------------------- HOOK: town life
const HOOK_WALK: Walk[] = [
  {who: TOWNS[0], a: [-14, 2.2], b: [14, 2.2], t0: -4, v: 1.1}, {who: TOWNS[4], a: [10, 1.5], b: [-14, 1.5], t0: -5, v: 1.0}, {who: TOWNS[6], a: [16, 2.0], b: [-10, 2.0], t0: -2, v: 0.9},
  {who: STUDENTS[0], a: [-16, 11.6], b: [14, 11.6], t0: -3, v: 1.3}, {who: STUDENTS[2], a: [-17, 11.9], b: [13, 11.9], t0: -3.3, v: 1.3}, {who: TOWNS[2], a: [18, 11.5], b: [-14, 11.5], t0: -6, v: 0.9},
];
// ---------------------------------------------------------------- RULE 1: whistle + the shadows on the wall
const L1: V3 = [-27, SW, 10.9];
const ry1 = (t: number) => t < 10.25 ? PI : t < 13.75 ? 0.15 : lerp(0.15, PI - 0.5, sm((t - 13.75) / 0.4));
const SH_WALK: Walk[] = [0, 1, 2].map((i) => ({who: [TOWNS[0], TOWNS[4], TOWNS[1]][i], a: [-40 - i * 2.2, 11.7 + (i % 2) * 0.25], b: [-6, 11.7 + (i % 2) * 0.25], t0: 2.8, v: 1.2}));   // at 10.3 s: x -31 - 2.2 i; the low sun throws their shadows 1.2 m to the right
// v2 (2026-12-04, "make the shadows realistic"): no more 2D puppets. The low dusk sun (from the lake, dir (7,-3.2,9)) throws REAL
// soft shadows of an invisible copy of each walker (ShadowOnly) onto the sidewalk and the shop wall; the walkers themselves cast
// none here, so each person has exactly one shadow. Walking: the copy = the walker, so the shadow matches the body. Then the
// shadow stays behind, turns to face us (eyes), turns back and RUNS to catch its owner, and joins it again.
// v2b: the sun leaves the sidewalk in shade at dusk, so the throw comes from the streetlamps ACROSS the road (lake side, z 0.4):
// a warm shadow-casting DIRECTIONAL light along the lamp ray (spot shadows do not work with the premium shaders; 12 m away the
// lamp's rays are nearly parallel). Its shadow camera sees layer 0 (awnings, posts) + layer 5 (the ShadowOnly bodies).
// The shops are shut for the night (Shutters): a matte surface, so the shadows read.
const LAMP_X: V3 = [-36, 3.45, 0.62], LAMP_AIM: V3 = [-30, 2.1, WALL_Z];   // a flat throw (10 % down): heads land below the awnings' own shadow
const LampThrow: React.FC<{k?: number}> = ({k = 1}) => {
  const dl = React.useMemo(() => { const l = new THREE.DirectionalLight('#ffcf8e', 1); const d = new THREE.Vector3(LAMP_X[0] - LAMP_AIM[0], LAMP_X[1] - LAMP_AIM[1], LAMP_X[2] - LAMP_AIM[2]).normalize();
    l.position.set(LAMP_AIM[0] + d.x * 20, LAMP_AIM[1] + d.y * 20, LAMP_AIM[2] + d.z * 20); l.target.position.set(...LAMP_AIM);
    l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; l.shadow.radius = 4;
    Object.assign(l.shadow.camera, {left: -11, right: 11, top: 5, bottom: -5, near: 2, far: 40}); l.shadow.camera.updateProjectionMatrix(); l.shadow.camera.layers.enable(5); return l; }, []);
  dl.intensity = 3.8 * k;
  return <><primitive object={dl} /><primitive object={dl.target} /></>;
};
/** where a point's lamp shadow lands on the shop wall (along the LampThrow ray) */
const onWall = (h: V3, dz = -0.025): V3 => { const zw = WALL_Z - dz, d = [LAMP_AIM[0] - LAMP_X[0], LAMP_AIM[1] - LAMP_X[1], LAMP_AIM[2] - LAMP_X[2]], u = (zw - h[2]) / d[2]; return [h[0] + d[0] * u, h[1] + d[1] * u, zw]; };
const shadowBody = (i: number, t: number): {c: RobloxP; face: number; eyes: number} => {
  const w = {...SH_WALK[i], y: SW}, stop = 11.49 + i * 0.08, away = 12.93 + i * 0.06, real = walker(w, t);
  if (t < stop) return {c: real, face: 0, eyes: 0};
  const P0 = walker(w, stop), face = sm((t - stop - 0.1) / 0.35) * (1 - sm((t - away) / 0.25)), run = Math.max(0, t - away - 0.3), xr = P0.p[0] + run * 3.4;
  if (run > 0 && xr >= real.p[0]) return {c: real, face: 0, eyes: 0};   // caught up: one body, one shadow again
  const eyes = t < away ? sm((t - stop - 0.3) / 0.2) : 1 - sm((t - away) / 0.12);
  return {c: {...P0, p: [xr, SW, P0.p[2]], ry: lerp(P0.ry, PI, face), walk: P0.walk! + run * 3.4 / 0.95, stepLen: run > 0 ? 0.95 : 0.5, stride: run > 0 ? 1.45 : 0, run: run > 0 ? 1 : 0, nod: -0.06 * face}, face, eyes};
};
const R1_SHOPS = autShops().filter((S) => S.x > -50 && S.x < -12);
const Shadows: React.FC<{t: number}> = ({t}) => <><LampThrow /><Shutters shops={R1_SHOPS} />{SH_WALK.map((_, i) => { const s = shadowBody(i, t), h = robloxPoint(s.c, 'head');
  return <React.Fragment key={i}><ShadowOnly c={s.c} /><WallEyes p={onWall([h[0], h[1] + 0.03, h[2]])} ry={PI} s={1.14} k={s.eyes * s.face} /></React.Fragment>; })}</>;
// ---------------------------------------------------------------- RULE 2: the crack
const cx = CRACK[0], cz = CRACK[2];
const openAt = (t: number) => sm((t - 20.71) / 0.45) * (1 - sm((t - 22.95) / 0.35));
const leo2x = (t: number) => t < 19.85 ? Math.min(cx - 0.7, cx - 3.0 + Math.max(0, t - 16.6) * 1.0) : cx - 0.7 - 1.6 * sm((t - 19.85) / 0.9);
const onSlab = (x: number) => SW + 0.07 * sm((x - (cx - 1.38)) / 0.12);
const leo2 = (t: number): RobloxP => { const x = leo2x(t), moving = t < 18.9 || (t > 19.85 && t < 20.8);
  return leo([x, onSlab(x), cz], PI / 2, t, {walk: x / 0.5, stepLen: 0.5, stride: moving ? 1 : 0, expr: t < 19.25 ? 'smile' : t < 20.6 ? 'worried' : 'scared',
    nod: t > 19.25 && t < 20.4 ? 0.35 : t > 23.9 ? 0.22 : 0.05, look: 0}); };
const KIDS2: Walk[] = STUDENTS.map((who, i) => ({who, a: [cx - 5.5 - i * 1.1, 11.55 + (i % 2) * 0.4], b: [cx + 16, 11.55 + (i % 2) * 0.4], t0: 13.1 + i * 0.15, v: 1.3, expr: 'worried' as const}));
const hop = (r: RobloxP): RobloxP => { const x = r.p[0], k = cl((x - (cx - 1.7)) / 3.4); return {...r, p: [x, SW + (k > 0 && k < 1 ? 0.42 * Math.sin(k * PI) : 0), r.p[2]]}; };
// ---------------------------------------------------------------- RULE 3: the pier, the red door, the kids
const doorOpen = (t: number) => sm((t - 28.2) / 0.7) * 0.85;
const leo3 = (t: number): RobloxP => { const z0 = -38.15, d = cl((t - 24.85) * 1.3, 0, z0 - LEO_DOOR[2]), z = z0 - d, moving = d < z0 - LEO_DOOR[2] - 0.01;
  const kb = doorKnob(DOOR, doorOpen(t)), k = sm((t - 27.95) / 0.3) * (1 - sm((doorOpen(t) - 0.25) / 0.2));
  return leo([LEO_DOOR[0], PIER, z], PI, t, {walk: d / 0.5, stepLen: 0.5, stride: moving ? sm((z0 - LEO_DOOR[2] - d) / 0.45) : 0, expr: t > 28.4 ? 'worried' : 'neutral',
    hands: k > 0.01 ? {r: kb, kr: k, space: 'world'} : undefined}); };
const BH_KIDS = (() => { const pool = [...SCHOOL_KIDS, ...STUDENTS, ...LOST_KIDS.slice(0, 6)], o: {who: string; p: V3}[] = []; let k = 0;
  for (let row = 0; row < 4; row++) for (let i = 0; i < (row % 2 ? 5 : 4); i++) o.push({who: pool[k++ % pool.length], p: [DOOR[0] + (i - (row % 2 ? 2 : 1.5)) * 0.82, 0.385, DOOR[2] - 0.95 - row * 0.9]});
  return o; })();
const BoathouseKids: React.FC<{t: number; rows?: number}> = ({t, rows = 4}) => <Folk c={BH_KIDS.filter((q) => q.p[2] < DOOR[2] - 0.95 - (4 - rows) * 0.9 + 0.01).map((q, i): RobloxP =>
  ({who: q.who, p: q.p, ry: 0, expr: 'trance', t: t + i * 0.7, blink: false, nod: -0.05}))} />;
const HALL_KIDS = (() => { const pool = [...SCHOOL_KIDS, ...STUDENTS, ...LOST_KIDS.slice(4, 18)], o: {who: string; p: V3}[] = []; let k = 0;
  for (let row = 0; row < 4; row++) for (let i = 0; i < 7; i++) { if (row === 0 && i === 3) { o.push({who: WAVE_GIRL, p: [KH[0], 0, KH[2] - 1.5]}); continue; }
    o.push({who: pool[k++ % pool.length], p: [KH[0] + (i - 3) * 0.95 + (row % 2) * 0.47, 0, KH[2] - 1.5 - row * 1.25]}); }
  return o; })();
const Hall: React.FC<{t: number; girl?: {wave: number; expr: RobloxP['expr']; tilt?: number}}> = ({t, girl}) => <>
  <KidsHall p={KH} />
  <Folk c={HALL_KIDS.map((q, i): RobloxP => q.who === WAVE_GIRL && girl ? {who: q.who, p: q.p, ry: 0, expr: girl.expr, t, blink: true, wave: girl.wave, waveT: t * 0.8, tilt: girl.tilt ?? 0}
    : {who: q.who, p: q.p, ry: 0, expr: 'trance', t: t + i * 0.6, blink: false})} />
  <pointLight position={[KH[0], 2.6, KH[2] + 3.5]} intensity={60} distance={30} decay={1.5} color="#d8b090" />
  <pointLight position={[KH[0] - 3, 3.2, KH[2] - 2]} intensity={4} distance={9} decay={1.6} color="#8a98c8" />
  {[8, 16, 26].map((d) => <pointLight key={d} position={[KH[0], 4.5, KH[2] - d]} intensity={10} distance={16} decay={1.4} color="#9aa6c8" />)}
</>;
// ---------------------------------------------------------------- RULE 4: the ice cream truck
const truckD = (t: number) => { const u = t - 35.45; let d = u < 5.4 ? 3.2 * u : u < 6.4 ? 17.28 + 3.2 * (u - 5.4) - 1.6 * (u - 5.4) ** 2 : 18.88; if (t > 44.8) d += 1.4 * (t - 44.8) ** 2; return d; };
const truckX = (t: number) => -4 - truckD(t);
const Truck: React.FC<{t: number}> = ({t}) => <IceCreamTruck t={{p: [truckX(t), 0, TRUCK_Z], ry: PI, wheelRot: truckD(t) / 0.45, driver: true, lights: 0}} />;
const GROUND = [-12.5, -15.2, -17.0, -19.5, -21.8, -24.2].map((x, i) => ({who: [TOWNS[3], TOWNS[5], TOWNS[1], TOWNS[0], TOWNS[4], TOWNS[6]][i], p: [x, SW, 11.6 + (i % 2) * 0.3] as V3}));
const Lookers: React.FC<{t: number}> = ({t}) => <Folk c={GROUND.map((q, i): RobloxP => ({who: q.who, p: q.p, ry: PI + (i % 2 ? 0.25 : -0.2), expr: 'worried', t: t + i, blink: true, nod: 0.62, look: 0}))} />;
const leo4 = (t: number): RobloxP => { const tp: V3 = [truckX(t), 1.6, TRUCK_Z], man = t > 41.62;
  return leo(LEO4, PI, t, {expr: t > 42.6 ? 'scared' : 'neutral', look: lookTo(LEO4, PI, man ? ICE_P : tp, 1.1), nod: t > 40.45 ? -0.08 : 0.2}); };
const iceMan = (t: number): RobloxP => { const ry = Math.atan2(LEO4[0] - ICE_P[0], LEO4[2] - ICE_P[2]);
  return {who: ICE_MAN, p: ICE_P, ry, t, blink: false, expr: 'grin', look: lerp(-1.0, 0, sm((t - 41.85) / 0.7)), talk: talkAt(t, 42.8, 44.59)}; };
// ---------------------------------------------------------------- MOM: the kitchen
const KX = ROOM_P[0], KZ = ROOM_P[2];
const MOM_SEAT: V3 = [KX - 1.2, 0, KZ + 0.9];
const PHOTO: V3 = [TABLE[0] - 0.4, TABLE[1], TABLE[2] - 0.12];
const LEO_K: V3 = [KX + 0.95, 0, KZ + 1.95];
const Kitchen: React.FC<{t: number}> = ({t}) => { const reach = sm((t - 48.45) / 0.6);
  const mom = sitOn(MOM6, MOM_SEAT[0], MOM_SEAT[2], 0.46, PI / 2, {expr: 'sad', t, nod: 0.28, look: -0.05,
    hands: reach > 0.01 ? {l: [PHOTO[0] + 0.02, PHOTO[1] + 0.12, PHOTO[2] + 0.04], kl: reach, space: 'world'} : undefined});
  const ryL = Math.atan2(MOM_SEAT[0] - LEO_K[0], MOM_SEAT[2] - LEO_K[2]);
  return <><Bedroom r={{kind: 'kitchen', p: ROOM_P, night: true, noBell: true, clear: [[-1.0, 0.95, 0.35, 1.45]]}} /><PhotoFrame p={PHOTO} ry={-PI / 8} s={1.15} />
    <Folk c={[mom, leo(LEO_K, ryL, t, {expr: 'worried', wave: sm((t - 47.1) / 0.25) * (1 - sm((t - 48.2) / 0.3)), waveT: t, look: 0})]} />
    <pointLight position={[KX - 0.4, 1.9, KZ + 1.6]} intensity={2.4} distance={4.5} decay={1.6} color="#ffd2a0" /></>; };
// ---------------------------------------------------------------- RULE 5: the square at night
const CROWD: Walk[] = (() => { const o: Walk[] = []; const lanes = [15.0, 16.6, 28.0, 29.8, 31.5, 33.2], who = [...TOWNS, ...TOWNS.slice(1), ...STUDENTS];
  lanes.forEach((z, i) => { const dir = i % 2 ? -1 : 1; o.push({who: who[i % who.length], a: [-13.5 * dir, z], b: [13.5 * dir, z], t0: 49.2 - i * 2.3, v: 1.15 + (i % 3) * 0.1});
    o.push({who: who[(i + 6) % who.length], a: [-13.5 * dir + dir * 0.0, z + 0.6], b: [13.5 * dir, z + 0.6], t0: 56.4 - i * 1.7, v: 1.2 + (i % 2) * 0.1}); });
  for (const [k, x] of [-5, 5, -8.5, 8.5, -11].entries()) o.push({who: who[(k + 3) % who.length], a: [x, k % 2 ? 37 : 13.6], b: [x, k % 2 ? 13.6 : 37], t0: 47.5 + k * 1.9, v: 1.1 + (k % 3) * 0.1});
  return o.map((w) => ({...w, y: 0.05})); })();
const THROUGH: Walk = {who: TOWNS[3], a: [0, 15.5], b: [0, 21.1], t0: 57.94, v: 1.3, y: SQ};
const leo5 = (t: number): RobloxP => {
  const d = cl((t - 52.6) * 1.6, 0, LEO5[2] - 14.2), z = 14.2 + d, moving = d < LEO5[2] - 14.2 - 0.01, ry = moving ? 0 : lerp(0, PI, sm((t - 55.65) / 0.45));
  const scream = talkAt(t, 57.06, 58.54), flinch = sm((t - 61.0) / 0.15) * (1 - sm((t - 61.6) / 0.3)), hands = sm((t - 62.0) / 0.4);
  return leo([0, SQ, z], ry, t, {walk: d / 0.5, stepLen: 0.5, stride: moving ? 1 : 0, expr: t > 60.9 ? 'scared' : t > 55.9 ? 'angry' : 'neutral',
    talk: scream ? 0.75 + 0.25 * scream : 0, nod: t > 62 ? 0.3 * hands : t > 57.0 && t < 58.6 ? -0.12 : 0, look: flinch * 0.4,
    hands: hands > 0.01 ? {l: [0.16, 0.82, 0.36], r: [-0.16, 0.82, 0.36], k: hands} : t > 55.9 && t < 58.6 ? {l: [0.3, 0.75, 0.05], r: [-0.3, 0.75, 0.05], k: 0.8} : undefined}); };
const Square: React.FC<{t: number; through?: boolean}> = ({t, through = true}) => <><Night t={t} focus={[0, 0, 22]} near={26} />
  <Folk c={[...CROWD.map((w) => walker(w, t)), ...(through ? [walker(THROUGH, t)] : []), leo5(t)]} /></>;
// ---------------------------------------------------------------- TWIST: the lamp + the poster
const L_T: V3 = [-35.0, SW, 11.7], L_P: V3 = [-36.8, SW, 10.1];
const LampShadow: React.FC = () => { const sp = React.useMemo(() => { const s = new THREE.SpotLight('#ffd9a0', 60, 14, 0.9, 0.5, 1.4); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -0.0004;
  s.position.set(LAMP_T[0], LAMP_T[1] - 0.3, LAMP_T[2] + 0.25); s.target.position.set(LAMP_T[0] + 0.5, 0, LAMP_T[2] + 0.9); return s; }, []);
  return <><primitive object={sp} /><primitive object={sp.target} /></>; };
const LeoPost: React.FC<{t: number}> = ({t}) => <Poster k={LEO_KID} p={POSTER_T} ry={PI} t={t} wind={0.45} />;

// ================================================================ the set
export const SetBefore: React.FC<P> = ({f}) => {
  const sh = shotAt(f), t = f / 30, n = sh.name, lt = t - R0(n);
  switch (n) {
    // ---------------------------------------------------------- HOOK
    case 'h_town': return <><Golden t={t} focus={[0, 0, 8]} /><Folk c={HOOK_WALK.map((w) => walker({...w, y: w.a[1] > 10 ? SW : PATH}, t))} /></>;
    case 'h_board': return <><Golden t={t} focus={BOARD} /><RulesBoard p={BOARD} ry={PI} /><Folk c={[walker({who: TOWNS[5], a: [-12, 3.6], b: [4, 3.6], t0: -0.5, v: 1.0, y: PATH}, t)]} /></>;
    case 'h_posters': return <><Golden t={t} focus={PWALL} leaves={1.3} /><PosterWall p={PWALL} ry={PI} t={t} /></>;
    case 'h_vanish': { const tv = R0(n) + 0.55, k = 1 - sm((t - tv) / 0.12), who: RobloxP = {who: STUDENTS[1], p: [0, 0, 0], ry: PI - 0.3, t, blink: true, expr: lt < 0.4 ? 'smile' : 'scared', look: Math.sin(t * 2) * 0.3};
      return <><Golden t={t} focus={[-20, 0, 11]} leaves={1.4} />{k > 0.001 && <group position={[-20, SW, 11.6]} scale={[k, 0.2 + 0.8 * k, k]}><Roblox c={who} /></group>}
        <Glow p={[-20, 1.0, 11.6]} c="#ffe2b0" s={2.6 * sm((t - tv) / 0.1)} o={sm((t - tv) / 0.06) * (1 - sm((t - tv - 0.1) / 0.5))} />
        <Folk c={[walker({who: TOWNS[2], a: [-26, 11.9], b: [-10, 11.9], t0: 1.2, v: 1.0, y: SW}, t)]} /></>; }
    case 'h_leo': return <><Golden t={t} focus={[-2, 0, 2]} leaves={1.4} /><Folk c={[leo([-2, PATH, 2.0], PI, t, {expr: 'grin', talk: talkAt(t, 4.12, 5.28), look: 0})]} /></>;
    case 'h_walk': return <><Golden t={t} focus={[-19, 0, 11]} /><Folk c={[{...walker({who: LEO, a: [-13.2, 12.0], b: [-26, 12.0], t0: R0(n) - 0.6, v: 1.15, y: SW, expr: 'smile'}, t)},
      walker({who: TOWNS[6], a: [-28, 11.9], b: [-8, 11.9], t0: R0(n) - 1.2, v: 1.05, y: SW}, t)]} /></>;
    // ---------------------------------------------------------- RULE 1
    case 'r1_street': return <><Dusk t={t} focus={[-28, 0, 10]} /><Folk c={[leo(L1, PI * 0.85, t, {look: Math.sin(t * 1.6) * 0.5}),
      ...[0, 1, 2, 3].map((i) => walker({who: [TOWNS[2], TOWNS[3], TOWNS[6], STUDENTS[0]][i], a: [-40 + i * 3, 11.8 - (i % 2) * 0.5], b: [-14 + i * 2, 11.8 - (i % 2) * 0.5], t0: 3 + i * 0.6, v: 1.6, y: SW, expr: 'worried'}, t)),
      walker({who: TOWNS[5], a: [-22, 5.5], b: [-22, 10.3], t0: R0(n) - 0.5, v: 1.5, expr: 'worried'}, t)]} /></>;
    case 'r1_sun': { const on = (x: number, z: number) => sm((t - (R0(n) + 0.15 + Math.abs(x - 2) * 0.012 + (z > 5 ? 0.3 : 0))) / 0.08);
      return <><Town sky="dusk" t={t} lampOn={on} win={0.6} focus={[2, 0, 0]} leaves={0.5} /><Folk c={[leo([2, PATH, 0.0], PI, t, {look: 0.1, nod: -0.05})]} /></>; }
    case 'r1_whistle': { const c = leo(L1, PI, t, {expr: 'wow', look: -0.15 + Math.sin(t * 3) * 0.08, nod: -0.06}), h = robloxPoint(c, 'head');
      return <><Dusk t={t} focus={L1} /><Folk c={[c]} /><Notes p={[h[0] + 0.05, h[1] - 0.08, h[2] - 0.32]} t={t} k={sm((t - 9.55) / 0.2)} dir={1} /></>; }
    case 'r1_shadows': case 'r1_turn': case 'r1_leo': case 'r1_away': case 'r1_shrug': {
      const shrug = n === 'r1_shrug' ? sm((t - 14.2) / 0.35) * (1 - sm((t - 15.2) / 0.4)) : 0;
      const L = leo(L1, ry1(t), t, {expr: n === 'r1_shadows' ? 'neutral' : n === 'r1_shrug' ? 'sad' : 'scared', look: n === 'r1_shadows' ? 0.35 : 0, nod: n === 'r1_shrug' ? 0.2 : 0,
        arms: shrug > 0.01 ? {flex: 0.25, abd: 0.55, elbow: 1.7, twist: 0.5, k: shrug} : undefined});
      return <><Dusk t={t} focus={[-28, 0, 12]} /><Shadows t={t} /><Folk c={[L, ...SH_WALK.map((w) => ({...walker({...w, y: SW}, t), noShadow: true}))]} /></>; }
    // ---------------------------------------------------------- RULE 2
    case 'r2_crack': case 'r2_kids': case 'r2_step': case 'r2_shake': case 'r2_open': case 'r2_sniff': case 'r2_close': case 'r2_leo': {
      const shake = t > 19.25 && t < 19.95 ? 0.05 * Math.abs(Math.sin(t * 40)) : 0, open = Math.max(shake, openAt(t)), sniff = t > 21.91 && t < 22.9 ? 1 : 0;
      return <><Golden t={t} focus={CRACK} leaves={1.2} /><CrackMouth p={CRACK} open={open} sniff={sniff} t={t} />
        <Dust c={[cx, 0.4, cz]} rad={1.2} t={t} o={0.6 * openAt(t)} col="#c8b89a" />
        <Folk c={[leo2(t), ...KIDS2.map((w) => hop(walker({...w, y: SW}, t)))]} /></>; }
    // ---------------------------------------------------------- RULE 3
    case 'r3_pier': case 'r3_door': case 'r3_knob': case 'r3_kids1': case 'r3_leo': {
      const open = doorOpen(t), inside = open > 0.02;
      return <><Dusk t={t} focus={[DOOR[0], 0, -38]} leaves={0} /><RedDoor p={DOOR} open={open} />
        {inside && n !== 'r3_leo' && <BoathouseKids t={t} />}{inside && <pointLight position={[DOOR[0], 2.0, DOOR[2] - 0.6]} intensity={3.5 * open} distance={5} decay={1.6} color="#c0a890" />}
        <Folk c={[leo3(t)]} /></>; }
    case 'r3_kids2': case 'r3_still': return <Hall t={t} />;
    case 'r3_girl': return <Hall t={t} girl={{wave: sm((t - 32.35) / 0.3), expr: 'smile'}} />;
    case 'r3_girl2': return <Hall t={t} girl={{wave: 0.4 * (1 - sm((t - 34.6) / 0.4)), expr: 'smile', tilt: 0.22 * sm((t - 34.5) / 0.5)}} />;
    // ---------------------------------------------------------- RULE 4
    case 'r4_truck': case 'r4_wheels': case 'r4_ground': case 'r4_pass': case 'r4_look': case 'r4_man': case 'r4_talk': case 'r4_leo':
      return <><Golden t={t} focus={[-20, 0, 10]} leaves={0.8} /><Truck t={t} /><Lookers t={t} /><Folk c={[leo4(t), ...(t > 41.62 ? [iceMan(t)] : [])]} /></>;
    // ---------------------------------------------------------- MOM
    case 'm_house': return <><Night t={t} focus={[HOME.x, 0, 31]} leaves={0.3} />
      <Folk c={[walker({who: LEO, a: [HOME.x, 29.6], b: [HOME.x, 32.0], t0: R0(n) - 0.1, v: 1.0, y: 0.05, expr: 'neutral'}, t)]} />
      <pointLight position={[HOME.x, 2.6, 33.2]} intensity={6} distance={7} decay={1.6} color="#ffc98a" /></>;
    case 'm_table': case 'm_photo': case 'm_mom': return <Kitchen t={t} />;
    // ---------------------------------------------------------- RULE 5
    case 'r5_square': case 'r5_crowd': case 'r5_stand': case 'r5_inhale': case 'r5_name': case 'r5_wide': case 'r5_nobody': case 'r5_through': case 'r5_leo': return <Square t={t} />;
    // ---------------------------------------------------------- TWIST
    case 't_walk': return <><Night t={t} focus={[-34, 0, 11]} /><LampShadow /><LeoPost t={t} />
      <Folk c={[walker({who: LEO, a: [-32.6, 11.6], b: [L_T[0], L_T[2]], t0: R0(n), v: 1.15, y: SW, expr: 'sad', nod: 0.1}, t)]} /></>;
    case 't_lamp': return <><Night t={t} focus={[-35, 0, 11]} /><LampShadow /><LeoPost t={t} />
      <Folk c={[leo(L_T, PI - 0.4, t, {expr: 'sad', nod: 0.3}), walker({who: TOWNS[4], a: [-30.5, 11.15], b: [-42, 11.15], t0: R0(n) - 0.2, v: 1.25, y: SW}, t),
        walker({who: TOWNS[2], a: [-41, 12.3], b: [-29, 12.3], t0: R0(n) - 0.4, v: 1.1, y: SW}, t)]} /></>;
    case 't_poster': case 't_1995': case 't_hands': { const turn = n === 't_hands' ? sm((t - 68.85) / 0.5) : 0, hands = n === 't_hands' ? sm((t - 69.3) / 0.45) : 0;
      return <><Night t={t} focus={[-36, 0, 10.5]} /><LampShadow /><LeoPost t={t} />
        <Folk c={[leo(L_P, lerp(0.86, PI - 0.35, turn), t, {expr: 'sad', nod: 0.1 + 0.2 * hands, hands: hands > 0.01 ? {l: [0.16, 0.82, 0.36], r: [-0.16, 0.82, 0.36], k: hands} : undefined})]} /></>; }
    // ---------------------------------------------------------- END
    case 'e_pier': case 'e_look': { const turn = sm((t - 72.0) / 0.6), open = 0.28 * sm((t - 73.5) / 1.0);
      return <><Night t={t} focus={[DOOR[0], 0, -40]} leaves={0} /><RedDoor p={DOOR} open={open} />
        <Folk c={[leo(LEO_DOOR, lerp(PI, 0, turn), t, {expr: t > 73.3 ? 'smile' : 'neutral', talk: Math.max(talkAt(t, 72.06, 73.08), talkNew(t, 73.46, 74.52)), blink: t < 72.6})]} />
        <pointLight position={[LEO_DOOR[0] + 0.6, 1.9, LEO_DOOR[2] + 1.3]} intensity={1.2 + 2.2 * turn} distance={4} decay={1.6} color="#b9c6e6" />
        <pointLight position={[DOOR[0] + 1.6, 3.0, -28]} intensity={14} distance={20} decay={1.4} color="#ffcf88" /><pointLight position={[DOOR[0] - 1.2, 2.4, -38.5]} intensity={5} distance={8} decay={1.6} color="#a8b8e0" /></>; }
  }
  return null;
};

/** fade to black at the very end */
export const SetAfter: React.FC<P> = ({f, cam}) => {
  const t = f / 30, k = sm((t - 74.6) / 0.9);
  const m = React.useMemo(() => new THREE.MeshBasicMaterial({color: '#000000', transparent: true, opacity: 0, depthTest: false, depthWrite: false, side: THREE.BackSide, fog: false}), []);
  m.opacity = k; if (k <= 0) return null;
  return <mesh position={[cam.x, cam.y, cam.z]} material={m} renderOrder={999}><sphereGeometry args={[0.5, 16, 12]} /></mesh>;
};

// ================================================================ HUD: RULE n/5, BROKEN, the five crossed boxes
const RULES: {n: number; a: number; b: number; x: number; txt: string}[] = [
  {n: 1, a: 6.56, b: 15.85, x: 9.58, txt: 'NEVER WHISTLE AFTER DARK'}, {n: 2, a: 15.92, b: 24.85, x: 18.32, txt: "DON'T STEP ON THE CRACKS"},
  {n: 3, a: 24.88, b: 35.45, x: 28.2, txt: 'NEVER OPEN THE RED DOOR'}, {n: 4, a: 35.5, b: 46.05, x: 40.57, txt: "DON'T LOOK AT THE ICE CREAM MAN"},
  {n: 5, a: 50.61, b: 63.0, x: 57.06, txt: 'NEVER SAY YOUR REAL NAME'}];
const FONT = '"Archivo Black", Impact, sans-serif';
const Box: React.FC<{s: number; i: number; x: number; k: number; cross: number}> = ({s, i, x, k, cross}) => <div style={{position: 'absolute', left: x, top: 0, width: 110 * s, height: 110 * s,
  transform: `scale(${0.4 + 0.6 * k})`, opacity: k, border: `${6 * s}px solid #fff`, borderRadius: 14 * s, background: 'rgba(10,10,14,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontFamily: FONT, fontSize: 62 * s, color: '#fff', textShadow: '0 3px 8px rgba(0,0,0,.6)'}}>{i + 1}
  {cross > 0 && <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120 * s, color: '#e3202a', transform: `scale(${1.6 - 0.6 * cross})`, opacity: cross,
    textShadow: '0 3px 10px rgba(0,0,0,.7)'}}>✕</div>}</div>;
export const HUD: React.FC<{f: number; width: number; height: number}> = ({f, width, height}) => {
  const t = f / 30, s = width / 1080, top = height * 0.085;
  const r = RULES.find((q) => t >= q.a && t < q.b);
  const boxes = (k: (i: number) => number, cross: (i: number) => number) => <div style={{position: 'absolute', top, left: 0, width, height: 130 * s}}>
    {[0, 1, 2, 3, 4].map((i) => <Box key={i} s={s} i={i} x={width / 2 - 2.5 * 130 * s + i * 130 * s + 10 * s} k={k(i)} cross={cross(i)} />)}</div>;
  if (t >= 0.95 && t < 2.1) return boxes((i) => sm((t - 1.02 - i * 0.09) / 0.12) * (1 - sm((t - 1.95) / 0.15)), () => 0);
  if (t >= 63.05 && t < 66.0) return boxes((i) => sm((t - 63.1 - i * 0.08) / 0.12) * (1 - sm((t - 65.7) / 0.25)), (i) => sm((t - 63.6 - i * 0.16) / 0.1));
  if (!r) return null;
  const k = sm((t - r.a) / 0.18) * (1 - sm((t - r.b + 0.25) / 0.25)), bk = sm((t - r.x) / 0.14);
  return <div style={{position: 'absolute', top, left: 0, width, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: k, transform: `scale(${0.85 + 0.15 * k})`}}>
    <div style={{position: 'relative', fontFamily: FONT, fontSize: 96 * s, lineHeight: 1, color: '#fff', WebkitTextStroke: `${3 * s}px #111`, textShadow: '0 4px 14px rgba(0,0,0,.7)', letterSpacing: 2 * s}}>
      RULE {r.n}<span style={{fontSize: 56 * s, opacity: 0.85}}>/5</span>
      {bk > 0 && <div style={{position: 'absolute', left: '100%', top: '45%', transform: `translate(8%,-50%) rotate(-12deg) scale(${1.7 - 0.7 * bk})`, opacity: bk, padding: `${4 * s}px ${18 * s}px`,
        border: `${6 * s}px solid #e3202a`, borderRadius: 10 * s, color: '#e3202a', fontSize: 54 * s, WebkitTextStroke: '0px', background: 'rgba(255,255,255,0.88)', whiteSpace: 'nowrap', textShadow: 'none'}}>BROKEN</div>}
    </div>
    <div style={{marginTop: 14 * s, padding: `${8 * s}px ${22 * s}px`, borderRadius: 12 * s, background: 'rgba(10,10,14,0.6)', fontFamily: FONT, fontSize: 38 * s, color: '#fff', letterSpacing: 1 * s,
      textDecoration: bk > 0.5 ? 'line-through' : 'none', textDecorationColor: '#e3202a', textDecorationThickness: 5 * s}}>{r.txt}</div>
  </div>;
};
