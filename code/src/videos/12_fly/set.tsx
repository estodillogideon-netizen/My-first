// 12 FLY: the 11_bus sets + town life like the reference shorts: dead leaves drifting and tumbling through the air all
// around the camera (parallax that shows every move), all in the hook street.
import React, {useMemo} from 'react';
import * as THREE from 'three';
export * from '../11_bus/set';
import {SetAfter as BusAfter} from '../11_bus/set';
import {SKIP_VERGE} from '../../engine/kits/bustown/town';
SKIP_VERGE.push(-10.9);   // the dead tree right in front of the boy's window: the drone flies through its place
const N = 700, BOX = 26;
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const Leaves: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const mesh = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.11, 0.075), m = new THREE.MeshStandardMaterial({color: '#6b4a2c', roughness: 0.9, side: THREE.DoubleSide});
    const im = new THREE.InstancedMesh(g, m, N); im.frustumCulled = false;
    const c = new THREE.Color(); for (let i = 0; i < N; i++) im.setColorAt(i, c.set(['#6b4a2c', '#7a3a22', '#5a5030', '#8a6a3a'][i % 4]).multiplyScalar(0.7 + 0.5 * rnd(i + 9)));
    return im; }, []);
  const o = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    const fall = 0.55 + 0.5 * rnd(i + 3), wind = 1.1 + 0.8 * rnd(i + 5);   // m/s: falling + blowing along the street (-x, with the bus)
    const wrap = (v: number, c: number) => c + ((((v - c) % BOX) + BOX * 1.5) % BOX) - BOX / 2;
    const x = wrap(rnd(i) * 400 - wind * t + 0.4 * Math.sin(t * 1.3 + i), cam.x);
    const y = 0.05 + ((((rnd(i + 1) * 40 - fall * t) % 9) + 9) % 9);
    const z = wrap(rnd(i + 2) * 400 + 0.5 * Math.sin(t * 0.9 + i * 0.7), cam.z);
    o.position.set(x, y, z); o.rotation.set(t * (2 + 3 * rnd(i + 6)) + i, t * (1.5 + 2 * rnd(i + 7)), t * 2.5 * rnd(i + 8));
    o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};
/** a soft cool fill that travels with the camera (reference shorts: subjects always readable, even at night) */
const CamFill: React.FC<{cam: THREE.Vector3}> = ({cam}) => <pointLight position={[cam.x, cam.y + 0.8, cam.z]} intensity={5} distance={16} decay={1.2} color="#a8bce6" />;
export const SetAfter: React.FC<any> = (p) => <><BusAfter {...p} /><Leaves t={p.f / 30} cam={p.cam} /><CamFill cam={p.cam} /></>;
