// 18 THE RECTANGLE cast (2026-12-15): Maple Falls folks in late October - flannel, fleece, cardigans, rain jackets, work boots.
// First 10 s: WALKER (the man with the grocery bag, a_vanish), BDAD (breakfast: mug + plaid), ROBE (midnight trash run), the wedding
// (GROOM, BRIDE, OFFICIANT, guests). Later: LEO (12, narrator: red flannel over a grey tee, jeans), MIA (little sister, yellow raincoat), DAD,
// GRANDMA, GRANDPA, the MAYOR, MR. HENDERSON (HOA), MRS. HALL, KEVIN (bat), the WEATHERMAN.
import {registerLook} from '../../engine/chars/roblox';
const L = registerLook;
export const WALKER = L('walker_rc', {body: 'man', skin: '#c98e68', face: {brow: '#2a1a10'}, hair: {color: '#2a1a10', style: 'short'}, hat: {kind: 'beanie', col: '#3a4a5a'},
  top: {kind: 'jacket', col: '#6a5a3a', col2: '#c8a878', col3: '#4a3a24'}, pants: {col: '#34405a', weave: 'denim'}, shoes: {col: '#5a3a24', boots: true}});
export const BDAD = L('bdad_rc', {body: 'man', skin: '#f0c8a8', face: {brow: '#6a4a2a', mustache: '#6a4a2a'}, hair: {color: '#6a4a2a', style: 'side'}, glasses: '#3a3a3a',
  top: {kind: 'sweater', col: '#2e4a6a', col2: '#e8e0d0', col3: '#2e4a6a', print: 'checks'}, pants: {col: '#6a5a4a', weave: 'twill'}, shoes: {col: '#3a2a20', slippers: true}});
export const ROBE = L('robe_rc', {body: 'woman', skin: '#8a5a3a', face: {lashes: true, brow: '#1a1008'}, hair: {color: '#1a1008', style: 'bun'},
  top: {kind: 'robe', col: '#c88aa8', col2: '#f4e8ee', col3: '#a86a8a'}, shoes: {col: '#f0e8e0', slippers: true}});
export const GROOM = L('groom_rc', {body: 'man', skin: '#d9a47c', face: {brow: '#2a1a10'}, hair: {color: '#2a1a10', style: 'side'},
  top: {kind: 'suit', col: '#1e2230', col2: '#f6f4ee', col3: '#1e2230'}, pants: {col: '#1e2230', weave: 'twill'}, shoes: {col: '#141414'}, tie: '#7a1e2a'});
export const BRIDE = L('bride_rc', {body: 'woman', skin: '#f2c8a8', face: {lashes: true, blush: true, brow: '#8a5a2a'}, hair: {color: '#c8902e', style: 'bun'},
  top: {kind: 'dress', col: '#f8f6f0', col2: '#ffffff', col3: '#ece8de'}, shoes: {col: '#f0ece4'}});
export const OFFICIANT = L('offic_rc', {body: 'old', skin: '#e8c4a2', face: {wrinkles: true, brow: '#e0e0e0'}, hair: {color: '#e0e0e0', style: 'bald'}, glasses: '#2a2a2a',
  top: {kind: 'suit', col: '#2a2a30', col2: '#f4f4f4', col3: '#2a2a30'}, pants: {col: '#2a2a30', weave: 'twill'}, shoes: {col: '#141414'}, tie: '#2a2a30'});
const SK = ['#f2c8a8', '#e2ae88', '#c98e68', '#8a5a3a', '#d9a47c', '#f0d0b0', '#6a4028'], HC = ['#2a1a10', '#5a3418', '#a8742a', '#1a1008', '#3a2a1a', '#e8c878', '#8a3a1a'];
const BODIES = ['man', 'woman', 'old', 'oldw', 'man', 'woman', 'teen', 'boy', 'girl', 'man', 'woman', 'small'] as const;
const HAIR_M = ['short', 'buzz', 'side', 'curly', 'spiky'] as const, HAIR_F = ['long', 'bob', 'bun', 'ponytail', 'pigtails'] as const;
const COLS = ['#8a2a2a', '#2e4a6a', '#c8902e', '#3a5a3a', '#e8dcc8', '#6a3a5a', '#4a6a8a', '#a8582a', '#5a4a7a', '#6a7a3a', '#b84a3a', '#2a4a4a'];
const KINDS = ['jacket', 'sweater', 'cardigan', 'peacoat', 'hoodie', 'raincoat', 'sweater', 'jacket'] as const;
const mk = (i: number, dressy = false) => { const b = BODIES[i % BODIES.length], fem = ['woman', 'girl', 'oldw'].includes(b) || (b === 'small' && i % 2 === 0), old = b === 'old' || b === 'oldw';
  const col = COLS[(i * 5) % COLS.length], hc = old ? '#e0e0e0' : HC[(i * 7) % HC.length]; let kind: any = dressy ? (fem ? 'dress' : 'suit') : KINDS[i % KINDS.length];
  return L(`${dressy ? 'guest' : 'folk'}${i}_rc`, {body: b, skin: SK[(i * 11) % SK.length], face: {lashes: fem, blush: true, brow: hc, wrinkles: old, beard: b === 'man' && i % 4 === 0 ? hc : undefined},
    hair: {color: hc, style: old && !fem ? 'bald' : (fem ? HAIR_F : HAIR_M)[i % 5]}, glasses: i % 6 === 3 ? '#3a3a3a' : undefined,
    hat: !dressy && i % 4 === 1 ? {kind: (['beanie', 'cap', 'brim', 'beret'] as const)[(i >> 2) % 4], col: COLS[(i * 3 + 2) % COLS.length]} : undefined, scarf: !dressy && i % 5 === 2 ? COLS[(i + 4) % COLS.length] : undefined,
    top: {kind, col, col2: '#f4efe4', col3: col, print: (!dressy && i % 3 === 0 ? 'checks' : undefined) as any}, tie: dressy && !fem ? COLS[(i + 3) % COLS.length] : undefined,
    pants: kind === 'dress' ? undefined : {col: dressy ? '#2a2a34' : ['#34405a', '#6a5a4a', '#5a6a7a', '#8a7a5a', '#3a4a6a'][i % 5], weave: i % 2 ? 'denim' : 'twill'},
    shoes: {col: ['#3a2a20', '#2a2a2a', '#8a3a2a', '#3a4a6a', '#a8805a'][i % 5], boots: !dressy && i % 3 === 0}}); };
export const FOLK = Array.from({length: 24}, (_, i) => mk(i));
export const GUESTS = Array.from({length: 14}, (_, i) => mk(i + 3, true));
