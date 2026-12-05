// 07 SKY TOWN solids: the sky town (kits/sky) + the town below the clouds (kits/below, at X0).
import {skySolids} from '../../engine/kits/sky/sky';
import {belowSolids} from '../../engine/kits/below/below';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...skySolids(), ...belowSolids()] as Box[];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
