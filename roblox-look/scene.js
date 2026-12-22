// Roblox Studio look test: classic R6 avatars (decal faces, mesh hair, printed clothes) in a Roblox-style town square.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const W = 1080, H = 1920;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
const mat = (o) => new THREE.MeshStandardMaterial({roughness: 0.72, metalness: 0, ...o});
const col = (c) => mat({color: c});
const shade = (hex, k) => { const c = new THREE.Color(hex); c.offsetHSL(0, 0, k); return '#' + c.getHexString(); };

// ------------------------------------------------------------------ clothing textures (128 px per stud)
function torsoFront(o) {
  const [c, g] = cv(256, 256); g.fillStyle = o.base; g.fillRect(0, 0, 256, 256);
  const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(0,0,0,0.18)'); gr.addColorStop(0.2, 'rgba(0,0,0,0)'); gr.addColorStop(0.8, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.18)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  if (o.kind === 'hoodie') {
    g.fillStyle = shade(o.base, -0.08); g.beginPath(); g.moveTo(70, 0); g.quadraticCurveTo(128, 70, 186, 0); g.closePath(); g.fill();
    g.strokeStyle = shade(o.base, -0.14); g.lineWidth = 4; g.beginPath(); g.moveTo(66, 0); g.quadraticCurveTo(128, 78, 190, 0); g.stroke();
    g.strokeStyle = '#f4f4f0'; g.lineWidth = 5; g.lineCap = 'round'; for (const x of [112, 144]) { g.beginPath(); g.moveTo(x, 38); g.lineTo(x + (x < 128 ? -4 : 4), 104); g.stroke(); }
    g.fillStyle = shade(o.base, -0.07); g.beginPath(); g.moveTo(62, 150); g.lineTo(194, 150); g.lineTo(214, 222); g.lineTo(42, 222); g.closePath(); g.fill();
    g.strokeStyle = shade(o.base, -0.15); g.lineWidth = 3; g.stroke();
    g.fillStyle = shade(o.base, -0.1); g.fillRect(0, 226, 256, 30);
  } else if (o.kind === 'suit') {
    g.fillStyle = '#f4f4f2'; g.beginPath(); g.moveTo(84, 0); g.lineTo(172, 0); g.lineTo(128, 150); g.closePath(); g.fill();
    g.fillStyle = '#c4202a'; g.beginPath(); g.moveTo(118, 6); g.lineTo(138, 6); g.lineTo(134, 22); g.lineTo(142, 130); g.lineTo(128, 150); g.lineTo(114, 130); g.lineTo(122, 22); g.closePath(); g.fill();
    g.strokeStyle = shade(o.base, -0.12); g.lineWidth = 5; g.beginPath(); g.moveTo(84, 0); g.lineTo(128, 160); g.lineTo(172, 0); g.stroke();
    g.fillStyle = '#d8d8dc'; for (const y of [176, 210]) { g.beginPath(); g.arc(128, y, 5, 0, 7); g.fill(); }
    g.fillStyle = '#f4f4f2'; g.fillRect(186, 56, 28, 8);
  } else if (o.kind === 'mail') {
    g.fillStyle = shade(o.base, -0.1); g.beginPath(); g.moveTo(96, 0); g.lineTo(128, 34); g.lineTo(160, 0); g.closePath(); g.fill();
    g.fillStyle = '#2a3a5a'; g.beginPath(); g.moveTo(100, 0); g.lineTo(128, 30); g.lineTo(156, 0); g.closePath(); g.fill();
    g.strokeStyle = shade(o.base, -0.16); g.lineWidth = 3; g.strokeRect(46, 70, 52, 46); g.strokeRect(158, 70, 52, 46); g.beginPath(); g.moveTo(128, 30); g.lineTo(128, 236); g.stroke();
    g.fillStyle = '#6a4424'; g.save(); g.translate(128, 128); g.rotate(-0.78); g.fillRect(-200, -14, 400, 28); g.restore();
    g.fillStyle = '#e8c040'; g.beginPath(); g.arc(184, 60, 9, 0, 7); g.fill();
    g.fillStyle = '#1e2234'; g.fillRect(0, 230, 256, 26); g.fillStyle = '#c8c8c8'; g.fillRect(116, 233, 24, 20);
  } else if (o.kind === 'track') {
    g.fillStyle = '#f4f4f4'; g.fillRect(125, 0, 6, 256); g.fillStyle = shade(o.base, -0.1); g.fillRect(96, 0, 64, 20);
    g.strokeStyle = '#f4f4f4'; g.lineWidth = 4; g.beginPath(); g.moveTo(96, 20); g.lineTo(160, 20); g.stroke();
    g.fillStyle = '#f4f4f4'; g.font = 'bold 20px Arial'; g.fillText('SPRT', 160, 62);
    g.fillStyle = shade(o.base, -0.12); g.fillRect(0, 232, 256, 24);
  } else if (o.kind === 'overall') {
    g.fillStyle = '#f6f4f0'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = o.base; g.fillRect(58, 96, 140, 160); g.fillRect(58, 0, 26, 110); g.fillRect(172, 0, 26, 110);
    g.fillStyle = '#e8c040'; for (const x of [71, 185]) { g.beginPath(); g.arc(x, 100, 7, 0, 7); g.fill(); }
    g.strokeStyle = shade(o.base, -0.14); g.lineWidth = 3; g.strokeRect(92, 132, 72, 50);
    g.fillStyle = 'rgba(0,0,0,0.1)'; g.fillRect(0, 0, 256, 12);
  }
  return tex(c);
}
function sleeve(o, skin) {
  const [c, g] = cv(128, 256); g.fillStyle = o.sleeve ?? o.base; g.fillRect(0, 0, 128, 256);
  if (o.kind === 'track') { g.fillStyle = '#f4f4f4'; g.fillRect(52, 0, 9, 212); g.fillRect(67, 0, 9, 212); }
  if (o.kind === 'suit') { g.fillStyle = '#f4f4f2'; g.fillRect(0, 196, 128, 12); }
  g.fillStyle = shade(o.sleeve ?? o.base, -0.1); g.fillRect(0, 196, 128, o.kind === 'suit' ? 0 : 14);
  g.fillStyle = skin; g.fillRect(0, 210, 128, 46);
  return tex(c);
}
function pantsTex(p) {
  const [c, g] = cv(128, 256); g.fillStyle = p.base; g.fillRect(0, 0, 128, 256);
  if (p.denim) { for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${0.03 + rnd() * 0.04})`; g.fillRect(rnd() * 128, rnd() * 256, 1, 3); } }
  g.strokeStyle = shade(p.base, -0.12); g.lineWidth = 2; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 220); g.stroke();
  if (p.stripe) { g.fillStyle = '#f4f4f4'; g.fillRect(56, 0, 7, 222); g.fillRect(66, 0, 7, 222); }
  g.fillStyle = shade(p.base, -0.08); g.fillRect(0, 0, 128, 14);
  g.fillStyle = p.shoe; g.fillRect(0, 222, 128, 34); g.fillStyle = p.sole ?? shade(p.shoe, 0.25); g.fillRect(0, 248, 128, 8);
  return tex(c);
}

// ------------------------------------------------------------------ face decals (classic Roblox style)
function faceTex(f) {
  const [c, g] = cv(512, 512); g.clearRect(0, 0, 512, 512);
  const ex = [160, 352], ey = 240;
  // brows
  g.strokeStyle = f.brow ?? '#1a1210'; g.lineCap = 'round'; g.lineWidth = 20;
  for (const k of [0, 1]) { const x = ex[k], s = k ? 1 : -1, b = f.brows ?? 'flat'; g.beginPath();
    if (b === 'worried') { g.moveTo(x - 30 * s, 150); g.lineTo(x + 28 * s, 128); }
    else if (b === 'angry') { g.moveTo(x - 30 * s, 126); g.lineTo(x + 28 * s, 150); }
    else if (b === 'up') { g.moveTo(x - 32, 140); g.quadraticCurveTo(x, 112, x + 32, 140); }
    else { g.moveTo(x - 30, 146); g.quadraticCurveTo(x, 134, x + 30, 146); }
    g.stroke(); }
  // eyes (house style): white eye, big coloured iris, pupil, two shines, a lid line on top
  for (const x of ex) {
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, ey, 50, 60, 0, 0, 7); g.fill();
    g.strokeStyle = '#1a1414'; g.lineWidth = 6; g.stroke();
    const lx = x + (f.look ?? 0) * 10;
    g.fillStyle = f.iris ?? '#3a7ad8'; g.beginPath(); g.arc(lx, ey + 6, 36, 0, 7); g.fill();
    g.fillStyle = '#0c0c10'; g.beginPath(); g.arc(lx, ey + 6, 19, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(lx - 12, ey - 8, 12, 0, 7); g.fill(); g.beginPath(); g.arc(lx + 9, ey + 16, 4, 0, 7); g.fill();
    if (f.lashes) { g.strokeStyle = '#1a1414'; g.lineWidth = 7; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(x + k * 22 + (x < 256 ? -6 : 6), ey - 44); g.lineTo(x + k * 28 + (x < 256 ? -14 : 14), ey - 62); g.stroke(); } }
    if (f.lid) { g.fillStyle = f.skin ?? '#f2c7a2'; g.beginPath(); g.ellipse(x, ey - 30, 46, 30, 0, Math.PI, 0); g.fill(); g.strokeStyle = '#1a1414'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 40, ey - 30); g.lineTo(x + 40, ey - 30); g.stroke(); }
  }
  g.strokeStyle = 'rgba(90,40,30,0.55)'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(250, 300); g.quadraticCurveTo(262, 316, 250, 320); g.stroke();   // little nose
  if (f.blush) { g.fillStyle = 'rgba(240,110,120,0.35)'; for (const x of [122, 390]) { g.beginPath(); g.ellipse(x, 312, 34, 18, 0, 0, 7); g.fill(); } }
  if (f.sweat) { g.fillStyle = '#7ec8f0'; g.beginPath(); g.moveTo(430, 120); g.quadraticCurveTo(452, 168, 430, 176); g.quadraticCurveTo(408, 168, 430, 120); g.fill(); }
  // mouth
  const m = f.mouth ?? 'smile';
  if (m === 'shock') {
    g.fillStyle = '#c8222c'; g.beginPath(); g.ellipse(256, 380, 50, 60, 0, 0, 7); g.fill();
    g.save(); g.beginPath(); g.ellipse(256, 380, 50, 60, 0, 0, 7); g.clip(); g.fillStyle = '#5a0c12'; g.beginPath(); g.ellipse(256, 392, 30, 30, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.fillRect(200, 318, 112, 22); g.restore();
  } else if (m === 'grin') {
    g.fillStyle = '#c8222c'; g.beginPath(); g.moveTo(168, 340); g.quadraticCurveTo(256, 352, 344, 340); g.quadraticCurveTo(330, 438, 256, 440); g.quadraticCurveTo(182, 438, 168, 340); g.fill();
    g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(160, 330, 200, 34); g.fillStyle = '#f07a8a'; g.beginPath(); g.ellipse(256, 438, 50, 26, 0, 0, 7); g.fill(); g.restore();
  } else if (m === 'smirk') {
    g.strokeStyle = '#2a1414'; g.lineWidth = 12; g.beginPath(); g.moveTo(206, 378); g.quadraticCurveTo(270, 392, 318, 352); g.stroke();
  } else if (m === 'worried') {
    g.strokeStyle = '#2a1414'; g.lineWidth = 12; g.beginPath(); g.moveTo(210, 392); g.quadraticCurveTo(256, 362, 302, 392); g.stroke();
  } else {
    g.strokeStyle = '#2a1414'; g.lineWidth = 12; g.beginPath(); g.moveTo(200, 360); g.quadraticCurveTo(256, 410, 312, 360); g.stroke();
  }
  if (f.stache) { g.fillStyle = f.stache; g.beginPath(); g.moveTo(256, 326); g.quadraticCurveTo(210, 300, 168, 338); g.quadraticCurveTo(212, 330, 256, 342); g.quadraticCurveTo(300, 330, 344, 338); g.quadraticCurveTo(302, 300, 256, 326); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ------------------------------------------------------------------ hair + hats (head-local: head centre at 0, top at y 0.6, face +z)
function curly(color) {
  const g = new THREE.Group(), m = mat({color, roughness: 0.55});
  const base = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), m); base.scale.set(0.66, 0.5, 0.66); base.position.set(0, 0.42, -0.04); g.add(base);
  for (let i = 0; i < 150; i++) {
    const th = Math.acos(1 - rnd() * 1.25), ph = rnd() * Math.PI * 2;
    const x = Math.sin(th) * Math.cos(ph), z = Math.sin(th) * Math.sin(ph), y = Math.cos(th);
    const p = new THREE.Vector3(x * 0.7, 0.34 + y * 0.5, z * 0.7 - 0.04);
    if (p.z > 0.36 && p.y < 0.62) continue;           // keep the face clear
    if (p.y < 0.05 && p.z > -0.2) continue;
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.13 + rnd() * 0.08, 12, 10), mat({color: shade(color, (rnd() - 0.5) * 0.06), roughness: 0.5}));
    s.position.copy(p); g.add(s);
  }
  for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.12 + rnd() * 0.04, 12, 10), m); s.position.set(-0.5 + i * 0.125, 0.68 + rnd() * 0.06, 0.5); g.add(s); }   // fringe curls
  return g;
}
const blob = (g, m, p, sc, r) => { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), m); b.position.set(...p); b.scale.set(...sc); b.rotation.set(...r); g.add(b); return b; };
function swoop(color) {
  const g = new THREE.Group(), m = mat({color, roughness: 0.5}), hi = mat({color: shade(color, 0.07), roughness: 0.5});
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, 1.75), m); cap.scale.set(0.71, 0.6, 0.71); cap.position.set(0, 0.36, -0.03); cap.rotation.x = -0.3; g.add(cap);
  // a big fringe swept to the right side, in overlapping layers
  for (let i = 0; i < 5; i++) blob(g, i % 2 ? hi : m, [-0.36 + i * 0.19, 0.6 - i * 0.03, 0.5 - Math.abs(i - 2) * 0.03], [0.26, 0.13, 0.16], [0.2, 0, -0.55 - i * 0.06]);
  blob(g, m, [0.52, 0.3, 0.42], [0.13, 0.3, 0.14], [0.1, 0, 0.3]);
  for (let i = 0; i < 6; i++) { const a = -1.4 + i * 0.56; blob(g, i % 2 ? m : hi, [Math.sin(a) * 0.63, 0.38, -Math.cos(a) * 0.6], [0.2, 0.34, 0.16], [Math.cos(a) * 0.35, a, 0]); }
  for (let i = 0; i < 4; i++) blob(g, hi, [-0.3 + i * 0.2, 0.86, 0.05 - (i % 2) * 0.15], [0.24, 0.12, 0.3], [0.3, 0, -0.4]);
  return g;
}
function ponytail(color, tie) {
  const g = new THREE.Group(), m = mat({color, roughness: 0.5}), hi = mat({color: shade(color, 0.06), roughness: 0.5});
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, 1.8), m); cap.scale.set(0.7, 0.58, 0.7); cap.position.set(0, 0.36, -0.03); cap.rotation.x = -0.25; g.add(cap);
  for (let i = 0; i < 4; i++) blob(g, i % 2 ? hi : m, [-0.3 + i * 0.2, 0.6, 0.5], [0.2, 0.12, 0.14], [0.25, 0, -0.45]);
  for (const s of [-1, 1]) blob(g, m, [s * 0.6, 0.05, 0.25], [0.13, 0.5, 0.16], [0, 0, s * -0.06]);
  const t = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.05, 8, 16), mat({color: tie})); t.position.set(0, 0.66, -0.66); g.add(t);
  for (let i = 0; i < 6; i++) blob(g, i % 2 ? hi : m, [Math.sin(i * 0.5) * 0.04, 0.56 - i * 0.2, -0.82 - Math.sin(i * 0.45) * 0.14], [0.24 - i * 0.02, 0.22, 0.22 - i * 0.015], [0, 0, 0]);
  return g;
}
function highTop(color) {
  const g = new THREE.Group(), m = mat({color, roughness: 0.85});
  const fade = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, 1.6), mat({color: shade(color, 0.05), roughness: 0.95})); fade.scale.set(0.655, 0.5, 0.655); fade.position.set(0, 0.36, -0.02); fade.rotation.x = -0.35; g.add(fade);
  const top = new THREE.Mesh(new RoundedBoxGeometry(1.08, 0.7, 1.0, 5, 0.3), m); top.position.set(0, 0.92, -0.02); g.add(top);
  const line = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.3, 0.5), col(shade(color, 0.25))); line.position.set(-0.62, 0.42, 0.05); g.add(line);   // shaved part line
  return g;
}
function pompadour(color, temple) {
  const g = new THREE.Group(), m = mat({color, roughness: 0.45}), t = mat({color: temple, roughness: 0.6});
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, 1.7), m); cap.scale.set(0.69, 0.55, 0.7); cap.position.set(0, 0.36, -0.04); cap.rotation.x = -0.32; g.add(cap);
  const wave = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.55, 8, 16), m); wave.rotation.z = Math.PI / 2; wave.position.set(0.04, 0.9, 0.3); wave.scale.set(1, 1, 0.9); g.add(wave);
  const back = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 16), m); back.scale.set(1.08, 0.6, 1.0); back.position.set(0, 0.8, -0.18); g.add(back);
  for (const sx of [-1, 1]) { const s = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.42, 0.5, 2, 0.04), t); s.position.set(sx * 0.64, 0.32, -0.02); g.add(s); }
  const part = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.03, 0.7), col(shade(color, 0.2))); part.position.set(-0.3, 1.01, -0.05); part.rotation.z = 0.35; g.add(part);
  return g;
}
function spaceBuns(color) {
  const g = new THREE.Group(), m = mat({color, roughness: 0.5});
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, 1.85), m); cap.scale.set(0.71, 0.58, 0.71); cap.position.set(0, 0.36, -0.03); cap.rotation.x = -0.2; g.add(cap);
  const bangs = new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.24, 0.16, 3, 0.07), m); bangs.position.set(0, 0.58, 0.56); g.add(bangs);   // blunt fringe
  for (const sx of [-1, 1]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.33, 24, 16), m); b.position.set(sx * 0.48, 1.02, -0.08); g.add(b);
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 20), col('#fff2a0')); r.position.set(sx * 0.4, 0.86, -0.06); r.rotation.set(Math.PI / 2, 0, sx * 0.5); g.add(r);
    const side = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.7, 0.3, 2, 0.06), m); side.position.set(sx * 0.62, 0.12, 0.28); g.add(side);
  }
  return g;
}
function mohawk(color) {
  const g = new THREE.Group(), m = mat({color, roughness: 0.6});
  const fuzz = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, 1.5), mat({color: shade(color, -0.12), roughness: 1})); fuzz.scale.set(0.645, 0.48, 0.645); fuzz.position.set(0, 0.36, -0.02); fuzz.rotation.x = -0.3; g.add(fuzz);
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.62 - Math.abs(i - 2) * 0.05, 4), m); c.scale.x = 0.55; c.position.set(0, 0.9 + Math.sin(i / 5 * Math.PI) * 0.15, 0.5 - i * 0.22); c.rotation.x = -0.35 + i * 0.16; g.add(c); }
  return g;
}
function mailCap() {
  const g = new THREE.Group(), blue = mat({color: '#2c4c94', roughness: 0.6});
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.68, 0.42, 32), blue); crown.position.y = 0.74; g.add(crown);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.69, 0.69, 0.1, 32), col('#16244a')); band.position.y = 0.56; g.add(band);
  const bill = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.06, 0.45, 2, 0.02), col('#111a30')); bill.position.set(0, 0.52, 0.72); bill.rotation.x = 0.18; g.add(bill);
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.03), mat({color: '#e8c040', metalness: 0.6, roughness: 0.3})); badge.position.set(0, 0.72, 0.73); g.add(badge);
  const back = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 1.2, 0.9), col('#1a1410')); back.scale.set(0.66, 0.5, 0.66); back.position.y = 0.42; g.add(back);
  return g;
}
function ballCap(color) {
  const g = new THREE.Group(), m = mat({color, roughness: 0.6});
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), m); dome.scale.y = 0.75; dome.position.y = 0.5; g.add(dome);
  const bill = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.06, 0.6, 2, 0.02), m); bill.position.set(0, 0.52, 0.78); bill.rotation.x = 0.12; g.add(bill);
  const btn = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), m); btn.position.y = 1.03; g.add(btn);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 1.2, 0.8), col('#2a1a10')); hair.scale.set(0.65, 0.5, 0.65); hair.position.y = 0.4; g.add(hair);
  return g;
}

// ------------------------------------------------------------------ R6 avatar
function avatar(o) {
  const root = new THREE.Group(), skin = o.skin;
  const side = (c) => col(c);
  const faces = (front, base) => [side(base), side(base), side(base), side(base), mat({map: front}), side(base)];
  const box = (w, h, d, r, m) => { const geo = new RoundedBoxGeometry(w, h, d, 3, r); const mesh = new THREE.Mesh(geo, m); mesh.castShadow = true; mesh.receiveShadow = true; return mesh; };
  // torso
  const tf = torsoFront(o.top), torso = box(2, 2, 1, 0.05, faces(tf, o.top.kind === 'overall' ? '#f6f4f0' : o.top.base)); torso.position.y = 3; root.add(torso);
  if (o.top.kind === 'overall') { torso.material[5] = col(o.top.base); }
  // arms with a shoulder pivot
  const st = sleeve(o.top, skin);
  const arm = (s) => { const piv = new THREE.Group(); piv.position.set(s * 1.5, 3.9, 0); const a = box(1, 2, 1, 0.05, [mat({map: st}), mat({map: st}), side(o.top.sleeve ?? o.top.base), side(skin), mat({map: st}), mat({map: st})]); a.position.y = -0.9; piv.add(a); root.add(piv); return piv; };
  const aL = arm(1), aR = arm(-1);
  const pt = pantsTex(o.pants);
  const leg = (s) => { const piv = new THREE.Group(); piv.position.set(s * 0.5, 2, 0); const l = box(1, 2, 1, 0.04, [mat({map: pt}), mat({map: pt}), side(o.pants.base), side(o.pants.shoe), mat({map: pt}), mat({map: pt})]); l.position.y = -1; piv.add(l); root.add(piv); return piv; };
  const lL = leg(1), lR = leg(-1);
  // head (classic rounded) + face decal + hair
  const head = new THREE.Group(); head.position.y = 4.62; root.add(head);
  const hm = box(1.25, 1.2, 1.2, 0.36, side(skin)); head.add(hm);
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 1.14), new THREE.MeshStandardMaterial({map: faceTex(o.face), transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2}));
  decal.position.set(0, -0.02, 0.601); head.add(decal);
  if (o.hair) { const hh = o.hair(); hh.traverse((m) => { if (m.isMesh) m.castShadow = true; }); head.add(hh); }
  // pose
  const p = o.pose ?? {};
  aL.rotation.set(p.aLx ?? 0, 0, p.aLz ?? 0.06); aR.rotation.set(p.aRx ?? 0, 0, p.aRz ?? -0.06); lL.rotation.x = p.lL ?? 0; lR.rotation.x = p.lR ?? 0;
  head.rotation.set(p.hx ?? 0, p.hy ?? 0, p.hz ?? 0);
  root.position.set(...o.at); root.rotation.y = o.ry ?? 0;
  return root;
}

// ------------------------------------------------------------------ town square
function cobble() {
  const [c, g] = cv(1024, 1024); g.fillStyle = '#6e6a66'; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1012; y += 44) for (let x = 0; x < 1014; x += 52) {
    const cx = x + ((y / 44) % 2) * 26 + (rnd() - 0.5) * 10, cy = y + 22 + (rnd() - 0.5) * 8, rx = 22 + rnd() * 6, ry = 17 + rnd() * 4, v = 0.42 + rnd() * 0.16;
    const rot = (rnd() - 0.5) * 0.4; for (const wx of [-1024, 0, 1024]) for (const wy of [-1024, 0, 1024]) { const X = cx + wx, Y = cy + wy;
    g.fillStyle = `hsl(30,4%,${v * 100}%)`; g.beginPath(); g.ellipse(X, Y, rx, ry, rot, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); g.ellipse(X - 5, Y - 5, rx * 0.6, ry * 0.5, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.beginPath(); g.ellipse(X + 4, Y + 7, rx * 0.8, ry * 0.4, 0, 0, Math.PI); g.fill(); }
  }
  return tex(c, 26, 26);
}
function bricks(base, rx, ry) {
  const [c, g] = cv(512, 512); g.fillStyle = '#d8d0c4'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) for (let x = -64; x < 576; x += 64) { const o = ((y / 32) % 2) * 32; g.fillStyle = shade(base, (rnd() - 0.5) * 0.08); g.fillRect(x + o + 2, y + 2, 60, 28); }
  return tex(c, rx, ry);
}
function windows(wall, glass, frame, nx, ny, w, h) {
  const [c, g] = cv(256, 256); g.fillStyle = wall; g.fillRect(0, 0, 256, 256);
  g.fillStyle = frame; g.fillRect(56, 44, 144, 168); const gr = g.createLinearGradient(0, 52, 0, 204); gr.addColorStop(0, shade(glass, 0.15)); gr.addColorStop(1, shade(glass, -0.08)); g.fillStyle = gr; g.fillRect(66, 54, 124, 148);
  g.fillStyle = frame; g.fillRect(124, 54, 8, 148); g.fillRect(66, 124, 124, 8); g.fillStyle = shade(wall, 0.12); g.fillRect(50, 212, 156, 12);
  return tex(c, nx, ny);
}
function towerTex(body, glass) {
  const [c, g] = cv(256, 256); g.fillStyle = body; g.fillRect(0, 0, 256, 256);
  for (let y = 16; y < 256; y += 64) for (let x = 12; x < 256; x += 64) { g.fillStyle = shade(glass, (rnd() - 0.5) * 0.1); g.fillRect(x, y, 40, 40); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x, y, 40, 8); }
  return tex(c);
}
function label(text, bg, fg, w, h) {
  const [c, g] = cv(1024, Math.round(1024 * h / w)); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = fg; g.font = `bold ${Math.round(c.height * 0.6)}px Georgia`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, c.height / 2 + 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat({map: t}));
}
function clockFace() {
  const [c, g] = cv(512, 512); g.fillStyle = '#f8f6f0'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.lineWidth = 16; g.strokeStyle = '#2a2a2a'; g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = '#222'; g.save(); g.translate(256, 256); g.rotate(a); g.fillRect(-5, -230, 10, i % 3 ? 26 : 44); g.restore(); }
  g.strokeStyle = '#111'; g.lineCap = 'round'; g.lineWidth = 14; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + 110 * Math.sin(5.4), 256 - 110 * Math.cos(5.4)); g.stroke();
  g.lineWidth = 9; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + 170 * Math.sin(0.5), 256 - 170 * Math.cos(0.5)); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function add(scene, mesh, p, cast = true) { mesh.position.set(...p); mesh.castShadow = cast; mesh.receiveShadow = true; scene.add(mesh); return mesh; }

function townHall(scene) {
  const z = -34, brick = mat({map: bricks('#b8483a', 6, 3)}), white = col('#f2efe8');
  add(scene, new THREE.Mesh(new THREE.BoxGeometry(32, 15, 10), [mat({map: bricks('#b8483a', 2, 3)}), mat({map: bricks('#b8483a', 2, 3)}), white, white, mat({map: windows('#b8483a', '#8fb6d8', '#f2efe8', 6, 2)}), brick]), [0, 7.5, z]);
  add(scene, new THREE.Mesh(new THREE.BoxGeometry(33, 1, 11), white), [0, 15.5, z]);
  add(scene, new THREE.Mesh(new THREE.BoxGeometry(14, 1, 4), white), [0, 11.8, z + 6.5]);
  for (let i = 0; i < 6; i++) add(scene, new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 11, 20), white), [-6 + i * 2.4, 5.8, z + 7.6]);
  for (let i = 0; i < 3; i++) add(scene, new THREE.Mesh(new THREE.BoxGeometry(16 - i * 0.6, 0.4, 2 - i * 0.5), col('#d8d4cc')), [0, 0.2 + i * 0.4, z + 9.2 - i * 0.4]);
  const sign = label('TOWN HALL', '#1e1e1e', '#f2efe8', 7, 0.9); sign.position.set(0, 10.6, z + 8.62); scene.add(sign);
  add(scene, new THREE.Mesh(new THREE.BoxGeometry(3.2, 6, 0.2), col('#6a3e2a')), [0, 3, z + 5.05]);
  const tw = new THREE.Mesh(new THREE.BoxGeometry(7, 16, 7), mat({map: bricks('#b04436', 1.4, 3)})); add(scene, tw, [0, 23, z - 1]);
  add(scene, new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.8, 7.8), white), [0, 31.4, z - 1]);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.4, 6, 4), col('#3a4a5a')); roof.rotation.y = Math.PI / 4; add(scene, roof, [0, 34.8, z - 1]);
  const cf = new THREE.Mesh(new THREE.CircleGeometry(2.6, 48), mat({map: clockFace()})); cf.position.set(0, 26.5, z + 2.52); scene.add(cf);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.18, 10, 48), white); ring.position.set(0, 26.5, z + 2.55); scene.add(ring);
}
function shop(scene, x, z, w, h, wall, awn, name, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const front = mat({map: windows(wall, '#9ec4e0', '#f4f2ec', w / 4, h / 4)}), side = mat({map: bricks(wall, w / 8, h / 6)});
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 10), [side, side, col('#d8d2c8'), side, front, side]); b.position.set(0, h / 2, 0); b.castShadow = b.receiveShadow = true; g.add(b);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.7, 10.6), col('#f2efe8')); cap.position.y = h + 0.35; g.add(cap);
  const [c, cx] = cv(512, 128); for (let i = 0; i < 16; i++) { cx.fillStyle = i % 2 ? '#f6f4ee' : awn; cx.fillRect(i * 32, 0, 32, 128); }
  const at = new THREE.CanvasTexture(c); at.colorSpace = THREE.SRGBColorSpace;
  const aw = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.9, 2.2), mat({map: at, side: THREE.DoubleSide})); aw.position.set(0, 4.6, 5.9); aw.rotation.x = -0.9; aw.castShadow = true; g.add(aw);
  const s = label(name, '#1f3a34', '#f2e6c8', w * 0.7, 1.1); s.position.set(0, 6.4, 5.02); g.add(s);
  const door = new THREE.Mesh(new THREE.BoxGeometry(2.4, 4.4, 0.2), col('#2a4a44')); door.position.set(0, 2.2, 5.05); g.add(door);
  const win = new THREE.Mesh(new THREE.BoxGeometry(w * 0.32, 2.6, 0.15), mat({color: '#a8cce4', roughness: 0.15, metalness: 0.2})); for (const s2 of [-1, 1]) { const m = win.clone(); m.position.set(s2 * w * 0.28, 2.4, 5.06); g.add(m); }
}
function tree(scene, x, z, s = 1) {
  add(scene, new THREE.Mesh(new THREE.CylinderGeometry(0.35 * s, 0.45 * s, 4 * s, 10), col('#6a4428')), [x, 2 * s, z]);
  for (const [dx, dy, dz, r] of [[0, 5.2, 0, 2.2], [1.2, 4.4, 0.5, 1.6], [-1.1, 4.5, -0.3, 1.7], [0.2, 6.4, -0.2, 1.5]]) add(scene, new THREE.Mesh(new THREE.SphereGeometry(r * s, 18, 14), col(shade('#4aa046', (rnd() - 0.5) * 0.06))), [x + dx * s, dy * s, z + dz * s]);
}
function lamp(scene, x, z) {
  const blk = col('#1c1c1e'); add(scene, new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 7, 10), blk), [x, 3.5, z]);
  add(scene, new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.0, 0.7), mat({color: '#fff6dc', emissive: '#fff0c0', emissiveIntensity: 0.4})), [x, 7.4, z]);
  add(scene, new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.5, 4), blk), [x, 8.15, z]).rotation.y = Math.PI / 4;
}
function bench(scene, x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const wood = col('#8a5a34'), iron = col('#222');
  for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(4, 0.15, 0.4), wood); s.position.set(0, 1.2, -0.5 + i * 0.45); s.castShadow = true; g.add(s); }
  const back = new THREE.Mesh(new THREE.BoxGeometry(4, 0.8, 0.15), wood); back.position.set(0, 1.9, -0.75); back.castShadow = true; g.add(back);
  for (const s of [-1.7, 1.7]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.2, 1.2), iron); l.position.set(s, 0.6, -0.1); g.add(l); }
}
function skyline(scene) {
  const cols = [['#5a7aa8', '#9cc0e8'], ['#8a9cb0', '#c8dcf0'], ['#4a6a8a', '#8ab4dc'], ['#b0bcc8', '#7aa0c8'], ['#3a5a7a', '#a8cce8']];
  for (let i = 0; i < 30; i++) { const x = -150 + i * 10.5 + (rnd() - 0.5) * 4, z = -80 - rnd() * 90, h = 30 + rnd() * 85, w = 8 + rnd() * 8, cc = cols[i % cols.length];
    const t = towerTex(cc[0], cc[1]); t.repeat.set(Math.round(w / 4), Math.round(h / 4)); add(scene, new THREE.Mesh(new THREE.BoxGeometry(w, h, w), mat({map: t, roughness: 0.4})), [x, h / 2, z], false);
    if (rnd() < 0.3) add(scene, new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 8, 6), col('#888')), [x, h + 4, z], false); }
}
function skyTex() {
  const [c, g] = cv(16, 512); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#3d8ef0'); gr.addColorStop(0.55, '#8cc2fa'); gr.addColorStop(1, '#d6ecff'); g.fillStyle = gr; g.fillRect(0, 0, 16, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping; return t;
}

// ------------------------------------------------------------------ build + render
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = skyTex(); scene.fog = new THREE.Fog('#cfe4fa', 140, 420);
scene.add(new THREE.HemisphereLight('#dcebff', '#8a7c6c', 1.25));
const sun = new THREE.DirectionalLight('#fff4e2', 2.4); sun.position.set(30, 70, 45); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, {left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 220}); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), mat({map: cobble(), roughness: 0.9})); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
townHall(scene); skyline(scene);
shop(scene, -27, -22, 16, 14, '#d8c49a', '#2a8a7a', 'BAKERY', 0.5); shop(scene, 27, -22, 16, 16, '#c8b8a0', '#c83a3a', 'DINER', -0.5);
for (const [x, z, s] of [[-14, -14, 1], [14, -14, 1], [-20, 2, 1.1], [19, 3, 1.05], [-9, -24, 0.9], [9, -24, 0.9]]) tree(scene, x, z, s);
for (const [x, z] of [[-8, -8], [8, -8], [-12, 6], [12, 6]]) lamp(scene, x, z);
bench(scene, -10, -12, 0.3); bench(scene, 10, -12, -0.3);
for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), mat({color: '#ffffff', roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.25})); c.scale.set(18 + rnd() * 10, 4, 6); c.position.set(-160 + i * 80, 150 + rnd() * 40, -260); scene.add(c); }

const SK = {light: '#f2c7a2', tan: '#e0a678', brown: '#9a6440'};
const cast = [
  {at: [0, 0, 4.2], ry: 0, skin: SK.light, top: {kind: 'hoodie', base: '#2e8a3c'}, pants: {base: '#8a8c90', denim: true, shoe: '#2a2a2e', sole: '#e8e8e8'}, hair: () => highTop('#2a1a12'),
    face: {mouth: 'shock', brows: 'up', sweat: true, iris: '#7a4a24'}, pose: {aLz: 0.45, aRz: -0.45, aLx: -0.2, aRx: -0.2}},
  {at: [-3.3, 0, 1.6], ry: 0.3, skin: SK.light, top: {kind: 'suit', base: '#1c2848'}, pants: {base: '#1c2848', shoe: '#141414'}, hair: () => pompadour('#5a3a22', '#a8a8ae'),
    face: {mouth: 'grin', brows: 'up', stache: '#5a3a22', iris: '#3a8a5a', brow: '#4a2e1a'}, pose: {aRz: -0.4, aRx: -0.3, aLz: 0.08, hz: -0.06}},
  {at: [3.3, 0, 1.6], ry: -0.3, skin: SK.light, top: {kind: 'overall', base: '#7a52b8', sleeve: '#f6f4f0'}, pants: {base: '#4a78b8', denim: true, shoe: '#f4f4f4', sole: '#d84a6a'}, hair: () => spaceBuns('#f08ab8'),
    face: {mouth: 'smirk', lashes: true, blush: true, brows: 'flat', iris: '#8a4ad8', brow: '#c45a8a'}, pose: {aLz: 0.12, aRz: -0.35, aRx: -0.5, hz: 0.06}},
  {at: [-2.0, 0, -4.5], ry: 0.35, skin: SK.brown, top: {kind: 'mail', base: '#86b0dc'}, pants: {base: '#1e2a44', shoe: '#141414'}, hair: () => mailCap(),
    face: {mouth: 'worried', brows: 'worried', iris: '#5a3a1e', skin: '#9a6440'}, pose: {aLx: -0.4, aRx: 0.2}},
  {at: [2.1, 0, -4.5], ry: -0.35, skin: SK.tan, top: {kind: 'track', base: '#d22828'}, pants: {base: '#d22828', stripe: true, shoe: '#f4f4f4'}, hair: () => mohawk('#f2c840'),
    face: {mouth: 'grin', brows: 'up', iris: '#2a6ad8', brow: '#c8a030'}, pose: {aLz: 2.8, aRz: -2.8}},
];
for (const o of cast) scene.add(avatar(o));

const cam = new THREE.PerspectiveCamera(40, W / H, 0.1, 1000); cam.position.set(0, 8.6, 29); cam.lookAt(0, 7.6, -4);
renderer.render(scene, cam);
window.__done = true;
