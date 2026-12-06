// 08 GIANT TOWN solids: Hollow Pines (kits/hollow) — town houses, trees, lamps, the forest edge, Kai's and the Porters' houses.
import {townSolids, forestSolids} from '../../engine/kits/hollow/town';
import {kaiSolids, porterSolids} from '../../engine/kits/hollow/houses';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...townSolids(), ...forestSolids(), ...kaiSolids(), ...porterSolids()] as Box[];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
