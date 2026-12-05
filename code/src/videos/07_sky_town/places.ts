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

// ================================================================ v1 full staging (2026-12-05): shared by set.tsx + takes.ts
import {bridgePt as _bp, BRIDGE_A as _BA, BRIDGE_B as _BB, BRIDGE_LEN as _BL, LOOK_RY as _LRY} from '../../engine/kits/sky/sky';
import {HAY as _HAY, X0 as _X0, UP_MAIN as _UPM} from '../../engine/kits/below/below';
import {SHOT_REAL as _R} from './timeline';
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smx = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
export const yawTo = (a: V3 | [number, number], b: V3 | [number, number]) => { const ax = a[0], az = a.length === 3 ? (a as V3)[2] : a[1], bx = b[0], bz = b.length === 3 ? (b as V3)[2] : b[1]; return Math.atan2(bx - ax, bz - az); };
export const deg = (r: number) => r * 180 / Math.PI;
// ---- the street (Kai's ropes run up to a guide wire strung between the south lamp posts)
export const WIRE = {z: 3.3, y: 2.95, x0: -30, x1: 30};
export const KAI_Z = 2.35;
// ---- the bridge: Kai walks to u 0.3, the wind, the trip, he hangs under the bridge on three ropes, snap snap snap, falls
export const SNAP = [41.88, 42.42, 42.89];
export const swayAt = (t: number) => { const w = smx((t - 38.03) / 0.7), calm = 1 - 0.6 * smx((t - 43.5) / 2); return 0.04 * Math.sin(t * 1.3) + w * calm * 0.42 * Math.sin((t - 38.03) * 2.3); };
export const windAt = (t: number) => smx((t - 38.03) / 0.5) * (1 - 0.5 * smx((t - 44) / 1.5));
export const kaiU = (t: number) => 0.3 + 0.9 * (cl(t, 35.0, 38.25) - 38.25) / _BL;
const bdx = _BB[0] - _BA[0], bdz = _BB[2] - _BA[2], bL = Math.hypot(bdx, bdz);
export const BN: [number, number] = [-bdz / bL, bdx / bL];          // the bridge's +side normal (Kai falls off this side)
export const railPt = (u: number, t: number): V3 => _bp(u, 1.05, swayAt(t) * 1.15, 1.05);
export const deckPt = (u: number, t: number, side = 0): V3 => _bp(u, side, swayAt(t));
/** Kai hanging under the bridge (feet point) after the trip; drop = metres fallen after the last snap */
export const hangPt = (t: number): V3 => { const d = deckPt(kaiU(t), t), n = SNAP.filter((s) => t > s).length, jolt = SNAP.reduce((a, s) => a + 0.28 * smx((t - s) / 0.08), 0);
  const fall = t > SNAP[2] + 0.05 ? 0.5 * 9.8 * (t - SNAP[2] - 0.05) ** 2 : 0; void n;
  return [d[0] + BN[0] * 1.75, d[1] - 2.45 - jolt - fall, d[2] + BN[1] * 1.75]; };
// ---- the fall through the clouds (a quiet spot far from the islands; clouds rush up past him)
export const FALLP: V3 = [420, -140, 420];
// ---- below: Kai drops out of the cloud ceiling and lands in the haystack at t 54.5
export const HAY = _HAY;
export const T_LAND = 49.2 + Math.sqrt(2 * 147.6 / 10.5);
export const kaiDrop = (t: number): V3 => [_HAY[0], Math.max(2.4, 150 - 0.5 * 10.5 * (t - 49.2) ** 2), _HAY[2]];
export const KB: V3 = [_X0 - 72, 0, 18.4];                          // Kai standing by the haystack (after d_everyone)
export const GB: V3 = [_X0 - 70.2, 0, 17.2];                        // Grandpa next to him
export const KHAY: V3 = [_HAY[0], 1.15, _HAY[2]];                   // Kai sitting in the hay
export const GHAY0: V3 = [_HAY[0] + 4.6, 0, _HAY[2] + 1.6], GHAY1: V3 = [_HAY[0] + 2.35, 0, _HAY[2] + 0.7];
export const CROWD: [number, number][] = [[-70.5, 13.6], [-68.2, 14.6], [-66.6, 16.6], [-66.2, 19.2], [-72.8, 12.4], [-75.5, 12.0], [-76.6, 13.2], [-64.6, 21.8]].map(([x, z]) => [_X0 + x, z]);
// ---- the twist / the ending
export const UPM = _UPM;
export const SIS_P: V3 = _rp(_M, _LT, 1.62);                  // on tiptoe on the bottom fence rail (fence at 1.4)
export const SIS_RY = _LRY;
export const FALLER_P: V3 = _rp(_M, _LT + 0.07, 1.85);
export const R = _R;
