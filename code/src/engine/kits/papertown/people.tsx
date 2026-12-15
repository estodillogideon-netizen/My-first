// ENGINE kit papertown/people (2026-12-15, 17_papertown): PAPER PEOPLE - the Roblox cast, folded from paper: a neat fold crease at every
// elbow and knee (a dark valley line with a lit ridge beside it), and the things the story needs:
//   lie 0..1  : lies down on the back (falls back about the heels, arms out like a paper doll)
//   flat 0..1 : unfolds perfectly flat (a paper doll on the ground)
//   ink 0..1  : the letter shows through (handwriting over the whole body, world-mapped so it continues the letter on the ground)
//   gloves    : Ivy's gloves (colour), gloveWet 0..1 (the rain soaks through), wrist 0..1 (a crease across her right wrist, ink under it)
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {buildRoblox, poseRoblox, type RobloxP} from '../../chars/roblox';
import {cv} from '../suburb/matlib';
import {NOTE, R, PU, fibre, creaseTex} from './paper';

const PI = Math.PI;
type Rig = ReturnType<typeof buildRoblox>;
let _creaseM: THREE.MeshBasicMaterial[] | null = null;
const creaseMats = () => (_creaseM ??= [new THREE.MeshBasicMaterial({color: '#000000', transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3}),
  new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.16, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3})]);
/** a crease ring round the first mesh of a limb group, at its joint (y = 0 of the group) */
function addCrease(grp: THREE.Group, y: number) {
  const m = grp.children.find((o) => (o as THREE.Mesh).isMesh) as THREE.Mesh | undefined; if (!m) return;
  m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox!, sx = (b.max.x - b.min.x) * m.scale.x, sz = (b.max.z - b.min.z) * m.scale.z, cx = (b.max.x + b.min.x) / 2 * m.scale.x + m.position.x, cz = (b.max.z + b.min.z) / 2 * m.scale.z + m.position.z;
  const [dk, lt] = creaseMats();
  const a = new THREE.Mesh(new THREE.BoxGeometry(sx * 1.035, 0.045, sz * 1.035), dk); a.position.set(cx, y, cz); a.rotation.y = 0; a.rotation.x = 0.12; a.name = 'crease'; grp.add(a);
  const c = new THREE.Mesh(new THREE.BoxGeometry(sx * 1.03, 0.05, sz * 1.03), lt); c.position.set(cx, y - 0.07, cz); c.rotation.x = 0.12; c.name = 'crease'; grp.add(c);
}
// ------------------------------------------------------------------ small handwriting tile (ink that shows through a person)
let _hand: THREE.Texture | null = null;
export function handTile() {
  if (_hand) return _hand; const N = 1024, [c, g] = cv(N, N), r = R(8), words = 'every house every neighbor every street the bakery with the blue door the bridge the swings your laugh like a little bell keep it dry mend every tear'.split(' ');
  g.clearRect(0, 0, N, N); g.textBaseline = 'alphabetic';
  for (let y = 70; y < N + 40; y += 78) { let x = -r() * 80; while (x < N) { const w = words[Math.floor(r() * words.length)]; g.font = `${(54 + r() * 8) | 0}px ${NOTE}`; g.fillStyle = `rgba(22,30,${(80 + r() * 30) | 0},${0.8 + r() * 0.2})`; g.fillText(w, x, y); x += g.measureText(w + ' ').width; } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return (_hand = t);
}
// ------------------------------------------------------------------ PAPER SKIN: every body part reads as folded card
/** shader patch: matte card with paper fibre (world-mapped), soft fold creases, and every folded EDGE of a block lighter (the
 *  card bends there and catches the light, the white core shows), colours pulled a little toward pastel paper. */
function paperPatch(s: any, edges = true) {
  const F = fibre(); s.uniforms.uFibP = {value: F.map}; s.uniforms.uCrP = {value: creaseTex()};
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vONp; varying vec3 vPWp;')
    .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvONp = normal; vPWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vONp; varying vec3 vPWp; uniform sampler2D uFibP; uniform sampler2D uCrP;')
    .replace('#include <color_fragment>', `#include <color_fragment>
      #ifdef USE_MAP
      { vec3 hi = texture2D(map, vMapUv).rgb, lo = textureLod(map, vMapUv, 4.0).rgb; diffuseColor.rgb *= mix(vec3(1.0), (lo + 0.03) / (hi + 0.03), 0.4); }   // fabric weave -> printed paper
      #endif
      { float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum), 0.12) * 0.94 + 0.05;   // paper, not plastic
        vec3 q = vPWp * 1.6; vec3 fb = texture2D(uFibP, q.xz + q.y * 0.37).rgb * texture2D(uFibP, q.zy * 0.93 + 0.3).rgb; diffuseColor.rgb *= 0.55 + 0.47 * fb;   // fibre
        float cr = texture2D(uCrP, (vPWp.xy + vPWp.zy) * 0.6).r; diffuseColor.rgb *= 0.86 + 0.28 * cr;   // soft creases
        vec3 a = abs(normalize(vONp)); float mx = max(a.x, max(a.y, a.z)), mn = min(a.x, min(a.y, a.z)), md = a.x + a.y + a.z - mx - mn;
        float edge = smoothstep(0.18, 0.42, md); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.97, 0.95, 0.9), edge * ${edges ? '0.45' : '0.0'}); }`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = max(roughnessFactor, 0.93);');
}
const PAPERED = new Map<string, THREE.Material>();
/** swap every body material of a rig for its paper version (shared between rigs: one paper copy per source material) */
function paperRig(rig: Rig) {
  const onHead = new Set<THREE.Object3D>(); rig.head.traverse((q) => onHead.add(q));   // hats and hair: paper, but no light outline (it read as goggles)
  rig.root.traverse((o: any) => { if (!o.isMesh || o.name === 'face' || o.name === 'crease') return;
    // folded light edges only on the block parts (boxes); hair, hats and round bits get the paper fibre without them
    const box = o.geometry instanceof THREE.BoxGeometry && !onHead.has(o), key = (u: string) => u + (box ? 'e' : '');
    const swap = (m: THREE.Material) => { if (m.transparent) return m; let c = PAPERED.get(key(m.uuid));
      if (!c) { const n = (m as THREE.MeshStandardMaterial).clone(); n.bumpMap = null; n.normalMap = null; n.metalness = 0; n.roughness = 0.95;
        n.onBeforeCompile = (sh) => paperPatch(sh, box); n.customProgramCacheKey = () => 'paperskin' + (n.map ? 'm' : '') + (box ? 'e' : ''); n.userData.paper = true; n.userData.edges = box; PAPERED.set(key(m.uuid), n); c = n; }
      return c; };
    o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material); });
}
/** clone a rig's materials so ink can be laid on this one person; uInk shared by all of this rig's materials */
function inkRig(rig: Rig, u: {value: number}, wet: {value: number}) {
  const tile = {value: handTile()}, done = new Map<string, THREE.Material>();
  rig.root.traverse((o: any) => { if (!o.isMesh || o.name === 'face' || o.name === 'crease') return;
    const swap = (m: THREE.Material) => { if (done.has(m.uuid)) return done.get(m.uuid)!; const c = (m as THREE.MeshStandardMaterial).clone();
      c.onBeforeCompile = (s) => { if (m.userData.paper) paperPatch(s, !!m.userData.edges); s.uniforms.uInk = u; s.uniforms.uHand = tile; s.uniforms.uWetP = wet;
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPWi;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvPWi = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPWi; uniform float uInk; uniform float uWetP; uniform sampler2D uHand;')
          .replace('#include <color_fragment>', `#include <color_fragment>
            diffuseColor.rgb *= mix(1.0, 0.7, uWetP);
            if (uInk > 0.0) { vec4 hw = texture2D(uHand, vec2(vPWi.x, -vPWi.z) * 0.55); diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb, vec3(0.94, 0.91, 0.84), 0.35), uInk);
              diffuseColor.rgb = mix(diffuseColor.rgb, hw.rgb, hw.a * uInk * 0.95); }`); };
      c.customProgramCacheKey = () => 'inked' + m.type + (m.userData.paper ? 'p' : '') + (m.userData.edges ? 'e' : ''); done.set(m.uuid, c); return c; };
    o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material); });
}
// ------------------------------------------------------------------ Ivy's wrist: a crease with ink under it
let _wristT: THREE.Texture | null = null;
function wristTex() {
  if (_wristT) return _wristT; const W = 512, H = 256, [c, g] = cv(W, H); g.clearRect(0, 0, W, H);
  // the torn-open crease: an ink-written strip under a lifted skin edge
  g.fillStyle = 'rgba(244,238,224,1)'; g.beginPath(); g.moveTo(0, 96); for (let x = 0; x <= W; x += 16) g.lineTo(x, 96 + Math.sin(x * 0.09) * 5); g.lineTo(W, 170); for (let x = W; x >= 0; x -= 16) g.lineTo(x, 170 + Math.sin(x * 0.07 + 1) * 4); g.closePath(); g.fill();
  g.fillStyle = 'rgba(24,32,90,0.95)'; g.font = `44px ${NOTE}`; g.fillText('and your laugh, Ivy, the sound of it', 14, 148);
  g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 96); for (let x = 0; x <= W; x += 16) g.lineTo(x, 96 + Math.sin(x * 0.09) * 5); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 90); for (let x = 0; x <= W; x += 16) g.lineTo(x, 90 + Math.sin(x * 0.09) * 5); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return (_wristT = t);
}

export type PaperP = {c: RobloxP; lie?: number; flat?: number; ink?: number; gloves?: string | null; gloveWet?: number; wrist?: number; wet?: number; inkable?: boolean};
/** one paper person */
export const PaperPerson: React.FC<PaperP> = ({c, lie = 0, flat = 0, ink = 0, gloves = null, gloveWet = 0, wrist = 0, wet = 0, inkable = false}) => {
  const o = useMemo(() => {
    const rig = buildRoblox(c.who, c.expr ?? 'smile');
    paperRig(rig);
    for (let i = 0; i < 2; i++) { addCrease(rig.fore[i], -0.06); addCrease(rig.shin[i], -0.06); }
    const u = {value: 0}, w = {value: 0}; if (inkable || gloves) inkRig(rig, u, w);
    let gm: THREE.MeshStandardMaterial | null = null;
    if (gloves) { gm = new THREE.MeshStandardMaterial({color: gloves, roughness: 0.9, metalness: 0}); gm.onBeforeCompile = (sh) => paperPatch(sh, true); gm.customProgramCacheKey = () => 'paperglove'; for (let i = 0; i < 2; i++) rig.hand[i].traverse((q: any) => { if (q.isMesh && q.name !== 'crease') q.material = gm; }); }
    const wr = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshStandardMaterial({map: wristTex(), transparent: true, roughness: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4}));
    rig.fore[1].add(wr); wr.visible = false; wr.name = 'crease';
    return {rig, u, w, gm, wr}; }, [c.who, c.expr, gloves, inkable]);
  const {rig} = o, L = Math.min(1, Math.max(0, lie)), F = Math.min(1, Math.max(0, flat));
  // a lying paper doll: arms and legs a little out
  const cc: RobloxP = L > 0 ? {...c, arms: {flex: 0.05, abd: 0.55 * L, elbow: 0.05, k: Math.max(L, c.arms?.k ?? 0)}, walk: 0, stride: 0, idle: 1 - L} : c;
  poseRoblox(rig, cc);
  o.u.value = ink; o.w.value = Math.max(wet, 0);
  if (o.gm) o.gm.color.set(gloves!).multiplyScalar(1 - 0.45 * gloveWet), o.gm.roughness = 0.85 - 0.4 * gloveWet;
  // the wrist strip on the right forearm (fore[1]), just above the hand, on the back of the arm (the camera side in g_wrist)
  o.wr.visible = wrist > 0.01; if (o.wr.visible) { const m = o.wr.material as THREE.MeshStandardMaterial; m.opacity = wrist; o.wr.position.set(0, -rig.L.foreL * 0.82, 0.56); o.wr.scale.set(1.15, 1.15, 1); }
  // lie (rotate back about the heels) and flat (squash onto the ground)
  const lift = 0.2 * L, sy = 1 - 0.93 * F;
  return <group position={c.p} rotation={[0, c.ry, 0]}><group scale={[1, sy, 1]} position={[0, lift * sy + 0.01 * F, 0]}><group rotation={[-L * PI / 2, 0, 0]}>
    <primitive object={rig.root} /></group></group></group>;
};
/** keep c.p/c.ry on the outer group: the rig itself sits at the origin */
export const paperC = (c: RobloxP): RobloxP => c;
