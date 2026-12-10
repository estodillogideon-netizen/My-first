// 13 THE WALKING HOUSES solids: nothing the camera must avoid by rule (the houses move; the drone path is checked by stills).
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
