// 16 THE GLASS TOWN - the camera: drone flights in the approved fly-example style. Each FLIGHT is one continuous move
// (time-scaled Hermite through world keys); a new flight starts with a hard cut. TAKES only name the beats.
import {X} from '../../engine/look/look';
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_START, OLD_TOTAL as TOTAL} from './timeline';
/** v2: flights switch on the exact cut frame (SHOT_START), like the sets do; SHOT_REAL could be up to 1/30 s earlier and the new camera
 *  showed the old set for a frame or two at every cut (ghost flashes) */
const R: Record<string, number> = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30]));
import {kAt} from '../../engine/kits/glasstown/home';
import {SKATE, CRACK, OKA_CRACK, EYE, ME_WALK, OKA_AT, PIP_FROM, PIP_TO, KNOCKS} from './places';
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
/** the end of a shot's flight (the next shot's start + 0.3 s overlap) */
const endOf = (n: string) => { const i = ORDER.indexOf(n); return i + 1 < ORDER.length ? R[ORDER[i + 1]] + 0.3 : TOTAL / 30; };   // v2: the last flight runs to the end
/** keys at fractions u of the shot: [u, p, l, fov, roll] */
const fl = (n: string, ks: [number, V3, V3, number, number][]): Key[] => ks.map(([u, p, l, fov, roll]) => ({t: R[n] + u * (endOf(n) - R[n]), p, l, fov, roll}));
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const FLIGHTS: Key[][] = [
  // a_town "In this town, the ground is made of glass." - high over Main Street, gliding in and down: the sea shows through the street
  fl('a_town', [[0, [-74, 46, -12], [8, -14, 1], 50, 0], [1, [-46, 28, -8], [22, -16, 0.5], 48, 0]]),
  // a_huge "And something huge swims under it." - low over the glass road, looking down: Old Gray's back slides in under the street
  fl('a_huge', [[0, [-36, 15, -3], [4, -12, 1], 50, 0], [1, [-29, 12.5, -2.5], [11, -13, 1], 50, 0]]),
  // a_stop "Yesterday... it stopped swimming." - the dark town, high over the school: the huge shape lies still under it
  fl('a_stop', [[0, [-92, 34, -38], [-56, -10, 8], 44, 0], [1, [-80, 24, -30], [-54, -12, 8], 42, 0]]),
  // b_see "Everything here is see-through." - along the south sidewalk, tilting down through the glass
  fl('b_see', [[0, [18, 3.4, -9.5], [32, -2, -3], 46, 0], [1, [30, 2.4, -8.6], [44, -6, -2.6], 48, 0]]),
  // b_cereal "You can watch fish swim under your cereal." - Pip at the kitchen table, tilt down past the bowl to the glass floor
  fl('b_cereal', [[0, kAt(0.75, 1.45, 1.75), kAt(-0.05, 0.95, -0.45), 44, 0], [0.35, kAt(0.8, 1.6, 1.8), kAt(0.0, 0.7, -0.35), 44, 0], [1, kAt(1.0, 2.0, 1.85), kAt(1.15, -1.5, 0.8), 50, 0]]),
  // b_skate "Kids skate to school over jellyfish the size of cars." - trucking with the skaters, low over the road
  fl('b_skate', [[0, [SKATE.x0 - 3.6, 2.4, -3.75], [SKATE.x0 - 0.2, -1.5, 0.0], 54, 0], [1, [SKATE.x0 + SKATE.v * (endOf('b_skate') - R.b_skate) - 3.6, 2.6, -3.75], [SKATE.x0 + SKATE.v * (endOf('b_skate') - R.b_skate) - 0.2, -1.7, 0.0], 54, 0]]),
  // ---------------------------------------------------------------- c: Okafor and the rules
  // c_okafor "Mr. Okafor, the glass man, fixes cracks with a tiny torch." - low on the sidewalk, pushing in to the torch on the crack
  fl('c_okafor', [[0, [OKA_CRACK[0] - 3.4, 1.15, OKA_CRACK[2] - 2.9], [OKA_CRACK[0] + 0.4, 0.15, OKA_CRACK[2]], 46, 0], [1, [OKA_CRACK[0] - 1.35, 0.55, OKA_CRACK[2] - 1.25], [OKA_CRACK[0] + 0.15, 0.05, OKA_CRACK[2]], 42, 0]]),
  // c_important "He's the most important man in town." - low hero angle from the street, rising a little
  fl('c_important', [[0, [37.2, 0.45, 2.6], [38.6, 1.45, 6.2], 46, 0], [1, [39.9, 0.7, 2.4], [38.6, 1.55, 6.2], 44, 0]]),
  // c_heavy "Nothing heavy ever touches the street." - gliding low down the empty glass road, people only on the sidewalks
  fl('c_heavy', [[0, [70, 1.6, 0.4], [110, -0.6, 0.0], 50, 0], [1, [79, 1.9, 0.3], [119, -0.6, 0.0], 50, 0]]),
  // c_bowl "No bowling." - a boy with a bowling ball, his dad says no
  fl('c_bowl', [[0, [50.4, 1.05, -6.7], [52.3, 0.8, -9.3], 42, 0], [1, [50.8, 1.1, -6.9], [52.3, 0.8, -9.3], 40, 0]]),
  // c_jump "No jumping." - Mom catches a girl mid-hop
  fl('c_jump', [[0, [24.5, 1.15, -6.6], [26.1, 0.95, -9.4], 42, 0], [1, [24.8, 1.1, -6.8], [26.1, 0.85, -9.4], 40, 0]]),
  // c_birthday "Not even on your birthday." - a very still birthday party, arcing round the table
  fl('c_birthday', [[0, [10.4, 1.55, -5.7], [13, 0.95, -9.6], 46, 0], [1, [15.5, 1.6, -5.8], [13, 0.95, -9.6], 46, 0]]),
  // ---------------------------------------------------------------- d: every day at noon
  // d_noon "And every day at noon, Old Gray swims by." - high over the west end: the huge shape slides in under the town
  fl('d_noon', [[0, [-60, 78, -100], [-150, -18, 0], 44, 0], [1, [-70, 70, -92], [-120, -18, 0], 44, 0]]),
  // d_dark "The whole town goes dark for eight seconds..." - down Main Street at eye height as the light goes
  fl('d_dark', [[0, [-24, 2.2, 1.6], [-62, 0.6, -0.6], 48, 0], [1, [-27.5, 2.0, 1.5], [-64, 0.4, -0.6], 48, 0]]),
  // d_stops "and everybody stops." - the crowd on the north sidewalk stops and looks down
  fl('d_stops', [[0, [-46.6, 1.55, 1.3], [-50.5, 1.0, 5.3], 46, 0], [1, [-47.4, 1.5, 1.4], [-51, 0.9, 5.3], 46, 0]]),
  // d_lu "Grandma Lu puts her ear to the glass and whispers:" - low over her yard, pushing in
  fl('d_lu', [[0, [-11.0, 1.2, -6.9], [-12.9, 0.2, -9.0], 46, 0], [1, [-11.6, 0.75, -7.6], [-12.6, 0.18, -9.0], 42, 0]]),
  // d_hush "Hush. It's listening." - right at her face on the glass
  fl('d_hush', [[0, [-12.2, 0.4, -8.15], [-12.45, 0.18, -8.95], 40, 0], [1, [-12.3, 0.32, -8.35], [-12.45, 0.18, -8.95], 34, 0]]),
  // ---------------------------------------------------------------- e: Pip waves at it every night
  fl('e_pip', [[0, kAt(-1.5, 1.75, 1.6), kAt(-1.2, 0.1, -1.3), 46, 0], [1, kAt(-1.35, 1.3, 0.95), kAt(-1.15, 0.1, -1.3), 44, 0]]),
  fl('e_wave', [[0, kAt(-0.6, 1.4, 0.6), kAt(-1.0, 0.1, -1.25), 46, 0], [1, kAt(-0.7, 1.25, 0.4), kAt(-1.0, 0.1, -1.25), 44, 0]]),
  // e_friend "Pip thinks Old Gray is his friend." - from under the floor: Pip's smiling face on the glass
  fl('e_friend', [[0, kAt(0.2, -1.5, -1.2), kAt(-0.45, 0.1, -1.25), 46, 0], [1, kAt(0.1, -1.25, -1.15), kAt(-0.45, 0.1, -1.25), 42, 0]]),
  // e_scary "I think it's the scariest thing in the world." - my face, then tilt down through the floor into the dark
  fl('e_scary', [[0, kAt(-1.9, 1.45, -0.1), kAt(-2.3, 1.4, 1.5), 44, 0], [0.4, kAt(-1.9, 1.5, -0.05), kAt(-2.25, 1.2, 1.3), 44, 0], [1, kAt(-1.8, 1.9, 0.1), kAt(-1.6, -9, -0.8), 50, 0]]),
  // ---------------------------------------------------------------- f: yesterday at noon
  fl('f_noon', [[0, [-30, 58, -82], [-140, -18, -10], 44, 0], [1, [-40, 52, -78], [-140, -18, -10], 44, 0]]),
  fl('f_stayed', [[0, [-44.2, 1.5, 1.4], [-49.5, 1.15, 5.3], 46, 0], [1, [-45.0, 1.45, 1.35], [-50.0, 1.05, 5.3], 46, 0]]),
  // f_stopped "Old Gray had stopped." - straight down through the road onto his back
  fl('f_stopped', [[0, [-38, -15, 16], [-66, -20, -4], 50, 0], [1, [-41, -15.5, 13], [-66, -20, -4], 48, 0]]),
  fl('f_school', [[0, [-84, 28, -32], [-55, -6, 8], 44, 0], [1, [-78, 24, -28], [-55, -7, 8], 44, 0]]),
  // f_hum "Then the glass started to hum." - me and Pip on the sidewalk, hands over our ears (the camera trembles)
  fl('f_hum', [[0, [-62.5, 1.2, 1.9], [-64.3, 0.95, 5.2], 48, 0], [1, [-62.7, 1.1, 2.2], [-64.3, 0.95, 5.2], 46, 0]]),
  // f_cracks "And cracks, thin as hair, crept across Main Street." - low over the road as the cracks run
  fl('f_cracks', [[0, [CRACK[0] + 5.5, 1.5, CRACK[2] + 3.6], [CRACK[0], 0, CRACK[2]], 50, 0], [1, [CRACK[0] - 3.5, 2.4, CRACK[2] - 4.8], [CRACK[0] - 0.5, 0, CRACK[2] + 0.5], 52, 0]]),
  fl('f_parents', [[0, [-36.2, 1.7, -2.8], [-43, 0.9, 2.6], 46, 0], [1, [-36.6, 1.65, -3.2], [-43.5, 0.9, 3.2], 46, 0]]),
  fl('f_said', [[0, [-49.6, 1.55, 2.4], [-51.6, 1.45, 5.3], 44, 0], [1, [-46.6, 1.55, 2.4], [-48.6, 1.45, 5.3], 44, 0]]),
  fl('f_hungry', [[0, [-48.4, 1.15, 4.5], [-47.5, 1.1, 5.2], 40, 0], [1, [-48.35, 1.15, 4.65], [-47.5, 1.1, 5.2], 36, 0]]),
  // ---------------------------------------------------------------- g: Okafor at the crack
  fl('g_okafor', [[0, [-61.4, 0.7, -0.2], [OKA_AT[0], 1.2, OKA_AT[2]], 46, 0], [1, [-61.0, 0.8, 0.1], [OKA_AT[0], 1.25, OKA_AT[2]], 42, 0]]),
  fl('g_strange', [[0, [OKA_AT[0] - 1.35, 1.55, OKA_AT[2] - 0.55], [OKA_AT[0], 1.6, OKA_AT[2]], 40, 0], [1, [OKA_AT[0] - 1.2, 1.55, OKA_AT[2] - 0.45], [OKA_AT[0], 1.6, OKA_AT[2]], 37, 0]]),
  fl('g_below', [[0, [OKA_AT[0] + 1.6, 1.8, OKA_AT[2] - 2.0], [OKA_AT[0] - 0.4, 1.1, OKA_AT[2] - 0.4], 46, 0], [1, [OKA_AT[0] + 1.3, 2.1, OKA_AT[2] - 2.2], [CRACK[0] + 0.6, 0, CRACK[2] + 0.3], 50, 0]]),
  // ---------------------------------------------------------------- h: Pip, the split, Old Gray rises
  fl('h_pip', [[0, [-64.5, 1.1, 1.0], [-60.4, 0.6, 5.0], 46, 0], [1, [-64.8, 1.0, -1.8], [PIP_TO[0], 0.5, PIP_TO[2]], 46, 0]]),
  fl('h_crack', [[0, [PIP_TO[0] + 1.0, 0.45, PIP_TO[2] + 1.45], [PIP_TO[0] - 0.05, 0.1, PIP_TO[2]], 44, 0], [1, [PIP_TO[0] + 0.85, 0.4, PIP_TO[2] + 1.2], [PIP_TO[0] - 0.05, 0.08, PIP_TO[2]], 42, 0]]),
  fl('h_split', [[0, [PIP_TO[0] + 2.0, 1.35, PIP_TO[2] + 2.2], [PIP_TO[0], 0.55, PIP_TO[2]], 46, 0], [1, [PIP_TO[0] + 3.4, 2.2, PIP_TO[2] + 3.2], [PIP_TO[0], 0.3, PIP_TO[2]], 50, 0]]),
  // h_rose "And Old Gray rose." - high, straight down past Pip: the huge back comes up out of the dark
  fl('h_rose', [[0, [PIP_TO[0] + 1.6, 7.5, PIP_TO[2] + 3.2], [PIP_TO[0] - 0.5, -15, PIP_TO[2] - 0.5], 50, 0], [1, [PIP_TO[0] + 1.4, 6.2, PIP_TO[2] + 2.8], [PIP_TO[0] - 0.5, -15, PIP_TO[2] - 0.5], 50, 0]]),
  // h_up "Straight up at my brother." - under the glass, looking up: Pip's small shape on the floor above, the head rising beneath us
  fl('h_up', [[0, [PIP_TO[0] + 13, -4.2, PIP_TO[2] + 9.5], [PIP_TO[0], -0.4, PIP_TO[2]], 50, 0], [1, [PIP_TO[0] + 11, -3.4, PIP_TO[2] + 8.2], [PIP_TO[0], -0.4, PIP_TO[2]], 48, 0]]),
  fl('h_scream', [[0, [ME_WALK[0] + 1.05, 1.45, ME_WALK[2] - 2.6], [ME_WALK[0], 1.4, ME_WALK[2]], 42, 0], [1, [ME_WALK[0] + 0.85, 1.45, ME_WALK[2] - 2.2], [ME_WALK[0], 1.4, ME_WALK[2]], 38, 0]]),
  // h_mouth "But it didn't open its mouth." - in front of the huge closed mouth, under the town
  fl('h_mouth', [[0, [-6, -16.5, -34], [-30, -19, -24], 48, 0], [1, [-9, -16, -31], [-30, -18.5, -24], 46, 0]]),
  // h_pressed "It pressed its whole body against the glass..." - high: the whole town on its glowing back
  fl('h_pressed', [[0, [-150, 80, -125], [-110, -10, -20], 46, 0], [1, [-140, 74, -118], [-105, -10, -20], 46, 0]]),
  fl('h_held', [[0, [PIP_TO[0] + 1.9, 2.7, PIP_TO[2] + 2.3], [PIP_TO[0] - 0.4, -4, PIP_TO[2] - 0.3], 48, 0], [1, [PIP_TO[0] + 1.6, 2.3, PIP_TO[2] + 2.0], [PIP_TO[0] - 0.4, -4, PIP_TO[2] - 0.3], 46, 0]]),
  fl('h_stopped', [[0, [CRACK[0] + 4.6, 0.62, CRACK[2] - 2.0], [CRACK[0] - 0.4, 0.04, CRACK[2] + 0.3], 50, 0], [1, [CRACK[0] + 4.2, 0.58, CRACK[2] - 1.7], [CRACK[0] - 0.4, 0.04, CRACK[2] + 0.3], 48, 0]]),
  // ---------------------------------------------------------------- i: the heartbeat, the eye
  fl('i_ear', [[0, [-62.6, 0.55, 2.4], [-62.85, 0.15, 0.85], 46, 0], [1, [-62.75, 0.4, 1.9], [-62.85, 0.15, 0.85], 42, 0]]),
  fl('i_heart', [[0, [-62.55, 0.5, 2.3], [-62.85, 0.16, 0.85], 36, 0], [1, [-62.6, 0.45, 2.1], [-62.85, 0.16, 0.85], 33, 0]]),
  fl('i_slow', [[0, [-62.7, 0.45, 1.9], [-62.85, 0.15, 0.85], 42, 0], [1, [-61.2, 2.8, 3.2], [-63.0, -4, 0.3], 46, 0]]),
  // i_eye "Then an eye opened under me." - looking straight down past me: the lid rolls open
  fl('i_eye', [[0, [-62.3, 9, 7], [EYE[0], EYE[1], EYE[2]], 46, 0], [1, [-62.5, 7.5, 6], [EYE[0], EYE[1], EYE[2]], 44, 0]]),
  // i_bigger "Bigger than our house." - up high: the eye beside the houses
  fl('i_bigger', [[0, [EYE[0] + 16, 30, EYE[2] - 28], [EYE[0], EYE[1] + 3, EYE[2] + 4], 44, 0], [1, [EYE[0] + 14, 27, EYE[2] - 25], [EYE[0], EYE[1] + 3, EYE[2] + 4], 44, 0]]),
  fl('i_notme', [[0, [-60.5, 3.2, -4.5], [EYE[0], EYE[1], EYE[2]], 44, 0], [1, [-60.8, 2.8, -4.1], [EYE[0], EYE[1], EYE[2]], 40, 0]]),
  // i_up "It was looking up. Past me." - from the eye, up through the glass: me lying on it, the sky beyond
  fl('i_up', [[0, [EYE[0] + 0.4, -4.6, EYE[2] + 0.2], [EYE[0] + 1.0, 40, EYE[2] + 2.0], 54, 0], [1, [EYE[0] + 0.4, -3.6, EYE[2] + 0.2], [EYE[0] + 1.0, 40, EYE[2] + 2.0], 50, 0]]),
  // ---------------------------------------------------------------- j: Okafor was right; I looked up
  fl('j_right', [[0, [-60.4, 1.5, 1.4], [OKA_AT[0], 1.75, OKA_AT[2]], 44, 0], [1, [-60.1, 1.5, 1.6], [OKA_AT[0], 1.75, OKA_AT[2]], 42, 0]]),
  fl('j_below', [[0, [CRACK[0] + 0.8, 17, CRACK[2] + 2.0], [CRACK[0], 0, CRACK[2]], 50, 0], [1, [CRACK[0] - 0.6, 13.5, CRACK[2] + 1.2], [CRACK[0], 0, CRACK[2]], 50, 0.25]]),
  fl('j_so', [[0, [-61.3, 1.25, 3.4], [-63.2, 1.25, 1.6], 44, 0], [1, [-65.2, 1.1, 3.4], [-63.2, 1.3, 1.6], 44, 0]]),
  fl('j_looked', [[0, [-62.75, 0.95, 2.75], [-63.2, 1.45, 1.6], 42, 0], [1, [-62.85, 0.9, 2.6], [-63.2, 1.5, 1.6], 40, 0]]),
  // j_sky "The sky is made of glass too." - from behind me, tilting all the way up
  fl('j_sky', [[0, [-62.2, 1.0, 3.3], [-63.2, 1.55, 1.6], 46, 0], [0.25, [-62.3, 1.05, 3.2], [-63.0, 2.6, 1.3], 48, 0], [1, [-62.8, 1.2, 2.6], [-62.63, 10.95, 0.49], 54, 0]]),
  // j_knock "And something up there... is knocking." - looking up at the glass sky: a crack grows at each knock
  fl('j_knock', [[0, [-62.8, 1.2, 2.6], [-52, 600, -130], 54, 0], [0.45, [-62.9, 1.2, 2.4], [-52, 600, -130], 44, 0], [1, [-63.1, 1.15, 2.1], [-52, 600, -130], 50, 0]]),
  // ---- v3 ending (2026-12-13): "We spent our whole lives staring at the sea, scared of Old Gray. But Old Gray was never the monster. It stopped to tell us one thing: look up. Knock... knock... CRASH!"
  // k_sea: high over the school, looking down through the glass: the town stares at the sea, Old Gray's eye under them
  fl('k_sea', [[0, [EYE[0] + 12, 24, EYE[2] - 20], [EYE[0], EYE[1] + 3, EYE[2] + 4], 46, 0], [1, [EYE[0] + 10, 20.5, EYE[2] - 17], [EYE[0], EYE[1] + 3, EYE[2] + 4], 46, 0]]),
  // k_gray: under the glass, Old Gray pressed up against the town (huge, still)
  fl('k_gray', [[0, [-40, -14, 14], [-75, -13, -4], 50, 0], [1, [-43, -14.5, 11.5], [-75, -13, -4], 48, 0]]),
  // k_never: the eye under me, wide open
  fl('k_never', [[0, [-62.6, 7.5, 6.5], [EYE[0], EYE[1], EYE[2]], 44, 0], [1, [-62.8, 6.2, 5.6], [EYE[0], EYE[1], EYE[2]], 42, 0]]),
  // k_tell: from the eye, straight up through the water, the glass, the town... to the sky
  fl('k_tell', [[0, [EYE[0] + 0.4, -4.6, EYE[2] + 0.2], [EYE[0] + 1.0, 40, EYE[2] + 2.0], 54, 0], [1, [EYE[0] + 0.4, -3.4, EYE[2] + 0.2], [EYE[0] + 1.0, 40, EYE[2] + 2.0], 50, 0]]),
  // k_look: "look up." every head snaps up
  fl('k_look', [[0, [-62.75, 0.95, 2.75], [-63.2, 1.45, 1.6], 42, 0], [1, [-62.85, 0.9, 2.6], [-63.2, 1.5, 1.6], 40, 0]]),
  // l_knock: the sky: two knocks, then it breaks
  fl('l_knock', [[0, [-62.9, 1.2, 2.4], [-52, 600, -130], 48, 0], [0.3, [-63.0, 1.18, 2.25], [-52, 600, -130], 45, 0], [1, [-63.1, 1.15, 2.1], [-52, 600, -130], 52, 0]]),
  // l_rain: low, behind me: the town looks up at the hole, the glass comes down
  fl('l_rain', [[0, [-63.0, 0.3, 4.1], [-63.1, 8.5, -1.6], 64, 0], [1, [-63.05, 0.35, 3.6], [-63.1, 8.8, -1.8], 60, 0]]),
];
export const DEMO_END = 1e9;
const smo = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
/** camera tremble (m): the glass hums, the split, Old Gray rising, the knocks */
const shakeAt = (t: number) => {
  let k = 0;
  if (t >= R.f_hum && t < R.f_cracks + 1.2) k += 0.006 * smo((t - R.f_hum - 0.2) / 0.6) * (1 - smo((t - R.f_cracks - 0.4) / 0.8));
  if (t >= R.h_split && t < R.h_rose) k += 0.035 * Math.exp(-(t - R.h_split - 0.05) * 2.5);
  if (t >= R.h_rose && t < R.h_scream) k += 0.02 * smo((t - R.h_rose) / 0.4);
  for (const kt of KNOCKS) if (t >= kt) k += 0.05 * Math.exp(-(t - kt) * 10);
  return k;
};
const herm = (a: number[], b: number[], ma: number[], mb: number[], u: number, h: number) => {
  const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return a.map((_, i) => h00 * a[i] + h10 * h * ma[i] + h01 * b[i] + h11 * h * mb[i]); };
const vec = (k: Key) => [...k.p, ...k.l, k.fov, k.roll];
const tan = (K: Key[], i: number) => { const a = K[Math.max(0, i - 1)], b = K[Math.min(K.length - 1, i + 1)], va = vec(a), vb = vec(b);
  return va.map((x, j) => (vb[j] - x) / Math.max(1e-3, b.t - a.t)); };
export const CAMPATH = (t: number) => {
  let fi = 0; while (fi + 1 < FLIGHTS.length && FLIGHTS[fi + 1][0].t <= t) fi++;
  const K = FLIGHTS[fi]; t = Math.min(Math.max(t, K[0].t), K[K.length - 1].t);
  let i = 0; while (i + 1 < K.length - 1 && K[i + 1].t <= t) i++;
  const A = K[i], B = K[i + 1], h = B.t - A.t, v = herm(vec(A), vec(B), tan(K, i), tan(K, i + 1), (t - A.t) / h, h);
  const k = X('shake') ? shakeAt(t) : 0, sx = k * (Math.sin(t * 37.1) + 0.6 * Math.sin(t * 53.3)), sy = k * (Math.sin(t * 41.7 + 1) + 0.6 * Math.sin(t * 61.1)), sz = k * Math.sin(t * 29.3 + 2);
  return {p: [v[0] + sx, v[1] + sy, v[2] + sz] as V3, l: [v[3] + sx * 0.5, v[4] + sy * 0.5, v[5] + sz * 0.5] as V3, fov: v[6], roll: v[7] + 0.15 * k * Math.sin(t * 23.0)};
};
