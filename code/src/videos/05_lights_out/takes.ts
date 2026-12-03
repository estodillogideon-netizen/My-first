// 05 LIGHTS OUT v2 — 72 takes (1:41.6, avg 1.41 s/shot), one per beat of the voice. Seaside town: house fronts z 13.5 face the sea (-z),
// so "from the sea" = az 180. Kids' room at ROOM_P (0,0,9): bed front edge z 7.98, back wall/window z 6.8. Void at (0,0,-150): Sam faces -z.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {CLOCK_P, CANDY, STALL, PETE, PEEK, BENCH, SCHOOL_F, FRIDGE_NOTE, pos} from './places';
export const PROPS: Props = {};
const P = (x: number, y: number, z: number, r: number) => `pos:${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)},${r}`;
const V = (x: number, y: number, z: number, r: number) => P(x, y, z - 150, r);      // void-relative
const CK = P(CLOCK_P[0], 3.25, CLOCK_P[2] - 0.1, 1.2);
const PX = PETE.x, PF = PETE.front, bulb = (i: number) => { const k = i % 20, top = i >= 20; return P(PX - PETE.w / 2 - 0.3 + (k + 0.5) / 20 * (PETE.w + 0.6), top ? 5.0 : 2.72, PF - (top ? 0.2 : 0.4), 0.55); };
const T = (name: string, why: string, ...keys: ReturnType<typeof K>[]): Take => ({name, why, keys});
export const TAKES: Take[] = [
  // ---------------------------------------------------------------- HOOK (lines 1-3)
  T('clock', 'HOOK frame 0: the promenade clock flips 8:59 -> 9:00, LIGHTS OUT sign, harbour lights behind', K(R.clock, [CK], 'MS', 180, -6, 40, {push: 1.12})),
  T('promo', 'spectacle: promenade lamps die one by one, from the far end toward us', K(R.promo, [P(-14, 2.6, 3, 12)], 'WS', 100, 10, 42, {push: 1.05})),
  T('windows', 'every window on the shop row goes black at once', K(R.windows, [P(CANDY.x, 3.4, 13.5, 7)], 'WS', 185, 6, 40, {push: 1.05})),
  T('harbour', 'the whole harbour from the sea, the lighthouse beam dies last', K(R.harbour, [P(-40, 6, -12, 12)], 'WS', 205, 9, 42, {arc: 6, push: 1.03})),
  T('bed', 'the dark has hands: floor level, the hands slide out of the black gap', K(R.bed, ['pos:-1.35,0.18,8.35,0.5'], 'MS', 4, 3, 52, {push: 1.12})),
  T('girl', 'out of bed: Nina stands by the bed, a hand creeps behind her heels', K(R.girl, ['pos:-1.15,0.55,8.55,0.8'], 'FS', 16, 9, 55, {push: 1.06})),
  T('grab', 'PRICE: the hand closes on her ankle on "pull" and she is yanked under', K(R.grab, ['pos:-1.3,0.45,8.3,0.8'], 'FS', 68, 6, 55, {push: 1.04})),
  T('beanie', 'never come back: her beanie dragged into the dark', K(R.beanie, ['pos:-1.0,0.12,8.2,0.4'], 'MS', 25, 22, 42, {push: 1.1})),
  T('poster', 'MISSING poster on a dead lamp post by the sea, flapping', K(R.poster, [P(-12, 1.72, 0.42, 0.42)], 'MS', 180, 3, 40, {push: 1.12})),
  // ---------------------------------------------------------------- the rule (lines 4-12)
  T('dusk', 'before nine: the whole town hurries home at sunset', K(R.dusk, [P(0, 1.2, 6.5, 9)], 'WS', 200, 12, 42, {arc: -6, push: 1.04})),
  T('clock859', '8:58 -> 8:59 on the clock, people rushing past', K(R.clock859, [CK], 'MS', 160, 2, 42, {push: 1.08})),
  T('candy', 'Sweet Tide Candy sells glow sticks, kids at the stall', K(R.candy, [P(STALL[0], 1.0, 11.9, 2.2)], 'FS', 200, 8, 42, {push: 1.05})),
  T('sticks', 'CU: a glow stick handed over the jars', K(R.sticks, [P(STALL[0] + 0.45, 1.05, 11.85, 0.6)], 'CU', 130, 12, 40, {push: 1.08})),
  T('dog', 'even the dogs wear glowing collars', K(R.dog, [P(-27.6, 0.45, 2.7, 1.6)], 'FS', 105, 8, 42, {push: 1.05})),
  T('porch', 'Mr. Peterson on his ladder hangs forty bulbs', K(R.porch, [P(PX + 1.6, 2.4, PF - 0.9, 2.2)], 'MS', 205, 4, 42, {push: 1.05})),
  T('peterson', 'Peterson proud, arms crossed, the house covered in bulbs', K(R.peterson, [P(PX - 0.6, 2.4, PF - 1.8, 2.4)], 'MS', 175, 6, 42, {push: 1.06})),
  T('pop1', 'POP: one bulb bursts', K(R.pop1, [bulb(12)], 'CU', 190, 4, 40, {push: 1.1})),
  T('pop2', 'POP: another, on the top string', K(R.pop2, [bulb(27)], 'CU', 165, -6, 40, {push: 1.1})),
  T('pop3', 'POP: a third', K(R.pop3, [bulb(5)], 'CU', 200, 2, 40, {push: 1.1})),
  T('petface', 'Peterson watches all forty die behind him', K(R.petface, [P(PX - 0.6, 1.85, PF - 2.6, 0.55)], 'MCU', 182, 2, 42, {push: 1.08})),
  T('battery', 'the dark eats the batteries', K(R.battery, [P(0.62, 0.86, 10.2, 0.32)], 'CU', 20, 25, 40, {push: 1.1})),
  T('bulb', 'and the bulbs', K(R.bulb, [P(0.55, 1.55, 10.2, 0.35)], 'CU', 340, 0, 40, {push: 1.08})),
  T('candle', 'and the candles', K(R.candle, [P(0.55, 0.95, 10.2, 0.28)], 'CU', 15, 10, 40, {push: 1.1})),
  T('rule', 'the rule on the fridge: IN BED BY 9', K(R.rule, [P(FRIDGE_NOTE[0], FRIDGE_NOTE[1], FRIDGE_NOTE[2], 0.4)], 'CU', 8, 2, 40, {push: 1.15})),
  T('strikes', 'when the clock strikes nine', K(R.strikes, [P(CLOCK_P[0], 3.3, CLOCK_P[2] - 0.1, 0.8)], 'CU', 180, -10, 40, {push: 1.14})),
  // ---------------------------------------------------------------- Sam, school, Grandpa (lines 13-17)
  T('sam', 'Sam on his bed in the dark, holding his duck', K(R.sam, [P(-1.25, 0.95, 8.15, 0.7)], 'MS', 15, 5, 50, {push: 1.06})),
  T('duck', 'ECU: the rubber duck', K(R.duck, [P(-1.25, 0.88, 8.45, 0.22)], 'ECU', 8, 22, 40, {push: 1.08, ecu: true})),
  T('duck2', 'he turns it over: no batteries', K(R.duck2, [P(-1.25, 0.9, 8.4, 0.35)], 'CU', 330, 15, 40, {push: 1.06})),
  T('glows', 'it just glows — light on his face, he smiles', K(R.glows, [P(-1.25, 1.2, 8.15, 0.5)], 'MCU', 0, 4, 42, {push: 1.1})),
  T('school', 'school: kids laugh and point at Sam', K(R.school, [P(SCHOOL_F[0] - 0.6, 1.0, SCHOOL_F[2] - 4.4, 3.4)], 'FS', 160, 14, 42, {push: 1.05})),
  T('duckboy', 'DUCK BOY! Sam sad in the middle', K(R.duckboy, [P(SCHOOL_F[0] - 0.6, 1.3, SCHOOL_F[2] - 5.0, 0.6)], 'MCU', 25, 4, 42, {push: 1.08})),
  T('grandpa', 'Grandpa and Sam on the bench, sunset and the lighthouse ahead', K(R.grandpa, [P(BENCH[0], 1.0, BENCH[2], 1.5)], 'FS', 40, 6, 42, {arc: -5, push: 1.04})),
  T('grandpa2', 'Grandpa: "It\'s not the dark you should be scared of, Sam."', K(R.grandpa2, [P(BENCH[0] - 0.45, 1.35, BENCH[2] - 0.1, 0.55)], 'MCU', 200, 2, 42, {push: 1.08})),
  // ---------------------------------------------------------------- Mia taken, the lights die (lines 18-27)
  T('mia', 'Mia (6) wakes, nightlight still on', K(R.mia, [P(-1.1, 0.75, 8.3, 0.7)], 'FS', 10, 8, 45, {push: 1.05})),
  T('miawalk', 'she tiptoes for a glass of water', K(R.miawalk, [P(-0.3, 0.6, 9.3, 0.7)], 'FS', 330, 8, 58, {push: 1.04})),
  T('dong1', 'DONG — the clock', K(R.dong1, [CK], 'MS', 180, -12, 40, {push: 1.1})),
  T('dong2', 'DONG — Mia freezes', K(R.dong2, [P(0.4, 0.85, 10.2, 0.45)], 'MCU', 35, 4, 42, {push: 1.08})),
  T('dong3', 'DONG — the town', K(R.dong3, [P(-20, 3, 8, 12)], 'WS', 190, 8, 42, {push: 1.04})),
  T('click', 'click: the nightlight dies', K(R.click, [P(-1.0, 0.85, 8.55, 0.45)], 'MCU', 15, 4, 42, {push: 1.08})),
  T('taken', 'the hands take Mia', K(R.taken, [P(-1.0, 0.45, 8.3, 0.8)], 'FS', 68, 6, 55, {push: 1.04})),
  T('glass', 'her glass rolls on the floor, a slipper', K(R.glass, [P(-0.8, 0.08, 8.8, 0.45)], 'CU', 20, 32, 40, {push: 1.08})),
  T('dad', 'Dad\'s flashlight: flicker... dead', K(R.dad, [P(0.5, 1.6, 11.6, 0.8)], 'MS', 195, 0, 42, {push: 1.06})),
  T('phone', 'Mom\'s phone: dead', K(R.phone, [P(-0.3, 1.55, 11.3, 0.45)], 'MCU', 190, 0, 42, {push: 1.08})),
  T('neighbors', 'neighbours run with lanterns — all dead', K(R.neighbors, [P(-56, 1.2, 7.5, 3.5)], 'WS', 150, 8, 42, {push: 1.04, pan: true})),
  T('blacktown', 'the whole town black', K(R.blacktown, [P(-6, 4, 14, 10)], 'WS', 180, 16, 42, {push: 1.03})),
  T('except', 'except one: Sam under the duvet, the duck glowing', K(R.except, [P(-1.6, 0.85, 7.5, 0.55)], 'MS', 15, 28, 50, {push: 1.15})),
  T('crawl', 'Sam crawls under the bed, into the dark', K(R.crawl, [P(-1.3, 0.3, 8.3, 1.0)], 'FS', 60, 4, 50, {push: 1.06})),
  // ---------------------------------------------------------------- under the bed (lines 28-33)
  T('void', 'under the bed there is no floor: black forever', K(R.void, [V(0, 1.0, 0, 0.9)], 'FS', 180, 10, 45, {push: 1.04})),
  T('forever', 'pull back: one tiny light in endless dark', K(R.forever, [V(0, 1.0, 0, 1.0)], 'FS', 160, 20, 45, {push: 0.72})),
  T('miasafe', 'Mia, asleep and safe, in a giant hand', K(R.miasafe, [V(-1.4, 0.8, -1.6, 1.2)], 'MS', 75, 22, 42, {push: 1.06})),
  T('tommy', 'Tommy, missing since spring', K(R.tommy, [V(1.8, 1.3, -2.8, 1.2)], 'MS', 340, 25, 42, {push: 1.06})),
  T('twins', 'the twins', K(R.twins, [V(-3.2, 2.2, -4.6, 1.3)], 'MS', 20, 25, 42, {push: 1.06})),
  T('every', 'every missing kid', K(R.every, [V(0, 1.5, -7, 5.5)], 'FS', 25, 15, 45, {push: 1.04})),
  T('fortythree', 'all forty-three', K(R.fortythree, [V(0, 1.5, -8, 7)], 'FS', 25, 24, 45, {push: 1.05})),
  T('holding', 'held, not taken', K(R.holding, [V(-1.4, 0.75, -1.6, 0.6)], 'CU', 35, 30, 40, {push: 1.08})),
  T('pointup', 'a hand points up', K(R.pointup, [V(0.6, 1.5, -1.4, 1.5)], 'MS', 0, 5, 45, {push: 1.05})),
  T('shh', 'Shhh.', K(R.shh, [V(0.4, 1.4, -0.7, 1.2)], 'MS', 160, 2, 42, {push: 1.08})),
  T('lanternlight', 'orange light sweeps overhead', K(R.lanternlight, [V(0, 5.5, -1.5, 3.5)], 'WS', 180, -14, 50, {push: 1.04})),
  // ---------------------------------------------------------------- the Lantern Man (lines 34-36)
  T('window', 'through the window: a tall shape passes', K(R.window, [P(-0.9, 1.5, 6.8, 0.85)], 'MS', 10, 0, 52, {push: 1.06})),
  T('tall', 'tall, low angle', K(R.tall, [P(-49.0, 2.3, 12.0, 1.5)], 'FS', 150, -12, 45, {push: 1.04})),
  T('lantern', 'CU: the lantern swings', K(R.lantern, [P(-49.6, 1.05, 11.8, 0.5)], 'CU', 200, 0, 40, {push: 1.08})),
  T('looking', 'he looks into the one lit window — it goes dark', K(R.looking, [P(PEEK.x + 0.4, 1.8, 12.6, 1.5)], 'MS', 245, 4, 42, {push: 1.06})),
  // ---------------------------------------------------------------- twist + ending (lines 37-44)
  T('nevertook', 'the dark never took them', K(R.nevertook, [V(0, 1.2, -4, 4.5)], 'FS', 20, 18, 45, {push: 1.04})),
  T('hid', 'it hid them: the hand curls around Mia', K(R.hid, [V(-1.4, 0.8, -1.6, 0.8)], 'CU', 30, 30, 40, {push: 1.08})),
  T('lost', 'kids lost in the dark', K(R.lost, [V(0, 1.0, -2.2, 3)], 'MS', 0, 10, 45, {push: 1.04})),
  T('eatslight', 'the dark eats the light', K(R.eatslight, [V(-1.4, 0.2, -2.4, 0.4)], 'CU', 20, 15, 40, {push: 1.08})),
  T('butone', 'but one light it can\'t: Sam holds the duck up', K(R.butone, [V(0, 1.6, -1.2, 1.6)], 'MS', 0, 2, 45, {push: 1.12})),
  T('walkhome', 'Sam leads the kids home by the duck\'s light', K(R.walkhome, [V(0, 1.0, -1.2, 2)], 'FS', 200, 12, 45, {push: 1.04})),
  T('sunrise', 'sunrise: all forty-three come home, hugs', K(R.sunrise, [P(-2, 1.0, 3.0, 5)], 'FS', 195, 10, 42, {push: 1.05})),
  T('ducks', 'now every window has a glowing duck', K(R.ducks, [P(-30, 3.5, 13.4, 5)], 'WS', 180, 5, 42, {push: 1.04})),
  T('end', 'nine again: the lamps die, the ducks stay lit', K(R.end, [P(-8, 3.5, 10, 9)], 'WS', 180, 9, 42, {push: 1.03})),
  T('endlantern', 'the Lantern Man on the pier turns away, his lantern fades', K(R.endlantern, [P(30, 1.6, -32, 2.6)], 'FS', 10, 6, 42, {push: 0.92})),
];
export const KICKS: Kick[] = []; export const WHIPS: Whip[] = []; export const FLASHES: Flash[] = [];
void pos;
