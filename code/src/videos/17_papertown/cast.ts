// 17 PAPER TOWN cast (2026-12-15): paper people on a cool autumn evening - knits, cardigans, little coats.
// IVY (the Folder's apprentice, 12: teal work apron over a cream striped shirt, copper ponytail, MUSTARD WORK GLOVES - always),
// THE FOLDER (old, white beard, round glasses, long grey-blue coat, flat cap), MR. HOBBS (round, bald, mustard cardigan, the sneezer),
// THE MAYOR (suit + sash; his top hat is a prop that melts), townsfolk + kids.
import {registerLook} from '../../engine/chars/roblox';
const L = registerLook;
export const IVY = L('ivy_pt', {body: 'girl', skin: '#f0c8a8', face: {lashes: true, blush: true, freckles: true, brow: '#8a3a1a'}, hair: {color: '#b5542a', style: 'ponytail'},
  top: {kind: 'apron', col: '#f3ead8', col2: '#3c7a86', col3: '#2e6670', print: 'stripes'}, pants: {col: '#5a4a3a', weave: 'twill'}, shoes: {col: '#7a4a2e', boots: true, sole: '#3a2a1a'}});
export const IVY_GLOVES = '#e2ac36';
export const FOLDER = L('folder_pt', {body: 'old', skin: '#e8c4a2', face: {wrinkles: true, brow: '#e8e8e8', beard: '#ececec', mustache: '#ececec'}, hair: {color: '#e8e8e8', style: 'bald'}, glasses: '#6a5a3a',
  hat: {kind: 'beret', col: '#4a4a52'}, top: {kind: 'longcoat', col: '#4c5c70', col2: '#e8e0d0', col3: '#3a4858'}, pants: {col: '#3a3a44', weave: 'twill'}, shoes: {col: '#3a2a20', boots: true}, scarf: '#a84a3a'});
export const HOBBS = L('hobbs_pt', {body: 'old', skin: '#f2c0a0', face: {brow: '#5a4030', mustache: '#6a4a30', blush: true}, hair: {color: '#8a6a4a', style: 'bald'},
  top: {kind: 'cardigan', col: '#d8a640', col2: '#f4efe4', col3: '#c08e2e'}, pants: {col: '#5a5a6a', weave: 'cotton'}, shoes: {col: '#4a3424'}});
export const MAYOR = L('mayor_pt', {body: 'man', skin: '#d8a47c', face: {brow: '#2a1a10', mustache: '#2a1a10'}, hair: {color: '#2a1a10', style: 'side'},
  top: {kind: 'suit', col: '#2a2e3e', col2: '#f4efe4', col3: '#8a2a2a'}, pants: {col: '#2a2e3e', weave: 'twill'}, shoes: {col: '#1a1a1a'}, tie: '#a83a3a'});
const SK = ['#f2c8a8', '#e2ae88', '#c98e68', '#8a5a3a', '#d9a47c', '#f0d0b0', '#6a4028'], HC = ['#2a1a10', '#5a3418', '#a8742a', '#1a1008', '#3a2a1a', '#e8c878', '#8a3a1a'];
const BODIES = ['man', 'woman', 'boy', 'girl', 'old', 'oldw', 'man', 'woman', 'small', 'teen'] as const;
const HAIR_M = ['short', 'buzz', 'side', 'curly', 'spiky'] as const, HAIR_F = ['long', 'bob', 'bun', 'ponytail', 'pigtails'] as const;
const COLS = ['#c85a4a', '#4a7aa8', '#d8a640', '#5a8a6a', '#e8dcc8', '#a86a8a', '#6a8aa8', '#c88a5a', '#7a6a9a', '#8aa86a', '#d87a6a', '#4a6a7a'];
const KINDS = ['sweater', 'cardigan', 'jacket', 'peacoat', 'hoodie', 'sweater', 'raincoat', 'dress'] as const;
const mk = (i: number) => { const b = BODIES[i % BODIES.length], fem = ['woman', 'girl', 'oldw'].includes(b) || (b === 'small' && i % 2 === 0), old = b === 'old' || b === 'oldw';
  const col = COLS[(i * 5) % COLS.length], hc = old ? '#e0e0e0' : HC[(i * 7) % HC.length]; let kind: any = KINDS[i % KINDS.length]; if (kind === 'dress' && !fem) kind = 'sweater';
  return L(`folk${i}_pt`, {body: b, skin: SK[(i * 11) % SK.length], face: {lashes: fem, blush: true, brow: hc, wrinkles: old, beard: b === 'man' && i % 4 === 0 ? hc : undefined},
    hair: {color: hc, style: old && !fem ? 'bald' : (fem ? HAIR_F : HAIR_M)[i % 5]}, glasses: i % 6 === 3 ? '#3a3a3a' : undefined,
    hat: i % 4 === 1 ? {kind: (['beanie', 'cap', 'brim', 'beret'] as const)[(i >> 2) % 4], col: COLS[(i * 3 + 2) % COLS.length]} : undefined, scarf: i % 5 === 2 ? COLS[(i + 4) % COLS.length] : undefined,
    top: {kind, col, col2: '#f4efe4', col3: col, print: (i % 3 === 0 ? 'stripes' : undefined) as any},
    pants: kind === 'dress' ? undefined : {col: ['#34405a', '#6a5a4a', '#5a6a7a', '#8a7a5a', '#3a4a6a'][i % 5], weave: i % 2 ? 'denim' : 'twill'},
    shoes: {col: ['#3a2a20', '#2a2a2a', '#8a3a2a', '#3a4a6a', '#a8805a'][i % 5], boots: i % 3 === 0}}); };
export const FOLK = Array.from({length: 26}, (_, i) => mk(i));
export const KIDS = FOLK.filter((_, i) => ['boy', 'girl', 'small', 'teen'].includes(BODIES[i % BODIES.length]));
