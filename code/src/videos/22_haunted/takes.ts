// 22 HAUNTED HOUSEWARES - the camera: drone flights. Each FLIGHT is one continuous move (Hermite through world keys);
// a new flight starts with a hard cut on the exact cut frame. No camera shake, no lens blur (the user).
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_START, OLD_TOTAL as TOTAL} from './timeline';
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
const H = (x: number, y: number, z: number): V3 => [6000 + x, y, z];
/** bathroom coordinates (sets2 BATH0) */
const B = (x: number, y: number, z: number): V3 => [6100 + x, y, z];
/** a flight with absolute key times (a cut inside a shot) */
const fa = (ks: [number, V3, V3, number, number][]): Key[] => ks.map(([t, p, l, fov, roll]) => ({t, p, l, fov, roll}));   // Leo's house (kitchen + living room)
/** a slow placeholder drone for shots not staged yet: one survey of Juniper Lane per shot (for checking the town) */
const SURV: [V3, V3][] = [[[-40, 30, 60], [0, 2, -10]], [[-12, 6, 22], [-12, 4, -14]], [[30, 12, 30], [10, 3, -10]], [[-90, 20, 40], [-60, 3, -10]], [[60, 40, 80], [0, 0, 0]], [[0, 2.2, 9], [10, 1.5, -10]]];
const idle = (n: string): Key[] => { const [p, l] = SURV[ORDER.indexOf(n) % SURV.length]; return fl(n, [[0, p, l, 50, 0], [1, [p[0] - 4, p[1] - 1, p[2] - 3], l, 48, 0]]); };
const STAGED: Key[][] = [
  // a_toast "In this town, nobody really dies." HOOK: nose to nose with Grandma the toaster; she fires the coal toast, the camera rides up
  // with it and swings left onto Dad's plate and his face, then settles on the two of them as she winks
  fl('a_toast', [[0, H(-2.15, 1.08, -0.86), H(-2.2, 1.03, -1.42), 42, 0], [0.22, H(-2.12, 1.18, -0.6), H(-2.3, 1.38, -1.45), 46, 0],
    [0.5, H(-2.1, 1.36, -0.15), H(-2.42, 1.2, -1.5), 48, 0], [1, H(-2.05, 1.45, 0.25), H(-2.36, 1.28, -1.6), 48, 0]]),
  // a_town "You just come back... as something in your house." - the drone flies down Maple Falls' Main Street (banner, theater, steeple ahead), turns right onto Juniper Lane (raking, a
  // leaf pile, leaves in the air) and glides down toward Leo's mustard colonial
  fl('a_town', [[0, [-57.5, 13, 40], [-60, 6.5, -36], 54, 0], [0.4, [-55.5, 11, 10], [-32, 4.5, -8], 52, 0], [0.7, [-34, 8, 5.5], [-14, 3.6, -14], 49, 0], [1, [-10.5, 5.6, 4.2], [-12, 4.4, -16], 46, 0]]),
  // b_toaster "That toaster? That's Grandma." - an arc in to Grandma as she turns to camera, sweet, and hops
  fl('b_toaster', [[0, H(-1.5, 1.26, -0.5), H(-2.2, 1.06, -1.42), 44, 0], [1, H(-2.1, 1.13, -0.82), H(-2.2, 1.06, -1.42), 38, 0]]),
  // b_burn "She's been burning Dad's toast since twenty nineteen. On purpose." - from behind Dad (bread in, lever down) round to Grandma's
  // face as her eyes slide to us; punch in on "purpose" as the coal pops
  fl('b_burn', [[0, H(-1.25, 1.55, 0.3), H(-2.3, 1.2, -1.7), 48, 0], [0.4, H(-1.65, 1.38, -0.15), H(-2.25, 1.15, -1.55), 45, 0],
    [0.7, H(-2.0, 1.18, -0.6), H(-2.2, 1.07, -1.42), 42, 0], [1, H(-2.12, 1.12, -0.72), H(-2.2, 1.06, -1.42), 40, 0]]),
  // c_roomba "Grandpa came back as the Roomba. He still drives around all day," - floor level, tracking beside him (cap, mustache, the sock)
  fl('c_roomba', Array.from({length: 13}, (_, i): [number, V3, V3, number, number] => { const u = i / 12, x = 0.1 + 0.9 * u * 3.428; return [u, H(x + 0.5, 0.62, -0.38), H(x + 0.08, 0.12, -1.0), 46 - 2 * u, 0]; })),
  // c_corner "still gets stuck in corners," - low, into the corner by the TV; slow push
  fl('c_corner', [[0, H(3.65, 0.6, -2.15), H(4.6, 0.1, -3.1), 46, 0], [1, H(3.95, 0.45, -2.45), H(4.6, 0.1, -3.1), 42, 0]]),
  // c_dog "still yells at the dog." - low side-on: Grandpa rolls up to Biscuit and yells; the dog scoots back
  fl('c_dog', [[0, H(2.5, 0.42, -0.3), H(2.3, 0.2, -1.2), 48, 0], [1, H(2.3, 0.38, -0.5), H(2.15, 0.2, -1.2), 44, 0]]),
  // d_fridge "Mom's sister came back as the fridge." - dolly in to Aunt Sue's face on the freezer door
  fl('d_fridge', [[0, H(-3.3, 1.5, -1.0), H(-4.5, 1.42, -2.7), 46, 0], [1, H(-3.85, 1.48, -1.65), H(-4.5, 1.44, -2.7), 42, 0]]),
  // d_open "Open it after ten P.M. and she goes:" - night: Mom tiptoes in, the door opens, the light hits her
  fl('d_open', [[0, H(-2.85, 1.45, -0.55), H(-3.9, 1.0, -1.6), 46, 0], [0.6, H(-3.35, 1.35, -0.95), H(-4.45, 1.15, -2.3), 46, 0], [1, H(-3.6, 1.25, -1.2), H(-4.5, 1.25, -2.5), 46, 0]]),
  // d_again "Again, Linda? Really?" - low by Mom's shoulder looking up at Sue; punch on "Really?"
  fl('d_again', [[0, H(-3.55, 1.35, -2.25), H(-4.45, 1.42, -2.8), 46, 0], [1, H(-3.65, 1.35, -2.35), H(-4.45, 1.45, -2.8), 42, 0]]),
  // e_couch "Uncle Rick came back as the couch." - an arc over the coffee table to his sleepy face
  fl('e_couch', [[0, H(1.5, 1.15, 0.0), H(2.6, 0.75, 1.85), 46, 0], [1, H(2.4, 0.98, 0.32), H(2.6, 0.72, 1.85), 42, 0]]),
  // e_noticed "Honestly? Nobody noticed." - from the TV: Dad and Mom sitting on him; he yawns
  fl('e_noticed', [[0, H(2.6, 1.2, -0.7), H(2.6, 0.85, 1.7), 48, 0], [1, H(2.6, 1.12, -0.45), H(2.6, 0.82, 1.7), 46, 0]]),
  // e_1998 "He's been a couch since nineteen ninety eight." - slow push into the snoring face; the 1998 TV Guide on the arm
  fl('e_1998', [[0, H(3.1, 1.0, 0.25), H(2.75, 0.72, 1.85), 44, 0], [1, H(2.75, 0.85, 1.02), H(2.62, 0.7, 1.88), 40, 0]]),
  // f_remote "And the hamster is the TV remote. That's why it's always missing." - close on the cushions: ears + eyes peek; Leo hunting behind
  fl('f_remote', [[0, H(2.55, 0.78, 1.0), H(2.32, 0.52, 1.7), 42, 0], [1, H(2.62, 0.82, 0.85), H(2.1, 0.55, 1.5), 44, 0]]),
  // f_hide "He's hiding from Grandpa." - low: Grandpa rolls past, Mr. Nibbles ducks, shaking
  fl('f_hide', [[0, H(3.3, 0.62, 0.95), H(2.3, 0.45, 1.4), 44, 0], [1, H(3.25, 0.58, 0.9), H(2.2, 0.45, 1.35), 42, 0]]),
  // g_sale "In this town, garage sales are illegal." - low over the street up to the police tape round a garage-sale table; the old things look round
  fl('g_sale', [[0, [1.3, 1.5, 4.6], [2.6, 0.95, 10.5], 44, 0], [0.55, [2.1, 1.3, 7.0], [2.6, 0.95, 10.5], 40, 0], [1, [2.5, 1.18, 8.4], [2.55, 0.92, 10.5], 36, 0]]),
  // g_goodwill "Goodwill is basically a cemetery." - Second Chance Thrift: a slow glide past a woman laying a rose; rows of sad faces
  fl('g_goodwill', [[0, [7003.2, 1.45, 2.0], [6998.4, 0.95, 0.2], 48, 0], [1, [7002.2, 1.25, 1.7], [6998.8, 0.9, 0.4], 44, 0]]),
  // g_grill "And if your neighbor gets a new grill... you do NOT ask what happened to the old one." - close on the sweating uncle, pull back to reveal Leo + Dad
  fa([[34.072, [-17.15, 1.3, 9.0], [-17.5, 1.08, 10.6], 42, 0], [35.65, [-17.3, 1.22, 9.35], [-17.5, 1.08, 10.6], 38, 0]]),
  // (35.6, "you do NOT ask") a cut to over the neighbour's shoulder: Leo points, Dad clamps his mouth; the neighbour looks back at us, grinning
  fa([[35.6, [-16.1, 2.6, 13.6], [-18.0, 0.85, 7.0], 44, 0], [38.008, [-16.25, 2.5, 13.2], [-18.1, 0.85, 7.0], 42, 0]]),
  // h_hoa "The HOA president came back as a doorbell camera." - past Dad on the lawn, up the walk, under the porch, into the doorbell
  fl('h_hoa', [[0, [-6.2, 1.9, -7.2], [-7.75, 1.5, -16], 46, 0], [0.6, [-7.5, 1.75, -13.2], [-7.75, 1.62, -16], 42, 0], [1, [-7.74, 1.66, -15.38], [-7.79, 1.64, -16], 40, 0]]),
  // h_lawn "He still reports your lawn. Grass. Three inches. Violation." - close: the ticket prints out of his chin
  fl('h_lawn', [[0, [-7.52, 1.6, -15.45], [-7.79, 1.59, -16], 38, 0], [1, [-7.69, 1.6, -15.5], [-7.79, 1.58, -16], 36, 0]]),
  // i_alarm "Mr. Peterson next door came back as his own car alarm." - low on the wagon's face (headlight eyes, chrome brows)
  fl('i_alarm', [[0, [5.0, 0.95, 0.2], [8.0, 0.8, -2.9], 44, 0], [1, [5.8, 0.85, -1.0], [7.8, 0.82, -2.9], 40, 0]]),
  // i_park "Park badly, and he screams at you. All night." - from the road: a sedan parks crooked behind him, taps him - SCREAM
  fl('i_park', [[0, [0.5, 1.3, -0.9], [8.5, 0.9, -2.7], 40, 0], [1, [1.3, 1.2, -1.1], [8.7, 0.92, -2.7], 38, 0]]),
  // j_friday "Black Friday is a nightmare. Nobody wants a new TV." - Main Street: BLACK FRIDAY at TV & RADIO, empty; the clerk; a tumbleweed
  fl('j_friday', [[0, [-61.5, 2.6, -10.0], [-70.5, 2.6, -14.0], 50, 0], [1, [-64.0, 2.0, -11.0], [-70.5, 2.2, -14.0], 48, 0]]),
  // j_tv "What if Grandpa's in the old one?" - close on the old CRT left on the curb: an old man blinks in it
  fl('j_tv', [[0, [-66.6, 0.9, -10.1], [-68.2, 0.65, -9.55], 42, 0], [1, [-67.35, 0.72, -9.85], [-68.2, 0.66, -9.6], 38, 0]]),
  // k_furn "And nobody, NOBODY, buys used furniture." - down the sidewalk: people swerve round a yard sale
  fl('k_furn', [[0, [26.7, 2.5, 14.3], [25.9, 0.7, 4.5], 50, 0], [1, [26.2, 2.3, 13.8], [26, 0.7, 4.5], 48, 0]]),
  // k_chair "You sit on a nice leather chair at a yard sale, and it goes:" - Dad drops into the leather chair, blissful
  fl('k_chair', [[0, [24.3, 1.7, 6.9], [25.8, 0.9, 10.3], 46, 0], [1, [25.6, 1.55, 7.7], [26, 0.85, 10.6], 44, 0]]),
  // k_face "Excuse me. That's my face." - Dad springs out; looking down: the face on the seat, annoyed
  fl('k_face', [[0, [26, 2.1, 8.8], [26, 0.62, 10.75], 44, 0], [1, [25.95, 1.85, 9.2], [26, 0.64, 10.75], 40, 0]]),
  // l_enough "But Dad had enough. One morning, after his fifth burnt toast," - from behind Grandma: Dad on his stool over a stack of coal; the fifth lands
  fl('l_enough', [[0, H(-3.45, 1.4, -2.35), H(-2.4, 1.0, -0.75), 46, 0], [1, H(-3.2, 1.3, -2.05), H(-2.4, 1.02, -0.8), 42, 0]]),
  // l_walmart "he walked into the kitchen holding a brand-new toaster from Walmart." - low hero angle: he strides in and lifts it like a trophy
  fl('l_walmart', [[0, H(-2.7, 1.0, -0.7), H(1.2, 1.3, 2.6), 48, 0], [1, H(-2.5, 0.75, -0.6), H(-0.2, 1.6, 1.15), 46, 0]]),
  // m_mistake "Big mistake." - close on Grandma: the glare, smoke from her slots
  fl('m_mistake', [[0, H(-2.0, 1.15, -0.72), H(-2.2, 1.06, -1.42), 40, 0], [1, H(-2.12, 1.1, -0.9), H(-2.2, 1.06, -1.42), 34, 0]]),
  // n_flicker "The lights flickered." - wide from the living-room corner
  fl('n_flicker', [[0, H(4.2, 2.2, -2.6), H(-1.5, 1.0, 0.4), 52, 0], [1, H(3.9, 2.1, -2.3), H(-1.5, 1.0, 0.5), 50, 0]]),
  // n_roomba "The Roomba blocked the door." - floor level: Grandpa zooms in front of the front door
  fl('n_roomba', [[0, H(-0.6, 0.45, 1.6), H(0.8, 0.15, 3.1), 46, 0], [1, H(-0.3, 0.4, 1.9), H(0.45, 0.12, 3.05), 42, 0]]),
  // n_fridge "The fridge locked itself." - the chain + padlock snap on
  fl('n_fridge', [[0, H(-3.85, 1.35, -1.55), H(-4.5, 1.15, -2.7), 44, 0], [1, H(-4.05, 1.25, -1.85), H(-4.5, 1.12, -2.7), 40, 0]]),
  // n_couch "The couch ate his car keys." - Dad reaches; the cushion jaw opens; gulp
  fl('n_couch', [[0, H(3.45, 1.25, 0.2), H(2.6, 0.6, 1.62), 48, 0], [1, H(3.3, 1.12, 0.4), H(2.6, 0.6, 1.62), 44, 0]]),
  // o_turn "And the toaster slowly turned around." - over Dad's shoulder; the lights dim
  fl('o_turn', [[0, H(-2.3, 1.35, 0.05), H(-2.2, 1.05, -1.42), 42, 0], [1, H(-2.25, 1.25, -0.35), H(-2.2, 1.05, -1.42), 36, 0]]),
  // o_diapers "Gary. I changed your diapers. Well... your kids' diapers." - in on Grandma as she talks
  fl('o_diapers', [[0, H(-2.05, 1.16, -0.7), H(-2.2, 1.06, -1.42), 40, 0], [0.6, H(-2.17, 1.12, -0.86), H(-2.2, 1.06, -1.42), 36, 0], [1, H(-2.15, 1.12, -0.86), H(-2.2, 1.06, -1.42), 36, 0]]),
  // o_useless "You were useless."
  fl('o_useless', [[0, H(-2.17, 1.11, -0.88), H(-2.2, 1.06, -1.42), 36, 0], [1, H(-2.19, 1.1, -0.96), H(-2.2, 1.06, -1.42), 33, 0]]),
  // p_down "Dad put the new toaster down. Backed away." - side-on from the west
  fl('p_down', [[0, H(-3.4, 1.55, -2.5), H(-1.6, 1.0, -0.6), 48, 0], [1, H(-3.2, 1.5, -2.25), H(-1.6, 1.0, -0.3), 46, 0]]),
  // p_cereal "Ate cereal. For a month." - Dad spooning cereal; the boxes pile up; the calendar flips
  fl('p_cereal', [[0, H(-2.3, 1.55, -3.0), H(-2.65, 1.02, -0.8), 50, 0], [1, H(-2.4, 1.45, -2.8), H(-2.7, 1.02, -0.85), 46, 0]]),
  // ---------------- Q-U Thanksgiving (dusk): the feast table in the kitchen (beats_q.tsx)
  // q_thanks "Then came Thanksgiving." - high over the table, descending
  fl('q_thanks', [[0, H(-0.6, 2.55, 3.3), H(-2.6, 0.7, 1.4), 50, 0], [1, H(-0.95, 2.2, 3.15), H(-2.6, 0.75, 1.45), 46, 0]]),
  // q_family "The whole family was there:" the family wide, then a cut on each guest at their name
  fa([[86.166, H(-2.4, 1.6, 3.35), H(-2.4, 1.15, 1.0), 54, 0], [87.55, H(-2.4, 1.55, 3.15), H(-2.4, 1.15, 1.0), 50, 0]]),
  fa([[87.55, H(-3.28, 1.16, 1.4), H(-3.3, 0.92, 2.12), 46, 0], [88.25, H(-3.29, 1.13, 1.48), H(-3.3, 0.92, 2.12), 42, 0]]),
  fa([[88.25, H(-3.86, 0.62, 1.7), H(-3.1, -0.02, 2.12), 48, 0], [88.9, H(-3.84, 0.58, 1.78), H(-3.1, -0.02, 2.12), 44, 0]]),
  fa([[88.9, H(-2.85, 1.5, 1.95), H(-3.98, 1.42, 1.68), 44, 0], [89.55, H(-3.0, 1.47, 1.9), H(-3.98, 1.42, 1.68), 40, 0]]),
  fa([[89.55, H(-1.55, 1.05, 1.75), H(-0.35, 0.72, 1.7), 46, 0], [90.274, H(-1.4, 1.0, 1.72), H(-0.35, 0.72, 1.7), 42, 0]]),
  // r_bump "Grandpa bumped into the table forty times." - down at the leg, rising to the jiggling table
  fl('r_bump', [[0, H(-3.86, 0.4, 1.72), H(-3.1, -0.02, 2.12), 48, 0], [1, H(-3.88, 0.62, 1.66), H(-3.1, 0.2, 2.1), 50, 0]]),
  // r_calories "Aunt Sue counted everyone's calories. Out loud."
  fl('r_calories', [[0, H(-2.7, 1.5, 2.05), H(-3.98, 1.4, 1.68), 46, 0], [1, H(-3.0, 1.46, 1.95), H(-3.98, 1.42, 1.68), 38, 0]]),
  // s_carve "Grandma popped: Gary, you carve that turkey like you drive." - Grandma, then Dad's face
  fa([[95.354, H(-3.26, 1.16, 1.38), H(-3.3, 0.92, 2.12), 44, 0], [97.4, H(-3.28, 1.1, 1.5), H(-3.3, 0.9, 2.12), 36, 0]]),
  fa([[97.4, H(-2.75, 1.3, 2.95), H(-2.4, 1.55, 0.95), 40, 0], [98.61, H(-2.7, 1.3, 2.8), H(-2.4, 1.55, 0.95), 34, 0]]),
  // t_count "And Leo started counting."  t_c1..t_c5: one close-up per guest
  fl('t_count', [[0, H(-3.6, 1.25, 2.6), H(-3.15, 1.05, 1.0), 44, 0], [1, H(-3.55, 1.2, 2.4), H(-3.15, 1.05, 1.0), 38, 0]]),
  fl('t_c1', [[0, H(-3.27, 1.1, 1.5), H(-3.3, 0.9, 2.12), 38, 0], [1, H(-3.29, 1.08, 1.58), H(-3.3, 0.9, 2.12), 34, 0]]),
  fl('t_c2', [[0, H(-3.8, 0.62, 1.72), H(-3.1, -0.02, 2.12), 44, 0], [1, H(-3.72, 0.56, 1.8), H(-3.1, -0.02, 2.12), 40, 0]]),
  fl('t_c3', [[0, H(-2.95, 1.48, 1.9), H(-3.98, 1.42, 1.68), 40, 0], [1, H(-3.1, 1.45, 1.82), H(-3.98, 1.42, 1.68), 36, 0]]),
  fl('t_c4', [[0, H(-1.45, 1.0, 1.75), H(-0.35, 0.72, 1.7), 42, 0], [1, H(-1.35, 0.97, 1.72), H(-0.35, 0.72, 1.7), 38, 0]]),
  fl('t_c5', [[0, H(-1.55, 1.0, 1.55), H(-1.62, 0.88, 2.1), 30, 0], [1, H(-1.57, 0.98, 1.65), H(-1.62, 0.88, 2.1), 26, 0]]),
  // u_wait Dad: "Wait. That's everybody. Nobody else in this family died..." - a slow push on him
  fl('u_wait', [[0, H(-2.4, 1.5, 3.15), H(-2.4, 1.45, 0.95), 50, 0], [1, H(-2.4, 1.5, 2.85), H(-2.4, 1.5, 0.95), 42, 0]]),
  // ---------------- V-ZZ the toilet + the dishwasher (beats_v.tsx)
  // v_toilet Dad: "...So why does the toilet flush by itself?" - from the couch end: the family, the bathroom door beyond; heads turn
  fa([[109.954, H(-2.4, 1.5, 2.85), H(-2.4, 1.5, 0.95), 42, 0], [111.7, H(-2.4, 1.5, 2.72), H(-2.4, 1.5, 0.95), 38, 0]]),
  fa([[111.7, H(-0.95, 1.5, 1.9), H(-3.6, 1.15, 2.5), 50, 0], [112.342, H(-1.1, 1.46, 2.0), H(-3.9, 1.15, 2.65), 47, 0]]),
  // w_flush "A deep old voice:" - into the bathroom: the toilet flushes by itself, a face on the tank wakes
  fl('w_flush', [[0, B(0.55, 1.35, 1.0), B(0, 0.62, -1.03), 46, 0], [1, B(0.3, 1.1, 0.35), B(0, 0.62, -1.05), 40, 0]]),
  // w_champ "...Hey, champ."
  fl('w_champ', [[0, B(0.12, 0.9, -0.2), B(0, 0.64, -1.08), 40, 0], [1, B(0.09, 0.86, -0.32), B(0, 0.64, -1.08), 36, 0]]),
  // x_dad "...Dad?" - from beside the toilet up at Dad in the doorway
  fl('x_dad', [[0, B(-0.2, 0.8, -0.7), B(0.55, 1.45, 0.95), 42, 0], [1, B(-0.18, 0.8, -0.6), B(0.58, 1.48, 0.95), 38, 0]]),
  // y_six "It's Dad's dad. Gary has been sitting on his own father every morning. For six years." - morning: in, sit, read; Harold wrecked
  fa([[116.338, B(-0.95, 1.25, 0.75), B(0.05, 0.75, -0.85), 50, 0], [117.25, B(-0.92, 1.25, 0.78), B(0.05, 0.78, -0.82), 47, 0]]),
  fa([[117.25, B(0.74, 1.35, 1.05), B(0, 0.95, -0.75), 62, 0], [120.2, B(0.7, 1.3, 0.95), B(0, 0.92, -0.75), 56, 0]]),
  fa([[120.2, B(0.1, 0.85, -0.3), B(0, 0.63, -1.08), 40, 0], [121.458, B(0.08, 0.83, -0.4), B(0, 0.63, -1.08), 36, 0]]),
  // y_say "Why didn't you SAY anything?!" - Harold's view up at Dad
  fl('y_say', [[0, B(-0.45, 0.9, -0.85), B(0.32, 1.6, 0.22), 48, 0], [1, B(-0.42, 0.88, -0.78), B(0.32, 1.6, 0.22), 44, 0]]),
  // y_diet "Son... I've seen your diet. I was in SHOCK."
  fl('y_diet', [[0, B(0.2, 0.95, -0.15), B(0, 0.62, -1.08), 42, 0], [1, B(0.14, 0.88, -0.35), B(0, 0.62, -1.08), 36, 0]]),
  // z_quiet "The whole house went quiet." - wide from the corner: the toilet, Dad, Mom + Leo at the door
  fl('z_quiet', [[0, B(0.05, 0.95, -0.95), B(0.2, 1.3, 0.7), 60, 0], [1, B(0.06, 0.95, -0.9), B(0.2, 1.32, 0.7), 56, 0]]),
  // z_told "Then the toaster: I TOLD you he was a disappointment, Harold." - low on Grandma, ranting
  fl('z_told', [[0, H(-3.26, 1.05, 1.4), H(-3.3, 0.95, 2.12), 46, 0], [1, H(-3.28, 1.02, 1.5), H(-3.3, 0.95, 2.12), 40, 0]]),
  // zz_dish Leo: "Mom... then who's the dishwasher?" - from beside the dishwasher: Leo, Mom behind
  fl('zz_dish', [[0, H(-2.45, 1.35, -2.72), H(-0.9, 1.2, -2.0), 48, 0], [1, H(-2.35, 1.33, -2.68), H(-0.9, 1.22, -2.0), 44, 0]]),
  // zz_dont "Mom, very quietly: ...Don't." - Mom; then the dishwasher door creaks open by itself: two eyes
  fa([[133.318, H(-1.25, 1.45, -2.65), H(-0.5, 1.48, -2.25), 40, 0], [135.45, H(-1.18, 1.45, -2.61), H(-0.5, 1.5, -2.25), 34, 0]]),
  fa([[135.45, H(-2.0, 0.85, -1.95), H(-1.7, 0.6, -3.1), 46, 0], [136.596, H(-1.95, 0.8, -2.1), H(-1.7, 0.6, -3.1), 40, 0]]),
];
const DONE = new Set(STAGED.flatMap((K) => ORDER.filter((n) => K[0].t <= R[n] + 1e-6 && K[K.length - 1].t > R[n] + 1e-3)));
export const FLIGHTS: Key[][] = [...STAGED, ...ORDER.filter((n) => !DONE.has(n)).map(idle)].sort((a, b) => a[0].t - b[0].t);
const herm = (a: number[], b: number[], ma: number[], mb: number[], u: number, h: number) => {
  const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return a.map((_, i) => h00 * a[i] + h10 * h * ma[i] + h01 * b[i] + h11 * h * mb[i]); };
const vec = (k: Key) => [...k.p, ...k.l, k.fov, k.roll];
/** tangents: Catmull-Rom (one-sided at the ends: the drone is already moving when the shot cuts in) */
const tan = (K: Key[], i: number) => { const a = K[Math.max(0, i - 1)], b = K[Math.min(K.length - 1, i + 1)], va = vec(a), vb = vec(b);
  return va.map((x, j) => (vb[j] - x) / Math.max(1e-3, b.t - a.t)); };
const PT_DOF = 0;   // no lens blur: the user wants everything sharp
/** PUNCH-INS (the user: "you can add jumps on camera but make it smooth"): on a big word the drone jumps 15% of the way to what it
 * looks at and zooms 10% in 0.2 s, on a smootherstep (C2: no snap, no shake). It holds to the cut; when the next shot is the same
 * flight (no cut) it eases back out in 0.4 s before that shot starts, so there is never a hidden jump. Times = the word (staging s). */
const PUNCH: [string, number][] = [['b_burn', 8.62], ['d_again', 19.72], ['c_dog', 14.3], ['h_lawn', 42.82], ['i_park', 47.4], ['k_face', 60.6], ['l_walmart', 67.05], ['o_useless', 79.69], ['r_calories', 94.57], ['u_wait', 108.6], ['y_say', 121.9], ['y_diet', 124.73], ['z_told', 128.7]];
const PK = 0.15, PZ = 0.9, PIN = 0.2, POUT = 0.4;
const S5 = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
const shotEnd = (n: string) => { const i = ORDER.indexOf(n); return i + 1 < ORDER.length ? R[ORDER[i + 1]] : TOTAL / 30; };
const punchAt = (t: number) => { for (const [n, tp] of PUNCH) { const end = shotEnd(n); if (t < tp || t >= end) continue;
  const shared = end < TOTAL / 30 && !FLIGHTS.some((k) => Math.abs(k[0].t - end) < 1e-6);
  return S5((t - tp) / PIN) * (shared ? 1 - S5((t - (end - POUT)) / POUT) : 1); } return 0; };
const pathAt = (t: number) => {
  let fi = 0; while (fi + 1 < FLIGHTS.length && FLIGHTS[fi + 1][0].t <= t) fi++;
  const K = FLIGHTS[fi]; t = Math.min(Math.max(t, K[0].t), K[K.length - 1].t);
  let i = 0; while (i + 1 < K.length - 1 && K[i + 1].t <= t) i++;
  const A = K[i], B = K[i + 1], h = B.t - A.t, v = herm(vec(A), vec(B), tan(K, i), tan(K, i + 1), (t - A.t) / h, h);
  return {p: [v[0], v[1], v[2]] as V3, l: [v[3], v[4], v[5]] as V3, fov: v[6], roll: v[7], dof: PT_DOF};
};
export const CAMPATH = (t: number) => { const c = pathAt(t), e = punchAt(t); if (!e) return c;
  return {...c, p: c.p.map((x, i) => x + PK * e * (c.l[i] - x)) as V3, fov: c.fov * (1 - (1 - PZ) * e)}; };

