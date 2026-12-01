import { stageAt } from "../src/stones/stage";
import { camFor } from "../src/stones/shots";
import { shot } from "../src/stones/time";
import { facePoint } from "../src/library/characters";
for (const id of process.argv.slice(2)) {
  const s = shot(id); const t = (s.t + s.end) / 2;
  const st = stageAt(t, id); const c = camFor(id, t, st);
  console.log(id, "cam", c.pos.map((v) => v.toFixed(2)).join(","), "look", c.look.map((v) => v.toFixed(2)).join(","));
  for (const h of st.hums) console.log("  ", h.key, facePoint(h.pose, h.s).map((v) => v.toFixed(2)).join(","), "yaw", h.pose.yaw.toFixed(2), "pitch", h.pose.pitch.toFixed(2));
}
