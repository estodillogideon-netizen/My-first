// 09 RED TOWN solids: Ambervale (kits/redtown) — houses, lamps, siren tower, town hall, the near forest; Kai's house (hollow KaiHouse).
import {townSolids, forestSolids} from '../../engine/kits/redtown/town';
import {kaiSolids} from '../../engine/kits/hollow/houses';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...townSolids(), ...forestSolids(), ...kaiSolids()] as Box[];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'h_town0', kind: 'CROP', why: 'drone wide of the whole town at sunset: the subject point is in the air over the plaza (no character to centre); checked on stills'},
  {key: 'h_siren0', kind: 'OCCL', why: 'the siren tower IS the subject (the point sits inside its open steel lattice); checked on stills'},
];
