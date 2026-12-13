// 16 THE GLASS TOWN cast (2026-12-13): Clearwater in summer - tees, shorts, sundresses, caps, bucket hats, sneakers and sandals.
// ME (the narrator, 13: teal tee, cargo shorts), PIP (his little brother, 6: yellow dino tee), MR. OKAFOR (the glass man: navy overalls,
// safety glasses), GRANDMA LU (rose cardigan, white bun, round glasses), MOM, DAD, townsfolk + kids.
import {registerLook} from '../../engine/chars/roblox';
const L = registerLook;
export const ME = L('me_gt', {body: 'teen', skin: '#c98e68', face: {blush: true, brow: '#1a1008'}, hair: {color: '#1a1008', style: 'curly'},
  top: {kind: 'tee', col: '#2a9aa8', col2: '#f2ece0', col3: '#1e7a88'}, pants: {col: '#8a7a5a', weave: 'twill', shorts: true}, shoes: {col: '#f2f0ea', sole: '#d8d4cc', laces: '#2a9aa8'}});
export const PIP = L('pip_gt', {body: 'small', skin: '#c98e68', face: {blush: true, freckles: true, brow: '#1a1008'}, hair: {color: '#1a1008', style: 'curly'},
  top: {kind: 'tee', col: '#f2c440', col2: '#f2ece0', col3: '#e0a828', print: 'dinos'}, pants: {col: '#2a5a8a', weave: 'denim', shorts: true}, shoes: {col: '#d83a32', sole: '#f2f0ea'}});
export const OKAFOR = L('okafor_gt', {body: 'man', skin: '#6a4028', face: {brow: '#1a1008', beard: '#2a2420'}, hair: {color: '#1a1008', style: 'buzz'}, glasses: '#3a3a3a',
  top: {kind: 'overalls', col: '#2a4a6a', col2: '#e8e0d0', col3: '#1e3a58'}, pants: {col: '#2a4a6a', weave: 'denim'}, shoes: {col: '#4a3424', boots: true}});
export const LU = L('lu_gt', {body: 'oldw', skin: '#ecc8a4', face: {lashes: true, wrinkles: true, brow: '#d8d8d8', lip: '#b07a6a'}, hair: {color: '#ececec', style: 'bun'}, glasses: '#8a4a5a',
  top: {kind: 'cardigan', col: '#d88a9a', col2: '#f4efe4', col3: '#c87080'}, pants: {col: '#5a5a6a', weave: 'cotton'}, shoes: {col: '#f2ece0', slippers: true}});
export const MOM = L('mom_gt', {body: 'woman', skin: '#c98e68', face: {lashes: true, brow: '#1a1008', lip: '#a86a5a'}, hair: {color: '#1a1008', style: 'ponytail'},
  top: {kind: 'dress', col: '#f2a07a', col2: '#f4efe4', col3: '#e08a62'}, shoes: {col: '#c8a070', slippers: true}});
export const DAD = L('dad_gt', {body: 'man', skin: '#c98e68', face: {brow: '#1a1008', beard: '#1a1008'}, hair: {color: '#1a1008', style: 'short'},
  top: {kind: 'tee', col: '#e8e4d8', col2: '#2a4a6a', col3: '#d8d4c8', print: 'stripes'}, pants: {col: '#3a4a5a', weave: 'twill', shorts: true}, shoes: {col: '#4a3424'}});
/** townsfolk + kids in summer clothes */
const SK = ['#f2c8a8', '#e2ae88', '#c98e68', '#8a5a3a', '#d9a47c', '#f0d0b0', '#6a4028'], HC = ['#2a1a10', '#5a3418', '#a8742a', '#1a1008', '#3a2a1a', '#e8c878'];
const BODIES = ['man', 'woman', 'boy', 'girl', 'old', 'oldw', 'man', 'woman', 'small', 'teen'] as const;
const HAIR_M = ['short', 'buzz', 'side', 'curly', 'spiky'] as const, HAIR_F = ['long', 'bob', 'bun', 'ponytail', 'pigtails'] as const;
const TEES = ['#e84a5a', '#3a8ac8', '#f2c440', '#4aa87a', '#f4efe4', '#f28a5a', '#8a6ac8', '#2aa8b8', '#f4a0b8', '#5a7a9a', '#c8e0a0', '#ffffff'];
const PRINTS = [undefined, 'stripes', undefined, 'dots', undefined, 'checks', undefined, 'anchor'] as const;
const mk = (i: number) => { const b = BODIES[i % BODIES.length], fem = ['woman', 'girl', 'oldw'].includes(b) || (b === 'small' && i % 2 === 0), old = b === 'old' || b === 'oldw';
  const col = TEES[(i * 5) % TEES.length], hc = old ? '#e0e0e0' : HC[(i * 7) % HC.length], dress = fem && !old && i % 3 === 0;
  return L(`folk${i}_gt`, {body: b, skin: SK[(i * 11) % SK.length], face: {lashes: fem, blush: true, brow: hc, wrinkles: old, beard: b === 'man' && i % 4 === 0 ? hc : undefined},
    hair: {color: hc, style: old && !fem ? 'bald' : (fem ? HAIR_F : HAIR_M)[i % 5]}, glasses: i % 6 === 3 ? '#3a3a3a' : undefined,
    hat: i % 4 === 1 ? {kind: (['cap', 'bucket', 'brim', 'cap'] as const)[(i >> 2) % 4], col: TEES[(i * 3 + 2) % TEES.length], col2: '#f4efe4'} : undefined,
    top: {kind: dress ? 'dress' : old && fem ? 'cardigan' : 'tee', col, col2: '#f4efe4', col3: col, print: PRINTS[i % PRINTS.length] as any},
    pants: dress ? undefined : {col: ['#34405a', '#c8b890', '#5a6a7a', '#e8e0d0', '#3a5a8a'][i % 5], weave: i % 2 ? 'denim' : 'twill', shorts: !old || i % 3 === 0},
    shoes: {col: ['#f2f0ea', '#2a2a2a', '#c84a3a', '#3a6aa8', '#c8a070'][i % 5], slippers: i % 7 === 2}}); };
export const FOLK = Array.from({length: 28}, (_, i) => mk(i));
export const KIDS = FOLK.filter((_, i) => ['boy', 'girl', 'small', 'teen'].includes(BODIES[i % BODIES.length]));
