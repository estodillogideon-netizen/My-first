// ENGINE kit glasstown/props (2026-12-13, 16_glasstown): small things for the Glass Town story.
// Torch (Okafor's tiny glass torch: a blue-white flame, sparks, a flickering light), Ball (a red rubber ball that rolls), BowlingBall,
// Party (a birthday table: cake with candles, balloons on strings, party hats), PartyHat, SkyGlass (the sky is glass too: a dome of
// steel-jointed panels high over the town, with a crack that grows at each knock) and Knocker (something dark behind the sky glass).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {GLOW} from '../hollow/town';
import {CRACK_TEX, rnd, type V3} from './town';

const PI = Math.PI;
const std = (c: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.6, ...o});

/** Okafor's torch: p = the nozzle tip, dir = where the flame points (world), on 0..1 */
export const Torch: React.FC<{p: V3; dir: V3; t: number; on?: number}> = ({p, dir, t, on = 1}) => {
  const o = useMemo(() => {
    const g = new THREE.Group(), body = new THREE.Group();
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.13, 14), std('#d83a2a', {roughness: 0.5})); grip.position.y = -0.13; body.add(grip);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.012, 0.08, 10), std('#c8ccd0', {metalness: 0.85, roughness: 0.3})); neck.position.y = -0.04; body.add(neck);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.008, 0.02, 10), std('#b08a4a', {metalness: 0.85, roughness: 0.35})); tip.position.y = -0.005; body.add(tip);
    g.add(body);
    const fm = new THREE.SpriteMaterial({map: GLOW(), color: '#8ac8ff', blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false}), flame = new THREE.Sprite(fm); g.add(flame);
    const cm = new THREE.SpriteMaterial({map: GLOW(), color: '#ffffff', blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false}), core = new THREE.Sprite(cm); g.add(core);
    const N = 40, sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    const sp = new THREE.Points(sg, new THREE.PointsMaterial({color: '#ffc870', size: 0.012, map: GLOW(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false})); sp.frustumCulled = false; g.add(sp);
    const light = new THREE.PointLight('#a8d4ff', 0, 3, 1.6); g.add(light);
    [flame.material, core.material, sp.material].forEach((m) => (m.userData.noUW = true));
    return {g, body, flame, core, sp, light, N};
  }, []);
  const d = new THREE.Vector3(...dir).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  o.body.quaternion.copy(q);
  const fl = on * (0.85 + 0.15 * Math.sin(t * 61) * Math.sin(t * 23));
  o.flame.position.copy(d.clone().multiplyScalar(0.03)); o.flame.scale.setScalar(0.07 * fl + 1e-4); o.core.position.copy(d.clone().multiplyScalar(0.012)); o.core.scale.setScalar(0.025 * fl + 1e-4);
  o.light.intensity = 1.6 * fl;
  const a = o.sp.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < o.N; i++) { const life = ((t * 2.2 + rnd(i) ) % 1), sx = rnd(i + 9) - 0.5, sz = rnd(i + 19) - 0.5, v = 0.25 + rnd(i + 3) * 0.3;
    const x = d.x * 0.05 + sx * v * life, z = d.z * 0.05 + sz * v * life, y = d.y * 0.05 + 0.25 * life - 0.9 * life * life;
    a.setXYZ(i, on > 0.05 ? x : 0, on > 0.05 ? Math.max(-p[1] + 0.002, y) : -99, on > 0.05 ? z : 0); }
  a.needsUpdate = true;
  return <primitive object={o.g} position={p} />;
};

/** a red rubber ball rolling (p = ground point under it, roll = distance rolled, dir = heading yaw) */
export const Ball: React.FC<{p: V3; roll: number; ry: number; r?: number; col?: string}> = ({p, roll, ry, r = 0.12, col = '#e8382a'}) => {
  const m = useMemo(() => { const g = new THREE.SphereGeometry(r, 28, 16), c = new Float32Array(g.attributes.position.count * 3), pos = g.attributes.position as THREE.BufferAttribute;
    const A = new THREE.Color(col), B = new THREE.Color('#f8f2e4');
    for (let i = 0; i < pos.count; i++) { const k = Math.abs(pos.getY(i)) < r * 0.18 ? B : A; c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    return new THREE.Mesh(g, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.35})); }, [r, col]);
  m.castShadow = true;
  return <group position={[p[0], p[1] + r, p[2]]} rotation={[0, ry, 0]}><primitive object={m} rotation={[roll / r, 0, 0]} /></group>;
};
/** a bowling ball (black-blue, three finger holes) at p */
export const BowlingBall: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => <group position={p} rotation={[0.4, ry, 0]}>
  <mesh castShadow><sphereGeometry args={[0.11, 28, 18]} /><meshStandardMaterial color="#1c2a5a" roughness={0.12} metalness={0.1} /></mesh>
  {[[-0.025, 0.105, 0.01], [0.025, 0.105, 0.01], [0, 0.1, -0.04]].map((q, i) => <mesh key={i} position={q as V3}><sphereGeometry args={[0.012, 10, 6]} /><meshStandardMaterial color="#05060a" roughness={1} /></mesh>)}</group>;

/** a striped party hat (put it on a head point) */
export const PartyHat: React.FC<{p: V3; col?: string; tilt?: number}> = ({p, col = '#e84a8a', tilt = 0}) => {
  const m = useMemo(() => { const g = new THREE.ConeGeometry(0.11, 0.26, 20, 6), c = new Float32Array(g.attributes.position.count * 3), pos = g.attributes.position as THREE.BufferAttribute, A = new THREE.Color(col), B = new THREE.Color('#fff2b0');
    for (let i = 0; i < pos.count; i++) { const k = Math.floor((pos.getY(i) + 0.13) / 0.052) % 2 ? B : A; c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }, [col]);
  return <group position={p} rotation={[0, 0, tilt]}><mesh geometry={m} position={[0, 0.13, 0]}><meshStandardMaterial vertexColors roughness={0.6} /></mesh>
    <mesh position={[0, 0.27, 0]}><sphereGeometry args={[0.03, 10, 8]} /><meshStandardMaterial color="#fff2b0" roughness={0.9} /></mesh></group>;
};

/** a birthday table: cloth, a two-tier cake with candles (lit), cups, balloons on strings tied to the table corners. p = table centre on the ground */
export const Party: React.FC<{p: V3; t: number; ry?: number}> = ({p, t, ry = 0}) => {
  const o = useMemo(() => { const g = new THREE.Group(), cloth = std('#f4f0f8', {roughness: 0.9}), leg = std('#c8ccd0', {metalness: 0.6, roughness: 0.4});
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.04, 0.9), cloth); top.position.y = 0.74; top.castShadow = true; g.add(top);
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.3, 0.92), std('#f8b8d0', {roughness: 0.9})); skirt.position.y = 0.6; g.add(skirt);
    for (const [x, z] of [[-0.85, -0.4], [0.85, -0.4], [-0.85, 0.4], [0.85, 0.4]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.72, 8), leg); l.position.set(x, 0.36, z); g.add(l); }
    const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 32), std('#fbf4ec', {roughness: 0.7})); c1.position.y = 0.84; g.add(c1);
    const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 32), std('#f8a8c8', {roughness: 0.7})); c2.position.y = 0.98; g.add(c2);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 40), std('#f070a0')); rim.rotation.x = PI / 2; rim.position.y = 0.92; g.add(rim);
    const flames: THREE.Sprite[] = [];
    for (let k = 0; k < 7; k++) { const a = k / 7 * 2 * PI, cd = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.07, 6), std(['#5ab0f0', '#f0d040', '#70d080'][k % 3])); cd.position.set(Math.cos(a) * 0.08, 1.075, Math.sin(a) * 0.08); g.add(cd);
      const f = new THREE.Sprite(new THREE.SpriteMaterial({map: GLOW(), color: '#ffc060', blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false})); f.position.set(cd.position.x, 1.125, cd.position.z); f.material.userData.noUW = true; g.add(f); flames.push(f); }
    for (let k = 0; k < 6; k++) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.09, 12), std(['#5ab0f0', '#f0d040', '#f070a0'][k % 3])); cup.position.set(-0.7 + k * 0.28, 0.805, k % 2 ? 0.3 : -0.3); g.add(cup); }
    const balloons: {m: THREE.Mesh; s: THREE.Line; base: V3; ph: number}[] = [], cols = ['#f04a6a', '#4ab0f0', '#f0c840', '#70d080', '#c070f0', '#f08a40'];
    for (let k = 0; k < 6; k++) { const base: V3 = [k < 3 ? -0.88 : 0.88, 0.76, (k % 3 - 1) * 0.4], m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16).scale(1, 1.18, 1), std(cols[k], {roughness: 0.25}));
      const sg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), s = new THREE.Line(sg, new THREE.LineBasicMaterial({color: '#f4f0e8'})); g.add(m); g.add(s); balloons.push({m, s, base, ph: k * 1.7}); }
    return {g, flames, balloons}; }, []);
  o.flames.forEach((f, i) => f.scale.setScalar(0.045 * (0.85 + 0.15 * Math.sin(t * 17 + i * 2))));
  for (const b of o.balloons) { const h = 1.15 + 0.12 * Math.sin(b.ph * 3), x = b.base[0] * 1.15 + 0.08 * Math.sin(t * 0.7 + b.ph), z = b.base[2] * 1.3 + 0.08 * Math.cos(t * 0.6 + b.ph), y = b.base[1] + h;
    b.m.position.set(x, y, z); const a = b.s.geometry.attributes.position as THREE.BufferAttribute; a.setXYZ(0, ...b.base); a.setXYZ(1, x, y - 0.2, z); a.needsUpdate = true; }
  return <primitive object={o.g} position={p} rotation={[0, ry, 0]} />;
};

// ------------------------------------------------------------------ the sky is glass too
const SKY_V = `varying vec3 vP; void main() { vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`;
const SKY_F = `varying vec3 vP; uniform vec3 sC; uniform float sOp; uniform sampler2D crTex; uniform vec4 sCr; uniform float sFlash; uniform vec3 sHole;
float ln(float x, float per, float w) { float d = abs(fract(x / per + 0.5) - 0.5) * per, fw = fwidth(x); return (1.0 - smoothstep(w, w + fw, d)) * clamp(w * 2.0 / max(fw, 1e-4), 0.0, 1.0); }
void main() {
  vec3 d = normalize(vP - sC); if (d.y < 0.02) discard;
  vec2 q = d.xz / d.y * 400.0;                                // flat panel coordinates (straight joints)
  float j = max(ln(q.x, 90.0, 0.9), ln(q.y, 90.0, 0.9)), fr = pow(1.0 - d.y, 3.0);
  vec2 u = (q - sCr.xy) / sCr.z + 0.5; float cr = 0.0;
  if (sCr.w > 0.0 && u.x > 0.0 && u.y > 0.0 && u.x < 1.0 && u.y < 1.0) { vec4 c = texture2D(crTex, u); cr = c.a * smoothstep(sCr.w, sCr.w - 0.01, c.g); }
  if (sHole.z > 0.0) {                                         // v2: the hole it breaks (panel coords centre + radius): the dark outside, a white broken rim
    vec2 hv = q - sHole.xy; float ang = atan(hv.y, hv.x), hd = length(hv);
    float jr = sHole.z * (0.82 + 0.16 * sin(ang * 7.0 + 1.3) + 0.09 * sin(ang * 13.0 + 0.4) + 0.06 * sin(ang * 29.0 + 2.0));
    if (hd < jr) { gl_FragColor = vec4(vec3(0.004, 0.005, 0.009) + vec3(0.02, 0.025, 0.04) * (1.0 - hd / jr), 1.0) * sOp; return; }
    cr = max(cr, smoothstep(jr + 0.08 * sHole.z, jr, hd)); }
  vec3 col = mix(vec3(0.82, 0.9, 0.96), vec3(0.18, 0.21, 0.25), j);
  float a = (0.05 + 0.25 * fr) * (1.0 - j) + 0.75 * j;
  col = mix(col, vec3(1.0) * (1.0 + 3.0 * sFlash), cr); a = max(a, cr * 0.95);
  gl_FragColor = vec4(col * a, a) * sOp;
}`;
/** the glass sky: a dome of panels over the town (centre c, radius r); crack = [panel x, panel z, size, grow]; flash 0..1 at a knock */
export const SkyGlass: React.FC<{c?: V3; r?: number; op?: number; crack?: [number, number, number, number]; flash?: number; hole?: [number, number, number]}> = ({c = [0, -300, 0], r = 1250, op = 1, crack = [0, 0, 1, 0], flash = 0, hole = [0, 0, 0]}) => {
  const m = useMemo(() => new THREE.ShaderMaterial({vertexShader: SKY_V, fragmentShader: SKY_F, transparent: true, depthWrite: false, side: THREE.BackSide, fog: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: {sC: {value: new THREE.Vector3()}, sOp: {value: 1}, crTex: {value: CRACK_TEX()}, sCr: {value: new THREE.Vector4()}, sFlash: {value: 0}, sHole: {value: new THREE.Vector3()}}}), []);
  m.uniforms.sC.value.set(...c); m.uniforms.sOp.value = op; m.uniforms.sCr.value.set(...crack); m.uniforms.sFlash.value = flash; m.uniforms.sHole.value.set(...hole);
  return <mesh position={c} material={m} renderOrder={-9} frustumCulled={false}><sphereGeometry args={[r, 96, 48, 0, 2 * PI, 0, PI / 2]} /></mesh>;
};
/** the panel coordinates of a sky direction (to aim the crack and the knocker) */
export const skyPanel = (dir: V3): [number, number] => { const v = new THREE.Vector3(...dir).normalize(); return [v.x / v.y * 400, v.z / v.y * 400]; };
/** something dark behind the sky glass (a soft shadow), at sky direction dir from c, op 0..1 */
export const Knocker: React.FC<{c?: V3; dir: V3; r?: number; op?: number; s?: number}> = ({c = [0, -300, 0], dir, r = 1300, op = 0.6, s = 520}) => {
  const m = useMemo(() => { const q = new THREE.SpriteMaterial({map: GLOW(), color: '#000000', transparent: true, depthWrite: false, fog: false, toneMapped: false}); q.userData.noUW = true; return q; }, []);
  m.opacity = op; const v = new THREE.Vector3(...dir).normalize().multiplyScalar(r).add(new THREE.Vector3(...c));
  return <sprite position={v} scale={[s, s * 1.25, 1]} material={m} renderOrder={-9.5} />;
};
