// 06 FIVE RULES — places shared by takes.ts (camera subjects) and set.tsx (staging). World metres, autumn lake town (Maple Hollow).
// Lake z < -1, lakeside gravel path z -1..4 (top 0.06), road z 4..10.5 (top 0.0), brick sidewalk z 10.5..13 (top 0.12), shop fronts z 13 (face -z).
// Square x -14..14, z 13..38 (lawn top 0.05, N-S path top 0.13), fountain (0, 24), town hall front z 38. Pier x 36 (deck top 0.32), boathouse
// doorway at z -42.76. The kitchen is drawn at ROOM_P instead of the town; the hall behind the red door at KH (nothing else drawn).
import {homeAt, shopAt} from '../../engine/kits/autumn/autumn';
type V3 = [number, number, number];
export const SW = 0.12, PATH = 0.06, PIER = 0.32, SQ = 0.13;
export const ROOM_P: V3 = [0, 0, 9];
export const KH: V3 = [100, 0, -60];                 // the hall behind the red door (kids face +z)
export const BOARD: V3 = [-6, PATH, 2.8];            // town rules board (faces the lake, -z)
export const PWALL: V3 = [6, PATH, 2.8];             // board of MISSING posters (faces the lake)
export const S1 = shopAt(-30);                       // rule 1: shadows on this shop front
export const WALL_Z = 12.8;                          // shadow plane (in front of the storefront details)
export const CRACK: V3 = [30.5, SW, 11.85];   // between the lamps at x 24 and 39            // rule 2: the biggest crack in town (slab top 0.19)
export const DOOR: V3 = [36, 0.28, -42.76];          // rule 3: red door (boathouse doorway, opens inward -z)
export const LEO_DOOR: V3 = [36.05, PIER, -42.12];    // Leo at the door
export const TRUCK_Z = 7.6;                          // rule 4: the truck drives -x in the lane by the shops
export const ICE_P: V3 = [-26.4, 0, 9.65];           // the ice cream man stands at the kerb beside his stopped truck
export const LEO4: V3 = [-27.6, SW, 11.35];          // Leo on the sidewalk (rule 4)
export const HOME = homeAt(-30);                     // Leo's house (row 0, front z 34)
export const TABLE: V3 = [ROOM_P[0], ROOM_P[1] + 0.78, ROOM_P[2] + 0.9];   // kitchen table top centre (Bedroom 'kitchen')
export const LEO5: V3 = [0, SQ, 19.8];               // rule 5: Leo in the middle of the square (N-S path, south of the fountain)
export const LAMP_T: V3 = [-36, 3.6, 10.9];          // twist: the lamp with Leo's poster on its post
export const POSTER_T: V3 = [-36, 1.62, 10.79];      // poster on the post (faces the road, -z)
export const pos = (p: V3, r: number, dy = 0) => `pos:${p[0].toFixed(2)},${(p[1] + dy).toFixed(2)},${p[2].toFixed(2)},${r}`;
