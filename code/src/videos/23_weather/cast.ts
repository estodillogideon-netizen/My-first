// 23 THE WEATHER MAN cast (2026-12-22): Sunny Shores in summer.
// GARY (the weatherman, 40s): navy suit, red tie, perfect swept-back hair, a TV smile, a neat mustache.
// BRITTANY (co-anchor): fitted pink blazer, white blouse, perfect blonde bob, a black FANNY PACK (the clue).
// DR. KABOOM: long white lab coat, a black cape (prop), a black mask (prop), purple gloves, the same fanny pack.
// GRANDMA (porch): lilac cardigan, pearls, white bun. FLORIDA MAN: tank tee, board shorts, sunglasses, bucket hat.
// HOA MAN: polo, khakis, clipboard. The town: summer tees, shorts, sundresses, caps.
import {registerLook} from '../../engine/chars/roblox';
const L = registerLook;
export const GARY = L('gary_wm', {body: 'man', skin: '#e8b48c', face: {brow: '#3a2414', mustache: '#3a2414'}, hair: {color: '#3a2414', style: 'side'},
  top: {kind: 'suit', col: '#1c2a4a', col2: '#f6f6f2', col3: '#c8261e'}, pants: {col: '#1c2a4a'}, shoes: {col: '#1a1410'}, tie: '#c8261e'});
export const GARY_PJ = L('garypj_wm', {body: 'man', skin: '#e8b48c', face: {brow: '#3a2414', mustache: '#3a2414'}, hair: {color: '#3a2414', style: 'side'},
  top: {kind: 'tee', col: '#f6f6f2', col2: '#c8261e', print: 'stars'}, pants: {col: '#3a5a8a', shorts: true}, shoes: {col: '#f4f4f0'}});
export const BRIT = L('brit_wm', {body: 'woman', skin: '#f0c8a8', face: {lashes: true, blush: true, brow: '#a8783a', lip: '#d8386a'} as any, hair: {color: '#f2d27a', style: 'bob'},
  top: {kind: 'blazer', col: '#e86a9a', col2: '#ffffff', col3: '#c84a7a'}, pants: {col: '#f4f0ea'}, shoes: {col: '#e86a9a'}});
export const KABOOM = L('kaboom_wm', {body: 'woman', skin: '#f0c8a8', face: {lashes: true, blush: true, brow: '#a8783a', lip: '#d8386a'} as any, hair: {color: '#f2d27a', style: 'bob'},
  top: {kind: 'longcoat', col: '#f4f4f2', col2: '#1a1a1a', col3: '#6a2a9a'}, pants: {col: '#1a1a1e'}, shoes: {col: '#1a1a1e', boots: true}});
export const GRANDMA = L('gran_wm', {body: 'oldw', skin: '#f0c8a8', face: {lashes: true, blush: true, wrinkles: true, brow: '#c8c8cc', lip: '#c8506a'} as any, hair: {color: '#cfd0d6', style: 'bun'},
  top: {kind: 'cardigan', col: '#b89ad8', col2: '#f8f4f8', col3: '#9a7ac0'}, pants: {col: '#6a6a7a'}, shoes: {col: '#f4f0ec', slippers: true}, glasses: '#8a6aa8', pearls: true});
export const FLORIDA = L('fla_wm', {body: 'man', skin: '#d8986a', face: {brow: '#5a3a1a', beard: '#6a4a24'}, hair: {color: '#6a4a24', style: 'short'},
  top: {kind: 'tee', col: '#f4f4ec', col2: '#f4f4ec'}, pants: {col: '#e8763a', shorts: true}, shoes: {col: '#2a2a2e', slippers: true}, shades: '#e8c020', hat: {kind: 'bucket', col: '#3ab8a8'}});
export const HOA = L('hoa_wm', {body: 'man', skin: '#f0c8a8', face: {brow: '#5a4a3a'}, hair: {color: '#8a8a88', style: 'recede'},
  top: {kind: 'tee', col: '#6a8ab8', col2: '#f4f4ec'}, pants: {col: '#c8b48a'}, shoes: {col: '#5a3a24'}, glasses: '#2a2a2a'});
export const BARBER = L('barber_wm', {body: 'man', skin: '#8a5a3a', face: {brow: '#1a1008', mustache: '#1a1008'}, hair: {color: '#1a1008', style: 'buzz'},
  top: {kind: 'apron', col: '#f4f4f4', col2: '#c8282a'}, pants: {col: '#2a2a2e'}, shoes: {col: '#1a1a1a'}});
export const CREW = L('crew_wm', {body: 'man', skin: '#c98e68', face: {brow: '#2a1a10', beard: '#2a1a10'}, hair: {color: '#2a1a10', style: 'short'},
  top: {kind: 'tee', col: '#1a1a1e', col2: '#1a1a1e'}, pants: {col: '#2a2a2e'}, shoes: {col: '#1a1a1a'}, hat: {kind: 'cap', col: '#1a3a8a'}});
// ---- the town: summer clothes (FOLK[i])
const SK = ['#f4cdb0', '#e8b48c', '#c98e68', '#8a5a3a', '#e0aa84', '#6a4028', '#f0c8a8', '#a8724a'], HC = ['#2a1a10', '#5a3418', '#e8c878', '#1a1008', '#a8442a', '#c8a050', '#3a2414', '#8a8a88'];
const TC = ['#e83a4a', '#2ab8c8', '#f8d040', '#3a8ad8', '#f4f4ec', '#4aa84a', '#e86a9a', '#f08a3a', '#8a5ac8', '#1e2e4a'];
const KINDS = ['tee', 'tee', 'hoodie', 'dress', 'tee', 'overalls', 'tee', 'jacket'] as const;
export const FOLK: string[] = Array.from({length: 20}, (_, i) => L('folk_wm' + i, {body: (i % 7 === 3 || i % 7 === 5) ? (i % 2 ? 'boy' : 'girl') : (['man', 'woman', 'man', 'boy', 'woman', 'girl', 'old', 'oldw', 'teen', 'man'] as const)[i % 10],
  skin: SK[i % SK.length], face: {brow: HC[(i + 1) % HC.length], lashes: i % 2 === 1} as any, hair: {color: HC[i % HC.length], style: (['short', 'ponytail', 'spiky', 'curly', 'long', 'pigtails', 'bald', 'bun', 'side', 'buzz'] as const)[i % 10]},
  top: {kind: KINDS[i % KINDS.length], col: TC[i % TC.length], col2: '#f4f0e4', col3: TC[(i + 3) % TC.length], print: i % 5 === 2 ? 'stripes' : i % 5 === 4 ? 'dots' : undefined},
  pants: {col: ['#3a5a8a', '#c8b48a', '#2a2a2e', '#f4f0e4'][i % 4], shorts: i % 3 !== 1}, shoes: {col: ['#f4f4f0', '#e83a4a', '#2a2a2e', '#3a8ad8'][i % 4]},
  hat: i % 6 === 1 ? {kind: 'cap', col: TC[(i + 2) % TC.length]} : i % 6 === 4 ? {kind: 'brim', col: '#f4e8c8'} : undefined, shades: i % 5 === 0 ? '#1a1a1a' : undefined}));
/** football: the SHARKS (red jerseys) */
export const PLAYER: string[] = Array.from({length: 6}, (_, i) => L('player_wm' + i, {body: 'teen', skin: SK[(i * 3) % SK.length], face: {brow: HC[i % HC.length]}, hair: {color: HC[i % HC.length], style: 'buzz'},
  top: {kind: 'tee', col: '#c8261e', col2: '#ffffff', print: 'stripes'}, pants: {col: '#f4f4f0'}, shoes: {col: '#1a1a1a'}, hat: {kind: 'cap', col: '#c8261e'}}));
/** the away team (blue) and the referee (black + white stripes) */
export const AWAY: string[] = Array.from({length: 6}, (_, i) => L('away_wm' + i, {body: 'teen', skin: SK[(i * 5 + 2) % SK.length], face: {brow: HC[(i + 3) % HC.length]}, hair: {color: HC[(i + 3) % HC.length], style: 'short'},
  top: {kind: 'tee', col: '#2a5ad8', col2: '#f4f4f0', print: 'stripes'}, pants: {col: '#f4f0e0'}, shoes: {col: '#f4f4f0'}, hat: {kind: 'cap', col: '#2a5ad8'}}));
export const REF = L('ref_wm', {body: 'man', skin: '#e0aa84', face: {brow: '#5a3a1a', mustache: '#5a3a1a'}, hair: {color: '#5a3a1a', style: 'recede'},
  top: {kind: 'tee', col: '#f4f4f0', col2: '#1a1a1a', print: 'stripes'}, pants: {col: '#1a1a1e'}, shoes: {col: '#1a1a1a'}, hat: {kind: 'cap', col: '#1a1a1a'}});
/** the Burger Barn worker (red visor tee) */
export const WORKER = L('worker_wm', {body: 'teen', skin: '#c98e68', face: {brow: '#2a1a10'}, hair: {color: '#2a1a10', style: 'curly'},
  top: {kind: 'tee', col: '#c8261e', col2: '#f8e858'}, pants: {col: '#2a2a2e'}, shoes: {col: '#1a1a1a'}, hat: {kind: 'cap', col: '#f8e858'}});
/** the barber's customer (and the same man with one eyebrow shaved off) */
const CUSTL = {body: 'man', skin: '#f0c8a8', face: {brow: '#3a2414', browW: 1.6}, hair: {color: '#3a2414', style: 'short'}, top: {kind: 'tee', col: '#3a8ad8', col2: '#f4f0e4'}, pants: {col: '#3a5a8a'}, shoes: {col: '#f4f4f0'}} as const;
export const CUST = L('cust_wm', CUSTL as any);
export const CUST_NB = L('custnb_wm', {...CUSTL, face: {...CUSTL.face, browSkip: 'r'}} as any);
/** yoga: the instructor + students in leggings and tanks */
export const YOGI: string[] = Array.from({length: 7}, (_, i) => L('yogi_wm' + i, {body: (['woman', 'man', 'woman', 'oldw', 'woman', 'man', 'teen'] as const)[i], skin: SK[(i * 3 + 1) % SK.length], face: {brow: HC[(i + 2) % HC.length], lashes: i % 2 === 0} as any,
  hair: {color: HC[(i + 2) % HC.length], style: (['ponytail', 'buzz', 'bun', 'bun', 'long', 'short', 'ponytail'] as const)[i]}, top: {kind: 'tee', col: ['#a87ac8', '#3aa87a', '#e86a9a', '#f4f0e4', '#2ab8c8', '#f08a3a', '#e83a4a'][i], col2: '#f4f0e4'},
  pants: {col: ['#2a2a3e', '#3a3a42', '#5a3a6a', '#6a6a7a', '#1e2e4a', '#2a2a2e', '#3a5a8a'][i]}, shoes: {col: SK[(i * 3 + 1) % SK.length]}} as any));
