// 23 THE WEATHER MAN - the camera: drone flights. Each FLIGHT is one continuous move (Hermite through world keys);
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
const SURV: [V3, V3][] = [[[-60, 30, 50], [10, 2, -5]], [[-20, 4, 10], [20, 4, -6]], [[60, 14, -12], [80, 6, 20]], [[120, 25, 30], [200, 0, 0]], [[0, 70, -120], [0, 0, 40]], [[180, 10, 20], [60, 4, 0]], [[-80, 20, 30], [-80, 3, -45]], [[30, 30, 40], [-4, 4, 96]], [[-60, 12, 30], [-72, 2, 14]], [[200, 60, -40], [0, 0, 0]]];
const idle = (n: string): Key[] => { const [p, l] = SURV[ORDER.indexOf(n) % SURV.length]; return fl(n, [[0, p, l, 50, 0], [1, [p[0] - 4, p[1] - 1, p[2] - 3], l, 48, 0]]); };
const STAGED: Key[][] = [
  // a_sneeze HOOK "Ah... TSUNAMI!" - close on Gary at the weather wall (SUNNY behind him); he winds up, SNEEZES at us, the wall flips to TSUNAMI WARNING
  fl('a_sneeze', [[0, H(-4.05, 1.62, -2.05), H(-4.95, 1.66, -3.92), 40, 0], [1, H(-4.25, 1.64, -2.45), H(-4.95, 1.7, -3.92), 36, 0]]),
  // a_wave "In this town, the weather does whatever the weatherman says." - the drone backs away down Main Street as the wave rises out of the lake and rolls at us
  fl('a_wave', [[0, [-12, 17, -2.0], [110, 9, 0], 50, 0], [0.5, [-34, 14, -1.6], [70, 9, 0], 50, 0], [1, [-58, 11.5, -1.2], [30, 8, 0], 52, 0]]),
  // a_pays "And everybody pays for it." - low on the south sidewalk: the runners pass us, the lawn-chair man keeps reading, the lip arches over
  fl('a_pays', [[0, [-44, 1.5, -1.2], [-10, 7, -1.0], 56, 0], [1, [-45, 1.3, -1.3], [-20, 12, -1.0], 62, 0]]),
  // b_gary "That's Gary. Channel 4. Zero wrong forecasts." - from behind the studio cameras the drone glides in to Gary; he turns, grins, finger guns, a rainbow
  fl('b_gary', [[0, H(0.6, 2.6, 7.0), H(-4.6, 1.6, -3.9), 46, 0], [0.55, H(-1.4, 2.0, 2.2), H(-4.8, 1.62, -3.9), 44, 0], [1, H(-3.1, 1.72, -1.1), H(-4.9, 1.62, -3.9), 42, 0]]),
  // c_nippy "He said 'a little nippy,'" - Gary + the wall (A LITTLE NIPPY 31); a slow drift right
  fl('c_nippy', [[0, H(-1.9, 1.75, -0.5), H(-5.4, 1.85, -4.6), 46, 0], [1, H(-2.5, 1.72, -0.9), H(-5.5, 1.85, -4.6), 44, 0]]),
  // c_nose "and Grandma's nose froze to her coffee cup." - Grandma's porch: we push in as the frost sweeps over; she tugs the cup
  fl('c_nose', [[0, [-74.6, 2.25, 9.3], [-73.9, 1.85, 11.7], 44, 0], [1, [-74.35, 1.95, 10.15], [-73.9, 1.8, 11.7], 38, 0]]),
  // d_flurry "He said 'a few flurries,'" - from Gary's right, low: snowflake fingers drifting down, the wall (A FEW FLURRIES) behind
  fl('d_flurry', [[0, H(-5.75, 1.45, -0.35), H(-4.9, 1.3, -3.9), 42, 0], [1, H(-5.45, 1.5, -0.8), H(-4.95, 1.32, -3.9), 40, 0]]),
  // d_rain "and it rained McFlurries." - the drone sinks through the falling cups to the people on Main Street
  fl('d_rain', [[0, [-25, 8.5, -0.6], [-7, 1.5, 0], 52, 0], [0.55, [-20, 4.6, -1.3], [-7, 1.6, 0], 50, 0], [1, [-17, 2.3, -2.0], [-6, 1.4, 0.2], 48, 0]]),
  // d_broken "The McDonald's machine was still broken." - push in on the BURGER BARN: cups pile up outside, MACHINE BROKEN
  fl('d_broken', [[0, [-26.6, 2.4, -2.6], [-29.4, 2.0, 6.4], 52, 0], [1, [-27.8, 2.05, -0.4], [-29.5, 1.9, 6.4], 48, 0]]),
  // e_hail "He said 'hail,'" - low and heroic, finger to the sky
  fl('e_hail', [[0, H(-3.4, 1.05, -1.75), H(-4.9, 1.75, -3.9), 44, 0], [1, H(-3.55, 1.1, -2.0), H(-4.9, 1.8, -3.9), 41, 0]]),
  // e_dogs "and it hailed Costco hot dogs." - down into the WAREHOUSE CLUB lot through the hot-dog hail
  fl('e_dogs', [[0, [87.0, 4.5, -5.5], [86.4, 5, -34], 50, 0], [0.5, [87.0, 2.6, -11], [86.4, 3.0, -34], 50, 0], [1, [87.0, 1.7, -16.2], [86.4, 2.0, -30], 48, 0]]),
  // e_price "Still a dollar fifty." - the hot-dog cart: $1.50; one lands on his head
  fl('e_price', [[0, [97.0, 1.65, -26.9], [96.8, 1.55, -32.2], 50, 0], [1, [96.95, 1.6, -27.6], [96.75, 1.55, -32.0], 46, 0]]),
  // f_show "He said 'scattered showers,'" - wider, from camera 1's side: arms flung wide
  fl('f_show', [[0, H(-1.2, 2.2, 2.2), H(-4.9, 1.45, -3.9), 44, 0], [1, H(-2.0, 1.95, 0.9), H(-4.95, 1.5, -3.9), 42, 0]]),
  // f_team "and the football team got scattered across three states." - the sideline: set... the burst... the drone tilts up after them
  fl('f_team', [[0, [-17, 1.7, 89.5], [-3, 1.0, 96], 50, 0], [0.34, [-16, 1.8, 90], [-3, 1.3, 96], 50, 0], [0.68, [-15.5, 2.4, 90.5], [-5, 9, 96], 58, 0], [1, [-15, 2.8, 91], [-6, 13, 96], 62, 0]]),
  // f_mid "Mid-game." - the empty field: the referee, the ball comes down into his hands, the whistle
  fl('f_mid', [[0, [-5.5, 1.1, 84.5], [-5.4, 1.4, 96], 38, 0], [1, [-5.5, 1.3, 88.5], [-5.4, 1.5, 96], 34, 0]]),
  // g_hero "Gary was basically a superhero." - low behind the fans on the Channel 4 steps: the pose, the cape, the confetti
  fl('g_hero', [[0, [78.15, 0.95, 6.2], [78, 2.0, 13.8], 46, 0], [1, [78.1, 1.2, 9.6], [78, 1.95, 13.8], 40, 0]]),
  // g_brit "Until Brittany." - from the desk side: she strides in toward us, the hair flip; Gary turns behind
  fl('g_brit', [[0, H(1.3, 1.25, -2.6), H(3.3, 1.35, 0.6), 44, 0], [1, H(1.4, 1.3, -2.75), H(2.8, 1.4, -0.3), 40, 0]]),
  // h_anchor "The new co-anchor. Perfect hair." - front of the desk, dolly in on her; the glint
  fl('h_anchor', [[0, H(0.3, 1.5, 1.2), H(0.2, 1.42, -4.25), 42, 0], [1, H(0.55, 1.5, -0.9), H(0.55, 1.5, -4.25), 34, 0]]),
  // h_pack "Always wearing a fanny pack." - low at the hip, rising to her grin
  fl('h_pack', [[0, H(2.4, 1.35, -0.9), H(2.25, 1.15, -3.5), 46, 0], [1, H(2.3, 1.02, -2.15), H(2.25, 0.93, -3.5), 38, 0]]),
  // h_ask "Always asking: 'So... how exactly does your power work?'" - two-shot, slow push in
  fl('h_ask', [[0, H(-0.2, 1.5, -0.4), H(-0.15, 1.4, -4.25), 46, 0], [1, H(-0.15, 1.48, -1.5), H(-0.12, 1.42, -4.25), 42, 0]]),
  // i_hands "The first time they held hands," - down on the desk: her hand slides onto his; sparks
  fl('i_hands', [[0, H(0.1, 1.5, -1.9), H(-0.08, 1.2, -3.9), 40, 0], [1, H(0.0, 1.42, -2.3), H(-0.08, 1.18, -3.85), 34, 0]]),
  // i_shook "the whole town shook." - high over Main Street, a slow glide: the buildings dance (the camera is steady)
  fl('i_shook', [[0, [-36, 15, -3.5], [0, 3, 1.5], 52, 0], [1, [-29, 11, -3.0], [2, 3, 1.5], 50, 0]]),
  // i_barber "The barber shaved off a guy's eyebrow." - in front of the mirror, facing the customer
  fl('i_barber', [[0, [7000 - 2.35, 1.45, 1.35], [7000 - 1.25, 1.15, -1.2], 42, 0], [1, [7000 - 2.2, 1.42, 1.05], [7000 - 1.25, 1.17, -1.2], 38, 0]]),
  // i_yoga "The yoga class did a backflip." - wide from the corner
  fl('i_yoga', [[0, [7100 - 4.4, 2.5, -4.4], [7100 + 0.2, 0.8, 0.3], 52, 0], [1, [7100 - 4.0, 2.35, -4.5], [7100 + 0.3, 0.9, 0.3], 50, 0]]),
  // i_cup "Only the Stanley cup survived." - low push in on the one thing still standing
  fl('i_cup', [[0, [-4.6, 1.35, 1.4], [-5.6, 0.9, 5.3], 48, 0], [1, [-5.25, 1.1, 3.1], [-5.6, 1.0, 5.3], 36, 0]]),
  // j_look "Gary looked up at the sky and whispered:" - low behind him, tilting up past him to the sky (a heart-shaped cloud drifts)
  fl('j_look', [[0, [0.4, 1.0, 1.0], [-6, 2.4, 0.3], 50, 0], [1, [0.2, 0.85, 1.0], [-14, 9.5, 0.3], 56, 0]]),
  // j_sorry "'Sorry, Wendy.'" - close on his face from below, eyes up
  fl('j_sorry', [[0, [-4.15, 1.45, 0.6], [-2.8, 1.78, 0.3], 34, 0], [1, [-4.05, 1.46, 0.58], [-2.8, 1.8, 0.3], 31, 0]]),
  // j_who "Nobody knew who Wendy was." - glide along the shrugging faces
  fl('j_who', [[0, [-11.0, 1.55, -1.4], [-9.6, 1.4, 2.6], 46, 0], [1, [-6.6, 1.55, -1.3], [-5.8, 1.4, 2.6], 46, 0]]),
  // k_kiss "Then Brittany kissed his cheek." - close two-shot at the desk: the kiss, the heart, the blush
  fl('k_kiss', [[0, H(0.0, 1.72, -0.5), H(-0.1, 1.6, -4.25), 38, 0], [1, H(-0.1, 1.68, -0.9), H(-0.2, 1.6, -4.25), 33, 0]]),
  // k_sneeze "That's the sneeze." - tight on Gary: the wind-up and the sneeze from the opening (the wall flips TSUNAMI)
  fl('k_sneeze', [[0, H(0.35, 1.55, -2.55), H(-0.55, 1.6, -4.25), 34, 0], [1, H(0.25, 1.56, -2.75), H(-0.58, 1.62, -4.25), 30, 0]]),
  // k_dmv "The DMV line stayed in line. Underwater." - a slow glide along the waiting line under water
  fl('k_dmv', [[0, [7200 - 3.2, 2.1, -2.4], [7200 + 0.2, 1.1, 2.8], 58, 0], [1, [7200 - 2.0, 2.0, -2.2], [7200 + 1.2, 1.15, 2.8], 54, 0]]),
  // k_florida "Florida Man rode the wave on a jet ski. Holding a Big Gulp." - flying ahead of the wave, level with the crest
  fl('k_florida', [[0, [62, 23.5, 3], [68, 20, 9], 46, 0], [0.5, [41, 24.5, -5], [47.5, 20.5, 1], 46, 0], [1, [17, 25, -12.5], [26.5, 21.5, -7], 48, 0]]),
  // l_date "Their first date?" - the candle-lit table in the SUPERMART lot
  fl('l_date', [[0, [-77.9, 1.6, -25.8], [-78, 1.05, -20.5], 48, 0], [1, [-78.0, 1.55, -25.2], [-78, 1.05, -20.5], 44, 0]]),
  // l_volcano "A volcano popped up in the Walmart parking lot." - wide: it bursts up behind them, cars fly
  fl('l_volcano', [[0, [-64, 9, -4], [-88, 7, -21], 52, 0], [1, [-66.5, 7.5, -6], [-89, 8, -21], 54, 0]]),
  // l_hoa "The HOA fined it for being over six feet tall." - medium on the HOA man at the foot of the cone
  fl('l_hoa', [[0, [-79.5, 1.7, -24.5], [-82.4, 1.55, -20.4], 48, 0], [1, [-79.9, 1.65, -24.0], [-82.5, 1.55, -20.5], 44, 0]]),
  // m_love "And when Gary said, 'I love you, Brittany'..." - over her shoulder onto Gary, the volcano glowing behind him
  fl('m_love', [[0, [-74.6, 1.62, -21.55], [-78.95, 1.3, -20.4], 32, 0], [1, [-74.8, 1.6, -21.5], [-78.95, 1.32, -20.45], 29, 0]]),
  // m_rise "a three-hundred-foot iguana rose out of the lake." - from the beach behind the people; tilting up as he rises
  fl('m_rise', [[0, [143, 2.0, -22], [300, 20, 0], 46, 0], [1, [144, 2.6, -21.5], [300, 48, 0], 50, 0]]),
  // m_gerald "Gerald." - his face, level with it: the friendly smile
  fl('m_gerald', [[0, [230, 64, -6], [291, 66, 0], 26, 0], [1, [236, 64.5, -5], [291, 66.2, 0], 24, 0]]),
  // m_ope "He said, 'Ope, sorry,'" - low on the beach looking up at him
  fl('m_ope', [[0, [175, 1.8, 18], [285, 55, 0], 48, 0], [1, [177, 2.0, 16], [283, 57, 0], 46, 0]]),
  // m_taco "stepped on a Taco Bell," - at street level: the foot comes down on the TACO SHACK
  fl('m_taco', [[0, [92, 4, 28], [136, 34, -22], 60, 0], [1, [95, 4.5, 24], [134, 26, -20], 58, 0]]),
  // m_costco "and ate an entire Costco." - from Main Street over the empty lot, up at Gerald eating the store
  fl('m_costco', [[0, [92, 1.6, -9], [86, 58, -100], 58, 0], [1, [91.5, 1.8, -10], [86, 64, -100], 60, 0]]),
  // n_mob "The town had enough. Pitchforks." - retreating ahead of the storm mob marching down Main Street
  fl('n_mob', [[0, [49, 2.8, -3.2], [41, 1.9, 0], 50, 0], [1, [51.5, 2.5, -2.8], [43, 1.8, 0], 48, 0]]),
  // n_tools "Leaf blowers." - low beside the leaf-blower guy, leaves blowing at the lens
  fl('n_tools', [[0, [46.5, 1.2, 3.6], [42.6, 1.0, 1.0], 46, 0], [1, [47.8, 1.25, 3.4], [44.0, 1.0, 1.0], 44, 0]]),
  // n_roomba "One guy brought a Roomba." - on the proud man holding it up
  fl('n_roomba', [[0, [47.4, 2.35, -1.35], [43.9, 2.05, -1.15], 44, 0], [1, [49.0, 2.4, -1.35], [45.7, 2.05, -1.15], 40, 0]]),
  // n_fix '"GARY! FIX! THE! WEATHER!"' - from over the station doors down onto the chanting crowd
  fl('n_fix', [[0, [78, 4.6, 12.2], [78, 1.2, 5.5], 56, 0], [1, [78.3, 4.2, 11.6], [78, 1.3, 5.5], 52, 0]]),
  // o_kaboom "Then Dr. Kaboom showed up. Evil scientist." - behind the crowd, up at the roof: lightning, and she's there
  fl('o_kaboom', [[0, [76.5, 2.6, 1.5], [76, 6.8, 16.1], 52, 0], [0.3, [76.6, 2.65, 1.8], [76, 8.6, 16.1], 52, 0], [1, [77.0, 2.9, 2.6], [76, 10.4, 16.1], 50, 0]]),
  // o_look "Cape. Mask. Fanny pack. Weird." - at roof height: full figure, the cape, the mask, then lingering on the fanny pack
  fl('o_look', [[0, [76.4, 11.0, 11.6], [76.05, 10.8, 16.1], 40, 0], [0.28, [74.6, 11.2, 13.2], [76.05, 11.0, 16.1], 36, 0], [0.42, [75.95, 11.45, 13.9], [76.08, 11.38, 16.1], 30, 0],
    [0.58, [76.0, 10.7, 13.2], [76.05, 10.55, 16.1], 34, 0], [0.8, [76.0, 10.66, 13.5], [76.05, 10.52, 16.1], 32, 0], [1, [76.0, 10.66, 13.6], [76.05, 10.52, 16.1], 31, 0]]),
  // o_sick "Brittany was out sick that day." - Gary alone; the push ends on her empty spot and the OUT SICK card
  fl('o_sick', [[0, H(0.0, 1.7, -0.6), H(0.0, 1.4, -4.25), 46, 0], [1, H(-0.02, 1.6, -1.3), H(0.0, 1.35, -4.25), 46, 0]]),
  // p_live "He took over Channel 4 and the whole town watched live." - from the studio cameras: Kaboom strides in and takes the desk
  fl('p_live', [[0, H(0.3, 1.65, 1.2), H(0.4, 1.5, -4.25), 44, 0], [1, H(0.45, 1.6, -0.6), H(0.5, 1.55, -4.25), 38, 0]]),
  // p_screens "Every TV. Every phone." - a rack of TVs on the sidewalk, then along to the people staring at their phones
  fl('p_screens', [[0, [-5.9, 1.8, -3.9], [-8.0, 1.45, -6.15], 46, 0], [0.4, [-5.6, 1.8, -3.7], [-7.8, 1.45, -6.15], 44, 0], [0.62, [-3.4, 1.85, -6.15], [-2.2, 1.4, -4.7], 48, 0], [0.8, [-1.25, 1.85, -6.15], [-1.55, 1.38, -4.6], 50, 0], [1, [-1.3, 1.82, -6.05], [-1.55, 1.38, -4.6], 46, 0]]),
  // p_bingo "Grandma dropped her bingo card." - from under the TV, on Grandma; the card slips and falls
  fl('p_bingo', [[0, [7305.3, 1.45, -0.3], [7303.5, 1.1, 1.3], 44, 0], [1, [7305.0, 1.4, 0.0], [7303.55, 1.0, 1.3], 38, 0]]),
  // q_prompt "The teleprompter said: 'Tonight: ... THE END OF THE WORLD.'" - from behind Gary, long lens on the prompter glass
  fl('q_prompt', [[0, H(-0.2, 1.72, -4.9), H(0.0, 1.5, 5.01), 12, 0], [1, H(-0.18, 1.7, -4.7), H(0.0, 1.5, 5.01), 6.2, 0]]),
  // r_shake "Gary was shaking." - close on him trembling
  fl('r_shake', [[0, H(-0.5, 1.68, -2.6), H(-0.62, 1.62, -4.25), 30, 0], [1, H(-0.55, 1.68, -2.8), H(-0.62, 1.62, -4.25), 26, 0]]),
  // r_read '"Tonight... one hundred percent chance of—"' - medium two-shot: Gary reads, Kaboom charges up behind
  fl('r_read', [[0, H(-0.05, 1.68, -0.2), H(0.0, 1.45, -4.25), 44, 0], [1, H(0.0, 1.66, -0.7), H(0.0, 1.45, -4.25), 42, 0]]),
  // s_boom "Lightning hit Dr. Kaboom." - wide on the desk: the bolt from the lighting grid
  fl('s_boom', [[0, H(1.6, 1.7, -0.6), H(0.3, 1.6, -4.25), 50, 0], [1, H(1.4, 1.65, -1.2), H(0.4, 1.6, -4.25), 46, 0]]),
  // s_mask "The mask flew off." - close on Kaboom; the mask spins off toward the lens
  fl('s_mask', [[0, H(0.85, 1.62, -2.6), H(0.62, 1.55, -4.25), 34, 0], [1, H(0.8, 1.65, -2.9), H(0.62, 1.56, -4.25), 30, 0]]),
  // t_brit "It was Brittany." - a smooth punch-in on her face
  fl('t_brit', [[0, H(0.6, 1.6, -2.4), H(0.62, 1.55, -4.25), 36, 0], [0.45, H(0.62, 1.58, -3.0), H(0.62, 1.55, -4.25), 28, 0], [1, H(0.62, 1.58, -3.15), H(0.62, 1.55, -4.25), 26, 0]]),
  // u_test "She never loved Gary. She wanted his power. Every date was a test." - two-shot, then onto her clipboard of tests
  fl('u_test', [[0, H(0.0, 1.62, -0.3), H(0.05, 1.45, -4.25), 44, 0], [0.6, H(0.25, 1.6, -1.9), H(0.42, 1.48, -3.95), 40, 0], [1, H(0.38, 1.58, -2.55), H(0.42, 1.52, -3.87), 36, 0]]),
  // v_wendy "And Wendy? Wendy was the weather. She had a crush on Gary." - low behind them on Main Street, up at the face in the storm
  fl('v_wendy', [[0, [72.0, 3.0, 1.4], [250, 32, 4], 58, 0], [1, [73.2, 2.6, 1.4], [250, 38, 4], 56, 0]]),
  // v_scream '"GET AWAY FROM HER!"' - the face, screaming, lightning on every word
  fl('v_scream', [[0, [80.6, 1.3, 1.4], [250, 40, 5], 34, 0], [1, [81.2, 1.4, 1.4], [250, 44, 5], 26, 0]]),
  // w_tornado "A tornado picked Brittany up..." - wide: the funnel lifts her spinning
  fl('w_tornado', [[0, [68.5, 2.2, 0.8], [88, 7, 1.5], 56, 0], [1, [69.5, 3.2, 1.0], [88, 14, 1.5], 56, 0]]),
  // w_canada "and dropped her in Canada." - the snowdrift by the WELCOME TO CANADA sign: she lands head first
  fl('w_canada', [[0, [9001.6, 1.6, 4.6], [9000, 3.2, -0.5], 54, 0], [1, [9001.4, 1.45, 4.0], [9000, 0.9, 0], 50, 0]]),
  // w_pack "The fanny pack stayed." - low on the ground: it drops at Gary's feet; rising to his face
  fl('w_pack', [[0, [77.0, 0.35, -0.5], [77.4, 0.25, 1.05], 44, 0], [1, [76.9, 1.0, -1.2], [77.4, 1.1, 1.6], 50, 0]]),
  // x_parade "The town threw Gary a parade." - flying alongside the float down Main Street, confetti, everyone waving
  fl('x_parade', [[0, [-10.6, 3.1, 4.3], [-13.6, 2.2, 0.4], 48, 0], [1, [-6.9, 2.9, 4.2], [-9.5, 2.2, 0.4], 46, 0]]),
  // x_propose "Gary proposed to the sky." - low behind Gary on one knee, the ring held up to a shy cloud face
  fl('x_propose', [[0, [127.6, 0.75, 17.2], [127.0, 1.0, 14.2], 48, 0], [1, [127.5, 0.78, 16.8], [127.0, 1.05, 14.2], 44, 0]]),
  // x_yes "Lightning wrote: YES." - up at the sky: the bolt writes YES, the town cheers
  fl('x_yes', [[0, [127.6, 1.0, 11.8], [127, 20, 50], 56, 0], [1, [127.4, 1.2, 11.2], [127, 23, 50], 58, 0]]),
  // y_wedding "The whole town came to the wedding." - wide drone over the gazebo, descending
  fl('y_wedding', [[0, [127, 12, 2], [127, 1.5, 24], 50, 0], [1, [127, 8.5, 6.5], [127, 1.8, 24], 50, 0]]),
  // y_bride "The bride wore a cloud." - down the aisle onto the altar: Gary and his cloud bride
  fl('y_bride', [[0, [127, 2.1, 22.4], [127.06, 1.95, 26.3], 44, 0], [1, [127, 2.05, 23.2], [127.06, 1.95, 26.3], 40, 0]]),
  // y_gerald "Gerald was the ring bearer." - from the back rows, up at Gerald leaning in with the ring pillow
  fl('y_gerald', [[0, [113, 1.8, 9], [150, 36, 28], 64, 0], [1, [114, 2.2, 10], [150, 38, 28], 64, 0]]),
  // y_card "Brittany sent a gift card. From Canada." - she mails it, shivering; the camera swings to the sign
  fl('y_card', [[0, [9005.6, 1.5, -1.3], [9003.2, 1.35, -2.1], 44, 0], [0.5, [9005.5, 1.55, -1.1], [9003.1, 1.35, -2.2], 44, 0], [0.85, [9005.0, 1.7, 0.4], [8997.5, 1.9, -5.5], 48, 0], [1, [9004.9, 1.7, 0.5], [8997.5, 1.9, -5.6], 48, 0]]),
  // z_sun "Three perfect weeks of sunshine." - walking backward ahead of Gary and his cloud wife, a rainbow down the street
  fl('z_sun', [[0, [-6.8, 1.7, 0.4], [-10.5, 1.45, 1.0], 46, 0], [1, [-5.2, 1.7, 0.4], [-9.0, 1.45, 1.0], 46, 0]]),
  // z_forgot "Then Gary forgot their anniversary." - the calendar (JULY 4 circled), then Gary eating a hot dog, oblivious
  fl('z_forgot', [[0, H(-1.45, 1.6, -1.6), H(-2.05, 1.55, -4.05), 40, 0], [0.3, H(-1.38, 1.6, -1.63), H(-2.02, 1.55, -4.05), 40, 0], [0.62, H(-0.66, 1.63, -1.85), H(-0.62, 1.5, -4.25), 40, 0], [1, H(-0.62, 1.62, -2.05), H(-0.62, 1.5, -4.25), 38, 0]]),
  // za_july "Fourth of July. The whole town at the barbecue." - drone dropping into the dusk barbecue
  fl('za_july', [[0, [113, 7, 6], [119.5, 1, 17], 52, 0], [1, [115.5, 3.6, 9.5], [119.5, 1, 17], 52, 0]]),
  // za_blizzard "Blizzard." - at a table: snow blasting sideways
  fl('za_blizzard', [[0, [121.8, 1.5, 13.2], [119.8, 1.0, 16.4], 46, 0], [1, [121.5, 1.45, 13.6], [119.8, 1.0, 16.4], 46, 0]]),
  // za_quake "Earthquake." - low by the grill: tables, plates and hot dogs jumping (the camera stays still)
  fl('za_quake', [[0, [116.2, 1.1, 13.0], [118.5, 0.9, 16], 46, 0], [1, [116.4, 1.1, 13.3], [118.5, 0.9, 16], 46, 0]]),
  // za_pool "A volcano in the pool." - the pool: the volcano comes up, the floaties fly
  fl('za_pool', [[0, [108.5, 4.2, 19.5], [112.5, 1.4, 26], 50, 0], [1, [109, 3.8, 20.5], [112.5, 1.6, 26], 50, 0]]),
  // za_fire "Uncle Rick's fireworks shot snowballs." - behind Uncle Rick: the rockets go up... and snowballs rain down
  fl('za_fire', [[0, [124.6, 1.55, 22.0], [122.2, 1.25, 24.15], 52, 0], [0.25, [124.6, 1.55, 22.05], [122.25, 1.3, 24.2], 52, 0], [0.42, [124.7, 1.55, 22.0], [122.8, 10, 25.2], 56, 0], [0.6, [124.7, 1.55, 21.9], [122, 14, 24], 58, 0], [1, [124.6, 1.6, 21.7], [119.5, 1.2, 17.5], 54, 0]]),
  // zb_turn "Everyone slowly turned to Gary." - over Gary's shoulder: every head turns to him
  fl('zb_turn', [[0, [117.3, 1.8, 9.4], [119.5, 1.2, 16], 46, 0], [1, [117.5, 1.75, 9.8], [119.5, 1.25, 16], 42, 0]]),
  // zb_frozen "Frozen solid. Holding a hot dog." - a slow orbit round the ice block
  fl('zb_frozen', [[0, [119.6, 1.5, 13.0], [118.1, 1.15, 10.7], 44, 0], [1, [116.7, 1.55, 12.9], [118.1, 1.15, 10.7], 44, 0]]),
  // zb_happy '"...Happy anniversary, Wendy."' - close on his face in the ice
  fl('zb_happy', [[0, [118.65, 1.58, 12.15], [118.15, 1.52, 10.75], 30, 0], [1, [118.6, 1.58, 11.95], [118.15, 1.52, 10.75], 27, 0]]),
  // zc_me "Oh, and me? I'm Gerald." - Gerald in the lake, waving at us
  fl('zc_me', [[0, [210, 40, -34], [300, 56, 0], 40, 0], [1, [214, 44, -30], [300, 58, 0], 40, 0]]),
  // zc_gerald "Wendy's my mom. So... hi, Dad." - close with the tiny phone, then pulling back wide over the lake, mom in the sky
  fl('zc_gerald', [[0, [218, 56, -26], [298, 67, 0], 38, 0], [0.45, [220, 56, -24], [296, 67, 0], 36, 0], [1, [150, 22, -70], [290, 52, 10], 50, 0]]),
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
const PUNCH: [string, number][] = [];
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

