// 05 LIGHTS OUT v2 cast (2026-12-03): everyone dressed with the WARDROBE (engine/chars/roblox.tsx registerLook) in nicer, layered clothes.
// Colour rule: after nine only the duck (green-yellow) and the Lantern Man's lantern (orange) glow; clothes stay mid-tone so they read in moonlight.
import {registerLook, type Look} from '../../engine/chars/roblox';

const L = (k: string, l: Look) => registerLook(k, l);
// ---- family
export const SAM = L('sam_day', {body: 'boy', skin: '#c98e68', face: {freckles: true, brow: '#2a1a10'}, hair: {color: '#3a2416', style: 'spiky'},
  top: {kind: 'jacket', col: '#2f6f8f', col2: '#f4efe2'}, pants: {col: '#c9b48a', weave: 'twill'}, shoes: {col: '#f2f0ec', sole: '#ffffff', toe: '#e8e5df', laces: '#d8423a'}, scarf: '#e8a33a'});
export const SAM_PJ = L('sam_pj', {body: 'boy', skin: '#c98e68', face: {freckles: true, brow: '#2a1a10'}, hair: {color: '#3a2416', style: 'spiky'},
  top: {kind: 'pajamas', col: '#2b3d6b', col2: '#f2d36b', col3: '#f2d36b', print: 'moons'}, shoes: {col: '#6b4a8a', slippers: true, sole: '#3a2a4a'}});
export const MIA = L('mia_pj', {body: 'small', skin: '#e9b896', face: {blush: true, lashes: true, brow: '#5a2a16', eyeK: 1.1}, hair: {color: '#6a3418', style: 'pigtails', tie: '#ff7eb6'},
  top: {kind: 'nightie', col: '#f6b6cc', col2: '#ffffff', col3: '#e06a92', print: 'stars'}, shoes: {col: '#ff9ec4', slippers: true, sole: '#e06a92'}});
export const DAD = L('dad_robe', {body: 'man', skin: '#b07a58', face: {mustache: '#22160f', brow: '#22160f'}, hair: {color: '#2a1d14', style: 'short'},
  top: {kind: 'robe', col: '#4a6a8a', col3: '#e8e2d0'}, pants: {col: '#3a4a6a', weave: 'cotton'}, shoes: {col: '#5a4030', slippers: true, sole: '#2a2020'}});
export const MOM = L('mom_night', {body: 'woman', skin: '#e2b496', face: {lashes: true, blush: true, brow: '#5a2a16', lip: '#b02a3a'}, hair: {color: '#8a3c1c', style: 'bun', tie: '#f0c24a'},
  top: {kind: 'cardigan', col: '#b85a72', col2: '#f6efe2', col3: '#a04a62'}, pants: {col: '#3a3550', weave: 'cotton'}, shoes: {col: '#d8b0c0', slippers: true, sole: '#a07080'}});
export const GRANDPA = L('grandpa', {body: 'old', skin: '#e3aa8a', face: {beard: '#e8e6e2', mustache: '#dcdad6', brow: '#c8c6c2', browW: 1.5, wrinkles: true, blush: true}, hair: {color: '#e4e2de', style: 'short'},
  top: {kind: 'peacoat', col: '#1f2c48', col2: '#f4efe2'}, pants: {col: '#5a5048', weave: 'twill'}, shoes: {col: '#3a2a20', sole: '#1a1410'}, hat: {kind: 'sailor', col: '#1a2438', col2: '#f4f1ea'}, scarf: '#a8323a'});
// ---- town
export const PETERSON = L('peterson', {body: 'man', skin: '#efc6a8', face: {mustache: '#8a6a4a', brow: '#8a6a4a', blush: true}, hair: {color: '#8a6a4a', style: 'bald'},
  top: {kind: 'robe', col: '#7a9cc8', col3: '#f4efe2'}, pants: {col: '#e8d8b8', weave: 'cotton'}, shoes: {col: '#8a5a3a', slippers: true, sole: '#3a2a20'}, glasses: '#3a3a3a'});
export const LANTERN_MAN = L('lanternman', {body: 'tall', skin: '#121418', face: {}, hair: {color: '#0c0d10', style: 'buzz'},
  top: {kind: 'longcoat', col: '#16181e', col2: '#2a2420'}, pants: {col: '#101216', weave: 'twill'}, shoes: {col: '#0e0f12', boots: true, sole: '#08080a'}, hat: {kind: 'brim', col: '#0f1014', col2: '#2a2018'}});
export const CANDY_LADY = L('candylady', {body: 'woman', skin: '#8d5a3b', face: {lashes: true, brow: '#1a100a', lip: '#a02a4a', blush: true}, hair: {color: '#24150e', style: 'curly'},
  top: {kind: 'apron', col: '#f6c4d8', col2: '#ffffff', col3: '#e06a92'}, pants: {col: '#5a3a6a', weave: 'cotton'}, shoes: {col: '#e06a92', sole: '#ffffff'}});
export const FISHER = [
  L('fisher1', {body: 'man', skin: '#c4875e', face: {beard: '#5a3a22', brow: '#3a2416'}, hair: {color: '#3a2416', style: 'short'}, top: {kind: 'raincoat', col: '#f2c230'}, pants: {col: '#2a3a5a', weave: 'twill'}, shoes: {col: '#2a3a2a', boots: true, sole: '#151a15'}, hat: {kind: 'souwester', col: '#f2c230'}}),
  L('fisher2', {body: 'old', skin: '#e0a888', face: {beard: '#b8b4ae', mustache: '#a8a49e', brow: '#a8a49e', wrinkles: true}, hair: {color: '#b8b4ae', style: 'short'}, top: {kind: 'sweater', col: '#2a3a5a', col2: '#f4efe2', col3: '#1a2a4a'}, pants: {col: '#5a4a3a', weave: 'twill'}, shoes: {col: '#3a2a20', boots: true, sole: '#1a1410'}, hat: {kind: 'beanie', col: '#c0392b', col2: '#c0392b'}}),
];
// ---- school kids (day) + crowd
export const NINA_PJ = 'nina';
const KID_SKIN = ['#f1c7a4', '#e9b896', '#c98e68', '#8d5a3b', '#f0c09c', '#b07a58', '#ecc6a2', '#6e4630'];
const HAIRC = ['#3a2416', '#17121a', '#b4532a', '#e0a64a', '#6a3418', '#24150e', '#8a5a2a'];
const DAYTOP: Look['top'][] = [
  {kind: 'hoodie', col: '#e0453a', col2: '#f4efe2', col3: '#c0352a'}, {kind: 'raincoat', col: '#f2c230'}, {kind: 'overalls', col: '#5a86c8', col2: '#f4efe2', col3: '#ef5d6a'},
  {kind: 'sweater', col: '#2e8a5a', col2: '#f4efe2', col3: '#1f6a42'}, {kind: 'puffer', col: '#ff7eb6'}, {kind: 'jacket', col: '#c0703a', col2: '#f4efe2'},
  {kind: 'hoodie', col: '#3a7bd5', col2: '#ffffff', col3: '#2a5fb0'}, {kind: 'dress', col: '#b86bff', col2: '#ffffff', col3: '#8a4ad8', print: 'dots'}, {kind: 'peacoat', col: '#c0392b', col2: '#f4efe2'},
  {kind: 'sweater', col: '#f2b8a0', col2: '#5a3a6a', col3: '#d88a70'}, {kind: 'puffer', col: '#2f6f8f'}, {kind: 'raincoat', col: '#e0453a'}];
const HATS: (Look['hat'] | undefined)[] = [undefined, {kind: 'beanie', col: '#e2a52c', col2: '#f6ecd8'}, undefined, {kind: 'cap', col: '#22335e', col2: '#d8392f'}, undefined, {kind: 'bucket', col: '#f2c230'}, undefined, {kind: 'beret', col: '#c0392b'}];
const STY: Look['hair']['style'][] = ['spiky', 'pigtails', 'bob', 'short', 'ponytail', 'curly', 'side', 'long'];
export const SCHOOL_KIDS: string[] = Array.from({length: 12}, (_, i) => L('skid' + i, {body: i % 3 === 2 ? 'girl' : i % 4 === 1 ? 'teen' : 'boy', skin: KID_SKIN[i % KID_SKIN.length],
  face: {blush: i % 2 === 0, lashes: i % 3 === 2, freckles: i % 5 === 1, brow: '#2a1a10'}, hair: {color: HAIRC[(i * 3) % HAIRC.length], style: STY[i % STY.length], tie: ['#ff7eb6', '#3a7bd5', '#f2c230'][i % 3]},
  top: DAYTOP[i % DAYTOP.length], pants: {col: ['#3f5f9a', '#2a2a33', '#c9b48a', '#5a3a6a'][i % 4], weave: i % 2 ? 'denim' : 'twill', shorts: i % 6 === 3},
  shoes: {col: ['#f2f0ec', '#2f7de1', '#ff6fa8', '#2a2a30'][i % 4], sole: '#ffffff', laces: '#d8423a'}, hat: HATS[i % HATS.length], scarf: i % 5 === 0 ? '#e8a33a' : undefined}));
export const ADULTS: string[] = Array.from({length: 10}, (_, i) => L('adult' + i, {body: i % 2 ? 'woman' : 'man', skin: KID_SKIN[(i * 3 + 1) % KID_SKIN.length],
  face: i % 2 ? {lashes: true, blush: true, lip: '#b02a3a', brow: '#3a2416'} : {mustache: i % 4 === 0 ? '#2a1a10' : undefined, beard: i % 4 === 2 ? '#3a2a1a' : undefined, brow: '#2a1a10'},
  hair: {color: HAIRC[(i * 2 + 1) % HAIRC.length], style: i % 2 ? (['bun', 'long', 'bob', 'ponytail', 'curly'] as const)[(i >> 1) % 5] : (['short', 'side', 'bald', 'buzz', 'curly'] as const)[(i >> 1) % 5]},
  top: [{kind: 'raincoat', col: '#2a7fc0'}, {kind: 'cardigan', col: '#6f9a6e', col2: '#f6efe2', col3: '#557d55'}, {kind: 'peacoat', col: '#3a3a4a', col2: '#f4efe2'}, {kind: 'dress', col: '#d86a5a', col2: '#fff4e0', col3: '#b04a3a', print: 'checks'},
    {kind: 'sweater', col: '#8a2f3c', col2: '#f4efe2', col3: '#6c2230'}, {kind: 'jacket', col: '#e0a43a', col2: '#f4efe2'}, {kind: 'puffer', col: '#3a6a5a'}, {kind: 'cardigan', col: '#a98bc9', col2: '#f6f2ea', col3: '#9579b8'},
    {kind: 'raincoat', col: '#e0453a'}, {kind: 'longcoat', col: '#7a5a3a', col2: '#f4efe2'}][i] as Look['top'],
  pants: {col: ['#2a3a5a', '#3a3550', '#5a4a3a', '#2a2a33'][i % 4], weave: 'twill'}, shoes: {col: ['#3a2a20', '#c63c36', '#1e1b1a', '#6a3a4a'][i % 4], sole: '#2a2020', boots: i % 5 === 0}, scarf: i % 3 === 1 ? '#f2c230' : undefined}));
// ---- the 43 missing kids (pyjamas + nighties). Tommy = dino pyjamas, the Lopez twins = matching mint nighties
export const TOMMY = L('tommy', {body: 'boy', skin: '#f0c09c', face: {freckles: true, blush: true, brow: '#b4532a'}, hair: {color: '#b4532a', style: 'side'},
  top: {kind: 'pajamas', col: '#4a9a5a', col2: '#2a6a3a', col3: '#f2d36b', print: 'dinos'}, shoes: {col: '#3a6a4a', slippers: true, sole: '#1a3a2a'}});
export const TWINS = [0, 1].map((i) => L('twin' + i, {body: 'girl', skin: '#a8714c', face: {lashes: true, blush: true, brow: '#1a100a', lip: '#7a2a3a'}, hair: {color: '#17121a', style: i ? 'pigtails' : 'ponytail', tie: '#ffd34d'},
  top: {kind: 'nightie', col: '#9ee0c8', col2: '#ffffff', col3: '#4ab89a', print: 'hearts'}, shoes: {col: '#9ee0c8', slippers: true, sole: '#4ab89a'}}));
const PJ_C: [string, string, string][] = [['#e8a33a', '#fff4d6', '#c07a1a'], ['#7ab8e8', '#ffffff', '#3a7ab8'], ['#e86a6a', '#ffffff', '#b83a3a'], ['#b8a0e8', '#fff4d6', '#7a5ab8'],
  ['#f4e08a', '#5a8ac8', '#c8a83a'], ['#8ad0a0', '#ffffff', '#3a8a5a'], ['#f4a8c8', '#ffffff', '#c86a8a'], ['#5a6ab8', '#f2d36b', '#3a4a8a'], ['#c8c8d0', '#5a6a8a', '#8a8a98'], ['#f0b890', '#ffffff', '#c0805a']];
const PRINTS = ['stars', 'stripes', 'checks', 'dots', 'moons', 'hearts', 'dinos', 'anchor'] as const;
export const LOST_KIDS: string[] = [MIA, TOMMY, ...TWINS, ...Array.from({length: 39}, (_, i) => {
  const girl = i % 2 === 1, small = i % 5 === 4, c = PJ_C[i % PJ_C.length];
  return L('lost' + i, {body: small ? 'small' : girl ? 'girl' : 'boy', skin: KID_SKIN[(i * 5 + 2) % KID_SKIN.length], face: {blush: true, lashes: girl, freckles: i % 7 === 3, brow: '#2a1a10'},
    hair: {color: HAIRC[(i * 3 + 2) % HAIRC.length], style: girl ? (['pigtails', 'bob', 'long', 'ponytail', 'curly'] as const)[i % 5] : (['spiky', 'short', 'side', 'curly', 'buzz'] as const)[i % 5], tie: ['#ff7eb6', '#3a7bd5', '#f2c230', '#5cff9a'][i % 4]},
    top: {kind: girl && i % 3 === 0 ? 'nightie' : 'pajamas', col: c[0], col2: c[1], col3: c[2], print: PRINTS[i % PRINTS.length]}, shoes: {col: c[2], slippers: true, sole: '#2a2a2a'}}); })];

// ======================================================================== 06 FIVE RULES cast (2026-12-04)
// Leo is the ONE kid in 90s clothes (clue: he's been missing since 1995). Everybody else in town dresses formal / smart.
export const LEO = L('leo90s', {body: 'boy', skin: '#d9a07a', face: {freckles: true, brow: '#3a2416'}, hair: {color: '#4a2c18', style: 'short'},
  top: {kind: 'jacket', col: '#5a7fb0', col2: '#2f8a6a'}, pants: {col: '#2f3f5f', weave: 'denim'}, shoes: {col: '#f4f2ee', sole: '#ffffff', toe: '#d8423a', laces: '#d8423a'},
  hat: {kind: 'cap', col: '#c8323a', col2: '#f4f1ea'}});
export const MOM6 = L('mom_formal', {body: 'woman', skin: '#e2b496', face: {lashes: true, blush: true, brow: '#5a2a16', lip: '#a02a3a'}, hair: {color: '#7a3418', style: 'bun', tie: '#d8b04a'},
  top: {kind: 'dress', col: '#3a4a7a', col2: '#f4efe2', col3: '#d8b04a'}, shoes: {col: '#2a2430', sole: '#1a141a'}});
export const ICE_MAN = L('icecreamman', {body: 'tall', skin: '#f0d2bc', face: {brow: '#2a1a10'}, hair: {color: '#1a120c', style: 'side'},
  top: {kind: 'suit', col: '#f2efe8', col2: '#ffffff', col3: '#e4e0d8'}, tie: '#c8323a', pants: {col: '#f2efe8', weave: 'twill'}, shoes: {col: '#f4f2ee', sole: '#d8d4cc'},
  hat: {kind: 'sailor', col: '#f4f2ee', col2: '#c8323a'}});
export const WAVE_GIRL = L('wavegirl', {body: 'small', skin: '#e9b896', face: {blush: true, lashes: true, brow: '#5a2a16'}, hair: {color: '#c89048', style: 'pigtails', tie: '#7ab0e0'},
  top: {kind: 'dress', col: '#8ab0d8', col2: '#ffffff', col3: '#f4f1ea', print: 'dots'}, shoes: {col: '#d8423a', sole: '#ffffff'}});
const SUIT = (k: string, body: Look['body'], skin: string, hair: Look['hair'], col: string, tie: string, x: Partial<Look> = {}) =>
  L(k, {body, skin, face: {brow: shadeHex(hair.color)}, hair, top: {kind: 'suit', col, col2: '#f6f4ef'}, tie, pants: {col, weave: 'twill'}, shoes: {col: '#1c1612', sole: '#0e0b09'}, ...x});
const shadeHex = (c: string) => c;
export const TOWNS = [
  SUIT('suit_navy', 'man', '#c4875e', {color: '#2a1a10', style: 'side'}, '#24324e', '#8a1f2b'),
  SUIT('suit_grey', 'man', '#efc6a8', {color: '#6a4a2a', style: 'short'}, '#5a5e66', '#1f3a6e', {glasses: '#2a2a2a'}),
  SUIT('suit_brown', 'old', '#e3aa8a', {color: '#d8d6d2', style: 'short'}, '#5a4030', '#2f5a3a', {hat: {kind: 'brim', col: '#3a2a1e', col2: '#1a120c'}, face: {mustache: '#d8d6d2', brow: '#c8c6c2', wrinkles: true}}),
  SUIT('suit_black', 'man', '#8d5a3b', {color: '#120c08', style: 'buzz'}, '#1a1c22', '#c8a040'),
  L('lady_red', {body: 'woman', skin: '#efc6a8', face: {lashes: true, blush: true, brow: '#3a2416', lip: '#b02a3a'}, hair: {color: '#3a2416', style: 'long'},
    top: {kind: 'dress', col: '#7a1f2b', col2: '#f4efe2', col3: '#d8b04a'}, shoes: {col: '#1a1416', sole: '#0e0b0c'}}),
  L('lady_coat', {body: 'woman', skin: '#8d5a3b', face: {lashes: true, brow: '#1a100a', lip: '#8a2a3a'}, hair: {color: '#1a100a', style: 'bun', tie: '#d8b04a'},
    top: {kind: 'longcoat', col: '#c8b08a', col2: '#f4efe2'}, pants: {col: '#3a3440', weave: 'twill'}, shoes: {col: '#3a2a20', sole: '#1a1410'}, scarf: '#2f4a6a'}),
  L('lady_blazer', {body: 'oldw', skin: '#e3aa8a', face: {lashes: true, brow: '#a8a49e', wrinkles: true, lip: '#a04a5a'}, hair: {color: '#e8e6e2', style: 'bob'},
    top: {kind: 'peacoat', col: '#2f4a6a', col2: '#f4efe2'}, pants: {col: '#3a3a44', weave: 'twill'}, shoes: {col: '#2a2024', sole: '#120e10'}, hat: {kind: 'beret', col: '#7a1f2b'}}),
];
export const STUDENTS = [
  L('stud_boy', {body: 'boy', skin: '#c98e68', face: {brow: '#2a1a10'}, hair: {color: '#2a1a10', style: 'side'}, top: {kind: 'blazer', col: '#1f2c48', col2: '#ffffff'}, tie: '#8a1f2b', pants: {col: '#5a5e66', weave: 'twill'}, shoes: {col: '#1c1612', sole: '#0e0b09'}}),
  L('stud_girl', {body: 'girl', skin: '#efc6a8', face: {lashes: true, blush: true, brow: '#5a2a16'}, hair: {color: '#6a3418', style: 'ponytail', tie: '#8a1f2b'}, top: {kind: 'blazer', col: '#1f2c48', col2: '#ffffff'}, tie: '#8a1f2b', pants: {col: '#5a5e66', weave: 'twill'}, shoes: {col: '#1c1612', sole: '#0e0b09'}}),
  L('stud_boy2', {body: 'boy', skin: '#8d5a3b', face: {brow: '#120c08'}, hair: {color: '#120c08', style: 'curly'}, top: {kind: 'blazer', col: '#1f2c48', col2: '#ffffff'}, tie: '#8a1f2b', pants: {col: '#5a5e66', weave: 'twill'}, shoes: {col: '#1c1612', sole: '#0e0b09'}}),
];
