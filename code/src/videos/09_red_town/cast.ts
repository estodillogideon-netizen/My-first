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
// ---- townspeople (2026-12-08 v2: "why is there no other people?"). Nobody wears red.
export const TOWN = [
  L('rt_t1', {body: 'man', skin: '#d9a47c', face: {brow: '#3a2a1a'}, hair: {color: '#3a2a1a', style: 'short'}, hat: {kind: 'cap', col: '#3a5a7a'},
    top: {kind: 'jacket', col: '#7a5a3a', col2: '#e8e0d0', col3: '#5a4028'}, pants: {col: '#3a4a6a', weave: 'denim'}, shoes: {col: '#3a2a1a', sole: '#1a1410'}}),
  L('rt_t2', {body: 'woman', skin: '#f0c8a8', face: {lashes: true, blush: true, brow: '#5a3a20', lip: '#b8806a'}, hair: {color: '#a8742a', style: 'ponytail'},
    top: {kind: 'raincoat', col: '#e8c030'}, pants: {col: '#4a4a52', weave: 'twill'}, shoes: {col: '#2a3a4a', boots: true, sole: '#1a2028'}}),
  L('rt_t3', {body: 'old', skin: '#e8c0a0', face: {brow: '#d8d8d8'}, hair: {color: '#d8d8d8', style: 'side'}, glasses: '#2a2a2a',
    top: {kind: 'cardigan', col: '#6a7a5a', col2: '#e8e0d0', col3: '#4a5a3a'}, pants: {col: '#5a5048', weave: 'twill'}, shoes: {col: '#3a2a1a', sole: '#1a1410'}}),
  L('rt_t4', {body: 'oldw', skin: '#f0d0b8', face: {lashes: true, brow: '#c8c8c8', lip: '#b08878'}, hair: {color: '#e0dcd8', style: 'bun'}, glasses: '#6a5a4a',
    top: {kind: 'peacoat', col: '#4a5a7a', col2: '#e8e0d0', col3: '#2a3a5a'}, pants: {col: '#3a3a42', weave: 'twill'}, shoes: {col: '#2a2420', sole: '#1a1410'}}),
  L('rt_t5', {body: 'teen', skin: '#8a5a3a', face: {brow: '#1a1008'}, hair: {color: '#1a1008', style: 'curly'},
    top: {kind: 'hoodie', col: '#3a7a4a', col2: '#2a2a30', col3: '#2a5a3a'}, pants: {col: '#2a2a32', weave: 'twill'}, shoes: {col: '#f0f0f0', sole: '#d8d8d8', laces: '#ffffff'}}),
  L('rt_t6', {body: 'boy', skin: '#f0c8a8', face: {freckles: true, blush: true, brow: '#6a4a2a'}, hair: {color: '#6a4a2a', style: 'buzz'},
    top: {kind: 'puffer', col: '#3a6aa8', col2: '#2a2a30', col3: '#2a4a7a'}, pants: {col: '#3a4a6a', weave: 'denim'}, shoes: {col: '#5a6a7a', sole: '#e8e8e8'}}),
  L('rt_t7', {body: 'woman', skin: '#b07a58', face: {lashes: true, blush: true, brow: '#1a1008', lip: '#9a6a5a'}, hair: {color: '#1a1008', style: 'bob'}, scarf: '#e8d8a0',
    top: {kind: 'puffer', col: '#2a3a5a', col2: '#e8e0d0', col3: '#1a2a4a'}, pants: {col: '#5a5a62', weave: 'twill'}, shoes: {col: '#2a2420', sole: '#1a1410'}}),
  L('rt_t8', {body: 'man', skin: '#c08860', face: {brow: '#1a1008'}, hair: {color: '#1a1008', style: 'buzz'}, hat: {kind: 'beanie', col: '#d8a830'},
    top: {kind: 'overalls', col: '#4a6a8a', col2: '#e8dcc0', col3: '#3a5a7a'}, pants: {col: '#4a6a8a', weave: 'denim'}, shoes: {col: '#5a4028', boots: true, sole: '#2a2018'}}),
];
