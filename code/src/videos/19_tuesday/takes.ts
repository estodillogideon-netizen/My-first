// 19 TUESDAY - the camera: drone flights in the approved fly-example style. Each FLIGHT is one continuous move (time-scaled Hermite
// through world keys, eased); a new flight starts with a hard cut on the exact cut frame. No camera shake (the user).
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_START, OLD_TOTAL as TOTAL} from './timeline';
import {carAt, coasterU} from './beats_c';
import {exceptZ} from './beats_e';
const R: Record<string, number> = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30]));
type V3 = [number, number, number];
export const PROPS: Props = {};
const P = (x: number, y: number, z: number, r: number) => `pos:${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)},${r}`;
const SM: Partial<Setup> = {settle: [0, 0.01], ease: 'io', track: 16, smooth: 8, dof: 0};
export const TAKES: Take[] = Object.keys(R).sort((a, b) => R[a] - R[b]).map((n) => ({name: n, why: 'drone path', keys: [{...SM, ...K(R[n], [P(0, 3, 6, 6)], 'WS', 180, 6, 40, {push: 1.0})}]}));
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];

type Key = {t: number; p: V3; l: V3; fov: number; roll: number};
const ORDER = Object.keys(R).sort((a, b) => R[a] - R[b]);
/** the end of a shot's flight (the next shot's start + 0.3 s overlap; the last runs to the end) */
const endOf = (n: string) => { const i = ORDER.indexOf(n); return i + 1 < ORDER.length ? R[ORDER[i + 1]] + 0.3 : TOTAL / 30; };
/** keys at fractions u of the shot: [u, p, l, fov, roll] */
const fl = (n: string, ks: [number, V3, V3, number, number][]): Key[] => ks.map(([u, p, l, fov, roll]) => ({t: R[n] + u * (endOf(n) - R[n]), p, l, fov, roll}));
/** a flight over a span of shots: keys at fractions u of [R[a], end of b] */
const fl2 = (a: string, b: string, ks: [number, V3, V3, number, number][]): Key[] => ks.map(([u, p, l, fov, roll]) => ({t: R[a] + u * (endOf(b) - R[a]), p, l, fov, roll}));
const K3 = (x: number, y: number, z: number): V3 => [3000 + x, y, z];
const S3 = (x: number, y: number, z: number): V3 => [3100 + x, y, z];   // salon
const SC3 = (x: number, y: number, z: number): V3 => [3200 + x, y, z];   // school
const DN3 = (x: number, y: number, z: number): V3 => [3300 + x, y, z];   // dentist
/** e_except: walking backwards in front of Leo (he walks at a constant speed, so two keys = a straight constant move) */
const EXC = (t: number): [V3, V3] => { const z = exceptZ(t); return [[-9.25, 1.25, z + 3.1], [-9.6, 1.0, z]]; };
/** c_coaster: keys every 0.1 s from the car's path - in front of the car, looking back at the riders */
const RIDE_KEYS = (): Key[] => { const t0 = R.c_coaster, t1 = endOf('c_coaster'), o: Key[] = [];
  for (let t = t0; t <= t1 + 1e-6; t += 0.1) { const c = carAt(coasterU(t)), tg = c.tg; o.push({t, p: [c.p[0] + tg[0] * 3.4, c.p[1] + tg[1] * 3.4 + 1.6, c.p[2] + tg[2] * 3.4], l: [c.p[0] - tg[0] * 1.2, c.p[1] + 0.7 - tg[1] * 1.2, c.p[2] - tg[2] * 1.2], fov: 54, roll: 0}); }
  return o; };   // kitchen (kits/tuesday/rooms TROOMS.kitchen)
/** the opening flight's first key and its speed there (a_town keys 0 and 1): the loop-in arrives at it with the same velocity */
const LOOP_IN = (): Key[] => { const A = FLIGHTS_A0, k0 = A[0], k1 = A[1], h = k1.t - k0.t, T = 119.18 - 118.1, mv = (a: V3, b: V3): V3 => [a[0] - (b[0] - a[0]) / h * T, a[1] - (b[1] - a[1]) / h * T, a[2] - (b[2] - a[2]) / h * T];
  return [{t: 118.1, p: mv(k0.p, k1.p), l: mv(k0.l, k1.l), fov: k0.fov - (k1.fov - k0.fov) / h * T, roll: 0}, {t: 119.18, p: k0.p, l: k0.l, fov: k0.fov, roll: 0}]; };
const FLIGHTS_A0: Key[] = fl('a_town', [[0, [46, 58, 205], [4, 8, 10], 50, 0], [0.45, [24, 36, 92], [2, 12, -12], 48, 0], [1, [4, 19.5, 2], [0, 16.6, -23.4], 44, 0]]);
export const FLIGHTS: Key[][] = [
  // a_town "In this town, it's been Tuesday for forty years." - in from the sea over the beach and the plaza, up to the clock tower and its day board: TUESDAY
  FLIGHTS_A0,
  // a_notice + a_button "Nobody notices. Because everyone here has an undo button." - low across the plaza to the cafe terrace;
  // the waiter trips, the coffee lands on the lady in white; she holds up her remote: undo. The camera ends close on the remote.
  fl2('a_notice', 'a_button', [[0, [-1.5, 1.9, 29.5], [-11, 1.3, 17.5], 46, 0], [0.3, [-6.0, 1.6, 24.8], [-11.6, 1.05, 18.8], 44, 0], [0.45, [-8.6, 1.55, 23.4], [-12.2, 1.0, 19.0], 46, 0],
    [0.62, [-9.9, 1.55, 22.8], [-12.4, 1.0, 18.95], 48, 0], [1, [-10.9, 1.55, 22.3], [-12.5, 1.0, 18.95], 50, 0]]),
  // b_pancake "Dad burns the pancakes? Undo." - over the island: Dad flips it, it is charcoal, smoke; undo
  fl('b_pancake', [[0, K3(1.0, 2.0, 2.0), K3(-0.6, 1.3, -1.4), 50, 0], [0.6, K3(0.55, 1.85, 1.25), K3(-0.6, 1.3, -1.4), 48, 0], [1, K3(0.35, 1.8, 1.0), K3(-0.6, 1.32, -1.45), 48, 0]]),
  // b_teeth "Grandma's teeth fall in the soup? Undo." - across the dinner table at Grandma: the teeth arc into the soup; undo: they fly back
  fl('b_teeth', [[0, K3(2.35, 1.7, 2.95), K3(1.3, 1.05, 0.55), 48, 0], [0.5, K3(2.05, 1.6, 2.55), K3(1.25, 1.05, 0.55), 47, 0], [1, K3(1.8, 1.55, 2.35), K3(1.2, 1.05, 0.5), 46, 0]]),
  // b_sneeze..b_undo3 "The mayor sneezes on the president? Undo. Undo. UNDO." - the welcome stage in front of the town hall, a slow push in on the two
  fl2('b_sneeze', 'b_undo3', [[0, [1.6, 2.3, -5.4], [0, 2.45, -13.1], 46, 0], [0.5, [0.8, 2.4, -7.1], [0.02, 2.45, -13.1], 45, 0], [1, [0.3, 2.45, -8.5], [0.05, 2.45, -13.1], 44, 0]]),
  // b_sister "My sister has undone the same haircut nine hundred times." - the salon, from the mirror
  fl('b_sister', [[0, S3(0.65, 1.5, 1.95), S3(-0.35, 1.1, -1.05), 46, 0], [1, S3(0.3, 1.45, 1.6), S3(-0.35, 1.1, -1.05), 44, 0]]),
  // b_sorry "Nobody in this town has ever said sorry. Not once." - low across the plaza: the bump, the ice cream; the ball by the fountain
  fl('b_sorry', [[0, [1.0, 1.35, 16.3], [0, 1.05, 11.4], 44, 0], [1, [0.6, 1.4, 15.5], [-0.05, 1.05, 11.2], 42, 0]]),
  // c_me "Everyone has an undo button except me." - down the plaza to Leo; the whole crowd behind him holds up its undo remotes
  fl('c_me', [[0, [0, 2.6, 20.5], [0, 1.4, 11.0], 46, 0], [0.5, [0, 1.8, 17.2], [0, 1.2, 11.6], 43, 0], [1, [0, 1.25, 15.0], [0, 1.0, 12.3], 40, 0]]),
  // c_born + c_forward "I was born with a different one. It says forward." - close on Leo and the orange remote
  fl2('c_born', 'c_forward', [[0, [1.0, 1.3, 15.0], [0, 1.08, 12.6], 40, 0], [1, [0.5, 1.22, 14.6], [0, 1.1, 12.6], 37, 0]]),
  // c_awesome "At first, it was awesome." - low hero angle: press, the plaza zips forward, he jumps
  fl('c_awesome', [[0, [0.8, 0.6, 15.3], [0, 1.1, 12.6], 46, 0], [1, [-0.4, 0.65, 15.1], [0, 1.2, 12.6], 48, 0]]),
  // c_math "Math class? Skip." - from the board corner at Leo's desk; the class empties, the clock spins
  fl('c_math', [[0, SC3(1.7, 1.65, -1.9), SC3(-0.4, 0.9, 0.9), 52, 0], [1, SC3(1.45, 1.6, -1.7), SC3(-0.4, 0.9, 0.9), 50, 0]]),
  // c_broccoli "Broccoli? Skip." - across the table: the full plate, then the empty one
  fl('c_broccoli', [[0, K3(1.55, 1.8, 2.75), K3(1.2, 0.85, 0.75), 46, 0], [1, K3(1.45, 1.72, 2.55), K3(1.2, 0.88, 0.75), 44, 0]]),
  // c_line "The line for the roller coaster?" - behind Leo at the end of the queue, the coaster's big drop beyond
  fl('c_line', [[0, [64.55, 4.15, 127.6], [65.0, 6.2, 150], 50, 0], [1, [64.45, 3.95, 128.6], [65.0, 7.2, 152], 47, 0]]),
  // c_coaster "Skip." - on the front of the car, looking back at Leo screaming down the drop
  RIDE_KEYS(),
  // c_threw "...I threw up. Skip." - by the bin at the exit
  fl('c_threw', [[0, [67.9, 3.7, 146.3], [66.3, 3.25, 144.0], 46, 0], [1, [67.6, 3.6, 146.0], [66.3, 3.25, 144.0], 44, 0]]),
  // d_problem + d_back "But my button has one problem. I can't go back." - close on the remote in his hands
  fl2('d_problem', 'd_back', [[0, [66.25, 3.7, 146.65], [66.0, 3.55, 145.3], 44, 0], [1, [66.1, 3.65, 146.4], [66.0, 3.55, 145.3], 40, 0]]),
  // d_dentist "I skipped the dentist and woke up with braces." - over the chair
  fl('d_dentist', [[0, DN3(0.95, 1.45, 1.9), DN3(0, 0.95, 0.2), 42, 0], [1, DN3(0.6, 1.35, 1.45), DN3(0, 1.0, 0.2), 40, 0]]),
  // d_party "I skipped one boring week and missed my own birthday party." - the kitchen after the party, ending on Leo
  fl('d_party', [[0, K3(1.6, 1.8, 3.1), K3(1.6, 1.15, 0.4), 50, 0], [1, K3(1.6, 1.6, 2.8), K3(1.6, 1.25, 0.2), 42, 0]]),
  // d_mom "Mom said, Just undo it, sweetie." - Mom walks in, bends to him with her remote
  fl('d_mom', [[0, K3(1.75, 2.1, 2.95), K3(1.25, 1.15, 0.1), 46, 0], [1, K3(1.7, 2.0, 2.8), K3(1.25, 1.18, 0.1), 44, 0]]),
  // d_cant "I CAN'T!" - close on Leo
  fl('d_cant', [[0, K3(1.6, 1.55, 1.45), K3(1.6, 1.25, 0.05), 42, 0], [1, K3(1.6, 1.5, 1.3), K3(1.6, 1.25, 0.05), 40, 0]]),
  // e_weird "Then I noticed something weird." - morning kitchen: Leo with his cereal sees the calendar and walks over
  fl('e_weird', [[0, K3(0.3, 1.55, 2.9), K3(-2.6, 1.05, 0.8), 48, 0], [1, K3(-0.5, 1.5, 2.35), K3(-3.1, 1.15, 0.5), 46, 0]]),
  // e_calendar "Every morning, the calendar says Tuesday." - beside the calendar: he tears page after page, all TUESDAY
  fl('e_calendar', [[0, K3(-1.3, 1.3, 1.0), K3(-3.7, 1.1, 0.0), 52, 0], [1, K3(-1.5, 1.3, 0.85), K3(-3.7, 1.12, 0.0), 50, 0]]),
  // e_paper "Same newspaper." - Dad lowers the paper: TUESDAY; the stack of the same paper
  fl('e_paper', [[0, K3(2.2, 1.7, 2.5), K3(2.05, 1.5, 0.45), 42, 0], [1, K3(2.15, 1.68, 2.25), K3(2.05, 1.45, 0.45), 40, 0]]),
  // e_weather "Same weather." - the plaza sign: TUESDAY 24°C SUNNY
  fl('e_weather', [[0, [-0.3, 3.0, 22.9], [-0.2, 3.1, 17.4], 42, 0], [1, [0.3, 2.8, 22.4], [0.2, 3.0, 17.4], 42, 0]]),
  // e_dog "Same dog, peeing on the same tree." - low by the orange tree's pot
  fl('e_dog', [[0, [1.15, 1.0, 16.42], [3.75, 0.4, 16.72], 44, 0], [1, [1.4, 0.98, 16.42], [3.75, 0.4, 16.72], 42, 0]]),
  // e_never "Everyone undoes so much, the town never reaches tomorrow." - midnight, up at the clock and the day board; blue undos everywhere
  fl('e_never', [[0, [4.5, 11, 8], [0, 15.5, -23], 40, 0], [1, [3.2, 12, 4], [0, 16.0, -23], 36, 0]]),
  // e_except "Except me. I keep going forward." - backwards in front of Leo; the town walks backwards behind him
  fl('e_except', [[0, ...EXC(R.e_except), 44, 0] as [number, V3, V3, number, number], [1, ...EXC(R.f_gray + 0.3), 44, 0] as [number, V3, V3, number, number]]),
  // f_gray "I got my first gray hair in fourth grade." - from the board at Leo's desk, the kids beside him
  fl('f_gray', [[0, SC3(0.05, 1.45, -1.55), SC3(0, 1.36, 0.5), 42, 0], [1, SC3(0, 1.45, -1.35), SC3(0, 1.38, 0.5), 40, 0]]),
  // f_thirty "At thirty, I was older than my teacher." - from the front corner: the young teacher, Leo at 30 in the little desk
  fl('f_thirty', [[0, SC3(-0.1, 1.5, -2.0), SC3(-0.3, 1.15, 0.2), 48, 0], [1, SC3(-0.15, 1.5, -1.75), SC3(-0.3, 1.18, 0.2), 46, 0]]),
  // f_eighty "At eighty, I was older than my own mom." - Leo at 80 and Mom
  fl('f_eighty', [[0, K3(-0.7, 1.5, 2.9), K3(-0.72, 1.25, 0.32), 48, 0], [1, K3(-0.72, 1.48, 2.65), K3(-0.72, 1.25, 0.32), 46, 0]]),
  // f_lunch "She still packs my lunch." - the lunch box, the kiss on his head
  fl('f_lunch', [[0, K3(-0.65, 1.5, 2.5), K3(-0.78, 1.3, 0.3), 44, 0], [1, K3(-0.7, 1.5, 2.3), K3(-0.78, 1.32, 0.3), 42, 0]]),
  // g_ask "So I asked her, Mom... why does nobody ever go to Wednesday?" - over the table at Leo and Mom
  fl('g_ask', [[0, K3(1.6, 2.2, 3.1), K3(1.6, 1.3, 0.45), 48, 0], [1, K3(1.5, 2.1, 2.9), K3(1.45, 1.35, 0.42), 44, 0]]),
  // g_quiet "The whole kitchen went quiet." - down the table: everyone frozen, the fork drops
  fl('g_quiet', [[0, K3(1.8, 2.6, 3.0), K3(1.8, 0.95, 1.05), 60, 0], [1, K3(1.8, 2.55, 2.85), K3(1.8, 0.95, 1.05), 57, 0]]),
  // g_curtains "Dad closed the curtains." - Dad to the window
  fl('g_curtains', [[0, K3(5.7, 1.48, 0.25), K3(3.3, 1.45, -0.1), 40, 0], [1, K3(5.55, 1.48, 0.22), K3(3.45, 1.5, -0.08), 38, 0]]),
  // g_teeth "Grandma took her teeth out." - over Leo and Mom at Grandma
  fl('g_teeth', [[0, K3(1.62, 1.95, -0.2), K3(1.15, 1.4, 2.2), 40, 0], [1, K3(1.55, 1.9, 0.0), K3(1.15, 1.4, 2.2), 36, 0]]),
  // g_battery "Because on Wednesday... the batteries die." - close on Mom in the dark, her remote dies
  fl('g_battery', [[0, K3(2.4, 1.62, 1.95), K3(2.02, 1.45, 0.4), 40, 0], [1, K3(2.35, 1.6, 1.8), K3(2.02, 1.45, 0.4), 38, 0]]),
  // g_out "Forty years of undos. Every mistake this town ever made is still out there." - night: up and back from the plaza to the bubble over the town
  fl('g_out', [[0, [0.6, 1.9, 18.5], [0, 40, -40], 60, 0], [0.5, [6, 10, 40], [0, 52, -42], 55, 0], [1, [10, 22, 70], [0, 55, -45], 52, 0]]),
  // g_waiting "Waiting." - close under the straining bubble
  fl('g_waiting', [[0, [14, 42, -18], [0, 58, -45], 46, 0], [1, [11, 45, -24], [0, 60, -45], 42, 0]]),
  // ---- H-I: Wednesday (old Leo on the stage at (0, 0.8, -12.4) facing the plaza; the crowd in pairs z -9.8 .. -3.5)
  // h_stupid "And that's when I did something stupid." - low in front of old Leo on the stage; he looks up at the bubble, then grins at his button
  fl('h_stupid', [[0, [0.75, 1.75, -9.1], [0, 2.6, -12.6], 46, 0], [1, [0.6, 1.72, -9.5], [0, 2.6, -12.6], 44, 0]]),
  // h_point "I pointed my button at the whole town... and pressed forward." - over his shoulder at the night town; the orange shockwave runs out
  fl('h_point', [[0, [0.9, 3.3, -15.6], [-0.4, 0.6, 4], 50, 0], [1, [1.3, 4.4, -16.2], [-0.4, 0.3, 6], 54, 0]]),
  // h_wed "Wednesday." - the clock spins to morning, the day board flips to WEDNESDAY under the storm sky
  fl('h_wed', [[0, [2.6, 17.4, -9.5], [0, 17.6, -23], 42, 0], [1, [1.8, 17.2, -12.0], [0, 17.6, -23], 40, 0]]),
  // h_beep "Every undo button in town went beep... beep... dead." - low along the front row: remotes up at the sky, red LEDs, dead
  fl('h_beep', [[0, [-3.6, 1.25, -0.95], [-3.2, 1.8, -3.5], 56, 0], [1, [2.4, 1.25, -1.05], [2.8, 1.8, -3.5], 56, 0]]),
  // h_back "And everything came back. All at once." - from the plaza up at the straining bubble: it bursts
  fl('h_back', [[0, [4, 2, 12], [0, 60, -40], 60, 0], [1, [3.4, 2.4, 13.5], [0, 58, -42], 62, 0]]),
  // h_pancakes "Ten thousand burnt pancakes fell from the sky." - low in the crowd looking up into the rain
  fl('h_pancakes', [[0, [9.6, 1.7, -1.6], [0, 2.4, -6.6], 58, 0], [1, [9.0, 1.9, -1.0], [0, 2.6, -6.6], 58, 0]]),
  // h_vases "Every vase since 1985 broke again." - the cafe terrace: vases pop back everywhere, then all break at once
  fl('h_vases', [[0, [-6.5, 2.6, 24.5], [-12.5, 0.4, 17.5], 50, 0], [1, [-7.2, 2.4, 23.9], [-12.8, 0.4, 17.6], 48, 0]]),
  // h_dog "That dog peed on that tree. Forty years of it. In one second." - the dog and the tree; the torrent; the flood surges and we pull back
  fl('h_dog', [[0, [6.2, 1.1, 18.6], [3.4, 0.5, 17.3], 48, 0], [0.8, [6.6, 1.5, 19.3], [3.6, 0.45, 17.3], 50, 0], [1, [8.5, 3.6, 21.5], [3.6, 0.2, 16.8], 58, 0]]),
  // h_haircut "The mayor's worst haircut came back. Twice." - the mayor in the front row: the afro, then a second one on top
  fl('h_haircut', [[0, [-4.0, 1.8, -1.2], [-4.25, 1.75, -3.5], 42, 0], [0.6, [-4.05, 1.85, -1.0], [-4.25, 1.8, -3.5], 42, 0], [1, [-4.1, 2.05, -0.6], [-4.25, 2.0, -3.5], 46, 0]]),
  // h_teethfly "Grandma's teeth flew everywhere. Every time they ever fell." - teeth pour out of Grandma at us
  fl('h_teethfly', [[0, [4.0, 1.35, -1.6], [4.25, 1.2, -3.5], 46, 0], [1, [4.1, 1.5, -0.6], [4.25, 1.0, -3.5], 52, 0]]),
  // h_president "And the president? He's still wiping his face." - close on the president, snot and handkerchief
  fl('h_president', [[0, [-1.65, 2.45, -1.0], [-2.95, 2.1, -3.5], 50, 0], [1, [-1.8, 2.42, -1.25], [-2.95, 2.1, -3.5], 48, 0]]),
  // h_sorry "For the first time in forty years... the whole town said sorry." - craning up over the crowd as they bow to each other
  fl('h_sorry', [[0, [6.5, 1.7, -0.6], [-1.0, 1.0, -6.5], 52, 0], [1, [9.0, 7.0, 4.5], [-0.5, 0.4, -6.0], 50, 0]]),
  // i_look "Then everyone turned and looked at me." - over old Leo's shoulder: the whole crowd turns to stare at us
  fl('i_look', [[0, [0.6, 3.2, -14.6], [-0.2, 1.2, -4.0], 46, 0], [1, [0.55, 3.1, -14.25], [-0.2, 1.2, -4.0], 45, 0]]),
  // i_smile "I smiled... and held up my button." - in front of him
  fl('i_smile', [[0, [0.3, 2.3, -9.8], [0.05, 2.0, -12.4], 42, 0], [1, [0.22, 2.28, -10.2], [0.05, 2.02, -12.4], 40, 0]]),
  // i_skip "Don't worry. I'll skip this part." - close
  fl('i_skip', [[0, [-0.08, 2.22, -10.75], [0.12, 2.1, -12.4], 44, 0], [1, [-0.1, 2.2, -10.95], [0.12, 2.1, -12.4], 42, 0]]),
  // i_click "Click." - the i_skip move runs on to 118.1 (white-out); then under the white we are already flying in from the sea exactly as the film begins (same line, same speed: it loops)
  LOOP_IN(),
];
const herm = (a: number[], b: number[], ma: number[], mb: number[], u: number, h: number) => {
  const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return a.map((_, i) => h00 * a[i] + h10 * h * ma[i] + h01 * b[i] + h11 * h * mb[i]); };
const vec = (k: Key) => [...k.p, ...k.l, k.fov, k.roll];
/** tangents: Catmull-Rom (one-sided at the ends: the drone is already moving when the shot cuts in) */
const tan = (K: Key[], i: number) => { const a = K[Math.max(0, i - 1)], b = K[Math.min(K.length - 1, i + 1)], va = vec(a), vb = vec(b);
  return va.map((x, j) => (vb[j] - x) / Math.max(1e-3, b.t - a.t)); };
const PT_DOF = 0;   // no lens blur: the user wants everything sharp
export const CAMPATH = (t: number) => {
  let fi = 0; while (fi + 1 < FLIGHTS.length && FLIGHTS[fi + 1][0].t <= t) fi++;
  const K = FLIGHTS[fi]; t = Math.min(Math.max(t, K[0].t), K[K.length - 1].t);
  let i = 0; while (i + 1 < K.length - 1 && K[i + 1].t <= t) i++;
  const A = K[i], B = K[i + 1], h = B.t - A.t, v = herm(vec(A), vec(B), tan(K, i), tan(K, i + 1), (t - A.t) / h, h);
  return {p: [v[0], v[1], v[2]] as V3, l: [v[3], v[4], v[5]] as V3, fov: v[6], roll: v[7], dof: PT_DOF};
};
