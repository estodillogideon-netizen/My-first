// 19 TUESDAY cast (2026-12-15): Sol Vista folks on an endless sunny Tuesday - tees, linen shirts, sundresses, aprons, straw hats.
// LEO (narrator, 11: orange tee, the only orange remote), MOM, DAD (apron, mustache), GRANDMA (dentures), SOFI (teen sister, the haircut),
// the MAYOR (sash), the PRESIDENT (dark suit), the WAITER, townsfolk. Later: Leo grey-tuft, Leo at 30, Leo at 80, TEACHER, DENTIST.
import {registerLook} from '../../engine/chars/roblox';
const L = registerLook;
export const LEO = L('leo_tu', {body: 'boy', skin: '#e2ae88', face: {brow: '#3a2414', freckles: true} as any, hair: {color: '#3a2414', style: 'spiky'},
  top: {kind: 'tee', col: '#f08a24', col2: '#ffffff', col3: '#d86a14'}, pants: {col: '#3a5a8a', weave: 'denim'}, shoes: {col: '#f4f2ec', sole: '#d8d4cc'}});
export const MOM = L('mom_tu', {body: 'woman', skin: '#d9a47c', face: {lashes: true, blush: true, brow: '#2a1a10'}, hair: {color: '#2a1a10', style: 'long'},
  top: {kind: 'dress', col: '#3aa8a0', col2: '#f4f8f4', col3: '#2a8880', print: 'dots'}, shoes: {col: '#c8784a'}});
export const DAD = L('dad_tu', {body: 'man', skin: '#d9a47c', face: {brow: '#2a1a10', mustache: '#2a1a10'}, hair: {color: '#2a1a10', style: 'side'},
  top: {kind: 'apron', col: '#f4f2ec', col2: '#4a8ac8', col3: '#e8e4da'}, pants: {col: '#c8b48a', weave: 'twill'}, shoes: {col: '#6a4a2a'}});
export const GRANDMA = L('gma_tu', {body: 'oldw', skin: '#e8c4a2', face: {lashes: true, blush: true, wrinkles: true, brow: '#d8d8d8'}, hair: {color: '#f0f0f0', style: 'bun'}, glasses: '#8a3a5a',
  top: {kind: 'cardigan', col: '#e86a8a', col2: '#fff4f4', col3: '#c84a6a', print: 'dots'}, pants: {col: '#6a6a7a', weave: 'twill'}, shoes: {col: '#f0e8e0', slippers: true}});
const SOFI_L = {body: 'teen', skin: '#d9a47c', face: {lashes: true, blush: true, brow: '#2a1a10'}, hair: {color: '#2a1a10', style: 'bob'},
  top: {kind: 'tee', col: '#a86ad8', col2: '#ffffff', col3: '#8a4ab8', print: 'stars'}, pants: {col: '#f4f2ec', weave: 'cotton'}, shoes: {col: '#e84a8a'}} as const;
export const SOFI = L('sofi_tu', SOFI_L as any);
/** Sofi's bad haircuts (each one undone) */
export const SOFI_CUTS = (['bald', 'spiky', 'curly', 'buzz'] as const).map((st) => L('sofi_' + st, {...SOFI_L, hair: {color: '#2a1a10', style: st}} as any));
export const MAYOR = L('mayor_tu', {body: 'man', skin: '#f0c8a8', face: {brow: '#8a8a8a', mustache: '#9a9a9a'}, hair: {color: '#a8a8a8', style: 'side'},
  top: {kind: 'suit', col: '#f2ead8', col2: '#ffffff', col3: '#e8dcc4'}, pants: {col: '#f2ead8', weave: 'twill'}, shoes: {col: '#8a5a2a'}, tie: '#d82a2a'});
export const PRESIDENT = L('pres_tu', {body: 'tall', skin: '#c98e68', face: {brow: '#1a1008'}, hair: {color: '#1a1008', style: 'short'},
  top: {kind: 'suit', col: '#1e2638', col2: '#ffffff', col3: '#1e2638'}, pants: {col: '#1e2638', weave: 'twill'}, shoes: {col: '#101010'}, tie: '#2a5ad8'});
export const WAITER = L('waiter_tu', {body: 'man', skin: '#e2ae88', face: {brow: '#1a1008'}, hair: {color: '#1a1008', style: 'side'},
  top: {kind: 'blazer', col: '#ffffff', col2: '#ffffff', col3: '#f0f0f0'}, pants: {col: '#1a1a1e', weave: 'twill'}, shoes: {col: '#101010'}, tie: '#101010'});
export const CUSTOMER = L('cust_tu', {body: 'woman', skin: '#f2c8a8', face: {lashes: true, blush: true, brow: '#a8742a'}, hair: {color: '#d8a848', style: 'ponytail'}, glasses: '#1a1a1a',
  hat: {kind: 'brim', col: '#f0dca0', col2: '#2a5a8a'}, top: {kind: 'dress', col: '#ffffff', col2: '#ffffff', col3: '#f0ece4'}, shoes: {col: '#c8784a'}});
const SK = ['#f2c8a8', '#e2ae88', '#c98e68', '#8a5a3a', '#d9a47c', '#f0d0b0', '#6a4028'], HC = ['#2a1a10', '#5a3418', '#a8742a', '#1a1008', '#3a2a1a', '#e8c878', '#8a3a1a'];
const BODIES = ['man', 'woman', 'old', 'oldw', 'man', 'woman', 'teen', 'boy', 'girl', 'man', 'woman', 'small'] as const;
const HAIR_M = ['short', 'buzz', 'side', 'curly', 'spiky'] as const, HAIR_F = ['long', 'bob', 'bun', 'ponytail', 'pigtails'] as const;
// bright summer colours
const COLS = ['#f4f2ec', '#3a8ac8', '#f2c230', '#e84a4a', '#3aa87a', '#f08a5a', '#8ad0e8', '#e86aa8', '#ffffff', '#5a6ad8', '#f4d8a8', '#2a8a8a'];
const KINDS = ['tee', 'tee', 'dress', 'tee', 'overalls', 'tee', 'blazer', 'tee'] as const;
const mk = (i: number) => { const b = BODIES[i % BODIES.length], fem = ['woman', 'girl', 'oldw'].includes(b) || (b === 'small' && i % 2 === 0), old = b === 'old' || b === 'oldw';
  const col = COLS[(i * 5) % COLS.length], hc = old ? '#e8e8e8' : HC[(i * 7) % HC.length]; let kind: any = KINDS[i % KINDS.length];
  if (kind === 'dress' && !fem) kind = 'tee'; if (fem && i % 3 === 0) kind = 'dress';
  return L(`folk${i}_tu`, {body: b, skin: SK[(i * 11) % SK.length], face: {lashes: fem, blush: true, brow: hc, wrinkles: old, beard: b === 'man' && i % 4 === 0 ? hc : undefined, mustache: b === 'old' ? hc : undefined},
    hair: {color: hc, style: old && !fem ? 'bald' : (fem ? HAIR_F : HAIR_M)[i % 5]}, glasses: i % 5 === 3 ? '#1a1a1a' : undefined,
    hat: i % 4 === 1 ? {kind: (['brim', 'cap', 'bucket', 'brim'] as const)[(i >> 2) % 4], col: ['#f0dca0', '#e84a4a', '#f4f2ec', '#e8d8a8'][(i >> 1) % 4], col2: COLS[(i * 3 + 2) % COLS.length]} : undefined,
    top: {kind, col, col2: '#ffffff', col3: col, print: (i % 4 === 2 ? 'stripes' : i % 7 === 3 ? 'dots' : undefined) as any},
    pants: kind === 'dress' ? undefined : {col: ['#3a5a8a', '#f4f2ec', '#c8b48a', '#8a9aa8', '#2a3a5a', '#e8dcc0'][i % 6], weave: i % 2 ? 'denim' : 'cotton'},
    shoes: {col: ['#f4f2ec', '#c8784a', '#2a2a2a', '#e84a4a', '#3a8ac8'][i % 5]}}); };
export const FOLK = Array.from({length: 28}, (_, i) => mk(i));
// Leo grows up (he can only go forward): 30 (a grown man, stubble) and 80 (white hair, mustache, glasses) - always the orange tee
export const LEO30 = L('leo30_tu', {body: 'man', skin: '#e2ae88', face: {brow: '#3a2414', beard: '#3a2414'} as any, hair: {color: '#3a2414', style: 'spiky'},
  top: {kind: 'tee', col: '#f08a24', col2: '#ffffff', col3: '#d86a14'}, pants: {col: '#3a5a8a', weave: 'denim'}, shoes: {col: '#f4f2ec', sole: '#d8d4cc'}});
export const LEO80 = L('leo80_tu', {body: 'old', skin: '#e8c4a2', face: {brow: '#e8e8e8', wrinkles: true, mustache: '#e8e8e8'} as any, hair: {color: '#ececec', style: 'bald'}, glasses: '#3a3a3a',
  top: {kind: 'tee', col: '#f08a24', col2: '#ffffff', col3: '#d86a14'}, pants: {col: '#3a5a8a', weave: 'denim'}, shoes: {col: '#f4f2ec', sole: '#d8d4cc'}});
export const TEACHER = L('teacher_tu', {body: 'woman', skin: '#f2c8a8', face: {lashes: true, blush: true, brow: '#5a3418'}, hair: {color: '#5a3418', style: 'ponytail'}, glasses: '#8a2a2a',
  top: {kind: 'cardigan', col: '#3aa87a', col2: '#ffffff', col3: '#2a8a5a'}, pants: {col: '#2a3a5a', weave: 'twill'}, shoes: {col: '#6a3a2a'}});
export const DENTIST = L('dentist_tu', {body: 'man', skin: '#c98e68', face: {brow: '#1a1008', mustache: '#1a1008'}, hair: {color: '#1a1008', style: 'short'}, glasses: '#1a1a1a',
  top: {kind: 'blazer', col: '#f4f8fa', col2: '#8ad0e8', col3: '#e8f0f4'}, pants: {col: '#8ad0e8', weave: 'cotton'}, shoes: {col: '#f4f2ec'}});
export const BARBER = L('barber_tu', {body: 'man', skin: '#8a5a3a', face: {brow: '#1a1008', beard: '#1a1008'}, hair: {color: '#1a1008', style: 'buzz'},
  top: {kind: 'apron', col: '#2a2a30', col2: '#f4f2ec', col3: '#1a1a20'}, pants: {col: '#2a2a30', weave: 'twill'}, shoes: {col: '#101010'}});
/** f_thirty: a very young teacher (Leo at 30 is older than her) */
export const TEACH_Y = L('teachy_tu', {body: 'teen', skin: '#f0d0b0', face: {lashes: true, blush: true, brow: '#a8742a'}, hair: {color: '#a8742a', style: 'ponytail'}, glasses: '#3a3a8a',
  top: {kind: 'cardigan', col: '#f2c230', col2: '#ffffff', col3: '#d8a820'}, pants: {col: '#2a3a5a', weave: 'twill'}, shoes: {col: '#e84a4a'}});
