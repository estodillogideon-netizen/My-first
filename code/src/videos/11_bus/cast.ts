// 11 THE 3 AM BUS cast (2026-12-09). Realistic muted night clothes. Eli 16 (grey hoodie over a tee), Lily 8 (yellow pajamas), Mia 16 (the girl
// on the bus: denim jacket she vanished in), Noah 9, Mom (robe), the Dad-copy (in a cardigan, too neat), the real Dad (older, beard, the bus driver).
import {registerLook} from '../../engine/chars/roblox';
const L = registerLook;
export const ELI = L('eli_bus', {body: 'teen', skin: '#e2ae88', face: {brow: '#2a1a10'}, hair: {color: '#2a1a10', style: 'side'},
  top: {kind: 'hoodie', col: '#5a5e66', col2: '#2a2c30', col3: '#4a4e56'}, pants: {col: '#2e3440', weave: 'denim'}, shoes: {col: '#d8d8d0', sole: '#c8c8c0', laces: '#e8e8e0'}});
export const ELI_PJ = L('eli_bus_pj', {body: 'teen', skin: '#e2ae88', face: {brow: '#2a1a10'}, hair: {color: '#2a1a10', style: 'side'},
  top: {kind: 'tee', col: '#6a7480', col2: '#e8e0d0', col3: '#5a6470'}, pants: {col: '#3a4250', weave: 'cotton'}, shoes: {col: '#3a3a40', slippers: true, sole: '#2a2a30'}});
export const LILY = L('lily_bus', {body: 'small', skin: '#e8b890', face: {lashes: true, blush: true, brow: '#6a4a2a'}, hair: {color: '#6a4a2a', style: 'pigtails', tie: '#e8c040'},
  top: {kind: 'pajamas', col: '#e8d080', col2: '#f4efe2', col3: '#c8b060', print: 'stars'}, shoes: {col: '#f0e0c0', slippers: true, sole: '#d8c8a8'}});
export const MIA = L('mia_bus', {body: 'girl', skin: '#c98e68', face: {lashes: true, brow: '#1a1008', lip: '#9a6a5a'}, hair: {color: '#1a1008', style: 'long'},
  top: {kind: 'jacket', col: '#5a7090', col2: '#e8e0d0', col3: '#4a6080'}, pants: {col: '#2a2a32', weave: 'twill'}, shoes: {col: '#e8e8e8', sole: '#d8d8d8'}});
export const NOAH = L('noah_bus', {body: 'boy', skin: '#c98e68', face: {blush: true, brow: '#1a1008'}, hair: {color: '#1a1008', style: 'curly'},
  top: {kind: 'pajamas', col: '#7a9cc6', col2: '#f4efe2', col3: '#5a7aa6', print: 'dinos'}, shoes: {col: '#3a4a6a', slippers: true}});
export const MOM = L('mom_bus', {body: 'woman', skin: '#e2ae88', face: {lashes: true, brow: '#2a1a10', lip: '#a87a6a'}, hair: {color: '#3a2416', style: 'bob'},
  top: {kind: 'robe', col: '#8a7a8a', col2: '#e8e0d8', col3: '#6a5a6a'}, pants: {col: '#c8c0c8', weave: 'cotton'}, shoes: {col: '#d8c8c8', slippers: true, sole: '#b8a8a8'}});
export const DAD = L('dad_bus', {body: 'man', skin: '#e2ae88', face: {brow: '#2a1a10'}, hair: {color: '#2a1a10', style: 'short'},
  top: {kind: 'cardigan', col: '#6a5a48', col2: '#e8e0d0', col3: '#5a4a38'}, pants: {col: '#3a3a40', weave: 'twill'}, shoes: {col: '#2a2018', slippers: true}});
export const REAL_DAD = L('rdad_bus', {body: 'man', skin: '#d8a07c', face: {brow: '#5a4a3a', beard: '#5a4a3a', wrinkles: true}, hair: {color: '#5a4a3a', style: 'short'}, hat: {kind: 'cap', col: '#2a3a2a'},
  top: {kind: 'jacket', col: '#3a4a3a', col2: '#c8c0b0', col3: '#2a3a2a'}, pants: {col: '#2a2a2a', weave: 'denim'}, shoes: {col: '#2a2018', boots: true}});
/** the boy in the neighbour's window (the hook) + his mother */
export const WIN_KID = L('winkid_bus', {body: 'boy', skin: '#f2c8a8', face: {freckles: true, brow: '#a8742a'}, hair: {color: '#a8742a', style: 'short'},
  top: {kind: 'pajamas', col: '#8a9ab0', col2: '#f4efe2', col3: '#6a7a90', print: 'stripes'}, shoes: {col: '#4a4a52', slippers: true}});
export const WIN_MOM = L('winmom_bus', {body: 'woman', skin: '#f0c8a8', face: {lashes: true, brow: '#5a3a20', lip: '#b8806a'}, hair: {color: '#5a3a20', style: 'long'},
  top: {kind: 'nightie', col: '#a8b0b8', col2: '#e8e0d8', col3: '#8890a0'}, shoes: {col: '#d8d0c8', slippers: true}});
