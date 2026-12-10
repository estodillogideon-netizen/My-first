// 13 THE WALKING HOUSES - the camera: drone flights in the approved fly-example style (notes/reference_study.md). Each FLIGHT is one
// continuous move (time-scaled Catmull-Rom through world keys: steady speed, fast swoops, banking on turns, low tracking past legs);
// a new flight starts with a hard cut. TAKES only name the beats (the engine needs one per shot); CAMPATH is the real camera.
import * as THREE from 'three';
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import * as Q from './places';
import {houseState, type Move} from '../../engine/kits/walkhouses/gait';
import {rigOf, type HouseSpec} from '../../engine/kits/walkhouses/houses';
type V3 = [number, number, number];
export const PROPS: Props = {};
const P = (x: number, y: number, z: number, r: number) => `pos:${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)},${r}`;
const SM: Partial<Setup> = {settle: [0, 0.01], ease: 'io', track: 16, smooth: 8, dof: 0};
export const SUBJ: Record<string, (t: number) => [V3, number]> = {};
export const TAKES: Take[] = Object.keys(R).sort((a, b) => R[a] - R[b]).map((n) => ({name: n, why: 'drone path', keys: [{...SM, ...K(R[n], [P(0, 3, 6, 6)], 'WS', 180, 6, 40, {push: 1.0})}]}));
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];

// ------------------------------------------------------------------ flights
type Key = {t: number; p: V3; l: V3; fov: number; roll: number};
/** a flight can ride with a house: its keys are then in the house's body frame */
type Frame = {x: number; y: number; z: number; ry: number; rx: number; rz: number};
const ride = (spec: HouseSpec, m: Move, k = 1) => (t: number): Frame => { const s = houseState(rigOf(spec), m, t, spec.seed); return {x: s.x, y: s.y, z: s.z, ry: s.ry, rx: s.rx * k, rz: s.rz * k}; };
const g = (x: number, z: number) => Q.groundY(x, z);
/** keys per flight; a flight runs from its first key's time until the next flight starts */
export const FLIGHTS: Key[][] = [
  // a_town "In this town, the houses walk." - high over the valley at midnight, the hill + moon ahead; dive to the legs on Main St
  [{t: 0.0, p: [78, 62, -78], l: [6, 8, 60], fov: 50, roll: 5},
   {t: 1.0, p: [54, 28, -44], l: [16, 4, 10], fov: 48, roll: 9},
   {t: 1.7, p: [34, 5.0, -26], l: [16, 5.5, 1], fov: 50, roll: 4},
   {t: R.a_eaten + 0.3, p: [28, 1.4, -22], l: [15, 5.5, 0], fov: 52, roll: 1}],
  // a_eaten "And last night, every single house in town got eaten." - high over the hilltop: the houses run up into the open mouth; CRUNCH
  [{t: R.a_eaten, p: [-26, 92, 168], l: [0, 52, 218], fov: 48, roll: -4},
   {t: 3.4, p: [-24, 98, 180], l: [0, 52, 225], fov: 46, roll: -6},
   {t: Q.EAT.t, p: [-22, 101, 188], l: [0, 53, 230], fov: 44, roll: -3},
   {t: R.a_mine + 0.3, p: [-22, 101.5, 189], l: [0, 53, 231], fov: 44, roll: -2}],
  // a_mine "Except mine." - low in front of our tiny house limping alone down the empty street
  [{t: R.a_mine, p: [-4.5, 1.3, -9.0], l: [7.5, 2.6, -0.4], fov: 42, roll: 2},
   {t: R.b_stand + 0.3, p: [-1.8, 1.6, -7.4], l: [6.8, 2.8, -0.4], fov: 40, roll: 0}],
  // b_stand "Every night at midnight, they stand up on long wooden legs and walk to a new spot." - the clock strikes twelve, then down
  // to the north row of Main St rising on its legs, then low in the street as they step out and turn
  [{t: R.b_stand, p: [-16, 14.4, 5], l: [-16, 13.8, -10.7], fov: 38, roll: 0},
   {t: 6.75, p: [-15.5, 13.6, 2.5], l: [-16, 13.6, -10.7], fov: 38, roll: -2},
   {t: 7.45, p: [-4, 2.4, -3.2], l: [-14, 5, 13], fov: 50, roll: 6},
   {t: 8.5, p: [-1.5, 1.3, -4.4], l: [-12, 6.0, 12], fov: 50, roll: 2},
   {t: R.b_rule + 0.3, p: [3, 1.2, -6.5], l: [-8, 5, 6], fov: 50, roll: -3}],
  // b_rule "There's only one rule: never be outside when the houses walk," - the man on the sidewalk, the legs stomping past him
  [{t: R.b_rule, p: [-12, 1.1, -21], l: [-1, 4.2, 0], fov: 58, roll: 3},
   {t: 11.4, p: [-7, 0.9, -20], l: [0, 4.4, 0], fov: 58, roll: 1},
   {t: R.b_lost + 0.3, p: [-1, 0.9, -19], l: [-2, 4.0, -1], fov: 56, roll: -3}],
  // b_lost "or you'll never find your home again." - he is alone: rise straight up over him, dirt patches where the houses sat
  [{t: R.b_lost, p: [-2.6, 2.0, -9.0], l: [-2, 1.4, -5.6], fov: 44, roll: 0},
   {t: 14.0, p: [-2.8, 10, -14], l: [-2, 0.5, -5], fov: 46, roll: 4},
   {t: R.c_bakery + 0.4, p: [-3, 26, -26], l: [-4, 0, 2], fov: 50, roll: 7}],
  // ---------------------------------------------------------------- c: the town and its houses
  // c_bakery "The bakery always walks next to the school, so we get free donuts." - day, across Main St: kids cheer, the bakery walks in and sits
  [{t: R.c_bakery, p: [-40, 1.7, 3.5], l: [-57, 3.4, -12], fov: 46, roll: -2},
   {t: R.c_millers + 0.3, p: [-47, 1.4, -0.5], l: [-57.5, 2.6, -10.5], fov: 44, roll: 1}],
  // c_millers "The Millers' house hates the river, it shakes like a wet dog." - night, on the bank: it climbs out of the creek, shakes
  [{t: R.c_millers, p: [-19, 1.3, -69], l: [-30, 4.2, -87], fov: 50, roll: 2},
   {t: 20.0, p: [-20.5, 1.2, -71.5], l: [-30, 4.6, -85.5], fov: 50, roll: 0},
   {t: R.c_fire + 0.3, p: [-19.5, 1.5, -70], l: [-30, 4.8, -85], fov: 52, roll: -2}],
  // c_fire "The fire station always runs first, it thinks it's the boss." - low beside the running fire station (rides with it)
  {follow: (t: number) => { const s = houseState(rigOf(Q.FIRE), Q.FIRE_C, t, Q.FIRE.seed); return {x: s.x, y: 0, z: s.z, ry: 0, rx: 0, rz: 0}; }, keys:
  [{t: R.c_fire, p: [17, 2.2, -17], l: [0, 5, 0], fov: 50, roll: 4},
   {t: 23.0, p: [11, 1.9, -18], l: [-3, 5.2, 0], fov: 50, roll: 2},
   {t: R.c_mansion + 0.3, p: [6, 1.7, -19], l: [-8, 5, 0], fov: 52, roll: -2}]} as any,
  // c_mansion "The mayor's mansion has eight legs and walks like a giant spider." - on the road: it walks over the camera
  [{t: R.c_mansion, p: [14, 1.3, 4], l: [-14, 8, 0], fov: 58, roll: 0},
   {t: 26.2, p: [11, 1.1, 3.6], l: [-10, 10, 0], fov: 60, roll: 3},
   {t: R.c_mail + 0.3, p: [8.5, 1.0, 3.2], l: [-6, 12, 0.5], fov: 62, roll: 5}],
  // c_mail "The mailman cries a lot." - day: by the empty lot
  [{t: R.c_mail, p: [11.6, 1.55, -2.2], l: [9.5, 1.55, -6.0], fov: 40, roll: 0},
   {t: R.d_toby + 0.3, p: [11.1, 1.55, -3.0], l: [9.5, 1.5, -6.0], fov: 38, roll: -1}],
  // ---------------------------------------------------------------- d: Toby
  // d_toby "Me? I'm Toby. Twelve. And our house is the worst house in town." - close on Toby, pull back: the tiny house between big ones
  [{t: R.d_toby, p: [52.6, 1.5, -3.7], l: [51.8, 1.45, -7.3], fov: 40, roll: 0},
   {t: 31.0, p: [52.7, 1.55, -4.3], l: [51.8, 1.5, -7.3], fov: 40, roll: 0},
   {t: R.d_tiny + 0.3, p: [60, 8.5, 13], l: [52, 2.2, -11], fov: 54, roll: 2}],
  // d_tiny "It's tiny, it's old, and one of its legs is broken." - night: round it and down to the splinted leg
  [{t: R.d_tiny, p: [58, 2.8, -1.5], l: [52, 3.6, -11.8], fov: 48, roll: -2},
   {t: 34.6, p: [55, 1.6, -4.4], l: [51, 2.6, -10], fov: 46, roll: 0},
   {t: 35.6, p: [50.8, 0.85, -6.0], l: [49.4, 1.3, -9.6], fov: 42, roll: 1},
   {t: R.d_limps + 0.3, p: [50.4, 0.75, -6.5], l: [49.3, 1.2, -9.6], fov: 40, roll: 1}],
  // d_limps "Every night it limps behind everybody, and it always gets there last." - behind ours, the town pulls away
  [{t: R.d_limps, p: [-94, 7, -7], l: [-64, 3, 0.5], fov: 46, roll: 3},
   {t: R.d_school + 0.3, p: [-89, 4.2, -6], l: [-66, 3.2, 0.5], fov: 46, roll: 0}],
  // d_school "At school they call it "the Limper."" - over Toby's shoulder: the kids laugh and point
  [{t: R.d_school, p: [-73.5, 1.7, 0.8], l: [-75, 1.3, -7], fov: 44, roll: 0},
   {t: R.d_dad + 0.3, p: [-73.9, 1.62, -0.1], l: [-75.1, 1.3, -7], fov: 42, roll: 0}],
  // d_dad "Dad keeps saying he'll fix that leg." - Dad with his hammer by the house
  [{t: R.d_dad, p: [48.4, 1.75, -2.8], l: [49.4, 1.4, -8.2], fov: 46, roll: 0},
   {t: R.d_grandpa + 0.3, p: [48.7, 1.7, -3.5], l: [49.4, 1.4, -8.2], fov: 46, roll: 0}],
  // d_grandpa "But Grandpa always says: "Don't. A house never limps for no reason."" - push in on Grandpa on the stoop
  [{t: R.d_grandpa, p: [51.5, 1.6, -3.8], l: [50.85, 1.75, -8.45], fov: 44, roll: 0},
   {t: 45.0, p: [51.1, 1.85, -6.0], l: [50.85, 1.85, -8.45], fov: 36, roll: 0},
   {t: R.d_alive + 0.3, p: [51.0, 1.9, -6.5], l: [50.85, 1.9, -8.45], fov: 34, roll: 0}],
  // d_alive "I thought he was joking. He wasn't. Because that broken leg is the only reason I'm still alive." - night: slow push on the leg
  [{t: R.d_alive, p: [45.5, 1.1, -2.2], l: [49.4, 1.5, -9.6], fov: 44, roll: -1},
   {t: R.e_hill + 0.3, p: [48.2, 0.75, -6.2], l: [49.3, 1.1, -9.6], fov: 40, roll: 1}],
  // ---------------------------------------------------------------- e: the hill hums
  // e_hill "Every night, just before midnight, there's a sound from the big hill outside town." - over the sitting town to the hill
  [{t: R.e_hill, p: [12, 13, -42], l: [0, 30, 232], fov: 48, roll: 0},
   {t: R.e_hum + 0.3, p: [6, 21, -20], l: [0, 48, 232], fov: 46, roll: -1}],
  // e_hum "Low and slow. Like someone humming." - near the top: the grass trembles, a dark seam breathes
  [{t: R.e_hum, p: [48, 75, 148], l: [0, 60, 232], fov: 40, roll: 2},
   {t: R.e_other + 0.3, p: [41, 72, 160], l: [0, 60, 232], fov: 38, roll: 0}],
  // e_other "And the houses always walk the other way. Always." - beside Hill Rd: they walk down, away from the hill
  [{t: R.e_other, p: [-14, 5, -2], l: [0, 20, 150], fov: 50, roll: 2},
   {t: R.e_until + 0.3, p: [-15, 4.5, -8], l: [0, 20, 150], fov: 50, roll: 0}],
  // e_until "Until last night." - the hilltop under the moon
  [{t: R.e_until, p: [-42, 73, 172], l: [0, 60, 232], fov: 42, roll: 0},
   {t: R.f_loud + 0.3, p: [-33, 70, 185], l: [0, 60, 232], fov: 38, roll: -2}],
  // ---------------------------------------------------------------- f: last night
  // f_loud "Last night, the humming got so loud the windows cracked." - Toby at the window; the glass cracks
  [{t: R.f_loud, p: [55.6, 2.4, -1.0], l: [53.2, 2.0, -9.5], fov: 42, roll: 0},
   {t: 66.0, p: [54.0, 2.0, -6.0], l: [53.35, 1.9, -9.0], fov: 38, roll: 0},
   {t: R.f_stood + 0.3, p: [53.85, 1.95, -6.6], l: [53.35, 1.9, -9.0], fov: 38, roll: 0}],
  // f_stood "At midnight, every house stood up at once, and they didn't walk." - low in the street: both rows rise together
  [{t: R.f_stood, p: [71, 1.1, 1.5], l: [30, 4.2, 0], fov: 56, roll: 0},
   {t: R.f_ran + 0.3, p: [67, 1.3, 0.8], l: [30, 5.2, 0], fov: 56, roll: -2}],
  // f_ran "They ran. Straight up the hill." - chasing them up Hill Rd
  [{t: R.f_ran, p: [6, 6.5, 24], l: [0, 10, 90], fov: 52, roll: 3},
   {t: R.f_max + 0.3, p: [4, 9.5, 48], l: [0, 22, 130], fov: 50, roll: -2}],
  // f_max "My best friend Max was in his window when his house ran past us." - by our house: Max's house comes running past
  [{t: R.f_max, p: [44.5, 2.0, -10.5], l: [58, 6, -1.5], fov: 50, roll: 0},
   {t: 74.1, p: [44.8, 2.1, -10.8], l: [51, 6.5, -1.2], fov: 50, roll: 0},
   {t: 74.95, p: [45.0, 2.2, -11.0], l: [46, 7.0, -1.0], fov: 50, roll: 0}],
  // "He was laughing, waving, pointing at our house like: "Hurry up, Limper!"" - riding ahead of Max's window
  {follow: ride(Q.MAXH, Q.MAX_RUN, 0.5), keys:
  [{t: 74.9, p: [-7.8, 6.0, 12.8], l: [-3.0, 5.4, 4.0], fov: 44, roll: 0},
   {t: R.f_hurry, p: [-6.0, 5.8, 10.4], l: [-3.0, 5.4, 4.0], fov: 42, roll: 0},
   {t: R.f_limp + 0.3, p: [-5.4, 5.7, 9.6], l: [-3.0, 5.4, 4.0], fov: 40, roll: 0}]} as any,
  // f_limp "Our house tried to follow. Limp, limp, limp." - low beside the broken leg (rides with the house)
  {follow: ride(Q.TINY, Q.TINY_GO, 0.6), keys:
  [{t: R.f_limp, p: [-6.5, -1.3, 5.5], l: [-2.2, -1.0, 1.8], fov: 46, roll: 0},
   {t: R.f_inside + 0.3, p: [-5.8, -1.6, 4.3], l: [-2.4, -1.5, 2.0], fov: 46, roll: 0}]} as any,
  // f_inside "Plates falling, my little sister screaming, Dad yelling "Hold on!"" - inside our house
  {follow: ride(Q.TINY, Q.TINY_GO, 1), keys:
  [{t: R.f_inside, p: [2.4, 2.2, 2.25], l: [-0.4, 1.25, -0.6], fov: 80, roll: 0},
   {t: 84.6, p: [2.3, 2.1, 2.1], l: [0.5, 1.5, -0.9], fov: 78, roll: 0},
   {t: R.f_alone + 0.3, p: [2.35, 2.15, 2.15], l: [0.2, 1.45, -0.8], fov: 78, roll: 0}]} as any,
  // f_alone "And we still fell behind, alone in an empty street." - crane up: ours alone among the dirt patches
  [{t: R.f_alone, p: [43, 2.0, -9.5], l: [49, 2.6, -3], fov: 48, roll: 0},
   {t: R.g_watch + 0.3, p: [34, 30, -26], l: [46, 0, -2], fov: 50, roll: 3}],
  // ---------------------------------------------------------------- g: the hill
  // g_watch "From my window, I watched the whole town climb that hill." - Toby at the window, then up over the roof to the hill
  [{t: R.g_watch, p: [1.9, 4.4, 35.4], l: [1.75, 4.4, 32.7], fov: 42, roll: 0},
   {t: 89.9, p: [-1.2, 7.0, 36.8], l: [1.0, 5.0, 30], fov: 46, roll: 2},
   {t: 90.9, p: [-3.6, 10.5, 28], l: [0, 40, 150], fov: 46, roll: 0},
   {t: R.g_list + 0.3, p: [-3, 11.5, 24], l: [0, 45, 170], fov: 46, roll: 0}],
  // g_list "The mansion. The bakery. The fire station. Max." - long lenses on each one climbing
  [{t: R.g_list, p: [-10, 64, 154], l: [0, 49, 173], fov: 32, roll: 0}, {t: 92.95, p: [-9.5, 64.5, 155.5], l: [0, 49.5, 174], fov: 32, roll: 0}],
  [{t: 92.85, p: [26, 67, 172], l: [13.5, 53, 190], fov: 32, roll: 0}, {t: 94.05, p: [25.5, 67.5, 173.5], l: [13.3, 53.5, 191], fov: 32, roll: 0}],
  [{t: 93.95, p: [-28, 66, 168], l: [-14.5, 52, 185.5], fov: 32, roll: 0}, {t: 94.75, p: [-27.5, 66.5, 169], l: [-14.4, 52.3, 186], fov: 32, roll: 0}],
  [{t: 94.65, p: [14, 72, 196], l: [3.4, 62, 212.5], fov: 28, roll: 0}, {t: 95.45, p: [13.5, 72, 197], l: [3.3, 62.2, 213], fov: 28, roll: 0}],
  // "Hundreds of houses, every light still on." - wide up the slope, lights everywhere
  [{t: 95.35, p: [30, 80, 210], l: [0, 40, 130], fov: 52, roll: 0},
   {t: R.g_open + 0.3, p: [26, 78, 206], l: [0, 38, 128], fov: 52, roll: -2}],
  // g_open "Then the top of the hill opened. It wasn't a hill." - the top splits open
  [{t: R.g_open, p: [-62, 92, 160], l: [0, 55, 232], fov: 46, roll: 2},
   {t: R.g_mouth + 0.3, p: [-52, 88, 172], l: [0, 54, 232], fov: 44, roll: 0}],
  // g_mouth "It was a mouth." - over it
  [{t: R.g_mouth, p: [-8, 100, 200], l: [0, 48, 232], fov: 50, roll: 0},
   {t: R.g_teeth + 0.3, p: [-6, 98, 206], l: [0, 48, 233], fov: 50, roll: -2}],
  // g_teeth "Wide, wet, full of teeth." - low at the lip, along the teeth
  [{t: R.g_teeth, p: [3, 65.5, 254], l: [0, 50, 230], fov: 52, roll: 2},
   {t: R.g_in + 0.3, p: [-3, 64.5, 252], l: [0, 49, 228], fov: 52, roll: -2}],
  // g_in "And one by one, the houses walked right in." - behind them as they walk in
  [{t: R.g_in, p: [10, 84, 182], l: [0, 60, 228], fov: 46, roll: 0},
   {t: R.g_max + 0.3, p: [7, 82, 188], l: [0, 59, 230], fov: 46, roll: -1}],
  // g_max "The last thing I saw was Max's window going dark." - across the mouth: Max's house comes to the lip and drops
  [{t: R.g_max, p: [6, 70, 240], l: [0.6, 63, 219], fov: 36, roll: 0},
   {t: R.g_crunch + 0.3, p: [5, 69, 239], l: [0.5, 60, 221], fov: 36, roll: 0}],
  // g_crunch "Then: CRUNCH." - from the town: the jaws slam shut (shake)
  [{t: R.g_crunch, p: [-40, 62, 150], l: [0, 60, 232], fov: 40, roll: 0},
   {t: R.h_morning + 0.3, p: [-39, 62.5, 152], l: [0, 60, 232], fov: 40, roll: 0}],
  // ---------------------------------------------------------------- h: this morning
  // h_morning "This morning, the town was gone." - high over the dirt patches
  [{t: R.h_morning, p: [42, 46, -62], l: [0, 0, 18], fov: 50, roll: 2}, {t: 112.65, p: [32, 40, -46], l: [0, 0, 22], fov: 50, roll: 0}],
  // "Just footprints going up the hill," - low along the prints
  [{t: 112.55, p: [2.5, 1.4, 6], l: [0, 8, 80], fov: 46, roll: 0}, {t: 114.35, p: [1.5, 2.2, 22], l: [0, 12, 100], fov: 46, roll: 0}],
  // "and one tiny house standing on three legs." - ours
  [{t: 114.25, p: [17, 2.2, 3.0], l: [8, 2.6, -1.2], fov: 46, roll: 0}, {t: R.h_ours + 0.3, p: [14.5, 1.9, 2.6], l: [7.8, 2.5, -1.2], fov: 46, roll: 0}],
  // h_ours "Ours." - Toby at the window
  [{t: R.h_ours, p: [0.6, 4.1, 1.0], l: [5.2, 4.25, 0.15], fov: 40, roll: 0}, {t: R.h_called + 0.3, p: [1.1, 4.15, 0.9], l: [5.2, 4.25, 0.15], fov: 40, roll: 0}],
  // h_called "The houses weren't running to safety. They were being called." - up the prints toward the summit
  [{t: R.h_called, p: [-6, 3, 30], l: [0, 50, 232], fov: 40, roll: 0}, {t: R.h_slow + 0.3, p: [-4, 6, 62], l: [0, 52, 232], fov: 38, roll: 0}],
  // h_slow "And ours was just too slow to get there." - the hanging leg
  [{t: R.h_slow, p: [7.4, 0.7, -8.6], l: [6.2, 1.3, -3.4], fov: 42, roll: 0}, {t: R.i_worst + 0.3, p: [8.2, 0.9, -8.0], l: [6.2, 1.4, -3.4], fov: 42, roll: 0}],
  // ---------------------------------------------------------------- i: what Dad did
  // i_worst "But that's not the worst part. The worst part is what Dad did today." - Toby, Dad hammering behind
  [{t: R.i_worst, p: [54.2, 1.6, -1.2], l: [50.4, 1.35, -7.2], fov: 44, roll: 0}, {t: R.i_fixed + 0.3, p: [53.9, 1.58, -1.8], l: [50.4, 1.35, -7.2], fov: 44, roll: 0}],
  // i_fixed "He fixed the broken leg." - the new leg
  [{t: R.i_fixed, p: [46.8, 1.3, -5.5], l: [49.2, 1.3, -9.2], fov: 40, roll: 0}, {t: R.i_back + 0.3, p: [47.5, 1.2, -6.0], l: [49.2, 1.3, -9.2], fov: 40, roll: 0}],
  // i_back "And tonight, the humming is back." - night: our house, the hill beyond
  [{t: R.i_back, p: [52.4, 9, -19], l: [5, 30, 200], fov: 50, roll: 0}, {t: R.i_end + 0.3, p: [52.2, 9.5, -17.5], l: [5, 30, 200], fov: 50, roll: -1}],
  // i_end "So if your house ever limps, don't let anyone fix it." - Toby at the window as it stands up and walks to the hill
  [{t: R.i_end, p: [53.65, 2.0, -5.6], l: [53.35, 1.95, -9.0], fov: 40, roll: 0},
   {t: 130.3, p: [53.9, 4.3, -3.6], l: [53.3, 4.3, -9.0], fov: 42, roll: 0},
   {t: 131.6, p: [58, 5.5, 0.5], l: [52.5, 4.0, -7.0], fov: 46, roll: 2},
   {t: 133.0, p: [63, 10, -10], l: [50, 6, -4], fov: 48, roll: 0},
   {t: 134.5, p: [55, 12.5, -28], l: [40, 20, 150], fov: 50, roll: 0}],
];
export const DEMO_END = 1e9;
/** every flight as {keys, follow?} */
const FL: {keys: Key[]; follow?: (t: number) => Frame}[] = (FLIGHTS as unknown as (Key[] | {keys: Key[]; follow: (t: number) => Frame})[]).map((f) => Array.isArray(f) ? {keys: f} : f);
/** time-scaled Catmull-Rom (Hermite with tangents (P[i+1]-P[i-1])/(t[i+1]-t[i-1])): continuous speed through every key */
const herm = (a: number[], b: number[], ma: number[], mb: number[], u: number, h: number) => {
  const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return a.map((_, i) => h00 * a[i] + h10 * h * ma[i] + h01 * b[i] + h11 * h * mb[i]);
};
const vec = (k: Key) => [...k.p, ...k.l, k.fov, k.roll];
/** flight start: launch already moving (cuts land mid-move, like the references); end: keep the speed of the last segment */
const tan = (K: Key[], i: number) => { const a = K[Math.max(0, i - 1)], b = K[Math.min(K.length - 1, i + 1)], va = vec(a), vb = vec(b);
  return va.map((x, j) => (vb[j] - x) / Math.max(1e-3, b.t - a.t)); };
/** camera shake (CRUNCH): amplitude decays */
const shake = (t: number) => { const c = Q.T_CRUNCH; if (t >= c && t < c + 0.9) { const u = t - c, k = Math.exp(-u * 4) * 0.7; return [Math.sin(u * 71) * k, Math.sin(u * 53 + 1) * k * 0.8, Math.sin(u * 37 + 2) * k * 3]; }
  for (const L of Q.LIMP_T) { const u = t - L - 0.08; if (u >= 0 && u < 0.45) { const k = Math.exp(-u * 9) * 0.12; return [0, -Math.sin(u * 30) * k, Math.sin(u * 23) * k * 2]; } }
  if (t > R.f_loud + 0.8 && t < R.f_stood) { const k = 0.02 + 0.05 * Q.sm((t - 64.5) / 1.6); return [Math.sin(t * 61) * k, Math.sin(t * 47) * k, Math.sin(t * 29) * k * 4]; }
  const u = t - Q.EAT.t; if (u < 0 || u > 0.9) return [0, 0, 0]; const k = Math.exp(-u * 4.5) * 0.55; return [Math.sin(u * 71) * k, Math.sin(u * 53 + 1) * k * 0.8, Math.sin(u * 37 + 2) * k * 3]; };
export const CAMPATH = (t: number) => {
  const t0 = t; let fi = 0; while (fi + 1 < FL.length && FL[fi + 1].keys[0].t <= t) fi++;
  const F = FL[fi], K = F.keys; t = Math.min(Math.max(t, K[0].t), K[K.length - 1].t);
  let i = 0; while (i + 1 < K.length - 1 && K[i + 1].t <= t) i++;
  const A = K[i], B = K[i + 1], h = B.t - A.t, v = herm(vec(A), vec(B), tan(K, i), tan(K, i + 1), (t - A.t) / h, h), s = shake(t0);
  let p: V3 = [v[0], v[1], v[2]], l: V3 = [v[3], v[4], v[5]], roll = v[7];
  if (F.follow) { const f = F.follow(t0), tr = (q: V3): V3 => { const e = new THREE.Euler(f.rx, f.ry, f.rz, 'YXZ'), w = new THREE.Vector3(...q).applyEuler(e); return [w.x + f.x, w.y + f.y, w.z + f.z]; };
    p = tr(p); l = tr(l); roll += f.rz * 57.3 * 0.5; }
  return {p: [p[0] + s[0], p[1] + s[1], p[2]] as V3, l: [l[0] + s[0] * 0.5, l[1] + s[1] * 0.5, l[2]] as V3, fov: v[6], roll: roll + s[2]};
};
