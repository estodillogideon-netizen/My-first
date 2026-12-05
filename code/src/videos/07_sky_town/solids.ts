// 07 SKY TOWN solids: the sky town (kits/sky) + the town below the clouds (kits/below, at X0).
import {skySolids} from '../../engine/kits/sky/sky';
import {belowSolids} from '../../engine/kits/below/below';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...skySolids(), ...belowSolids()] as Box[];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'h_clouds0', kind: 'CAMIN', why: 'sky world: the camera is in open air outside an island rim or under it (there is no floor there, the cloud sea is 40 m below)'},
  {key: 'h_never0', kind: 'CAMIN', why: 'sky world: the camera is in open air outside an island rim or under it (there is no floor there, the cloud sea is 40 m below)'},
  {key: 'r_falls0', kind: 'CAMIN', why: 'sky world: the camera is in open air outside an island rim or under it (there is no floor there, the cloud sea is 40 m below)'},
  {key: 'i_snap20', kind: 'CAMIN', why: 'under the rope bridge in open air, looking up at Kai hanging'},
  {key: 'i_snap30', kind: 'CAMIN', why: 'under the rope bridge in open air'},
  {key: 'f_fall0', kind: 'CAMIN', why: 'the fall: deep in the cloud layer at y -140, open air'},
  {key: 'f_scream0', kind: 'CAMIN', why: 'the fall, open air'},
  {key: 'f_open0', kind: 'CAMIN', why: 'the fall, open air'},
  {key: 'e_face0', kind: 'CAMIN', why: 'sky world: the camera is in open air outside an island rim or under it (there is no floor there, the cloud sea is 40 m below) (below the lookout rim, looking up at the sister)'},
  {key: 'h_sky0', kind: 'CROP', why: 'EWS establishing: the group centre sits low in frame by design (island + sky), checked in stills'},
  {key: 'h_clouds0', kind: 'CROP', why: 'under-rim wide: the island hangs at the top of frame by design'},
  {key: 'd_town0', kind: 'CROP', why: 'province wide: downtown towers, centre framed off-axis by design'},
  {key: 'd_green0', kind: 'CROP', why: 'town green wide, checked in stills'},
  {key: 'd_green0', kind: 'OCCL', why: 'the big oak sits in the middle of the green by design; wide shot, nothing to read behind it'},
  {key: 't_sky0', kind: 'CROP', why: 'looking straight up at the islands from below: the island fills the frame, centre framing by design'},
  {key: 't_cages0', kind: 'CROP', why: 'straight-up shot of the caged island, checked in stills'},
  {key: 't_chains0', kind: 'CROP', why: 'looking up the chains, checked in stills'},
];
