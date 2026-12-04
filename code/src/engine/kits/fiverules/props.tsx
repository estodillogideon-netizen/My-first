// ENGINE kit fiverules/props (2026-12-04, 06_five_rules): story props for "5 Rules" in the autumn lake town.
// WallShadow = a person's cast shadow on a wall (soft 2D puppet) that can stop, turn to face you (two pale eyes) and turn away.
// CrackMouth = a cracked concrete slab in the sidewalk that opens like jaws (stone teeth, black throat), sniffs and closes.
// RedDoor = the red door leaf for the boathouse doorway. RulesBoard = the town notice board with the 5 rules.
// MissingPoster6 = faded MISSING posters (any name / year), PosterWall = a board full of them. KidsHall = the endless dark room
// behind the red door (plank floor, far rows of kid silhouettes = "hundreds"). Notes = whistle notes. Plates / PhotoFrame for dinner.
import React, {useMemo} from 'react';
import * as THREE from 'three';

type V3 = [number, number, number];
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// ------------------------------------------------------------------ wall shadow puppet
let _soft: THREE.Texture | null = null;
const softTex = () => { if (_soft) return _soft; const [c, g] = cv(64, 64); g.filter = 'blur(2px)'; g.fillStyle = '#fff'; g.fillRect(5, 5, 54, 54); _soft = ctex(c); return _soft; };
export type ShadowP = {p: V3; ry: number; s?: number; walk?: number; stride?: number; dir?: number; face?: number; eyes?: number; o?: number};
/** p = foot point on the wall (the plane is drawn there), ry = wall normal yaw (the puppet faces along it), dir = +1 walks toward local +x.
 *  face 0 = profile (walking), 1 = turned to face out of the wall; eyes 0..1 pale eyes; walk = gait phase (rad), stride 0..1 */
export const WallShadow: React.FC<{c: ShadowP}> = ({c}) => {
  const rig = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({color: '#050403', alphaMap: softTex(), transparent: true, opacity: 0.86, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3});
    const eyeM = new THREE.MeshBasicMaterial({color: '#fff3c8', transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false});
    const pl = new THREE.PlaneGeometry(1, 1), g = new THREE.Group(), part = (w: number, h: number, mat = m) => { const o = new THREE.Mesh(pl, mat); o.scale.set(w, h, 1); o.renderOrder = 3; return o; };
    const limb = (w: number, h: number, x: number, y: number) => { const pv = new THREE.Group(); pv.position.set(x, y, 0); const o = part(w, h); o.position.y = -h / 2; pv.add(o); g.add(pv); return pv; };
    const torso = part(0.5, 0.78); torso.position.y = 1.18; g.add(torso);
    const head = new THREE.Group(); head.position.y = 1.86; g.add(head); const hd = part(0.62, 0.6); head.add(hd);
    const eyes = [part(0.085, 0.06, eyeM), part(0.085, 0.06, eyeM)]; for (const e of eyes) { e.renderOrder = 4; e.position.z = 0.004; head.add(e); }
    const legs = [limb(0.26, 0.82, -0.1, 0.82), limb(0.26, 0.82, 0.1, 0.82)], arms = [limb(0.2, 0.74, -0.33, 1.52), limb(0.2, 0.74, 0.33, 1.52)];
    return {g, torso, head, eyes, legs, arms, eyeM, m};
  }, []);
  const s = c.s ?? 1, face = cl(c.face ?? 0), stride = (c.stride ?? 1) * (1 - face), w = c.walk ?? 0, dir = c.dir ?? 1;
  rig.m.opacity = 0.86 * (c.o ?? 1);
  rig.torso.scale.x = 0.36 + 0.24 * face;
  rig.legs.forEach((L, i) => { L.position.x = (i ? 1 : -1) * 0.1 * face; L.rotation.z = Math.sin(w + i * Math.PI) * 0.45 * stride * dir; });
  rig.arms.forEach((A, i) => { A.position.x = (i ? 1 : -1) * (0.1 + 0.23 * face); A.rotation.z = -Math.sin(w + i * Math.PI) * 0.4 * stride * dir + (i ? 1 : -1) * 0.06 * face; });
  rig.head.position.y = 1.86 + Math.abs(Math.sin(w)) * 0.03 * stride; rig.head.position.x = dir * 0.05 * (1 - face);
  const ek = cl(c.eyes ?? 0); rig.eyeM.opacity = ek;
  rig.eyes.forEach((e, i) => { e.position.x = face > 0.5 ? (i ? 0.14 : -0.14) : dir * (0.2 - 0.06 * i); e.position.y = 0.04; e.visible = ek > 0.01 && (face > 0.5 || i === 0); });
  return <group position={c.p} rotation={[0, c.ry, 0]} scale={[s, s, s]}><primitive object={rig.g} /></group>;
};

/** 2026-12-04: two pale eyes glowing inside a real cast shadow on a wall (p = point between the eyes, on the wall; ry = wall normal yaw) */
export const WallEyes: React.FC<{p: V3; ry: number; k: number; s?: number}> = ({p, ry, k, s = 1}) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({color: '#fff3c8', alphaMap: softTex(), transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4}), []);
  m.opacity = cl(k);
  if (k < 0.01) return null;
  return <group position={p} rotation={[0, ry, 0]} scale={[s, s, s]}>{[-0.13, 0.13].map((x) => <mesh key={x} material={m} position={[x, 0, 0]} scale={[0.11, 0.07, 1]} renderOrder={4}><planeGeometry /></mesh>)}</group>;
};

/** 2026-12-04: closed roller shutters for autumn-kit shop fronts (front z F = 13): pale corrugated metal inside each storefront
 *  frame, from the stall riser (0.7) to the top rail (2.63), front face flush with the frame (F - 0.18, between the posts), back 5 cm in front
 *  of the door). After dark the shops are shut: a matte surface for the streetlamp to throw people's shadows on. */
let _shut: THREE.Texture | null = null;
const shutterTex = () => { if (_shut) return _shut; const [c, g] = cv(256, 512), r = R(41); g.fillStyle = '#cfc9bd'; g.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 16) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, y, 256, 3); g.fillStyle = 'rgba(60,55,48,0.32)'; g.fillRect(0, y + 12, 256, 4); }
  for (let i = 0; i < 900; i++) { const v = 150 + r() * 70 | 0; g.fillStyle = `rgba(${v},${v - 6},${v - 14},0.18)`; g.fillRect(r() * 256, r() * 512, 1 + r() * 3, 1 + r() * 2); }
  const grime = g.createLinearGradient(0, 380, 0, 512); grime.addColorStop(0, 'rgba(70,60,50,0)'); grime.addColorStop(1, 'rgba(70,60,50,0.35)'); g.fillStyle = grime; g.fillRect(0, 380, 256, 132);
  _shut = ctex(c); _shut.wrapS = THREE.RepeatWrapping; return _shut; };
export const Shutters: React.FC<{shops: {x: number; w: number}[]; F?: number}> = ({shops, F = 13}) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({map: shutterTex(), roughness: 0.62, metalness: 0.08}), []);
  return <>{shops.map((S) => { const sw = S.w - 1.0, w = sw - 0.18;
    return <group key={S.x} position={[S.x, 1.665, F - 0.17]}>
      <mesh material={m} receiveShadow castShadow><boxGeometry args={[w, 1.93, 0.02]} /></mesh>
      <mesh position={[0, -0.93, -0.03]} receiveShadow><boxGeometry args={[w, 0.07, 0.06]} /><meshStandardMaterial color="#8a857a" roughness={0.5} metalness={0.4} /></mesh>
      <mesh position={[w * 0.32, -0.88, -0.07]}><boxGeometry args={[0.16, 0.06, 0.05]} /><meshStandardMaterial color="#5a564e" roughness={0.4} metalness={0.6} /></mesh>
    </group>; })}</>;
};

// ------------------------------------------------------------------ the crack that opens like a mouth
const slabTex = (seed: number) => { const [c, g] = cv(512, 256), r = R(seed); g.fillStyle = '#a8a39a'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 2500; i++) { const v = 150 + r() * 40 | 0; g.fillStyle = `rgba(${v},${v - 4},${v - 10},0.35)`; g.fillRect(r() * 512, r() * 256, 2 + r() * 3, 2 + r() * 3); }
  g.strokeStyle = 'rgba(60,55,50,0.5)'; g.lineWidth = 2; g.strokeRect(2, 2, 508, 252);
  for (let k = 0; k < 5; k++) { g.beginPath(); let x = r() * 512, y = r() * 256; g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 40; g.lineTo(x, y); } g.strokeStyle = 'rgba(40,36,32,0.45)'; g.lineWidth = 1.5; g.stroke(); }
  return ctex(c); };
export const CrackMouth: React.FC<{p: V3; ry?: number; open: number; sniff?: number; t: number; w?: number}> = ({p, ry = 0, open, sniff = 0, t, w = 2.6}) => {
  const rig = useMemo(() => {
    const g = new THREE.Group(), D = 0.62, T = 0.07, r = R(5);
    const jaw = (sgn: number) => { const pv = new THREE.Group(); pv.position.set(0, 0, sgn * D); g.add(pv);   // hinge on the outer edge
      const slab = new THREE.Mesh(new THREE.BoxGeometry(w, T, D), [0, 0, 1, 0, 0, 0].map((k) => k ? new THREE.MeshStandardMaterial({map: slabTex(sgn > 0 ? 3 : 7), roughness: 0.95}) : new THREE.MeshStandardMaterial({color: '#7a756c', roughness: 1})) as any);
      slab.position.set(0, T / 2, -sgn * D / 2); slab.castShadow = slab.receiveShadow = true; pv.add(slab);
      const gum = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, 0.05, D * 0.5), new THREE.MeshStandardMaterial({color: '#3a0c10', roughness: 0.6})); gum.position.set(0, -0.026, -sgn * D * 0.75); pv.add(gum);
      const toothM = new THREE.MeshStandardMaterial({color: '#cfc8b8', roughness: 0.7});
      for (let x = -w / 2 + 0.12; x < w / 2 - 0.08; x += 0.17 + r() * 0.05) { const h = 0.13 + r() * 0.12, tooth = new THREE.Mesh(new THREE.ConeGeometry(0.06 + r() * 0.025, h, 5), toothM);
        tooth.rotation.x = Math.PI; tooth.position.set(x, -h / 2, -sgn * (D - 0.07)); tooth.castShadow = true; pv.add(tooth); }
      return pv; };
    const a = jaw(1), b = jaw(-1);
    const throat = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.02, 2 * D - 0.04), new THREE.MeshBasicMaterial({color: '#000000', fog: false})); throat.rotation.x = -Math.PI / 2; throat.position.y = 0.03; g.add(throat);   // 3 cm up: hidden inside the closed slabs, no z-fight with the sidewalk
    const lip = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.3, 2 * D + 0.3), new THREE.MeshStandardMaterial({color: '#6a655c', roughness: 1})); lip.rotation.x = -Math.PI / 2; lip.position.y = 0.012; g.add(lip);
    return {g, a, b};
  }, [w]);
  const k = cl(open) * 0.62 + cl(sniff) * 0.1 * (0.5 + 0.5 * Math.sin(t * 22)), shake = cl(open) < 0.02 ? 0 : 0.004 * Math.sin(t * 61);
  rig.a.rotation.x = k; rig.b.rotation.x = -k; rig.g.position.y = shake;
  return <group position={p} rotation={[0, ry, 0]}><primitive object={rig.g} /></group>;
};

// ------------------------------------------------------------------ the red door (boathouse doorway 1.3 x 2.3)
export const RedDoor: React.FC<{p: V3; ry?: number; open: number; inside?: boolean}> = ({p, ry = 0, open, inside = true}) => {
  const rig = useMemo(() => {
    const g = new THREE.Group(), hinge = new THREE.Group(); hinge.position.set(-0.6, 0, 0); g.add(hinge);
    const red = new THREE.MeshStandardMaterial({color: '#b3141c', roughness: 0.42, metalness: 0.05}), dark = new THREE.MeshStandardMaterial({color: '#7a0c12', roughness: 0.5});
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.22, 0.07), red); leaf.position.set(0.6, 1.11, 0); leaf.castShadow = leaf.receiveShadow = true; hinge.add(leaf);
    for (const [y, h] of [[1.62, 0.8], [0.58, 0.8]]) for (const z of [0.04, -0.04]) { const pnl = new THREE.Mesh(new THREE.BoxGeometry(0.86, h, 0.02), dark); pnl.position.set(0.6, y, z); hinge.add(pnl); }
    const brass = new THREE.MeshStandardMaterial({color: '#c8a050', metalness: 0.9, roughness: 0.3});
    for (const z of [0.07, -0.07]) { const kn = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), brass); kn.position.set(1.06, 1.02, z); hinge.add(kn); }
    const throat = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 2.26), new THREE.MeshBasicMaterial({color: '#020203', fog: false})); throat.position.set(0, 1.13, -3.9); g.add(throat);
    return {g, hinge, throat};
  }, []);
  rig.hinge.rotation.y = cl(open) * 1.75;   // opens inward (-z) rig.throat.visible = inside;
  return <group position={p} rotation={[0, ry, 0]}><primitive object={rig.g} /></group>;
};
/** world knob position for the door at p (ry 0, opening inward to -z) */
export const doorKnob = (p: V3, open = 0): V3 => { const a = cl(open) * 1.75; return [p[0] - 0.6 + Math.cos(a) * 1.06 + Math.sin(a) * 0.07, p[1] + 1.02, p[2] - Math.sin(a) * 1.06 + Math.cos(a) * 0.07]; };

// ------------------------------------------------------------------ the town rules board
const boardTex = () => { const W = 1024, H = 720, [c, g] = cv(W, H), r = R(9);
  g.fillStyle = '#3e2a1c'; g.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${90 + r() * 30 | 0},${60 + r() * 20 | 0},${40 + r() * 10 | 0},0.25)`; g.fillRect(0, r() * H, W, 2 + r() * 5); }
  g.fillStyle = '#efe6cc'; g.fillRect(36, 36, W - 72, H - 72); g.fillStyle = 'rgba(160,120,60,0.12)'; for (let i = 0; i < 40; i++) g.fillRect(36 + r() * (W - 100), 36 + r() * (H - 100), 40 + r() * 80, 20 + r() * 40);
  g.textAlign = 'center'; g.fillStyle = '#2a1a10'; g.font = '900 64px Georgia, serif'; g.fillText('MAPLE HOLLOW', W / 2, 122); g.font = 'italic 700 40px Georgia, serif'; g.fillText('~ Town Rules ~', W / 2, 176);
  const rules = ['Never whistle after dark.', "Don't step on the cracks.", 'Never open the RED door.', "Don't look at the ice cream man.", 'Never say your real name.'];
  g.textAlign = 'left'; rules.forEach((s, i) => { g.font = '700 44px Georgia, serif'; g.fillStyle = i === 2 ? '#b3141c' : '#2a1a10'; g.fillText(`${i + 1}.  ${s}`, 96, 262 + i * 78); });
  g.textAlign = 'center'; g.fillStyle = '#b3141c'; g.font = '900 36px Georgia, serif'; g.fillText('BREAK ONE AND YOU DISAPPEAR', W / 2, 660);
  return ctex(c); };
export const RulesBoard: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => {
  const rig = useMemo(() => { const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({color: '#4a3020', roughness: 0.8});
    for (const sx of [-1.05, 1.05]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.6, 0.14), wood); post.position.set(sx, 1.3, -0.02); post.castShadow = true; g.add(post); }
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.44, 0.06), wood); back.position.set(0, 1.65, 0); back.castShadow = true; g.add(back);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.34), new THREE.MeshStandardMaterial({map: boardTex(), roughness: 0.85})); face.position.set(0, 1.65, 0.035); g.add(face);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.42), new THREE.MeshStandardMaterial({color: '#3a2a22', roughness: 0.8})); roof.position.set(0, 2.42, 0.06); roof.rotation.x = 0.12; roof.castShadow = true; g.add(roof);
    return g; }, []);
  return <primitive object={rig} position={p} rotation={[0, ry, 0]} />;
};

// ------------------------------------------------------------------ MISSING posters
export type Kid = {name: string; year: string; age: number; skin: string; hair: string; cap?: string; shirt: string; fade: number};
const posterCache = new Map<string, THREE.Texture>();
export function missingTex(k: Kid) {
  const key = JSON.stringify(k); const hit = posterCache.get(key); if (hit) return hit;
  const W = 512, H = 720, [c, g] = cv(W, H), r = R(k.name.length * 31 + k.age);
  g.fillStyle = '#f4f0e4'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#c8241c'; g.font = '900 104px Arial Black, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MISSING', W / 2, 78);
  g.fillStyle = '#8a9bb5'; g.fillRect(96, 140, 320, 300);
  g.fillStyle = k.skin; g.fillRect(166, 226, 180, 180);
  g.fillStyle = k.hair; g.fillRect(166, 206, 180, 40);
  if (k.cap) { g.fillStyle = k.cap; g.fillRect(156, 178, 200, 58); g.fillRect(150, 226, 140, 18); }
  g.fillStyle = '#17121a'; g.fillRect(205, 296, 22, 32); g.fillRect(287, 296, 22, 32);
  g.strokeStyle = '#17121a'; g.lineWidth = 6; g.beginPath(); g.arc(256, 346, 24, 0.25, Math.PI - 0.25); g.stroke();
  g.fillStyle = k.shirt; g.fillRect(126, 406, 260, 34);
  g.fillStyle = '#1d1b18'; g.font = '900 50px Arial Black, Arial, sans-serif'; g.fillText(k.name, W / 2, 494);
  g.font = 'bold 32px Arial, sans-serif'; g.fillText(`Age ${k.age}`, W / 2, 548); g.fillText(`Last seen: Maple Hollow, ${k.year}`, W / 2, 590);
  g.fillStyle = '#c8241c'; g.font = '900 34px Arial Black, Arial, sans-serif'; g.fillText('HAVE YOU SEEN ME?', W / 2, 652);
  if (k.fade > 0) { g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(214,186,120,${0.55 * k.fade})`; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 26 * k.fade; i++) { g.fillStyle = `rgba(150,110,60,${0.08 + r() * 0.12})`; g.beginPath(); g.arc(r() * W, r() * H, 10 + r() * 50, 0, 7); g.fill(); }
    g.fillStyle = `rgba(255,250,235,${0.25 * k.fade})`; g.fillRect(0, 0, W, H); }
  const t = ctex(c); posterCache.set(key, t); return t;
}
export const LEO_KID: Kid = {name: 'LEO CARTER', year: '1995', age: 12, skin: '#d9a07a', hair: '#4a2c18', cap: '#c8323a', shirt: '#5a7fb0', fade: 0.75};
export const OTHER_KIDS: Kid[] = [
  {name: 'AMY ROSS', year: '1988', age: 9, skin: '#f0c09c', hair: '#c89048', shirt: '#e86a6a', fade: 0.9}, {name: 'TOMMY LEE', year: '2003', age: 11, skin: '#c98e68', hair: '#17121a', cap: '#2a5ab8', shirt: '#3a8a5a', fade: 0.55},
  {name: 'SARA KING', year: '1979', age: 10, skin: '#8d5a3b', hair: '#24150e', shirt: '#b8a0e8', fade: 1}, {name: 'BEN PRICE', year: '2011', age: 12, skin: '#ecc6a2', hair: '#b4532a', shirt: '#e8a33a', fade: 0.35},
  {name: 'MIA DIAZ', year: '1999', age: 8, skin: '#b07a58', hair: '#17121a', shirt: '#f4a8c8', fade: 0.6}, {name: 'JOE WEBB', year: '1984', age: 13, skin: '#f1c7a4', hair: '#6a3418', cap: '#3a6a5a', shirt: '#5a6ab8', fade: 0.95},
  {name: 'LILY HALE', year: '2016', age: 10, skin: '#e9b896', hair: '#e0a64a', shirt: '#8ad0a0', fade: 0.25}, {name: 'NOAH COLE', year: '1991', age: 11, skin: '#6e4630', hair: '#17121a', shirt: '#c0392b', fade: 0.8},
  {name: 'EMMA GRAY', year: '2007', age: 9, skin: '#f0c09c', hair: '#8a5a2a', shirt: '#7ab8e8', fade: 0.45}, {name: 'SAM HOLT', year: '1972', age: 12, skin: '#c98e68', hair: '#3a2416', shirt: '#f0b890', fade: 1}];
/** a poster on a wall (plane, curling a little in the wind) */
export const Poster: React.FC<{k: Kid; p: V3; ry?: number; rz?: number; s?: number; t?: number; wind?: number}> = ({k, p, ry = 0, rz = 0, s = 1, t = 0, wind = 0}) => {
  const rig = useMemo(() => { const geo = new THREE.PlaneGeometry(0.5, 0.7, 6, 8); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: missingTex(k), roughness: 0.85, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}));
    m.receiveShadow = true; return {m, base: (geo.attributes.position.array as Float32Array).slice(), geo}; }, [k]);
  if (wind > 0) { const a = rig.geo.attributes.position as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) { const x = rig.base[i * 3], y = rig.base[i * 3 + 1], lift = cl((0.35 - y) / 0.7) ** 2;
    a.setZ(i, wind * lift * (0.04 + 0.03 * Math.sin(t * 7 + x * 6 + y * 3))); } a.needsUpdate = true; rig.geo.computeVertexNormals(); }
  return <primitive object={rig.m} position={p} rotation={[0, ry, rz]} scale={[s, s, s]} />;
};
/** a cork board full of MISSING posters, years 1972..2016 */
export const PosterWall: React.FC<{p: V3; ry?: number; t: number; withLeo?: boolean}> = ({p, ry = 0, t, withLeo = true}) => {
  const list = useMemo(() => { const r = R(17), ks = withLeo ? [...OTHER_KIDS.slice(0, 5), LEO_KID, ...OTHER_KIDS.slice(5)] : [...OTHER_KIDS, OTHER_KIDS[3]], o: {k: Kid; x: number; y: number; rz: number}[] = [];
    ks.forEach((k, i) => o.push({k, x: -1.25 + (i % 4) * 0.82 + (r() - 0.5) * 0.12, y: 2.55 - Math.floor(i / 4) * 0.82 + (r() - 0.5) * 0.1, rz: (r() - 0.5) * 0.12})); return o; }, [withLeo]);
  return <group position={p} rotation={[0, ry, 0]}>
    <mesh position={[0, 1.75, -0.03]} castShadow receiveShadow><boxGeometry args={[3.5, 2.7, 0.05]} /><meshStandardMaterial color="#a8805a" roughness={0.95} /></mesh>
    {[-1.85, 1.85].map((x) => <mesh key={x} position={[x, 1.4, -0.05]} castShadow><boxGeometry args={[0.14, 2.8, 0.14]} /><meshStandardMaterial color="#4a3020" roughness={0.8} /></mesh>)}
    {list.map((q, i) => <Poster key={i} k={q.k} p={[q.x, q.y, 0.004 + i * 0.0015]} rz={q.rz} t={t + i} wind={0.6} />)}</group>;
};

// ------------------------------------------------------------------ the hall behind the red door
/** dark plank floor + far rows of kid silhouettes ("hundreds"), facing +z, centred at p. Near kids are real Roblox characters (drawn by the story). */
export const KidsHall: React.FC<{p: V3; rows?: number}> = ({p, rows = 26}) => {
  const rig = useMemo(() => {
    const g = new THREE.Group(), r = R(41);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 220), new THREE.MeshStandardMaterial({color: '#2a2018', roughness: 0.9})); floor.rotation.x = -Math.PI / 2; floor.position.z = -100; floor.receiveShadow = true; g.add(floor);
    const sil = new THREE.MeshStandardMaterial({color: '#20242c', roughness: 0.9}), skin = new THREE.MeshStandardMaterial({color: '#6a5a50', roughness: 0.9});
    const body = new THREE.BoxGeometry(0.5, 0.95, 0.3), head = new THREE.BoxGeometry(0.46, 0.44, 0.42), n = rows * 22;
    const ib = new THREE.InstancedMesh(body, sil, n), ih = new THREE.InstancedMesh(head, skin, n); const M = new THREE.Matrix4(); let k = 0;
    for (let row = 0; row < rows; row++) for (let i = 0; i < 22; i++) { const z = -6.5 - row * 1.25 - r() * 0.2, x = (i - 10.5) * 0.92 + (row % 2) * 0.46 + (r() - 0.5) * 0.15, s = 0.85 + r() * 0.3;
      M.makeScale(s, s, s); M.setPosition(x, 0.48 * s, z); ib.setMatrixAt(k, M); M.setPosition(x, (0.95 + 0.25) * s, z); ih.setMatrixAt(k, M); k++; }
    ib.count = ih.count = k; g.add(ib, ih);
    return g; }, [rows]);
  return <primitive object={rig} position={p} />;
};

// ------------------------------------------------------------------ whistle notes, dinner props
const noteTex = (() => { let t: THREE.Texture | null = null; return () => { if (t) return t; const [c, g] = cv(128, 128); g.fillStyle = '#fff6dc'; g.font = '900 104px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♪', 64, 70); return (t = ctex(c)); }; })();
/** music notes drifting up from a mouth while whistling (k = 0..1 strength) */
export const Notes: React.FC<{p: V3; t: number; k: number; dir?: number}> = ({p, t, k, dir = 1}) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({map: noteTex(), transparent: true, depthWrite: false, toneMapped: false, fog: false}), []);
  const geo = useMemo(() => new THREE.PlaneGeometry(0.16, 0.16), []);
  if (k <= 0.01) return null;
  return <>{[0, 1, 2, 3].map((i) => { const ph = (t * 0.7 + i / 4) % 1, o = Math.sin(ph * Math.PI) * k; const m = mat.clone(); m.opacity = o;
    return <mesh key={i} geometry={geo} material={m} position={[p[0] + dir * ph * 0.5 + Math.sin(t * 3 + i) * 0.06, p[1] + ph * 0.7, p[2] + Math.cos(t * 2 + i) * 0.08]} rotation={[0, 0, Math.sin(t * 4 + i) * 0.3]} />; })}</>;
};
export const Plate: React.FC<{p: V3; food?: boolean}> = ({p, food}) => <group position={p}>
  <mesh castShadow receiveShadow position={[0, 0.012, 0]}><cylinderGeometry args={[0.13, 0.1, 0.024, 24]} /><meshStandardMaterial color="#f6f4ee" roughness={0.3} /></mesh>
  {food && <mesh castShadow position={[0, 0.035, 0]}><sphereGeometry args={[0.065, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#c8823a" roughness={0.7} /></mesh>}
  <mesh castShadow position={[0.2, 0.002, 0]}><boxGeometry args={[0.02, 0.005, 0.17]} /><meshStandardMaterial color="#c8ccd2" metalness={0.8} roughness={0.3} /></mesh></group>;
const photoTex = () => { const [c, g] = cv(256, 320); g.fillStyle = '#c8b090'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#9ab0c8'; g.fillRect(16, 16, 224, 288);
  g.fillStyle = '#d9a07a'; g.fillRect(78, 96, 100, 100); g.fillStyle = '#c8323a'; g.fillRect(70, 70, 116, 40); g.fillRect(66, 104, 80, 12);
  g.fillStyle = '#17121a'; g.fillRect(100, 140, 12, 18); g.fillRect(144, 140, 12, 18); g.strokeStyle = '#17121a'; g.lineWidth = 4; g.beginPath(); g.arc(128, 168, 14, 0.2, Math.PI - 0.2); g.stroke();
  g.fillStyle = '#5a7fb0'; g.fillRect(52, 196, 152, 108); g.fillStyle = '#2f8a6a'; g.fillRect(104, 196, 48, 108);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(220,190,130,0.45)'; g.fillRect(0, 0, 256, 320); return ctex(c); };
/** a framed photo of Leo (standing on a table, leaning back a little) */
export const PhotoFrame: React.FC<{p: V3; ry?: number; s?: number}> = ({p, ry = 0, s = 1}) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({map: photoTex(), roughness: 0.5}), []);
  return <group position={p} rotation={[0, ry, 0]} scale={[s, s, s]}><group rotation={[-0.18, 0, 0]}>
    <mesh castShadow position={[0, 0.13, 0]}><boxGeometry args={[0.22, 0.27, 0.02]} /><meshStandardMaterial color="#5a3a22" roughness={0.6} /></mesh>
    <mesh position={[0, 0.13, 0.011]} material={m}><planeGeometry args={[0.18, 0.23]} /></mesh></group></group>;
};
