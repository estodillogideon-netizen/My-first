// 20 NIGHT SHIFT cast (2026-12-18): Sol Vista at night. LEO (narrator, 11: blue star pajamas at night, green hoodie by day), NIGHT LEO (his body with a
// renter in it: shades, the gold chain of pearls), DAD (+ the mustache he didn't grow), MOM (+ the beret: she woke up speaking French), the NEIGHBOR
// (woke up married: tux) + his bride, GRANDMA Margaret (92: pearls, cardigan), a townsman going to bed (a_bed), the MAYOR, kids, teacher, folk.
import {registerLook} from '../../engine/chars/roblox';
const L = registerLook;
const LEO_FACE = {brow: '#3a2414', freckles: true} as any;
export const LEO = L('leo_ns', {body: 'boy', skin: '#e2ae88', face: LEO_FACE, hair: {color: '#3a2414', style: 'spiky'},
  top: {kind: 'pajamas', col: '#3a5ab8', col2: '#f2f0e8', col3: '#2a4a98', print: 'stars'}, pants: {col: '#3a5ab8', weave: 'cotton'}, shoes: {col: '#3a5ab8', slippers: true}});
export const LEO_DAY = L('leoday_ns', {body: 'boy', skin: '#e2ae88', face: LEO_FACE, hair: {color: '#3a2414', style: 'spiky'},
  top: {kind: 'hoodie', col: '#3aa86a', col2: '#f2f0e8', col3: '#2a8a54'}, pants: {col: '#3a4a6a', weave: 'denim'}, shoes: {col: '#f4f2ec', sole: '#d8d4cc'}});
export const NIGHT_LEO = L('nleo_ns', {body: 'boy', skin: '#e2ae88', face: LEO_FACE, hair: {color: '#3a2414', style: 'spiky'}, shades: '#e8c040', pearls: true,
  top: {kind: 'pajamas', col: '#3a5ab8', col2: '#f2f0e8', col3: '#2a4a98', print: 'stars'}, pants: {col: '#3a5ab8', weave: 'cotton'}, shoes: {col: '#f4f2ec', sole: '#e84a4a'}});
export const DAD = L('dad_ns', {body: 'man', skin: '#d9a47c', face: {brow: '#2a1a10'}, hair: {color: '#2a1a10', style: 'side'},
  top: {kind: 'pajamas', col: '#6a7a8a', col2: '#e8e4da', col3: '#5a6a7a', print: 'stripes'}, pants: {col: '#6a7a8a', weave: 'cotton'}, shoes: {col: '#6a4a2a', slippers: true}});
export const MOM = L('mom_ns', {body: 'woman', skin: '#d9a47c', face: {lashes: true, blush: true, brow: '#2a1a10'}, hair: {color: '#2a1a10', style: 'long'},
  top: {kind: 'robe', col: '#e88aa8', col2: '#fff4f6', col3: '#d86a8a'}, shoes: {col: '#f4e8e0', slippers: true}});
export const MOM_FR = L('momfr_ns', {body: 'woman', skin: '#d9a47c', face: {lashes: true, blush: true, brow: '#2a1a10', lip: '#c8203a'} as any, hair: {color: '#2a1a10', style: 'long'},
  hat: {kind: 'beret', col: '#1a1a22'}, scarf: '#e84a4a', top: {kind: 'sweater', col: '#f4f2ec', col2: '#1a2a5a', col3: '#e8e4da', print: 'stripes'}, pants: {col: '#1a1a22', weave: 'twill'}, shoes: {col: '#1a1a1a'}});
export const NEIGHBOR = L('nbr_ns', {body: 'man', skin: '#c98e68', face: {brow: '#1a1008'}, hair: {color: '#1a1008', style: 'short'},
  top: {kind: 'suit', col: '#16161c', col2: '#ffffff', col3: '#16161c'}, pants: {col: '#16161c', weave: 'twill'}, shoes: {col: '#0c0c0c'}, tie: '#0c0c0c'});
export const BRIDE = L('bride_ns', {body: 'woman', skin: '#f2c8a8', face: {lashes: true, blush: true, brow: '#a8742a'}, hair: {color: '#d8a848', style: 'bun'},
  top: {kind: 'dress', col: '#fbfaf6', col2: '#ffffff', col3: '#f0ece4'}, shoes: {col: '#f4f2ec'}});
export const GRANDMA = L('gma_ns', {body: 'oldw', skin: '#e8c4a2', face: {lashes: true, blush: true, wrinkles: true, brow: '#d8d8d8'}, hair: {color: '#f0f0f0', style: 'bun'}, glasses: '#8a3a5a', pearls: true,
  top: {kind: 'cardigan', col: '#8a6ac8', col2: '#fff4f4', col3: '#6a4aa8', print: 'dots'}, pants: {col: '#6a6a7a', weave: 'twill'}, shoes: {col: '#f0e8e0', slippers: true}});
/** a_bed / a_out / a_back / a_pay: a townsman who rents himself out */
export const TOWNSMAN = L('tman_ns', {body: 'man', skin: '#f0c8a8', face: {brow: '#5a3418', beard: '#5a3418'} as any, hair: {color: '#5a3418', style: 'curly'},
  top: {kind: 'pajamas', col: '#3a8a6a', col2: '#f4f2ec', col3: '#2a6a5a', print: 'checks'}, pants: {col: '#3a8a6a', weave: 'cotton'}, shoes: {col: '#6a4a2a', slippers: true}});
export const MAYOR = L('mayor_ns', {body: 'man', skin: '#f0c8a8', face: {brow: '#8a8a8a', mustache: '#9a9a9a'}, hair: {color: '#a8a8a8', style: 'side'},
  top: {kind: 'suit', col: '#f2ead8', col2: '#ffffff', col3: '#e8dcc4'}, pants: {col: '#f2ead8', weave: 'twill'}, shoes: {col: '#8a5a2a'}, tie: '#d82a2a'});
export const TEACHER = L('teacher_ns', {body: 'woman', skin: '#f2c8a8', face: {lashes: true, blush: true, brow: '#5a3418'}, hair: {color: '#5a3418', style: 'ponytail'}, glasses: '#8a2a2a',
  top: {kind: 'cardigan', col: '#3aa87a', col2: '#ffffff', col3: '#2a8a5a'}, pants: {col: '#2a3a5a', weave: 'twill'}, shoes: {col: '#6a3a2a'}});
const SK = ['#f2c8a8', '#e2ae88', '#c98e68', '#8a5a3a', '#d9a47c', '#f0d0b0', '#6a4028'], HC = ['#2a1a10', '#5a3418', '#a8742a', '#1a1008', '#3a2a1a', '#e8c878', '#8a3a1a'];
const BODIES = ['teen', 'boy', 'girl', 'man', 'woman', 'teen', 'boy', 'girl', 'man', 'woman', 'old', 'oldw'] as const;
const HAIR_M = ['short', 'buzz', 'side', 'curly', 'spiky'] as const, HAIR_F = ['long', 'bob', 'bun', 'ponytail', 'pigtails'] as const;
const COLS = ['#e84a4a', '#3a8ac8', '#f2c230', '#3aa87a', '#a86ad8', '#f08a5a', '#1a1a22', '#e86aa8', '#f4f2ec', '#5a6ad8', '#2a8a8a', '#d8d4cc'];
const KINDS = ['hoodie', 'tee', 'jacket', 'tee', 'hoodie', 'dress', 'tee', 'blazer'] as const;
const mk = (i: number) => { const b = BODIES[i % BODIES.length], fem = ['woman', 'girl', 'oldw'].includes(b) || (b === 'teen' && i % 2 === 0), old = b === 'old' || b === 'oldw';
  const col = COLS[(i * 5) % COLS.length], hc = old ? '#e8e8e8' : HC[(i * 7) % HC.length]; let kind: any = KINDS[i % KINDS.length];
  if (kind === 'dress' && !fem) kind = 'tee'; if (fem && i % 5 === 0) kind = 'dress';
  return L(`folk${i}_ns`, {body: b, skin: SK[(i * 11) % SK.length], face: {lashes: fem, blush: true, brow: hc, wrinkles: old, mustache: b === 'old' ? hc : undefined},
    hair: {color: hc, style: old && !fem ? 'bald' : (fem ? HAIR_F : HAIR_M)[i % 5]}, glasses: i % 6 === 3 ? '#1a1a1a' : undefined,
    hat: i % 4 === 1 ? {kind: (['cap', 'beanie', 'bucket', 'cap'] as const)[(i >> 2) % 4], col: COLS[(i * 3 + 2) % COLS.length], col2: '#f4f2ec'} : undefined,
    top: {kind, col, col2: '#ffffff', col3: col, print: (i % 4 === 2 ? 'stripes' : i % 7 === 3 ? 'stars' : undefined) as any},
    pants: kind === 'dress' ? undefined : {col: ['#3a5a8a', '#1a1a22', '#c8b48a', '#8a9aa8', '#2a3a5a', '#e8dcc0'][i % 6], weave: i % 2 ? 'denim' : 'cotton'},
    shoes: {col: ['#f4f2ec', '#e84a4a', '#2a2a2a', '#f2c230', '#3a8ac8'][i % 5]}}); };
export const FOLK = Array.from({length: 30}, (_, i) => mk(i));
