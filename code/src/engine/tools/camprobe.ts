// camprobe: print the camera position at the start / middle / end of each named shot (debug: rooms have no solids in the checker)
import {camAt} from '../camera/camera';
import {SHOT_REAL} from '@story/timeline';
import {shotEndReal} from '../core/clock';
const names = (process.env.SHOTS ?? '').split(',').filter(Boolean);
for (const n of names) { const a = SHOT_REAL[n], b = shotEndReal(n);
  const out = [a + 0.02, (a + b) / 2, b - 0.05].map((t) => { const c = camAt(t); return `(${c.p.x.toFixed(2)},${c.p.y.toFixed(2)},${c.p.z.toFixed(2)})`; });
  console.log(n.padEnd(12), out.join(' ')); }
