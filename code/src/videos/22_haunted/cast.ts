// 22 HAUNTED HOUSEWARES cast (2026-12-20): Willow Creek in Thanksgiving week - everyone in autumn layers.
// LEO (narrator, 12): mustard hoodie, jeans, white high-tops, brown side-part, freckles.
// DAD (Gary): red-and-black check flannel over a white tee, jeans, brown slippers (mornings), receding hair, stubble.
// MOM (Linda): rust cardigan, cream blouse, dark jeans, auburn ponytail.
import {registerLook} from '../../engine/chars/roblox';
const L = registerLook;
export const LEO = L('leo_hh', {body: 'boy', skin: '#e8b48c', face: {brow: '#4a2a14', freckles: true} as any, hair: {color: '#5a3418', style: 'side'},
  top: {kind: 'hoodie', col: '#d8a030', col2: '#f6f4ee', col3: '#c8901a'}, pants: {col: '#3a5a8a', weave: 'denim'}, shoes: {col: '#f6f4ee', sole: '#e8e4dc', toe: '#f6f4ee', laces: '#ffffff'}});
export const DAD = L('dad_hh', {body: 'man', skin: '#e0aa84', face: {brow: '#3a2414'}, hair: {color: '#3a2414', style: 'recede'},
  top: {kind: 'sweater', col: '#b02a24', col2: '#1a1414', col3: '#2a1a1a', print: 'checks'}, pants: {col: '#3a4a6a', weave: 'denim'}, shoes: {col: '#6a4a2a', slippers: true}});
export const MOM = L('mom_hh', {body: 'woman', skin: '#e0aa84', face: {lashes: true, blush: true, brow: '#5a2a14', lip: '#b84a4a'} as any, hair: {color: '#8a3a1a', style: 'ponytail', tie: '#e8d8b8'},
  top: {kind: 'cardigan', col: '#b8582a', col2: '#f4ead8', col3: '#a84a1e'}, pants: {col: '#2a2a3a', weave: 'denim'}, shoes: {col: '#5a3a24', boots: true}});
export const MOM_PJ = L('mompj_hh', {body: 'woman', skin: '#e0aa84', face: {lashes: true, blush: true, brow: '#5a2a14'} as any, hair: {color: '#8a3a1a', style: 'ponytail', tie: '#f0a0b8'},
  top: {kind: 'robe', col: '#e8a0b8', col2: '#fff4f6', col3: '#d88aa4'}, shoes: {col: '#f4e8e0', slippers: true}});
// ---- extras: neighbours + kids in autumn layers (FOLK[i])
const SK = ['#f4cdb0', '#e8b48c', '#c98e68', '#8a5a3a', '#e0aa84', '#6a4028'], HC = ['#2a1a10', '#5a3418', '#c8a050', '#1a1008', '#a8442a', '#e8c878'];
const TC = ['#3a5a3a', '#8a2a2a', '#c8901a', '#2a4a6a', '#6a3a5a', '#a8582a', '#4a4a52', '#e8d8b8'];
const KINDS = ['puffer', 'sweater', 'hoodie', 'jacket', 'cardigan', 'peacoat'] as const;
export const FOLK: string[] = Array.from({length: 12}, (_, i) => L('folk_hh' + i, {body: (i === 3 || i === 4) ? 'small' : (['man', 'woman', 'man', 'boy', 'girl', 'woman', 'old', 'oldw'] as const)[i % 8],
  skin: SK[i % SK.length], face: {brow: HC[(i + 1) % HC.length]} as any, hair: {color: HC[i % HC.length], style: (['short', 'ponytail', 'recede', 'spiky', 'pigtails', 'bob', 'bald', 'bun'] as const)[i % 8]},
  top: {kind: KINDS[i % KINDS.length], col: TC[i % TC.length], col2: '#f4f0e4', col3: TC[(i + 3) % TC.length]}, pants: {col: ['#3a4a6a', '#2a2a2e', '#6a5a44'][i % 3], weave: 'denim'},
  shoes: {col: ['#3a2a1a', '#f4f4f0', '#5a3a24'][i % 3], boots: i % 2 === 0}, hat: i % 4 === 1 ? {kind: 'beanie', col: TC[(i + 2) % TC.length]} : undefined, scarf: i % 3 === 0 ? TC[(i + 5) % TC.length] : undefined}));
