// 13 THE WALKING HOUSES cast (2026-12-10). Toby 12 (the narrator: red hoodie, messy hair), Max (his best friend: green pajamas, glasses),
// little sister Rosie (6, pigtails, bunny pajamas), Mom, Dad (flannel), Grandpa (cardigan, white beard), the mailman (blue uniform, cap),
// the man who was outside (robe + flashlight), school kids.
import {registerLook} from '../../engine/chars/roblox';
const L = registerLook;
export const TOBY = L('toby_wh', {body: 'boy', skin: '#e8b48c', face: {freckles: true, brow: '#5a3418'}, hair: {color: '#5a3418', style: 'side'},
  top: {kind: 'hoodie', col: '#b8322a', col2: '#f2ece0', col3: '#8a2420'}, pants: {col: '#34405a', weave: 'denim'}, shoes: {col: '#e8e8e0', sole: '#d0d0c8', laces: '#f0f0e8'}});
export const TOBY_PJ = L('toby_wh_pj', {body: 'boy', skin: '#e8b48c', face: {freckles: true, brow: '#5a3418'}, hair: {color: '#5a3418', style: 'side'},
  top: {kind: 'pajamas', col: '#4a6a9a', col2: '#f4efe2', col3: '#3a5a8a', print: 'stars'}, shoes: {col: '#5a4a3a', slippers: true}});
export const MAX = L('max_wh', {body: 'boy', skin: '#c98e68', face: {blush: true, brow: '#1a1008'}, hair: {color: '#1a1008', style: 'curly'}, glasses: '#2a2a2a',
  top: {kind: 'pajamas', col: '#5a9a5a', col2: '#f4efe2', col3: '#3a7a3a', print: 'dinos'}, shoes: {col: '#3a4a3a', slippers: true}});
export const ROSIE = L('rosie_wh', {body: 'small', skin: '#e8b890', face: {lashes: true, blush: true, brow: '#6a4a2a'}, hair: {color: '#6a4a2a', style: 'pigtails', tie: '#f07aa8'},
  top: {kind: 'pajamas', col: '#f0b8c8', col2: '#f4efe2', col3: '#d898a8', print: 'stars'}, shoes: {col: '#f0e0e8', slippers: true, sole: '#d8c8d0'}});
export const MOM = L('mom_wh', {body: 'woman', skin: '#e8b48c', face: {lashes: true, brow: '#4a2a14', lip: '#b07a6a'}, hair: {color: '#4a2a14', style: 'bun'},
  top: {kind: 'robe', col: '#7a8aa8', col2: '#e8e0d8', col3: '#5a6a88'}, pants: {col: '#c8c0c8', weave: 'cotton'}, shoes: {col: '#d8c8c8', slippers: true, sole: '#b8a8a8'}});
export const DAD = L('dad_wh', {body: 'man', skin: '#e8b48c', face: {brow: '#4a2a14', beard: '#4a2a14'}, hair: {color: '#4a2a14', style: 'short'},
  top: {kind: 'jacket', col: '#8a3a2a', col2: '#e8e0d0', col3: '#6a2a1e'}, pants: {col: '#3a4250', weave: 'denim'}, shoes: {col: '#4a3020', boots: true}});
export const GRANDPA = L('gpa_wh', {body: 'old', skin: '#e8c0a0', face: {brow: '#e8e8e8', beard: '#e8e8e8', wrinkles: true}, hair: {color: '#e8e8e8', style: 'bald'}, glasses: '#6a5a4a',
  top: {kind: 'cardigan', col: '#6a7a5a', col2: '#e8e0d0', col3: '#4a5a3a'}, pants: {col: '#5a5048', weave: 'twill'}, shoes: {col: '#3a2a1a', slippers: true}});
export const MAILMAN = L('mail_wh', {body: 'man', skin: '#b07a58', face: {brow: '#1a1008', mustache: '#1a1008'}, hair: {color: '#1a1008', style: 'short'}, hat: {kind: 'cap', col: '#2a3a6a'},
  top: {kind: 'jacket', col: '#7a9ac8', col2: '#f4efe2', col3: '#5a7aa8'}, pants: {col: '#2a3a6a', weave: 'twill'}, shoes: {col: '#1a1a1a'}});
export const OUTSIDE = L('out_wh', {body: 'man', skin: '#d9a47c', face: {brow: '#3a2a1a'}, hair: {color: '#3a2a1a', style: 'short'},
  top: {kind: 'robe', col: '#6a5a7a', col2: '#e8e0d0', col3: '#4a3a5a'}, pants: {col: '#3a3a44', weave: 'cotton'}, shoes: {col: '#2a2420', slippers: true}});
export const KIDS = [
  L('kid1_wh', {body: 'boy', skin: '#f2c8a8', face: {freckles: true, brow: '#a8742a'}, hair: {color: '#a8742a', style: 'short'}, top: {kind: 'tee', col: '#e8a030', col2: '#f4efe2', col3: '#c88020'}, pants: {col: '#3a4a6a', weave: 'denim'}, shoes: {col: '#e8e8e8'}}),
  L('kid2_wh', {body: 'girl', skin: '#8a5a3a', face: {lashes: true, brow: '#1a1008'}, hair: {color: '#1a1008', style: 'long'}, top: {kind: 'jacket', col: '#7a4a9a', col2: '#f4efe2', col3: '#5a3a7a'}, pants: {col: '#2a2a32', weave: 'twill'}, shoes: {col: '#f0f0f0'}}),
  L('kid3_wh', {body: 'boy', skin: '#e2ae88', face: {brow: '#2a1a10'}, hair: {color: '#2a1a10', style: 'buzz'}, top: {kind: 'hoodie', col: '#3a7a8a', col2: '#f4efe2', col3: '#2a5a6a'}, pants: {col: '#4a4a4a', weave: 'cotton'}, shoes: {col: '#2a2a2a'}}),
];
/** townspeople (2026-12-10, the user: "put people in town"): families in the walking houses' windows at night, people in the street by day */
const SK = ['#f2c8a8', '#e2ae88', '#c98e68', '#8a5a3a', '#d9a47c', '#f0d0b0'], HC = ['#2a1a10', '#5a3418', '#a8742a', '#1a1008', '#3a2a1a', '#6a4a2a'];
const BODIES = ['man', 'woman', 'boy', 'girl', 'old', 'oldw', 'man', 'woman', 'small', 'teen'] as const;
const HAIR_M = ['short', 'buzz', 'side', 'curly', 'spiky'] as const, HAIR_F = ['long', 'bob', 'bun', 'ponytail', 'pigtails'] as const;
const PJ = ['#7a8aa8', '#a87a8a', '#7aa88a', '#c8a868', '#8a7aa8', '#a8a8a0', '#c87a6a', '#6a8ab8'];
const DAY = ['#c84a3a', '#3a6a9a', '#e8b040', '#4a8a5a', '#8a5aa8', '#e8e0d0', '#2a3a5a', '#d87a3a'];
const mk = (i: number, night: boolean) => { const b = BODIES[i % BODIES.length], fem = ['woman', 'girl', 'oldw', 'small'].includes(b) && i % 3 !== 2, old = b === 'old' || b === 'oldw';
  const col = night ? PJ[(i * 5) % PJ.length] : DAY[(i * 3) % DAY.length], hc = old ? '#d8d8d8' : HC[(i * 7) % HC.length];
  return L(`folk${night ? 'n' : 'd'}${i}_wh`, {body: b, skin: SK[(i * 11) % SK.length], face: {lashes: fem, blush: b === 'small' || b === 'girl', brow: hc, wrinkles: old, beard: b === 'man' && i % 4 === 0 ? hc : undefined},
    hair: {color: hc, style: old && !fem ? 'bald' : (fem ? HAIR_F : HAIR_M)[i % 5]}, glasses: i % 6 === 3 ? '#3a3a3a' : undefined,
    top: night ? {kind: (['pajamas', 'robe', 'nightie', 'pajamas', 'tee'] as const)[i % 5], col, col2: '#f4efe2', col3: col, print: (['stripes', 'stars', 'dots', undefined, 'checks'] as const)[i % 5]}
      : {kind: (['jacket', 'sweater', 'hoodie', 'tee', 'cardigan', 'raincoat'] as const)[i % 6], col, col2: '#f4efe2', col3: col},
    pants: {col: night ? '#c8c0c8' : ['#34405a', '#3a3a40', '#5a4a3a', '#2a2a32'][i % 4], weave: night ? 'cotton' : 'denim'},
    shoes: night ? {col: '#8a7a6a', slippers: true} : {col: ['#e8e8e0', '#2a2a2a', '#6a4a2a'][i % 3]}}); };
export const FOLK_NIGHT = Array.from({length: 16}, (_, i) => mk(i, true));
export const FOLK_DAY = Array.from({length: 16}, (_, i) => mk(i, false));
