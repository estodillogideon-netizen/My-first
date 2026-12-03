import { stageAt } from "../src/game/stage";
import { camFor } from "../src/game/shots";
import { SHOTS } from "../src/game/time";
import { facePoint } from "../src/library/characters";
for (const id of process.argv.slice(2)) {
  const s = SHOTS.find((r) => r.id === id)!;
  const t = (s.t + s.end) / 2;
  const st = stageAt(t, id);
  const c = camFor(id, t, st);
  console.log(id, "cam", c.pos.map((v) => v.toFixed(2)).join(","), "look", c.look.map((v) => v.toFixed(2)).join(","));
  for (const h of st.hums.slice(0, 4)) { const f = facePoint(h.pose, h.s); console.log("   ", h.key, "pos", h.pose.x.toFixed(2), h.pose.y.toFixed(2), h.pose.z.toFixed(2), "face", f.map((v) => v.toFixed(2)).join(","), "yaw", h.pose.yaw.toFixed(2)); }
}
