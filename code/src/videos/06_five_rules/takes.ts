// 06 FIVE RULES v1 — 59 takes (75.7 s, avg 1.28 s/shot), one per beat of the voice. Autumn lake town: shop fronts z 13 face the lake (-z),
// so "from the lake" = az 180 (az 0 = camera on +z looking -z). Kitchen at ROOM_P (0,0,9). Hall behind the red door at KH (kids face +z).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {KH, BOARD, PWALL, S1, WALL_Z, CRACK, DOOR, LEO_DOOR, ICE_P, LEO4, HOME, TABLE, ROOM_P, LEO5, POSTER_T, SW, PIER, pos} from './places';
export const PROPS: Props = {};
const P = (x: number, y: number, z: number, r: number) => `pos:${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)},${r}`;
const T = (name: string, why: string, ...keys: ReturnType<typeof K>[]): Take => ({name, why, keys});
const H = (p: [number, number, number], y: number, r: number) => P(p[0], p[1] + y, p[2], r);   // a character's height above its feet
const kx = KH[0], kz = KH[2], cx = CRACK[0], cz = CRACK[2];
export const TAKES: Take[] = [
  // ---------------------------------------------------------------- HOOK
  T('h_town', 'EWS: Maple Hollow at golden hour from the lake, leaves falling', K(R.h_town, [P(0, 7, 22, 12)], 'WS', 182, 3, 24, {push: 1.05, crane: -2})),
  T('h_board', 'the town rules board by the lake: five rules', K(R.h_board, [P(BOARD[0], 1.65, BOARD[2], 1.0)], 'MS', 186, 2, 40, {push: 1.14})),
  T('h_posters', 'break one and you disappear: a board of MISSING kids (Leo is on it: clue)', K(R.h_posters, [P(PWALL[0], 1.95, PWALL[2], 1.5)], 'MS', 174, 2, 40, {push: 1.1})),
  T('h_vanish', 'a student breaks a rule and is gone in a puff of leaves', K(R.h_vanish, [P(-20, 1.0, 11.6, 1.2)], 'FS', 200, 5, 40, {push: 1.05})),
  T('h_leo', 'Leo CU, grins into the lens: I broke all five', K(R.h_leo, [P(-2, 1.62, 2.0, 0.42)], 'CU', 180, 0, 42, {push: 1.12})),
  T('h_walk', 'Leo strolls down main street as the sun goes down', K(R.h_walk, [P(-14.8, 0.95, 12.0, 1.2)], 'FS', 215, 4, 38, {push: 1.04})),
  // ---------------------------------------------------------------- RULE 1: whistle
  T('r1_street', 'RULE 1: dusk, people hurry home, lamps on', K(R.r1_street, [P(-27.5, 1.3, 11.2, 3.2)], 'WS', 205, 6, 38, {push: 1.04})),
  T('r1_sun', 'after dark: the sun sinks behind the far shore, Leo at the railing', K(R.r1_sun, [P(2, 1.6, -4, 3.2)], 'WS', 12, 4, 32, {push: 1.04})),
  T('r1_whistle', 'so I whistled: Leo CU, notes float up', K(R.r1_whistle, [H([-27, SW, 10.9], 1.58, 0.42)], 'CU', 160, 2, 42, {push: 1.1})),
  T('r1_shadows', 'the shadows of people walking slide along the shop front', K(R.r1_shadows, [P(-31.8, 1.2, WALL_Z, 2.9)], 'FS', 172, 5, 44, {push: 1.05})),
  T('r1_turn', 'the shadows stop and turn: pale eyes look at Leo', K(R.r1_turn, [P(-30.6, 1.4, WALL_Z, 2.4)], 'MS', 196, 8, 46, {push: 1.1})),
  T('r1_leo', 'Leo CU, frozen', K(R.r1_leo, [H([-27, SW, 10.9], 1.58, 0.42)], 'CU', 25, 3, 42, {push: 1.08})),
  T('r1_away', 'the shadows turn away and hurry after their people', K(R.r1_away, [P(-28.0, 1.15, WALL_Z, 3.0)], 'FS', 204, 5, 46, {push: 1.04})),
  T('r1_shrug', 'like I wasn\'t worth it: Leo shrugs', K(R.r1_shrug, [H([-27, SW, 10.9], 1.15, 0.8)], 'MS', 150, 3, 40, {push: 1.06})),
  // ---------------------------------------------------------------- RULE 2: cracks
  T('r2_crack', 'RULE 2: the biggest crack in town, leaves skitter over it', K(R.r2_crack, [P(cx, SW + 0.1, cz, 1.4)], 'MS', 200, 32, 40, {push: 1.12})),
  T('r2_kids', 'students hop over the crack, careful', K(R.r2_kids, [P(cx, 0.9, cz - 0.2, 2.6)], 'FS', 160, 6, 38, {push: 1.04})),
  T('r2_step', 'ECU: Leo\'s sneaker lands on the crack', K(R.r2_step, [P(cx - 0.5, SW + 0.25, cz, 0.55)], 'CU', 162, 5, 36, {push: 1.08})),
  T('r2_shake', 'the slab shudders under him, he steps back', K(R.r2_shake, [P(cx - 0.6, 0.9, cz, 1.3)], 'FS', 150, 5, 40, {push: 1.04})),
  T('r2_open', 'the sidewalk opens like a mouth, stone teeth', K(R.r2_open, [P(cx, 0.3, cz, 1.4)], 'FS', 135, 24, 38, {push: 1.08})),
  T('r2_sniff', 'it sniffs him', K(R.r2_sniff, [P(cx - 0.5, 0.35, cz, 1.0)], 'MS', 100, 18, 40, {push: 1.1})),
  T('r2_close', 'and closes, the leaves settle', K(R.r2_close, [P(cx - 0.4, 0.7, cz, 2.2)], 'FS', 165, 10, 38, {push: 1.04})),
  T('r2_leo', 'Leo looks down at his shoes', K(R.r2_leo, [H([cx - 2.3, SW, cz], 1.5, 0.45)], 'CU', 115, -8, 42, {push: 1.08})),
  // ---------------------------------------------------------------- RULE 3: red door
  T('r3_pier', 'RULE 3: the pier at dusk, the red door at the end', K(R.r3_pier, [P(DOOR[0], 1.3, -39.5, 3.6)], 'WS', 8, 8, 36, {push: 1.05})),
  T('r3_door', 'the red door, Leo walks up to it', K(R.r3_door, [P(DOOR[0], 1.5, DOOR[2] + 0.4, 1.9)], 'FS', 28, 4, 38, {push: 1.06})),
  T('r3_knob', 'CU: his hand on the knob, the door swings in', K(R.r3_knob, [P(36.3, 1.3, -42.5, 0.7)], 'MCU', 15, 4, 40, {push: 1.08})),
  T('r3_kids1', 'behind it: kids, standing in the dark', K(R.r3_kids1, [P(DOOR[0], 1.25, DOOR[2] - 1.3, 1.5)], 'MS', 2, 3, 36, {push: 1.1})),
  T('r3_kids2', 'hundreds of them, rows into the dark', K(R.r3_kids2, [P(kx, 1.2, kz - 3.2, 1.9)], 'MS', 0, 5, 44, {push: 1.06})),
  T('r3_still', 'just standing there: blank faces', K(R.r3_still, [P(kx, 1.25, kz - 2.6, 1.2)], 'MS', 8, 2, 40, {push: 1.08})),
  T('r3_girl', 'one little girl waves at him', K(R.r3_girl, [P(kx, 0.95, kz - 1.5, 0.75)], 'MS', 352, 4, 40, {push: 1.08})),
  T('r3_leo', 'Leo in the doorway, the dusk behind him', K(R.r3_leo, [H(LEO_DOOR, 1.45, 0.65)], 'MCU', 180, 0, 40, {push: 1.06})),
  T('r3_girl2', 'like she knew me: the girl smiles', K(R.r3_girl2, [P(kx, 1.05, kz - 1.5, 0.38)], 'CU', 4, 2, 42, {push: 1.1})),
  // ---------------------------------------------------------------- RULE 4: ice cream man
  T('r4_truck', 'RULE 4: the ice cream truck rolls down main street', K(R.r4_truck, [P(-6, 1.7, 7.6, 4.5)], 'WS', 268, 4, 36, {push: 1.04, pan: true})),
  T('r4_wheels', 'low: the truck rolls past', K(R.r4_wheels, [P(-11, 1.2, 7.6, 3.2)], 'MS', 205, 2, 30, {push: 1.04, pan: true})),
  T('r4_ground', 'everyone stares at the ground', K(R.r4_ground, [P(-17, 1.45, 11.6, 2.4)], 'MS', 245, 3, 38, {push: 1.05})),
  T('r4_pass', 'CU: a man in a suit, eyes down as the truck passes', K(R.r4_pass, [P(-19.5, 1.85, 11.6, 0.42)], 'CU', 205, -6, 42, {push: 1.08})),
  T('r4_look', 'I looked right at him: Leo looks up', K(R.r4_look, [H(LEO4, 1.58, 0.42)], 'CU', 160, 0, 42, {push: 1.1})),
  T('r4_man', 'the ice cream man, perfectly still, turns his head and smiles', K(R.r4_man, [H(ICE_P, 2.45, 0.55)], 'MCU', 4, 4, 54, {push: 1.08})),
  T('r4_talk', 'ECU: "Not you, kid. You\'re already mine."', K(R.r4_talk, [H(ICE_P, 2.58, 0.36)], 'CU', 10, 0, 44, {push: 1.14})),
  T('r4_leo', 'Leo frozen as the truck pulls away', K(R.r4_leo, [H(LEO4, 1.5, 0.6)], 'MCU', 205, 2, 40, {push: 1.05})),
  // ---------------------------------------------------------------- MOM
  T('m_house', 'that night: Leo\'s house, warm windows', K(R.m_house, [P(HOME.x, 1.5, 31.8, 1.3)], 'FS', 205, 8, 50, {push: 1.05})),
  T('m_table', 'Mom at the table, Leo waves, she doesn\'t look up', K(R.m_table, [P(ROOM_P[0] - 0.2, 1.0, ROOM_P[2] + 1.0, 0.55)], 'MS', 342, 12, 66, {push: 1.04})),
  T('m_photo', 'CU: Leo\'s photo by her plate', K(R.m_photo, [P(TABLE[0] - 0.4, TABLE[1] + 0.15, TABLE[2] - 0.12, 0.24)], 'CU', 15, 14, 40, {push: 1.1})),
  T('m_mom', 'Mom CU, sad, looking through him', K(R.m_mom, [P(ROOM_P[0] - 1.2, 1.24, ROOM_P[2] + 0.9, 0.4)], 'CU', 75, 1, 42, {push: 1.06})),
  // ---------------------------------------------------------------- RULE 5: name
  T('r5_square', 'RULE 5: the square at night, people in suits, the clock tower', K(R.r5_square, [P(0, 1.2, 18.5, 7)], 'WS', 196, 22, 32, {push: 1.05})),
  T('r5_crowd', 'the crowd walks past, formal, silent', K(R.r5_crowd, [P(2, 1.5, 21.5, 2.2)], 'MS', 150, 4, 44, {push: 1.05})),
  T('r5_stand', 'Leo walks into the middle of the square', K(R.r5_stand, [P(0, 0.9, 20.5, 4.5)], 'WS', 200, 34, 32, {push: 1.06, crane: -8})),
  T('r5_inhale', 'he fills his lungs', K(R.r5_inhale, [H(LEO5, 1.35, 0.6)], 'MCU', 180, 2, 40, {push: 1.08})),
  T('r5_name', '"My name is Leo Carter!"', K(R.r5_name, [H(LEO5, 1.6, 0.36)], 'CU', 180, -4, 42, {push: 1.16})),
  T('r5_wide', 'crane up: the crowd keeps walking', K(R.r5_wide, [P(0, 1, 21, 7)], 'WS', 200, 30, 30, {crane: 18})),
  T('r5_nobody', 'nobody turned around', K(R.r5_nobody, [P(0, 1.3, 20.5, 3.4)], 'FS', 165, 6, 36, {push: 1.05})),
  T('r5_through', 'a man walks straight through him', K(R.r5_through, [H(LEO5, 1.0, 1.4)], 'FS', 90, 4, 38, {push: 1.04})),
  T('r5_leo', 'Leo looks at his hands', K(R.r5_leo, [H(LEO5, 1.3, 0.6)], 'MS', 195, -12, 40, {push: 1.06})),
  // ---------------------------------------------------------------- TWIST
  T('t_walk', 'Leo walks home alone down main street at night', K(R.t_walk, [P(-33.8, 1.0, 11.6, 1.5)], 'FS', 200, 6, 38, {push: 1.04})),
  T('t_lamp', 'under the lamp: everyone has a shadow, Leo has none', K(R.t_lamp, [P(-35.3, 0.5, 11.6, 2.3)], 'FS', 196, 38, 34, {push: 1.04})),
  T('t_poster', 'a faded MISSING poster on the lamp post', K(R.t_poster, [P(POSTER_T[0], POSTER_T[1], POSTER_T[2], 0.48)], 'MS', 182, 0, 40, {push: 1.14})),
  T('t_1995', 'ECU: LEO CARTER — 1995. Thirty years ago.', K(R.t_1995, [P(POSTER_T[0], POSTER_T[1] - 0.12, POSTER_T[2], 0.24)], 'ECU', 180, 0, 40, {push: 1.12, ecu: true})),
  T('t_hands', 'Leo looks at his hands under the lamp', K(R.t_hands, [H([-36.8, SW, 10.1], 1.3, 0.6)], 'MCU', 160, -12, 40, {push: 1.06})),
  // ---------------------------------------------------------------- END
  T('e_pier', 'night: Leo at the end of the pier before the red door', K(R.e_pier, [P(LEO_DOOR[0], 1.4, LEO_DOOR[2], 1.5)], 'FS', 2, 4, 38, {push: 1.05})),
  T('e_look', 'Leo turns and looks into the lens: which rule did you break?', K(R.e_look, [H([LEO_DOOR[0], PIER, LEO_DOOR[2] + 0.3], 1.58, 0.42)], 'CU', 0, 0, 42, {push: 1.2})),
];
export const KICKS: Kick[] = [{t: R.r5_name + 0.95, a: 0.6, z: 0.04}, {t: R.t_1995 + 0.06, a: 0.5, z: 0.05}, {t: R.r2_open + 0.56, a: 0.4, z: 0.03}];
export const WHIPS: Whip[] = []; export const FLASHES: Flash[] = [{t: R.t_1995, a: 0.55}, {t: R.h_vanish + 0.55, a: 0.3}];
void pos; void S1; void PIER;
