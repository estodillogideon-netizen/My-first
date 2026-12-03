// For every shot: are the main characters' faces inside the 9:16 frame (and not too close / behind the lens)?
import { stageAt } from "../src/game/stage";
import { camFor } from "../src/game/shots";
import { SHOTS } from "../src/game/time";
import { facePoint } from "../src/library/characters";
const MAIN = new Set(["max", "zoe", "brick", "mom", "teacher", "k30", "k31", "k50", "k51", "k1", "k60", "k61", "k62", "k63"]);
const only = process.argv.slice(2);
let bad = 0;
for (const s of SHOTS) {
  if (only.length && !only.includes(s.id)) continue;
  const out: string[] = [];
  for (const u of [0.15, 0.5, 0.85]) {
    const t = s.t + u * (s.end - s.t);
    const st = stageAt(t, s.id);
    const c = camFor(s.id, t, st);
    const f = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
    const fl = Math.hypot(f[0], f[1], f[2]);
    const F = f.map((v) => v / fl);
    let R = [F[1] * 0 - F[2] * 1, F[2] * 0 - F[0] * 0, F[0] * 1 - F[1] * 0]; // F x up
    const rl = Math.hypot(R[0], R[1], R[2]);
    R = R.map((v) => v / rl);
    const U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
    const tv = Math.tan((c.fov * Math.PI) / 360), th = tv * 9 / 16;
    for (const h of st.hums) {
      if (!MAIN.has(h.key)) continue;
      const p = facePoint(h.pose, h.s);
      const d = [p[0] - c.pos[0], p[1] - c.pos[1], p[2] - c.pos[2]];
      const z = d[0] * F[0] + d[1] * F[1] + d[2] * F[2];
      if (z <= 0.2) { out.push(`${h.key}@${u}:behind`); continue; }
      const x = (d[0] * R[0] + d[1] * R[1] + d[2] * R[2]) / z / th, y = (d[0] * U[0] + d[1] * U[1] + d[2] * U[2]) / z / tv;
      if (Math.abs(x) > 0.9 || Math.abs(y) > 0.9) out.push(`${h.key}@${u}:(${x.toFixed(2)},${y.toFixed(2)})`);
      if (z < 1.0) out.push(`${h.key}@${u}:close${z.toFixed(2)}`);
    }
  }
  if (out.length) { bad++; console.log(s.id, [...new Set(out)].join(" ")); }
}
console.log(`${bad} shots with framing issues`);
