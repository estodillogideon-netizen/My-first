// Profile pictures (1080x1080): one character, head and shoulders, centred for a round crop, on a bright backdrop with a
// soft glow behind the head. who: leo (yellow), maya (pink), mayor (blue).
import React from "react";
import { AbsoluteFill, getInputProps } from "remotion";
import * as THREE from "three";
import { useFonts } from "../engine/core/frame";
import { View } from "../engine/core/View";
import { aim } from "../engine/core/rig";
import { Blocky } from "../blocky/Blocky";
import type { Look } from "../blocky/Blocky";
import { geoOf, plastic } from "../blocky/mat";
import { base, facePoint, SINK } from "../library/characters";
import type { Emotion } from "../blocky/motion";
import { Glow, LensCtx } from "../goodbye/Fog";
import { build } from "../library/mood";
import { LEO, MAYA, MAYOR, SC } from "./cast";

type Who = "leo" | "maya" | "mayor";
const CFG: Record<Who, { look: Look; s: number; bg: string; glow: string; emotion: Emotion; wave: boolean }> = {
  leo: { look: LEO, s: SC.kid, bg: "#ffc93a", glow: "#fff4c0", emotion: "joy", wave: true },
  maya: { look: MAYA, s: SC.kid, bg: "#ff7eb6", glow: "#ffe0ef", emotion: "happy", wave: true },
  mayor: { look: MAYOR, s: SC.adult, bg: "#3a6ad8", glow: "#ffd860", emotion: "sly", wave: false },
};

export const Avatar: React.FC = () => {
  const ready = useFonts();
  const who = ((getInputProps() as { who?: Who }).who ?? "leo") as Who;
  const c = CFG[who];
  if (!ready) return <AbsoluteFill style={{ background: c.bg }} />;
  const pose = { ...base(0, 0, 0, c.s, {}, SINK), headYaw: 0.12, headPitch: -0.05, armR: c.wave ? 2.7 : 0.3, outR: c.wave ? 0.35 : 0.1, armL: 0.2 };
  const f = facePoint(pose, c.s);
  const cam = aim([0.25, f[1] - 0.05, 2.15], [f[0], f[1] - 0.12, f[2]], 30, 0.5);
  const mood = build({ hemi: ["#fff4e0", "#8a7a60", 1.1], key: ["#fff2d8", 3.0, 35], fill: ["#d0dcff", 0.7], rim: ["#ffffff", 3.4], exposure: 0.38, sat: 1.12, hi: "#fff6e8", vignette: [0.18, "#101420"], bloom: [0.85, 0.35, 40], camFill: 0.3 }, cam);
  const m = { ...mood, fog: { color: c.bg, density: 0 } };
  return (
    <AbsoluteFill style={{ background: c.bg }}>
      <View mood={m} cam={cam} t={0.4} blur={0.8} sky={false} width={1080} height={1080}>
        <LensCtx.Provider value={cam.pos}>
          <mesh geometry={geoOf("avBack", () => new THREE.PlaneGeometry(30, 30))} material={plastic(c.bg, { rough: 1, emissive: c.bg, ei: 0.55 })} position={[0, f[1], -2.5]} />
          <Glow p={[f[0], f[1] - 0.05, f[2] - 1.2]} s={2.6} c={c.glow} op={0.55} />
          <Blocky pose={pose} look={c.look} emotion={c.emotion} blink={false} scale={c.s} />
        </LensCtx.Provider>
      </View>
    </AbsoluteFill>
  );
};
