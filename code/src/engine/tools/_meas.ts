import {robloxPoint, sitHeight} from '../chars/roblox';
import * as C from '../../videos/19_tuesday/cast';
const f = (v: number[]) => v.map((q) => q.toFixed(3)).join(',');
for (const k of ['LEO', 'MOM', 'DAD', 'GRANDMA', 'SOFI', 'LEO30', 'LEO80', 'TEACH_Y'] as const) { const who = (C as any)[k];
  const c = {who, p: [0, 0, 0] as [number, number, number], ry: 0, t: 0, idle: 0};
  console.log(k, 'head', f(robloxPoint(c, 'head')), 'chest', f(robloxPoint(c, 'chest')), 'handR', f(robloxPoint(c, 'handR')), 'sitH', sitHeight(who).toFixed(3)); }
