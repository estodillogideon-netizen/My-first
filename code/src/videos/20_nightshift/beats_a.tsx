// 20 NIGHT SHIFT block A-B (0 - 13.3 s): the rule. Spirits drift into the sleeping town; a townsman wakes up paid, goes to bed, a renter slides into
// him and he sits up as somebody else; in the morning the renter floats out. Dad's mustache; Mom speaks French.
import React from 'react';
import * as THREE from 'three';
import {Roblox, robloxPoint, sitHeight, type RobloxP} from '../../engine/chars/roblox';
import {Ghost, Swirl, Cash, Baguette, sm} from '../../engine/kits/nightshift/props';
import {TownRoom, nAt, TOWN_R} from '../../engine/kits/nightshift/rooms';
import {Kitchen, KIT, tAt} from '../../engine/kits/tuesday/rooms';
import {TOWNSMAN, FOLK, DAD, MOM, MOM_FR, LEO} from './cast';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';
import {inBed, chat} from './common';
type V3 = [number, number, number];
const PI = Math.PI;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

// ================================================================ a_town: spirits come down into the windows of Calle Sol
export const Spirits: React.FC<{t: number}> = ({t}) => <>{Q.SPIRITS.map((s) => { const a = Q.spiritAt(s, t); if (a.k <= 0) return null;
  const c: RobloxP = {who: FOLK[(s.i * 7 + 2) % FOLK.length], p: [a.p[0], a.p[1] - 0.9, a.p[2]], ry: a.ry, t: t + s.i, expr: 'smile', idle: 0,
    lean: 0.5 * a.dive, arms: {flex: 2.6 * a.dive, abd: 0.25, elbow: 0.1, k: 1}, legs: {l: [-0.25, 0, 0.5], r: [-0.1, 0, 0.3], k: 1}};
  return <Ghost key={s.i} c={c} k={a.k} op={0.55} halo={1.5} />; })}</>;

// ================================================================ the town bedroom
/** a_pay "Everyone does it. It pays great." - morning: he sits up, finds the stack of cash on the nightstand, fans it out, grins */
const STAND: V3 = nAt('town', TOWN_R.bed[0] - 1.15, 0, -1.85);
export const Pay: React.FC<{t: number}> = ({t}) => {
  const lt = t - R.a_pay, up = sm((lt - 0.05) / 0.5), reach = sm((lt - 0.55) / 0.3) * (1 - sm((lt - 0.95) / 0.3)), hold = sm((lt - 0.95) / 0.25), fan = sm((lt - 1.15) / 0.3);
  const cashW: V3 = add(STAND, [0.05, 0.55, 0.08]);
  const c = inBed(TOWNSMAN, Q.BED.lie, t, up, {expr: lt < 0.8 ? 'neutral' : 'grin', look: 0.35 * reach - 0.2 * hold, nod: 0.25 * reach - 0.1 * hold,
    hands: {l: reach > 0.01 && hold < 0.5 ? add(cashW, [0, 0.05, 0]) : [Q.BED.lie[0] + 0.1 + 0.1 * fan, Q.BED.lie[1] + 0.67 + 0.5, Q.BED.lie[2] + 0.42],
      r: hold > 0.5 ? [Q.BED.lie[0] - 0.12 - 0.1 * fan, Q.BED.lie[1] + 0.67 + 0.52, Q.BED.lie[2] + 0.42] : undefined, kl: up, kr: hold, space: 'world'}});
  const hL = robloxPoint(c, 'handL'), hR = robloxPoint(c, 'handR');
  return <><TownRoom day={1} lamp={0} back={0.7 * up} />
    <Roblox c={c} />
    {hold < 0.5 ? <Cash p={reach > 0.6 ? [hL[0], hL[1] - 0.02, hL[2]] : cashW} n={5} ry={0.4} s={0.8} />
      : <>{[0, 1, 2, 3, 4].map((k) => { const a = (k - 2) * 0.3 * fan, m: V3 = [(hL[0] + hR[0]) / 2, (hL[1] + hR[1]) / 2 + 0.03, (hL[2] + hR[2]) / 2 + 0.05];
        return <group key={k} position={m} rotation={[PI / 2 - 0.25, 0.6, a]}><Cash p={[0, 0.1, 0]} n={1} s={1.5} /></group>; })}</>}
  </>; };
/** a_bed + a_out "You go to bed, someone else takes your body out for the night," - he lies down, the lamp clicks off; a glowing renter floats
 *  down through the ceiling, sinks into him; his eyes snap open, he sits bolt upright, turns to us with a smirk that is not his */
const OUT = {lampOff: 0.3, g0: 0.35, gin: 1.2, snap: 1.3, up0: 1.38};
export const BedOut: React.FC<{t: number}> = ({t}) => {
  const lt = t - R.a_bed, lamp = 1 - sm((lt - OUT.lampOff) / 0.06), up = sm((lt - OUT.up0) / 0.35), turn = sm((lt - OUT.up0 - 0.4) / 0.28), awake = lt > OUT.snap;
  const c = inBed(TOWNSMAN, Q.BED.lie, t, up, {blink: !awake && lt < 0.2, expr: awake ? (turn > 0.3 ? 'grin' : 'neutral') : 'sleep',
    look: lt < OUT.lampOff ? 0.5 * sm(lt / 0.3) * (1 - sm((lt - OUT.lampOff) / 0.2)) : 0.55 * turn, tilt: -0.12 * turn,
    hands: lt < OUT.lampOff + 0.15 ? {r: add(STAND, [-0.1, 0.92, 0.0]), kr: sm(lt / 0.3) * (1 - sm((lt - OUT.lampOff - 0.05) / 0.2)), space: 'world'} : undefined});
  // the renter: floats in upright from the window (west), over the bed, tips back flat and sinks into him
  const gu = sm((lt - OUT.g0) / (OUT.gin - OUT.g0 - 0.35)), gd = sm((lt - OUT.gin + 0.4) / 0.4), gk = sm((lt - OUT.g0) / 0.2) * (1 - sm((lt - OUT.gin + 0.05) / 0.15));
  const gp: V3 = [lerp(Q.BED.lie[0] - 1.9, Q.BED.lie[0], gu), Q.BED.lie[1] + 0.35 * (1 - gd) + 0.06 * Math.sin(lt * 5), Q.BED.lie[2]];
  const ghost: RobloxP = {who: FOLK[3], p: gp, ry: 0, t, expr: 'grin', idle: 0, blink: false, body: {rx: -PI / 2 * gd}, lean: 0.15 * (1 - gd),
    arms: {flex: 0.5 * (1 - gd), abd: 0.4, elbow: 0.4, k: 1}, legs: {l: [-0.3 * (1 - gd), 0, 0.4 * (1 - gd)], r: [-0.1 * (1 - gd), 0, 0.2 * (1 - gd)], k: 1}};
  const chest = add(Q.BED.lie, [0, 0.72, 0.25]);
  return <><TownRoom day={0} lamp={lamp} back={0} />
    <Roblox c={c} /><Ghost c={ghost} k={gk} op={0.3} halo={0.3} />
    <Swirl p={add(chest, [0, -0.5, 0])} u={(lt - OUT.gin + 0.2) / 0.7} s={0.7} />
    {lt > OUT.snap && lt < OUT.snap + 0.35 && <pointLight position={add(chest, [0, 0.4, 0.3])} intensity={8 * (1 - (lt - OUT.snap) / 0.35)} distance={3} color="#7fd0ff" />}
  </>; };
/** a_back "and you get it back in the morning." - sunlight; the renter floats up out of him, waves bye; he wakes, stretches, finds grass, smiles */
export const Back: React.FC<{t: number}> = ({t}) => {
  const lt = t - R.a_back, gu = sm((lt - 0.1) / 0.7), gk = sm(lt / 0.15) * (1 - sm((lt - 1.0) / 0.3)), wake = sm((lt - 0.65) / 0.2), up = sm((lt - 0.85) / 0.35), str = sm((lt - 1.0) / 0.3);
  const c = inBed(TOWNSMAN, Q.BED.lie, t, up * 0.85, {blink: wake > 0.5, expr: wake < 0.5 ? 'sleep' : str > 0.5 ? 'laugh' : 'neutral', talk: str > 0.5 ? 0.45 : 0, mouthShape: str > 0.5 ? 'o' : undefined,
    arms: str > 0 ? {flex: 2.9, abd: 0.35, elbow: 0.3, k: str} : undefined, hands: str > 0 ? undefined : {l: [0.24, 0.88, 0.04], r: [-0.24, 0.88, 0.04], k: 1, space: 'local'}});
  const gx = sm((lt - 0.45) / 0.6), ghost: RobloxP = {who: FOLK[3], p: add(Q.BED.lie, [-1.6 * gx, 0.15 + 0.35 * gu, 0]), ry: 0.9 * gu, t, expr: 'smile', idle: 0, blink: false, body: {rx: -PI / 2 * (1 - gu)}, wave: gu, waveT: t};
  return <><TownRoom day={1} lamp={0} back={0.3} cash={1} />
    <Roblox c={c} /><Ghost c={ghost} k={gk} op={0.3} halo={0.3} />
  </>; };

// ================================================================ the kitchen (Leo's family, mornings)
const SEAT = (i: number, who: string): V3 => tAt('kitchen', KIT.seats[i][0], 0.485 - sitHeight(who), KIT.seats[i][1] - 0.15);
/** the mustache Dad didn't grow: a big handlebar, waxed up at the ends (on his face: at the head point, turned with his head) */
const STACHE = (() => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({color: '#2a1a10', roughness: 0.75});
  for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[0, 0, 0], [s * 0.06, -0.012, 0.004], [s * 0.12, -0.02, -0.01], [s * 0.17, 0.0, -0.03], [s * 0.19, 0.05, -0.04], [s * 0.165, 0.075, -0.04]].map((p) => new THREE.Vector3(...p)));
    const tube = new THREE.TubeGeometry(c, 24, 0.024, 10, false), pos = tube.attributes.position as THREE.BufferAttribute;
    // taper toward the tip: scale each ring around the curve
    for (let i = 0; i < pos.count; i++) { const ring = Math.floor(i / 11) / 24, cp = c.getPoint(ring), k = 1 - 0.8 * ring * ring; pos.setXYZ(i, cp.x + (pos.getX(i) - cp.x) * k, cp.y + (pos.getY(i) - cp.y) * k, cp.z + (pos.getZ(i) - cp.z) * k); }
    tube.computeVertexNormals(); const o = new THREE.Mesh(tube, m); o.castShadow = true; g.add(o); }
  return g; })();
export const Stache: React.FC<{c: RobloxP; s?: number; wig?: number}> = ({c, s = 1, wig = 0}) => { const h = robloxPoint(c, 'head'), yaw = c.ry + (c.look ?? 0) * 0.8, nod = c.nod ?? 0;
  const off = new THREE.Vector3(0, 0.02 - 0.06 * nod, 0.235).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
  return <group position={[h[0] + off.x, h[1] - 0.07 + off.y, h[2] + off.z]} rotation={[nod * 0.8 + wig, yaw, 0]} scale={s}><primitive object={STACHE.clone()} /></group>; };

/** b_dad "Dad woke up with a mustache he didn't grow." - Dad comes in for breakfast, touches it, looks down at it cross-eyed; it is enormous */
export const DadB: React.FC<{t: number}> = ({t}) => {
  const lt = t - R.b_dad, feel = sm((lt - 0.55) / 0.3), wow = sm((lt - 1.1) / 0.2), dp = tAt('kitchen', -0.2, 0, 0.75);
  const dad: RobloxP = {who: DAD, p: dp, ry: 0.15, t, blink: wow < 0.5, expr: wow > 0.5 ? 'wow' : 'neutral', nod: 0.12 + 0.18 * wow, look: -0.08, mouthShape: wow > 0.5 ? 'o' : undefined, talk: wow > 0.5 ? 0.5 : 0,
    hands: feel > 0 ? {l: {at: [0.34, 1.44 + 0.025 * Math.sin(lt * 9) * feel, 0.24], fingers: [-1, 0.3, 0.4]}, r: {at: [-0.34, 1.44 + 0.025 * Math.sin(lt * 9 + 1) * feel, 0.24], fingers: [1, 0.3, 0.4]}, k: feel, space: 'local'} : undefined};
  const leo: RobloxP = {who: LEO, p: SEAT(0, LEO), ry: -0.5, t, sit: 1, sitFix: true, blink: true, expr: wow > 0.3 ? 'wow' : 'neutral', look: -0.35,
    hands: {l: [0.15, 0.82, 0.32], r: [-0.15, 0.82, 0.32], k: 1, space: 'local'}};
  return <><Kitchen lamp={0.6} cal="MONDAY" />
    <Roblox c={dad} /><Stache c={dad} s={1 + 0.15 * wow} /><Seated c={leo} />
  </>; };
/** b_mom "Mom woke up speaking French." - Mom at the stove in a beret + stripes, waving a baguette, chattering; Dad (still mustached) stares */
export const MomB: React.FC<{t: number}> = ({t}) => {
  const lt = t - R.b_mom, ga = Math.sin(lt * 7) * 0.5 + 0.5, mp = tAt('kitchen', KIT.cook[0], 0, KIT.cook[2]);
  const mom: RobloxP = {who: MOM_FR, p: mp, ry: 0.2, t, blink: true, expr: 'grin', talk: chat(t * 1.4, 3) * 1.4 + 0.15, mouthShape: Math.sin(t * 9) > 0.4 ? 'o' : undefined, look: 0.2 + 0.15 * Math.sin(lt * 2.3), tilt: 0.12 * Math.sin(lt * 3),
    hands: {r: [-0.3, 1.28 + 0.12 * ga, 0.38], l: [0.36 + 0.06 * Math.sin(lt * 5), 1.2 + 0.15 * Math.sin(lt * 5 + 1), 0.3], k: 1, space: 'local'}};
  const hr = robloxPoint(mom, 'handR');
  const dad: RobloxP = {who: DAD, p: tAt('kitchen', 0.7, 0, -1.95), ry: -1.2, t, blink: false, expr: 'wow', look: -0.35, nod: 0.05, hands: {l: [0.12, 0.95, 0.3], r: [-0.12, 1.0, 0.32], k: 0.8, space: 'local'}};
  return <><Kitchen lamp={0.6} cal="MONDAY" />
    <Roblox c={mom} /><Baguette p={[hr[0], hr[1] + 0.02, hr[2]]} rot={[0.4, 0.2, 1.1 + 0.5 * ga]} s={1.1} />
    <Roblox c={dad} /><Stache c={dad} s={1.15} />
  </>; };
const Seated: React.FC<{c: RobloxP}> = ({c}) => <Roblox c={c} />;
export {MOM};
