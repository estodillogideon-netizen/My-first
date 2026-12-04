// 05 LIGHTS OUT v2 — 72 takes (1:41.6, avg 1.41 s/shot), one per beat of the voice. Seaside town: house fronts z 13.5 face the sea (-z),
// so "from the sea" = az 180. Kids' room at ROOM_P (0,0,9): bed front edge z 7.98, back wall/window z 6.8. Void at (0,0,-150): Sam faces -z.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {CLOCK_P, CANDY, STALL, PETE, PEEK, BENCH, SCHOOL_F, FRIDGE_NOTE, pos} from './places';
export const PROPS: Props = {};
const P = (x: number, y: number, z: number, r: number) => `pos:${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)},${r}`;
const V = (x: number, y: number, z: number, r: number) => P(x, y, z - 150, r);      // void-relative
const CK = P(CLOCK_P[0], 3.25, CLOCK_P[2] - 0.1, 1.2);
const PX = PETE.x, PF = PETE.front, bulb = (i: number) => { const k = i % 20, top = i >= 20; return P(PX - PETE.w / 2 - 0.3 + (k + 0.5) / 20 * (PETE.w + 0.6), top ? 5.0 : 2.72, PF - (top ? 0.2 : 0.4), 0.55); };
const T = (name: string, why: string, ...keys: ReturnType<typeof K>[]): Take => ({name, why, keys});
export const TAKES: Take[] = [
  T('lineup', 'TEST: the cast in their outfits, golden hour on the promenade', K(R.lineup, [P(5.6, 1.6, 12.2, 1.5)], 'MS', 180, 4, 40, {push: 1.02})),
  T('lineup2', 'TEST: close on suits / blazers', K(R.lineup2, [P(-5.6, 1.3, 12.2, 1.3)], 'MS', 175, 4, 40, {push: 1.02})),
];
export const KICKS: Kick[] = []; export const WHIPS: Whip[] = []; export const FLASHES: Flash[] = [];
void pos;
