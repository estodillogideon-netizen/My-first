// 05 LIGHTS OUT solids: suburb houses + lamps. ROOM_P = where the kid's bedroom sits (only drawn in room shots, like 02).
import {suburbSolids} from '../../engine/kits/suburb/suburb';
type Box = [number, number, number, number, number, number, string];
export const ROOM_P: [number, number, number] = [0, 0, 9];
export const CLOCK_P: [number, number, number] = [3.0, 0, 6.2];
export const SOLIDS: Box[] = [...suburbSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
