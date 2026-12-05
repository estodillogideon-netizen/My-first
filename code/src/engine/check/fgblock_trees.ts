// Foreground-wipe finder (07 Sky Town v2): every frame where a tree crown or a lamp post passes close in front of the lens and fills
// a big part of the frame. Prints merged frame ranges per shot + which tree. Run:
//   VIDEO=07_sky_town npx tsx --tsconfig src/videos/$VIDEO/tsconfig.json src/engine/check/fgblock_trees.ts
import * as THREE from 'three';
import {TOTAL} from '../core/clock';
import {camAt, applyCam, ASPECT} from '../camera/camera';
import {skyTrees} from '../kits/sky/sky';
import {belowTrees} from '../kits/below/below';

type Occ = {name: string; c: THREE.Vector3; r: number};
const occ: Occ[] = [];
skyTrees().forEach((T, i) => occ.push({name: `skyTree${i}@${T.p[0].toFixed(1)},${T.p[2].toFixed(1)}`, c: new THREE.Vector3(T.p[0], 2.9 * T.s, T.p[2]), r: 1.7 * T.s}));
belowTrees().forEach((T, i) => occ.push({name: `belowTree${i}@${T.p[0].toFixed(1)},${T.p[2].toFixed(1)}`, c: new THREE.Vector3(T.p[0], 2.9 * T.s, T.p[2]), r: 1.7 * T.s}));
for (let x = -30; x <= 30; x += 10) for (const z of [-3.3, 3.3]) if (Math.abs(x) >= 8) for (const y of [0.8, 1.8, 2.8, 3.4])   // sky lamp posts (sampled)
  occ.push({name: `lamp@${x},${z}`, c: new THREE.Vector3(x, y, z), r: 0.3});

const cam = new THREE.PerspectiveCamera(40, ASPECT, 0.05, 80), hits: Record<string, number[]> = {};
for (let fr = 0; fr < TOTAL; fr++) {
  const c = camAt(fr / 30); applyCam(cam, c); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const tanV = Math.tan(cam.fov * Math.PI / 360), tanH = tanV * cam.aspect;
  for (const o of occ) {
    const d = o.c.distanceTo(c.p), dS = c.anchor.distanceTo(c.p); if (d > 25 || d > dS - o.r) continue;   // only things between the lens and the subject
    const n = o.c.clone().project(cam); if (n.z > 1 || n.z < -1 && d > o.r) continue;   // behind the camera
    const ang = o.r / Math.max(0.05, d) / tanH;                                         // occluder radius as a fraction of half the frame width
    if (d < o.r || ang > 0.45 && Math.abs(n.x) < 1 + ang && Math.abs(n.y) < 1 + ang * cam.aspect) { const h = (hits[`${c.key} ${o.name}`] ??= []); if (h[h.length - 1] !== fr) h.push(fr); }
  }
}
const ranges = (a: number[]) => { const o: string[] = []; let s = a[0], p = a[0]; for (const f of a.slice(1).concat([1e9])) { if (f !== p + 1) { o.push(s === p ? `${s}` : `${s}-${p}`); s = f; } p = f; } return o.join(','); };
for (const [k, a] of Object.entries(hits).sort((x, y) => x[1][0] - y[1][0])) console.log(`FGWIPE ${k.padEnd(46)} x${String(a.length).padStart(3)}  f${ranges(a)}`);
console.log(`occluders checked: ${occ.length}, frames: ${TOTAL}, hits: ${Object.keys(hits).length}`);
