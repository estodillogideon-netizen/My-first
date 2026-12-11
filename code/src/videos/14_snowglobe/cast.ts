// 14 THE SNOW GLOBE cast (2026-12-11): everybody dressed for winter - puffers, peacoats, long coats, knit beanies with pom-poms,
// scarves, snow boots. Lily 11 (the narrator: red puffer, cream beanie, red scarf), Max (her little brother, 6: blue puffer, the RED HAT),
// Sam (the big brother, 15: green puffer), Mom, the baker (apron over a sweater), Mrs. Pike (long coat), the mayor (suit + long coat), kids.
import {registerLook} from '../../engine/chars/roblox';
const L = registerLook;
export const LILY = L('lily_sg', {body: 'girl', skin: '#f0c4a4', face: {lashes: true, blush: true, freckles: true, brow: '#7a3a1e'}, hair: {color: '#8a3a1a', style: 'long'},
  hat: {kind: 'beanie', col: '#efe6d4', col2: '#c83a32'}, scarf: '#c83a32', top: {kind: 'puffer', col: '#c8332c', col2: '#f2ece0', col3: '#a82a24'},
  pants: {col: '#2e3446', weave: 'denim'}, shoes: {col: '#6a4a32', boots: true, sole: '#3a2a20'}});
export const MAX = L('max_sg', {body: 'small', skin: '#f0c4a4', face: {blush: true, freckles: true, brow: '#7a3a1e'}, hair: {color: '#8a3a1a', style: 'curly'},
  hat: {kind: 'beanie', col: '#d42a22', col2: '#f6f0e4'}, scarf: '#e8b040', top: {kind: 'puffer', col: '#3a6ac8', col2: '#f2ece0', col3: '#2a54a8'},
  pants: {col: '#3a3a4a', weave: 'cotton'}, shoes: {col: '#e8c040', boots: true, sole: '#3a3a3a'}});
export const MAX_NOHAT = L('max_sg_nohat', {body: 'small', skin: '#f0c4a4', face: {blush: true, freckles: true, brow: '#7a3a1e'}, hair: {color: '#8a3a1a', style: 'curly'},
  scarf: '#e8b040', top: {kind: 'puffer', col: '#3a6ac8', col2: '#f2ece0', col3: '#2a54a8'}, pants: {col: '#3a3a4a', weave: 'cotton'}, shoes: {col: '#e8c040', boots: true, sole: '#3a3a3a'}});
export const SAM = L('sam_sg', {body: 'teen', skin: '#f0c4a4', face: {freckles: true, brow: '#7a3a1e'}, hair: {color: '#8a3a1a', style: 'side'},
  hat: {kind: 'beanie', col: '#2a5a3a', col2: '#f2ece0'}, scarf: '#e8e0d0', top: {kind: 'puffer', col: '#3a7a4a', col2: '#f2ece0', col3: '#2a5a3a'},
  pants: {col: '#34405a', weave: 'denim'}, shoes: {col: '#4a3a2a', boots: true}});
export const MOM = L('mom_sg', {body: 'woman', skin: '#f0c4a4', face: {lashes: true, brow: '#6a3a1e', lip: '#b07a6a'}, hair: {color: '#7a3a1a', style: 'bun'},
  scarf: '#8a7aa8', top: {kind: 'peacoat', col: '#5a6a8a', col2: '#e8e0d8', col3: '#4a5a7a'}, pants: {col: '#2a2a32', weave: 'twill'}, shoes: {col: '#2a2420', boots: true}});
export const BAKER = L('baker_sg', {body: 'man', skin: '#e2ae88', face: {brow: '#2a1a10', mustache: '#2a1a10'}, hair: {color: '#2a1a10', style: 'short'},
  hat: {kind: 'beanie', col: '#f2ece0', col2: '#f2ece0'}, top: {kind: 'apron', col: '#f2ece0', col2: '#c8a070', col3: '#e0d8c8'}, pants: {col: '#3a3a40', weave: 'twill'}, shoes: {col: '#2a2a2a', boots: true}});
export const PIKE = L('pike_sg', {body: 'oldw', skin: '#f0d0b8', face: {lashes: true, wrinkles: true, brow: '#d8d8d8'}, hair: {color: '#e0e0e0', style: 'bun'}, glasses: '#6a4a8a',
  scarf: '#d86a9a', top: {kind: 'longcoat', col: '#8a4a6a', col2: '#e8e0d0', col3: '#6a3a5a'}, pants: {col: '#3a3038', weave: 'twill'}, shoes: {col: '#3a2a2a', boots: true}});
export const MAYOR = L('mayor_sg', {body: 'man', skin: '#e8b890', face: {brow: '#8a8a8a', mustache: '#9a9a9a', wrinkles: true}, hair: {color: '#9a9a9a', style: 'side'},
  scarf: '#c82a2a', top: {kind: 'longcoat', col: '#2a2a34', col2: '#f2ece0', col3: '#1a1a22'}, pants: {col: '#2a2a32', weave: 'twill'}, shoes: {col: '#1a1a1a', boots: true}});
/** townsfolk + school kids, all in winter clothes */
const SK = ['#f2c8a8', '#e2ae88', '#c98e68', '#8a5a3a', '#d9a47c', '#f0d0b0'], HC = ['#2a1a10', '#5a3418', '#a8742a', '#1a1008', '#3a2a1a', '#6a4a2a'];
const BODIES = ['man', 'woman', 'boy', 'girl', 'old', 'oldw', 'man', 'woman', 'small', 'teen'] as const;
const HAIR_M = ['short', 'buzz', 'side', 'curly', 'spiky'] as const, HAIR_F = ['long', 'bob', 'bun', 'ponytail', 'pigtails'] as const;
const COATS = ['#c84a3a', '#3a5a8a', '#e8b040', '#3a7a5a', '#7a4a8a', '#e8e0d0', '#2a3a5a', '#d87a3a', '#8a2a3a', '#4a8aa8', '#5a4a3a', '#f0c8c8'];
const KNIT = ['#f2ece0', '#c83a32', '#2a5a8a', '#e8b040', '#3a7a4a', '#d86a9a', '#6a4a8a', '#2a2a2a'];
const mk = (i: number) => { const b = BODIES[i % BODIES.length], fem = ['woman', 'girl', 'oldw', 'small'].includes(b) && i % 3 !== 2, old = b === 'old' || b === 'oldw';
  const col = COATS[(i * 5) % COATS.length], hc = old ? '#d8d8d8' : HC[(i * 7) % HC.length], kn = KNIT[(i * 3 + 1) % KNIT.length];
  return L(`folk${i}_sg`, {body: b, skin: SK[(i * 11) % SK.length], face: {lashes: fem, blush: true, brow: hc, wrinkles: old, beard: b === 'man' && i % 4 === 0 ? hc : undefined},
    hair: {color: hc, style: old && !fem ? 'bald' : (fem ? HAIR_F : HAIR_M)[i % 5]}, glasses: i % 6 === 3 ? '#3a3a3a' : undefined,
    hat: i % 5 === 4 ? undefined : {kind: i % 7 === 3 ? 'beret' : 'beanie', col: kn, col2: KNIT[(i * 5 + 2) % KNIT.length]}, scarf: i % 3 === 0 ? undefined : KNIT[(i * 7 + 3) % KNIT.length],
    top: {kind: (['puffer', 'peacoat', 'puffer', 'longcoat', 'puffer', 'peacoat'] as const)[i % 6], col, col2: '#f4efe2', col3: col},
    pants: {col: ['#34405a', '#3a3a40', '#5a4a3a', '#2a2a32'][i % 4], weave: i % 2 ? 'denim' : 'twill'}, shoes: {col: ['#6a4a2a', '#2a2a2a', '#4a3a2a', '#8a6a4a'][i % 4], boots: true}}); };
export const FOLK = Array.from({length: 24}, (_, i) => mk(i));
