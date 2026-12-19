// 21 SEARCH HISTORY: where and when things happen (world metres, real seconds).
import {SHOT_REAL as R, WORDS} from './timeline';
import {lotById, leoLot, lotW, rnd, PH, doorOfLot, type V3} from '../../engine/kits/searchhistory/town';
import {sAt, BATH, DINING, LEOR} from '../../engine/kits/searchhistory/rooms';
export {rnd, lotW, PH, sAt, lotById};
export const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
export const S5 = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * Math.min(1, Math.max(0, u));
export const mixV = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
/** first word matching re at or after t0 (start time) */
export const wordAt = (re: RegExp, t0 = 0) => { const w = WORDS.find((q) => q[1] >= t0 - 0.05 && re.test(q[0])); return w ? w[1] : t0; };
export const T = R;

// ---- a_town / a_rule: the neighbour (N10, the cream ranch next to Leo's) picks the paper up off his drive; his forehead lights up
export const NBR_LOT = lotById('N10');
/** the neighbour's spot on his drive (world), facing the street (+z) */
export const NBR: V3 = [NBR_LOT.x - 2.0, 0.03, -9.6];
export const PAPER: V3 = [NBR[0] + 0.15, 0.08, NBR[2] + 0.55];
export const LEO_LOT = leoLot();
/** a_town extras (world): a jogger on the S sidewalk, a mom watering the flowers, a man washing his SUV, kids at the bus stop */
export const JOG = {z: 5.9, x0: 19, v: -3.2};
export const EXTRAS: {who: number; p: V3; ry: number; act: 'water' | 'wash' | 'wait' | 'wave' | 'phone'; txt: string}[] = [
  {who: 1, p: [lotById('S10').x + 4.0, 0.05, 13.8], ry: PI(), act: 'water', txt: 'why is my lawn sad'},
  {who: 2, p: [lotById('N32').x + 1.0, 0.05, -11.5], ry: 0.4, act: 'wash', txt: 'is a minivan a personality'},
  {who: 3, p: [lotById('S-12').x - 5.0, 0.05, 7.3], ry: PI() - 0.3, act: 'phone', txt: 'how to quit my book club'},
  {who: 4, p: [lotById('N-34').x + 5.5, 0.05, -7.5], ry: 0.3, act: 'wave', txt: 'can i return a dog'}];
function PI() { return Math.PI; }

// ---- rooms
export const B = (x: number, y: number, z: number) => sAt('bath', x, y, z);
export const DN = (x: number, y: number, z: number) => sAt('dining', x, y, z);
export const LR = (x: number, y: number, z: number) => sAt('leo', x, y, z);
/** Dad at the vanity, facing the mirror (-z) */
export const DAD_SINK: V3 = B(BATH.sink[0] + 0.05, 0, BATH.sink[2] + 1.15);
/** the dinner seats (world) + which way each faces */
export const SEAT = Object.fromEntries(Object.entries(DINING.seats).map(([k, [x, , z, ry]]) => [k, {p: DN(x, 0, z), ry}])) as Record<string, {p: V3; ry: number}>;
/** Leo lying in his bed (head north) */
export const LEO_BED: V3 = LR(LEOR.bed[0], 0.06, LEOR.bed[2] + 0.03);
/** Leo's nightstand (world) */
export const LEOR_STAND: V3 = LR(LEOR.stand[0], LEOR.stand[1], LEOR.stand[2]);
/** Leo's front door (world, on the porch side) */
export const DOOR_LEO: V3 = doorOfLot(LEO_LOT);
