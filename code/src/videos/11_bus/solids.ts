// 11 THE 3 AM BUS solids: Pine Hollow (houses, poles, the bus stop).
import {busTownSolids} from '../../engine/kits/bustown/town';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...busTownSolids()] as Box[];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
