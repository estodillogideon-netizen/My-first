// 08 GIANT TOWN cast (2026-12-06). Night clothes: pajamas, robes, a nightie; Mr. Porter still dressed (cardigan, glasses).
// Kai = the hero (blue pajamas with moons, wild brown hair, a red bracelet the story draws on his wrist; his shoes are always a bit small).
import {registerLook} from '../../engine/chars/roblox';
const L = registerLook;
export const KAI = L('kai_gt', {body: 'boy', skin: '#d9a07a', face: {freckles: true, blush: true, brow: '#3a2416'}, hair: {color: '#4a2c18', style: 'spiky'},
  top: {kind: 'pajamas', col: '#34508e', col2: '#f2d36a', col3: '#283f72', print: 'moons'}, pants: {col: '#34508e', weave: 'cotton'}, shoes: {col: '#e8e4dc', slippers: true, sole: '#8a8a90'}});
export const MOM = L('mom_gt', {body: 'woman', skin: '#e2ae88', face: {lashes: true, blush: true, brow: '#4a2a16', lip: '#b04a5a'}, hair: {color: '#5a321a', style: 'ponytail', tie: '#f2d36a'},
  top: {kind: 'robe', col: '#c86a7a', col2: '#f6e8ea', col3: '#a8505e'}, pants: {col: '#f0e6ea', weave: 'cotton'}, shoes: {col: '#f6e8ea', slippers: true, sole: '#c8a8b0'}});
export const MR_P = L('mr_porter', {body: 'man', skin: '#efc6a8', face: {mustache: '#6a4a2a', brow: '#6a4a2a', blush: true, wrinkles: true}, hair: {color: '#6a4a2a', style: 'side'},
  top: {kind: 'cardigan', col: '#8a6a3a', col2: '#f4efe2', col3: '#6a5030'}, pants: {col: '#4a4a52', weave: 'twill'}, shoes: {col: '#3a2a20', sole: '#1a1410'}, glasses: '#2a2a2a'});
export const MRS_P = L('mrs_porter', {body: 'woman', skin: '#efc6a8', face: {lashes: true, blush: true, brow: '#8a5a2a', lip: '#c03a4a'}, hair: {color: '#c8803a', style: 'bob'},
  top: {kind: 'nightie', col: '#9ac0e0', col2: '#ffffff', col3: '#7aa0c8', print: 'dots'}, shoes: {col: '#f4f0f8', slippers: true, sole: '#c8c0d0'}});
export const P_KIDS: string[] = [
  L('pkid0', {body: 'girl', skin: '#efc6a8', face: {lashes: true, blush: true, freckles: true, brow: '#8a5a2a'}, hair: {color: '#c8803a', style: 'pigtails', tie: '#ff7eb6'}, top: {kind: 'nightie', col: '#f6a8c8', col2: '#ffffff', col3: '#e06a92', print: 'hearts'}, shoes: {col: '#ffffff', slippers: true}}),
  L('pkid1', {body: 'boy', skin: '#efc6a8', face: {blush: true, freckles: true, brow: '#6a4a2a'}, hair: {color: '#6a4a2a', style: 'short'}, top: {kind: 'pajamas', col: '#4ab05a', col2: '#ffffff', col3: '#3a8a4a', print: 'dinos'}, pants: {col: '#4ab05a'}, shoes: {col: '#3a3a40', slippers: true}}),
  L('pkid2', {body: 'small', skin: '#efc6a8', face: {blush: true, lashes: true, brow: '#8a5a2a', eyeK: 1.1}, hair: {color: '#c8803a', style: 'curly'}, top: {kind: 'pajamas', col: '#f2c230', col2: '#ffffff', col3: '#d8a020', print: 'stars'}, pants: {col: '#f2c230'}, shoes: {col: '#ffffff', slippers: true}}),
];
/** flashback (twelve years ago): Mom and Dad young, in coats, in the forest */
export const MOM_Y = L('mom_young', {body: 'woman', skin: '#e2ae88', face: {lashes: true, blush: true, brow: '#4a2a16', lip: '#c04a5a'}, hair: {color: '#5a321a', style: 'long'},
  top: {kind: 'raincoat', col: '#e0453a'}, pants: {col: '#2f4a7a', weave: 'denim'}, shoes: {col: '#3a2a20', boots: true, sole: '#1a1410'}});
export const DAD_Y = L('dad_young', {body: 'man', skin: '#c98e68', face: {beard: '#2a1a10', brow: '#2a1a10', blush: true}, hair: {color: '#2a1a10', style: 'short'},
  top: {kind: 'jacket', col: '#3a6a4a', col2: '#f4efe2'}, pants: {col: '#5a4a3a', weave: 'twill'}, shoes: {col: '#3a2a20', boots: true, sole: '#1a1410'}, hat: {kind: 'beanie', col: '#c8423a', col2: '#f4efe2'}});
