// 09 RED TOWN solids: Ambervale (kits/redtown) — houses, lamps, siren tower, town hall, the near forest; Kai's house (hollow KaiHouse).
import {townSolids, forestSolids} from '../../engine/kits/redtown/town';
import {kaiSolids} from '../../engine/kits/hollow/houses';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...townSolids(), ...forestSolids(), ...kaiSolids()] as Box[];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
