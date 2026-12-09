// 10 SLEEPWALK TOWN cast (2026-12-09). Everybody in night clothes; Kai in blue star pajamas (awake), Mom in a lilac robe + slippers.
import {registerLook} from '../../engine/chars/roblox';
const L = registerLook;
type LK = Parameters<typeof L>[1];
const KAI_LOOK: LK = {body: 'boy', skin: '#e2ae88', face: {freckles: true, blush: true, brow: '#3a2416'}, hair: {color: '#3a2416', style: 'spiky'},
  top: {kind: 'pajamas', col: '#3a5a9a', col2: '#f2d27a', col3: '#f4efe2', print: 'stars'}, shoes: {col: '#3a4a6a', slippers: true, sole: '#2a3040'}};
export const KAI = L('kai_sw', KAI_LOOK);
/** Kai at school (day clothes) */
export const KAI_DAY = L('kai_sw_day', {...KAI_LOOK, top: {kind: 'hoodie', col: '#5a7a9a', col2: '#3a3a40', col3: '#4a6a8a'}, pants: {col: '#3a4a6a', weave: 'denim'}, shoes: {col: '#e8e8e8', sole: '#d8d8d8', laces: '#ffffff'}});
export const MOM = L('mom_sw', {body: 'woman', skin: '#e2ae88', face: {lashes: true, blush: true, brow: '#2a1a10', lip: '#b07a6a'}, hair: {color: '#3a2416', style: 'bun'},
  top: {kind: 'robe', col: '#b8a0d0', col2: '#f4efe2', col3: '#9a80b8'}, pants: {col: '#d8c8e8', weave: 'cotton'}, shoes: {col: '#f0c8d8', slippers: true, sole: '#d8a8b8'}});
/** the copy of Mom (factory): same clothes, a touch too clean, and the face blank until it opens its eyes */
export const MOM_COPY = MOM;
export const LOPEZ = L('lopez_sw', {body: 'man', skin: '#c08860', face: {brow: '#1a1008', mustache: '#1a1008'}, hair: {color: '#1a1008', style: 'short'},
  top: {kind: 'apron', col: '#f4f2ec', col2: '#f8f6f0', col3: '#d8d0c0'}, pants: {col: '#5a6e94', weave: 'cotton'}, shoes: {col: '#6a5a4a', slippers: true, sole: '#3a2a20'}});
const TWIN: LK = {body: 'small', skin: '#f2c8a8', face: {lashes: true, blush: true, brow: '#6a4a2a'}, hair: {color: '#a8742a', style: 'pigtails', tie: '#f0b8c0'},
  top: {kind: 'nightie', col: '#f0c8d8', col2: '#fbf3ea', col3: '#e0a8c0', print: 'hearts'}, shoes: {col: '#f8e8f0', slippers: true, sole: '#e0c8d0'}};
export const TWIN_A = L('twin_a_sw', TWIN);
export const TWIN_B = L('twin_b_sw', TWIN);
export const KIM = L('kim_sw', {body: 'oldw', skin: '#f0d0b0', face: {lashes: true, brow: '#c8c8c8', lip: '#b08878', wrinkles: true}, hair: {color: '#e8e4e0', style: 'bun'}, glasses: '#6a5a4a',
  top: {kind: 'nightie', col: '#c8d8e8', col2: '#f4efe2', col3: '#a8b8d0', print: 'dots'}, shoes: {col: '#8a7a9a', slippers: true, sole: '#5a4a6a'}});
export const MAIL = L('mail_sw', {body: 'man', skin: '#e8c0a0', face: {brow: '#5a3a20'}, hair: {color: '#5a3a20', style: 'side'}, hat: {kind: 'cap', col: '#2a3a5a'},
  top: {kind: 'jacket', col: '#3a5a8a', col2: '#e8e0d0', col3: '#2a4a7a'}, pants: {col: '#8a9ab8', weave: 'cotton'}, shoes: {col: '#3a2a1a', slippers: true, sole: '#1a1410'}});
/** the neighbours who come out first (hero doors), in pajamas */
export const PJ = [
  L('pj1_sw', {body: 'man', skin: '#d9a47c', face: {brow: '#3a2a1a'}, hair: {color: '#3a2a1a', style: 'short'}, top: {kind: 'pajamas', col: '#7a9cc6', col2: '#f4efe2', col3: '#5a7aa6', print: 'stripes'}, shoes: {col: '#3a3040', slippers: true}}),
  L('pj2_sw', {body: 'woman', skin: '#f0c8a8', face: {lashes: true, blush: true, brow: '#5a3a20', lip: '#b8806a'}, hair: {color: '#a8742a', style: 'long'}, top: {kind: 'nightie', col: '#9fc8a8', col2: '#f4efe2', col3: '#7aa888'}, shoes: {col: '#e8d8c8', slippers: true}}),
  L('pj3_sw', {body: 'teen', skin: '#8a5a3a', face: {brow: '#1a1008'}, hair: {color: '#1a1008', style: 'curly'}, top: {kind: 'pajamas', col: '#e8d6a8', col2: '#3a3a40', col3: '#c8b688', print: 'checks'}, shoes: {col: '#2a2a32', slippers: true}}),
  L('pj4_sw', {body: 'old', skin: '#e8c0a0', face: {brow: '#d8d8d8', mustache: '#d8d8d8'}, hair: {color: '#d8d8d8', style: 'bald'}, top: {kind: 'robe', col: '#8a6a5a', col2: '#e8e0d0', col3: '#6a4a3a'}, pants: {col: '#5a5048'}, shoes: {col: '#3a2a1a', slippers: true}}),
  L('pj5_sw', {body: 'girl', skin: '#c98e68', face: {lashes: true, blush: true, brow: '#2a1a10'}, hair: {color: '#2a1a10', style: 'ponytail', tie: '#f2c230'}, top: {kind: 'pajamas', col: '#c6a0d8', col2: '#f4efe2', col3: '#a680b8', print: 'moons'}, shoes: {col: '#d8c0e8', slippers: true}}),
  L('pj6_sw', {body: 'man', skin: '#b07a58', face: {brow: '#1a1008', beard: '#1a1008'}, hair: {color: '#1a1008', style: 'buzz'}, top: {kind: 'tee', col: '#a8b8d8', col2: '#e8e0d0', col3: '#8898b8'}, pants: {col: '#4a5a7a', weave: 'cotton'}, shoes: {col: '#2a2420', slippers: true}}),
  L('pj7_sw', {body: 'boy', skin: '#f6d8c0', face: {freckles: true, blush: true, brow: '#c89048'}, hair: {color: '#c89048', style: 'short'}, top: {kind: 'pajamas', col: '#9fc8a8', col2: '#f4efe2', col3: '#7aa888', print: 'dinos'}, shoes: {col: '#5a6a5a', slippers: true}}),
  L('pj8_sw', {body: 'woman', skin: '#e2ae88', face: {lashes: true, blush: true, brow: '#1a1008', lip: '#9a6a5a'}, hair: {color: '#1a1008', style: 'bob'}, top: {kind: 'robe', col: '#f0b8c0', col2: '#f4efe2', col3: '#d898a0'}, pants: {col: '#e8d8e0', weave: 'cotton'}, shoes: {col: '#f8e8f0', slippers: true}}),
];
/** school kids (day) */
export const KIDS = [
  L('kid1_sw', {body: 'boy', skin: '#c98e68', face: {blush: true, brow: '#1a1008'}, hair: {color: '#1a1008', style: 'buzz'}, top: {kind: 'hoodie', col: '#e8a030', col2: '#2a2a30', col3: '#c88010'}, pants: {col: '#2a3a5a', weave: 'denim'}, shoes: {col: '#f0f0f0', sole: '#d8d8d8'}}),
  L('kid2_sw', {body: 'girl', skin: '#f2c8a8', face: {lashes: true, blush: true, brow: '#6a4a2a'}, hair: {color: '#6a4a2a', style: 'ponytail', tie: '#e05a8a'}, top: {kind: 'sweater', col: '#e05a8a', col2: '#f4efe2', col3: '#c03a6a'}, pants: {col: '#3a5a8a', weave: 'denim'}, shoes: {col: '#f0f0f0', sole: '#d8d8d8'}}),
  L('kid3_sw', {body: 'boy', skin: '#f6d8c0', face: {freckles: true, blush: true, brow: '#a8742a'}, hair: {color: '#a8742a', style: 'side'}, top: {kind: 'tee', col: '#4aa870', col2: '#f4efe2', col3: '#2a8850'}, pants: {col: '#4a4a52', weave: 'twill'}, shoes: {col: '#3a3a3a', sole: '#e8e8e8'}}),
  L('kid4_sw', {body: 'girl', skin: '#8a5a3a', face: {lashes: true, blush: true, brow: '#1a1008'}, hair: {color: '#1a1008', style: 'curly'}, top: {kind: 'jacket', col: '#7a5ab8', col2: '#e8e0d0', col3: '#5a3a98'}, pants: {col: '#2a2a32', weave: 'twill'}, shoes: {col: '#f0f0f0', sole: '#d8d8d8'}}),
];
