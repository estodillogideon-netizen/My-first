// 21 SEARCH HISTORY cast (2026-12-19): Pleasant Hills, June. Everyone wears a high hairline now (up / back / recede): the forehead is the screen.
// LEO (narrator, 12): night = grey tee + red plaid pyjamas; day = a red varsity bomber over a white tee, jeans, white high-tops;
//   DISGUISED = bucket hat, grey hoodie, gold aviator shades, Dad's fake mustache. EMMA: strawberry-blonde, pink headband, lilac cardigan.
// DAD (receding, polo-and-khakis dad; at dawn a white undershirt + plaid pyjama pants), MOM (pulled back, teal blouse; robe in the morning),
// GRANDMA (white hair, pearls, mauve cardigan, cat-eye glasses), the TEACHER (tweed blazer, bow tie), the COACH (red track jacket, whistle),
// the PRINCIPAL (navy suit), the LUNCH LADY (apron, hairnet colour), the NURSE (teal scrubs), the NEIGHBOR (Hawaiian shirt), UNCLE, kids.
import {registerLook} from '../../engine/chars/roblox';
const L = registerLook;
const LEO_FACE = {brow: '#4a2a14', freckles: true} as any;
const LEO_HAIR = {color: '#5a3418', style: 'up'} as const;
export const LEO = L('leo_sh', {body: 'boy', skin: '#e8b48c', face: LEO_FACE, hair: LEO_HAIR,
  top: {kind: 'jacket', col: '#c8302a', col2: '#f6f4ee', col3: '#f2ead8'}, pants: {col: '#3a5a8a', weave: 'denim'}, shoes: {col: '#f6f4ee', sole: '#e8e4dc', toe: '#f6f4ee', laces: '#ffffff'}});
export const LEO_PJ = L('leopj_sh', {body: 'boy', skin: '#e8b48c', face: LEO_FACE, hair: LEO_HAIR,
  top: {kind: 'tee', col: '#9aa0a8', col2: '#f6f4ee', col3: '#8a9098'}, pants: {col: '#b83a32', weave: 'cotton'}, shoes: {col: '#3a3a44', slippers: true}});
export const LEO_DIS = L('leodis_sh', {body: 'boy', skin: '#e8b48c', face: {...LEO_FACE, mustache: '#2a1a10'}, hair: LEO_HAIR, hat: {kind: 'bucket', col: '#2a4a3a'}, shades: '#d8a840',
  top: {kind: 'hoodie', col: '#7a7e86', col2: '#f6f4ee', col3: '#6a6e76'}, pants: {col: '#3a5a8a', weave: 'denim'}, shoes: {col: '#f6f4ee', sole: '#e8e4dc'}});
/** the classroom, hat gone (the hoodie + shades stay a beat, then the shades slip) */
export const LEO_HOOD = L('leohood_sh', {body: 'boy', skin: '#e8b48c', face: {...LEO_FACE, mustache: '#2a1a10'}, hair: LEO_HAIR,
  top: {kind: 'hoodie', col: '#7a7e86', col2: '#f6f4ee', col3: '#6a6e76'}, pants: {col: '#3a5a8a', weave: 'denim'}, shoes: {col: '#f6f4ee', sole: '#e8e4dc'}});
export const EMMA = L('emma_sh', {body: 'girl', skin: '#f4cdb0', face: {lashes: true, blush: true, freckles: true, brow: '#a8582a'}, hair: {color: '#c8642e', style: 'back', tie: '#f06aa0'},
  top: {kind: 'cardigan', col: '#c8a8e8', col2: '#ffffff', col3: '#b090d8'}, pants: {col: '#4a6a9a', weave: 'denim'}, shoes: {col: '#f4f2ec', sole: '#f2a8c0'}});
export const DAD = L('dad_sh', {body: 'man', skin: '#e0aa84', face: {brow: '#3a2414'}, hair: {color: '#3a2414', style: 'recede'},
  top: {kind: 'tee', col: '#2a5a8a', col2: '#f6f4ee', col3: '#244e7a'}, pants: {col: '#c8b48a', weave: 'twill'}, shoes: {col: '#5a3a24'}});
export const DAD_AM = L('dadam_sh', {body: 'man', skin: '#e0aa84', face: {brow: '#3a2414'}, hair: {color: '#3a2414', style: 'recede'},
  top: {kind: 'tee', col: '#f4f4f0', col2: '#ffffff', col3: '#e8e8e4'}, pants: {col: '#3a4a6a', weave: 'cotton'}, shoes: {col: '#4a3a2a', slippers: true}});
export const MOM = L('mom_sh', {body: 'woman', skin: '#e0aa84', face: {lashes: true, blush: true, brow: '#3a2414', lip: '#c84a5a'} as any, hair: {color: '#3a2414', style: 'back', tie: '#2a8a7a'},
  top: {kind: 'blazer', col: '#2a9a8a', col2: '#f6f4ee', col3: '#238a7a'}, pants: {col: '#2a2a34', weave: 'twill'}, shoes: {col: '#2a2a2a'}});
export const MOM_AM = L('momam_sh', {body: 'woman', skin: '#e0aa84', face: {lashes: true, blush: true, brow: '#3a2414'}, hair: {color: '#3a2414', style: 'back', tie: '#e8a0b0'},
  top: {kind: 'robe', col: '#f0b8c8', col2: '#fff6f8', col3: '#e8a0b4'}, shoes: {col: '#f4e8e0', slippers: true}});
export const GRANDMA = L('gma_sh', {body: 'oldw', skin: '#eccaa8', face: {lashes: true, blush: true, wrinkles: true, brow: '#d8d8d8', lip: '#b8576a'} as any, hair: {color: '#f2f2f2', style: 'back', tie: '#f2f2f2'},
  glasses: '#8a2a5a', pearls: true, top: {kind: 'cardigan', col: '#a86a8a', col2: '#fff4f4', col3: '#8a4a6a', print: 'dots'}, pants: {col: '#6a6a7a', weave: 'twill'}, shoes: {col: '#f0e8e0'}});
export const UNCLE = L('uncle_sh', {body: 'man', skin: '#c98e68', face: {brow: '#1a1008', beard: '#1a1008'} as any, hair: {color: '#1a1008', style: 'recede'},
  top: {kind: 'sweater', col: '#c8802a', col2: '#f6f4ee', col3: '#b8701a', print: 'stripes'}, pants: {col: '#3a3a44', weave: 'denim'}, shoes: {col: '#3a2a1a'}});
export const SIS = L('sis_sh', {body: 'small', skin: '#e8b48c', face: {lashes: true, blush: true, freckles: true, brow: '#5a3418'}, hair: {color: '#5a3418', style: 'back', tie: '#f2c230'},
  top: {kind: 'dress', col: '#f2c230', col2: '#ffffff', col3: '#e8b020', print: 'dots'}, shoes: {col: '#e84a8a'}});
export const NEIGHBOR = L('nbr_sh', {body: 'man', skin: '#f0c8a8', face: {brow: '#8a5a2a', mustache: '#8a5a2a'}, hair: {color: '#8a5a2a', style: 'recede'},
  top: {kind: 'tee', col: '#2aa8a0', col2: '#f6f4ee', col3: '#2a98a0', print: 'hearts'}, pants: {col: '#c8b48a', weave: 'twill', shorts: true}, shoes: {col: '#3a2a1a', slippers: true}});
export const TEACHER = L('teach_sh', {body: 'man', skin: '#d9a47c', face: {brow: '#6a6a6a', mustache: '#7a7a7a'}, hair: {color: '#7a7a7a', style: 'recede'}, glasses: '#2a2a2a', tie: '#c83a2a',
  top: {kind: 'blazer', col: '#8a6a4a', col2: '#f2ece0', col3: '#7a5a3a'}, pants: {col: '#5a4a3a', weave: 'twill'}, shoes: {col: '#3a2418'}});
export const COACH = L('coach_sh', {body: 'man', skin: '#8a5a3a', face: {brow: '#1a1008'}, hair: {color: '#1a1008', style: 'recede'},
  top: {kind: 'jacket', col: '#c8202a', col2: '#f6f4ee', col3: '#f6f4ee'}, pants: {col: '#1e2a4a', weave: 'cotton', shorts: true}, shoes: {col: '#f6f4ee', sole: '#c8202a'}});
export const PRINCIPAL = L('prin_sh', {body: 'woman', skin: '#c98e68', face: {lashes: true, blush: true, brow: '#1a1008', lip: '#8a2a3a'} as any, hair: {color: '#1a1008', style: 'back', tie: '#1a1008'}, glasses: '#c8a050',
  top: {kind: 'suit', col: '#1e2a4a', col2: '#ffffff', col3: '#1e2a4a'}, pants: {col: '#1e2a4a', weave: 'twill'}, shoes: {col: '#1a1a1a'}});
export const LUNCH = L('lunch_sh', {body: 'oldw', skin: '#f0c8a8', face: {lashes: true, blush: true, wrinkles: true, brow: '#8a6a4a'}, hair: {color: '#c8a070', style: 'back', tie: '#d8e8f0'},
  top: {kind: 'apron', col: '#f6f6f2', col2: '#7ab8d8', col3: '#e8e8e4'}, pants: {col: '#3a4a5a', weave: 'cotton'}, shoes: {col: '#f4f4f0'}});
export const NURSE = L('nurse_sh', {body: 'woman', skin: '#8a5a3a', face: {lashes: true, blush: true, brow: '#1a1008'}, hair: {color: '#1a1008', style: 'back', tie: '#2aa8a0'},
  top: {kind: 'tee', col: '#3ab8b0', col2: '#3ab8b0', col3: '#2aa8a0'}, pants: {col: '#3ab8b0', weave: 'cotton'}, shoes: {col: '#f4f4f0'}});
// ---- extras: kids (school) and neighbours, all with high hairlines + their own forehead searches
const SK = ['#f4cdb0', '#e8b48c', '#c98e68', '#8a5a3a', '#e0aa84', '#f6d8bc', '#6a4028'], HC = ['#2a1a10', '#5a3418', '#c8a050', '#1a1008', '#3a2a1a', '#e8c878', '#a8442a'];
const COLS = ['#e84a4a', '#3a8ac8', '#f2c230', '#3aa87a', '#a86ad8', '#f08a5a', '#1a1a22', '#e86aa8', '#f4f2ec', '#5a6ad8', '#2a8a8a', '#d8d4cc'];
const KKINDS = ['hoodie', 'tee', 'jacket', 'tee', 'hoodie', 'sweater', 'tee', 'cardigan'] as const;
const kid = (i: number) => { const fem = i % 2 === 0, b = fem ? (i % 6 === 0 ? 'girl' : 'teen') : (i % 5 === 1 ? 'boy' : 'teen'), col = COLS[(i * 5) % COLS.length], hc = HC[(i * 7) % HC.length];
  let kind: any = KKINDS[i % KKINDS.length]; if (fem && i % 6 === 4) kind = 'dress';
  return L(`kid${i}_sh`, {body: b as any, skin: SK[(i * 11) % SK.length], face: {lashes: fem, blush: true, freckles: i % 4 === 1, brow: hc},
    hair: {color: hc, style: fem ? 'back' : 'up', tie: COLS[(i * 3 + 1) % COLS.length]}, glasses: i % 7 === 3 ? '#1a1a1a' : undefined,
    top: {kind, col, col2: '#ffffff', col3: col, print: (i % 5 === 2 ? 'stripes' : i % 9 === 4 ? 'stars' : undefined) as any},
    pants: kind === 'dress' ? undefined : {col: ['#3a5a8a', '#1a1a22', '#c8b48a', '#8a9aa8', '#2a3a5a', '#4a6a9a'][i % 6], weave: i % 2 ? 'denim' : 'cotton'},
    shoes: {col: ['#f4f2ec', '#e84a4a', '#2a2a2a', '#f2c230', '#3a8ac8'][i % 5]}}); };
export const KIDS = Array.from({length: 24}, (_, i) => kid(i));
const adult = (i: number) => { const fem = i % 2 === 1, old = i % 7 === 5, b = old ? (fem ? 'oldw' : 'old') : fem ? 'woman' : 'man', col = COLS[(i * 7 + 3) % COLS.length], hc = old ? '#e8e8e8' : HC[(i * 5 + 2) % HC.length];
  return L(`folk${i}_sh`, {body: b as any, skin: SK[(i * 3 + 2) % SK.length], face: {lashes: fem, blush: true, brow: hc, wrinkles: old, mustache: !fem && i % 3 === 0 ? hc : undefined},
    hair: {color: hc, style: fem ? 'back' : 'recede', tie: hc}, top: {kind: (['tee', 'sweater', 'jacket', 'tee', 'blazer', 'cardigan'] as const)[i % 6], col, col2: '#ffffff', col3: col, print: i % 4 === 2 ? 'checks' : undefined},
    pants: {col: ['#3a5a8a', '#c8b48a', '#1a1a22', '#6a7a8a'][i % 4], weave: i % 2 ? 'denim' : 'twill', shorts: i % 5 === 0}, shoes: {col: ['#f4f2ec', '#5a3a24', '#2a2a2a'][i % 3]}}); };
export const FOLK = Array.from({length: 14}, (_, i) => adult(i));
