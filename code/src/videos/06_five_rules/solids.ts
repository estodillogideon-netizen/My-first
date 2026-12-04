// 06 FIVE RULES solids: the autumn lake town (Maple Hollow). Rooms (ROOM_P) and the void (VOID_P) are drawn instead of the town in their shots.
import {autumnSolids} from '../../engine/kits/autumn/autumn';
export {ROOM_P, CLOCK_P} from './places';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...autumnSolids()] as Box[];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'r3_leo0', kind: 'CAMIN', why: 'reverse shot from inside the boathouse (the kids\' point of view), its front wall + doorway frame Leo'},
  {key: 'r3_leo0', kind: 'OCCL', why: 'Leo is seen through the doorway from inside'},
  {key: 'r3_knob0', kind: 'OCCL', why: 'CU of the hand on the knob in the doorway: the boathouse wall is the background, nothing covers the hand'},
  {key: 'r3_kids10', kind: 'OCCL', why: 'the kids are seen through the open doorway (the boathouse box covers them on purpose)'},
  {key: 'r5_square0', kind: 'CROP', why: 'one frame at the cut, high wide of the square'},
  {key: 'h_town0', kind: 'CROP', why: 'wide of the whole town: the subject box is the town, its centre sits low on purpose (checked on stills)'},
];
