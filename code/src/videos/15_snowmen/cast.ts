// 15 THE SNOWMEN cast (2026-12-12): Hollyridge in deep winter - puffers, peacoats, knit beanies, scarves, snow boots.
// LEO 10 (the narrator: navy puffer, mustard beanie, grey scarf), MIA (his best friend across the street: lilac puffer, the PINK scarf),
// MIA_FROST (the thing in her window: same clothes, frost-white skin), MOM, GRANDPA (flashback), LEO_SMALL (Leo at 5),
// the baker, the mayor, the twins, Mrs. Pike, townsfolk.
import {registerLook} from '../../engine/chars/roblox';
const L = registerLook;
export const LEO = L('leo_sm', {body: 'boy', skin: '#f0c8a8', face: {blush: true, freckles: true, brow: '#4a2a14'}, hair: {color: '#4a2a14', style: 'curly'},
  hat: {kind: 'beanie', col: '#e0a830', col2: '#2a3a5a'}, scarf: '#8a8f98', top: {kind: 'puffer', col: '#24365a', col2: '#f2ece0', col3: '#1c2a48'},
  pants: {col: '#3a3a44', weave: 'denim'}, shoes: {col: '#6a4a2a', boots: true, sole: '#2a2018'}});
export const LEO_PJ = L('leo_pj_sm', {body: 'boy', skin: '#f0c8a8', face: {blush: true, freckles: true, brow: '#4a2a14'}, hair: {color: '#4a2a14', style: 'curly'},
  top: {kind: 'pajamas', col: '#3a5a8a', col2: '#f2ece0', col3: '#2a4a7a'}, pants: {col: '#3a5a8a', weave: 'cotton'}, shoes: {col: '#8a8a8a'}});
export const LEO_SMALL = L('leo_small_sm', {body: 'small', skin: '#f0c8a8', face: {blush: true, freckles: true, brow: '#4a2a14'}, hair: {color: '#4a2a14', style: 'curly'},
  hat: {kind: 'beanie', col: '#c83a32', col2: '#f2ece0'}, scarf: '#e8b040', top: {kind: 'puffer', col: '#3a7a4a', col2: '#f2ece0', col3: '#2a5a3a'},
  pants: {col: '#3a3a4a', weave: 'cotton'}, shoes: {col: '#e8c040', boots: true, sole: '#3a3a3a'}});
export const MIA = L('mia_sm', {body: 'girl', skin: '#e8b48c', face: {lashes: true, blush: true, brow: '#2a1a10'}, hair: {color: '#2a1a10', style: 'pigtails'},
  hat: {kind: 'beanie', col: '#f2ece0', col2: '#f07aa8'}, scarf: '#f07aa8', top: {kind: 'puffer', col: '#a88ac8', col2: '#f2ece0', col3: '#8a6aa8'}, pants: {col: '#3a3450', weave: 'denim'}, shoes: {col: '#f2ece0', boots: true}});
export const MIA_PJ = L('mia_pj_sm', {body: 'girl', skin: '#e8b48c', face: {lashes: true, blush: true, brow: '#2a1a10'}, hair: {color: '#2a1a10', style: 'pigtails'},
  top: {kind: 'pajamas', col: '#e8a8c8', col2: '#f2ece0', col3: '#d888b0'}, pants: {col: '#e8a8c8', weave: 'cotton'}, shoes: {col: '#f2ece0'}});
export const MIA_FROST = L('mia_frost_sm', {body: 'girl', skin: '#e4eef6', face: {lashes: true, brow: '#9ab0c8'}, hair: {color: '#b8c8d8', style: 'pigtails'},
  top: {kind: 'pajamas', col: '#d8c0d8', col2: '#f2ece0', col3: '#c0a8c8'}, pants: {col: '#d8c0d8', weave: 'cotton'}, shoes: {col: '#f2ece0'}});
export const MOM = L('mom_sm', {body: 'woman', skin: '#f0c8a8', face: {lashes: true, brow: '#4a2a14', lip: '#b07a6a'}, hair: {color: '#4a2a14', style: 'ponytail'},
  scarf: '#c8a070', top: {kind: 'peacoat', col: '#7a2a2e', col2: '#e8e0d8', col3: '#5a1a1e'}, pants: {col: '#2a2a32', weave: 'twill'}, shoes: {col: '#2a2420', boots: true}});
export const GRANDPA = L('grandpa_sm', {body: 'old', skin: '#f0c8a8', face: {brow: '#e0e0e0', wrinkles: true, mustache: '#e8e8e8'}, hair: {color: '#e0e0e0', style: 'side'}, glasses: '#5a4a3a',
  hat: {kind: 'beanie', col: '#6a4a3a', col2: '#c8a070'}, scarf: '#a83a2a', top: {kind: 'peacoat', col: '#5a4a3a', col2: '#e8e0d0', col3: '#4a3a2a'},
  pants: {col: '#3a3a3a', weave: 'twill'}, shoes: {col: '#3a2a1a', boots: true}});
export const TWIN_A = L('twin_a_sm', {body: 'boy', skin: '#c98e68', face: {blush: true, brow: '#1a1008'}, hair: {color: '#1a1008', style: 'spiky'},
  hat: {kind: 'beanie', col: '#c83a32', col2: '#f2ece0'}, top: {kind: 'puffer', col: '#e8b040', col2: '#f2ece0', col3: '#c89020'}, pants: {col: '#34405a', weave: 'denim'}, shoes: {col: '#2a2a2a', boots: true}});
export const TWIN_B = L('twin_b_sm', {body: 'boy', skin: '#c98e68', face: {blush: true, brow: '#1a1008'}, hair: {color: '#1a1008', style: 'spiky'},
  hat: {kind: 'beanie', col: '#2a5a8a', col2: '#f2ece0'}, top: {kind: 'puffer', col: '#e8b040', col2: '#f2ece0', col3: '#c89020'}, pants: {col: '#34405a', weave: 'denim'}, shoes: {col: '#2a2a2a', boots: true}});
export const BAKER = L('baker_sm', {body: 'man', skin: '#e2ae88', face: {brow: '#2a1a10', mustache: '#2a1a10'}, hair: {color: '#2a1a10', style: 'short'},
  hat: {kind: 'beanie', col: '#f2ece0', col2: '#f2ece0'}, top: {kind: 'apron', col: '#f2ece0', col2: '#c8a070', col3: '#e0d8c8'}, pants: {col: '#3a3a40', weave: 'twill'}, shoes: {col: '#2a2a2a', boots: true}});
export const PIKE = L('pike_sm', {body: 'oldw', skin: '#f0d0b8', face: {lashes: true, wrinkles: true, brow: '#d8d8d8'}, hair: {color: '#e0e0e0', style: 'bun'}, glasses: '#6a4a8a',
  scarf: '#d86a9a', top: {kind: 'longcoat', col: '#8a4a6a', col2: '#e8e0d0', col3: '#6a3a5a'}, pants: {col: '#3a3038', weave: 'twill'}, shoes: {col: '#3a2a2a', boots: true}});
export const MAYOR = L('mayor_sm', {body: 'man', skin: '#e8b890', face: {brow: '#8a8a8a', mustache: '#9a9a9a', wrinkles: true}, hair: {color: '#9a9a9a', style: 'side'},
  scarf: '#c82a2a', top: {kind: 'longcoat', col: '#2a2a34', col2: '#f2ece0', col3: '#1a1a22'}, pants: {col: '#2a2a32', weave: 'twill'}, shoes: {col: '#1a1a1a', boots: true}});
/** townsfolk + school kids, all in winter clothes */
const SK = ['#f2c8a8', '#e2ae88', '#c98e68', '#8a5a3a', '#d9a47c', '#f0d0b0'], HC = ['#2a1a10', '#5a3418', '#a8742a', '#1a1008', '#3a2a1a', '#6a4a2a'];
const BODIES = ['man', 'woman', 'boy', 'girl', 'old', 'oldw', 'man', 'woman', 'small', 'teen'] as const;
const HAIR_M = ['short', 'buzz', 'side', 'curly', 'spiky'] as const, HAIR_F = ['long', 'bob', 'bun', 'ponytail', 'pigtails'] as const;
const COATS = ['#c84a3a', '#3a5a8a', '#e8b040', '#3a7a5a', '#7a4a8a', '#e8e0d0', '#2a3a5a', '#d87a3a', '#8a2a3a', '#4a8aa8', '#5a4a3a', '#f0c8c8'];
const KNIT = ['#f2ece0', '#c83a32', '#2a5a8a', '#e8b040', '#3a7a4a', '#d86a9a', '#6a4a8a', '#2a2a2a'];
const mk = (i: number) => { const b = BODIES[i % BODIES.length], fem = ['woman', 'girl', 'oldw', 'small'].includes(b) && i % 3 !== 2, old = b === 'old' || b === 'oldw';
  const col = COATS[(i * 5) % COATS.length], hc = old ? '#d8d8d8' : HC[(i * 7) % HC.length], kn = KNIT[(i * 3 + 1) % KNIT.length];
  return L(`folk${i}_sm`, {body: b, skin: SK[(i * 11) % SK.length], face: {lashes: fem, blush: true, brow: hc, wrinkles: old, beard: b === 'man' && i % 4 === 0 ? hc : undefined},
    hair: {color: hc, style: old && !fem ? 'bald' : (fem ? HAIR_F : HAIR_M)[i % 5]}, glasses: i % 6 === 3 ? '#3a3a3a' : undefined,
    hat: i % 5 === 4 ? undefined : {kind: i % 7 === 3 ? 'beret' : 'beanie', col: kn, col2: KNIT[(i * 5 + 2) % KNIT.length]}, scarf: i % 3 === 0 ? undefined : KNIT[(i * 7 + 3) % KNIT.length],
    top: {kind: (['puffer', 'peacoat', 'puffer', 'longcoat', 'puffer', 'peacoat'] as const)[i % 6], col, col2: '#f4efe2', col3: col},
    pants: {col: ['#34405a', '#3a3a40', '#5a4a3a', '#2a2a32'][i % 4], weave: i % 2 ? 'denim' : 'twill'}, shoes: {col: ['#6a4a2a', '#2a2a2a', '#4a3a2a', '#8a6a4a'][i % 4], boots: true}}); };
export const FOLK = Array.from({length: 24}, (_, i) => mk(i));
/** the things in the windows this morning: neighbours with frost-white skin, pale hair, pyjamas */
const FROST_TOPS = ['#8a9ab8', '#b8a8c8', '#9ab8b0', '#c8b8a0', '#a8b0c8', '#c0a8b0'];
export const FROST = Array.from({length: 6}, (_, i) => L(`frost${i}_sm`, {body: (['man', 'woman', 'boy', 'oldw', 'girl', 'old'] as const)[i], skin: '#e4eef6',
  face: {lashes: i % 2 === 1, brow: '#a8bcd0', wrinkles: i >= 3 && i !== 4}, hair: {color: '#c0cedc', style: (['short', 'bun', 'curly', 'bun', 'long', 'bald'] as const)[i]},
  top: {kind: 'pajamas', col: FROST_TOPS[i], col2: '#f2ece0', col3: FROST_TOPS[i]}, pants: {col: FROST_TOPS[i], weave: 'cotton'}, shoes: {col: '#d8dce4'}}));
