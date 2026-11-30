// "The Lie Stones": the composition (sharp frames for stills; sub = true renders motion-blur sub-frames). No captions.
// Smooth transitions (the plan's `tr`, how a shot comes in): fade (a dissolve), zoom (a zoom-blur), whip (a sideways
// whip-pan), cut. Storm shots get rain and lightning (a cold flash); the valley has the river (flooding in the storm),
// the creek, the wall (wet after the rain, shaking and cracking in the storm).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { subFrame, useFonts } from "../engine/core/frame";
import { View } from "../engine/core/View";
import { Blocky } from "../blocky/Blocky";
import { Blob } from "../blocky/Contact";
import { geoOf, plastic } from "../blocky/mat";
import { clamp, ss } from "../blocky/motion";
import type { V3 } from "../blocky/motion";
import { Glow, LensCtx, Sparkles } from "../goodbye/Fog";
import { HomeM } from "../mask/Rooms";
import { Town } from "../mask/Town";
import { Drips } from "../mirror/fx";
import { Rain } from "../text/Sets";
import { Bedroom, Lamps } from "../words/Sets";
import { moodOfShot } from "./mood";
import { Car, CREEK, Crack, Garage, Pouch, Rock, RIVER, Spray, Steps, StonePack, StoneWall, Valley, WALL, Water } from "./Sets";
import { camFor } from "./shots";
import { DAD_W, stageAt } from "./stage";
import type { HeldKind, Hum, Item, Stage } from "./stage";
import { SHOTS, shotAtFrame } from "./time";
import type { Row } from "./time";

const FAST = new Set(["A04", "L05", "L06", "L07", "K04"]);
const INSERTS = new Set(["A03", "B02", "E04", "G02", "H03", "L04", "N01", "N05"]);
const FADE = 7, ZOOM_OUT = 4, ZOOM_IN = 7, WHIP_OUT = 3, WHIP_IN = 5;

const heldNode = (k: HeldKind) =>
  k === "brush" ? (
    <group position={[0, 0.02, 0.05]} rotation={[0.9, 0, 0]}>
      <mesh geometry={geoOf("tbH", () => new THREE.CylinderGeometry(0.008, 0.008, 0.16, 8))} material={plastic("#3ab0d8", { rough: 0.3 })} />
      <mesh geometry={geoOf("tbB", () => new THREE.BoxGeometry(0.02, 0.035, 0.014))} material={plastic("#f4f4f0", { rough: 0.6 })} position={[0, -0.08, 0.01]} />
    </group>
  ) : (
    <Rock p={[0, 0.06, 0.08]} s={[0.11, 0.09, 0.1]} seed={7} />
  );

const HumView: React.FC<{ a: Hum }> = ({ a }) => {
  const held = a.held ? { side: a.held.side, node: heldNode(a.held.kind) } : undefined;
  return <Blocky pose={a.pose} look={a.look} emotion={a.emotion} blink={a.blink} held={held} scale={a.s} face2={a.face2} talk={a.talk ?? 0} backNode={(a.pack ?? 0) > 0.05 ? <StonePack n={a.pack!} /> : undefined} />;
};
const ItemView: React.FC<{ it: Item; t: number }> = ({ it, t }) => {
  switch (it.k) {
    case "blob":
      return <Blob p={it.p} sx={it.sx} sz={it.sz} op={it.op} />;
    case "glow":
      return <Glow p={it.p} s={it.s} c={it.c} op={it.op} />;
    case "lamp":
      return <pointLight position={it.p} color={it.c} intensity={it.i} distance={it.d ?? 12} decay={2} />;
    case "stone":
      return <Rock p={it.p} s={[it.s, it.s * 0.82, it.s * 0.9]} rot={it.rot} seed={it.seed} />;
    case "sparks":
      return <Sparkles c={it.p} u={it.u} n={it.n ?? 20} spread={it.spread ?? 0.4} seed={5} />;
    case "pouch":
      return <Pouch p={it.p} />;
    case "pack":
      return (
        <group position={[it.p[0], it.p[1] + 0.12, it.p[2]]} rotation={[-Math.PI / 2 + 0.15, it.yaw, 0]} scale={1.16}>
          <StonePack n={0} />
        </group>
      );
    case "blood":
      return (
        <group position={it.p}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} geometry={geoOf("bloodDot", () => new THREE.SphereGeometry(0.018, 8, 6))} material={plastic("#8a1010", { rough: 0.35 })} position={[(i - 1) * 0.03, -0.02 + i * 0.012, 0.06]} scale={[1.4, 0.6, 0.5]} />
          ))}
        </group>
      );
    case "car":
      return <Car p={it.p} lift={it.lift} />;
    case "drips":
      return <Drips p={it.p} t={it.t} />;
    default:
      return null;
  }
};

// ------------------------------------------------------------------ one shot, drawn at time t
const ShotView: React.FC<{ row: Row; t: number; style?: React.CSSProperties }> = ({ row, t, style }) => {
  const st: Stage = stageAt(t, row.id);
  const cam = camFor(row.id, t, st);
  const st0 = stageAt(row.t, row.id);
  const cam0 = camFor(row.id, row.t, st0);
  const e = st.env;
  const mood = moodOfShot(row.id, row.scene, cam0);
  const dist = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]);
  const blur = INSERTS.has(row.id) ? 3.0 : dist < 2.2 ? 2.0 : dist < 4 ? 1.4 : 0.6;
  const look = cam.look as V3;
  const scene3d = (
    <View mood={mood} cam={cam} t={t} blur={blur} sky={st.set === "out" || st.set === "valley"}>
      <LensCtx.Provider value={cam.pos as V3}>
        {st.set === "out" ? (
          <>
            <Town night={e.night} t={t} />
            <Lamps night={e.night} />
            <Garage night={e.night} />
            <Steps />
          </>
        ) : null}
        {st.set === "home" ? <HomeM t={t} /> : null}
        {st.set === "bedroom" ? <Bedroom lamp={e.lamp} /> : null}
        {st.set === "valley" ? (
          <>
            <Valley night={e.night} />
            <StoneWall shake={e.shake} t={t} wet={e.wet} />
            <Water x0={-110} x1={110} z0={RIVER.z - 22} z1={WALL.z - 0.62} y={e.level} t={t} amp={e.amp} v={e.rain > 0 ? 1.6 : 0.6} foam={e.foam} color={e.rain > 0 ? "#3a4a4e" : "#244a56"} />
            <Water x0={-110} x1={110} z0={CREEK.z - CREEK.half - 0.4} z1={CREEK.z + CREEK.half + 0.4} y={-0.32} t={t} amp={0.02} v={0.4} foam={0.12} seg={60} />
            {e.crack > 0.01 ? <Crack x={DAD_W[0] - 1.45} u={e.crack} t={t} jets={e.jets} /> : null}
            <Spray y={e.level} t={t} k={e.spray} />
          </>
        ) : null}
        {e.rain > 0.02 ? (
          <group position={[0, look[1] - 3, 0]}>
            <Rain c={look} t={t} n={520} size={[11, 8, 11]} k={e.rain} />
          </group>
        ) : null}
        {st.items.map((it, i) => (
          <ItemView key={i} it={it} t={t} />
        ))}
        {st.hums.map((a) => (
          <HumView key={a.key} a={a} />
        ))}
      </LensCtx.Provider>
    </View>
  );
  return (
    <AbsoluteFill style={{ ...style }}>
      <AbsoluteFill>{scene3d}</AbsoluteFill>
      {e.flash > 0.01 ? <AbsoluteFill style={{ background: `rgba(220,230,255,${Math.min(0.85, e.flash * 0.8).toFixed(3)})`, mixBlendMode: "screen" }} /> : null}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ transitions
const startF = (r: Row) => Math.round(r.t * 30);
const idx = new Map<string, number>(SHOTS.map((s, i) => [s.id, i]));
type Tr = "cut" | "fade" | "zoom" | "whip";
const whipStyles = (x: number): [React.CSSProperties, React.CSSProperties] => {
  const u = clamp((x + WHIP_OUT) / (WHIP_OUT + WHIP_IN));
  const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  const bl = 22 * Math.sin(Math.PI * u);
  return [
    { transform: `translateX(${(-100 * e).toFixed(2)}%)`, filter: `blur(${bl.toFixed(2)}px)` },
    { transform: `translateX(${(100 * (1 - e)).toFixed(2)}%)`, filter: `blur(${bl.toFixed(2)}px)` },
  ];
};
const trOf = (r: Row): Tr => ((r as unknown as { tr?: Tr }).tr ?? "cut");

export const StonesShort: React.FC<{ sub?: boolean; subN?: number; at?: number }> = ({ sub = false, subN = 2, at }) => {
  const g = useCurrentFrame();
  const ready = useFonts();
  const f = at !== undefined ? at : g;
  const n0 = sub ? Math.floor(f / subN) : f;
  const row = shotAtFrame(n0);
  const shutter = FAST.has(row.id) ? 0.3 : 0.45;
  const { fp } = sub ? subFrame(f, subN, shutter) : { fp: f };
  if (!ready) return <AbsoluteFill style={{ background: "#05060c" }} />;
  const i = idx.get(row.id) ?? 0;
  const next = SHOTS[i + 1];
  const tIn = Math.max(row.t, fp / 30);
  const fromStart = fp - startF(row);
  const toNext = next ? startF(next) - fp : 999;
  const layers: React.ReactNode[] = [];
  let mainStyle: React.CSSProperties = {};
  const trIn = trOf(row);
  const prev = i > 0 ? SHOTS[i - 1] : undefined;
  if (trIn === "fade" && prev && fromStart < FADE) {
    const k = ss(-FADE, FADE, fromStart);
    layers.push(<ShotView key="prevFade" row={prev} t={fp / 30} />);
    mainStyle = { opacity: k };
  } else if (trIn === "zoom" && fromStart < ZOOM_IN) {
    const k = clamp(fromStart / ZOOM_IN);
    const e = 1 - Math.pow(1 - k, 2.2);
    mainStyle = { transform: `scale(${(1.22 - 0.22 * e).toFixed(4)})`, filter: `blur(${(14 * (1 - e)).toFixed(2)}px) brightness(${(1.25 - 0.25 * e).toFixed(3)})` };
  } else if (trIn === "whip" && prev && fromStart < WHIP_IN) {
    const [a, b] = whipStyles(fromStart);
    layers.push(<ShotView key="prevWhip" row={prev} t={fp / 30} style={a} />);
    mainStyle = b;
  }
  if (next) {
    const trN = trOf(next);
    if (trN === "fade" && toNext <= FADE) {
      const k = ss(-FADE, FADE, -toNext);
      layers.push(<ShotView key="main" row={row} t={tIn} style={mainStyle} />);
      layers.push(<ShotView key="nextFade" row={next} t={fp / 30} style={{ opacity: k }} />);
      return <AbsoluteFill style={{ background: "#05060c", overflow: "hidden" }}>{layers}</AbsoluteFill>;
    }
    if (trN === "zoom" && toNext <= ZOOM_OUT) {
      const k = clamp(1 - toNext / ZOOM_OUT);
      const e = k * k;
      mainStyle = { ...mainStyle, transform: `scale(${(1 + 0.25 * e).toFixed(4)})`, filter: `blur(${(12 * e).toFixed(2)}px) brightness(${(1 + 0.3 * e).toFixed(3)})` };
    } else if (trN === "whip" && toNext <= WHIP_OUT) {
      const [a, b] = whipStyles(-toNext);
      layers.push(<ShotView key="main" row={row} t={tIn} style={a} />);
      layers.push(<ShotView key="nextWhip" row={next} t={fp / 30} style={b} />);
      return <AbsoluteFill style={{ background: "#05060c", overflow: "hidden" }}>{layers}</AbsoluteFill>;
    }
  }
  layers.push(<ShotView key="main" row={row} t={tIn} style={mainStyle} />);
  return <AbsoluteFill style={{ background: "#05060c", overflow: "hidden" }}>{layers}</AbsoluteFill>;
};
