// The cast of "The Game Town": our own characters, trendy avatar-style streetwear in textured fabrics.
//   MAX    10: soft dark-brown hair, warm brown eyes; an orange varsity jacket over a white tee, jeans, white sneakers
//          with blue stripes, a navy-and-yellow backpack. MAX_HOME: a grey hoodie (breakfast).
//   ZOE    10: black puffs, round glasses, violet eyes; a sunshine-yellow hoodie, purple joggers, pink sneakers.
//   BRICK  12, the biggest kid in school (broad build, a head taller): short dark hair, a red number jersey, grey cargo
//          pants, black sneakers.
//   MOM    a warm red cardigan, a brown ponytail. TEACHER: a blue cardigan, glasses, a bun.
//   KIDS   schoolkids with backpacks; FOLK: grown-ups on Main Street (no bars).
import type { Look } from "../blocky/Blocky";
import { FOLK as FOLK_W, KIDS as KIDS_W } from "../words/cast";

export const MAX: Look = {
  skin: "#e8b48a", shirt: "#e8762a", tee: "#f6f6f2", pants: "#4a6a9a", shoes: "#f6f6f4", sole: "#d8d8d8", hair: "#3a2418", hairStyle: "sora",
  accent: "#ffffff", print: "none", cheeks: "none", eyeScale: 1.34, iris: "#8a5a2a", cuffs: "#24305a", pantsStyle: "jeans", kicks: "#2a6ad8",
  fabric: { top: "cotton", bottom: "denim" }, acc: { backpack: ["#24305a", "#f0c040"] },
};
export const MAX_HOME: Look = { ...MAX, shirt: "#9aa0a8", tee: undefined, cuffs: "#8a9098", acc: { hood: ["#9aa0a8", "#8a9098"] }, fabric: { top: "knit", bottom: "denim" } };
export const ZOE: Look = {
  skin: "#8a5a3a", shirt: "#f4c430", pants: "#6a4aa8", shoes: "#f8b8d0", sole: "#f0f0f0", hair: "#141016", hairStyle: "puffs",
  accent: "#ffffff", print: "none", cheeks: "blush", eyeScale: 1.36, lashes: true, iris: "#8a5ae0", cuffs: "#e0b020", pantsStyle: "joggers",
  kicks: "#f060a0", fabric: { top: "knit", bottom: "knit" }, acc: { glasses: "#2a2a30", hood: ["#f4c430", "#e0b020"] },
};
export const BRICK: Look = {
  skin: "#f0c8a2", shirt: "#c8302a", pants: "#6a6c70", shoes: "#1a1a1e", sole: "#3a3a3a", hair: "#2a1a12", hairStyle: "haru",
  accent: "#ffffff", print: "num", cheeks: "freckles", eyeScale: 1.12, iris: "#4a6a3a", pantsStyle: "cargo", build: 1.42,
  fabric: { top: "cotton", bottom: "cotton" },
};
export const MOM: Look = {
  skin: "#e8b48a", shirt: "#b83a3a", tee: "#f4efe4", pants: "#3a3a4a", shoes: "#5a3a2a", sole: "#2a1e16", hair: "#4a2a18", hairStyle: "pony2",
  accent: "#ffffff", print: "none", cheeks: "blush", eyeScale: 1.18, lashes: true, iris: "#6a4428", fabric: { top: "knit", bottom: "cotton" },
};
export const TEACHER: Look = {
  skin: "#f0c8a2", shirt: "#4a6a9a", tee: "#f4f0e8", pants: "#3a3a44", shoes: "#3a2a22", sole: "#1e1612", hair: "#6a4a3a", hairStyle: "bun",
  accent: "#ffffff", print: "none", cheeks: "none", eyeScale: 1.1, lashes: true, iris: "#4a3a2a", fabric: { top: "knit", bottom: "cotton" },
  acc: { glasses: "#b89040" },
};
const KICKS = ["#2a8ae0", "#e0302a", "#30c070", "#f0b020", "#a05ae0"];
export const KIDS: Look[] = [
  ...KIDS_W.map((k, i) => ({ ...k, kicks: KICKS[i % 5] })),
  ...KIDS_W.map((k, i) => ({ ...k, shirt: ["#3ab0a0", "#e86a4a", "#7a8ad8", "#f0a030", "#5a9a4a"][i], hair: ["#5a3420", "#141016", "#8a4a2a", "#2a1a12", "#d8b060"][i], hairStyle: (["kai", "bob", "wave", "spiky", "flow"] as const)[i], kicks: KICKS[(i + 2) % 5], acc: { backpack: [["#d84a4a", "#f0f0f0"], ["#3a6ad8", "#f0c040"], ["#2aa86a", "#f0f0f0"], ["#f0a030", "#2a2a2a"], ["#8a4ad8", "#f0f0f0"]][i] as [string, string] } })),
];
export const FOLK: Look[] = FOLK_W;
export const SC = { kid: 0.88, brick: 1.0, adult: 1.12 };
