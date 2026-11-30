// The cast of "The Lie Stones": our own characters, anime-inspired, in realistic everyday clothes (textured fabrics).
//   BOY      10: fluffy black-brown hair, green eyes; an open red flannel shirt over a grey tee, jeans, sneakers.
//            BOY_PJ: soft grey-blue pyjamas. BOY_NIGHT: a dark green hoodie and jeans (he follows Dad out at night).
//   DAD      a broad, muscular mechanic (build 1.32): short dark hair, a short beard, brown eyes; an olive henley with the
//            sleeves rolled up, worn jeans, brown work boots. DAD_WORK: a navy work shirt (the garage).
//   LIAR     a man in a long brown coat (the stone in his pocket); THROWER: a woman in a teal coat.
//   LITTLE   a little boy in yellow pyjamas; HIS_MOM in a cardigan.
//   FOLK, KIDS from "Last Words" (townsfolk in casual layers, kids with backpacks); OLD_WOMAN: a grey bun, a shawl.
import type { Look } from "../blocky/Blocky";
import { FOLK as FOLK_W, GRANDMA, KIDS as KIDS_W } from "../words/cast";

export const BOY: Look = {
  skin: "#f2c8a2", shirt: "#a8322e", pants: "#3a4a6a", shoes: "#f4f4f0", sole: "#c8c8c8", hair: "#2a1e16", hairStyle: "kai",
  accent: "#ffffff", print: "none", cheeks: "freckles", eyeScale: 1.32, iris: "#5a9a4a", tee: "#c8c8c4", cuffs: "#8a2420",
  pantsStyle: "jeans", kicks: "#2a6ad8", fabric: { top: "cotton", bottom: "denim" },
};
export const BOY_PJ: Look = { ...BOY, shirt: "#8a9ab4", pants: "#8a9ab4", tee: undefined, cuffs: "#7a8aa4", pantsStyle: undefined, print: "none", fabric: { top: "cotton", bottom: "cotton" } };
export const BOY_NIGHT: Look = { ...BOY, shirt: "#2e4a34", tee: undefined, cuffs: "#24402a", acc: { hood: ["#2e4a34", "#26402c"] }, fabric: { top: "knit", bottom: "denim" } };
export const DAD: Look = {
  skin: "#d8a47a", shirt: "#5a6a3e", pants: "#3a4458", shoes: "#5a3a22", sole: "#2a1a10", hair: "#2a1e16", hairStyle: "haru",
  accent: "#ffffff", print: "none", cheeks: "none", eyeScale: 1.08, iris: "#6a4428", cuffs: "#4a5832", pantsStyle: "jeans",
  build: 1.32, fabric: { top: "knit", bottom: "denim" }, acc: { beard: "#2a1e16" },
};
export const DAD_WORK: Look = { ...DAD, shirt: "#2a3a5a", cuffs: "#22304a", acc: { beard: "#2a1e16" } };
export const LIAR: Look = {
  skin: "#eebc94", shirt: "#7a5a3a", pants: "#3a3430", shoes: "#2a2220", sole: "#141010", hair: "#3a2a1e", hairStyle: "ren",
  accent: "#ffffff", print: "none", cheeks: "none", eyeScale: 1.1, iris: "#4a3a2a", tee: "#e8e0d0", fabric: { top: "cotton", bottom: "cotton" },
  acc: { coat: "#7a5a3a" },
};
export const THROWER: Look = {
  skin: "#f4caa4", shirt: "#2a7a7a", pants: "#3a3a48", shoes: "#3a2a22", sole: "#1e1612", hair: "#5a3a22", hairStyle: "bob",
  accent: "#ffffff", print: "none", cheeks: "blush", eyeScale: 1.2, lashes: true, iris: "#3a6ad8", fabric: { top: "knit", bottom: "cotton" },
  acc: { coat: "#2a7a7a", scarf: "#e8c048" },
};
export const LITTLE: Look = {
  skin: "#f6d2b0", shirt: "#f4d050", pants: "#f4d050", shoes: "#f0f0f0", sole: "#d8d8d8", hair: "#8a5a2a", hairStyle: "haru",
  accent: "#ffffff", print: "star", cheeks: "blush", eyeScale: 1.45, iris: "#3a8ad8", fabric: { top: "cotton", bottom: "cotton" },
};
export const HIS_MOM: Look = {
  skin: "#eebc94", shirt: "#c88a6a", pants: "#4a4a5a", shoes: "#6a4a3a", sole: "#2a1e16", hair: "#2a1a14", hairStyle: "flow",
  accent: "#ffffff", print: "none", cheeks: "blush", eyeScale: 1.15, lashes: true, iris: "#6a4a2a", tee: "#f4efe4", fabric: { top: "knit", bottom: "cotton" },
};
/** townsfolk, some carrying burlap sacks of stones */
export const FOLK: Look[] = FOLK_W.map((f, i) => (i % 3 === 1 ? { ...f, acc: { ...(f.acc ?? {}), bag: "#9a8058" } } : f));
export const KIDS: Look[] = KIDS_W;
export const OLD_WOMAN: Look = { ...GRANDMA, shirt: "#8a6a5a", tee: "#f0e8dc", acc: { glasses: "#b89040", scarf: "#c8b8a0" } };
export const SC = { kid: 0.88, adult: 1.12, dad: 1.16, little: 0.66 };
