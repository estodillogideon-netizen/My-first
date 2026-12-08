// 09 RED TOWN cast (2026-12-08). Nobody wears red. Kai: yellow hoodie, shorts (the bandaged knees show), yellow sneakers.
// Mom: mustard cardigan, long dark hair. Two town kids for the yellow-shoes shot.
import {registerLook} from '../../engine/chars/roblox';
const L = registerLook;
const KAI_LOOK: Parameters<typeof L>[1] = {body: 'boy', skin: '#e2ae88', face: {freckles: true, blush: true, brow: '#3a2416'}, hair: {color: '#3a2416', style: 'spiky'},
  top: {kind: 'hoodie', col: '#f2c230', col2: '#3a3a40', col3: '#d8a820'}, pants: {col: '#3a4a6a', weave: 'denim', shorts: true}, shoes: {col: '#f6d43a', sole: '#f4f0e8', laces: '#ffffff'}, bandage: {}};
export const KAI = L('kai_rt', KAI_LOOK);
/** after he trips in the woods: the left bandage torn, the knee bleeding RED */
export const KAI_RIP = L('kai_rt_rip', {...KAI_LOOK, bandage: {rip: 'l'}});
export const MOM = L('mom_rt', {body: 'woman', skin: '#e2ae88', face: {lashes: true, blush: true, brow: '#2a1a10', lip: '#b07a6a'}, hair: {color: '#2a1a12', style: 'long'},
  top: {kind: 'cardigan', col: '#d8a830', col2: '#f4efe2', col3: '#b88a20'}, pants: {col: '#4a4a52', weave: 'twill'}, shoes: {col: '#5a4a3a', sole: '#2a2018'}});
export const GIRL = L('girl_rt', {body: 'girl', skin: '#c98e68', face: {lashes: true, blush: true, brow: '#2a1a10'}, hair: {color: '#2a1a10', style: 'pigtails', tie: '#f2c230'},
  top: {kind: 'raincoat', col: '#f6d43a'}, pants: {col: '#3a5a8a', weave: 'denim'}, shoes: {col: '#f2c230', boots: true, sole: '#d8a820'}});
