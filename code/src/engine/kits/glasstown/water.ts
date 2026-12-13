// ENGINE kit glasstown/water (2026-12-13, 16_glasstown): the sea under the glass.
// patchUW(material): every mesh / points material in the scene gets a world-space underwater term (compiled in once):
//   - the part of the view ray below the water top (uwTop) scatters toward the water colour (uwDen per metre)
//   - light is absorbed per channel by the depth of the point + the water path (red goes first, then green: deep = blue)
//   - uwDark 0..1 (Old Gray under the town): the water loses its light
// <UnderwaterPatch/> walks the scene after every commit and patches anything new (characters, props, the town).
import * as THREE from 'three';
import {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import {XV} from '../../look/look';

export const UW = {
  uwTime: {value: 0},
  uwTop: {value: -0.62},                                   // water top (the glass underside)
  uwCol: {value: new THREE.Color('#1688a4').multiplyScalar(XV('uwc', 0.7))},              // scattered water colour (sunlit)
  uwDen: {value: XV('uwden', 0.006)},                                    // scattering per metre of water path
  uwAbs: {value: new THREE.Vector3(0.05, 0.013, 0.0077).multiplyScalar(XV('uwabs', 1.35))},   // absorption per metre (r, g, b)
  uwDark: {value: 0},                                      // 0..1 the light goes out under the town
  uwOff: {value: 0},                                       // 1 while the glass mirror is drawn (its camera is under the glass)
  uwGlass: {value: new THREE.Vector3(0.9, 0.965, 0.945)},  // light through 3 cm of real glass (a green edge, not clear)
};

const VD = 'varying vec3 vUwW;\n';
const VB = `
{ vec4 uwp = vec4(transformed, 1.0);
#ifdef USE_BATCHING
  uwp = batchingMatrix * uwp;
#endif
#ifdef USE_INSTANCING
  uwp = instanceMatrix * uwp;
#endif
  vUwW = (modelMatrix * uwp).xyz; }
`;
const FD = `varying vec3 vUwW;
uniform float uwTop; uniform vec3 uwCol; uniform float uwDen; uniform vec3 uwAbs; uniform float uwDark; uniform float uwOff; uniform vec3 uwGlass;
vec3 uwApply(vec3 c, vec3 w) {
  if (uwOff > 0.5) return c;
  if ((cameraPosition.y > 0.0) != (w.y > -0.02)) c *= uwGlass;
  float y0 = cameraPosition.y - uwTop, y1 = w.y - uwTop, fr = 0.0;
  if (y0 < 0.0 && y1 < 0.0) fr = 1.0; else if (y0 < 0.0) fr = -y0 / max(1e-4, y1 - y0); else if (y1 < 0.0) fr = -y1 / max(1e-4, y0 - y1);
  float wl = length(w - cameraPosition) * fr, dep = max(0.0, -y1);
  if (wl <= 0.0 && dep <= 0.0) return c;
  float lit = 1.0 - 0.9 * uwDark;
  c *= exp(-uwAbs * (dep + wl)) * mix(1.0, lit, step(0.0, -y1));
  vec3 sc = uwCol * exp(-uwAbs * min(dep, 60.0) * 0.35) * lit;
  return mix(c, sc, 1.0 - exp(-uwDen * wl));
}
`;
const FB = `gl_FragColor.rgb = uwApply(gl_FragColor.rgb, vUwW);\n`;

/** compile the underwater term into a built-in material (idempotent) */
export function patchUW<T extends THREE.Material>(m: T): T {
  const u = m.userData as {uw?: boolean; noUW?: boolean};
  if (u.uw || u.noUW || (m as any).isShaderMaterial || (m as any).isSpriteMaterial || (m as any).isLineBasicMaterial) return m;
  u.uw = true;
  const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey.call(m);
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r);
    const vOk = sh.vertexShader.includes('#include <project_vertex>'), fMark = sh.fragmentShader.includes('#include <tonemapping_fragment>') ? '#include <tonemapping_fragment>' : sh.fragmentShader.includes('#include <fog_fragment>') ? '#include <fog_fragment>' : null;
    if (!vOk || !fMark) return;
    sh.uniforms.uwTop = UW.uwTop; sh.uniforms.uwCol = UW.uwCol; sh.uniforms.uwDen = UW.uwDen; sh.uniforms.uwAbs = UW.uwAbs; sh.uniforms.uwDark = UW.uwDark; sh.uniforms.uwOff = UW.uwOff; sh.uniforms.uwGlass = UW.uwGlass;
    sh.vertexShader = VD + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n' + VB);
    sh.fragmentShader = FD + sh.fragmentShader.replace(fMark, FB + fMark);
  };
  m.customProgramCacheKey = () => prevKey + '|uw2';
  m.needsUpdate = true;
  return m;
}

/** patch every material in the scene (runs after each commit, before the frame is drawn) */
export const UnderwaterPatch: React.FC = () => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      if (!m || !((o as THREE.Mesh).isMesh || (o as THREE.Points).isPoints)) return;
      (Array.isArray(m) ? m : [m]).forEach(patchUW); });
  });
  return null;
};
