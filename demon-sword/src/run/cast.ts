// The cast of "The Running Town": our own characters, styled like the trendy avatars in story videos (clean oversized
// streetwear, fluffy anime hair, big glossy eyes), in realistic textured fabrics.
//   LEO      10: fluffy chestnut hair, blue eyes; a white oversized hoodie (the hood down), black joggers, white sneakers
//            with red stripes, a silver chain. LEO15: five years older (taller, pimples, the joggers way too short: white
//            socks showing). LEO_PJ: grey-blue pyjamas (asleep on the treadmill).
//   MAYA     10: a high black ponytail, violet eyes; a cropped pink jacket over a white tee, a white headband, light jeans.
//            MAYA13: three years older (taller, her hair long and loose).
//   MOM      a teal zip-up running jacket, black leggings, a dark bun; SIS (6): pigtails, a yellow star tee, pink pants.
//   MAYOR    Mayor Grimwood, forever forty-five: slick black hair, a thin moustache, golden eyes; a gold blazer over a white
//            shirt, a red tie, gold trousers, a black top hat with a gold band. MAYOR_OLD: four hundred years at once
//            (bald, a long white beard, deep wrinkles, no hat).
//   SUIT     the man in the hook (a navy suit) and SUIT_OLD (grey hair, wrinkles, a white moustache).
//   MAIL     the mailman; GRAN (a grey bun; GRAN_YOUNG: her black hair back); RUNNERS (townsfolk in sportswear),
//            KIDS (with backpacks), PJ_FOLK (in pyjamas, the night they run out of their houses).
import type { Look } from "../blocky/Blocky";
import { FOLK as FOLK_W, GRANDMA, KIDS as KIDS_W } from "../words/cast";

export const LEO: Look = {
  skin: "#f2c8a2", shirt: "#f4f4f2", pants: "#24242a", shoes: "#f6f6f4", sole: "#d8d8d8", hair: "#5a3420", hairStyle: "kai",
  accent: "#ffffff", print: "none", cheeks: "none", eyeScale: 1.34, iris: "#3a8ae0", cuffs: "#e4e4e0", pantsStyle: "joggers",
  kicks: "#e0302a", fabric: { top: "knit", bottom: "knit" }, acc: { hood: ["#f4f4f2", "#dcdcd8"], necklace2: "#d8dce4" },
};
export const LEO15: Look = { ...LEO, cheeks: "pimples", highwater: "#ffffff", eyeScale: 1.2 };
export const LEO_PJ: Look = { ...LEO, shirt: "#8a9ab4", pants: "#8a9ab4", cuffs: "#7a8aa4", pantsStyle: undefined, kicks: undefined, shoes: "#8a9ab4", sole: "#7a8aa4", acc: {}, fabric: { top: "cotton", bottom: "cotton" } };
export const MAYA: Look = {
  skin: "#f0c09a", shirt: "#f07aa8", tee: "#f8f8f6", pants: "#8aa8d8", shoes: "#f6f6f4", sole: "#e8e8e8", hair: "#16121a", hairStyle: "pony2",
  accent: "#ffffff", print: "none", cheeks: "blush", eyeScale: 1.38, lashes: true, iris: "#9a5ae0", cuffs: "#e06a98", pantsStyle: "jeans",
  kicks: "#f07aa8", fabric: { top: "cotton", bottom: "denim" }, acc: { headband: "#f8f8f6" },
};
export const MAYA13: Look = { ...MAYA, hairStyle: "flow", eyeScale: 1.26 };
export const MOM: Look = {
  skin: "#eebc94", shirt: "#1aa8a0", tee: "#f4f4f2", pants: "#202028", shoes: "#f4f4f2", sole: "#2a2a2a", hair: "#2a1a12", hairStyle: "bun",
  accent: "#ffffff", print: "none", cheeks: "blush", eyeScale: 1.18, lashes: true, iris: "#6a4428", cuffs: "#16908a", kicks: "#1aa8a0",
  fabric: { top: "cotton", bottom: "knit" },
};
export const SIS: Look = {
  skin: "#f4caa4", shirt: "#f8d84a", pants: "#f490b8", shoes: "#f6f6f4", sole: "#e0e0e0", hair: "#5a3420", hairStyle: "twin",
  accent: "#ffffff", print: "star", cheeks: "blush", eyeScale: 1.5, lashes: true, iris: "#3a8ae0", fabric: { top: "cotton", bottom: "cotton" },
};
export const MAYOR: Look = {
  skin: "#f0cca8", shirt: "#d8a830", tee: "#f8f6f0", pants: "#e0b848", shoes: "#f6f4ee", sole: "#c8a030", hair: "#141418", hairStyle: "swept",
  accent: "#ffffff", print: "none", cheeks: "none", eyeScale: 1.05, iris: "#d8a020", cuffs: "#b88a20", fabric: { top: "cotton", bottom: "cotton" },
  acc: { tie: "#a81a1a", mustache: "#141418", hat: ["#16161a", "#e8b840"] },
};
export const MAYOR_OLD: Look = { ...MAYOR, skin: "#e4c0a4", hair: "#f0f0ee", hairStyle: "bald", cheeks: "ancient", eyeScale: 0.95, acc: { tie: "#a81a1a", mustache: "#f4f4f2", beard: "#f4f4f2" } };
export const SUIT: Look = {
  skin: "#ecbe96", shirt: "#26324a", tee: "#f4f4f0", pants: "#26324a", shoes: "#1a1614", sole: "#0e0c0a", hair: "#2a1e16", hairStyle: "ren",
  accent: "#ffffff", print: "none", cheeks: "none", eyeScale: 1.12, iris: "#4a3a2a", fabric: { top: "cotton", bottom: "cotton" }, acc: { tie: "#c8302a" },
};
export const SUIT_OLD: Look = { ...SUIT, hair: "#d8d8dc", cheeks: "wrinkles", acc: { tie: "#c8302a", mustache: "#e8e8ec" } };
export const MAIL: Look = {
  skin: "#c8946a", shirt: "#4a6a9a", pants: "#2a3a5a", shoes: "#1a1614", sole: "#0e0c0a", hair: "#1a1414", hairStyle: "haru",
  accent: "#ffffff", print: "none", cheeks: "none", eyeScale: 1.12, iris: "#3a2a1a", fabric: { top: "cotton", bottom: "cotton" },
  acc: { cap: ["#2a3a5a", "#2a3a5a"], bag: "#7a5232" },
};
export const GRAN: Look = { ...GRANDMA, shirt: "#c86a8a", tee: "#f4efe8", cuffs: "#a85a78", pants: "#3a3a48", kicks: "#c86a8a", shoes: "#f4f4f2", sole: "#d8d8d8" };
export const GRAN_YOUNG: Look = { ...GRAN, hair: "#16121a" };
/** townsfolk in running gear (joggers, sneakers with coloured stripes, some headbands) */
const KICKS = ["#2a8ae0", "#e0302a", "#30c070", "#f0b020", "#a05ae0"];
export const RUNNERS: Look[] = FOLK_W.map((f, i) => ({
  ...f, shoes: "#f4f4f2", sole: "#d8d8d8", kicks: KICKS[i % KICKS.length], pantsStyle: f.pantsStyle ?? "joggers",
  acc: { ...(f.acc ?? {}), ...(i % 3 === 0 ? { headband: KICKS[(i + 2) % KICKS.length] } : {}), bag: undefined },
}));
export const KIDS: Look[] = KIDS_W.map((k, i) => ({ ...k, kicks: KICKS[(i + 1) % KICKS.length] }));
/** the town in pyjamas (the night they run out of their houses) */
const PJ = ["#8a9ab4", "#d8a0b0", "#a8c8a0", "#c8b8e0", "#e8d0a0"];
export const PJ_FOLK: Look[] = FOLK_W.map((f, i) => ({ ...f, shirt: PJ[i % PJ.length], pants: PJ[i % PJ.length], tee: undefined, pantsStyle: undefined, cuffs: undefined, shoes: "#f0e8e0", sole: "#d8d0c8", fabric: { top: "cotton", bottom: "cotton" }, acc: f.acc?.glasses ? { glasses: f.acc.glasses } : {} }));
/** grandpas (white hair, cardigans) for the walkers */
export const GRANDPAS: Look[] = [
  { ...FOLK_W[7], hair: "#e8e8ec", hairStyle: "bald", shirt: "#8a6a4a", tee: "#f0e8dc", cheeks: "wrinkles", acc: { mustache: "#f0f0f2", glasses: "#3a3a40" } },
  { ...FOLK_W[2], hair: "#dcdce0", hairStyle: "haru", shirt: "#5a7a9a", tee: "#f0ece4", cheeks: "wrinkles", acc: { beard: "#e8e8ec" } },
];
export const SC = { kid: 0.88, teen: 1.02, kid13: 0.96, adult: 1.12, sis: 0.66, old: 1.06 };
