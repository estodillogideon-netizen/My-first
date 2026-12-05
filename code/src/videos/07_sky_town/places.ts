// 07 SKY TOWN — places shared by takes.ts (camera subjects) and set.tsx (staging). World metres.
// SKY world (kits/sky): island tops y 0 (main) / 3 (school) / 5.5 (granny), cloud sea top y -42. Main street along x (z -2.5..2.5).
// BELOW world (kits/below): the town under the clouds, drawn at X0 (2 km east, so the two worlds never share solids), ground y 0,
// the cloud ceiling at y 150, the islands (cages on chains) above it.
export {MAIN, SCHOOL, GRANNY, LOOKOUT, LOOK_RY, LOOK_TH, SIGN_P, BRIDGE_A, BRIDGE_B, BRIDGE_RY, BRIDGE_LEN, bridgePt, zipPt, ZIP_A, ZIP_B, bakeryAt, rimPt, rimR, WELL, WINDMILL, skyCottages} from '../../engine/kits/sky/sky';
type V3 = [number, number, number];
export const PV = 0.06;                                // street pavers top
export const pos = (p: V3, r: number, dy = 0) => `pos:${p[0].toFixed(2)},${(p[1] + dy).toFixed(2)},${p[2].toFixed(2)},${r}`;
import {bakeryAt as _bak, LOOK_TH as _LT, rimPt as _rp, MAIN as _M} from '../../engine/kits/sky/sky';
export const BALL_TH = _LT + 0.32;                     // h_edge: the red ball rolls off the south rim here
export const BAK_T0 = -9.5, BAK_V = 2.0;               // the bakery island drifts by (w_bakery, w_bread)
export const bakery = (t: number) => _bak(t, BAK_T0, BAK_V);
export const LADY_TH = -Math.PI / 2 + 0.02;            // the lady at the north fence who catches the loaf
export const LADY: V3 = _rp(_M, LADY_TH, 2.3);
/** camera az (deg) looking at a rim point from inside the island (camera toward the centre) / from outside */
export const azIn = (th: number) => Math.atan2(-Math.cos(th), -Math.sin(th)) * 180 / Math.PI;
export const azOut = (th: number) => Math.atan2(Math.cos(th), Math.sin(th)) * 180 / Math.PI;
