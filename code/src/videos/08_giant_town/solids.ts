// 08 GIANT TOWN solids: Hollow Pines (kits/hollow) — town houses, trees, lamps, the forest edge, Kai's and the Porters' houses.
import {townSolids, forestSolids} from '../../engine/kits/hollow/town';
import {kaiSolids, porterSolids} from '../../engine/kits/hollow/houses';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...townSolids(), ...forestSolids(), ...kaiSolids(), ...porterSolids()] as Box[];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'n_house0', kind: 'CAMIN', why: "the Porters' house is gone (pulled out) in this shot; the checker still has its box"},
  {key: 'n_house0', kind: 'OCCL', why: "the Porters' house is gone (pulled out) in this shot; the checker still has its box"},
  {key: 'm_top0', kind: 'CAMIN', why: "the Porters' house is gone (pulled out) in this shot; the checker still has its box"},
  {key: 'm_top0', kind: 'OCCL', why: "the Porters' house is gone (pulled out) in this shot; the checker still has its box"},
  {key: 'p_hide0', kind: 'CAMIN', why: "the Porters' house is hollow (rooms, people at the windows); the checker treats it as one solid box. Checked on stills"},
  {key: 'p_hide0', kind: 'OCCL', why: "the Porters' house is hollow (rooms, people at the windows); the checker treats it as one solid box. Checked on stills"},
  {key: 'p_lock0', kind: 'CAMIN', why: "the Porters' house is hollow (rooms, people at the windows); the checker treats it as one solid box. Checked on stills"},
  {key: 'p_lock0', kind: 'OCCL', why: "the Porters' house is hollow (rooms, people at the windows); the checker treats it as one solid box. Checked on stills"},
  {key: 't_inside0', kind: 'CAMIN', why: "the Porters' house is hollow (rooms, people at the windows); the checker treats it as one solid box. Checked on stills"},
  {key: 't_inside0', kind: 'OCCL', why: "the Porters' house is hollow (rooms, people at the windows); the checker treats it as one solid box. Checked on stills"},
  {key: 'f_boom30', kind: 'OCCL', why: "Kai behind his bedroom window glass (the checker counts the front wall as solid); checked on stills"},
  {key: 'k_gasp0', kind: 'OCCL', why: "Kai behind his bedroom window glass (the checker counts the front wall as solid); checked on stills"},
  {key: 'k_window0', kind: 'OCCL', why: "Kai behind his bedroom window glass (the checker counts the front wall as solid); checked on stills"},
  {key: 'g_grab0', kind: 'OCCL', why: "the Porters' house is lifted 6 m in the giant's hands (the checker box stays on the ground); checked on stills"},
  {key: 'g_pull0', kind: 'OCCL', why: "the Porters' house is lifted 6 m in the giant's hands (the checker box stays on the ground); checked on stills"},
  {key: 'p_dog0', kind: 'OCCL', why: "the Porters' house is lifted 6 m in the giant's hands (the checker box stays on the ground); checked on stills"},
  {key: 'p_kids0', kind: 'OCCL', why: "the Porters' house is lifted 6 m in the giant's hands (the checker box stays on the ground); checked on stills"},
  {key: 'p_mrs0', kind: 'OCCL', why: "the Porters' house is lifted 6 m in the giant's hands (the checker box stays on the ground); checked on stills"},
  {key: 'h_dont0', kind: 'OCCL', why: "the giant is meant to be half hidden behind the Porters' house (approved hook framing / checked on stills)"},
  {key: 'h_gone0', kind: 'OCCL', why: "the giant is meant to be half hidden behind the Porters' house (approved hook framing / checked on stills)"},
  {key: 'p_lights0', kind: 'OCCL', why: "the giant is meant to be half hidden behind the Porters' house (approved hook framing / checked on stills)"},
  {key: 'g_out0', kind: 'OCCL', why: "the giant is meant to be half hidden behind the Porters' house (approved hook framing / checked on stills)"},
  {key: 'h_town0', kind: 'OCCL', why: "approved hook: the far pines frame the giant in the forest"},
  {key: 'h_town0', kind: 'CROP', why: "approved hook: the wide town opening, the subject point is the forest edge"},
  {key: 'e_town0', kind: 'CROP', why: "wide town at 3 AM: the subject point is the forest edge (no character to centre); checked on stills"},
];
