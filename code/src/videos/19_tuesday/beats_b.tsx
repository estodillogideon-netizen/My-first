// 19 TUESDAY block B (10.0 - 20.3 s): the mayor sneezes on the president (undo, undo, UNDO), Sofi's 900th haircut, nobody ever says sorry.
import React from 'react';
import * as THREE from 'three';
import {Roblox, robloxPoint, sitHeight, type RobloxP} from '../../engine/chars/roblox';
import {Liquid, WetStain, sm, smr, undoClock, type Drop} from '../../engine/kits/tuesday/props';
import {Mist, Banner, Bunting, TallyCard, Scissors, SalonChair, Cape, IceCream, Splat, Ball} from '../../engine/kits/tuesday/props2';
import {Salon, tAt} from '../../engine/kits/tuesday/rooms';
import {Podium, Umbrella} from '../../engine/kits/rectangle/rooms';
import {MAYOR, PRESIDENT, SOFI, SOFI_CUTS, BARBER, FOLK} from './cast';
import * as Q from './places';
import {SHOT_REAL as R} from './timeline';
import {HeldRemote, add, chat} from './common';

type V3 = [number, number, number];
const PI = Math.PI;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const rot = (v: V3, ry: number): V3 => [v[0] * Math.cos(ry) + v[2] * Math.sin(ry), v[1], -v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];

// ================================================================ b_sneeze / b_undo2 / b_undo3
export const STG = {mayor: [-0.5, 0.8, -13.1] as V3, pres: [0.62, 0.8, -13.1] as V3, podium: [-1.55, 0.8, -13.5] as V3};
const CH = 0.95;   // the sneeze clock: "ah... ah..." 0..CH, CHOO at CH
/** the sneeze clock s and the cycle (0, 1, 2 = the big one, 3 = winding up again after the last undo) */
export const sneezeS = (t: number): {s: number; cyc: number} => { const [u0, u1, u2] = Q.U.sneeze, T0 = R.b_sneeze + 0.07;
  if (t < u0) return {s: t - T0, cyc: 0};
  if (t < u0 + 0.3) return {s: lerp(u0 - T0, 0.73, smr((t - u0) / 0.3)), cyc: 0};
  const a1 = u0 + 0.3; if (t < u1) return {s: 0.73 + (t - a1) * 1.1, cyc: 1};
  if (t < u1 + 0.3) return {s: lerp(0.73 + (u1 - a1) * 1.1, 0.73, smr((t - u1) / 0.3)), cyc: 1};
  const a2 = u1 + 0.3; if (t < u2) return {s: 0.73 + (t - a2), cyc: 2};
  if (t < u2 + 0.4) return {s: lerp(0.73 + (u2 - a2), 0.42, smr((t - u2) / 0.4)), cyc: 2};
  return {s: 0.42 + (t - u2 - 0.4) * 0.55, cyc: 3}; };
const mayorPose = (t: number, s: number, cyc: number, holdR: number): RobloxP => { const mega = cyc === 2 ? 1 : 0, w = s < CH ? sm(s / 0.85) : 0, a = s - CH, snap = a >= 0 ? sm(a / 0.06) * (1 - sm((a - 0.25) / 0.3)) : 0;
  return {who: MAYOR, p: STG.mayor, ry: PI / 2 - 0.45, t, blink: s > CH + 0.4, expr: s < CH ? (w > 0.5 ? 'worried' : 'neutral') : a < 0.3 ? 'sleep' : 'grin', mouthShape: s < CH + 0.25 ? 'o' : undefined,
    talk: s < CH ? 0.35 * w : a < 0.25 ? 1 : 0, nod: -0.38 * w + (0.42 + 0.2 * mega) * snap, lean: -0.16 * w + (0.38 + 0.25 * mega) * snap, look: 0.15,
    hands: {l: [0.2, 0.82 + 0.25 * w, 0.18 + 0.1 * w], r: holdR > 0 ? [-0.24, 0.86 + 0.22 * holdR, 0.26 + 0.08 * holdR] : [-0.22, 0.82, 0.12], k: 1, space: 'local'}}; };
const presPose = (t: number, s: number, cyc: number): RobloxP => { const mega = cyc === 2 ? 1 : 0, a = s - CH - 0.08, hit = a > 0 ? sm(a / 0.1) : 0, umb = cyc === 3 ? sm((t - Q.U.sneeze[2] - 0.55) / 0.22) : 0;
  return {who: PRESIDENT, p: STG.pres, ry: -PI / 2 + 0.45, t: t + 2, blink: hit < 0.1, expr: hit > 0.1 ? (a < 0.35 ? 'scared' : 'angry') : umb > 0.3 ? 'angry' : 'smile', mouthShape: hit > 0.1 && a < 0.35 ? 'o' : undefined, talk: hit > 0.1 && a < 0.35 ? 0.5 : 0,
    lean: 0.32 * (1 - hit) * (1 - umb) - (0.22 + 0.3 * mega) * hit, nod: 0.12 * (1 - hit) - 0.25 * hit * mega, look: hit * mega * -0.5,
    hands: {l: umb > 0 ? [0.26, 1.35 + 0.35 * umb, 0.45 + 0.2 * umb] : hit > 0 ? [0.28, 1.5 + 0.5 * hit, 0.42] : [0.24, 1.3, 0.12], r: hit > 0 ? [-0.3, 1.45 + 0.6 * hit, 0.4] : [-0.24, 1.3, 0.12], k: 1, space: 'local'}}; };
const mouthOf = (c: RobloxP): V3 => { const h = robloxPoint(c, 'head'); return add(h, rot([0, -0.14, 0.26], c.ry)); };
const faceOf = (c: RobloxP): V3 => { const h = robloxPoint(c, 'head'); return add(h, rot([0, 0.02, 0.245], c.ry)); };
let _spray: Drop[][] | null = null;
const sprays = () => _spray ??= [0, 1].map((mega) => { let k = 0; const r = () => Q.rnd(k++ * 3.3 + 11 + mega * 500), mouth = mouthOf(mayorPose(0, CH, mega ? 2 : 0, 1)), face = faceOf(presPose(0, CH, 0)), chest = robloxPoint(presPose(0, CH, 0), 'chest');
  const n = mega ? 70 : 34, out: Drop[] = [];
  for (let i = 0; i < n; i++) { const kind = r(), te = CH + r() * 0.05, land: V3 = kind < 0.55 ? [face[0] - 0.01, face[1] + (r() - 0.5) * 0.36, face[2] + (r() - 0.5) * 0.42]
      : kind < 0.85 ? [chest[0] - 0.3, chest[1] + 0.2 + r() * 0.5, chest[2] + (r() - 0.5) * 0.5] : [lerp(mouth[0], face[0], 0.5 + r() * 0.5), 0.81, mouth[2] + (r() - 0.5) * 0.8];
    if (mega && kind > 0.92) { land[0] = face[0] + 0.6 + r(); land[1] = 0.81; }
    out.push({te, p0: [mouth[0] + (r() - 0.5) * 0.04, mouth[1] + (r() - 0.5) * 0.03, mouth[2] + (r() - 0.5) * 0.04], L: land, T: 0.07 + r() * (kind > 0.85 ? 0.25 : 0.06), s: 0.011 + r() * (mega ? 0.016 : 0.011), seed: i + mega * 100}); }
  return out; });

export const Sneeze: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const {s, cyc} = sneezeS(t), U = Q.U.sneeze, holdR = sm((t - (U[0] - 0.45)) / 0.3), M = mayorPose(t, s, cyc, holdR), P = presPose(t, s, cyc), mega = cyc === 2;
  const mouth = mouthOf(M), face = faceOf(P), dir: V3 = [face[0] - mouth[0], face[1] - mouth[1], face[2] - mouth[2]], dl = Math.hypot(...dir), D = sprays()[mega ? 1 : 0];
  const wet = s > CH ? sm((s - CH - 0.08) / 0.12) : 0, tu = t < U[0] + 0.5 ? U[0] : t < U[1] + 0.5 ? U[1] : U[2];
  const umb = cyc === 3 ? sm((t - U[2] - 0.55) / 0.22) : 0, uh = robloxPoint(P, 'handL');
  return <>
    <Roblox c={M} /><Roblox c={P} /><Podium p={STG.podium} ry={0.3} />
    <Banner p={[0, 4.1, -16.0]} w={6.4} h={1.3} lines={['WELCOME, MR. PRESIDENT', 'SOL VISTA - TUESDAY']} pole={3.9} />
    <Bunting a={[-3.25, 4.75, -16.0]} b={[-7.5, 3.2, -19.6]} n={10} sag={0.35} /><Bunting a={[3.25, 4.75, -16.0]} b={[7.5, 3.2, -19.6]} n={10} sag={0.35} />
    {/* the crowd below the stage, watching */}
    {[[-5.2, -10.2], [-4.3, -9.7], [-3.5, -10.3], [-2.6, -9.9], [2.6, -9.9], [3.5, -10.3], [4.3, -9.7], [5.2, -10.2], [-4.0, -8.8], [4.1, -8.9]].map(([x, z], i) => { const who = FOLK[(i * 3 + 1) % FOLK.length];
      const react = wet > 0.5 ? 1 : 0; return <Roblox key={i} c={{who, p: [x, 0.08, z], ry: PI + Math.atan2(x * 0.15, 3), t: t + i * 1.7, blink: true, expr: react ? (i % 2 ? 'wow' : 'scared') : i % 3 ? 'smile' : 'laugh', nod: -0.25,
        hands: react ? {l: [0.14, 1.15, 0.22], r: [-0.14, 1.15, 0.22], k: 1, space: 'local'} : undefined}} />; })}
    {s > CH && <><Liquid drops={D} lt={s} col="#b8e07a" /><Mist p={mouth} dir={[dir[0] / dl, dir[1] / dl, dir[2] / dl]} u={s - CH} s={mega ? 1.8 : 1.15} col="#e2f4c8" /></>}
    <WetStain p={add(face, rot([0, 0, 0.006], P.ry))} rot={[0, P.ry, 0]} k={wet * (mega ? 1 : 0.7)} w={mega ? 0.42 : 0.3} h={mega ? 0.42 : 0.26} seed={21 + (mega ? 1 : 0)} runs pal="snot" />
    {holdR > 0 && <HeldRemote c={M} t={t} cam={cam} tu={tu} s={1.4} fx={cyc >= 2 ? 1.5 : 0.9} />}
    {umb > 0 && <Umbrella p={[uh[0], uh[1] - 0.1, uh[2]]} col="#1e2638" tilt={-PI / 2 * 0.85} ry={-PI / 2} open={umb} />}
  </>;
};

// ================================================================ b_sister: the 897th..900th haircut
export const SAL = (x: number, y: number, z: number) => tAt('salon', x, y, z);
const SN = [14.3, 15.25, 15.95, 16.42], SP = [14.92, 15.72, 16.27, 16.66];
export const SISTER_PRESS = SP;
export const Sister: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  let i = SN.findIndex((x, k) => t < SP[k] + 0.3); if (i < 0) i = 3;
  const snipped = t >= SN[i] + 0.03 && t < SP[i] + 0.12, bad = snipped ? SOFI_CUTS[i] : SOFI, since = t - SN[i], done = SP.filter((x) => t > x + 0.1).length;
  const raise = sm((t - (SP[i] - 0.32)) / 0.16) * (1 - sm((t - SP[i] - 0.2) / 0.2)), angry = snipped && since > 0.22;
  const sofi: RobloxP = {who: bad, p: SAL(0, 0.53 - sitHeight(SOFI), -0.92), ry: 0, t, sit: 1, sitFix: true, blink: !snipped, expr: snipped ? (angry ? 'angry' : 'wow') : t > 16.85 ? 'sad' : 'smile',
    mouthShape: snipped && !angry ? 'o' : undefined, talk: snipped && !angry ? 0.5 : 0, nod: snipped ? 0.05 : -0.04, look: snipped ? 0 : Math.sin(t * 0.8) * 0.1,
    hands: {l: [0.16, 0.64, 0.3], r: [-0.17 - 0.05 * raise, 0.66 + 0.32 * raise, 0.3 + 0.12 * raise], k: 1, space: 'local'}};
  const head = robloxPoint(sofi, 'head'), snip = t > SN[i] - 0.35 && t < SN[i] + 0.05 ? Math.abs(Math.sin((t - SN[i]) * 34)) : 0.15;
  const bp = SAL(-0.78, 0, -1.15), scis: V3 = add(head, [-0.26, 0.08 + Math.sin(t * 5) * 0.02, 0.13]);
  const barber: RobloxP = {who: BARBER, p: bp, ry: PI / 2 - 0.15, t: t + 4, blink: true, expr: snipped ? 'grin' : 'smile', look: 0.35, nod: 0.25, lean: 0.12,
    hands: {r: [scis[0] - 0.02, scis[1] - 0.03, scis[2]], l: add(head, [-0.05, 0.28, -0.12]), k: 1, space: 'world'}};
  // the cut hair: a few clumps fall from the side of her head to the floor (rewinds with the undo)
  const lt = undoClock(t, SN[i], SP[i], 0.25, 0);
  return <>
    <Salon /><SalonChair p={SAL(0, 0, -0.9)} /><Roblox c={sofi} /><Roblox c={barber} />
    <Scissors p={scis} rot={[0, -0.6, -0.3]} open={0.15 + 0.55 * snip} s={1.3} />
    {lt > 0.01 && Array.from({length: 7}, (_, k) => { const x0 = head[0] - 0.24 + (k % 3) * 0.03, y0 = head[1] + 0.04 - (k % 2) * 0.05, z0 = head[2] + 0.1 + (k % 3) * 0.03, a = Math.max(0, lt - k * 0.02), y = Math.max(0.02, y0 - 0.2 * a - 4.9 * a * a);
      return <mesh key={k} position={[x0 - a * 0.2 * (k % 2 ? 1 : -0.4), y, z0 + a * 0.15]} rotation={[a * 7 + k, a * 5, k]} material={undefined}><boxGeometry args={[0.09, 0.02, 0.05]} /><meshStandardMaterial color="#2a1a10" roughness={0.9} /></mesh>; })}
    <TallyCard p={SAL(1.05, 1.13, -1.9)} ry={-0.25} n={896 + done} w={0.52} />
    <HeldRemote c={sofi} t={t} cam={cam} tu={SP[i]} s={1.25} fx={0.75} />
  </>;
};

// ================================================================ b_sorry: a bump + an ice cream on the ground, a ball on the head. Undo, walk on. No sorry.
export const SORRY_PRESS = [18.72];
export const Sorry: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const T0 = R.b_sorry - 0.2, tu = SORRY_PRESS[0], lt = undoClock(t, T0, tu, 0.4, 0.35), after = t > tu + 0.4, d = after ? sm((lt - 0.35) / 0.35) : 0;
  // she walks toward the camera; he crosses from the left and walks into her shoulder. After the undo he waits a beat, she passes, he walks on. Nobody says sorry.
  const bump = sm((lt - 0.7) / 0.08) * (after ? 0 : 1), st = after ? 0 : sm((lt - 0.7) / 0.25);
  const mx = after ? -0.32 + 1.2 * (0.35 - 0.7) + 1.2 * Math.max(0, lt - 1.25) : -0.32 + 1.2 * (lt - 0.7) * (lt < 0.7 ? 1 : 1 - st * 0.9);
  const wz = 11.32 + 1.0 * (lt - 0.7) * (after || lt < 0.7 ? 1 : 1 - st * 0.95), wx = 0.15 + 0.2 * st;
  const Z = 11.55, M: RobloxP = {who: FOLK[3], p: [mx, 0.08, Z], ry: PI / 2, t, walk: (mx + 5) / 0.56, stepLen: 0.56, stride: after ? (lt > 1.25 ? 1 : 0) : lt < 0.7 ? 1 : 1 - st, blink: true,
    expr: bump > 0.5 ? (lt > 1.0 ? 'grin' : 'wow') : 'neutral', look: -0.9 * sm((t - 19.5) / 0.3), lean: -0.1 * bump * (1 - sm((lt - 0.95) / 0.2))};
  const ice = lt < 0.72 || after, W: RobloxP = {who: FOLK[10], p: [wx, 0.08, wz], ry: 0, t: t + 1, walk: (wz - 8) / 0.56, stepLen: 0.56, stride: after || lt < 0.7 ? 1 : 1 - st, blink: true,
    expr: bump > 0.5 ? (lt > 1.15 ? 'angry' : 'wow') : after ? 'neutral' : 'smile', look: bump > 0.5 && lt > 1.15 ? -0.6 : 0, nod: bump > 0.5 && lt > 0.95 && lt < 1.2 ? 0.35 : 0, lean: -0.12 * bump,
    mouthShape: bump > 0.5 && lt < 1.15 ? 'o' : undefined, talk: bump > 0.5 && lt < 1.15 ? 0.5 : 0,
    hands: {r: ice ? [-0.2, 1.0, 0.3] : [-0.3, 0.9 + 0.3 * bump * (1 - sm((lt - 1.0) / 0.3)), 0.25], k: 1, space: 'local'}};
  const hand = robloxPoint(W, 'handR'), fly = Math.min(1, Math.max(0, (lt - 0.72) / 0.38)), splatP: V3 = [-0.15, 0.08, 12.25];
  const icP: V3 = ice ? add(hand, [0, 0.1, 0]) : [lerp(hand[0], splatP[0], fly), lerp(hand[1] + 0.1, splatP[1] + 0.05, fly) + Math.sin(fly * PI) * 0.55, lerp(hand[2], splatP[2], fly)];
  return <>
    <Roblox c={M} /><Roblox c={W} />
    {fly < 1 || ice ? <IceCream p={icP} rot={[fly * 6, 0, fly * 3]} s={1.7} /> : null}
    <Splat p={splatP} k={!ice && fly >= 1 ? sm((lt - 1.1) / 0.06) : 0} s={1.7} />
    <HeldRemote c={W} t={t} cam={cam} tu={tu} show={t > tu - 0.4 && t < tu + 0.9} side="handL" s={1.2} fx={0.7} />
  </>;
};
// chat is re-exported for the crowd beats
export {chat};
