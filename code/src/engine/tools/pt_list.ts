// Paper Town: print the house + tree layout near Main Street (for staging)
import {houseSpecs, treeSpecs, TOWER, LAMPS} from '../kits/papertown/town';
const hs = houseSpecs(); console.log('houses', hs.length, 'trees', treeSpecs().length, 'tower', TOWER);
for (const h of hs.filter((h) => Math.abs(h.z) < 20)) console.log(h.id, h.x.toFixed(1), h.z.toFixed(1), 'w', h.w.toFixed(1), 'd', h.d.toFixed(1), 'h', h.h.toFixed(1), h.floors, h.wall);
console.log('lamps', LAMPS.filter((l) => Math.abs(l[0]) < 40).map((l) => l.map((q) => q.toFixed(1)).join(',')).join(' | '));
console.log('trees near main', treeSpecs().filter((t) => Math.abs(t.z) < 16 && Math.abs(t.x) < 50).map((t) => `${t.x.toFixed(1)},${t.z.toFixed(1)}`).join(' '));
