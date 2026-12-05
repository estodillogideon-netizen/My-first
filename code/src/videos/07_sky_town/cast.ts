// 07 SKY TOWN cast (2026-12-05). Sky people: bright, cosy clothes (sweaters, raincoats, overalls) for the wind up high.
// Below the clouds: summer clothes, and the people who "fell" over the years (a few older styles mixed in).
// Kai = the clumsiest kid: orange hoodie, safety harness (the story draws his three ropes). Grandpa = the green fishing hat (the clue below).
import {registerLook, type Look} from '../../engine/chars/roblox';
const L = (k: string, l: Look) => registerLook(k, l);
export const KAI = L('kai', {body: 'boy', skin: '#d9a07a', face: {freckles: true, blush: true, brow: '#3a2416'}, hair: {color: '#4a2c18', style: 'spiky'},
  top: {kind: 'hoodie', col: '#f2862a', col2: '#fff4e0', col3: '#d06a1a'}, pants: {col: '#2f4a7a', weave: 'denim'}, shoes: {col: '#f4f2ee', sole: '#ffffff', toe: '#3a7bd5', laces: '#3a7bd5'}});
/** Kai at four (the flashback with Grandpa) */
export const KAI_SMALL = L('kai_small', {body: 'small', skin: '#d9a07a', face: {freckles: true, blush: true, brow: '#3a2416', eyeK: 1.1}, hair: {color: '#4a2c18', style: 'spiky'},
  top: {kind: 'hoodie', col: '#f2862a', col2: '#fff4e0', col3: '#d06a1a'}, pants: {col: '#2f4a7a', weave: 'denim'}, shoes: {col: '#f4f2ee', sole: '#ffffff', toe: '#3a7bd5', laces: '#3a7bd5'}});
export const SIS = L('sis', {body: 'small', skin: '#e2ae88', face: {blush: true, lashes: true, freckles: true, brow: '#5a2a16', eyeK: 1.1}, hair: {color: '#5a321a', style: 'pigtails', tie: '#ff7eb6'},
  top: {kind: 'dress', col: '#f6a8c8', col2: '#ffffff', col3: '#e06a92', print: 'dots'}, shoes: {col: '#e0453a', sole: '#ffffff'}});
export const GRANDPA = L('grandpa_fish', {body: 'old', skin: '#e3aa8a', face: {beard: '#eceae6', mustache: '#e2e0dc', brow: '#d8d6d2', browW: 1.5, wrinkles: true, blush: true}, hair: {color: '#eceae6', style: 'short'},
  top: {kind: 'sweater', col: '#2f6a6a', col2: '#f4efe2', col3: '#245454'}, pants: {col: '#6a5040', weave: 'twill'}, shoes: {col: '#3a2a20', boots: true, sole: '#1a1410'},
  hat: {kind: 'bucket', col: '#6f7f3a', col2: '#5a6a2e'}});
export const GRANDMA = L('grandma_sky', {body: 'oldw', skin: '#efc6a8', face: {lashes: true, blush: true, brow: '#c8c6c2', wrinkles: true, lip: '#b04a5a'}, hair: {color: '#f0eeea', style: 'bun', tie: '#b86bff'},
  top: {kind: 'cardigan', col: '#b89ad8', col2: '#f6f2ea', col3: '#9a7ac0'}, pants: {col: '#5a4a6a', weave: 'cotton'}, shoes: {col: '#7a4a6a', slippers: true, sole: '#3a2a3a'}, glasses: '#8a6a4a'});
export const BAKER = L('baker', {body: 'man', skin: '#c4875e', face: {mustache: '#2a1a10', brow: '#2a1a10', blush: true}, hair: {color: '#2a1a10', style: 'short'},
  top: {kind: 'apron', col: '#3a7bd5', col2: '#f4efe2', col3: '#2a5fb0'}, pants: {col: '#3a3a44', weave: 'twill'}, shoes: {col: '#2a2020', sole: '#1a1414'}, hat: {kind: 'beanie', col: '#f8f6f0', col2: '#e8e2d8'}});
/** the man who looks over the edge (and falls) — waves at Kai below */
export const FALLER = L('faller', {body: 'man', skin: '#efc6a8', face: {brow: '#6a4a2a', blush: true}, hair: {color: '#6a4a2a', style: 'side'},
  top: {kind: 'jacket', col: '#c0392b', col2: '#f4efe2'}, pants: {col: '#c9b48a', weave: 'twill'}, shoes: {col: '#3a2a20', sole: '#1a1410'}, glasses: '#2a2a2a', scarf: '#f2c230'});
const SKIN = ['#f1c7a4', '#e9b896', '#c98e68', '#8d5a3b', '#f0c09c', '#b07a58', '#ecc6a2', '#6e4630'];
const HAIRC = ['#3a2416', '#17121a', '#b4532a', '#e0a64a', '#6a3418', '#24150e', '#8a5a2a', '#d8d6d2'];
const TOPS: Look['top'][] = [
  {kind: 'sweater', col: '#e0453a', col2: '#f4efe2', col3: '#c0352a'}, {kind: 'raincoat', col: '#f2c230'}, {kind: 'overalls', col: '#5a86c8', col2: '#f4efe2', col3: '#ef5d6a'},
  {kind: 'cardigan', col: '#6f9a6e', col2: '#f6efe2', col3: '#557d55'}, {kind: 'puffer', col: '#3a7bd5'}, {kind: 'jacket', col: '#c0703a', col2: '#f4efe2'},
  {kind: 'hoodie', col: '#7a4ab0', col2: '#ffffff', col3: '#5a3a90'}, {kind: 'dress', col: '#2e8a8a', col2: '#ffffff', col3: '#1f6a6a', print: 'checks'}, {kind: 'peacoat', col: '#2f4a6a', col2: '#f4efe2'},
  {kind: 'sweater', col: '#f2b8a0', col2: '#5a3a6a', col3: '#d88a70'}, {kind: 'raincoat', col: '#e0453a'}, {kind: 'longcoat', col: '#c8b08a', col2: '#f4efe2'}];
const HATS: (Look['hat'] | undefined)[] = [undefined, {kind: 'beanie', col: '#e2a52c', col2: '#f6ecd8'}, undefined, {kind: 'cap', col: '#22335e', col2: '#d8392f'}, undefined, {kind: 'beret', col: '#c0392b'}, undefined, {kind: 'brim', col: '#5a4030', col2: '#2a1a10'}];
const KST: Look['hair']['style'][] = ['spiky', 'pigtails', 'bob', 'short', 'ponytail', 'curly', 'side', 'long'];
/** sky kids (school) */
export const SKY_KIDS: string[] = Array.from({length: 10}, (_, i) => L('skykid' + i, {body: i % 3 === 2 ? 'girl' : i % 4 === 1 ? 'teen' : 'boy', skin: SKIN[(i * 3 + 1) % SKIN.length],
  face: {blush: i % 2 === 0, lashes: i % 3 === 2, freckles: i % 4 === 1, brow: '#2a1a10'}, hair: {color: HAIRC[(i * 3) % 7], style: KST[i % KST.length], tie: ['#ff7eb6', '#3a7bd5', '#f2c230'][i % 3]},
  top: TOPS[(i * 5) % TOPS.length], pants: {col: ['#3f5f9a', '#2a2a33', '#c9b48a', '#5a3a6a'][i % 4], weave: i % 2 ? 'denim' : 'twill', shorts: i % 5 === 3},
  shoes: {col: ['#f2f0ec', '#2f7de1', '#ff6fa8', '#2a2a30'][i % 4], sole: '#ffffff', laces: '#d8423a'}, hat: i % 4 === 3 ? {kind: 'beanie', col: '#3a7bd5', col2: '#f4f1ea'} : undefined, scarf: i % 3 === 0 ? '#e8a33a' : undefined}));
/** sky adults */
export const SKY_FOLK: string[] = Array.from({length: 10}, (_, i) => L('skyfolk' + i, {body: (['man', 'woman', 'old', 'woman', 'man', 'oldw', 'man', 'woman', 'tall', 'woman'] as const)[i], skin: SKIN[(i * 5 + 2) % SKIN.length],
  face: i % 2 ? {lashes: true, blush: true, lip: '#b02a3a', brow: '#3a2416', wrinkles: i === 5} : {mustache: i % 4 === 0 ? '#2a1a10' : undefined, beard: i === 2 ? '#d8d6d2' : undefined, brow: '#2a1a10', wrinkles: i === 2},
  hair: {color: i === 2 || i === 5 ? '#e4e2de' : HAIRC[(i * 2 + 1) % 7], style: i % 2 ? (['bun', 'long', 'bob', 'ponytail', 'curly'] as const)[(i >> 1) % 5] : (['short', 'side', 'bald', 'buzz', 'curly'] as const)[(i >> 1) % 5]},
  top: TOPS[(i * 7 + 3) % TOPS.length], pants: {col: ['#2a3a5a', '#3a3550', '#5a4a3a', '#2a2a33'][i % 4], weave: 'twill'}, shoes: {col: ['#3a2a20', '#c63c36', '#1e1b1a', '#6a3a4a'][i % 4], sole: '#2a2020', boots: i % 5 === 0},
  hat: HATS[i % HATS.length], scarf: i % 3 === 1 ? '#f2c230' : undefined}));
const SUMMER: Look['top'][] = [
  {kind: 'tee', col: '#f2c230'}, {kind: 'overalls', col: '#5a86c8', col2: '#ffffff', col3: '#ef5d6a'}, {kind: 'dress', col: '#f6a8c8', col2: '#ffffff', col3: '#e06a92', print: 'dots'},
  {kind: 'tee', col: '#4ab05a'}, {kind: 'tee', col: '#3a7bd5'}, {kind: 'dress', col: '#f4e08a', col2: '#ffffff', col3: '#c8a83a', print: 'stripes'}, {kind: 'tee', col: '#e0453a'},
  {kind: 'apron', col: '#9ad0f0', col2: '#ffffff', col3: '#5a9ac8'}, {kind: 'tee', col: '#b86bff'}, {kind: 'dress', col: '#8ad0a0', col2: '#ffffff', col3: '#3a8a5a', print: 'hearts'}];
/** below the clouds: kids playing ball */
export const BELOW_KIDS: string[] = Array.from({length: 8}, (_, i) => L('bkid' + i, {body: i % 3 === 1 ? 'girl' : i % 4 === 3 ? 'small' : 'boy', skin: SKIN[(i * 3 + 2) % SKIN.length],
  face: {blush: true, lashes: i % 3 === 1, freckles: i % 2 === 0, brow: '#2a1a10'}, hair: {color: HAIRC[(i * 2 + 3) % 7], style: KST[(i + 3) % KST.length], tie: ['#ff7eb6', '#f2c230', '#3a7bd5'][i % 3]},
  top: SUMMER[(i * 3) % SUMMER.length], pants: {col: ['#3f5f9a', '#c9b48a', '#2a2a33', '#e8d8b8'][i % 4], weave: 'denim', shorts: true},
  shoes: {col: ['#f2f0ec', '#e0453a', '#2f7de1', '#f2c230'][i % 4], sole: '#ffffff'}, hat: i % 4 === 1 ? {kind: 'cap', col: '#e0453a', col2: '#ffffff'} : undefined}));
/** below the clouds: grown-ups (picnics, the market) — some who fell long ago */
export const BELOW_FOLK: string[] = Array.from({length: 10}, (_, i) => L('bfolk' + i, {body: (['woman', 'man', 'oldw', 'man', 'woman', 'old', 'man', 'woman', 'man', 'woman'] as const)[i], skin: SKIN[(i * 7 + 1) % SKIN.length],
  face: i % 2 === 0 ? {lashes: true, blush: true, lip: '#c03a4a', brow: '#3a2416', wrinkles: i === 2} : {mustache: i === 3 ? '#3a2416' : undefined, beard: i === 5 ? '#e4e2de' : undefined, brow: '#2a1a10', wrinkles: i === 5},
  hair: {color: i === 2 || i === 5 ? '#e4e2de' : HAIRC[(i * 3 + 2) % 7], style: i % 2 === 0 ? (['long', 'bun', 'bob', 'ponytail', 'curly'] as const)[(i >> 1) % 5] : (['short', 'side', 'curly', 'buzz', 'bald'] as const)[(i >> 1) % 5]},
  top: SUMMER[(i * 7 + 1) % SUMMER.length], pants: {col: ['#e8d8b8', '#3f5f9a', '#c9b48a', '#2a3a5a'][i % 4], weave: 'cotton'}, shoes: {col: ['#c63c36', '#3a2a20', '#f2f0ec', '#6a3a4a'][i % 4], sole: '#2a2020'},
  hat: i % 3 === 0 ? {kind: 'sailor', col: '#f4ead0', col2: '#c0392b'} : i === 4 ? {kind: 'bucket', col: '#f2c230'} : undefined}));
