// 07 SKY TOWN v1 — one take per beat of the voice (62). Smooth, realistic camera: every shot is a slow continuous move (arc / crane /
// push with an in-out ease), no snap pushes at the cuts (settle 0). The street is narrow (houses at |z| 4.5): street cameras look along x.
// az 0 = camera on +z looking -z. Sky world: sun from the south-east (+x +z). Below: sun from the south-west (-x +z).
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {MAIN, GRANNY, rimPt, rimR, bridgePt, zipPt, BRIDGE_A, BRIDGE_B, BRIDGE_RY, BALL_TH, bakery, LADY, azIn, azOut, LOOK_TH, LOOK_RY, SIGN_P,
  KAI_Z, SNAP, kaiU, deckPt, railPt, hangPt, BN, FALLP, HAY, KB, GB, KHAY, GHAY1, CROWD, UPM, SIS_P, FALLER_P, yawTo, deg, T_LAND} from './places';
export const PROPS: Props = {};
type V3 = [number, number, number];
const P = (x: number, y: number, z: number, r: number) => `pos:${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)},${r}`;
const Pv = (p: V3, r: number, dy = 0) => P(p[0], p[1] + dy, p[2], r);
const SM: Partial<Setup> = {settle: [0, 0.01], ease: 'io', track: 16, smooth: 8};
const T = (name: string, why: string, k: ReturnType<typeof K>): Take => ({name, why, keys: [{...SM, ...k}]});
const PI = Math.PI;
const bdx = BRIDGE_B[0] - BRIDGE_A[0], bdz = BRIDGE_B[2] - BRIDGE_A[2], azBridge = deg(Math.atan2(-bdz, bdx)), azBN = deg(Math.atan2(BN[0], BN[1])), azWalk = deg(BRIDGE_RY);
const bak = bakery(8.4), bakIn = deg(Math.atan2(-bak[0], -bak[2]));
const loafMid: V3 = (() => { const b = bakery(9.4); return [(b[0] + LADY[0]) / 2, 1.4, (b[2] + LADY[2]) / 2]; })();
const rimBall = rimPt(MAIN, BALL_TH, 4.0, 0.6), outBall = rimPt(MAIN, BALL_TH, -5, -33);
const zipMid = zipPt(0.33), zipAz = deg(Math.atan2(zipPt(0.5)[2] - zipPt(0.3)[2], -(zipPt(0.5)[0] - zipPt(0.3)[0])));
const grannyFront = deg(Math.atan2(-GRANNY.c[0], -GRANNY.c[2]));
const GRY = Math.atan2(-GRANNY.c[0], -GRANNY.c[2]) + PI, ridge: V3 = [GRANNY.c[0] + Math.cos(GRY) * 0.5, GRANNY.c[1] + 5.55, GRANNY.c[2] + 0.2 - Math.sin(GRY) * 0.5], dogAz = deg(Math.atan2(Math.cos(GRY), -Math.sin(GRY)));
const g0 = rimPt(MAIN, LOOK_TH + 0.04, 2.4), k0 = rimPt(MAIN, LOOK_TH + 0.072, 2.3), gry = yawTo(g0, k0) - 0.35, gMid: V3 = [(g0[0] + k0[0]) / 2, 0, (g0[2] + k0[2]) / 2];
const gHead: V3 = [g0[0] + Math.sin(gry) * 0.25, 1.42, g0[2] + Math.cos(gry) * 0.25];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const kb37 = deckPt(kaiU(37), 37), kb40 = deckPt(kaiU(40.6), 40.6), hang = hangPt(42.4);
const KRY = yawTo(KB, [(CROWD[0][0] + CROWD[3][0]) / 2, (CROWD[0][1] + CROWD[3][1]) / 2]), CRY = yawTo(KB, [UPM.c[0], UPM.c[2]]), toK = yawTo(GB, KB), hayToG = yawTo(KHAY, GHAY1);
const sisUp: V3 = [SIS_P[0] + UPM.c[0] - MAIN.c[0], SIS_P[1] + UPM.c[1] - MAIN.c[1], SIS_P[2] + UPM.c[2] - MAIN.c[2]];
const sisOut: V3 = [SIS_P[0] + Math.cos(LOOK_TH) * 0.3, 0, SIS_P[2] + Math.sin(LOOK_TH) * 0.3];
export const TAKES: Take[] = [
  // ---------------------------------------------------------------- HOOK
  T('h_sky', 'EWS: Skyhaven, islands floating over a sea of clouds, morning sun', K(R.h_sky, [P(6, -9, -6, 31)], 'WS', 30, 6, 34, {push: 1.05, arc: 8, crane: 3})),
  T('h_islands', 'down the main street from above: bunting, cottages, people, the windmill turning', K(R.h_islands, [P(-8, 1.5, 0, 11)], 'WS', 96, 24, 38, {push: 1.04, arc: -6})),
  T('h_clouds', 'under the rim: the island hangs above the clouds, waterfall into the white', K(R.h_clouds, [P(4, -16, 36, 21)], 'WS', 18, -4, 36, {push: 1.02, crane: 6, arc: 5})),
  T('h_edge', 'a beach ball rolls under the fence and off the edge, a kid stops at the fence', K(R.h_edge, [Pv(rimBall, 3.0)], 'FS', azOut(BALL_TH) + 42, 5, 40, {push: 1.04, arc: 8})),
  T('h_never', 'the ball drops past the rock into the cloud tops: a puff, gone', K(R.h_never, [Pv(outBall, 3.2, 0)], 'FS', azOut(BALL_TH) + 150, 6, 40, {push: 1.06, crane: -6})),
  // ---------------------------------------------------------------- WORLD
  T('w_bridges', 'rope bridges connect the islands: people cross the long bridge to the school island', K(R.w_bridges, [Pv(bridgePt(0.36), 5.2, 0.9)], 'FS', azBridge + 28, 4, 36, {push: 1.04, arc: -10})),
  T('w_bakery', 'the bakery island drifts by the north rim, the baker waves', K(R.w_bakery, [Pv(bak, 4.4, 2.0)], 'WS', bakIn + 30, 8, 38, {push: 1.05, arc: -7})),
  T('w_bread', 'the baker tosses a loaf across the gap, the lady at the fence catches it', K(R.w_bread, [Pv(loafMid, 4.2)], 'FS', bakIn - 72, 9, 40, {push: 1.04, arc: 6})),
  T('w_rope', 'kids ride to school on the zip rope, laughing', K(R.w_rope, [Pv(zipMid, 2.2, -1.25)], 'FS', zipAz - 125, 4, 40, {push: 1.04, arc: 8})),
  T('w_grandma', "grandma's island: one tiny cottage that fills it, grandma waves at her door", K(R.w_grandma, [Pv(GRANNY.c, 6.5, 1.0)], 'WS', grannyFront + 22, 10, 38, {push: 1.05, arc: 7})),
  T('w_dog', 'her dog lives on the roof: wagging on the ridge', K(R.w_dog, [Pv(ridge, 1.0, 0.45)], 'FS', dogAz + 55, 8, 40, {push: 1.06, arc: -6})),
  // ---------------------------------------------------------------- THE RULE
  T('r_sign', 'the only rule, painted on the sign at the lookout: NEVER LOOK OVER THE EDGE', K(R.r_sign, [Pv(SIGN_P, 1.25, 1.6)], 'FS', azIn(LOOK_TH - 0.075) + 12, 3, 38, {push: 1.08})),
  T('r_edge', 'people walk past the fence eyes front; a mum covers her kid\'s eyes', K(R.r_edge, [Pv(rimPt(MAIN, LOOK_TH + 0.14, 3.3), 2.4, 1.0)], 'FS', azIn(LOOK_TH + 0.14) + 38, 6, 40, {push: 1.04, arc: -8})),
  T('r_year', 'every year someone does: a man glances round, leans over the rail, looks down', K(R.r_year, [Pv(FALLER_P, 1.3, 1.35)], 'FS', azOut(LOOK_TH + 0.07) - 18, -10, 40, {push: 1.06, arc: 5})),
  T('r_falls', 'and every year someone falls: he tips over the fence and drops, people run to the rail', K(R.r_falls, [Pv(rimPt(MAIN, LOOK_TH + 0.07, -1.5), 6.5, -1.5)], 'FS', azOut(LOOK_TH + 0.07) + 28, -6, 40, {push: 1.03, crane: -3})),
  // ---------------------------------------------------------------- KAI
  T('k_me', 'Me? Kai waves (orange hoodie, harness, three ropes up to the wire)', K(R.k_me, [P(6, 1.3, KAI_Z, 0.6)], 'FS', 74, 3, 40, {push: 1.05, arc: 6})),
  T('k_trip', 'the clumsiest kid in town: walking, he trips flat on his face', K(R.k_trip, [P(3.4, 0.7, KAI_Z, 1.7)], 'FS', 112, 5, 40, {push: 1.03, arc: 5})),
  T('k_nothing', 'I trip over nothing: face down on a clean street, kids laughing', K(R.k_nothing, [P(4.4, 0.35, KAI_Z, 1.4)], 'FS', 100, 4, 40, {push: 1.05, arc: -5})),
  T('k_ropes', "three safety ropes: Kai tugs one, looks up at the wire", K(R.k_ropes, [P(3.6, 1.75, KAI_Z, 1.3)], 'FS', 100, -8, 40, {push: 1.04, crane: 3})),
  T('k_ropes2', 'since I was four: Kai walks down the street under the wire, rings sliding', K(R.k_ropes2, [P(6.4, 1.0, KAI_Z - 0.4, 3.0)], 'FS', -91, 8, 38, {push: 1.04, arc: 4})),
  // ---------------------------------------------------------------- GRANDPA (ten years ago)
  T('g_grandpa', 'grandpa was the only one who didn\'t laugh: he helps little Kai up', K(R.g_grandpa, [P(-11.2, 0.6, KAI_Z - 0.2, 1.6)], 'FS', -90, 50, 40, {push: 1.04, arc: -5})),
  T('g_fell', 'before he fell: grandpa and little Kai at the lookout, looking out over the clouds', K(R.g_fell, [Pv(gMid, 1.8, 1.0)], 'FS', azIn(LOOK_TH + 0.056) + 8, 5, 40, {push: 1.04, crane: 2})),
  T('g_told', 'he told me: grandpa bends to Kai', K(R.g_told, [Pv(gMid, 1.25, 0.95)], 'FS', azIn(LOOK_TH + 0.056) + 12, 6, 40, {push: 1.05, arc: 6})),
  T('g_line', '"If you ever fall, Kai... don\'t scream." (lip sync)', K(R.g_line, [Pv(gHead, 0.42)], 'FS', deg(gry) - 38, -14, 40, {push: 1.05, arc: -4})),
  T('g_eyes', '"Keep your eyes open." two fingers at his eyes', K(R.g_eyes, [Pv(gHead, 0.33, 0.06)], 'FS', deg(gry) - 30, -12, 40, {push: 1.07})),
  // ---------------------------------------------------------------- THE INCIDENT
  T('i_bridge', 'one day, on the bridge to school: Kai and kids walking, his ropes clipped to the rail', K(R.i_bridge, [Pv(kb37, 2.3, 0.9)], 'FS', azWalk + 28, 6, 40, {push: 1.04, arc: -6})),
  T('i_wind', 'the wind came: the whole bridge swings, wind streaks', K(R.i_wind, [Pv(deckPt(0.32, 38.5), 6.0, 0.5)], 'FS', azBridge + 12, 4, 40, {push: 1.03, arc: 6})),
  T('i_grab', 'everyone grabs the rails', K(R.i_grab, [Pv(deckPt(0.37, 39.8), 1.7, 1.0)], 'FS', azWalk + 150, 9, 40, {push: 1.04, arc: 5})),
  T('i_me', 'Me? Kai, worried, looks at his feet', K(R.i_me, [Pv(kb40, 0.45, 1.25)], 'FS', azWalk + 22, 2, 40, {push: 1.06})),
  T('i_trip', 'I tripped: he stumbles under the rail and off the side', K(R.i_trip, [Pv(add(kb40, [BN[0] * 1.1, 0, BN[1] * 1.1]), 2.1, -0.4)], 'FS', azBN + 24, 8, 40, {push: 1.03})),
  T('i_snap1', 'SNAP: the first rope breaks at the clip', K(R.i_snap1, [Pv(railPt(kaiU(41.9) - 0.022, 41.9), 0.8, -0.5)], 'FS', azBN + 35, 22, 40, {push: 1.06})),
  T('i_snap2', 'SNAP: Kai hangs under the bridge, the second rope goes', K(R.i_snap2, [Pv(hang, 0.6, 1.3)], 'FS', azBN + 160, -14, 40, {push: 1.06})),
  T('i_snap3', 'SNAP: the last rope; Kai drops', K(R.i_snap3, [Pv(add(hang, [-BN[0] * 0.9, 0, -BN[1] * 0.9]), 3.0, 1.0)], 'FS', azBN + 62, 2, 40, {push: 1.03, crane: -4})),
  T('i_all', 'all three ropes: from the bridge, Kai falls away into the clouds', K(R.i_all, [Pv(hangPt(43.5), 8.5, -9)], 'FS', azBN + 10, 70, 40, {push: 1.04})),
  // ---------------------------------------------------------------- THE FALL
  T('f_fall', 'I fell through the clouds: falling with him, clouds rushing up', K(R.f_fall, [Pv(FALLP, 1.1, 0.9)], 'FS', 30, 12, 42, {push: 1.04, arc: 10})),
  T('f_scream', 'I wanted to scream: mouth open... hands clamp over it', K(R.f_scream, [Pv(FALLP, 0.42, 1.35)], 'FS', 32, 5, 40, {push: 1.06, arc: -5})),
  T('f_open', 'but I kept my eyes open: wide eyes', K(R.f_open, [Pv(FALLP, 0.3, 1.38)], 'FS', 28, 3, 40, {push: 1.12})),
  // ---------------------------------------------------------------- BELOW
  T('d_under', 'and under the clouds: Kai drops out of the cloud ceiling (from below)', K(R.d_under, [Pv(HAY, 3.0, 146)], 'FS', 139, -48, 44, {push: 1.04, arc: 6})),
  T('d_town', 'there was a town: the whole province, downtown towers, hills', K(R.d_town, [P(2170, 10, -10, 30)], 'WS', -95, 14, 46, {push: 1.03, arc: 5})),
  T('d_sunny', 'sunny: street level in the park', K(R.d_sunny, [P(1995, 3, 8, 14)], 'WS', 30, 6, 40, {push: 1.03})),
  T('d_green', 'green: the park from above, oak, pond, gazebo', K(R.d_green, [P(2000, 2, 0, 24)], 'WS', 20, 16, 40, {push: 1.03, arc: 6})),
  T('d_kids', 'kids playing ball on the field', K(R.d_kids, [P(2026, 0.8, 12, 4.8)], 'FS', 30, 8, 40, {push: 1.04, arc: 6})),
  T('d_hay', 'I landed in a haystack: POOF', K(R.d_hay, [Pv(HAY, 3.2, 1.5)], 'FS', 40, 6, 40, {push: 1.03})),
  T('d_man', 'a man in a fishing hat walks up and holds out his hand', K(R.d_man, [P((KHAY[0] + GHAY1[0]) / 2 + 0.6, 1.3, (KHAY[2] + GHAY1[2]) / 2, 2.2)], 'FS', 15, 6, 40, {push: 1.04, arc: 5})),
  T('d_took', '"Took you long enough, Kai." (lip sync)', K(R.d_took, [Pv(GHAY1, 0.45, 1.5)], 'FS', deg(yawTo(GHAY1, KHAY)) + 25, 2, 40, {push: 1.05})),
  T('d_grandpa', 'Grandpa. Kai stares', K(R.d_grandpa, [Pv(KHAY, 0.42, 1.1)], 'FS', deg(hayToG) - 20, 4, 40, {push: 1.06})),
  T('d_everyone', 'everyone who ever fell was here: they come waving (the man in the red jacket too)', K(R.d_everyone, [P(KB[0] + 2, 1, KB[2] - 2.5, 5.5)], 'FS', -25, 10, 40, {push: 1.03, arc: 6})),
  T('d_free', 'laughing. free.', K(R.d_free, [P(KB[0] + 1.5, 1.0, KB[2] - 1.5, 4.6)], 'FS', -40, 22, 40, {push: 1.03, arc: -6})),
  // ---------------------------------------------------------------- THE TWIST
  T('t_up', 'then I looked up', K(R.t_up, [Pv(KB, 0.55, 1.2)], 'FS', deg(KRY) + 15, 30, 40, {push: 1.05})),
  T('t_sky', 'from down here, our islands... (they hang in the sky)', K(R.t_sky, [Pv(UPM.c, 42)], 'FS', 10, -62, 50, {push: 1.05})),
  T('t_cages', 'they were cages', K(R.t_cages, [P(2000, 232, -78, 30)], 'WS', 0, -60, 50, {push: 1.03})),
  T('t_chains', 'hanging on chains: up the chain into the sky', K(R.t_chains, [P(2000, 420, -78, 40)], 'FS', 0, -70, 50, {push: 1.04, crane: -4})),
  T('t_grandpa', '"We didn\'t fall, Kai," (lip sync)', K(R.t_grandpa, [Pv(GB, 0.45, 1.55)], 'FS', deg(toK) + 25, 2, 40, {push: 1.05})),
  T('t_said', 'Grandpa said: the two of them from behind, looking up at the cages', K(R.t_said, [P((KB[0] + GB[0]) / 2, 1.5, (KB[2] + GB[2]) / 2, 1.7)], 'FS', deg(CRY) + 180, -6, 42, {push: 1.04})),
  T('t_out', '"We got out." Grandpa grins', K(R.t_out, [Pv(GB, 0.6, 1.45)], 'FS', deg(toK) + 35, 3, 40, {push: 1.05})),
  // ---------------------------------------------------------------- THE ENDING
  T('e_edge', 'up at the edge (long lens from the ground): a tiny figure at the cage rim', K(R.e_edge, [Pv(sisUp, 5, 1.2)], 'FS', azOut(LOOK_TH), -16, 20, {push: 1.08})),
  T('e_face', 'a little face looked down: the sister peeks over the edge (from below the rim)', K(R.e_face, [Pv(sisOut, 0.9, 1.4)], 'FS', azOut(LOOK_TH) + 10, -25, 40, {push: 1.05})),
  T('e_sister', 'my sister', K(R.e_sister, [Pv(sisOut, 0.4, 1.45)], 'FS', azOut(LOOK_TH) + 5, -11, 40, {push: 1.06})),
  T('e_rule', 'in this town there\'s only one rule: she glances at the sign', K(R.e_rule, [P((SIS_P[0] + SIGN_P[0]) / 2, 1.1, (SIS_P[2] + SIGN_P[2]) / 2, 1.8)], 'FS', azIn(LOOK_TH - 0.03) + 20, 5, 40, {push: 1.04, arc: 5})),
  T('e_never', 'never look over the edge: her eyes, looking down', K(R.e_never, [Pv(sisOut, 0.28, 1.48)], 'FS', azOut(LOOK_TH) - 8, -18, 40, {push: 1.12})),
  T('e_once', 'because once you see what\'s down here: they all wave up', K(R.e_once, [P(KB[0] + 2, 1, KB[2] - 2, 6)], 'FS', deg(KRY), 55, 40, {push: 1.03, arc: 5})),
  T('e_jump', "you'll jump: she climbs onto the fence rail, grinning", K(R.e_jump, [Pv(sisOut, 1.0, 1.0)], 'FS', azOut(LOOK_TH) + 20, -8, 40, {push: 1.05})),
];
export const KICKS: Kick[] = [...SNAP.map((t) => ({t: t + 0.02, a: 0.6, z: 0.05})), {t: T_LAND + 0.02, a: 0.7, z: 0.05}, {t: 38.1, a: 0.3, z: 0.02}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [...SNAP.map((t) => ({t, a: 0.28})), {t: 66.62, a: 0.2}];
void rimR; void hayToG; void KAI_Z;
