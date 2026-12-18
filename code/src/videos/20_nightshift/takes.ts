// 20 NIGHT SHIFT - the camera: drone flights (the approved fly-example style). Each FLIGHT is one continuous move (Hermite through world keys);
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
const TW = (x: number, y: number, z: number): V3 => [4120 + x, y, z];   // the town bedroom
const K3 = (x: number, y: number, z: number): V3 => [3000 + x, y, z];   // the kitchen
const LR = (x: number, y: number, z: number): V3 => [4000 + x, y, z];   // Leo's room
const GR = (x: number, y: number, z: number): V3 => [4040 + x, y, z];   // Gran's room
const OF = (x: number, y: number, z: number): V3 => [4080 + x, y, z];   // the rental office
const SC = (x: number, y: number, z: number): V3 => [3200 + x, y, z];   // the school
const ST = (x: number, y: number, z: number): V3 => [4160 + x, y, z];   // the stairs
export const FLIGHTS: Key[][] = [
  // a_town "In this town, you can rent out your body while you sleep." - in over the night roofs of Calle Sol, glowing renters drifting down into the windows
  fl('a_town', [[0, [34, 26, -3], [-30, 6, 4], 52, 0], [0.5, [6, 13, 0.5], [-40, 6, 6], 50, 0], [1, [-24, 6.5, 2.5], [-36, 8.5, 12], 46, 0]]),
  // a_pay "Everyone does it. It pays great." - morning: he sits up, the cash on the nightstand, he fans it out
  fl('a_pay', [[0, TW(1.75, 1.85, 2.05), TW(-1.0, 0.85, -1.2), 60, 0], [1, TW(1.2, 1.65, 1.5), TW(-0.95, 0.95, -1.1), 56, 0]]),
  // a_bed + a_out "You go to bed, someone else takes your body out for the night," - down from the ceiling corner onto the bed: the renter sinks in
  fl2('a_bed', 'a_out', [[0, TW(1.6, 2.35, 1.95), TW(-0.65, 0.6, -0.9), 54, 0], [0.55, TW(1.35, 2.0, 1.75), TW(-0.7, 0.8, -0.85), 54, 0], [1, TW(1.15, 1.65, 1.55), TW(-0.75, 1.05, -0.85), 54, 0]]),
  // a_back "and you get it back in the morning." - sunlight; the renter floats up and out, he wakes and stretches
  fl('a_back', [[0, TW(1.6, 1.8, 2.0), TW(-1.0, 1.1, -0.8), 60, 0], [1, TW(1.15, 1.65, 1.5), TW(-0.95, 1.05, -0.8), 56, 0]]),
  // b_dad "Dad woke up with a mustache he didn't grow." - in to Dad's face and the handlebar
  fl('b_dad', [[0, K3(0.9, 1.75, 2.9), K3(-0.25, 1.4, 0.6), 46, 0], [0.6, K3(0.45, 1.66, 2.45), K3(-0.2, 1.45, 0.7), 44, 0], [1, K3(0.3, 1.64, 2.25), K3(-0.2, 1.47, 0.72), 42, 0]]),
  // b_mom "Mom woke up speaking French." - across the island to Mom with the baguette; Dad in profile on the right
  fl('b_mom', [[0, K3(0.25, 1.8, 2.3), K3(0.0, 1.3, -1.8), 52, 0], [1, K3(-0.05, 1.75, 1.85), K3(-0.05, 1.35, -1.8), 50, 0]]),
  // b_neighbor "Our neighbor woke up married." - morning quay: low over the canal coping in to the tux, the bride, the ring, confetti
  fl('b_neighbor', [[0, [-32.4, 2.5, -3.6], [-36.3, 1.3, -10.8], 46, 0], [1, [-34.4, 1.9, -6.9], [-36.25, 1.38, -10.8], 42, 0]]),
  // b_rule + b_ask "There's only one rule. You never ask who rented you." - into the office: the RULE #1 plaque, then the clerk wagging a finger
  fl2('b_rule', 'b_ask', [[0, OF(2.3, 1.75, 2.6), OF(2.3, 1.75, -2.95), 48, 0], [0.38, OF(1.9, 1.7, 0.9), OF(2.0, 1.72, -2.95), 46, 0], [1, OF(1.45, 1.95, 2.45), OF(0.62, 1.35, -1.2), 54, 0]]),
  // c_me + c_grass "Except I had to know. Because every morning, I wake up with grass in my hair." - in to Leo sitting up in bed
  fl2('c_me', 'c_grass', [[0, LR(0.4, 1.55, 1.2), LR(-1.75, 1.15, -0.85), 52, 0], [0.4, LR(0.05, 1.5, 0.95), LR(-1.75, 1.15, -0.85), 50, 0], [1, LR(-0.45, 1.48, 0.55), LR(-1.75, 1.2, -0.85), 48, 0]]),
  // c_shoes "My shoes are worn out." - low, in to the sneaker he holds up
  fl('c_shoes', [[0, LR(0.55, 0.8, 1.35), LR(-0.85, 0.42, -0.25), 58, 0], [1, LR(0.25, 0.7, 1.05), LR(-0.8, 0.38, -0.2), 54, 0]]),
  // c_legs "My legs hurt." - tracking beside him as he limps
  fl('c_legs', [[0, LR(0.35, 1.2, 2.05), LR(-0.75, 0.72, 0.35), 64, 0], [1, LR(0.65, 1.15, 2.0), LR(-0.3, 0.72, 0.35), 64, 0]]),
  // c_worm "And I can do the worm. Perfectly." - low along the rug beside the worm
  fl('c_worm', [[0, LR(0.55, 1.25, 2.1), LR(0.3, 0.3, -0.9), 56, 0], [0.75, LR(0.6, 1.15, 2.05), LR(0.3, 0.3, -0.1), 54, 0], [1, LR(0.6, 1.1, 2.0), LR(0.3, 0.4, 0.3), 52, 0]]),
  // c_dance + c_clap "I can't dance. I can't even clap on the beat." - in front of him, slowly closer
  fl2('c_dance', 'c_clap', [[0, LR(0.6, 1.2, 2.12), LR(0.3, 0.82, 0.4), 66, 0], [1, LR(0.5, 1.2, 2.05), LR(0.3, 0.9, 0.4), 58, 0]]),
  // d_school "But at school, everyone was talking about a legend." - over the desks to the kids crowding a phone
  fl('d_school', [[0, SC(0.4, 2.2, 2.6), SC(2.2, 1.0, -1.4), 54, 0], [0.5, SC(1.3, 1.9, 1.5), SC(2.2, 1.05, -1.4), 50, 0], [1, SC(1.9, 1.7, 0.55), SC(2.2, 1.1, -1.45), 48, 0]]),
  // d_legend "Night Leo." - over the holder's shoulder down into the clip on the phone
  fl('d_legend', [[0, SC(2.32, 2.3, -0.94), SC(2.22, 1.06, -0.88), 34, 0], [1, SC(2.28, 1.9, -0.90), SC(2.22, 1.06, -0.87), 24, 0]]),
  // d_battle "He shows up at 3 A.M., wins every dance battle in town," - the night plaza: down over the crowd to the stage
  fl('d_battle', [[0, [9, 12, -16], [0, 2, -41], 50, 0], [0.5, [4.2, 5.8, -27.5], [0.3, 2.0, -40.8], 46, 0], [1, [1.8, 2.7, -34.2], [0, 1.9, -40.4], 44, 0]]),
  // d_vanish "and vanishes before sunrise." - dawn: from the crowd, he bows, snaps - gone; the shades drop to the stage
  fl('d_vanish', [[0, [-2.2, 4.6, -29.8], [0, 1.9, -40.4], 40, 0], [1, [-1.5, 4.2, -31.8], [0, 1.7, -40.4], 38, 0]]),
  // d_like "He looks exactly like me." - past the kids, who turn, to Leo in the doorway
  fl('d_like', [[0, SC(3.4, 1.75, -2.9), SC(-2.5, 1.2, -1.0), 50, 0], [1, SC(2.9, 1.65, -2.75), SC(-2.5, 1.25, -1.0), 40, 0]]),
  // e_cam "So I hid a camera in my room." - night, the lamp on: in to the camcorder on the shelf, REC blinking
  fl('e_cam', [[0, LR(0.2, 1.6, 1.55), LR(2.0, 1.3, -0.05), 52, 0], [0.6, LR(1.2, 1.5, 0.75), LR(2.12, 1.4, -0.05), 42, 0], [1, LR(1.6, 1.47, 0.38), LR(2.15, 1.43, -0.05), 36, 0]]),
  // e_two .. e_window: the camcorder's eye (night vision): a slow zoom per clip, jump cuts between them
  fl('e_two', [[0, LR(2.02, 1.46, -0.05), LR(-1.75, 0.75, -1.1), 36, 0], [1, LR(2.02, 1.46, -0.05), LR(-1.75, 0.75, -1.1), 32, 0]]),
  fl('e_sit', [[0, LR(2.02, 1.46, -0.05), LR(-1.75, 0.95, -0.95), 38, 0], [1, LR(2.02, 1.46, -0.05), LR(-1.75, 1.1, -0.88), 33, 0]]),
  fl('e_shades', [[0, LR(2.02, 1.46, -0.05), LR(-1.75, 1.18, -0.85), 32, 0], [1, LR(2.02, 1.46, -0.05), LR(-1.75, 1.25, -0.85), 26, 0]]),
  fl('e_stretch', [[0, LR(2.02, 1.46, -0.05), LR(-1.0, 1.0, -0.35), 62, 0], [1, LR(2.02, 1.46, -0.05), LR(-1.0, 1.05, -0.35), 58, 0]]),
  fl('e_window', [[0, LR(2.02, 1.46, -0.05), LR(-0.7, 1.0, -0.55), 60, 0], [0.45, LR(2.02, 1.46, -0.05), LR(0.25, 1.15, -1.35), 60, 0], [1, LR(2.02, 1.46, -0.05), LR(0.5, 1.3, -1.75), 58, 0]]),
  // e_flip "and backflips off the roof." - across the canal at night: up at Leo's gable, then down with him to the quay
  fl('e_flip', [[0, [-31.6, 5.2, 1.5], [-36.2, 9.8, 11.8], 50, 0], [0.3, [-32.0, 5.0, 2.0], [-36.2, 9.4, 11.5], 50, 0], [0.75, [-32.6, 3.2, 2.8], [-36.2, 2.4, 9.9], 50, 0], [1, [-33.0, 2.6, 3.3], [-36.2, 1.3, 9.3], 50, 0]]),
  // e_stairs "I've never done a backflip. I'm scared of stairs." - from down the stairs up at him, clinging to the rail
  fl('e_stairs', [[0, ST(0.05, -1.1, 2.35), ST(0.05, 0.85, -0.3), 54, 0], [1, ST(0.0, -0.7, 1.6), ST(0.05, 0.9, -0.3), 48, 0]]),
  // f_sneak "So I snuck into the rental office," - early morning, the office shut: low behind him as he tiptoes to its door
  fl('f_sneak', [[0, [42.0, 1.5, -7.4], [43.6, 1.1, -10.1], 52, 0], [1, [43.0, 1.55, -7.7], [46.8, 1.3, -11.2], 48, 0]]),
  // f_list + f_renter "found my name on the list, and saw the renter." - over his shoulder: the flashlight across the board, then in to row 4
  fl2('f_list', 'f_renter', [[0, OF(1.25, 1.75, -0.45), OF(-0.2, 1.7, -2.95), 54, 0], [0.5, OF(1.15, 1.8, -0.9), OF(0.1, 1.65, -2.95), 48, 0], [1, OF(1.4, 1.85, -1.35), OF(0.95, 1.6, -2.95), 40, 0]]),   // aimed right: MARGARET fits whole, with the punch-in
  // f_card "Margaret. Age 92." - between him and the board, down onto the renter card in the beam
  fl('f_card', [[0, OF(0.42, 1.5, -0.55), OF(0.33, 1.18, -1.62), 48, 0], [1, OF(0.38, 1.45, -0.75), OF(0.33, 1.18, -1.62), 42, 0]]),
  // f_gma "Grandma." - his face lit from below, jaw on the floor
  fl('f_gma', [[0, OF(0.4, 1.4, -0.95), OF(0.35, 1.28, -1.95), 46, 0], [1, OF(0.38, 1.36, -1.2), OF(0.35, 1.3, -1.95), 42, 0]]),
  // g_year "She's been wearing me every night for a year." - behind her glowing spirit as it swoops over the canal into his window
  fl('g_year', [[0, [-63, 17.5, -25], [-56, 14.5, -15], 52, 0], [0.5, [-50, 14.5, -9], [-42, 13.0, 3], 52, 0], [1, [-38.8, 12.0, 4.2], [-36.2, 10.2, 11.9], 50, 0]]),
  // g_skate "Skateboarding." - low on the quay, the board flying past the lamps toward us
  fl('g_skate', [[0, [-55.5, 0.75, 7.6], [-62, 0.7, 8.6], 50, 0], [1, [-49.5, 0.85, 7.5], [-52.5, 0.75, 8.6], 50, 0]]),
  // g_concert "Concerts." - up from inside the crowd: he surfs over the hands
  fl('g_concert', [[0, [1.8, 1.35, -29.0], [0.4, 2.4, -31.5], 56, 0], [1, [1.9, 1.3, -30.6], [0.4, 2.3, -33.4], 56, 0]]),
  // g_trophy "Forty-two dance battles." - along the cabinet of 42 cups
  fl('g_trophy', [[0, GR(1.0, 1.5, 1.6), GR(2.4, 1.25, 0.7), 50, 0], [1, GR(1.25, 1.15, -0.85), GR(2.4, 1.1, -0.75), 48, 0]]),
  // g_ask "I asked her why." - over Grandma's shoulder to Leo's open arms
  fl('g_ask', [[0, GR(-1.6, 1.6, -0.5), GR(0.45, 1.15, 0.85), 50, 0], [1, GR(-1.45, 1.55, -0.35), GR(0.45, 1.15, 0.85), 46, 0]]),
  // g_knees "She said, 'Sweetie, my knees stopped working in 1999.'" - in to Grandma in the rocker
  fl('g_knees', [[0, GR(1.05, 1.35, 0.5), GR(-0.5, 1.0, -0.2), 50, 0], [1, GR(0.6, 1.25, 0.22), GR(-0.5, 1.05, -0.2), 42, 0]]),
  // g_mad "And honestly... I couldn't be mad." - the two of them, side on: she pinches his cheek
  fl('g_mad', [[0, GR(-1.75, 1.45, 1.95), GR(0.0, 1.18, 0.38), 54, 0], [1, GR(-1.6, 1.42, 1.8), GR(-0.1, 1.18, 0.3), 50, 0]]),
  // h_final "Then the town announced the big dance final." - noon: down over the square to the stage, the banner, the mayor at the mic
  fl('h_final', [[0, [0, 17, -4], [0, 4, -42], 50, 0], [0.5, [1.5, 10, -16], [0.5, 3.2, -42], 48, 0], [1, [3.2, 4.6, -28.5], [1.2, 3.0, -41.5], 46, 0]]),
  // h_noon "At noon. In the daytime." - up the tower to the clock at twelve
  fl('h_noon', [[0, [4, 4.5, -31], [1, 14, -50], 46, 0], [1, [2.5, 6.5, -34], [0, 25, -56.7], 34, 0]]),
  // h_awake "When I'm awake." - Leo on the stage, wide-eyed
  fl('h_awake', [[0, [0.7, 2.55, -37.4], [0, 2.3, -40.2], 40, 0], [1, [0.4, 2.45, -38.2], [0, 2.32, -40.2], 34, 0]]),
  // h_crowd "Everyone came to see Night Leo." - behind him on the stage: the whole town, the signs
  fl('h_crowd', [[0, [-1.2, 3.0, -42.6], [0.5, 1.6, -26], 54, 0], [1, [1.0, 4.6, -43.4], [0, 1.4, -26], 54, 0]]),
  // h_music "The music started." - the speaker thumping, over to Leo
  fl('h_music', [[0, [5.0, 3.0, -35.0], [0.5, 2.0, -40.2], 50, 0], [1, [3.4, 2.8, -35.6], [0.3, 1.9, -40.2], 44, 0]]),
  // h_move + h_fall "I did one move. I fell over."
  fl2('h_move', 'h_fall', [[0, [2.3, 2.6, -35.9], [0, 1.9, -40.2], 46, 0], [0.6, [1.6, 2.3, -36.6], [-0.3, 1.6, -40.2], 46, 0], [1, [1.0, 2.0, -37.4], [-0.6, 1.25, -40.2], 46, 0]]),
  // h_laugh "The whole town laughed." - from behind him on the floor out to the laughing crowd
  fl('h_laugh', [[0, [1.4, 1.9, -42.0], [-0.3, 1.5, -32], 52, 0], [1, [1.0, 2.4, -41.6], [-0.3, 1.5, -32], 50, 0]]),
  // h_idea "So I did the only thing I could." - his face on the floor, the idea
  fl('h_idea', [[0, [-0.3, 1.75, -37.9], [-0.9, 1.2, -40.2], 44, 0], [1, [-0.5, 1.65, -38.3], [-1.0, 1.2, -40.2], 42, 0]]),
  // h_lay "I lay down on the stage..." - from above the front of the stage
  fl('h_lay', [[0, [0.8, 4.4, -36.2], [0, 1.1, -40.6], 50, 0], [1, [0.4, 3.8, -37.2], [0, 1.1, -40.7], 46, 0]]),
  // h_asleep "and fell asleep." - down onto his face
  fl('h_asleep', [[0, [0.25, 2.1, -40.3], [0, 1.15, -40.95], 40, 0], [1, [0.15, 1.85, -40.45], [0, 1.15, -40.95], 36, 0]]),
  // i_in "I felt Grandma come in." - wide from the side: her spirit rises out of her lawn chair and arcs into him
  fl('i_in', [[0, [-8.5, 3.4, -32.5], [-1.8, 2.0, -38.6], 50, 0], [1, [-6.8, 3.0, -34.0], [-0.8, 1.6, -39.8], 48, 0]]),
  // i_worm "She did the worm." - low at the stage edge, the worm coming at us
  fl('i_worm', [[0, [0.6, 1.85, -37.6], [0, 1.2, -41.8], 46, 0], [1, [0.5, 1.75, -38.0], [0, 1.2, -41.2], 44, 0]]),
  // i_flip "A backflip. The splits."
  fl('i_flip', [[0, [2.4, 2.3, -36.4], [0, 1.7, -40.4], 48, 0], [1, [2.0, 2.1, -36.9], [0, 1.5, -40.4], 46, 0]]),
  // i_crack "Something cracked."
  fl('i_crack', [[0, [1.0, 1.75, -38.2], [0, 1.35, -40.4], 44, 0], [1, [0.6, 1.6, -38.9], [0, 1.3, -40.4], 40, 0]]),
  // i_hers "It wasn't hers." - Grandma asleep in her lawn chair, smiling
  fl('i_hers', [[0, [-3.95, 1.6, -37.7], [-3.6, 0.95, -36.4], 44, 0], [1, [-3.85, 1.45, -37.4], [-3.6, 0.98, -36.4], 40, 0]]),
  // i_won "We won." - the cup
  fl('i_won', [[0, [2.4, 2.6, -36.2], [0.4, 2.0, -40.3], 46, 0], [1, [2.0, 2.5, -36.6], [0.3, 2.3, -40.3], 46, 0]]),
  // i_cheer "The whole town screamed my name." - up and back over the crowd
  fl('i_cheer', [[0, [1.0, 3.0, -36.5], [0, 2.4, -40.3], 46, 0], [0.5, [0.6, 6.0, -30], [0, 2.4, -40.3], 46, 0], [1, [0, 10, -21], [0, 2.4, -40.3], 44, 0]]),
  // j_turn .. j_sky (face): "Then she turned to the camera, with my face, and winked. 'Tomorrow... we skydive.'"
  fl2('j_turn', 'j_sky', [[0, [1.6, 2.6, -37.6], [0, 2.25, -40.2], 40, 0], [0.3, [0.95, 2.36, -38.5], [0, 2.3, -40.2], 34, 0], [0.5, [0.8, 2.36, -38.8], [0, 2.33, -40.2], 31, 0], [0.771, [0.7, 2.36, -39.0], [0, 2.34, -40.2], 28, 0]]),
  // j_sky (from 92.3): out of the plane, high over Slumberg
  [{t: 92.3, p: [-30, 99, -12], l: [-33, 93, -19.8], fov: 50, roll: 0}, {t: 93.1, p: [-23.5, 94, -12], l: [-26.5, 86.5, -19.7], fov: 50, roll: 0}, {t: TOTAL / 30, p: [-16, 88, -12], l: [-20, 79, -19.5], fov: 52, roll: 0}],
];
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
const PUNCH: [string, number][] = [['b_neighbor', 12.70], ['f_renter', 49.70], ['h_fall', 72.51], ['i_won', 84.57], ['j_wink', 89.55]];   // c_worm, i_crack: tried, the punch lost the face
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
