// The cast of "I Can See Everyone's Last Words": our own characters, anime-inspired (soft layered hair with a sheen,
// big coloured irises), in layered everyday clothes with textured fabrics.
//   KAI       11: fluffy chestnut hair with a side-swept fringe, teal eyes; an open navy bomber jacket over a white tee,
//             charcoal joggers, white sneakers with a red stripe, the yellow knit bracelet Mom made him (left wrist).
//             KAI_PJ: soft blue pyjamas (night).
//   OLD_KAI   the man in the gray hood: Kai grown up (the same hair, the same teal eyes), a gray hoodie (hood up, his
//             face in its shadow), dark jeans, the same bracelet, old and faded. OLD_KAI_DOWN: the hood fallen back.
//   MOM       long soft waves of dark-brown hair with curtain bangs, amber eyes; a dusty-rose cardigan over a cream
//             blouse, jeans, a thin gold necklace. MOM_WORK: with her green florist's apron.
//   LEO       his best friend: warm ginger hair, green eyes, an orange hoodie (hood down), khaki cargo pants.
//   REX       the bully: spiky black hair, grey eyes, a red varsity jacket with white cuffs over a black tee, a chain.
//   PAK       the baker: a white baker's cap, a moustache, a cream shirt and a white apron.
//   GRANDMA   a silver bun, glasses, a lilac cardigan.
//   FOLK      townsfolk in casual layers; KIDS in the school yard.
import type { Look } from "../blocky/Blocky";

const SKIN = "#f4caa4";
export const BRACELET = "#f2c41a";
export const BRACELET_OLD = "#b8a676";
export const KAI: Look = {
  skin: SKIN, shirt: "#22406a", pants: "#34383f", shoes: "#f4f4f0", sole: "#e8e4dc", hair: "#5e3522", hairStyle: "kai",
  accent: "#ffffff", print: "none", cheeks: "blush", eyeScale: 1.34, iris: "#22a89c", tee: "#f6f4ee", cuffs: "#1a3050",
  kicks: "#d8302a", pantsStyle: "joggers", fabric: { top: "cotton", bottom: "knit" }, acc: { bracelet: BRACELET },
};
export const KAI_PJ: Look = { ...KAI, shirt: "#8aaad4", pants: "#8aaad4", tee: undefined, cuffs: "#7090c0", pantsStyle: undefined, print: "star", accent: "#f4e8a0", fabric: { top: "cotton", bottom: "cotton" } };
export const OLD_KAI: Look = {
  skin: "#eebf98", shirt: "#6c7078", pants: "#2a3246", shoes: "#3a3634", sole: "#1e1c1a", hair: "#5e3522", hairStyle: "kai",
  accent: "#ffffff", print: "none", cheeks: "none", eyeScale: 1.2, iris: "#22a89c", pantsStyle: "jeans", cuffs: "#5c6068",
  fabric: { top: "knit", bottom: "denim" }, acc: { hoodUp: ["#6c7078", "#585c64"], bracelet: BRACELET_OLD },
};
export const OLD_KAI_DOWN: Look = { ...OLD_KAI, acc: { hood: ["#6c7078", "#585c64"], bracelet: BRACELET_OLD } };
export const MOM: Look = {
  skin: SKIN, shirt: "#d48a8c", pants: "#4a5a7a", shoes: "#c8986a", sole: "#5a3a22", hair: "#3a2216", hairStyle: "wave",
  accent: "#ffffff", print: "none", cheeks: "blush", eyeScale: 1.2, lashes: true, iris: "#c8842a", tee: "#f6eedc",
  cuffs: "#c07a7c", pantsStyle: "jeans", fabric: { top: "knit", bottom: "denim" }, acc: { necklace2: "#e8c060" },
};
export const MOM_WORK: Look = { ...MOM, acc: { necklace2: "#e8c060", apron: "#5a8a5e" } };
export const LEO: Look = {
  skin: "#f6d2b0", shirt: "#e8782a", pants: "#8a7c5a", shoes: "#f4f4f0", sole: "#3a3a3a", hair: "#c06a2a", hairStyle: "haru",
  accent: "#ffffff", print: "none", cheeks: "freckles", eyeScale: 1.3, iris: "#3a9a4a", pantsStyle: "cargo", kicks: "#2a6ad8",
  fabric: { top: "knit", bottom: "cotton" }, acc: { hood: ["#e8782a", "#d06a1e"] },
};
export const REX: Look = {
  skin: "#e8b48a", shirt: "#a8262c", pants: "#2a2c34", shoes: "#1e1e22", sole: "#f0f0f0", hair: "#16181f", hairStyle: "ren",
  accent: "#ffffff", print: "none", cheeks: "none", eyeScale: 1.2, iris: "#6a7080", tee: "#1a1a1e", cuffs: "#f0f0f0",
  pantsStyle: "joggers", fabric: { top: "cotton", bottom: "knit" }, acc: { necklace2: "#c8c8d0" },
};
export const PAK: Look = {
  skin: "#eebc92", shirt: "#f4efe4", pants: "#4a4440", shoes: "#3a2a22", sole: "#1e1612", hair: "#2a2420", hairStyle: "bald",
  accent: "#ffffff", print: "none", cheeks: "blush", eyeScale: 1.05, iris: "#5a4030", fabric: { top: "cotton", bottom: "cotton" },
  acc: { apron: "#ffffff", mustache: "#2e2420", hat: ["#fbfbf8", "#e8e4dc"] },
};
export const GRANDMA: Look = {
  skin: "#eec4a0", shirt: "#9a7ab8", pants: "#5a4a5a", shoes: "#3a2a22", sole: "#1e1612", hair: "#dedee6", hairStyle: "bun",
  accent: "#d8b060", print: "none", cheeks: "blush", eyeScale: 1.02, iris: "#6a5040", tee: "#f4efe8", cuffs: "#8a6aa8",
  fabric: { top: "knit", bottom: "cotton" }, acc: { glasses: "#b89040" },
};
const folk = (shirt: string, tee: string | undefined, pants: string, hair: string, hs: Look["hairStyle"], skin: string, iris: string, o: Partial<Look> = {}): Look => ({
  skin, shirt, tee, pants, shoes: "#3a2e28", sole: "#1e1814", hair, hairStyle: hs, accent: "#ffffff", print: "none", cheeks: "none",
  eyeScale: 1.15, iris, fabric: { top: "knit", bottom: "cotton" }, ...o,
});
export const FOLK: Look[] = [
  folk("#3a6a8a", "#f4f0e6", "#3a3a44", "#1e1a1a", "ren", "#e8bc94", "#4a3a2a", { pantsStyle: "jeans" }),
  folk("#e8a2a8", undefined, "#4a4a5a", "#2a1a14", "bob", "#f6d0b0", "#8a4a2a", { lashes: true, cheeks: "blush", acc: { skirt: "#5a6a9a" } }),
  folk("#5a7a4a", "#f0ead8", "#5a4a3a", "#5a3a22", "haru", "#c8946a", "#2a2a2a", { acc: { bag: "#8a5a3a" } }),
  folk("#f0b040", undefined, "#2a3a5a", "#3a2418", "pony2", "#f2c6a0", "#3a6ad8", { lashes: true, cheeks: "blush", pantsStyle: "jeans" }),
  folk("#7a5a9a", "#f4efe8", "#3a3440", "#d8d8dc", "bun", "#eec4a0", "#5a4a3a", { lashes: true, acc: { glasses: "#2a2a30" } }),
  folk("#2e4a6a", undefined, "#6a6a70", "#6a4a2a", "ren", "#f2c6a0", "#3a8a5a", { acc: { cap: ["#c8302a", "#c8302a"] } }),
  folk("#c8484a", "#f4f0e0", "#2a2a34", "#1e1a26", "flow", "#f6d0b0", "#d84a6a", { lashes: true, cheeks: "blush" }),
  folk("#4a4a54", "#d8e4f0", "#2a3040", "#2a2a30", "haru", "#e8b48a", "#4a4a8a", { acc: { tie: "#2a4a8a" } }),
  folk("#e8d8b0", undefined, "#5a4a3a", "#8a5a2a", "bob", "#8a5a3a", "#3a2a1a", { lashes: true, cheeks: "blush" }),
  folk("#3a8a7a", "#f4f4f0", "#3a3a3a", "#141418", "sora", "#a8724a", "#2a2a2a", { pantsStyle: "cargo" }),
];
/** the townsfolk's last words (funny, sad, ordinary) */
export const FOLK_WORDS = ["Is it raining?", "Watch this!", "Where are my keys?", "Who's there?", "I'll be right back.", "Okay, one more.", "Bless you!", "That's my cat!", "Oops.", "Tell her I'm sorry."];
const kid = (shirt: string, pants: string, hair: string, hs: Look["hairStyle"], skin: string, iris: string, bag: [string, string], o: Partial<Look> = {}): Look => ({
  skin, shirt, pants, shoes: "#f4f4f0", sole: "#3a3a3a", hair, hairStyle: hs, accent: "#ffffff", print: "none", cheeks: "blush",
  eyeScale: 1.3, iris, fabric: { top: "cotton", bottom: "cotton" }, acc: { backpack: bag }, ...o,
});
export const KIDS: Look[] = [
  kid("#4a8ad8", "#3a3a44", "#1e1a26", "flow", "#f6d0b0", "#3a7ad8", ["#e84a6a", "#f4d040"], { lashes: true }),
  kid("#f4d040", "#2a3a5a", "#5a3a22", "haru", "#e8b48a", "#3a8a5a", ["#2a6ad8", "#f0f0f0"]),
  kid("#e86a8a", "#4a4a5a", "#8a4a2a", "bob", "#f4caa4", "#c86a2a", ["#3aa86a", "#f0f0f0"], { lashes: true }),
  kid("#5aa86a", "#3a3a44", "#14161e", "ren", "#c8946a", "#8a5a2a", ["#f08a2a", "#2a2a2a"]),
  kid("#9a7ad8", "#2a2a34", "#d86a8a", "pony2", "#f6d0b0", "#d84a8a", ["#2ab0c8", "#f0f0f0"], { lashes: true }),
];
export const SC = { kid: 0.88, adult: 1.12, old: 1.02 };
