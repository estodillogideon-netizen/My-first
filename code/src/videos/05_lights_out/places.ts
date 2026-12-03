// 05 LIGHTS OUT v2 — places shared by takes.ts (camera subjects) and set.tsx (staging). World metres.
// Town: sea z < -1, promenade z -1..4.5, road 4.5..11, sidewalk 11..13.5, front-row house fronts z 13.5 (facing the sea, -z).
// Rooms (kids room / kitchen) are drawn at ROOM_P instead of the town; the void under the bed at VOID_P (nothing else drawn).
import {houseAt, SCHOOL} from '../../engine/kits/seaside/seaside';
type V3 = [number, number, number];
export const ROOM_P: V3 = [0, 0, 9];
export const VOID_P: V3 = [0, 0, -150];
export const CLOCK_P: V3 = [6, 0, 2.6];            // promenade clock, between the lamps at x 0 and 12 (ry PI: dial + LIGHTS OUT sign face the sea)
export const CANDY = houseAt(-12.75);               // SWEET TIDE CANDY (x -12.75, w 7)
export const STALL: V3 = [CANDY.x + 0.6, 0, 12.55]; // glow-stick display stand on the sidewalk in front of the candy window
export const PETE = houseAt(-46.95);                // Mr. Peterson's house (2 floors, gable)
export const PEEK = houseAt(-54.7);                 // the house with one window still lit (Lantern Man looks in)
export const BENCH: V3 = [-40, 0, 0.9];             // promenade bench (faces the sea) — Grandpa + Sam at dusk
export const SCHOOL_F: V3 = [SCHOOL.x, 0, SCHOOL.front];
/** bedroom (local -> world): bed x -2.5..-0.45, z -2.12..-1.02 (world z 6.88..7.98), mattress top 0.62; window on the back wall z -2.2 (world 6.8) at x -0.9 */
export const RW = (x: number, y: number, z: number): V3 => [ROOM_P[0] + x, ROOM_P[1] + y, ROOM_P[2] + z];
export const BED_EDGE_Z = ROOM_P[2] - 1.02;          // 7.98: the front edge of the kid's bed (the black gap below)
export const FRIDGE_NOTE: V3 = RW(2.0, 1.42, -1.4);  // on the kitchen fridge door (faces +z)
export const TABLE: V3 = RW(0, 0.78, 0.9);           // kitchen table top centre
export const pos = (p: V3, r: number, dy = 0) => `pos:${p[0].toFixed(2)},${(p[1] + dy).toFixed(2)},${p[2].toFixed(2)},${r}`;
