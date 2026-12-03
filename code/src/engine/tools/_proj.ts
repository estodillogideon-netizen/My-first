import * as THREE from 'three';
import {camAt, ASPECT} from '../camera/camera';
const f = +(process.env.F ?? 2220), c = camAt(f / 30); const cam = new THREE.PerspectiveCamera(c.fov, ASPECT, 0.05, 500); cam.position.copy(c.p); cam.lookAt(c.l); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
console.log('cam', c.p.toArray().map((v) => v.toFixed(2)), 'look', c.l.toArray().map((v) => v.toFixed(2)));
const px = +(process.env.PX ?? 21), py = +(process.env.PY ?? 540); const v = new THREE.Vector3(px / 540 * 2 - 1, 1 - py / 960 * 2, 0.5).unproject(cam).sub(c.p).normalize();
for (const d of [1, 2, 3, 4, 6, 8, 12]) console.log('d', d, c.p.clone().addScaledVector(v, d).toArray().map((q) => q.toFixed(2)));
