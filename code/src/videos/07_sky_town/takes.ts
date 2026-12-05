// 07 SKY TOWN v1 — one take per beat of the voice. Smooth, realistic camera: every shot is a slow continuous move (arc / crane /
// push with an in-out ease), no snap pushes at the cuts (settle 0), moving subjects followed with a wide smoothing window.
// az 0 = camera on +z looking -z. Sky world: sun from the south-east (+x +z), so az ~20..70 is front light.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {MAIN, rimPt, rimR, bridgePt, BRIDGE_A, BRIDGE_B, BALL_TH, bakery, LADY, azIn, azOut} from './places';
export const PROPS: Props = {};
type V3 = [number, number, number];
const P = (x: number, y: number, z: number, r: number) => `pos:${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)},${r}`;
const Pv = (p: V3, r: number, dy = 0) => P(p[0], p[1] + dy, p[2], r);
const SM: Partial<Setup> = {settle: [0, 0.01], ease: 'io', track: 16, smooth: 8};
const T = (name: string, why: string, k: ReturnType<typeof K>): Take => ({name, why, keys: [{...SM, ...k}]});
const deg = (a: number) => a * 180 / Math.PI;
// bridge side (south-east face, toward the sun)
const bdx = BRIDGE_B[0] - BRIDGE_A[0], bdz = BRIDGE_B[2] - BRIDGE_A[2], azBridge = deg(Math.atan2(-bdz, bdx));
const bak = bakery(8.4), bakIn = deg(Math.atan2(-bak[0], -bak[2]));
const loafMid: V3 = (() => { const b = bakery(9.4); return [(b[0] + LADY[0]) / 2, 1.4, (b[2] + LADY[2]) / 2]; })();
const rimBall = rimPt(MAIN, BALL_TH, 4.0, 0.6), outBall = rimPt(MAIN, BALL_TH, -5, -37);
export const TAKES: Take[] = [
  // ---------------------------------------------------------------- HOOK
  T('h_sky', 'EWS: Skyhaven, islands floating over a sea of clouds, morning sun', K(R.h_sky, [P(6, -9, -6, 31)], 'WS', 30, 6, 34, {push: 1.05, arc: 8, crane: 3})),
  T('h_islands', 'down the main street from above: bunting, cottages, people, the windmill turning', K(R.h_islands, [P(-8, 1.5, 0, 11)], 'WS', 96, 24, 38, {push: 1.04, arc: -6})),
  T('h_clouds', 'under the rim: the island hangs above the clouds, waterfall into the white', K(R.h_clouds, [P(4, -16, 36, 21)], 'WS', 18, -4, 36, {push: 1.02, crane: 6, arc: 5})),
  T('h_edge', 'a red ball rolls under the fence and off the edge, a kid stops at the fence', K(R.h_edge, [Pv(rimBall, 3.0)], 'FS', azOut(BALL_TH) + 42, 5, 40, {push: 1.04, arc: 8})),
  T('h_never', 'down at the cloud tops under the rim: the ball drops in, a puff, gone', K(R.h_never, [Pv(outBall, 1.5, 0.6)], 'WS', azOut(BALL_TH) + 160, 10, 38, {push: 1.08, crane: -2})),
  // ---------------------------------------------------------------- WORLD
  T('w_bridges', 'rope bridges connect the islands: people cross the long bridge to the school island', K(R.w_bridges, [Pv(bridgePt(0.36), 5.2, 0.9)], 'FS', azBridge + 28, 4, 36, {push: 1.04, arc: -10})),
  T('w_bakery', 'the bakery island drifts by the north rim, the baker waves', K(R.w_bakery, [Pv(bak, 4.4, 2.0)], 'WS', bakIn + 30, 8, 38, {push: 1.05, arc: -7})),
  T('w_bread', 'the baker tosses a loaf across the gap, the lady at the fence catches it', K(R.w_bread, [Pv(loafMid, 4.2)], 'FS', bakIn - 72, 9, 40, {push: 1.04, arc: 6})),
  // ---------------------------------------------------------------- BELOW (test)
  T('d_under', 'through the cloud floor: the whole province below, downtown towers to the east', K(R.d_under, [P(2170, 10, -10, 30)], 'WS', -95, 14, 46, {push: 1.03, arc: 5})),
  T('d_town', 'the town below: park, oak, pond, homes, farm', K(R.d_town, [P(2000, 2, 0, 24)], 'WS', 20, 16, 40, {push: 1.03, arc: 6})),
  T('d_sunny', 'street level in the park', K(R.d_sunny, [P(1995, 3, 8, 14)], 'WS', 30, 6, 40, {push: 1.03})),
  T('t_cages', 'looking up through the hole: the islands are birdcages', K(R.t_cages, [P(2000, 232, -78, 30)], 'WS', 0, -60, 50, {push: 1.03})),
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = []; export const FLASHES: Flash[] = [];
void rimR;
