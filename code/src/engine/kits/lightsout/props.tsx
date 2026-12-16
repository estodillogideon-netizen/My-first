// ENGINE kit lightsout/props (2026-12-03, 05_lights_out v2): story props. GlowDuck (the hero's glow-in-the-dark duck), RDog (blocky dog
// with a glow collar), GlowJars (candy-shop window full of glow sticks), BulbString (Peterson's porch bulbs that pop one by one),
// HandLantern, Flashlight, Phone, WaterGlass, Battery, Candle, BareBulb, DarkBlob (the dark swallowing a light), Ladder, Dust (void motes),
// NoteCard (paper note with text). All face +z in their own frame unless said otherwise.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three-stdlib';
import {darkMat} from './lightsout';

type V3 = [number, number, number];
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const ctex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.6, metalness: 0, ...o});
const rbx = (w: number, h: number, d: number, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
function grp(build: (add: (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx?: number, ry?: number, rz?: number, par?: THREE.Object3D) => THREE.Mesh, root: THREE.Group) => void) {
  const root = new THREE.Group();
  const add = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, par: THREE.Object3D = root) => {
    const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  build(add, root); return root;
}
const glowTex = (() => { if (typeof document === 'undefined') return null as any; const [c, g] = cv(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return ctex(c); })();
/** soft additive glow sprite (bloom helper) */
export const Glow: React.FC<{p: V3; c: string; s: number; o: number}> = ({p, c, s, o}) => {
  const m = useMemo(() => new THREE.SpriteMaterial({map: glowTex, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}), [c]);
  m.opacity = o; if (o <= 0.001) return null; return <sprite material={m} position={p} scale={[s, s, s]} />;
};

// ------------------------------------------------------------------ the glow duck
export const DUCK_C = '#d6ff6a';
/** rubber-duck shape, ~0.22 m long at s 1, sits on y 0. glow 0..1 = how bright it glows; light = point light intensity (0 = none) */
export const GlowDuck: React.FC<{p: V3; ry?: number; rx?: number; s?: number; glow?: number; light?: number; dist?: number}> = ({p, ry = 0, rx = 0, s = 1, glow = 1, light = 0, dist = 6}) => {
  const rig = useMemo(() => {
    const body = std({color: '#eef6c8', roughness: 0.35, emissive: DUCK_C, emissiveIntensity: 1}), beak = std({color: '#f4d88a', roughness: 0.35, emissive: '#e8f07a', emissiveIntensity: 1});
    const eye = std({color: '#1a1c18', roughness: 0.2});
    const g = grp((add) => {
      const b = add(new THREE.SphereGeometry(0.1, 32, 20), body, 0, 0.075, 0); b.scale.set(0.95, 0.7, 1.18);
      add(new THREE.SphereGeometry(0.035, 16, 10), body, 0, 0.12, -0.11).scale.set(1, 1.6, 0.8);   // tail flick
      const h = add(new THREE.SphereGeometry(0.068, 28, 18), body, 0, 0.175, 0.07);
      const bk = add(new THREE.SphereGeometry(0.04, 20, 12), beak, 0, 0.162, 0.135); bk.scale.set(1.15, 0.45, 1.1);
      for (const sx of [-1, 1]) { add(new THREE.SphereGeometry(0.012, 10, 8), eye, sx * 0.03, 0.195, 0.125); const w = add(new THREE.SphereGeometry(0.05, 16, 10), body, sx * 0.08, 0.085, -0.01); w.scale.set(0.35, 0.6, 1); }
      void h; });
    return {g, body, beak};
  }, []);
  rig.body.emissiveIntensity = 0.15 + 1.25 * glow; rig.beak.emissiveIntensity = 0.1 + 0.9 * glow;
  // v2b: turn about the duck's middle (0.1 m up), not its base, so turning it over keeps it in the hands
  return <group position={[p[0], p[1] + 0.1 * s, p[2]]} rotation={[rx, ry, 0]} scale={s}><group position={[0, -0.1, 0]}><primitive object={rig.g} /></group>
    {light > 0 && <pointLight position={[0, 0.06, 0.05]} intensity={light} distance={dist} decay={1.5} color="#dfff9a" />}
    <Glow p={[0, 0.02, 0]} c="#e4ff8a" s={0.9} o={0.35 * glow} /></group>;
};

// ------------------------------------------------------------------ dog
/** blocky Roblox dog (~0.55 m tall at s 1), walk = phase in steps, wag = seconds, collar glow colour + amount */
export const RDog: React.FC<{p: V3; ry?: number; s?: number; walk?: number; wag?: number; collar?: string; glow?: number; fur?: string; look?: number; lift?: number}> = ({p, ry = 0, s = 1, walk = 0, wag = 0, collar = '#5cff9a', glow = 1, fur = '#c8894a', look = 0, lift = 0}) => {
  const rig = useMemo(() => {
    const furM = std({color: fur, roughness: 0.85}), furD = std({color: new THREE.Color(fur).offsetHSL(0, 0, -0.12).getStyle(), roughness: 0.85}), white = std({color: '#f4efe6', roughness: 0.85});
    const dark = std({color: '#1a1614', roughness: 0.3}), col = std({color: collar, emissive: collar, emissiveIntensity: 2, roughness: 0.3});
    const legs: THREE.Group[] = []; let head!: THREE.Group, tail!: THREE.Group;
    const g = grp((add, root) => {
      add(rbx(0.3, 0.26, 0.56, 0.08), furM, 0, 0.36, 0);
      add(rbx(0.24, 0.12, 0.4, 0.05), white, 0, 0.26, 0.02);
      head = new THREE.Group(); head.position.set(0, 0.48, 0.3); root.add(head);
      add(rbx(0.26, 0.24, 0.24, 0.07), furM, 0, 0.06, 0.06, 0, 0, 0, head);
      add(rbx(0.16, 0.12, 0.14, 0.04), white, 0, 0.0, 0.22, 0, 0, 0, head);
      add(rbx(0.07, 0.05, 0.04, 0.02), dark, 0, 0.05, 0.3, 0, 0, 0, head);
      for (const sx of [-1, 1]) { add(new THREE.SphereGeometry(0.022, 10, 8), dark, sx * 0.065, 0.11, 0.18, 0, 0, 0, head); add(rbx(0.06, 0.16, 0.1, 0.03), furD, sx * 0.13, 0.08, 0.02, 0, 0, sx * 0.25, head); }
      add(new THREE.TorusGeometry(0.13, 0.025, 10, 28), col, 0, 0.42, 0.24, Math.PI / 2 - 0.45);
      add(rbx(0.05, 0.06, 0.02, 0.01), std({color: '#e8c050', metalness: 0.7, roughness: 0.3}), 0, 0.3, 0.33);
      for (const [x, z] of [[-0.1, 0.2], [0.1, 0.2], [-0.1, -0.2], [0.1, -0.2]]) { const L = new THREE.Group(); L.position.set(x, 0.28, z); root.add(L); add(rbx(0.08, 0.28, 0.08, 0.03), furM, 0, -0.14, 0, 0, 0, 0, L); add(rbx(0.09, 0.05, 0.11, 0.02), white, 0, -0.27, 0.01, 0, 0, 0, L); legs.push(L); }
      tail = new THREE.Group(); tail.position.set(0, 0.45, -0.27); root.add(tail); add(rbx(0.05, 0.05, 0.22, 0.02), furM, 0, 0.0, -0.1, 0, 0, 0, tail);
    });
    return {g, legs, head, tail, col};
  }, [fur, collar]);
  const ph = walk * Math.PI;
  rig.legs.forEach((L, i) => { L.rotation.x = walk ? Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.5 : 0; L.rotation.z = i === 3 ? lift * 1.25 : 0; });   // lift: the rear leg (local +x side) up, sideways
  rig.g.position.y = walk ? Math.abs(Math.sin(ph)) * 0.02 : 0;
  rig.tail.rotation.set(-0.7, Math.sin(wag * 14) * 0.6, 0); rig.head.rotation.set(walk ? Math.sin(ph * 2) * 0.04 : 0, look, 0);
  rig.col.emissiveIntensity = 0.2 + 2.6 * glow;
  return <group position={p} rotation={[0, ry, 0]} scale={s}><primitive object={rig.g} />
    {glow > 0.05 && <pointLight position={[0, 0.4, 0.3]} intensity={1.2 * glow} distance={2.2} decay={1.6} color={collar} />}
    <Glow p={[0, 0.42, 0.24]} c={collar} s={0.6} o={0.5 * glow} /></group>;
};

// ------------------------------------------------------------------ candy shop window: jars of glow sticks
const STICK_C = ['#ff4fb8', '#5cff9a', '#4fc8ff', '#ffe14f', '#ff8a3a', '#b86bff'];
/** shelves of glass jars stuffed with glow sticks + a few bundles leaning, ~2.4 m wide x 1.6 m tall. glow 0..1 */
export const GlowJars: React.FC<{p: V3; ry?: number; glow?: number; t?: number; w?: number}> = ({p, ry = 0, glow = 1, t = 0, w = 2.4}) => {
  const rig = useMemo(() => {
    const r = R(7), mats = STICK_C.map((c) => std({color: c, emissive: c, emissiveIntensity: 2, roughness: 0.3}));
    const glass = new THREE.MeshPhysicalMaterial({color: '#e8f4ff', transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0, depthWrite: false});
    const wood = std({color: '#f4e2ee', roughness: 0.6}), lid = std({color: '#ff7eb6', roughness: 0.4});
    const g = grp((add) => {
      for (const y of [0.0, 0.55, 1.1]) add(rbx(w, 0.05, 0.4, 0.01), wood, 0, y, 0);
      for (const y of [0.0, 0.55, 1.1]) for (let k = 0; k < 6; k++) { const x = -w / 2 + 0.22 + k * (w - 0.44) / 5, jr = 0.12 + r() * 0.03, jh = 0.3 + r() * 0.1;
        add(new THREE.CylinderGeometry(jr, jr, jh, 20, 1, true), glass, x, y + 0.03 + jh / 2, 0);
        add(new THREE.CylinderGeometry(jr + 0.01, jr + 0.01, 0.04, 20), lid, x, y + 0.05 + jh, 0);
        for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = r() * jr * 0.7; add(new THREE.CylinderGeometry(0.008, 0.008, jh * 0.95, 6), mats[Math.floor(r() * mats.length)], x + Math.cos(a) * d, y + 0.03 + jh * 0.5, Math.sin(a) * d, (r() - 0.5) * 0.4, 0, (r() - 0.5) * 0.4); } }
      for (let i = 0; i < 14; i++) add(new THREE.TorusGeometry(0.07, 0.008, 6, 24), mats[i % mats.length], -w / 2 + 0.1 + i * (w - 0.2) / 13, 1.62 + Math.sin(i) * 0.03, 0.05, 0, 0, 0);   // glow bracelets hung on a string
      add(new THREE.CylinderGeometry(0.004, 0.004, w, 4), std({color: '#ddd'}), 0, 1.7, 0.05, 0, 0, Math.PI / 2);
    });
    return {g, mats};
  }, [w]);
  rig.mats.forEach((m, i) => { m.emissiveIntensity = (0.3 + 2.4 * glow) * (0.92 + 0.08 * Math.sin(t * 2 + i)); });
  return <group position={p} rotation={[0, ry, 0]}><primitive object={rig.g} />
    {glow > 0.05 && <pointLight position={[0, 0.9, 0.5]} intensity={6 * glow} distance={4} decay={1.5} color="#c8a0ff" />}</group>;
};
/** one glow stick held in a hand */
export const GlowStick: React.FC<{p: V3; rot?: V3; c?: string; glow?: number}> = ({p, rot = [0, 0, 0], c = '#5cff9a', glow = 1}) => {
  const m = useMemo(() => std({color: c, emissive: c, emissiveIntensity: 2.5, roughness: 0.3}), [c]); m.emissiveIntensity = 0.3 + 2.4 * glow;
  return <group position={p} rotation={rot}><mesh material={m}><cylinderGeometry args={[0.012, 0.012, 0.2, 8]} /></mesh><Glow p={[0, 0, 0]} c={c} s={0.35} o={0.6 * glow} /></group>;
};

// ------------------------------------------------------------------ Peterson's bulbs
/** n bulbs hanging on a sagging wire from a to b. on(i) 0..1 lit, pop(i) 0..1 burst progress (flash then dark broken bulb) */
export const BulbString: React.FC<{a: V3; b: V3; n: number; on: (i: number) => number; pop?: (i: number) => number; sag?: number; lights?: boolean}> = ({a, b, n, on, pop, sag = 0.25, lights = true}) => {
  const rig = useMemo(() => {
    const wire = std({color: '#1a1a1a', roughness: 0.5}), sock = std({color: '#2a2a2a', roughness: 0.4, metalness: 0.4});
    const pts: THREE.Vector3[] = []; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u)); }
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(...a), ...pts.map((q) => q.clone().add(new THREE.Vector3(0, 0.06, 0))), new THREE.Vector3(...b)]);
    const g = new THREE.Group(); const w = new THREE.Mesh(new THREE.TubeGeometry(curve, n * 4, 0.008, 4), wire); g.add(w);
    const mats: THREE.MeshStandardMaterial[] = [], bulbs: THREE.Mesh[] = [];
    for (const q of pts) { const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.04, 8), sock); s2.position.copy(q).add(new THREE.Vector3(0, 0.03, 0)); g.add(s2);
      const m = std({color: '#fff6dc', emissive: '#ffcf7a', emissiveIntensity: 3, roughness: 0.15, transparent: true, opacity: 0.95}); mats.push(m);
      const bb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), m); bb.scale.set(1, 1.25, 1); bb.position.copy(q).add(new THREE.Vector3(0, -0.02, 0)); g.add(bb); bulbs.push(bb); }
    return {g, mats, bulbs, pts};
  }, [a.join(), b.join(), n, sag]);
  let lit = 0; const cx = new THREE.Vector3();
  rig.mats.forEach((m, i) => { const k = on(i), pp = pop ? pop(i) : 0, flash = pp > 0 && pp < 0.35 ? 1 + 3 * Math.sin(pp / 0.35 * Math.PI) : 1;
    m.emissiveIntensity = 3.2 * k * flash * (pp >= 0.35 ? 0 : 1); m.color.set(pp >= 0.35 ? '#5a5650' : '#fff6dc'); m.opacity = pp >= 0.35 ? 0.55 : 0.95;
    rig.bulbs[i].scale.set(1, pp >= 0.35 ? 0.8 : 1.25, 1); if (k * (pp >= 0.35 ? 0 : 1) > 0.05) { lit++; cx.add(rig.pts[i]); } });
  if (lit) cx.divideScalar(lit);
  return <><primitive object={rig.g} />{lights && lit > 0 && <pointLight position={[cx.x, cx.y - 0.3, cx.z - 0.6]} intensity={0.4 * lit} distance={8} decay={1.6} color="#ffcf7a" />}</>;
};

// ------------------------------------------------------------------ lantern / flashlight / phone / glass / battery / candle / bulb
/** hand lantern (~0.34 m tall), origin at the handle top. on 0..1, swing = radians */
export const HandLantern: React.FC<{p: V3; ry?: number; on?: number; swing?: number; s?: number; c?: string; light?: number; dist?: number}> = ({p, ry = 0, on = 1, swing = 0, s = 1, c = '#ffa040', light = 3, dist = 7}) => {
  const rig = useMemo(() => {
    const iron = std({color: '#1e1a16', roughness: 0.45, metalness: 0.6}), glassM = std({color: '#fff0d0', emissive: c, emissiveIntensity: 2, roughness: 0.1, transparent: true, opacity: 0.9});
    const g = grp((add) => {
      add(new THREE.TorusGeometry(0.05, 0.008, 6, 16, Math.PI), iron, 0, -0.04, 0);
      add(new THREE.ConeGeometry(0.09, 0.07, 4), iron, 0, -0.1, 0, 0, Math.PI / 4);
      add(new THREE.CylinderGeometry(0.065, 0.065, 0.17, 12), glassM, 0, -0.22, 0);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; add(new THREE.BoxGeometry(0.012, 0.18, 0.012), iron, Math.cos(a) * 0.07, -0.22, Math.sin(a) * 0.07); }
      add(new THREE.CylinderGeometry(0.085, 0.09, 0.04, 12), iron, 0, -0.32, 0);
    });
    return {g, glassM};
  }, [c]);
  rig.glassM.emissiveIntensity = 0.05 + 2.6 * on; rig.glassM.color.set(on > 0.05 ? '#fff0d0' : '#4a4640');
  return <group position={p} rotation={[0, ry, 0]} scale={s}><group rotation={[0, 0, swing]}><primitive object={rig.g} />
    {on > 0.02 && light > 0 && <pointLight position={[0, -0.22, 0]} intensity={light * on} distance={dist} decay={1.5} color={c} />}
    <Glow p={[0, -0.22, 0]} c={c} s={0.9} o={0.7 * on} /></group></group>;
};
/** big flashlight, points along +z. on 0..1 (beam cone + light) */
export const Flashlight: React.FC<{p: V3; rot?: V3; on?: number}> = ({p, rot = [0, 0, 0], on = 1}) => {
  const rig = useMemo(() => {
    const body = std({color: '#d8392f', roughness: 0.35}), black = std({color: '#1a1a1c', roughness: 0.4}), lens = std({color: '#fffbe8', emissive: '#fff2c0', emissiveIntensity: 3, roughness: 0.05});
    const beamM = new THREE.MeshBasicMaterial({color: '#fff4d0', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false});
    const g = grp((add) => {
      add(new THREE.CylinderGeometry(0.03, 0.03, 0.24, 16), body, 0, 0, -0.06, Math.PI / 2);
      add(new THREE.CylinderGeometry(0.05, 0.032, 0.08, 16), black, 0, 0, 0.1, Math.PI / 2);
      add(new THREE.CircleGeometry(0.046, 20), lens, 0, 0, 0.141);
      add(rbx(0.02, 0.012, 0.05, 0.004), black, 0, 0.032, -0.02);
      const beam = add(new THREE.ConeGeometry(0.6, 3, 24, 1, true), beamM, 0, 0, 1.64, -Math.PI / 2); beam.castShadow = false; beam.receiveShadow = false;
    });
    return {g, lens, beamM};
  }, []);
  rig.lens.emissiveIntensity = 3 * on; rig.lens.color.set(on > 0.05 ? '#fffbe8' : '#6a6a66'); rig.beamM.opacity = 0.12 * on;
  return <group position={p} rotation={rot}><primitive object={rig.g} />
    {on > 0.02 && <pointLight position={[0, 0, 1.1]} intensity={7 * on} distance={5} decay={1.5} color="#fff2c8" />}
    {on > 0.02 && <pointLight position={[0, 0, 0.3]} intensity={0.8 * on} distance={2} decay={1.6} color="#fff2c8" />}</group>;
};
/** phone (screen faces +z), on 0..1 screen light; low = battery icon red */
export const Phone: React.FC<{p: V3; rot?: V3; on?: number; low?: boolean}> = ({p, rot = [0, 0, 0], on = 1, low = true}) => {
  const rig = useMemo(() => {
    const [c, g] = cv(256, 512); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#3a6ad8'); gr.addColorStop(1, '#8a5ad8'); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
    g.fillStyle = '#fff'; g.font = 'bold 76px Arial'; g.textAlign = 'center'; g.fillText('9:00', 128, 150); g.font = '26px Arial'; g.fillText('Lights out', 128, 192);
    if (low) { g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(78, 300, 90, 44); g.fillRect(168, 312, 8, 20); g.fillStyle = '#ff3b30'; g.fillRect(84, 306, 14, 32); g.fillStyle = '#fff'; g.font = 'bold 28px Arial'; g.fillText('1%', 128, 390); }
    const scr = ctex(c), body = std({color: '#1c1c22', roughness: 0.3, metalness: 0.4}), screen = std({color: '#ffffff', map: scr, emissive: '#ffffff', emissiveMap: scr, emissiveIntensity: 1.4, roughness: 0.1});
    const gg = grp((add) => { add(rbx(0.075, 0.155, 0.01, 0.008), body, 0, 0, 0); add(new THREE.PlaneGeometry(0.067, 0.142), screen, 0, 0, 0.0055); });
    return {g: gg, screen};
  }, [low]);
  rig.screen.emissiveIntensity = 1.4 * on; rig.screen.color.set(on > 0.05 ? '#ffffff' : '#050507');
  return <group position={p} rotation={rot}><primitive object={rig.g} />{on > 0.02 && <pointLight position={[0, 0, 0.15]} intensity={0.9 * on} distance={1.6} decay={1.6} color="#a8b8ff" />}</group>;
};
export const WaterGlass: React.FC<{p: V3; rot?: V3; fill?: number}> = ({p, rot = [0, 0, 0], fill = 0.6}) => {
  const g = useMemo(() => grp((add) => {
    add(new THREE.CylinderGeometry(0.035, 0.03, 0.11, 20, 1, true), new THREE.MeshPhysicalMaterial({color: '#e8f4ff', transparent: true, opacity: 0.3, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false}), 0, 0.055, 0);
    add(new THREE.CircleGeometry(0.03, 20), std({color: '#cfe4f4', transparent: true, opacity: 0.5}), 0, 0.002, 0, -Math.PI / 2);
    if (fill > 0) add(new THREE.CylinderGeometry(0.032, 0.029, 0.1 * fill, 20), new THREE.MeshPhysicalMaterial({color: '#bfe0ff', transparent: true, opacity: 0.35, roughness: 0.05, depthWrite: false}), 0, 0.05 * fill + 0.003, 0);
  }), [fill]);
  return <group position={p} rotation={rot}><primitive object={g} /></group>;
};
export const Battery: React.FC<{p: V3; ry?: number; s?: number}> = ({p, ry = 0, s = 1}) => {
  const g = useMemo(() => grp((add) => { add(new THREE.CylinderGeometry(0.017, 0.017, 0.07, 18), std({color: '#2a2a2e', roughness: 0.3, metalness: 0.3}), 0, 0.035, 0);
    add(new THREE.CylinderGeometry(0.0172, 0.0172, 0.022, 18), std({color: '#e0a020', roughness: 0.3, metalness: 0.5}), 0, 0.06, 0);
    add(new THREE.CylinderGeometry(0.006, 0.006, 0.006, 10), std({color: '#c8c8c8', metalness: 0.9, roughness: 0.2}), 0, 0.073, 0); }), []);
  return <group position={p} rotation={[Math.PI / 2, ry, 0]} scale={s}><primitive object={g} /></group>;
};
/** candle on a dish; flame 0..1 (0 = out, a thread of smoke) */
export const Candle: React.FC<{p: V3; flame?: number; t?: number}> = ({p, flame = 1, t = 0}) => {
  const rig = useMemo(() => { const fl = std({color: '#ffe8a0', emissive: '#ffb040', emissiveIntensity: 3, transparent: true, opacity: 0.95});
    const g = grp((add) => { add(new THREE.CylinderGeometry(0.06, 0.07, 0.015, 24), std({color: '#d8d0c0', metalness: 0.4, roughness: 0.3}), 0, 0.008, 0);
      add(new THREE.CylinderGeometry(0.022, 0.022, 0.12, 20), std({color: '#f4ecd8', roughness: 0.7}), 0, 0.075, 0);
      add(new THREE.CylinderGeometry(0.002, 0.002, 0.015, 6), std({color: '#1a1a1a'}), 0, 0.142, 0); });
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.012, 14, 10), fl); f.scale.set(1, 2.4, 1); f.position.set(0, 0.165, 0); g.add(f); return {g, f, fl}; }, []);
  rig.f.visible = flame > 0.02; rig.f.scale.set(flame, 2.4 * flame * (1 + 0.08 * Math.sin(t * 23)), flame); rig.fl.emissiveIntensity = 3 * flame;
  return <group position={p}><primitive object={rig.g} />{flame > 0.02 && <pointLight position={[0, 0.2, 0]} intensity={1.6 * flame} distance={3} decay={1.6} color="#ffb050" />}<Glow p={[0, 0.17, 0]} c="#ffb050" s={0.4} o={0.7 * flame} /></group>;
};
/** bare light bulb hanging from a cord (top at p). on 0..1 */
export const BareBulb: React.FC<{p: V3; on?: number; cord?: number}> = ({p, on = 1, cord = 0.4}) => {
  const rig = useMemo(() => { const m = std({color: '#fff6dc', emissive: '#ffd08a', emissiveIntensity: 3, roughness: 0.1, transparent: true, opacity: 0.92});
    const g = grp((add) => { add(new THREE.CylinderGeometry(0.004, 0.004, cord, 6), std({color: '#1a1a1a'}), 0, -cord / 2, 0); add(new THREE.CylinderGeometry(0.018, 0.018, 0.04, 12), std({color: '#3a3a3a', metalness: 0.5}), 0, -cord - 0.02, 0);
      const b = add(new THREE.SphereGeometry(0.04, 20, 14), m, 0, -cord - 0.075, 0); b.scale.set(1, 1.25, 1); }); return {g, m}; }, [cord]);
  rig.m.emissiveIntensity = 3.4 * on; rig.m.color.set(on > 0.05 ? '#fff6dc' : '#6a6660');
  return <group position={p}><primitive object={rig.g} />{on > 0.02 && <pointLight position={[0, -cord - 0.08, 0]} intensity={2.2 * on} distance={4} decay={1.6} color="#ffcf88" />}<Glow p={[0, -cord - 0.075, 0]} c="#ffcf88" s={0.5} o={0.7 * on} /></group>;
};
/** the dark eating something: blobs of darkness growing over p (k 0..1), with tendrils reaching in from one side (dir) */
export const DarkBlob: React.FC<{p: V3; k: number; size?: number; dir?: number; t?: number}> = ({p, k, size = 0.25, dir = 0, t = 0}) => {
  const rig = useMemo(() => { const m = darkMat('#2a303c', 2.6, 1); const r = R(5), blobs: {o: THREE.Mesh; d: number; a: number; y: number; s: number}[] = [];
    const g = new THREE.Group(); for (let i = 0; i < 14; i++) { const o = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), m); o.castShadow = true; g.add(o); blobs.push({o, d: 0.3 + r() * 1.2, a: (r() - 0.5) * 1.6, y: r() * 0.8, s: 0.35 + r() * 0.5}); }
    return {g, blobs}; }, []);
  rig.blobs.forEach((b, i) => { const reach = Math.max(0, Math.min(1, k * 1.6 - b.d * 0.5)), d = b.d * (1 - reach) * size * 2.2;
    b.o.position.set(-Math.sin(dir + b.a) * d, b.y * size * (0.4 + 0.6 * reach), -Math.cos(dir + b.a) * d);
    const sc = size * b.s * (0.15 + 0.85 * Math.min(1, k * 1.3)) * (1 + 0.06 * Math.sin(t * 3 + i)); b.o.scale.setScalar(Math.max(0.001, sc)); });
  rig.g.visible = k > 0.005;
  return <primitive object={rig.g} position={p} />;
};
export const Ladder: React.FC<{p: V3; ry?: number; h?: number; lean?: number}> = ({p, ry = 0, h = 2.6, lean = 0.22}) => {
  const g = useMemo(() => grp((add) => { const m = std({color: '#c8ccd2', metalness: 0.6, roughness: 0.35});
    for (const sx of [-0.22, 0.22]) add(rbx(0.05, h, 0.06, 0.01), m, sx, h / 2, 0); for (let y = 0.3; y < h - 0.1; y += 0.3) add(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 8), m, 0, y, 0, 0, 0, Math.PI / 2); }), [h]);
  return <group position={p} rotation={[0, ry, 0]}><group rotation={[-lean, 0, 0]}><primitive object={g} /></group></group>;
};
/** drifting dust motes for the void (faint, lit by nothing: additive points) around c, radius rad */
export const Dust: React.FC<{c: V3; rad?: number; t: number; o?: number; col?: string}> = ({c, rad = 6, t, o = 0.5, col = '#b8c8a0'}) => {
  const rig = useMemo(() => { const r = R(31), n = 420, pos = new Float32Array(n * 3), base: number[] = [];
    for (let i = 0; i < n; i++) { base.push((r() - 0.5) * 2, (r() - 0.5) * 2, (r() - 0.5) * 2, r() * 6.28); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({color: col, size: 0.025, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: true});
    return {pts: new THREE.Points(g, m), base, m}; }, [col]);
  const P = rig.pts.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < P.count; i++) { const b = rig.base; const ph = b[i * 4 + 3]; P.setXYZ(i, c[0] + b[i * 4] * rad + Math.sin(t * 0.3 + ph) * 0.2, c[1] + b[i * 4 + 1] * rad + ((t * 0.05 + ph) % 1) * 0.4, c[2] + b[i * 4 + 2] * rad); }
  P.needsUpdate = true; rig.m.opacity = o;
  return <primitive object={rig.pts} />;
};
/** paper note (w x h m) with handwritten-ish text lines, a magnet on top */
export const NoteCard: React.FC<{p: V3; ry?: number; lines: string[]; w?: number; h?: number; ink?: string; paper?: string}> = ({p, ry = 0, lines, w = 0.22, h = 0.28, ink = '#c8241c', paper = '#fff8e0'}) => {
  const g = useMemo(() => { const [c, gg] = cv(512, Math.round(512 * h / w)); gg.fillStyle = paper; gg.fillRect(0, 0, c.width, c.height);
    gg.strokeStyle = 'rgba(80,120,200,0.25)'; gg.lineWidth = 2; for (let y = 90; y < c.height; y += 60) { gg.beginPath(); gg.moveTo(20, y); gg.lineTo(c.width - 20, y); gg.stroke(); }
    gg.fillStyle = ink; gg.textAlign = 'center'; gg.textBaseline = 'middle'; const fs = Math.min(130, (c.height - 80) / lines.length * 0.8);
    lines.forEach((l, i) => { gg.font = `900 ${fs}px "Comic Sans MS", "Arial Black", Arial, sans-serif`; let f2 = fs; while (gg.measureText(l).width > c.width - 50) { f2 -= 4; gg.font = `900 ${f2}px "Comic Sans MS", "Arial Black", Arial, sans-serif`; } gg.fillText(l, c.width / 2, 60 + (i + 0.5) * (c.height - 80) / lines.length); });
    const t = ctex(c); return grp((add) => { add(new THREE.PlaneGeometry(w, h), std({map: t, roughness: 0.8, side: THREE.DoubleSide}), 0, 0, 0, 0, 0, 0.02); add(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 16), std({color: '#e83a3a', roughness: 0.4}), 0, h / 2 - 0.015, 0.008, Math.PI / 2); }); }, [lines.join('|'), w, h]);
  return <group position={p} rotation={[0, ry, 0]}><primitive object={g} /></group>;
};
