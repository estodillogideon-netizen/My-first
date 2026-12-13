// 16 THE GLASS TOWN v1 (2026-12-13) - Clearwater, a summer town on a glass floor over the deep sea. Old Gray swims under it.
// One set per beat; the drone camera (takes.ts CAMPATH) flies through them.
import React from 'react';
import * as THREE from 'three';
import {X, type Tod} from '../../engine/look/look';
import {GlassFloor, GlassTown, Islands, SummerSky, Motes, Blob, GLASS_U, type V3} from '../../engine/kits/glasstown/town';
import {Torch, Ball, BowlingBall, Party, PartyHat, SkyGlass, Knocker, skyPanel} from '../../engine/kits/glasstown/props';
import {SkyThing} from '../../engine/kits/glasstown/monster';
import {SeaFloor, SeaLife, Fish, Jellies, Shafts, Plankton, SCHOOLS, type School, type Jelly} from '../../engine/kits/glasstown/sea';
import {OldGray} from '../../engine/kits/glasstown/gray';
import {Kitchen, Skateboard, Spoon, TABLE, TABLE_H, kAt, KITCHEN} from '../../engine/kits/glasstown/home';
import {UW, UnderwaterPatch} from '../../engine/kits/glasstown/water';
import {Roblox, robloxPoint, sitHeight, registerLook, lookOf, type RobloxP} from '../../engine/chars/roblox';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {FOLK, KIDS, PIP, ME, OKAFOR, LU, MOM, DAD} from './cast';
import {SHOT_REAL as R} from './timeline';
import {ENV, SHP} from './lips';
import {darkAt} from './look';
import * as Q from './places';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'glass/voice_v2.wav', bed: null};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const PI = Math.PI;
/** lip sync from the voice (lips.ts, 100 Hz): talk 0..1 + mouth shape */
export const lip = (t: number): {talk: number; mouthShape?: 'o' | 'e' | 'm'} => { const i = Math.max(0, Math.min(ENV.length - 1, Math.round(t * 100))), v = (ENV.charCodeAt(i) - 48) / 40;
  let sh = '.'; for (let k = i; k >= 0 && k > i - 40; k--) if (SHP[k] !== '.') { sh = SHP[k]; break; }
  return {talk: Math.max(0, Math.min(1, v)), mouthShape: sh === 'o' ? 'o' : sh === 'e' ? 'e' : sh === 'm' ? 'm' : undefined}; };
const face = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);

/** the sea + the town for a time of day (dark 0..1 = Old Gray's darkness) */
const World: React.FC<{t: number; cam: THREE.Vector3; dark?: number; schools?: School[]; jellies?: Jelly[]; town?: boolean}> = ({t, cam, dark = 0, schools = SCHOOLS, jellies, town = true}) => {
  UW.uwTime.value = t; UW.uwDark.value = dark * 0.4;
  GLASS_U.crA.value.set(Q.CRACK[0], Q.CRACK[2], 44, Q.crackAt(t)); if (t < R.c_okafor || t >= R.c_important) { GLASS_U.crB.value.w = 0; GLASS_U.crHot.value = 0; }
  return <><UnderwaterPatch /><GlassFloor />{town && <GlassTown lamps={dark} rooms={0.3 + dark} />}<Islands /><SummerSky cam={cam} />
    <SeaFloor /><SeaLife /><Fish t={t} schools={schools} /><Jellies t={t} list={jellies} near={cam} range={140} glow={1 + dark * 1.2} /><Shafts t={t} cam={cam} op={X('noshaft') ? 0 : 0.07 * (1 - dark)} /><Plankton t={t} cam={cam} /></>;
};
/** townsfolk walking the sidewalks near the camera (stop = the time they all stop and look down) */
const Folk: React.FC<{t: number; cam: THREE.Vector3; near?: number; stop?: number; look?: number; skip?: number[]}> = ({t, cam, near = 70, stop = 0, look = 0, skip = []}) => <>{Q.WALKERS.map((w) => {
  if (skip.includes(w.i)) return null; const a = Q.walkerAt(w, t, stop); if (Math.abs(a.p[0] - cam.x) > near) return null;
  const halted = stop > 0 && t > stop + 0.6, c: RobloxP = {who: FOLK[w.i % FOLK.length], p: a.p, ry: a.ry, t, walk: a.walk, stepLen: 0.62, stride: halted ? 0 : 1, blink: true,
    expr: halted ? 'worried' : 'smile', nod: halted ? 0.55 * look : 0};
  return <group key={w.i}><Roblox c={c} /><Blob p={a.p} s={0.85} op={0.35} /></group>; })}</>;

/** shots with Old Gray under the town: only the fish far out */
const FAR = SCHOOLS.filter((q) => Math.abs(q.c[2]) > 50), NOJ: Jelly[] = [], NOFISH: School[] = [];
/** b_cereal: fish swim right under the kitchen floor */
const KITCHEN_FISH: School[] = [{kind: 'tang', n: 26, c: [0, 0, 0], rx: 0, rz: 0, speed: 0.4, spread: 0.9, seed: 31, line: [[KITCHEN[0] - 6, -1.3, KITCHEN[2] + 0.8], [KITCHEN[0] + 6, -1.45, KITCHEN[2] + 0.8], R.b_cereal - 1.06]},
  {kind: 'sardine', n: 160, c: [0, 0, 0], rx: 0, rz: 0, speed: 0.35, spread: 1.4, seed: 32, line: [[KITCHEN[0] + 10, -2.4, KITCHEN[2] + 1.6], [KITCHEN[0] - 10, -2.2, KITCHEN[2] + 0.2], R.b_cereal - 2.24]},
  {kind: 'snapper', n: 16, c: [KITCHEN[0], -6, KITCHEN[2]], rx: 9, rz: 5, speed: 0.12, spread: 3, seed: 33}];
/** b_skate: big jellies under the road */
const SKATE_JELLY: Jelly[] = [{p: [-33, -2.6, -2.4], s: 1.9, col: '#ff8ad8', seed: 101}, {p: [-27, -3.4, 0.8], s: 2.2, col: '#8ae8ff', seed: 102}, {p: [-21, -2.4, -3.6], s: 1.6, col: '#c8a0ff', seed: 103},
  {p: [-38, -4.2, 1.6], s: 2.0, col: '#a0ffd8', seed: 104}, {p: [-15, -3.0, -0.6], s: 1.8, col: '#ffb0a0', seed: 105}, {p: [-9, -4.5, -2.5], s: 2.3, col: '#8ae8ff', seed: 106}];


/** lying on the belly on the glass. p = hip point on the floor, ry = the way the head points; c in the character's own (standing) frame */
const LIFT = 0.17;
const Prone: React.FC<{p: V3; ry: number; c: Omit<RobloxP, 'p' | 'ry'>}> = ({p, ry, c}) => <group position={[p[0], LIFT, p[2]]} rotation={[0, ry, 0]}><group rotation={[PI / 2, 0, 0]}>
  <Roblox c={{...c, p: [0, 0, 0], ry: 0} as RobloxP} /></group></group>;
/** a point in a Prone character's own frame -> world */
const proneW = (p: V3, ry: number, v: V3): V3 => { const x = v[0], y = -v[2], z = v[1], c = Math.cos(ry), s = Math.sin(ry); return [p[0] + x * c + z * s, LIFT + y, p[2] - x * s + z * c]; };
/** the head height (character frame) of a look, for prone hand targets */
const headY = (who: RobloxP['who']) => robloxPoint({who, p: [0, 0, 0], ry: 0} as RobloxP, 'head', 'local')[1];
/** the noon crowd by the school: they walk to their spots and stop at S (then face fx / look down) */
const Crowd: React.FC<{t: number; S: number; down?: number; ears?: number; face?: V3 | null; talk?: number; skip?: number[]; worried?: boolean}> = ({t, S, down = 0, ears = 0, face: fc = null, talk = 0, skip = [], worried = true}) => <>{Q.CROWD.map((q, i) => {
  if (skip.includes(i)) return null; const dir = Math.sin(q.ry) >= 0 ? 1 : -1, v = 1.15 + 0.1 * (i % 3), back = v * Math.max(0, S - t), p: V3 = [q.p[0] - dir * back, 0, q.p[2]];
  const stopped = t >= S, turn = fc ? Q.sm((t - S - 0.3) / 0.8) : 0, ry0 = q.ry, ry1 = fc ? face(p, fc) : ry0, ry = ry0 + (((ry1 - ry0 + 3 * PI) % (2 * PI)) - PI) * turn;
  const c: RobloxP = {who: FOLK[q.who % FOLK.length], p, ry, t: t + i * 0.7, walk: (p[0] - q.p[0]) * dir / 0.62 + 40, stepLen: 0.62, stride: stopped ? 0 : 1, blink: true, expr: stopped && worried ? 'worried' : 'smile',
    nod: stopped ? 0.5 * down : 0, look: stopped ? 0.25 * Math.sin(t * 0.6 + i * 2) * (1 - down) : 0, talk: talk > 0 ? lip(t).talk * talk : 0, hands: ears > 0 ? {l: 'ear', r: 'ear', k: ears} : undefined};
  return <group key={i}><Roblox c={c} /><Blob p={p} s={0.85} op={0.3} /></group>; })}</>;
/** the narrator standing (on the north sidewalk or at the crack) */
const meStand = (t: number, p: V3, ry: number, o: Partial<RobloxP> = {}): RobloxP => ({who: ME, p, ry, t, blink: true, expr: 'worried', ...o});
/** where the sky crack is: the camera's j_knock look ray hits the glass dome */
const SKY_C: V3 = [0, -300, 0], SKY_R = 1250;
const skyHit = (o: V3, l: V3): V3 => { const d = new THREE.Vector3(l[0] - o[0], l[1] - o[1], l[2] - o[2]).normalize(), oc = new THREE.Vector3(o[0] - SKY_C[0], o[1] - SKY_C[1], o[2] - SKY_C[2]);
  const b = oc.dot(d), c = oc.lengthSq() - SKY_R * SKY_R, k = -b + Math.sqrt(b * b - c); return [o[0] + d.x * k - SKY_C[0], o[1] + d.y * k - SKY_C[1], o[2] + d.z * k - SKY_C[2]]; };
const KNOCK_DIR = skyHit([-63, 1.2, 2.2], [-52, 600, -130]), KNOCK_PANEL = skyPanel(KNOCK_DIR);
/** Okafor's crack repair (c_okafor): lying on the sidewalk, head to -x, the torch on the crack in front of his face */
/** Pip on the north sidewalk beside me (f_, g_) */
const PIP_SW: V3 = [-63.6, 0, 5.0];
/** the birthday kids, without their own hats (the party hats go on) */
const PARTY_KIDS = [0, 1, 2, 3, 4].map((i) => { const k = KIDS[(i + 2) % KIDS.length]; return registerLook(k + '_party', {...lookOf(k), hat: undefined}) as typeof k; });
const OKA_P: V3 = [Q.OKA_CRACK[0] + 1.95, 0, Q.OKA_CRACK[2] + 0.05], OKA_RY = -PI / 2;

export const SetBefore: React.FC<P> = ({f, cam}) => {
  const t = f / 30, n = shotAt(f).name, T = R[n] ?? 0, dark = darkAt(t), g = Q.grayAt(n, t);
  const gray = g && <OldGray p={g.p} ry={g.ry} t={t} swim={g.swim} eye={g.eye} beat={g.beat} look={g.look ?? null} glow={dark * 1.6 * (1 + 0.8 * g.beat)} />;
  switch (n) {
    case 'a_town': return <><World t={t} cam={cam} /><Folk t={t} cam={cam} near={140} /></>;
    case 'a_huge': return <><World t={t} cam={cam} schools={FAR} jellies={NOJ} />{gray}<Folk t={t} cam={cam} /></>;
    case 'a_stop': return <><World t={t} cam={cam} dark={dark} schools={FAR} jellies={NOJ} />{gray}<Folk t={t} cam={cam} near={90} stop={T - 1} look={1} /></>;
    case 'b_see': return <><World t={t} cam={cam} /><Folk t={t} cam={cam} /></>;
    case 'b_cereal': { const seat = TABLE_H * 0 + 0.47, a = 4.4, sp: V3 = [TABLE[0] + Math.cos(a) * 0.86, seat - sitHeight(PIP), TABLE[2] + Math.sin(a) * 0.86];
      const bowl: V3 = [TABLE[0] - 0.2, TABLE_H + 0.07, TABLE[2] - 0.25], base: RobloxP = {who: PIP, p: sp, ry: face(sp, [TABLE[0], 0, TABLE[2]]), t, sit: 1, sitFix: true, expr: 'smile', blink: true, nod: 0.35};
      const mouth = robloxPoint(base, 'head'), cyc = ((t - T) / 1.6) % 1, up = Math.sin(Math.min(1, Math.max(0, (cyc - 0.25) / 0.5)) * PI), hand: V3 = Q.L3([bowl[0], bowl[1] + 0.06, bowl[2]], [mouth[0], mouth[1] - 0.08, mouth[2]], up * 0.85);
      const c: RobloxP = {...base, hands: {r: hand, k: 1, space: 'world'}, look: -0.1};
      return <><World t={t} cam={cam} schools={KITCHEN_FISH} town={false} /><Kitchen /><Roblox c={c} /><Spoon p={hand} ry={c.ry + 0.4} rx={-0.3 - up * 0.6} />
</>; }
    case 'b_skate': { const cols = ['#e84a3a', '#3a8ac8', '#f2c440'];
      return <><World t={t} cam={cam} jellies={SKATE_JELLY} /><Folk t={t} cam={cam} />
        {[0, 1, 2].map((k) => { const p = Q.skaterAt(k, t), bob = 0.02 * Math.sin(t * 5 + k), c: RobloxP = {who: KIDS[k % KIDS.length], p: [p[0], 0.115 + bob, p[2]], ry: PI, t, look: 0.55, expr: k === 1 ? 'laugh' : 'grin', blink: true,
          arms: {flex: 0.15, abd: 0.9 + 0.1 * Math.sin(t * 2 + k), elbow: 0.35, k: 1}, lean: 0.08};
          return <group key={k}><Skateboard p={[p[0], 0, p[2]]} ry={0} col={cols[k]} tilt={0.03 * Math.sin(t * 3 + k)} /><Roblox c={c} /><Blob p={p} s={1.0} op={0.4} /></group>; })}</>; }

    // ---------------------------------------------------------------- c: Okafor, the rules
    case 'c_okafor': { const hy = headY(OKAFOR), hand = proneW(OKA_P, OKA_RY, [-0.1, hy + 0.32, LIFT - 0.02]);
      GLASS_U.crB.value.set(Q.OKA_CRACK[0], Q.OKA_CRACK[2], 2.4, 0.5); GLASS_U.crHeal.value = 0.5 * Q.sm((t - T - 0.4) / 3.0); GLASS_U.crHot.value = 1;
      const c: Omit<RobloxP, 'p' | 'ry'> = {who: OKAFOR, t, blink: true, expr: 'neutral', nod: -0.75, hands: {r: [-0.1, hy + 0.3, LIFT - 0.03], l: [0.3, hy - 0.1, LIFT - 0.02], k: 1}};
      return <><World t={t} cam={cam} /><Folk t={t} cam={cam} near={45} /><Prone p={OKA_P} ry={OKA_RY} c={c} /><Torch p={[hand[0] - 0.05, 0.035, hand[2]]} dir={[-0.55, -1, 0.05]} t={t} /></>; }
    case 'c_important': { const op: V3 = [38.6, 0, 6.2], ok: RobloxP = {who: OKAFOR, p: op, ry: PI, t, blink: true, expr: 'smile', look: 0.3 * Math.sin((t - T) * 0.9), hands: {r: [-0.28, 1.05, 0.28], k: 1}};
      const hand = robloxPoint(ok, 'handR'), pass = [{x0: 33.2, dir: 1, z: 4.6, who: 4}, {x0: 44.6, dir: -1, z: 4.9, who: 9}].map((q, i) => { const x = q.x0 + q.dir * 1.25 * (t - T), pp: V3 = [x, 0, q.z];
        return <Roblox key={i} c={{who: FOLK[q.who], p: pp, ry: q.dir > 0 ? PI / 2 : -PI / 2, t, walk: (x - q.x0) * q.dir / 0.62, stepLen: 0.62, stride: 1, blink: true, expr: 'smile', look: q.dir * 0.9, wave: 0.9, waveT: t}} />; });
      return <><World t={t} cam={cam} /><Folk t={t} cam={cam} near={45} skip={[4, 9]} /><Roblox c={ok} /><Torch p={[hand[0], hand[1] + 0.12, hand[2]]} dir={[0, 1, 0.2]} t={t} on={0} />{pass}</>; }
    case 'c_heavy': return <><World t={t} cam={cam} /><Folk t={t} cam={cam} near={90} /></>;
    case 'c_bowl': { const bp: V3 = [52, 0, -9.0], boy: RobloxP = {who: KIDS[0], p: bp, ry: 0, t, blink: true, expr: 'sad', nod: 0.25, hands: {l: [0.1, 0.62, 0.26], r: [-0.1, 0.62, 0.26], k: 1}};
      const sh = robloxPoint(boy, 'chest'), dad: RobloxP = {who: DAD, p: [52.75, 0, -9.65], ry: -0.35, t, blink: true, expr: 'worried', nod: 0.35, look: 0.3 * Math.sin((t - T) * 9), hands: {r: [sh[0] + 0.12, sh[1] + 0.12, sh[2] - 0.05], k: 1, space: 'world'}};
      return <><World t={t} cam={cam} /><Folk t={t} cam={cam} near={40} /><Roblox c={boy} /><Roblox c={dad} /><BowlingBall p={[bp[0], 0.62, bp[2] + 0.33]} /><Blob p={bp} s={0.7} op={0.3} /></>; }
    case 'c_jump': { const gp: V3 = [26.1, 0.3 * (1 - Q.sm((t - T - 0.05) / 0.55)), -9.1], girl: RobloxP = {who: KIDS[1], p: gp, ry: 0.1, t, blink: true, expr: 'sad', arms: {flex: 0.2, abd: 0.5, elbow: 0.3, k: 1}};
      const ch = robloxPoint(girl, 'chest'), mom: RobloxP = {who: MOM, p: [26.0, 0, -9.85], ry: 0.05, t, blink: true, expr: 'worried', nod: 0.45, hands: {l: [ch[0] + 0.16, ch[1] + 0.08, ch[2] - 0.02], r: [ch[0] - 0.16, ch[1] + 0.08, ch[2] - 0.02], k: 1, space: 'world'}};
      return <><World t={t} cam={cam} /><Folk t={t} cam={cam} near={40} /><Roblox c={girl} /><Roblox c={mom} /><Blob p={[gp[0], 0, gp[2]]} s={0.7} op={0.3} /></>; }
    case 'c_birthday': { const tp: V3 = [13, 0, -9.4], kids: [V3, number][] = [[[12.05, 0, -10.3], 0], [[13.0, 0, -10.35], 0], [[13.95, 0, -10.3], 0], [[14.55, 0, -9.2], -PI / 2], [[11.45, 0, -9.3], PI / 2]];
      return <><World t={t} cam={cam} /><Folk t={t} cam={cam} near={40} /><Party p={tp} t={t} />
        {kids.map(([p, ry], i) => { const c: RobloxP = {who: PARTY_KIDS[i], p, ry, t: t + i, blink: true, expr: i % 2 ? 'smile' : 'neutral', arms: {flex: 0.25, abd: 0.12, elbow: 1.2, k: 0.8}, look: 0.15 * Math.sin(t * 0.7 + i)}, h = robloxPoint(c, 'head');
          return <group key={i}><Roblox c={c} /><PartyHat p={[h[0], h[1] + 0.17, h[2]]} col={['#e84a8a', '#4ab0f0', '#f0c840', '#70d080', '#c070f0'][i]} /><Blob p={p} s={0.7} op={0.3} /></group>; })}</>; }
    // ---------------------------------------------------------------- d: every day at noon
    case 'd_noon': return <><World t={t} cam={cam} schools={FAR} jellies={NOJ} />{gray}<Folk t={t} cam={cam} near={160} /></>;
    case 'd_dark': return <><World t={t} cam={cam} dark={dark} schools={FAR} jellies={NOJ} />{gray}<Folk t={t} cam={cam} near={90} stop={R.d_stops - 0.1} look={1} /><Crowd t={t} S={R.d_stops - 0.1} down={1} /></>;
    case 'd_stops': return <><World t={t} cam={cam} dark={dark} schools={FAR} jellies={NOJ} />{gray}<Folk t={t} cam={cam} near={60} stop={R.d_stops - 0.1} look={1} /><Crowd t={t} S={R.d_stops - 0.1} down={1} /></>;
    case 'd_lu': case 'd_hush': { const lp: V3 = [-13.75, 0, -9.0], hy = headY(LU), wh = n === 'd_hush';
      const c: Omit<RobloxP, 'p' | 'ry'> = {who: LU, t, blink: true, expr: wh ? 'worried' : 'neutral', look: -1.3, nod: 0.05, talk: wh ? lip(t).talk * 0.7 : 0, mouthShape: wh ? lip(t).mouthShape : undefined,
        hands: {l: [0.3, hy - 0.05, LIFT - 0.02], r: [-0.4, hy - 0.55, LIFT - 0.03], k: 1}};   // the near hand (camera side) down by her chest: her face stays clear
      return <><World t={t} cam={cam} dark={dark} schools={FAR} jellies={NOJ} />{gray}<Folk t={t} cam={cam} near={40} stop={R.d_stops - 0.1} look={1} /><Prone p={lp} ry={PI / 2} c={c} /></>; }
    // ---------------------------------------------------------------- e: Pip waves at it every night
    case 'e_pip': case 'e_wave': case 'e_friend': case 'e_scary': { const pp = kAt(-1.75, 0, -1.25), hy = headY(PIP), wv = n === 'e_wave' || n === 'e_friend' ? Q.sm((t - R.e_wave - 0.1) / 0.3) : 0;
      const c: Omit<RobloxP, 'p' | 'ry'> = {who: PIP, t, blink: true, expr: n === 'e_pip' ? 'neutral' : 'smile', nod: 0.15, look: 0.1 * Math.sin(t * 0.5),
        hands: {l: [0.3, hy - 0.08, LIFT - 0.02], r: wv > 0 ? [-0.34 + 0.1 * Math.sin(t * 8), hy + 0.12, LIFT - 0.02] : [-0.3, hy - 0.08, LIFT - 0.02], k: 1}};
      const me = meStand(t, kAt(-2.3, 0, 1.5), face(kAt(-2.3, 0, 1.5), pp), {nod: 0.55, expr: 'worried'});
      return <><World t={t} cam={cam} dark={dark} schools={NOFISH} jellies={NOJ} town={false} />{gray}<Kitchen light={0.55} night={1} /><Prone p={pp} ry={PI / 2} c={c} />{n === 'e_scary' && <Roblox c={me} />}</>; }
    // ---------------------------------------------------------------- f: yesterday at noon
    case 'f_noon': return <><World t={t} cam={cam} dark={dark} schools={FAR} jellies={NOJ} />{gray}<Folk t={t} cam={cam} near={160} stop={R.f_noon + 1.6} look={1} /></>;
    case 'f_stayed': return <><World t={t} cam={cam} dark={dark} schools={FAR} jellies={NOJ} />{gray}<Folk t={t} cam={cam} near={60} stop={R.f_noon + 1.6} look={1} /><Crowd t={t} S={R.f_noon + 1.6} down={0.6} /></>;
    case 'f_stopped': case 'f_school': return <><World t={t} cam={cam} dark={dark} schools={FAR} jellies={NOJ} />{gray}<Folk t={t} cam={cam} near={90} stop={R.f_noon + 1.6} look={1} /><Crowd t={t} S={R.f_noon + 1.6} down={0.6} /></>;
    case 'f_hum': case 'f_cracks': case 'f_parents': case 'f_said': case 'f_hungry': { const hum = n === 'f_hum' ? Q.sm((t - T - 0.2) / 0.5) : n === 'f_cracks' ? 1 - Q.sm((t - T - 0.8) / 0.8) : 0;
      const me = meStand(t, Q.ME_WALK, face(Q.ME_WALK, Q.CRACK), {hands: hum > 0 ? {l: 'ear', r: 'ear', k: hum} : undefined, nod: 0.35}), pip: RobloxP = {who: PIP, p: PIP_SW, ry: face(PIP_SW, Q.CRACK), t, blink: true, expr: 'worried', nod: 0.3, hands: hum > 0 ? {l: 'ear', r: 'ear', k: hum} : undefined};
      const pairs = n === 'f_parents' ? Q.PAIRS.map((q, i) => { const u = Q.sm((t - T - 0.05 - i * 0.15) / 1.1), ap = Q.L3(q.a, q.b, u), ry = face(q.a, q.b), side: V3 = [Math.cos(ry) * 0.55, 0, -Math.sin(ry) * 0.55], kp: V3 = [ap[0] + side[0] - Math.sin(ry) * 0.25, 0, ap[2] + side[2] - Math.cos(ry) * 0.25];
        const kid: RobloxP = {who: KIDS[q.kid % KIDS.length], p: kp, ry, t, walk: u * 6 / 0.4, stride: u > 0.02 && u < 0.98 ? 1.2 : 0, blink: true, expr: 'scared', look: -0.5};
        const kh = robloxPoint(kid, 'handR'), ad: RobloxP = {who: FOLK[q.adult], p: ap, ry, t, walk: u * 6 / 0.62, stepLen: 0.62, stride: u > 0.02 && u < 0.98 ? 1.3 : 0, blink: true, expr: 'scared', hands: {l: [kh[0], kh[1] + 0.02, kh[2]], kl: 1, space: 'world'}};
        return <group key={i}><Roblox c={ad} /><Roblox c={kid} /></group>; }) : null;
      return <><World t={t} cam={cam} dark={dark} schools={FAR} jellies={NOJ} />{gray}<Folk t={t} cam={cam} near={45} stop={R.f_noon + 1.6} look={1} />
        <Crowd t={t} S={R.f_noon + 1.6} down={n === 'f_said' || n === 'f_hungry' ? 0.3 : 0.6} ears={hum} face={Q.CRACK} talk={n === 'f_hungry' ? 0.8 : 0} />{n !== 'f_said' && n !== 'f_hungry' && <><Roblox c={me} /><Roblox c={pip} /></>}{pairs}</>; }
    // ---------------------------------------------------------------- g: Okafor at the crack
    case 'g_okafor': case 'g_strange': case 'g_below': { const ry = face(Q.OKA_AT, Q.CRACK), talk = n !== 'g_okafor' ? lip(t) : {talk: 0};
      const ok: RobloxP = {who: OKAFOR, p: Q.OKA_AT, ry, t, blink: true, expr: 'neutral', lean: n === 'g_okafor' ? 0.3 : 0.12, nod: n === 'g_strange' ? 0.2 : 0.55, talk: talk.talk, mouthShape: talk.mouthShape,
        hands: n === 'g_below' ? {r: [Q.OKA_AT[0] - 1.0, 0.75, Q.OKA_AT[2] - 0.9], k: Q.sm((t - T - 0.2) / 0.5), space: 'world'} : undefined};
      return <><World t={t} cam={cam} dark={dark} schools={FAR} jellies={NOJ} />{gray}<Folk t={t} cam={cam} near={45} stop={R.f_noon + 1.6} look={1} /><Crowd t={t} S={R.f_noon + 1.6} down={0.5} face={Q.CRACK} />
        <Roblox c={ok} /><Roblox c={meStand(t, Q.ME_WALK, face(Q.ME_WALK, Q.CRACK), {nod: 0.35})} /><Roblox c={{who: PIP, p: PIP_SW, ry: face(PIP_SW, Q.OKA_AT), t, blink: true, expr: 'worried'}} /></>; }
    // ---------------------------------------------------------------- h: Pip, the split, Old Gray rises
    case 'h_pip': case 'h_crack': case 'h_split': case 'h_rose': case 'h_up': case 'h_scream': case 'h_mouth': case 'h_pressed': case 'h_held': case 'h_stopped': {
      const r = Q.pipRun(t), b = Q.ballAt(t), scared = t > R.h_split + 0.1, after = t > R.h_stopped + 0.3;
      const pip: RobloxP = {who: PIP, p: r.p, ry: t > R.h_crack ? r.ry : r.ry, t, walk: r.walk, stride: r.run ? 1.4 : 0, run: r.run, blink: true, expr: scared ? (after ? 'worried' : 'scared') : 'grin', nod: t > R.h_crack - 0.2 ? 0.55 : 0,
        arms: scared ? {flex: 0.3, abd: 0.7, elbow: 0.4, k: Q.sm((t - R.h_split - 0.1) / 0.3)} : undefined};
      const scream = n === 'h_scream', me = meStand(t, Q.ME_WALK, face(Q.ME_WALK, r.p), {expr: scream || n === 'h_mouth' ? 'scared' : 'worried', talk: scream ? 0.75 + 0.15 * Math.sin(t * 11) : 0, mouthShape: scream ? 'o' : undefined,
        hands: scream || n === 'h_mouth' ? {r: [r.p[0] + 0.3 * (Q.ME_WALK[0] - r.p[0]), 1.45, r.p[2] + 0.3 * (Q.ME_WALK[2] - r.p[2])], k: Q.sm((t - R.h_scream) / 0.25), space: 'world'} : undefined});
      return <><World t={t} cam={cam} dark={dark} schools={FAR} jellies={NOJ} />{gray}<Folk t={t} cam={cam} near={45} stop={R.f_noon + 1.6} look={1} /><Crowd t={t} S={R.f_noon + 1.6} down={0.5} face={r.p} />
        <Roblox c={pip} /><Ball p={b.p} roll={b.roll} ry={b.ry} /><Roblox c={me} /><Roblox c={{who: OKAFOR, p: Q.OKA_AT, ry: face(Q.OKA_AT, r.p), t, blink: true, expr: scared ? 'scared' : 'worried'}} /></>; }
    // ---------------------------------------------------------------- i: the heartbeat, the eye
    case 'i_ear': case 'i_heart': case 'i_slow': case 'i_eye': case 'i_bigger': case 'i_notme': case 'i_up': { const hy = headY(ME), mp: V3 = [Q.ME_EAR[0] + 1.25, 0, Q.ME_EAR[2] - 0.15];
      const c: Omit<RobloxP, 'p' | 'ry'> = {who: ME, t, blink: n !== 'i_heart', expr: n === 'i_eye' || n === 'i_bigger' || n === 'i_notme' ? 'scared' : n === 'i_heart' || n === 'i_slow' ? 'sleep' : 'worried', look: 1.3, nod: 0.05,
        hands: {l: [0.4, hy - 0.55, LIFT - 0.03], r: [-0.3, hy - 0.05, LIFT - 0.02], k: 1}};   // the near hand (camera side) down: the face stays clear
      const pip: RobloxP = {who: PIP, p: Q.PIP_TO, ry: face(Q.PIP_TO, mp), t, blink: true, expr: 'worried', nod: 0.5};
      return <><World t={t} cam={cam} dark={dark} schools={FAR} jellies={NOJ} />{gray}<Folk t={t} cam={cam} near={45} stop={R.f_noon + 1.6} look={1} /><Crowd t={t} S={R.f_noon + 1.6} down={0.5} face={Q.CRACK} />
        <Prone p={mp} ry={-PI / 2} c={c} /><Roblox c={pip} /><Roblox c={{who: OKAFOR, p: Q.OKA_AT, ry: face(Q.OKA_AT, mp), t, blink: true, expr: 'worried', nod: 0.4}} /></>; }
    // ---------------------------------------------------------------- j: Okafor was right; I looked up
    case 'j_right': case 'j_below': case 'j_so': case 'j_looked': case 'j_sky': case 'j_knock':
    case 'k_sea': case 'k_gray': case 'k_never': case 'k_tell': case 'k_look': case 'l_knock': case 'l_rain': { const mp: V3 = [-63.2, 0, 1.6], g2 = n[0];
      // v3 ending: k_ = everybody stares down at the sea (as always) while Old Gray looks up; k_look = every head snaps up; l_ = the sky breaks
      const up = n === 'j_looked' ? Q.sm((t - T - 0.15) / 0.5) : n === 'j_sky' || n === 'j_knock' || g2 === 'l' ? 1 : n === 'k_look' ? Q.sm((t - T - 0.05) / 0.3) : 0;
      const down = g2 === 'k' ? 1 - up : 0, scared = g2 === 'l' && t > Q.KNOCKS[0];
      const me = meStand(t, mp, n === 'j_so' ? 0.5 + 0.25 * Q.sm((t - T) / 3) : 0.75, {nod: 0.35 - 1.05 * up + 0.2 * down, expr: scared ? 'scared' : up > 0.5 ? 'wow' : 'neutral', look: 0});
      const ok: RobloxP = {who: OKAFOR, p: Q.OKA_AT, ry: face(Q.OKA_AT, mp), t, blink: true, expr: scared ? 'scared' : n === 'j_right' ? 'worried' : 'neutral', nod: n === 'j_right' ? -0.55 : g2 === 'k' || g2 === 'l' ? 0.5 * down - 0.75 * up : 0.2};
      const pip: RobloxP = {who: PIP, p: Q.PIP_TO, ry: face(Q.PIP_TO, mp), t, blink: true, expr: scared ? 'scared' : 'worried', nod: g2 === 'k' || g2 === 'l' ? 0.55 * down - 0.7 * up : 0};
      const sky = n === 'j_sky' || n === 'j_knock' || n === 'j_looked' || n === 'k_tell' || n === 'k_look' || g2 === 'l', thing = n === 'j_sky' || n === 'j_knock' || n === 'k_tell' || n === 'k_look' || g2 === 'l';
      const kn = g2 === 'l' ? Q.knockAt(t) : 0, BRK = Q.KNOCKS[2], brk = g2 === 'l' && t >= BRK;
      return <><World t={t} cam={cam} dark={dark} schools={FAR} jellies={NOJ} />{gray}<Folk t={t} cam={cam} near={45} stop={R.f_noon + 1.6} look={1} />
        <Crowd t={t} S={R.f_noon + 1.6} down={g2 === 'k' || g2 === 'l' ? 1.0 * down - 1.4 * up : 0.5} face={mp} />
        <Roblox c={me} /><Roblox c={ok} /><Roblox c={pip} />
        {sky && <><SkyGlass c={SKY_C} r={SKY_R} crack={[KNOCK_PANEL[0], KNOCK_PANEL[1], 900, thing ? 0.12 + kn : 0]} flash={Q.flashAt(t)} hole={[KNOCK_PANEL[0], KNOCK_PANEL[1], brk ? 70 * Q.sm((t - BRK) / 0.25) + 12 * Q.sm((t - BRK - 0.3) / 2.5) : 0]} />
          {thing ? <SkyThing c={SKY_C} r={SKY_R} dir={KNOCK_DIR} t={t} knocks={Q.KNOCKS.slice(0, 2)} brk={BRK} flash={Q.flashAt(t)} hole={70} wake={R.j_knock + 0.1} scrape={[R.j_knock + 1.3, R.k_sea + 0.3]} fogIn={R.j_sky + 0.3} emerge={[R.j_knock + 0.2, R.j_knock + 2.2]} />
            : null}{n === 'j_sky' && <Knocker c={SKY_C} dir={KNOCK_DIR} op={0.1} />}</>}</>; }
    default: return <><World t={t} cam={cam} dark={dark} /><Folk t={t} cam={cam} /></>;
  }
};
const CamFill: React.FC<{cam: THREE.Vector3; k?: number}> = ({cam, k = 1}) => <pointLight position={[cam.x, cam.y + 2.5, cam.z]} intensity={2.4 * k} distance={14} decay={1.2} color="#f2f6fa" />;
export const SetAfter: React.FC<P> = ({f, cam, tod}) => { const t = f / 30, room = tod === 'gtroom', dark = darkAt(t);
  return <>{cam.y > 0 && !room && <Motes t={t} cam={cam} n={room ? 160 : 420} box={room ? 6 : 22} size={room ? 0.012 : 0.045} op={0.55 * (1 - dark * 0.6)} y1={room ? 2.8 : 1e9} minD={room ? 0.5 : 1.4} />}
    <CamFill cam={cam} k={room ? 0.6 : 0.8} /></>; };
