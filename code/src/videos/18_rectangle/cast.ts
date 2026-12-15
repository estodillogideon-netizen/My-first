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

// ---- the story people (2026-12-15)
export const LEO = L('leo_rc', {body: 'boy', skin: '#e8b890', face: {brow: '#5a3418', freckles: true} as any, hair: {color: '#5a3418', style: 'curly'},
  top: {kind: 'jacket', col: '#b8322a', col2: '#9aa0a8', col3: '#2a2a2e', print: 'checks'}, pants: {col: '#3a4a6a', weave: 'denim'}, shoes: {col: '#e8e4dc', sole: '#c8c4bc'}});
export const MIA = L('mia_rc', {body: 'small', skin: '#e8b890', face: {lashes: true, blush: true, brow: '#5a3418'}, hair: {color: '#5a3418', style: 'pigtails', tie: '#e84a6a'},
  top: {kind: 'raincoat', col: '#f2c230', col2: '#f8e8a8', col3: '#d8a820'}, pants: {col: '#e88aa8', weave: 'cotton'}, shoes: {col: '#e84a6a', boots: true}});
export const DAD = L('dad_rc', {body: 'man', skin: '#e8b890', face: {brow: '#4a2a14', beard: '#4a2a14'}, hair: {color: '#4a2a14', style: 'short'},
  top: {kind: 'sweater', col: '#3a5a4a', col2: '#e8e0d0', col3: '#2e4a3c'}, pants: {col: '#6a5a4a', weave: 'twill'}, shoes: {col: '#3a2a20'}});
export const MOM = L('mom_rc', {body: 'woman', skin: '#e2ae88', face: {lashes: true, blush: true, brow: '#2a1a10'}, hair: {color: '#2a1a10', style: 'ponytail'},
  top: {kind: 'cardigan', col: '#c88a5a', col2: '#f4efe4', col3: '#a86a3a'}, pants: {col: '#34405a', weave: 'denim'}, shoes: {col: '#8a3a2a'}});
export const GRANDMA = L('gma_rc', {body: 'oldw', skin: '#f0c8a8', face: {lashes: true, blush: true, wrinkles: true, brow: '#d8d8d8'}, hair: {color: '#e8e8e8', style: 'bun'}, glasses: '#8a6a3a',
  top: {kind: 'cardigan', col: '#8a5a8a', col2: '#f4efe4', col3: '#6a3a6a', print: 'dots'}, pants: {col: '#5a5a6a', weave: 'twill'}, shoes: {col: '#3a2a20', slippers: true}});
export const GRANDPA = L('gpa_rc', {body: 'old', skin: '#f0c8a8', face: {wrinkles: true, brow: '#e8e8e8', mustache: '#e8e8e8'}, hair: {color: '#e8e8e8', style: 'bald'}, glasses: '#2a2a2a',
  top: {kind: 'cardigan', col: '#6a6a4a', col2: '#e8e0d0', col3: '#4a4a30'}, pants: {col: '#5a4a3a', weave: 'twill'}, shoes: {col: '#3a2a20', slippers: true}});
export const MAYOR = L('mayor_rc', {body: 'man', skin: '#f0c8a8', face: {brow: '#8a8a8a', mustache: '#8a8a8a'}, hair: {color: '#9a9a9a', style: 'side'},
  top: {kind: 'suit', col: '#2a3a5a', col2: '#f6f4ee', col3: '#2a3a5a'}, pants: {col: '#2a3a5a', weave: 'twill'}, shoes: {col: '#141414'}, tie: '#b8262a'});
export const HENDERSON = L('hoa_rc', {body: 'man', skin: '#f2c8a8', face: {brow: '#6a5a4a', mustache: '#6a5a4a'}, hair: {color: '#6a5a4a', style: 'short'}, glasses: '#2a2a2a',
  hat: {kind: 'cap', col: '#e8e0c8'}, top: {kind: 'tee', col: '#4a7aa8', col2: '#f4f4f4', col3: '#3a6a98'}, pants: {col: '#c8b48a', weave: 'twill'}, shoes: {col: '#f0ece4'}});
export const KEVIN = L('kevin_rc', {body: 'teen', skin: '#d9a47c', face: {brow: '#2a1a10'}, hair: {color: '#2a1a10', style: 'spiky'}, hat: {kind: 'cap', col: '#1e3a7a'},
  top: {kind: 'tee', col: '#f4f4f4', col2: '#1e3a7a', col3: '#1e3a7a', print: 'stripes'}, pants: {col: '#9aa0a8', weave: 'twill'}, shoes: {col: '#1a1a1a'}});
export const WEATHERMAN = L('wx_rc', {body: 'man', skin: '#e2ae88', face: {brow: '#2a1a10'}, hair: {color: '#3a2a1a', style: 'side'},
  top: {kind: 'suit', col: '#6a4a8a', col2: '#f6f4ee', col3: '#6a4a8a'}, pants: {col: '#3a2a4a', weave: 'twill'}, shoes: {col: '#141414'}, tie: '#f2c230'});
export const MRSHALL = L('hall_rc', {body: 'oldw', skin: '#e8c4a2', face: {lashes: true, wrinkles: true, brow: '#c8c8c8'}, hair: {color: '#d0d0d0', style: 'bob'}, glasses: '#0a0a0a',
  top: {kind: 'robe', col: '#5a8a7a', col2: '#e8f0ea', col3: '#3a6a5a'}, shoes: {col: '#f0e8e0', slippers: true}});
export const TEACHER = L('teach_rc', {body: 'woman', skin: '#8a5a3a', face: {lashes: true, brow: '#1a1008'}, hair: {color: '#1a1008', style: 'bun'}, glasses: '#8a2a2a',
  top: {kind: 'cardigan', col: '#3a6a8a', col2: '#f4efe4', col3: '#2a5a7a'}, pants: {col: '#3a3a44', weave: 'twill'}, shoes: {col: '#2a2a2a'}});
const KID_B = ['boy', 'girl', 'boy', 'girl', 'small'] as const;
export const KIDS = Array.from({length: 14}, (_, i) => { const b = KID_B[i % 5], fem = b === 'girl' || (b === 'small' && i % 2 === 0), hc = HC[(i * 3) % HC.length], col = COLS[(i * 7 + 1) % COLS.length];
  return L(`kid${i}_rc`, {body: b, skin: SK[(i * 5) % SK.length], face: {lashes: fem, blush: true, brow: hc}, hair: {color: hc, style: (fem ? HAIR_F : HAIR_M)[(i * 2) % 5]},
    top: {kind: (['hoodie', 'sweater', 'tee', 'jacket', 'hoodie'] as const)[i % 5], col, col2: '#f4efe4', col3: col, print: (i % 4 === 1 ? 'stripes' : i % 4 === 3 ? 'stars' : undefined) as any},
    pants: {col: ['#34405a', '#6a5a4a', '#5a6a7a', '#8a7a5a', '#3a4a6a'][i % 5], weave: 'denim'}, shoes: {col: ['#e8e4dc', '#2a2a2a', '#c83a2a', '#3a4a6a'][i % 4]}}); });
/** one kid in a sweater exactly the colour of the classroom carpet */
export const CARPETKID = L('carpetkid_rc', {body: 'boy', skin: '#f2c8a8', face: {brow: '#a8742a'}, hair: {color: '#a8742a', style: 'short'},
  top: {kind: 'sweater', col: '#7a3a3a', col2: '#8a4a3a', col3: '#7a3a3a', print: 'checks'}, pants: {col: '#7a3a3a', weave: 'twill'}, shoes: {col: '#7a3a3a'}});
