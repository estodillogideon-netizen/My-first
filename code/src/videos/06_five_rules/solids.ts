// 06 FIVE RULES solids: the autumn lake town (Maple Hollow). Rooms (ROOM_P) and the void (VOID_P) are drawn instead of the town in their shots.
import {autumnSolids} from '../../engine/kits/autumn/autumn';
export {ROOM_P, CLOCK_P} from './places';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...autumnSolids()] as Box[];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
