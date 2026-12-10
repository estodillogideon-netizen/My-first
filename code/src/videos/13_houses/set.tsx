// 13 THE WALKING HOUSES v1 (2026-12-10) - Crooked Creek at midnight: realistic houses on long wooden legs, the big moonlit hill with
// the mouth on top. One set per beat; the drone camera (takes.ts CAMPATH) flies through them.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {WalkHouse, setHouseLights, type HouseSpec} from '../../engine/kits/walkhouses/houses';
import {Valley, Mouth, HillSky, HillGrass, LowMist, DirtPatch, HILL, groundY} from '../../engine/kits/walkhouses/land';
import {parked, type HouseState, type Move} from '../../engine/kits/walkhouses/gait';
import {Roblox} from '../../engine/chars/roblox';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {OUTSIDE, FOLK_NIGHT} from './cast';
import {winSlots} from '../../engine/kits/bustown/town';
import {houseState, rigOf} from '../../engine/kits/walkhouses/houses';
import type {RExpr} from '../../engine/chars/roblox';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'houses/voice_v2.wav', bed: 'houses/bed_v1.wav'};
export const useSetData = () => null;
export const SSAA: Record<string, number> = {};
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const PI = Math.PI;

/** a house on the hill: past the lip it falls into the throat */
const falls = (s: HouseState): HouseState => { const dy = Q.dropOf(s.x, s.z); if (dy <= 0) return s;
  return {...s, y: s.y - dy, rx: s.rx + Math.min(1.1, dy * 0.06), feet: s.feet.map((f) => [f[0], f[1] - dy, f[2]]), knees: s.knees.map((k) => [k[0], k[1] - dy, k[2]]), hips: s.hips.map((h) => [h[0], h[1] - dy, h[2]])}; };
/** the family inside a house, at its lit windows (body-local: front wall at z +d/2, bustown window slot lx mirrored by the house's PI turn) */
const EXPR: RExpr[] = ['worried', 'neutral', 'smile', 'scared', 'wow', 'neutral'];
const WindowFolk: React.FC<{spec: HouseSpec; t: number; mood?: RExpr}> = ({spec, t, mood}) => {
  if (spec.kind !== 'home' || !spec.lit) return null;
  const sl = winSlots(spec.w), o: React.ReactNode[] = []; let n = 0;
  for (const i of [2, 0, 3, 1]) { if (!spec.lit[i] || n >= 2) continue; const k = spec.seed * 3 + i, who = FOLK_NIGHT[k % FOLK_NIGHT.length], wave = (k % 4 === 1) ? 0.8 : 0;
    o.push(<Roblox key={i} c={{who, p: [-sl[i].lx + (Q.rnd(k) - 0.5) * 0.3, i < 2 ? 1.15 : 4.0, spec.d / 2 - 0.62], ry: (Q.rnd(k + 1) - 0.5) * 0.5, t: t + k, expr: mood ?? EXPR[k % EXPR.length],
      look: 0.4 * Math.sin(t * 0.7 + k), blink: true, wave, waveT: t + k}} />); n++; }
  return <>{o}</>;
};
/** a house; families in its windows when the camera is close */
const H: React.FC<{spec: HouseSpec; move: Move; t: number; hill?: boolean; cam?: THREE.Vector3; folk?: number; mood?: RExpr}> = ({spec, move, t, hill, cam, folk = 70, mood}) => {
  let near = false; if (cam && folk > 0) { const s = houseState(rigOf(spec), move, t, spec.seed, hill ? groundY : undefined); near = Math.hypot(s.x - cam.x, s.y - cam.y, s.z - cam.z) < folk; }
  return <WalkHouse spec={spec} move={move} t={t} ground={hill ? groundY : undefined} post={hill ? falls : undefined}>{near ? <WindowFolk spec={spec} t={t} mood={mood} /> : null}</WalkHouse>;
};

export const SetBefore: React.FC<P> = ({f, cam}) => {
  const t = f / 30, n = shotAt(f).name;
  setHouseLights(1);
  const world = <><Valley /><HillSky cam={cam} /><LowMist cam={cam} t={t} c={[0, 0, 105]} r={110} n={160} op={0.12} /></>;
  switch (n) {
    // ---------------------------------------------------------------- THE HOOK
    case 'a_town':
      return <>{world}<Mouth open={0} t={t} />{Q.TOWN_WALK.map((w) => <H key={w.spec.id} spec={w.spec} move={w.move} t={t} cam={cam} />)}</>;
    case 'a_eaten':
      return <>{world}<Mouth open={Q.mouthOpenA(t)} t={t} chew={0} /><HillGrass t={t} />
        {Q.HILL_LINE.map((w) => <H key={w.spec.id} spec={w.spec} move={w.move} t={t} hill cam={cam} mood="scared" />)}</>;
    case 'a_mine':
      return <>{world}<Mouth open={0} t={t} /><H spec={Q.TINY} move={Q.TINY_A} t={t} />
        {Q.LOST_PATCHES.map((p, i) => <DirtPatch key={i} x={p.x} z={p.z} ry={p.ry} w={p.w} d={p.d} />)}</>;
    case 'b_stand': {
      return <>{world}<Mouth open={0} t={t} />
        {Q.ROW_N.map((r, k) => <H key={r.spec.id} spec={r.spec} move={Q.rowWalk(r.x, r.spec.d, k)} t={t} cam={cam} />)}
        {Q.ROW_S.map((r) => <H key={r.spec.id} spec={r.spec} move={parked(r.x, -9 - r.spec.d / 2, 0)} t={t} cam={cam} />)}</>; }
    case 'b_rule': {
      const k = Q.sm((t - Q.RULE_T + 0.3) / 0.5);
      return <>{world}<Mouth open={0} t={t} />
        {Q.ROW_N.map((r, i) => <H key={r.spec.id} spec={r.spec} move={Q.ruleWalk(i)} t={t} cam={cam} />)}
        {Q.ROW_S.slice(0, 2).map((r) => <H key={r.spec.id} spec={r.spec} move={parked(r.x - 30, -9 - r.spec.d / 2, 0)} t={t} />)}
        <Roblox c={{who: OUTSIDE, p: Q.MAN.p, ry: -PI * 0.1 + 0.5 * k, t, expr: k > 0.5 ? 'scared' : 'worried', look: 0.6 * k, blink: true,
          arms: {flex: 1.2 * k, abd: 0.4, elbow: 1.6 * k, k}}} /></>; }
    case 'b_lost': {
      const turn = Q.sm((t - R.b_lost) / 1.2);
      return <>{world}<Mouth open={0} t={t} />
        {Q.LOST_PATCHES.map((p, i) => <DirtPatch key={i} x={p.x} z={p.z} ry={p.ry} w={p.w} d={p.d} />)}
        {Q.LOST_PARKED.map((p) => <H key={p.spec.id} spec={p.spec} move={parked(p.x, p.z, p.ry)} t={t} />)}
        <Roblox c={{who: OUTSIDE, p: Q.MAN.p, ry: PI * 0.2 + turn * PI * 1.3, t, expr: 'scared', look: -0.5 + turn, blink: true}} /></>; }
    default:
      return <>{world}<Mouth open={0} t={t} /></>;
  }
};
// ------------------------------------------------------------------ after: drifting leaves round the camera, camera fill
const N = 500, BOX = 26;
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const Leaves: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const mesh = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.1, 0.07), m = new THREE.MeshStandardMaterial({color: '#5a6a34', roughness: 0.9, side: THREE.DoubleSide});
    const im = new THREE.InstancedMesh(g, m, N); im.frustumCulled = false;
    const c = new THREE.Color(); for (let i = 0; i < N; i++) im.setColorAt(i, c.set(['#5a6a34', '#7a5a2c', '#6a7a3a', '#8a6a3a'][i % 4]).multiplyScalar(0.7 + 0.5 * rnd(i + 9)));
    return im; }, []);
  const o = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    const fall = 0.45 + 0.4 * rnd(i + 3), wind = 0.9 + 0.7 * rnd(i + 5);
    const wrap = (v: number, c: number) => c + ((((v - c) % BOX) + BOX * 1.5) % BOX) - BOX / 2;
    const x = wrap(rnd(i) * 400 + wind * t + 0.4 * Math.sin(t * 1.3 + i), cam.x);
    const z = wrap(rnd(i + 2) * 400 + 0.5 * Math.sin(t * 0.9 + i * 0.7), cam.z);
    const y = cam.y - 4 + ((((rnd(i + 1) * 40 - fall * t) % 10) + 10) % 10);
    o.position.set(x, Math.max(groundY(x, z) + 0.05, y), z); o.rotation.set(t * (2 + 3 * rnd(i + 6)) + i, t * (1.5 + 2 * rnd(i + 7)), t * 2.5 * rnd(i + 8));
    o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};
const CamFill: React.FC<{cam: THREE.Vector3}> = ({cam}) => <pointLight position={[cam.x, cam.y + 0.8, cam.z]} intensity={5} distance={18} decay={1.2} color="#a8bce6" />;
export const SetAfter: React.FC<P> = ({f, cam}) => <><Leaves t={f / 30} cam={cam} /><CamFill cam={cam} /></>;
void HILL;
